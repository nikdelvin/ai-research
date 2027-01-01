import { Database } from 'bun:sqlite'
import {
  analyzeFields,
  type CounterEvidenceDiagnostics,
  type GlobalEnvelopeReconciliation,
  type PartialVarianceResult,
  type SpearmanResult,
  type Top5ComparisonRow
} from '../../../../../packages/cli/src/ring1b-field-analysis.ts'
import {
  type CheckpointedReliabilityResult,
  computeCheckpointedReliability,
  computeMcpCompressionGain,
  computeStepReliabilityCurve,
  type McpCompressionResult,
  type StepReliabilityPoint,
  simulateSlopDynamics
} from '../../../../../packages/cli/src/slop-dynamics.ts'
import { DIST_DB_PATH } from './shared.ts'

export const CORE_FLAG = {
  ROR: 1,
  OPENDOAR: 2,
  GEO: 4
} as const

export const SCOLARY_FLAG = {
  FREE: 1,
  OSS: 2
} as const

export type UsageTierCode = 'E1' | 'E2' | 'E3' | 'E4'
export type DealHorizonCode = 'none' | 'settled' | 'multi_year' | 'annualized'
export type LitigationDirCode = 'C' | 'M' | 'A'
export type ConfidenceCode = 'H' | 'M' | 'L'

export interface CorporaMeta {
  readonly generatedAt: string
  readonly trainingSourceCount: number
  readonly coreTotalCount: number
  readonly coreStatsEnrichedCount: number
  readonly coreHubCount: number
  readonly coreShownCount: number
  readonly coreCountryCount: number
  readonly coreUnknownCountryCount: number
  readonly coreEnrichedMetadataSum: number
  readonly coreEnrichedFulltextSum: number
  readonly scolaryCount: number
  readonly scolaryFreeCount: number
  readonly scolaryOssCount: number
  readonly openCorporaCount: number
  readonly openSliceCount: number
  readonly openMixCount: number
  readonly usageCount: number
  readonly usagePreLlama1E1: number
  readonly usagePostLlama1E1: number
  readonly usageE4Count: number
  readonly litigationCount: number
  readonly litigationJurisdictions: number
  readonly commonCrawlCount: number
  readonly commonCrawlPre2022Count: number
  readonly fieldCount: number
  readonly zeroBenchmarkFieldCount: number
  readonly bookCeilingCount: number
  readonly qaMonthlyCount: number
  readonly qaAnnualCount: number
  readonly dpiCount: number
  readonly botCount: number
  readonly rawCatalogWave1LowT: number
  readonly rawCatalogWave1MidT: number
  readonly rawCatalogWave1HighT: number
  readonly rawCatalogWave2MidT: number
  readonly rawCatalogWave3MidT: number
  readonly soMonthlyCollapsePct: number
  readonly soPeakOct2022Count: number
  readonly soLatestNov2026Count: number
  readonly githubGrowth2022To2026Pct: number
  readonly github2022Count: number
  readonly github2026Count: number
}

export interface CorporaDicts {
  readonly waves: readonly string[]
  readonly classes: readonly string[]
  readonly access: readonly string[]
  readonly licenses: readonly string[]
  readonly coreCats: readonly string[]
  readonly scolCats: readonly string[]
  readonly scolFields: readonly string[]
  readonly orgs: readonly string[]
  readonly stages: readonly string[]
  readonly statuses: readonly string[]
  readonly corpora: readonly string[]
  readonly dedups: readonly string[]
  readonly modalities: readonly string[]
  readonly postures: readonly string[]
  readonly qaSegs: readonly string[]
  readonly fieldGroups: readonly string[]
}

/** [id, name, waveIdx, classIdx, accessIdx, tokensLowB, tokensMidB, tokensHighB, pre2022, synContamPct] */
export type TrainingSourceTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  number | null,
  number | null,
  number | null,
  0 | 1,
  number | null
]

/** [crawlId, crawlDate, isPre2022, pagesM, uniqueDigestsM, cumulDigestsB, fetchSuccessPct, fetchDeniedPct, fetchSkippedPct, engSharePct, post2022DigestSharePct] */
export type CommonCrawlTuple = readonly [
  string,
  string,
  0 | 1,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/** [iso2, total, hubs, repos, journals, other, ror, opendoar, geo, statsEnriched, metaSum, fulltextSum] */
export type CoreCountryTuple = readonly [
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number
]

/** [recordId, name, iso2, catIdx, flags, metaCount, fulltextCount, homepageUrl] */
export type CoreTopTuple = readonly [
  string,
  string,
  string,
  number,
  number,
  number | null,
  number | null,
  string | null
]

/** [recordId, name, catIdx, fieldIdx, flags, homepageUrl, desc] */
export type ScolaryTuple = readonly [string, string, number, number, number, string | null, string]

/** [id, name, orgIdx, releaseDate, totalTokensB, rawSizeTb, licIdx] */
export type OpenCorpusTuple = readonly [string, string, number, string, number | null, number | null, number]

/** [corpusIdx, version, releaseDate, dedupIdx, compCount, totalTokensB, webPct, acadPct, codePct, bookPct, legalPct, synPct] */
export type OpenWaterfallTuple = readonly [
  number,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number
]

/** [corpusIdx, version, dedupIdx, componentLabel, tokensB, sharePct, epochMult, retentionPct, licIdx] */
export type OpenMixTuple = readonly [
  number,
  string,
  number,
  string,
  number,
  number | null,
  number | null,
  number | null,
  number
]

/** [evidenceId, orgIdx, modelId, sourceId, corpusId, tier, stageIdx, shareLowPct, shareHighPct, counterparty, usdM, horizon, statusIdx, claimDate, sourceIdCitation] */
export type UsageEvidenceTuple = readonly [
  string,
  number,
  string | null,
  string,
  string | null,
  UsageTierCode,
  number,
  number | null,
  number | null,
  string,
  number | null,
  DealHorizonCode,
  number,
  string,
  string
]

/** [eventId, date, iso2, modIdx, postureIdx, dir, docketId, usdM, summary, sourceId] */
export type LitigationTuple = readonly [
  string,
  string,
  string,
  number,
  number,
  LitigationDirCode,
  string,
  number | null,
  string,
  string
]

/** [fieldId, fieldName, groupIdx, F, R, W, dcri, isTop5, w1OpenLowB, w1OpenMidB, w1OpenHighB, w1TotalLowB, w1TotalMidB, w1TotalHighB, oaProseMidB, w1OpenSharePct, w2RlvrMidB, w3TelMidB, linkedBench, satBench, evalRows, maxNormPct, postO1GainPp] */
export type FieldTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  0 | 1,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number | null
]

