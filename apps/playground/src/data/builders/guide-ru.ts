import { Database } from 'bun:sqlite'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DIST_DB_PATH, DIST_VIEWS_DIR, GENERATED_DATA_DIR, readViewJson } from './shared.ts'

export const GUIDE_RU_NON_INVESTMENT_NOTICE =
  'Academic Research Notice: This Executive Guide synthesizes strictly academic economic, engineering, and historical research anchored in audited public filings, peer-reviewed studies, and pre-registered forecasts. Nothing herein constitutes personalized financial, investment, trading, or market-timing advice.'

export const GUIDE_RU_CITED_SOURCE_IDS = [
  'src-epoch-notable-ai-models-2026-12-24',
  'src-epoch-benchmark-data-2026-12-24',
  'src-metr-horizon-v1-1-2026-12-24',
  'src-metr-oss-dev-rct-early-2025',
  'src-epoch-data-centers-2026-12-26',
  'src-lbnl-queued-up-2026',
  'src-lbnl-us-dc-energy-2025-update',
  'src-asml-20f-fy2025',
  'src-shiller-ie-data-2026',
  'src-coreweave-cloud-pricing-2026',
  'src-aws-ec2-gpu-price-cut-2025-06',
  'src-epoch-ai-chip-sales-2026-12-26',
  'src-hashrateindex-used-gpu-2026-04',
  'src-serverbuyback-used-gpu-2026-12',
  'src-idmil-sipri-milex-2025-2026',
  'src-p703-sipri-trends-2025',
  'src-rob-ifr-density-2026',
  'src-p1107-sec-workday-10k-fy2026',
  'src-p1107-sec-uber-10k-fy2025',
  'src-p1107-sec-ford-10q-q3-2022',
  'src-p1107-kite-shutdown-2022-wb',
  'src-p1107-onlive-shutdown-2015-wb',
  'src-p1107-google-wave-shutdown-2010',
  'src-p1107-eu-ai-act-timeline',
  'src-p1107-ec-cra-policy',
  'src-p1106-sec-shopify-10k-fy2025',
  'src-p1106-sec-reddit-10k-fy2025',
  'src-bis-fr-2022-21658-oct7-ac-sme'
] as const

export interface GuideSourceRef {
  readonly sourceId: string
  readonly title: string
  readonly year: string
  readonly sourceKind: string
}

export interface GuideEciPoint {
  readonly date: string
  readonly name: string
  readonly value: number
}

export interface GuideDeflationQuarter {
  readonly date: string
  readonly t120: number | null
  readonly t130: number | null
  readonly t140: number | null
  readonly t150: number | null
}

export interface GuideBubbleCycle {
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly eraSpan: string
  readonly startYear: number
  readonly peakYear: number
  readonly troughYear: number | null
  readonly capexGdpLow: number | null
  readonly capexGdpHigh: number | null
  readonly capexGdpMid: number | null
  readonly assetLifeYears: number | null
  readonly peakCape: number | null
  readonly sectorDrawdownPct: number | null
  readonly sp500RealDrawdownPct: number | null
  readonly baaWideningBps: number | null
  readonly shadowIntensity: string
  readonly patienceQuarters: number | null
  readonly isOngoing: boolean
  readonly severity: string
}

export interface GuideGpuSpotPoint {
  readonly gen: string
  readonly onDemandUsd: number | null
  readonly spotUsd: number | null
  readonly discountPct: number | null
  readonly neocloudUsd: number | null
  readonly neocloudH100eUsd: number | null
}

export interface GuideGpuSecondaryPoint {
  readonly gen: string
  readonly provider: string
  readonly formFactor: string
  readonly ageMonths: number | null
  readonly priceUsd: number
}

export interface GuideMoravecPoint {
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly evolutionaryClass: string
  readonly onsetMidMya: number
  readonly log10OnsetMid: number
  readonly moravecPolarity: string
  readonly moravecScore: number
  readonly latencyMidMs: number | null
}

export interface GuideRegimePoint {
  readonly code: string
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly horizonWindow: string
  readonly prob: number
  readonly low: number
  readonly high: number
}

export interface GuideArchetypePoint {
  readonly id: string
  readonly archetypeClass: string
  readonly shortName: string
  readonly name: string
  readonly isNegativeControl: boolean
  readonly horizon: string
  readonly codeExposure: number
  readonly codeInsulation: number
  readonly moat: number
  readonly ownership: number
  readonly cac: number
  readonly analogTotal: number
  readonly analogSurv: number
  readonly analogNonSurv: number
  readonly analogOffline: number
  readonly sourceCount: number
  readonly evidenceTier: string
}

export interface GuideForecastTripwire {
  readonly forecastId: string
  readonly resolutionDate: string
  readonly prob: number
  readonly low: number | null
  readonly high: number | null
}

export interface GuideBlockerRow {
  readonly id: string
  readonly name: string
  readonly ring: string
  readonly severity: number
}

export interface GuideCohortEpochRow {
  readonly epoch: string
  readonly total: number
  readonly activeOrAcquired: number
  readonly nonSurvivor: number
  readonly survivalPct: number
}

export interface GuideDemandSignalRow {
  readonly id: string
  readonly name: string
  readonly latestPeriod: string
  readonly latestValue: number | null
  readonly unit: string
  readonly alignment: string
}

