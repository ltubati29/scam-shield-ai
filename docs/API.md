# API Reference

Base URL during development: `http://localhost:3001`

## GET /api/health

Returns service health and whether a Gemini API key is configured.

Example:
```json
{"ok":true,"service":"Scam Shield AI","aiConfigured":false}
```

## POST /api/analyze-transcript

Request:
```json
{"transcript":"The caller says I must transfer $1,000 immediately or my parcel will be seized."}
```

Response fields:
- `riskScore`: integer 0–100 heuristic score.
- `riskLevel`: `LOW`, `MEDIUM`, or `HIGH`.
- `summary`: short explanation.
- `redFlags`: evidence indicators.
- `detectedTactics`: machine-readable tactic IDs.
- `requestedAmount`: extracted amount or null.
- `recommendedAction`: safe next step.
- `verificationSteps`: independent verification guidance.
- `analysisMode`: local or Gemini mode.
- `disclaimer`: score limitation.

Validation:
- Empty transcript returns HTTP 400.
- More than 20,000 characters returns HTTP 413.

## Existing message endpoint

This starter does not replace or recreate an unavailable pre-existing `/api/analyze` implementation. If importing this code into an existing SafeNest repository, preserve that route and its existing response contract.
