import type {
  FieldTokenStockObservation,
  PrimarySource,
  SubProviderRecord,
  TrainingDataSource
} from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const SCOLARY_BASE_URL = 'https://scolary.com'
export const SCOLARY_CATEGORIES = ['planning', 'exploring', 'analyzing', 'documenting', 'publishing'] as const
export const SCOLARY_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'
export const OPENALEX_POLITE_UA = 'ai-research/0.1 (mailto:research@ai-research.org)'

export const PREPRINT_BIOBANK_ENDPOINTS = {
  arxivMonthlyCsv: 'https://arxiv.org/stats/get_monthly_submissions',
  ncbiPubmedCount:
    'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=all[sb]&rettype=count&retmode=json',
  ncbiPmcTotalCount:
    'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pmc&term=all[sb]&rettype=count&retmode=json',
  ncbiPmcOaCount:
    'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pmc&term=open+access[filter]&rettype=count&retmode=json',
  biorxivDetails: 'https://api.biorxiv.org/details/biorxiv/2013-01-01/2026-12-31/0',
  medrxivDetails: 'https://api.biorxiv.org/details/medrxiv/2019-01-01/2026-12-31/0',
  chemrxivOpenAlex: 'https://api.openalex.org/sources/S4393918830',
  ssrnOpenAlex: 'https://api.openalex.org/works?filter=primary_location.source.id:S4210172589&per-page=1',
  zenodoAll: 'https://zenodo.org/api/records?size=1',
  zenodoPublications: 'https://zenodo.org/api/records?type=publication&size=1',
  halTotal: 'https://api.archives-ouvertes.fr/search/?q=*:*&rows=0&wt=json',
  doajArticles: 'https://doaj.org/api/search/articles/*?pageSize=1',
  openairePublications: 'https://api.openaire.eu/search/publications?size=1&format=json',
  rcsbPdbHoldings: 'https://data.rcsb.org/rest/v1/holdings/current/entry_ids',
  uniprotFacets: 'https://rest.uniprot.org/uniprotkb/search?query=*&facets=reviewed&size=0&format=json',
  genbankReleaseNotes: 'https://ftp.ncbi.nih.gov/genbank/gbrel.txt'
} as const

export interface DecodedScolaryTool {
  readonly slug: string
  readonly name: string
  readonly description: string | null
  readonly category: string
  readonly isFree: boolean
  readonly isOpenSource: boolean | null
  readonly fieldOfScience: string | null
  readonly listedSince: string | null
}

/**
 * Pure deterministic decoder for Astro `<astro-island props="...">` serialized tuple JSON:
 * - `[0]` (1-element sentinel) -> `null` (`undefined` in Astro devalue)
 * - `[0, primitiveOrObject]` -> primitive or recursively decoded plain object
 * - `[1, array]` -> recursively decoded array
 */
export const decodeAstroTupleValue = (val: unknown): unknown => {
  if (!Array.isArray(val) || val.length === 0 || typeof val[0] !== 'number') {
    return val
  }
  if (val.length === 1 && val[0] === 0) {
    return null
  }
  if (val.length !== 2) {
    return val
  }
  const [tag, inner] = val as [number, unknown]
  if (tag === 0) {
    if (inner !== null && typeof inner === 'object' && !Array.isArray(inner)) {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(inner as Record<string, unknown>)) {
        out[k] = decodeAstroTupleValue(v)
      }
      return out
    }
    return inner
  }
  if (tag === 1 && Array.isArray(inner)) {
    return inner.map((item) => decodeAstroTupleValue(item))
  }
  return inner
}

const unescapeHtmlAttr = (raw: string): string =>
  raw
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")

const normalizeText = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null
  const cleaned = raw
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned.length > 0 ? cleaned : null
}

export const sanitizeScolarySlugId = (slug: string): string => {
  const cleaned = slug
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
  return cleaned.length > 0 ? cleaned : 'tool'
}

