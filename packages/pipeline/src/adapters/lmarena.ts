import type { CompositeIndexPoint, EntityAlias, PrimarySource } from '@ai-research/schema'
import { parquetReadObjects } from 'hyparquet'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const LMARENA_HF_BASE_URL = 'https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset/resolve/main'

export type LmArenaIndexId =
  'lmarena_text' | 'lmarena_text_style_control' | 'lmarena_code' | 'lmarena_vision' | 'lmarena_webdev'

export interface LmArenaSuiteSpec {
  readonly suiteKey: string
  readonly title: string
  readonly path: string
  readonly categoryToIndex: Readonly<Record<string, LmArenaIndexId>>
}

export const LMARENA_DEFAULT_SUITES: readonly LmArenaSuiteSpec[] = [
  {
    suiteKey: 'text',
    title: 'LMArena Text & Coding Leaderboard Historical Parquet (full)',
    path: 'text/full-00000-of-00001.parquet',
    categoryToIndex: {
      overall: 'lmarena_text',
      coding: 'lmarena_code'
    }
  },
  {
    suiteKey: 'text-style-control',
    title: 'LMArena Text Style-Control Leaderboard Historical Parquet (full)',
    path: 'text_style_control/full-00000-of-00001.parquet',
    categoryToIndex: {
      overall: 'lmarena_text_style_control'
    }
  },
  {
    suiteKey: 'vision',
    title: 'LMArena Vision Leaderboard Historical Parquet (full)',
    path: 'vision/full-00000-of-00001.parquet',
    categoryToIndex: {
      overall: 'lmarena_vision'
    }
  },
  {
    suiteKey: 'webdev',
    title: 'LMArena WebDev Arena Leaderboard Historical Parquet (full)',
    path: 'webdev/full-00000-of-00001.parquet',
    categoryToIndex: {
      overall: 'lmarena_webdev'
    }
  }
]

const INDEX_SHORT_CODE: Readonly<Record<LmArenaIndexId, string>> = {
  lmarena_text: 'txt',
  lmarena_text_style_control: 'txtsc',
  lmarena_code: 'code',
  lmarena_vision: 'vis',
  lmarena_webdev: 'web'
}

export const LMARENA_ORG_TO_CANONICAL: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  meta: 'meta-ai',
  deepseek: 'deepseek',
  alibaba: 'alibaba-qwen',
  xai: 'xai',
  mistral: 'mistral-ai',
  moonshot: 'moonshot-ai',
  zai: 'zhipu-ai',
  zhipu: 'zhipu-ai',
  'zhipu ai': 'zhipu-ai',
  cohere: 'cohere',
  ai2: 'allenai',
  allenai: 'allenai',
  'allenai-uw': 'allenai',
  'allenai/uw': 'allenai',
  nvidia: 'nvidia',
  microsoft: 'microsoft',
  'microsoft-ai': 'microsoft',
  amazon: 'amazon',
  bytedance: 'bytedance',
  baidu: 'baidu',
  tencent: 'tencent',
  ibm: 'ibm',
  minimax: 'minimax',
  'stability-ai': 'stability-ai',
  'stability ai': 'stability-ai',
  'zeroone-ai': '01-ai',
  '01 ai': '01-ai',
  'ai21-labs': 'ai21-labs',
  'ai21 labs': 'ai21-labs',
  tii: 'tii',
  stepfun: 'stepfun',
  upstage: 'upstage',
  'upstage ai': 'upstage',
  xiaomi: 'xiaomi',
  databricks: 'databricks',
  thinky: 'thinking-machines',
  'together-ai': 'together-ai',
  'together ai': 'together-ai',
  huggingface: 'huggingface',
  stanford: 'stanford-university',
  tsinghua: 'tsinghua-university',
  'uc-berkeley': 'uc-berkeley',
  'uc berkeley': 'uc-berkeley',
  uw: 'university-of-washington',
  lmsys: 'uc-berkeley',
  internlm: 'shanghai-ai-lab',
  opengvlab: 'shanghai-ai-lab',
  openbmb: 'tsinghua-university'
}

