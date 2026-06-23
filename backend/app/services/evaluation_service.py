"""
Analyzes a completed interview transcript and produces scores + feedback,
matching the AI Evaluation Pipeline described in the project report.
"""
from typing import List, Dict

from app.services.gemini_service import generate_json


def evaluate_transcript(role: str, experience_level: str, transcript: List[Dict]) -> dict:
    """
    transcript: list of {"question": str, "answer": str}
    Returns a dict matching EvaluationOut schema.
    """
    transcript_str = "\n\n".join(
        f"Q{i+1}: {turn['question']}\nA{i+1}: {turn['answer']}"
        for i, turn in enumerate(transcript)
    )

    prompt = f"""
You are an expert interview evaluator. Analyze the following interview transcript for a
candidate applying for the role of {role} at {experience_level} level.

Return ONLY a JSON object (no markdown) with this exact shape:

{{
  "overall_score": 0-100,
  "communication_score": 0-100,
  "technical_score": 0-100,
  "problem_solving_score": 0-100,
  "cultural_fit_score": 0-100,
  "confidence_score": 0-100,
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}}

Transcript:
---
{transcript_str}
---
"""
    try:
        data = generate_json(prompt)
        return {
            "overall_score": float(data.get("overall_score", 0)),
            "communication_score": float(data.get("communication_score", 0)),
            "technical_score": float(data.get("technical_score", 0)),
            "problem_solving_score": float(data.get("problem_solving_score", 0)),
            "cultural_fit_score": float(data.get("cultural_fit_score", 0)),
            "confidence_score": float(data.get("confidence_score", 0)),
            "strengths": data.get("strengths", []),
            "weaknesses": data.get("weaknesses", []),
            "recommendations": data.get("recommendations", []),
        }
    except Exception:
        # Fallback neutral scoring so the app still works without an API key
        answered = sum(1 for t in transcript if t.get("answer", "").strip())
        base_score = min(100, 40 + answered * 8)
        return {
            "overall_score": base_score,
            "communication_score": base_score,
            "technical_score": base_score,
            "problem_solving_score": base_score,
            "cultural_fit_score": base_score,
            "confidence_score": base_score,
            "strengths": ["Completed the interview session."],
            "weaknesses": ["AI evaluation unavailable - configure GEMINI_API_KEY for detailed feedback."],
            "recommendations": ["Set GEMINI_API_KEY in backend/.env to enable full AI evaluation."],
        }
