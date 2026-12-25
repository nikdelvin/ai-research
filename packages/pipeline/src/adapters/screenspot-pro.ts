import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'

export const SCREENSPOT_PRO_JSON_URL = 'https://gui-agent.github.io/grounding-leaderboard/results/screenspot_pro.json'

const STATIC_SCREENSPOT_MAP: Readonly<Record<string, string>> = {
  'gpt-4o': 'openai/gpt-4o-2024-05',
  gpt5: 'openai/gpt-5',
  'gpt-5': 'openai/gpt-5',
  'claude-computer-use': 'anthropic/claude-3.5-sonnet-october-2024',
  'qwen2.5-vl-72b-instruct': 'alibaba-qwen/qwen2.5-vl-72b-instruct',
  'qwen-vl-7b': 'alibaba-qwen/qwen-vl',
  'seed-1.5-vl': 'bytedance/seed1.5-vl',
  cogagent: 'tsinghua-university/cogagent'
}

const CASCADE_OR_ENSEMBLE_RE = /\+|cascade|router|\brefine\s+w\//i

export interface RawScreenSpotEntry {
  readonly description?: string
  readonly link?: string
  readonly results?: {
    readonly overall?: {
      readonly avg?: number
      readonly icon?: number
      readonly text?: number
    }
  }
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

export interface ParsedScreenSpotKey {
  readonly baseKey: string
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly harnessName: string
  readonly harnessVersion: string | null
  readonly elicitationMode: EvalObservation['elicitation_mode']
}

export const parseScreenSpotModelKey = (rawKey: string): ParsedScreenSpotKey => {
  const trimmed = rawKey.trim()
  let reasoningEffort: EvalObservation['reasoning_effort'] = null
  const tags: string[] = []
  let isAgentic = false

  if (/\bzoom[\s-]*in\b/i.test(trimmed)) {
    tags.push('zoom-in')
    isAgentic = true
  }
  if (/\(agentic\)/i.test(trimmed)) {
    tags.push('agentic')
    isAgentic = true
  }
  if (/\(resized\)/i.test(trimmed)) {
    tags.push('resized')
  }
  if (/\(computer use\)/i.test(trimmed)) {
    tags.push('computer-use')
    isAgentic = true
  }

  let base = trimmed
    .replace(/\s*\([^)]*\)/g, (m) => (/\(computer use\)/i.test(m) ? ' computer-use' : ''))
    .replace(/[-_\s]+zoom[\s-]*in$/i, '')
    .trim()

  if (/-high$/i.test(base)) {
    reasoningEffort = 'high'
    base = base.replace(/-high$/i, '')
  } else if (/-minimal$/i.test(base)) {
    reasoningEffort = 'low'
    tags.push('effort-minimal')
    base = base.replace(/-minimal$/i, '')
  } else if (/-medium$/i.test(base)) {
    reasoningEffort = 'medium'
    base = base.replace(/-medium$/i, '')
  } else if (/-low$/i.test(base)) {
    reasoningEffort = 'low'
    base = base.replace(/-low$/i, '')
  }

  return {
    baseKey: base.trim(),
    reasoningEffort,
    harnessName: 'screenspot-pro-eval',
    harnessVersion: tags.length > 0 ? tags.join('|') : null,
    elicitationMode: isAgentic
      ? 'agent_scaffold'
      : reasoningEffort === 'high'
        ? 'ttc_high'
        : reasoningEffort === 'low'
          ? 'ttc_low'
          : 'zero_shot'
  }
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export interface ScreenSpotProAdapterOptions {
  readonly jsonUrl?: string
}

export const createScreenSpotProAdapter = (options: ScreenSpotProAdapterOptions = {}): SyncAdapter => {
  const jsonUrl = options.jsonUrl ?? SCREENSPOT_PRO_JSON_URL

  return {
    id: 'screenspot-pro',
    providerId: 'screenspot-pro',
    description:
      'ScreenSpot-Pro Official GUI Grounding Leaderboard (Apache-2.0): high-resolution CAD/IDE/Office pixel grounding across canonical general VLMs & CUA models',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const canonicalModels = new Set<string>()
      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          if (typeof row.id === 'string') canonicalModels.add(row.id)
        }
      }

      const res = await ctx.http.fetch({
        providerId: 'screenspot-pro',
        url: jsonUrl,
        slug: 'screenspot-pro-leaderboard',
        extension: 'json',
        signal: ctx.signal
      })

      const payload = res.json<Readonly<Record<string, RawScreenSpotEntry>>>()
      const capturedDate = res.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-screenspot-pro-${capturedDate}`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `ScreenSpot-Pro GUI Grounding Leaderboard Snapshot (${capturedDate})`,
          authors_or_org: 'Li et al. / GUI-Agent (ScreenSpot-Pro)',
          published_at: capturedDate,
          captured_at: res.fetchedAt,
          canonical_url: jsonUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      for (const [rawKey, entry] of Object.entries(payload)) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)

        if (CASCADE_OR_ENSEMBLE_RE.test(rawKey)) {
          ctx.prisma.recordExcluded('multi_model_ensemble', 1)
          continue
        }

        const avg = entry?.results?.overall?.avg
        if (typeof avg !== 'number' || !Number.isFinite(avg) || avg < 0 || avg > 1.0001) {
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const parsed = parseScreenSpotModelKey(rawKey)
        const normSlug = sanitizeModelSlug(parsed.baseKey)

        let canonicalModelId: string | null = STATIC_SCREENSPOT_MAP[normSlug] ?? null
        if (canonicalModelId && !canonicalModels.has(canonicalModelId)) {
          canonicalModelId = null
        }
        if (!canonicalModelId) {
          for (const provider of ['screenspot-pro', 'openrouter', 'models-dev', 'epoch-models']) {
            const hit = ctx.aliases.lookup('model', provider, parsed.baseKey)
            if (hit.resolved && hit.canonicalId && canonicalModels.has(hit.canonicalId)) {
              canonicalModelId = hit.canonicalId
              break
            }
          }
        }

        if (!canonicalModelId) {
          ctx.aliases.resolve('model', 'screenspot-pro', rawKey)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const obsId = buildDeterministicObsId('obs-ssp-v1', rawKey)
        if (seenObsIds.has(obsId)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          continue
        }
        seenObsIds.add(obsId)

        evals.push({
          obs_id: obsId,
          model_id: canonicalModelId,
          benchmark_id: 'bench/screenspot-pro',
          benchmark_version: 'v1',
          score: clampPct(avg * 100),
          ci_low: null,
          ci_high: null,
          harness_name: parsed.harnessName,
          harness_version: parsed.harnessVersion,
          elicitation_mode: parsed.elicitationMode,
          reasoning_effort: parsed.reasoningEffort,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: capturedDate,
          source_id: sourceId
        })

        const aliasKey = `model::screenspot-pro::${parsed.baseKey}`
        if (parsed.baseKey.length > 0 && !seenAliasKeys.has(aliasKey)) {
          seenAliasKeys.add(aliasKey)
          newAliases.push({
            canonical_id: canonicalModelId,
            entity_type: 'model',
            provider_id: 'screenspot-pro',
            external_id: parsed.baseKey
          })
        }

        ctx.prisma.recordIncluded(1)
      }

      return {
        databasesQueried: ['screenspot-pro'],
        searchQueryExact: `GET ${jsonUrl} | single-model canonical VLMs and CUA models`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const screenspotProAdapter: SyncAdapter = createScreenSpotProAdapter()
