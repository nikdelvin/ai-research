import { Database } from 'bun:sqlite'

export interface ChipQuarterChinaRow {
  readonly periodQuarter: string
  readonly vendorCount: number
  readonly globalCumulativeH100eM: number
  readonly chinaMarketCumulativeH100eM: number
  readonly chinaDomesticCumulativeH100eM: number
  readonly chinaMarketSharePct: number
  readonly chinaDomesticShareOfGlobalPct: number
  readonly chinaDomesticShareOfChinaPct: number | null
  readonly globalCumulativeUnits: number
  readonly chinaMarketCumulativeUnits: number
  readonly chinaDensityPenalty: number | null
  readonly globalCumulativeCapexUsdB: number
  readonly chinaMarketCumulativeCapexUsdB: number
}

export interface WesternChinaSkuQ2Row {
  readonly vendorOrgId: string
  readonly chipGeneration: string
  readonly shippedUnitsEst: number
  readonly cumulativeUnitsEst: number
  readonly cumulativeH100eM: number
}

export interface ChinaDataCenterSummary {
  readonly count: number
  readonly plannedPowerGw: number
  readonly currentPowerGw: number
  readonly plannedH100eM: number
  readonly currentH100eM: number
  readonly innerMongoliaCount: number
  readonly innerMongoliaPlannedGw: number
}

export interface ChokepointStatusRollup {
  readonly status: string
  readonly count: number
  readonly minGapLowYears: number | null
  readonly maxGapHighYears: number | null
  readonly nodeIds: readonly string[]
}

export interface SovereignCapitalCoupling {
  readonly cn2026RecordId: string
  readonly cn2026AnnualUsdB: number | null
  readonly cn2026PledgeTotalUsdB: number | null
  readonly cn2026HorizonYears: number | null
  readonly cn2026EvidenceTier: string | null
  readonly cn2025SipriUsdB: number | null
  readonly usHyperscalerFy2025CapexUsdB: number | null
  readonly usHyperscalerTtm2026CapexUsdB: number | null
  readonly cnAnnualToUsTtm2026CapexPct: number | null
}

export interface FrontierEciQuarterPoint {
  readonly quarter: string
  readonly westClosedMaxEci: number | null
  readonly cnOpenMaxEci: number | null
  readonly westOpenMaxEci: number | null
  readonly cnOpenMinusWestClosed: number | null
  readonly cnOpenMinusWestOpen: number | null
}

export interface StratifiedPricingBandRow {
  readonly band: string
  readonly cnOpenModels: number
  readonly cnOpenPriced: number
  readonly cnOpenAvgUsd: number | null
  readonly cnOpenMinUsd: number | null
  readonly cnOpenMaxUsd: number | null
  readonly cnClosedModels: number
  readonly cnClosedPriced: number
  readonly cnClosedAvgUsd: number | null
  readonly westOpenModels: number
  readonly westOpenPriced: number
  readonly westOpenAvgUsd: number | null
  readonly westClosedModels: number
  readonly westClosedPriced: number
  readonly westClosedAvgUsd: number | null
  readonly westClosedMinUsd: number | null
  readonly westClosedMaxUsd: number | null
  readonly westClosedToCnOpenAvgRatio: number | null
}

export interface LicenseShiftAudit {
  readonly eci150PlusCnOpenTotal: number
  readonly eci150PlusPermissiveL2: number
  readonly eci150PlusRestrictedL1: number
  readonly eci155PlusCnOpenTotal: number
  readonly eci155PlusPermissiveL2: number
  readonly eci155PlusRestrictedL1: number
  readonly eci155PlusModels: readonly {
    readonly id: string
    readonly name: string
    readonly orgId: string
    readonly opennessLevel: string
    readonly licenseSpdx: string
    readonly maxEci: number
    readonly paramsTotalB: number | null
  }[]
}

export interface ChinaStackHypothesis {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly counterEvidence: string
  readonly falsificationCondition: string
}

export interface ChinaStackReport {
  readonly pooledGrandMean: null
  readonly latestCompleteChipQuarter: string
  readonly excludedIncompleteChipQuarters: readonly string[]
  readonly quarantinedFreeOrSentinelPricingRows: number
  readonly chipPanel: readonly ChipQuarterChinaRow[]
  readonly domesticGrowthMultiple2024Q1ToLatest: number | null
  readonly westernChinaSkusLatestComplete: readonly WesternChinaSkuQ2Row[]
  readonly allWesternChinaSkusZeroFlowLatest: boolean
  readonly chinaDataCenters: ChinaDataCenterSummary
  readonly chokepointTotalCount: number
  readonly chokepointNullStatusCount: number
  readonly chokepointStatusRollups: readonly ChokepointStatusRollup[]
  readonly sovereignCapital: SovereignCapitalCoupling
  readonly frontierEciUCurve: readonly FrontierEciQuarterPoint[]
  readonly pricingBands: readonly StratifiedPricingBandRow[]
  readonly cnModelsIn165Plus: number
  readonly licenseShift: LicenseShiftAudit
  readonly hypotheses: readonly ChinaStackHypothesis[]
}

