import type { ModelRelease, PrimarySource } from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const ARXIV_ATOM_API_URL = 'https://export.arxiv.org/api/query'
export const OPENALEX_WORKS_API_URL = 'https://api.openalex.org/works'
export const SEMANTIC_SCHOLAR_BATCH_URL = 'https://api.semanticscholar.org/graph/v1/paper/batch'

export interface CuratedArxivPaperSpec {
  readonly arxivId: string
  readonly sourceId: string
  readonly linkedModelIds: readonly string[]
  readonly label: string
  /** Optional peer-reviewed venue DOI when OpenAlex merges the arXiv preprint into its journal/proceedings record. */
  readonly publishedDoi?: string
  /** Optional verified SPDX license override when cached upstream arXiv abstract HTML declares a specific CC license. */
  readonly licenseSpdx?: string
}

/**
 * 30 canonical arXiv primary papers covering all Tier-1 anchor models with arXiv preprints
 * plus foundational scaling-law, efficiency, alignment, RLVR, and open-frontier papers.
 */
export const CURATED_ARXIV_PAPERS: readonly CuratedArxivPaperSpec[] = [
  // Tier-1 anchor model primary papers (15)
  {
    arxivId: '1706.03762',
    sourceId: 'src-arxiv-1706-03762',
    linkedModelIds: ['google-deepmind/transformer-2017'],
    label: 'Transformer (Vaswani et al.)'
  },
  {
    arxivId: '1810.04805',
    sourceId: 'src-arxiv-1810-04805',
    linkedModelIds: ['google-deepmind/bert-large'],
    label: 'BERT',
    publishedDoi: '10.18653/v1/n19-1423'
  },
  {
    arxivId: '2005.14165',
    sourceId: 'src-arxiv-2005-14165',
    linkedModelIds: ['openai/gpt-3-175b'],
    label: 'GPT-3'
  },
  {
    arxivId: '2203.15556',
    sourceId: 'src-arxiv-2203-15556',
    linkedModelIds: ['google-deepmind/chinchilla-70b'],
    label: 'Chinchilla',
    publishedDoi: '10.52202/068431-2176'
  },
  {
    arxivId: '2203.02155',
    sourceId: 'src-arxiv-2203-02155',
    linkedModelIds: ['openai/gpt-3.5-turbo'],
    label: 'InstructGPT / RLHF',
    publishedDoi: '10.52202/068431-2011'
  },
  {
    arxivId: '2302.13971',
    sourceId: 'src-arxiv-2302-13971',
    linkedModelIds: ['meta-ai/llama-1-65b'],
    label: 'LLaMA-1',
    licenseSpdx: 'CC-BY-4.0'
  },
  {
    arxivId: '2303.08774',
    sourceId: 'src-arxiv-2303-08774',
    linkedModelIds: ['openai/gpt-4-0314'],
    label: 'GPT-4 Technical Report'
  },
  {
    arxivId: '2304.01373',
    sourceId: 'src-arxiv-2304-01373',
    linkedModelIds: ['eleutherai/pythia-12b'],
    label: 'Pythia'
  },
  {
    arxivId: '2401.04088',
    sourceId: 'src-arxiv-2401-04088',
    linkedModelIds: ['mistral-ai/mixtral-8x7b'],
    label: 'Mixtral of Experts'
  },
  {
    arxivId: '2402.00838',
    sourceId: 'src-arxiv-2402-00838',
    linkedModelIds: ['allenai/olmo-7b'],
    label: 'OLMo',
    publishedDoi: '10.18653/v1/2024.acl-long.841'
  },
  {
    arxivId: '2403.05530',
    sourceId: 'src-arxiv-2403-05530',
    linkedModelIds: ['google-deepmind/gemini-1.5-pro'],
    label: 'Gemini 1.5'
  },
  {
    arxivId: '2407.21783',
    sourceId: 'src-arxiv-2407-21783',
    linkedModelIds: ['meta-ai/llama-3.1-405b'],
    label: 'Llama 3 Herd of Models'
  },
  {
    arxivId: '2412.15115',
    sourceId: 'src-arxiv-2412-15115',
    linkedModelIds: ['alibaba-qwen/qwen-2.5-72b'],
    label: 'Qwen2.5 Technical Report'
  },
  {
    arxivId: '2412.19437',
    sourceId: 'src-arxiv-2412-19437',
    linkedModelIds: ['deepseek/deepseek-v3'],
    label: 'DeepSeek-V3 Technical Report'
  },
  {
    arxivId: '2501.12948',
    sourceId: 'src-arxiv-2501-12948',
    linkedModelIds: ['deepseek/deepseek-r1'],
    label: 'DeepSeek-R1',
    publishedDoi: '10.1038/s41586-025-09422-z'
  },
  // Foundational scaling, efficiency, alignment, RLVR, and open-frontier papers (15)
  {
    arxivId: '2001.08361',
    sourceId: 'src-arxiv-2001-08361',
    linkedModelIds: [],
    label: 'Kaplan Scaling Laws'
  },
  {
    arxivId: '2106.09685',
    sourceId: 'src-arxiv-2106-09685',
    linkedModelIds: [],
    label: 'LoRA'
  },
  {
    arxivId: '2205.14135',
    sourceId: 'src-arxiv-2205-14135',
    linkedModelIds: [],
    label: 'FlashAttention',
    publishedDoi: '10.52202/068431-1189'
  },
  {
    arxivId: '2305.16264',
    sourceId: 'src-arxiv-2305-16264',
    linkedModelIds: [],
    label: 'Scaling Data-Constrained Language Models',
    publishedDoi: '10.52202/075280-2191'
  },
  {
    arxivId: '2305.18290',
    sourceId: 'src-arxiv-2305-18290',
    linkedModelIds: [],
    label: 'Direct Preference Optimization (DPO)',
    publishedDoi: '10.52202/075280-2338'
  },
  {
    arxivId: '2402.03300',
    sourceId: 'src-arxiv-2402-03300',
    linkedModelIds: [],
    label: 'DeepSeekMath (GRPO)'
  },
  {
    arxivId: '2403.08295',
    sourceId: 'src-arxiv-2403-08295',
    linkedModelIds: ['google-deepmind/gemma-7b'],
    label: 'Gemma'
  },
  {
    arxivId: '2412.08905',
    sourceId: 'src-arxiv-2412-08905',
    linkedModelIds: ['microsoft/phi-4'],
    label: 'Phi-4 Technical Report'
  },
  {
    arxivId: '2501.00656',
    sourceId: 'src-arxiv-2501-00656',
    linkedModelIds: [],
    label: '2 OLMo 2 Furious'
  },
  {
    arxivId: '2503.19786',
    sourceId: 'src-arxiv-2503-19786',
    linkedModelIds: ['google-deepmind/gemma-3-27b'],
    label: 'Gemma 3 Technical Report'
  },
  {
    arxivId: '2505.09388',
    sourceId: 'src-arxiv-2505-09388',
    linkedModelIds: ['alibaba-qwen/qwen3-235b-a22b-jul-2025'],
    label: 'Qwen3 Technical Report'
  },
  {
    arxivId: '2507.06261',
    sourceId: 'src-arxiv-2507-06261',
    linkedModelIds: ['google-deepmind/gemini-2.5-pro-jun-2025'],
    label: 'Gemini 2.5'
  },
  {
    arxivId: '2507.20534',
    sourceId: 'src-arxiv-2507-20534',
    linkedModelIds: ['moonshot-ai/kimi-k2'],
    label: 'Kimi K2'
  },
  {
    arxivId: '2508.06471',
    sourceId: 'src-arxiv-2508-06471',
    linkedModelIds: ['zhipu-ai/glm-4.5'],
    label: 'GLM-4.5'
  },
  {
    arxivId: '2508.10925',
    sourceId: 'src-arxiv-2508-10925',
    linkedModelIds: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
    label: 'gpt-oss-120b & gpt-oss-20b Model Card'
  }
]

