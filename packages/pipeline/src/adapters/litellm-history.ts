import type { EntityAlias, PricingPerformancePointInput, PrimarySource } from '@ai-research/schema'
import { CacheMissError, sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { computeBlended3To1Usd, OPENROUTER_PREFIX_TO_ORG } from './openrouter.ts'

export const LITELLM_RAW_BASE_URL = 'https://raw.githubusercontent.com/BerriAI/litellm'
export const LITELLM_COMMITS_API_URL = 'https://api.github.com/repos/BerriAI/litellm/commits'
export const LITELLM_PRICE_FILE_PATH = 'model_prices_and_context_window.json'

export interface LiteLlmSnapshotSpec {
  readonly quarter: string
  readonly date: string
  readonly sha: string
}

/**
 * Immutable quarterly commit snapshots of BerriAI/litellm/model_prices_and_context_window.json
 * spanning 2023-Q3 (first month file existed) through 2026-Q4.
 * Fetched via raw.githubusercontent.com (Fastly CDN, zero GitHub REST API quota usage).
 */
export const LITELLM_PINNED_QUARTERLY_SNAPSHOTS: readonly LiteLlmSnapshotSpec[] = [
  { quarter: '2023-Q3', date: '2023-09-30', sha: '42cc4e2464266a05d793f9b6e50610b4c335f07c' },
  { quarter: '2023-Q4', date: '2023-12-30', sha: 'd0891579258023751f774ea61cb7c6005351abb8' },
  { quarter: '2024-Q1', date: '2024-03-30', sha: '89471ba4c5c8746c292cdc107c43badbd326fafd' },
  { quarter: '2024-Q2', date: '2024-06-29', sha: '05dfc63b8848376f7adee7411ba08f9e220cf292' },
  { quarter: '2024-Q3', date: '2024-09-28', sha: '0b30e212da36d5010f97ee6a965fda89691566c0' },
  { quarter: '2024-Q4', date: '2024-12-29', sha: '406b7f43a8ba9312b2831fca4aeddcced54f3009' },
  { quarter: '2025-Q1', date: '2025-03-31', sha: 'dfb838eaff82301d4101d09982fbbb251bbc1ce1' },
  { quarter: '2025-Q2', date: '2025-06-28', sha: '06c86d6130a6f0c1b2449c485dbbf55d607d15a4' },
  { quarter: '2025-Q3', date: '2025-09-30', sha: '862736e74b4b697030994078b42c98856ed9911f' },
  { quarter: '2025-Q4', date: '2025-12-28', sha: 'f5024624d7b9fdc5fd888edffbb7b388f192b09f' },
  { quarter: '2026-Q1', date: '2026-03-29', sha: '92db2df2f676417fc616b9edd727b3dffaaf15c1' },
  { quarter: '2026-Q2', date: '2026-06-30', sha: '6d43c21ec641baee73e486ec3f9b72c1c36a850d' },
  { quarter: '2026-Q3', date: '2026-09-30', sha: '025292e75bda0381174a751da320645c971e06c7' },
  { quarter: '2026-Q4', date: '2026-12-24', sha: '4e46f1934d3ac6c1329dee7f080edc09a6065447' }
] as const

/**
 * Curated LiteLLM provider allowlist mirroring P2.05's canonical host slugs:
 * 13 first-party model-creator APIs + 5 major open-weight inference clouds.
 */
export const LITELLM_PROVIDER_TO_HOST: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  gemini: 'google',
  deepseek: 'deepseek',
  xai: 'xai',
  mistral: 'mistral',
  cohere: 'cohere',
  cohere_chat: 'cohere',
  dashscope: 'alibaba',
  moonshot: 'moonshotai',
  zai: 'zai',
  minimax: 'minimax',
  nvidia_nim: 'nvidia',
  perplexity: 'perplexity',
  together_ai: 'togetherai',
  fireworks_ai: 'fireworks-ai',
  groq: 'groq',
  cerebras: 'cerebras',
  deepinfra: 'deepinfra'
}

const HOST_TO_DEFAULT_ORG: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  deepseek: 'deepseek',
  xai: 'xai',
  mistral: 'mistral-ai',
  cohere: 'cohere',
  alibaba: 'alibaba-qwen',
  moonshotai: 'moonshot-ai',
  zai: 'zhipu-ai',
  minimax: 'minimax',
  nvidia: 'nvidia',
  perplexity: 'perplexity'
}

const LITELLM_PREFIX_TO_ORG: Readonly<Record<string, string>> = {
  ...OPENROUTER_PREFIX_TO_ORG,
  gemini: 'google-deepmind',
  google: 'google-deepmind',
  'google-deepmind': 'google-deepmind',
  xai: 'xai',
  mistral: 'mistral-ai',
  mistralai: 'mistral-ai',
  'mistral-ai': 'mistral-ai',
  dashscope: 'alibaba-qwen',
  alibaba: 'alibaba-qwen',
  'alibaba-qwen': 'alibaba-qwen',
  qwen: 'alibaba-qwen',
  zai: 'zhipu-ai',
  zhipu: 'zhipu-ai',
  zhipuai: 'zhipu-ai',
  'z-ai': 'zhipu-ai',
  'zhipu-ai': 'zhipu-ai',
  moonshot: 'moonshot-ai',
  moonshotai: 'moonshot-ai',
  'moonshot-ai': 'moonshot-ai',
  'meta-llama': 'meta-ai',
  meta: 'meta-ai',
  'meta-ai': 'meta-ai',
  'deepseek-ai': 'deepseek',
  deepseek: 'deepseek',
  'thinking-machines': 'thinking-machines',
  thinkingmachines: 'thinking-machines',
  minimaxai: 'minimax',
  minimax: 'minimax',
  cohere: 'cohere',
  cohere_chat: 'cohere',
  nvidia: 'nvidia',
  nvidia_nim: 'nvidia',
  perplexity: 'perplexity'
}

