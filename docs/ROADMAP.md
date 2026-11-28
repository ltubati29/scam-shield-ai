# Product Roadmap

## MVP – included

- Responsive web interface.
- Browser microphone speech recognition.
- Incremental transcript analysis.
- Rule-based screening.
- Optional Gemini contextual analysis.
- Visual and spoken alerts.
- Manual text analysis.

## Next milestone – native mobile foundation

- Decide on React Native native build workflow.
- Android microphone foreground service with persistent notification and user-visible controls.
- iOS audio session behavior for permitted microphone use.
- Device-specific permission and interruption tests.
- Do not promise access to cellular-call audio.

## Next milestone – trusted contacts

- User-created verified contacts.
- Explicit opt-in per alert category.
- Push notification delivery and revocation.
- Minimal alert payload; do not share transcript by default.
- Audit trail and delivery status.

## Production hardening

- Authentication and session authorization.
- WebSocket streaming with backpressure and session expiry.
- Streaming ASR provider selection based on latency, accuracy, privacy and cost.
- Model evaluation across scam and legitimate-call datasets.
- Multilingual support and accessibility.
- Security review, privacy/legal review and app-store policy review.
