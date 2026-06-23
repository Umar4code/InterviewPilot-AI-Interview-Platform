"""
Pydantic schemas used for request validation and API responses.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, ConfigDict


# ---------- Auth / Users ----------

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: EmailStr
    profile_image: Optional[str] = None
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Resume ----------

class ResumeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    file_path: str
    resume_summary: Optional[str] = None
    skills: Optional[List[str]] = None
    projects: Optional[List[str]] = None
    uploaded_at: datetime


# ---------- Interview ----------

class InterviewConfigCreate(BaseModel):
    role: str
    experience_level: str
    tech_stack: List[str] = []
    interview_type: str = "Technical"
    resume_id: Optional[int] = None
    num_questions: int = 6


class InterviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    role: str
    experience_level: str
    tech_stack: Optional[str] = None
    interview_type: str
    questions: Optional[List[str]] = None
    status: str
    created_at: datetime
    overall_score: Optional[float] = None
    communication_score: Optional[float] = None
    technical_score: Optional[float] = None
    problem_solving_score: Optional[float] = None
    cultural_fit_score: Optional[float] = None
    confidence_score: Optional[float] = None
    feedback_json: Optional[str] = None


class AnswerSubmit(BaseModel):
    question_index: int
    answer_text: str


class EvaluationOut(BaseModel):
    overall_score: float
    communication_score: float
    technical_score: float
    problem_solving_score: float
    cultural_fit_score: float
    confidence_score: float
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]
