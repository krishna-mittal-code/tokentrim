import { describe, expect, it } from "vitest";

const ALLOWED_TASK_TYPES = new Set([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multi_step",
]);

const ALLOWED_QUALITY_TIERS = new Set([
  "must_stay_frontier",
  "good_enough_is_fine",
  "cheapest_that_works",
]);

function validateWorkloadPayload(payload: unknown): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!payload || typeof payload !== "object") {
    return { ok: false, errors: ["Payload must be an object"] };
  }

  const lines = (payload as { lines?: unknown }).lines;
  if (!Array.isArray(lines) || lines.length === 0) {
    return { ok: false, errors: ["lines must be a non-empty array"] };
  }

  lines.forEach((line, idx) => {
    if (!line || typeof line !== "object") {
      errors.push(`lines[${idx}] must be an object`);
      return;
    }
    const l = line as Record<string, unknown>;
    if (typeof l.label !== "string" || !l.label.trim()) errors.push(`lines[${idx}].label`);
    if (typeof l.provider !== "string" || !l.provider.trim()) errors.push(`lines[${idx}].provider`);
    if (typeof l.model !== "string" || !l.model.trim()) errors.push(`lines[${idx}].model`);
    if (typeof l.requestsPerMonth !== "number" || l.requestsPerMonth <= 0) {
      errors.push(`lines[${idx}].requestsPerMonth`);
    }
    if (typeof l.avgInputTokens !== "number" || l.avgInputTokens <= 0) {
      errors.push(`lines[${idx}].avgInputTokens`);
    }
    if (typeof l.avgOutputTokens !== "number" || l.avgOutputTokens <= 0) {
      errors.push(`lines[${idx}].avgOutputTokens`);
    }
    if (typeof l.taskType !== "string" || !ALLOWED_TASK_TYPES.has(l.taskType)) {
      errors.push(`lines[${idx}].taskType`);
    }
    if (typeof l.qualityRequirement !== "string" || !ALLOWED_QUALITY_TIERS.has(l.qualityRequirement)) {
      errors.push(`lines[${idx}].qualityRequirement`);
    }
    if (
      typeof l.repeatedPrefixShare !== "number" ||
      l.repeatedPrefixShare < 0 ||
      l.repeatedPrefixShare > 1
    ) {
      errors.push(`lines[${idx}].repeatedPrefixShare`);
    }
    if (
      typeof l.batchableShare !== "number" ||
      l.batchableShare < 0 ||
      l.batchableShare > 1
    ) {
      errors.push(`lines[${idx}].batchableShare`);
    }
    if (!Array.isArray(l.inferredFields)) {
      errors.push(`lines[${idx}].inferredFields`);
    }
  });

  return { ok: errors.length === 0, errors };
}

describe("LLM intake schema validation", () => {
  it("accepts valid multi-line workload output", () => {
    const res = validateWorkloadPayload({
      lines: [
        {
          label: "Support bot",
          provider: "openai",
          model: "gpt-4o",
          requestsPerMonth: 40000,
          avgInputTokens: 1800,
          avgOutputTokens: 350,
          taskType: "chat",
          qualityRequirement: "good_enough_is_fine",
          repeatedPrefixShare: 0.6,
          batchableShare: 0,
          inferredFields: ["avgInputTokens"],
        },
      ],
    });
    expect(res.ok).toBe(true);
  });

  it("rejects malformed JSON, missing fields, and out-of-range shares", () => {
    expect(() => JSON.parse("{ bad json")).toThrow();

    const res = validateWorkloadPayload({
      lines: [
        {
          label: "Nightly tagger",
          provider: "openai",
          model: "gpt-4o",
          requestsPerMonth: 200000,
          avgInputTokens: 450,
          avgOutputTokens: 40,
          taskType: "classification_extraction",
          qualityRequirement: "cheapest_that_works",
          repeatedPrefixShare: 1.5,
          batchableShare: -0.2,
        },
      ],
    });
    expect(res.ok).toBe(false);
  });
});