import { useState, useRef, useEffect } from "react";
import { analyzeVideo, fmtDuration, genVideoId } from "../services/api";
import { Card, SectionTitle, StepRow, Btn, AlertBox } from "../components/UI";

const STEPS = [
  {
    icon: "🔌",
    label: "Connecting to backend",
    sub: "Checking Python server...",
  },
  { icon: "☁️", label: "Uploading file", sub: "Sending to FastAPI..." },
  { icon: "🎙️", label: "Whisper Speech-to-Text", sub: "Transcribing audio..." },
  {
    icon: "🧠",
    label: "LLM NLP Analysis",
    sub: "Extracting topics & keywords...",
  },
  { icon: "✅", label: "Complete", sub: "Metadata ready!" },
];

export default function UploadPage({ onComplete }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [step, setStep] = useState(-1);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [backend, setBackend] = useState(null); // null | 'online' | 'offline'
  const [provider, setProvider] = useState("");
  const fileRef = useRef();

  // Check backend on load
  useEffect(() => {
    fetch("http://localhost:8000/health")
      .then((r) => r.json())
      .then((d) => {
        setBackend("online");
        setProvider(d.provider);
      })
      .catch(() => setBackend("offline"));
  }, []);

  const handleFile = (f) => {
    if (f) {
      setFile(f);
      setError("");
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setError("");
    setStatus("processing");
    setStep(0);

    try {
      const result = await analyzeVideo(file, ({ step: s, provider: p }) => {
        setStep(s);
        if (p) setProvider(p);
      });

      onComplete({
        videoId: genVideoId(),
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        transcript: result.transcript,
        nlp: result.nlp,
        provider: result.provider,
      });
    } catch (e) {
      setError(e.message);
      setStatus("idle");
      setStep(-1);
    }
  };

  const fileMB = file ? (file.size / 1024 / 1024).toFixed(2) : 0;
  const overLimit = file && file.size > 25 * 1024 * 1024;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      {/* Top nav bar */}
      <div
        style={{
          borderBottom: "1px solid var(--border)",
          padding: "14px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🎬</span>
          <span
            style={{ fontWeight: 800, fontSize: 16, color: "var(--text-1)" }}
          >
            VideoAI
          </span>
          <span
            style={{
              background: "var(--bg-raised)",
              border: "1px solid var(--border-hi)",
              borderRadius: 4,
              padding: "2px 8px",
              fontSize: 10,
              fontFamily: "var(--font-mono)",
              color: "var(--text-3)",
            }}
          >
            v1.0
          </span>
        </div>

        {/* Backend status pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: "var(--bg-raised)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "6px 14px",
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background:
                backend === "online"
                  ? "var(--green)"
                  : backend === "offline"
                    ? "var(--red)"
                    : "var(--orange)",
              animation:
                backend === "online" ? "pulse 2s ease infinite" : "none",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--text-2)",
            }}
          >
            {backend === "online"
              ? `Python backend · ${provider || "ready"}`
              : backend === "offline"
                ? "Backend offline"
                : "Checking..."}
          </span>
        </div>
      </div>

      <div
        style={{ maxWidth: 640, margin: "0 auto", padding: "48px 20px 80px" }}
      >
        {/* Header */}
        <div
          style={{ textAlign: "center", marginBottom: 48 }}
          className="fade-up"
        >
          <div
            style={{
              display: "inline-flex",
              gap: 6,
              alignItems: "center",
              background: "var(--bg-raised)",
              border: "1px solid var(--border-hi)",
              borderRadius: 99,
              padding: "5px 14px",
              marginBottom: 20,
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontFamily: "var(--font-mono)",
                color: "var(--text-3)",
                letterSpacing: ".1em",
              }}
            >
              STEP 1 — CONTENT ANALYSIS
            </span>
          </div>

          <h1
            style={{
              fontSize: 40,
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: 14,
            }}
          >
            Video AI Analyzer
          </h1>
          {/* <p
            style={{
              color: "var(--text-2)",
              fontSize: 14,
              lineHeight: 1.8,
              maxWidth: 440,
              margin: "0 auto",
            }}
          >
            Upload a video → Python extracts transcript via{" "}
            <strong style={{ color: "var(--text-1)" }}>Whisper</strong> →
            identifies topics &amp; ad keywords via{" "}
            <strong style={{ color: "var(--text-1)" }}>LLaMA / GPT</strong>
          </p> */}
        </div>

        {/* Architecture diagram */}
        {/* <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 0, marginBottom: 36, flexWrap: 'wrap',
        }} className="fade-up">
          {[
            { icon: '⚛️', label: 'React', sub: 'Frontend' },
            { arrow: true },
            { icon: '🐍', label: 'FastAPI', sub: 'Backend' },
            { arrow: true },
            { icon: '🎙️', label: 'Whisper', sub: 'STT' },
            { arrow: true },
            { icon: '🧠', label: 'LLaMA/GPT', sub: 'NLP' },
            { arrow: true },
            { icon: '💾', label: 'CMS', sub: 'Metadata' },
          ].map((item, i) =>
            item.arrow
              ? <div key={i} style={{ color: 'var(--border-hi)', fontSize: 18, padding: '0 4px' }}>→</div>
              : (
                <div key={i} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 10, padding: '10px 14px', textAlign: 'center', minWidth: 70,
                }}>
                  <div style={{ fontSize: 20 }}>{item.icon}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-1)', marginTop: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>{item.sub}</div>
                </div>
              )
          )}
        </div> */}

        {/* Backend offline warning */}
        {backend === "offline" && (
          <div style={{ marginBottom: 16 }}>
            <AlertBox type="warning">
              Python backend is not running!
              <br />
              <code style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
                cd backend &amp;&amp; uvicorn main:app --reload
              </code>
            </AlertBox>
          </div>
        )}

        {/* Upload area */}
        {status === "idle" && (
          <Card className="fade-up">
            <SectionTitle icon="📁" color="var(--blue)">
              Upload Video / Audio
            </SectionTitle>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${drag ? "var(--blue)" : file ? "var(--green)" : "var(--border-hi)"}`,
                borderRadius: 10,
                padding: "36px 20px",
                textAlign: "center",
                cursor: "pointer",
                background: drag ? "rgba(88,166,255,.04)" : "var(--bg-raised)",
                transition: "all .2s",
              }}
            >
              <div style={{ fontSize: 42, marginBottom: 10 }}>
                {file ? "🎬" : "📂"}
              </div>
              {file ? (
                <>
                  <div
                    style={{
                      fontWeight: 700,
                      color: "var(--text-1)",
                      marginBottom: 6,
                    }}
                  >
                    {file.name}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: overLimit ? "var(--red)" : "var(--green)",
                    }}
                  >
                    {fileMB} MB {overLimit ? "⚠️ exceeds 25MB limit" : "✓"}
                  </div>
                  <div
                    style={{
                      color: "var(--text-3)",
                      fontSize: 11,
                      marginTop: 6,
                    }}
                  >
                    Click to change
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      color: "var(--text-1)",
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    Drop file here or click to browse
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      color: "var(--text-3)",
                      fontSize: 11,
                    }}
                  >
                    MP4 · MOV · WEBM · MP3 · WAV · M4A — Max 25MB
                  </div>
                </>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="video/*,audio/*"
              onChange={(e) => handleFile(e.target.files[0])}
              style={{ display: "none" }}
            />

            {error && (
              <div style={{ marginTop: 14 }}>
                <AlertBox type="error">{error}</AlertBox>
              </div>
            )}

            {file && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <Btn
                  variant="primary"
                  onClick={handleAnalyze}
                  disabled={overLimit || backend === "offline"}
                >
                  🚀 &nbsp;Analyze with AI
                </Btn>
                {backend === "offline" && (
                  <div
                    style={{
                      color: "var(--red)",
                      fontSize: 11,
                      fontFamily: "var(--font-mono)",
                      marginTop: 10,
                    }}
                  >
                    Start Python backend first
                  </div>
                )}
              </div>
            )}
          </Card>
        )}

        {/* Processing steps */}
        {status === "processing" && (
          <Card className="fade-in">
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>
                ⚡ Processing...
              </div>
              <div
                style={{
                  color: "var(--text-3)",
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                }}
              >
                {file?.name}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {STEPS.map((s, i) => (
                <StepRow
                  key={i}
                  icon={s.icon}
                  label={s.label}
                  sub={s.sub}
                  state={i < step ? "done" : i === step ? "active" : "pending"}
                />
              ))}
            </div>
            {error && (
              <div style={{ marginTop: 14 }}>
                <AlertBox type="error">{error}</AlertBox>
              </div>
            )}
          </Card>
        )}

        {/* Tech stack footer */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 10,
            marginTop: 32,
          }}
          className="fade-up"
        >
          {[
            {
              icon: "🐍",
              title: "Python FastAPI",
              desc: "Async backend server",
            },
            {
              icon: "🎙️",
              title: "Whisper Large V3",
              desc: "Speech-to-Text (Free via Groq)",
            },
            {
              icon: "🧠",
              title: "LLaMA 3.3 70B",
              desc: "NLP & ad keyword extraction",
            },
          ].map((f, i) => (
            <div
              key={i}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "14px",
              }}
            >
              <div style={{ fontSize: 20, marginBottom: 6 }}>{f.icon}</div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 12,
                  marginBottom: 3,
                  color: "var(--text-1)",
                }}
              >
                {f.title}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                {f.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