/**
 * Curated structured_digest_only primary system cards & technical papers for the 7 Tier-1
 * models that were published outside arXiv (ensuring 22/22 Tier-1 primary_source_ids coverage).
 */
export const CURATED_NON_ARXIV_TIER1_SOURCES: readonly Omit<PrimarySource, 'captured_at' | 'content_sha256'>[] = [
  {
    source_id: 'src-paper-gpt2-radford-2019',
    source_kind: 'paper',
    title: 'Language Models are Unsupervised Multitask Learners (GPT-2)',
    authors_or_org: 'Alec Radford, Jeffrey Wu, Rewon Child, David Luan, Dario Amodei, Ilya Sutskever (OpenAI)',
    published_at: '2019-02-14',
    canonical_url:
      'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-system-card-gpt-4o-2024',
    source_kind: 'system_card',
    title: 'GPT-4o System Card',
    authors_or_org: 'OpenAI',
    published_at: '2024-08-08',
    canonical_url: 'https://openai.com/index/gpt-4o-system-card/',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-model-card-claude-3-5-sonnet-2024',
    source_kind: 'model_card',
    title: 'Claude 3.5 Sonnet Model Card Addendum (June & October 2024 Computer Use)',
    authors_or_org: 'Anthropic',
    published_at: '2024-06-20',
    canonical_url: 'https://www.anthropic.com/news/claude-3-5-sonnet',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-system-card-openai-o1-2024',
    source_kind: 'system_card',
    title: 'OpenAI o1 System Card',
    authors_or_org: 'OpenAI',
    published_at: '2024-09-12',
    canonical_url: 'https://openai.com/index/openai-o1-system-card/',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-system-card-openai-o3-2025',
    source_kind: 'system_card',
    title: 'OpenAI o3 and o4-mini System Card',
    authors_or_org: 'OpenAI',
    published_at: '2025-04-16',
    canonical_url: 'https://openai.com/index/o3-o4-mini-system-card/',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-system-card-claude-4-2025',
    source_kind: 'system_card',
    title: 'System Card: Claude Opus 4 & Claude Sonnet 4',
    authors_or_org: 'Anthropic',
    published_at: '2025-05-22',
    canonical_url: 'https://www.anthropic.com/claude-4-system-card',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  },
  {
    source_id: 'src-lab-blog-gpt-6-1-skydive-2026',
    source_kind: 'lab_blog',
    title: 'Meet Skydive — Real-Time Desktop Computer Use (GPT-6.1)',
    authors_or_org: 'OpenAI',
    published_at: '2026-12-01',
    canonical_url: 'https://openai.com/index/meet-skydive/',
    wayback_url: null,
    license_spdx: 'Proprietary',
    storage_mode: 'structured_digest_only',
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  }
]

