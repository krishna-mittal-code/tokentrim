
export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open_weight";

export type TierId = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface ModelSpec {
  id: string;
  name: string;
  provider: ProviderId;
  tier: TierId;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M?: number;
  cacheWritePer1M?: number;
  batchDiscountRate: number; // e.g. 0.5 for 50% off
  supportsBatch: boolean;
  supportedTasks: Record<TaskType, TierId>; // minimum tier needed for acceptable quality
  sourceUrl: string;
  verifiedDate: string;
}

// Placeholder rates for scaffolding ONLY.
// Replace every number and URL with verified official pricing before final submission.
export const MODEL_CATALOG: ModelSpec[] = [
  // OpenAI
  {
    id: "openai-flagship",
    name: "OpenAI Flagship (VERIFY_MODEL)",
    provider: "openai",
    tier: "flagship",
    inputPer1M: 5.0,
    outputPer1M: 15.0,
    cacheReadPer1M: 2.5,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://platform.openai.com/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "openai-mid",
    name: "OpenAI Mid (VERIFY_MODEL)",
    provider: "openai",
    tier: "mid",
    inputPer1M: 0.6,
    outputPer1M: 2.4,
    cacheReadPer1M: 0.3,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://platform.openai.com/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "openai-small",
    name: "OpenAI Small (VERIFY_MODEL)",
    provider: "openai",
    tier: "small",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.075,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://platform.openai.com/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },

  // Anthropic
  {
    id: "anthropic-flagship",
    name: "Anthropic Flagship (VERIFY_MODEL)",
    provider: "anthropic",
    tier: "flagship",
    inputPer1M: 15.0,
    outputPer1M: 75.0,
    cacheReadPer1M: 1.5,
    cacheWritePer1M: 18.75,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.anthropic.com/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "anthropic-mid",
    name: "Anthropic Mid (VERIFY_MODEL)",
    provider: "anthropic",
    tier: "mid",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cacheReadPer1M: 0.3,
    cacheWritePer1M: 3.75,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.anthropic.com/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "anthropic-small",
    name: "Anthropic Small (VERIFY_MODEL)",
    provider: "anthropic",
    tier: "small",
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cacheReadPer1M: 0.08,
    cacheWritePer1M: 1.0,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.anthropic.com/pricing",
    verifiedDate: "VERIFY_DATE",
  },

  // Google Gemini
  {
    id: "google-flagship",
    name: "Gemini Flagship (VERIFY_MODEL)",
    provider: "google",
    tier: "flagship",
    inputPer1M: 3.5,
    outputPer1M: 10.5,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "google-mid",
    name: "Gemini Mid (VERIFY_MODEL)",
    provider: "google",
    tier: "mid",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "google-small",
    name: "Gemini Small (VERIFY_MODEL)",
    provider: "google",
    tier: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "VERIFY_DATE",
  },

  // Mistral
  {
    id: "mistral-flagship",
    name: "Mistral Flagship (VERIFY_MODEL)",
    provider: "mistral",
    tier: "flagship",
    inputPer1M: 2.0,
    outputPer1M: 6.0,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://mistral.ai/technology/#pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "mistral-mid",
    name: "Mistral Mid (VERIFY_MODEL)",
    provider: "mistral",
    tier: "mid",
    inputPer1M: 0.4,
    outputPer1M: 1.2,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://mistral.ai/technology/#pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "mistral-small",
    name: "Mistral Small (VERIFY_MODEL)",
    provider: "mistral",
    tier: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.3,
    batchDiscountRate: 0.5,
    supportsBatch: true,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://mistral.ai/technology/#pricing",
    verifiedDate: "VERIFY_DATE",
  },

  // DeepSeek
  {
    id: "deepseek-flagship",
    name: "DeepSeek Flagship (VERIFY_MODEL)",
    provider: "deepseek",
    tier: "flagship",
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cacheReadPer1M: 0.14,
    batchDiscountRate: 0.5,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "deepseek-mid",
    name: "DeepSeek Mid (VERIFY_MODEL)",
    provider: "deepseek",
    tier: "mid",
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cacheReadPer1M: 0.07,
    batchDiscountRate: 0.5,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "deepseek-small",
    name: "DeepSeek Small (VERIFY_MODEL)",
    provider: "deepseek",
    tier: "small",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cacheReadPer1M: 0.02,
    batchDiscountRate: 0.5,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    verifiedDate: "VERIFY_DATE",
  },

  // Open-weight hosted (e.g., Llama on Groq/Together)
  {
    id: "open-weight-flagship",
    name: "Llama Hosted Flagship (VERIFY_MODEL)",
    provider: "open_weight",
    tier: "flagship",
    inputPer1M: 0.88,
    outputPer1M: 0.88,
    batchDiscountRate: 0,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "flagship",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.together.ai/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "open-weight-mid",
    name: "Llama Hosted Mid (VERIFY_MODEL)",
    provider: "open_weight",
    tier: "mid",
    inputPer1M: 0.2,
    outputPer1M: 0.2,
    batchDiscountRate: 0,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.together.ai/pricing",
    verifiedDate: "VERIFY_DATE",
  },
  {
    id: "open-weight-small",
    name: "Llama Hosted Small (VERIFY_MODEL)",
    provider: "open_weight",
    tier: "small",
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    batchDiscountRate: 0,
    supportsBatch: false,
    supportedTasks: {
      chat: "mid",
      classification_extraction: "small",
      summarisation: "mid",
      code_generation: "mid",
      rag_qa: "mid",
      agentic: "flagship",
    },
    sourceUrl: "https://www.together.ai/pricing",
    verifiedDate: "VERIFY_DATE",
  },
];

export function findModel(id: string): ModelSpec | undefined {
  return MODEL_CATALOG.find((m) => m.id === id);
}