const ALLOWED_MODES = new Set(['', 'chat', 'completion', 'responses'])

const ROLLING_LATEST_KEY_RE = /(?:^|[-_/])latest$/i

/**
 * Documented upstream community-PR pricing typos in specific historical LiteLLM commits,
 * keyed by `<quarter>|<host>|<rawKeyLower>`. Excluded with PRISMA `corrupt_upstream_price`
 * rather than silently fabricating corrected numbers.
 */
const UPSTREAM_KNOWN_CORRUPT_ENTRIES = new Set<string>([
  // Commit 05dfc63b88 (2024-06-29) copy-pasted Gemini 1.5 Flash ($0.35/$1.05) onto gemini/gemini-1.5-pro (actual $3.50/$10.50); fixed in 2024-Q3.
  '2024-Q2|google|gemini/gemini-1.5-pro',
  // Commit 2023-Q4 entered Perplexity's per-request surcharge as per-token ($125/M vs actual $0.70/M in 2024-Q1).
  '2023-Q4|perplexity|perplexity/pplx-70b-online',
  // Commits 2025-Q1..2026-Q1 swapped Cohere Command R7B input ($0.0375/M) and output ($0.15/M) token prices upstream.
  '2025-Q1|cohere|command-r7b-12-2024',
  '2025-Q2|cohere|command-r7b-12-2024',
  '2025-Q3|cohere|command-r7b-12-2024',
  '2025-Q4|cohere|command-r7b-12-2024',
  '2026-Q1|cohere|command-r7b-12-2024'
])

const MONTH_SHORT: readonly string[] = [
  '',
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec'
]

const MONTH_ALT: Readonly<Record<number, readonly string[]>> = {
  9: ['sept'],
  10: ['october']
}

interface DateWindowRule {
  readonly host: string
  readonly bareKey: string
  readonly windows: readonly {
    readonly from: string
    readonly to: string
    readonly canonicalId: string
  }[]
}

/**
 * Explicit date-windowed mappings strictly for verified moving vendor API pointers
 * (never emitted as static aliases into aliases.yaml).
 */
export const LITELLM_DATE_WINDOWED_POINTERS: readonly DateWindowRule[] = [
  {
    host: 'deepseek',
    bareKey: 'deepseek-chat',
    windows: [
      { from: '2024-05-01', to: '2024-12-25', canonicalId: 'deepseek/deepseek-v2-moe-236b-may-2024' },
      { from: '2024-12-26', to: '2025-03-23', canonicalId: 'deepseek/deepseek-v3' },
      { from: '2025-03-24', to: '2025-08-20', canonicalId: 'deepseek/deepseek-v3-mar-2025' },
      { from: '2025-08-21', to: '2025-09-28', canonicalId: 'deepseek/deepseek-v3.1' },
      { from: '2025-09-29', to: '2025-12-31', canonicalId: 'deepseek/deepseek-v3.2-exp' }
    ]
  },
  {
    host: 'deepseek',
    bareKey: 'deepseek-reasoner',
    windows: [
      { from: '2025-01-20', to: '2025-05-27', canonicalId: 'deepseek/deepseek-r1' },
      { from: '2025-05-28', to: '2025-12-31', canonicalId: 'deepseek/deepseek-r1-may-2025' }
    ]
  },
  {
    host: 'google',
    bareKey: 'gemini-1.5-pro',
    windows: [
      { from: '2024-02-15', to: '2024-05-13', canonicalId: 'google-deepmind/gemini-1.5-pro' },
      { from: '2024-05-14', to: '2024-09-23', canonicalId: 'google-deepmind/gemini-1.5-pro-may-2024' },
      { from: '2024-09-24', to: '2026-12-31', canonicalId: 'google-deepmind/gemini-1.5-pro-sept-2024' }
    ]
  },
  {
    host: 'google',
    bareKey: 'gemini-1.5-flash',
    windows: [
      { from: '2024-05-14', to: '2024-09-23', canonicalId: 'google-deepmind/gemini-1.5-flash-may-2024' },
      { from: '2024-09-24', to: '2026-12-31', canonicalId: 'google-deepmind/gemini-1.5-flash-sep-2024' }
    ]
  },
  {
    host: 'google',
    bareKey: 'gemini-2.0-flash',
    windows: [{ from: '2025-02-05', to: '2026-12-31', canonicalId: 'google-deepmind/gemini-2.0-flash-feb-2025' }]
  },
  {
    host: 'google',
    bareKey: 'gemini-2.5-pro',
    windows: [
      { from: '2025-03-25', to: '2025-05-05', canonicalId: 'google-deepmind/gemini-2.5-pro-mar-2025' },
      { from: '2025-05-06', to: '2025-06-04', canonicalId: 'google-deepmind/gemini-2.5-pro-may-2025' },
      { from: '2025-06-05', to: '2026-12-31', canonicalId: 'google-deepmind/gemini-2.5-pro-jun-2025' }
    ]
  },
  {
    host: 'google',
    bareKey: 'gemini-2.5-flash',
    windows: [
      { from: '2025-04-17', to: '2025-05-19', canonicalId: 'google-deepmind/gemini-2.5-flash-apr-2025' },
      { from: '2025-05-20', to: '2025-06-16', canonicalId: 'google-deepmind/gemini-2.5-flash-may-2025' },
      { from: '2025-06-17', to: '2025-09-24', canonicalId: 'google-deepmind/gemini-2.5-flash-jun-2025' },
      { from: '2025-09-25', to: '2026-12-31', canonicalId: 'google-deepmind/gemini-2.5-flash-sep-2025' }
    ]
  }
]

