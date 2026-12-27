# Pricing Sources

This document tracks the public API pricing references used by TokenTrim's deterministic cost engine (`src/lib/cost-engine.ts`).

## Model Rate References
- **Baseline / Flagship Models:** Public per-million input/output token rates from official provider pricing pages (verify exact rates against `src/lib/cost-engine.ts` or your model registry).
- **Mid-Tier & Fast Routing Models:** Official provider pricing tiers for smaller/faster models eligible for `classification_extraction` and low-complexity workloads.
- **Prompt Caching Discounts:** Provider-published cache read/write multipliers applied to the `repeatedPrefixShare` portion of input tokens.
- **Batch API Discounts:** Provider-published asynchronous batch discounts applied to the `batchableShare` fraction of eligible requests.
- **Meterline Committed Capacity:** Modeled as a flat committed-capacity discount lever on eligible residual spend (without double-counting prior levers).

## Maintenance Note
- Re-verify all token rates whenever providers announce price cuts or model deprecations.
- Last reviewed: December 27, 2026.
