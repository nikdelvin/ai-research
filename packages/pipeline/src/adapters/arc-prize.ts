import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const ARC_PRIZE_BASE_URL = 'https://arcprize.org/media/data/leaderboard'

export interface ArcPrizeSuiteSpec {
  readonly majorVersion: 'v1' | 'v2' | 'v3'
  readonly benchmarkId: string
  readonly defaultVersionTag: string
  readonly privateVersionTag: string
  readonly title: string
  readonly url: string
}

export const ARC_PRIZE_DEFAULT_SUITES: readonly ArcPrizeSuiteSpec[] = [
  {
    majorVersion: 'v1',
    benchmarkId: 'bench/arc-agi-1',
    defaultVersionTag: 'semi-private-v1',
    privateVersionTag: 'private-v1',
    title: 'ARC Prize ARC-AGI-1 Leaderboard Pre-Joined JSON (v1)',
    url: `${ARC_PRIZE_BASE_URL}/v1.json`
  },
  {
    majorVersion: 'v2',
    benchmarkId: 'bench/arc-agi-2',
    defaultVersionTag: 'semi-private-v2',
    privateVersionTag: 'private-v2',
    title: 'ARC Prize ARC-AGI-2 Leaderboard Pre-Joined JSON (v2)',
    url: `${ARC_PRIZE_BASE_URL}/v2.json`
  },
  {
    majorVersion: 'v3',
    benchmarkId: 'bench/arc-agi-3',
    defaultVersionTag: 'semi-private-v3',
    privateVersionTag: 'private-v3',
    title: 'ARC Prize ARC-AGI-3 Leaderboard Pre-Joined JSON (v3)',
    url: `${ARC_PRIZE_BASE_URL}/v3.json`
  }
]

export const ARC_PRIZE_ORG_TO_CANONICAL: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  'google deepmind': 'google-deepmind',
  meta: 'meta-ai',
  'meta ai': 'meta-ai',
  deepseek: 'deepseek',
  alibaba: 'alibaba-qwen',
  qwen: 'alibaba-qwen',
  xai: 'xai',
  mistral: 'mistral-ai',
  'mistral ai': 'mistral-ai',
  'moonshot ai': 'moonshot-ai',
  moonshot: 'moonshot-ai',
  'z.ai': 'zhipu-ai',
  'z-ai': 'zhipu-ai',
  zhipu: 'zhipu-ai',
  minimax: 'minimax',
  nvidia: 'nvidia',
  amazon: 'amazon',
  'thinking machines': 'thinking-machines',
  'thinking machines lab': 'thinking-machines',
  reflection: 'other-industry',
  inception: 'other-industry',
  'dots studio': 'other-industry'
}