const DATE_WINDOW_LOOKUP = new Map<string, DateWindowRule>(
  LITELLM_DATE_WINDOWED_POINTERS.map((r) => [`${r.host}:${r.bareKey}`, r])
)

/**
 * Unambiguous static historical API checkpoint anchors keyed by `<host>:<bareKeyLower>`.
 * Targets are validated against the live canonical `models ∪ models_tier2` index before use.
 */
const STATIC_HISTORICAL_ANCHORS: Readonly<Record<string, string>> = {
  // OpenAI 2023-2025 dated checkpoints (anchored to Epoch ECI canonical IDs)
  'openai:gpt-4-0314': 'openai/gpt-4-0314',
  'openai:gpt-4-0613': 'openai/gpt-4-jun-2023',
  'openai:gpt-3.5-turbo-0613': 'openai/gpt-3.5-turbo-jun-2023',
  'openai:gpt-3.5-turbo-1106': 'openai/gpt-3.5-turbo-nov-2023',
  'openai:gpt-3.5-turbo-0125': 'openai/gpt-3.5-turbo-jan-2024',
  'openai:gpt-4-1106-preview': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-turbo-2024-04-09': 'openai/gpt-4-turbo-apr-2024',
  'openai:gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'openai:gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4o-mini-2024-07-18': 'openai/gpt-4o-mini',
  'openai:gpt-4o-mini': 'openai/gpt-4o-mini',
  'openai:o1-preview-2024-09-12': 'openai/o1-preview',
  'openai:o1-preview': 'openai/o1-preview',
  'openai:o1-mini-2024-09-12': 'openai/o1-mini',
  'openai:o1-mini': 'openai/o1-mini',
  'openai:o1-2024-12-17': 'openai/o1',
  'openai:o1': 'openai/o1',
  'openai:o3-mini-2025-01-31': 'openai/o3-mini',
  'openai:o3-mini': 'openai/o3-mini',
  'openai:o3-2025-04-16': 'openai/o3',
  'openai:o3': 'openai/o3',
  'openai:o4-mini-2025-04-16': 'openai/o4-mini',
  'openai:o4-mini': 'openai/o4-mini',
  'openai:gpt-4.5-preview': 'openai/gpt-4.5',
  'openai:gpt-4.5-preview-2025-02-27': 'openai/gpt-4.5',
  'openai:gpt-4.1-2025-04-14': 'openai/gpt-4.1',
  'openai:gpt-4.1-mini-2025-04-14': 'openai/gpt-4.1-mini',
  'openai:gpt-4.1-nano-2025-04-14': 'openai/gpt-4.1-nano',
  'openai:gpt-5-2025-08-07': 'openai/gpt-5',
  'openai:gpt-5-mini-2025-08-07': 'openai/gpt-5-mini',
  'openai:gpt-5-nano-2025-08-07': 'openai/gpt-5-nano',
  // Anthropic 2023-2025 checkpoints
  'anthropic:claude-2': 'anthropic/claude-2',
  'anthropic:claude-2.0': 'anthropic/claude-2',
  'anthropic:claude-2.1': 'anthropic/claude-2.1',
  'anthropic:claude-instant-1': 'anthropic/claude-instant',
  'anthropic:claude-instant-1.2': 'anthropic/claude-instant',
  'anthropic:claude-3-opus-20240229': 'anthropic/claude-3-opus',
  'anthropic:claude-3-sonnet-20240229': 'anthropic/claude-3-sonnet',
  'anthropic:claude-3-haiku-20240307': 'anthropic/claude-3-haiku',
  'anthropic:claude-3-5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3-5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-5-haiku-20241022': 'anthropic/claude-3.5-haiku',
  'anthropic:claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-sonnet-4-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-opus-4-20250514': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4-1-20250805': 'anthropic/claude-opus-4.1',
  'anthropic:claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-opus-4-5-20251101': 'anthropic/claude-opus-4.5',
  // Google Gemini dated checkpoints
  'google:gemini-pro': 'google-deepmind/gemini-1.0-pro',
  'google:gemini-1.0-pro': 'google-deepmind/gemini-1.0-pro',
  'google:gemini-1.5-pro-001': 'google-deepmind/gemini-1.5-pro-may-2024',
  'google:gemini-1.5-pro-002': 'google-deepmind/gemini-1.5-pro-sept-2024',
  'google:gemini-1.5-flash-001': 'google-deepmind/gemini-1.5-flash-may-2024',
  'google:gemini-1.5-flash-002': 'google-deepmind/gemini-1.5-flash-sep-2024',
  'google:gemini-2.0-flash-001': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google:gemini-2.0-pro-exp-02-05': 'google-deepmind/gemini-2.0-pro',
  'google:gemini-2.0-flash-thinking-exp-01-21': 'google-deepmind/gemini-2.0-flash-thinking-jan-2025',
  'google:gemini-2.5-pro-exp-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'google:gemini-2.5-pro-preview-05-06': 'google-deepmind/gemini-2.5-pro-may-2025',
  'google:gemini-2.5-pro-preview-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google:gemini-2.5-flash-preview-04-17': 'google-deepmind/gemini-2.5-flash-apr-2025',
  'google:gemini-2.5-flash-preview-05-20': 'google-deepmind/gemini-2.5-flash-may-2025',
  'google:gemini-2.5-flash-lite-preview-06-17': 'google-deepmind/gemini-2.5-flash-lite-jun-2025',
  // Mistral / xAI / Cohere historical checkpoints
  'mistral:mistral-large-2402': 'mistral-ai/mistral-large',
  'mistral:mistral-large-2407': 'mistral-ai/mistral-large-2',
  'mistral:mistral-large-2411': 'mistral-ai/mistral-large-2-nov-2024',
  'mistral:open-mixtral-8x7b': 'mistral-ai/mixtral-8x7b',
  'mistral:open-mixtral-8x22b': 'mistral-ai/mixtral-8x22b',
  'mistral:open-mistral-nemo': 'mistral-ai/mistral-nemo',
  'mistral:mistral-medium-2505': 'mistral-ai/mistral-medium-3',
  'mistral:mistral-small-2503': 'mistral-ai/mistral-small-3.1',
  'xai:grok-2-1212': 'xai/grok-2-dec-2024',
  'xai:grok-3-beta': 'xai/grok-3',
  'xai:grok-3-mini-beta': 'xai/grok-3-mini',
  'xai:grok-4-0709': 'xai/grok-4',
  'cohere:command-r-plus': 'cohere/command-r-plus',
  'cohere:command-r-08-2024': 'cohere/command-r-08-2024',
  'cohere:command-r-plus-08-2024': 'cohere/command-r-plus-08-2024',
  'cohere:command-a-03-2025': 'cohere/command-a'
}

