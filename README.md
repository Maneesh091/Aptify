# Aptify — MERN + LangChain Groq AI Practice Platform

Modular MERN assessment platform featuring a **unified subject practice & scheduled tests workspace**, a pure-Python **FastAPI + LangChain** (`langchain-groq`) two-stage question generation service (`openai/gpt-oss-120b` primary with `openai/gpt-oss-20b` fallback) with MongoDB caching, a Warm Light/Dark editorial UI with radial theme transitions, interactive 3D Topic Mastery Web, timed exam runner tools, and an Admin Control Center.

> For a deep dive into the Python/LangChain AI microservice internals, see [AI_documentation.md](./AI_documentation.md). Also see [CHANGE.md](./CHANGE.md) and [UPDATE.md](./UPDATE.md) for recent changes and setup notes.

## System Architecture

```mermaid
flowchart LR
    U["Student / Admin"] --> FE["Frontend (React + Tailwind CSS)"]
    FE -->|"REST API + JWT Cookie"| BE["Backend (Node.js + Express)"]
    BE -->|"Users, Catalog, Tests, Attempts & Notifications"| DB[("MongoDB")]
    BE -->|"1. Check QuestionCache (topicKey + subtopicKey + difficulty)"| DB
    BE -->|"2. Cache Miss + subtopicLabel + excludeQuestions (HTTP)"| AI["AI_Integration (Python + FastAPI + LangChain)"]
    AI -->|"Two-Stage: SubtopicPlan → QuestionBatch<br/>Primary: openai/gpt-oss-120b · Fallback: openai/gpt-oss-20b"| Groq["Groq LLM API"]
    AI -->|"3. Cache Unique MCQs"| DB
```

## Key Features

- **Curated Subject & Subtopic Flow**: Includes **60 Core Subjects and 579 Subtopics** ([subjectCatalog.js](backend/src/data/subjectCatalog.js)) with live inline type-to-filter selection, **Easy** (green) / **Medium** (yellow) / **Hard** (red) badges, single-bar scheduled test search (by subject, subtopic, or difficulty), and preset time limits inside `/dashboard/practice`.
- **Two-Stage LangChain AI Microservice**: Scopes `SubtopicPlan` and `QuestionBatch` to the selected `topicLabel` and `subtopicLabel`, isolates code/tables into formatted code blocks, prevents cross-difficulty question duplication via unique `(topicKey, subtopicKey, questionKey)` caching, and falls back smoothly to `openai/gpt-oss-20b`.
- **Real-Time Student Notifications**: Top-right sticky notification bar checks for admin-published tests (`/api/notifications`), rings and glows warmly until opened or marked read, centers cleanly as a mobile sheet on phones, and closes automatically on outside tap or page scroll.
- **Responsive Editorial UI + Smooth Transitions**: Warm Light (parchment) and Warm Dark (charcoal) themes with View Transitions circular reveal, custom themed `<SelectField>` dropdowns & `<Expander>` panels, collapsible floating sidebar (`Ctrl/Cmd + B`), click-to-top Aptify emblem, mobile sticky scroll-stacked cards (`MobileFadeStack`), and minimal landing page loop + carousel.
- **Verified Onboarding, Profile Photos & Analytics**: 6-digit email OTP verification, profile avatar uploads (`PATCH/DELETE /api/auth/avatar`), 360° orbitable & tap-interactive **3D Topic Mastery Web**, zero-LLM daily **Thought of the Day**, and segmented **Score Breakdown** reports.
- **Focused Timed Exam Runner & Admin Folder Library**: Formatted monospace code boxes (`QuestionStem`), **Mark for Review** (`M`), **Clear Choice**, **Option Elimination**, `A-`/`A+` text scaling, collapsible mobile Question Navigator, and a centered translucent Folder Window viewer in Admin Question Library with per-question removal.

## Folder Structure

- `AI_Integration/` — Pure Python FastAPI + LangChain (`langchain-groq`) two-stage microservice with Pydantic validation and anti-repeat filtering. See [AI_documentation.md](./AI_documentation.md).
- `backend/` — Express.js + Mongoose API (`60 subjects / 579 subtopics` catalog, JWT cookie auth, avatar uploads, email OTP verification, admin test notifications, unique question caching, and grading engine).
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