/** [obsId, sourceId, label, accessIdx, lowT, midT, highT, shareGlobalPct, conf, sourceIdCitation] */
export type BookCeilingTuple = readonly [
  string,
  string,
  string,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  ConfidenceCode,
  string
]

/** [period, questions, answers, index2022_10] */
export type QaMonthlyTuple = readonly [string, number | null, number | null, number | null]

/** [period, qaSegIdx, questions, index2022, githubRepos] */
export type QaAnnualTuple = readonly [string, number, number | null, number | null, number | null]

/** [period, allAutoPct, badBotPct] */
export type BotImpervaTuple = readonly [string, number | null, number | null]

/** [period, htmlCohortPct, allHttpCohortPct] */
export type BotMonthlyCfTuple = readonly [string, number | null, number | null]

/** [gen, shumailovMse, gerstgrasserMse, frozenCleanroomMse, decayingGrayingMse, verifiedFreshMse] */
export type SlopSimTuple = readonly [number, number, number, number, number, number]

export interface ProtocolSnapshot {
  readonly protocol: string
  readonly allSitesPct: number | null
  readonly newsMediaPct: number | null
}

export interface BotSnapshots {
  readonly cfHtmlGlobalDec2026Pct: number | null
  readonly c2paSeries: readonly (readonly [string, number])[]
  readonly c2paLatest: {
    readonly activeGenerators: number | null
    readonly activeValidators: number | null
    readonly l2HardwareGenerators: number | null
    readonly l2SharePct: number | null
    readonly rootCas: number | null
  }
  readonly protocolsNov2026: readonly ProtocolSnapshot[]
  readonly yoyGrowth2026: {
    readonly htmlBotsPct: number | null
    readonly htmlHumansPct: number | null
    readonly allHttpBotsPct: number | null
    readonly allHttpHumansPct: number | null
  }
  readonly dpiHighlights: {
    readonly c4Restricted2023Pct: number | null
    readonly c4Restricted2024LowPct: number | null
    readonly c4Restricted2024HighPct: number | null
    readonly c4TosRestrictedPct: number | null
    readonly headNews2023Pct: number | null
    readonly headNews2024Pct: number | null
    readonly dpiRestrictedAllTimePct: number | null
    readonly dpiCommercialAllTimePct: number | null
  }
  readonly slopModality: {
    readonly ahrefsAnyAiPct: number | null
    readonly ahrefsPureAiPct: number | null
    readonly ahrefsTopRankPct: number | null
    readonly ahrefsOverviewCitedPct: number | null
    readonly deezerUploadSeries: readonly (readonly [string, number])[]
    readonly deezerFraudPct: number | null
    readonly deezerGenuinePct: number | null
    readonly pubmedLowPct: number | null
    readonly pubmedHighPct: number | null
    readonly pewOrganicNoAioPct: number | null
    readonly pewOrganicWithAioPct: number | null
    readonly pewInlineAioCtrPct: number | null
    readonly pewAbandonNoAioPct: number | null
    readonly pewAbandonWithAioPct: number | null
  }
}

export interface SlopSimPayload {
  readonly gerstgrasserAsymptote: number
  readonly replacementToAccumRatioAtFinal: number
  readonly grayingToVerifiedRatioAtFinal: number
  readonly trajectory: readonly SlopSimTuple[]
}

export interface Wave3ReliabilityPayload {
  readonly curve95: readonly StepReliabilityPoint[]
  readonly curve98: readonly StepReliabilityPoint[]
  readonly checkpointed50: CheckpointedReliabilityResult
  readonly mcp50: McpCompressionResult
}

export interface CorporaDealBuckets {
  readonly settledUsdM: number
  readonly multiYearCumulativeUsdM: number
  readonly annualizedUsdM: number
  readonly settledCount: number
  readonly multiYearCount: number
  readonly annualizedCount: number
}

export interface CorporaCorrelationEntry {
  readonly predictor: string
  readonly outcome: string
  readonly spearman: SpearmanResult
  readonly olsR2: number
}

export interface CorporaFieldStats {
  readonly pv: readonly PartialVarianceResult[]
  readonly corrs: readonly CorporaCorrelationEntry[]
  readonly top5: readonly Top5ComparisonRow[]
  readonly counter: CounterEvidenceDiagnostics
}

export interface CorporaPayload {
  readonly meta: CorporaMeta
  readonly dicts: CorporaDicts
  readonly envelope: GlobalEnvelopeReconciliation
  readonly fieldStats: CorporaFieldStats
  readonly dealBuckets: CorporaDealBuckets
  readonly slopSim: SlopSimPayload
  readonly wave3Reliability: Wave3ReliabilityPayload
  readonly trainingSources: readonly TrainingSourceTuple[]
  readonly commonCrawl: readonly CommonCrawlTuple[]
  readonly coreCountries: readonly CoreCountryTuple[]
  readonly coreTop: readonly CoreTopTuple[]
  readonly scolary: readonly ScolaryTuple[]
  readonly openCorpora: readonly OpenCorpusTuple[]
  readonly openWaterfalls: readonly OpenWaterfallTuple[]
  readonly openMixes: readonly OpenMixTuple[]
  readonly usage: readonly UsageEvidenceTuple[]
  readonly litigation: readonly LitigationTuple[]
  readonly fields: readonly FieldTuple[]
  readonly books: readonly BookCeilingTuple[]
  readonly qaMonthly: readonly QaMonthlyTuple[]
  readonly qaAnnual: readonly QaAnnualTuple[]
  readonly botImperva: readonly BotImpervaTuple[]
  readonly botCfMonthly: readonly BotMonthlyCfTuple[]
  readonly botSnapshots: BotSnapshots
}

