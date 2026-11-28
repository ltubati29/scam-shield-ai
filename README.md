# Scam Shield AI

A runnable prototype for detecting suspicious language in a live, microphone-based conversation and in pasted text. It includes a React/Vite interface, Express API, local rule-based risk screening, optional Gemini contextual analysis, visual alerts, and spoken warnings.

## Important capability boundary

This prototype listens through the device microphone. For a phone-call demonstration, put the call on speakerphone and place the device running Scam Shield AI nearby, or play a test call from a second device. It does **not** intercept ordinary cellular-call audio.

- iOS does not expose a general third-party API for reading another app's cellular-call audio.
- Android call-screening APIs do not grant unrestricted access to call audio.
- Direct cellular-call integration is therefore not promised by this project.
- Browser speech recognition availability and behavior vary. In Chrome, speech recognition may send audio to the browser provider for processing.

Use only with the knowledge and consent of everyone whose conversation is being analyzed, and comply with local recording and wiretap laws.

## Requirements

- Node.js 20 or newer (Node 22 LTS recommended)
- npm
- Google Chrome recommended for the browser speech-recognition demo
- Microphone permission
- Optional Gemini API key

## Run locally

1. Extract the ZIP.
2. Open Terminal and `cd` into the extracted `scam-shield-ai` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Optional: create `.env` from `.env.example` and add your Gemini API key:

   ```bash
   cp .env.example .env
   ```

   Leave `GEMINI_API_KEY` blank to use the local rules engine. Never put the API key in frontend code or commit `.env`.

5. Start both services:

   ```bash
   npm run dev
   ```

6. Open **http://localhost:5173** in Chrome.
7. Select **Live Call Shield**, grant microphone access, and press **Start Live Protection**.
8. For the demo, play a sample caller message through another device or use speakerphone. Speak clearly and allow the browser to recognize speech.

The API health endpoint is http://localhost:3001/api/health.

## What works in this starter

- Live speech-to-text using browser Web Speech API where supported.
- Incremental transcript analysis with a debounce.
- Local rule-based scam indicator detection without an API key.
- Optional Gemini contextual analysis on the server.
- Risk indicator from 0–100, evidence list, recommended action and verification steps.
- Spoken high-risk warning using browser text-to-speech.
- Manual transcript/message analysis.
- Responsive desktop and mobile web UI.
- Trusted Circle screen placeholder, clearly marked as not connected.

## What is not implemented

- Direct access to normal cellular call audio.
- Native iOS/Android app packages or App Store / Play Store deployment.
- Trusted-contact delivery (SMS, push, email).
- Background call monitoring.
- Persistent transcript storage or user accounts.
- Verified caller identity or authoritative phone-number reputation checks.

These require separate native/platform integrations, privacy design, backend deployment, and testing.

## Project structure

```text
scam-shield-ai/
├── server/
│   └── index.js
├── src/
│   ├── main.jsx
│   └── styles.css
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── PRIVACY_AND_SAFETY.md
│   ├── TEST_PLAN.md
│   └── ROADMAP.md
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## Troubleshooting

- **Speech recognition unsupported:** Use a current version of Chrome. Manual Analysis remains available.
- **Microphone denied:** Allow microphone access for `localhost` in browser site settings, then reload.
- **No transcript:** Increase speaker volume, move the microphone closer, reduce background noise, and check the selected browser language.
- **Gemini errors:** The app falls back to local rules. Check the server terminal and verify the key in `.env`.
- **Port conflict:** Change `PORT` in `.env` for the API. Vite defaults to 5173.

## Risk-score interpretation

The score is a heuristic screening indicator, not a calibrated probability that a call is fraudulent. A low score does not establish that a caller is legitimate. A high score is a reason to pause and verify independently, not proof of criminal conduct.
