# KrishGuru Technical Documentation

## Project Overview
KrishGuru is an AI-powered educational assistant designed to help students with homework, concept explanations, and quiz generation. It follows the NEP/NCERT guidelines to provide accurate and safe educational content.

## Architecture
The project follows a classic client-server architecture:
- **Frontend (Client)**: Built with React, Vite, and Tailwind CSS. It communicates with the backend via a REST API.
- **Backend (Server)**: Built with Node.js and Express. It uses MongoDB (via Mongoose) for data storage and integrates with various AI services.

### Key Components
- **Homework Helper**: A chat interface that allows students to ask questions and upload images of their work.
- **Quiz Generator**: Generates multiple-choice questions based on subject, grade, and chapter.
- **Lesson Player**: Provides AI-generated explanations and visuals for specific topics.
- **TTS (Text-to-Speech)**: Converts AI responses into audio for accessibility.

## API Usage (Groq Integration)
The application uses the Groq API for high-performance AI inference. 

### Current Models in Use:
- **Text & Chat**: `llama-3.3-70b-versatile` - Used for general explanations, chat history processing, and quiz generation.
- **Vision**: `meta-llama/llama-4-scout-17b-16e-instruct` - Used for analyzing images of homework or educational content.

### Configuration:
The Groq utility is located at `server/src/utils/groq.js` and provides:
- `chatWithGroq`: Handles conversational history and student queries.
- `completeWithGroq`: Handles specific tasks like quiz generation with JSON output.
- `analyzeImage`: Handles multimodal (vision) requests.

## Setup and Run Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)
- Groq API Key

### Backend Setup
1. Navigate to the `server` directory.
2. Install dependencies: `npm install`.
3. Create a `.env` file (refer to `.env.example`).
4. Start the server: `npm run dev` (running on http://localhost:5050).

### Frontend Setup
1. Navigate to the `client` directory.
2. Install dependencies: `npm install`.
3. Create a `.env` file with `VITE_API_BASE=http://localhost:5050`.
4. Start the client: `npm run dev` (running on http://localhost:5173).

## Error Handling Explanation

### Client-Side
- **Axios Interceptors**: Located in `client/src/lib/api.js`. They automatically attach JWT tokens to requests and log all request/response details for easier debugging.
- **Graceful UI Feedback**: Components like `HomeworkHelper` and `Quiz` catch API errors and provide user-friendly messages (e.g., "Failed to send message. Please try again.").

### Server-Side
- **Try/Catch Blocks**: All controller functions wrap AI service calls in try/catch blocks.
- **Decommissioned Model Protection**: The AI utility uses updated model identifiers to avoid errors caused by deprecated endpoints (e.g., switched from `llava` to `Llama 4 Scout`).
- **Safety Middleware**: Incoming content is scanned for safety before being sent to AI models.