export const extractScolaryCategoryTools = (html: string): readonly DecodedScolaryTool[] => {
  const results: DecodedScolaryTool[] = []
  for (const match of html.matchAll(/<astro-island\b([^>]*)>/gi)) {
    const attrs = match[1] ?? ''
    const propsMatch = attrs.match(/props="([^"]*)"/i)
    const propsRaw = propsMatch?.[1]
    if (!propsRaw?.includes('slug')) continue

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(unescapeHtmlAttr(propsRaw)) as Record<string, unknown>
    } catch {
      continue
    }

    for (const val of Object.values(parsed)) {
      const decoded = decodeAstroTupleValue(val)
      if (!Array.isArray(decoded) || decoded.length === 0) continue
      const first = decoded[0] as Record<string, unknown> | undefined
      if (!first || typeof first !== 'object' || typeof first.slug !== 'string' || typeof first.name !== 'string') {
        continue
      }

      for (const item of decoded) {
        if (!item || typeof item !== 'object') continue
        const rec = item as Record<string, unknown>
        const slug = normalizeText(rec.slug)
        const name = normalizeText(rec.name)
        if (!slug || !name) continue
        const category = normalizeText(rec.categoryName) ?? normalizeText(rec.category) ?? 'Uncategorized'
        const isFree = typeof rec.isFree === 'boolean' ? rec.isFree : true
        const isOpenSource = typeof rec.isOpenSource === 'boolean' ? rec.isOpenSource : null
        const description = normalizeText(rec.description)
        const fieldOfScience = normalizeText(rec.fieldOfScience)
        const listedSince = normalizeText(rec.listedSince)
        results.push({
          slug,
          name,
          description,
          category,
          isFree,
          isOpenSource,
          fieldOfScience,
          listedSince
        })
      }
    }
  }
  return results
}

export interface ParsedArxivMonthlyStats {
  readonly totalSubmissions: number
  readonly monthsCount: number
  readonly latestMonth: string | null
  readonly latestMonthSubmissions: number
}

export const parseArxivMonthlySubmissionsCsv = (csv: string): ParsedArxivMonthlyStats => {
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  let totalSubmissions = 0
  let monthsCount = 0
  let latestMonth: string | null = null
  let latestMonthSubmissions = 0

  for (let i = 1; i < lines.length; i += 1) {
    const parts = (lines[i] ?? '').split(',')
    const month = parts[0]?.trim() ?? ''
    const subs = Number(parts[1]?.trim())
    if (!/^\d{4}-\d{2}/.test(month) || !Number.isFinite(subs) || subs < 0) continue
    const rounded = Math.round(subs)
    totalSubmissions += rounded
    monthsCount += 1
    latestMonth = month
    latestMonthSubmissions = rounded
  }
  return { totalSubmissions, monthsCount, latestMonth, latestMonthSubmissions }
}

export interface ParsedGenBankRelease {
  readonly releaseVersion: string | null
  readonly releaseDateLabel: string | null
  readonly traditionalSequences: number
  readonly traditionalBases: number
  readonly wgsSequences: number
  readonly wgsBases: number
}

export const parseGenBankReleaseNotes = (text: string): ParsedGenBankRelease => {
  const relMatch = text.match(/NCBI-GenBank Flat File Release\s+([0-9.]+)/i)
  const dateMatch = text.match(/Genetic Sequence Data Bank[\s\r\n]+([A-Z][a-z]+\s+\d{1,2}\s+\d{4})/i)
  const tradMatch = text.match(/([\d,]+)\s+sequences,\s*([\d,]+)\s+bases,\s*for traditional GenBank records/i)
  const wgsMatch = text.match(
    /([\d,]+)\s+sequences,\s*([\d,]+)\s+bases,\s*for set-based\s*\(WGS\/TSA\/TLS\)\s*records/i
  )
  const toInt = (s: string | undefined): number => (s ? Number.parseInt(s.replace(/,/g, ''), 10) : 0)

  return {
    releaseVersion: relMatch?.[1] ?? null,
    releaseDateLabel: dateMatch?.[1]?.trim() ?? null,
    traditionalSequences: toInt(tradMatch?.[1]),
    traditionalBases: toInt(tradMatch?.[2]),
    wgsSequences: toInt(wgsMatch?.[1]),
    wgsBases: toInt(wgsMatch?.[2])
  }
}

