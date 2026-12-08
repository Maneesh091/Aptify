import asyncio

import pytest
from fastapi.testclient import TestClient
from langchain_core.runnables import RunnableLambda

from AI_Integration.app import app
from AI_Integration.generator import (
    DEFAULT_GROQ_MODEL,
    DIFFICULTY_GUIDES,
    FALLBACK_GROQ_MODEL,
    MAX_RETRIES,
    PROMPT,
    QuestionBatch,
    agenerate_questions,
    build_chain,
)


def _mcq(stem: str, idx: int = 0) -> dict:
    return {
        "questionText": stem,
        "options": [f"{stem} A", f"{stem} B", f"{stem} C", f"{stem} D"],
        "correctOptionIndex": idx,
        "explanation": "Concise explanation.",
    }


def test_pydantic_schema_rejects_invalid_options_and_index():
    with pytest.raises(ValueError):
        QuestionBatch.model_validate({
            "questions": [{
                "questionText": "Valid?",
                "options": ["Same", "same", "C", "D"],
                "correctOptionIndex": 0,
                "explanation": "Duplicate option.",
            }]
        })

    with pytest.raises(ValueError):
        QuestionBatch.model_validate({
            "questions": [{
                "questionText": "Valid?",
                "options": ["A", "B", "C", "D"],
                "correctOptionIndex": 5,
                "explanation": "Bad index.",
            }]
        })


def test_prompt_injects_difficulty_rubric_topic_and_avoid_list():
    messages = PROMPT.format_messages(
        section="course",
        scope='the Course-Specific subject "Operating Systems"',
        difficulty="hard",
        difficulty_guide=DIFFICULTY_GUIDES["hard"],
        angles="edge case or counterexample, comparison and trade-off",
        count=3,
        variation_seed="abcd1234",
        avoid_block="- What is thrashing?",
    )
    combined = "\n".join(m.content for m in messages)
    assert DIFFICULTY_GUIDES["hard"] in combined
    assert "Operating Systems" in combined
    assert "What is thrashing?" in combined
    assert "abcd1234" in combined


def test_agenerate_questions_deduplicates_and_batches():
    seen_inputs = []

    async def fake_model(inputs):
        seen_inputs.append(inputs)
        if len(seen_inputs) == 1:
            return QuestionBatch.model_validate({
                "questions": [
                    _mcq("Existing Question?"),
                    _mcq("Unique Q1?"),
                    _mcq("Unique Q2?"),
                ]
            })
        return QuestionBatch.model_validate({
            "questions": [_mcq("Unique Q3?"), _mcq("Unique Q4?")]
        })

    result = asyncio.run(
        agenerate_questions(
            section="general",
            topic_label="Quantitative Analysis",
            difficulty="medium",
            count=3,
            exclude_questions=["Existing Question?"],
            api_key="test-key",
            chain_factory=lambda _m, _t, _k: RunnableLambda(fake_model),
        )
    )

    assert result["model"] == DEFAULT_GROQ_MODEL
    assert MAX_RETRIES == 1
    stems = [q["questionText"] for q in result["questions"]]
    assert stems == ["Unique Q1?", "Unique Q2?", "Unique Q3?"]
    assert len(seen_inputs) == 2
    assert "Unique Q1?" in seen_inputs[1]["avoid_block"]


def test_fastapi_health_and_generate_endpoints(monkeypatch):
    async def mock_agenerate(**kwargs):
        return {"questions": [_mcq(f"{kwargs['topic_label']} ({kwargs['difficulty']})")], "model": DEFAULT_GROQ_MODEL}

    monkeypatch.setattr("AI_Integration.app.agenerate_questions", mock_agenerate)
    client = TestClient(app)

    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.json()["ok"] is True

    gen_res = client.post(
        "/generate",
        json={
            "section": "course",
            "topicLabel": "Computer Networks",
            "difficulty": "hard",
            "count": 1,
            "excludeQuestions": ["Old Q?"],
        },
    )
    assert gen_res.status_code == 200
    body = gen_res.json()
    assert body["questions"][0]["questionText"] == "Computer Networks (hard)"


def test_build_chain_uses_gpt_oss_20b_as_fallback_model(monkeypatch):
    seen_models = []

    class FakeChatGroq:
        def __init__(self, **kwargs):
            self.model_name = kwargs["model"]
            seen_models.append(self.model_name)

        def with_structured_output(self, *_args, **_kwargs):
            model_name = self.model_name

            def _invoke(_prompt_value):
                if model_name != FALLBACK_GROQ_MODEL:
                    raise RuntimeError("primary failed")
                return QuestionBatch.model_validate({"questions": [_mcq("Fallback Q?")]})

            return RunnableLambda(_invoke)

    monkeypatch.setattr("AI_Integration.generator.ChatGroq", FakeChatGroq)
    assert FALLBACK_GROQ_MODEL == "openai/gpt-oss-20b"

    chain = build_chain("openai/gpt-oss-120b", 1500, "test-key")
    result = chain.invoke({
        "section": "general",
        "scope": "General Aptitude",
        "difficulty": "medium",
        "difficulty_guide": DIFFICULTY_GUIDES["medium"],
        "angles": "conceptual principle",
        "count": 1,
        "variation_seed": "seed1234",
        "avoid_block": "- None",
    })

    assert seen_models == ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]
    assert result.questions[0].questionText == "Fallback Q?"
