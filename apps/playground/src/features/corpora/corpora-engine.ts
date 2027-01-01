import type {
  BookCeilingTuple,
  ConfidenceCode,
  CoreCountryTuple,
  CoreTopTuple,
  CorporaDicts,
  DealHorizonCode,
  FieldTuple,
  LitigationDirCode,
  LitigationTuple,
  OpenCorpusTuple,
  OpenMixTuple,
  OpenWaterfallTuple,
  ScolaryTuple,
  TrainingSourceTuple,
  UsageEvidenceTuple,
  UsageTierCode
} from '@data/builders/corpora'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

const CORE_FLAG_ROR = 1
const CORE_FLAG_OPENDOAR = 2
const CORE_FLAG_GEO = 4
const SCOLARY_FLAG_FREE = 1
const SCOLARY_FLAG_OSS = 2

export interface UnpackedTrainingSource {
  readonly id: string
  readonly name: string
  readonly wave: string
  readonly sourceClass: string
  readonly accessTier: string
  readonly tokensLowB: number | null
  readonly tokensMidB: number | null
  readonly tokensHighB: number | null
  readonly isPre2022: boolean
  readonly synContamPct: number | null
}

export interface UnpackedField {
  readonly fieldId: string
  readonly fieldName: string
  readonly parentGroup: string
  readonly formalization: number
  readonly rlvrVerifiability: number
  readonly wetLabDependency: number
  readonly dcriScore: number
  readonly isTop5: boolean
  readonly wave1OpenLowB: number
  readonly wave1OpenMidB: number
  readonly wave1OpenHighB: number
  readonly wave1TotalLowB: number
  readonly wave1TotalMidB: number
  readonly wave1TotalHighB: number
  readonly openalexProseMidB: number
  readonly wave1OpenSharePct: number | null
  readonly wave2RlvrMidB: number
  readonly wave3TelemetryMidB: number
  readonly linkedBenchmarks: number
  readonly saturatedBenchmarks: number
  readonly evalRows: number
  readonly frontierMaxNormPct: number | null
  readonly postO1GainPp: number | null
}

export interface UnpackedOpenCorpus {
  readonly id: string
  readonly name: string
  readonly org: string
  readonly releaseDate: string
  readonly totalTokensB: number | null
  readonly rawSizeTb: number | null
  readonly license: string
}

export interface UnpackedOpenWaterfall {
  readonly corpusId: string
  readonly version: string
  readonly releaseDate: string
  readonly dedupState: string
  readonly componentCount: number
  readonly totalTokensB: number
  readonly webPct: number
  readonly academicPct: number
  readonly codePct: number
  readonly booksPct: number
  readonly legalPatentPct: number
  readonly syntheticPct: number
}

export interface UnpackedOpenMix {
  readonly corpusId: string
  readonly version: string
  readonly dedupState: string
  readonly componentLabel: string
  readonly tokensB: number
  readonly sharePct: number | null
  readonly epochMultiplier: number | null
  readonly retentionPct: number | null
  readonly license: string
}

export interface UnpackedUsage {
  readonly evidenceId: string
  readonly org: string
  readonly modelId: string | null
  readonly sourceId: string
  readonly corpusId: string | null
  readonly tier: UsageTierCode
  readonly stage: string
  readonly shareLowPct: number | null
  readonly shareHighPct: number | null
  readonly counterparty: string
  readonly usdM: number | null
  readonly dealHorizon: DealHorizonCode
  readonly status: string
  readonly claimDate: string
  readonly sourceIdCitation: string
}

export interface UnpackedLitigation {
  readonly eventId: string
  readonly date: string
  readonly countryIso2: string
  readonly modality: string
  readonly posture: string
  readonly direction: LitigationDirCode
  readonly docketId: string
  readonly usdM: number | null
  readonly summary: string
  readonly sourceId: string
}

export interface UnpackedCoreCountry {
  readonly countryIso2: string
  readonly totalProviders: number
  readonly hubs: number
  readonly repos: number
  readonly journals: number
  readonly other: number
  readonly rorCount: number
  readonly opendoarCount: number
  readonly geoCount: number
  readonly statsEnrichedCount: number
  readonly enrichedMetadataSum: number
  readonly enrichedFulltextSum: number
}

