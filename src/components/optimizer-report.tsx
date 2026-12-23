
"use client";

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

const fmtUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

export function OptimizerReport({ summary, notes }: Props) {
  const spendChartData = [
    { name: "Current", usd: Math.round(summary.currentMonthlySpend) },
    { name: "Optimized", usd: Math.round(summary.optimizedMonthlySpend) },
  ];

  const leverChartData = [
    { lever: "Downgrade", saved: Math.round(summary.leversTotal.downgrade) },
    { lever: "Caching", saved: Math.round(summary.leversTotal.caching) },
    { lever: "Batching", saved: Math.round(summary.leversTotal.batch) },
    { lever: "Routing Alt", saved: Math.round(summary.leversTotal.routingAlternative) },
    { lever: "Meterline 20%", saved: Math.round(summary.leversTotal.committedCapacity) },
  ];

  const savingsPct =
    summary.currentMonthlySpend > 0
      ? Math.round((summary.monthlySavings / summary.currentMonthlySpend) * 100)
      : 0;

  return (
    <section className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">2. Optimization Report</h2>
          {notes && <p className="mt-1 text-xs text-zinc-400">{notes}</p>}
        </div>

        {summary.tierBanner === "meterline_cta" ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-sm text-emerald-200">
            High-impact opportunity: talk to Meterline for 20% committed capacity.
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-300">
            Already fairly lean—subscribe to price-drop alerts for future shifts.
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Current Monthly Spend</div>
          <div className="mt-1 text-2xl font-semibold">
            {fmtUsd(summary.currentMonthlySpend)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Optimized Monthly Spend</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            {fmtUsd(summary.optimizedMonthlySpend)}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Estimated Monthly Savings</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">
            {fmtUsd(summary.monthlySavings)}{" "}
            <span className="text-sm font-normal text-zinc-400">({savingsPct}%)</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <h3 className="mb-3 text-sm font-medium text-zinc-300">Monthly Spend Comparison</h3>
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={spendChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
              <YAxis stroke="#a1a1aa" fontSize={12} />
              <Tooltip />
              <Bar dataKey="usd" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-64 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <h3 className="mb-3 text-sm font-medium text-zinc-300">
            Savings by Lever (Deduplicated)
          </h3>
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={leverChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="lever" stroke="#a1a1aa" fontSize={12} />
              <YAxis stroke="#a1a1aa" fontSize={12} />
              <Tooltip />
              <Bar dataKey="saved" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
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
            {summary.lines.map((line) => (
              <tr key={line.id}>
                <td className="px-4 py-3 font-medium">{line.label || line.id}</td>
                <td className="px-4 py-3 text-zinc-300">
                  {line.currentModelId} → {line.recommendedModelId}
                </td>
                <td className="px-4 py-3">{fmtUsd(line.currentMonthlyCost)}</td>
                <td className="px-4 py-3 text-emerald-400">
                  {fmtUsd(line.optimizedMonthlyCost)}
                </td>
                <td className="px-4 py-3 text-emerald-300">{fmtUsd(line.monthlySavings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
