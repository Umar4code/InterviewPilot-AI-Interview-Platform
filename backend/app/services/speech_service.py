"""
Speech-to-Text using OpenAI's open-source Whisper model (runs locally, no API key needed).
The model is loaded lazily and cached so it's only loaded into memory once.
"""
import whisper

from app.config import settings

_model = None


def _get_model():
    global _model
    if _model is None:
        _model = whisper.load_model(settings.whisper_model_size)
    return _model


def transcribe_audio(file_path: str) -> str:
    """Transcribes an audio file (wav/mp3/m4a/etc.) to text."""
    model = _get_model()
    result = model.transcribe(file_path)
    return result.get("text", "").strip()
