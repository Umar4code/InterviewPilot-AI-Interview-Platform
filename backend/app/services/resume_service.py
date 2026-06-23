"""
Resume processing: extracts raw text from an uploaded PDF, then asks Gemini
to pull out a structured summary, skills list and projects list.
"""
import json
from pypdf import PdfReader

from app.services.gemini_service import generate_json


def extract_text_from_pdf(file_path: str) -> str:
    reader = PdfReader(file_path)
    text_parts = []
    for page in reader.pages:
        extracted = page.extract_text() or ""
        text_parts.append(extracted)
    return "\n".join(text_parts).strip()


def analyze_resume(resume_text: str) -> dict:
    """
    Uses Gemini to convert raw resume text into a structured profile:
    { summary: str, skills: [str], projects: [str] }
    Falls back to a simple heuristic if the AI call fails (e.g. no API key set).
    """
    prompt = f"""
You are a resume parser. Read the resume text below and return ONLY a JSON object
(no markdown, no commentary) with this exact shape:

{{
  "summary": "2-3 sentence professional summary of the candidate",
  "skills": ["skill1", "skill2", "..."],
  "projects": ["short project description 1", "short project description 2"]
}}

Resume text:
---
{resume_text[:6000]}
---
"""
    try:
        data = generate_json(prompt)
        return {
            "summary": data.get("summary", ""),
            "skills": data.get("skills", []),
            "projects": data.get("projects", []),
        }
    except Exception:
        # Fallback heuristic so the app still works without a Gemini API key
        return {
            "summary": resume_text[:300] + ("..." if len(resume_text) > 300 else ""),
            "skills": [],
            "projects": [],
        }