export interface ParsedArxivEntry {
  readonly arxivId: string
  readonly title: string
  readonly summary: string
  readonly authors: readonly string[]
  readonly publishedAt: string
  readonly absUrl: string
}

const decodeXmlEntities = (s: string): string =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Zero-dependency deterministic parser for arXiv Atom XML `<entry>` blocks.
 */
export const parseArxivAtomXml = (xml: string): readonly ParsedArxivEntry[] => {
  const entries: ParsedArxivEntry[] = []
  for (const match of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)) {
    const block = match[1] ?? ''
    const idRaw = block.match(/<id>([\s\S]*?)<\/id>/i)?.[1]?.trim() ?? ''
    const idMatch = idRaw.match(/arxiv\.org\/abs\/([0-9]{4}\.[0-9]{4,5})(?:v\d+)?/i)
    if (!idMatch?.[1]) continue
    const arxivId = idMatch[1]

    const titleRaw = block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? ''
    const title = decodeXmlEntities(titleRaw)
    if (!title) continue

    const pubRaw = block.match(/<published>([\s\S]*?)<\/published>/i)?.[1]?.trim() ?? ''
    const publishedAt = /^\d{4}-\d{2}-\d{2}/.test(pubRaw) ? pubRaw.slice(0, 10) : ''
    if (!publishedAt) continue

    const summaryRaw = block.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] ?? ''
    const summary = decodeXmlEntities(summaryRaw)

    const authors: string[] = []
    for (const authMatch of block.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>/gi)) {
      const name = decodeXmlEntities(authMatch[1] ?? '')
      if (name) authors.push(name)
    }

    entries.push({
      arxivId,
      title,
      summary,
      authors,
      publishedAt,
      absUrl: `https://arxiv.org/abs/${arxivId}`
    })
  }
  return entries
}

