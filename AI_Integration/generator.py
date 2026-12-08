import asyncio
import os
import random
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
    "easy": "Test core definitions, fundamental rules, and direct single-step recall or arithmetic with clear distractors.",
    "medium": "Test multi-step application, scenario/code tracing, and concept trade-offs with plausible misconception distractors.",
    "hard": "Test synthesis across multiple sub-concepts, subtle edge cases, complexity/failure analysis, and tight distractors.",
}

QUESTION_ANGLES = [
    "conceptual principle",
    "applied real-world scenario",
    "step-by-step calculation or trace",
    "edge case or counterexample",
    "comparison and trade-off",
    "error diagnosis",
]

PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are an expert exam question author. Generate original, accurate multiple-choice questions.\n"
        'Output ONLY valid JSON matching this schema: {{"questions":[{{"questionText":"str","options":["a","b","c","d"],"correctOptionIndex":0,"explanation":"str"}}]}}.\n'
        "Difficulty ({difficulty}): {difficulty_guide}\n"
        "Variety rules: Cover distinct subtopics and mix formats across these angles: {angles}.\n"
        "Constraints: Exactly 4 distinct non-empty options per question, integer correctOptionIndex in 0..3, "
        "concise explanation under 25 words, and NEVER repeat or paraphrase questions in the avoid list.",
    ),
    (
        "human",
        "Generate {count} original {difficulty}-difficulty MCQs for {scope}.\n"
        "Variation seed: {variation_seed}\n"
        "Avoid repeating these existing questions:\n{avoid_block}",
    ),
])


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


def _build_scope(section: Literal["general", "course"], topic_label: str) -> str:
    if section == "general":
        return (
            f'General Aptitude focusing on "{topic_label}" '
            "(quantitative analysis, mathematics, logical reasoning, or verbal aptitude as relevant)"
        )
    return f'the Course-Specific subject "{topic_label}"'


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


def build_chain(model: str, max_tokens: int, api_key: str, fallback_model: str | None = None, schema=QuestionBatch, prompt=PROMPT):
    """Builds a LangChain LCEL chain with openai/gpt-oss-20b as the fallback model."""
    structured = _build_structured_llm(model, max_tokens, api_key, schema=schema)
    resolved_fallback = fallback_model or os.getenv("GROQ_FALLBACK_MODEL") or FALLBACK_GROQ_MODEL
    if resolved_fallback and resolved_fallback != model:
        structured = structured.with_fallbacks([_build_structured_llm(resolved_fallback, max_tokens, api_key, schema=schema)])
    return prompt | structured


async def agenerate_questions(
    *,
    section: Literal["general", "course"],
    topic_label: str,
    difficulty: Literal["easy", "medium", "hard"] = "medium",
    count: int = 5,
    exclude_questions: list[str] | None = None,
    api_key: str | None = None,
    model: str | None = None,
    chain_factory: Callable[[str, int, str], object] = build_chain,
) -> dict:
    """Generates varied, schema-validated MCQs via LangChain + Groq in small batches."""
    resolved_key = api_key or os.getenv("GROQ_API_KEY", "")
    if not resolved_key:
        raise RuntimeError("GROQ_API_KEY is missing in environment configuration")

    resolved_model = model or os.getenv("GROQ_MODEL") or DEFAULT_GROQ_MODEL
    total_needed = max(1, min(int(count or 5), 25))
    avoid_list = [q.strip() for q in (exclude_questions or []) if str(q).strip()]
    seen_stems = {_normalize_stem(q) for q in avoid_list}

    collected: list[dict] = []
    max_rounds = (total_needed + MAX_QUESTIONS_PER_BATCH - 1) // MAX_QUESTIONS_PER_BATCH + 2

    for _ in range(max_rounds):
        if len(collected) >= total_needed:
            break

        batch_count = min(MAX_QUESTIONS_PER_BATCH, total_needed - len(collected))
        max_tokens = min(4000, batch_count * 550 + 800)
        chain = chain_factory(resolved_model, max_tokens, resolved_key)

        angles = ", ".join(random.sample(QUESTION_ANGLES, k=min(len(QUESTION_ANGLES), max(3, batch_count))))
        recent_avoid = avoid_list[-25:]
        avoid_block = "\n".join(f"- {q}" for q in recent_avoid) if recent_avoid else "- None"

        result = await chain.ainvoke({
            "section": section,
            "scope": _build_scope(section, topic_label.strip()),
            "difficulty": difficulty,
            "difficulty_guide": DIFFICULTY_GUIDES.get(difficulty, DIFFICULTY_GUIDES["medium"]),
            "angles": angles,
            "count": batch_count,
            "variation_seed": uuid.uuid4().hex[:8],
            "avoid_block": avoid_block,
        })

        batch = result if isinstance(result, QuestionBatch) else QuestionBatch.model_validate(result)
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
