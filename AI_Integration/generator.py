import asyncio
import os
import re
import uuid
from pathlib import Path
from typing import Callable, Literal

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.rate_limiters import InMemoryRateLimiter
from langchain_groq import ChatGroq
from pydantic import BaseModel, field_validator

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / "backend" / ".env", override=False)
load_dotenv(ROOT_DIR / ".env", override=False)

DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
FALLBACK_GROQ_MODEL = "openai/gpt-oss-20b"
MAX_QUESTIONS_PER_BATCH = 5
MAX_RETRIES = 1

# Shared sliding rate limiter across concurrent FastAPI requests.
RATE_LIMITER = InMemoryRateLimiter(
    requests_per_second=4.0,
    check_every_n_seconds=0.1,
    max_bucket_size=8.0,
)

DIFFICULTY_GUIDES = {
    "easy": "Focus on core definitions, fundamental rules, and direct single-step recall or arithmetic with clear distractors.",
    "medium": "Focus on multi-step application, scenario or trace reasoning, and practical trade-offs with plausible distractors.",
    "hard": "Focus on synthesis across concepts, subtle edge cases, failure/complexity analysis, and tight distractors.",
}

PLAN_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are a curriculum designer. Break the requested subject/subtopic focus into distinct exam concept angles.\n"
        'Output ONLY valid JSON matching: {{"subtopics":["angle1","angle2"]}}.\n'
        "Rules: Keep every angle strictly inside the requested focus and calibrated to the requested difficulty.",
    ),
    (
        "human",
        'Focus: "{scope_focus}" | Difficulty: {difficulty} | Needed angles: {count} (seed: {variation_seed}).\n'
        "Avoid overlapping concepts from these existing questions:\n{avoid_block}",
    ),
])

AUTHOR_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are an expert exam author. Write original, accurate multiple-choice questions.\n"
        'Output ONLY valid JSON matching: {{"questions":[{{"questionText":"str","options":["a","b","c","d"],"correctOptionIndex":0,"explanation":"str"}}]}}.\n'
        "Difficulty ({difficulty}): {difficulty_guide}\n"
        "Constraints: Write 1 MCQ per assigned angle strictly within the requested focus, with 4 distinct non-empty options, "
        "integer correctOptionIndex in 0..3, concise explanation under 25 words, and NEVER repeat or paraphrase anything in the avoid list. "
        "Whenever a question includes code snippets, schemas, tables, or sample input/output, wrap that material cleanly inside a markdown fenced block (```lang\\n...\\n```) separated from the question sentence.",
    ),
    (
        "human",
        'Generate {count} {difficulty}-difficulty MCQs for "{scope_focus}".\n'
        "Assigned concept angles:\n{subtopics_block}\n"
        "Variation seed: {variation_seed}\n"
        "Avoid repeating:\n{avoid_block}",
    ),
])


class SubtopicPlan(BaseModel):
    subtopics: list[str]

    @field_validator("subtopics")
    @classmethod
    def _clean_subtopics(cls, value: list[str]) -> list[str]:
        cleaned = [str(item).strip() for item in value if str(item).strip()]
        if not cleaned:
            raise ValueError("At least one subtopic is required")
        return cleaned


class MCQ(BaseModel):
    questionText: str
    options: list[str]
    correctOptionIndex: int
    explanation: str

    @field_validator("questionText", "explanation")
    @classmethod
    def _non_empty_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Text field must be non-empty")
        return cleaned

    @field_validator("options")
    @classmethod
    def _four_distinct_options(cls, value: list[str]) -> list[str]:
        cleaned = [str(opt).strip() for opt in value if str(opt).strip()]
        if len(cleaned) != 4 or len({opt.lower() for opt in cleaned}) != 4:
            raise ValueError("Exactly 4 distinct non-empty options are required")
        return cleaned

    @field_validator("correctOptionIndex")
    @classmethod
    def _valid_index(cls, value: int) -> int:
        if not 0 <= value <= 3:
            raise ValueError("correctOptionIndex must be between 0 and 3")
        return value


class QuestionBatch(BaseModel):
    questions: list[MCQ]

    @field_validator("questions")
    @classmethod
    def _non_empty_batch(cls, value: list[MCQ]) -> list[MCQ]:
        if not value:
            raise ValueError("At least one question is required")
        return value


