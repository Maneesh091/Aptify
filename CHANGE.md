# Recent Changes (`CHANGE.md`)

Summary of recent updates on `uday-dev`, organized by milestone from latest to earlier.

---

## 0. Unified Subject Flow, Two-Stage AI Pipeline & UI Enhancements

### AI & Backend (`AI_Integration/`, `backend/`)
- **[AI_Integration/generator.py](AI_Integration/generator.py)** & **[AI_Integration/app.py](AI_Integration/app.py)**: Replaced the section-based prompt with a two-stage LangChain LCEL pipeline (`PLAN_PROMPT` + `SubtopicPlan` → `AUTHOR_PROMPT` + `QuestionBatch`) and removed `section` from `POST /generate`.
- **[backend/src/models/](backend/src/models/)** (`Topic.js`, `Test.js`, `QuestionCache.js`): Relaxed `section` (`enum: ['general', 'course', 'unified'], default: 'unified'`) and indexed `QuestionCache` on `{ topicKey: 1, difficulty: 1 }`.
- **[backend/src/services/](backend/src/services/)** & **[backend/src/controllers/](backend/src/controllers/)** (`aiServiceClient.js`, `questionCacheHelper.js`, `testController.js`, `adminController.js`): Unified subject-only question generation and cache lookup, and updated `createOnDemandExam` to save clean subject titles without `(easy)/(medium)/(hard)` tags.

### Frontend (`frontend/`)
- **Unified Subject Practice ([App.jsx](frontend/src/App.jsx), [StudentLayout.jsx](frontend/src/pages/StudentLayout.jsx), [StudentSectionPage.jsx](frontend/src/pages/StudentSectionPage.jsx))**: Merged General Aptitude and Course-Specific into `/dashboard/practice` (`Practice & Scheduled Tests`) with preset duration options (`5`–`45 min`), redirecting legacy `/dashboard/general` and `/dashboard/course` routes.
- **Responsive Mobile Layouts**: Added sticky scroll-stacked scheduled test cards (`MobileStackedTests`) where incoming cards glide over previous cards as earlier cards smoothly scale and fade, a collapsible mobile `<Expander>` Question Navigator ([TestRunnerPage.jsx](frontend/src/pages/TestRunnerPage.jsx)), and mobile card stacks replacing wide tables in [StudentHistoryPage.jsx](frontend/src/pages/StudentHistoryPage.jsx), [AdminDashboard.jsx](frontend/src/pages/AdminDashboard.jsx), and [AdminStudentsPage.jsx](frontend/src/pages/AdminStudentsPage.jsx).
- **UI & Theme Polish ([ThemeContext.jsx](frontend/src/context/ThemeContext.jsx), [UiPrimitives.jsx](frontend/src/components/UiPrimitives.jsx), [index.css](frontend/src/index.css), [AuthPage.jsx](frontend/src/pages/AuthPage.jsx), [HomePage.jsx](frontend/src/pages/HomePage.jsx), [PerformancePage.jsx](frontend/src/pages/PerformancePage.jsx))**:
  - Warm Light (parchment) & Warm Dark (charcoal) themes with View Transitions circular radial reveal from `<ThemeToggle>`.
  - Single-column decluttered [AuthPage.jsx](frontend/src/pages/AuthPage.jsx), `<Reveal>` scroll transitions on [HomePage.jsx](frontend/src/pages/HomePage.jsx), and animated 3-line `<HamburgerButton>` drawers.
  - Semantic Green / Yellow / Red `<DifficultyBadge>` (`Easy` / `Medium` / `Hard`) and `cleanTestTitle()` stripping legacy difficulty suffixes.
  - Triangle-free `<ConfirmDialog>` using a slim accent strip + pulsing beacon pill, click-to-top Aptify `[A]` emblem/name (`scrollToPageTop()`), and tiered score ring + segmented **Score Breakdown** bar on [PerformancePage.jsx](frontend/src/pages/PerformancePage.jsx).

> Verification: `pytest AI_Integration/tests/ -v` (**5 passed**), `npm --prefix backend test` (**9 passed**), `npm --prefix frontend run build` (**61 modules built**).

---

## 1. 6-Digit Email OTP Verification for New Accounts (Prior Milestone)

New users must verify their email with a 6-digit one-time passcode before their account is created in MongoDB.

