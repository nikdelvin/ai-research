import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const SWEBENCH_LEADERBOARDS_URL =
  'https://raw.githubusercontent.com/SWE-bench/swe-bench.github.io/master/data/leaderboards.json'

export interface SweBenchSplitSpec {
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly shortCode: string
  readonly introducedDate: string
}

export const SWEBENCH_SPLIT_MAP: Readonly<Record<string, SweBenchSplitSpec>> = {
  Verified: {
    benchmarkId: 'bench/swe-bench-verified',
    benchmarkVersion: 'verified',
    shortCode: 'ver',
    introducedDate: '2024-08-13'
  },
  Lite: {
    benchmarkId: 'bench/swe-bench-lite',
    benchmarkVersion: 'lite',
    shortCode: 'lite',
    introducedDate: '2024-04-02'
  },
  Test: {
    benchmarkId: 'bench/swe-bench-full',
    benchmarkVersion: 'test',
    shortCode: 'full',
    introducedDate: '2023-10-10'
  },
  Multimodal: {
    benchmarkId: 'bench/swe-bench-multimodal',
    benchmarkVersion: 'multimodal',
    shortCode: 'mm',
    introducedDate: '2024-10-08'
  },
  Multilingual: {
    benchmarkId: 'bench/swe-bench-multilingual',
    benchmarkVersion: 'multilingual',
    shortCode: 'ml',
    introducedDate: '2025-05-01'
  }
}

export const SWEBENCH_ORG_TO_CANONICAL: Readonly<Record<string, string>> = {
  anthropic: 'anthropic',
  openai: 'openai',
  'google deepmind': 'google-deepmind',
  google: 'google-deepmind',
  meta: 'meta-ai',
  deepseek: 'deepseek',
  qwen: 'alibaba-qwen',
  alibaba: 'alibaba-qwen',
  mistral: 'mistral-ai',
  'mistral ai': 'mistral-ai',
  'moonshot ai': 'moonshot-ai',
  moonshot: 'moonshot-ai',
  kimi: 'moonshot-ai',
  'z.ai': 'zhipu-ai',
  'z-ai': 'zhipu-ai',
  zhipu: 'zhipu-ai',
  minimax: 'minimax',
  bytedance: 'bytedance',
  amazon: 'amazon',
  xai: 'xai'
}