export interface GuideRuPayload {
  readonly meta: {
    readonly generatedAt: string
    readonly datasetVersion: string
    readonly totalRows: number
    readonly ftsIndexedRows: number
    readonly registeredTables: number
    readonly sqlViews: number
    readonly sourceCount: number
    readonly modelCount: number
    readonly evalCount: number
    readonly findingCount: number
    readonly mechanismCount: number
    readonly forecastCount: number
    readonly preregisteredForecastCount: number
    readonly resolvedForecastCount: number
    readonly blockerCount: number
    readonly regimeCount: number
    readonly prismaLogCount: number
    readonly nonInvestmentAdviceNotice: string
    readonly goldwaterRuleNotice: string
    readonly neurobiologicalPrecisionNotice: string
    readonly academicAndAntiSurvivorshipNotice: string
  }
  readonly ch1: {
    readonly eciCount: number
    readonly eciStartDate: string
    readonly eciStartVal: number
    readonly eciEndDate: string
    readonly eciEndVal: number
    readonly eciEndName: string
    readonly metrCount: number
    readonly populatedBenchmarks: number
    readonly saturatedCount: number
    readonly rctsTotal: number
    readonly deflation120DropX: number | null
    readonly deflation120StartUsd: number | null
    readonly deflation120EndUsd: number | null
    readonly deflation120AnnualX: number | null
    readonly deflation130DropX: number | null
    readonly maxHostSpreadX: number
    readonly cacheMedianRatio: number
    readonly pricingModels2026Paid: number
    readonly coreTotalCount: number
    readonly wave1MidT: number
    readonly wave2MidT: number
    readonly wave3MidT: number
    readonly usageCount: number
    readonly litigationCount: number
    readonly soMonthlyCollapsePct: number
    readonly soPeakOct2022: number
    readonly soLatestNov2026: number
    readonly githubGrowthPct: number
    readonly fieldCount: number
    readonly zeroBenchmarkFieldCount: number
  }
  readonly ch2: {
    readonly dcCount: number
    readonly dcActiveItGw: number
    readonly dcActiveFacilityGw: number
    readonly dcPlannedGw: number
    readonly dcUnbuiltGw: number
    readonly dcActiveCapexUsdB: number
    readonly dcPlannedCapexUsdB: number
    readonly txUsSwSharePct: number
    readonly gridQueueCount: number
    readonly zoningCount: number
    readonly spofCount: number
    readonly spofEdgeCount: number
    readonly exportControlCount: number
    readonly disasterCount: number
    readonly chinaDomesticMultiple: number | null
    readonly chinaModelsIn165Plus: number
    readonly chinaQuarantinedPricingRows: number
    readonly topSpofNodes: readonly string[]
  }
  readonly ch3: {
    readonly b935PctGdp: number
    readonly b935DcPctGdp: number
    readonly ictPctGdp: number
    readonly latestCapePeriod: string
    readonly latestCape: number
    readonly latestCapePctRank: number
    readonly peakCapePeriod: string
    readonly peakCape: number
    readonly peakCapePctRank: number
    readonly latestEcyPct: number
    readonly latestReal10yPct: number
    readonly latestHyOasBps: number
    readonly latestIgOasBps: number
    readonly latestBaa10yBps: number
    readonly latestTop10ConcPct: number | null
    readonly netOffBsDealCount: number
    readonly netOffBsPoolUsdB: number
    readonly grossInsurerChannelUsdB: number
    readonly grossPcDcChannelUsdB: number
    readonly privateCreditCount: number
    readonly patienceEventCount: number
    readonly elapsedPatienceQtrs: number
    readonly completedPatienceMedianQtrs: number
    readonly completedPatienceMinQtrs: number
    readonly completedPatienceMaxQtrs: number
    readonly completedAssetLifeMedianYr: number
    readonly aiAssetLifeMidYr: number
    readonly hyperscalerCapex2026UsdB: number | null
    readonly usDefense2025UsdB: number | null
    readonly usAiDefense2026UsdB: number | null
    readonly cnDefense2025UsdB: number | null
    readonly dedicatedAiFloorPct: number | null
    readonly demandSignals: readonly GuideDemandSignalRow[]
    readonly tripwires: readonly GuideForecastTripwire[]
  }
  readonly ch4: {
    readonly subsystemCount: number
    readonly bandwidthCount: number
    readonly pairedBandwidthCount: number
    readonly rctCount: number
    readonly rctPositiveCount: number
    readonly rctNegativeCount: number
    readonly quarantinedSourceCount: number
    readonly bciTrialCount: number
    readonly ifr2025GlobalInstalls: number
    readonly ifr2025GlobalStock: number
    readonly q32026CumulativeHumanoids: number
    readonly vlaModelCount: number
    readonly vlaInterventionDisclosedCount: number
    readonly dualExposedSocCount: number
    readonly dualExposedEmpK: number
    readonly physicalSocCount: number
    readonly unlockOdds: readonly GuideForecastTripwire[]
  }
  readonly ch5: {
    readonly figureCount: number
    readonly cohortCount: number
    readonly nationalityCount: number
    readonly edgeCount: number
    readonly giantComponentSharePct: number
    readonly top5BetweennessSharePct: number
    readonly shiftCount: number
    readonly shiftFigureCoveragePct: number
    readonly counterfactualCaseCount: number
    readonly loopCount: number
    readonly caseCount: number
    readonly powerEssCount: number
    readonly coopCommonsCount: number
    readonly contestedMixedCount: number
    readonly reverseAcquihireCount: number
    readonly reverseAcquihireTotalUsdB: number
  }
  readonly ch6: {
    readonly blockerCount: number
    readonly blockerSev5Count: number
    readonly blockerSev4Count: number
    readonly blockerSev3Count: number
    readonly claimAuditCount: number
    readonly securityAuditCount: number
    readonly discoveryTier4Count: number
    readonly observedMechanismCount: number
    readonly partialMechanismCount: number
    readonly blockers: readonly GuideBlockerRow[]
  }
  readonly ch7: {
    readonly totalSupplyRows: number
    readonly cohortSize: number
    readonly terminalDeathCount: number
    readonly acquiredCount: number
    readonly undatedZombieCount: number
    readonly initialPerpetualCount: number
    readonly narrowPerpetualToSubCount: number
    readonly revocationEventCount: number
    readonly eulaLockoutCount: number
    readonly statutoryCount: number
    readonly totalMarketRows: number
    readonly issuerCount: number
    readonly exactNdrCount: number
    readonly retiredNdrCount: number
    readonly sub100NdrCount: number
    readonly gaapCacCount: number
    readonly saturationRowCount: number
    readonly analogCount: number
    readonly analogActiveOrAcquiredCount: number
    readonly analogNonSurvivorCount: number
    readonly cohortEpochs: readonly GuideCohortEpochRow[]
  }
  readonly ch8: {
    readonly archetypes: readonly GuideArchetypePoint[]
    readonly falsificationMilestones: readonly GuideForecastTripwire[]
  }
  readonly ch9: {
    readonly sessions: number
    readonly phases: number
    readonly decisions: number
    readonly qualityAudits: number
    readonly inventories: number
    readonly unionUniqueSources: number
    readonly unionShaVerified: number
    readonly unionCitations: number
    readonly freezeTag: string
  }
  readonly charts: {
    readonly eciFrontier: readonly GuideEciPoint[]
    readonly deflationQuarters: readonly GuideDeflationQuarter[]
    readonly bubbleCycles: readonly GuideBubbleCycle[]
    readonly gpuSpot: readonly GuideGpuSpotPoint[]
    readonly gpuSecondary: readonly GuideGpuSecondaryPoint[]
    readonly inverseMoravec: readonly GuideMoravecPoint[]
    readonly regime2030: readonly GuideRegimePoint[]
    readonly regime2040: readonly GuideRegimePoint[]
    readonly builderArchetypes: readonly GuideArchetypePoint[]
  }
  readonly sources: Readonly<Record<string, GuideSourceRef>>
}