export interface LiteLlmRawEntry {
  readonly litellm_provider?: string
  readonly mode?: string
  readonly input_cost_per_token?: number
  readonly output_cost_per_token?: number
  readonly cache_read_input_token_cost?: number
  readonly max_input_tokens?: number
  readonly max_tokens?: number
}

const round6 = (v: number): number => Math.round(v * 1_000_000) / 1_000_000

/**
 * Converts LiteLLM USD-per-single-token pricing to USD-per-1M-tokens.
 * Rejects non-finite, negative, or corrupted values (> $10,000/M tokens).
 */
export const perTokenToPerMUsd = (raw: number | null | undefined): number | null => {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0 || raw > 0.01) return null
  return round6(raw * 1_000_000)
}

const NON_STANDARD_LITELLM_SKU_RE =
  /(?:^|[:/])(ft|batch|routers|us|eu|ap|global|regional)(?:[:/.]|$)|(?:^|[-_/:])(batch|spot|fast|ultrafast|flex|prime|highspeed|ultra|priority|audio|realtime|search|tts|transcribe|200k|1m|128k|free|nitro|floor|preview|latest|exp|beta)(?:$|[-_/:])/i

const DATED_LITELLM_SKU_RE = /\d{4}[-.]?\d{2}[-.]?\d{2}|\d{8}$|-(0[1-9]|1[0-2])\d{2}$|-2[3-6](0[1-9]|1[0-2])$/

/**
 * Ranks LiteLLM SKUs so standard base inference endpoints deterministically win over
 * fine-tune/batch/priority/spot/router/regional/preview/dated variants mapping to one model.
 */
export const rankLiteLlmSku = (key: string): readonly [number, number, number, string] => {
  const tierPenalty = NON_STANDARD_LITELLM_SKU_RE.test(key) ? 20 : 0
  const datedPenalty = DATED_LITELLM_SKU_RE.test(key) ? 5 : 0
  const leaf = key.includes('/') ? (key.split('/').at(-1) ?? key) : key
  return [tierPenalty + datedPenalty, leaf.length, key.length, key]
}

const compareLiteLlmSku = (a: string, b: string): number => {
  const ra = rankLiteLlmSku(a)
  const rb = rankLiteLlmSku(b)
  if (ra[0] !== rb[0]) return ra[0] - rb[0]
  if (ra[1] !== rb[1]) return ra[1] - rb[1]
  if (ra[2] !== rb[2]) return ra[2] - rb[2]
  return ra[3].localeCompare(rb[3])
}

const normalizeCompact = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '')

const normalizeStripped = (value: string): string =>
  normalizeCompact(value.replace(/-(instruct|chat|preview|turbo|it|fp8|bf16|v1|hf)$/i, ''))

/**
 * Expands vendor API date formats (YYYY-MM-DD, YYYYMMDD, YYMM) into Epoch month-year slug candidates.
 */
