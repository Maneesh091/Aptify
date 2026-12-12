import asyncio

import pytest
from fastapi.testclient import TestClient
from langchain_core.runnables import RunnableLambda

from AI_Integration.app import app
from AI_Integration.generator import (
    AUTHOR_PROMPT,
    DEFAULT_GROQ_MODEL,
    DIFFICULTY_GUIDES,
    FALLBACK_GROQ_MODEL,
    MAX_RETRIES,
    PLAN_PROMPT,
    QuestionBatch,
    SubtopicPlan,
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


def test_two_stage_prompts_format_subject_subtopics_and_difficulty():
    plan_msgs = PLAN_PROMPT.format_messages(
        scope_focus="Operating Systems — Deadlocks & Banker's Algorithm",
        difficulty="hard",
        count=3,
        variation_seed="seed1111",
        avoid_block="- What is thrashing?",
    )
    plan_text = "\n".join(m.content for m in plan_msgs)
    assert "Operating Systems — Deadlocks" in plan_text
    assert "What is thrashing?" in plan_text

    author_msgs = AUTHOR_PROMPT.format_messages(
        scope_focus="Operating Systems — Deadlocks & Banker's Algorithm",
        difficulty="hard",
        difficulty_guide=DIFFICULTY_GUIDES["hard"],
        count=2,
        subtopics_block="1. Coffman Conditions\n2. Safe Sequence Detection",
        variation_seed="abcd1234",
        avoid_block="- What is thrashing?",
    )
    author_text = "\n".join(m.content for m in author_msgs)
    assert DIFFICULTY_GUIDES["hard"] in author_text
    assert "Deadlocks & Banker's Algorithm" in author_text
    assert "Coffman Conditions" in author_text
    assert "What is thrashing?" in author_text


def test_agenerate_questions_runs_two_stage_pipeline_and_deduplicates():
    author_calls = []
    plan_calls = []

    def fake_chain_factory(_model, _max_tokens, _key, schema=QuestionBatch, **_kwargs):
        if schema is SubtopicPlan:
            async def fake_plan(inputs):
                plan_calls.append(inputs)
                return SubtopicPlan(subtopics=["Percentages", "Ratios", "Probability"])
            return RunnableLambda(fake_plan)

        async def fake_author(inputs):
            author_calls.append(inputs)
            if len(author_calls) == 1:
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

        return RunnableLambda(fake_author)

    result = asyncio.run(
        agenerate_questions(
            topic_label="Quantitative Aptitude",
            subtopic_label="Percentages & Profit and Loss",
            difficulty="medium",
            count=3,
            exclude_questions=["Existing Question?"],
            api_key="test-key",
            chain_factory=fake_chain_factory,
        )
    )

    assert result["model"] == DEFAULT_GROQ_MODEL
    assert MAX_RETRIES == 1
    assert len(plan_calls) == 2
    assert len(author_calls) == 2
    assert "Percentages & Profit and Loss" in plan_calls[0]["scope_focus"]
    assert "Percentages" in author_calls[0]["subtopics_block"]
    assert [q["questionText"] for q in result["questions"]] == ["Unique Q1?", "Unique Q2?", "Unique Q3?"]
    assert "Unique Q1?" in author_calls[1]["avoid_block"]


def test_fastapi_health_and_generate_endpoints(monkeypatch):
    async def mock_agenerate(**kwargs):
        label = f"{kwargs['topic_label']} - {kwargs.get('subtopic_label', '')} ({kwargs['difficulty']})"
        return {"questions": [_mcq(label)], "model": DEFAULT_GROQ_MODEL}

    monkeypatch.setattr("AI_Integration.app.agenerate_questions", mock_agenerate)
    client = TestClient(app)

    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.json()["ok"] is True

    gen_res = client.post(
        "/generate",
        json={
            "topicLabel": "Computer Networks",
            "subtopicLabel": "TCP Flow Control & Congestion Control",
            "difficulty": "hard",
            "count": 1,
            "excludeQuestions": ["Old Q?"],
        },
    )
    assert gen_res.status_code == 200
    body = gen_res.json()
    assert "TCP Flow Control" in body["questions"][0]["questionText"]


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
        "scope_focus": "Quantitative Aptitude — Percentages & Profit and Loss",
        "difficulty": "medium",
        "difficulty_guide": DIFFICULTY_GUIDES["medium"],
        "count": 1,
        "subtopics_block": "1. Percentages",
        "variation_seed": "seed1234",
        "avoid_block": "- None",
    })

    assert seen_models == ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]
    assert result.questions[0].questionText == "Fallback Q?"
