"""
Thin wrapper around Google's Gemini API used for:
 - resume analysis
 - interview question generation
 - transcript evaluation

All three use cases ask Gemini to respond with strict JSON, which we parse here.
"""
import json
import re

import google.generativeai as genai

from app.config import settings

_configured = False


def _ensure_configured():
    global _configured
    if not _configured:
        genai.configure(api_key=settings.gemini_api_key)
        _configured = True


def _extract_json(raw_text: str) -> dict:
    """Gemini sometimes wraps JSON in ```json fences - strip those before parsing."""
    cleaned = raw_text.strip()
    cleaned = re.sub(r"^```(?:json)?", "", cleaned).strip()
    cleaned = re.sub(r"```$", "", cleaned).strip()
    return json.loads(cleaned)


def generate_json(prompt: str, model_name: str = "gemini-1.5-flash") -> dict:
    """Send a prompt to Gemini and parse the response as JSON."""
    _ensure_configured()
    model = genai.GenerativeModel(model_name)
    response = model.generate_content(prompt)
    return _extract_json(response.text)


def generate_text(prompt: str, model_name: str = "gemini-1.5-flash") -> str:
    """Send a prompt to Gemini and return raw text (no JSON parsing)."""
    _ensure_configured()
    model = genai.GenerativeModel(model_name)
    response = model.generate_content(prompt)
    return response.text.strip()
