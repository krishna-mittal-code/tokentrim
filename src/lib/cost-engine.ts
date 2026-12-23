import{
  MODEL_CATALOG,
  type ModelSpec,
  type QualityRequirement,
  type TaskType,
  type TierId,
} from "./pricing-catalog";

export const ROUTING_EASY_SHARE_ASSUMPTION = 0.3;
export const METERLINE_DISCOUNT_RATE = 0.2;

export interface WorkloadLineInput {
  id: string;
  label?: string;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number; // 0 to 1
  batchableShare: number; // 0 to 1
  inferredFields?: string[];
}

export interface LeverBreakdown {
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingAlternativeSavings: number;
  committedCapacitySavings: number;
}

export interface TopOption {
  modelId: string;
  modelName: string;
  tier: TierId;
  monthlyCost: number;
  tradeOff: string;
}

export interface LineResult {
  id: string;
  label: string;
  currentModelId: string;
  recommendedModelId: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  levers: LeverBreakdown;
  leverOrder: string[];
  reason: string;
  topThreeOptions: TopOption[];
}

export interface ReportSummary {
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  leversTotal: {
    downgrade: number;
    caching: number;
    batch: number;
    routingAlternative: number;
    committedCapacity: number;
  };
  tierBanner: "meterline_cta" | "standard" | "already_efficient_alert_signup";
  lines: LineResult[];
}

const TIER_RANK: Record<TierId, number> = {
  small: 1,
  mid: 2,
  flagship: 3,
};

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function rawCost(model: ModelSpec, requests: number, inputTok: number, outputTok: number): number {
  const totalInput = (requests * inputTok) / 1_000_000;
  const totalOutput = (requests * outputTok) / 1_000_000;
  return totalInput * model.inputPer1M + totalOutput * model.outputPer1M;
}

function meetsQuality(candidate: ModelSpec, current: ModelSpec, line: WorkloadLineInput): boolean {
  if (line.qualityRequirement === "must_stay_frontier") {
    return candidate.tier === "flagship";
  }
  const minTier = candidate.supportedTasks[line.taskType];
  if (line.qualityRequirement === "good_enough") {
    return TIER_RANK[candidate.tier] >= Math.max(TIER_RANK[minTier], TIER_RANK.mid);
  }
  return TIER_RANK[candidate.tier] >= TIER_RANK[minTier];
}

