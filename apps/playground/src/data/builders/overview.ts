import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  GUIDE_CHAPTERS,
  GUIDE_CHAPTERS_RU,
  GUIDE_ENTRY,
  GUIDE_RU_ENTRY,
  LENSES,
  RING_GROUPS,
  type RingGroupId
} from '../../config/lenses.ts'
import {
  DATA_DIR,
  DIST_VIEWS_DIR,
  parseJsonStringArray,
  REPO_ROOT,
  readDataJsonl,
  readDataYaml,
  readViewJson
} from './shared.ts'

export const TABLE_TO_RING_GROUP: Readonly<Record<string, RingGroupId>> = {
  eras: '1A',
  orgs: '1A',
  providers: '1A',
  benchmarks: '1A',
  families: '1A',
  models: '1A',
  models_tier2: '1A',
  aliases: '1A',
  sources: '1A',
  evals: '1A',
  composites: '1A',
  pricing_perf: '1A',
  compute: '1A',
  milestones: '1A',
  real_world_rcts: '1A',
  fields: '1B',
  training_sources: '1B',
  open_corpora: '1B',
  open_corpus_mixes: '1B',
  usage_evidence: '1B',
  field_token_stock: '1B',
  core_data_providers: '1B',
  scolary_tools: '1B',
  openalex_field_stats: '1B',
  common_crawl_stats: '1B',
  historical_bubbles: '2 & 3A',
  data_centers: '2 & 3A',
  chip_supply: '2 & 3A',
  corporate_financials: '2 & 3A',
  equity_valuations: '2 & 3A',
  structured_financing_deals: '2 & 3A',
  policy_social_events: '2 & 3A',
  macro_labor_series: '2 & 3A',
  long_waves: '2 & 3A',
  sovereign_macro: '2 & 3A',
  demographics_fiscal: '2 & 3A',
  metascience_tfp: '2 & 3A',
  defense_budgets: '2 & 3A',
  supply_chokepoints: '2 & 3A',
  sociology_indicators: '2 & 3A',
  blockers: '4',
  regimes: '4',
  claim_audits: '4',
  security_audits: '4',
  forecasts: '4',
  prisma_logs: '4',
  robot_platforms: '2B',
  robotics_deployments: '2B',
  occupation_exposure: '2B',
  embodied_models: '2B',
  key_figures: '3B',
  figure_relationships: '3B',
  figure_stance_shifts: '3B',
  brain_subsystems: '3C',
  human_ai_bandwidth: '3C',
  neuromodulatory_loops: '3D',
  niche_construction_equilibria: '3D',
  software_supply_series: '2C',
  software_product_cohort: '2C',
  saas_market_panel: '2D',
  post_ai_archetypes: '2D',
  cross_ring_mechanisms: 'X',
  synthesis_findings: 'X',
  methodology_sessions: 'M',
  methodology_phase_metrics: 'M',
  methodology_decisions: 'M',
  methodology_quality_audits: 'M'
}

interface SummaryJson {
  readonly generated_at: string
  readonly total_rows: number
  readonly fts_indexed_rows: number
  readonly counts: Readonly<Record<string, number>>
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly forecast_domain: string
  readonly forecaster_type: string
  readonly resolution_date: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly linked_regime_ids: string
}

interface RawEraRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly start_year: number
  readonly end_year: number | null
  readonly defining_paradigm: string
  readonly anchor_milestone: string
}

interface RawRegimeRow {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly horizon_window: string
}

interface RawBlockerRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly current_severity_1_5: number
  readonly source_ids: readonly string[]
  readonly tracking_indicators: readonly string[]
}

interface RawFindingRow {
  readonly finding_id: string
  readonly step_id: string
  readonly finding_kind: string
  readonly title: string
  readonly rings: string
  readonly evidence_tier: string
}

interface RawSourceRow {
  readonly source_id: string
  readonly source_kind: string
  readonly title: string
  readonly published_at: string | null
  readonly citation_count: number | null
}

