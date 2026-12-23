import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { MODEL_CATALOG } from "@/lib/pricing-catalog";

const WorkloadLineSchema = z.object({
  id: z.string().min(1).default(() => crypto.randomUUID()),
  label: z.string().min(1).max(120).optional(),
  modelId: z.enum(
    MODEL_CATALOG.map((m) => m.id) as [string, ...string[]]
  ),
  monthlyRequests: z.number().int().min(0).max(500_000_000),
  avgInputTokens: z.number().min(0).max(2_000_000),
  avgOutputTokens: z.number().min(0).max(500_000),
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
  inferredFields: z.array(z.string()).optional(),
});

const IntakeRequestSchema = z.object({
  prompt: z.string().trim().min(10).max(4000),
});

const IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
  notes: z.string().max(500).optional(),
});

// Simple per-instance guardrails (fine for Round 1 demo; swap to Redis/Postgres if multi-instance)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const ipHits = new Map<string, number[]>();

let spendDayKey = "";
let dailySpendUsd = 0;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function canSpendDailyCap(capUsd: number): boolean {
  const dayKey = new Date().toISOString().slice(0, 10);
  if (spendDayKey !== dayKey) {
    spendDayKey = dayKey;
    dailySpendUsd = 0;
  }
  return dailySpendUsd < capUsd;
}

function recordEstimatedParseSpend(promptChars: number): void {
  const dayKey = new Date().toISOString().slice(0, 10);
  if (spendDayKey !== dayKey) {
    spendDayKey = dayKey;
    dailySpendUsd = 0;
  }
  dailySpendUsd += Math.max(0.001, (promptChars / 4) * 0.000002);
}

function resolveCatalogModelId(hint?: string): string {
  const catalogIds = MODEL_CATALOG.map((m) => m.id);
  if (hint && catalogIds.includes(hint)) return hint;
  return (
    catalogIds.find((id) => id.includes("flagship")) ??
    catalogIds[0] ??
    "anthropic-flagship"
  );
}

function buildFallbackLines(prompt: string) {
  const lower = prompt.toLowerCase();

  let monthlyRequests = 250_000;
  const mMatch = lower.match(/(\d+(?:\.\d+)?)\s*m\b/);
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (mMatch) {
    monthlyRequests = Math.min(500_000_000, Math.round(parseFloat(mMatch[1]) * 1_000_000));
  } else if (kMatch) {
    monthlyRequests = Math.min(500_000_000, Math.round(parseFloat(kMatch[1]) * 1_000));
  }

  const taskType: z.infer<typeof WorkloadLineSchema>["taskType"] =
    lower.includes("code") || lower.includes("sql")
      ? "code_generation"
      : lower.includes("rag") || lower.includes("doc") || lower.includes("search")
        ? "rag_qa"
        : lower.includes("summar")
          ? "summarisation"
          : lower.includes("classif") || lower.includes("ticket") || lower.includes("extract")
            ? "classification_extraction"
            : lower.includes("agent") || lower.includes("tool")
              ? "agentic"
              : "chat";

  const qualityRequirement: z.infer<typeof WorkloadLineSchema>["qualityRequirement"] =
    lower.includes("frontier") || lower.includes("critical") || lower.includes("strict")
      ? "must_stay_frontier"
      : lower.includes("good enough")
        ? "good_enough"
        : "cheapest_that_works";

  const matchedModel = MODEL_CATALOG.find((m) =>
    lower.includes(m.id.toLowerCase()) ||
    (m.name && lower.includes(m.name.toLowerCase()))
  );

  const parsed = WorkloadLineSchema.safeParse({
    id: crypto.randomUUID(),
    label: "Parsed workload (heuristic)",
    modelId: resolveCatalogModelId(matchedModel?.id),
    monthlyRequests,
    avgInputTokens: taskType === "rag_qa" ? 2200 : 800,
    avgOutputTokens: taskType === "summarisation" ? 280 : 150,
    taskType,
    qualityRequirement,
    repeatedPrefixShare: taskType === "rag_qa" || taskType === "classification_extraction" ? 0.6 : 0.35,
    batchableShare: taskType === "classification_extraction" || taskType === "summarisation" ? 0.7 : 0.3,
    inferredFields: ["modelId", "avgInputTokens", "avgOutputTokens", "taskType", "qualityRequirement"],
  });

  return parsed.success ? [parsed.data] : [];
}