export interface UnpackedCoreTop {
  readonly recordId: string
  readonly name: string
  readonly countryIso2: string
  readonly category: string
  readonly hasRor: boolean
  readonly hasOpenDoar: boolean
  readonly hasGeo: boolean
  readonly metadataCount: number | null
  readonly fulltextCount: number | null
  readonly homepageUrl: string | null
}

export interface UnpackedScolary {
  readonly recordId: string
  readonly name: string
  readonly category: string
  readonly field: string
  readonly isFree: boolean
  readonly isOpenSource: boolean
  readonly homepageUrl: string | null
  readonly description: string
}

export interface UnpackedBookCeiling {
  readonly obsId: string
  readonly sourceId: string
  readonly label: string
  readonly accessBucket: string
  readonly lowT: number | null
  readonly midT: number | null
  readonly highT: number | null
  readonly shareGlobalPct: number | null
  readonly confidence: ConfidenceCode
  readonly sourceIdCitation: string
}

export interface TreemapLeafNode {
  readonly name: string
  readonly value: number
  readonly corpusId: string
  readonly dedupState: string
  readonly version: string
  readonly sharePct: number | null
  readonly retentionPct: number | null
  readonly license: string
}

export interface TreemapGroupNode {
  readonly name: string
  readonly corpusId: string
  readonly version: string
  readonly dedupState: string
  readonly value: number
  readonly children: readonly TreemapLeafNode[]
}

export interface OpacityCliffRow {
  readonly tier: UsageTierCode
  readonly preLlama1: number
  readonly postLlama1: number
}

export interface LitigationModalityRow {
  readonly modality: string
  readonly constraining: number
  readonly mixed: number
  readonly accelerating: number
  readonly total: number
  readonly settledUsdM: number
}

const dictAt = (list: readonly string[], idx: number): string => list[idx] ?? 'Unknown'

export const humanizeToken = (raw: string): string =>
  raw
    .replaceAll('_', ' ')
    .replaceAll('-', ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())

export const formatCompactTokens = (billions: number | null): string => {
  if (billions === null || !Number.isFinite(billions)) return '—'
  if (billions >= 1000) return `${(billions / 1000).toFixed(billions >= 10_000 ? 1 : 2)}T`
  if (billions >= 1) return `${billions.toFixed(billions >= 100 ? 0 : 1)}B`
  return `${(billions * 1000).toFixed(0)}M`
}

