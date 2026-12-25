import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ModelRelease, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import {
  UPGRADED_PROVENANCE_URLS,
  type UpgradedPrimarySourceSpec,
  VERIFIED_MODEL_SPEC_ENRICHMENTS,
  type VerifiedModelSpecEnrichment
} from './enrichment-registry.ts'
import { inferDenseActiveAndArch, inferFamilyId } from './epoch-models.ts'
import { isDatasetOrRegistrySourceId } from './model-cards.ts'

/**
 * Weak generic lab hub / changelog / OpenRouter fallback URLs that should be replaced on a model's
 * `primary_source_ids` whenever a verified model-specific primary source is linked.
 */
const WEAK_FALLBACK_URL_SET = new Set<string>([
  'https://platform.openai.com/docs/models',
  'https://openai.com/news',
  'https://help.openai.com/en/articles/9624314-model-release-notes',
  'https://help.openai.com/en/articles/6825453-chatgpt-release-notes',
  'https://deepmind.google/discover/model-cards',
  'https://deepmind.google/technologies/gemini/model-cards',
  'https://docs.x.ai/developers/models',
  'https://grok.com/release-notes',
  'https://docs.perplexity.ai/guides/model-cards',
  'https://docs.midjourney.com/docs/model-versions',
  'https://www.alibabacloud.com/help/en/model-studio/models',
  'https://help.aliyun.com/zh/model-studio/models',
  'https://platform.01.ai/docs',
  'https://sakana.ai',
  'https://www.upstage.ai/solar',
  'https://seed.bytedance.com/en',
  'https://cloud.baidu.com/doc/wenxinworkshop/index.html',
  'https://aws.amazon.com/ai/generative-ai/nova'
])

/**
 * Existing source IDs that already carry disk-backed analytical digests under `content/sources/digests/`
 * and whose canonical URL should be upgraded in place (preserving zero orphan digest files and zero duplicate URLs).
 */
const IN_PLACE_DIGEST_SOURCE_UPGRADES: Readonly<Record<string, string>> = {
  'openai/gpt-6.1-skydive': 'src-lab-blog-gpt-6-1-skydive-2026',
  'google-deepmind/gemini-helium': 'src-model-card-google-deepmind-gemini-helium',
  'xai/grok-4.20': 'src-model-card-xai-grok-4-20',
  'xai/grok-4.3-beta': 'src-lab-blog-xai-grok-4-3-beta',
  'openai/gpt-4o-aug-2024': 'src-lab-blog-openai-gpt-4o-aug-2024'
}

export const isWeakFallbackUrl = (url: string | null | undefined): boolean => {
  if (!url) return false
  const norm = (url.trim().toLowerCase().split('?')[0] ?? '').replace(/\/+$/, '')
  if (norm.includes('openrouter.ai/')) return true
  return WEAK_FALLBACK_URL_SET.has(norm)
}

