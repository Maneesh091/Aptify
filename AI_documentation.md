# AI Integration Documentation (`AI_Integration/`)

This document explains the architecture, file structure, internal logic, API contract, and test suite of the `AI_Integration/` folder in **Aptify**.

---

## 1. Overview & Purpose

`AI_Integration/` is a standalone **pure-Python FastAPI + LangChain microservice** responsible for generating validated, varied, non-duplicate multiple-choice questions (MCQs) via **Groq's LLM API**.

Its core design goals are:
- **Minimal Python glue code** built primarily on LangChain (`ChatPromptTemplate`, `ChatGroq`, `InMemoryRateLimiter`, `.with_structured_output()`, and `.with_fallbacks()`).
- **Schema-enforced reliability**: Every MCQ is validated through Pydantic (`MCQ`, `QuestionBatch`) and Groq's `json_schema` strict structured output with automatic fallback to `json_mode` and fallback model `openai/gpt-oss-20b`.
- **Two-stage topic variety**: Breaks the requested subject into distinct non-overlapping subtopics (`SubtopicPlan` + `PLAN_PROMPT`) before authoring 1 MCQ per subtopic (`QuestionBatch` + `AUTHOR_PROMPT`) tailored to `easy`, `medium`, or `hard` difficulty, with a unique per-batch seed and `excludeQuestions` stem filtering so cached questions are never repeated.
- **Cache-first efficiency**: The Node.js `backend/` queries MongoDB `QuestionCache` by `{ topicKey, difficulty }` first and calls `AI_Integration/` only when cached questions are insufficient or when an admin pre-warms the Question Library.

---

## 2. End-to-End Request Flow

```mermaid
flowchart LR
    BE["Backend (questionCacheHelper.js)"] -->|"1. Query QuestionCache"| DB[("MongoDB")]
    BE -->|"2. Cache Miss + excludeQuestions<br/>(aiServiceClient.js -> POST /generate)"| API["AI_Integration/app.py (FastAPI :8000)"]
    API -->|"3. Batch loop (<= 5 per call)"| GEN["AI_Integration/generator.py (agenerate_questions)"]
    GEN -->|"4a. PLAN_PROMPT | SubtopicPlan"| LC["ChatGroq (Primary: openai/gpt-oss-120b)"]
    LC -->|"4b. AUTHOR_PROMPT | QuestionBatch"| LC
    LC -->|"Fallback on failure"| FB["ChatGroq (Fallback: openai/gpt-oss-20b)"]
    LC -->|"5. Validated & deduplicated MCQs"| BE
    BE -->|"6. Insert unique MCQs"| DB
```

---

## 3. Folder Structure

```text
AI_Integration/
├── __init__.py              # Package exports (agenerate_questions, generate_questions)
├── app.py                   # FastAPI HTTP server (/health, /generate)
├── generator.py             # LangChain pipeline, Pydantic schemas, prompt rules, batching & dedup
├── requirements.txt         # Python dependencies
└── tests/
    └── test_generator.py    # Pytest unit & FastAPI endpoint tests
```

---

## 4. Detailed Inside Look at Each File

### 4.1 `AI_Integration/requirements.txt`
Lists the Python dependencies required by the service and its test suite:
- `fastapi>=0.115.0` & `uvicorn>=0.30.0`: HTTP API server and ASGI runner.
- `langchain-core>=1.0.0` & `langchain-groq>=1.0.0`: Prompt templates, rate limiter (`InMemoryRateLimiter`), LCEL runnables, and `ChatGroq` client.
- `pydantic>=2.0.0`: Request payload and MCQ output validation.
- `python-dotenv>=1.0.0`: Loads environment variables from `backend/.env` and root `.env`.
- `pytest>=8.0.0`: Automated test runner.

---

### 4.2 `AI_Integration/__init__.py`
Exposes the two public generation functions at package level:
- `agenerate_questions` (async, used by FastAPI)
- `generate_questions` (sync wrapper using `asyncio.run`)

---

### 4.3 `AI_Integration/app.py`
Minimal FastAPI application (`app = FastAPI(title="Aptify AI Integration", version="2.0.0")`) exposing the HTTP interface consumed by `backend/src/services/aiServiceClient.js`.

#### Request Model: `GenerateRequest`
| Field | Type / Constraint | Default | Description |
| --- | --- | --- | --- |
| `topicLabel` | `str` (`min_length=1`) | Required | Core subject or topic name (e.g., `"Operating Systems"`, `"Quantitative Aptitude"`) |
| `subtopicLabel` | `str` | `""` | Optional focused subtopic under `topicLabel` (e.g., `"Deadlocks"`, `"Percentages & Profit-Loss"`) |
| `difficulty` | `"easy" \| "medium" \| "hard"` | `"medium"` | Selects difficulty rubric in `DIFFICULTY_GUIDES` |
| `count` | `int` (`1 <= count <= 25`) | `5` | Number of unique MCQs requested |
| `excludeQuestions` | `list[str]` | `[]` | Existing question stems to avoid repeating or paraphrasing |