const STATIC_LMARENA_ANCHORS: Readonly<Record<string, string>> = {
  'openai:gpt-4-0314': 'openai/gpt-4-0314',
  'openai:gpt-4-0613': 'openai/gpt-4-jun-2023',
  'openai:gpt-3.5-turbo-0613': 'openai/gpt-3.5-turbo-jun-2023',
  'openai:gpt-3.5-turbo-1106': 'openai/gpt-3.5-turbo-nov-2023',
  'openai:gpt-3.5-turbo-0125': 'openai/gpt-3.5-turbo-jan-2024',
  'openai:gpt-4-turbo-1106': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-1106-preview': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-turbo-2024-04-09': 'openai/gpt-4-turbo-apr-2024',
  'openai:gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'openai:gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4o-mini-2024-07-18': 'openai/gpt-4o-mini',
  'openai:gpt-4o-mini': 'openai/gpt-4o-mini',
  'openai:o1-preview': 'openai/o1-preview',
  'openai:o1-preview-2024-09-12': 'openai/o1-preview',
  'openai:o1-mini': 'openai/o1-mini',
  'openai:o1-mini-2024-09-12': 'openai/o1-mini',
  'openai:o1': 'openai/o1',
  'openai:o1-2024-12-17': 'openai/o1',
  'openai:o3-mini': 'openai/o3-mini',
  'openai:o3-mini-2025-01-31': 'openai/o3-mini',
  'openai:o3': 'openai/o3',
  'openai:o3-2025-04-16': 'openai/o3',
  'openai:o4-mini': 'openai/o4-mini',
  'openai:o4-mini-2025-04-16': 'openai/o4-mini',
  'openai:gpt-4.5-preview': 'openai/gpt-4.5',
  'openai:gpt-4.1-2025-04-14': 'openai/gpt-4.1',
  'openai:gpt-4.1-mini-2025-04-14': 'openai/gpt-4.1-mini',
  'openai:gpt-4.1-nano-2025-04-14': 'openai/gpt-4.1-nano',
  'anthropic:claude-2.0': 'anthropic/claude-2',
  'anthropic:claude-2': 'anthropic/claude-2',
  'anthropic:claude-2.1': 'anthropic/claude-2.1',
  'anthropic:claude-instant-1': 'anthropic/claude-instant',
  'anthropic:claude-3-opus-20240229': 'anthropic/claude-3-opus',
  'anthropic:claude-3-sonnet-20240229': 'anthropic/claude-3-sonnet',
  'anthropic:claude-3-haiku-20240307': 'anthropic/claude-3-haiku',
  'anthropic:claude-3.5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3-5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3.5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.5-haiku-20241022': 'anthropic/claude-3.5-haiku',
  'anthropic:claude-3-5-haiku-20241022': 'anthropic/claude-3.5-haiku',
  'anthropic:claude-3.7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-sonnet-4-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-opus-4-20250514': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4.1-20250805': 'anthropic/claude-opus-4.1',
  'anthropic:claude-sonnet-4.5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-haiku-4.5-20251001': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-opus-4.5-20251101': 'anthropic/claude-opus-4.5',
  'google-deepmind:gemini-pro': 'google-deepmind/gemini-1.0-pro',
  'google-deepmind:gemini-1.5-pro-001': 'google-deepmind/gemini-1.5-pro-may-2024',
  'google-deepmind:gemini-1.5-pro-002': 'google-deepmind/gemini-1.5-pro-sept-2024',
  'google-deepmind:gemini-1.5-flash-001': 'google-deepmind/gemini-1.5-flash-may-2024',
  'google-deepmind:gemini-1.5-flash-002': 'google-deepmind/gemini-1.5-flash-sep-2024',
  'google-deepmind:gemini-2.0-flash-001': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google-deepmind:gemini-2.5-pro-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'google-deepmind:gemini-2.5-pro-05-06': 'google-deepmind/gemini-2.5-pro-may-2025',
  'google-deepmind:gemini-2.5-pro-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-2.5-flash-lite-preview-06-17': 'google-deepmind/gemini-2.5-flash-lite-jun-2025',
  'deepseek:deepseek-v3': 'deepseek/deepseek-v3',
  'deepseek:deepseek-v3-0324': 'deepseek/deepseek-v3-mar-2025',
  'deepseek:deepseek-r1': 'deepseek/deepseek-r1',
  'deepseek:deepseek-r1-0528': 'deepseek/deepseek-r1-may-2025',
  'mistral-ai:mistral-large-2402': 'mistral-ai/mistral-large',
  'mistral-ai:mistral-large-2407': 'mistral-ai/mistral-large-2',
  'mistral-ai:mistral-large-2411': 'mistral-ai/mistral-large-2-nov-2024',
  'mistral-ai:mistral-large-3': 'mistral-ai/mistral-large-2512',
  'xai:grok-2-2024-08-13': 'xai/grok-2',
  'xai:grok-2-1212': 'xai/grok-2-dec-2024',
  'xai:grok-3': 'xai/grok-3',
  'xai:grok-4': 'xai/grok-4',
  'xai:grok-4.20-0309': 'xai/grok-4.20',
  'xai:grok-4.20-beta-1': 'xai/grok-4.20',
  'meta-ai:muse-ember-1.0': 'meta-ai/muse-ember',
  'bytedance:dola-seed-2.0-pro': 'bytedance/doubao-seed-2.0-pro',
  'amazon:amazon-nova-2-lite': 'amazon/nova-2-lite-v1',
  'nvidia:nvidia-nemotron-3.5-super-vl-120b-a12b': 'nvidia/nemotron-3.5-super-vl',
  'nvidia:nvidia-nemotron-3.5-lightning-30b-a3b': 'nvidia/nemotron-3.5-lightning',
  'alibaba-qwen:qwen3-coder-480b-a35b-instruct': 'alibaba-qwen/qwen3-coder-480b-a35b',
  'alibaba-qwen:qwen3-vl-235b-a22b-instruct': 'alibaba-qwen/qwen3-vl-235b-a22b',
  'cohere:command-a': 'cohere/command-a',
  'cohere:command-a-03-2025': 'cohere/command-a'
}

