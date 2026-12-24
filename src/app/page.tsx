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

const fmtUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

export default function HomePage() {
  const [lines, setLines] = useState<EditableWorkloadLine[]>(INITIAL_LINES);
  const [notes, setNotes] = useState<string>("");

  const summary = useMemo(() => evaluateWorkload(lines), [lines]);

  const savingsPct =
    summary.currentMonthlySpend > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((summary.monthlySavings / summary.currentMonthlySpend) * 100))
        )
      : 0;

  const handleResetDemo = () => {
    setLines(INITIAL_LINES);
    setNotes("");
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_65%)]" />

      <div className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-sm font-bold text-emerald-400">
              TT
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  TokenTrim
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-300">
                  Meterline Round 1
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                {lines.length} active {lines.length === 1 ? "workload" : "workloads"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs tabular-nums sm:flex">
              <span className="text-zinc-400">{fmtUsd(summary.currentMonthlySpend)}</span>
              <span className="text-zinc-600">→</span>
              <span className="font-medium text-emerald-400">
                {fmtUsd(summary.optimizedMonthlySpend)}
              </span>
              <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300">
                -{savingsPct}%
              </span>
            </div>

            <nav className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/60 p-1 text-xs">
              <a
                href="#intake"
                className="rounded-lg px-2.5 py-1 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
              >
                01 Intake
              </a>
              <a
                href="#report"
                className="rounded-lg px-2.5 py-1 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
              >
                02 Report
              </a>
            </nav>

            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-xl border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
            >
              Reset Demo
            </button>
          </div>
        </div>
      </div>

      <main className="relative mx-auto max-w-6xl space-y-8 px-4 py-8 sm:py-10">
        <header className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
              Deterministic FinOps Workbench
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              LLM Cost Optimizer
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              Deterministic savings across model routing, prompt caching, batching, and Meterline
              committed capacity—with zero double-counting.
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:w-64">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">Est. Savings</div>
              <div className="mt-1 text-lg font-semibold tabular-nums text-emerald-400">
                {fmtUsd(summary.monthlySavings)}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">Reduction</div>
              <div className="mt-1 text-lg font-semibold tabular-nums text-sky-400">
                {savingsPct}%
              </div>
            </div>
          </div>
        </header>

        <section id="intake" className="scroll-mt-20">
          <WorkloadIntake
            lines={lines}
            onChangeLines={setLines}
            onParsedNotes={setNotes}
          />
        </section>

        <section id="report" className="scroll-mt-20">
          <OptimizerReport summary={summary} notes={notes} />
        </section>
      </main>
    </div>
  );
}