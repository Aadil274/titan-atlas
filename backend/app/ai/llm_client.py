import json
import logging
import os

from dotenv import load_dotenv
from google import genai

load_dotenv()

logger = logging.getLogger("titan_atlas.llm")

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def _get_api_key() -> str:
    return (os.getenv("GEMINI_API_KEY") or "").strip()


def is_llm_configured() -> bool:
    """Return True when a Gemini API key is configured in the environment."""
    return bool(_get_api_key())


def generate_text(
    prompt: str,
    system_instruction: str | None = None,
    model: str | None = None,
) -> str | None:
    """Call Gemini Interactions API and return generated text, or None on fallback."""
    api_key = _get_api_key()
    if not api_key:
        return None

    try:
        client = genai.Client(api_key=api_key)
        kwargs: dict = {
            "model": model or DEFAULT_MODEL,
            "input": prompt,
            "store": False,
        }
        if system_instruction:
            kwargs["system_instruction"] = system_instruction

        interaction = client.interactions.create(**kwargs)
        text = getattr(interaction, "output_text", None)
        return text.strip() if isinstance(text, str) and text.strip() else None
    except Exception as exc:
        logger.warning("Gemini text generation fell back to deterministic logic: %s", exc)
        return None


def generate_json(
    prompt: str,
    system_instruction: str | None = None,
    model: str | None = None,
) -> dict | None:
    """Request JSON output from Gemini and parse safely, returning None on failure."""
    raw = generate_text(prompt, system_instruction=system_instruction, model=model)
    if not raw:
        return None

    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        cleaned = "\n".join(
            line for line in lines if not line.strip().startswith("```")
        ).strip()

    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        logger.warning("Failed to parse JSON from Gemini response.")
        return None