export function evaluateWorkloadLine(
  line: WorkloadLineInput,
  catalog: ModelSpec[] = MODEL_CATALOG
): LineResult {
  const currentModel = catalog.find((m) => m.id === line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  const reqs = Math.max(0, line.monthlyRequests);
  const inTok = Math.max(0, line.avgInputTokens);
  const outTok = Math.max(0, line.avgOutputTokens);
  const prefixShare = clamp01(line.repeatedPrefixShare);
  const batchShare = clamp01(line.batchableShare);

  const currentMonthlyCost = rawCost(currentModel, reqs, inTok, outTok);

  // Eligible candidates (same provider for clean comparison, or across catalog if needed)
  const sameProvider = catalog.filter((m) => m.provider === currentModel.provider);
  const eligible = sameProvider.filter((m) => meetsQuality(m, currentModel, line));

  const ranked = [...(eligible.length > 0 ? eligible : [currentModel])].sort(
    (a, b) => rawCost(a, reqs, inTok, outTok) - rawCost(b, reqs, inTok, outTok)
  );

  const recommendedModel = ranked[0] ?? currentModel;
  const recommendedBaseCost = rawCost(recommendedModel, reqs, inTok, outTok);

  // Step 1: Downgrade savings (never negative)
  const downgradeSavings = Math.max(0, currentMonthlyCost - recommendedBaseCost);

  // Step 2: Prompt caching on recommended model's input tokens (no double-counting with current model)
  let cachingSavings = 0;
  if (prefixShare > 0 && recommendedModel.cacheReadPer1M !== undefined) {
    const cachedInputTokens = (reqs * inTok * prefixShare) / 1_000_000;
    const normalCacheInputCost = cachedInputTokens * recommendedModel.inputPer1M;
    const cacheReadCost = cachedInputTokens * recommendedModel.cacheReadPer1M;
    cachingSavings = Math.max(0, normalCacheInputCost - cacheReadCost);
  }

  const afterCacheCost = Math.max(0, recommendedBaseCost - cachingSavings);

  // Step 3: Batch pricing on remaining non-cached share
  let batchSavings = 0;
  if (batchShare > 0 && recommendedModel.supportsBatch && recommendedModel.batchDiscountRate > 0) {
    const uncachedShare = 1 - prefixShare * (recommendedModel.cacheReadPer1M !== undefined ? 1 : 0);
    const effectiveBatchShare = Math.min(batchShare, Math.max(0, uncachedShare));
    batchSavings = afterCacheCost * effectiveBatchShare * recommendedModel.batchDiscountRate;
  }

  const afterBatchCost = Math.max(0, afterCacheCost - batchSavings);

  // Step 4: Meterline committed capacity (flat 20% off remaining spend)
  const committedCapacitySavings = afterBatchCost * METERLINE_DISCOUNT_RATE;
  const optimizedMonthlyCost = Math.max(0, afterBatchCost - committedCapacitySavings);

  // Alternative lever (not stacked into optimizedMonthlyCost to avoid double-counting)
  const smallModel =
    sameProvider.find((m) => m.tier === "small") ?? currentModel;
  let routingAlternativeSavings = 0;
  if (line.qualityRequirement !== "must_stay_frontier" && smallModel.id !== currentModel.id) {
    const easyCost = rawCost(smallModel, reqs * ROUTING_EASY_SHARE_ASSUMPTION, inTok, outTok);
    const hardCost = rawCost(currentModel, reqs * (1 - ROUTING_EASY_SHARE_ASSUMPTION), inTok, outTok);
    routingAlternativeSavings = Math.max(0, currentMonthlyCost - (easyCost + hardCost));
  }

  const monthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);
  const annualSavings = monthlySavings * 12;

  const topThreeOptions: TopOption[] = [...sameProvider]
    .sort((a, b) => rawCost(a, reqs, inTok, outTok) - rawCost(b, reqs, inTok, outTok))
    .slice(0, 3)
    .map((m) => ({
      modelId: m.id,
      modelName: m.name,
      tier: m.tier,
      monthlyCost: Number(rawCost(m, reqs, inTok, outTok).toFixed(2)),
      tradeOff:
        m.tier === "flagship"
          ? "Highest reasoning ceiling; highest unit cost."
          : m.tier === "mid"
          ? "Balanced quality and latency for most production tasks."
          : "Lowest cost; verify accuracy on edge cases.",
    }));

  const reason =
    recommendedModel.id === currentModel.id
      ? `Keep ${currentModel.name} for ${line.taskType} quality and capture savings via caching, batching, and Meterline capacity.`
      : `Switch ${line.taskType} from ${currentModel.name} to ${recommendedModel.name} while staying inside the ${line.qualityRequirement.replaceAll("_", " ")} tier.`;

  return {
    id: line.id,
    label: line.label || `${line.taskType} workload`,
    currentModelId: currentModel.id,
    recommendedModelId: recommendedModel.id,
    currentMonthlyCost: Number(currentMonthlyCost.toFixed(2)),
    optimizedMonthlyCost: Number(optimizedMonthlyCost.toFixed(2)),
    monthlySavings: Number(monthlySavings.toFixed(2)),
    annualSavings: Number(annualSavings.toFixed(2)),
    levers: {
      downgradeSavings: Number(downgradeSavings.toFixed(2)),
      cachingSavings: Number(cachingSavings.toFixed(2)),
      batchSavings: Number(batchSavings.toFixed(2)),
      routingAlternativeSavings: Number(routingAlternativeSavings.toFixed(2)),
      committedCapacitySavings: Number(committedCapacitySavings.toFixed(2)),
    },
    leverOrder: [
      "1. Model downgrade",
      "2. Prompt caching (on recommended model)",
      "3. Batch discount (on uncached share)",
      "4. Meterline 20% committed capacity",
    ],
    reason,
    topThreeOptions,
  };
}

export function evaluateWorkload(
  lines: WorkloadLineInput[],
  catalog: ModelSpec[] = MODEL_CATALOG
): ReportSummary {
  const results = lines.map((line) => evaluateWorkloadLine(line, catalog));

  const currentMonthlySpend = Number(
    results.reduce((acc, r) => acc + r.currentMonthlyCost, 0).toFixed(2)
  );
  const optimizedMonthlySpend = Number(
    results.reduce((acc, r) => acc + r.optimizedMonthlyCost, 0).toFixed(2)
  );
  const monthlySavings = Number(Math.max(0, currentMonthlySpend - optimizedMonthlySpend).toFixed(2));
  const annualSavings = Number((monthlySavings * 12).toFixed(2));

  const leversTotal = results.reduce(
    (acc, r) => ({
      downgrade: Number((acc.downgrade + r.levers.downgradeSavings).toFixed(2)),
      caching: Number((acc.caching + r.levers.cachingSavings).toFixed(2)),
      batch: Number((acc.batch + r.levers.batchSavings).toFixed(2)),
      routingAlternative: Number(
        (acc.routingAlternative + r.levers.routingAlternativeSavings).toFixed(2)
      ),
      committedCapacity: Number(
        (acc.committedCapacity + r.levers.committedCapacitySavings).toFixed(2)
      ),
    }),
    {
      downgrade: 0,
      caching: 0,
      batch: 0,
      routingAlternative: 0,
      committedCapacity: 0,
    }
  );

  let tierBanner: ReportSummary["tierBanner"] = "standard";
  if (monthlySavings > 1000) {
    tierBanner = "meterline_cta";
  } else if (monthlySavings < 50) {
    tierBanner = "already_efficient_alert_signup";
  }

  return {
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings,
    leversTotal,
    tierBanner,
    lines: results,
  };
}