# Unit Economics — TokenTrim

## Cost Structure (Per Audit)
- **Deterministic Cost Engine:** `$0.00` (runs entirely in-browser / TypeScript).
- **Natural-Language Parsing (`/api/parse-workload`):** Minimal per-request LLM parsing cost only when the user submits free-text input.
- **Hosting:** Static/serverless deployment on Vercel.

## Revenue & Value Capture
- **Primary Funnel:** Qualifying high-spend teams for Meterline committed-capacity conversations.
- **Customer ROI:** Teams with unoptimized flagship workloads see immediate monthly savings estimates across routing, caching, batching, and committed capacity—making the audit self-justifying before any contract commitment.

## Key Guardrails
- No double-counting across optimization levers (each lever applies sequentially to the remaining eligible spend).
- Non-finite/`NaN` inputs are clamped to `0` so displayed economics never break.