const SHORT_BUBBLE_NAMES: Readonly<Record<string, string>> = {
  'uk-railways-1840s': 'UK Railways (1840s)',
  'electrification-1890s': 'Electrification (1890s–29)',
  'radio-rca-1920s': 'Radio / RCA (1920s)',
  'dotcom-telecom-1995': 'Dot-Com / Fiber (1995–00)',
  'genomics-biotech-2000': 'Genomics (1999–00)',
  'cleantech-solar-2008': 'Cleantech / Solar (2008)',
  'av-hype-2015': 'AV Wave 1 (2015–21)',
  'ai-cycle-2022-present': 'AI Cycle (2022–Now)'
}

const SHORT_ARCHETYPE_NAMES: Readonly<Record<string, string>> = {
  embedded_transaction_rail: 'Transaction Rail',
  regulated_liability_verification: 'Regulated Verification',
  physical_hardware_coupled: 'Hardware-Coupled',
  proprietary_data_system_of_record: 'System of Record',
  open_core_protocol_runtime: 'Open-Core Protocol',
  human_trust_curated_network: 'Human Trust Graph',
  local_first_sovereign_owned: 'Local-First Owned',
  outcome_priced_vertical_agent: 'Outcome Vertical Agent',
  thin_ai_wrapper_crud_control: 'Thin AI Wrapper (Ctrl)'
}

const SHORT_REGIME_NAMES: Readonly<Record<string, string>> = {
  A: 'A · Fast Takeoff / RSI',
  B: 'B · Jagged Tool-AI',
  C: 'C · Multi-Wave S-Curves',
  D: 'D · Saturation / Solow 2.0',
  E: 'E · Bubble Reset / Digestion'
}

const shortenSubsystem = (name: string): string =>
  name
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s*&\s*/g, ' & ')
    .trim()
    .slice(0, 30)

const round2 = (v: number): number => Math.round(v * 100) / 100

const median = (values: readonly number[]): number => {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
}

const loadSlice = <T>(name: string, dir = GENERATED_DATA_DIR): T =>
  JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf-8')) as T

interface RawSummaryJson {
  readonly generated_at: string
  readonly total_rows: number
  readonly fts_indexed_rows: number
  readonly counts: Readonly<Record<string, number>>
}

export interface GuideBuilderPaths {
  readonly dbPath?: string
  readonly viewsDir?: string
  readonly generatedDir?: string
}