export interface ParsedLmArenaName {
  readonly baseName: string
  readonly elicitationMode: CompositeIndexPoint['elicitation_mode']
  readonly dateHint: string | null
  readonly isQuantizedOrVariant: boolean
}

const DATE_TOKEN_RE =
  /^(20\d{2}-\d{2}-\d{2}|20\d{6}|2[3-6](0[1-9]|1[0-2])|(0[1-9]|1[0-2])-20\d{2}|(0[1-9]|1[0-2])-\d{2}|(0[1-9]|1[0-2])\d{2}|00[1-9])$/
const QUANT_OR_CAP_RE = /^(nvfp4|fp8|fp4|int4|int8|bf16|32k|64k|128k|200k|1m)$/i
const MONTH_ABBR: readonly string[] = [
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

/**
 * Parses LMArena display names with trailing parenthetical metadata such as
 * `"GPT-6.3 Astra (Max)"`, `"Claude Opus 4.5 (High, 32K, 20251101)"`, or `"GPT-6.2 Sol (xHigh, Codex Harness)"`.
 */
export const parseLmArenaModelName = (rawName: string): ParsedLmArenaName => {
  const trimmed = rawName.trim()
  let baseName = trimmed
  let elicitationMode: CompositeIndexPoint['elicitation_mode'] = null
  let dateHint: string | null = null
  let isQuantizedOrVariant = false

  const parenMatch = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(trimmed)
  if (parenMatch) {
    const [, rawBase, rawInside] = parenMatch
    if (rawBase && rawInside) {
      const tokens = rawInside
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
      let consumedAny = false

      for (const tok of tokens) {
        const lower = tok.toLowerCase()
        if (lower.includes('harness')) {
          elicitationMode = 'agent_scaffold'
          consumedAny = true
        } else if (lower === 'max' || lower === 'xhigh') {
          if (elicitationMode !== 'agent_scaffold') elicitationMode = 'ttc_max'
          consumedAny = true
        } else if (lower === 'high' || /^(thinking|reasoning)\b/.test(lower)) {
          if (elicitationMode === null) elicitationMode = 'ttc_high'
          consumedAny = true
        } else if (lower === 'medium' || lower === 'med') {
          if (elicitationMode === null) elicitationMode = 'ttc_med'
          consumedAny = true
        } else if (lower === 'low' || lower === 'minimal') {
          if (elicitationMode === null) elicitationMode = 'ttc_low'
          consumedAny = true
        } else if (
          lower === 'instant' ||
          lower === 'non-thinking' ||
          lower === 'no thinking' ||
          lower === 'non-reasoning'
        ) {
          if (elicitationMode === null) elicitationMode = 'zero_shot'
          consumedAny = true
        } else if (DATE_TOKEN_RE.test(tok)) {
          dateHint = tok
          consumedAny = true
        } else if (QUANT_OR_CAP_RE.test(tok)) {
          isQuantizedOrVariant = true
          consumedAny = true
        }
      }

      if (consumedAny) {
        baseName = rawBase.trim()
      }
    }
  }

  return { baseName, elicitationMode, dateHint, isQuantizedOrVariant }
}

/**
 * Selects the latest snapshot date available in each calendar quarter (`YYYY-Q[1-4]`),
 * automatically capturing the latest publish date alongside longitudinal quarterly drift.
 */
export const selectQuarterlyDates = (dates: readonly string[]): ReadonlySet<string> => {
  const bestByQuarter = new Map<string, string>()
  for (const d of dates) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue
    const year = d.slice(0, 4)
    const month = Number(d.slice(5, 7))
    const q = Math.ceil(month / 3)
    const qKey = `${year}-Q${q}`
    const prev = bestByQuarter.get(qKey)
    if (!prev || d > prev) bestByQuarter.set(qKey, d)
  }
  return new Set(bestByQuarter.values())
}

