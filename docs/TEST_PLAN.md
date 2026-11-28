# Test Plan

## Local setup

Run `npm install`, then `npm run dev`. Open `http://localhost:5173` in Chrome.

## Functional tests

1. **Health check:** open `/api/health`; confirm `ok: true`.
2. **Manual clean text:** paste a neutral conversation; expect low/no indicators.
3. **Urgency + payment:** paste: "You must transfer $1,000 immediately or your parcel will be seized."; expect multiple indicators and an elevated score.
4. **Credential request:** paste: "Read me the one-time passcode to secure your account."; expect a credential indicator.
5. **Secrecy + threat:** paste: "Do not tell anyone or you will be arrested."; expect secrecy/threat indicators.
6. **Live speech:** start protection and speak a test sentence near the microphone; verify transcript updates.
7. **High-risk spoken warning:** enable spoken alerts and test a high-risk transcript; confirm one warning is spoken per session.
8. **Stop:** stop listening; confirm microphone recognition stops.
9. **Reset:** clear the session; confirm transcript and result return to initial state.
10. **No Gemini key:** leave key blank; confirm local rules work.
11. **Gemini unavailable:** use an invalid key in a test environment; confirm fallback to local rules.

## Example test transcript

"Hello, I am calling from customs. Your package is held. You must transfer $1,000 immediately or it will be seized. Do not tell anyone."

Expected indicators include possible authority impersonation, urgent action, payment request, threat, and secrecy.

## Limitations to test explicitly

- Speech recognition is browser-dependent and may not work in every browser.
- Speakerphone/second-device testing is an ambient microphone demonstration, not cellular call interception.
- Accents, noise, language changes and overlapping speech can reduce transcription quality.
- Scores are heuristic and must not be evaluated as calibrated fraud probabilities.
