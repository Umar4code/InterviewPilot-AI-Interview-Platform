"""
FastAPI application entrypoint.
Run with: uvicorn app.main:app --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.models import models  # noqa: F401 - ensures models are registered before create_all
from app.routers import auth_router, resume_router, interview_router

# Create tables on startup (fine for SQLite / dev; use Alembic migrations for production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Interview Pilot API",
    description="Backend for Interview Pilot: AI Interview Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(resume_router.router)
app.include_router(interview_router.router)


@app.get("/")
def root():
    return {"message": "Interview Pilot API is running", "docs": "/docs"}


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
