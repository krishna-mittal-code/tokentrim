# Metrics & Success Criteria — TokenTrim

## Product Funnel Metrics
- **Preset Adoption Rate:** % of sessions that click a quick preset (`Support Triage`, `RAG Copilot`, `Nightly Summarizer`).
- **Parse Success Rate:** % of `/api/parse-workload` calls returning `200` with valid workload lines.
- **Export Rate:** % of completed audits that trigger `Copy MD` or `Copy JSON`.
- **Meterline CTA Rate:** % of high-savings (`meterline_cta`) sessions clicking through to follow up.

## Technical Quality Gates
- `npm run lint` — passing
- `npx next typegen` — passing
- `npx tsc --noEmit` — passing
- `npx vitest run` — 8/8 tests passing
- `npm run build` — passing
- Zero blocking hydration or runtime errors on the deployed HTTPS URL.