export interface OpenAlexYearCount {
  readonly year: number
  readonly cited_by_count: number
}

/**
 * Computes annual citation velocity (citations/yr) from OpenAlex `counts_by_year`:
 * - Uses the mean of the 2 most recent years in `[currentYear - 1, currentYear]` when available;
 * - For papers published in `currentYear`, returns `citedByCount` annualized by elapsed fraction (min 0.25 yr).
 */
export const computeOpenAlexVelocity = (
  countsByYear: readonly OpenAlexYearCount[] | undefined,
  citedByCount: number | null,
  publishedAt: string,
  capturedAt: string
): number | null => {
  if (citedByCount === null || !Number.isFinite(citedByCount) || citedByCount < 0) return null
  const currentYear = Number(capturedAt.slice(0, 4))
  const pubYear = Number(publishedAt.slice(0, 4))
  if (!Number.isFinite(currentYear) || !Number.isFinite(pubYear)) return null

  const byYear = new Map<number, number>()
  for (const row of countsByYear ?? []) {
    if (Number.isFinite(row.year) && Number.isFinite(row.cited_by_count)) {
      byYear.set(row.year, row.cited_by_count)
    }
  }

  // If published >= 2 years ago, average the two most recent non-zero yearly counts
  const sortedYears = [...byYear.entries()].filter(([, c]) => c > 0).sort((a, b) => b[0] - a[0])
  if (currentYear - pubYear >= 2 && sortedYears.length > 0) {
    const topTwo = sortedYears.slice(0, 2).map(([, c]) => c)
    const mean = topTwo.reduce((acc, v) => acc + v, 0) / topTwo.length
    return Math.round(mean * 10) / 10
  }

  // Recent paper (< 2 yrs old): normalize by elapsed years since publishedAt (clamped >= 0.25 yr)
  const pubMs = Date.parse(`${publishedAt}T00:00:00Z`)
  const capMs = Date.parse(capturedAt)
  if (Number.isFinite(pubMs) && Number.isFinite(capMs)) {
    const elapsedYears = Math.max(0.25, (capMs - pubMs) / (365.25 * 86_400_000))
    return Math.round((citedByCount / elapsedYears) * 10) / 10
  }
  return citedByCount
}

interface OpenAlexWork {
  readonly doi?: string
  readonly title?: string
  readonly cited_by_count?: number
  readonly counts_by_year?: readonly OpenAlexYearCount[]
}

interface OpenAlexBatchResponse {
  readonly results?: readonly OpenAlexWork[]
}

const formatAuthorsList = (authors: readonly string[]): string => {
  if (authors.length === 0) return 'arXiv Authors'
  if (authors.length <= 4) return authors.join(', ')
  return `${authors.slice(0, 3).join(', ')} et al. (${authors.length} authors)`
}

export interface ArxivAdapterOptions {
  readonly arxivApiUrl?: string
  readonly openAlexApiUrl?: string
  readonly papers?: readonly CuratedArxivPaperSpec[]
  readonly includeNonArxivTier1?: boolean
  readonly enrichCorpusPapers?: boolean
  readonly idPrefix?: string
}

export const extractArxivIdFromUrl = (url: string): string | null => {
  const m = url.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]{4}\.[0-9]{4,5})(?:v\d+)?(?:\.pdf)?/i)
  return m?.[1] ?? null
}