export const buildGuideRuData = (paths: GuideBuilderPaths = {}): GuideRuPayload => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const viewsDir = paths.viewsDir ?? DIST_VIEWS_DIR
  const genDir = paths.generatedDir ?? GENERATED_DATA_DIR

  const summary = readViewJson<RawSummaryJson>('summary.json', viewsDir)
  const overview = loadSlice<{
    datasetVersion: string
    sqlViews: number
    sourceCount: number
    modelCount: number
    evalCount: number
    findingCount: number
    mechanismCount: number
    forecastCount: number
    blockerCount: number
    regimeCount: number
  }>('overview', genDir)
  const progress = loadSlice<{
    meta: {
      eciCount: number
      metrCount: number
      populatedBenchmarks: number
      saturatedCount: number
      rctsTotal: number
    }
    eciFrontier: { date: string; name: string; value: number }[]
  }>('progress', genDir)
  const economics = loadSlice<{
    meta: { maxHostSpreadX: number; cacheMedianRatio2026: number; pricingModels2026Paid: number }
    deflation: {
      summaryAll: {
        eciThreshold: number
        firstBlendedUsdPerM: number
        latestBlendedUsdPerM: number
        dropFactorX: number
        annualizedDropFactorX: number
      }[]
      quartersAll: {
        date: string
        t120: number | null
        t130: number | null
        t140: number | null
        t150: number | null
      }[]
    }
  }>('economics', genDir)
  const corpora = loadSlice<{
    meta: {
      coreTotalCount: number
      rawCatalogWave1MidT: number
      rawCatalogWave2MidT: number
      rawCatalogWave3MidT: number
      usageCount: number
      litigationCount: number
      soMonthlyCollapsePct: number
      soPeakOct2022Count: number
      soLatestNov2026Count: number
      githubGrowth2022To2026Pct: number
      fieldCount: number
      zeroBenchmarkFieldCount: number
    }
  }>('corpora', genDir)
  const macro = loadSlice<{
    meta: {
      dcCount: number
      dcActiveItGw: number
      dcActiveFacilityGw: number
      dcPlannedGw: number
      dcUnbuiltGw: number
      dcActiveCapexUsdB: number
      dcPlannedCapexUsdB: number
      txUsSwSharePct: number
      gridQueueCount: number
      zoningCount: number
      spofCount: number
      spofEdgeCount: number
      exportControlCount: number
      disasterCount: number
      chinaDomesticMultiple: number | null
      chinaModelsIn165Plus: number
      chinaQuarantinedPricingRows: number
      netOffBsDealCount: number
      netOffBsPoolUsdB: number
      grossInsurerChannelUsdB: number
      grossPcDcChannelUsdB: number
      privateCreditCount: number
      patienceEventCount: number
    }
  }>('macro', genDir)
  const robotics = loadSlice<{
    meta: {
      ifr2025GlobalInstalls: number
      ifr2025GlobalStock: number
      q32026CumulativeHumanoids: number
      vlaModelCount: number
      vlaInterventionDisclosedCount: number
      dualExposedSocCount: number
      dualExposedEmpK: number
      physicalSocCount: number
    }
  }>('robotics', genDir)
  const people = loadSlice<{
    meta: {
      figureCount: number
      cohortCount: number
      nationalityCount: number
      edgeCount: number
      giantComponentShareOfAllPct: number
      top5BetweennessSharePct: number
      shiftCount: number
      shiftFigureCoveragePct: number
      counterfactualCaseCount: number
      goldwaterRuleNotice: string
    }
  }>('people', genDir)
  const cognition = loadSlice<{
    meta: {
      subsystemCount: number
      bandwidthCount: number
      pairedBandwidthCount: number
      rctCount: number
      rctPositiveCount: number
      rctNegativeCount: number
      quarantinedSourceCount: number
      bciTrialCount: number
      neurobiologicalPrecisionNotice: string
    }
  }>('cognition', genDir)
  const evolutionary = loadSlice<{
    meta: {
      loopCount: number
      caseCount: number
      powerEssCount: number
      coopCommonsCount: number
      contestedMixedCount: number
      reverseAcquihireCount: number
      reverseAcquihireTotalUsdB: number
    }
  }>('evolutionary', genDir)
  const sw = loadSlice<{
    meta: {
      totalSupplyRows: number
      cohortSize: number
      terminalDeathCount: number
      acquiredCount: number
      undatedZombieCount: number
      initialPerpetualCount: number
      narrowPerpetualToSubCount: number
      revocationEventCount: number
      eulaLockoutCount: number
      statutoryCount: number
      academicAndAntiSurvivorshipNotice: string
    }
  }>('software-history', genDir)
  const saas = loadSlice<{
    meta: {
      totalMarketRows: number
      issuerCount: number
      exactNdrCount: number
      retiredNdrCount: number
      sub100NdrCount: number
      gaapCacCount: number
      saturationRowCount: number
      analogCount: number
      analogActiveOrAcquiredCount: number
      analogNonSurvivorCount: number
    }
  }>('saas-apocalypse', genDir)
  const traj = loadSlice<{
    meta: {
      discoveryTier4Count: number
      forecastPreregisteredCount: number
      forecastResolvedCount: number
    }
  }>('trajectories', genDir)
  const synth = loadSlice<{
    meta: {
      totals: {
        blockerSev5Count: number
        blockerSev4Count: number
        blockerSev3Count: number
        observedMechanismCount: number
        partialMechanismCount: number
      }
      provenance: {
        union: { uniqueSources: number; shaVerified: number; totalCitations: number }
      }
    }
  }>('synthesis', genDir)
  const meth = loadSlice<{
    meta: {
      freezeTag: string
      counts: { sessions: number; phases: number; decisions: number; qualityAudits: number; inventories: number }
    }
  }>('methodology', genDir)

  const db = new Database(dbPath, { readonly: true })
  try {
    // 1. Validate & load cited sources
    const placeholders = GUIDE_RU_CITED_SOURCE_IDS.map(() => '?').join(',')
    const sourceRows = db
      .query(`SELECT source_id, title, published_at, source_kind FROM sources WHERE source_id IN (${placeholders})`)
      .all(...GUIDE_RU_CITED_SOURCE_IDS) as {
      source_id: string
      title: string
      published_at: string | null
      source_kind: string
    }[]
    const sourcesMap: Record<string, GuideSourceRef> = {}
    for (const row of sourceRows) {
      sourcesMap[row.source_id] = {
        sourceId: row.source_id,
        title: row.title,
        year: row.published_at ? row.published_at.slice(0, 4) : 'n.d.',
        sourceKind: row.source_kind
      }
    }
    const missingSources = GUIDE_RU_CITED_SOURCE_IDS.filter((id) => !sourcesMap[id])
    if (missingSources.length > 0) {
      throw new Error(`guide builder: missing canonical source_id(s) in sources table: ${missingSources.join(', ')}`)
    }

    // 2. Historical Bubble Cliometrics (8 rows)
    const rawBubbles = db
      .query(
        `SELECT id, name, era_start_year, peak_year, trough_year,
                peak_capex_pct_gdp_low, peak_capex_pct_gdp_high, capex_pct_gdp_mid,
                asset_useful_life_years, peak_shiller_cape, equity_drawdown_pct,
                broad_market_drawdown_pct, credit_spread_widening_bps,
                vendor_or_shadow_financing_intensity,
                elapsed_or_completed_patience_quarters, is_ongoing_cycle,
                debt_default_severity,
                latest_ai_2026q3_b935_pct_gdp, latest_ai_2026q3_b935_dc_pct_gdp, latest_ai_2026q3_ict_pct_gdp
         FROM v_historical_bubble_cliometrics
         ORDER BY era_start_year ASC`
      )
      .all() as {
      id: string
      name: string
      era_start_year: number
      peak_year: number
      trough_year: number | null
      peak_capex_pct_gdp_low: number | null
      peak_capex_pct_gdp_high: number | null
      capex_pct_gdp_mid: number | null
      asset_useful_life_years: number | null
      peak_shiller_cape: number | null
      equity_drawdown_pct: number | null
      broad_market_drawdown_pct: number | null
      credit_spread_widening_bps: number | null
      vendor_or_shadow_financing_intensity: string
      elapsed_or_completed_patience_quarters: number | null
      is_ongoing_cycle: number
      debt_default_severity: string
      latest_ai_2026q3_b935_pct_gdp: number
      latest_ai_2026q3_b935_dc_pct_gdp: number
      latest_ai_2026q3_ict_pct_gdp: number
    }[]

    const bubbleCycles: GuideBubbleCycle[] = rawBubbles.map((b) => ({
      id: b.id,
      shortName: SHORT_BUBBLE_NAMES[b.id] ?? b.name,
      name: b.name,
      eraSpan:
        b.is_ongoing_cycle === 1
          ? `${b.era_start_year}–Ongoing`
          : `${b.era_start_year}–${b.trough_year ?? b.peak_year}`,
      startYear: b.era_start_year,
      peakYear: b.peak_year,
      troughYear: b.trough_year,
      capexGdpLow: b.peak_capex_pct_gdp_low,
      capexGdpHigh: b.peak_capex_pct_gdp_high,
      capexGdpMid: b.capex_pct_gdp_mid,
      assetLifeYears: b.asset_useful_life_years,
      peakCape: b.peak_shiller_cape,
      sectorDrawdownPct: b.equity_drawdown_pct,
      sp500RealDrawdownPct: b.broad_market_drawdown_pct,
      baaWideningBps: b.credit_spread_widening_bps,
      shadowIntensity: b.vendor_or_shadow_financing_intensity,
      patienceQuarters: b.elapsed_or_completed_patience_quarters,
      isOngoing: b.is_ongoing_cycle === 1,
      severity: b.debt_default_severity
    }))

    const completedBubbles = bubbleCycles.filter((b) => !b.isOngoing)
    const ongoingBubble = bubbleCycles.find((b) => b.isOngoing)
    const completedPatienceVals = completedBubbles.map((b) => b.patienceQuarters).filter((v): v is number => v !== null)
    const completedAssetLives = completedBubbles.map((b) => b.assetLifeYears).filter((v): v is number => v !== null)

    // 3. Equity Valuation Cycles (latest & AI peak CAPE)
    const latestEq = db
      .query(
        `SELECT period, shiller_cape, shiller_cape_pct_rank, shiller_excess_cape_yield_pct,
                real_10y_yield_pct, hy_credit_spread_bps, ig_credit_spread_bps,
                baa_10y_spread_bps, index_top10_concentration_pct
         FROM v_equity_valuation_cycles
         ORDER BY period DESC LIMIT 1`
      )
      .get() as {
      period: string
      shiller_cape: number
      shiller_cape_pct_rank: number
      shiller_excess_cape_yield_pct: number
      real_10y_yield_pct: number
      hy_credit_spread_bps: number
      ig_credit_spread_bps: number
      baa_10y_spread_bps: number
      index_top10_concentration_pct: number | null
    }

    const peakEq = db
      .query(
        `SELECT period, shiller_cape, shiller_cape_pct_rank
         FROM v_equity_valuation_cycles
         WHERE period >= '2022-01'
         ORDER BY shiller_cape DESC LIMIT 1`
      )
      .get() as { period: string; shiller_cape: number; shiller_cape_pct_rank: number }

    // 4. GPU Spot & Secondary Salvage
    const cwRows = db
      .query(
        `SELECT gpu_generation, pricing_tier, gpu_hourly_usd
         FROM v_gpu_spot_depreciation
         WHERE provider_host = 'coreweave' AND pricing_kind = 'gpu_cloud_rental'
           AND observed_at >= '2026-12-25'`
      )
      .all() as { gpu_generation: string; pricing_tier: string; gpu_hourly_usd: number }[]
    const sdNeoRows = db
      .query(
        `SELECT gpu_generation, gpu_hourly_usd, usd_per_h100e_hr
         FROM v_gpu_spot_depreciation
         WHERE provider_host = 'silicon-data-neocloud' AND pricing_kind = 'gpu_cloud_rental'
           AND observed_at = (SELECT MAX(observed_at) FROM v_gpu_spot_depreciation WHERE provider_host = 'silicon-data-neocloud')`
      )
      .all() as { gpu_generation: string; gpu_hourly_usd: number; usd_per_h100e_hr: number | null }[]

    const gpuOrder = ['A100', 'H100', 'H200', 'GH200', 'B200', 'B300', 'GB200'] as const
    const gpuSpot: GuideGpuSpotPoint[] = gpuOrder.map((gen) => {
      const od = cwRows.find((r) => r.gpu_generation === gen && r.pricing_tier === 'on_demand')?.gpu_hourly_usd ?? null
      const spot =
        cwRows.find((r) => r.gpu_generation === gen && r.pricing_tier === 'spot_interruptible')?.gpu_hourly_usd ?? null
      const neo = sdNeoRows.find((r) => r.gpu_generation === gen)
      const disc = od !== null && spot !== null && od > 0 ? round2(((spot - od) / od) * 100) : null
      return {
        gen,
        onDemandUsd: od,
        spotUsd: spot,
        discountPct: disc,
        neocloudUsd: neo?.gpu_hourly_usd ?? null,
        neocloudH100eUsd: neo?.usd_per_h100e_hr ?? null
      }
    })

    const gpuSecondary = db
      .query(
        `SELECT gpu_generation as gen, provider_host as provider, gpu_form_factor as formFactor,
                hardware_age_months as ageMonths, gpu_secondary_price_usd as priceUsd
         FROM v_gpu_spot_depreciation
         WHERE pricing_kind = 'gpu_secondary_hardware'
           AND gpu_generation IN ('A100', 'H100', 'H200')
         ORDER BY gpu_generation, hardware_age_months`
      )
      .all() as GuideGpuSecondaryPoint[]

    // 5. Defense Floor (SIPRI)
    const usDef2025 = db
      .query(
        `SELECT military_spend_usd_b FROM v_sovereign_defense_floor WHERE country_iso2 = 'US' AND year = 2025 LIMIT 1`
      )
      .get() as { military_spend_usd_b: number | null } | null
    const cnDef2025 = db
      .query(
        `SELECT military_spend_usd_b FROM v_sovereign_defense_floor WHERE country_iso2 = 'CN' AND year = 2025 LIMIT 1`
      )
      .get() as { military_spend_usd_b: number | null } | null
    const usDef2026 = db
      .query(
        `SELECT ai_autonomy_defense_budget_usd_b, hyperscaler_capex_usd_b, dedicated_ai_floor_to_hyperscaler_capex_pct
         FROM v_sovereign_defense_floor WHERE country_iso2 = 'US' AND year = 2026 LIMIT 1`
      )
      .get() as {
      ai_autonomy_defense_budget_usd_b: number | null
      hyperscaler_capex_usd_b: number | null
      dedicated_ai_floor_to_hyperscaler_capex_pct: number | null
    } | null

    // 6. Top SPOF names
    const topSpofs = db.query(`SELECT name FROM supply_chokepoints ORDER BY id ASC LIMIT 8`).all() as { name: string }[]

    // 7. Automation demand signals
    const demandSignals = db
      .query(
        `SELECT indicator_id as id, indicator_name as name, latest_period as latestPeriod,
                latest_value as latestValue, unit, current_signal_alignment as alignment
         FROM v_automation_demand_signals
         LIMIT 6`
      )
      .all() as GuideDemandSignalRow[]

    // 8. Forecasts helper
    const fetchForecasts = (ids: readonly string[]): GuideForecastTripwire[] => {
      const ph = ids.map(() => '?').join(',')
      const rows = db
        .query(
          `SELECT forecast_id as forecastId, resolution_date as resolutionDate,
                  probability_0_to_1 as prob, probability_low_0_to_1 as low, probability_high_0_to_1 as high
           FROM forecasts WHERE forecast_id IN (${ph})`
        )
        .all(...ids) as GuideForecastTripwire[]
      const byId = new Map(rows.map((r) => [r.forecastId, r]))
      return ids.map((id) => {
        const found = byId.get(id)
        if (!found) throw new Error(`guide builder: missing forecast_id "${id}"`)
        return found
      })
    }

    const tripwires = fetchForecasts([
      'fcst-pre-hyperscaler-capex-cut-15pct-2028',
      'fcst-pre-neocloud-spv-stress-hy600-2029',
      'fcst-pre-cape-compress-30pct-sp500dd-2029',
      'fcst-pre-ai-profit-clears-gpu-depr-2030',
      'fcst-pre-regime-e-2030',
      'fcst-pre-regime-e-2040'
    ])

    const ch4UnlockOdds = fetchForecasts([
      'fcst-pre-tesla-optimus-20k-week-2028',
      'fcst-pre-multishift-humanoid-uptime-2029',
      'fcst-pre-ai-competent-cook-2030',
      'fcst-pre-global-humanoid-1m-2033',
      'fcst-pre-us-auto-replacement-25pct-2035',
      'fcst-pre-us-warehouse-replacement-20pct-2035'
    ])

    const ch8FalsificationMilestones = fetchForecasts([
      'fcst-pre-openweight-lag2-sub9mo-2028',
      'fcst-pre-workarena-l3-85pct-2029',
      'fcst-pre-wave3-enterprise-zdr-persist-2029',
      'fcst-pre-cyber-agentic-insur-exclusion-2030',
      'fcst-pre-metr-h80-40h-2030',
      'fcst-pre-hyperscaler-capex-cut-15pct-2028',
      'fcst-pre-neocloud-spv-stress-hy600-2029'
    ])

    // 9. Inverse-Moravec Panel (12 neural subsystems)
    const moravecRaw = db
      .query(
        `SELECT id, name, evolutionary_class, evolutionary_onset_years_ago_mid,
                log10_onset_years_mid, moravec_advantage_polarity, moravec_polarity_score,
                processing_latency_ms_mid
         FROM v_cognition_inverse_moravec_panel
         ORDER BY log10_onset_years_mid ASC`
      )
      .all() as {
      id: string
      name: string
      evolutionary_class: string
      evolutionary_onset_years_ago_mid: number
      log10_onset_years_mid: number
      moravec_advantage_polarity: string
      moravec_polarity_score: number
      processing_latency_ms_mid: number | null
    }[]

    const inverseMoravec: GuideMoravecPoint[] = moravecRaw.map((m) => ({
      id: m.id,
      shortName: shortenSubsystem(m.name),
      name: m.name,
      evolutionaryClass: m.evolutionary_class,
      onsetMidMya: Number((m.evolutionary_onset_years_ago_mid / 1_000_000).toPrecision(3)),
      log10OnsetMid: m.log10_onset_years_mid,
      moravecPolarity: m.moravec_advantage_polarity,
      moravecScore: m.moravec_polarity_score,
      latencyMidMs: m.processing_latency_ms_mid
    }))

    // 10. Regimes A-E (2030 & 2040)
    const regimesRaw = db.query(`SELECT id, code, name, horizon_window FROM regimes ORDER BY code ASC`).all() as {
      id: string
      code: string
      name: string
      horizon_window: string
    }[]
    const regimeForecasts = db
      .query(
        `SELECT forecast_id, resolution_date, probability_0_to_1, probability_low_0_to_1, probability_high_0_to_1, linked_regime_ids
         FROM forecasts WHERE forecast_domain = 'macro_regime' ORDER BY resolution_date, forecast_id`
      )
      .all() as {
      forecast_id: string
      resolution_date: string
      probability_0_to_1: number
      probability_low_0_to_1: number | null
      probability_high_0_to_1: number | null
      linked_regime_ids: string
    }[]

    const extractRegimes = (targetDate: string): GuideRegimePoint[] =>
      regimesRaw.map((r) => {
        const fc = regimeForecasts.find((f) => f.resolution_date === targetDate && f.linked_regime_ids.includes(r.id))
        return {
          code: r.code,
          id: r.id,
          shortName: SHORT_REGIME_NAMES[r.code] ?? r.code,
          name: r.name,
          horizonWindow: r.horizon_window,
          prob: fc?.probability_0_to_1 ?? 0,
          low: fc?.probability_low_0_to_1 ?? fc?.probability_0_to_1 ?? 0,
          high: fc?.probability_high_0_to_1 ?? fc?.probability_0_to_1 ?? 0
        }
      })

    const regime2030 = extractRegimes('2030-12-31')
    const regime2040 = extractRegimes('2040-12-31')

    // 11. 13 Structural Blockers
    const blockers = db
      .query(
        `SELECT id, name, ring, current_severity_1_5 as severity
         FROM blockers ORDER BY current_severity_1_5 DESC, "order" ASC`
      )
      .all() as GuideBlockerRow[]

    // 12. 9 Post-AI Builder Archetypes
    const archRaw = db
      .query(
        `SELECT id, archetype_class, name, is_negative_control, target_horizon_window,
                code_commoditization_exposure_1_5, code_insulation_1_5,
                non_code_moat_strength_1_5, ownership_backlash_resilience_1_5,
                distribution_cac_defensibility_1_5,
                analog_count, active_or_acquired_analog_count,
                non_survivor_analog_count, offline_perpetual_analog_count,
                source_count, evidence_tier
         FROM v_post_ai_archetypes
         ORDER BY is_negative_control ASC, (code_insulation_1_5 + non_code_moat_strength_1_5 + ownership_backlash_resilience_1_5 + distribution_cac_defensibility_1_5) DESC, id ASC`
      )
      .all() as {
      id: string
      archetype_class: string
      name: string
      is_negative_control: number
      target_horizon_window: string
      code_commoditization_exposure_1_5: number
      code_insulation_1_5: number
      non_code_moat_strength_1_5: number
      ownership_backlash_resilience_1_5: number
      distribution_cac_defensibility_1_5: number
      analog_count: number
      active_or_acquired_analog_count: number
      non_survivor_analog_count: number
      offline_perpetual_analog_count: number
      source_count: number
      evidence_tier: string
    }[]

    const archetypes: GuideArchetypePoint[] = archRaw.map((a) => ({
      id: a.id,
      archetypeClass: a.archetype_class,
      shortName: SHORT_ARCHETYPE_NAMES[a.archetype_class] ?? a.name,
      name: a.name,
      isNegativeControl: a.is_negative_control === 1,
      horizon: a.target_horizon_window,
      codeExposure: a.code_commoditization_exposure_1_5,
      codeInsulation: a.code_insulation_1_5,
      moat: a.non_code_moat_strength_1_5,
      ownership: a.ownership_backlash_resilience_1_5,
      cac: a.distribution_cac_defensibility_1_5,
      analogTotal: a.analog_count,
      analogSurv: a.active_or_acquired_analog_count,
      analogNonSurv: a.non_survivor_analog_count,
      analogOffline: a.offline_perpetual_analog_count,
      sourceCount: a.source_count,
      evidenceTier: a.evidence_tier
    }))

    // 13. Software survival by exogenous launch epoch (computed live)
    const epochRows = db
      .query(
        `SELECT CASE
                  WHEN release_year < 2006 THEN 'pre-2006'
                  WHEN release_year <= 2012 THEN '2006–2012'
                  WHEN release_year <= 2015 THEN '2013–2015'
                  WHEN release_year <= 2021 THEN '2016–2021'
                  ELSE '2022–2026'
                END as epoch,
                COUNT(*) as total,
                SUM(CASE WHEN lifecycle_status IN ('active', 'acquired') THEN 1 ELSE 0 END) as activeOrAcquired,
                SUM(CASE WHEN lifecycle_status NOT IN ('active', 'acquired') THEN 1 ELSE 0 END) as nonSurvivor
         FROM v_software_product_cohort
         GROUP BY epoch
         ORDER BY MIN(release_year) ASC`
      )
      .all() as { epoch: string; total: number; activeOrAcquired: number; nonSurvivor: number }[]
    const cohortEpochs: GuideCohortEpochRow[] = epochRows.map((e) => ({
      epoch: e.epoch,
      total: e.total,
      activeOrAcquired: e.activeOrAcquired,
      nonSurvivor: e.nonSurvivor,
      survivalPct: e.total > 0 ? round2((e.activeOrAcquired / e.total) * 100) : 0
    }))

    const claimAuditCount = (db.query('SELECT COUNT(*) as c FROM claim_audits').get() as { c: number }).c
    const securityAuditCount = (db.query('SELECT COUNT(*) as c FROM security_audits').get() as { c: number }).c

    const d120 = economics.deflation.summaryAll.find((r) => r.eciThreshold === 120)
    const d130 = economics.deflation.summaryAll.find((r) => r.eciThreshold === 130)
    const eciFirst = progress.eciFrontier[0]
    const eciLast = progress.eciFrontier.at(-1)
    const firstBubble = rawBubbles[0]

    return {
      meta: {
        generatedAt: summary.generated_at,
        datasetVersion: overview.datasetVersion,
        totalRows: summary.total_rows,
        ftsIndexedRows: summary.fts_indexed_rows,
        registeredTables: Object.keys(summary.counts).length,
        sqlViews: overview.sqlViews,
        sourceCount: overview.sourceCount,
        modelCount: overview.modelCount,
        evalCount: overview.evalCount,
        findingCount: overview.findingCount,
        mechanismCount: overview.mechanismCount,
        forecastCount: overview.forecastCount,
        preregisteredForecastCount: traj.meta.forecastPreregisteredCount,
        resolvedForecastCount: traj.meta.forecastResolvedCount,
        blockerCount: overview.blockerCount,
        regimeCount: overview.regimeCount,
        prismaLogCount: summary.counts.prisma_logs ?? 0,
        nonInvestmentAdviceNotice: GUIDE_RU_NON_INVESTMENT_NOTICE,
        goldwaterRuleNotice: people.meta.goldwaterRuleNotice,
        neurobiologicalPrecisionNotice: cognition.meta.neurobiologicalPrecisionNotice,
        academicAndAntiSurvivorshipNotice: sw.meta.academicAndAntiSurvivorshipNotice
      },
      ch1: {
        eciCount: progress.meta.eciCount,
        eciStartDate: eciFirst?.date ?? '2023-03-14',
        eciStartVal: eciFirst?.value ?? 0,
        eciEndDate: eciLast?.date ?? '2026-12-21',
        eciEndVal: eciLast?.value ?? 0,
        eciEndName: eciLast?.name ?? 'Latest Frontier',
        metrCount: progress.meta.metrCount,
        populatedBenchmarks: progress.meta.populatedBenchmarks,
        saturatedCount: progress.meta.saturatedCount,
        rctsTotal: progress.meta.rctsTotal,
        deflation120DropX: d120?.dropFactorX ?? null,
        deflation120StartUsd: d120?.firstBlendedUsdPerM ?? null,
        deflation120EndUsd: d120?.latestBlendedUsdPerM ?? null,
        deflation120AnnualX: d120?.annualizedDropFactorX ?? null,
        deflation130DropX: d130?.dropFactorX ?? null,
        maxHostSpreadX: economics.meta.maxHostSpreadX,
        cacheMedianRatio: economics.meta.cacheMedianRatio2026,
        pricingModels2026Paid: economics.meta.pricingModels2026Paid,
        coreTotalCount: corpora.meta.coreTotalCount,
        wave1MidT: corpora.meta.rawCatalogWave1MidT,
        wave2MidT: corpora.meta.rawCatalogWave2MidT,
        wave3MidT: corpora.meta.rawCatalogWave3MidT,
        usageCount: corpora.meta.usageCount,
        litigationCount: corpora.meta.litigationCount,
        soMonthlyCollapsePct: corpora.meta.soMonthlyCollapsePct,
        soPeakOct2022: corpora.meta.soPeakOct2022Count,
        soLatestNov2026: corpora.meta.soLatestNov2026Count,
        githubGrowthPct: corpora.meta.githubGrowth2022To2026Pct,
        fieldCount: corpora.meta.fieldCount,
        zeroBenchmarkFieldCount: corpora.meta.zeroBenchmarkFieldCount
      },
      ch2: {
        dcCount: macro.meta.dcCount,
        dcActiveItGw: macro.meta.dcActiveItGw,
        dcActiveFacilityGw: macro.meta.dcActiveFacilityGw,
        dcPlannedGw: macro.meta.dcPlannedGw,
        dcUnbuiltGw: macro.meta.dcUnbuiltGw,
        dcActiveCapexUsdB: macro.meta.dcActiveCapexUsdB,
        dcPlannedCapexUsdB: macro.meta.dcPlannedCapexUsdB,
        txUsSwSharePct: macro.meta.txUsSwSharePct,
        gridQueueCount: macro.meta.gridQueueCount,
        zoningCount: macro.meta.zoningCount,
        spofCount: macro.meta.spofCount,
        spofEdgeCount: macro.meta.spofEdgeCount,
        exportControlCount: macro.meta.exportControlCount,
        disasterCount: macro.meta.disasterCount,
        chinaDomesticMultiple: macro.meta.chinaDomesticMultiple,
        chinaModelsIn165Plus: macro.meta.chinaModelsIn165Plus,
        chinaQuarantinedPricingRows: macro.meta.chinaQuarantinedPricingRows,
        topSpofNodes: topSpofs.map((s) => s.name)
      },
      ch3: {
        b935PctGdp: firstBubble?.latest_ai_2026q3_b935_pct_gdp ?? 0,
        b935DcPctGdp: firstBubble?.latest_ai_2026q3_b935_dc_pct_gdp ?? 0,
        ictPctGdp: firstBubble?.latest_ai_2026q3_ict_pct_gdp ?? 0,
        latestCapePeriod: latestEq.period,
        latestCape: latestEq.shiller_cape,
        latestCapePctRank: latestEq.shiller_cape_pct_rank,
        peakCapePeriod: peakEq.period,
        peakCape: peakEq.shiller_cape,
        peakCapePctRank: peakEq.shiller_cape_pct_rank,
        latestEcyPct: latestEq.shiller_excess_cape_yield_pct,
        latestReal10yPct: latestEq.real_10y_yield_pct,
        latestHyOasBps: latestEq.hy_credit_spread_bps,
        latestIgOasBps: latestEq.ig_credit_spread_bps,
        latestBaa10yBps: latestEq.baa_10y_spread_bps,
        latestTop10ConcPct: latestEq.index_top10_concentration_pct,
        netOffBsDealCount: macro.meta.netOffBsDealCount,
        netOffBsPoolUsdB: macro.meta.netOffBsPoolUsdB,
        grossInsurerChannelUsdB: macro.meta.grossInsurerChannelUsdB,
        grossPcDcChannelUsdB: macro.meta.grossPcDcChannelUsdB,
        privateCreditCount: macro.meta.privateCreditCount,
        patienceEventCount: macro.meta.patienceEventCount,
        elapsedPatienceQtrs: ongoingBubble?.patienceQuarters ?? 16,
        completedPatienceMedianQtrs: median(completedPatienceVals),
        completedPatienceMinQtrs: Math.min(...completedPatienceVals),
        completedPatienceMaxQtrs: Math.max(...completedPatienceVals),
        completedAssetLifeMedianYr: median(completedAssetLives),
        aiAssetLifeMidYr: ongoingBubble?.assetLifeYears ?? 4.5,
        hyperscalerCapex2026UsdB: usDef2026?.hyperscaler_capex_usd_b ?? null,
        usDefense2025UsdB: usDef2025?.military_spend_usd_b ?? null,
        usAiDefense2026UsdB: usDef2026?.ai_autonomy_defense_budget_usd_b ?? null,
        cnDefense2025UsdB: cnDef2025?.military_spend_usd_b ?? null,
        dedicatedAiFloorPct: usDef2026?.dedicated_ai_floor_to_hyperscaler_capex_pct ?? null,
        demandSignals,
        tripwires
      },
      ch4: {
        subsystemCount: cognition.meta.subsystemCount,
        bandwidthCount: cognition.meta.bandwidthCount,
        pairedBandwidthCount: cognition.meta.pairedBandwidthCount,
        rctCount: cognition.meta.rctCount,
        rctPositiveCount: cognition.meta.rctPositiveCount,
        rctNegativeCount: cognition.meta.rctNegativeCount,
        quarantinedSourceCount: cognition.meta.quarantinedSourceCount,
        bciTrialCount: cognition.meta.bciTrialCount,
        ifr2025GlobalInstalls: robotics.meta.ifr2025GlobalInstalls,
        ifr2025GlobalStock: robotics.meta.ifr2025GlobalStock,
        q32026CumulativeHumanoids: robotics.meta.q32026CumulativeHumanoids,
        vlaModelCount: robotics.meta.vlaModelCount,
        vlaInterventionDisclosedCount: robotics.meta.vlaInterventionDisclosedCount,
        dualExposedSocCount: robotics.meta.dualExposedSocCount,
        dualExposedEmpK: robotics.meta.dualExposedEmpK,
        physicalSocCount: robotics.meta.physicalSocCount,
        unlockOdds: ch4UnlockOdds
      },
      ch5: {
        figureCount: people.meta.figureCount,
        cohortCount: people.meta.cohortCount,
        nationalityCount: people.meta.nationalityCount,
        edgeCount: people.meta.edgeCount,
        giantComponentSharePct: people.meta.giantComponentShareOfAllPct,
        top5BetweennessSharePct: people.meta.top5BetweennessSharePct,
        shiftCount: people.meta.shiftCount,
        shiftFigureCoveragePct: people.meta.shiftFigureCoveragePct,
        counterfactualCaseCount: people.meta.counterfactualCaseCount,
        loopCount: evolutionary.meta.loopCount,
        caseCount: evolutionary.meta.caseCount,
        powerEssCount: evolutionary.meta.powerEssCount,
        coopCommonsCount: evolutionary.meta.coopCommonsCount,
        contestedMixedCount: evolutionary.meta.contestedMixedCount,
        reverseAcquihireCount: evolutionary.meta.reverseAcquihireCount,
        reverseAcquihireTotalUsdB: evolutionary.meta.reverseAcquihireTotalUsdB
      },
      ch6: {
        blockerCount: overview.blockerCount,
        blockerSev5Count: synth.meta.totals.blockerSev5Count,
        blockerSev4Count: synth.meta.totals.blockerSev4Count,
        blockerSev3Count: synth.meta.totals.blockerSev3Count,
        claimAuditCount,
        securityAuditCount,
        discoveryTier4Count: traj.meta.discoveryTier4Count,
        observedMechanismCount: synth.meta.totals.observedMechanismCount,
        partialMechanismCount: synth.meta.totals.partialMechanismCount,
        blockers
      },
      ch7: {
        totalSupplyRows: sw.meta.totalSupplyRows,
        cohortSize: sw.meta.cohortSize,
        terminalDeathCount: sw.meta.terminalDeathCount,
        acquiredCount: sw.meta.acquiredCount,
        undatedZombieCount: sw.meta.undatedZombieCount,
        initialPerpetualCount: sw.meta.initialPerpetualCount,
        narrowPerpetualToSubCount: sw.meta.narrowPerpetualToSubCount,
        revocationEventCount: sw.meta.revocationEventCount,
        eulaLockoutCount: sw.meta.eulaLockoutCount,
        statutoryCount: sw.meta.statutoryCount,
        totalMarketRows: saas.meta.totalMarketRows,
        issuerCount: saas.meta.issuerCount,
        exactNdrCount: saas.meta.exactNdrCount,
        retiredNdrCount: saas.meta.retiredNdrCount,
        sub100NdrCount: saas.meta.sub100NdrCount,
        gaapCacCount: saas.meta.gaapCacCount,
        saturationRowCount: saas.meta.saturationRowCount,
        analogCount: saas.meta.analogCount,
        analogActiveOrAcquiredCount: saas.meta.analogActiveOrAcquiredCount,
        analogNonSurvivorCount: saas.meta.analogNonSurvivorCount,
        cohortEpochs
      },
      ch8: {
        archetypes,
        falsificationMilestones: ch8FalsificationMilestones
      },
      ch9: {
        sessions: meth.meta.counts.sessions,
        phases: meth.meta.counts.phases,
        decisions: meth.meta.counts.decisions,
        qualityAudits: meth.meta.counts.qualityAudits,
        inventories: meth.meta.counts.inventories,
        unionUniqueSources: synth.meta.provenance.union.uniqueSources,
        unionShaVerified: synth.meta.provenance.union.shaVerified,
        unionCitations: synth.meta.provenance.union.totalCitations,
        freezeTag: meth.meta.freezeTag
      },
      charts: {
        eciFrontier: progress.eciFrontier.map((p) => ({ date: p.date, name: p.name, value: p.value })),
        deflationQuarters: economics.deflation.quartersAll.map((q) => ({
          date: q.date,
          t120: q.t120,
          t130: q.t130,
          t140: q.t140,
          t150: q.t150
        })),
        bubbleCycles,
        gpuSpot,
        gpuSecondary,
        inverseMoravec,
        regime2030,
        regime2040,
        builderArchetypes: archetypes
      },
      sources: sourcesMap
    }
  } finally {
    db.close()
  }
}
