"use client";

import { useState } from "react";
import type {
  EditableWorkloadLine,
  ParseWorkloadResponse,
} from "@/lib/optimizer-types";

type Props = {
  lines: EditableWorkloadLine[];
  onChangeLines: (lines: EditableWorkloadLine[]) => void;
  onParsedNotes: (notes: string) => void;
};

export function WorkloadIntake({ lines, onChangeLines, onParsedNotes }: Props) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleParse() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = (await res.json()) as ParseWorkloadResponse;
      if (!res.ok || data.error) {
        setError(data.error ?? "Could not parse workload.");
        return;
      }
      if (data.lines && data.lines.length > 0) {
        onChangeLines(data.lines);
      }
      onParsedNotes(data.notes ?? "");
    } catch {
      setError("Network error while parsing workload.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">1. Workload Intake</h2>
        <span className="text-xs text-zinc-400">{lines.length} active line(s)</span>
      </div>

      <textarea
        rows={3}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe your LLM traffic (e.g. 500k monthly support tickets on flagship model)..."
        className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleParse}
          disabled={loading}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 disabled:opacity-50"
        >
          {loading ? "Parsing..." : "Parse Workload"}
        </button>
        {error && <span className="text-xs text-rose-400">{error}</span>}
      </div>
    </section>
  );
}
