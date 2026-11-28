import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ShieldCheck, PhoneCall, MessageSquareText, Users, Mic, MicOff, AlertTriangle, Volume2, VolumeX, Activity, Info, ShieldAlert, CheckCircle2, Settings, RefreshCw } from "lucide-react";
import "./styles.css";

const emptyResult = {
  riskScore: 0, riskLevel: "NOT ANALYZED", summary: "Start live protection and speak near your device, or use a speakerphone for a controlled test.",
  redFlags: [], detectedTactics: [], requestedAmount: null,
  recommendedAction: "Never send money or share verification codes because an unexpected caller asks you to.",
  verificationSteps: ["Verify unexpected requests through an official channel you find independently."]
};

function App() {
  const [mode, setMode] = useState("live");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(emptyResult);
  const [speechAlerts, setSpeechAlerts] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Ready to protect");
  const [aiConfigured, setAiConfigured] = useState(false);
  const [error, setError] = useState("");
  const [showHighRiskAlert, setShowHighRiskAlert] = useState(false);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const lastAnalyzedRef = useRef("");
  const timerRef = useRef(null);
  const alertSpokenRef = useRef(false);
  const lastHighRiskSignatureRef = useRef("");

  useEffect(() => {
    fetch("/api/health").then(r => r.json()).then(d => setAiConfigured(d.aiConfigured)).catch(() => {});
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      recognitionRef.current?.stop?.();
    };
  }, []);

  async function analyze(text, force = false) {
    const clean = text.trim();
    if (clean.length < 25 || (!force && clean === lastAnalyzedRef.current)) return;
    lastAnalyzedRef.current = clean;
    setBusy(true);
    try {
      const response = await fetch("/api/analyze-transcript", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: clean.slice(-12000) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);

      // Open the full-screen warning when high risk is first detected, or when
      // the analysis identifies a materially new set of high-risk indicators.
      if (data.riskScore >= 70) {
        const signature = [...(data.redFlags || [])].sort().join("|") || data.summary || "high-risk";
        if (signature !== lastHighRiskSignatureRef.current) {
          lastHighRiskSignatureRef.current = signature;
          setShowHighRiskAlert(true);
        }
        if (!alertSpokenRef.current) {
          alertSpokenRef.current = true;
          if (speechAlerts && "speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(new SpeechSynthesisUtterance("Warning. This conversation contains high risk scam indicators. Do not send money or share personal information. Verify independently."));
          }
        }
      } else {
        lastHighRiskSignatureRef.current = "";
        setShowHighRiskAlert(false);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function scheduleAnalysis(text) {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => analyze(text), 1800);
  }

  function startListening() {
    setError("");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Live speech recognition is not available in this browser. Use the latest Google Chrome on localhost, or paste a transcript in Manual Analysis.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onstart = () => { setListening(true); setStatus("Listening through your microphone"); };
    recognition.onerror = (event) => {
      setError(event.error === "not-allowed" ? "Microphone permission was denied. Allow microphone access in your browser settings." : `Speech recognition error: ${event.error}`);
    };
    recognition.onend = () => {
      if (listening) setListening(false);
      setStatus("Listening stopped");
    };
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const segment = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += segment + " ";
        else interimText += segment;
      }
      if (finalText) {
        const next = (transcriptRef.current + " " + finalText).trim();
        transcriptRef.current = next;
        setTranscript(next);
        scheduleAnalysis(next);
      }
      if (interimText) setStatus(`Hearing: ${interimText.slice(0, 70)}`);
    };
    recognitionRef.current = recognition;
    try { recognition.start(); } catch (e) { setError(e.message); }
  }

  function stopListening() {
    recognitionRef.current?.stop?.();
    setListening(false);
    setStatus("Protection paused");
    if (transcriptRef.current.trim()) analyze(transcriptRef.current, true);
  }

  function reset() {
    stopListening();
    transcriptRef.current = "";
    lastAnalyzedRef.current = "";
    alertSpokenRef.current = false;
    lastHighRiskSignatureRef.current = "";
    setShowHighRiskAlert(false);
    setTranscript("");
    setResult(emptyResult);
    setError("");
    setStatus("Ready to protect");
  }

  function updateTranscript(value) {
    transcriptRef.current = value;
    setTranscript(value);
  }

  const riskColor = result.riskScore >= 70 ? "red" : result.riskScore >= 35 ? "amber" : "green";

  return <div className="app-shell">
    {showHighRiskAlert && <div className="high-risk-overlay" role="alertdialog" aria-modal="true" aria-labelledby="high-risk-title" aria-describedby="high-risk-description">
      <div className="high-risk-card">
        <div className="high-risk-top">
          <div className="high-risk-icon"><ShieldAlert size={54} strokeWidth={2.2}/></div>
          <div className="high-risk-kicker">SCAM SHIELD AI · LIVE PROTECTION</div>
          <h2 id="high-risk-title">STOP! POSSIBLE SCAM DETECTED</h2>
          <div className="high-risk-label">HIGH RISK WARNING</div>
        </div>
        <div className="high-risk-content">
          <div className="high-risk-main-message">DO NOT SEND MONEY</div>
          <p className="high-risk-description" id="high-risk-description">Do not share personal information, passwords, or one-time passcodes (OTPs).</p>
          <div className="high-risk-evidence">
            <h3>SCAM INDICATORS DETECTED</h3>
            {(result.redFlags?.length ? result.redFlags : ["Multiple high-risk patterns detected in this conversation"]).slice(0, 5).map((flag, index) =>
              <div className="high-risk-flag" key={`${flag}-${index}`}><AlertTriangle size={19}/><span>{flag}</span></div>
            )}
          </div>
          <div className="high-risk-steps">
            <h3>WHAT YOU SHOULD DO NOW</h3>
            <ol>
              <li>Do not make any payment or transfer.</li>
              <li>Never share an OTP, password, or verification code.</li>
              <li>End the call if the caller pressures or threatens you.</li>
              <li>Verify the claim using an official number you find yourself.</li>
            </ol>
          </div>
          <button className="high-risk-dismiss" onClick={() => setShowHighRiskAlert(false)}>I UNDERSTAND — STAY ALERT</button>
          <p className="high-risk-disclaimer">This is an AI-generated risk warning, not proof of fraud. Verify independently.</p>
        </div>
      </div>
    </div>}
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><ShieldCheck size={25}/></div><div><strong>Scam Shield AI</strong><span>Stay alert. Stay protected.</span></div></div>
      <div className="top-status"><span className={`pulse ${listening ? "active" : ""}`}></span>{listening ? "LIVE PROTECTION" : "PROTECTION READY"}</div>
    </header>

    <main className="main">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><ShieldCheck size={15}/> PERSONAL SCAM PROTECTION</div>
          <h1>Don't let pressure<br/><em>make the decision.</em></h1>
          <p>Scam Shield AI checks conversation language for common fraud tactics and helps you pause before sharing money or sensitive information.</p>
        </div>
        <div className="hero-shield"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><ShieldCheck size={76} strokeWidth={1.2}/><span>YOUR<br/>SAFETY</span></div>
      </section>

      <nav className="tabs">
        <button className={mode === "live" ? "tab active" : "tab"} onClick={() => setMode("live")}><PhoneCall size={17}/> Live Call Shield</button>
        <button className={mode === "manual" ? "tab active" : "tab"} onClick={() => setMode("manual")}><MessageSquareText size={17}/> Manual Analysis</button>
        <button className={mode === "trusted" ? "tab active" : "tab"} onClick={() => setMode("trusted")}><Users size={17}/> Trusted Circle</button>
      </nav>

      {mode === "live" && <section className="content-grid">
        <div className="panel live-panel">
          <div className="panel-heading"><div><div className="eyebrow">REAL-TIME MONITORING</div><h2>Live protection</h2></div><span className={`status-pill ${listening ? "on" : ""}`}>{listening ? "Listening" : "Standby"}</span></div>
          <div className={`mic-stage ${listening ? "listening" : ""}`}><div className="mic-rings"><div className="mic-circle"><Mic size={32}/></div></div><div className="mic-caption">{listening ? "Listening for conversation" : "Microphone is not active"}</div><small>{listening ? "Speak near this device or use speakerphone" : "You control when listening starts"}</small></div>
          <div className="control-row">
            {!listening ? <button className="primary-btn" onClick={startListening}><Mic size={18}/> Start Live Protection</button> : <button className="danger-btn" onClick={stopListening}><MicOff size={18}/> Stop Listening</button>}
            <button className="icon-btn" title="Reset session" onClick={reset}><RefreshCw size={17}/></button>
          </div>
          <div className="status-line"><Activity size={15}/>{status}</div>
          <div className="privacy-note"><Info size={16}/><span>Audio is processed by your browser's speech recognition service. This prototype does not save raw audio. Browser speech recognition may send audio to the browser provider for processing.</span></div>
          {error && <div className="error-box"><AlertTriangle size={17}/>{error}</div>}
          <div className="transcript-head"><h3>Conversation transcript</h3><span>{transcript.length} characters</span></div>
          <div className="transcript-box">{transcript || <span className="placeholder">Your recognized speech will appear here. For a reliable demo, play the caller's voice through a nearby speaker.</span>}</div>
        </div>

        <div className="panel risk-panel">
          <div className="panel-heading"><div><div className="eyebrow">AI RISK ASSESSMENT</div><h2>Risk overview</h2></div><span className="ai-chip">{busy ? "Analyzing…" : aiConfigured ? "Gemini enabled" : "Local rules"}</span></div>
          <div className={`risk-meter ${riskColor}`}><div className="risk-number">{result.riskScore}<small>/100</small></div><div className="risk-label">{result.riskLevel}</div><div className="meter-track"><div className="meter-fill" style={{width: `${result.riskScore}%`}}></div></div><p>Risk indicator — not a probability of fraud</p></div>
          <div className="summary"><h3>What we're noticing</h3><p>{result.summary}</p></div>
          <div className="flags"><h3>Potential red flags</h3>{result.redFlags.length ? result.redFlags.map((flag, i) => <div className="flag" key={i}><AlertTriangle size={16}/>{flag}</div>) : <div className="empty-flags"><CheckCircle2 size={17}/> No indicators detected yet</div>}</div>
          <div className="action-card"><div className="action-title"><ShieldAlert size={18}/> Recommended action</div><p>{result.recommendedAction}</p></div>
          <div className="voice-toggle"><div><Volume2 size={17}/><span>Spoken safety alerts</span></div><button className={`toggle ${speechAlerts ? "enabled" : ""}`} onClick={() => setSpeechAlerts(!speechAlerts)} aria-label="Toggle spoken alerts"><span/></button></div>
        </div>
      </section>}

      {mode === "manual" && <section className="panel manual-panel"><div className="eyebrow">TEXT-BASED SCAM CHECK</div><h2>Analyze a conversation</h2><p className="muted">Paste a suspicious message or a call transcript. Remove private details before submitting.</p><textarea value={transcript} onChange={e => updateTranscript(e.target.value)} placeholder="Paste a suspicious message or conversation here…"/><div className="manual-actions"><button className="primary-btn" disabled={busy || transcript.trim().length < 10} onClick={() => analyze(transcript, true)}>{busy ? "Analyzing…" : "Analyze conversation"}</button><button className="secondary-btn" onClick={reset}>Clear</button></div>{error && <div className="error-box">{error}</div>}<div className="manual-result"><strong>Result: {result.riskLevel} — {result.riskScore}/100</strong><p>{result.summary}</p>{result.redFlags.map((f,i)=><div className="flag" key={i}><AlertTriangle size={15}/>{f}</div>)}<p><b>Suggested next step:</b> {result.recommendedAction}</p></div></section>}

      {mode === "trusted" && <section className="panel trusted-panel"><div className="eyebrow">FAMILY-SUPPORTED SAFETY</div><h2>Trusted Circle</h2><p className="muted">A future-ready space for trusted contacts. This starter project does not send messages or store contact details yet.</p><div className="trusted-placeholder"><Users size={38}/><h3>You're in control of who gets notified</h3><p>When implemented, alerts will require explicit opt-in, a verified contact, and clear controls to pause or revoke sharing.</p><span className="status-pill">Not connected</span></div></section>}

      <section className="bottom-guidance"><div className="guidance-icon"><ShieldCheck size={22}/></div><div><strong>Remember: pause before you pay.</strong><p>Legitimate organizations should allow you to independently verify unexpected payment requests. Never share one-time codes or passwords with an unsolicited caller.</p></div></section>
      <footer><span>SCAM SHIELD AI · PROTOTYPE</span><span>AI can make mistakes. Always verify independently.</span></footer>
    </main>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
