import { zstdDecompressSync } from 'node:zlib'
import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { parquetReadObjects } from 'hyparquet'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const EEE_WAREHOUSE_MANIFEST_URL =
  'https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/manifest.json'
export const EEE_WAREHOUSE_PARQUET_URL =
  'https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/eval_results_view.parquet'

export interface EeeAllowlistRule {
  readonly compositeSlug: string
  readonly benchmarkId: string
  readonly metricId: string
  readonly canonicalBenchmarkId: string
  readonly benchmarkVersion: string
  readonly scaleMode: 'proportion_to_pct' | 'already_pct'
  readonly defaultElicitationMode: EvalObservation['elicitation_mode']
}

/**
 * Curated independent multi-harness allowlist over EvalEval's aggregate warehouse:
 * - Covers lm-evaluation-harness, Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI/INESIA),
 *   Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Swiss AI lm_eval, Writer WASP,
 *   Sierra tau2-bench (pass^1..pass^4), Scale SEAL HLE, LiveBench, and NVIDIA RULER.
 * - Strictly excludes already-directly-ingested providers (Epoch, ARC, SWE-bench, TB, LMArena,
 *   PapersWithCode, Artificial Analysis), non-Diamond GPQA Main, and inverted HarmBench ASR.
 */
export const EEE_ALLOWLIST_RULES: readonly EeeAllowlistRule[] = [
  // Stanford HELM
  {
    compositeSlug: 'helm-mmlu',
    benchmarkId: 'mmlu',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/mmlu',
    benchmarkVersion: 'helm-mmlu',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-lite',
    benchmarkId: 'mmlu',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/mmlu',
    benchmarkVersion: 'helm-lite',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-classic',
    benchmarkId: 'mmlu',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/mmlu',
    benchmarkVersion: 'helm-classic',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-lite',
    benchmarkId: 'gsm8k',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/gsm8k',
    benchmarkVersion: 'helm-lite',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'helm-lite',
    benchmarkId: 'math',
    metricId: 'math-equivalent-chain-of-thought',
    canonicalBenchmarkId: 'bench/math',
    benchmarkVersion: 'helm-lite',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'helm-lite',
    benchmarkId: 'openbookqa',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/openbookqa',
    benchmarkVersion: 'helm-lite',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-classic',
    benchmarkId: 'hellaswag',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/hellaswag',
    benchmarkVersion: 'helm-classic',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-classic',
    benchmarkId: 'openbookqa',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/openbookqa',
    benchmarkVersion: 'helm-classic',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'helm-capabilities',
    benchmarkId: 'mmlu-pro',
    metricId: 'cot-correct',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'helm-capabilities',
    benchmarkId: 'ifeval',
    metricId: 'ifeval-strict-accuracy',
    canonicalBenchmarkId: 'bench/ifeval',
    benchmarkVersion: 'strict',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'helm-safety',
    benchmarkId: 'harmbench',
    metricId: 'harmbench-refusal-score',
    canonicalBenchmarkId: 'bench/harmbench-strongreject',
    benchmarkVersion: 'harmbench-refusal',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },

  // Hugging Face Open LLM Leaderboard v2 (lm-evaluation-harness; excludes GPQA Main)
  {
    compositeSlug: 'hf-open-llm-v2',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'hf-open-llm-v2',
    benchmarkId: 'bbh',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/bbh',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'hf-open-llm-v2',
    benchmarkId: 'math-level-5',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/math',
    benchmarkVersion: 'level-5',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'hf-open-llm-v2',
    benchmarkId: 'ifeval',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/ifeval',
    benchmarkVersion: 'strict',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },

  // Inspect AI (Arcadia Impact, Kensho wild, UK AISI, INESIA)
  {
    compositeSlug: 'mmlu-pro',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'gaia',
    benchmarkId: 'gaia',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gaia',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'gpqa-diamond--arcadia-impact',
    benchmarkId: 'gpqa-diamond',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gpqa-diamond',
    benchmarkVersion: 'diamond',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'ifeval--arcadia-impact',
    benchmarkId: 'ifeval',
    metricId: 'prompt-level-strict-accuracy',
    canonicalBenchmarkId: 'bench/ifeval',
    benchmarkVersion: 'strict',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'openai-humaneval',
    benchmarkId: 'humaneval',
    metricId: 'pass-at-1',
    canonicalBenchmarkId: 'bench/humaneval',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'mbpp',
    benchmarkId: 'mbpp',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mbpp',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'cybench',
    benchmarkId: 'cybench',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/cybench',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'mmlu',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'bbh',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/bbh',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'gsm8k',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gsm8k',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'hellaswag',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/hellaswag',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'math',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/math',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'piqa',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/piqa',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'winogrande',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/winogrande',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'ifeval',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/ifeval',
    benchmarkVersion: 'strict',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'bigcodebench',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/bigcodebench',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'wild',
    benchmarkId: 'chembench',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/chembench',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  // NOTE: UK AISI `aisi-inference-scaling` is intentionally excluded because 100% of its rows
  // in EEE use oracle `protocol_feedback: "answer_feedback"` + `max_retries: 3` on tiny n=5..12 subsets.
  {
    compositeSlug: 'inesia-evaluations',
    benchmarkId: 'gpqa-diamond',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gpqa-diamond',
    benchmarkVersion: 'diamond',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },

  // Princeton HAL
  {
    compositeSlug: 'hal',
    benchmarkId: 'gaia',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gaia',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'hal',
    benchmarkId: 'scicode',
    metricId: 'scicode.main',
    canonicalBenchmarkId: 'bench/scicode',
    benchmarkVersion: 'main',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },

  // Independent Multi-Harness Leaderboards & Suites
  {
    compositeSlug: 'mmlu-pro-leaderboard',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'vals-ai',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'vals-ai',
    benchmarkId: 'gpqa-diamond',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gpqa-diamond',
    benchmarkVersion: 'diamond',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'wasp',
    benchmarkId: 'gpqa-diamond',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gpqa-diamond',
    benchmarkVersion: 'diamond',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'openeval',
    benchmarkId: 'mmlu-pro',
    metricId: 'cot-correct',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'openeval',
    benchmarkId: 'gsm8k',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/gsm8k',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'openeval',
    benchmarkId: 'openbookqa',
    metricId: 'exact-match',
    canonicalBenchmarkId: 'bench/openbookqa',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'openeval',
    benchmarkId: 'ifeval',
    metricId: 'ifeval-strict-accuracy',
    canonicalBenchmarkId: 'bench/ifeval',
    benchmarkVersion: 'strict',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'openeval',
    benchmarkId: 'harmbench',
    metricId: 'harmbench-refusal-score',
    canonicalBenchmarkId: 'bench/harmbench-strongreject',
    benchmarkVersion: 'harmbench-refusal',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'swissai-apertus-evals',
    benchmarkId: 'mmlu-pro',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/mmlu-pro',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'few_shot'
  },
  {
    compositeSlug: 'scale-seal-hle',
    benchmarkId: 'hle',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/hle',
    benchmarkVersion: 'v1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },
  {
    compositeSlug: 'livebench',
    benchmarkId: 'livebench',
    metricId: 'accuracy',
    canonicalBenchmarkId: 'bench/livebench',
    benchmarkVersion: 'overall',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'cot'
  },

  // Sierra tau-bench / tau2-bench (pass^1 through pass^4 compounding consistency)
  {
    compositeSlug: 'tau-bench',
    benchmarkId: 'tau-bench',
    metricId: 'pass-at-1',
    canonicalBenchmarkId: 'bench/tau-bench',
    benchmarkVersion: 'pass1',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'tau-bench',
    benchmarkId: 'tau-bench',
    metricId: 'pass-hat-2',
    canonicalBenchmarkId: 'bench/tau-bench',
    benchmarkVersion: 'pass2',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'tau-bench',
    benchmarkId: 'tau-bench',
    metricId: 'pass-hat-3',
    canonicalBenchmarkId: 'bench/tau-bench',
    benchmarkVersion: 'pass3',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },
  {
    compositeSlug: 'tau-bench',
    benchmarkId: 'tau-bench',
    metricId: 'pass-hat-4',
    canonicalBenchmarkId: 'bench/tau-bench',
    benchmarkVersion: 'pass4',
    scaleMode: 'proportion_to_pct',
    defaultElicitationMode: 'agent_scaffold'
  },

  // NVIDIA RULER (already_pct scale!)
  {
    compositeSlug: 'ruler',
    benchmarkId: 'ruler classic 4k',
    metricId: 'score',
    canonicalBenchmarkId: 'bench/ruler',
    benchmarkVersion: '4k',
    scaleMode: 'already_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'ruler',
    benchmarkId: 'ruler classic 8k',
    metricId: 'score',
    canonicalBenchmarkId: 'bench/ruler',
    benchmarkVersion: '8k',
    scaleMode: 'already_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'ruler',
    benchmarkId: 'ruler classic 16k',
    metricId: 'score',
    canonicalBenchmarkId: 'bench/ruler',
    benchmarkVersion: '16k',
    scaleMode: 'already_pct',
    defaultElicitationMode: 'zero_shot'
  },
  {
    compositeSlug: 'ruler',
    benchmarkId: 'ruler classic 32k',
    metricId: 'score',
    canonicalBenchmarkId: 'bench/ruler',
    benchmarkVersion: '32k',
    scaleMode: 'already_pct',
    defaultElicitationMode: 'zero_shot'
  }
]

const EEE_RULE_LOOKUP = new Map<string, EeeAllowlistRule>(
  EEE_ALLOWLIST_RULES.map((r) => [
    `${r.compositeSlug.toLowerCase()}|${r.benchmarkId.toLowerCase()}|${r.metricId.toLowerCase()}`,
    r
  ])
)

const EEE_ORG_MAP: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  'google-deepmind': 'google-deepmind',
  'meta-llama': 'meta-ai',
  'meta-models': 'meta-ai',
  meta: 'meta-ai',
  'meta-ai': 'meta-ai',
  deepseek: 'deepseek',
  'deepseek-ai': 'deepseek',
  qwen: 'alibaba-qwen',
  alibaba: 'alibaba-qwen',
  'alibaba-qwen': 'alibaba-qwen',
  mistralai: 'mistral-ai',
  mistral: 'mistral-ai',
  'mistral-ai': 'mistral-ai',
  xai: 'xai',
  'x-ai': 'xai',
  cohere: 'cohere',
  coherelabs: 'cohere',
  cohereforai: 'cohere',
  '01-ai': '01-ai',
  moonshotai: 'moonshot-ai',
  'moonshot-ai': 'moonshot-ai',
  minimax: 'minimax',
  minimaxai: 'minimax',
  'zai-org': 'zhipu-ai',
  thudm: 'zhipu-ai',
  'zhipu-ai': 'zhipu-ai',
  nvidia: 'nvidia',
  microsoft: 'microsoft',
  amazon: 'amazon',
  allenai: 'ai2',
  ai2: 'ai2',
  ibm: 'ibm',
  'ibm-granite': 'ibm',
  bytedance: 'bytedance',
  'bytedance-seed': 'bytedance',
  baidu: 'baidu',
  tencent: 'tencent',
  tiiuae: 'tii',
  ai21labs: 'ai21',
  databricks: 'databricks',
  snowflake: 'snowflake',
  apple: 'apple',
  nousresearch: 'nous-research',
  lgai: 'lg-ai-research',
  'lgai-exaone': 'lg-ai-research',
  stepfun: 'stepfun',
  'stepfun-ai': 'stepfun'
}

const STATIC_EEE_MODEL_MAP: Readonly<Record<string, string>> = {
  // OpenAI
  'openai:text-davinci-002': 'openai/gpt-3.5-davinci-002',
  'openai:gpt-3.5-turbo': 'openai/gpt-3.5-turbo',
  'openai:gpt-4': 'openai/gpt-4-0314',
  'openai:gpt-4-0314': 'openai/gpt-4-0314',
  'openai:gpt-4-0613': 'openai/gpt-4-jun-2023',
  'openai:gpt-4-1106-preview': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-turbo': 'openai/gpt-4-turbo-apr-2024',
  'openai:gpt-4-turbo-2024-04-09': 'openai/gpt-4-turbo-apr-2024',
  'openai:gpt-4o': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'openai:gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4o-november-2024': 'openai/gpt-4o-nov-2024',
  'openai:chatgpt-4o-latest-2025-01-29': 'openai/gpt-4o-jan-2025',
  'openai:chatgpt-4o-latest-2025-01-30': 'openai/gpt-4o-jan-2025',
  'openai:chatgpt-4o-latest-2025-03-27': 'openai/gpt-4o-mar-2025',
  'openai:gpt-4o-mini': 'openai/gpt-4o-mini',
  'openai:gpt-4o-mini-2024-07-18': 'openai/gpt-4o-mini',
  'openai:gpt-4.5-preview': 'openai/gpt-4.5',
  'openai:gpt-o1': 'openai/o1',
  'openai:o1-2024-12-17': 'openai/o1',
  'openai:o1-december-2024': 'openai/o1',
  'openai:o1-preview-2024-09-12': 'openai/o1-preview',
  'openai:gpt-o1-mini': 'openai/o1-mini',
  'openai:o1-mini-2024-09-12': 'openai/o1-mini',
  'openai:o3-2025-04-16': 'openai/o3',
  'openai:o3-april-2025': 'openai/o3',
  'openai:gpt-o3-mini': 'openai/o3-mini',
  'openai:o3-mini-2025-01-31': 'openai/o3-mini',
  'openai:o4-mini-2025-04-16': 'openai/o4-mini',
  'openai:o4-mini-april-2025': 'openai/o4-mini',
  'openai:gpt-52-codex': 'openai/gpt-5.2-codex',
  'openai:gpt-5.4-2026-03-05': 'openai/gpt-5.4',
  // Anthropic
  'anthropic:claude-instant-v1': 'anthropic/claude-instant',
  'anthropic:claude-instant-1.2': 'anthropic/claude-instant',
  'anthropic:claude-2.0': 'anthropic/claude-2',
  'anthropic:claude-3-opus-20240229': 'anthropic/claude-3-opus',
  'anthropic:claude-3-sonnet-20240229': 'anthropic/claude-3-sonnet',
  'anthropic:claude-3-haiku-20240307': 'anthropic/claude-3-haiku',
  'anthropic:claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3-5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-5-haiku-20241022': 'anthropic/claude-3.5-haiku',
  'anthropic:claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-sonnet-3.7': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-sonnet-3.5': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-haiku-3.5': 'anthropic/claude-3.5-haiku',
  'anthropic:claude-opus-3': 'anthropic/claude-3-opus',
  'anthropic:claude-4-sonnet-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-4-opus': 'anthropic/claude-opus-4',
  'anthropic:claude-4-opus-20250514': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4-20250514': 'anthropic/claude-opus-4',
  'anthropic:claude-4-1-opus-20250805': 'anthropic/claude-opus-4.1',
  'anthropic:claude-opus-4-1-20250805': 'anthropic/claude-opus-4.1',
  'anthropic:claude-4.5-opus': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4-5-20251101': 'anthropic/claude-opus-4.5',
  'anthropic:claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-4.6-opus': 'anthropic/claude-opus-4.6',
  'anthropic:claude-opus-4-6': 'anthropic/claude-opus-4.6',
  'anthropic:claude-4.6-sonnet': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-sonnet-4-6': 'anthropic/claude-sonnet-4.6',
  'anthropic:fable-5.1': 'anthropic/claude-fable-5.1',
  'anthropic:sonnet-5.5': 'anthropic/claude-sonnet-5.5',
  // Google DeepMind
  'google-deepmind:ul2-20b': 'google-deepmind/ul2',
  'google-deepmind:gemma-2b-it': 'google-deepmind/gemma-2b',
  'google-deepmind:gemma-7b-it': 'google-deepmind/gemma-7b',
  'google-deepmind:gemma-2-9b-it': 'google-deepmind/gemma-2-9b',
  'google-deepmind:gemma-3-1b-it': 'google-deepmind/gemma-3-1b',
  'google-deepmind:gemini-1.5-pro-001': 'google-deepmind/gemini-1.5-pro-may-2024',
  'google-deepmind:gemini-1.5-pro-api-0514': 'google-deepmind/gemini-1.5-pro-may-2024',
  'google-deepmind:gemini-1.5-pro-002': 'google-deepmind/gemini-1.5-pro-sept-2024',
  'google-deepmind:gemini-1.5-flash': 'google-deepmind/gemini-1.5-flash-sep-2024',
  'google-deepmind:gemini-1.5-flash-preview-0514': 'google-deepmind/gemini-1.5-flash-may-2024',
  'google-deepmind:gemini-1.5-flash-api-0514': 'google-deepmind/gemini-1.5-flash-may-2024',
  'google-deepmind:gemini-1.5-flash-8b-001': 'google-deepmind/gemini-1.5-flash-8b',
  'google-deepmind:gemini-2.0-flash': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google-deepmind:gemini-2.0-flash-001': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google-deepmind:gemini-2-0-flash-thinking-exp-01-21': 'google-deepmind/gemini-2.0-flash-thinking-jan-2025',
  'google-deepmind:gemini-2.0-flash-thinking-january-2025': 'google-deepmind/gemini-2.0-flash-thinking-jan-2025',
  'google-deepmind:gemini-2-0-pro': 'google-deepmind/gemini-2.0-pro',
  'google-deepmind:gemini-2-0-pro-exp-02-05': 'google-deepmind/gemini-2.0-pro',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-pro-preview-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'google-deepmind:gemini-2-5-pro-exp-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'google-deepmind:gemini-2.5-pro-experimental-march-2025': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'google-deepmind:gemini-2.5-pro-preview-may-06-2025': 'google-deepmind/gemini-2.5-pro-may-2025',
  'google-deepmind:gemini-2.5-pro-preview-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-pro-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-2-5-flash-preview-04-17': 'google-deepmind/gemini-2.5-flash-apr-2025',
  'google-deepmind:gemini-2.5-flash-april-2025': 'google-deepmind/gemini-2.5-flash-apr-2025',
  'google-deepmind:gemini-2.5-flash-preview-may-2025': 'google-deepmind/gemini-2.5-flash-may-2025',
  'google-deepmind:gemini-2.5-flash-06-05': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-2-5-flash-preview-09-2025': 'google-deepmind/gemini-2.5-flash-sep-2025',
  'google-deepmind:gemini-2.5-flash-preview-09-2025': 'google-deepmind/gemini-2.5-flash-sep-2025',
  'google-deepmind:gemini-3-pro-11-25': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3-pro-preview-11-2025': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3.0-pro': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3-flash-12-25': 'google-deepmind/gemini-3-flash',
  // Amazon Nova
  'amazon:nova-pro': 'amazon/amazon-nova-pro',
  'amazon:nova-lite': 'amazon/nova-lite-v1',
  'amazon:nova-micro': 'amazon/nova-micro-v1',
  // DeepSeek
  'deepseek:deepseek-llm-67b-chat': 'deepseek/deepseek-llm-67b',
  'deepseek:deepseek-coder-v2-instruct': 'deepseek/deepseek-coder-v2-236b',
  'deepseek:deepseek-coder-v2-lite-base': 'other-industry/deepseek-coder-v2-lite-base',
  'deepseek:deepseek-chat-v2-5': 'deepseek/deepseek-v2.5',
  // xAI
  'xai:grok-3-mini-fast': 'xai/grok-3-mini',
  'xai:grok-4-1-fast': 'xai/grok-4.1-fast',
  'xai:grok-4-20-beta-0309': 'xai/grok-4.20',
  'xai:grok-4.20-0309': 'xai/grok-4.20',
  // Meta Llama (explicit Instruct/Chat checkpoints only — never conflate Base with Instruct)
  'meta-ai:llama-2-70b-chat-hf': 'meta-ai/llama-2-70b',
  'meta-ai:llama-2-13b-chat-hf': 'meta-ai/llama-2-13b',
  'meta-ai:llama-2-7b-chat-hf': 'meta-ai/llama-2-7b',
  'meta-ai:meta-llama-3-70b-instruct': 'meta-ai/llama-3-70b',
  'meta-ai:meta-llama-3-8b-instruct': 'meta-ai/llama-3-8b',
  'meta-ai:llama-3-70b-instruct': 'meta-ai/llama-3-70b',
  'meta-ai:llama-3-8b-instruct': 'meta-ai/llama-3-8b',
  'meta-ai:llama-3.1-405b-instruct': 'meta-ai/llama-3.1-405b',
  'meta-ai:llama-3.1-70b-instruct': 'meta-ai/llama-3.1-70b',
  'meta-ai:llama-3.1-8b-instruct': 'meta-ai/llama-3.1-8b',
  'meta-ai:llama-3.2-90b-vision-instruct': 'meta-ai/llama-3.2-90b',
  'meta-ai:llama-3.2-11b-vision-instruct': 'meta-ai/llama-3.2-11b',
  'meta-ai:llama-3.3-70b-instruct': 'meta-ai/llama-3.3-70b',
  // Alibaba Qwen / Moonshot / Zhipu
  'alibaba-qwen:qwen1.5-32b-chat': 'alibaba-qwen/qwen1.5-32b',
  'alibaba-qwen:qwen2-72b-instruct': 'alibaba-qwen/qwen2-72b',
  'alibaba-qwen:qwen2.5-72b-instruct': 'alibaba-qwen/qwen-2.5-72b',
  'alibaba-qwen:qwen3-next-80b-a3b': 'alibaba-qwen/qwen3-next-80b-a3b-instruct',
  'alibaba-qwen:qwen3-5-flash': 'alibaba-qwen/qwen3.5-flash-02-23',
  'alibaba-qwen:qwen-3-8-max': 'alibaba-qwen/qwen-3.8-max',
  'moonshot-ai:k2.5-1t-a32b': 'moonshot-ai/kimi-k2.5',
  'zhipu-ai:glm-130b': 'tsinghua-university/glm-130b',
  // Mistral / Cohere / 01.AI / Microsoft / Databricks
  'mistral-ai:mistral-7b-instruct-v0.1': 'mistral-ai/mistral-7b-v0.1',
  'mistral-ai:mistral-7b-instruct-v0.3': 'mistral-ai/mistral-7b-v0.3',
  'mistral-ai:mistral-large-instruct-2411': 'mistral-ai/mistral-large-2-nov-2024',
  'mistral-ai:mixtral-8x7b-instruct-v0.1': 'mistral-ai/mixtral-8x7b',
  'mistral-ai:mixtral-8x22b-instruct-v0.1': 'mistral-ai/mixtral-8x22b',
  'cohere:command': 'cohere/cohere-command',
  'cohere:c4ai-command-r-plus': 'cohere/command-r-plus',
  'cohere:c4ai-command-r-v01': 'cohere/command-r',
  '01-ai:yi-6b-chat': '01-ai/yi-6b',
  '01-ai:yi-34b-chat': '01-ai/yi-34b',
  '01-ai:yi-1.5-34b-chat': '01-ai/yi-1.5-34b',
  '01-ai:yi-large-preview': '01-ai/yi-large',
  'microsoft:phi-3-mini-4k-instruct': 'microsoft/phi-3-mini-3.8b',
  'microsoft:phi-3-small-8k-instruct': 'microsoft/phi-3-small-7.4b',
  'microsoft:phi-3-medium-4k-instruct': 'microsoft/phi-3-medium-14b',
  'databricks:dbrx-instruct': 'other-industry/dbrx'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

interface RawEeeManifest {
  readonly generated_at?: string
  readonly upstream_pins?: {
    readonly eee_datastore?: {
      readonly sha?: string
      readonly last_modified?: string
    }
  }
}

interface RawEeeRow {
  readonly evaluation_id?: unknown
  readonly composite_slug?: unknown
  readonly benchmark_id?: unknown
  readonly is_slice?: unknown
  readonly is_headline?: unknown
  readonly metric_id?: unknown
  readonly metric_unit?: unknown
  readonly lower_is_better?: unknown
  readonly model_key?: unknown
  readonly model_id?: unknown
  readonly model_info?: unknown
  readonly eval_library?: unknown
  readonly evaluator_relationships?: unknown
  readonly evaluator_display_name?: unknown
  readonly score?: unknown
  readonly score_canonical?: unknown
  readonly score_normalized?: unknown
  readonly score_ci_lower_canonical?: unknown
  readonly score_ci_upper_canonical?: unknown
  readonly evaluation_timestamp?: unknown
  readonly retrieved_timestamp?: unknown
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 10000) / 10000
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const asFiniteNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v === 'bigint') return Number(v)
  if (typeof v === 'string' && v.trim().length > 0) {
    const n = Number(v.trim())
    return Number.isFinite(n) ? n : null
  }
  return null
}

