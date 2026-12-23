# MODEL_TIERS.md — Model Tiering & Routing Rules

TokenTrim groups every supported provider into three predictable tiers—**Flagship**, **Mid-Tier**, and **Smallest**—so downgrade and routing recommendations stay deterministic and never guess capabilities.

## Tier Definitions

| Tier | Best For | Latency / Cost Profile |
| --- | --- | --- |
| **Flagship** | Complex reasoning, ambiguous agentic multi-step workflows, strict quality requirements (`must_stay_frontier`) | Highest cost per token, highest capability ceiling |
| **Mid-Tier** | Standard chat, RAG Q&A, summarisation, and most code generation where `good_enough_is_fine` | Balanced cost/quality; default downgrade target from Flagship |
| **Smallest** | High-volume classification, extraction, tagging, and routing easy traffic (`cheapest_that_works`) | Lowest cost per token, fastest turnaround |

## Task-to-Minimum-Tier Matrix

| `taskType` | `must_stay_frontier` | `good_enough_is_fine` | `cheapest_that_works` |
| --- | --- | --- | --- |
| `chat` | Flagship | Mid-Tier | Smallest |
| `classification_extraction` | Mid-Tier | Smallest | Smallest |
| `summarisation` | Flagship | Mid-Tier | Smallest |
| `code_generation` | Flagship | Mid-Tier | Mid-Tier |
| `rag_qa` | Flagship | Mid-Tier | Smallest |
| `agentic_multi_step` | Flagship | Flagship | Mid-Tier |

## Recommendation & Routing Rules

1. **Same-provider first:** The engine prefers downgrading within the user's current provider before suggesting a cross-provider switch, reducing migration friction.
2. **Never violate `qualityRequirement`:** If a workload is marked `must_stay_frontier`, the model-downgrade lever returns `$0` savings instead of forcing a weaker model.
3. **Sequential lever ordering:** Savings are calculated strictly in order—**Model Downgrade → Prompt Caching → Batch API → Routing Split → 20% Meterline Discount**—so each lever applies only to the remaining spend and never double-counts.