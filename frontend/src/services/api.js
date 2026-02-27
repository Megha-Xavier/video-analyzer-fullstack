// services/api.js
// Calls the Python FastAPI backend
// Uses environment variable or falls back to localhost
const BASE = "https://polysomic-opportunistic-ty.ngrok-free.dev";
// const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

/**
 * Send video/audio file to Python backend for analysis
 * Backend handles: Whisper STT → LLM NLP → returns full metadata
 */
export async function analyzeVideo(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  // Check backend health first
  try {
    const health = await fetch(`${BASE}/health`);
    if (!health.ok) throw new Error("Backend not reachable");
    const hData = await health.json();
    onProgress?.({ step: 0, provider: hData.provider });
  } catch {
    throw new Error(
      "Python backend is not running. Start it with: uvicorn main:app --reload",
    );
  }

  onProgress?.({ step: 1 });

  const res = await fetch(`${BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  onProgress?.({ step: 2 });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Server error: ${res.status}`);
  }

  onProgress?.({ step: 3 });
  const data = await res.json();
  onProgress?.({ step: 4 });
  return data;
}

export const fmtDuration = (secs) => {
  if (!secs) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const genVideoId = () =>
  "vid_" +
  Date.now().toString(36) +
  "_" +
  Math.random().toString(36).slice(2, 7);
