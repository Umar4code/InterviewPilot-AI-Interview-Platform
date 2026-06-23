# Interview Pilot: AI Interview Platform

An Interview Pilot is an AI-powered mock interview platform. Upload your resume, get personalized interview
questions, answer by voice or text, and receive a detailed AI-generated performance report.

Built based on the "Interview Pilot: AI Interview Platform" minor project report (CSE-AIML, Oriental
College of Technology, Bhopal).

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Axios
- **Backend:** FastAPI, Python, SQLAlchemy
- **Database:** SQLite (default, zero setup) — swappable to PostgreSQL
- **AI:** Google Gemini (question generation + evaluation), OpenAI Whisper (speech-to-text)
- **Auth:** JWT-based authentication

## Folder Structure

```
interview-pilot/
├── backend/                 FastAPI backend
│   ├── app/
│   │   ├── routers/         API endpoints (auth, resumes, interviews)
│   │   ├── services/        Business logic (Gemini, Whisper, resume parsing)
│   │   ├── models/          SQLAlchemy ORM models
│   │   ├── schemas/         Pydantic request/response schemas
│   │   ├── config.py        Settings loaded from .env
│   │   ├── database.py      DB session setup
│   │   └── main.py          App entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/                React + TypeScript frontend
│   ├── src/
│   │   ├── pages/           Route-level pages (Login, Dashboard, Interview, etc.)
│   │   ├── components/      Reusable UI components
│   │   ├── context/         Auth context (global login state)
│   │   ├── services/        API client (axios)
│   │   └── types/           Shared TypeScript types
│   ├── package.json
│   └── .env.example
└── README.md
```

## Setup Instructions (VS Code)

### 1. Open the project
Open the `interview-pilot` folder in VS Code.

### 2. Backend setup

```bash
cd backend
python -m venv venv

# Activate the virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Copy the example env file and fill in your Gemini API key
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux
```

Get a free Gemini API key at https://aistudio.google.com/app/apikey and paste it into
`backend/.env` as `GEMINI_API_KEY`.

Run the backend:

```bash
uvicorn app.main:app --reload
```

Backend will run at **http://localhost:8000** (interactive API docs at `/docs`).

> Note: The first time Whisper transcribes audio, it will download the speech model
> (~150MB for "base"). This requires an internet connection once.

### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
npm install

copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux

npm run dev
```

Frontend will run at **http://localhost:5173**.

### 4. Use the app

1. Open http://localhost:5173
2. Register a new account
3. Upload your resume (PDF)
4. Configure and start an interview
5. Answer questions by voice or text
6. View your AI-generated performance report

## Notes

- Without a valid `GEMINI_API_KEY`, the app still runs using fallback template questions
  and basic scoring, so you can test the full flow before setting up AI keys.
- To switch from SQLite to PostgreSQL, just update `DATABASE_URL` in `backend/.env`.
- Uploaded resumes and audio files are stored locally in `backend/uploads/`.