export const expandDateVariants = (leaf: string): readonly string[] => {
  const out = new Set<string>([leaf])
  const isoMatch = /^(.+?)[-_](20\d{2})[-_](0[1-9]|1[0-2])[-_](\d{2})$/.exec(leaf)
  if (isoMatch) {
    const [, base, yr, moStr] = isoMatch
    const mo = Number(moStr)
    const shortMo = MONTH_SHORT[mo]
    if (base && yr && moStr && shortMo) {
      out.add(`${base}-${yr}-${moStr}`)
      out.add(`${base}-${shortMo}-${yr}`)
      for (const alt of MONTH_ALT[mo] ?? []) out.add(`${base}-${alt}-${yr}`)
    }
  }
  const compactDate = /^(.+?)[-_](20\d{2})(0[1-9]|1[0-2])(\d{2})$/.exec(leaf)
  if (compactDate) {
    const [, base, yr, moStr] = compactDate
    const mo = Number(moStr)
    const shortMo = MONTH_SHORT[mo]
    if (base && yr && moStr && shortMo) {
      out.add(`${base}-${yr}-${moStr}`)
      out.add(`${base}-${shortMo}-${yr}`)
      for (const alt of MONTH_ALT[mo] ?? []) out.add(`${base}-${alt}-${yr}`)
    }
  }
  const yymm = /^(.+?)[-_](2[3-6])(0[1-9]|1[0-2])$/.exec(leaf)
  if (yymm) {
    const [, base, yy, moStr] = yymm
    const yr = `20${yy}`
    const mo = Number(moStr)
    const shortMo = MONTH_SHORT[mo]
    if (base && shortMo) {
      out.add(`${base}-${shortMo}-${yr}`)
      out.add(`${base}-${yr}-${moStr}`)
    }
  }
  return Array.from(out)
}

export const resolveDateWindowedPointer = (host: string, bareKey: string, snapshotDate: string): string | null => {
  const rule = DATE_WINDOW_LOOKUP.get(`${host}:${bareKey.toLowerCase()}`)
  if (!rule) return null
  for (const w of rule.windows) {
    if (snapshotDate >= w.from && snapshotDate <= w.to) return w.canonicalId
  }
  return null
}

export const isMovingPointerKey = (host: string, bareKey: string): boolean =>
  DATE_WINDOW_LOOKUP.has(`${host}:${bareKey.toLowerCase()}`)

interface CanonicalLookupIndex {
  readonly allIds: ReadonlySet<string>
  readonly byOrgCompact: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  readonly byOrgStripped: ReadonlyMap<string, ReadonlyMap<string, string | null>>
}

const buildCanonicalIndex = (
  tier1Rows: readonly Readonly<Record<string, unknown>>[],
  tier2Rows: readonly Readonly<Record<string, unknown>>[]
): CanonicalLookupIndex => {
  const allIds = new Set<string>()
  const byOrgCompact = new Map<string, Map<string, string | null>>()
  const byOrgStripped = new Map<string, Map<string, string | null>>()

  const add = (id: string, orgId: string): void => {
    allIds.add(id)
    const leaf = id.includes('/') ? (id.split('/')[1] ?? id) : id

    let cMap = byOrgCompact.get(orgId)
    if (!cMap) {
      cMap = new Map()
      byOrgCompact.set(orgId, cMap)
    }
    const cKey = normalizeCompact(leaf)
    if (!cMap.has(cKey)) cMap.set(cKey, id)
    else if (cMap.get(cKey) !== id) cMap.set(cKey, null)

    let sMap = byOrgStripped.get(orgId)
    if (!sMap) {
      sMap = new Map()
      byOrgStripped.set(orgId, sMap)
    }
    const sKey = normalizeStripped(leaf)
    if (!sMap.has(sKey)) sMap.set(sKey, id)
    else if (sMap.get(sKey) !== id) sMap.set(sKey, null)
  }

  for (const r of [...tier1Rows, ...tier2Rows]) {
    if (typeof r.id === 'string' && typeof r.org_id === 'string') {
      add(r.id, r.org_id)
    }
  }

  return { allIds, byOrgCompact, byOrgStripped }
}

const resolveAgainstOrgLeaf = (index: CanonicalLookupIndex, orgId: string, rawLeaf: string): string | null => {
  for (const variant of expandDateVariants(rawLeaf)) {
    const sanitized = sanitizeModelSlug(variant)
    const exact = `${orgId}/${sanitized}`
    if (index.allIds.has(exact)) return exact

    const compactHit = index.byOrgCompact.get(orgId)?.get(normalizeCompact(variant))
    if (typeof compactHit === 'string') return compactHit

    const strippedHit = index.byOrgStripped.get(orgId)?.get(normalizeStripped(variant))
    if (typeof strippedHit === 'string') return strippedHit
  }
  return null
}

const stripProviderKeyPrefix = (rawKey: string, rawProvider: string, host: string): string => {
  const lower = rawKey.toLowerCase()
  const prefixes = [
    `${rawProvider.toLowerCase()}/`,
    `${host}/`,
    'accounts/fireworks/models/',
    'accounts/fireworks/routers/'
  ]
  let cur = rawKey
  for (const p of prefixes) {
    if (cur.toLowerCase().startsWith(p)) {
      cur = cur.slice(p.length)
    }
  }
  if (lower.startsWith('fireworks_ai/accounts/fireworks/models/')) {
    return rawKey.slice('fireworks_ai/accounts/fireworks/models/'.length)
  }
  if (lower.startsWith('fireworks_ai/accounts/fireworks/routers/')) {
    return rawKey.slice('fireworks_ai/accounts/fireworks/routers/'.length)
  }
  return cur
}