const isCorruptOrNonEnglishSummary = (raw: string): boolean => {
  const s = raw.trim()
  if (/^https?:\/\/\S+$/i.test(s)) return true
  if (/\[\[[^\]]+\]\]\(https?:\/\//i.test(s) || /^[\u{1F300}-\u{1FAFF}]/u.test(s)) return true
  if (s.length > 0) {
    const nonAscii = (s.match(/[^\x20-\x7E]/g) ?? []).length
    if (nonAscii / s.length > 0.25) return true
  }
  return false
}

const isThinSummary = (summary: string | undefined): boolean => {
  const s = (summary ?? '').trim()
  if (s.length < 40) return true
  if (/^(Org:|Domain:|Epoch criteria:|Ingested from|Auto-registered)/.test(s)) return true
  return isCorruptOrNonEnglishSummary(s)
}

const trimToSentence = (raw: string, maxLen = 420): string => {
  const clean = raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (clean.length <= maxLen) return clean
  const slice = clean.slice(0, maxLen)
  const lastDot = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '))
  if (lastDot >= 120) return slice.slice(0, lastDot + 1).trim()
  return `${slice.slice(0, maxLen - 3).trimEnd()}...`
}

export const sanitizeOpenRouterDescription = (raw: string | null | undefined): string | null => {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = trimToSentence(raw, 420)
  if (trimmed.length < 40 || isThinSummary(trimmed)) return null
  return trimmed
}

export const extractOpenCardIntroParagraph = (markdown: string): string | null => {
  const withoutFm = markdown.replace(/^---[\s\S]*?---\s*/, '')
  const paragraphs = withoutFm.split(/\n\s*\n/)
  for (const p of paragraphs) {
    const line = p.trim()
    if (line.length === 0) continue
    if (
      line.startsWith('#') ||
      line.startsWith('|') ||
      line.startsWith('```') ||
      line.startsWith('![') ||
      line.startsWith('[!') ||
      line.startsWith('<') ||
      line.startsWith('>') ||
      line.startsWith('- ') ||
      line.startsWith('* ')
    ) {
      continue
    }
    const clean = trimToSentence(line, 420)
    if (
      clean.length >= 45 &&
      !isThinSummary(clean) &&
      !isCorruptOrNonEnglishSummary(line) &&
      !/^https?:\/\//i.test(clean)
    ) {
      return clean
    }
  }
  return null
}

const MODALITY_LABEL: Readonly<Record<ModelRelease['modality_class'], string>> = {
  llm_text: 'language model',
  llm_reasoning: 'reasoning language model',
  llm_code: 'code-specialized language model',
  omni_multimodal: 'multimodal model',
  computer_use_agent: 'computer-use agent model',
  diffusion_media: 'generative media model',
  scientific_domain: 'domain-specialized AI system',
  robotics_vla: 'robotics and vision-language-action model'
}

const ARCH_LABEL: Readonly<Record<NonNullable<ModelRelease['architecture_type']>, string>> = {
  dense: 'dense',
  moe: 'sparse MoE',
  hybrid_ssm: 'hybrid SSM-Transformer',
  diffusion: 'diffusion',
  encoder_only: 'encoder-only',
  encoder_decoder: 'encoder-decoder',
  vision_cnn: 'vision',
  rl_policy: 'reinforcement learning',
  other: 'specialized'
}

const OPENNESS_LABEL: Readonly<Record<ModelRelease['openness_level'], string>> = {
  L0_closed_api: 'proprietary',
  L1_open_weights_restricted: 'restricted open-weight',
  L2_open_weights_permissive: 'permissive open-weight',
  L3_open_weights_and_recipe: 'open-recipe',
  L4_fully_open_science: 'fully open-science'
}

const formatCtxLabel = (tokens: number): string =>
  tokens >= 1_000_000
    ? `${(tokens / 1_000_000).toFixed(tokens % 1_000_000 === 0 ? 0 : 1)}M-token context`
    : tokens >= 1024
      ? `${Math.round(tokens / 1024)}K-token context`
      : `${tokens}-token context`

/**
 * Deterministically synthesizes a strictly factual, zero-speculation summary from verified
 * canonical metadata when upstream sources lack prose abstracts.
 */
export const synthesizeFactualSummary = (params: {
  readonly model: ModelRelease
  readonly orgName: string
  readonly primarySourceTitle: string | null
}): string => {
  const { model, orgName, primarySourceTitle } = params
  const openness = OPENNESS_LABEL[model.openness_level]
  const arch = model.architecture_type ? `${ARCH_LABEL[model.architecture_type]} ` : ''
  const modality = MODALITY_LABEL[model.modality_class]

  const specs: string[] = []
  if (model.params_total_b !== null && model.params_total_b !== undefined) {
    const totalStr =
      model.params_total_b < 1 ? `${Math.round(model.params_total_b * 1000)}M` : `${model.params_total_b}B`
    if (
      model.params_active_b !== null &&
      model.params_active_b !== undefined &&
      model.params_active_b < model.params_total_b * 0.99
    ) {
      specs.push(`${totalStr} total / ${model.params_active_b}B active parameters`)
    } else {
      specs.push(`${totalStr} parameters`)
    }
  }
  if (model.context_window_tokens !== null && model.context_window_tokens !== undefined) {
    specs.push(formatCtxLabel(model.context_window_tokens))
  }
  if (model.openness_level !== 'L0_closed_api' && model.license_spdx !== 'Proprietary') {
    specs.push(`licensed under ${model.license_spdx}`)
  }

  const specClause = specs.length > 0 ? ` featuring ${specs.join(', ')}` : ''
  const refClause =
    primarySourceTitle &&
    primarySourceTitle.length >= 6 &&
    !primarySourceTitle.toLowerCase().includes('official primary reference') &&
    !/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(primarySourceTitle)
      ? `; documented in ${trimToSentence(primarySourceTitle, 130)}`
      : ''

  return `${model.name} is a ${openness} ${arch}${modality} released by ${orgName} on ${model.release_date}${specClause}${refClause}.`
}

const loadCachedOpenRouterDescriptions = (rootDir: string): Map<string, string> => {
  const byExternalId = new Map<string, string>()
  const baseDir = join(rootDir, '.cache/raw/openrouter')
  if (!existsSync(baseDir)) return byExternalId
  const dates = readdirSync(baseDir).sort()
  const latest = dates[dates.length - 1]
  if (!latest) return byExternalId
  const dayDir = join(baseDir, latest)
  const jsonFile = readdirSync(dayDir).find((f) => f.endsWith('.json') && !f.endsWith('.meta.json'))
  if (!jsonFile) return byExternalId
  try {
    const parsed = JSON.parse(readFileSync(join(dayDir, jsonFile), 'utf-8')) as {
      readonly data?: readonly { readonly id?: string; readonly description?: string }[]
    }
    for (const item of parsed.data ?? []) {
      if (typeof item.id !== 'string') continue
      const desc = sanitizeOpenRouterDescription(item.description)
      if (desc) byExternalId.set(item.id.trim().toLowerCase(), desc)
    }
  } catch {
    // Graceful fallback if OpenRouter cache is absent in isolated test fixtures
  }
  return byExternalId
}

export interface ModelEnrichmentAdapterOptions {
  readonly provenanceUpgrades?: Readonly<Record<string, UpgradedPrimarySourceSpec>>
  readonly specEnrichments?: Readonly<Record<string, VerifiedModelSpecEnrichment>>
  readonly runFamilyAndDenseSweep?: boolean
}

export const createModelEnrichmentAdapter = (options: ModelEnrichmentAdapterOptions = {}): SyncAdapter => {
  const provenanceUpgrades = options.provenanceUpgrades ?? UPGRADED_PROVENANCE_URLS
  const specEnrichments = options.specEnrichments ?? VERIFIED_MODEL_SPEC_ENRICHMENTS
  const runFamilyAndDenseSweep = options.runFamilyAndDenseSweep ?? true

  return {
    id: 'model-enrichment',
    providerId: 'model-cards',
    description:
      'Deep Web Primary-Source & Spec Enrichment: upgrades Grade D/E generic hub & OpenRouter fallback URLs to HTTP-200-verified official cards/blogs/arXiv papers, backfills verified open-weight params, ECI/frontier context windows, parent lineages, summaries, and full-population family/dense architecture classifications',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const existingSourcesRows = loadCanonicalTable(ctx.rootDir, 'sources')

      const validModelIds = new Set<string>()
      const tier1ById = new Map<string, Record<string, unknown>>()
      const tier2ById = new Map<string, ModelRelease>()
      for (const r of tier1Rows) {
        if (typeof r.id === 'string') {
          validModelIds.add(r.id)
          tier1ById.set(r.id, r)
        }
      }
      for (const r of tier2Rows) {
        if (typeof r.id === 'string') {
          validModelIds.add(r.id)
          tier2ById.set(r.id, r as unknown as ModelRelease)
        }
      }

      const existingSourcesById = new Map<string, PrimarySource>()
      const urlToSourceId = new Map<string, string>()
      for (const row of existingSourcesRows) {
        const src = row as unknown as PrimarySource
        if (typeof src.source_id !== 'string') continue
        existingSourcesById.set(src.source_id, src)
        if (typeof src.canonical_url === 'string') {
          urlToSourceId.set(src.canonical_url.trim().toLowerCase(), src.source_id)
        }
      }

      const stagedSourcesById = new Map<string, PrimarySource>()
      const updatedTier2Map = new Map<string, ModelRelease>()
      const defaultCapturedAt = '2026-12-25T03:45:00Z'

      const getCurrentT2 = (id: string): ModelRelease | undefined => updatedTier2Map.get(id) ?? tier2ById.get(id)

      // 1. First pass: apply in-place URL upgrades on the 5 sources that already own disk digests
      //    so urlToSourceId knows their upgraded URLs immediately (preventing duplicate URLs).
      for (const [modelId, existingSourceId] of Object.entries(IN_PLACE_DIGEST_SOURCE_UPGRADES)) {
        const spec = provenanceUpgrades[modelId]
        const prev = existingSourcesById.get(existingSourceId)
        if (!spec || !prev) continue
        const targetUrlNorm = spec.canonicalUrl.trim().toLowerCase()
        const oldUrlNorm = prev.canonical_url.trim().toLowerCase()
        if (oldUrlNorm !== targetUrlNorm || prev.title !== spec.title) {
          const upgraded: PrimarySource = {
            ...prev,
            canonical_url: spec.canonicalUrl,
            title: spec.title,
            authors_or_org: spec.authorsOrOrg,
            source_kind: spec.sourceKind,
            published_at: spec.publishedAt,
            license_spdx: spec.licenseSpdx ?? prev.license_spdx
          }
          stagedSourcesById.set(existingSourceId, upgraded)
          urlToSourceId.set(targetUrlNorm, existingSourceId)
        } else {
          urlToSourceId.set(targetUrlNorm, existingSourceId)
        }
      }

      // 2. Process all Grade D & E primary-source provenance upgrades deterministically
      const upgradeModelIds = Object.keys(provenanceUpgrades).sort((a, b) => a.localeCompare(b))
      for (const modelId of upgradeModelIds) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const spec = provenanceUpgrades[modelId]
        if (!spec || !validModelIds.has(modelId)) {
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const urlKey = spec.canonicalUrl.trim().toLowerCase()
        let targetSourceId = urlToSourceId.get(urlKey)

        if (!targetSourceId) {
          const slug = sanitizeSlug(modelId.replace(/\//g, '-'), 76)
          targetSourceId = `src-enriched-${slug}`
          const prev = existingSourcesById.get(targetSourceId)
          const newSource: PrimarySource = {
            source_id: targetSourceId,
            source_kind: spec.sourceKind,
            title: spec.title,
            authors_or_org: spec.authorsOrOrg,
            published_at: spec.publishedAt,
            captured_at: prev?.captured_at ?? defaultCapturedAt,
            canonical_url: spec.canonicalUrl,
            wayback_url: prev?.wayback_url ?? null,
            license_spdx: spec.licenseSpdx ?? 'Proprietary',
            storage_mode: 'structured_digest_only',
            content_sha256:
              prev?.content_sha256 ??
              sha256Hex(
                JSON.stringify({
                  canonical_url: spec.canonicalUrl,
                  source_kind: spec.sourceKind,
                  title: spec.title,
                  authors_or_org: spec.authorsOrOrg,
                  published_at: spec.publishedAt
                })
              ),
            local_path: prev?.local_path ?? null,
            citation_count: prev?.citation_count ?? null,
            citation_velocity_per_yr: prev?.citation_velocity_per_yr ?? null
          }
          stagedSourcesById.set(targetSourceId, newSource)
          urlToSourceId.set(urlKey, targetSourceId)
        }

        // Re-link Tier-2 model: attach upgraded source_id and strip any replaced weak hub/OpenRouter/stale sibling IDs
        const t2 = getCurrentT2(modelId)
        if (t2) {
          const prevIds = Array.isArray(t2.primary_source_ids) ? t2.primary_source_ids : []
          const cleaned = prevIds.filter((sid) => {
            if (sid === targetSourceId) return true
            if (isDatasetOrRegistrySourceId(sid)) return true
            const srcObj = stagedSourcesById.get(sid) ?? existingSourcesById.get(sid)
            if (!srcObj) return true
            if (isWeakFallbackUrl(srcObj.canonical_url)) return false
            // Drop stale shared source ID if an in-place upgrade reassigned it to a sibling model
            const inPlaceOwner = Object.entries(IN_PLACE_DIGEST_SOURCE_UPGRADES).find(([, s]) => s === sid)?.[0]
            if (inPlaceOwner && inPlaceOwner !== modelId) return false
            return true
          })
          const nextIds = cleaned.includes(targetSourceId) ? cleaned : [...cleaned, targetSourceId]
          const same = nextIds.length === prevIds.length && nextIds.every((v, idx) => v === prevIds[idx])
          if (!same) {
            updatedTier2Map.set(modelId, { ...t2, primary_source_ids: nextIds })
          }
        }
        ctx.prisma.recordIncluded(1)
      }

      // 3. Apply curated primary-verified quantitative spec enrichments
      for (const modelId of Object.keys(specEnrichments).sort((a, b) => a.localeCompare(b))) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const patch = specEnrichments[modelId]
        const cur = getCurrentT2(modelId)
        if (!patch || !cur) {
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const isBuggyMoeActive =
          (patch.architecture_type ?? cur.architecture_type) === 'moe' &&
          cur.params_total_b !== null &&
          cur.params_total_b !== undefined &&
          cur.params_active_b !== null &&
          cur.params_active_b !== undefined &&
          cur.params_active_b >= cur.params_total_b * 0.99
        const nextTotal =
          isBuggyMoeActive && patch.params_total_b !== undefined
            ? patch.params_total_b
            : (cur.params_total_b ?? patch.params_total_b ?? null)
        const rawNextActive =
          isBuggyMoeActive && patch.params_active_b !== undefined
            ? patch.params_active_b
            : (cur.params_active_b ?? patch.params_active_b ?? null)
        const nextActive =
          nextTotal !== null && rawNextActive !== null && rawNextActive > nextTotal * 1.001 ? null : rawNextActive
        const nextArch = patch.architecture_type ?? cur.architecture_type ?? null
        const nextModality = patch.modality_class ?? cur.modality_class
        const nextInputModalities = patch.input_modalities ?? cur.input_modalities
        const nextOutputModalities = patch.output_modalities ?? cur.output_modalities
        const nextOpenness = patch.openness_level ?? cur.openness_level
        const nextLicense = patch.license_spdx ?? cur.license_spdx
        const nextCtx = cur.context_window_tokens ?? patch.context_window_tokens ?? null
        const nextFam = cur.family_id ?? patch.family_id ?? null
        const nextParent =
          cur.parent_model_id ??
          (patch.parent_model_id && patch.parent_model_id !== modelId && validModelIds.has(patch.parent_model_id)
            ? patch.parent_model_id
            : null)
        const hasEmbeddedCjk = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(cur.summary ?? '')
        const nextSummary =
          patch.summary && (isThinSummary(cur.summary) || hasEmbeddedCjk) ? patch.summary : cur.summary

        const changed =
          nextTotal !== (cur.params_total_b ?? null) ||
          nextActive !== (cur.params_active_b ?? null) ||
          nextArch !== (cur.architecture_type ?? null) ||
          nextModality !== cur.modality_class ||
          JSON.stringify(nextInputModalities) !== JSON.stringify(cur.input_modalities) ||
          JSON.stringify(nextOutputModalities) !== JSON.stringify(cur.output_modalities) ||
          nextOpenness !== cur.openness_level ||
          nextLicense !== cur.license_spdx ||
          nextCtx !== (cur.context_window_tokens ?? null) ||
          nextFam !== (cur.family_id ?? null) ||
          nextParent !== (cur.parent_model_id ?? null) ||
          nextSummary !== cur.summary

        if (changed) {
          updatedTier2Map.set(modelId, {
            ...cur,
            modality_class: nextModality,
            input_modalities: nextInputModalities,
            output_modalities: nextOutputModalities,
            openness_level: nextOpenness,
            license_spdx: nextLicense,
            params_total_b: nextTotal,
            params_active_b: nextActive,
            architecture_type: nextArch,
            context_window_tokens: nextCtx,
            family_id: nextFam,
            parent_model_id: nextParent,
            summary: nextSummary
          })
        }
        ctx.prisma.recordIncluded(1)
      }

      // 4. Full-population family_id, verified-dense params_active_b, zero-thin-stubs,
      //    and verified standalone-release (`is_standalone_release`) closure across all Tier-2 models.
      if (runFamilyAndDenseSweep) {
        const orgNameById = new Map<string, string>()
        for (const row of loadCanonicalTable(ctx.rootDir, 'orgs')) {
          if (typeof row.id === 'string' && typeof row.name === 'string') {
            orgNameById.set(row.id, row.name)
          }
        }

        const orDescByExtId = loadCachedOpenRouterDescriptions(ctx.rootDir)
        const orDescByModelId = new Map<string, string>()
        for (const row of loadCanonicalTable(ctx.rootDir, 'aliases')) {
          if (
            row.entity_type === 'model' &&
            row.provider_id === 'openrouter' &&
            typeof row.canonical_id === 'string' &&
            typeof row.external_id === 'string'
          ) {
            const desc = orDescByExtId.get(row.external_id.trim().toLowerCase())
            if (desc && !orDescByModelId.has(row.canonical_id)) {
              orDescByModelId.set(row.canonical_id, desc)
            }
          }
        }

        for (const id of Array.from(tier2ById.keys()).sort((a, b) => a.localeCompare(b))) {
          const cur = getCurrentT2(id)
          if (!cur) continue
          const inferredFam = cur.family_id ?? inferFamilyId(cur.name, cur.org_id)
          const nextStandalone = inferredFam === null
          const denseInf = inferDenseActiveAndArch({
            modelName: cur.name,
            familyId: inferredFam,
            releaseDate: cur.release_date,
            modalityClass: cur.modality_class,
            paramsTotalB: cur.params_total_b ?? null,
            paramsActiveB: cur.params_active_b ?? null,
            paramsNotes: ''
          })
          const nextActive =
            (cur.params_active_b ?? null) === null &&
            (cur.architecture_type ?? null) !== 'moe' &&
            denseInf.activeB !== null
              ? denseInf.activeB
              : (cur.params_active_b ?? null)
          const nextArch = cur.architecture_type ?? denseInf.architectureType

          let nextSummary = cur.summary
          if (isThinSummary(nextSummary)) {
            const candidateModel: ModelRelease = {
              ...cur,
              family_id: inferredFam,
              is_standalone_release: nextStandalone,
              params_active_b: nextActive,
              architecture_type: nextArch
            }
            // Priority 1: cached official OpenRouter description
            let resolvedDesc = orDescByModelId.get(id) ?? null
            // Priority 2: local verbatim permissive HF/GH open-card lead paragraph
            if (!resolvedDesc) {
              const sids = Array.isArray(cur.primary_source_ids) ? cur.primary_source_ids : []
              for (const sid of sids) {
                const srcObj = stagedSourcesById.get(sid) ?? existingSourcesById.get(sid)
                if (
                  srcObj?.local_path?.startsWith('content/sources/open-cards/') &&
                  existsSync(join(ctx.rootDir, srcObj.local_path))
                ) {
                  const intro = extractOpenCardIntroParagraph(
                    readFileSync(join(ctx.rootDir, srcObj.local_path), 'utf-8')
                  )
                  if (intro) {
                    resolvedDesc = intro
                    break
                  }
                }
              }
            }
            // Priority 3: strictly factual metadata-grounded synthesis (zero speculation)
            if (!resolvedDesc) {
              const sids = Array.isArray(cur.primary_source_ids) ? cur.primary_source_ids : []
              const primaryNonDs = sids
                .filter((sid) => !isDatasetOrRegistrySourceId(sid))
                .map((sid) => stagedSourcesById.get(sid) ?? existingSourcesById.get(sid))
                .find((s): s is PrimarySource => s !== undefined)
              resolvedDesc = synthesizeFactualSummary({
                model: candidateModel,
                orgName: orgNameById.get(cur.org_id) ?? cur.org_id,
                primarySourceTitle: primaryNonDs?.title ?? null
              })
            }
            nextSummary = resolvedDesc
          }

          if (
            inferredFam !== (cur.family_id ?? null) ||
            nextStandalone !== (cur.is_standalone_release === true) ||
            nextActive !== (cur.params_active_b ?? null) ||
            nextArch !== (cur.architecture_type ?? null) ||
            nextSummary !== cur.summary
          ) {
            updatedTier2Map.set(id, {
              ...cur,
              family_id: inferredFam,
              is_standalone_release: nextStandalone,
              params_active_b: nextActive,
              architecture_type: nextArch,
              summary: nextSummary
            })
          }
        }
      }

      const sources = Array.from(stagedSourcesById.values()).sort((a, b) => a.source_id.localeCompare(b.source_id))
      const updatedTier2 = Array.from(updatedTier2Map.values()).sort((a, b) => a.id.localeCompare(b.id))

      return {
        databasesQueried: ['model-cards'],
        searchQueryExact: `model-enrichment Wave 3 (${upgradeModelIds.length} HTTP-200 verified Grade D/E URL upgrades + ${Object.keys(specEnrichments).length} primary-verified spec enrichments + full-population family/dense sweep)`,
        tables: {
          ...(sources.length > 0 ? { sources } : {}),
          ...(updatedTier2.length > 0 ? { models_tier2: updatedTier2 } : {})
        }
      }
    }
  }
}

export const modelEnrichmentAdapter: SyncAdapter = createModelEnrichmentAdapter()