interface NcbiEsearchResponse {
  readonly esearchresult?: { readonly count?: string }
}

interface BiorxivDetailsResponse {
  readonly messages?: readonly {
    readonly count_new_papers?: string | number
    readonly total?: string | number
  }[]
}

interface OpenAlexSourceResponse {
  readonly works_count?: number
}

interface OpenAlexMetaResponse {
  readonly meta?: { readonly count?: number }
}

interface ZenodoRecordsResponse {
  readonly hits?: { readonly total?: number }
}

interface HalSearchResponse {
  readonly response?: { readonly numFound?: number }
}

interface DoajSearchResponse {
  readonly total?: number
}

interface OpenAireSearchResponse {
  readonly response?: {
    readonly header?: {
      readonly total?: { readonly $?: number | string }
    }
  }
}

interface UniProtFacetsResponse {
  readonly facets?: readonly {
    readonly name?: string
    readonly values?: readonly {
      readonly value?: string
      readonly count?: number
    }[]
  }[]
}

const SCOLARY_DESCRIPTION_ENRICHMENTS: Readonly<Record<string, string>> = {
  draft: 'Version-controlled distraction-free collaborative writing and manuscript editing workspace for researchers.',
  gimp: 'GNU Image Manipulation Program: free and open-source raster graphics editor used for scientific figure preparation.'
}

const parsePositiveInt = (val: unknown): number => {
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0) return Math.round(val)
  if (typeof val === 'string') {
    const n = Number.parseInt(val.replace(/,/g, '').trim(), 10)
    if (Number.isFinite(n) && n >= 0) return n
  }
  return 0
}

export interface ScolaryAdapterOptions {
  readonly scolaryBaseUrl?: string
  readonly categories?: readonly string[]
  readonly endpoints?: Readonly<Partial<typeof PREPRINT_BIOBANK_ENDPOINTS>>
  readonly includePreprintBiobanks?: boolean
  readonly idPrefix?: string
}

