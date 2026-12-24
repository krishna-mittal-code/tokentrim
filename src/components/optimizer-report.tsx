"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WorkloadSummary } from "@/lib/optimizer-types";

type Props = {
  summary: WorkloadSummary;
  notes?: string;
};

const safeNum = (n: unknown): number => {
  const v = typeof n === "number" ? n : Number(n);
  return Number.isFinite(v) ? v : 0;
};

const fmtUsd = (n: unknown): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(safeNum(n));

export function OptimizerReport({ summary, notes }: Props) {
  const [copied, setCopied] = useState<"json" | "md" | null>(null);

  const currentSpend = Math.max(0, safeNum(summary.currentMonthlySpend));
  const optimizedSpend = Math.max(0, safeNum(summary.optimizedMonthlySpend));
  const monthlySavings = safeNum(summary.monthlySavings);

  const leversTotal = {
    downgrade: Math.max(0, safeNum(summary.leversTotal?.downgrade)),
    caching: Math.max(0, safeNum(summary.leversTotal?.caching)),
    batch: Math.max(0, safeNum(summary.leversTotal?.batch)),
    routingAlternative: Math.max(0, safeNum(summary.leversTotal?.routingAlternative)),
    committedCapacity: Math.max(0, safeNum(summary.leversTotal?.committedCapacity)),
  };

  const spendChartData = [
    { name: "Current", usd: Math.round(currentSpend) },
    { name: "Optimized", usd: Math.round(optimizedSpend) },
  ];

  const leverChartData = [
    { lever: "Downgrade", saved: Math.round(leversTotal.downgrade) },
    { lever: "Caching", saved: Math.round(leversTotal.caching) },
    { lever: "Batching", saved: Math.round(leversTotal.batch) },
    { lever: "Routing", saved: Math.round(leversTotal.routingAlternative) },
    { lever: "Meterline", saved: Math.round(leversTotal.committedCapacity) },
  ];

  const savingsPct =
    currentSpend > 0
      ? Math.min(100, Math.max(0, Math.round((monthlySavings / currentSpend) * 100)))
      : 0;

  const lines = Array.isArray(summary.lines) ? summary.lines : [];

  const copySummary = async (mode: "json" | "md") => {
    const payload =
      mode === "json"
        ? JSON.stringify(
            {
              currentMonthlySpend: currentSpend,
              optimizedMonthlySpend: optimizedSpend,
              monthlySavings,
              savingsPct,
              tierBanner: summary.tierBanner,
              leversTotal,
              lines,
            },
            null,
            2
          )
        : [
            `# TokenTrim Optimization Report`,
            `- Current Monthly Spend: ${fmtUsd(currentSpend)}`,
            `- Optimized Monthly Spend: ${fmtUsd(optimizedSpend)}`,
            `- Estimated Monthly Savings: ${fmtUsd(monthlySavings)} (${savingsPct}%)`,
            `- Tier: ${summary.tierBanner}`,
            ``,
            `| Workload | Routing | Current | Optimized | Saved |`,
            `| --- | --- | --- | --- | --- |`,
            ...lines.map(
              (line) =>
                `| ${line.label || line.id} | ${line.currentModelId} -> ${line.recommendedModelId} | ${fmtUsd(line.currentMonthlyCost)} | ${fmtUsd(line.optimizedMonthlyCost)} | ${fmtUsd(line.monthlySavings)} |`
            ),
          ].join("\n");

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(mode);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">2. Optimization Report</h2>
          {notes && <p className="mt-1 text-xs text-zinc-400">{notes}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {summary.tierBanner === "meterline_cta" ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-sm text-emerald-200">
              High-impact opportunity: talk to Meterline for 20% committed capacity.
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-300">
              Already fairly lean—subscribe to price-drop alerts for future shifts.
            </div>
          )}

          <button
            type="button"
            onClick={() => copySummary("md")}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            {copied === "md" ? "Copied MD" : "Copy MD"}
          </button>
          <button
            type="button"
            onClick={() => copySummary("json")}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            {copied === "json" ? "Copied JSON" : "Copy JSON"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Current Monthly Spend</div>
          <div className="mt-1 text-2xl font-semibold">{fmtUsd(currentSpend)}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Optimized Monthly Spend</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            {fmtUsd(optimizedSpend)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Estimated Monthly Savings</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            {fmtUsd(monthlySavings)}{" "}
            <span className="text-sm font-normal text-zinc-400">({savingsPct}%)</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex h-72 min-w-0 flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <h3 className="mb-2 shrink-0 text-sm font-medium text-zinc-300">
            Monthly Spend Comparison
          </h3>
          <div className="min-h-0 min-w-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={spendChartData}
                margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={12}
                  tickFormatter={(v) => fmtUsd(v)}
                  width={72}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09090b",
                    borderColor: "#27272a",
                    color: "#f4f4f5",
                  }}
                  formatter={(value) => [fmtUsd(value), "Spend"]}
                />
                <Bar
                  dataKey="usd"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex h-72 min-w-0 flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <h3 className="mb-2 shrink-0 text-sm font-medium text-zinc-300">
            Savings by Lever (Deduplicated)
          </h3>
          <div className="min-h-0 min-w-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leverChartData}
                margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="lever"
                  stroke="#a1a1aa"
                  fontSize={12}
                  interval={0}
                />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={12}
                  tickFormatter={(v) => fmtUsd(v)}
                  width={72}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09090b",
                    borderColor: "#27272a",
                    color: "#f4f4f5",
                  }}
                  formatter={(value) => [fmtUsd(value), "Saved"]}
                />
                <Bar
                  dataKey="saved"
                  fill="#38bdf8"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs text-zinc-400">
            <tr>
              <th className="px-4 py-3">Workload</th>
              <th className="px-4 py-3">Routing</th>
              <th className="px-4 py-3">Current</th>
              <th className="px-4 py-3">Optimized</th>
              <th className="px-4 py-3">Saved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {lines.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-zinc-400">
                  No workload lines available yet.
                </td>
              </tr>
            ) : (
              lines.map((line) => (
                <tr key={line.id}>
                  <td className="px-4 py-3 font-medium">{line.label || line.id}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    {line.currentModelId} → {line.recommendedModelId}
                  </td>
                  <td className="px-4 py-3">{fmtUsd(line.currentMonthlyCost)}</td>
                  <td className="px-4 py-3 text-emerald-400">
                    {fmtUsd(line.optimizedMonthlyCost)}
                  </td>
                  <td className="px-4 py-3 text-emerald-300">
                    {fmtUsd(line.monthlySavings)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}