const STATIC_SWEBENCH_ANCHORS: Readonly<Record<string, string>> = {
  'anthropic:claude-2': 'anthropic/claude-2',
  'anthropic:claude-3-opus': 'anthropic/claude-3-opus',
  'anthropic:claude-3-opus-20240229': 'anthropic/claude-3-opus',
  'anthropic:claude-3-haiku-20240307': 'anthropic/claude-3-haiku',
  'anthropic:claude-3-5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3.5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'anthropic:claude-3-5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-sonnet-3.5': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-4-sonnet': 'anthropic/claude-4-sonnet',
  'anthropic:claude-4-sonnet-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-4-opus': 'anthropic/claude-opus-4',
  'anthropic:claude-4-opus-20250514': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4': 'anthropic/claude-opus-4',
  'anthropic:claude-4.5-sonnet': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4-5': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-4.5-opus': 'anthropic/claude-opus-4.5',
  'anthropic:claude-4-5-opus': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4-5': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4-5-20251101': 'anthropic/claude-opus-4.5',
  'anthropic:claude-4.5-haiku': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4.5',
  'anthropic:claude-4.6-opus': 'anthropic/claude-opus-4.6',
  'anthropic:claude-opus-4-6': 'anthropic/claude-opus-4.6',
  'openai:gpt-3.5': 'openai/gpt-3.5-turbo',
  'openai:gpt-4-0613': 'openai/gpt-4-jun-2023',
  'openai:gpt-4-1106': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-1106-preview': 'openai/gpt-4-turbo-nov-2023',
  'openai:gpt-4-0125': 'openai/gpt-4-turbo-jan-2024',
  'openai:gpt-4-0125-preview': 'openai/gpt-4-turbo-jan-2024',
  'openai:gpt-4o': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'openai:gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'openai:gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4o-20241120': 'openai/gpt-4o-nov-2024',
  'openai:gpt-4.1': 'openai/gpt-4.1',
  'openai:gpt-4.1-2025-04-14': 'openai/gpt-4.1',
  'openai:gpt-4.1-20250414': 'openai/gpt-4.1',
  'openai:gpt-4.1-mini': 'openai/gpt-4.1-mini',
  'openai:gpt-4.1-mini-20250414': 'openai/gpt-4.1-mini',
  'openai:o1-preview': 'openai/o1-preview',
  'openai:o3-mini': 'openai/o3-mini',
  'openai:o3-2025-04-16': 'openai/o3',
  'openai:o3-20250416': 'openai/o3',
  'openai:o3': 'openai/o3',
  'openai:o4-mini': 'openai/o4-mini',
  'openai:o4-mini-2025-04-16': 'openai/o4-mini',
  'openai:o4-mini-20250416': 'openai/o4-mini',
  'openai:gpt-5': 'openai/gpt-5',
  'openai:gpt-5-2025-08-07': 'openai/gpt-5',
  'openai:gpt-5-mini': 'openai/gpt-5-mini',
  'openai:gpt-5-mini-2025-08-07': 'openai/gpt-5-mini',
  'openai:gpt-5-nano': 'openai/gpt-5-nano',
  'openai:gpt-5-nano-2025-08-07': 'openai/gpt-5-nano',
  'openai:gpt-5.1': 'openai/gpt-5.1',
  'openai:gpt-5.1-2025-11-13': 'openai/gpt-5.1',
  'openai:gpt-5.1-codex': 'openai/gpt-5.1-codex',
  'openai:gpt-5.2': 'openai/gpt-5.2',
  'openai:gpt-5-2': 'openai/gpt-5.2',
  'openai:gpt-5.2-2025-12-11': 'openai/gpt-5.2',
  'openai:gpt-5.2-codex': 'openai/gpt-5.2-codex',
  'openai:gpt-5-2-codex': 'openai/gpt-5.2-codex',
  'openai:gpt-oss-120b': 'openai/gpt-oss-120b',
  'google-deepmind:gemini-2.0-flash': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-3-flash': 'google-deepmind/gemini-3-flash',
  'google-deepmind:gemini-3-flash-preview': 'google-deepmind/gemini-3-flash',
  'google-deepmind:gemini-3-pro': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3-pro-preview': 'google-deepmind/gemini-3-pro',
  'deepseek:deepseek-v3': 'deepseek/deepseek-v3',
  'deepseek:deepseek-chat': 'deepseek/deepseek-v3',
  'deepseek:deepseek-v3-0324': 'deepseek/deepseek-v3-mar-2025',
  'deepseek:deepseek-v3.2': 'deepseek/deepseek-v3.2',
  'deepseek:deepseek-v3.2-reasoner': 'deepseek/deepseek-v3.2',
  'alibaba-qwen:qwen2.5-coder-32b-instruct': 'alibaba-qwen/qwen2.5-coder-32b',
  'alibaba-qwen:qwen3-coder-480b-a35b-instruct': 'alibaba-qwen/qwen3-coder-480b-a35b',
  'alibaba-qwen:qwen3-coder-30b-a3b-instruct': 'alibaba-qwen/qwen3-coder-30b-a3b-instruct',
  'meta-ai:llama-4-maverick-instruct': 'meta-ai/llama-4-maverick',
  'meta-ai:llama-4-scout-instruct': 'meta-ai/llama-4-scout',
  'moonshot-ai:kimi-k2-instruct': 'moonshot-ai/kimi-k2',
  'moonshot-ai:kimi-k2-0905-preview': 'moonshot-ai/kimi-k2-0905',
  'moonshot-ai:kimi-k2-0711-preview': 'moonshot-ai/kimi-k2',
  'moonshot-ai:kimi-k2-thinking': 'moonshot-ai/kimi-k2-thinking',
  'moonshot-ai:kimi-k2.5': 'moonshot-ai/kimi-k2.5',
  'zhipu-ai:glm-4.5': 'zhipu-ai/glm-4.5',
  'zhipu-ai:glm-4.6': 'zhipu-ai/glm-4.6',
  'zhipu-ai:glm-5': 'zhipu-ai/glm-5',
  'minimax:minimax-m2': 'minimax/minimax-m2',
  'minimax:minimax-m2.5': 'minimax/minimax-m2.5',
  'minimax:minimax-2.5': 'minimax/minimax-m2.5',
  'mistral-ai:devstral-small-2505': 'mistral-ai/devstral-small-2505',
  'mistral-ai:devstral-small-2507': 'mistral-ai/devstral-small-2507',
  'mistral-ai:devstral-2512': 'mistral-ai/devstral-2-123b',
  'mistral-ai:devstral-small-2512': 'mistral-ai/devstral-small-2-24b',
  'amazon:amazon.nova-premier-v1:0': 'amazon/amazon-nova-premier'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MULTI_SIZE_ENSEMBLE_RE = /\b\d+(?:\.\d+)?[bm]\s*\+\s*\d+(?:\.\d+)?[bm]\b/i
const FINETUNE_OR_CUSTOM_DISPLAY_RE = /\b(swe-agent-lm|swe-llama|lingma|frogboss|frogmini|mcts|deepswe|co-patcher)\b/i
const DERIVATIVE_FINETUNE_AGENT_RE = /\b(skywork-swe|entropo)\b/i

export interface RawSweBenchRow {
  readonly name?: string
  readonly folder?: string
  readonly resolved?: number | string | null
  readonly date?: string | null
  readonly agent?: string | null
  readonly agent_org?: string | null
  readonly model_display?: string | null
  readonly model_org?: string | null
  readonly reasoning_effort?: string | null
  readonly checked?: boolean | null
  readonly instance_cost?: number | string | null
  readonly cost?: number | string | null
  readonly tags?: readonly string[] | null
  readonly 'mini-swe-agent_version'?: string | null
  // Explicitly ignored even if present upstream (anti-contamination compliance)
  readonly per_instance_details?: unknown
}

export interface RawSweBenchPayload {
  readonly leaderboards?: readonly {
    readonly name?: string
    readonly results?: readonly RawSweBenchRow[]
  }[]
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 10000) / 10000

const parseFiniteNumber = (raw: unknown): number | null => {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const n = Number(raw.trim())
    return Number.isFinite(n) ? n : null
  }
  return null
}

