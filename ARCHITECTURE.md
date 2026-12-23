# TokenTrim Architecture

## System Diagram

```text
+-------------------------------------------------------------------+
|                         User (Browser)                            |
|  - Plain-English Intake   - Manual Form (6 providers x 3 tiers)   |
|  - Optimizer Report       - Shareable Public URL (/r/[id])        |
+-------------------------------+-----------------------------------+
                                |
                    POST /api/parse-workload
                                |
                                v
+-------------------------------------------------------------------+
|                     Next.js App Router (Server)                   |
|                                                                   |
|  1. Input validation (max length, IP rate limit, daily cap)       |
|  2. If LLM_API_KEY set & under $5/day cap:                        |
|       -> LLM structured JSON extraction                           |
|       -> Zod/schema validation                                    |
|     Else (missing key / timeout / invalid JSON / cap hit):        |
|       -> Deterministic heuristic fallback (buildFallbackLines)    |
|          returns HTTP 200 { lines, fallback: true }               |
|                                                                   |
|  3. Deterministic Cost Engine (src/lib/cost-engine.ts)            |
|       -> Pricing Catalog (src/lib/pricing-catalog.ts)             |
|       -> Levers applied in non-overlapping order:                 |
|          (a) Model downgrade  (b) Prompt caching                  |
|          (c) Batch pricing    (d) Routing split                   |
|          (e) Meterline 20% committed capacity discount            |
+-------------------------------+-----------------------------------+
                                |
                                v
+-------------------------------------------------------------------+
|                 Storage & Transactional Email                     |
|  - Report persistence (email/company stripped on public URL)      |
|  - Dynamic OG image generation for link previews                  |
+-------------------------------------------------------------------+