export const formatCompactCount = (n: number | null): string => {
  if (n === null || !Number.isFinite(n)) return '—'
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`
  return n.toLocaleString('en-US')
}

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const safeExternalUrl = (url: string | null | undefined): string | null => {
  if (!url) return null
  const trimmed = url.trim()
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed
  return null
}

export const unpackTrainingSources = (
  rows: readonly TrainingSourceTuple[],
  dicts: CorporaDicts
): UnpackedTrainingSource[] =>
  rows.map((r) => ({
    id: r[0],
    name: r[1],
    wave: dictAt(dicts.waves, r[2]),
    sourceClass: dictAt(dicts.classes, r[3]),
    accessTier: dictAt(dicts.access, r[4]),
    tokensLowB: r[5],
    tokensMidB: r[6],
    tokensHighB: r[7],
    isPre2022: r[8] === 1,
    synContamPct: r[9]
  }))

export const unpackFields = (rows: readonly FieldTuple[], dicts: CorporaDicts): UnpackedField[] =>
  rows.map((r) => ({
    fieldId: r[0],
    fieldName: r[1],
    parentGroup: dictAt(dicts.fieldGroups, r[2]),
    formalization: r[3],
    rlvrVerifiability: r[4],
    wetLabDependency: r[5],
    dcriScore: r[6],
    isTop5: r[7] === 1,
    wave1OpenLowB: r[8],
    wave1OpenMidB: r[9],
    wave1OpenHighB: r[10],
    wave1TotalLowB: r[11],
    wave1TotalMidB: r[12],
    wave1TotalHighB: r[13],
    openalexProseMidB: r[14],
    wave1OpenSharePct: r[15],
    wave2RlvrMidB: r[16],
    wave3TelemetryMidB: r[17],
    linkedBenchmarks: r[18],
    saturatedBenchmarks: r[19],
    evalRows: r[20],
    frontierMaxNormPct: r[21],
    postO1GainPp: r[22]
  }))

export const unpackOpenCorpora = (rows: readonly OpenCorpusTuple[], dicts: CorporaDicts): UnpackedOpenCorpus[] =>
  rows.map((r) => ({
    id: r[0],
    name: r[1],
    org: dictAt(dicts.orgs, r[2]),
    releaseDate: r[3],
    totalTokensB: r[4],
    rawSizeTb: r[5],
    license: dictAt(dicts.licenses, r[6])
  }))

export const unpackOpenWaterfalls = (
  rows: readonly OpenWaterfallTuple[],
  dicts: CorporaDicts
): UnpackedOpenWaterfall[] =>
  rows.map((r) => ({
    corpusId: dictAt(dicts.corpora, r[0]),
    version: r[1],
    releaseDate: r[2],
    dedupState: dictAt(dicts.dedups, r[3]),
    componentCount: r[4],
    totalTokensB: r[5],
    webPct: r[6],
    academicPct: r[7],
    codePct: r[8],
    booksPct: r[9],
    legalPatentPct: r[10],
    syntheticPct: r[11]
  }))

export const unpackOpenMixes = (rows: readonly OpenMixTuple[], dicts: CorporaDicts): UnpackedOpenMix[] =>
  rows.map((r) => ({
    corpusId: dictAt(dicts.corpora, r[0]),
    version: r[1],
    dedupState: dictAt(dicts.dedups, r[2]),
    componentLabel: r[3],
    tokensB: r[4],
    sharePct: r[5],
    epochMultiplier: r[6],
    retentionPct: r[7],
    license: dictAt(dicts.licenses, r[8])
  }))

export const unpackUsage = (rows: readonly UsageEvidenceTuple[], dicts: CorporaDicts): UnpackedUsage[] =>
  rows.map((r) => ({
    evidenceId: r[0],
    org: dictAt(dicts.orgs, r[1]),
    modelId: r[2],
    sourceId: r[3],
    corpusId: r[4],
    tier: r[5],
    stage: dictAt(dicts.stages, r[6]),
    shareLowPct: r[7],
    shareHighPct: r[8],
    counterparty: r[9],
    usdM: r[10],
    dealHorizon: r[11],
    status: dictAt(dicts.statuses, r[12]),
    claimDate: r[13],
    sourceIdCitation: r[14]
  }))

export const unpackLitigation = (rows: readonly LitigationTuple[], dicts: CorporaDicts): UnpackedLitigation[] =>
  rows.map((r) => ({
    eventId: r[0],
    date: r[1],
    countryIso2: r[2],
    modality: dictAt(dicts.modalities, r[3]),
    posture: dictAt(dicts.postures, r[4]),
    direction: r[5],
    docketId: r[6],
    usdM: r[7],
    summary: r[8],
    sourceId: r[9]
  }))

export const unpackCoreCountries = (rows: readonly CoreCountryTuple[]): UnpackedCoreCountry[] =>
  rows.map((r) => ({
    countryIso2: r[0],
    totalProviders: r[1],
    hubs: r[2],
    repos: r[3],
    journals: r[4],
    other: r[5],
    rorCount: r[6],
    opendoarCount: r[7],
    geoCount: r[8],
    statsEnrichedCount: r[9],
    enrichedMetadataSum: r[10],
    enrichedFulltextSum: r[11]
  }))

export const unpackCoreTop = (rows: readonly CoreTopTuple[], dicts: CorporaDicts): UnpackedCoreTop[] =>
  rows.map((r) => ({
    recordId: r[0],
    name: r[1],
    countryIso2: r[2],
    category: dictAt(dicts.coreCats, r[3]),
    hasRor: (r[4] & CORE_FLAG_ROR) !== 0,
    hasOpenDoar: (r[4] & CORE_FLAG_OPENDOAR) !== 0,
    hasGeo: (r[4] & CORE_FLAG_GEO) !== 0,
    metadataCount: r[5],
    fulltextCount: r[6],
    homepageUrl: r[7]
  }))

export const unpackScolary = (rows: readonly ScolaryTuple[], dicts: CorporaDicts): UnpackedScolary[] =>
  rows.map((r) => ({
    recordId: r[0],
    name: r[1],
    category: dictAt(dicts.scolCats, r[2]),
    field: dictAt(dicts.scolFields, r[3]),
    isFree: (r[4] & SCOLARY_FLAG_FREE) !== 0,
    isOpenSource: (r[4] & SCOLARY_FLAG_OSS) !== 0,
    homepageUrl: r[5],
    description: r[6]
  }))

export const unpackBooks = (rows: readonly BookCeilingTuple[], dicts: CorporaDicts): UnpackedBookCeiling[] =>
  rows.map((r) => ({
    obsId: r[0],
    sourceId: r[1],
    label: r[2],
    accessBucket: dictAt(dicts.access, r[3]),
    lowT: r[4],
    midT: r[5],
    highT: r[6],
    shareGlobalPct: r[7],
    confidence: r[8],
    sourceIdCitation: r[9]
  }))

const DEDUP_PRIORITY: Readonly<Record<string, number>> = {
  quality_filtered: 5,
  exact_dedup: 4,
  fuzzy_dedup: 3,
  upsampled: 2,
  raw: 1
}

export const selectPrimarySlicePerCorpus = (
  corpora: readonly UnpackedOpenCorpus[],
  waterfalls: readonly UnpackedOpenWaterfall[]
): Map<string, UnpackedOpenWaterfall> => {
  const result = new Map<string, UnpackedOpenWaterfall>()
  const byCorpus = new Map<string, UnpackedOpenWaterfall[]>()
  for (const wf of waterfalls) {
    const arr = byCorpus.get(wf.corpusId) ?? []
    arr.push(wf)
    byCorpus.set(wf.corpusId, arr)
  }

  for (const corpus of corpora) {
    const slices = byCorpus.get(corpus.id)
    if (!slices || slices.length === 0) continue
    const target = corpus.totalTokensB
    const ranked = [...slices].sort((a, b) => {
      if (target !== null) {
        const diffA = Math.abs(a.totalTokensB - target)
        const diffB = Math.abs(b.totalTokensB - target)
        if (Math.abs(diffA - diffB) > 0.5) return diffA - diffB
      }
      const pA = DEDUP_PRIORITY[a.dedupState] ?? 0
      const pB = DEDUP_PRIORITY[b.dedupState] ?? 0
      if (pA !== pB) return pB - pA
      return b.totalTokensB - a.totalTokensB
    })
    const best = ranked[0]
    if (best) result.set(corpus.id, best)
  }
  return result
}

export const buildOpenCorpusTreemap = (
  corpora: readonly UnpackedOpenCorpus[],
  waterfalls: readonly UnpackedOpenWaterfall[],
  mixes: readonly UnpackedOpenMix[],
  selectedCorpusId: string
): TreemapGroupNode[] => {
  if (selectedCorpusId) {
    const slices = waterfalls
      .filter((wf) => wf.corpusId === selectedCorpusId)
      .sort((a, b) => b.totalTokensB - a.totalTokensB)
    return slices.map((wf) => {
      const children: TreemapLeafNode[] = mixes
        .filter((m) => m.corpusId === wf.corpusId && m.version === wf.version && m.dedupState === wf.dedupState)
        .filter((m) => m.tokensB > 0)
        .map((m) => ({
          name: m.componentLabel,
          value: m.tokensB,
          corpusId: m.corpusId,
          dedupState: m.dedupState,
          version: m.version,
          sharePct: m.sharePct,
          retentionPct: m.retentionPct,
          license: m.license
        }))
      return {
        name: `${wf.version} · ${humanizeToken(wf.dedupState)}`,
        corpusId: wf.corpusId,
        version: wf.version,
        dedupState: wf.dedupState,
        value: wf.totalTokensB,
        children
      }
    })
  }

  const primary = selectPrimarySlicePerCorpus(corpora, waterfalls)
  const corpusNameMap = new Map(corpora.map((c) => [c.id, c.name]))
  const nodes: TreemapGroupNode[] = []
  for (const [corpusId, wf] of primary.entries()) {
    const children: TreemapLeafNode[] = mixes
      .filter((m) => m.corpusId === corpusId && m.version === wf.version && m.dedupState === wf.dedupState)
      .filter((m) => m.tokensB > 0)
      .map((m) => ({
        name: m.componentLabel,
        value: m.tokensB,
        corpusId,
        dedupState: m.dedupState,
        version: m.version,
        sharePct: m.sharePct,
        retentionPct: m.retentionPct,
        license: m.license
      }))
    nodes.push({
      name: corpusNameMap.get(corpusId) ?? corpusId,
      corpusId,
      version: wf.version,
      dedupState: wf.dedupState,
      value: wf.totalTokensB,
      children
    })
  }
  return nodes.sort((a, b) => b.value - a.value)
}

export const computeOpacityCliffSummary = (usage: readonly UnpackedUsage[]): OpacityCliffRow[] => {
  const tiers: readonly UsageTierCode[] = ['E1', 'E2', 'E3', 'E4']
  return tiers.map((tier) => {
    let preLlama1 = 0
    let postLlama1 = 0
    for (const row of usage) {
      if (row.tier !== tier) continue
      if (row.claimDate <= '2023-02-27') preLlama1 += 1
      else postLlama1 += 1
    }
    return { tier, preLlama1, postLlama1 }
  })
}

export const computeLitigationModalityMatrix = (litigation: readonly UnpackedLitigation[]): LitigationModalityRow[] => {
  const map = new Map<string, { c: number; m: number; a: number; usd: number }>()
  for (const row of litigation) {
    const cur = map.get(row.modality) ?? { c: 0, m: 0, a: 0, usd: 0 }
    if (row.direction === 'C') cur.c += 1
    else if (row.direction === 'M') cur.m += 1
    else cur.a += 1
    if (row.usdM !== null) cur.usd += row.usdM
    map.set(row.modality, cur)
  }
  return [...map.entries()]
    .map(([modality, v]) => ({
      modality,
      constraining: v.c,
      mixed: v.m,
      accelerating: v.a,
      total: v.c + v.m + v.a,
      settledUsdM: v.usd
    }))
    .sort((a, b) => b.total - a.total || a.modality.localeCompare(b.modality))
}

const matchesQuery = (haystack: string, q: string): boolean => {
  const needle = q.trim().toLowerCase()
  if (needle.length === 0) return true
  return haystack.toLowerCase().includes(needle)
}

export const filterFields = (rows: readonly UnpackedField[], q: string): UnpackedField[] =>
  rows.filter((r) => matchesQuery(`${r.fieldId} ${r.fieldName} ${r.parentGroup}`, q))

export const filterUsage = (rows: readonly UnpackedUsage[], q: string, tier: string): UnpackedUsage[] =>
  rows.filter((r) => {
    if (tier !== 'all' && r.tier !== tier) return false
    return matchesQuery(
      `${r.evidenceId} ${r.org} ${r.modelId ?? ''} ${r.sourceId} ${r.corpusId ?? ''} ${r.counterparty} ${r.status}`,
      q
    )
  })

export const filterLitigation = (
  rows: readonly UnpackedLitigation[],
  q: string,
  modality: string,
  country: string
): UnpackedLitigation[] =>
  rows.filter((r) => {
    if (modality !== 'all' && r.modality !== modality) return false
    if (country !== 'all' && r.countryIso2 !== country) return false
    return matchesQuery(`${r.eventId} ${r.docketId} ${r.modality} ${r.posture} ${r.summary} ${r.countryIso2}`, q)
  })

export const filterCoreCountries = (rows: readonly UnpackedCoreCountry[], q: string): UnpackedCoreCountry[] =>
  rows.filter((r) => matchesQuery(r.countryIso2, q))

export const filterCoreTop = (rows: readonly UnpackedCoreTop[], q: string, country: string): UnpackedCoreTop[] =>
  rows.filter((r) => {
    if (country !== 'all' && r.countryIso2 !== country) return false
    return matchesQuery(`${r.recordId} ${r.name} ${r.countryIso2} ${r.category}`, q)
  })

export const filterScolary = (
  rows: readonly UnpackedScolary[],
  q: string,
  category: string,
  field: string
): UnpackedScolary[] =>
  rows.filter((r) => {
    if (category !== 'all' && r.category !== category) return false
    if (field !== 'all' && r.field !== field) return false
    return matchesQuery(`${r.recordId} ${r.name} ${r.category} ${r.field} ${r.description}`, q)
  })

export const buildFieldCsvRows = (rows: readonly UnpackedField[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    field_id: r.fieldId,
    field_name: r.fieldName,
    parent_group: r.parentGroup,
    formalization: r.formalization,
    rlvr_verifiability: r.rlvrVerifiability,
    wet_lab_dependency: r.wetLabDependency,
    dcri_score: r.dcriScore,
    is_top5: r.isTop5,
    wave1_total_mid_b: r.wave1TotalMidB,
    wave1_open_share_pct: r.wave1OpenSharePct,
    wave2_rlvr_mid_b: r.wave2RlvrMidB,
    eval_rows: r.evalRows,
    linked_benchmarks: r.linkedBenchmarks,
    saturated_benchmarks: r.saturatedBenchmarks,
    frontier_max_norm_pct: r.frontierMaxNormPct
  }))

export const buildUsageCsvRows = (rows: readonly UnpackedUsage[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    evidence_id: r.evidenceId,
    claim_date: r.claimDate,
    tier: r.tier,
    org: r.org,
    model_id: r.modelId,
    source_id: r.sourceId,
    corpus_id: r.corpusId,
    stage: r.stage,
    status: r.status,
    usd_m: r.usdM,
    deal_horizon: r.dealHorizon,
    counterparty: r.counterparty,
    source_id_citation: r.sourceIdCitation
  }))

export const buildLitigationCsvRows = (rows: readonly UnpackedLitigation[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    event_id: r.eventId,
    date: r.date,
    country_iso2: r.countryIso2,
    modality: r.modality,
    posture: r.posture,
    direction: r.direction,
    docket_id: r.docketId,
    usd_m: r.usdM,
    summary: r.summary,
    source_id: r.sourceId
  }))

export const buildCoreCountryCsvRows = (rows: readonly UnpackedCoreCountry[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    country_iso2: r.countryIso2,
    total_providers: r.totalProviders,
    hubs: r.hubs,
    repositories: r.repos,
    journals: r.journals,
    other: r.other,
    ror_linked: r.rorCount,
    opendoar_linked: r.opendoarCount,
    valid_geo: r.geoCount,
    stats_enriched: r.statsEnrichedCount,
    enriched_metadata_sum: r.enrichedMetadataSum,
    enriched_fulltext_sum: r.enrichedFulltextSum
  }))

export const buildCoreTopCsvRows = (rows: readonly UnpackedCoreTop[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    record_id: r.recordId,
    name: r.name,
    country_iso2: r.countryIso2,
    category: r.category,
    has_ror: r.hasRor,
    has_opendoar: r.hasOpenDoar,
    has_geo: r.hasGeo,
    metadata_count: r.metadataCount,
    fulltext_count: r.fulltextCount,
    homepage_url: r.homepageUrl
  }))

export const buildScolaryCsvRows = (rows: readonly UnpackedScolary[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    record_id: r.recordId,
    name: r.name,
    category: r.category,
    field: r.field,
    is_free: r.isFree,
    is_open_source: r.isOpenSource,
    homepage_url: r.homepageUrl,
    description: r.description
  }))
