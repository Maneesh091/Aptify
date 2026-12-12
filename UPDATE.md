# Developer Update & Setup Guide (`UPDATE.md`)

This guide helps teammates pull, configure, and test the latest Aptify updates (60-Subject / 579-Subtopic Catalog, Student Notifications, Admin Folder Question Library, Email OTP Verification, Profile Photo Upload, and Responsive UI Polish).

---

## 1. Install Dependencies & Re-Seed Catalog

After pulling, make sure dependencies and the updated subject/subtopic catalog are synced:

```powershell
pip install -r AI_Integration/requirements.txt
npm --prefix backend install
npm --prefix frontend install
npm --prefix backend run seed
```

> **Catalog & Unique Question Cache**: Seeding syncs **60 Core Subjects & 579 Subtopics** (`backend/src/data/subjectCatalog.js`) and builds the `QuestionCache` unique compound index `{ topicKey: 1, subtopicKey: 1, questionKey: 1 }`. Always restart `uvicorn AI_Integration.app:app --port 8000 --reload` so the Python service runs the latest `subtopicLabel` schema and code-fence prompt formatting.

---

## 2. Configure Email (SMTP) in `backend/.env`

Add these keys from `backend/.env.example` into your local `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_app_password
SMTP_FROM="Aptify <your_email@gmail.com>"
```

> **Gmail Tip**: Use a **Google App Password** (not your regular Gmail password) with 2-Step Verification enabled.  
> **Important**: `nodemon` does **not** automatically reload `.env` edits—restart the backend server (`Ctrl+C` then `npm --prefix backend run dev`, or type `rs` in the `nodemon` terminal) whenever you edit `backend/.env`.

---

## 3. Updated User Onboarding & Auth Flow

```mermaid
flowchart LR
    H["/ (HomePage)"] -->|"Not signed in: Sign Up"| A["/auth?mode=register"]
    H -->|"Signed in: Go to Dashboard →"| D["/dashboard or /admin"]
    A -->|"1. Submit details"| REQ["POST /api/auth/register/request-otp"]
    REQ -->|"Sends 6-digit code"| MAIL["Email Inbox"]
    A -->|"2. Enter 6-digit OTP"| VER["POST /api/auth/register/verify-otp"]
    VER -->|"Verified + JWT Cookie"| D
```

---

## 4. Behavioral Changes to Keep in Mind

1. **Direct `/api/auth/register` Disabled**:
   - Calling `POST /api/auth/register` now returns HTTP `400` (`"Email OTP verification is required to create an account"`).
   - Use `POST /api/auth/register/request-otp` followed by `POST /api/auth/register/verify-otp`.
   - Existing/seeded users (like `admin@aptify.local`) still sign in normally via `POST /api/auth/login`.
2. **Root Route (`/`) Behavior**:
   - `/` renders `HomePage.jsx` for both guests and signed-in users, featuring a fixed-height looping subject preview, review carousel, minimal footer, and **`Go to Dashboard`** navigation.
3. **Unified Practice Flow, Notifications & Avatar API**:
   - Students create custom practice tests using the inline Core Subject & Subtopic type-to-filter selector in `/dashboard/practice` and search scheduled tests with the unified single-bar filter.
   - Admin-published test notifications arrive via `GET /api/notifications` (`PATCH /api/notifications/read`), making the top-right notification pill ring and glow until opened or marked read.
   - Profile avatars upload cleanly via `PATCH /api/auth/avatar` and `DELETE /api/auth/avatar` (≤ 2 MB PNG/JPG/WebP).
   - Light/Dark styling uses Warm Light & Warm Dark CSS variables in `frontend/src/index.css` with radial theme transitions in `ThemeContext.jsx`. Avoid hardcoding hex colors in components so both themes stay consistent.

---

## 5. Quick Verification Checklist

Run these checks locally before pushing:

```powershell
# 1. Python AI unit & endpoint tests (5 tests)
pytest AI_Integration/tests/ -v

# 2. Backend unit tests (9 tests)
npm --prefix backend test

# 3. Frontend production bundle
npm --prefix frontend run build
```

**Manual Smoke Test**:
1. Open `http://localhost:5173/` → confirm the looping subject preview, review carousel, and Light/Dark radial reveal work without vertical layout shift.
2. Open `/dashboard/practice` → type in **Core Subject** & **Subtopic** to select from the 60/579 catalog, verify the minimal scheduled search bar (`subject`, `subtopic`, `difficulty`), and inspect the top-right **Notifications** bell + scroll-stacked cards on mobile.
3. Open `/admin/questions` → click any cached subject card to inspect its centered translucent folder window and per-question `Remove` confirmation.
