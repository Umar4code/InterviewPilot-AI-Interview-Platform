"""
Interview lifecycle endpoints:
 - create/configure an interview (generates AI questions)
 - submit a voice answer (speech-to-text)
 - submit a text answer
 - complete interview (triggers AI evaluation)
 - list / get interview history
"""
import json
import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.models import User, Interview, Resume
from app.schemas.schemas import (
    InterviewConfigCreate,
    InterviewOut,
    AnswerSubmit,
    EvaluationOut,
)
from app.services.auth_service import get_current_user
from app.services.question_service import generate_interview_questions
from app.services.evaluation_service import evaluate_transcript
from app.services.speech_service import transcribe_audio

router = APIRouter(prefix="/api/interviews", tags=["Interviews"])

os.makedirs(settings.upload_dir, exist_ok=True)


def _interview_to_out(interview: Interview) -> InterviewOut:
    return InterviewOut(
        id=interview.id,
        role=interview.role,
        experience_level=interview.experience_level,
        tech_stack=interview.tech_stack,
        interview_type=interview.interview_type,
        questions=json.loads(interview.questions) if interview.questions else [],
        status=interview.status,
        created_at=interview.created_at,
        overall_score=float(interview.overall_score) if interview.overall_score is not None else None,
        communication_score=float(interview.communication_score) if interview.communication_score is not None else None,
        technical_score=float(interview.technical_score) if interview.technical_score is not None else None,
        problem_solving_score=float(interview.problem_solving_score) if interview.problem_solving_score is not None else None,
        cultural_fit_score=float(interview.cultural_fit_score) if interview.cultural_fit_score is not None else None,
        confidence_score=float(interview.confidence_score) if interview.confidence_score is not None else None,
        feedback_json=interview.feedback_json,
    )


@router.post("", response_model=InterviewOut)
def create_interview(
    payload: InterviewConfigCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = None
    if payload.resume_id:
        resume = db.query(Resume).filter(
            Resume.id == payload.resume_id, Resume.user_id == current_user.id
        ).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

    resume_skills = json.loads(resume.skills) if resume and resume.skills else []
    resume_summary = resume.resume_summary if resume else None

    questions = generate_interview_questions(
        role=payload.role,
        experience_level=payload.experience_level,
        tech_stack=payload.tech_stack,
        interview_type=payload.interview_type,
        resume_summary=resume_summary,
        resume_skills=resume_skills,
        num_questions=payload.num_questions,
    )

    interview = Interview(
        user_id=current_user.id,
        resume_id=resume.id if resume else None,
        role=payload.role,
        experience_level=payload.experience_level,
        tech_stack=json.dumps(payload.tech_stack),
        interview_type=payload.interview_type,
        questions=json.dumps(questions),
        transcript=json.dumps([]),
        status="in_progress",
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)

    return _interview_to_out(interview)


@router.post("/{interview_id}/answer-text", response_model=InterviewOut)
def submit_text_answer(
    interview_id: int,
    payload: AnswerSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = _get_owned_interview(interview_id, current_user, db)
    questions = json.loads(interview.questions or "[]")
    if payload.question_index >= len(questions):
        raise HTTPException(status_code=400, detail="Invalid question index")

    transcript = json.loads(interview.transcript or "[]")
    transcript.append({"question": questions[payload.question_index], "answer": payload.answer_text})
    interview.transcript = json.dumps(transcript)
    db.commit()
    db.refresh(interview)

    return _interview_to_out(interview)


@router.post("/{interview_id}/answer-voice", response_model=InterviewOut)
async def submit_voice_answer(
    interview_id: int,
    question_index: int = Form(...),
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = _get_owned_interview(interview_id, current_user, db)
    questions = json.loads(interview.questions or "[]")
    if question_index >= len(questions):
        raise HTTPException(status_code=400, detail="Invalid question index")

    unique_name = f"{uuid.uuid4().hex}_{audio.filename}"
    saved_path = os.path.join(settings.upload_dir, unique_name)
    contents = await audio.read()
    with open(saved_path, "wb") as f:
        f.write(contents)

    answer_text = transcribe_audio(saved_path)

    transcript = json.loads(interview.transcript or "[]")
    transcript.append({"question": questions[question_index], "answer": answer_text})
    interview.transcript = json.dumps(transcript)
    db.commit()
    db.refresh(interview)

    return _interview_to_out(interview)


@router.post("/{interview_id}/complete", response_model=EvaluationOut)
def complete_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = _get_owned_interview(interview_id, current_user, db)
    transcript = json.loads(interview.transcript or "[]")
    if not transcript:
        raise HTTPException(status_code=400, detail="No answers submitted yet")

    result = evaluate_transcript(interview.role, interview.experience_level, transcript)

    interview.overall_score = result["overall_score"]
    interview.communication_score = result["communication_score"]
    interview.technical_score = result["technical_score"]
    interview.problem_solving_score = result["problem_solving_score"]
    interview.cultural_fit_score = result["cultural_fit_score"]
    interview.confidence_score = result["confidence_score"]
    interview.feedback_json = json.dumps({
        "strengths": result["strengths"],
        "weaknesses": result["weaknesses"],
        "recommendations": result["recommendations"],
    })
    interview.status = "completed"
    db.commit()

    return EvaluationOut(**result)


@router.get("", response_model=list[InterviewOut])
def list_interviews(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interviews = (
        db.query(Interview)
        .filter(Interview.user_id == current_user.id)
        .order_by(Interview.created_at.desc())
        .all()
    )
    return [_interview_to_out(i) for i in interviews]


@router.get("/{interview_id}", response_model=InterviewOut)
def get_interview(interview_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interview = _get_owned_interview(interview_id, current_user, db)
    return _interview_to_out(interview)


def _get_owned_interview(interview_id: int, current_user: User, db: Session) -> Interview:
    interview = db.query(Interview).filter(
        Interview.id == interview_id, Interview.user_id == current_user.id
    ).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    return interview
