# 🎬 Video AI Analyzer — Python + React

**Architecture: React Frontend ↔ Python FastAPI Backend**

---

## 📁 Project Structure

```
video-analyzer-fullstack/
├── backend/
│   ├── main.py           ← FastAPI server (Whisper STT + LLM NLP)
│   ├── requirements.txt  ← Python dependencies
│   └── .env              ← API keys (GROQ or OPENAI)
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── pages/
    │   │   ├── UploadPage.jsx
    │   │   └── ResultsPage.jsx
    │   ├── components/UI.jsx
    │   └── services/api.js   ← Calls Python backend
    └── package.json
```

---

## 🚀 Setup — 2 Terminals

### Terminal 1 — Python Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Add your API key to .env
# Option A: Groq (FREE) → console.groq.com
echo "GROQ_API_KEY=gsk_your_key_here" > .env

# Option B: OpenAI (Paid)
# echo "OPENAI_API_KEY=sk-your_key_here" > .env

# Start server
uvicorn main:app --reload
# → Running at http://localhost:8000
```

### Terminal 2 — React Frontend

```bash
cd frontend

npm install
npm start
# → Running at http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint   | Description |
|--------|-----------|-------------|
| GET    | /health   | Check backend + provider status |
| POST   | /analyze  | Upload video → full AI analysis |

---

## 🔄 Flow

```
React (upload file)
  → POST /analyze to FastAPI
  → FastAPI → Whisper (speech-to-text)
  → FastAPI → LLaMA/GPT (NLP analysis)
  → Returns JSON: topics, categories, adKeywords, multilingualMeta
  → React displays results in 5 tabs
```

---

## 💡 API Key Options

| Provider | Cost  | STT Model        | NLP Model           |
|----------|-------|-----------------|---------------------|
| Groq     | FREE  | whisper-large-v3 | llama-3.3-70b       |
| OpenAI   | Paid  | whisper-1        | gpt-4o              |

**Groq key**: https://console.groq.com → API Keys → Create