const normalizeCompact = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '')

const normalizeStripped = (value: string): string =>
  normalizeCompact(value.replace(/[-\s](instruct|chat|preview|turbo|it|fp8|bf16|v1|hf|exp|beta)$/i, ''))

interface CanonicalLookupIndex {
  readonly allIds: ReadonlySet<string>
  readonly byOrgCompact: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  readonly byOrgStripped: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  readonly byGlobalCompact: ReadonlyMap<string, string | null>
}

const buildCanonicalIndex = (
  tier1Rows: readonly Readonly<Record<string, unknown>>[],
  tier2Rows: readonly Readonly<Record<string, unknown>>[]
): CanonicalLookupIndex => {
  const allIds = new Set<string>()
  const byOrgCompact = new Map<string, Map<string, string | null>>()
  const byOrgStripped = new Map<string, Map<string, string | null>>()
  const byGlobalCompact = new Map<string, string | null>()

  const add = (id: string, orgId: string, displayName: string | null): void => {
    allIds.add(id)
    const leaf = id.includes('/') ? (id.split('/')[1] ?? id) : id
    const keys = displayName ? [leaf, displayName] : [leaf]

    let cMap = byOrgCompact.get(orgId)
    if (!cMap) {
      cMap = new Map()
      byOrgCompact.set(orgId, cMap)
    }
    let sMap = byOrgStripped.get(orgId)
    if (!sMap) {
      sMap = new Map()
      byOrgStripped.set(orgId, sMap)
    }

    for (const k of keys) {
      const cKey = normalizeCompact(k)
      if (!cMap.has(cKey)) cMap.set(cKey, id)
      else if (cMap.get(cKey) !== id) cMap.set(cKey, null)

      const sKey = normalizeStripped(k)
      if (!sMap.has(sKey)) sMap.set(sKey, id)
      else if (sMap.get(sKey) !== id) sMap.set(sKey, null)

      if (!byGlobalCompact.has(cKey)) byGlobalCompact.set(cKey, id)
      else if (byGlobalCompact.get(cKey) !== id) byGlobalCompact.set(cKey, null)
    }
  }

  for (const r of [...tier1Rows, ...tier2Rows]) {
    if (typeof r.id === 'string' && typeof r.org_id === 'string') {
      add(r.id, r.org_id, typeof r.name === 'string' ? r.name : null)
    }
  }

  return { allIds, byOrgCompact, byOrgStripped, byGlobalCompact }
}