function extractJsonContent(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced ? fenced[1].trim() : trimmed;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        error: "Too many requests. Wait a minute or fill the manual workload form.",
        fallback: true,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body.", fallback: true },
      { status: 400 }
    );
  }

  const parsedRequest = IntakeRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      {
        error: "Describe your workload in 10–4000 characters, or use manual entry.",
        fallback: true,
      },
      { status: 400 }
    );
  }

  const prompt = parsedRequest.data.prompt;
  const apiKey = process.env.LLM_API_KEY;
  const cap = Number(process.env.LLM_DAILY_CAP_USD ?? "5");

  if (!apiKey) {
    const fallbackLines = buildFallbackLines(prompt);
    return NextResponse.json({
      lines: fallbackLines,
      notes: "LLM_API_KEY not set; used local deterministic heuristic parser.",
      fallback: true,
    });
  }

  if (!canSpendDailyCap(Number.isFinite(cap) && cap > 0 ? cap : 5)) {
    const fallbackLines = buildFallbackLines(prompt);
    return NextResponse.json({
      lines: fallbackLines,
      notes: "Daily LLM parsing cap reached; fell back to local heuristic parser.",
      fallback: true,
    });
  }

  const endpoint =
    process.env.LLM_BASE_URL?.replace(/\/+$/, "") ||
    "https://api.openai.com/v1/chat/completions";
  const model = process.env.LLM_PARSER_MODEL || "gpt-4o-mini";

  const catalogSummary = MODEL_CATALOG.map((m) => `${m.id} (${m.tier})`).join(", ");
  const systemPrompt = [
    "You convert LLM workload descriptions into structured JSON.",
    `Allowed modelId values: ${catalogSummary}.`,
    'Return ONLY JSON matching {"lines":[...],"notes":"..."} with 1 to 10 lines.',
    "Valid taskType: chat, classification_extraction, summarisation, code_generation, rag_qa, agentic.",
    "Valid qualityRequirement: must_stay_frontier, good_enough, cheapest_that_works.",
    "Shares must be numbers between 0 and 1.",
  ].join(" ");

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!upstream.ok) {
      const fallbackLines = buildFallbackLines(prompt);
      return NextResponse.json({
        lines: fallbackLines,
        notes: "Upstream parser unavailable; fell back to local heuristic parser.",
        fallback: true,
      });
    }

    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content?.trim();
    if (!rawContent) {
      const fallbackLines = buildFallbackLines(prompt);
      return NextResponse.json({
        lines: fallbackLines,
        notes: "Empty parser response; fell back to local heuristic parser.",
        fallback: true,
      });
    }

    let decodedJson: unknown;
    try {
      decodedJson = JSON.parse(extractJsonContent(rawContent));
    } catch {
      const fallbackLines = buildFallbackLines(prompt);
      return NextResponse.json({
        lines: fallbackLines,
        notes: "Malformed parser JSON; fell back to local heuristic parser.",
        fallback: true,
      });
    }

    const validated = IntakeResponseSchema.safeParse(decodedJson);
    if (!validated.success) {
      const fallbackLines = buildFallbackLines(prompt);
      return NextResponse.json({
        lines: fallbackLines,
        notes: "Parser output failed schema validation; fell back to local heuristic parser.",
        fallback: true,
      });
    }

    recordEstimatedParseSpend(prompt.length);

    return NextResponse.json({
      lines: validated.data.lines,
      notes: validated.data.notes ?? "Parsed with LLM.",
      fallback: false,
    });
  } catch {
    const fallbackLines = buildFallbackLines(prompt);
    return NextResponse.json({
      lines: fallbackLines,
      notes: "Failed to parse workload; fell back to local heuristic parser.",
      fallback: true,
    });
  }
}