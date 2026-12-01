import { useState, useRef } from "react";

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:8000/process" : "/api/process");

// Premium color palette
const COLORS = {
  bg: "#0a0a0b",
  surface: "rgba(17, 17, 19, 0.6)",
  border: "rgba(255, 255, 255, 0.08)",
  borderHover: "rgba(255, 255, 255, 0.18)",
  text: "#ffffff",
  textSecondary: "rgba(255, 255, 255, 0.45)",
  textMuted: "rgba(255, 255, 255, 0.25)",
  accent: "linear-gradient(135deg, #a855f7 0%, #3b82f6 40%, #0ea5e9 100%)",
  accentStart: "#a855f7",
  accentEnd: "#0ea5e9",
  success: "#30d158",
  error: "#ff453a",
  warning: "#ffd60a",
};

const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
const transition = "all 300ms " + ease;

export default function App() {
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [useGroq, setUseGroq] = useState(true);
  const [recording, setRecording] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const fileRef = useRef(null);
  const hoverRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRef.current = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], "recording.webm", { type: "audio/webm" });
        setAudioFile(file);
        setAudioURL(URL.createObjectURL(blob));
        setStatus("idle");
        setError(null);
        setResult(null);
      };
      mediaRef.current.start();
      setRecording(true);
      setStatus("idle");
    } catch (err) {
      setError("Microphone access denied");
    }
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAudioFile(file);
    setAudioURL(URL.createObjectURL(file));
    setStatus("idle");
    setError(null);
    setResult(null);
  };

  const handleRun = async () => {
    if (!audioFile) return;
    setStatus("loading");
    setError(null);
    setResult(null);
    const form = new FormData();
    form.append("audio", audioFile);
    form.append("use_groq", String(useGroq));
    try {
      const res = await fetch(API, { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResult(data);
      setStatus("success");
    } catch (err) {
      setError(err.message || "Something went wrong");
      setStatus("error");
    }
  };

  const handleCopy = () => {
    if (result?.output) navigator.clipboard.writeText(result.output);
  };

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideDown {
        from { opacity: 0; transform: translateY(-8px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const isMobile = window.innerWidth < 768;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        color: COLORS.text,
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif',
        overflowX: "hidden",
      }}
    >
      {/* Background mesh gradients */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: -1,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-10%",
            left: "-10%",
            width: 600,
            height: 600,
            background: "radial-gradient(circle at 30% 30%, rgba(168, 85, 247, 0.18), transparent 50%)",
            filter: "blur(80px)",
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-10%",
            right: "-10%",
            width: 700,
            height: 700,
            background: "radial-gradient(circle at 70% 70%, rgba(59, 130, 246, 0.15), transparent 50%)",
            filter: "blur(80px)",
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "30%",
            left: "50%",
            width: 400,
            height: 400,
            background: "radial-gradient(circle at 50% 50%, rgba(14, 165, 233, 0.12), transparent 50%)",
            filter: "blur(60px)",
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          background: "rgba(10, 10, 11, 0.7)",
          borderBottom: `1px solid ${COLORS.border}`,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: COLORS.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 20px rgba(168, 85, 247, 0.3)",
          }}
        >
          <span style={{ fontSize: 18 }}>✨</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #fff 0%, #a855f7 40%, #0ea5e9 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            VELA
          </span>
          <span style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.05em" }}>
            Voice Enabled Local Agent
          </span>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.08em" }}>
          github.com/PardhuWebDev
        </div>
      </header>

      {/* Main content */}
      <main
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "40px 20px 80px",
          maxWidth: 1000,
          margin: "0 auto",
          boxSizing: "border-box",
          gap: 32,
        }}
      >
        {/* Audio Card */}
        <section
          style={{
            width: "100%",
            maxWidth: 560,
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 30,
            padding: "32px 28px",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxSizing: "border-box",
            transition,
          }}
          onMouseEnter={() => (hoverRef.current = true)}
          onMouseLeave={() => (hoverRef.current = false)}
        >
          <div style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.textMuted, marginBottom: 20 }}>
            Audio Input
          </div>

          {/* Record / Upload buttons */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <button
              onClick={recording ? stopRecording : startRecording}
              disabled={status === "loading"}
              style={{
                padding: "14px 18px",
                borderRadius: 18,
                border: `1px solid ${recording ? "rgba(255,69,58,0.4)" : COLORS.border}`,
                background: recording
                  ? "rgba(255,69,58,0.12)"
                  : status === "loading"
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(255,255,255,0.05)",
                color: recording ? COLORS.error : status === "loading" ? COLORS.textMuted : COLORS.text,
                fontSize: 13,
                fontWeight: 600,
                cursor: recording || status === "loading" ? "not-allowed" : "pointer",
                transition,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: recording
                  ? "0 0 20px rgba(255,69,58,0.2)"
                  : "none",
              }}
            >
              {recording ? "⏹ Stop" : "🎙 Record"}
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={status === "loading"}
              style={{
                padding: "14px 18px",
                borderRadius: 18,
                border: `1px solid ${COLORS.border}`,
                background: "rgba(255,255,255,0.05)",
                color: COLORS.text,
                fontSize: 13,
                fontWeight: 600,
                cursor: status === "loading" ? "not-allowed" : "pointer",
                transition,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              📁 Upload
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          </div>

          {/* Audio player */}
          {audioURL && (
            <div
              style={{
                width: "100%",
                height: 40,
                borderRadius: 12,
                position: "relative",
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${COLORS.border}`,
                overflow: "hidden",
              }}
            >
              <audio controls src={audioURL} style={{ width: "100%", height: "100%", outline: "none" }} />
            </div>
          )}

          {audioFile && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 14px",
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                marginTop: 12,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.success }} />
              <span style={{ fontSize: 12, color: COLORS.textSecondary, fontFamily: "monospace" }}>
                {audioFile.name}
              </span>
              <span style={{ fontSize: 12, color: COLORS.textMuted, marginLeft: "auto" }}>
                {(audioFile.size / 1024).toFixed(1)} KB
              </span>
            </div>
          )}

          {/* Groq toggle */}
          <div
            style={{
              marginTop: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(255,255,255,0.03)",
              border: `1px solid ${COLORS.border}`,
              borderRadius: 14,
              padding: "10px 16px",
              cursor: "pointer",
              transition,
            }}
            onClick={() => setUseGroq(!useGroq)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #a855f7, #0ea5e9)",
                }}
              />
              <div>
                <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 600 }}>Groq STT</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>Cloud transcription</div>
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                background: useGroq ? "linear-gradient(135deg, #a855f7, #0ea5e9)" : "rgba(255,255,255,0.1)",
                position: "relative",
                transition,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 2,
                  left: useGroq ? 22 : 2,
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  background: "#fff",
                  transition,
                }}
              />
            </div>
          </div>

          {/* Run Agent */}
          <button
            onClick={handleRun}
            disabled={!audioFile || status === "loading"}
            style={{
              width: "100%",
              marginTop: 28,
              padding: "16px",
              borderRadius: 20,
              border: "none",
              background: !audioFile || status === "loading"
                ? "rgba(255,255,255,0.05)"
                : COLORS.accent,
              color: !audioFile || status === "loading" ? COLORS.textMuted : "#fff",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              cursor: !audioFile || status === "loading" ? "not-allowed" : "pointer",
              transition,
              boxShadow: audioFile && status !== "loading"
                ? "0 0 30px rgba(168, 85, 247, 0.35)"
                : "none",
            }}
          >
            {status === "loading" ? "Processing…" : "Run Agent"}
          </button>
        </section>

        {/* Error banner */}
        {error && (
          <div
            style={{
              width: "100%",
              maxWidth: 560,
              padding: "14px 18px",
              background: "rgba(255,69,58,0.1)",
              border: `1px solid rgba(255,69,58,0.25)`,
              borderRadius: 16,
              color: COLORS.error,
              fontSize: 13,
              animation: "slideDown 300ms " + ease,
            }}
          >
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <section
            style={{
              width: "100%",
              maxWidth: 560,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.textMuted }}>
              Agent Response
            </div>

            <ResultCard
              label="Transcription"
              value={result.transcription || "—"}
              type="text"
            />
            <ResultCard
              label="Detected Intent"
              value={result.intent?.intents?.join(", ") || "—"}
              type="badge"
            />
            <ResultCard
              label="Action Taken"
              value={result.action || "—"}
              type="success"
            />

            {result.output && (
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 20,
                  overflow: "hidden",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "14px 20px",
                    borderBottom: `1px solid ${COLORS.border}`,
                    background: "rgba(255,255,255,0.02)",
                    fontSize: 12,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: COLORS.textMuted,
                  }}
                >
                  Output · {result.intent?.filename || "output.txt"}
                  <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
                    <button
                      onClick={handleCopy}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "8px 14px",
                        background: "rgba(255,255,255,0.05)",
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 10,
                        color: COLORS.textSecondary,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        transition,
                      }}
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: "20px",
                    fontFamily: '"SF Mono", "Menlo", Monaco, monospace',
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: COLORS.text,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    overflowX: "auto",
                  }}
                >
                  {result.output.split("\n").map((line, i) => (
                    <div key={i} style={{ display: "flex", gap: 16 }}>
                      <span
                        style={{
                          color: COLORS.textMuted,
                          userSelect: "none",
                          minWidth: 24,
                          textAlign: "right",
                          fontSize: 12,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </span>
                      <span>{line}</span>
                    </div>
                  ))}
                </pre>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function ResultCard({ label, value, type }) {
  const COLORS = {
    text: "#ffffff",
    textSecondary: "rgba(255, 255, 255, 0.45)",
    textMuted: "rgba(255, 255, 255, 0.25)",
    border: "rgba(255, 255, 255, 0.08)",
    accent: "linear-gradient(135deg, #a855f7 0%, #3b82f6 40%, #0ea5e9 100%)",
    success: "#30d158",
  };
  const typeColor =
    type === "success" ? COLORS.success : type === "badge" ? "rgba(168, 85, 247, 0.9)" : "rgba(255,255,255,0.7)";

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.02)",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 18,
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.textMuted }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 14,
          color: typeColor,
          fontWeight: 600,
          lineHeight: 1.4,
          whiteSpace: "pre-wrap",
          background: type === "badge" ? "rgba(168, 85, 247, 0.12)" : "transparent",
          padding: type === "badge" ? "6px 12px" : 0,
          borderRadius: type === "badge" ? 10 : 0,
          display: type === "badge" ? "inline-block" : "block",
        }}
      >
        {value}
      </div>
    </div>
  );
}

// Animations (injected after mount to avoid SSR build issues)
import { useEffect } from "react";