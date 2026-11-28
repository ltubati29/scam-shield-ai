# Scam Shield AI – Architecture

## Goals

1. Preserve a message/text analysis capability.
2. Add incremental analysis of speech recognized from an authorized microphone stream.
3. Explain the evidence behind every risk warning.
4. Keep API credentials on the server.
5. Avoid retaining raw audio or transcripts by default.

## Components

- **React/Vite client:** user controls, transcript display, risk panel, visual and spoken alerts.
- **Browser speech recognition:** speech-to-text input. It is not a cellular-call capture API.
- **Express API:** accepts transcript text, validates request size, runs local rules, optionally calls Gemini.
- **Local rules engine:** catches common indicators even when no AI key is configured.
- **Gemini:** optional contextual interpretation of transcript text. The server never exposes the key to the browser.

## Data flow

1. User explicitly starts microphone-based listening.
2. Browser speech recognition emits final transcript segments.
3. Client accumulates the transcript and sends a debounced text snapshot to `POST /api/analyze-transcript`.
4. Server runs local rules and, if configured, Gemini analysis.
5. Server returns a risk score, level, evidence, recommended action and verification steps.
6. Client updates the display and optionally speaks a high-risk warning.

## Risk model

The local rules engine assigns heuristic weights to distinct indicators. Gemini may refine the assessment using conversation context. The score is not a statistical probability and must not be marketed as one. Avoid treating a single keyword as proof of fraud. Keep evidence visible and allow the score to change as new context arrives.

## Future production architecture

- Native mobile clients with explicit OS-compliant audio paths.
- Streaming ASR provider with documented privacy, retention, and regional processing controls.
- WebSocket streaming API with authentication, rate limits, bounded buffers and session expiry.
- Event-based risk engine with deduplication, confidence, recency and evidence provenance.
- Push notifications only after explicit Trusted Circle opt-in.
- Security review, threat modeling, accessibility testing and independent model evaluation.