interface ReconcileOutcome {
  readonly canonicalModelId: string
  readonly isMovingPointer: boolean
}

const reconcileLiteLlmEntry = (params: {
  readonly ctx: SyncContext
  readonly index: CanonicalLookupIndex
  readonly inRunStaticMap: ReadonlyMap<string, string>
  readonly host: string
  readonly rawProvider: string
  readonly rawKey: string
  readonly snapshotDate: string
}): ReconcileOutcome | null => {
  const { ctx, index, inRunStaticMap, host, rawProvider, rawKey, snapshotDate } = params
  const bare = stripProviderKeyPrefix(rawKey, rawProvider, host)
  const bareLower = bare.toLowerCase()

  // 1. Date-windowed moving API pointers (never fall through to static aliases)
  if (isMovingPointerKey(host, bareLower)) {
    const hit = resolveDateWindowedPointer(host, bareLower, snapshotDate)
    if (hit && index.allIds.has(hit)) {
      return { canonicalModelId: hit, isMovingPointer: true }
    }
    return null
  }

  // 2. Curated static historical anchors (prioritize Epoch ECI canonical IDs for 2023-2025 checkpoints)
  const anchorHit = STATIC_HISTORICAL_ANCHORS[`${host}:${bareLower}`]
  if (anchorHit && index.allIds.has(anchorHit)) {
    return { canonicalModelId: anchorHit, isMovingPointer: false }
  }

  // 3. In-run static cache (guarantees Run 1 === Run 2 exact idempotency)
  const staticKey = `${host}:${rawKey.toLowerCase()}`
  const inRunHit = inRunStaticMap.get(staticKey)
  if (inRunHit) {
    return { canonicalModelId: inRunHit, isMovingPointer: false }
  }

  // 4. Existing alias lookups (litellm-prices, models-dev, openrouter, huggingface-hub)
  for (const candidate of [`${host}:${rawKey}`, rawKey, bare]) {
    if (candidate.length === 0) continue
    for (const provider of ['litellm-prices', 'models-dev', 'openrouter', 'huggingface-hub']) {
      const hit = ctx.aliases.lookup('model', provider, candidate)
      if (hit.resolved && index.allIds.has(hit.canonicalId)) {
        return { canonicalModelId: hit.canonicalId, isMovingPointer: false }
      }
    }
  }

  // 5. Namespaced `<org>/<leaf>` matching (for inference clouds like together_ai/meta-llama/... and deepinfra/...)
  if (bare.includes('/')) {
    const [rawOrg, ...rest] = bare.split('/')
    const rawLeaf = rest.join('/')
    const mappedOrg = LITELLM_PREFIX_TO_ORG[(rawOrg ?? '').toLowerCase()]
    if (mappedOrg) {
      const hit = resolveAgainstOrgLeaf(index, mappedOrg, rawLeaf)
      if (hit) return { canonicalModelId: hit, isMovingPointer: false }
    }
  }

  // 6. Default first-party org matching with date-format expansion
  const defaultOrg = HOST_TO_DEFAULT_ORG[host]
  if (defaultOrg) {
    const leaf = bare.includes('/') ? (bare.split('/').slice(1).join('/') ?? bare) : bare
    const hit = resolveAgainstOrgLeaf(index, defaultOrg, leaf)
    if (hit) return { canonicalModelId: hit, isMovingPointer: false }
  }

  // 7. Fireworks un-namespaced leaves (e.g., fireworks_ai/accounts/fireworks/models/deepseek-v3 -> deepseek/deepseek-v3)
  if (host === 'fireworks-ai') {
    const normalizedLeaf = bare.replace(/(\d)p(\d)/g, '$1.$2')
    const inferredOrgPrefixes: readonly [RegExp, string][] = [
      [/^deepseek/i, 'deepseek'],
      [/^llama/i, 'meta-ai'],
      [/^qwen/i, 'alibaba-qwen'],
      [/^glm/i, 'zhipu-ai'],
      [/^kimi/i, 'moonshot-ai'],
      [/^minimax/i, 'minimax'],
      [/^mixtral|^mistral/i, 'mistral-ai'],
      [/^gemma/i, 'google-deepmind'],
      [/^gpt-oss/i, 'openai'],
      [/^nemotron/i, 'nvidia']
    ]
    for (const [re, orgId] of inferredOrgPrefixes) {
      if (re.test(normalizedLeaf)) {
        const hit = resolveAgainstOrgLeaf(index, orgId, normalizedLeaf)
        if (hit) return { canonicalModelId: hit, isMovingPointer: false }
      }
    }
  }

  return null
}

/**
 * Discovers any future quarter-end commits past the last pinned snapshot when running in years > 2026.
 * Never makes GitHub REST API calls when `now` is on or before the last pinned snapshot date.
 */