export const createScolaryAdapter = (options: ScolaryAdapterOptions = {}): SyncAdapter => {
  const scolaryBaseUrl = (options.scolaryBaseUrl ?? SCOLARY_BASE_URL).replace(/\/+$/, '')
  const categories = options.categories ?? SCOLARY_CATEGORIES
  const endpoints = { ...PREPRINT_BIOBANK_ENDPOINTS, ...options.endpoints }
  const includePreprintBiobanks = options.includePreprintBiobanks ?? true
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'scolary',
    providerId: 'scolary',
    description:
      'Scolary 335-Tool Astro JSON Decoder + Live Zero-Auth Preprint, Repository & Bio-Bank Metadata Harvester (arXiv, PubMed/PMC, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ/SSRN/OpenAIRE, RCSB PDB, UniProtKB, NCBI GenBank)',
    ring: '1B',
    paperId: 'paper_2',
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': SCOLARY_USER_AGENT }
      const oaHeaders = { 'User-Agent': OPENALEX_POLITE_UA }

      // 1. Fetch Scolary's 5 category pages and decode Astro <astro-island props> tuple JSON
      const seenSlugs = new Set<string>()
      const scolaryRows: SubProviderRecord[] = []
      const scolaryHashes: string[] = []
      let capturedAt = '2026-12-25T00:00:00Z'

      for (const cat of categories) {
        const res = await ctx.http.fetch({
          providerId: 'scolary',
          url: `${scolaryBaseUrl}/category/${cat}`,
          slug: `scolary-category-${cat}`,
          extension: 'html',
          headers,
          signal: ctx.signal
        })
        if (scolaryHashes.length === 0) capturedAt = res.fetchedAt
        scolaryHashes.push(`${cat}:${res.sha256}`)

        for (const tool of extractScolaryCategoryTools(res.text())) {
          ctx.prisma.recordIdentified(1)
          const slugKey = tool.slug.toLowerCase()
          if (seenSlugs.has(slugKey)) {
            ctx.prisma.recordDeduplicated(1)
            continue
          }
          seenSlugs.add(slugKey)
          ctx.prisma.recordScreened(1)

          const recId = `${idPrefix}scolary-${sanitizeScolarySlugId(tool.slug)}`
          scolaryRows.push({
            record_id: recId,
            directory_source: 'scolary',
            external_id: tool.slug,
            name: tool.name,
            normalized_name: tool.name,
            homepage_url: `${SCOLARY_BASE_URL}/tools/${encodeURIComponent(tool.slug)}`,
            institution_name: tool.fieldOfScience,
            country_iso2: null,
            latitude: null,
            longitude: null,
            ror_id: null,
            opendoar_id: null,
            category: tool.category,
            is_free: tool.isFree,
            is_open_source: tool.isOpenSource,
            description:
              SCOLARY_DESCRIPTION_ENRICHMENTS[slugKey] ??
              (tool.description && tool.description.length >= 25 ? tool.description : tool.description),
            metadata_count: null,
            fulltext_count: null,
            doi_count: null,
            captured_at: capturedAt
          })
          ctx.prisma.recordIncluded(1)
        }
      }

      scolaryRows.sort((a, b) => a.record_id.localeCompare(b.record_id))
      const observedAt = capturedAt.slice(0, 10)
      const scolarySourceId = `${idPrefix}src-scolary-tools-${observedAt.slice(0, 4)}`
      const banksSourceId = `${idPrefix}src-preprint-biobanks-snapshot-${observedAt.slice(0, 4)}`

      const sources: PrimarySource[] = [
        {
          source_id: scolarySourceId,
          source_kind: 'dataset',
          title: `Scolary Scholarly Workflow Tools Directory (${scolaryRows.length} Tools, Astro Island Snapshot ${observedAt})`,
          authors_or_org: 'Scolary',
          published_at: observedAt,
          captured_at: capturedAt,
          canonical_url: `${SCOLARY_BASE_URL}/category/exploring`,
          wayback_url: null,
          license_spdx: 'Public-Directory-Metadata',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(`scolary-tools::${observedAt}::${scolaryHashes.join('|')}`),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const existingSourcesById = new Map<string, TrainingDataSource>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'training_sources')) {
        if (typeof row.id === 'string') existingSourcesById.set(row.id, row as unknown as TrainingDataSource)
      }

      const updatedTrainingSources: TrainingDataSource[] = []
      const existingScolary = existingSourcesById.get('src/scolary-directory')
      if (existingScolary) {
        updatedTrainingSources.push({
          ...existingScolary,
          doc_count_est: scolaryRows.length
        })
      }

      const tokenStockRows: FieldTokenStockObservation[] = []

      // 2. Refresh live zero-auth preprint, open repository, and experimental bio-bank counts
      if (includePreprintBiobanks) {
        const arxivRes = await ctx.http.fetch({
          providerId: 'scolary',
          url: endpoints.arxivMonthlyCsv,
          slug: 'arxiv-monthly-submissions',
          extension: 'csv',
          headers,
          signal: ctx.signal
        })
        const arxivStats = parseArxivMonthlySubmissionsCsv(arxivRes.text())

        // Sequential NCBI E-utilities queries (respecting <= 3 req/s anonymous ceiling)
        const pubmedRes = await ctx.http.fetch({
          providerId: 'scolary',
          url: endpoints.ncbiPubmedCount,
          slug: 'ncbi-pubmed-count',
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        const pmcTotalRes = await ctx.http.fetch({
          providerId: 'scolary',
          url: endpoints.ncbiPmcTotalCount,
          slug: 'ncbi-pmc-total-count',
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        const pmcOaRes = await ctx.http.fetch({
          providerId: 'scolary',
          url: endpoints.ncbiPmcOaCount,
          slug: 'ncbi-pmc-oa-count',
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        const pubmedCount = parsePositiveInt(pubmedRes.json<NcbiEsearchResponse>().esearchresult?.count)
        const pmcTotalCount = parsePositiveInt(pmcTotalRes.json<NcbiEsearchResponse>().esearchresult?.count)
        const pmcOaCount = parsePositiveInt(pmcOaRes.json<NcbiEsearchResponse>().esearchresult?.count)

        const [
          bioRes,
          medRes,
          chemRes,
          ssrnRes,
          zenAllRes,
          zenPubRes,
          halRes,
          doajRes,
          openaireRes,
          pdbRes,
          uniprotRes,
          genbankRes
        ] = await Promise.all([
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.biorxivDetails,
            slug: 'biorxiv-details-total',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.medrxivDetails,
            slug: 'medrxiv-details-total',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.chemrxivOpenAlex,
            slug: 'chemrxiv-openalex-source',
            extension: 'json',
            headers: oaHeaders,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.ssrnOpenAlex,
            slug: 'ssrn-openalex-works',
            extension: 'json',
            headers: oaHeaders,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.zenodoAll,
            slug: 'zenodo-total-records',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.zenodoPublications,
            slug: 'zenodo-publication-records',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.halTotal,
            slug: 'hal-total-docs',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.doajArticles,
            slug: 'doaj-total-articles',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.openairePublications,
            slug: 'openaire-total-publications',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.rcsbPdbHoldings,
            slug: 'rcsb-pdb-current-holdings',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.uniprotFacets,
            slug: 'uniprotkb-reviewed-facets',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'scolary',
            url: endpoints.genbankReleaseNotes,
            slug: 'ncbi-genbank-gbrel',
            extension: 'txt',
            headers,
            signal: ctx.signal
          })
        ])

        const biorxivUnique = parsePositiveInt(bioRes.json<BiorxivDetailsResponse>().messages?.[0]?.count_new_papers)
        const medrxivUnique = parsePositiveInt(medRes.json<BiorxivDetailsResponse>().messages?.[0]?.count_new_papers)
        const chemrxivWorks = parsePositiveInt(chemRes.json<OpenAlexSourceResponse>().works_count)
        const lifeChemPreprintsUnique = biorxivUnique + medrxivUnique + chemrxivWorks

        const zenodoAll = parsePositiveInt(zenAllRes.json<ZenodoRecordsResponse>().hits?.total)
        const zenodoPubs = parsePositiveInt(zenPubRes.json<ZenodoRecordsResponse>().hits?.total)
        const halTotal = parsePositiveInt(halRes.json<HalSearchResponse>().response?.numFound)
        const doajTotal = parsePositiveInt(doajRes.json<DoajSearchResponse>().total)
        const ssrnTotal = parsePositiveInt(ssrnRes.json<OpenAlexMetaResponse>().meta?.count)
        const openairePubs = parsePositiveInt(openaireRes.json<OpenAireSearchResponse>().response?.header?.total?.$)
        const directEuroReposTotal = zenodoAll + halTotal + doajTotal + ssrnTotal

        const pdbArr = pdbRes.json<unknown[]>()
        const pdbEntries = Array.isArray(pdbArr) ? pdbArr.length : 0

        let uniprotReviewed = 0
        let uniprotUnreviewed = 0
        for (const facet of uniprotRes.json<UniProtFacetsResponse>().facets ?? []) {
          if (facet.name !== 'reviewed') continue
          for (const v of facet.values ?? []) {
            if (v.value === 'true') uniprotReviewed = parsePositiveInt(v.count)
            else if (v.value === 'false') uniprotUnreviewed = parsePositiveInt(v.count)
          }
        }
        const uniprotTotal = uniprotReviewed + uniprotUnreviewed
        const genbank = parseGenBankReleaseNotes(genbankRes.text())

        // Experimental/curated bio-sequence entries (strictly excluding synthetic AlphaFold DB predictions)
        const expBioDocs = genbank.traditionalSequences + uniprotTotal + pdbEntries
        const totalCuratedResidues = genbank.traditionalBases + uniprotTotal * 330
        const bioTokensLow = Math.round(totalCuratedResidues / 6)
        const bioTokensMid = Math.round(totalCuratedResidues / 2)
        const bioTokensHigh = Math.round(totalCuratedResidues + pdbEntries * 50_000)
        const bioAvgTokensPerDoc = expBioDocs > 0 ? Math.round(bioTokensMid / expBioDocs) : 1

        // Emit consolidated PrimarySource for live preprint + repository + bio-bank counts
        const digestParts = [
          `arxiv:${arxivStats.totalSubmissions}`,
          `pubmed:${pubmedCount}`,
          `pmc:${pmcTotalCount}`,
          `pmcoa:${pmcOaCount}`,
          `biorxiv:${biorxivUnique}`,
          `medrxiv:${medrxivUnique}`,
          `chemrxiv:${chemrxivWorks}`,
          `zenodo:${zenodoAll}/${zenodoPubs}`,
          `hal:${halTotal}`,
          `doaj:${doajTotal}`,
          `ssrn:${ssrnTotal}`,
          `openaire:${openairePubs}`,
          `pdb:${pdbEntries}`,
          `uniprot:${uniprotTotal}/${uniprotReviewed}`,
          `genbank:${genbank.releaseVersion ?? 'unknown'}:${genbank.traditionalSequences}:${genbank.traditionalBases}:${genbank.wgsSequences}:${genbank.wgsBases}`
        ]
        sources.push({
          source_id: banksSourceId,
          source_kind: 'dataset',
          title: `Live Preprint, Open-Science Repository & Experimental Bio-Sequence Bank Metadata Snapshot (${observedAt})`,
          authors_or_org:
            'arXiv, NCBI (PubMed/PMC/GenBank), bioRxiv/medRxiv, OpenAlex (ChemRxiv/SSRN), Zenodo, HAL, DOAJ, OpenAIRE, RCSB PDB, UniProt',
          published_at: observedAt,
          captured_at: capturedAt,
          canonical_url: endpoints.arxivMonthlyCsv,
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(`preprint-biobanks::${observedAt}::${digestParts.join('|')}`),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })

        // Refresh 5 canonical `training_sources` entries cleanly (preserving notes/comments)
        const patchSource = (id: string, docCount: number, tokLow: number, tokMid: number, tokHigh: number): void => {
          const prev = existingSourcesById.get(id)
          if (!prev) return
          updatedTrainingSources.push({
            ...prev,
            doc_count_est: docCount,
            tokens_low: tokLow,
            tokens_mid: tokMid,
            tokens_high: tokHigh
          })
        }

        const arxivTokLow = arxivStats.totalSubmissions * 10_000
        const arxivTokMid = arxivStats.totalSubmissions * 13_000
        const arxivTokHigh = arxivStats.totalSubmissions * 16_000
        patchSource('src/arxiv', arxivStats.totalSubmissions, arxivTokLow, arxivTokMid, arxivTokHigh)

        patchSource('src/pubmed-pmc', pmcTotalCount, pmcOaCount * 5_000, pmcTotalCount * 8_000, pmcTotalCount * 12_000)

        patchSource(
          'src/biorxiv-medrxiv-chemrxiv',
          lifeChemPreprintsUnique,
          lifeChemPreprintsUnique * 5_000,
          lifeChemPreprintsUnique * 8_000,
          lifeChemPreprintsUnique * 12_000
        )

        patchSource(
          'src/zenodo-hal-openaire',
          directEuroReposTotal,
          directEuroReposTotal * 3_000,
          directEuroReposTotal * 6_000,
          directEuroReposTotal * 10_000
        )

        patchSource('src/bio-sequence-banks', expBioDocs, bioTokensLow, bioTokensMid, bioTokensHigh)

        // Emit 5 audited repository-level triangulation rows into `field_token_stock`
        const bankObservations: readonly FieldTokenStockObservation[] = [
          {
            obs_id: `${idPrefix}fts-arxiv-physics-astronomy-open-access-restricted-raw-${observedAt}`,
            field_id: 'field/physics-astronomy',
            source_id: 'src/arxiv',
            observed_at: observedAt,
            access_bucket: 'open_access_restricted',
            dedup_state: 'raw',
            doc_count: arxivStats.totalSubmissions,
            avg_tokens_per_doc_prior: 13_000,
            tokens_low: arxivTokLow,
            tokens_mid: arxivTokMid,
            tokens_high: arxivTokHigh,
            effective_epoch_multiplier: 1,
            estimation_method: 'doc_count_x_avg_tokens',
            confidence: 'high',
            source_id_citation: banksSourceId
          },
          {
            obs_id: `${idPrefix}fts-pubmed-pmc-medicine-open-permissive-raw-${observedAt}`,
            field_id: 'field/medicine',
            source_id: 'src/pubmed-pmc',
            observed_at: observedAt,
            access_bucket: 'open_permissive',
            dedup_state: 'raw',
            doc_count: pmcOaCount,
            avg_tokens_per_doc_prior: 8_000,
            tokens_low: pmcOaCount * 5_000,
            tokens_mid: pmcOaCount * 8_000,
            tokens_high: pmcOaCount * 12_000,
            effective_epoch_multiplier: 1,
            estimation_method: 'doc_count_x_avg_tokens',
            confidence: 'high',
            source_id_citation: banksSourceId
          },
          {
            obs_id: `${idPrefix}fts-biorxiv-medrxiv-chemrxiv-biochem-open-access-restricted-raw-${observedAt}`,
            field_id: 'field/biochemistry-molecular-biology',
            source_id: 'src/biorxiv-medrxiv-chemrxiv',
            observed_at: observedAt,
            access_bucket: 'open_access_restricted',
            dedup_state: 'raw',
            doc_count: lifeChemPreprintsUnique,
            avg_tokens_per_doc_prior: 8_000,
            tokens_low: lifeChemPreprintsUnique * 5_000,
            tokens_mid: lifeChemPreprintsUnique * 8_000,
            tokens_high: lifeChemPreprintsUnique * 12_000,
            effective_epoch_multiplier: 1,
            estimation_method: 'doc_count_x_avg_tokens',
            confidence: 'high',
            source_id_citation: banksSourceId
          },
          {
            obs_id: `${idPrefix}fts-zenodo-hal-openaire-general-open-permissive-raw-${observedAt}`,
            field_id: 'field/general-multidisciplinary',
            source_id: 'src/zenodo-hal-openaire',
            observed_at: observedAt,
            access_bucket: 'open_permissive',
            dedup_state: 'raw',
            doc_count: directEuroReposTotal,
            avg_tokens_per_doc_prior: 6_000,
            tokens_low: directEuroReposTotal * 3_000,
            tokens_mid: directEuroReposTotal * 6_000,
            tokens_high: directEuroReposTotal * 10_000,
            effective_epoch_multiplier: 1,
            estimation_method: 'doc_count_x_avg_tokens',
            confidence: 'medium',
            source_id_citation: banksSourceId
          },
          {
            obs_id: `${idPrefix}fts-bio-sequence-banks-biochem-open-permissive-raw-${observedAt}`,
            field_id: 'field/biochemistry-molecular-biology',
            source_id: 'src/bio-sequence-banks',
            observed_at: observedAt,
            access_bucket: 'open_permissive',
            dedup_state: 'raw',
            doc_count: expBioDocs,
            avg_tokens_per_doc_prior: bioAvgTokensPerDoc,
            tokens_low: bioTokensLow,
            tokens_mid: bioTokensMid,
            tokens_high: bioTokensHigh,
            effective_epoch_multiplier: 1,
            estimation_method: 'byte_size_conversion',
            confidence: 'medium',
            source_id_citation: banksSourceId
          }
        ]

        for (const obs of bankObservations) {
          tokenStockRows.push(obs)
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        tables: {
          sources,
          scolary_tools: scolaryRows,
          ...(tokenStockRows.length > 0 ? { field_token_stock: tokenStockRows } : {}),
          ...(updatedTrainingSources.length > 0 ? { training_sources: updatedTrainingSources } : {})
        },
        databasesQueried: [
          'scolary',
          'arxiv-api',
          'ncbi-eutils',
          'biorxiv-api',
          'zenodo',
          'hal',
          'doaj',
          'rcsb-pdb',
          'uniprot'
        ],
        searchQueryExact:
          'scolary.com/category/{planning,exploring,analyzing,documenting,publishing} (<astro-island props>) + arXiv CSV + NCBI PubMed/PMC/GenBank + bioRxiv/medRxiv + OpenAlex(ChemRxiv/SSRN) + Zenodo/HAL/DOAJ/OpenAIRE + RCSB PDB + UniProtKB'
      }
    }
  }
}

export const scolaryAdapter: SyncAdapter = createScolaryAdapter()
