# TokenTrim — Build Log

- **Date:** December 27, 2026
- **Stack:** Next.js (App Router, Turbopack), TypeScript, Tailwind CSS, Recharts, Vitest, ESLint
- **Deployment Target:** Vercel (HTTPS)

## Summary of Changes
- **Cost Engine & Types (`src/lib/cost-engine.ts`, `src/lib/optimizer-types.ts`):** Deterministic monthly cost evaluation across model routing, prompt caching, batching, routing alternatives, and Meterline committed capacity with deduplicated lever totals.
- **Workload Intake (`src/components/workload-intake.tsx`):** Natural-language workload parsing via `/api/parse-workload`, quick presets (`Support Triage`, `RAG Copilot`, `Nightly Summarizer`), `Ctrl/Cmd + Enter` shortcut, inline error alerts, and active workload summary chips.
- **Optimization Report (`src/components/optimizer-report.tsx`):** KPI cards with `tabular-nums`, Recharts `BarChart` visualizations inside `min-w-0` + `flex-1 min-h-0` wrappers, dark-mode tooltips, empty-state table handling, and Markdown/JSON copy with `execCommand` fallback.
- **App Shell & Styling (`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`):** Sticky status/delta bar, anchor navigation (`#intake`, `#report`), demo reset, subtle grid backdrop, and `suppressHydrationWarning` on `<body>` to prevent browser-extension attribute mismatches.

## Environment & Browser Notes
- **Localhost vs. LAN IP:** Testing on LAN IP (`192.168.x.x`) triggered Next.js HMR/font `403` errors and restricted `navigator.clipboard`; verified on `http://localhost:3000` and HTTPS deployment.
- **Environment Variables:** Configure any provider/API keys required by `/api/parse-workload` in Vercel Project Settings (Production & Preview) before final verification.

## Verification Commands
- `npm run lint` — passed
- `npx next typegen` — passed
- `npx tsc --noEmit` — passed
- `npx vitest run` — passed (8/8 tests)
- `npm run build` — passed

## Post-Deploy Smoke Check
- [ ] Root route (`/`) renders without blocking console errors.
- [ ] Preset workload triggers `200` from `/api/parse-workload` and updates report.
- [ ] Spend comparison and lever charts render with non-zero bounding boxes.
- [ ] `Copy MD` and `Copy JSON` copy valid payloads.
