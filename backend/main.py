# ============================================================
# backend/main.py
# FastAPI Backend — Video AI Analyzer
# Speech-to-Text: OpenAI Whisper API
# NLP: OpenAI GPT-4o (or Groq LLaMA - free)
# ============================================================

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import json
import os
import tempfile
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Video AI Analyzer API", version="1.0.0")

# ── CORS (Allow React frontend) ─────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Config ──────────────────────────────────────────────────
# Option 1: OpenAI (paid)
OPENAI_KEY = os.getenv("OPENAI_API_KEY", "")

# Option 2: Groq (FREE) — get key at console.groq.com
GROQ_KEY = os.getenv("GROQ_API_KEY", "")

# Auto-select: Groq if available, else OpenAI
def get_provider():
    if GROQ_KEY:
        return "groq"
    elif OPENAI_KEY:
        return "openai"
    raise HTTPException(status_code=500, detail="No API key configured. Set GROQ_API_KEY or OPENAI_API_KEY in .env")


# ══════════════════════════════════════════════════════════════
# STEP 1: Speech-to-Text (Whisper)
# ══════════════════════════════════════════════════════════════
async def transcribe_audio(file_bytes: bytes, filename: str) -> dict:
    provider = get_provider()

    if provider == "groq":
        url   = "https://api.groq.com/openai/v1/audio/transcriptions"
        key   = GROQ_KEY
        model = "whisper-large-v3"
    else:
        url   = "https://api.openai.com/v1/audio/transcriptions"
        key   = OPENAI_KEY
        model = "whisper-1"

    async with httpx.AsyncClient(timeout=120) as client:
        response = await client.post(
            url,
            headers={"Authorization": f"Bearer {key}"},
            files={"file": (filename, file_bytes, "audio/mpeg")},
            data={
                "model": model,
                "response_format": "verbose_json",
                "temperature": "0",
            },
        )

    if response.status_code != 200:
        err = response.json().get("error", {})
        raise HTTPException(status_code=response.status_code,
                            detail=f"Whisper error: {err.get('message', 'Unknown error')}")

    data = response.json()
    return {
        "text":     data.get("text", ""),
        "language": data.get("language", "unknown"),
        "duration": data.get("duration", 0),
    }


# ══════════════════════════════════════════════════════════════
# STEP 2: NLP — Topics, Categories, Ad Metadata
# ══════════════════════════════════════════════════════════════
async def analyze_with_llm(transcript: str, language: str) -> dict:
    provider = get_provider()

    if provider == "groq":
        url   = "https://api.groq.com/openai/v1/chat/completions"
        key   = GROQ_KEY
        model = "llama-3.3-70b-versatile"
    else:
        url   = "https://api.openai.com/v1/chat/completions"
        key   = OPENAI_KEY
        model = "gpt-4o"

    system_prompt = """You are an expert video content analyzer for a streaming ad-tech platform.
Extract structured metadata from video transcripts for AI-powered contextual ad targeting.
Always respond with valid JSON only — no markdown, no explanation."""

    user_prompt = f"""Analyze this video transcript and return a JSON object with exactly these fields:

{{
  "topics": ["5-8 specific topics discussed"],
  "categories": ["2-3 IAB content categories e.g. Food & Drink, Technology, Sports"],
  "adKeywords": ["10-12 keywords for ad targeting"],
  "sentiment": "Positive | Negative | Neutral",
  "contentRating": "G | PG | PG-13 | R",
  "targetRegions": ["ISO country codes e.g. IN, US, GB, AE"],
  "contentSummary": "One sentence summary",
  "adSlots": {{
    "preRoll": true,
    "midRoll": true,
    "postRoll": true
  }},
  "multilingualMeta": {{
    "en": {{ "title": "...", "description": "2 sentence description" }},
    "ml": {{ "title": "...", "description": "..." }},
    "ar": {{ "title": "...", "description": "..." }},
    "hi": {{ "title": "...", "description": "..." }}
  }}
}}

Detected Language: {language}
Transcript:
\"\"\"{transcript[:4000]}\"\"\"

Return ONLY the JSON object."""

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_prompt},
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            url,
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
            },
            json=payload,
        )

    if response.status_code != 200:
        err = response.json().get("error", {})
        raise HTTPException(status_code=response.status_code,
                            detail=f"LLM error: {err.get('message', 'Unknown error')}")

    content = response.json()["choices"][0]["message"]["content"]
    clean   = content.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)


# ══════════════════════════════════════════════════════════════
# API ROUTES
# ══════════════════════════════════════════════════════════════

@app.get("/")
async def root():
    provider = "groq" if GROQ_KEY else ("openai" if OPENAI_KEY else "none")
    return {
        "status": "running",
        "provider": provider,
        "endpoints": ["/analyze", "/health"]
    }

@app.get("/health")
async def health():
    provider = "groq" if GROQ_KEY else ("openai" if OPENAI_KEY else "none")
    return {"status": "ok", "provider": provider}


@app.post("/analyze")
async def analyze_video(file: UploadFile = File(...)):
    """
    Main endpoint:
    1. Receive video/audio file
    2. Transcribe with Whisper
    3. Analyze with LLM (GPT-4o or LLaMA)
    4. Return structured CMS metadata
    """
    # Validate file type
    allowed = ["video/mp4", "video/quicktime", "video/webm",
               "audio/mpeg", "audio/wav", "audio/mp4", "audio/m4a",
               "audio/x-m4a", "audio/ogg"]

    if file.content_type and file.content_type not in allowed:
        # Be lenient — allow if extension matches
        ext = file.filename.split(".")[-1].lower()
        if ext not in ["mp4", "mov", "webm", "mp3", "wav", "m4a", "ogg"]:
            raise HTTPException(status_code=400,
                detail=f"Unsupported file type: {file.content_type}")

    # Read file
    file_bytes = await file.read()

    # Size check (25MB Whisper limit)
    MAX_BYTES = 25 * 1024 * 1024
    if len(file_bytes) > MAX_BYTES:
        raise HTTPException(status_code=400,
            detail="File exceeds 25MB Whisper API limit. Please compress the video.")

    # Step 1: Transcribe
    transcript = await transcribe_audio(file_bytes, file.filename)

    if not transcript["text"].strip():
        raise HTTPException(status_code=422,
            detail="Could not extract speech from video. Ensure the file has clear audio.")

    # Step 2: NLP Analysis
    nlp = await analyze_with_llm(transcript["text"], transcript["language"])

    # Return full CMS payload
    return {
        "status":   "success",
        "provider": "groq" if GROQ_KEY else "openai",
        "transcript": transcript,
        "nlp":        nlp,
    }