const roundTo = (v: number, digits: number): number => {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

const BAND_ORDER = ['125-134.9', '135-144.9', '145-154.9', '155-164.9', '165+'] as const

const quarterFromIsoDate = (d: string): string => {
  const year = d.slice(0, 4)
  const month = Number(d.slice(5, 7))
  const q = Math.ceil(month / 3)
  return `${year}-Q${q}`
}

export const analyzeChinaStack = (dbPath: string): ChinaStackReport => {
  const db = new Database(dbPath, { readonly: true })
  try {
    // 1. Complete 6-vendor chip_supply panel (mechanically excluding incomplete quarters)
    const excludedIncompleteRows = db
      .query(
        `SELECT period_quarter
         FROM chip_supply
         WHERE period_quarter >= '2024-Q1'
         GROUP BY period_quarter
         HAVING COUNT(DISTINCT vendor_org_id) < 6 OR SUM(is_incomplete_quarter) > 0
         ORDER BY period_quarter ASC`
      )
      .all() as { readonly period_quarter: string }[]
    const excludedIncompleteChipQuarters = excludedIncompleteRows.map((r) => r.period_quarter)

    const rawChipRows = db
      .query(
        `SELECT
           period_quarter,
           COUNT(DISTINCT vendor_org_id) AS vendor_count,
           SUM(cumulative_h100_eq_millions) AS global_h100e_m,
           SUM(CASE WHEN is_china_market = 1 THEN cumulative_h100_eq_millions ELSE 0 END) AS cn_mkt_h100e_m,
           SUM(CASE WHEN vendor_org_id IN ('huawei', 'cambricon') THEN cumulative_h100_eq_millions ELSE 0 END) AS cn_dom_h100e_m,
           SUM(cumulative_units_est) AS global_units,
           SUM(CASE WHEN is_china_market = 1 THEN cumulative_units_est ELSE 0 END) AS cn_mkt_units,
           SUM(COALESCE(implied_hardware_capex_usd_b, 0)) AS global_capex_q
         FROM chip_supply
         WHERE period_quarter >= '2024-Q1'
         GROUP BY period_quarter
         HAVING COUNT(DISTINCT vendor_org_id) = 6 AND SUM(is_incomplete_quarter) = 0
         ORDER BY period_quarter ASC`
      )
      .all() as {
      readonly period_quarter: string
      readonly vendor_count: number
      readonly global_h100e_m: number
      readonly cn_mkt_h100e_m: number
      readonly cn_dom_h100e_m: number
      readonly global_units: number
      readonly cn_mkt_units: number
      readonly global_capex_q: number
    }[]

    let runningGlobalCapex = 0
    const capexByQ = db
      .query(
        `SELECT
           period_quarter,
           SUM(COALESCE(implied_hardware_capex_usd_b, 0)) AS g_capex,
           SUM(CASE WHEN is_china_market = 1 THEN COALESCE(implied_hardware_capex_usd_b, 0) ELSE 0 END) AS cn_capex
         FROM chip_supply
         GROUP BY period_quarter
         ORDER BY period_quarter ASC`
      )
      .all() as { readonly period_quarter: string; readonly g_capex: number; readonly cn_capex: number }[]
    const cumCapexGlobalMap = new Map<string, number>()
    const cumCapexCnMap = new Map<string, number>()
    let runningCnCapex = 0
    for (const r of capexByQ) {
      runningGlobalCapex += r.g_capex
      runningCnCapex += r.cn_capex
      cumCapexGlobalMap.set(r.period_quarter, runningGlobalCapex)
      cumCapexCnMap.set(r.period_quarter, runningCnCapex)
    }

    const chipPanel: ChipQuarterChinaRow[] = rawChipRows.map((r) => {
      const mktShare = r.global_h100e_m > 0 ? (100 * r.cn_mkt_h100e_m) / r.global_h100e_m : 0
      const domGlobalShare = r.global_h100e_m > 0 ? (100 * r.cn_dom_h100e_m) / r.global_h100e_m : 0
      const domCnShare = r.cn_mkt_h100e_m > 0 ? (100 * r.cn_dom_h100e_m) / r.cn_mkt_h100e_m : null
      const unitShare = r.global_units > 0 ? (100 * r.cn_mkt_units) / r.global_units : 0
      const densityPenalty = mktShare > 0 ? unitShare / mktShare : null
      return {
        periodQuarter: r.period_quarter,
        vendorCount: r.vendor_count,
        globalCumulativeH100eM: roundTo(r.global_h100e_m, 4),
        chinaMarketCumulativeH100eM: roundTo(r.cn_mkt_h100e_m, 4),
        chinaDomesticCumulativeH100eM: roundTo(r.cn_dom_h100e_m, 4),
        chinaMarketSharePct: roundTo(mktShare, 2),
        chinaDomesticShareOfGlobalPct: roundTo(domGlobalShare, 2),
        chinaDomesticShareOfChinaPct: domCnShare === null ? null : roundTo(domCnShare, 2),
        globalCumulativeUnits: Math.round(r.global_units),
        chinaMarketCumulativeUnits: Math.round(r.cn_mkt_units),
        chinaDensityPenalty: densityPenalty === null ? null : roundTo(densityPenalty, 2),
        globalCumulativeCapexUsdB: roundTo(cumCapexGlobalMap.get(r.period_quarter) ?? 0, 2),
        chinaMarketCumulativeCapexUsdB: roundTo(cumCapexCnMap.get(r.period_quarter) ?? 0, 2)
      }
    })

    const firstChip = chipPanel[0]
    const latestChip = chipPanel[chipPanel.length - 1]
    if (!firstChip || !latestChip) {
      throw new Error('No complete 6-vendor chip_supply quarters found (>= 2024-Q1)')
    }
    const domesticGrowthMultiple2024Q1ToLatest =
      firstChip.chinaDomesticCumulativeH100eM > 0
        ? roundTo(latestChip.chinaDomesticCumulativeH100eM / firstChip.chinaDomesticCumulativeH100eM, 2)
        : null

    const westernSkuRows = db
      .query(
        `SELECT vendor_org_id, chip_generation, COALESCE(shipped_units_est, 0) AS shipped, COALESCE(cumulative_units_est, 0) AS cum_units, ROUND(cumulative_h100_eq_millions, 4) AS cum_h100e
         FROM chip_supply
         WHERE period_quarter = ?
           AND is_china_market = 1
           AND vendor_org_id NOT IN ('huawei', 'cambricon')
         ORDER BY cum_h100e DESC, chip_generation ASC`
      )
      .all(latestChip.periodQuarter) as {
      readonly vendor_org_id: string
      readonly chip_generation: string
      readonly shipped: number
      readonly cum_units: number
      readonly cum_h100e: number
    }[]
    const westernChinaSkusLatestComplete: WesternChinaSkuQ2Row[] = westernSkuRows.map((r) => ({
      vendorOrgId: r.vendor_org_id,
      chipGeneration: r.chip_generation,
      shippedUnitsEst: Math.round(r.shipped),
      cumulativeUnitsEst: Math.round(r.cum_units),
      cumulativeH100eM: r.cum_h100e
    }))
    const allWesternChinaSkusZeroFlowLatest = westernChinaSkusLatestComplete.every((r) => r.shippedUnitsEst === 0)

    // 2. China satellite data centers
    const dcRow = db
      .query(
        `SELECT
           COUNT(*) AS cnt,
           COALESCE(SUM(power_capacity_mw), 0) / 1000.0 AS planned_gw,
           COALESCE(SUM(current_power_capacity_mw), 0) / 1000.0 AS current_gw,
           COALESCE(SUM(h100_equivalents_est), 0) / 1e6 AS planned_h100e_m,
           COALESCE(SUM(current_h100_equivalents_est), 0) / 1e6 AS current_h100e_m,
           SUM(CASE WHEN region_state LIKE '%Inner Mongolia%' THEN 1 ELSE 0 END) AS im_cnt,
           COALESCE(SUM(CASE WHEN region_state LIKE '%Inner Mongolia%' THEN power_capacity_mw ELSE 0 END), 0) / 1000.0 AS im_gw
         FROM data_centers
         WHERE country_iso2 = 'CN'`
      )
      .get() as {
      readonly cnt: number
      readonly planned_gw: number
      readonly current_gw: number
      readonly planned_h100e_m: number
      readonly current_h100e_m: number
      readonly im_cnt: number
      readonly im_gw: number
    }
    const chinaDataCenters: ChinaDataCenterSummary = {
      count: dcRow.cnt,
      plannedPowerGw: roundTo(dcRow.planned_gw, 4),
      currentPowerGw: roundTo(dcRow.current_gw, 4),
      plannedH100eM: roundTo(dcRow.planned_h100e_m, 4),
      currentH100eM: roundTo(dcRow.current_h100e_m, 4),
      innerMongoliaCount: dcRow.im_cnt,
      innerMongoliaPlannedGw: roundTo(dcRow.im_gw, 4)
    }

    // 3. 19-node v_china_parallel_stack_audit rollup
    const spofRows = db
      .query(
        `SELECT id, china_parallel_status, china_gap_vs_frontier_years_low, china_gap_vs_frontier_years_high
         FROM v_china_parallel_stack_audit
         ORDER BY id ASC`
      )
      .all() as {
      readonly id: string
      readonly china_parallel_status: string | null
      readonly china_gap_vs_frontier_years_low: number | null
      readonly china_gap_vs_frontier_years_high: number | null
    }[]
    let chokepointNullStatusCount = 0
    const statusMap = new Map<string, { ids: string[]; minLow: number | null; maxHigh: number | null }>()
    for (const r of spofRows) {
      if (r.china_parallel_status === null) {
        chokepointNullStatusCount += 1
        continue
      }
      const bucket = statusMap.get(r.china_parallel_status) ?? { ids: [], minLow: null, maxHigh: null }
      bucket.ids.push(r.id)
      if (r.china_gap_vs_frontier_years_low !== null) {
        bucket.minLow =
          bucket.minLow === null
            ? r.china_gap_vs_frontier_years_low
            : Math.min(bucket.minLow, r.china_gap_vs_frontier_years_low)
      }
      if (r.china_gap_vs_frontier_years_high !== null) {
        bucket.maxHigh =
          bucket.maxHigh === null
            ? r.china_gap_vs_frontier_years_high
            : Math.max(bucket.maxHigh, r.china_gap_vs_frontier_years_high)
      }
      statusMap.set(r.china_parallel_status, bucket)
    }
    const chokepointStatusRollups: ChokepointStatusRollup[] = [...statusMap.entries()]
      .sort((a, b) => b[1].ids.length - a[1].ids.length || a[0].localeCompare(b[0]))
      .map(([status, b]) => ({
        status,
        count: b.ids.length,
        minGapLowYears: b.minLow,
        maxGapHighYears: b.maxHigh,
        nodeIds: b.ids
      }))

    // 4. Sovereign capital & US hyperscaler CapEx coupling
    const cn2026 = db
      .query(
        `SELECT record_id, sovereign_compute_fund_usd_b, sovereign_compute_pledge_total_usd_b, sovereign_compute_horizon_years, ai_budget_evidence_tier
         FROM defense_budgets
         WHERE record_id = 'def-cn-2026'`
      )
      .get() as {
      readonly record_id: string
      readonly sovereign_compute_fund_usd_b: number | null
      readonly sovereign_compute_pledge_total_usd_b: number | null
      readonly sovereign_compute_horizon_years: number | null
      readonly ai_budget_evidence_tier: string | null
    } | null
    const cn2025 = db
      .query(`SELECT military_spend_usd_b FROM defense_budgets WHERE record_id = 'def-cn-2025'`)
      .get() as { readonly military_spend_usd_b: number | null } | null
    const hyp2025 = db
      .query(
        `SELECT hyperscaler_capex_usd_b FROM v_sovereign_defense_floor WHERE country_iso2 = 'US' AND year = 2025 LIMIT 1`
      )
      .get() as { readonly hyperscaler_capex_usd_b: number | null } | null
    const hyp2026 = db
      .query(
        `SELECT hyperscaler_capex_usd_b FROM v_sovereign_defense_floor WHERE country_iso2 = 'US' AND year = 2026 LIMIT 1`
      )
      .get() as { readonly hyperscaler_capex_usd_b: number | null } | null

    const cnAnnual = cn2026?.sovereign_compute_fund_usd_b ?? null
    const usTtm = hyp2026?.hyperscaler_capex_usd_b ?? null
    const sovereignCapital: SovereignCapitalCoupling = {
      cn2026RecordId: cn2026?.record_id ?? 'MISSING',
      cn2026AnnualUsdB: cnAnnual,
      cn2026PledgeTotalUsdB: cn2026?.sovereign_compute_pledge_total_usd_b ?? null,
      cn2026HorizonYears: cn2026?.sovereign_compute_horizon_years ?? null,
      cn2026EvidenceTier: cn2026?.ai_budget_evidence_tier ?? null,
      cn2025SipriUsdB: cn2025?.military_spend_usd_b ?? null,
      usHyperscalerFy2025CapexUsdB: hyp2025?.hyperscaler_capex_usd_b ?? null,
      usHyperscalerTtm2026CapexUsdB: usTtm,
      cnAnnualToUsTtm2026CapexPct:
        cnAnnual !== null && usTtm !== null && usTtm > 0 ? roundTo((100 * cnAnnual) / usTtm, 2) : null
    }

    // 5. Quarantined :free / sentinel pricing rows count
    const quarantinedRow = db
      .query(
        `SELECT COUNT(*) AS cnt
         FROM pricing_perf
         WHERE pricing_kind = 'llm_api_token'
           AND (blended_3to1_usd IS NULL OR blended_3to1_usd <= 0 OR is_dynamic_sentinel = 1)`
      )
      .get() as { readonly cnt: number }
    const quarantinedFreeOrSentinelPricingRows = quarantinedRow.cnt

    // 6. Frontier ECI U-curve (2024-Q1..2026-Q4 cumulative max)
    const modelEciRows = db
      .query(
        `WITH all_m AS (
           SELECT id, name, org_id, release_date, openness_level, license_spdx, params_total_b FROM models
           UNION ALL
           SELECT id, name, org_id, release_date, openness_level, license_spdx, params_total_b FROM models_tier2
         ), eci AS (
           SELECT model_id, MAX(value) AS max_eci FROM composites WHERE index_id = 'epoch_eci' GROUP BY model_id
         )
         SELECT
           m.id,
           m.name,
           m.org_id,
           o.country_iso2,
           m.release_date,
           m.openness_level,
           m.license_spdx,
           m.params_total_b,
           e.max_eci
         FROM all_m m
         JOIN orgs o ON o.id = m.org_id
         JOIN eci e ON e.model_id = m.id
         ORDER BY m.release_date ASC, m.id ASC`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly org_id: string
      readonly country_iso2: string | null
      readonly release_date: string
      readonly openness_level: string
      readonly license_spdx: string
      readonly params_total_b: number | null
      readonly max_eci: number
    }[]

    const targetQuarters = [
      '2024-Q1',
      '2024-Q2',
      '2024-Q3',
      '2024-Q4',
      '2025-Q1',
      '2025-Q2',
      '2025-Q3',
      '2025-Q4',
      '2026-Q1',
      '2026-Q2',
      '2026-Q3',
      '2026-Q4'
    ]
    const frontierEciUCurve: FrontierEciQuarterPoint[] = targetQuarters.map((q) => {
      let westClosed: number | null = null
      let cnOpen: number | null = null
      let westOpen: number | null = null
      for (const m of modelEciRows) {
        if (!m.release_date || quarterFromIsoDate(m.release_date) > q) continue
        const isOpen =
          m.openness_level === 'L1_open_weights_restricted' || m.openness_level === 'L2_open_weights_permissive'
        const isCn = m.country_iso2 === 'CN'
        if (isCn && isOpen) {
          cnOpen = cnOpen === null ? m.max_eci : Math.max(cnOpen, m.max_eci)
        } else if (!isCn && isOpen) {
          westOpen = westOpen === null ? m.max_eci : Math.max(westOpen, m.max_eci)
        } else if (!isCn && !isOpen) {
          westClosed = westClosed === null ? m.max_eci : Math.max(westClosed, m.max_eci)
        }
      }
      return {
        quarter: q,
        westClosedMaxEci: westClosed === null ? null : roundTo(westClosed, 2),
        cnOpenMaxEci: cnOpen === null ? null : roundTo(cnOpen, 2),
        westOpenMaxEci: westOpen === null ? null : roundTo(westOpen, 2),
        cnOpenMinusWestClosed: cnOpen !== null && westClosed !== null ? roundTo(cnOpen - westClosed, 2) : null,
        cnOpenMinusWestOpen: cnOpen !== null && westOpen !== null ? roundTo(cnOpen - westOpen, 2) : null
      }
    })

    // 7. Paid-only stratified API pricing compression (zero pooled grand mean)
    const bandRaw = db
      .query(
        `WITH all_m AS (
           SELECT id, org_id, openness_level FROM models
           UNION ALL
           SELECT id, org_id, openness_level FROM models_tier2
         ), eci AS (
           SELECT model_id, MAX(value) AS eci FROM composites WHERE index_id = 'epoch_eci' GROUP BY model_id
         ), paid_p AS (
           SELECT model_id, MIN(blended_3to1_usd) AS min_blended
           FROM pricing_perf
           WHERE pricing_kind = 'llm_api_token'
             AND blended_3to1_usd > 0
             AND is_dynamic_sentinel = 0
           GROUP BY model_id
         )
         SELECT
           CASE
             WHEN e.eci >= 165 THEN '165+'
             WHEN e.eci >= 155 THEN '155-164.9'
             WHEN e.eci >= 145 THEN '145-154.9'
             WHEN e.eci >= 135 THEN '135-144.9'
             ELSE '125-134.9'
           END AS band,
           CASE
             WHEN o.country_iso2 = 'CN' AND m.openness_level IN ('L1_open_weights_restricted', 'L2_open_weights_permissive') THEN 'CN_OPEN'
             WHEN o.country_iso2 = 'CN' THEN 'CN_CLOSED'
             WHEN m.openness_level IN ('L1_open_weights_restricted', 'L2_open_weights_permissive') THEN 'WEST_OPEN'
             ELSE 'WEST_CLOSED'
           END AS grp,
           COUNT(*) AS n_models,
           COUNT(p.min_blended) AS n_priced,
           AVG(p.min_blended) AS avg_usd,
           MIN(p.min_blended) AS min_usd,
           MAX(p.min_blended) AS max_usd
         FROM all_m m
         JOIN eci e ON e.model_id = m.id
         JOIN orgs o ON o.id = m.org_id
         LEFT JOIN paid_p p ON p.model_id = m.id
         WHERE e.eci >= 125
         GROUP BY band, grp`
      )
      .all() as {
      readonly band: string
      readonly grp: 'CN_OPEN' | 'CN_CLOSED' | 'WEST_OPEN' | 'WEST_CLOSED'
      readonly n_models: number
      readonly n_priced: number
      readonly avg_usd: number | null
      readonly min_usd: number | null
      readonly max_usd: number | null
    }[]

    const pricingBands: StratifiedPricingBandRow[] = BAND_ORDER.map((band) => {
      const find = (grp: string) => bandRaw.find((r) => r.band === band && r.grp === grp)
      const co = find('CN_OPEN')
      const cc = find('CN_CLOSED')
      const wo = find('WEST_OPEN')
      const wc = find('WEST_CLOSED')
      const coAvg = co?.avg_usd ?? null
      const wcAvg = wc?.avg_usd ?? null
      return {
        band,
        cnOpenModels: co?.n_models ?? 0,
        cnOpenPriced: co?.n_priced ?? 0,
        cnOpenAvgUsd: coAvg === null ? null : roundTo(coAvg, 4),
        cnOpenMinUsd: co?.min_usd === null || co?.min_usd === undefined ? null : roundTo(co.min_usd, 4),
        cnOpenMaxUsd: co?.max_usd === null || co?.max_usd === undefined ? null : roundTo(co.max_usd, 4),
        cnClosedModels: cc?.n_models ?? 0,
        cnClosedPriced: cc?.n_priced ?? 0,
        cnClosedAvgUsd: cc?.avg_usd === null || cc?.avg_usd === undefined ? null : roundTo(cc.avg_usd, 4),
        westOpenModels: wo?.n_models ?? 0,
        westOpenPriced: wo?.n_priced ?? 0,
        westOpenAvgUsd: wo?.avg_usd === null || wo?.avg_usd === undefined ? null : roundTo(wo.avg_usd, 4),
        westClosedModels: wc?.n_models ?? 0,
        westClosedPriced: wc?.n_priced ?? 0,
        westClosedAvgUsd: wcAvg === null ? null : roundTo(wcAvg, 4),
        westClosedMinUsd: wc?.min_usd === null || wc?.min_usd === undefined ? null : roundTo(wc.min_usd, 4),
        westClosedMaxUsd: wc?.max_usd === null || wc?.max_usd === undefined ? null : roundTo(wc.max_usd, 4),
        westClosedToCnOpenAvgRatio: wcAvg !== null && coAvg !== null && coAvg > 0 ? roundTo(wcAvg / coAvg, 2) : null
      }
    })

    const band165 = pricingBands.find((b) => b.band === '165+')
    const cnModelsIn165Plus = (band165?.cnOpenModels ?? 0) + (band165?.cnClosedModels ?? 0)

    // 8. License-shift audit (L2 permissive vs L1 restricted among CN open frontier)
    const cnOpen150 = modelEciRows.filter(
      (m) =>
        m.country_iso2 === 'CN' &&
        (m.openness_level === 'L1_open_weights_restricted' || m.openness_level === 'L2_open_weights_permissive') &&
        m.max_eci >= 150
    )
    const cnOpen155 = cnOpen150
      .filter((m) => m.max_eci >= 155)
      .sort((a, b) => b.max_eci - a.max_eci || a.id.localeCompare(b.id))
    const licenseShift: LicenseShiftAudit = {
      eci150PlusCnOpenTotal: cnOpen150.length,
      eci150PlusPermissiveL2: cnOpen150.filter((m) => m.openness_level === 'L2_open_weights_permissive').length,
      eci150PlusRestrictedL1: cnOpen150.filter((m) => m.openness_level === 'L1_open_weights_restricted').length,
      eci155PlusCnOpenTotal: cnOpen155.length,
      eci155PlusPermissiveL2: cnOpen155.filter((m) => m.openness_level === 'L2_open_weights_permissive').length,
      eci155PlusRestrictedL1: cnOpen155.filter((m) => m.openness_level === 'L1_open_weights_restricted').length,
      eci155PlusModels: cnOpen155.map((m) => ({
        id: m.id,
        name: m.name,
        orgId: m.org_id,
        opennessLevel: m.openness_level,
        licenseSpdx: m.license_spdx,
        maxEci: roundTo(m.max_eci, 2),
        paramsTotalB: m.params_total_b
      }))
    }

    const q2025q3 = frontierEciUCurve.find((x) => x.quarter === '2025-Q3')
    const q2026q4 = frontierEciUCurve.find((x) => x.quarter === '2026-Q4')
    const sub165Ratios = pricingBands
      .filter((b) => b.band !== '165+' && b.westClosedToCnOpenAvgRatio !== null)
      .map((b) => b.westClosedToCnOpenAvgRatio as number)
    const minRatio = sub165Ratios.length > 0 ? Math.min(...sub165Ratios) : null
    const maxRatio = sub165Ratios.length > 0 ? Math.max(...sub165Ratios) : null

    const hypotheses: ChinaStackHypothesis[] = [
      {
        id: 'H1',
        title:
          'US & allied export controls retarded immediate Chinese leading-edge silicon and frontier compute parity',
        verdict: 'supported',
        keyMetrics: [
          `Complete ${latestChip.periodQuarter} China-market share: ${latestChip.chinaMarketSharePct}% (${latestChip.chinaMarketCumulativeH100eM}M / ${latestChip.globalCumulativeH100eM}M H100e), down from ${firstChip.chinaMarketSharePct}% in 2024-Q1`,
          `Domestic share: ${latestChip.chinaDomesticShareOfGlobalPct}% global (${latestChip.chinaDomesticCumulativeH100eM}M H100e); density penalty ${latestChip.chinaDensityPenalty}x`,
          `Zero domestic HVM EUV (3/19 SPOFs zero_domestic_hvm_chokepoint); ECI gap re-widened from ${q2025q3?.cnOpenMinusWestClosed ?? 'n/a'} (2025-Q3) to ${q2026q4?.cnOpenMinusWestClosed ?? 'n/a'} (2026-Q4)`
        ],
        counterEvidence:
          'CloudMatrix384 supernodes, MoE/MLA/FP8/DSA algorithmic co-design, and remote SEA cloud compute let Chinese labs remain near the frontier despite single-die and EUV bottlenecks.',
        falsificationCondition:
          'Falsified if domestic fabs supply >= 10% of complete global quarterly H100e or a Chinese model reaches Western ECI 165+ parity by 2028-Q4 without foreign EUV/TSMC access.'
      },
      {
        id: 'H2',
        title:
          'Export controls simultaneously accelerated an independent parallel Chinese silicon and software ecosystem',
        verdict: 'supported',
        keyMetrics: [
          `Domestic H100e grew ${domesticGrowthMultiple2024Q1ToLatest}x (${firstChip.chinaDomesticCumulativeH100eM}M -> ${latestChip.chinaDomesticCumulativeH100eM}M) over 2024-Q1..${latestChip.periodQuarter}`,
          `Domestic share of China stock reached ${latestChip.chinaDomesticShareOfChinaPct}% as Western China-SKU quarterly flow hit ${allWesternChinaSkusZeroFlowLatest ? '0' : 'non-zero'} in ${latestChip.periodQuarter}`,
          `Central Big Fund III pledge: $${sovereignCapital.cn2026PledgeTotalUsdB}B / ${sovereignCapital.cn2026HorizonYears} yr ($${sovereignCapital.cn2026AnnualUsdB}B/yr), alongside Huawei FY25 CNY 192.3B corporate R&D & vllm-ascend`
        ],
        counterEvidence:
          'USCC 2026 Ch. 8 notes Beijing pursued semiconductor indigenization for two decades (MIC2025) prior to 2019 controls; controls added urgency rather than originating self-sufficiency goals, while SMIC DUV-SAQP yields (~40%) and power efficiency lag Blackwell.',
        falsificationCondition:
          'Falsified if domestic Chinese silicon stalls below 5% of global H100e and reverts to <50% of China stock through 2029 even under active Western SKU restrictions.'
      },
      {
        id: 'H3',
        title:
          'Chinese open weights compress Western closed-API margins asymmetrically below ECI 165 while leaving 165+ uncontested',
        verdict: 'mixed_conditional',
        keyMetrics: [
          `Paid-only WEST_CLOSED / CN_OPEN avg price ratio spans ${minRatio}x–${maxRatio}x across ECI 125–164.9 (${quarantinedFreeOrSentinelPricingRows} :free/sentinel rows quarantined)`,
          `ECI 165+ contains ${cnModelsIn165Plus} Chinese models vs ${band165?.westClosedPriced ?? 0} priced WEST_CLOSED (avg $${band165?.westClosedAvgUsd ?? 'n/a'}/M)`,
          `At ECI >= 155, ${licenseShift.eci155PlusRestrictedL1}/${licenseShift.eci155PlusCnOpenTotal} CN open releases shifted to restricted L1 licenses (vs ${licenseShift.eci155PlusPermissiveL2} L2 MIT)`
        ],
        counterEvidence:
          'Enterprise zero-data-retention/sovereign compliance, Jevons token-volume elasticity, and Western 165+ exclusivity protect hyperscaler gross margins; late-2026 L2->L1 license retreat narrows commercial redistribution from several Chinese labs.',
        falsificationCondition:
          'Falsified if Western closed-API average prices in ECI 125–164.9 converge within 2x of paid CN_OPEN averages or if Chinese labs close >= 80% of 155+ ECI releases to API-only by 2028-Q4.'
      }
    ]

    return {
      pooledGrandMean: null,
      latestCompleteChipQuarter: latestChip.periodQuarter,
      excludedIncompleteChipQuarters,
      quarantinedFreeOrSentinelPricingRows,
      chipPanel,
      domesticGrowthMultiple2024Q1ToLatest,
      westernChinaSkusLatestComplete,
      allWesternChinaSkusZeroFlowLatest,
      chinaDataCenters,
      chokepointTotalCount: spofRows.length,
      chokepointNullStatusCount,
      chokepointStatusRollups,
      sovereignCapital,
      frontierEciUCurve,
      pricingBands,
      cnModelsIn165Plus,
      licenseShift,
      hypotheses
    }
  } finally {
    db.close()
  }
}

export const formatChinaStackReport = (report: ChinaStackReport): string => {
  const latest = report.chipPanel[report.chipPanel.length - 1]
  const lines = [
    `=== China Parallel Silicon Stack & Open-Weight Margin Audit (P7.04) ===`,
    `pooledGrandMean: ${String(report.pooledGrandMean)} | Complete chip quarter: ${report.latestCompleteChipQuarter} (excluded: ${report.excludedIncompleteChipQuarters.join(', ') || 'none'})`,
    `Quarantined :free / sentinel pricing rows: ${report.quarantinedFreeOrSentinelPricingRows}`,
    `Chip supply (${latest?.periodQuarter ?? 'n/a'}): global ${latest?.globalCumulativeH100eM}M H100e | CN-mkt ${latest?.chinaMarketCumulativeH100eM}M (${latest?.chinaMarketSharePct}%) | domestic ${latest?.chinaDomesticCumulativeH100eM}M (${latest?.chinaDomesticShareOfGlobalPct}% global, ${latest?.chinaDomesticShareOfChinaPct}% CN, ${report.domesticGrowthMultiple2024Q1ToLatest}x since 2024-Q1) | density penalty ${latest?.chinaDensityPenalty}x`,
    `Western China-SKU zero-flow in ${report.latestCompleteChipQuarter}: ${report.allWesternChinaSkusZeroFlowLatest}`,
    `CN satellite DCs: ${report.chinaDataCenters.count} sites, ${report.chinaDataCenters.plannedPowerGw} GW planned (${report.chinaDataCenters.currentPowerGw} GW current, ${report.chinaDataCenters.innerMongoliaCount} Inner Mongolia = ${report.chinaDataCenters.innerMongoliaPlannedGw} GW)`,
    `SPOF parallel status: ${report.chokepointTotalCount} nodes (${report.chokepointNullStatusCount} null) — ${report.chokepointStatusRollups.map((s) => `${s.status}:${s.count}`).join(', ')}`,
    `Sovereign compute (${report.sovereignCapital.cn2026RecordId}): $${report.sovereignCapital.cn2026AnnualUsdB}B/yr ($${report.sovereignCapital.cn2026PledgeTotalUsdB}B / ${report.sovereignCapital.cn2026HorizonYears} yr; CN 2025 SIPRI $${report.sovereignCapital.cn2025SipriUsdB}B; US 5-hyp TTM-2026 CapEx $${report.sovereignCapital.usHyperscalerTtm2026CapexUsdB}B)`,
    `CN models in ECI 165+: ${report.cnModelsIn165Plus} | ECI >= 155 CN open: ${report.licenseShift.eci155PlusPermissiveL2} L2 / ${report.licenseShift.eci155PlusRestrictedL1} L1`,
    ...report.hypotheses.map((h) => `  [${h.id}] ${h.verdict.toUpperCase()} — ${h.title}`)
  ]
  return lines.join('\n')
}