export const normalizeReasoningEffort = (raw: string | null | undefined): EvalObservation['reasoning_effort'] => {
  if (!raw) return null
  const lower = raw.trim().toLowerCase()
  if (lower === 'none' || lower === 'off' || lower === 'disabled') return 'none'
  if (lower === 'low' || lower === 'minimal') return 'low'
  if (lower === 'medium' || lower === 'med') return 'medium'
  if (lower === 'high') return 'high'
  if (lower === 'xhigh' || lower === 'extra high' || lower === 'extra_high' || lower === 'extra-high') return 'xhigh'
  if (lower === 'max') return 'max'
  return null
}

export const extractModelTags = (tags: readonly string[] | null | undefined): string[] => {
  if (!Array.isArray(tags)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const tag of tags) {
    if (typeof tag !== 'string') continue
    const match = tag.match(/^Model:\s*(.+)$/i)
    if (!match?.[1]) continue
    const cleaned = match[1].trim()
    if (cleaned.length === 0) continue
    const key = cleaned.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(cleaned)
    }
  }
  return out
}

export const normalizeSweBenchExternalId = (rawTagOrDisplay: string): string => {
  let s = rawTagOrDisplay.trim()
  s = s.replace(/^https?:\/\/huggingface\.co\//i, '')
  s = s.replace(/\s+w\/\s+.*$/i, '')
  return s.trim()
}

export const classifySweBenchAttribution = (
  row: RawSweBenchRow
):
  | { readonly kind: 'ok'; readonly modelTag: string | null }
  | { readonly kind: 'exclude'; readonly reason: string } => {
  const display = (row.model_display ?? '').trim()
  const agentAndName = `${row.agent ?? ''} ${row.name ?? ''}`
  const modelTags = extractModelTags(row.tags)

  if (DERIVATIVE_FINETUNE_AGENT_RE.test(agentAndName)) {
    return { kind: 'exclude', reason: 'derivative_finetune' }
  }
  if (display.length === 0 && modelTags.length === 0) {
    return { kind: 'exclude', reason: 'undisclosed_base_model' }
  }
  if (/^undisclosed$/i.test(display) && modelTags.length === 0) {
    return { kind: 'exclude', reason: 'undisclosed_base_model' }
  }
  if (/^(multiple|mixed models?)$/i.test(display) || MULTI_SIZE_ENSEMBLE_RE.test(display)) {
    return { kind: 'exclude', reason: 'multi_model_ensemble' }
  }
  if (modelTags.length > 1) {
    return { kind: 'exclude', reason: 'multi_model_ensemble' }
  }
  if (/^undisclosed$/i.test(display)) {
    return { kind: 'exclude', reason: 'undisclosed_base_model' }
  }

  return { kind: 'ok', modelTag: modelTags[0] ?? null }
}

export const classifySweBenchSourceType = (row: RawSweBenchRow): EvalObservation['source_type'] => {
  const agent = (row.agent ?? '').trim()
  if (
    /^mini-swe-agent$/i.test(agent) ||
    (typeof row['mini-swe-agent_version'] === 'string' && row['mini-swe-agent_version'].trim().length > 0)
  ) {
    return 'independent'
  }
  if (row.checked === true) {
    return 'reproduced'
  }
  return 'self_reported'
}

export const extractSweBenchHarnessVersion = (row: RawSweBenchRow): string | null => {
  const parts: string[] = []
  const miniVer = typeof row['mini-swe-agent_version'] === 'string' ? row['mini-swe-agent_version'].trim() : ''
  if (miniVer.length > 0) {
    parts.push(`mini-${miniVer}`)
  }
  const tags = Array.isArray(row.tags) ? row.tags : []
  for (const tag of tags) {
    if (typeof tag !== 'string') continue
    if (/^System:\s*Attempts\s*-\s*2\+/i.test(tag.trim())) {
      parts.push('attempts-2plus')
      break
    }
  }
  return parts.length > 0 ? parts.join('|') : null
}

export const mapSweBenchOrg = (rawOrg: string | null | undefined): string | null => {
  if (!rawOrg) return null
  const key = rawOrg.trim().toLowerCase()
  return SWEBENCH_ORG_TO_CANONICAL[key] ?? null
}

const inferOrgFromModelString = (raw: string): string | null => {
  const lower = raw.trim().toLowerCase()
  if (lower.startsWith('anthropic/') || lower.includes('claude')) return 'anthropic'
  if (lower.startsWith('openai/') || /^(gpt-|o1\b|o3\b|o4\b)/.test(lower)) return 'openai'
  if (lower.startsWith('google/') || lower.includes('gemini')) return 'google-deepmind'
  if (lower.startsWith('deepseek/') || lower.includes('deepseek')) return 'deepseek'
  if (lower.startsWith('qwen/') || lower.includes('qwen')) return 'alibaba-qwen'
  if (lower.startsWith('meta') || lower.includes('llama')) return 'meta-ai'
  if (lower.startsWith('mistralai/') || lower.includes('mistral') || lower.includes('devstral')) return 'mistral-ai'
  if (lower.startsWith('moonshot') || lower.includes('kimi')) return 'moonshot-ai'
  if (lower.startsWith('zai-org/') || lower.includes('glm')) return 'zhipu-ai'
  if (lower.startsWith('minimax') || lower.includes('minimax')) return 'minimax'
  if (lower.startsWith('amazon.')) return 'amazon'
  return null
}

const expandClaudeAndGptNormalizedSlugs = (slug: string): string[] => {
  const out = new Set<string>([slug])

  // claude-4.5-opus / claude-4-5-opus <-> claude-opus-4.5
  const verBeforeTier = slug.match(/^claude-(\d+)[.-](\d+)-(opus|sonnet|haiku)(.*)$/)
  if (verBeforeTier?.[1] && verBeforeTier[2] && verBeforeTier[3]) {
    const ver = `${verBeforeTier[1]}.${verBeforeTier[2]}`
    const tier = verBeforeTier[3]
    const rest = verBeforeTier[4] ?? ''
    out.add(`claude-${ver}-${tier}${rest}`)
    out.add(`claude-${tier}-${ver}${rest}`)
  }

  const tierBeforeVer = slug.match(/^claude-(opus|sonnet|haiku)-(\d+)[.-](\d+)(.*)$/)
  if (tierBeforeVer?.[1] && tierBeforeVer[2] && tierBeforeVer[3]) {
    const tier = tierBeforeVer[1]
    const ver = `${tierBeforeVer[2]}.${tierBeforeVer[3]}`
    const rest = tierBeforeVer[4] ?? ''
    out.add(`claude-${tier}-${ver}${rest}`)
    out.add(`claude-${ver}-${tier}${rest}`)
  }

  // gpt-5-2 -> gpt-5.2, gpt-4-1 -> gpt-4.1
  const gptHyphen = slug.replace(/^gpt-(\d+)-(\d+)\b/, 'gpt-$1.$2')
  if (gptHyphen !== slug) out.add(gptHyphen)

  return [...out]
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export const reconcileSweBenchModel = (params: {
  readonly modelDisplay: string
  readonly modelTag: string | null
  readonly canonicalOrg: string | null
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const display = params.modelDisplay.trim()
  const rawTag = params.modelTag ? normalizeSweBenchExternalId(params.modelTag) : null
  const isCustomFinetuneDisplay = FINETUNE_OR_CUSTOM_DISPLAY_RE.test(display)

  // Extract parenthetical model checkpoint if display embeds one (e.g. "CodeAct v2.1 (claude-3-5-sonnet-20241022)")
  const parenMatch = display.match(/\(([^)]+)\)/)
  const parenModel = parenMatch?.[1]?.trim() ?? null

  // Build ordered probes: exact Model: tag first (unless display names a custom fine-tune with generic base tag), then parenthetical, then display
  const rawProbes: string[] = []
  if (rawTag && !isCustomFinetuneDisplay) {
    rawProbes.push(rawTag)
  }
  if (parenModel && /claude|gpt|o[134]|gemini|deepseek|qwen|llama|glm|kimi|minimax|devstral/i.test(parenModel)) {
    rawProbes.push(parenModel)
  }
  if (display.length > 0 && !/^(codeact|swe-search|tts\()/i.test(display)) {
    rawProbes.push(normalizeSweBenchExternalId(display))
  }

  for (const probe of rawProbes) {
    const inferredOrg = inferOrgFromModelString(probe)
    // Prefer inferred org from the explicit model string when it disagrees with noisy upstream model_org (e.g. OpenAI tag on DeepSWE-Preview)
    const org = inferredOrg ?? params.canonicalOrg
    const stripped = probe.includes('/') ? probe.slice(probe.indexOf('/') + 1) : probe
    const normSlug = sanitizeModelSlug(stripped)

    // 1. Static anchor overrides first so curated canonical IDs win over split OpenRouter/Epoch duplicates
    if (org) {
      for (const candidateSlug of [stripped.toLowerCase(), normSlug, ...expandClaudeAndGptNormalizedSlugs(normSlug)]) {
        const anchor = STATIC_SWEBENCH_ANCHORS[`${org}:${candidateSlug}`]
        if (anchor && params.canonicalModels.has(anchor)) {
          return anchor
        }
      }
    }

    // 2. Direct alias lookups across swebench / huggingface-hub / openrouter / models-dev / lmarena / litellm-prices / epoch-models
    const directCandidates = [probe, stripped]
    for (const provider of [
      'swebench',
      'huggingface-hub',
      'openrouter',
      'models-dev',
      'lmarena',
      'litellm-prices',
      'epoch-models'
    ]) {
      for (const ext of directCandidates) {
        const hit = params.ctx.aliases.lookup('model', provider, ext)
        if (hit.resolved && hit.canonicalId && params.canonicalModels.has(hit.canonicalId)) {
          if (!org || hit.canonicalId.startsWith(`${org}/`)) {
            return hit.canonicalId
          }
        }
      }
    }

    // 3. Direct canonical ID match within org (dated variants first, then base)
    if (org) {
      const orgModels = params.modelsByOrg.get(org)
      if (orgModels) {
        for (const baseSlug of expandClaudeAndGptNormalizedSlugs(normSlug)) {
          for (const variant of expandDateVariants(baseSlug)) {
            const fullId = `${org}/${variant}`
            if (orgModels.has(fullId)) return fullId
          }
          const fullId = `${org}/${baseSlug}`
          if (orgModels.has(fullId)) return fullId
        }
      }
    }
  }

  return null
}

export interface SweBenchAdapterOptions {
  readonly leaderboardsUrl?: string
}

export const createSweBenchAdapter = (options: SweBenchAdapterOptions = {}): SyncAdapter => {
  const leaderboardsUrl = options.leaderboardsUrl ?? SWEBENCH_LEADERBOARDS_URL

  return {
    id: 'swebench',
    providerId: 'swebench',
    description:
      'SWE-bench Official Leaderboards (CC BY-NC 4.0): all 5 splits (Verified incl. Bash-Only mini-SWE-agent w/ per-task cost, Lite, Test, Multimodal, Multilingual)',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const res = await ctx.http.fetch({
        providerId: 'swebench',
        url: leaderboardsUrl,
        slug: 'swebench-leaderboards',
        extension: 'json',
        signal: ctx.signal
      })

      const payload = res.json<RawSweBenchPayload>()
      const capturedDate = res.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-swebench-leaderboards-${capturedDate}`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `SWE-bench Official Leaderboards Snapshot (${capturedDate})`,
          authors_or_org: 'Jimenez et al. / Princeton NLP (SWE-bench)',
          published_at: capturedDate,
          captured_at: res.fetchedAt,
          canonical_url: leaderboardsUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-NC-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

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

      // Cross-split org pre-pass so blank model_org rows inherit known org deterministically (zero run-2 replay drift)
      const bestOrgByRawKey = new Map<string, string>()
      for (const lb of payload.leaderboards ?? []) {
        for (const row of lb.results ?? []) {
          const mappedOrg = mapSweBenchOrg(row.model_org)
          if (!mappedOrg) continue
          const displayKey = (row.model_display ?? '').trim().toLowerCase()
          if (displayKey.length > 0 && !bestOrgByRawKey.has(displayKey)) {
            bestOrgByRawKey.set(displayKey, mappedOrg)
          }
          for (const tag of extractModelTags(row.tags)) {
            const tagKey = normalizeSweBenchExternalId(tag).toLowerCase()
            if (tagKey.length > 0 && !bestOrgByRawKey.has(tagKey)) {
              bestOrgByRawKey.set(tagKey, mappedOrg)
            }
          }
        }
      }

      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      for (const lb of payload.leaderboards ?? []) {
        const splitName = (lb.name ?? '').trim()
        const splitSpec = SWEBENCH_SPLIT_MAP[splitName]
        if (!splitSpec) continue

        for (const row of lb.results ?? []) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const score = parseFiniteNumber(row.resolved)
          if (score === null || score < 0 || score > 100.01) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const attribution = classifySweBenchAttribution(row)
          if (attribution.kind === 'exclude') {
            ctx.prisma.recordExcluded(attribution.reason, 1)
            continue
          }

          const agent = (row.agent ?? '').trim()
          if (agent.length === 0) {
            ctx.prisma.recordExcluded('insufficient_harness_metadata', 1)
            continue
          }

          const rawDate = (row.date ?? '').trim().slice(0, 10)
          const submissionDate = ISO_DATE_RE.test(rawDate) ? rawDate : capturedDate

          const display = (row.model_display ?? '').trim()
          const tagKey = attribution.modelTag ? normalizeSweBenchExternalId(attribution.modelTag).toLowerCase() : ''
          const canonicalOrg =
            mapSweBenchOrg(row.model_org) ??
            (tagKey ? (bestOrgByRawKey.get(tagKey) ?? null) : null) ??
            bestOrgByRawKey.get(display.toLowerCase()) ??
            null

          let canonicalModelId = reconcileSweBenchModel({
            modelDisplay: display,
            modelTag: attribution.modelTag,
            canonicalOrg,
            ctx,
            canonicalModels,
            modelsByOrg
          })

          // Upstream SWE-bench leaderboards.json retroactively mis-tags several June-Oct 2024 runs with later checkpoints
          // (e.g. 20240620_sweagent_claude3.5sonnet tagged "claude-3-5-sonnet-20241022" & 20240612_MASAI_gpt4o tagged "gpt-4o-2024-08-06").
          let correctedTemporalCheckpoint = false
          if (canonicalModelId === 'anthropic/claude-3.5-sonnet-october-2024' && submissionDate < '2024-10-22') {
            canonicalModelId = 'anthropic/claude-3.5-sonnet-2024-06'
            correctedTemporalCheckpoint = true
          } else if (canonicalModelId === 'openai/gpt-4o-aug-2024' && submissionDate < '2024-08-06') {
            canonicalModelId = 'openai/gpt-4o-2024-05'
            correctedTemporalCheckpoint = true
          }

          if (!canonicalModelId) {
            const rawMiss = attribution.modelTag ?? display
            ctx.aliases.resolve('model', 'swebench', rawMiss)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const folder = (row.folder ?? '').trim()
          const fallbackKey = `${agent}-${display}-${row.date ?? capturedDate}`
          const obsId = buildDeterministicObsId(`obs-swe-${splitSpec.shortCode}`, folder || fallbackKey)
          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenObsIds.add(obsId)

          // Clamp subset back-scoring (Verified/Lite) so eval observed_at cannot precede split introduction
          const observedAt =
            submissionDate.localeCompare(splitSpec.introducedDate) < 0 ? splitSpec.introducedDate : submissionDate

          const rawInstanceCost = parseFiniteNumber(row.instance_cost)
          const costPerTask = rawInstanceCost !== null && rawInstanceCost >= 0 ? round4(rawInstanceCost) : null

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: splitSpec.benchmarkId,
            benchmark_version: splitSpec.benchmarkVersion,
            score: round2(Math.min(100, Math.max(0, score))),
            ci_low: null,
            ci_high: null,
            harness_name: agent,
            harness_version: extractSweBenchHarnessVersion(row),
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: normalizeReasoningEffort(row.reasoning_effort),
            inference_cost_usd_per_task: costPerTask,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: classifySweBenchSourceType(row),
            observed_at: observedAt,
            source_id: sourceId
          })

          // Record exact swebench external ID alias cleanly (preferring explicit Model: tag or parenthetical model over scaffold label)
          const parenAlias = display.match(/\(([^)]+)\)/)?.[1]?.trim() ?? null
          const aliasExternal = attribution.modelTag
            ? normalizeSweBenchExternalId(attribution.modelTag)
            : /^codeact\b/i.test(display) && parenAlias
              ? parenAlias
              : display
          if (
            aliasExternal.length > 0 &&
            !correctedTemporalCheckpoint &&
            !FINETUNE_OR_CUSTOM_DISPLAY_RE.test(aliasExternal)
          ) {
            const aliasKey = `model::swebench::${aliasExternal}`
            if (!seenAliasKeys.has(aliasKey)) {
              seenAliasKeys.add(aliasKey)
              newAliases.push({
                canonical_id: canonicalModelId,
                entity_type: 'model',
                provider_id: 'swebench',
                external_id: aliasExternal
              })
            }
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['swebench'],
        searchQueryExact: `GET ${leaderboardsUrl} | splits=Verified,Lite,Test,Multimodal,Multilingual | single-model aggregate scores only`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const swebenchAdapter: SyncAdapter = createSweBenchAdapter()