### Backend (`backend/`)
- **[backend/src/models/EmailOtp.js](backend/src/models/EmailOtp.js)** *(NEW)*: Stores pending registration payloads (`name`, `email`, `passwordHash`, `role`), `otpHash`, `attempts`, `lastSentAt`, and `expiresAt` with a MongoDB TTL index (`expires: 0`) for automatic cleanup after 10 minutes.
- **[backend/src/models/User.js](backend/src/models/User.js)** *(MODIFIED)*: Added `isEmailVerified` (`Boolean`, default `true` for verified signups and existing/seeded users).
- **[backend/src/services/otpService.js](backend/src/services/otpService.js)** *(NEW)*:
  - `generateSixDigitOtp()` — generates a cryptographically random 6-digit code (`crypto.randomInt(100000, 1000000)`).
  - `isValidEmail(email)` — validates email format.
  - `hashOtp` / `verifyOtpHash` — HMAC-SHA256 hash bound to the normalized email with constant-time comparison (`crypto.timingSafeEqual`).
- **[backend/src/services/emailService.js](backend/src/services/emailService.js)** *(NEW)*: Uses `nodemailer` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) to email the 6-digit OTP to the user.
- **[backend/src/controllers/authController.js](backend/src/controllers/authController.js)** & **[backend/src/routes/authRoutes.js](backend/src/routes/authRoutes.js)** *(MODIFIED)*:
  - `POST /api/auth/register/request-otp`: Validates inputs, blocks duplicate emails (`409`), enforces a `30s` resend cooldown (`429`), emails the 6-digit code, and upserts `EmailOtp` (`10m` expiry).
  - `POST /api/auth/register/verify-otp`: Validates the 6-digit OTP (max `5` attempts), creates the verified `User`, deletes the `EmailOtp` record, and sets the HTTP-only JWT cookie.
  - `POST /api/auth/register`: Now returns `400` requiring email OTP verification.
- **[backend/package.json](backend/package.json)** & **[backend/.env.example](backend/.env.example)** *(MODIFIED)*: Added `nodemailer` (`^10.6.5`) and `SMTP_*` environment keys.
- **[backend/tests/aptify.test.js](backend/tests/aptify.test.js)** *(MODIFIED)*: Added unit test verifying 6-digit OTP generation and email-bound HMAC verification.

### Frontend (`frontend/`)
- **[frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx)** *(MODIFIED)*: Replaced direct `register()` with `requestRegisterOtp(payload)` and `verifyRegisterOtp({ email, otp })`.
- **[frontend/src/pages/AuthPage.jsx](frontend/src/pages/AuthPage.jsx)** *(MODIFIED)*: Added a two-step **Create Account** flow (`Send Verification Code` → 6-digit OTP input with `30s` resend timer, `Edit details`, and `Verify & Create Account`).

---

## 2. Royal-Indigo & Slate UI Color Theme

Updated the CSS design tokens without altering any existing dashboard/test page layouts:
- **[frontend/src/index.css](frontend/src/index.css)** *(MODIFIED)*:
  - **Light Mode**: Cool slate-white canvas (`#F8FAFC`), white cards (`#FFFFFF`), soft periwinkle subtle surfaces (`#F1F5FF`), deep slate-navy text (`#0F172A`), and royal indigo-blue accent (`#4355F9`).
  - **Dark Mode**: Midnight-navy canvas (`#0B1120`), dark slate cards (`#111A2E`), cool indigo accent (`#6373FF`), and high-contrast slate text (`#F8FAFC`).
  - **Display Headings**: Aligned `h1, h2, .font-serif-display` to `Plus Jakarta Sans`.
- **[frontend/src/context/ThemeContext.jsx](frontend/src/context/ThemeContext.jsx)** *(MODIFIED)*: Updated theme description comment.

---

## 3. Public Homepage & Navigation Updates

- **[frontend/src/pages/HomePage.jsx](frontend/src/pages/HomePage.jsx)** *(NEW)*: Clean landing page at `/` featuring:
  - Sticky top navbar with **Login** / **Sign Up** for guests, and a **`Go to Dashboard →`** button for signed-in students/admins.
  - Hero section, topic overview cards (`Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Course-Specific`), highlights grid, and bottom CTA banner.
- **[frontend/src/App.jsx](frontend/src/App.jsx)** *(MODIFIED)*: Route `/` now renders `HomePage` instead of immediately redirecting to `/auth` or `/dashboard`.
- **[frontend/src/pages/AuthPage.jsx](frontend/src/pages/AuthPage.jsx)** *(MODIFIED)*: Reads `?mode=register` / `?mode=login` query params and provides a `← Home` navigation button.

---

## 4. Verification Snapshot

- `npm --prefix backend test`: **9 / 9** unit tests passing.
- `npm --prefix frontend run build`: Production Vite build succeeded (`61 modules transformed`).
