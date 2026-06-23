"""
ORM models matching the ER diagram in the project report:
Users -> Resumes -> Interviews
"""
import datetime as dt

from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Numeric
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    profile_image = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)

    resumes = relationship("Resume", back_populates="owner", cascade="all, delete-orphan")
    interviews = relationship("Interview", back_populates="owner", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    file_path = Column(String(500), nullable=False)
    resume_summary = Column(Text, nullable=True)
    skills = Column(Text, nullable=True)       # JSON-encoded list, stored as text
    projects = Column(Text, nullable=True)     # JSON-encoded list, stored as text
    uploaded_at = Column(DateTime, default=dt.datetime.utcnow)

    owner = relationship("User", back_populates="resumes")
    interviews = relationship("Interview", back_populates="resume")


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=True)

    role = Column(String(120), nullable=False)
    experience_level = Column(String(50), nullable=False)
    tech_stack = Column(Text, nullable=True)
    interview_type = Column(String(50), nullable=False, default="Technical")

    questions = Column(Text, nullable=True)        # JSON-encoded list of questions
    transcript = Column(Text, nullable=True)        # JSON-encoded list of Q/A turns

    overall_score = Column(Numeric(5, 2), nullable=True)
    communication_score = Column(Numeric(5, 2), nullable=True)
    technical_score = Column(Numeric(5, 2), nullable=True)
    problem_solving_score = Column(Numeric(5, 2), nullable=True)
    cultural_fit_score = Column(Numeric(5, 2), nullable=True)
    confidence_score = Column(Numeric(5, 2), nullable=True)

    feedback_json = Column(Text, nullable=True)     # strengths / weaknesses / recommendations

    status = Column(String(30), default="in_progress")  # in_progress | completed
    created_at = Column(DateTime, default=dt.datetime.utcnow)

    owner = relationship("User", back_populates="interviews")
    resume = relationship("Resume", back_populates="interviews")