def _normalize_stem(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()


def _build_structured_llm(model_name: str, max_tokens: int, api_key: str, schema=QuestionBatch):
    kwargs = {
        "model": model_name,
        "temperature": 0.75,
        "max_tokens": max_tokens,
        "max_retries": MAX_RETRIES,
        "rate_limiter": RATE_LIMITER,
        "groq_api_key": api_key,
    }
    if "gpt-oss" in model_name:
        kwargs["reasoning_effort"] = "low"

    llm = ChatGroq(**kwargs)
    if "gpt-oss" in model_name:
        primary = llm.with_structured_output(schema, method="json_schema", strict=True)
        return primary.with_fallbacks([llm.with_structured_output(schema, method="json_mode")])
    return llm.with_structured_output(schema, method="json_mode")


def build_chain(
    model: str,
    max_tokens: int,
    api_key: str,
    fallback_model: str | None = None,
    schema=QuestionBatch,
    prompt=AUTHOR_PROMPT,
):
    """Builds a LangChain LCEL chain with openai/gpt-oss-20b as the fallback model."""
    structured = _build_structured_llm(model, max_tokens, api_key, schema=schema)
    resolved_fallback = fallback_model or os.getenv("GROQ_FALLBACK_MODEL") or FALLBACK_GROQ_MODEL
    if resolved_fallback and resolved_fallback != model:
        structured = structured.with_fallbacks([_build_structured_llm(resolved_fallback, max_tokens, api_key, schema=schema)])
    return prompt | structured


async def agenerate_questions(
    *,
    topic_label: str,
    subtopic_label: str = "",
    difficulty: Literal["easy", "medium", "hard"] = "medium",
    count: int = 5,
    exclude_questions: list[str] | None = None,
    api_key: str | None = None,
    model: str | None = None,
    chain_factory: Callable[..., object] = build_chain,
) -> dict:
    """Two-stage subject+subtopic pipeline: plans distinct angles first, then authors validated MCQs."""
    resolved_key = api_key or os.getenv("GROQ_API_KEY", "")
    if not resolved_key:
        raise RuntimeError("GROQ_API_KEY is missing in environment configuration")

    resolved_model = model or os.getenv("GROQ_MODEL") or DEFAULT_GROQ_MODEL
    clean_topic = topic_label.strip()
    clean_subtopic = str(subtopic_label or "").strip()
    scope_focus = f"{clean_topic} — {clean_subtopic}" if clean_subtopic else clean_topic
    total_needed = max(1, min(int(count or 5), 25))
    avoid_list = [q.strip() for q in (exclude_questions or []) if str(q).strip()]
    seen_stems = {_normalize_stem(q) for q in avoid_list}

    collected: list[dict] = []
    max_rounds = (total_needed + MAX_QUESTIONS_PER_BATCH - 1) // MAX_QUESTIONS_PER_BATCH + 2

    for _ in range(max_rounds):
        if len(collected) >= total_needed:
            break

        batch_count = min(MAX_QUESTIONS_PER_BATCH, total_needed - len(collected))
        seed = uuid.uuid4().hex[:8]
        recent_avoid = avoid_list[-25:]
        avoid_block = "\n".join(f"- {q}" for q in recent_avoid) if recent_avoid else "- None"

        # Stage 1: Plan distinct concept angles inside the requested core subject and subtopic.
        plan_chain = chain_factory(resolved_model, 600, resolved_key, schema=SubtopicPlan, prompt=PLAN_PROMPT)
        plan_raw = await plan_chain.ainvoke({
            "scope_focus": scope_focus,
            "difficulty": difficulty,
            "count": batch_count,
            "variation_seed": seed,
            "avoid_block": avoid_block,
        })
        plan = plan_raw if isinstance(plan_raw, SubtopicPlan) else SubtopicPlan.model_validate(plan_raw)
        subtopics = plan.subtopics[:batch_count]
        subtopics_block = "\n".join(f"{idx + 1}. {sub}" for idx, sub in enumerate(subtopics))

        # Stage 2: Author MCQs mapped to the planned concept angles.
        max_tokens = min(4000, batch_count * 550 + 800)
        author_chain = chain_factory(resolved_model, max_tokens, resolved_key, schema=QuestionBatch, prompt=AUTHOR_PROMPT)
        batch_raw = await author_chain.ainvoke({
            "scope_focus": scope_focus,
            "difficulty": difficulty,
            "difficulty_guide": DIFFICULTY_GUIDES.get(difficulty, DIFFICULTY_GUIDES["medium"]),
            "count": batch_count,
            "subtopics_block": subtopics_block,
            "variation_seed": seed,
            "avoid_block": avoid_block,
        })
        batch = batch_raw if isinstance(batch_raw, QuestionBatch) else QuestionBatch.model_validate(batch_raw)

        for item in batch.questions:
            stem = _normalize_stem(item.questionText)
            if stem in seen_stems:
                continue
            seen_stems.add(stem)
            avoid_list.append(item.questionText)
            collected.append(item.model_dump())
            if len(collected) >= total_needed:
                break

    if not collected:
        raise RuntimeError("LLM returned no unique questions")

    return {"questions": collected[:total_needed], "model": resolved_model}


def generate_questions(**kwargs) -> dict:
    """Synchronous convenience wrapper around agenerate_questions."""
    return asyncio.run(agenerate_questions(**kwargs))
