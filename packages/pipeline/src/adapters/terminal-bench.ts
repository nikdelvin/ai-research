import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'
import { normalizeReasoningEffort } from './swebench.ts'

export const TBENCH_1_0_DATA_TS_URL =
  'https://raw.githubusercontent.com/harbor-framework/terminal-bench-website/main/app/(home)/leaderboard/data.ts'

export const HARBOR_HUB_LEADERBOARD_READ_URL = 'https://ofhuhcpkvzjlejydnvyd.supabase.co/functions/v1/leaderboard-read'

export interface TerminalBenchHarborSuite {
  readonly version: '2.0' | '2.1' | '3.0' | '4.0' | '4.1'
  readonly packageName: string
  readonly leaderboardName: string
  readonly canonicalUrl: string
}

export const TERMINAL_BENCH_HARBOR_SUITES: readonly TerminalBenchHarborSuite[] = [
  {
    version: '2.0',
    packageName: 'terminal-bench/terminal-bench-2',
    leaderboardName: '2-0',
    canonicalUrl: 'https://www.tbench.ai/leaderboard/terminal-bench/2.0'
  },
  {
    version: '2.1',
    packageName: 'terminal-bench/terminal-bench-2-1',
    leaderboardName: 'main',
    canonicalUrl: 'https://www.tbench.ai/leaderboard/terminal-bench/2.1'
  },
  {
    version: '3.0',
    packageName: 'terminal-bench/terminal-bench',
    leaderboardName: '3-0-0',
    canonicalUrl: 'https://www.tbench.ai/leaderboard/terminal-bench/3.0'
  },
  {
    version: '4.0',
    packageName: 'terminal-bench/terminal-bench',
    leaderboardName: '4-0-0',
    canonicalUrl: 'https://www.tbench.ai/leaderboard/terminal-bench/4.0'
  },
  {
    version: '4.1',
    packageName: 'terminal-bench/terminal-bench',
    leaderboardName: '4-1-0',
    canonicalUrl: 'https://www.tbench.ai/leaderboard/terminal-bench/4.1'
  }
]

export const TBENCH_ORG_TO_CANONICAL: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  'google deepmind': 'google-deepmind',
  meta: 'meta-ai',
  deepseek: 'deepseek',
  alibaba: 'alibaba-qwen',
  qwen: 'alibaba-qwen',
  xai: 'xai',
  mistral: 'mistral-ai',
  'mistral ai': 'mistral-ai',
  'moonshot ai': 'moonshot-ai',
  moonshot: 'moonshot-ai',
  kimi: 'moonshot-ai',
  'z.ai': 'zhipu-ai',
  'z-ai': 'zhipu-ai',
  zhipu: 'zhipu-ai',
  minimax: 'minimax',
  nvidia: 'nvidia',
  amazon: 'amazon',
  tencent: 'tencent',
  xiaomi: 'xiaomi',
  'thinking machines lab': 'thinking-machines',
  'thinking machines': 'thinking-machines',
  reflection: 'other-industry',
  fireworks: 'other-industry',
  bytedance: 'bytedance',
  cohere: 'cohere',
  ibm: 'ibm',
  microsoft: 'microsoft'
}

