# AI Integration Documentation (`AI_Integration/`)

This document explains the architecture, file structure, internal logic, API contract, and test suite of the `AI_Integration/` folder in **Aptify**.

---

## 1. Overview & Purpose

`AI_Integration/` is a standalone **pure-Python FastAPI + LangChain microservice** responsible for generating validated, varied, non-duplicate multiple-choice questions (MCQs) via **Groq's LLM API**.

Its core design goals are:
- **Minimal Python glue code** built primarily on LangChain (`ChatPromptTemplate`, `ChatGroq`, `InMemoryRateLimiter`, `.with_structured_output()`, and `.with_fallbacks()`).
- **Schema-enforced reliability**: Every MCQ is validated through Pydantic (`MCQ`, `QuestionBatch`) and Groq's `json_schema` strict structured output with automatic fallback to `json_mode` and fallback model `openai/gpt-oss-20b`.
- **Topic & difficulty variety**: Tailors prompts with explicit difficulty rubrics (`easy`, `medium`, `hard`), randomized cognitive angles, a unique per-batch seed, and an exclusion list (`excludeQuestions`) so existing cached questions are never repeated.
- **Cache-first efficiency**: The Node.js `backend/` queries MongoDB `QuestionCache` first and calls `AI_Integration/` only when cached questions are insufficient or when an admin pre-warms the Question Library.

---

## 2. End-to-End Request Flow

```mermaid
flowchart LR
    BE["Backend (questionCacheHelper.js)"] -->|"1. Query QuestionCache"| DB[("MongoDB")]
    BE -->|"2. Cache Miss + excludeQuestions<br/>(aiServiceClient.js -> POST /generate)"| API["AI_Integration/app.py (FastAPI :8000)"]
    API -->|"3. Batch loop (<= 5 per call)"| GEN["AI_Integration/generator.py (agenerate_questions)"]
    GEN -->|"4. PROMPT | structured"| LC["ChatGroq (Primary: openai/gpt-oss-120b)"]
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
| `section` | `"general" \| "course"` | `"course"` | Determines General Aptitude vs. Course-Specific prompt framing |
| `topicLabel` | `str` (`min_length=1`) | Required | Subject or topic name (e.g., `"Operating Systems"`, `"Logical Reasoning"`) |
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

#### Topic & Difficulty Diversity Controls
- **`DIFFICULTY_GUIDES`**:
  - `easy`: Core definitions, fundamental rules, and direct single-step recall/arithmetic with clear distractors.
  - `medium`: Multi-step application, scenario/code tracing, and concept trade-offs with plausible misconception distractors.
  - `hard`: Synthesis across multiple sub-concepts, subtle edge cases, complexity/failure analysis, and tight distractors.
- **`QUESTION_ANGLES`**: Pool of 6 cognitive styles (`"conceptual principle"`, `"applied real-world scenario"`, `"step-by-step calculation or trace"`, `"edge case or counterexample"`, `"comparison and trade-off"`, `"error diagnosis"`).
- **`PROMPT` (`ChatPromptTemplate`)**:
  - **System message**: Instructs the model on strict JSON structure, injects `{difficulty}` and `{difficulty_guide}`, enforces variety across sampled `{angles}`, requires 4 distinct non-empty options, integer `correctOptionIndex` in `0..3`, explanation under 25 words, and strict non-repetition of avoided questions.
  - **Human message**: Injects `{count}`, `{difficulty}`, `{scope}` (formatted by `_build_scope(section, topic_label)`), a fresh per-batch random `{variation_seed}` (`uuid4().hex[:8]`), and `{avoid_block}` (up to the 25 most recent excluded questions).

#### Pydantic Output Schemas & Validators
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
- **`build_chain(model, max_tokens, api_key, fallback_model=None, schema=QuestionBatch, prompt=PROMPT)`**:
  - Builds the primary structured runnable for `model`.
  - Resolves `resolved_fallback = fallback_model or os.getenv("GROQ_FALLBACK_MODEL") or FALLBACK_GROQ_MODEL` (default `"openai/gpt-oss-20b"`).
  - If `resolved_fallback != model`, chains `.with_fallbacks([_build_structured_llm(resolved_fallback, ...)])`.
  - Returns the LCEL runnable `prompt | structured`.

#### Generation & Deduplication Loop: `agenerate_questions(...)`
1. Validates `GROQ_API_KEY` is present and clamps requested `count` between `1` and `25`.
2. Builds `avoid_list` and `seen_stems` (normalized via `_normalize_stem`, which strips punctuation and lowercases text for duplicate detection).
3. Iterates up to `max_rounds = ceil(total_needed / 5) + 2`:
   - Requests `batch_count = min(5, remaining)` with `max_tokens = min(4000, batch_count * 550 + 800)`.
   - Samples `QUESTION_ANGLES`, generates a new `variation_seed`, and passes the latest 25 `avoid_list` items.
   - Invokes `await chain.ainvoke(...)`, validates into `QuestionBatch`, skips any item whose `_normalize_stem` is already in `seen_stems`, appends accepted stems to `avoid_list` so subsequent batches never repeat earlier batches, and stops once `total_needed` unique questions are collected.
4. Returns `{"questions": collected[:total_needed], "model": resolved_model}`.

---

### 4.5 `AI_Integration/tests/test_generator.py`
Pytest suite verifying the AI module offline (no live Groq network calls required):
1. `test_pydantic_schema_rejects_invalid_options_and_index` — Confirms duplicate options and out-of-range `correctOptionIndex` raise `ValueError`.
2. `test_prompt_injects_difficulty_rubric_topic_and_avoid_list` — Verifies `PROMPT` formats difficulty guidelines, course scope, `variation_seed`, and `avoid_block`.
3. `test_agenerate_questions_deduplicates_and_batches` — Uses a fake `RunnableLambda` to verify `exclude_questions` filtering, cross-batch deduplication, and `MAX_RETRIES == 1`.
4. `test_fastapi_health_and_generate_endpoints` — Uses FastAPI `TestClient` to verify `GET /health` and `POST /generate`.
5. `test_build_chain_uses_gpt_oss_20b_as_fallback_model` — Monkeypatches `ChatGroq` to verify `openai/gpt-oss-120b` falls back to `openai/gpt-oss-20b` when the primary model fails.

---

## 5. Backend Connection (`backend/`)

The Node.js backend interacts with `AI_Integration/` through two services:
- **`backend/src/services/aiServiceClient.js`**: Sends HTTP `POST` requests to `${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/generate` and translates HTTP/network errors into clear messages.
- **`backend/src/services/questionCacheHelper.js`**: Queries MongoDB `QuestionCache` first; on cache miss (or `forceRefresh`), forwards all existing cached `questionText` stems as `excludeQuestions` to `generateQuestions(...)`, deduplicates returned items, and persists new MCQs in MongoDB.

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
