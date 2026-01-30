# VidAi — AI-powered Virtual Teaching Platform

email-->madhav3@gmail.com

password-->Madhav@123

hiihdhdhbfdbd






VidAI – “Vidya + AI”














KrishGuru is a dual-mode AI education system that delivers both classroom teaching and personal tutoring experiences, aligned with NEP/NCERT for Classes 1–12 (focus on 4–10). It uses AI for curriculum-aware explanations, vision-based question analysis, and lifelike TTS.

## Modes
- Teacher Mode (Smart Classroom)
- Tutor Mode (Personal Study Buddy)

## Tech Stack
- Frontend: React, Tailwind CSS, Framer Motion, React Icons, Recharts
- Backend: Node.js, Express (ESM), MongoDB (Cloud)
- AI: Gemini (Google Generative AI), Groq (vision), ElevenLabs (TTS)

## Quick Start
1) Backend (API)
- Copy `server/.env.example` to `server/.env` and fill keys. Do not commit this file.
- Install dependencies and seed sample data.
- Run the dev server.

Commands:
- Install: `npm install --prefix server`
- Seed: `node server/src/scripts/seed.js`
- Dev: `npm run dev --prefix server`
- Tests: `npm test --prefix server`

2) Frontend (React)
- Install dependencies.
- Start the Vite dev server.
- Run UI tests.

Commands:
- Install: `npm install --prefix client`
- Dev: `npm run dev --prefix client`
- Tests: `npm test --prefix client`

## Features Overview
- Teacher Mode: lesson playback, AI explanations (Gemini), educational visuals (Google/Wikimedia), and TTS audio (ElevenLabs).
- Tutor Mode: homework helper with image vision (Groq), note summarization (Gemini), and voice.
- Quizzes: chapter-wise quizzes with instant feedback.
- Progress Tracker: visual performance graphs (Recharts).
- Admin Panel: upsert lessons and quizzes (admin role).
- Auth: JWT-based login/signup for students/teachers/admins.
- Safety: server-side content safety middleware blocks unsafe content.

## Test Coverage (Examples)
Backend (Vitest + Supertest):
- Auth: signup/login tokens
- Lessons: fetch lesson, AI explain (mocked)
- Quizzes: fetch & submit, progress recorded
- AI: summarize, TTS (mocked), vision (mocked)
- Safety: banned content blocked

Frontend (Vitest + RTL):
- Navbar renders brand and auth links
- Login stores token on success
- LessonPlayer explain flow renders explanation

## Environment
- MONGODB_URI (MongoDB Atlas)
- GOOGLE_API_KEY (Gemini)
- GROQ_API_KEY (Vision)
- ELEVENLABS_API_KEY (TTS)
- Optional: GOOGLE_CSE_CX for Google Custom Search Images

## Production Notes
- Add proper role-based admin access controls and audit logs.
- Cache AI responses per chapter/grade to minimize costs.
- Use a media CDN or object storage (S3/GCS) for TTS audio.
- Rate limit and stricter safety layers for public deployments.
- i18n: add language packs and voices for Indian languages.