const STATIC_TBENCH_ANCHORS: Readonly<Record<string, string>> = {
  'openai:gpt-4.1': 'openai/gpt-4.1',
  'openai:gpt-4.1-mini': 'openai/gpt-4.1-mini',
  'openai:gpt-4o': 'openai/gpt-4o-2024-05',
  'openai:o3': 'openai/o3',
  'openai:o3-mini': 'openai/o3-mini',
  'openai:o4-mini': 'openai/o4-mini',
  'openai:gpt-5': 'openai/gpt-5',
  'openai:gpt-5-mini': 'openai/gpt-5-mini',
  'openai:gpt-5-nano': 'openai/gpt-5-nano',
  'openai:gpt-5-codex': 'openai/gpt-5-codex',
  'openai:gpt-5.1': 'openai/gpt-5.1',
  'openai:gpt-5.1-codex': 'openai/gpt-5.1-codex',
  'openai:gpt-5.1-codex-max': 'openai/gpt-5.1-codex-max',
  'openai:gpt-5.1-codex-mini': 'openai/gpt-5.1-codex-mini',
  'openai:gpt-5.2': 'openai/gpt-5.2',
  'openai:gpt-5.2-codex': 'openai/gpt-5.2-codex',
  'openai:gpt-5.3-codex': 'openai/gpt-5.3-codex',
  'openai:gpt-5.4': 'openai/gpt-5.4',
  'openai:gpt-5.4-mini': 'openai/gpt-5.4-mini',
  'openai:gpt-5.5': 'openai/gpt-5.5',
  'openai:gpt-5.6-sol': 'openai/gpt-5.6-sol',
  'openai:gpt-5.6-terra': 'openai/gpt-5.6-terra',
  'openai:gpt-5.6-luna': 'openai/gpt-5.6-luna',
  'openai:gpt-6-astra': 'openai/gpt-6-astra',
  'openai:gpt-6-sol': 'openai/gpt-6-sol',
  'openai:gpt-6-luna': 'openai/gpt-6-luna',
  'openai:gpt-6.1-sol': 'openai/gpt-6.1-sol',
  'openai:gpt-6.1-terra': 'openai/gpt-6.1-terra',
  'openai:gpt-6.2-astra': 'openai/gpt-6.2-astra',
  'openai:gpt-6.2-sol': 'openai/gpt-6.2-sol',
  'openai:gpt-6.3-astra': 'openai/gpt-6.3-astra',
  'openai:gpt-oss-120b': 'openai/gpt-oss-120b',
  'openai:gpt-oss-20b': 'openai/gpt-oss-20b',
  'anthropic:claude-3-5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-7-sonnet': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-4-sonnet': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'anthropic:claude-4-opus': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4.1': 'anthropic/claude-opus-4.1',
  'anthropic:claude-opus-4-1-20250805': 'anthropic/claude-opus-4.1',
  'anthropic:claude-4.5-sonnet': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-4-5-sonnet': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4.5': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4-5': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-haiku-4.5': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-haiku-4-5': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-opus-4.5': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4-5': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4-5-20251101': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4.6': 'anthropic/claude-opus-4.6',
  'anthropic:claude-4.6-opus': 'anthropic/claude-opus-4.6',
  'anthropic:claude-opus-4-6': 'anthropic/claude-opus-4.6',
  'anthropic:claude-sonnet-4.6': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-sonnet-4-6': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-opus-4.7': 'anthropic/claude-opus-4.7',
  'anthropic:claude-opus-4-7': 'anthropic/claude-opus-4.7',
  'anthropic:claude-opus-4.8': 'anthropic/claude-opus-4.8',
  'anthropic:claude-sonnet-5': 'anthropic/claude-sonnet-5',
  'anthropic:claude-opus-5': 'anthropic/claude-opus-5',
  'anthropic:claude-fable-5': 'anthropic/claude-fable-5',
  'anthropic:claude-fable-5.1': 'anthropic/claude-fable-5.1',
  'anthropic:claude-fable-5.2': 'anthropic/claude-fable-5.2',
  'anthropic:claude-opus-5.5': 'anthropic/claude-opus-5.5',
  'anthropic:claude-sonnet-5.5': 'anthropic/claude-sonnet-5.5',
  'anthropic:claude-haiku-5.5': 'anthropic/claude-haiku-5.5',
  'anthropic:claude-opus-5.6': 'anthropic/claude-opus-5.6',
  'anthropic:claude-sonnet-5.6': 'anthropic/claude-sonnet-5.6',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-3-pro': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3-pro-preview': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3-flash': 'google-deepmind/gemini-3-flash',
  'google-deepmind:gemini-3-flash-preview': 'google-deepmind/gemini-3-flash',
  'google-deepmind:gemini-3.1-pro': 'google-deepmind/gemini-3.1-pro',
  'google-deepmind:gemini-3.1-pro-preview': 'google-deepmind/gemini-3.1-pro',
  'google-deepmind:gemini-3.7-flash': 'google-deepmind/gemini-3.7-flash',
  'google-deepmind:gemini-3.8-flash': 'google-deepmind/gemini-3.8-flash',
  'google-deepmind:gemini-4-carbon': 'google-deepmind/gemini-4-carbon',
  'google-deepmind:gemini-4-neon': 'google-deepmind/gemini-4-neon',
  'google-deepmind:gemini-4-hydrogen': 'google-deepmind/gemini-4-hydrogen',
  'google-deepmind:gemini-4-argon': 'google-deepmind/gemini-4-argon',
  'google-deepmind:gemini-helium': 'google-deepmind/gemini-helium',
  'meta-ai:llama-4-maverick-17b': 'meta-ai/llama-4-maverick',
  'meta-ai:llama-4-scout-17b': 'meta-ai/llama-4-scout',
  'meta-ai:muse-spark-1.1': 'meta-ai/muse-spark-1.1',
  'meta-ai:muse-spark-1.3': 'meta-ai/muse-spark-1.3',
  'meta-ai:muse-ember': 'meta-ai/muse-ember',
  'meta-ai:muse-ember-1.1': 'meta-ai/muse-ember-1.1',
  'meta-ai:muse-wonder': 'meta-ai/muse-wonder',
  'deepseek:deepseek-r1': 'deepseek/deepseek-r1',
  'deepseek:deepseek-v3': 'deepseek/deepseek-v3',
  'deepseek:deepseek-v3.2': 'deepseek/deepseek-v3.2',
  'deepseek:deepseek-v4-pro-0813': 'deepseek/deepseek-v4-pro-0813',
  'deepseek:deepseek-v4.1-flash-1017': 'deepseek/deepseek-v4.1-flash-1017',
  'deepseek:deepseek-v4.1-flash-1214': 'deepseek/deepseek-v4.1-flash-1214',
  'alibaba-qwen:qwen3-235b': 'alibaba-qwen/qwen3-235b-a22b',
  'alibaba-qwen:qwen3-coder-480b': 'alibaba-qwen/qwen3-coder-480b-a35b',
  'alibaba-qwen:qwen-3-coder-480b': 'alibaba-qwen/qwen3-coder-480b-a35b',
  'alibaba-qwen:qwen3-coder-480b-a35b-instruct': 'alibaba-qwen/qwen3-coder-480b-a35b',
  'alibaba-qwen:qwen3.5-9b': 'alibaba-qwen/qwen3.5-9b',
  'alibaba-qwen:qwen3.6-35b-a3b': 'alibaba-qwen/qwen3.6-35b-a3b',
  'alibaba-qwen:qwen3.8-max-0902': 'alibaba-qwen/qwen3.8-max-0902',
  'alibaba-qwen:qwen4-max': 'alibaba-qwen/qwen4-max',
  'moonshot-ai:kimi-k2-instruct': 'moonshot-ai/kimi-k2',
  'moonshot-ai:kimi-k2-instruct-0905': 'moonshot-ai/kimi-k2-0905',
  'moonshot-ai:kimi-k2-thinking': 'moonshot-ai/kimi-k2-thinking',
  'moonshot-ai:kimi-k2.5': 'moonshot-ai/kimi-k2.5',
  'moonshot-ai:kimi-k3': 'moonshot-ai/kimi-k3',
  'moonshot-ai:kimi-k3.1-pro': 'moonshot-ai/kimi-k3.1-pro',
  'zhipu-ai:glm-4.6': 'zhipu-ai/glm-4.6',
  'zhipu-ai:glm-4.7': 'zhipu-ai/glm-4.7',
  'zhipu-ai:glm-5': 'zhipu-ai/glm-5',
  'zhipu-ai:glm-5.1': 'zhipu-ai/glm-5.1',
  'zhipu-ai:glm-5.3': 'zhipu-ai/glm-5.3',
  'zhipu-ai:glm-5.3-flash': 'zhipu-ai/glm-5.3-flash',
  'zhipu-ai:glm-5.4': 'zhipu-ai/glm-5.4',
  'minimax:minimax-m2': 'minimax/minimax-m2',
  'minimax:minimax-m2.1': 'minimax/minimax-m2.1',
  'minimax:minimax-m2.5': 'minimax/minimax-m2.5',
  'minimax:minimax-m2.7': 'minimax/minimax-m2.7',
  'minimax:minimax-m2.7-highspeed': 'minimax/minimax-m2.7',
  'minimax:minimax-m3': 'minimax/minimax-m3',
  'xai:grok-3': 'xai/grok-3',
  'xai:grok-3-beta': 'xai/grok-3',
  'xai:grok-4': 'xai/grok-4',
  'xai:grok-4-0709': 'xai/grok-4',
  'xai:grok-4.20-reasoning': 'xai/grok-4.20',
  'xai:grok-4.20-0309-reasoning': 'xai/grok-4.20',
  'xai:grok-4.5': 'xai/grok-4.5',
  'xai:grok-4.6': 'xai/grok-4.6',
  'xai:grok-4.7': 'xai/grok-4.7',
  'xai:grok-code-fast-1': 'xai/grok-code-fast-1',
  'mistral-ai:mistral-large-4': 'mistral-ai/mistral-large-4',
  'amazon:amazon-ergo-1.0': 'amazon/amazon-ergo',
  'amazon:ergo-1.0': 'amazon/amazon-ergo',
  'tencent:hy4': 'tencent/hy4',
  'tencent:hy4-preview': 'tencent/tencent-hy4-preview',
  'tencent:hy4-flash': 'tencent/hy4-flash',
  'xiaomi:mimo-v2.6-pro': 'xiaomi/mimo-v2.6-pro',
  'xiaomi:mimo-v2.6-flash': 'xiaomi/mimo-v2.6-flash',
  'thinking-machines:inkling': 'thinking-machines/inkling',
  'thinking-machines:inkling-small': 'thinking-machines/inkling-small',
  'thinking-machines:inkling-small-2': 'thinking-machines/inkling-2-small',
  'other-industry:ember-1': 'other-industry/ember-1',
  'other-industry:beam-1.0': 'other-industry/beam-1.0',
  'nvidia:nemotron-3.5-super-vl': 'nvidia/nemotron-3.5-super-vl'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const ROUTER_LABELS = new Set(['copilot fusion'])
const ANTHROPIC_SHORT_RE = /^(opus|sonnet|haiku|fable)\s+(.+)$/i

export interface ParsedTb1Entry {
  readonly agent: string
  readonly model: string | readonly string[]
  readonly modelOrganization: string | readonly string[]
  readonly date: string
  readonly accuracy: number
  readonly stderr: number | null
  readonly verified: boolean
}

export interface HarborLinkValue {
  readonly url?: string
  readonly label?: string
}

export interface RawHarborRow {
  readonly id?: string
  readonly status?: string
  readonly n_trials?: number
  readonly created_at?: string
  readonly updated_at?: string
  readonly metadata?: Readonly<Record<string, unknown>>
  readonly metrics?: Readonly<Record<string, unknown>>
}

export interface RawHarborResponse {
  readonly rows?: readonly RawHarborRow[]
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 10000) / 10000
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const parseFiniteNumber = (raw: unknown): number | null => {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const n = Number(raw.trim())
    return Number.isFinite(n) ? n : null
  }
  return null
}

