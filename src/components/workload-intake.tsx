"use client";

import { useState, type KeyboardEvent } from "react";
import type {
  EditableWorkloadLine,
  ParseWorkloadResponse,
} from "@/lib/optimizer-types";

type Props = {
  lines: EditableWorkloadLine[];
  onChangeLines: (lines: EditableWorkloadLine[]) => void;
  onParsedNotes: (notes: string) => void;
};

const EXAMPLE_PROMPTS = [
  {
    label: "Support Triage",
    text: "500k monthly support ticket classifications on Anthropic flagship, ~800 input tokens and ~120 output tokens, 60% repeated system prompt, 70% batchable.",
  },
  {
    label: "RAG Copilot",
    text: "200k monthly internal RAG Q&A queries on OpenAI flagship, 1800 input tokens and 350 output tokens, 50% repeated prefix, latency-sensitive (low batching).",
  },
  {
    label: "Nightly Summarizer",
    text: "120k monthly document summaries on flagship model, 3000 input tokens and 400 output tokens, 20% repeated prefix, 95% batchable overnight.",
  },
];

const fmtCompact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number.isFinite(n) ? n : 0);

export function WorkloadIntake({ lines, onChangeLines, onParsedNotes }: Props) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justParsed, setJustParsed] = useState(false);

  async function handleParse() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setJustParsed(false);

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
      setJustParsed(true);
      window.setTimeout(() => setJustParsed(false), 2500);
    } catch {
      setError("Network error while parsing workload.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void handleParse();
    }
  }

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900/60 p-6 text-zinc-100 shadow-xl shadow-black/30">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              1
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Workload Intake</h2>
          </div>
          <p className="text-xs text-zinc-400">
            Describe your LLM traffic in plain English—or load a sample scenario to test the engine.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium tabular-nums text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {lines.length} active {lines.length === 1 ? "workload" : "workloads"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Quick presets:
        </span>
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => {
              setPrompt(example.text);
              setError(null);
            }}
            className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:bg-zinc-800 hover:text-emerald-200"
          >
            {example.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <textarea
          rows={4}
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Describe your LLM traffic (e.g. 500k monthly support tickets on flagship model, ~800 input tokens, 60% repeated prompt prefix, 70% batchable)..."
          className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/15"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            Press <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">Ctrl</kbd> +{" "}
            <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">Enter</kbd> to parse
          </span>
          <span className="tabular-nums">{prompt.length} chars</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleParse}
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
            )}
            {loading ? "Parsing workload..." : "Parse Workload"}
          </button>

          {prompt.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPrompt("");
                setError(null);
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
            >
              Clear
            </button>
          )}

          {justParsed && (
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-300">
              Parsed & updated report ✓
            </span>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-950/40 px-3 py-1.5 text-xs text-rose-300"
          >
            {error}
          </div>
        )}
      </div>

      {lines.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/70 pt-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Loaded:
          </span>
          {lines.map((line) => (
            <span
              key={line.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs text-zinc-300"
            >
              <span className="font-medium text-zinc-100">{line.label || line.id}</span>
              <span className="text-zinc-600">·</span>
              <span className="tabular-nums text-emerald-300/90">
                {fmtCompact(line.monthlyRequests)} req/mo
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}