const resolveAgainstOrg = (index: CanonicalLookupIndex, orgId: string, candidate: string): string | null => {
  for (const variant of expandDateVariants(candidate)) {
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

const expandLmArenaDatedCandidates = (baseName: string, dateHint: string): readonly string[] => {
  const out = new Set<string>([sanitizeModelSlug(`${baseName}-${dateHint}`)])
  const yyyymmdd = /^20\d{2}(\d{4})$/.exec(dateHint)
  if (yyyymmdd?.[1]) {
    out.add(sanitizeModelSlug(`${baseName}-${yyyymmdd[1]}`))
  }
  const mmYyyy = /^(0[1-9]|1[0-2])-(20\d{2})$/.exec(dateHint)
  if (mmYyyy?.[1] && mmYyyy[2]) {
    const mon = MONTH_ABBR[Number(mmYyyy[1]) - 1]
    if (mon) {
      out.add(sanitizeModelSlug(`${baseName}-${mon}-${mmYyyy[2]}`))
      const noPreview = baseName.replace(/[-\s]+preview$/i, '').trim()
      if (noPreview !== baseName) {
        out.add(sanitizeModelSlug(`${noPreview}-${mon}-${mmYyyy[2]}`))
      }
    }
  }
  return Array.from(out)
}

const reconcileLmArenaModel = (params: {
  readonly ctx: SyncContext
  readonly index: CanonicalLookupIndex
  readonly inRunCache: ReadonlyMap<string, string>
  readonly rawModelName: string
  readonly rawOrg: string | null
  readonly parsed: ParsedLmArenaName
}): string | null => {
  const { ctx, index, inRunCache, rawModelName, rawOrg, parsed } = params
  const mappedOrg = rawOrg ? (LMARENA_ORG_TO_CANONICAL[rawOrg.trim().toLowerCase()] ?? null) : null
  const baseSlug = sanitizeModelSlug(parsed.baseName)
  const datedCandidates = parsed.dateHint ? expandLmArenaDatedCandidates(parsed.baseName, parsed.dateHint) : []

  // 1. In-run consistency cache (guarantees Run 1 === Run 2 exact idempotency)
  const cacheKey = `${mappedOrg ?? '_'}::${rawModelName.toLowerCase()}`
  const cached = inRunCache.get(cacheKey)
  if (cached) return cached

  // 2. Exact existing LMArena alias for rawModelName
  const existingLm = ctx.aliases.lookup('model', 'lmarena', rawModelName)
  if (existingLm.resolved && index.allIds.has(existingLm.canonicalId)) return existingLm.canonicalId

  // 3. Dated checkpoint resolution first (anchors -> cross-provider aliases -> same-org)
  if (datedCandidates.length > 0) {
    if (mappedOrg) {
      for (const s of datedCandidates) {
        const anchor = STATIC_LMARENA_ANCHORS[`${mappedOrg}:${s}`]
        if (anchor && index.allIds.has(anchor)) return anchor
      }
    }
    for (const cand of datedCandidates) {
      for (const provider of ['epoch-models', 'epoch-benchmarks', 'openrouter', 'models-dev', 'litellm-prices']) {
        const hit = ctx.aliases.lookup('model', provider, cand)
        if (hit.resolved && index.allIds.has(hit.canonicalId)) return hit.canonicalId
      }
    }
    if (mappedOrg) {
      for (const datedCand of datedCandidates) {
        const dHit = resolveAgainstOrg(index, mappedOrg, datedCand)
        if (dHit) return dHit
      }
    }
  }

  // 4. Undated base resolution (anchors -> cross-provider aliases -> same-org -> unambiguous global)
  if (mappedOrg) {
    const anchor = STATIC_LMARENA_ANCHORS[`${mappedOrg}:${baseSlug}`]
    if (anchor && index.allIds.has(anchor)) return anchor
  }

  for (const cand of [rawModelName, parsed.baseName]) {
    for (const provider of ['epoch-models', 'epoch-benchmarks', 'openrouter', 'models-dev', 'litellm-prices']) {
      const hit = ctx.aliases.lookup('model', provider, cand)
      if (hit.resolved && index.allIds.has(hit.canonicalId)) return hit.canonicalId
    }
  }

  if (mappedOrg) {
    const bHit = resolveAgainstOrg(index, mappedOrg, parsed.baseName)
    if (bHit) return bHit
  }

  const gHit = index.byGlobalCompact.get(normalizeCompact(parsed.baseName))
  if (typeof gHit === 'string') return gHit

  return null
}

const toFiniteNumber = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'bigint') return Number(v)
  return null
}

