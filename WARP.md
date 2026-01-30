# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project overview
- Monorepo with a React + Vite frontend (client) and a Node.js/Express + MongoDB backend (server).
- Backend integrates AI providers for education use-cases: Gemini (text/explanations), Groq (vision Q&A), ElevenLabs (TTS), optional Google CSE for images. Safety and auth are enforced server-side.
- Frontend provides Teacher Mode (smart classroom) and Tutor Mode (personal study) with lesson playback, AI explanations, quizzes, and progress tracking.

Development commands
Setup
- Install backend deps: npm install --prefix server
- Install frontend deps: npm install --prefix client
- Environment (server/.env): set MONGODB_URI, JWT_SECRET, GOOGLE_API_KEY, GROQ_API_KEY, ELEVENLABS_API_KEY; optionally GOOGLE_CSE_CX and CLIENT_ORIGIN.
- Seed sample data (optional): node server/src/scripts/seed.js

Backend (server)
- Dev server (with reload): npm run dev --prefix server
- Start (prod-style): npm start --prefix server
- Tests (Vitest, DB set to krishguru_test): npm test --prefix server
- Run a single test or pattern:
  - Example: MONGODB_DBNAME=krishguru_test npx vitest run server/src/path/to/file.test.js -t "pattern"

Frontend (client)
- Dev (Vite): npm run dev --prefix client
- Build: npm run build --prefix client
- Preview built app: npm run preview --prefix client
- Lint: npm run lint --prefix client
- Tests (Vitest + RTL, jsdom):
  - All tests: (from client) npx vitest
  - Single file: (from client) npx vitest run src/__tests__/Login.test.jsx
  - Single test name: (from client) npx vitest run src/__tests__/Login.test.jsx -t "stores token on success"

High-level architecture
Backend
- Entrypoint: server/src/index.js loads env, connects Mongo (server/src/lib/db.js), and starts HTTP server with app from server/src/server-app.js.
- HTTP app (server-app.js):
  - Middleware: helmet, cors (CLIENT_ORIGIN), morgan, JSON/urlencoded parsers.
  - Static: /media serves generated TTS files.
  - Routes: /api/auth, /api/lessons, /api/ai, /api/quizzes, /api/progress, /api/admin.
  - Health: GET /health returns { ok: true }.
- Persistence: Mongoose via connectDB(uri=MONGODB_URI, dbName=MONGODB_DBNAME|krishguru).
- Security/auth:
  - JWT-based auth: middlewares/auth.js provides requireAuth and requireRole; tokens read from Authorization: Bearer.
  - Content safety: middlewares/safety.js blocks unsafe content by regex scanning request bodies.
- Domain modules:
  - Controllers and routes are split per domain: auth, lesson, quiz, progress, ai, admin.
  - Models: User, Lesson, Quiz, Progress under server/src/models.
  - AI utils: server/src/utils/
    - gemini.js: explainConcept/summarize via Google Generative AI (gemini-1.5-flash).
    - groq.js: analyzeImage with a vision-capable model (e.g., llava) for homework help.
    - tts.js: synthesizeToFile via ElevenLabs, writes to server/media and returns /media URL.
    - images.js: image search via Google CSE; falls back to Wikimedia.
  - Seeding: server/src/scripts/seed.js uses server/src/seed/sampleData.js.

Frontend
- HTTP client: client/src/lib/api.js creates an axios instance with baseURL from VITE_API_BASE (defaults to http://localhost:5000) and attaches Authorization Bearer kg_token from localStorage.
- Auth: client/src/context/AuthContext.jsx manages login/signup/logout, persists kg_token and kg_user, and exposes user/loading state.
- Route protection: client/src/components/ProtectedRoute.jsx redirects to /login if unauthenticated; optional role-based gating.
- Feature pages (non-exhaustive): Landing, Login, Signup, Dashboard, Admin, LessonPlayer, HomeworkHelper, Quiz, Progress.
  - LessonPlayer calls lesson fetch, AI explanation, and TTS endpoints; renders visuals and audio.
- Testing: Vitest configured in client/vite.config.js with jsdom, globals, and setup file at client/src/test/setup.js. Tests live under client/src/__tests__.

Notes derived from README
- Environment keys required for full functionality: MONGODB_URI, GOOGLE_API_KEY, GROQ_API_KEY, ELEVENLABS_API_KEY. GOOGLE_CSE_CX is optional for image search.
- Production considerations highlighted: cache AI responses, serve media via CDN/object storage, add stricter safety and rate limiting, and consider i18n for Indian languages.