const STATIC_ARC_ANCHORS: Readonly<Record<string, string>> = {
  'openai:gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'openai:gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-mini': 'openai/gpt-4o-mini',
  'openai:gpt-4o-mini-2024-07-18': 'openai/gpt-4o-mini',
  'openai:gpt-4.1': 'openai/gpt-4.1',
  'openai:gpt-4.1-mini': 'openai/gpt-4.1-mini',
  'openai:gpt-4.1-nano': 'openai/gpt-4.1-nano',
  'openai:gpt-4.5': 'openai/gpt-4.5',
  'openai:o1-preview': 'openai/o1-preview',
  'openai:o1-mini': 'openai/o1-mini',
  'openai:o1': 'openai/o1',
  'openai:o1-pro': 'openai/o1-pro',
  'openai:o3-mini': 'openai/o3-mini',
  'openai:o3': 'openai/o3',
  'openai:o3-pro': 'openai/o3-pro',
  'openai:o4-mini': 'openai/o4-mini',
  'openai:gpt-5': 'openai/gpt-5',
  'openai:gpt-5-mini': 'openai/gpt-5-mini',
  'openai:gpt-5-nano': 'openai/gpt-5-nano',
  'openai:gpt-5-pro': 'openai/gpt-5-pro',
  'openai:gpt-5.1': 'openai/gpt-5.1',
  'openai:gpt-5.2': 'openai/gpt-5.2',
  'openai:gpt-5.2-pro': 'openai/gpt-5.2-pro',
  'openai:gpt-5.4': 'openai/gpt-5.4',
  'openai:gpt-5.4-mini': 'openai/gpt-5.4-mini',
  'openai:gpt-5.4-nano': 'openai/gpt-5.4-nano',
  'openai:gpt-5.4-pro': 'openai/gpt-5.4-pro',
  'openai:gpt-5.5': 'openai/gpt-5.5',
  'openai:gpt-5.5-pro': 'openai/gpt-5.5-pro',
  'openai:gpt-5.6-sol': 'openai/gpt-5.6-sol',
  'openai:gpt-5.6-terra': 'openai/gpt-5.6-terra',
  'openai:gpt-5.6-luna': 'openai/gpt-5.6-luna',
  'openai:gpt-5.6-luna-2026-07-30': 'openai/gpt-5.6-luna',
  'openai:gpt-6-astra': 'openai/gpt-6-astra',
  'openai:gpt-6-luna': 'openai/gpt-6-luna',
  'openai:gpt-6-sol': 'openai/gpt-6-sol',
  'openai:gpt-6.1-sol': 'openai/gpt-6.1-sol',
  'openai:gpt-6.2-astra': 'openai/gpt-6.2-astra',
  'openai:gpt-6.2-sol': 'openai/gpt-6.2-sol',
  'openai:gpt-6.3-astra': 'openai/gpt-6.3-astra',
  'anthropic:claude-sonnet-3.7': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'anthropic:claude-opus-4': 'anthropic/claude-opus-4',
  'anthropic:claude-haiku-4.5': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-sonnet-4.5': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-opus-4.5': 'anthropic/claude-opus-4.5',
  'anthropic:claude-sonnet-4.6': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-opus-4.6': 'anthropic/claude-opus-4.6',
  'anthropic:claude-opus-4.7': 'anthropic/claude-opus-4.7',
  'anthropic:claude-opus-4.8': 'anthropic/claude-opus-4.8',
  'anthropic:claude-opus-5': 'anthropic/claude-opus-5',
  'anthropic:claude-fable-5': 'anthropic/claude-fable-5',
  'anthropic:claude-fable-5.1': 'anthropic/claude-fable-5.1',
  'anthropic:claude-fable-5.2': 'anthropic/claude-fable-5.2',
  'anthropic:claude-opus-5.5': 'anthropic/claude-opus-5.5',
  'anthropic:claude-sonnet-5.5': 'anthropic/claude-sonnet-5.5',
  'anthropic:claude-haiku-5.5': 'anthropic/claude-haiku-5.5',
  'anthropic:claude-opus-5.6': 'anthropic/claude-opus-5.6',
  'anthropic:claude-sonnet-5.6': 'anthropic/claude-sonnet-5.6',
  'google-deepmind:gemini-1.5-pro': 'google-deepmind/gemini-1.5-pro',
  'google-deepmind:gemini-2.0-flash': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-3-deep-think': 'google-deepmind/gemini-3-deep-think',
  'google-deepmind:gemini-3-flash': 'google-deepmind/gemini-3-flash',
  'google-deepmind:gemini-3-pro': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3.1-pro': 'google-deepmind/gemini-3.1-pro',
  'google-deepmind:gemini-3.5-flash': 'google-deepmind/gemini-3.5-flash',
  'google-deepmind:gemini-3.5-flash-lite': 'google-deepmind/gemini-3.5-flash-lite',
  'google-deepmind:gemini-3.6-flash': 'google-deepmind/gemini-3.6-flash',
  'google-deepmind:gemini-3.7-flash': 'google-deepmind/gemini-3.7-flash',
  'google-deepmind:gemini-3.8-flash': 'google-deepmind/gemini-3.8-flash',
  'google-deepmind:gemini-4-argon': 'google-deepmind/gemini-4-argon',
  'google-deepmind:gemini-4-carbon': 'google-deepmind/gemini-4-carbon',
  'google-deepmind:gemini-4-hydrogen': 'google-deepmind/gemini-4-hydrogen',
  'google-deepmind:gemini-4-neon': 'google-deepmind/gemini-4-neon',
  'deepseek:deepseek-r1': 'deepseek/deepseek-r1',
  'deepseek:deepseek-r1-0528-openrouter': 'deepseek/deepseek-r1-may-2025',
  'deepseek:deepseek-v3.2': 'deepseek/deepseek-v3.2',
  'deepseek:deepseek-v4-flash-0731': 'deepseek/deepseek-v4-flash-0731',
  'deepseek:deepseek-v4-pro-0813': 'deepseek/deepseek-v4-pro-0813',
  'deepseek:deepseek-v4.1-flash': 'deepseek/deepseek-v4.1-flash',
  'deepseek:deepseek-v4.1-flash-1017': 'deepseek/deepseek-v4.1-flash-1017',
  'deepseek:deepseek-v4.1-flash-1214': 'deepseek/deepseek-v4.1-flash-1214',
  'alibaba-qwen:qwen3-235b-a22b-instruct': 'alibaba-qwen/qwen3-235b-a22b-jul-2025',
  'alibaba-qwen:qwen3.8-27b': 'alibaba-qwen/qwen-3.8-27b',
  'meta-ai:llama-4-maverick': 'meta-ai/llama-4-maverick',
  'meta-ai:llama-4-scout': 'meta-ai/llama-4-scout',
  'meta-ai:muse-spark-open': 'meta-ai/muse-spark-open',
  'xai:grok-3': 'xai/grok-3',
  'xai:grok-3-mini': 'xai/grok-3-mini',
  'xai:grok-4': 'xai/grok-4',
  'xai:grok-4-fast': 'xai/grok-4-fast',
  'xai:grok-4-fast-reasoning': 'xai/grok-4-fast',
  'xai:grok-4.20': 'xai/grok-4.20',
  'xai:grok-4.5': 'xai/grok-4.5',
  'xai:grok-4.6': 'xai/grok-4.6',
  'xai:grok-4.7': 'xai/grok-4.7',
  'moonshot-ai:kimi-k2.5': 'moonshot-ai/kimi-k2.5',
  'moonshot-ai:kimi-k3': 'moonshot-ai/kimi-k3',
  'zhipu-ai:glm-5': 'zhipu-ai/glm-5',
  'zhipu-ai:glm-5.2': 'zhipu-ai/glm-5.2',
  'zhipu-ai:glm-5.3-flash': 'zhipu-ai/glm-5.3-flash',
  'minimax:minimax-m2.5': 'minimax/minimax-m2.5',
  'mistral-ai:magistral-small': 'mistral-ai/magistral-small-1.0',
  'amazon:amazon-ergo-1.0': 'amazon/amazon-ergo',
  'nvidia:nemotron-3.5-super-vl': 'nvidia/nemotron-3.5-super-vl',
  'thinking-machines:inkling': 'thinking-machines/inkling',
  'thinking-machines:inkling-small': 'thinking-machines/inkling-small',
  'thinking-machines:inkling-2-mini': 'thinking-machines/inkling-2-mini',
  'thinking-machines:inkling-2-small': 'thinking-machines/inkling-2-small',
  'other-industry:beam-1.0': 'other-industry/beam-1.0'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const SUPERSCRIPT_RE = /[¹²³⁴⁵⁶⁷⁸⁹⁰]+/g

export interface RawArcPrizeEvaluation {
  readonly datasetId?: string
  readonly datasetDisplayName?: string
  readonly modelId?: string
  readonly modelDisplayName?: string
  readonly modelType?: string | null
  readonly modelGroup?: string | null
  readonly modelReleaseDate?: string | null
  readonly providerId?: string | null
  readonly providerDisplayName?: string | null
  readonly score?: number | string | null
  readonly costPerTask?: number | string | null
  readonly cost?: number | string | null
  readonly display?: boolean | null
}

export interface RawArcPrizePayload {
  readonly version?: string
  readonly generatedAt?: string
  readonly evaluations?: readonly RawArcPrizeEvaluation[]
}

export interface ParsedArcConfig {
  readonly baseName: string
  readonly isProviderAdapter: boolean
  readonly harnessName: string
  readonly harnessVersion: string | null
  readonly elicitationMode: EvalObservation['elicitation_mode']
  readonly reasoningEffort: EvalObservation['reasoning_effort']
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

const inferOrgFromArcModelName = (baseName: string): string | null => {
  const lower = baseName.trim().toLowerCase()
  if (lower.startsWith('claude')) return 'anthropic'
  if (/^(gpt-|o1\b|o3\b|o4\b|codex)/.test(lower)) return 'openai'
  if (lower.startsWith('gemini')) return 'google-deepmind'
  if (lower.startsWith('deepseek')) return 'deepseek'
  if (lower.startsWith('qwen')) return 'alibaba-qwen'
  if (lower.startsWith('grok')) return 'xai'
  if (lower.startsWith('llama') || lower.startsWith('muse ')) return 'meta-ai'
  if (lower.startsWith('kimi')) return 'moonshot-ai'
  if (lower.startsWith('glm')) return 'zhipu-ai'
  if (lower.startsWith('minimax')) return 'minimax'
  if (lower.startsWith('magistral') || lower.startsWith('mistral')) return 'mistral-ai'
  if (lower.startsWith('amazon')) return 'amazon'
  if (lower.startsWith('nemotron')) return 'nvidia'
  if (lower.startsWith('inkling')) return 'thinking-machines'
  if (lower.startsWith('beam ')) return 'other-industry'
  return null
}

export const parseArcModelConfig = (row: RawArcPrizeEvaluation, majorVersion: 'v1' | 'v2' | 'v3'): ParsedArcConfig => {
  const rawDisplay = (row.modelDisplayName ?? '').replace(SUPERSCRIPT_RE, '').trim()
  const rawId = (row.modelId ?? '').trim()
  const modelType = (row.modelType ?? '').trim()
  const isProviderAdapter =
    majorVersion === 'v3' &&
    (rawId.toLowerCase().endsWith('-provider-adapter') || /\bprovider\s+adapter\b/i.test(rawDisplay))

  // Collect parenthetical tokens
  const parenTokens: string[] = []
  const parenMatches = rawDisplay.matchAll(/\(([^)]+)\)/g)
  for (const m of parenMatches) {
    if (!m[1]) continue
    for (const part of m[1].split(',')) {
      const cleaned = part.trim()
      if (cleaned.length > 0) parenTokens.push(cleaned)
    }
  }

  let reasoningEffort: EvalObservation['reasoning_effort'] = null
  const versionTags: string[] = []
  let sawThinkingToken = false
  let sawFastVariant = false

  for (const tok of parenTokens) {
    const lower = tok.toLowerCase()
    if (lower === 'none' || lower === 'no thinking') {
      reasoningEffort = 'none'
    } else if (lower === 'minimal') {
      reasoningEffort = 'low'
      versionTags.push('effort-minimal')
    } else if (lower === 'low') {
      reasoningEffort = 'low'
    } else if (lower === 'medium') {
      reasoningEffort = 'medium'
    } else if (lower === 'high') {
      reasoningEffort = 'high'
    } else if (lower === 'xhigh' || lower === 'extra high') {
      reasoningEffort = 'xhigh'
    } else if (lower === 'max') {
      reasoningEffort = 'max'
    } else if (/^120k$/i.test(lower)) {
      versionTags.push('ctx-120k')
    } else if (/^(?:thinking\s+)?(\d+)k$/i.test(lower)) {
      const km = lower.match(/(\d+)k/)
      const kNum = km?.[1] ? Number(km[1]) : 0
      sawThinkingToken = true
      versionTags.push(`thinking-${kNum}k`)
      if (reasoningEffort === null) {
        if (kNum <= 8) reasoningEffort = 'low'
        else if (kNum <= 16) reasoningEffort = 'medium'
        else if (kNum <= 32) reasoningEffort = 'high'
        else reasoningEffort = 'max'
      }
    } else if (
      lower === 'thinking' ||
      lower === 'reasoning' ||
      lower === 'beta reasoning' ||
      lower === 'fast reasoning'
    ) {
      sawThinkingToken = true
      if (lower === 'fast reasoning') sawFastVariant = true
    } else if (/^\d{2}\/\d{2}$/.test(lower) || /^\d{1,2}\/\d{2}$/.test(lower)) {
      // Checkpoint month/day tag (e.g. 05/28, 25/07, 2/26) - preserve in harnessVersion for disambiguation
      versionTags.push(`rev-${lower.replace('/', '-')}`)
    }
  }

  // Fallback effort detection from modelId suffix if display didn't include one
  if (reasoningEffort === null) {
    const idClean = rawId
      .toLowerCase()
      .replace(/-provider-adapter$/, '')
      .replace(/-\d{4}-\d{2}-\d{2}$/, '')
    if (/(?:-|_)(?:thinking-)?none$/.test(idClean)) reasoningEffort = 'none'
    else if (/(?:-|_)(?:thinking-)?minimal$/.test(idClean)) {
      reasoningEffort = 'low'
      if (!versionTags.includes('effort-minimal')) versionTags.push('effort-minimal')
    } else if (/(?:-|_)(?:thinking-)?low$/.test(idClean)) reasoningEffort = 'low'
    else if (/(?:-|_)(?:thinking-)?medium$/.test(idClean)) reasoningEffort = 'medium'
    else if (/(?:-|_)(?:thinking-)?xhigh$/.test(idClean)) reasoningEffort = 'xhigh'
    else if (/(?:-|_)(?:thinking-)?high$/.test(idClean)) reasoningEffort = 'high'
    else if (/(?:-|_)(?:thinking-)?max$/.test(idClean)) reasoningEffort = 'max'
  }

  if (modelType === 'CoT + Synthesis') {
    versionTags.push('cot-synthesis')
  }

  const strippedBase = rawDisplay
    .replace(/\s*-\s*Provider Adapter\b/gi, '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const baseName = sawFastVariant && !/\bfast\b/i.test(strippedBase) ? `${strippedBase} Fast` : strippedBase

  let harnessName: string
  if (majorVersion === 'v3') {
    harnessName = isProviderAdapter ? 'arc-agi-3-provider-adapter' : 'arc-agi-3-standard'
  } else if (modelType === 'Refinement') {
    harnessName = `arc-refinement-${sanitizeSlug(row.providerId ?? 'community', 40)}`
  } else {
    harnessName = 'arc-prize-standard'
  }

  let elicitationMode: EvalObservation['elicitation_mode']
  if (majorVersion === 'v3' || modelType === 'Refinement') {
    elicitationMode = 'agent_scaffold'
  } else if (
    modelType === 'Base LLM' ||
    (modelType === 'Diffusion' && (reasoningEffort === null || reasoningEffort === 'none'))
  ) {
    elicitationMode = 'zero_shot'
  } else if (reasoningEffort === 'max' || reasoningEffort === 'xhigh') {
    elicitationMode = 'ttc_max'
  } else if (reasoningEffort === 'high') {
    elicitationMode = 'ttc_high'
  } else if (reasoningEffort === 'medium') {
    elicitationMode = 'ttc_med'
  } else if (reasoningEffort === 'low') {
    elicitationMode = 'ttc_low'
  } else if (reasoningEffort === 'none') {
    elicitationMode = 'zero_shot'
  } else if (modelType === 'CoT' || modelType === 'CoT + Synthesis' || sawThinkingToken) {
    elicitationMode = 'cot'
  } else {
    elicitationMode = 'zero_shot'
  }

  return {
    baseName,
    isProviderAdapter,
    harnessName,
    harnessVersion: versionTags.length > 0 ? [...new Set(versionTags)].join('|') : null,
    elicitationMode,
    reasoningEffort
  }
}

export const reconcileArcModel = (params: {
  readonly baseName: string
  readonly rawModelId: string
  readonly providerId: string
  readonly modelType: string
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const baseName = params.baseName.trim()
  const rawId = params.rawModelId.trim()
  if (baseName.length === 0 && rawId.length === 0) return null

  // For Refinement rows (providerId = poetiq/johan_land/j_berman), infer org from baseName!
  const inferredOrg = inferOrgFromArcModelName(baseName)
  const mappedProvOrg = ARC_PRIZE_ORG_TO_CANONICAL[params.providerId.trim().toLowerCase()] ?? null
  const org = inferredOrg ?? mappedProvOrg
  if (!org) return null

  const baseSlug = sanitizeModelSlug(baseName)
  const rawIdSlug = sanitizeModelSlug(rawId)

  // Special dated checkpoint priority for GPT-4o (e.g. gpt-4o-2024-11-20 vs gpt-4o-2024-05-13)
  const probes: string[] = []
  const gpt4oDateMatch = rawIdSlug.match(/^(gpt-4o-\d{4}-\d{2}-\d{2})/)
  if (gpt4oDateMatch?.[1]) probes.push(gpt4oDateMatch[1])
  if (baseSlug.length > 0) probes.push(baseSlug)

  // 1. Static anchor table first (check exact rawIdSlug before baseSlug probes)
  if (rawIdSlug.length > 0) {
    const exactRawAnchor = STATIC_ARC_ANCHORS[`${org}:${rawIdSlug}`]
    if (exactRawAnchor && params.canonicalModels.has(exactRawAnchor)) {
      return exactRawAnchor
    }
  }
  for (const slug of probes) {
    const anchor = STATIC_ARC_ANCHORS[`${org}:${slug}`]
    if (anchor && params.canonicalModels.has(anchor)) {
      return anchor
    }
  }

  // 2. Existing alias lookups across arc-prize / openrouter / models-dev / lmarena / litellm-prices / epoch-models
  for (const provider of [
    'arc-prize',
    'openrouter',
    'models-dev',
    'lmarena',
    'terminal-bench',
    'litellm-prices',
    'epoch-models'
  ]) {
    for (const ext of [baseName, baseSlug, rawId]) {
      if (!ext) continue
      const hit = params.ctx.aliases.lookup('model', provider, ext)
      if (hit.resolved && hit.canonicalId && params.canonicalModels.has(hit.canonicalId)) {
        if (hit.canonicalId.startsWith(`${org}/`)) {
          return hit.canonicalId
        }
      }
    }
  }

  // 3. Direct org-scoped canonical ID lookup (with date variant expansion)
  const orgModels = params.modelsByOrg.get(org)
  if (orgModels) {
    for (const slug of probes) {
      for (const variant of expandDateVariants(slug)) {
        const fullId = `${org}/${variant}`
        if (orgModels.has(fullId)) return fullId
      }
      const fullId = `${org}/${slug}`
      if (orgModels.has(fullId)) return fullId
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

export interface ArcPrizeAdapterOptions {
  readonly suites?: readonly ArcPrizeSuiteSpec[]
}

export const createArcPrizeAdapter = (options: ArcPrizeAdapterOptions = {}): SyncAdapter => {
  const suites = options.suites ?? ARC_PRIZE_DEFAULT_SUITES

  return {
    id: 'arc-prize',
    providerId: 'arc-prize',
    description:
      'ARC Prize Leaderboards (ARC-AGI-1, ARC-AGI-2, and ARC-AGI-3): score + cost-per-task (v1/v2) and total suite cost across Standard vs. Provider Adapter harnesses (v3)',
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

      for (const suite of suites) {
        const res = await ctx.http.fetch({
          providerId: 'arc-prize',
          url: suite.url,
          slug: `arc-prize-${suite.majorVersion}`,
          extension: 'json',
          signal: ctx.signal
        })

        const payload = res.json<RawArcPrizePayload>()
        const generatedDateRaw = (payload.generatedAt ?? '').slice(0, 10)
        const observedDate = ISO_DATE_RE.test(generatedDateRaw) ? generatedDateRaw : res.fetchedAt.slice(0, 10)
        const sourceId = sanitizeSlug(`src-arc-prize-${suite.majorVersion}-${observedDate}`, 118)

        sources.push({
          source_id: sourceId,
          source_kind: 'dataset',
          title: `${suite.title} (${observedDate})`,
          authors_or_org: 'ARC Prize Foundation / François Chollet et al.',
          published_at: observedDate,
          captured_at: res.fetchedAt,
          canonical_url: suite.url,
          wayback_url: null,
          license_spdx: 'Public-Leaderboard-Attribution',
          storage_mode: 'structured_digest_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })

        for (const row of payload.evaluations ?? []) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          if (row.display === false) {
            ctx.prisma.recordExcluded('hidden_leaderboard_row', 1)
            continue
          }

          const providerId = (row.providerId ?? '').trim()
          const modelGroup = (row.modelGroup ?? '').trim()
          if (providerId.toLowerCase() === 'human' || modelGroup.toLowerCase() === 'human') {
            ctx.prisma.recordExcluded('human_baseline_row', 1)
            continue
          }

          const rawScore = parseFiniteNumber(row.score)
          if (rawScore === null || rawScore < 0 || rawScore > 1.0001) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const config = parseArcModelConfig(row, suite.majorVersion)
          const rawModelId = (row.modelId ?? '').trim()
          const modelType = (row.modelType ?? '').trim()

          const canonicalModelId = reconcileArcModel({
            baseName: config.baseName,
            rawModelId,
            providerId,
            modelType,
            ctx,
            canonicalModels,
            modelsByOrg
          })

          if (!canonicalModelId) {
            ctx.aliases.resolve('model', 'arc-prize', config.baseName || rawModelId)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const obsId = buildDeterministicObsId(`obs-arc-${suite.majorVersion}`, rawModelId || config.baseName)
          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenObsIds.add(obsId)

          const dsId = (row.datasetId ?? '').trim()
          const benchmarkVersion = dsId.toLowerCase().includes('private_eval')
            ? suite.privateVersionTag
            : suite.defaultVersionTag

          const costPerTaskRaw = parseFiniteNumber(row.costPerTask)
          const costTotalRaw = parseFiniteNumber(row.cost)
          const costPerTask = costPerTaskRaw !== null && costPerTaskRaw >= 0 ? round4(costPerTaskRaw) : null
          const costTotal = costTotalRaw !== null && costTotalRaw >= 0 ? round4(costTotalRaw) : null

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: suite.benchmarkId,
            benchmark_version: benchmarkVersion,
            score: clampPct(rawScore * 100),
            ci_low: null,
            ci_high: null,
            harness_name: config.harnessName,
            harness_version: config.harnessVersion,
            elicitation_mode: config.elicitationMode,
            reasoning_effort: config.reasoningEffort,
            inference_cost_usd_per_task: costPerTask,
            inference_cost_usd_total: costTotal,
            inference_tokens_per_task: null,
            source_type: 'independent',
            observed_at: observedDate,
            source_id: sourceId
          })

          // Emit unambiguous base-name alias (skip generic GPT-4o & dated DeepSeek R1 variants)
          if (
            config.baseName.length > 0 &&
            config.baseName.toLowerCase() !== 'gpt-4o' &&
            !(config.baseName.toLowerCase() === 'deepseek r1' && canonicalModelId !== 'deepseek/deepseek-r1')
          ) {
            const aliasKey = `model::arc-prize::${config.baseName}`
            if (!seenAliasKeys.has(aliasKey)) {
              seenAliasKeys.add(aliasKey)
              newAliases.push({
                canonical_id: canonicalModelId,
                entity_type: 'model',
                provider_id: 'arc-prize',
                external_id: config.baseName
              })
            }
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['arc-prize'],
        searchQueryExact: `GET ${suites.map((s) => s.url).join(', ')} | display=true non-human canonical models`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const arcPrizeAdapter: SyncAdapter = createArcPrizeAdapter()
