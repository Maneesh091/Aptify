# Aptify — MERN + LangChain Groq AI Practice Platform

Modular MERN assessment platform featuring a **unified subject practice & scheduled tests workspace**, a pure-Python **FastAPI + LangChain** (`langchain-groq`) two-stage question generation service (`openai/gpt-oss-120b` primary with `openai/gpt-oss-20b` fallback) with MongoDB caching, a Warm Light/Dark editorial UI with radial theme transitions, interactive 3D Topic Mastery Web, timed exam runner tools, and an Admin Control Center.

> For a deep dive into the Python/LangChain AI microservice internals, see [AI_documentation.md](./AI_documentation.md). Also see [CHANGE.md](./CHANGE.md) and [UPDATE.md](./UPDATE.md) for recent changes and setup notes.

## System Architecture

```mermaid
flowchart LR
    U["Student / Admin"] --> FE["Frontend (React + Tailwind CSS)"]
    FE -->|"REST API + JWT Cookie"| BE["Backend (Node.js + Express)"]
    BE -->|"Users, Tests, Attempts & DailyThought"| DB[("MongoDB")]
    BE -->|"1. Check QuestionCache (topicKey + difficulty)"| DB
    BE -->|"2. Cache Miss + excludeQuestions (HTTP)"| AI["AI_Integration (Python + FastAPI + LangChain)"]
    AI -->|"Two-Stage: SubtopicPlan → QuestionBatch<br/>Primary: openai/gpt-oss-120b · Fallback: openai/gpt-oss-20b"| Groq["Groq LLM API"]
    AI -->|"3. Cache Unique MCQs"| DB
```

## Key Features

- **Unified Subject Flow**: Students pick any subject, difficulty (**Easy** green / **Medium** yellow / **Hard** red), question count, and preset time limit in one unified `/dashboard/practice` workspace, with legacy `/dashboard/general` and `/dashboard/course` routes redirecting smoothly.
- **Two-Stage LangChain AI Microservice**: Plans distinct non-overlapping subtopics (`SubtopicPlan`) before authoring schema-validated MCQs (`QuestionBatch`) tailored to the requested subject and difficulty (`easy` / `medium` / `hard`), with `openai/gpt-oss-20b` fallback and shared rate limiting.
- **Responsive Editorial UI + Smooth Transitions**: Warm Light (parchment) and Warm Dark (charcoal) themes with circular View Transitions radial reveal, animated 3-line navigation toggle, collapsible floating sidebar (`Ctrl/Cmd + B`), click-to-top Aptify emblem/brand, mobile sticky scroll-stacked scheduled test cards, and minimalist confirmation modals.
- **Verified Onboarding & Analytics**: 6-digit email OTP verification for new accounts, 360° orbitable **3D Topic Mastery Web**, zero-LLM daily **Thought of the Day**, and report cards with score-tier rings and segmented **Score Breakdown** bars.
- **Focused Timed Exam Runner**: Countdown auto-submit, **Mark for Review** (`M`), **Clear Choice**, **Option Elimination** (`×` / right-click), `A-`/`A+` text scaling, collapsible mobile Question Navigator, and instant answer reviews.

## Folder Structure

- `AI_Integration/` — Pure Python FastAPI + LangChain (`langchain-groq`) two-stage microservice with Pydantic validation and anti-repeat filtering. See [AI_documentation.md](./AI_documentation.md).
- `backend/` — Express.js + Mongoose API, JWT cookie auth, 6-digit SMTP email OTP verification, cache-first question service, curated daily thought service, and grading engine.
- `frontend/` — React 19 + Vite + Tailwind CSS v4 client.

## Quick Setup

1. **Configure Environment (`.env` or `backend/.env`)**:
   Copy `backend/.env.example` to `.env` (repo root) or `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, `AI_SERVICE_URL`, and `SMTP_*` keys for email OTP verification.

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