export const resolveFutureQuarterlyCommits = async (params: {
  readonly ctx: SyncContext
  readonly pinned: readonly LiteLlmSnapshotSpec[]
  readonly nowDateIso: string
  readonly commitsApiUrl?: string
}): Promise<readonly LiteLlmSnapshotSpec[]> => {
  const { ctx, pinned, nowDateIso, commitsApiUrl = LITELLM_COMMITS_API_URL } = params
  const lastPinned = pinned.at(-1)
  if (!lastPinned || nowDateIso <= lastPinned.date) return []

  const futureTargets: { quarter: string; until: string }[] = []
  const startYear = Number(lastPinned.date.slice(0, 4))
  const endYear = Number(nowDateIso.slice(0, 4))
  const quarterEnds: readonly [string, string][] = [
    ['Q1', '03-31'],
    ['Q2', '06-30'],
    ['Q3', '09-30'],
    ['Q4', '12-31']
  ]

  for (let yr = startYear; yr <= endYear; yr++) {
    for (const [qLabel, mmdd] of quarterEnds) {
      const qEnd = `${yr}-${mmdd}`
      if (qEnd > lastPinned.date && qEnd <= nowDateIso) {
        futureTargets.push({ quarter: `${yr}-${qLabel}`, until: `${qEnd}T23:59:59Z` })
      }
    }
  }

  const discovered: LiteLlmSnapshotSpec[] = []
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' }
  const token = ctx.env.GITHUB_TOKEN?.trim()
  if (token && token.length > 0) headers.Authorization = `Bearer ${token}`

  for (const target of futureTargets) {
    const url = `${commitsApiUrl}?path=${LITELLM_PRICE_FILE_PATH}&until=${encodeURIComponent(target.until)}&per_page=1`
    let res: Awaited<ReturnType<typeof ctx.http.fetch>>
    try {
      res = await ctx.http.fetch({
        providerId: 'litellm-prices',
        url,
        slug: `commits-${target.quarter.toLowerCase()}`,
        extension: 'json',
        headers,
        signal: ctx.signal
      })
    } catch (err) {
      if (err instanceof CacheMissError) {
        continue
      }
      throw err
    }
    const commits = res.json<readonly { sha?: string; commit?: { committer?: { date?: string } } }[]>()
    const top = commits[0]
    if (top?.sha && top.commit?.committer?.date) {
      discovered.push({
        quarter: target.quarter,
        date: top.commit.committer.date.slice(0, 10),
        sha: top.sha
      })
    }
  }

  return discovered
}

export interface LiteLlmHistoryAdapterOptions {
  readonly rawBaseUrl?: string
  readonly commitsApiUrl?: string
  readonly snapshots?: readonly LiteLlmSnapshotSpec[]
  readonly discoverFuture?: boolean
}

