# TESTS.md — Automated Test Suite

TokenTrim uses **Vitest** (`npx vitest run`) for automated verification. GitHub Actions CI runs lint, Next.js typegen, TypeScript type-checking (`tsc --noEmit`), and Vitest on every push to `main`.

## How to Run

```powershell
# Run all automated tests once (CI mode)
npx vitest run

# Watch mode during local development
npx vitest

# Full CI parity check locally
npm run lint
npx next typegen
npx tsc --noEmit
npx vitest run
```
## Automated Test Inventory (8+ Required)

| Test Name | File | What It Covers | Category |
| --- | --- | --- | --- |
| Current monthly spend calculation | `src/lib/cost-engine.test.ts` | Computes baseline input + output cost from published per-token rates | Cost engine |
| Model downgrade recommendation | `src/lib/cost-engine.test.ts` | Picks cheapest model meeting `taskType` and `qualityRequirement` | Cost engine |
| Prompt caching savings | `src/lib/cost-engine.test.ts` | Applies provider cache read/write math on the recommended model | Cost engine |
| Batch pricing savings | `src/lib/cost-engine.test.ts` | Applies 24-hour batch discount only to the deferrable traffic share | Cost engine |
| No double-counting across levers | `src/lib/cost-engine.test.ts` | Proves sequential lever ordering (downgrade -> cache -> batch -> routing -> 20% Meterline) never exceeds 100% or double-counts caching on replaced models | Cost engine (required) |
| Low-savings / efficient setup guard | `src/lib/cost-engine.test.ts` | Flags `< $50/month` or already-optimal stacks honestly without inventing savings | Cost engine |
| Valid LLM intake JSON passes schema | `src/app/api/parse-workload/schema.test.ts` | Accepts multi-line `lines[]` output with valid enums, token counts, and `inferredFields` | LLM validation (required) |
| Malformed LLM output falls back cleanly | `src/app/api/parse-workload/schema.test.ts` | Rejects invalid JSON / missing fields / out-of-range shares and triggers `buildFallbackLines` | LLM validation (required) |