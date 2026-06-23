"""
Generates personalized interview questions based on candidate profile,
role, experience level, tech stack and interview type.
"""
from typing import List, Optional

from app.services.gemini_service import generate_json


def generate_interview_questions(
    role: str,
    experience_level: str,
    tech_stack: List[str],
    interview_type: str,
    resume_summary: Optional[str] = None,
    resume_skills: Optional[List[str]] = None,
    num_questions: int = 6,
) -> List[str]:
    """
    Returns a list of interview question strings.
    Falls back to a generic template list if the AI call fails.
    """
    tech_stack_str = ", ".join(tech_stack) if tech_stack else "general software engineering"
    skills_str = ", ".join(resume_skills) if resume_skills else "not specified"

    prompt = f"""
You are a senior technical interviewer conducting a mid-level interview. Generate {num_questions} interview questions
for a candidate with the following profile. Return ONLY a JSON object (no markdown) of the form:

{{ "questions": ["question 1", "question 2", "..."] }}

Candidate profile:
- Target role: {role}
- Experience level: {experience_level}
- Tech stack: {tech_stack_str}
- Interview type: {interview_type}
- Resume summary: {resume_summary or "not provided"}
- Resume skills: {skills_str}

IMPORTANT DIFFICULTY RULES (mid-level difficulty):
- Questions should NOT be too basic (avoid "what is a variable?" or "what is OOP?")
- Questions should NOT be too advanced (avoid niche system design at scale or PhD-level algorithms)
- Target someone with 1-4 years of experience who knows the fundamentals and has built real projects
- Include scenario-based and "how would you" style questions that require reasoning, not just recall
- Mix: 40% technical depth, 30% problem-solving/scenario, 30% behavioral/situational
- Each question should be answerable verbally in 1-3 minutes
- Keep each question concise (one or two sentences max)
- Make questions feel like a real conversational interview, not an exam
"""
    try:
        data = generate_json(prompt)
        questions = data.get("questions", [])
        if questions:
            return questions
    except Exception:
        pass

    # Fallback templates so the app remains usable without an API key
    return [
        f"Tell me about yourself and why you're interested in the {role} role.",
        f"Walk me through a challenging project that used {tech_stack_str}.",
        "Describe a time you disagreed with a teammate and how you resolved it.",
        "How do you approach debugging a complex issue in production?",
        f"What {experience_level}-level skills do you bring to this {interview_type} role?",
        "Where do you see yourself growing in the next two years?",
    ][:num_questions]