export const createLiteLlmHistoryAdapter = (options: LiteLlmHistoryAdapterOptions = {}): SyncAdapter => {
  const rawBaseUrl = options.rawBaseUrl ?? LITELLM_RAW_BASE_URL
  const baseSnapshots = options.snapshots ?? LITELLM_PINNED_QUARTERLY_SNAPSHOTS
  const discoverFuture = options.discoverFuture ?? true

  return {
    id: 'litellm-history',
    providerId: 'litellm-prices',
    description:
      'LiteLLM Git History (2023-Q3 to 2026-Q4): 14-quarter rectangular historical API pricing panel across 18 curated hosts for Cost-for-Constant-Capability deflation',
    ring: '1A',
    paperId: 'paper_1',
    optionalEnvVars: ['GITHUB_TOKEN'],
    run: async (ctx: SyncContext) => {
      const nowIso = (ctx.now ?? new Date()).toISOString().slice(0, 10)
      const extraSnapshots = discoverFuture
        ? await resolveFutureQuarterlyCommits({
            ctx,
            pinned: baseSnapshots,
            nowDateIso: nowIso,
            commitsApiUrl: options.commitsApiUrl
          })
        : []
      const snapshots: readonly LiteLlmSnapshotSpec[] = [...baseSnapshots, ...extraSnapshots]

      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const tier2ById = new Map<string, Record<string, unknown>>(
        tier2Rows.filter((r) => typeof r.id === 'string').map((r) => [String(r.id), { ...r }])
      )
      const index = buildCanonicalIndex(tier1Rows, tier2Rows)

      const sources: PrimarySource[] = []
      const pricingPoints: PricingPerformancePointInput[] = []
      const newAliases: EntityAlias[] = []
      const latestContextByModel = new Map<string, number>()

      const seenPointIds = new Set<string>()
      const emittedAliases = new Set<string>()
      const inRunStaticMap = new Map<string, string>()

      for (const snap of snapshots) {
        const url = `${rawBaseUrl}/${snap.sha}/${LITELLM_PRICE_FILE_PATH}`
        const res = await ctx.http.fetch({
          providerId: 'litellm-prices',
          url,
          slug: `prices-${snap.quarter.toLowerCase()}`,
          extension: 'json',
          signal: ctx.signal
        })

        const sourceId = sanitizeSlug(`src-litellm-prices-${snap.quarter.toLowerCase()}`, 100)
        sources.push({
          source_id: sourceId,
          source_kind: 'dataset',
          title: `LiteLLM Model Prices Historical Snapshot (${snap.quarter}, ${snap.date})`,
          authors_or_org: 'BerriAI / LiteLLM Contributors',
          published_at: snap.date,
          captured_at: res.fetchedAt,
          canonical_url: url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'metadata_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })

        const rawJson = res.json<Record<string, unknown>>()
        const curatedEntries: { host: string; rawProvider: string; key: string; entry: LiteLlmRawEntry }[] = []

        for (const [key, value] of Object.entries(rawJson)) {
          if (key === 'sample_spec' || !value || typeof value !== 'object' || Array.isArray(value)) continue
          const entry = value as LiteLlmRawEntry
          const rawProvider = (entry.litellm_provider ?? '').trim()
          const host = LITELLM_PROVIDER_TO_HOST[rawProvider]
          if (!host) continue
          // Skip Perplexity's 2026 third-party Agent API passthrough keys (e.g. perplexity/openai/gpt-5.2)
          if (host === 'perplexity' && key.split('/').length >= 3) continue
          curatedEntries.push({ host, rawProvider, key, entry })
        }

        // Deterministic sort: host, then standard base SKU priority before variants/dated snapshots
        curatedEntries.sort((a, b) => {
          if (a.host !== b.host) return a.host.localeCompare(b.host)
          return compareLiteLlmSku(a.key, b.key)
        })

        for (const { host, rawProvider, key, entry } of curatedEntries) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const mode = (entry.mode ?? '').trim().toLowerCase()
          if (!ALLOWED_MODES.has(mode)) {
            ctx.prisma.recordExcluded('non_llm_mode', 1)
            continue
          }

          if (ROLLING_LATEST_KEY_RE.test(key)) {
            ctx.prisma.recordExcluded('variant_or_rolling_alias', 1)
            continue
          }

          if (UPSTREAM_KNOWN_CORRUPT_ENTRIES.has(`${snap.quarter}|${host}|${key.toLowerCase()}`)) {
            ctx.prisma.recordExcluded('corrupt_upstream_price', 1)
            continue
          }

          const inputPerM = perTokenToPerMUsd(entry.input_cost_per_token)
          const outputPerM = perTokenToPerMUsd(entry.output_cost_per_token)
          if (inputPerM === null || outputPerM === null) {
            ctx.prisma.recordExcluded('missing_pricing', 1)
            continue
          }

          const resolved = reconcileLiteLlmEntry({
            ctx,
            index,
            inRunStaticMap,
            host,
            rawProvider,
            rawKey: key,
            snapshotDate: snap.date
          })
          if (!resolved) {
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const { canonicalModelId, isMovingPointer } = resolved
          // Record valid max_input_tokens for non-destructive null context_window_tokens backfill (latest quarter wins)
          const rawCtx = entry.max_input_tokens
          if (typeof rawCtx === 'number' && Number.isInteger(rawCtx) && rawCtx >= 512 && rawCtx <= 10_000_000) {
            latestContextByModel.set(canonicalModelId, rawCtx)
          }
          const staticAliasExt = `${host}:${key}`
          if (!isMovingPointer) {
            const lowerStatic = staticAliasExt.toLowerCase()
            if (!inRunStaticMap.has(lowerStatic)) {
              inRunStaticMap.set(lowerStatic, canonicalModelId)
            }
          }

          const pointId = sanitizeSlug(`price-lt-${host}-${canonicalModelId.replace('/', '-')}-${snap.date}`, 118)
          if (seenPointIds.has(pointId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenPointIds.add(pointId)

          const cacheReadPerM = perTokenToPerMUsd(entry.cache_read_input_token_cost)
          const blended = computeBlended3To1Usd(inputPerM, outputPerM)

          pricingPoints.push({
            point_id: pointId,
            model_id: canonicalModelId,
            provider_host: `litellm:${host}`,
            observed_at: snap.date,
            price_input_per_m_usd: inputPerM,
            price_output_per_m_usd: outputPerM,
            price_cached_input_per_m_usd: cacheReadPerM,
            blended_3to1_usd: blended,
            throughput_tok_s: null,
            ttft_ms: null,
            is_dynamic_sentinel: false,
            source_id: sourceId
          })

          // Emit static aliases strictly for non-moving SKU keys
          if (!isMovingPointer) {
            const aliasKeyLower = staticAliasExt.toLowerCase()
            if (!emittedAliases.has(aliasKeyLower)) {
              const existingAlias = ctx.aliases.lookup('model', 'litellm-prices', staticAliasExt)
              const isExact =
                existingAlias.resolved &&
                (existingAlias.matchKind === 'alias_exact' || existingAlias.matchKind === 'alias_case_insensitive')
              if (!isExact) {
                emittedAliases.add(aliasKeyLower)
                newAliases.push({
                  canonical_id: canonicalModelId,
                  entity_type: 'model',
                  provider_id: 'litellm-prices',
                  external_id: staticAliasExt
                })
              }
            }
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      const tier2ContextBackfills: Record<string, unknown>[] = []
      for (const [modelId, ctxLen] of latestContextByModel.entries()) {
        const existingT2 = tier2ById.get(modelId)
        if (
          existingT2 &&
          (existingT2.context_window_tokens === null || existingT2.context_window_tokens === undefined)
        ) {
          tier2ContextBackfills.push({ ...existingT2, context_window_tokens: ctxLen })
        }
      }

      return {
        databasesQueried: ['litellm-prices'],
        searchQueryExact: `GET ${rawBaseUrl}/<${snapshots.length} quarterly SHAs>/${LITELLM_PRICE_FILE_PATH} | 18 curated hosts, chat/completion/responses modes`,
        tables: {
          sources,
          models_tier2: tier2ContextBackfills,
          aliases: newAliases,
          pricing_perf: pricingPoints
        }
      }
    }
  }
}

export const litellmHistoryAdapter: SyncAdapter = createLiteLlmHistoryAdapter()
