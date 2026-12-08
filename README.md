# Aptify — MERN + Groq AI Aptitude Platform

Modular MERN platform featuring two exam sections (**General Aptitude** and **Course-Specific**), Groq LLM (`openai/gpt-oss-120b`) question generation with MongoDB caching, countdown auto-submit, Student Performance Dashboard, and Admin Control Center.

## Folder Structure

- `AI_Integration/` — Groq API client (`8000` TPS sliding-window limiter, max `1` retry), prompt builder, and JSON validator.
- `backend/` — Express.js + Mongoose API, JWT cookie auth, cache-first question service, and grading engine.
- `frontend/` — React + Vite + Tailwind CSS client.

## Quick Setup

1. **Configure Environment (`backend/.env`)**:
   Copy `backend/.env.example` to `backend/.env` and set your `MONGO_URI`, `JWT_SECRET`, and `GROQ_API_KEY`.

2. **Install Local Dependencies**:
   ```powershell
   npm --prefix backend install
   npm --prefix frontend install
   ```

3. **Seed Starter Topics & Sample Tests**:
   ```powershell
   npm --prefix backend run seed
   ```

4. **Run Backend & Frontend**:
   ```powershell
   npm --prefix backend run dev
   npm --prefix frontend run dev
   ```
   Open `http://localhost:5173`.

