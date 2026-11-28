# Privacy, Consent and Safety Requirements

## Prototype behavior

- The user must deliberately press Start Live Protection.
- Browser microphone permission is required.
- This project does not write raw audio or transcripts to a database.
- Transcript text is sent to the local Express backend for analysis.
- If a Gemini key is configured, transcript text is sent to the configured Google AI service. Review the provider's current terms and data controls before real-user deployment.
- Browser speech recognition may process audio through the browser provider. Do not assume speech recognition is local/offline.
- Stop Listening ends recognition; reset clears the visible in-memory transcript and result.

## Before public deployment

1. Obtain informed consent from the device user and all parties where required by law.
2. Provide a clear listening indicator and one-tap stop control.
3. Publish a plain-language privacy notice explaining audio/transcript processing, providers, retention, deletion and contact details.
4. Do not store recordings by default. If storage is introduced, make it opt-in, encrypted, access-controlled and time-limited.
5. Never expose API keys in client-side code.
6. Add authentication, TLS, rate limiting, abuse prevention and request-size limits.
7. Do not claim that the AI verifies caller identity or proves fraud.
8. Do not automatically block calls, transfer money, contact authorities or notify family without explicit authorization.
9. Make alerts accessible, understandable and configurable.
10. Conduct legal, security, privacy and accessibility reviews before release.

## Safe user guidance

Advise users to pause, avoid sending money or sharing one-time codes, and independently contact the organization through a known official channel. Do not tell users to rely solely on a risk score.