export interface RingRowSummary {
  readonly id: RingGroupId
  readonly label: string
  readonly shortLabel: string
  readonly accentHex: string
  readonly rows: number
  readonly populatedTables: number
  readonly totalTables: number
}

export interface RegimeProbabilityPoint {
  readonly code: string
  readonly regimeId: string
  readonly name: string
  readonly probability: number
  readonly low: number
  readonly high: number
}

export interface OverviewEra {
  readonly id: string
  readonly order: number
  readonly shortLabel: string
  readonly name: string
  readonly span: string
  readonly anchor: string
}

export interface OverviewBlocker {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly severity: number
  readonly sourceCount: number
  readonly indicatorCount: number
  readonly indicatorLead: string
}

export interface OverviewLensCard {
  readonly index: number
  readonly slug: string
  readonly href: string
  readonly title: string
  readonly shortTitle: string
  readonly ringGroup: RingGroupId
  readonly ringLabel: string
  readonly paper: string
  readonly stepId: string
  readonly status: 'live' | 'planned'
  readonly hook: string
  readonly primaryView: string
  readonly primaryViewRows: number
}

export interface OverviewPayload {
  readonly datasetVersion: string
  readonly generatedAt: string
  readonly totalRows: number
  readonly ftsIndexedRows: number
  readonly populatedTables: number
  readonly registeredTables: number
  readonly sqlViews: number
  readonly jsonViews: number
  readonly sourceCount: number
  readonly modelCount: number
  readonly evalCount: number
  readonly findingCount: number
  readonly forecastCount: number
  readonly regimeCount: number
  readonly blockerCount: number
  readonly mechanismCount: number
  readonly ringBreakdown: readonly RingRowSummary[]
  readonly regimeSimplex2030: readonly RegimeProbabilityPoint[]
  readonly regimeSimplex2040: readonly RegimeProbabilityPoint[]
  readonly eras: readonly OverviewEra[]
  readonly blockers: readonly OverviewBlocker[]
  readonly findingsByKind: Readonly<Record<string, number>>
  readonly findingsByTier: Readonly<Record<string, number>>
  readonly lensCards: readonly OverviewLensCard[]
}

export type SearchItemKind = 'guide' | 'guide-ru' | 'lens' | 'finding' | 'source'

export interface SearchIndexItem {
  readonly kind: SearchItemKind
  readonly id: string
  readonly title: string
  readonly meta: string
  readonly href: string
  readonly ring?: string
  readonly status?: 'live' | 'planned'
}

export interface SearchIndexPayload {
  readonly totalSources: number
  readonly indexedSources: number
  readonly totalFindings: number
  readonly totalLenses: number
  readonly totalGuideEntries: number
  readonly totalGuideRuEntries: number
  readonly items: readonly SearchIndexItem[]
}

const truncate = (text: string, maxChars: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

const countBy = (values: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const val of values) {
    out[val] = (out[val] ?? 0) + 1
  }
  return out
}

const extractRegimeSimplex = (
  forecasts: readonly RawForecastRow[],
  regimesById: ReadonlyMap<string, RawRegimeRow>,
  resolutionDate: string
): RegimeProbabilityPoint[] => {
  const rows = forecasts.filter(
    (row) =>
      row.forecast_domain === 'macro_regime' &&
      row.forecaster_type === 'ai_research_preregistered' &&
      row.resolution_date === resolutionDate
  )
  const points = rows.map((row) => {
    const linked = parseJsonStringArray(row.linked_regime_ids)
    const regimeId = linked[0] ?? row.forecast_id
    const regime = regimesById.get(regimeId)
    const code = regime?.code ?? row.forecast_id.match(/regime-([a-e])/i)?.[1]?.toUpperCase() ?? '?'
    const shortName = regime ? regime.name.replace(/^Regime [A-E]:\s*/, '') : regimeId
    return {
      code,
      regimeId,
      name: truncate(shortName, 44),
      probability: row.probability_0_to_1,
      low: row.probability_low_0_to_1 ?? row.probability_0_to_1,
      high: row.probability_high_0_to_1 ?? row.probability_0_to_1
    }
  })
  points.sort((a, b) => a.code.localeCompare(b.code))

  const sum = points.reduce((acc, p) => acc + p.probability, 0)
  if (points.length !== 5 || Math.abs(sum - 1) > 1e-6) {
    throw new Error(`Invalid regime simplex for ${resolutionDate}: n=${points.length}, sum=${sum}`)
  }
  return points
}