const BOOK_LABELS: Readonly<Record<string, string>> = {
  'fts-worldcat-global-unique-books-exact-dedup-2026-12-25': 'WorldCat Global Unique',
  'fts-worldcat-english-unique-books-exact-dedup-2026-12-25': 'WorldCat English Unique',
  'fts-google-books-digitized-titles-exact-dedup-2026-12-25': 'Google Books Digitized',
  'fts-annas-archive-shadow-books-exact-dedup-2026-12-16': 'Shadow Books Aggregate (Pre-Dec-2026)',
  'fts-internet-archive-nonbook-texts-raw-2026-12-25': 'IA Non-Book Texts',
  'fts-annas-archive-scihub-papers-exact-dedup-2026-12-16': 'Sci-Hub Papers Aggregate (Meta-Only)',
  'fts-internet-archive-digitized-books-raw-2026-12-25': 'IA Digitized Books',
  'fts-hathitrust-incopyright-books-exact-dedup-2026-12-25': 'HathiTrust In-Copyright',
  'fts-hathitrust-public-domain-books-exact-dedup-2026-12-25': 'HathiTrust Public Domain',
  'fts-books3-historical-measured-exact-2020-12-31': 'Books3 Historical Subset (2020)',
  'fts-project-gutenberg-ebooks-exact-dedup-2026-12-25': 'Project Gutenberg PD'
}

const round = (v: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(v * factor) / factor
}

const roundOrNull = (v: number | null | undefined, digits = 2): number | null => {
  if (v === null || v === undefined || !Number.isFinite(v)) return null
  return round(v, digits)
}

const truncate = (text: string, maxChars: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

const safeHttpUrl = (raw: string | null | undefined): string | null => {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) return null
  if (/(?:annas-archive|libgen|sci-hub|z-lib|magnet:|\.torrent|\/md5\/)/i.test(trimmed)) return null
  return trimmed
}

const mapTierCode = (raw: string): UsageTierCode => {
  if (raw.startsWith('E1')) return 'E1'
  if (raw.startsWith('E2')) return 'E2'
  if (raw.startsWith('E3')) return 'E3'
  return 'E4'
}

const mapConfCode = (raw: string | null | undefined): ConfidenceCode => {
  if (raw === 'high') return 'H'
  if (raw === 'medium') return 'M'
  return 'L'
}

const mapDirCode = (raw: string): LitigationDirCode => {
  if (raw === 'accelerating') return 'A'
  if (raw === 'mixed') return 'M'
  return 'C'
}

const makeInterner = () => {
  const values: string[] = []
  const map = new Map<string, number>()
  const intern = (raw: string | null | undefined, fallback = 'Unknown'): number => {
    const key = raw && raw.length > 0 ? raw : fallback
    const existing = map.get(key)
    if (existing !== undefined) return existing
    const idx = values.length
    values.push(key)
    map.set(key, idx)
    return idx
  }
  return { values, intern }
}

const classifyDealHorizon = (
  usdM: number | null,
  status: string,
  counterparty: string | null,
  notes: string | null
): DealHorizonCode => {
  if (usdM === null || usdM <= 0) return 'none'
  if (status === 'settled_paid') return 'settled'
  const text = `${counterparty ?? ''} ${notes ?? ''}`
  if (/\/yr\b|annual\b/i.test(text)) return 'annualized'
  return 'multi_year'
}

const cleanTrainingSourceName = (id: string, rawName: string): string => {
  if (id === 'src/annas-archive-meta') {
    return 'Shadow-Library Aggregate Catalog Stats (Pre-Dec-2026, Meta-Only)'
  }
  return truncate(rawName, 76)
}

