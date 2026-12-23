import { describe, expect, it } from "vitest";
import { z } from "zod";
import { evaluateWorkload, evaluateWorkloadLine } from "./cost-engine";

const IntakeSchema = z.object({
  lines: z
    .array(
      z.object({
        modelId: z.string().min(1),
        monthlyRequests: z.number().int().nonnegative(),
        avgInputTokens: z.number().nonnegative(),
        avgOutputTokens: z.number().nonnegative(),
        taskType: z.enum([
          "chat",
          "classification_extraction",
          "summarisation",
          "code_generation",
          "rag_qa",
          "agentic",
        ]),
        qualityRequirement: z.enum([
          "must_stay_frontier",
          "good_enough",
          "cheapest_that_works",
        ]),
        repeatedPrefixShare: z.number().min(0).max(1),
        batchableShare: z.number().min(0).max(1),
      })
    )
    .min(1),
});

describe("cost-engine", () => {
  it("downgrades classification workloads when cheapest_that_works is selected", () => {
    const res = evaluateWorkloadLine({
      id: "1",
      modelId: "anthropic-flagship",
      monthlyRequests: 200_000,
      avgInputTokens: 600,
      avgOutputTokens: 100,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(res.recommendedModelId).toBe("anthropic-small");
    expect(res.levers.downgradeSavings).toBeGreaterThan(0);
  });

  it("never double-counts savings above baseline spend", () => {
    const res = evaluateWorkloadLine({
      id: "2",
      modelId: "anthropic-flagship",
      monthlyRequests: 1_000_000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0.9,
      batchableShare: 0.9,
    });
    expect(res.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(res.optimizedMonthlyCost).toBeLessThan(res.currentMonthlyCost);
    expect(res.monthlySavings).toBeLessThanOrEqual(res.currentMonthlyCost);
  });

  it("respects must_stay_frontier quality guard", () => {
    const res = evaluateWorkloadLine({
      id: "3",
      modelId: "openai-flagship",
      monthlyRequests: 50_000,
      avgInputTokens: 1200,
      avgOutputTokens: 400,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(res.recommendedModelId).toBe("openai-flagship");
    expect(res.levers.downgradeSavings).toBe(0);
  });

  it("triggers already_efficient_alert_signup for tiny savings", () => {
    const summary = evaluateWorkload([
      {
        id: "4",
        modelId: "open-weight-small",
        monthlyRequests: 1000,
        avgInputTokens: 200,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0,
        batchableShare: 0,
      },
    ]);
    expect(summary.tierBanner).toBe("already_efficient_alert_signup");
  });

  it("triggers meterline_cta for savings over $1000/month", () => {
    const summary = evaluateWorkload([
      {
        id: "5",
        modelId: "anthropic-flagship",
        monthlyRequests: 2_000_000,
        avgInputTokens: 2500,
        avgOutputTokens: 800,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.5,
        batchableShare: 0.5,
      },
    ]);
    expect(summary.monthlySavings).toBeGreaterThan(1000);
    expect(summary.tierBanner).toBe("meterline_cta");
  });

  it("validates structured LLM intake payloads and rejects malformed output", () => {
    const valid = IntakeSchema.safeParse({
      lines: [
        {
          modelId: "openai-flagship",
          monthlyRequests: 40000,
          avgInputTokens: 800,
          avgOutputTokens: 250,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.4,
          batchableShare: 0,
        },
      ],
    });
    expect(valid.success).toBe(true);

    const invalid = IntakeSchema.safeParse({
      lines: [{ modelId: "", monthlyRequests: -5 }],
    });
    expect(invalid.success).toBe(false);
  });
});