export const extractHarborLabel = (value: unknown): string => {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const label = (value as HarborLinkValue).label
    if (typeof label === 'string') return label.trim()
  }
  return ''
}

export const mapTbenchOrg = (rawOrg: string | null | undefined): string | null => {
  if (!rawOrg) return null
  return TBENCH_ORG_TO_CANONICAL[rawOrg.trim().toLowerCase()] ?? null
}

/**
 * Pure TypeScript object-literal parser (zero eval / new Function) for Terminal-Bench 1.0 `data.ts`.
 * Extracts both `rawLaunchLeaderboardData` and `rawLiveLeaderboardData`, deduplicating the `...rawLaunchLeaderboardData` spread.
 */
export const parseTerminalBench1DataTs = (source: string): ParsedTb1Entry[] => {
  const extractArraySlice = (varName: string): string => {
    const declRe = new RegExp(`const\\s+${varName}\\s*:\\s*LeaderboardEntry\\[\\]\\s*=\\s*\\[`)
    const match = declRe.exec(source)
    if (!match) return ''
    let idx = match.index + match[0].length
    let depth = 1
    let inStr: '"' | "'" | '`' | null = null
    let escaped = false
    const start = idx

    while (idx < source.length && depth > 0) {
      const ch = source[idx] ?? ''
      if (inStr) {
        if (escaped) {
          escaped = false
        } else if (ch === '\\') {
          escaped = true
        } else if (ch === inStr) {
          inStr = null
        }
      } else {
        if (ch === '/' && source[idx + 1] === '/') {
          const nl = source.indexOf('\n', idx + 2)
          idx = nl === -1 ? source.length : nl + 1
          continue
        }
        if (ch === '/' && source[idx + 1] === '*') {
          const end = source.indexOf('*/', idx + 2)
          idx = end === -1 ? source.length : end + 2
          continue
        }
        if (ch === '"' || ch === "'" || ch === '`') {
          inStr = ch
        } else if (ch === '[') {
          depth += 1
        } else if (ch === ']') {
          depth -= 1
          if (depth === 0) return source.slice(start, idx)
        }
      }
      idx += 1
    }
    return ''
  }

  const splitTopLevelObjects = (arrayBody: string): string[] => {
    const blocks: string[] = []
    let idx = 0
    let depth = 0
    let objStart = -1
    let inStr: '"' | "'" | '`' | null = null
    let escaped = false

    while (idx < arrayBody.length) {
      const ch = arrayBody[idx] ?? ''
      if (inStr) {
        if (escaped) {
          escaped = false
        } else if (ch === '\\') {
          escaped = true
        } else if (ch === inStr) {
          inStr = null
        }
      } else {
        if (ch === '/' && arrayBody[idx + 1] === '/') {
          const nl = arrayBody.indexOf('\n', idx + 2)
          idx = nl === -1 ? arrayBody.length : nl + 1
          continue
        }
        if (ch === '/' && arrayBody[idx + 1] === '*') {
          const end = arrayBody.indexOf('*/', idx + 2)
          idx = end === -1 ? arrayBody.length : end + 2
          continue
        }
        if (ch === '"' || ch === "'" || ch === '`') {
          inStr = ch
        } else if (ch === '{') {
          if (depth === 0) objStart = idx
          depth += 1
        } else if (ch === '}') {
          depth -= 1
          if (depth === 0 && objStart >= 0) {
            blocks.push(arrayBody.slice(objStart, idx + 1))
            objStart = -1
          }
        }
      }
      idx += 1
    }
    return blocks
  }

  const readStringField = (block: string, field: string): string | null => {
    const re = new RegExp(`(?:^|[,{\\s])${field}\\s*:\\s*(?:"([^"]*)"|'([^']*)')`)
    const m = re.exec(block)
    return m ? (m[1] ?? m[2] ?? '').trim() : null
  }

  const readStringOrArrayField = (block: string, field: string): string | string[] | null => {
    const arrRe = new RegExp(`(?:^|[,{\\s])${field}\\s*:\\s*\\[([\\s\\S]*?)\\]`)
    const arrM = arrRe.exec(block)
    if (arrM?.[1] !== undefined) {
      const items: string[] = []
      const strRe = /"([^"]*)"|'([^']*)'/g
      let sm = strRe.exec(arrM[1])
      while (sm) {
        items.push((sm[1] ?? sm[2] ?? '').trim())
        sm = strRe.exec(arrM[1])
      }
      return items
    }
    return readStringField(block, field)
  }

  const readNumberField = (block: string, field: string): number | null => {
    const re = new RegExp(`(?:^|[,{\\s])${field}\\s*:\\s*(-?\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?)`, 'i')
    const m = re.exec(block)
    if (!m?.[1]) return null
    const n = Number(m[1])
    return Number.isFinite(n) ? n : null
  }

  const readBoolField = (block: string, field: string): boolean => {
    const re = new RegExp(`(?:^|[,{\\s])${field}\\s*:\\s*(true|false)\\b`)
    const m = re.exec(block)
    return m?.[1] === 'true'
  }

  const combinedBlocks = [
    ...splitTopLevelObjects(extractArraySlice('rawLiveLeaderboardData')),
    ...splitTopLevelObjects(extractArraySlice('rawLaunchLeaderboardData'))
  ]

  const entries: ParsedTb1Entry[] = []
  const seenKeys = new Set<string>()

  for (const block of combinedBlocks) {
    const agent = readStringField(block, 'agent')
    const model = readStringOrArrayField(block, 'model')
    const modelOrganization = readStringOrArrayField(block, 'modelOrganization') ?? ''
    const date = readStringField(block, 'date') ?? ''
    const accuracy = readNumberField(block, 'accuracy')
    if (!agent || !model || accuracy === null) continue

    const modelKey = Array.isArray(model) ? model.join('|') : model
    const dedupeKey = `${agent.toLowerCase()}::${modelKey.toLowerCase()}::${date}::${accuracy}`
    if (seenKeys.has(dedupeKey)) continue
    seenKeys.add(dedupeKey)

    entries.push({
      agent,
      model,
      modelOrganization,
      date,
      accuracy,
      stderr: readNumberField(block, 'stderr'),
      verified: readBoolField(block, 'verified')
    })
  }

  return entries
}

