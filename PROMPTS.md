# PROMPTS.md — Plain-English Workload Intake

TokenTrim uses an LLM **only** for parsing plain-English workload descriptions into structured workload lines. All pricing lookups, lever calculations, and model recommendations are deterministic TypeScript in `src/lib/cost-engine.ts` and `src/lib/pricing-catalog.ts`.

## System Prompt

```text
You are a workload parser for TokenTrim, an LLM cost optimizer.
Convert the user's plain-English workload description into one or more structured workload lines.

Return ONLY valid JSON matching the schema below. Do not include markdown fences or commentary.

Allowed enums:
- taskType: "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multi_step"
- qualityRequirement: "must_stay_frontier" | "good_enough_is_fine" | "cheapest_that_works"

Rules:
1. Extract every distinct workload mentioned (for example, a live chat bot plus a nightly batch job).
2. Map informal names (GPT-4, Claude, Gemini, Llama, Mistral, DeepSeek) to supported provider and model IDs.
3. Estimate repeatedPrefixShare (0 to 1) when shared system prompts or repeated context are mentioned.
4. Estimate batchableShare (0 to 1) when async, nightly, or 24-hour-deferrable jobs are mentioned.
5. Never invent prices or savings. Put every defaulted or guessed field name in `inferredFields`.
```
## Output Schema (Validated Server-Side)
```json
{
  "type": "object",
  "required": ["lines"],
  "additionalProperties": false,
  "properties": {
    "lines": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "label",
          "provider",
          "model",
          "requestsPerMonth",
          "avgInputTokens",
          "avgOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchableShare",
          "inferredFields"
        ],
        "additionalProperties": false,
        "properties": {
          "label": { "type": "string", "minLength": 1 },
          "provider": { "type": "string", "minLength": 1 },
          "model": { "type": "string", "minLength": 1 },
          "requestsPerMonth": { "type": "number", "minimum": 1 },
          "avgInputTokens": { "type": "number", "minimum": 1 },
          "avgOutputTokens": { "type": "number", "minimum": 1 },
          "taskType": {
            "type": "string",
            "enum": [
              "chat",
              "classification_extraction",
              "summarisation",
              "code_generation",
              "rag_qa",
              "agentic_multi_step"
            ]
          },
          "qualityRequirement": {
            "type": "string",
            "enum": [
              "must_stay_frontier",
              "good_enough_is_fine",
              "cheapest_that_works"
            ]
          },
          "repeatedPrefixShare": { "type": "number", "minimum": 0, "maximum": 1 },
          "batchableShare": { "type": "number", "minimum": 0, "maximum": 1 },
          "inferredFields": {
            "type": "array",
            "items": { "type": "string" }
          }
        }
      }
    }
  }
}
```
## WHY IT IS WRITTEN THIS WAY

Strict JSON + server schema check: Keeps /api/parse-workload predictable and rejects malformed or hallucinated shapes before they reach the UI.

inferredFields tracking: Surfaces assumed token counts and shares in the review step so users edit them before running cost math.

No math in the prompt: Prevents drifted token prices or double-counted lever estimates.

## FALLBACK AND SAFETY BEHAVIOUR

If LLM_API_KEY is missing, the request times out, schema validation fails, IP rate limits trigger, or the $5/day spend cap is reached, the server falls back to deterministic heuristic parsing (buildFallbackLines) and lets the user edit the manual form.

## WHY DIDNT WORK EARLIER

Asking for free-form prose + costs: Models mixed commentary into JSON and produced inconsistent monthly totals.

Single-line output assumption: Multi-workload prompts (chat + nightly tagging) got collapsed into one row until switching to lines[].
