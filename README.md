# Aptify — MERN + LangChain Groq AI Aptitude Platform (v2.0)

Modular MERN platform featuring two exam sections (**General Aptitude** and **Course-Specific**), a pure-Python **FastAPI + LangChain** (`langchain-groq`) question generation service (`openai/gpt-oss-120b` primary with `openai/gpt-oss-20b` fallback) with MongoDB caching, a Warm Light/Dark editorial UI, interactive 3D Topic Mastery Web, timed exam tools, and an Admin Control Center.

> For a deep dive into the Python/LangChain AI microservice internals, see [AI_documentation.md](./AI_documentation.md).

## System Architecture

```mermaid
flowchart LR
    U["Student / Admin"] --> FE["Frontend (React + Tailwind CSS)"]
    FE -->|"REST API + JWT Cookie"| BE["Backend (Node.js + Express)"]
    BE -->|"Users, Tests, Attempts & DailyThought"| DB[("MongoDB")]
    BE -->|"1. Check QuestionCache"| DB
    BE -->|"2. Cache Miss + excludeQuestions (HTTP)"| AI["AI_Integration (Python + FastAPI + LangChain)"]
    AI -->|"Primary: openai/gpt-oss-120b<br/>Fallback: openai/gpt-oss-20b"| Groq["Groq LLM API"]
    AI -->|"3. Cache Unique MCQs"| DB
```

## Key Features (v2.0)

- **Pure-Python LangChain AI Microservice**: Generates schema-validated, non-repeating MCQs tailored to section, topic, and difficulty (`easy` / `medium` / `hard`) with automatic fallback to `openai/gpt-oss-20b` and shared rate limiting.
- **Classic Editorial UI + Dual Themes**: Warm Light (parchment) and Warm Dark (charcoal) themes, collapsible floating sidebar (`Ctrl/Cmd + B`), dedicated section routes, styled expanders, and confirmation warnings before crucial actions.
- **Interactive 3D Topic Mastery Web & Daily Reflection**: 360° orbitable 3D radar prism comparing average vs. best subject scores, paired with a zero-LLM curated **Thought of the Day** preserved uniquely per calendar date.
- **Focused Timed Exam Runner**: Countdown auto-submit, **Mark for Review** (`M`), **Clear Choice**, **Option Elimination** (`×` / right-click), `A-`/`A+` text scaling, live Answered/Unanswered/Marked navigator filters, and instant result breakdowns.

## Folder Structure

- `AI_Integration/` — Pure Python FastAPI + LangChain (`langchain-groq`) microservice with Pydantic schema validation, difficulty rubrics, varied question angles, and anti-repeat filtering. See [AI_documentation.md](./AI_documentation.md).
- `backend/` — Express.js + Mongoose API, JWT cookie auth, cache-first question service, curated daily thought service, and grading engine.
- `frontend/` — React 19 + Vite + Tailwind CSS v4 client.

## Quick Setup

1. **Configure Environment (`.env` or `backend/.env`)**:
   Copy `backend/.env.example` to `.env` (repo root) or `backend/.env` and set your `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, and `AI_SERVICE_URL`.

2. **Install Dependencies**:
   ```powershell
   pip install -r AI_Integration/requirements.txt
   npm --prefix backend install
   npm --prefix frontend install
   ```

3. **Seed Starter Topics & Sample Tests**:
   ```powershell
   npm --prefix backend run seed
   ```

4. **Run AI Service, Backend & Frontend**:
   ```powershell
   uvicorn AI_Integration.app:app --port 8000 --reload
   npm --prefix backend run dev
   npm --prefix frontend run dev
   ```
   Open `http://localhost:5173`.

## Running Tests & Build Verification

```powershell
pytest AI_Integration/tests/ -v
npm --prefix backend test
npm --prefix frontend run build
```