#### Endpoints
- **`GET /health`**: Returns `{"ok": true, "service": "aptify-ai-integration"}` for service readiness checks.
- **`POST /generate`**: Validates the body via `GenerateRequest`, calls `await agenerate_questions(...)`, and returns `{"questions": [...], "model": "..."}`. Any `RuntimeError` (e.g., missing `GROQ_API_KEY`) or upstream failure is mapped cleanly to HTTP `502` with a descriptive `detail` message.

---

### 4.4 `AI_Integration/generator.py`
Contains the complete LangChain generation engine, schemas, diversity controls, rate limiter, and deduplication loop.

#### Environment Loading
At module import (`lines 15–17`), `load_dotenv(..., override=False)` loads:
1. `backend/.env`
2. Repo-root `.env`

Because `override=False` is set, any environment variables already injected into the shell or process take precedence.

#### Core Constants & Rate Limiter
- `DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"` (overridable via `GROQ_MODEL` env var).
- `FALLBACK_GROQ_MODEL = "openai/gpt-oss-20b"` (overridable via `GROQ_FALLBACK_MODEL` env var).
- `MAX_QUESTIONS_PER_BATCH = 5`: Keeps each LLM call compact so output fits comfortably inside token limits with fast latency.
- `MAX_RETRIES = 1`: Limits LangChain's `ChatGroq` client to at most 1 automatic retry per invocation.
- `RATE_LIMITER = InMemoryRateLimiter(requests_per_second=4.0, check_every_n_seconds=0.1, max_bucket_size=8.0)`: Shared across all concurrent FastAPI requests in the persistent `uvicorn` process to pace outgoing Groq requests smoothly.

- **Two-Stage Subtopic & Difficulty Pipeline**:
  - Uses `_format_scope(topic_label, subtopic_label)` (`"{topic_label} — {subtopic_label}"` when a subtopic is given) so generation stays tightly scoped to the selected subject and subtopic.
  - **`DIFFICULTY_GUIDES`**:
    - `easy`: Core definitions, fundamental rules, and direct single-step recall or arithmetic with clear distractors.
    - `medium`: Multi-step application, scenario or trace reasoning, and practical trade-offs with plausible distractors.
    - `hard`: Synthesis across concepts, subtle edge cases, failure/complexity analysis, and tight distractors.
- **Stage 1 — `PLAN_PROMPT` (`ChatPromptTemplate` -> `SubtopicPlan`)**:
  - Breaks `{scope_focus}` into `{count}` distinct, non-overlapping subtopic angles tailored to `{difficulty}`, injected with `{variation_seed}` (`uuid4().hex[:8]`) and `{avoid_block}` so angles never repeat previously generated stems.
- **Stage 2 — `AUTHOR_PROMPT` (`ChatPromptTemplate` -> `QuestionBatch`)**:
  - Receives the numbered `{subtopics_block}` alongside `{topic_label}`, `{subtopic_label}`, `{scope_focus}`, `{difficulty}`, `{difficulty_guide}`, `{variation_seed}`, and `{avoid_block}`.
  - Authors 1 original MCQ per assigned subtopic with 4 distinct non-empty options, integer `correctOptionIndex` in `0..3`, an explanation under 25 words, and instructions to wrap any multi-line code snippet, SQL query, terminal output, or structured table inside markdown triple-backtick code fences separated from question prose.

#### Pydantic Output Schemas & Validators
- **`SubtopicPlan(BaseModel)`**:
  - `subtopics: list[str]` — validated by `_clean_subtopics` (strips whitespace and rejects empty subtopic lists).
- **`MCQ(BaseModel)`**:
  - `questionText: str`, `explanation: str` — validated by `_non_empty_text` (strips whitespace, rejects empty strings).
  - `options: list[str]` — validated by `_four_distinct_options` (must contain exactly 4 non-empty strings that are unique case-insensitively).
  - `correctOptionIndex: int` — validated by `_valid_index` (must satisfy `0 <= value <= 3`).
- **`QuestionBatch(BaseModel)`**:
  - `questions: list[MCQ]` — validated by `_non_empty_batch` (rejects empty question lists).

#### Model & Fallback Chain Construction
- **`_build_structured_llm(model_name, max_tokens, api_key, schema=QuestionBatch)`**:
  - Instantiates `ChatGroq` with `temperature=0.75`, `max_tokens`, `max_retries=MAX_RETRIES`, `rate_limiter=RATE_LIMITER`, and `reasoning_effort="low"` when `"gpt-oss"` is in `model_name`.
  - For `gpt-oss` models, binds `with_structured_output(schema, method="json_schema", strict=True)` and attaches `.with_fallbacks([llm.with_structured_output(schema, method="json_mode")])` so constrained decoding is preferred with a JSON-mode fallback.
  - For other models, uses `method="json_mode"`.