export const buildCorporaData = (paths: { readonly dbPath?: string } = {}): CorporaPayload => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const db = new Database(dbPath, { readonly: true })

  try {
    const fieldReport = analyzeFields(dbPath)
    const slopSummary = simulateSlopDynamics()

    const waveDict = makeInterner()
    const classDict = makeInterner()
    const accessDict = makeInterner()
    const licDict = makeInterner()
    const coreCatDict = makeInterner()
    const scolCatDict = makeInterner()
    const scolFieldDict = makeInterner()
    const orgDict = makeInterner()
    const stageDict = makeInterner()
    const statusDict = makeInterner()
    const corpusDict = makeInterner()
    const dedupDict = makeInterner()
    const modDict = makeInterner()
    const postureDict = makeInterner()
    const qaSegDict = makeInterner()
    const fieldGroupDict = makeInterner()

    // 1. Training sources (37 rows — omit raw notes & metadata_stats_url to avoid shadow-domain strings)
    const tsRows = db
      .query<
        {
          id: string
          name: string
          data_wave: string
          source_class: string
          legal_access_tier: string
          tokens_low: number | null
          tokens_mid: number | null
          tokens_high: number | null
          pre_2022_cleanroom_available: number
          synthetic_contamination_pct_est: number | null
        },
        []
      >(
        `SELECT id, name, data_wave, source_class, legal_access_tier,
                tokens_low, tokens_mid, tokens_high,
                pre_2022_cleanroom_available, synthetic_contamination_pct_est
         FROM training_sources
         ORDER BY data_wave ASC, COALESCE(tokens_mid, -1) DESC, id ASC`
      )
      .all()

    const trainingSources: TrainingSourceTuple[] = tsRows.map((r) => [
      r.id,
      cleanTrainingSourceName(r.id, r.name),
      waveDict.intern(r.data_wave),
      classDict.intern(r.source_class),
      accessDict.intern(r.legal_access_tier),
      r.tokens_low !== null ? round(r.tokens_low / 1e9, 3) : null,
      r.tokens_mid !== null ? round(r.tokens_mid / 1e9, 3) : null,
      r.tokens_high !== null ? round(r.tokens_high / 1e9, 3) : null,
      r.pre_2022_cleanroom_available === 1 ? 1 : 0,
      r.synthetic_contamination_pct_est
    ])

    const rawWaveSums = db
      .query<{ data_wave: string; low_t: number; mid_t: number; high_t: number }, []>(
        `SELECT data_wave,
                SUM(COALESCE(tokens_low, 0)) / 1e12 AS low_t,
                SUM(COALESCE(tokens_mid, 0)) / 1e12 AS mid_t,
                SUM(COALESCE(tokens_high, 0)) / 1e12 AS high_t
         FROM training_sources
         GROUP BY data_wave`
      )
      .all()
    const rawWaveMap = new Map(rawWaveSums.map((w) => [w.data_wave, w]))

    // 2. Common Crawl attrition (131 crawls)
    const ccRows = db
      .query<
        {
          crawl_id: string
          crawl_date: string
          is_pre_2022_cleanroom: number
          pages: number | null
          unique_digests: number | null
          cumul_digests: number | null
          fetch_success_pct: number | null
          fetch_denied_pct: number | null
          fetch_skipped_pct: number | null
          eng_share_pct: number | null
          post_2022_digest_share_pct: number | null
        },
        []
      >(
        `SELECT crawl_id, crawl_date, is_pre_2022_cleanroom, pages, unique_digests, cumul_digests,
                fetch_success_pct, fetch_denied_pct, fetch_skipped_pct, eng_share_pct, post_2022_digest_share_pct
         FROM v_common_crawl_attrition
         ORDER BY crawl_date ASC, crawl_id ASC`
      )
      .all()

    const commonCrawl: CommonCrawlTuple[] = ccRows.map((r) => [
      r.crawl_id,
      r.crawl_date,
      r.is_pre_2022_cleanroom === 1 ? 1 : 0,
      r.pages !== null ? round(r.pages / 1e6, 1) : null,
      r.unique_digests !== null ? round(r.unique_digests / 1e6, 1) : null,
      r.cumul_digests !== null ? round(r.cumul_digests / 1e9, 2) : null,
      roundOrNull(r.fetch_success_pct, 2),
      roundOrNull(r.fetch_denied_pct, 2),
      roundOrNull(r.fetch_skipped_pct, 2),
      roundOrNull(r.eng_share_pct, 2),
      roundOrNull(r.post_2022_digest_share_pct, 2)
    ])

    // 3. CORE country rollups (158 rows, sum = 16,260) + deterministic top-150 directory
    const coreCountryRows = db
      .query<
        {
          country_iso2: string
          total_providers: number
          global_or_subject_hubs: number
          institutional_repositories: number
          journal_or_ojs_portals: number
          other_providers: number
          ror_linked_count: number
          opendoar_linked_count: number
          valid_geo_count: number
          stats_enriched_count: number
          enriched_metadata_sum: number
          enriched_fulltext_sum: number
        },
        []
      >(
        `SELECT country_iso2, total_providers, global_or_subject_hubs,
                institutional_repositories, journal_or_ojs_portals, other_providers,
                ror_linked_count, opendoar_linked_count, valid_geo_count,
                stats_enriched_count, enriched_metadata_sum, enriched_fulltext_sum
         FROM v_core_provider_concentration
         ORDER BY total_providers DESC, country_iso2 ASC`
      )
      .all()

    const coreCountries: CoreCountryTuple[] = coreCountryRows.map((r) => [
      r.country_iso2,
      r.total_providers,
      r.global_or_subject_hubs,
      r.institutional_repositories,
      r.journal_or_ojs_portals,
      r.other_providers,
      r.ror_linked_count,
      r.opendoar_linked_count,
      r.valid_geo_count,
      r.stats_enriched_count,
      r.enriched_metadata_sum,
      r.enriched_fulltext_sum
    ])

    const coreTotalCount = coreCountryRows.reduce((acc, r) => acc + r.total_providers, 0)
    const coreHubCount = coreCountryRows.reduce((acc, r) => acc + r.global_or_subject_hubs, 0)
    const coreStatsEnrichedCount = coreCountryRows.reduce((acc, r) => acc + r.stats_enriched_count, 0)
    const coreEnrichedMetadataSum = coreCountryRows.reduce((acc, r) => acc + r.enriched_metadata_sum, 0)
    const coreEnrichedFulltextSum = coreCountryRows.reduce((acc, r) => acc + r.enriched_fulltext_sum, 0)
    const coreUnknownCountryCount = coreCountryRows.find((r) => r.country_iso2 === 'UNKNOWN')?.total_providers ?? 0

    if (coreTotalCount !== 16260) {
      throw new Error(`Expected CORE country rollup sum 16260, got ${coreTotalCount}`)
    }

    const coreTopRows = db
      .query<
        {
          record_id: string
          name: string
          iso2: string
          category: string
          has_ror: number
          has_od: number
          has_geo: number
          metadata_count: number | null
          fulltext_count: number | null
          homepage_url: string | null
        },
        []
      >(
        `SELECT record_id, name, COALESCE(country_iso2, 'UNKNOWN') AS iso2, category,
                (ror_id IS NOT NULL) AS has_ror,
                (opendoar_id IS NOT NULL) AS has_od,
                (latitude IS NOT NULL AND longitude IS NOT NULL) AS has_geo,
                metadata_count, fulltext_count, homepage_url
         FROM core_data_providers
         ORDER BY (metadata_count IS NOT NULL) DESC, metadata_count DESC,
                  (category = 'global_or_subject_hub') DESC,
                  (ror_id IS NOT NULL AND opendoar_id IS NOT NULL AND latitude IS NOT NULL AND longitude IS NOT NULL) DESC,
                  (ror_id IS NOT NULL AND opendoar_id IS NOT NULL) DESC,
                  (ror_id IS NOT NULL) DESC,
                  record_id ASC
         LIMIT 150`
      )
      .all()

    const coreTop: CoreTopTuple[] = coreTopRows.map((r) => {
      let flags = 0
      if (r.has_ror === 1) flags |= CORE_FLAG.ROR
      if (r.has_od === 1) flags |= CORE_FLAG.OPENDOAR
      if (r.has_geo === 1) flags |= CORE_FLAG.GEO
      return [
        r.record_id,
        truncate(r.name, 72),
        r.iso2,
        coreCatDict.intern(r.category),
        flags,
        r.metadata_count,
        r.fulltext_count,
        safeHttpUrl(r.homepage_url)
      ]
    })

    // 4. Scolary tools (335 rows)
    const scolRows = db
      .query<
        {
          record_id: string
          name: string
          category: string
          institution_name: string | null
          is_free: number
          is_open_source: number
          homepage_url: string | null
          description: string | null
        },
        []
      >(
        `SELECT record_id, name, category, institution_name, is_free, is_open_source, homepage_url, description
         FROM scolary_tools
         ORDER BY name ASC, record_id ASC`
      )
      .all()

    let scolaryFreeCount = 0
    let scolaryOssCount = 0
    const scolary: ScolaryTuple[] = scolRows.map((r) => {
      let flags = 0
      if (r.is_free === 1) {
        flags |= SCOLARY_FLAG.FREE
        scolaryFreeCount += 1
      }
      if (r.is_open_source === 1) {
        flags |= SCOLARY_FLAG.OSS
        scolaryOssCount += 1
      }
      return [
        r.record_id,
        truncate(r.name, 60),
        scolCatDict.intern(r.category),
        scolFieldDict.intern(r.institution_name, 'Multidisciplinary'),
        flags,
        safeHttpUrl(r.homepage_url),
        truncate(r.description ?? '', 72)
      ]
    })

    // 5. Open corpora (23), waterfalls (42), mixes (333)
    const ocRows = db
      .query<
        {
          id: string
          name: string
          org_id: string
          release_date: string
          total_tokens_billions: number | null
          raw_size_tb: number | null
          license_spdx: string | null
        },
        []
      >(
        `SELECT id, name, org_id, release_date, total_tokens_billions, raw_size_tb, license_spdx
         FROM open_corpora
         ORDER BY release_date DESC, id ASC`
      )
      .all()

    const openCorpora: OpenCorpusTuple[] = ocRows.map((r) => {
      corpusDict.intern(r.id)
      return [
        r.id,
        truncate(r.name, 48),
        orgDict.intern(r.org_id),
        r.release_date,
        roundOrNull(r.total_tokens_billions, 2),
        roundOrNull(r.raw_size_tb, 2),
        licDict.intern(r.license_spdx, 'Unspecified')
      ]
    })

    const wfRows = db
      .query<
        {
          corpus_id: string
          version: string
          release_date: string
          dedup_state: string
          component_count: number
          total_tokens_billions: number
          web_crawl_share_pct: number
          academic_share_pct: number
          code_share_pct: number
          books_share_pct: number
          legal_patent_share_pct: number
          synthetic_share_pct: number
        },
        []
      >(
        `SELECT corpus_id, version, release_date, dedup_state, component_count, total_tokens_billions,
                web_crawl_share_pct, academic_share_pct, code_share_pct, books_share_pct,
                legal_patent_share_pct, synthetic_share_pct
         FROM v_open_corpus_waterfall
         ORDER BY release_date DESC, corpus_id ASC, total_tokens_billions DESC`
      )
      .all()

    const openWaterfalls: OpenWaterfallTuple[] = wfRows.map((r) => [
      corpusDict.intern(r.corpus_id),
      r.version,
      r.release_date,
      dedupDict.intern(r.dedup_state),
      r.component_count,
      round(r.total_tokens_billions, 3),
      round(r.web_crawl_share_pct, 1),
      round(r.academic_share_pct, 1),
      round(r.code_share_pct, 1),
      round(r.books_share_pct, 1),
      round(r.legal_patent_share_pct, 1),
      round(r.synthetic_share_pct, 1)
    ])

    const mixRows = db
      .query<
        {
          corpus_id: string
          version: string
          dedup_state: string
          component_label: string
          tokens_billions: number
          share_pct: number | null
          epoch_multiplier: number | null
          retention_pct: number | null
          license_spdx: string | null
        },
        []
      >(
        `SELECT corpus_id, version, dedup_state, component_label, tokens_billions,
                share_pct, epoch_multiplier, retention_pct, license_spdx
         FROM open_corpus_mixes
         ORDER BY corpus_id ASC, version ASC, dedup_state ASC, tokens_billions DESC, mix_id ASC`
      )
      .all()

    const openMixes: OpenMixTuple[] = mixRows.map((r) => [
      corpusDict.intern(r.corpus_id),
      r.version,
      dedupDict.intern(r.dedup_state),
      truncate(r.component_label, 48),
      round(r.tokens_billions, 3),
      roundOrNull(r.share_pct, 1),
      roundOrNull(r.epoch_multiplier, 2),
      roundOrNull(r.retention_pct, 1),
      licDict.intern(r.license_spdx, 'Unspecified')
    ])

    // 6. Training usage ledger (96 rows, strict unpooled deal horizons)
    const ueRows = db
      .query<
        {
          evidence_id: string
          org_id: string
          model_id: string | null
          source_id: string
          corpus_id: string | null
          evidence_tier: string
          training_stage: string
          token_share_low_pct: number | null
          token_share_high_pct: number | null
          counterparty_or_docket: string | null
          deal_or_settlement_usd_m: number | null
          legal_or_epistemic_status: string
          claim_date: string
          source_id_citation: string
          verification_notes: string | null
        },
        []
      >(
        `SELECT evidence_id, org_id, model_id, source_id, corpus_id, evidence_tier, training_stage,
                token_share_low_pct, token_share_high_pct, counterparty_or_docket,
                deal_or_settlement_usd_m, legal_or_epistemic_status, claim_date,
                source_id_citation, verification_notes
         FROM v_training_usage_ledger
         ORDER BY claim_date DESC, evidence_id ASC`
      )
      .all()

    let usagePreLlama1E1 = 0
    let usagePostLlama1E1 = 0
    let usageE4Count = 0
    let settledUsdM = 0
    let multiYearCumulativeUsdM = 0
    let annualizedUsdM = 0
    let settledCount = 0
    let multiYearCount = 0
    let annualizedCount = 0

    const usage: UsageEvidenceTuple[] = ueRows.map((r) => {
      const tier = mapTierCode(r.evidence_tier)
      if (tier === 'E1') {
        if (r.claim_date <= '2023-02-27') usagePreLlama1E1 += 1
        else usagePostLlama1E1 += 1
      } else if (tier === 'E4') {
        usageE4Count += 1
      }
      const horizon = classifyDealHorizon(
        r.deal_or_settlement_usd_m,
        r.legal_or_epistemic_status,
        r.counterparty_or_docket,
        r.verification_notes
      )
      if (r.deal_or_settlement_usd_m !== null && horizon !== 'none') {
        if (horizon === 'settled') {
          settledUsdM += r.deal_or_settlement_usd_m
          settledCount += 1
        } else if (horizon === 'multi_year') {
          multiYearCumulativeUsdM += r.deal_or_settlement_usd_m
          multiYearCount += 1
        } else {
          annualizedUsdM += r.deal_or_settlement_usd_m
          annualizedCount += 1
        }
      }
      return [
        r.evidence_id,
        orgDict.intern(r.org_id),
        r.model_id,
        r.source_id,
        r.corpus_id,
        tier,
        stageDict.intern(r.training_stage),
        roundOrNull(r.token_share_low_pct, 2),
        roundOrNull(r.token_share_high_pct, 2),
        truncate(r.counterparty_or_docket ?? '', 68),
        r.deal_or_settlement_usd_m,
        horizon,
        statusDict.intern(r.legal_or_epistemic_status),
        r.claim_date,
        r.source_id_citation
      ]
    })

    // 7. Copyright litigation timeline (46 events, 7 jurisdictions, 7 modalities)
    const litRows = db
      .query<
        {
          event_id: string
          date: string
          country_iso2: string
          content_modality: string
          legal_posture: string
          impact_direction: string
          docket_or_statute_id: string | null
          monetary_impact_usd_m: number | null
          summary: string
          source_id: string
        },
        []
      >(
        `SELECT event_id, date, country_iso2, content_modality, legal_posture, impact_direction,
                docket_or_statute_id, monetary_impact_usd_m, summary, source_id
         FROM v_copyright_litigation_timeline
         ORDER BY date DESC, event_id ASC`
      )
      .all()

    const jurisdictions = new Set<string>()
    const litigation: LitigationTuple[] = litRows.map((r) => {
      jurisdictions.add(r.country_iso2)
      return [
        r.event_id,
        r.date,
        r.country_iso2,
        modDict.intern(r.content_modality),
        postureDict.intern(r.legal_posture),
        mapDirCode(r.impact_direction),
        truncate(r.docket_or_statute_id ?? '', 44),
        r.monetary_impact_usd_m,
        truncate(r.summary, 96),
        r.source_id
      ]
    })

    // 8. 28 Scientific fields from analyzeFields()
    const fields: FieldTuple[] = fieldReport.fields.map((f) => [
      f.fieldId,
      f.fieldName,
      fieldGroupDict.intern(f.parentGroup),
      f.formalization,
      f.rlvrVerifiability,
      f.wetLabDependency,
      round(f.dcriScore, 2),
      f.isTop5 ? 1 : 0,
      f.wave1OpenLowB,
      f.wave1OpenMidB,
      f.wave1OpenHighB,
      f.wave1TotalLowB,
      f.wave1TotalMidB,
      f.wave1TotalHighB,
      f.openalexProseMidB,
      roundOrNull(f.wave1OpenSharePct, 2),
      f.wave2RlvrMidB,
      f.wave3TelemetryMidB,
      f.linkedBenchmarks,
      f.saturatedBenchmarks,
      f.evalRows,
      roundOrNull(f.frontierMaxNormPct, 2),
      roundOrNull(f.postO1GainPp, 2)
    ])

    // 9. Metadata-only book supply ceilings (11 rows — zero URLs, mirrors, or magnets)
    const bookRows = db
      .query<
        {
          obs_id: string
          source_id: string
          access_bucket: string
          tokens_low_trillions: number | null
          tokens_mid_trillions: number | null
          tokens_high_trillions: number | null
          share_of_global_unique_books_pct: number | null
          confidence: string | null
          source_id_citation: string
        },
        []
      >(
        `SELECT obs_id, source_id, access_bucket,
                tokens_low_trillions, tokens_mid_trillions, tokens_high_trillions,
                share_of_global_unique_books_pct, confidence, source_id_citation
         FROM v_book_supply_ceilings
         ORDER BY COALESCE(tokens_mid_trillions, -1) DESC, obs_id ASC`
      )
      .all()

    const books: BookCeilingTuple[] = bookRows.map((r) => [
      r.obs_id,
      r.source_id,
      BOOK_LABELS[r.obs_id] ?? r.obs_id,
      accessDict.intern(r.access_bucket),
      roundOrNull(r.tokens_low_trillions, 4),
      roundOrNull(r.tokens_mid_trillions, 4),
      roundOrNull(r.tokens_high_trillions, 4),
      roundOrNull(r.share_of_global_unique_books_pct, 2),
      mapConfCode(r.confidence),
      r.source_id_citation
    ])

    // 10. Granularity-separated QA collapse (exclude 47 redundant SO quarterly rows!)
    const qaMonthlyRows = db
      .query<
        {
          period: string
          questions_count: number | null
          answers_count: number | null
          influx_index_2022_100: number | null
        },
        []
      >(
        `SELECT period, questions_count, answers_count, influx_index_2022_100
         FROM v_human_qa_collapse
         WHERE segment = 'stackoverflow' AND length(period) = 7 AND period NOT LIKE '%-Q%'
         ORDER BY period ASC`
      )
      .all()

    const qaMonthly: QaMonthlyTuple[] = qaMonthlyRows.map((r) => [
      r.period,
      r.questions_count,
      r.answers_count,
      roundOrNull(r.influx_index_2022_100, 2)
    ])

    const soOct22 = qaMonthlyRows.find((r) => r.period === '2022-10')?.questions_count ?? 105740
    const soNov26 = qaMonthlyRows.find((r) => r.period === '2026-11')?.questions_count ?? 714
    const soMonthlyCollapsePct = soOct22 > 0 ? round(((soNov26 - soOct22) / soOct22) * 100, 2) : 0

    const qaAnnualRows = db
      .query<
        {
          period: string
          segment: string
          questions_count: number | null
          influx_index_2022_100: number | null
          github_new_public_repos: number | null
        },
        []
      >(
        `SELECT period, segment, questions_count, influx_index_2022_100, github_new_public_repos
         FROM v_human_qa_collapse
         WHERE length(period) = 4
         ORDER BY period ASC, segment ASC`
      )
      .all()

    const qaAnnual: QaAnnualTuple[] = qaAnnualRows.map((r) => [
      r.period,
      qaSegDict.intern(r.segment),
      r.questions_count,
      roundOrNull(r.influx_index_2022_100, 2),
      r.github_new_public_repos
    ])

    const gh2022 =
      qaAnnualRows.find((r) => r.segment === 'github' && r.period === '2022')?.github_new_public_repos ?? 33305328
    const gh2026 =
      qaAnnualRows.find((r) => r.segment === 'github' && r.period === '2026')?.github_new_public_repos ?? 95654970
    const githubGrowth2022To2026Pct = gh2022 > 0 ? round(((gh2026 - gh2022) / gh2022) * 100, 1) : 0

    // 11. Bot, C2PA, Protocol, DPI & Slop telemetry (cadence-separated)
    const botRows = db
      .query<{ period: string; segment: string; metric_name: string; value: number }, []>(
        'SELECT period, segment, metric_name, value FROM v_bot_internet_telemetry ORDER BY period ASC, segment ASC'
      )
      .all()

    const impervaMap = new Map<string, { all: number | null; bad: number | null }>()
    const cfMonthlyMap = new Map<string, { html: number | null; http: number | null }>()
    const protoMap = new Map<string, { allSitesPct: number | null; newsMediaPct: number | null }>()
    const c2paSeries: [string, number][] = []

    const findBot = (seg: string, period?: string): number | null => {
      const hit = botRows.find((r) => r.segment === seg && (period === undefined || r.period === period))
      return hit ? round(hit.value, 2) : null
    }

    for (const r of botRows) {
      if (r.segment === 'imperva-all-automated-traffic' || r.segment === 'imperva-malicious-bad-bots') {
        const cur = impervaMap.get(r.period) ?? { all: null, bad: null }
        if (r.segment === 'imperva-all-automated-traffic') cur.all = round(r.value, 2)
        else cur.bad = round(r.value, 2)
        impervaMap.set(r.period, cur)
      } else if (
        r.segment === 'cloudflare-radar-html-fixed-cohort' ||
        r.segment === 'cloudflare-radar-all-http-fixed-cohort'
      ) {
        const cur = cfMonthlyMap.get(r.period) ?? { html: null, http: null }
        if (r.segment === 'cloudflare-radar-html-fixed-cohort') cur.html = round(r.value, 2)
        else cur.http = round(r.value, 2)
        cfMonthlyMap.set(r.period, cur)
      } else if (r.segment === 'c2pa-cumulative-conformant-products') {
        c2paSeries.push([r.period, round(r.value, 0)])
      } else if (r.segment.startsWith('cloudflare-protocol-') && r.period === '2026-11') {
        const isAll = r.segment.endsWith('-all-sites')
        const protoName = r.segment.replace(/^cloudflare-protocol-/, '').replace(/-(all-sites|news-media)$/, '')
        const cur = protoMap.get(protoName) ?? { allSitesPct: null, newsMediaPct: null }
        if (isAll) cur.allSitesPct = round(r.value, 2)
        else cur.newsMediaPct = round(r.value, 2)
        protoMap.set(protoName, cur)
      }
    }

    const botImperva: BotImpervaTuple[] = [...impervaMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([p, v]) => [p, v.all, v.bad])
    const botCfMonthly: BotMonthlyCfTuple[] = [...cfMonthlyMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([p, v]) => [p, v.html, v.http])

    const dpiCountRow = db.query<{ n: number }, []>('SELECT COUNT(*) AS n FROM v_dpi_consent_attrition').get()
    const dpiRows = db
      .query<{ period: string; segment: string; metric_name: string; value: number }, []>(
        'SELECT period, segment, metric_name, value FROM v_dpi_consent_attrition'
      )
      .all()
    const findDpi = (seg: string, period: string, metric?: string): number | null => {
      const hit = dpiRows.find(
        (r) => r.segment === seg && r.period === period && (metric === undefined || r.metric_name === metric)
      )
      return hit ? round(hit.value, 2) : null
    }

    const slopRows = db
      .query<{ period: string; segment: string; metric_name: string; value: number }, []>(
        `SELECT period, segment, metric_name, value
         FROM v_slopification_indicators
         WHERE metric_name IN ('synthetic_web_content_pct', 'search_referral_ctr_pct')
         ORDER BY period ASC`
      )
      .all()
    const findSlop = (seg: string, period?: string): number | null => {
      const hit = slopRows.find((r) => r.segment === seg && (period === undefined || r.period === period))
      return hit ? round(hit.value, 2) : null
    }
    const deezerUploadSeries: [string, number][] = slopRows
      .filter((r) => r.segment === 'deezer_ai_music_daily_uploads')
      .map((r) => [r.period, round(r.value, 1)])

    const botSnapshots: BotSnapshots = {
      cfHtmlGlobalDec2026Pct: findBot('cloudflare-radar-html-global', '2026-12'),
      c2paSeries,
      c2paLatest: {
        activeGenerators: findBot('c2pa-active-generator-products', '2026-12'),
        activeValidators: findBot('c2pa-active-validator-products', '2026-12'),
        l2HardwareGenerators: findBot('c2pa-level2-hardware-attested-generators', '2026-12'),
        l2SharePct: findBot('c2pa-level2-hardware-share-of-generators', '2026-12'),
        rootCas: findBot('c2pa-trust-list-root-cas', '2026-12')
      },
      protocolsNov2026: [...protoMap.entries()]
        .map(([protocol, v]) => ({ protocol, allSitesPct: v.allSitesPct, newsMediaPct: v.newsMediaPct }))
        .sort((a, b) => (b.allSitesPct ?? 0) - (a.allSitesPct ?? 0)),
      yoyGrowth2026: {
        htmlBotsPct: findBot('cloudflare-radar-html-bots', '2026'),
        htmlHumansPct: findBot('cloudflare-radar-html-humans', '2026'),
        allHttpBotsPct: findBot('cloudflare-radar-all-http-bots', '2026'),
        allHttpHumansPct: findBot('cloudflare-radar-all-http-humans', '2026')
      },
      dpiHighlights: {
        c4Restricted2023Pct: findDpi('dpi-c4-full-corpus', '2023-04', 'robots_txt_restricted_pct'),
        c4Restricted2024LowPct: findDpi('dpi-c4-full-corpus', '2024-04', 'robots_txt_restricted_pct'),
        c4Restricted2024HighPct: findDpi('dpi-c4-full-corpus-upper', '2024-04', 'robots_txt_restricted_pct'),
        c4TosRestrictedPct: findDpi('dpi-c4-full-corpus', '2024-04', 'tos_restricted_pct'),
        headNews2023Pct: findDpi('dpi-head-news', '2023-04', 'robots_txt_restricted_pct'),
        headNews2024Pct: findDpi('dpi-head-news', '2024-04', 'robots_txt_restricted_pct'),
        dpiRestrictedAllTimePct: findDpi('dpi-datasets-all-restricted-or-unspecified', 'all_time'),
        dpiCommercialAllTimePct: findDpi('dpi-datasets-all-commercial', 'all_time')
      },
      slopModality: {
        ahrefsAnyAiPct: findSlop('ahrefs_new_web_pages_any_ai'),
        ahrefsPureAiPct: findSlop('ahrefs_new_web_pages_pure_ai'),
        ahrefsTopRankPct: findSlop('ahrefs_top_ranking_pages_any_ai'),
        ahrefsOverviewCitedPct: findSlop('ahrefs_ai_overview_cited_any_ai'),
        deezerUploadSeries,
        deezerFraudPct: findSlop('deezer_ai_music_fraudulent_stream_share'),
        deezerGenuinePct: findSlop('deezer_ai_music_genuine_stream_share'),
        pubmedLowPct: findSlop('pubmed_abstracts_llm_excess_lower_bound'),
        pubmedHighPct: findSlop('pubmed_abstracts_llm_excess_high_subfields'),
        pewOrganicNoAioPct: findSlop('google_organic_ctr_no_ai_overview'),
        pewOrganicWithAioPct: findSlop('google_organic_ctr_with_ai_overview'),
        pewInlineAioCtrPct: findSlop('google_ai_overview_inline_link_ctr'),
        pewAbandonNoAioPct: findSlop('google_session_abandonment_no_ai_overview'),
        pewAbandonWithAioPct: findSlop('google_session_abandonment_with_ai_overview')
      }
    }

    const keyPredictors = new Set([
      'dcri_score',
      'log10_wave1_tokens_mid',
      'log10_wave1_plus_rlvr_mid',
      'form_plus_rlvr',
      'wet_lab_dependency_1_5',
      'rlvr_verifiability_1_5'
    ])

    const fieldStats: CorporaFieldStats = {
      pv: fieldReport.partialVarianceDecompositions.filter(
        (p) => p.sampleScope === '27_domain_fields' && p.tokenVariant === 'mid'
      ),
      corrs: fieldReport.correlations
        .filter(
          (c) =>
            c.sampleScope === '27_domain_fields' && c.outcome === 'log10_eval_rows' && keyPredictors.has(c.predictor)
        )
        .map((c) => ({
          predictor: c.predictor,
          outcome: c.outcome,
          spearman: c.spearman,
          olsR2: c.olsR2
        })),
      top5: fieldReport.top5VsNonTop5,
      counter: fieldReport.counterEvidence
    }

    const slopSim: SlopSimPayload = {
      gerstgrasserAsymptote: slopSummary.gerstgrasserAsymptote,
      replacementToAccumRatioAtFinal: slopSummary.replacementToAccumRatioAtFinal,
      grayingToVerifiedRatioAtFinal: slopSummary.grayingToVerifiedRatioAtFinal,
      trajectory: slopSummary.trajectory.map((t) => [
        t.gen,
        t.shumailovReplacementMse,
        t.gerstgrasserAccumMse,
        t.frozenCleanroomDriftMse,
        t.decayingWebGrayingMse,
        t.verifiedFreshTelemetryMse
      ])
    }

    const wave3Reliability: Wave3ReliabilityPayload = {
      curve95: computeStepReliabilityCurve([1, 5, 10, 25, 50, 100], 0.95),
      curve98: computeStepReliabilityCurve([1, 5, 10, 25, 50, 100], 0.98),
      checkpointed50: computeCheckpointedReliability(50, 0.95, 5, 2),
      mcp50: computeMcpCompressionGain(50, 5, 0.98)
    }

    const w1Raw = rawWaveMap.get('wave_1_static')
    const w2Raw = rawWaveMap.get('wave_2_curated_rlvr')
    const w3Raw = rawWaveMap.get('wave_3_behavioral_telemetry')

    const meta: CorporaMeta = {
      generatedAt: new Date().toISOString(),
      trainingSourceCount: trainingSources.length,
      coreTotalCount,
      coreStatsEnrichedCount,
      coreHubCount,
      coreShownCount: coreTop.length,
      coreCountryCount: coreCountries.length,
      coreUnknownCountryCount,
      coreEnrichedMetadataSum,
      coreEnrichedFulltextSum,
      scolaryCount: scolary.length,
      scolaryFreeCount,
      scolaryOssCount,
      openCorporaCount: openCorpora.length,
      openSliceCount: openWaterfalls.length,
      openMixCount: openMixes.length,
      usageCount: usage.length,
      usagePreLlama1E1,
      usagePostLlama1E1,
      usageE4Count,
      litigationCount: litigation.length,
      litigationJurisdictions: jurisdictions.size,
      commonCrawlCount: commonCrawl.length,
      commonCrawlPre2022Count: commonCrawl.filter((c) => c[2] === 1).length,
      fieldCount: fields.length,
      zeroBenchmarkFieldCount: fieldReport.counterEvidence.benchmarkSelectionBias.zeroBenchmarkCount,
      bookCeilingCount: books.length,
      qaMonthlyCount: qaMonthly.length,
      qaAnnualCount: qaAnnual.length,
      dpiCount: dpiCountRow?.n ?? 0,
      botCount: botRows.length,
      rawCatalogWave1LowT: round(w1Raw?.low_t ?? 0, 2),
      rawCatalogWave1MidT: round(w1Raw?.mid_t ?? 0, 2),
      rawCatalogWave1HighT: round(w1Raw?.high_t ?? 0, 2),
      rawCatalogWave2MidT: round(w2Raw?.mid_t ?? 0, 2),
      rawCatalogWave3MidT: round(w3Raw?.mid_t ?? 0, 2),
      soMonthlyCollapsePct,
      soPeakOct2022Count: soOct22,
      soLatestNov2026Count: soNov26,
      githubGrowth2022To2026Pct,
      github2022Count: gh2022,
      github2026Count: gh2026
    }

    return {
      meta,
      dicts: {
        waves: waveDict.values,
        classes: classDict.values,
        access: accessDict.values,
        licenses: licDict.values,
        coreCats: coreCatDict.values,
        scolCats: scolCatDict.values,
        scolFields: scolFieldDict.values,
        orgs: orgDict.values,
        stages: stageDict.values,
        statuses: statusDict.values,
        corpora: corpusDict.values,
        dedups: dedupDict.values,
        modalities: modDict.values,
        postures: postureDict.values,
        qaSegs: qaSegDict.values,
        fieldGroups: fieldGroupDict.values
      },
      envelope: fieldReport.globalReconciliation,
      fieldStats,
      dealBuckets: {
        settledUsdM,
        multiYearCumulativeUsdM,
        annualizedUsdM,
        settledCount,
        multiYearCount,
        annualizedCount
      },
      slopSim,
      wave3Reliability,
      trainingSources,
      commonCrawl,
      coreCountries,
      coreTop,
      scolary,
      openCorpora,
      openWaterfalls,
      openMixes,
      usage,
      litigation,
      fields,
      books,
      qaMonthly,
      qaAnnual,
      botImperva,
      botCfMonthly,
      botSnapshots
    }
  } finally {
    db.close()
  }
}