const cleanTbenchExternalModel = (raw: string): string => {
  let s = raw.trim()
  s = s.replace(/^accounts\/fireworks\/models\//i, '')
  s = s.replace(/-(fp8|bf16|fp16|int4|int8)$/i, '')
  s = s.replace(/\b(\d+)p(\d+)\b/g, '$1.$2')
  return s.trim()
}

const expandAnthropicAndVersionSlugs = (raw: string, canonicalOrg: string | null): string[] => {
  const cleaned = cleanTbenchExternalModel(raw)
  const stripped = cleaned.includes('/') ? cleaned.slice(cleaned.indexOf('/') + 1) : cleaned
  const baseSlug = sanitizeModelSlug(stripped)
  const out = new Set<string>([stripped.toLowerCase(), baseSlug])

  if (canonicalOrg === 'anthropic') {
    const shortM = stripped.match(ANTHROPIC_SHORT_RE)
    if (shortM?.[1] && shortM[2]) {
      out.add(sanitizeModelSlug(`claude-${shortM[1]}-${shortM[2]}`))
    }
    const verBefore = baseSlug.match(/^claude-(\d+)[.-](\d+)-(opus|sonnet|haiku|fable)(.*)$/)
    if (verBefore?.[1] && verBefore[2] && verBefore[3]) {
      const ver = `${verBefore[1]}.${verBefore[2]}`
      out.add(`claude-${verBefore[3]}-${ver}${verBefore[4] ?? ''}`)
      out.add(`claude-${ver}-${verBefore[3]}${verBefore[4] ?? ''}`)
    }
    const tierBefore = baseSlug.match(/^claude-(opus|sonnet|haiku|fable)-(\d+)[.-](\d+)(.*)$/)
    if (tierBefore?.[1] && tierBefore[2] && tierBefore[3]) {
      const ver = `${tierBefore[2]}.${tierBefore[3]}`
      out.add(`claude-${tierBefore[1]}-${ver}${tierBefore[4] ?? ''}`)
    }
  }

  return [...out]
}

const inferTbenchOrgFromModel = (raw: string): string | null => {
  const lower = raw.trim().toLowerCase()
  if (lower.includes('minimax')) return 'minimax'
  if (lower.includes('claude')) return 'anthropic'
  if (lower.includes('gemini')) return 'google-deepmind'
  if (lower.includes('deepseek')) return 'deepseek'
  if (lower.includes('qwen')) return 'alibaba-qwen'
  if (lower.includes('grok')) return 'xai'
  if (lower.includes('kimi')) return 'moonshot-ai'
  if (lower.includes('glm')) return 'zhipu-ai'
  if (lower.includes('mistral')) return 'mistral-ai'
  if (lower.includes('llama') || lower.includes('muse ')) return 'meta-ai'
  if (/^(openai\/|gpt-|o1\b|o3\b|o4\b)/.test(lower)) return 'openai'
  return null
}

export const reconcileTbenchModel = (params: {
  readonly modelDisplay: string
  readonly modelName: string | null
  readonly canonicalOrg: string | null
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const probes: string[] = []
  if (params.modelName && params.modelName.trim().length > 0) probes.push(params.modelName.trim())
  if (params.modelDisplay.trim().length > 0) probes.push(params.modelDisplay.trim())

  for (const probe of probes) {
    const cleaned = cleanTbenchExternalModel(probe)
    const stripped = cleaned.includes('/') ? cleaned.slice(cleaned.indexOf('/') + 1) : cleaned
    // Prefer unambiguous model-name org over noisy upstream org typos (e.g. TB 1.0 minimax-m2 labeled Alibaba)
    const org = inferTbenchOrgFromModel(cleaned) ?? params.canonicalOrg

    // 1. Static anchor overrides first so curated canonical IDs win over split duplicates
    if (org) {
      const candidateSlugs = expandAnthropicAndVersionSlugs(probe, org)
      for (const slug of candidateSlugs) {
        const anchor = STATIC_TBENCH_ANCHORS[`${org}:${slug}`]
        if (anchor && params.canonicalModels.has(anchor)) {
          return anchor
        }
      }
    }

    // 2. Direct alias lookups across terminal-bench / openrouter / models-dev / lmarena / huggingface-hub / litellm-prices / epoch-models
    for (const provider of [
      'terminal-bench',
      'openrouter',
      'models-dev',
      'lmarena',
      'huggingface-hub',
      'litellm-prices',
      'epoch-models'
    ]) {
      for (const ext of [probe, cleaned, stripped]) {
        const hit = params.ctx.aliases.lookup('model', provider, ext)
        if (hit.resolved && hit.canonicalId && params.canonicalModels.has(hit.canonicalId)) {
          if (!org || hit.canonicalId.startsWith(`${org}/`) || org === 'other-industry') {
            return hit.canonicalId
          }
        }
      }
    }

    // 3. Org-scoped canonical ID lookup
    if (org) {
      const candidateSlugs = expandAnthropicAndVersionSlugs(probe, org)
      const orgModels = params.modelsByOrg.get(org)
      if (orgModels) {
        for (const slug of candidateSlugs) {
          for (const variant of expandDateVariants(slug)) {
            const fullId = `${org}/${variant}`
            if (orgModels.has(fullId)) return fullId
          }
          const fullId = `${org}/${slug}`
          if (orgModels.has(fullId)) return fullId
        }
      }
    }
  }

  return null
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

const classifyLegacyTbSourceType = (verified: boolean, harnessName: string): EvalObservation['source_type'] => {
  if (verified && /^terminus\b/i.test(harnessName.trim())) return 'independent'
  if (verified) return 'reproduced'
  return 'self_reported'
}

export interface TerminalBenchAdapterOptions {
  readonly tb1DataTsUrl?: string
  readonly harborLeaderboardReadUrl?: string
  readonly harborSuites?: readonly TerminalBenchHarborSuite[]
}

export const createTerminalBenchAdapter = (options: TerminalBenchAdapterOptions = {}): SyncAdapter => {
  const tb1Url = options.tb1DataTsUrl ?? TBENCH_1_0_DATA_TS_URL
  const harborUrl = options.harborLeaderboardReadUrl ?? HARBOR_HUB_LEADERBOARD_READ_URL
  const harborSuites = options.harborSuites ?? TERMINAL_BENCH_HARBOR_SUITES

  return {
    id: 'terminal-bench',
    providerId: 'terminal-bench',
    description:
      'Terminal-Bench Leaderboards (1.0 GitHub data.ts + 2.0/2.1/3.0/4.0/4.1 Harbor Hub API): harness-tagged CLI/systems autonomy with 95% CIs, reasoning effort, and per-trial cost/tokens',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      // Build existing canonical model index (strict match-only, zero auto-minting)
      const canonicalModels = new Set<string>()
      const modelsByOrg = new Map<string, Set<string>>()
      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          const id = row.id
          if (typeof id !== 'string') continue
          canonicalModels.add(id)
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

      const sources: PrimarySource[] = []
      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      // Fetch TB 1.0 + all Harbor Hub suites up front so org normalization pre-pass spans all versions deterministically
      const tb1Res = await ctx.http.fetch({
        providerId: 'terminal-bench',
        url: tb1Url,
        slug: 'tbench-1-0-data-ts',
        extension: 'ts',
        signal: ctx.signal
      })
      const tb1Entries = parseTerminalBench1DataTs(tb1Res.text())
      const tb1Date = tb1Res.fetchedAt.slice(0, 10)
      const tb1SourceId = sanitizeSlug(`src-tbench-1-0-${tb1Date}`, 118)
      sources.push({
        source_id: tb1SourceId,
        source_kind: 'dataset',
        title: `Terminal-Bench 1.0 Leaderboard Snapshot (${tb1Date})`,
        authors_or_org: 'Harbor Framework / Laude Institute (Terminal-Bench)',
        published_at: tb1Date,
        captured_at: tb1Res.fetchedAt,
        canonical_url: tb1Url,
        wayback_url: null,
        license_spdx: 'Apache-2.0',
        storage_mode: 'structured_digest_only',
        content_sha256: tb1Res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      const fetchedHarbor: {
        readonly suite: TerminalBenchHarborSuite
        readonly sourceId: string
        readonly fetchedDate: string
        readonly rows: readonly RawHarborRow[]
      }[] = []

      for (const suite of harborSuites) {
        const body = JSON.stringify({ package: suite.packageName, name: suite.leaderboardName })
        const res = await ctx.http.fetch({
          providerId: 'terminal-bench',
          url: harborUrl,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          slug: `tbench-${suite.version.replace('.', '-')}`,
          extension: 'json',
          signal: ctx.signal
        })
        const parsed = res.json<RawHarborResponse>()
        const fetchedDate = res.fetchedAt.slice(0, 10)
        const verSlug = suite.version.replace('.', '-')
        const sourceId = sanitizeSlug(`src-tbench-${verSlug}-${fetchedDate}`, 118)
        sources.push({
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Terminal-Bench ${suite.version} Harbor Hub Leaderboard Snapshot (${fetchedDate})`,
          authors_or_org: 'Harbor Framework / Laude Institute (Terminal-Bench)',
          published_at: fetchedDate,
          captured_at: res.fetchedAt,
          canonical_url: suite.canonicalUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
        fetchedHarbor.push({ suite, sourceId, fetchedDate, rows: parsed.rows ?? [] })
      }

      // Cross-version org pre-pass so missing orgs resolve identically across runs (zero run-2 replay drift)
      const bestOrgByRawModel = new Map<string, string>()
      const recordOrgHint = (rawModel: string, mappedOrg: string | null): void => {
        if (!mappedOrg) return
        const key = rawModel.trim().toLowerCase()
        if (key.length > 0 && !bestOrgByRawModel.has(key)) {
          bestOrgByRawModel.set(key, mappedOrg)
        }
      }
      for (const entry of tb1Entries) {
        if (typeof entry.model === 'string' && typeof entry.modelOrganization === 'string') {
          recordOrgHint(entry.model, mapTbenchOrg(entry.modelOrganization))
        }
      }
      for (const h of fetchedHarbor) {
        for (const row of h.rows) {
          const meta = row.metadata ?? {}
          const mappedOrg = mapTbenchOrg(extractHarborLabel(meta.model_org))
          const disp = extractHarborLabel(meta.model_display)
          recordOrgHint(disp, mappedOrg)
          if (
            Array.isArray(meta.model_names) &&
            meta.model_names.length === 1 &&
            typeof meta.model_names[0] === 'string'
          ) {
            recordOrgHint(meta.model_names[0], mappedOrg)
          }
        }
      }

      const emitAlias = (canonicalModelId: string, rawExternal: string): void => {
        const cleaned = rawExternal.trim()
        if (cleaned.length === 0) return
        const key = `model::terminal-bench::${cleaned}`
        if (seenAliasKeys.has(key)) return
        seenAliasKeys.add(key)
        newAliases.push({
          canonical_id: canonicalModelId,
          entity_type: 'model',
          provider_id: 'terminal-bench',
          external_id: cleaned
        })
      }

      // 1. Process Terminal-Bench 1.0
      for (const entry of tb1Entries) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)

        if (Array.isArray(entry.model)) {
          if (entry.model.length !== 1) {
            ctx.prisma.recordExcluded('multi_model_ensemble', 1)
            continue
          }
        }
        const singleModel = Array.isArray(entry.model) ? (entry.model[0] ?? '') : entry.model
        if (singleModel.length === 0 || /^(multiple|undisclosed)$/i.test(singleModel)) {
          ctx.prisma.recordExcluded(
            /^multiple$/i.test(singleModel) ? 'multi_model_ensemble' : 'undisclosed_base_model',
            1
          )
          continue
        }
        if (ROUTER_LABELS.has(singleModel.toLowerCase())) {
          ctx.prisma.recordExcluded('dynamic_router_model', 1)
          continue
        }

        if (!Number.isFinite(entry.accuracy) || entry.accuracy < 0 || entry.accuracy > 1.0001) {
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const rawOrg = Array.isArray(entry.modelOrganization)
          ? (entry.modelOrganization[0] ?? '')
          : entry.modelOrganization
        const canonicalOrg = mapTbenchOrg(rawOrg) ?? bestOrgByRawModel.get(singleModel.toLowerCase()) ?? null
        const canonicalModelId = reconcileTbenchModel({
          modelDisplay: singleModel,
          modelName: singleModel,
          canonicalOrg,
          ctx,
          canonicalModels,
          modelsByOrg
        })

        if (!canonicalModelId) {
          ctx.aliases.resolve('model', 'terminal-bench', singleModel)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const observedAt = ISO_DATE_RE.test(entry.date.slice(0, 10)) ? entry.date.slice(0, 10) : tb1Date
        const obsId = buildDeterministicObsId('obs-tb-1-0', `${entry.agent}-${singleModel}-${observedAt}`)
        if (seenObsIds.has(obsId)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          continue
        }
        seenObsIds.add(obsId)

        const scorePct = clampPct(entry.accuracy * 100)
        const halfWidth = entry.stderr !== null && entry.stderr >= 0 ? 1.96 * entry.stderr * 100 : null

        evals.push({
          obs_id: obsId,
          model_id: canonicalModelId,
          benchmark_id: 'bench/terminal-bench',
          benchmark_version: '1.0',
          score: scorePct,
          ci_low: halfWidth !== null ? clampPct(scorePct - halfWidth) : null,
          ci_high: halfWidth !== null ? clampPct(scorePct + halfWidth) : null,
          harness_name: entry.agent.trim(),
          harness_version: null,
          elicitation_mode: 'agent_scaffold',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: classifyLegacyTbSourceType(entry.verified, entry.agent),
          observed_at: observedAt,
          source_id: tb1SourceId
        })
        emitAlias(canonicalModelId, singleModel)
        ctx.prisma.recordIncluded(1)
      }

      // 2. Process Harbor Hub Terminal-Bench 2.0, 2.1, 3.0, 4.0, 4.1
      for (const h of fetchedHarbor) {
        const verSlug = h.suite.version.replace('.', '-')
        for (const row of h.rows) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          if (row.status && row.status !== 'display') {
            ctx.prisma.recordExcluded('hidden_leaderboard_row', 1)
            continue
          }

          const meta = row.metadata ?? {}
          const metrics = row.metrics ?? {}

          const modelDisplay = extractHarborLabel(meta.model_display)
          const modelNames = Array.isArray(meta.model_names)
            ? meta.model_names.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
            : []

          if (meta.is_router === true || ROUTER_LABELS.has(modelDisplay.toLowerCase())) {
            ctx.prisma.recordExcluded('dynamic_router_model', 1)
            continue
          }
          if (
            modelNames.length > 1 ||
            /^multiple$/i.test(modelDisplay) ||
            /^multiple$/i.test(extractHarborLabel(meta.model_org))
          ) {
            ctx.prisma.recordExcluded('multi_model_ensemble', 1)
            continue
          }
          if (modelDisplay.length === 0 && modelNames.length === 0) {
            ctx.prisma.recordExcluded('undisclosed_base_model', 1)
            continue
          }
          if (/^undisclosed$/i.test(modelDisplay)) {
            ctx.prisma.recordExcluded('undisclosed_base_model', 1)
            continue
          }

          const harnessName =
            extractHarborLabel(meta.agent_display) ||
            (typeof meta.agent_name === 'string' ? meta.agent_name.trim() : '')
          if (harnessName.length === 0) {
            ctx.prisma.recordExcluded('insufficient_harness_metadata', 1)
            continue
          }

          const rawAcc = parseFiniteNumber(metrics.accuracy)
          if (rawAcc === null || rawAcc < 0 || rawAcc > 100.01) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }
          const scorePct = clampPct(
            rawAcc <= 1.0 && h.suite.version === '2.0' && rawAcc < 0.001 ? rawAcc * 100 : rawAcc
          )

          const rawOrg = extractHarborLabel(meta.model_org)
          const singleModelName = modelNames[0] ?? null
          const canonicalOrg =
            mapTbenchOrg(rawOrg) ??
            (singleModelName ? (bestOrgByRawModel.get(singleModelName.toLowerCase()) ?? null) : null) ??
            bestOrgByRawModel.get(modelDisplay.toLowerCase()) ??
            null

          const canonicalModelId = reconcileTbenchModel({
            modelDisplay,
            modelName: singleModelName,
            canonicalOrg,
            ctx,
            canonicalModels,
            modelsByOrg
          })

          if (!canonicalModelId) {
            ctx.aliases.resolve('model', 'terminal-bench', singleModelName ?? modelDisplay)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const rowUuid = typeof row.id === 'string' && row.id.trim().length >= 8 ? row.id.trim() : null
          const obsId = rowUuid
            ? sanitizeSlug(`obs-tb-${verSlug}-${rowUuid}`, 118)
            : buildDeterministicObsId(
                `obs-tb-${verSlug}`,
                `${harnessName}-${modelDisplay}-${meta.reasoning_effort ?? 'none'}`
              )

          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenObsIds.add(obsId)

          const ciHalfRaw = parseFiniteNumber(metrics.accuracy_ci95_half_width)
          const stderrRaw = parseFiniteNumber(metrics.accuracy_stderr)
          const halfWidth =
            ciHalfRaw !== null && ciHalfRaw >= 0
              ? ciHalfRaw
              : stderrRaw !== null && stderrRaw >= 0
                ? 1.96 * stderrRaw
                : null

          const nTrials = parseFiniteNumber(metrics.n_trials) ?? parseFiniteNumber(row.n_trials)
          const totalCost = parseFiniteNumber(metrics.total_cost_usd)
          const totalTokens = parseFiniteNumber(metrics.total_tokens)

          const costPerTask =
            nTrials !== null && nTrials > 0 && totalCost !== null && totalCost >= 0 ? round4(totalCost / nTrials) : null
          const tokensPerTask =
            nTrials !== null && nTrials > 0 && totalTokens !== null && totalTokens >= 0
              ? Math.round(totalTokens / nTrials)
              : null

          const rawAgentVersion = typeof meta.agent_version === 'string' ? meta.agent_version.trim() : ''
          const harnessVersion =
            rawAgentVersion.length > 0 && rawAgentVersion.toLowerCase() !== 'unknown' ? rawAgentVersion : null

          const rawDate =
            (typeof meta.date === 'string' ? meta.date : null) ??
            (typeof meta.release_date === 'string' ? meta.release_date : null) ??
            (typeof row.created_at === 'string' ? row.created_at : null) ??
            h.fetchedDate
          const observedAt = ISO_DATE_RE.test(rawDate.slice(0, 10)) ? rawDate.slice(0, 10) : h.fetchedDate

          const sourceType: EvalObservation['source_type'] =
            h.suite.version === '2.0' ? classifyLegacyTbSourceType(meta.verified === true, harnessName) : 'independent'

          const rawEffort = typeof meta.reasoning_effort === 'string' ? meta.reasoning_effort : null

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: 'bench/terminal-bench',
            benchmark_version: h.suite.version,
            score: scorePct,
            ci_low: halfWidth !== null ? clampPct(scorePct - halfWidth) : null,
            ci_high: halfWidth !== null ? clampPct(scorePct + halfWidth) : null,
            harness_name: harnessName,
            harness_version: harnessVersion,
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: normalizeReasoningEffort(rawEffort),
            inference_cost_usd_per_task: costPerTask,
            inference_cost_usd_total: null,
            inference_tokens_per_task: tokensPerTask,
            source_type: sourceType,
            observed_at: observedAt,
            source_id: h.sourceId
          })

          // Emit alias on unambiguous external identifiers (skip bare Anthropic short names like "Opus 5.5" unless prefixed)
          if (singleModelName) {
            emitAlias(canonicalModelId, singleModelName)
          } else if (modelDisplay.length > 0) {
            emitAlias(canonicalModelId, modelDisplay)
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['terminal-bench'],
        searchQueryExact: `GET ${tb1Url} + POST ${harborUrl} | versions=1.0,2.0,2.1,3.0,4.0,4.1 | single-model non-router runs`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const terminalBenchAdapter: SyncAdapter = createTerminalBenchAdapter()
