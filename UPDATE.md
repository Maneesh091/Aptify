# Developer Update & Setup Guide (`UPDATE.md`)

This guide helps teammates pull, configure, and test the latest Aptify updates (Email OTP Verification, Unified Subject Practice, Two-Stage AI Pipeline, and UI Enhancements).

---

## 1. Install New Dependencies

`nodemailer` was added to `backend/package.json`. After pulling, run:

```powershell
npm --prefix backend install
npm --prefix frontend install
```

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
   - `/` now renders `HomePage.jsx` for both guests and signed-in users.
   - Authenticated users can move straight into `/dashboard` or `/admin` using the top **`Go to Dashboard →`** button.
3. **Unified Practice Flow & Theme Variables**:
   - Students now practice any subject from a single unified route (`/dashboard/practice`), with `/dashboard/general` and `/dashboard/course` redirecting automatically.
   - Light/Dark styling uses Warm Light & Warm Dark CSS variables in `frontend/src/index.css` with radial theme transitions in `ThemeContext.jsx`. Avoid hardcoding hex colors in components so both Light and Dark themes stay consistent.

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
1. Open `http://localhost:5173/` → confirm `HomePage` renders with smooth reveal transitions, animated 3-line mobile menu, and circular Light/Dark theme transition.
2. Click **Sign Up** → fill in Name, real Email, Password, Role → click **Send Verification Code**.
3. Check your email inbox for the 6-digit OTP → enter it → verify account creation and redirect to `/dashboard` (or `/admin`).
4. Open `/dashboard/practice` → test the custom subject practice form (preset time limits), Green/Yellow/Red difficulty badges, and scroll-stacked test cards on a mobile viewport.