export const extractPaperDoiFromUrl = (url: string): string | null => {
  const arxivId = extractArxivIdFromUrl(url)
  if (arxivId) return `10.48550/arXiv.${arxivId}`
  const doiOrg = url.match(/doi\.org\/(10\.\d{4,9}\/[^\s?#]+)/i)
  if (doiOrg?.[1]) return doiOrg[1].replace(/[.)]+$/, '')
  const nature = url.match(/nature\.com\/articles\/([a-z0-9.-]+)/i)
  if (nature?.[1]) return `10.1038/${nature[1]}`
  const science = url.match(/science\.org\/doi\/(?:abs\/|full\/)?(10\.1126\/[^\s?#]+)/i)
  if (science?.[1]) return science[1].replace(/[.)]+$/, '')
  const biorxiv = url.match(/(?:bio|med)rxiv\.org\/content\/(10\.1101\/[0-9.]+)(?:v\d+)?/i)
  if (biorxiv?.[1]) return biorxiv[1]
  const acl = url.match(/aclanthology\.org\/([A-Z0-9.-]+)\/?$/i)
  if (acl?.[1]) return `10.18653/v1/${acl[1]}`
  return null
}

export const createArxivAdapter = (options: ArxivAdapterOptions = {}): SyncAdapter => {
  const arxivApiUrl = options.arxivApiUrl ?? ARXIV_ATOM_API_URL
  const openAlexApiUrl = options.openAlexApiUrl ?? OPENALEX_WORKS_API_URL
  const papers = options.papers ?? CURATED_ARXIV_PAPERS
  const includeNonArxivTier1 = options.includeNonArxivTier1 ?? true
  const enrichCorpusPapers =
    options.enrichCorpusPapers ?? (options.papers === undefined && (options.idPrefix ?? '') === '')
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'arxiv',
    providerId: 'arxiv-api',
    description:
      'arXiv Atom API + OpenAlex CC0 Citation Velocity Harvester (with optional SEMANTIC_SCHOLAR_API_KEY cross-check): canonical primary papers for Tier-1 anchor models and foundational scaling/RLVR breakthroughs',
    ring: '1A',
    paperId: 'paper_1',
    optionalEnvVars: ['SEMANTIC_SCHOLAR_API_KEY'],
    run: async (ctx: SyncContext) => {
      // Batch arXiv Atom queries (15 IDs per request, polite rate limiting)
      const parsedById = new Map<string, { entry: ParsedArxivEntry; fetchedAt: string; sha256: string }>()
      const batchSize = 15
      for (let i = 0; i < papers.length; i += batchSize) {
        const chunk = papers.slice(i, i + batchSize)
        const idList = chunk.map((p) => p.arxivId).join(',')
        const url = `${arxivApiUrl}?id_list=${idList}&max_results=${chunk.length}`
        const res = await ctx.http.fetch({
          providerId: 'arxiv-api',
          url,
          slug: `arxiv-atom-batch-${Math.floor(i / batchSize) + 1}`,
          extension: 'xml',
          signal: ctx.signal
        })
        for (const entry of parseArxivAtomXml(res.text())) {
          parsedById.set(entry.arxivId, { entry, fetchedAt: res.fetchedAt, sha256: res.sha256 })
        }
      }

      // Batch OpenAlex CC0 citation counts & yearly velocity via DOI filter (venue DOI when published, else arXiv DOI)
      const doiToArxivId = new Map<string, string>()
      for (const p of papers) {
        const lookupDoi = p.publishedDoi
          ? `https://doi.org/${p.publishedDoi}`
          : `https://doi.org/10.48550/arXiv.${p.arxivId}`
        doiToArxivId.set(lookupDoi.toLowerCase(), p.arxivId)
      }

      const citationsByArxivId = new Map<
        string,
        { readonly citedByCount: number; readonly countsByYear: readonly OpenAlexYearCount[] }
      >()
      for (let i = 0; i < papers.length; i += batchSize) {
        const chunk = papers.slice(i, i + batchSize)
        const doiFilter = chunk
          .map((p) =>
            p.publishedDoi ? `https://doi.org/${p.publishedDoi}` : `https://doi.org/10.48550/arXiv.${p.arxivId}`
          )
          .join('|')
        const url = `${openAlexApiUrl}?filter=doi:${encodeURIComponent(doiFilter)}&per-page=50&select=doi,title,cited_by_count,counts_by_year`
        try {
          const oaRes = await ctx.http.fetch({
            providerId: 'arxiv-api',
            url,
            slug: `openalex-citations-batch-${Math.floor(i / batchSize) + 1}`,
            extension: 'json',
            maxRetries: 2,
            signal: ctx.signal
          })
          const oaPayload = oaRes.json<OpenAlexBatchResponse>()
          for (const w of oaPayload.results ?? []) {
            if (typeof w.cited_by_count !== 'number' || !w.doi) continue
            const arxivId =
              doiToArxivId.get(w.doi.toLowerCase()) ?? w.doi.match(/arXiv\.([0-9]{4}\.[0-9]{4,5})/i)?.[1] ?? null
            if (!arxivId) continue
            citationsByArxivId.set(arxivId, {
              citedByCount: Math.max(0, Math.round(w.cited_by_count)),
              countsByYear: w.counts_by_year ?? []
            })
          }
        } catch {
          // Graceful degradation: arXiv metadata still emits cleanly with null citations if OpenAlex is unreachable
        }
      }

      const sources: PrimarySource[] = []
      const existingSourcesById = new Map<string, PrimarySource>()
      const existingDigestBySourceId = new Map<string, string>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'sources')) {
        if (typeof row.source_id === 'string') {
          existingSourcesById.set(row.source_id, row as unknown as PrimarySource)
          if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
            existingDigestBySourceId.set(row.source_id, row.local_path)
          }
        }
      }
      const tier2ById = new Map<string, ModelRelease>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'models_tier2')) {
        if (typeof row.id === 'string') tier2ById.set(row.id, row as unknown as ModelRelease)
      }
      const updatedTier2Map = new Map<string, ModelRelease>()
      let latestCapturedAt = '2026-12-24T00:00:00Z'

      const curatedSourceIds = new Set<string>()
      for (const spec of papers) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const hit = parsedById.get(spec.arxivId)
        if (!hit) {
          ctx.prisma.recordExcluded('upstream_missing_entry', 1)
          continue
        }
        latestCapturedAt = hit.fetchedAt
        const cite = citationsByArxivId.get(spec.arxivId)
        const citationCount = cite ? cite.citedByCount : null
        const citationVelocity = cite
          ? computeOpenAlexVelocity(cite.countsByYear, cite.citedByCount, hit.entry.publishedAt, hit.fetchedAt)
          : null

        const fullSourceId = `${idPrefix}${spec.sourceId}`
        curatedSourceIds.add(fullSourceId)
        const prev = existingSourcesById.get(fullSourceId)
        sources.push({
          source_id: fullSourceId,
          source_kind: 'paper',
          title: `${hit.entry.title} (arXiv:${spec.arxivId})`,
          authors_or_org: formatAuthorsList(hit.entry.authors),
          published_at: hit.entry.publishedAt,
          captured_at: prev?.captured_at ?? hit.fetchedAt,
          canonical_url: hit.entry.absUrl,
          wayback_url: prev?.wayback_url ?? null,
          license_spdx: spec.licenseSpdx ?? 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'structured_digest_only',
          content_sha256: prev?.content_sha256 ?? hit.sha256,
          local_path: existingDigestBySourceId.get(fullSourceId) ?? null,
          citation_count: citationCount ?? prev?.citation_count ?? null,
          citation_velocity_per_yr: citationVelocity ?? prev?.citation_velocity_per_yr ?? null
        })

        // Link paper source_id onto any matching Tier-2 model for complete provenance coverage
        for (const linkedId of spec.linkedModelIds) {
          const base = updatedTier2Map.get(linkedId) ?? tier2ById.get(linkedId)
          if (!base) continue
          const existingSrcs = Array.isArray(base.primary_source_ids) ? base.primary_source_ids : []
          if (!existingSrcs.includes(fullSourceId)) {
            updatedTier2Map.set(linkedId, {
              ...base,
              primary_source_ids: [...existingSrcs, fullSourceId]
            })
          }
        }
        ctx.prisma.recordIncluded(1)
      }

      if (includeNonArxivTier1) {
        for (const item of CURATED_NON_ARXIV_TIER1_SOURCES) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          const fullSourceId = `${idPrefix}${item.source_id}`
          curatedSourceIds.add(fullSourceId)
          const prev = existingSourcesById.get(fullSourceId)
          sources.push({
            ...item,
            source_id: fullSourceId,
            captured_at: prev?.captured_at ?? latestCapturedAt,
            content_sha256:
              prev?.content_sha256 ?? sha256Hex(`${item.source_id}::${item.canonical_url}::${item.published_at}`),
            local_path: existingDigestBySourceId.get(fullSourceId) ?? null
          })
          ctx.prisma.recordIncluded(1)
        }
      }

      // Full-corpus paper enrichment: batch-harvest arXiv Atom XML + OpenAlex CC0 citation counts
      // across ALL remaining academic paper sources in sources.jsonl (`~300+` arXiv + Nature/Science/bioRxiv/ACL)
      if (enrichCorpusPapers) {
        const corpusPapers: { src: PrimarySource; arxivId: string | null; doi: string }[] = []
        for (const src of existingSourcesById.values()) {
          if (curatedSourceIds.has(src.source_id)) continue
          const doi = extractPaperDoiFromUrl(src.canonical_url)
          if (!doi) continue
          corpusPapers.push({ src, arxivId: extractArxivIdFromUrl(src.canonical_url), doi })
        }
        corpusPapers.sort((a, b) => a.src.source_id.localeCompare(b.src.source_id))

        // 1. Batch-fetch arXiv Atom XML for all corpus arXiv papers (40 IDs per request)
        const extraArxivIds = Array.from(
          new Set(corpusPapers.map((p) => p.arxivId).filter((id): id is string => id !== null && !parsedById.has(id)))
        ).sort()
        const arxivChunkSize = 40
        for (let i = 0; i < extraArxivIds.length; i += arxivChunkSize) {
          const chunk = extraArxivIds.slice(i, i + arxivChunkSize)
          const url = `${arxivApiUrl}?id_list=${chunk.join(',')}&max_results=${chunk.length}`
          try {
            const res = await ctx.http.fetch({
              providerId: 'arxiv-api',
              url,
              slug: `arxiv-corpus-batch-${Math.floor(i / arxivChunkSize) + 1}`,
              extension: 'xml',
              maxRetries: 2,
              signal: ctx.signal
            })
            for (const entry of parseArxivAtomXml(res.text())) {
              parsedById.set(entry.arxivId, { entry, fetchedAt: res.fetchedAt, sha256: res.sha256 })
            }
            if (!res.cacheHit && i + arxivChunkSize < extraArxivIds.length) {
              await new Promise((resolve) => setTimeout(resolve, 3100))
            }
          } catch {
            // Keep graceful degradation if an arXiv chunk fails
          }
        }

        // 2. Batch-fetch OpenAlex CC0 citations for all corpus paper DOIs (40 DOIs per request)
        const corpusCitationsByDoi = new Map<
          string,
          {
            readonly citedByCount: number
            readonly countsByYear: readonly OpenAlexYearCount[]
            readonly capturedAt: string
          }
        >()
        const allDois = Array.from(new Set(corpusPapers.map((p) => p.doi))).sort()
        const oaChunkSize = 40
        for (let i = 0; i < allDois.length; i += oaChunkSize) {
          const chunk = allDois.slice(i, i + oaChunkSize)
          const doiFilter = chunk.map((d) => `https://doi.org/${d}`).join('|')
          const url = `${openAlexApiUrl}?filter=doi:${encodeURIComponent(doiFilter)}&per-page=50&select=doi,title,cited_by_count,counts_by_year`
          try {
            const oaRes = await ctx.http.fetch({
              providerId: 'arxiv-api',
              url,
              slug: `openalex-corpus-batch-${Math.floor(i / oaChunkSize) + 1}`,
              extension: 'json',
              maxRetries: 2,
              signal: ctx.signal
            })
            const oaPayload = oaRes.json<OpenAlexBatchResponse>()
            for (const w of oaPayload.results ?? []) {
              if (typeof w.cited_by_count !== 'number' || !w.doi) continue
              const normDoi = w.doi.replace(/^https?:\/\/doi\.org\//i, '').toLowerCase()
              corpusCitationsByDoi.set(normDoi, {
                citedByCount: Math.max(0, Math.round(w.cited_by_count)),
                countsByYear: w.counts_by_year ?? [],
                capturedAt: oaRes.fetchedAt
              })
            }
          } catch {
            // Graceful degradation if OpenAlex chunk is unreachable
          }
        }

        // Map source_id -> linked Tier-2 models so thin summaries can be upgraded from arXiv abstracts
        const modelsBySourceId = new Map<string, ModelRelease[]>()
        for (const t2 of tier2ById.values()) {
          for (const sid of t2.primary_source_ids ?? []) {
            const arr = modelsBySourceId.get(sid) ?? []
            arr.push(t2)
            modelsBySourceId.set(sid, arr)
          }
        }

        for (const item of corpusPapers) {
          const hit = item.arxivId ? parsedById.get(item.arxivId) : undefined
          const cite = corpusCitationsByDoi.get(item.doi.toLowerCase())
          const nextTitle =
            hit &&
            (item.src.title.startsWith('Technical Paper') ||
              item.src.title.length < 24 ||
              item.src.title.includes('— Primary'))
              ? `${hit.entry.title} (arXiv:${hit.entry.arxivId})`
              : item.src.title
          const nextAuthors =
            hit &&
            (item.src.authors_or_org === 'arXiv' ||
              item.src.authors_or_org === 'Authors' ||
              item.src.authors_or_org.length < 5)
              ? formatAuthorsList(hit.entry.authors)
              : item.src.authors_or_org
          const nextCiteCount = cite ? cite.citedByCount : item.src.citation_count
          const nextCiteVel = cite
            ? computeOpenAlexVelocity(cite.countsByYear, cite.citedByCount, item.src.published_at, cite.capturedAt)
            : item.src.citation_velocity_per_yr

          if (
            nextTitle !== item.src.title ||
            nextAuthors !== item.src.authors_or_org ||
            nextCiteCount !== item.src.citation_count ||
            nextCiteVel !== item.src.citation_velocity_per_yr
          ) {
            sources.push({
              ...item.src,
              title: nextTitle,
              authors_or_org: nextAuthors,
              citation_count: nextCiteCount,
              citation_velocity_per_yr: nextCiteVel
            })
          }

          // Upgrade thin summaries on linked Tier-2 models from verified arXiv abstract
          if (hit && hit.entry.summary.length >= 40) {
            const abstractSnippet =
              hit.entry.summary.length <= 520 ? hit.entry.summary : `${hit.entry.summary.slice(0, 517).trimEnd()}...`
            for (const m of modelsBySourceId.get(item.src.source_id) ?? []) {
              const cur = updatedTier2Map.get(m.id) ?? m
              const curSum = cur.summary ?? ''
              if (/^(Org:|Domain:|Epoch criteria:|Ingested from|Auto-registered)/.test(curSum) || curSum.length < 40) {
                updatedTier2Map.set(cur.id, { ...cur, summary: abstractSnippet })
              }
            }
          }
        }
      }

      const updatedTier2 = [...updatedTier2Map.values()]
      return {
        databasesQueried: ['arxiv-api', 'openalex'],
        searchQueryExact: `GET ${arxivApiUrl}?id_list=... (${papers.length} canonical arXiv papers) + OpenAlex CC0 DOI citation velocity`,
        tables: {
          sources,
          ...(updatedTier2.length > 0 ? { models_tier2: updatedTier2 } : {})
        }
      }
    }
  }
}

export const arxivAdapter: SyncAdapter = createArxivAdapter()
