"""
Resume upload and analysis endpoints.
"""
import json
import os
import uuid

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.models import User, Resume
from app.schemas.schemas import ResumeOut
from app.services.auth_service import get_current_user
from app.services.resume_service import extract_text_from_pdf, analyze_resume

router = APIRouter(prefix="/api/resumes", tags=["Resumes"])

os.makedirs(settings.upload_dir, exist_ok=True)


def _resume_to_out(resume: Resume) -> ResumeOut:
    return ResumeOut(
        id=resume.id,
        file_path=resume.file_path,
        resume_summary=resume.resume_summary,
        skills=json.loads(resume.skills) if resume.skills else [],
        projects=json.loads(resume.projects) if resume.projects else [],
        uploaded_at=resume.uploaded_at,
    )


@router.post("/upload", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported")

    unique_name = f"{uuid.uuid4().hex}_{file.filename}"
    saved_path = os.path.join(settings.upload_dir, unique_name)

    contents = await file.read()
    with open(saved_path, "wb") as f:
        f.write(contents)

    resume_text = extract_text_from_pdf(saved_path)
    profile = analyze_resume(resume_text)

    resume = Resume(
        user_id=current_user.id,
        file_path=saved_path,
        resume_summary=profile["summary"],
        skills=json.dumps(profile["skills"]),
        projects=json.dumps(profile["projects"]),
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return _resume_to_out(resume)


@router.get("", response_model=list[ResumeOut])
def list_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()
    return [_resume_to_out(r) for r in resumes]


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return _resume_to_out(resume)
