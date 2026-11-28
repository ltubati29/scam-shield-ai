import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = Number(process.env.PORT || 3001);
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const patterns = [
  { id: "urgency", label: "Urgency or immediate action", regex: /\b(immediately|right now|today only|within (?:the )?\d+ minutes?|act now|urgent|don't delay|do not delay)\b/i, points: 18 },
  { id: "payment", label: "Request for money or transfer", regex: /\b(pay|payment|wire|transfer|send (?:the )?money|deposit|gift card|crypto|bitcoin|cash app|zelle|venmo)\b/i, points: 20 },
  { id: "authority", label: "Possible authority impersonation", regex: /\b(customs|irs|police|immigration|social security|government|bank fraud department|federal agent)\b/i, points: 15 },
  { id: "threat", label: "Threat or intimidating consequence", regex: /\b(arrest|warrant|seized|seizure|deport|legal action|account (?:will be )?frozen|package confiscated)\b/i, points: 18 },
  { id: "secrecy", label: "Instruction to keep the interaction secret", regex: /\b(don't tell|do not tell|keep this confidential|tell nobody|don't discuss this)\b/i, points: 18 },
  { id: "credentials", label: "Request for sensitive credentials", regex: /\b(otp|one.time password|verification code|password|pin number|social security number|bank details)\b/i, points: 22 },
  { id: "remote", label: "Request to install remote-access software", regex: /\b(anydesk|teamviewer|remote access|screen sharing app)\b/i, points: 15 },
  { id: "unusual", label: "Unusual or hard-to-reverse payment method", regex: /\b(gift card|crypto|bitcoin|wire transfer|cash app|zelle)\b/i, points: 15 }
];

function localAnalyze(transcript) {
  const matches = patterns.filter(p => p.regex.test(transcript));
  const uniquePoints = matches.reduce((sum, p) => sum + p.points, 0);
  const hasMoney = /\b(\$|dollars?|pay|payment|transfer|send money)\b/i.test(transcript);
  const hasPressure = /\b(immediately|right now|urgent|arrest|seized|today only)\b/i.test(transcript);
  const score = Math.min(98, Math.max(2, uniquePoints + (hasMoney && hasPressure ? 12 : 0)));
  const riskLevel = score >= 70 ? "HIGH" : score >= 35 ? "MEDIUM" : "LOW";
  return {
    riskScore: score,
    riskLevel,
    summary: matches.length
      ? "The conversation contains language patterns that can appear in scams. Review the specific indicators below."
      : "No strong scam indicators were detected in the text analyzed so far. This does not prove the caller is legitimate.",
    redFlags: matches.map(m => m.label),
    detectedTactics: matches.map(m => m.id),
    requestedAmount: (transcript.match(/\$\s?\d[\d,]*(?:\.\d{2})?|\b\d[\d,]* dollars?\b/i) || [])[0] || null,
    recommendedAction: score >= 70
      ? "Pause. Do not send money, share codes, or install software. End the call if pressured and verify independently."
      : score >= 35
        ? "Be cautious. Do not act under pressure. Verify the caller using a phone number or website you find independently."
        : "Do not share sensitive information. Continue to verify unexpected requests independently.",
    verificationSteps: [
      "Do not use contact details supplied by the caller to verify their identity.",
      "Contact the organization using its official website or a trusted statement.",
      "Never share one-time passcodes, passwords, or remote access with an unsolicited caller."
    ],
    analysisMode: "local-rules",
    disclaimer: "This is a heuristic screening result, not proof of fraud or a measured probability."
  };
}

async function geminiAnalyze(transcript, localResult) {
  if (!process.env.GEMINI_API_KEY) return localResult;
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const prompt = `You are a cautious scam-risk assistant. Analyze only the supplied conversation transcript. Do not claim certainty or identify a person as a criminal. A risk score is a heuristic risk indicator, not a probability. Look for pressure, impersonation, threats, requests for money, credentials, secrecy, and unusual payment methods. Distinguish ordinary legitimate requests from coercive combinations of signals. Return ONLY valid JSON with keys: riskScore (integer 0-100), riskLevel (LOW/MEDIUM/HIGH), summary (short), redFlags (array of concise evidence-based strings), detectedTactics (array), requestedAmount (string or null), recommendedAction (short), verificationSteps (array of 2-4 strings). If evidence is insufficient, say so and use a lower score. Do not invent facts.\n\nTranscript:\n${transcript.slice(-12000)}\n\nInitial local indicators: ${JSON.stringify(localResult.redFlags)}`;
  const response = await ai.models.generateContent({ model, contents: prompt, config: { responseMimeType: "application/json" } });
  const parsed = JSON.parse(response.text);
  const score = Math.max(0, Math.min(100, Number(parsed.riskScore) || 0));
  return {
    riskScore: score,
    riskLevel: score >= 70 ? "HIGH" : score >= 35 ? "MEDIUM" : "LOW",
    summary: String(parsed.summary || localResult.summary),
    redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.slice(0, 8) : localResult.redFlags,
    detectedTactics: Array.isArray(parsed.detectedTactics) ? parsed.detectedTactics.slice(0, 8) : localResult.detectedTactics,
    requestedAmount: parsed.requestedAmount ?? localResult.requestedAmount,
    recommendedAction: String(parsed.recommendedAction || localResult.recommendedAction),
    verificationSteps: Array.isArray(parsed.verificationSteps) ? parsed.verificationSteps.slice(0, 4) : localResult.verificationSteps,
    analysisMode: "gemini+local-rules",
    disclaimer: "AI screening is fallible. This score is not a measured probability or proof of fraud."
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "Scam Shield AI", aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/analyze-transcript", async (req, res) => {
  const transcript = String(req.body?.transcript || "").trim();
  if (!transcript) return res.status(400).json({ error: "Transcript is required." });
  if (transcript.length > 20000) return res.status(413).json({ error: "Transcript is too long. Send a shorter segment." });
  const localResult = localAnalyze(transcript);
  try {
    const result = await geminiAnalyze(transcript, localResult);
    return res.json(result);
  } catch (error) {
    console.error("Gemini analysis failed; returning local result:", error.message);
    return res.json({ ...localResult, analysisMode: "local-rules-fallback", aiNote: "AI analysis was unavailable; local rules were used." });
  }
});

app.listen(PORT, () => console.log(`Scam Shield AI API listening on http://localhost:${PORT}`));
