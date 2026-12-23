"use client";

import { useMemo, useState } from "react";
import { evaluateWorkload } from "@/lib/cost-engine";
import { OptimizerReport } from "@/components/optimizer-report";
import type { EditableWorkloadLine } from "@/lib/optimizer-types";
import { WorkloadIntake } from "@/components/workload-intake";

const INITIAL_LINES: EditableWorkloadLine[] = [
  {
    id: "line-1",
    label: "Ticket classification",
    modelId: "anthropic-flagship",
    monthlyRequests: 500_000,
    avgInputTokens: 800,
    avgOutputTokens: 120,
    taskType: "classification_extraction",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0.6,
    batchableShare: 0.7,
  },
];

export default function HomePage() {
  const [lines, setLines] = useState<EditableWorkloadLine[]>(INITIAL_LINES);
  const [notes, setNotes] = useState<string>("");

  const summary = useMemo(() => evaluateWorkload(lines), [lines]);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
          TokenTrim · Meterline Round 1
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          LLM Cost Optimizer
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Deterministic savings across model routing, prompt caching, batching, and Meterline
          committed capacity—with zero double-counting.
        </p>
      </header>

      <WorkloadIntake
        lines={lines}
        onChangeLines={setLines}
        onParsedNotes={setNotes}
      />

      <OptimizerReport summary={summary} notes={notes} />
    </main>
  );
}