const safeViewRowCount = (viewName: string, viewsDir: string): number => {
  try {
    const rows = readViewJson<unknown[]>(`${viewName}.json`, viewsDir)
    return Array.isArray(rows) ? rows.length : 0
  } catch {
    return 0
  }
}

export interface BuilderPaths {
  readonly viewsDir?: string
  readonly dataDir?: string
  readonly croissantPath?: string
}

export const buildOverviewData = (paths: BuilderPaths = {}): OverviewPayload => {
  const viewsDir = paths.viewsDir ?? DIST_VIEWS_DIR
  const dataDir = paths.dataDir ?? DATA_DIR
  const croissantPath = paths.croissantPath ?? join(REPO_ROOT, 'dist', 'croissant.json')
  const croissantRaw = JSON.parse(readFileSync(croissantPath, 'utf-8')) as { version?: unknown }
  if (typeof croissantRaw.version !== 'string' || croissantRaw.version.trim().length === 0) {
    throw new Error(`Invalid or missing version in ${croissantPath}`)
  }
  const datasetVersion = croissantRaw.version.trim()

  const summary = readViewJson<SummaryJson>('summary.json', viewsDir)
  const forecasts = readViewJson<RawForecastRow[]>('v_forecast_scorecard.json', viewsDir)
  const findings = readViewJson<RawFindingRow[]>('v_synthesis_findings.json', viewsDir)
  const erasRaw = readDataYaml<RawEraRow[]>('registries/eras.yaml', dataDir)
  const regimesRaw = readDataYaml<RawRegimeRow[]>('registries/regimes.yaml', dataDir)
  const blockersRaw = readDataYaml<RawBlockerRow[]>('registries/blockers.yaml', dataDir)

  const ringTotals = new Map<RingGroupId, { rows: number; populatedTables: number; totalTables: number }>()
  for (const group of RING_GROUPS) {
    ringTotals.set(group.id, { rows: 0, populatedTables: 0, totalTables: 0 })
  }

  let populatedTables = 0
  const countEntries = Object.entries(summary.counts)
  for (const [table, rowCount] of countEntries) {
    const groupId = TABLE_TO_RING_GROUP[table]
    if (!groupId) {
      throw new Error(`Unmapped table in summary.json: "${table}". Update TABLE_TO_RING_GROUP.`)
    }
    const bucket = ringTotals.get(groupId)
    if (!bucket) continue
    bucket.rows += rowCount
    bucket.totalTables += 1
    if (rowCount > 0) {
      bucket.populatedTables += 1
      populatedTables += 1
    }
  }

  const ringBreakdown: RingRowSummary[] = RING_GROUPS.map((group) => {
    const bucket = ringTotals.get(group.id) ?? { rows: 0, populatedTables: 0, totalTables: 0 }
    return {
      id: group.id,
      label: group.label,
      shortLabel: group.shortLabel,
      accentHex: group.accentHex,
      rows: bucket.rows,
      populatedTables: bucket.populatedTables,
      totalTables: bucket.totalTables
    }
  })

  const ringRowSum = ringBreakdown.reduce((acc, g) => acc + g.rows, 0)
  if (ringRowSum !== summary.total_rows) {
    throw new Error(`Ring breakdown sum (${ringRowSum}) does not match summary.total_rows (${summary.total_rows})`)
  }

  const regimesById = new Map(regimesRaw.map((r) => [r.id, r]))
  const regimeSimplex2030 = extractRegimeSimplex(forecasts, regimesById, '2030-12-31')
  const regimeSimplex2040 = extractRegimeSimplex(forecasts, regimesById, '2040-12-31')

  const sqlViewFiles = readdirSync(viewsDir).filter((file) => file.startsWith('v_') && file.endsWith('.json'))
  const sqlViews = sqlViewFiles.length
  const jsonViews = sqlViews + 1

  const eras: OverviewEra[] = [...erasRaw]
    .sort((a, b) => a.order - b.order)
    .map((era) => ({
      id: era.id,
      order: era.order,
      shortLabel: `E${era.order}`,
      name: truncate(era.name.replace(/^Epoch \d+:\s*/, '').replace(/\s*\([^)]*\)$/, ''), 36),
      span: era.end_year === null ? `${era.start_year}–Present` : `${era.start_year}–${era.end_year}`,
      anchor: truncate(era.anchor_milestone, 52)
    }))

  const blockers: OverviewBlocker[] = [...blockersRaw]
    .sort((a, b) => b.current_severity_1_5 - a.current_severity_1_5 || a.order - b.order)
    .map((blk) => ({
      id: blk.id,
      order: blk.order,
      name: truncate(blk.name, 58),
      ring: blk.ring,
      severity: blk.current_severity_1_5,
      sourceCount: blk.source_ids.length,
      indicatorCount: blk.tracking_indicators.length,
      indicatorLead: truncate(blk.tracking_indicators[0] ?? 'Unspecified indicator', 76)
    }))

  const viewCountCache = new Map<string, number>()
  const lensCards: OverviewLensCard[] = LENSES.map((lens) => {
    const primaryView = lens.primaryViews[0] ?? 'summary'
    let primaryViewRows = viewCountCache.get(primaryView)
    if (primaryViewRows === undefined) {
      primaryViewRows = safeViewRowCount(primaryView, viewsDir)
      viewCountCache.set(primaryView, primaryViewRows)
    }
    return {
      index: lens.index,
      slug: lens.slug,
      href: lens.href,
      title: lens.title,
      shortTitle: lens.shortTitle,
      ringGroup: lens.ringGroup,
      ringLabel: lens.ringLabel,
      paper: lens.paper,
      stepId: lens.stepId,
      status: lens.status,
      hook: lens.hook,
      primaryView,
      primaryViewRows
    }
  })

  return {
    datasetVersion,
    generatedAt: summary.generated_at,
    totalRows: summary.total_rows,
    ftsIndexedRows: summary.fts_indexed_rows,
    populatedTables,
    registeredTables: countEntries.length,
    sqlViews,
    jsonViews,
    sourceCount: summary.counts.sources ?? 0,
    modelCount: (summary.counts.models ?? 0) + (summary.counts.models_tier2 ?? 0),
    evalCount: summary.counts.evals ?? 0,
    findingCount: findings.length,
    forecastCount: forecasts.length,
    regimeCount: regimesRaw.length,
    blockerCount: blockersRaw.length,
    mechanismCount: summary.counts.cross_ring_mechanisms ?? 0,
    ringBreakdown,
    regimeSimplex2030,
    regimeSimplex2040,
    eras,
    blockers,
    findingsByKind: countBy(findings.map((f) => f.finding_kind)),
    findingsByTier: countBy(findings.map((f) => f.evidence_tier.slice(0, 2))),
    lensCards
  }
}

