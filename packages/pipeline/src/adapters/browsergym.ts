import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'

export const BROWSERGYM_SPACE_API_URL = 'https://huggingface.co/api/spaces/ServiceNow/browsergym-leaderboard'
export const BROWSERGYM_RESOLVE_BASE_URL =
  'https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard/resolve/main'

export interface BrowserGymTargetSpec {
  readonly fileSlug: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
}

export const BROWSERGYM_TARGET_BENCHMARKS: Readonly<Record<string, BrowserGymTargetSpec>> = {
  webarena: { fileSlug: 'webarena', benchmarkId: 'bench/webarena', benchmarkVersion: 'webarena' },
  visualwebarena: { fileSlug: 'visualwebarena', benchmarkId: 'bench/webarena', benchmarkVersion: 'visualwebarena' },
  'workarena-l1': { fileSlug: 'workarena-l1', benchmarkId: 'bench/workarena', benchmarkVersion: 'l1' },
  'workarena-l2': { fileSlug: 'workarena-l2', benchmarkId: 'bench/workarena', benchmarkVersion: 'l2' },
  'workarena-l3': { fileSlug: 'workarena-l3', benchmarkId: 'bench/workarena', benchmarkVersion: 'l3' }
}

const STATIC_BROWSERGYM_MODEL_MAP: Readonly<Record<string, string>> = {
  'claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  'claude-4-sonnet': 'anthropic/claude-4-sonnet',
  'gpt-4o': 'openai/gpt-4o-2024-05',
  'gpt-4o-mini': 'openai/gpt-4o-mini',
  'gpt-4.1-mini': 'openai/gpt-4.1-mini',
  'gpt-5': 'openai/gpt-5',
  'gpt-5-mini': 'openai/gpt-5-mini',
  'gpt-5-nano': 'openai/gpt-5-nano',
  'gpt-o1-mini': 'openai/o1-mini',
  'o1-mini': 'openai/o1-mini',
  'o3-mini': 'openai/o3-mini',
  'gpt-oss-120b': 'openai/gpt-oss-120b',
  'gpt-oss-20b': 'openai/gpt-oss-20b',
  'llama-3.1-405b': 'meta-ai/llama-3.1-405b',
  'llama-3.1-70b': 'meta-ai/llama-3.1-70b',
  'gemini-3-flash-preview': 'google-deepmind/gemini-3-flash',
  'qwen3.5-9b': 'alibaba-qwen/qwen3.5-9b'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export interface RawBrowserGymEntry {
  readonly agent_name?: string
  readonly study_id?: string
  readonly date_time?: string
  readonly benchmark?: string
  readonly score?: number | string | null
  readonly std_err?: number | string | null
  readonly original_or_reproduced?: string
  readonly reproducible?: string
}

export interface ParsedBrowserGymAgent {
  readonly harnessName: string
  readonly modelToken: string
  readonly isOfficialGenericAgent: boolean
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const parseFiniteNumber = (raw: unknown): number | null => {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const n = Number(raw.trim())
    return Number.isFinite(n) ? n : null
  }
  return null
}

export const parseBrowserGymAgentName = (agentName: string): ParsedBrowserGymAgent => {
  const trimmed = agentName.trim()
  if (/^GenericAgent-/i.test(trimmed)) {
    return {
      harnessName: 'BrowserGym GenericAgent',
      modelToken: trimmed.replace(/^GenericAgent-/i, '').trim(),
      isOfficialGenericAgent: true
    }
  }
  const dashIdx = trimmed.indexOf('-')
  if (dashIdx > 0) {
    return {
      harnessName: trimmed.slice(0, dashIdx).trim(),
      modelToken: trimmed.slice(dashIdx + 1).trim(),
      isOfficialGenericAgent: false
    }
  }
  return { harnessName: trimmed, modelToken: trimmed, isOfficialGenericAgent: false }
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export interface BrowserGymAdapterOptions {
  readonly spaceApiUrl?: string
  readonly resolveBaseUrl?: string
}

export const createBrowserGymAdapter = (options: BrowserGymAdapterOptions = {}): SyncAdapter => {
  const spaceApiUrl = options.spaceApiUrl ?? BROWSERGYM_SPACE_API_URL
  const resolveBaseUrl = (options.resolveBaseUrl ?? BROWSERGYM_RESOLVE_BASE_URL).replace(/\/+$/, '')

  return {
    id: 'browsergym-leaderboard',
    providerId: 'browsergym-leaderboard',
    description:
      'ServiceNow BrowserGym Official Leaderboard (Apache-2.0 HF Space): WebArena, VisualWebArena, and WorkArena L1/L2/L3 enterprise workflows with 95% CIs',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const canonicalModels = new Set<string>()
      const releaseDateByModel = new Map<string, string>()
      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          const id = row.id
          if (typeof id !== 'string') continue
          canonicalModels.add(id)
          if (typeof row.release_date === 'string') {
            releaseDateByModel.set(id, row.release_date)
          }
        }
      }

      const spaceRes = await ctx.http.fetch({
        providerId: 'browsergym-leaderboard',
        url: spaceApiUrl,
        slug: 'browsergym-space-index',
        extension: 'json',
        signal: ctx.signal
      })
      const spaceJson = spaceRes.json<{ readonly siblings?: readonly { readonly rfilename?: string }[] }>()
      const capturedDate = spaceRes.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-browsergym-leaderboard-${capturedDate}`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `ServiceNow BrowserGym Leaderboard Snapshot (${capturedDate})`,
          authors_or_org: 'Chezelles et al. / ServiceNow Research (BrowserGym)',
          published_at: capturedDate,
          captured_at: spaceRes.fetchedAt,
          canonical_url: 'https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: spaceRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const targetFiles = (spaceJson.siblings ?? [])
        .map((s) => s.rfilename ?? '')
        .filter((f) => {
          if (!f.startsWith('results/') || !f.endsWith('.json')) return false
          const slug =
            f
              .split('/')
              .pop()
              ?.replace(/\.json$/i, '')
              .toLowerCase() ?? ''
          return slug in BROWSERGYM_TARGET_BENCHMARKS
        })
        .sort()

      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      for (const relPath of targetFiles) {
        const parts = relPath.split('/')
        const folderAgent = parts[1] ?? ''
        const fileSlug = (parts[2] ?? '').replace(/\.json$/i, '').toLowerCase()
        const spec = BROWSERGYM_TARGET_BENCHMARKS[fileSlug]
        if (!spec) continue

        const fileRes = await ctx.http.fetch({
          providerId: 'browsergym-leaderboard',
          url: `${resolveBaseUrl}/${relPath}`,
          slug: sanitizeSlug(`bg-${folderAgent}-${fileSlug}`, 48),
          extension: 'json',
          signal: ctx.signal
        })

        const parsed = fileRes.json<unknown>()
        const entries: readonly RawBrowserGymEntry[] = Array.isArray(parsed)
          ? (parsed as RawBrowserGymEntry[])
          : parsed && typeof parsed === 'object'
            ? [parsed as RawBrowserGymEntry]
            : []

        for (const entry of entries) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const score = parseFiniteNumber(entry.score)
          if (score === null || score < 0 || score > 100.01) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const agentName = (entry.agent_name ?? folderAgent).trim()
          const parsedAgent = parseBrowserGymAgentName(agentName)
          const tokenKey = sanitizeModelSlug(parsedAgent.modelToken)

          let canonicalModelId: string | null = STATIC_BROWSERGYM_MODEL_MAP[tokenKey] ?? null
          if (canonicalModelId && !canonicalModels.has(canonicalModelId)) {
            canonicalModelId = null
          }
          if (!canonicalModelId) {
            for (const provider of ['browsergym-leaderboard', 'openrouter', 'models-dev', 'epoch-models']) {
              const hit = ctx.aliases.lookup('model', provider, parsedAgent.modelToken)
              if (hit.resolved && hit.canonicalId && canonicalModels.has(hit.canonicalId)) {
                canonicalModelId = hit.canonicalId
                break
              }
            }
          }

          if (!canonicalModelId) {
            ctx.aliases.resolve('model', 'browsergym-leaderboard', parsedAgent.modelToken || agentName)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const studyKey = (entry.study_id ?? `${agentName}-${fileSlug}`).trim()
          const obsId = buildDeterministicObsId(`obs-bg-${fileSlug}`, `${agentName}-${studyKey.slice(0, 32)}`)
          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenObsIds.add(obsId)

          const rawDate = (entry.date_time ?? '').trim().slice(0, 10)
          const studyDateMatch = studyKey.match(/^(\d{4}-\d{2}-\d{2})(?:[_T\s-]|$)/)
          const studyDate = studyDateMatch?.[1] ?? ''
          const modelRelease = releaseDateByModel.get(canonicalModelId) ?? '2023-01-01'
          // Guard against BrowserGym's known "2021-01-01" placeholder date; recover real run date from study_id if present
          const isValidDate = (d: string): boolean => ISO_DATE_RE.test(d) && d >= '2024-01-01' && d >= modelRelease
          const observedAt = isValidDate(rawDate) ? rawDate : isValidDate(studyDate) ? studyDate : capturedDate

          const stdErr = parseFiniteNumber(entry.std_err)
          // Vendor submissions that omit variance write std_err = 0; only emit 95% CI when std_err > 0
          const halfWidth = stdErr !== null && stdErr > 0 ? 1.96 * stdErr : null
          const scorePct = clampPct(score)

          const origOrRepro = (entry.original_or_reproduced ?? '').trim().toLowerCase()
          const sourceType: EvalObservation['source_type'] =
            origOrRepro === 'reproduced'
              ? 'reproduced'
              : parsedAgent.isOfficialGenericAgent
                ? 'independent'
                : 'self_reported'

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: spec.benchmarkId,
            benchmark_version: spec.benchmarkVersion,
            score: scorePct,
            ci_low: halfWidth !== null ? clampPct(scorePct - halfWidth) : null,
            ci_high: halfWidth !== null ? clampPct(scorePct + halfWidth) : null,
            harness_name: parsedAgent.harnessName,
            harness_version: null,
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: null,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: sourceType,
            observed_at: observedAt,
            source_id: sourceId
          })

          const aliasKey = `model::browsergym-leaderboard::${parsedAgent.modelToken}`
          if (parsedAgent.modelToken.length > 0 && !seenAliasKeys.has(aliasKey)) {
            seenAliasKeys.add(aliasKey)
            newAliases.push({
              canonical_id: canonicalModelId,
              entity_type: 'model',
              provider_id: 'browsergym-leaderboard',
              external_id: parsedAgent.modelToken
            })
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['browsergym-leaderboard'],
        searchQueryExact: `GET ${spaceApiUrl} + ${targetFiles.length} JSONs | WebArena, VisualWebArena, WorkArena L1-L3`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const browsergymAdapter: SyncAdapter = createBrowserGymAdapter()
