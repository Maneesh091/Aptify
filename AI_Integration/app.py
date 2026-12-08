from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from .generator import agenerate_questions

app = FastAPI(title="Aptify AI Integration", version="2.0.0")


class GenerateRequest(BaseModel):
    section: Literal["general", "course"] = "course"
    topicLabel: str = Field(min_length=1)
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    count: int = Field(default=5, ge=1, le=25)
    excludeQuestions: list[str] = Field(default_factory=list)


@app.get("/health")
async def health():
    return {"ok": True, "service": "aptify-ai-integration"}


@app.post("/generate")
async def generate(req: GenerateRequest):
    try:
        return await agenerate_questions(
            section=req.section,
            topic_label=req.topicLabel,
            difficulty=req.difficulty,
            count=req.count,
            exclude_questions=req.excludeQuestions,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {exc}") from exc
