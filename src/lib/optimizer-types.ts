import type { evaluateWorkload } from "@/lib/cost-engine";

export type WorkloadLineInput = Parameters<typeof evaluateWorkload>[0][number];
export type WorkloadSummary = ReturnType<typeof evaluateWorkload>;

export type EditableWorkloadLine = WorkloadLineInput & {
  label?: string;
  inferredFields?: string[];
};

export type ParseWorkloadResponse = {
  lines?: EditableWorkloadLine[];
  notes?: string;
  error?: string;
  fallback?: boolean;
};

export type OptimizerReportState = {
  lines: EditableWorkloadLine[];
  summary: WorkloadSummary;
  notes?: string;
};