export const buildSearchIndexData = (paths: BuilderPaths = {}): SearchIndexPayload => {
  const viewsDir = paths.viewsDir ?? DIST_VIEWS_DIR
  const dataDir = paths.dataDir ?? DATA_DIR

  const findings = readViewJson<RawFindingRow[]>('v_synthesis_findings.json', viewsDir)
  const sources = readDataJsonl<RawSourceRow>('observations/sources.jsonl', dataDir)

  const guideItems: SearchIndexItem[] = [
    {
      kind: 'guide',
      id: 'guide-overview',
      title: GUIDE_ENTRY.title,
      meta: `${GUIDE_ENTRY.ringLabel} · 9 chapters · plain-English synthesis`,
      href: GUIDE_ENTRY.href,
      status: 'live'
    },
    ...GUIDE_CHAPTERS.map((ch) => ({
      kind: 'guide' as const,
      id: ch.id,
      title: `Ch. ${ch.num} · ${ch.title}`,
      meta: `${ch.isFlagship ? 'Flagship chapter · ' : ''}Executive Guide · Lenses ${ch.lensSlugs.map((s) => s.slice(0, 2)).join(', ')}`,
      href: ch.href,
      status: 'live' as const
    }))
  ]

  const guideRuItems: SearchIndexItem[] = [
    {
      kind: 'guide-ru',
      id: 'guide-ru-overview',
      title: `${GUIDE_RU_ENTRY.title} (Русская версия)`,
      meta: `${GUIDE_RU_ENTRY.ringLabel} · ${GUIDE_RU_ENTRY.paper} · гид резюме пузырь стратегия russian ru`,
      href: GUIDE_RU_ENTRY.href,
      status: 'live'
    },
    ...GUIDE_CHAPTERS_RU.map((ch) => ({
      kind: 'guide-ru' as const,
      id: `guide-ru-${ch.id}`,
      title: `Гл. ${ch.number} · ${ch.title}`,
      meta: `Линзы ${ch.lenses.join(', ')}${ch.flagship ? ' · Главное' : ''} · ${ch.keywords}`,
      href: `${GUIDE_RU_ENTRY.href}#${ch.id}`,
      status: 'live' as const
    }))
  ]

  const lensItems: SearchIndexItem[] = LENSES.map((lens) => ({
    kind: 'lens',
    id: lens.slug,
    title: `${lens.shortTitle} · ${lens.title}`,
    meta: `${lens.ringLabel} · ${lens.paper} · ${lens.stepId}`,
    href: lens.href,
    ring: lens.ringGroup,
    status: lens.status
  }))

  const findingItems: SearchIndexItem[] = findings.map((finding) => {
    const rings = parseJsonStringArray(finding.rings)
    const ring = rings[0] ?? 'X'
    return {
      kind: 'finding',
      id: finding.finding_id,
      title: truncate(finding.title, 120),
      meta: `${finding.step_id} · ${finding.evidence_tier.slice(0, 2)} · ${finding.finding_kind}`,
      href: `/lens/14-synthesis?section=findings&findingId=${encodeURIComponent(finding.finding_id)}`,
      ring
    }
  })

  const topSources = [...sources]
    .sort((a, b) => (b.citation_count ?? -1) - (a.citation_count ?? -1) || a.source_id.localeCompare(b.source_id))
    .slice(0, 250)

  const sourceItems: SearchIndexItem[] = topSources.map((src) => {
    const year = src.published_at ? src.published_at.slice(0, 4) : 'n.d.'
    const cites =
      src.citation_count !== null ? `${src.citation_count.toLocaleString('en-US')} cites` : 'unindexed cites'
    return {
      kind: 'source',
      id: src.source_id,
      title: truncate(src.title, 120),
      meta: `${src.source_kind} · ${year} · ${cites}`,
      href: `/lens/04-timeline?tab=sources&q=${encodeURIComponent(src.source_id)}`
    }
  })

  return {
    totalSources: sources.length,
    indexedSources: sourceItems.length,
    totalFindings: findingItems.length,
    totalLenses: lensItems.length,
    totalGuideEntries: guideItems.length,
    totalGuideRuEntries: guideRuItems.length,
    items: [...guideItems, ...guideRuItems, ...lensItems, ...findingItems, ...sourceItems]
  }
}