- **`build_chain(model, max_tokens, api_key, fallback_model=None, schema=QuestionBatch, prompt=AUTHOR_PROMPT)`**:
  - Builds the primary structured runnable for `model` and attaches `.with_fallbacks([_build_structured_llm(resolved_fallback, ...)])` using `GROQ_FALLBACK_MODEL` / `FALLBACK_GROQ_MODEL` (default `"openai/gpt-oss-20b"`) whenever `resolved_fallback != model`.
  - Returns the LCEL runnable `prompt | structured`.

#### Two-Stage Generation & Deduplication Loop: `agenerate_questions(...)`
1. Validates `GROQ_API_KEY` is present and clamps requested `count` between `1` and `25`.
2. Builds `avoid_list` and `seen_stems` (normalized via `_normalize_stem`, which strips punctuation and lowercases text for duplicate detection).
3. Iterates up to `max_rounds = ceil(total_needed / 5) + 2`:
   - Requests `batch_count = min(5, remaining)` with a fresh `variation_seed` and up to the 25 most recent `avoid_list` items.
   - **Stage 1**: Builds `plan_chain` (`schema=SubtopicPlan`, `prompt=PLAN_PROMPT`, `max_tokens=600`) and invokes it to obtain up to `batch_count` subtopics.
   - **Stage 2**: Builds `author_chain` (`schema=QuestionBatch`, `prompt=AUTHOR_PROMPT`, `max_tokens=min(4000, batch_count * 550 + 800)`) with `{subtopics_block}` and generates the batch.
   - Filters results through `seen_stems`, appends accepted stems to `avoid_list` so subsequent batches never repeat earlier batches, and stops once `total_needed` unique questions are collected.
4. Returns `{"questions": collected[:total_needed], "model": resolved_model}`.

---

### 4.5 `AI_Integration/tests/test_generator.py`
Pytest suite verifying the AI module offline (no live Groq network calls required):
1. `test_pydantic_schema_rejects_invalid_options_and_index` — Confirms duplicate options and out-of-range `correctOptionIndex` raise `ValueError`.
2. `test_two_stage_prompts_format_subject_subtopics_and_difficulty` — Verifies `PLAN_PROMPT` and `AUTHOR_PROMPT` format the requested subject, planned subtopics, difficulty guidelines, `variation_seed`, and `avoid_block`.
3. `test_agenerate_questions_runs_two_stage_pipeline_and_deduplicates` — Uses fake `RunnableLambda` runnables for both `SubtopicPlan` and `QuestionBatch` to verify subtopic propagation, `exclude_questions` filtering, cross-batch deduplication, and `MAX_RETRIES == 1`.
4. `test_fastapi_health_and_generate_endpoints` — Uses FastAPI `TestClient` to verify `GET /health` and `POST /generate` (without `section`).
5. `test_build_chain_uses_gpt_oss_20b_as_fallback_model` — Monkeypatches `ChatGroq` to verify `openai/gpt-oss-120b` falls back to `openai/gpt-oss-20b` when the primary model fails.

---

## 5. Backend Connection (`backend/`)

The Node.js backend interacts with `AI_Integration/` through two services:
- **`backend/src/services/aiServiceClient.js`**: Sends HTTP `POST` requests (`topicLabel`, `subtopicLabel`, `difficulty`, `count`, `excludeQuestions`) to `${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/generate` and translates HTTP/network errors into clear messages.
- **`backend/src/services/questionCacheHelper.js`**: Queries MongoDB `QuestionCache` by `{ topicKey, subtopicKey, difficulty }` first; on cache miss (or `forceRefresh`), forwards all existing cached `questionText` stems across that `(topicKey, subtopicKey)` scope as `excludeQuestions` to `generateQuestions(...)`, deduplicates returned items via normalized `questionKey`, and persists unique MCQs under the compound unique index `{ topicKey: 1, subtopicKey: 1, questionKey: 1 }`.

---

## 6. Running & Testing Locally

1. **Install Python dependencies**:
   ```powershell
   pip install -r AI_Integration/requirements.txt
   ```
2. **Environment variables** (`.env` at repo root or `backend/.env`):
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=openai/gpt-oss-120b
   GROQ_FALLBACK_MODEL=openai/gpt-oss-20b
   AI_SERVICE_URL=http://127.0.0.1:8000
   ```
3. **Start the FastAPI AI microservice**:
   ```powershell
   uvicorn AI_Integration.app:app --port 8000 --reload
   ```
4. **Run the Python test suite**:
   ```powershell
   pytest AI_Integration/tests/ -v
   ```