const round2 = (v: number): number => Math.round(v * 100) / 100

interface RawParquetRow {
  readonly model_name?: unknown
  readonly organization?: unknown
  readonly rating?: unknown
  readonly rating_lower?: unknown
  readonly rating_upper?: unknown
  readonly vote_count?: unknown
  readonly category?: unknown
  readonly leaderboard_publish_date?: unknown
}

export interface LmArenaAdapterOptions {
  readonly baseUrl?: string
  readonly suites?: readonly LmArenaSuiteSpec[]
}

export const createLmArenaAdapter = (options: LmArenaAdapterOptions = {}): SyncAdapter => {
  const baseUrl = options.baseUrl ?? LMARENA_HF_BASE_URL
  const suites = options.suites ?? LMARENA_DEFAULT_SUITES

  return {
    id: 'lmarena',
    providerId: 'lmarena',
    description:
      'LMArena (Chatbot Arena) Historical Leaderboard (CC BY 4.0 Parquet): quarterly & latest Elo ratings with 95% CIs, vote counts, and style-control bias across Text, Coding, Vision & WebDev',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const index = buildCanonicalIndex(tier1Rows, tier2Rows)
      const releaseDateByModel = new Map<string, string>()
      for (const r of [...tier1Rows, ...tier2Rows]) {
        if (
          typeof r.id === 'string' &&
          typeof r.release_date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(r.release_date)
        ) {
          releaseDateByModel.set(r.id, r.release_date)
        }
      }

      const sources: PrimarySource[] = []
      const composites: CompositeIndexPoint[] = []
      const newAliases: EntityAlias[] = []

      const seenPointIds = new Set<string>()
      const emittedAliases = new Set<string>()
      const inRunCache = new Map<string, string>()

      interface SuiteCandidate {
        readonly sourceId: string
        readonly indexId: LmArenaIndexId
        readonly observedAt: string
        readonly rawModelName: string
        readonly rawOrg: string | null
        readonly parsed: ParsedLmArenaName
        readonly rating: number
        readonly ciLow: number | null
        readonly ciHigh: number | null
        readonly voteCount: number | null
      }

      const suiteBatches: SuiteCandidate[][] = []
      // Pre-pass map: if LMArena backfills or fixes `organization` in a later snapshot/suite,
      // apply that canonical org consistently to earlier blank-org rows so Run 1 === Run 2 exactly.
      const bestMappedOrgByRawName = new Map<string, string>()

      for (const suite of suites) {
        const url = `${baseUrl}/${suite.path}`
        const res = await ctx.http.fetch({
          providerId: 'lmarena',
          url,
          slug: `lmarena-${suite.suiteKey}`,
          extension: 'parquet',
          timeoutMs: 120_000,
          signal: ctx.signal
        })

        const ab = new ArrayBuffer(res.bytes.byteLength)
        new Uint8Array(ab).set(res.bytes)
        const rows = (await parquetReadObjects({
          file: ab,
          columns: [
            'model_name',
            'organization',
            'rating',
            'rating_lower',
            'rating_upper',
            'vote_count',
            'category',
            'leaderboard_publish_date'
          ]
        })) as RawParquetRow[]

        const targetCategories = new Set(Object.keys(suite.categoryToIndex))
        const allDates: string[] = []
        for (const r of rows) {
          const cat = typeof r.category === 'string' ? r.category : ''
          if (!targetCategories.has(cat)) continue
          const d = typeof r.leaderboard_publish_date === 'string' ? r.leaderboard_publish_date.slice(0, 10) : ''
          if (d.length === 10) allDates.push(d)
        }

        const selectedDates = selectQuarterlyDates(allDates)
        const latestDate = Array.from(selectedDates).sort().at(-1) ?? res.fetchedAt.slice(0, 10)
        const sourceId = sanitizeSlug(`src-lmarena-${suite.suiteKey}-${latestDate}`, 100)

        sources.push({
          source_id: sourceId,
          source_kind: 'dataset',
          title: `${suite.title} (through ${latestDate})`,
          authors_or_org: 'LMArena / LMSYS Org',
          published_at: latestDate,
          captured_at: res.fetchedAt,
          canonical_url: url,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })

        const candidates: SuiteCandidate[] = []

        for (const r of rows) {
          const cat = typeof r.category === 'string' ? r.category : ''
          const indexId = suite.categoryToIndex[cat]
          if (!indexId) continue

          const observedAt =
            typeof r.leaderboard_publish_date === 'string' ? r.leaderboard_publish_date.slice(0, 10) : ''
          if (!selectedDates.has(observedAt)) continue

          const rawModelName = typeof r.model_name === 'string' ? r.model_name.trim() : ''
          const rating = toFiniteNumber(r.rating)
          if (rawModelName.length === 0 || rating === null) continue

          const ciLow = toFiniteNumber(r.rating_lower)
          const ciHigh = toFiniteNumber(r.rating_upper)
          const rawVotes = toFiniteNumber(r.vote_count)
          const voteCount = rawVotes !== null && rawVotes >= 0 ? Math.trunc(rawVotes) : null
          const rawOrg = typeof r.organization === 'string' && r.organization.trim().length > 0 ? r.organization : null
          const parsed = parseLmArenaModelName(rawModelName)

          if (rawOrg && LMARENA_ORG_TO_CANONICAL[rawOrg.trim().toLowerCase()]) {
            bestMappedOrgByRawName.set(rawModelName.toLowerCase(), rawOrg)
          }

          candidates.push({
            sourceId,
            indexId,
            observedAt,
            rawModelName,
            rawOrg,
            parsed,
            rating,
            ciLow,
            ciHigh,
            voteCount
          })
        }

        // Deterministic sort: chronological, index, non-quantized base first, highest vote count first
        candidates.sort((a, b) => {
          if (a.observedAt !== b.observedAt) return a.observedAt.localeCompare(b.observedAt)
          if (a.indexId !== b.indexId) return a.indexId.localeCompare(b.indexId)
          if (a.parsed.isQuantizedOrVariant !== b.parsed.isQuantizedOrVariant) {
            return Number(a.parsed.isQuantizedOrVariant) - Number(b.parsed.isQuantizedOrVariant)
          }
          const va = a.voteCount ?? -1
          const vb = b.voteCount ?? -1
          if (va !== vb) return vb - va
          return a.rawModelName.localeCompare(b.rawModelName)
        })

        suiteBatches.push(candidates)
      }

      for (const candidates of suiteBatches) {
        for (const c of candidates) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const effectiveOrg =
            c.rawOrg && LMARENA_ORG_TO_CANONICAL[c.rawOrg.trim().toLowerCase()]
              ? c.rawOrg
              : (bestMappedOrgByRawName.get(c.rawModelName.toLowerCase()) ?? c.rawOrg)

          // Skip distinct earlier preview releases (e.g. Nov 2024 qwq-32b-preview) that must not alias onto later GA models
          if (/^qwq-32b-preview$/i.test(c.rawModelName.trim())) {
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const canonicalModelId = reconcileLmArenaModel({
            ctx,
            index,
            inRunCache,
            rawModelName: c.rawModelName,
            rawOrg: effectiveOrg,
            parsed: c.parsed
          })
          if (!canonicalModelId) {
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const modelRel = releaseDateByModel.get(canonicalModelId)
          if (modelRel) {
            const deltaDays =
              (Date.parse(`${c.observedAt}T00:00:00Z`) - Date.parse(`${modelRel}T00:00:00Z`)) / 86_400_000
            if (deltaDays < -45) {
              ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
              continue
            }
          }

          const mappedOrg = effectiveOrg ? (LMARENA_ORG_TO_CANONICAL[effectiveOrg.trim().toLowerCase()] ?? null) : null
          const cacheKey = `${mappedOrg ?? '_'}::${c.rawModelName.toLowerCase()}`
          if (!inRunCache.has(cacheKey)) inRunCache.set(cacheKey, canonicalModelId)

          const effortSuffix = c.parsed.elicitationMode ? `-${c.parsed.elicitationMode.replace(/_/g, '-')}` : ''
          const pointId = sanitizeSlug(
            `lma-${INDEX_SHORT_CODE[c.indexId]}-${canonicalModelId.replace('/', '-')}${effortSuffix}-${c.observedAt}`,
            118
          )
          if (seenPointIds.has(pointId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenPointIds.add(pointId)

          composites.push({
            point_id: pointId,
            model_id: canonicalModelId,
            index_id: c.indexId,
            index_version: `lmarena-${c.observedAt}`,
            value: round2(c.rating),
            ci_low: c.ciLow !== null ? round2(c.ciLow) : null,
            ci_high: c.ciHigh !== null ? round2(c.ciHigh) : null,
            vote_count: c.voteCount,
            elicitation_mode: c.parsed.elicitationMode,
            observed_at: c.observedAt,
            source_id: c.sourceId
          })

          // Emit lmarena alias for the raw Arena model name
          const aliasKeyLower = c.rawModelName.toLowerCase()
          if (!emittedAliases.has(aliasKeyLower)) {
            const existing = ctx.aliases.lookup('model', 'lmarena', c.rawModelName)
            const isExact =
              existing.resolved &&
              (existing.matchKind === 'alias_exact' || existing.matchKind === 'alias_case_insensitive')
            if (!isExact) {
              emittedAliases.add(aliasKeyLower)
              newAliases.push({
                canonical_id: canonicalModelId,
                entity_type: 'model',
                provider_id: 'lmarena',
                external_id: c.rawModelName
              })
            }
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['lmarena'],
        searchQueryExact: `GET ${baseUrl}/{text,text_style_control,vision,webdev}/full-*.parquet | quarterly + latest snapshots`,
        tables: {
          sources,
          aliases: newAliases,
          composites
        }
      }
    }
  }
}

export const lmarenaAdapter: SyncAdapter = createLmArenaAdapter()