const asTrimmedString = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

export const extractLibraryName = (raw: unknown): string => {
  if (typeof raw === 'string') return raw.trim()
  if (raw && typeof raw === 'object' && 'name' in raw) {
    return asTrimmedString((raw as { readonly name?: unknown }).name)
  }
  return ''
}

export const extractLibraryVersion = (raw: unknown): string => {
  if (raw && typeof raw === 'object' && 'version' in raw) {
    const v = asTrimmedString((raw as { readonly version?: unknown }).version)
    if (!v || v.toLowerCase() === 'unknown' || v === '?') return ''
    const norm = v.replace(/^v(?=\d)/i, '')
    return norm.length > 24 ? norm.slice(0, 12) : norm
  }
  return ''
}

export const extractEvaluatorRelationships = (raw: unknown): readonly string[] => {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim().toLowerCase()).filter(Boolean)
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  }
  return []
}

export const parseEeeTimestamp = (raw: unknown, fallback: string): string => {
  if (raw instanceof Date && Number.isFinite(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  if (typeof raw === 'string') {
    const t = raw.trim()
    if (ISO_DATE_RE.test(t.slice(0, 10))) return t.slice(0, 10)
    const num = Number(t)
    if (Number.isFinite(num) && num > 1_500_000_000 && num < 2_100_000_000) {
      return new Date(num * 1000).toISOString().slice(0, 10)
    }
  } else if (typeof raw === 'number' && Number.isFinite(raw) && raw > 1_500_000_000 && raw < 2_100_000_000) {
    return new Date(raw * 1000).toISOString().slice(0, 10)
  }
  return fallback
}

export const classifyEeeSourceType = (rels: readonly string[]): EvalObservation['source_type'] => {
  if (rels.includes('third_party')) return 'independent'
  if (rels.includes('collaborative')) return 'reproduced'
  if (rels.includes('first_party')) return 'self_reported'
  return 'independent'
}

export interface EeeEffortVariant {
  readonly baseModel: string
  readonly reasoningEffort: NonNullable<EvalObservation['reasoning_effort']>
  readonly elicitationOverride: EvalObservation['elicitation_mode'] | null
}

/**
 * Extracts orthogonal inference-time reasoning/thinking effort tags from EEE model slugs
 * (invoked only after direct canonical/alias matching fails, so canonical thinking models
 * like `gemini-2.0-flash-thinking-jan-2025` stay untouched).
 */
export const extractEeeEffortVariant = (canonicalOrg: string, rawModel: string): EeeEffortVariant | null => {
  const lower = rawModel.toLowerCase().trim()

  const patterns: readonly {
    readonly re: RegExp
    readonly effort: NonNullable<EvalObservation['reasoning_effort']>
    readonly elicitation: EvalObservation['elicitation_mode'] | null
    readonly orgGuard?: string
  }[] = [
    { re: /-thinking-auto-high-effort$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-thinking-auto-medium-effort$/, effort: 'medium', elicitation: 'ttc_med' },
    { re: /-thinking-auto-low-effort$/, effort: 'low', elicitation: 'ttc_low' },
    { re: /-xhigh-thinking$/, effort: 'xhigh', elicitation: 'ttc_max' },
    { re: /-xhigh$/, effort: 'xhigh', elicitation: 'ttc_max' },
    { re: /-highthinking$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-thinking-\d+k$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-high-reasoning$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-low-reasoning$/, effort: 'low', elicitation: 'ttc_low' },
    { re: /-non-thinking$/, effort: 'none', elicitation: null },
    { re: /-nonthinking$/, effort: 'none', elicitation: null },
    { re: /-non-reasoning(?:-\d{4})?$/, effort: 'none', elicitation: null },
    { re: /-reasoning(?:-\d{4})?$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-thinking$/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-high(?=-april-2025$|$)/, effort: 'high', elicitation: 'ttc_high' },
    { re: /-medium(?=-april-2025$|$)/, effort: 'medium', elicitation: 'ttc_med' },
    { re: /-low$/, effort: 'low', elicitation: 'ttc_low' },
    { re: /-non$/, effort: 'none', elicitation: null, orgGuard: 'xai' },
    { re: /-base$/, effort: 'none', elicitation: null, orgGuard: 'anthropic' }
  ]

  for (const p of patterns) {
    if (p.orgGuard && p.orgGuard !== canonicalOrg) continue
    if (p.re.test(lower)) {
      const baseModel = lower.replace(p.re, '')
      if (baseModel.length >= 2 && baseModel !== lower) {
        return { baseModel, reasoningEffort: p.effort, elicitationOverride: p.elicitation }
      }
    }
  }
  return null
}

const resolveOrgSlug = (params: {
  readonly canonicalOrg: string
  readonly rawModel: string
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const lowerModel = params.rawModel.toLowerCase()
  const slug = sanitizeModelSlug(params.rawModel)

  const candidates = new Set<string>([lowerModel, slug])
  if (params.canonicalOrg === 'anthropic') {
    const swapM = slug.match(/^claude-(opus|sonnet|haiku)-(3(?:\.\d)?)$/)
    if (swapM?.[1] && swapM[2]) {
      candidates.add(`claude-${swapM[2]}-${swapM[1]}`)
    }
    const swap4 = slug.match(/^claude-(4(?:\.\d)?)-(opus|sonnet|haiku)$/)
    if (swap4?.[1] && swap4[2]) {
      candidates.add(`claude-${swap4[2]}-${swap4[1]}`)
    }
  }
  if (slug.endsWith('-instruct')) {
    candidates.add(slug.replace(/-instruct$/, ''))
  }

  for (const c of candidates) {
    const anchor = STATIC_EEE_MODEL_MAP[`${params.canonicalOrg}:${c}`]
    if (anchor && params.canonicalModels.has(anchor)) {
      return anchor
    }
  }

  const orgSet = params.modelsByOrg.get(params.canonicalOrg)
  if (orgSet) {
    for (const c of candidates) {
      const exact = `${params.canonicalOrg}/${c}`
      if (orgSet.has(exact)) return exact
      for (const variant of expandDateVariants(c)) {
        const vId = `${params.canonicalOrg}/${variant}`
        if (orgSet.has(vId)) return vId
      }
    }
  }

  return null
}

export const reconcileEeeModel = (params: {
  readonly modelId: string
  readonly modelKey: string
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): {
  readonly canonicalId: string | null
  readonly isKnownOrg: boolean
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly elicitationOverride: EvalObservation['elicitation_mode'] | null
} => {
  const raw = params.modelId || params.modelKey
  if (!raw) return { canonicalId: null, isKnownOrg: false, reasoningEffort: null, elicitationOverride: null }

  // 1. Direct exact canonical ID match
  if (params.canonicalModels.has(raw)) {
    return { canonicalId: raw, isKnownOrg: true, reasoningEffort: null, elicitationOverride: null }
  }

  // 2. Existing canonical alias lookup across HF + curated providers
  for (const provider of [
    'evaleval-eee',
    'huggingface-hub',
    'openrouter',
    'models-dev',
    'lmarena',
    'epoch-models',
    'metr-horizon'
  ]) {
    for (const probe of [params.modelId, params.modelKey]) {
      if (!probe) continue
      const hit = params.ctx.aliases.lookup('model', provider, probe)
      if (hit.resolved && hit.canonicalId && params.canonicalModels.has(hit.canonicalId)) {
        return { canonicalId: hit.canonicalId, isKnownOrg: true, reasoningEffort: null, elicitationOverride: null }
      }
    }
  }

  const slash = raw.indexOf('/')
  if (slash <= 0) return { canonicalId: null, isKnownOrg: false, reasoningEffort: null, elicitationOverride: null }

  const rawOrg = raw.slice(0, slash).toLowerCase()
  const rawModel = raw.slice(slash + 1).trim()
  const canonicalOrg = EEE_ORG_MAP[rawOrg]
  if (!canonicalOrg) return { canonicalId: null, isKnownOrg: false, reasoningEffort: null, elicitationOverride: null }

  // 3. Direct org-scoped static anchor + slug + date-variant lookup
  const direct = resolveOrgSlug({
    canonicalOrg,
    rawModel,
    canonicalModels: params.canonicalModels,
    modelsByOrg: params.modelsByOrg
  })
  if (direct) {
    return { canonicalId: direct, isKnownOrg: true, reasoningEffort: null, elicitationOverride: null }
  }

  // 4. Orthogonal inference-time reasoning/thinking effort suffix extraction
  const effort = extractEeeEffortVariant(canonicalOrg, rawModel)
  if (effort) {
    const resolved = resolveOrgSlug({
      canonicalOrg,
      rawModel: effort.baseModel,
      canonicalModels: params.canonicalModels,
      modelsByOrg: params.modelsByOrg
    })
    if (resolved) {
      return {
        canonicalId: resolved,
        isKnownOrg: true,
        reasoningEffort: effort.reasoningEffort,
        elicitationOverride: effort.elicitationOverride
      }
    }
  }

  return { canonicalId: null, isKnownOrg: true, reasoningEffort: null, elicitationOverride: null }
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export interface EvalEvalEeeAdapterOptions {
  readonly manifestUrl?: string
  readonly parquetUrl?: string
  /** Optional prefix used in unit test fixtures to isolate synthetic IDs from merged canonical rows. */
  readonly idPrefix?: string
}

export const createEvalEvalEeeAdapter = (options: EvalEvalEeeAdapterOptions = {}): SyncAdapter => {
  const manifestUrl = options.manifestUrl ?? EEE_WAREHOUSE_MANIFEST_URL
  const parquetUrl = options.parquetUrl ?? EEE_WAREHOUSE_PARQUET_URL
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'evaleval-eee',
    providerId: 'evaleval-eee',
    description:
      'EvalEval Every Eval Ever Aggregate Warehouse (CC BY 4.0 ZSTD Parquet, zero raw prompts): multi-harness evaluations across lm-evaluation-harness, Stanford HELM, Inspect AI, Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, Scale SEAL HLE, LiveBench, and NVIDIA RULER',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const canonicalModels = new Set<string>()
      const modelsByOrg = new Map<string, Set<string>>()
      const releaseDateByModel = new Map<string, string>()
      const benchIntroById = new Map<string, string>()

      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          const id = row.id
          if (typeof id !== 'string') continue
          canonicalModels.add(id)
          if (typeof row.release_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.release_date)) {
            releaseDateByModel.set(id, row.release_date)
          }
          const slash = id.indexOf('/')
          if (slash > 0) {
            const org = id.slice(0, slash)
            let set = modelsByOrg.get(org)
            if (!set) {
              set = new Set<string>()
              modelsByOrg.set(org, set)
            }
            set.add(id)
          }
        }
      }

      for (const row of loadCanonicalTable(ctx.rootDir, 'benchmarks')) {
        if (
          typeof row.id === 'string' &&
          typeof row.introduced_date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(row.introduced_date)
        ) {
          benchIntroById.set(row.id, row.introduced_date)
        }
      }

      const [manifestRes, parquetRes] = await Promise.all([
        ctx.http.fetch({
          providerId: 'evaleval-eee',
          url: manifestUrl,
          slug: 'eee-warehouse-manifest',
          extension: 'json',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'evaleval-eee',
          url: parquetUrl,
          slug: 'eee-eval-results-view',
          extension: 'parquet',
          signal: ctx.signal
        })
      ])

      const manifest = manifestRes.json<RawEeeManifest>()
      const snapshotDate = (manifest.generated_at ?? parquetRes.fetchedAt).slice(0, 10)
      const eeePinSha = (manifest.upstream_pins?.eee_datastore?.sha ?? 'latest').slice(0, 12)
      const sourceId = sanitizeSlug(`${idPrefix}src-evaleval-eee-warehouse-${snapshotDate}`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `EvalEval Every Eval Ever Aggregate Warehouse (${snapshotDate}, EEE_datastore@${eeePinSha})`,
          authors_or_org: 'EvalEval Coalition (Ghosh et al., arXiv:2606.09809)',
          published_at: snapshotDate,
          captured_at: parquetRes.fetchedAt,
          canonical_url: parquetUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: parquetRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Read ONLY aggregate score & harness metadata columns (mechanically excludes instance_* fields)
      const ab: ArrayBuffer =
        parquetRes.bytes.buffer instanceof ArrayBuffer &&
        parquetRes.bytes.byteOffset === 0 &&
        parquetRes.bytes.byteLength === parquetRes.bytes.buffer.byteLength
          ? parquetRes.bytes.buffer
          : Uint8Array.from(parquetRes.bytes).buffer
      const rawRows = (await parquetReadObjects({
        file: ab,
        compressors: {
          ZSTD: (input: Uint8Array) => new Uint8Array(zstdDecompressSync(input))
        },
        columns: [
          'evaluation_id',
          'composite_slug',
          'benchmark_id',
          'is_slice',
          'is_headline',
          'metric_id',
          'metric_unit',
          'lower_is_better',
          'model_key',
          'model_id',
          'eval_library',
          'evaluator_relationships',
          'evaluator_display_name',
          'score',
          'score_canonical',
          'score_normalized',
          'score_ci_lower_canonical',
          'score_ci_upper_canonical',
          'evaluation_timestamp',
          'retrieved_timestamp'
        ]
      })) as RawEeeRow[]

      // Pass 1: Collect Sierra tau-bench cost-per-task side map keyed by (model_id, eval_library.version)
      const tauCostByModelVer = new Map<string, number>()
      for (const row of rawRows) {
        if (!row.is_headline || row.is_slice) continue
        if (
          asTrimmedString(row.composite_slug).toLowerCase() === 'tau-bench' &&
          asTrimmedString(row.metric_id).toLowerCase() === 'cost-per-task'
        ) {
          const mid = asTrimmedString(row.model_id) || asTrimmedString(row.model_key)
          const libVer = extractLibraryVersion(row.eval_library)
          const cost = asFiniteNumber(row.score_canonical ?? row.score)
          if (mid && cost !== null && cost >= 0) {
            tauCostByModelVer.set(`${mid}::${libVer}`, round4(cost))
          }
        }
      }

      // Pass 2: Filter to curated multi-harness allowlist & sort deterministically before deduplicating
      interface MatchedCandidate {
        readonly rule: EeeAllowlistRule
        readonly row: RawEeeRow
        readonly sortKey: string
      }

      const candidates: MatchedCandidate[] = []
      for (const row of rawRows) {
        if (!row.is_headline || row.is_slice) continue
        const slug = asTrimmedString(row.composite_slug).toLowerCase()
        const bid = asTrimmedString(row.benchmark_id).toLowerCase()
        const mid = asTrimmedString(row.metric_id).toLowerCase()
        const rule = EEE_RULE_LOOKUP.get(`${slug}|${bid}|${mid}`)
        if (!rule) continue
        const evalId = asTrimmedString(row.evaluation_id)
        const modelKey = asTrimmedString(row.model_id) || asTrimmedString(row.model_key)
        candidates.push({
          rule,
          row,
          sortKey: `${slug}|${bid}|${mid}|${modelKey}|${evalId}`
        })
      }
      candidates.sort((a, b) => a.sortKey.localeCompare(b.sortKey))

      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenDedupeKeys = new Set<string>()
      const seenAliasKeys = new Set<string>()

      for (const { rule, row } of candidates) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)

        const rawModelId = asTrimmedString(row.model_id)
        const rawModelKey = asTrimmedString(row.model_key)
        const rawVal = asFiniteNumber(row.score_canonical ?? row.score_normalized ?? row.score)
        if (rawVal === null) {
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const scorePct = rule.scaleMode === 'proportion_to_pct' ? rawVal * 100 : rawVal
        if (!Number.isFinite(scorePct) || scorePct < -0.01 || scorePct > 100.01) {
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const matched = reconcileEeeModel({
          modelId: rawModelId,
          modelKey: rawModelKey,
          ctx,
          canonicalModels,
          modelsByOrg
        })

        if (!matched.canonicalId) {
          // Surface unresolved models from curated canonical labs for Stage 3 audit without flooding with 4,000 HF fine-tunes
          if (matched.isKnownOrg && (rawModelId || rawModelKey)) {
            ctx.aliases.resolve('model', 'evaleval-eee', rawModelId || rawModelKey)
          }
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const libName = extractLibraryName(row.eval_library) || rule.compositeSlug
        const libVer = extractLibraryVersion(row.eval_library)
        const evaluatorOrg = asTrimmedString(row.evaluator_display_name)
        const harnessName =
          evaluatorOrg.length > 0 && !libName.toLowerCase().includes(evaluatorOrg.toLowerCase())
            ? `${libName} (${evaluatorOrg})`
            : libName
        const harnessVersion = `${rule.compositeSlug}|${rule.metricId}${libVer ? `|${libVer}` : ''}`

        const effortTag = matched.reasoningEffort ?? 'default'
        const dedupeKey = `${matched.canonicalId}::${rule.canonicalBenchmarkId}::${rule.benchmarkVersion}::${rule.compositeSlug}::${harnessName}::${effortTag}`
        if (seenDedupeKeys.has(dedupeKey)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          continue
        }
        seenDedupeKeys.add(dedupeKey)

        const rawCiLow = asFiniteNumber(row.score_ci_lower_canonical)
        const rawCiHigh = asFiniteNumber(row.score_ci_upper_canonical)
        const scaledCiLow =
          rawCiLow !== null ? (rule.scaleMode === 'proportion_to_pct' ? rawCiLow * 100 : rawCiLow) : null
        const scaledCiHigh =
          rawCiHigh !== null ? (rule.scaleMode === 'proportion_to_pct' ? rawCiHigh * 100 : rawCiHigh) : null
        const clampedScore = clampPct(scorePct)
        const hasValidCi =
          scaledCiLow !== null &&
          scaledCiHigh !== null &&
          scaledCiLow <= scorePct + 0.05 &&
          scorePct <= scaledCiHigh + 0.05 &&
          scaledCiLow < scaledCiHigh

        const rels = extractEvaluatorRelationships(row.evaluator_relationships)
        const sourceType = classifyEeeSourceType(rels)
        const retrievedAt = parseEeeTimestamp(row.retrieved_timestamp, snapshotDate)
        let observedAt = parseEeeTimestamp(row.evaluation_timestamp, retrievedAt)
        // Guard against stale upstream benchmark timestamps earlier than the model's own release (e.g. qwen3-max -347d)
        const modelRelease = releaseDateByModel.get(matched.canonicalId)
        if (modelRelease) {
          const deltaDays =
            (Date.parse(`${observedAt}T00:00:00Z`) - Date.parse(`${modelRelease}T00:00:00Z`)) / 86_400_000
          if (deltaDays < -30) {
            observedAt = retrievedAt >= modelRelease ? retrievedAt : snapshotDate
          }
        }
        const benchIntro = benchIntroById.get(rule.canonicalBenchmarkId)
        if (benchIntro && observedAt.localeCompare(benchIntro) < 0) {
          observedAt = benchIntro.localeCompare(snapshotDate) <= 0 ? benchIntro : snapshotDate
        }

        const tauCost =
          rule.canonicalBenchmarkId === 'bench/tau-bench' && rule.benchmarkVersion === 'pass1'
            ? (tauCostByModelVer.get(`${rawModelId}::${libVer}`) ??
              tauCostByModelVer.get(`${rawModelKey}::${libVer}`) ??
              null)
            : null

        const effortSuffix = matched.reasoningEffort ? `-${matched.reasoningEffort}` : ''
        const obsId = buildDeterministicObsId(
          `${idPrefix}obs-eee-${rule.compositeSlug}`,
          `${rule.canonicalBenchmarkId.replace(/^bench\//, '')}-${rule.benchmarkVersion}-${matched.canonicalId}${effortSuffix}`
        )

        evals.push({
          obs_id: obsId,
          model_id: matched.canonicalId,
          benchmark_id: rule.canonicalBenchmarkId,
          benchmark_version: rule.benchmarkVersion,
          score: clampedScore,
          ci_low: hasValidCi ? clampPct(scaledCiLow) : null,
          ci_high: hasValidCi ? clampPct(scaledCiHigh) : null,
          harness_name: harnessName,
          harness_version: harnessVersion,
          elicitation_mode: matched.elicitationOverride ?? rule.defaultElicitationMode,
          reasoning_effort: matched.reasoningEffort,
          inference_cost_usd_per_task: tauCost,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: sourceType,
          observed_at: observedAt,
          source_id: sourceId
        })

        // Emit bare model aliases only (never map effort-suffixed inference configs to base model IDs)
        const extId = rawModelId || rawModelKey
        const aliasKey = `model::evaleval-eee::${extId}`
        if (matched.reasoningEffort === null && extId.length > 0 && !seenAliasKeys.has(aliasKey)) {
          seenAliasKeys.add(aliasKey)
          newAliases.push({
            canonical_id: matched.canonicalId,
            entity_type: 'model',
            provider_id: 'evaleval-eee',
            external_id: extId
          })
        }

        ctx.prisma.recordIncluded(1)
      }

      return {
        databasesQueried: ['evaleval-eee'],
        searchQueryExact: `GET ${parquetUrl} (EEE_datastore@${eeePinSha}) | ${EEE_ALLOWLIST_RULES.length} curated multi-harness aggregate rules (zero raw prompts)`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const evalevalEeeAdapter: SyncAdapter = createEvalEvalEeeAdapter()
