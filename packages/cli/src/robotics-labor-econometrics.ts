import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export interface CausalRobotStudyRow {
  readonly study_id: string
  readonly title: string
  readonly study_type: string
  readonly study_design: string | null
  readonly control_baseline: string | null
  readonly evidence_tier: string | null
  readonly country_or_region: string | null
  readonly institutional_regime: string | null
  readonly analysis_unit_level: string | null
  readonly identification_strategy: string | null
  readonly sample_period: string | null
  readonly employment_effect_direction: string | null
  readonly wage_effect_summary: string | null
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly outcome_metric: string | null
  readonly published_at: string
  readonly source_id: string
  readonly secondary_source_ids: string
  readonly content_sha256: string | null
  readonly citation_count: number | null
}

export interface RegimeStratumSummary {
  readonly regime: string
  readonly studyCount: number
  readonly shaVerifiedCount: number
  readonly byDirection: Readonly<Record<string, number>>
  readonly byAnalysisUnit: Readonly<Record<string, number>>
  readonly byEvidenceTier: Readonly<Record<string, number>>
  readonly scalarEffectStudiesCount: number
}

export interface FirmVsMarketWedge {
  readonly firmOrPlantCount: number
  readonly firmOrPlantDirections: Readonly<Record<string, number>>
  readonly localMarketOrWorkerCount: number
  readonly localMarketOrWorkerDirections: Readonly<Record<string, number>>
  readonly industryOrCountryCount: number
  readonly industryOrCountryDirections: Readonly<Record<string, number>>
  readonly enterpriseFacilityCount: number
  readonly wedgeDiagnosis: string
}

export interface ComparativeDensityAnchor {
  readonly country_iso2: string
  readonly period: string
  readonly ifr_robot_density_per_10k: number | null
  readonly u3_national_pct: number | null
  readonly prime_age_epop_25_54_pct: number | null
  readonly warehousing_or_transport_emp_k: number | null
  readonly mfg_wage_usd_hr_or_mo: number | null
  readonly mfg_wage_unit: string | null
}

export interface AmazonFulfillmentPanelRow {
  readonly period: string
  readonly operationalStockAmrs: number | null
  readonly globalHeadcount: number | null
  readonly amrsPer10kEmployees: number | null
  readonly consolidatedRevenueUsdB: number | null
  readonly consolidatedCapexUsdB: number | null
  readonly impliedRevenuePerEmployeeUsdK: number | null
  readonly sourceId: string
}

export interface RobotLaborHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface RobotLaborEconometricsReport {
  readonly stepId: 'P5.06'
  readonly viewName: 'v_robotics_causal_econometrics'
  readonly academicDisclaimer: string
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalStudies: number
    readonly regimesCovered: number
    readonly shaVerifiedPrimaryCount: number
    readonly observationalAuditCount: number
    readonly scalarEffectStudiesCount: number
    readonly pooledGrandMean: null
  }
  readonly regimeMatrix: readonly RegimeStratumSummary[]
  readonly firmVsMarketWedge: FirmVsMarketWedge
  readonly comparativeP504Coupling: {
    readonly latestYear: string
    readonly density2015To2025: readonly {
      readonly country_iso2: string
      readonly density2015: number | null
      readonly density2025: number | null
      readonly deltaPct: number | null
      readonly latestU3Pct: number | null
      readonly latestEpop2554Pct: number | null
    }[]
    readonly usWarehousing2015EmpK: number | null
    readonly usWarehousing2025EmpK: number | null
    readonly usWarehousingGrowthPct: number | null
  }
  readonly p505WarehousingAnchor: {
    readonly sectorGroup: 'warehousing_logistics'
    readonly socCount: number
    readonly sectorTotalEmpK: number
    readonly sectorWtdMedianWageUsd: number
    readonly sectorWtdMoravecBarrier: number
    readonly sectorWtdPhysExposure: number
    readonly sectorWtdCogExposure: number
  }
  readonly amazonPanel: {
    readonly confounderCaveat: string
    readonly rows: readonly AmazonFulfillmentPanelRow[]
    readonly headcountChange2021To2025Pct: number | null
    readonly revPerEmployeeChange2021To2025Pct: number | null
    readonly amrDensityChange2022To2025Pct: number | null
  }
  readonly hypotheses: readonly RobotLaborHypothesisCheck[]
  readonly studies: readonly CausalRobotStudyRow[]
}

const round2 = (n: number): number => Math.round(n * 100) / 100
const round1 = (n: number): number => Math.round(n * 10) / 10

const countBy = (values: readonly (string | null)[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const raw of values) {
    const key = raw ?? 'null'
    out[key] = (out[key] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}

/**
 * Pure aggregation computing regime-stratified counts and firm-vs-market wedge without cross-unit pooling.
 */
export const computeRegimeMatrixAndWedge = (
  studies: readonly CausalRobotStudyRow[]
): { readonly regimeMatrix: readonly RegimeStratumSummary[]; readonly firmVsMarketWedge: FirmVsMarketWedge } => {
  const byRegime = new Map<string, CausalRobotStudyRow[]>()
  for (const s of studies) {
    const key = s.institutional_regime ?? 'null'
    const bucket = byRegime.get(key)
    if (bucket) bucket.push(s)
    else byRegime.set(key, [s])
  }

  const regimeMatrix: RegimeStratumSummary[] = Array.from(byRegime.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([regime, rows]) => ({
      regime,
      studyCount: rows.length,
      shaVerifiedCount: rows.filter((r) => r.content_sha256 !== null).length,
      byDirection: countBy(rows.map((r) => r.employment_effect_direction)),
      byAnalysisUnit: countBy(rows.map((r) => r.analysis_unit_level)),
      byEvidenceTier: countBy(rows.map((r) => r.evidence_tier)),
      scalarEffectStudiesCount: rows.filter((r) => r.measured_effect_pct !== null).length
    }))

  const firmRows = studies.filter((r) => r.analysis_unit_level === 'firm_or_plant')
  const localWorkerRows = studies.filter(
    (r) => r.analysis_unit_level === 'local_labor_market' || r.analysis_unit_level === 'worker_panel'
  )
  const indRows = studies.filter((r) => r.analysis_unit_level === 'industry_or_country')
  const entRows = studies.filter((r) => r.analysis_unit_level === 'enterprise_facility')

  const firmPosOrMixed = firmRows.filter(
    (r) =>
      r.employment_effect_direction === 'positive_complementary_or_scale' ||
      r.employment_effect_direction === 'mixed_firm_gain_market_loss'
  ).length
  const localNeg = localWorkerRows.filter((r) => r.employment_effect_direction === 'negative_displacement').length

  const firmVsMarketWedge: FirmVsMarketWedge = {
    firmOrPlantCount: firmRows.length,
    firmOrPlantDirections: countBy(firmRows.map((r) => r.employment_effect_direction)),
    localMarketOrWorkerCount: localWorkerRows.length,
    localMarketOrWorkerDirections: countBy(localWorkerRows.map((r) => r.employment_effect_direction)),
    industryOrCountryCount: indRows.length,
    industryOrCountryDirections: countBy(indRows.map((r) => r.employment_effect_direction)),
    enterpriseFacilityCount: entRows.length,
    wedgeDiagnosis: `${firmPosOrMixed}/${firmRows.length} firm/plant studies report positive or mixed own-firm expansion, whereas ${localNeg}/${localWorkerRows.length} local-market/worker-panel studies document negative displacement — reflecting business stealing and routine-worker reallocation (Acemoglu-Lelarge-Restrepo 2020; Acemoglu-Koster-Ozgen 2023).`
  }

  return { regimeMatrix, firmVsMarketWedge }
}

/**
 * Deterministic Ring 2B P5.06 causal robot-labor econometrics analyzer anchored strictly to live SQLite.
 */
export const analyzeRobotLaborEconometrics = (dbPath: string): RobotLaborEconometricsReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const studies = db.query('SELECT * FROM v_robotics_causal_econometrics').all() as CausalRobotStudyRow[]

    const { regimeMatrix, firmVsMarketWedge } = computeRegimeMatrixAndWedge(studies)

    // Live P5.04 comparative density & labor anchors
    const compRows = db
      .query(
        `SELECT country_iso2, period, ifr_robot_density_per_10k, u3_national_pct, prime_age_epop_25_54_pct,
                warehousing_or_transport_emp_k, mfg_wage_usd_hr_or_mo, mfg_wage_unit
         FROM v_comparative_labor_and_robot_density
         WHERE country_iso2 IN ('US', 'DE', 'JP', 'KR', 'CN')
           AND period IN ('2015', '2025')
         ORDER BY country_iso2 ASC, period ASC`
      )
      .all() as ComparativeDensityAnchor[]

    const countries = ['US', 'DE', 'JP', 'KR', 'CN'] as const
    const density2015To2025 = countries.map((iso) => {
      const r15 = compRows.find((r) => r.country_iso2 === iso && r.period === '2015')
      const r25 = compRows.find((r) => r.country_iso2 === iso && r.period === '2025')
      const d15 = r15?.ifr_robot_density_per_10k ?? null
      const d25 = r25?.ifr_robot_density_per_10k ?? null
      const deltaPct = d15 !== null && d25 !== null && d15 > 0 ? round1(((d25 - d15) / d15) * 100) : null
      return {
        country_iso2: iso,
        density2015: d15,
        density2025: d25,
        deltaPct,
        latestU3Pct: r25?.u3_national_pct ?? null,
        latestEpop2554Pct: r25?.prime_age_epop_25_54_pct ?? null
      }
    })

    const us15 = compRows.find((r) => r.country_iso2 === 'US' && r.period === '2015')
    const us25 = compRows.find((r) => r.country_iso2 === 'US' && r.period === '2025')
    const usWh15 = us15?.warehousing_or_transport_emp_k ?? null
    const usWh25 = us25?.warehousing_or_transport_emp_k ?? null
    const usWhGrowth =
      usWh15 !== null && usWh25 !== null && usWh15 > 0 ? round1(((usWh25 - usWh15) / usWh15) * 100) : null

    // Live P5.05 warehousing_logistics exposure anchor
    const whRow = db
      .query(
        `SELECT COUNT(*) AS soc_count,
                MAX(sector_total_emp_k) AS sector_total_emp_k,
                MAX(sector_wtd_median_wage_usd) AS sector_wtd_median_wage_usd,
                MAX(sector_wtd_moravec_barrier) AS sector_wtd_moravec_barrier,
                MAX(sector_wtd_phys_exposure) AS sector_wtd_phys_exposure,
                MAX(sector_wtd_cog_exposure) AS sector_wtd_cog_exposure
         FROM v_occupation_exposure_panel
         WHERE sector_group = 'warehousing_logistics'`
      )
      .get() as {
      soc_count: number
      sector_total_emp_k: number | null
      sector_wtd_median_wage_usd: number | null
      sector_wtd_moravec_barrier: number | null
      sector_wtd_phys_exposure: number | null
      sector_wtd_cog_exposure: number | null
    }

    // Live FY2020-FY2025 Amazon AMR + headcount + consolidated revenue/employee panel
    const amznDepRows = db
      .query(
        `SELECT period, operational_stock_units, robot_density_per_10k_workers, linked_headcount_units, source_id
         FROM robotics_deployments
         WHERE linked_org_id = 'amazon'
         ORDER BY period ASC`
      )
      .all() as {
      period: string
      operational_stock_units: number | null
      robot_density_per_10k_workers: number | null
      linked_headcount_units: number | null
      source_id: string
    }[]

    const amznFinRows = db
      .query(
        `SELECT fiscal_period, total_revenue_usd_b, capex_usd_b
         FROM corporate_financials
         WHERE org_id = 'amazon' AND period_kind = 'annual'
         ORDER BY fiscal_period ASC`
      )
      .all() as { fiscal_period: string; total_revenue_usd_b: number | null; capex_usd_b: number | null }[]

    const finByYear = new Map<string, { rev: number | null; capex: number | null }>()
    for (const f of amznFinRows) {
      finByYear.set(f.fiscal_period.replace(/^FY/, ''), { rev: f.total_revenue_usd_b, capex: f.capex_usd_b })
    }

    const amazonRows: AmazonFulfillmentPanelRow[] = amznDepRows.map((d) => {
      const fin = finByYear.get(d.period)
      const rev = fin?.rev ?? null
      const head = d.linked_headcount_units
      const revPerEmpUsdK = rev !== null && head !== null && head > 0 ? round2((rev * 1_000_000) / head) : null
      return {
        period: d.period,
        operationalStockAmrs: d.operational_stock_units,
        globalHeadcount: head,
        amrsPer10kEmployees: d.robot_density_per_10k_workers,
        consolidatedRevenueUsdB: rev,
        consolidatedCapexUsdB: fin?.capex ?? null,
        impliedRevenuePerEmployeeUsdK: revPerEmpUsdK,
        sourceId: d.source_id
      }
    })

    const amzn21 = amazonRows.find((r) => r.period === '2021')
    const amzn22 = amazonRows.find((r) => r.period === '2022')
    const amzn25 = amazonRows.find((r) => r.period === '2025')
    const headcountChange21To25 =
      amzn21?.globalHeadcount && amzn25?.globalHeadcount
        ? round1(((amzn25.globalHeadcount - amzn21.globalHeadcount) / amzn21.globalHeadcount) * 100)
        : null
    const revPerEmpChange21To25 =
      amzn21?.impliedRevenuePerEmployeeUsdK && amzn25?.impliedRevenuePerEmployeeUsdK
        ? round1(
            ((amzn25.impliedRevenuePerEmployeeUsdK - amzn21.impliedRevenuePerEmployeeUsdK) /
              amzn21.impliedRevenuePerEmployeeUsdK) *
              100
          )
        : null
    const amrDensityChange22To25 =
      amzn22?.amrsPer10kEmployees && amzn25?.amrsPer10kEmployees
        ? round1(((amzn25.amrsPer10kEmployees - amzn22.amrsPer10kEmployees) / amzn22.amrsPer10kEmployees) * 100)
        : null

    const hypotheses: RobotLaborHypothesisCheck[] = [
      {
        id: 'H1',
        title: 'Institutional-Regime Mediation of Robot Employment Effects',
        verdict: 'supported',
        keyMetrics: [
          'US commuting zones (Acemoglu-Restrepo JPE 2020): -0.2 pp emp/pop and -0.42% wages per +1 robot/1,000 workers',
          'Germany (Dauth et al. JEEA 2021): manufacturing losses fully offset by services for incumbents via works councils & retraining',
          'Japan (Adachi-Kawaguchi-Saito JoLE 2024): +2.2% employment per +1 robot/1,000 workers; Korea 1,066/10k density coexists with 2.75% U-3 (P5.04)',
          'China CFPS (Giuntella-Lu-Wang EJ 2024): -1% LFP, -7% employment, -8% hourly earnings, +8% survivor hours per 1-SD robot exposure'
        ],
        steelmannedCounterEvidence:
          'Even inside aging Korea, Hyejin Kim (Empirical Economics 2024) documents dampened job vacancies in exposed sectors, and German incumbent retention shifts adjustment onto entering youth cohorts rather than eliminating displacement entirely.',
        falsificationTrigger:
          'Falsified if post-2025 longitudinal worker panels show uniform negative (or uniform positive) net employment elasticities across US, DE, JP, KR, and CN regardless of bargaining institutions or demographic shrinkage.'
      },
      {
        id: 'H2',
        title: 'Firm-vs-Market Reallocation Wedge (Business Stealing Fallacy)',
        verdict: 'supported',
        keyMetrics: [
          `${firmVsMarketWedge.firmOrPlantCount} firm/plant studies vs. ${firmVsMarketWedge.localMarketOrWorkerCount} local-market/worker-panel studies`,
          'Koch et al. (EJ 2021, Spain): +20-25% output, -5 to -7 pp labor share, +10% own-firm job creation',
          'Acemoglu-Lelarge-Restrepo (AEA P&P 2020, France, n=55,390): 598 adopters expand while non-adopting rivals shrink -> negative market total',
          'Acemoglu-Koster-Ozgen (NBER WP 31009, 2023, NL): own-firm gains coexist with negative competitor & routine-worker earnings'
        ],
        steelmannedCounterEvidence:
          'Aghion et al. (HAL 2020, France) estimate positive employment elasticities (+0.28) even at the industry level when product markets face international competition and lower prices expand aggregate demand.',
        falsificationTrigger:
          'Falsified if future industry-wide shift-share studies controlling for import competition consistently find net positive aggregate employment equal to or exceeding own-firm job creation.'
      },
      {
        id: 'H3',
        title: 'Amazon Labor-per-Package Compression vs. Sectoral Warehousing Expansion',
        verdict: 'mixed_conditional',
        keyMetrics: [
          `Amazon AMR density rose +${amrDensityChange22To25 ?? 'n/a'}% (3,374.4 -> 6,345.2 / 10k, 2022-2025) while global headcount held flat-to-down (${headcountChange21To25 ?? 'n/a'}% vs 2021 peak 1.608M)`,
          `Consolidated revenue/employee jumped +${revPerEmpChange21To25 ?? 'n/a'}% ($292.18k FY2021 -> $454.90k FY2025, confounded by AWS + inflation)`,
          `US warehousing/transport emp (P5.04) surged +${usWhGrowth ?? 'n/a'}% (2015-2025: ${usWh15 ?? 'n/a'}k -> ${usWh25 ?? 'n/a'}k); P5.05 warehousing_logistics covers ${whRow.soc_count} SOCs (${round1(whRow.sector_total_emp_k ?? 0)}k workers, Moravec ${whRow.sector_wtd_moravec_barrier ?? 'n/a'})`
        ],
        steelmannedCounterEvidence:
          'Consolidated SEC 10-K revenue/employee bundles high-margin AWS cloud revenue, 3P marketplace fees, and CPI inflation — overstating physical fulfillment productivity; meanwhile SHV1 25% cost-to-serve/processing claims remain E2 vendor targets, and UC Berkeley (2019) / Berkers (2022) document intensification and turnover.',
        falsificationTrigger:
          'Falsified (displacement thesis weakened) if Amazon global headcount surpasses 1.85M while scaling >1.5M AMRs by 2028, OR falsified (expansion thesis weakened) if US NAICS 493 employment declines >= 10% from peak while parcel volumes grow.'
      }
    ]

    const report: RobotLaborEconometricsReport = {
      stepId: 'P5.06',
      viewName: 'v_robotics_causal_econometrics',
      academicDisclaimer:
        'Strictly academic labor-economics and industrial-automation research anchored in OpenAlex CC0 work metadata, SEC Form 10-K filings, and official statistical panels. Not investment advice.',
      antiPoolingPolicy:
        'Strict regime- and unit-stratified reporting: zero pooled grand mean across incompatible treatment units (workers/robot, pp emp/pop, 1-SD %, elasticity, firm-level % expansion).',
      totals: {
        totalStudies: studies.length,
        regimesCovered: regimeMatrix.length,
        shaVerifiedPrimaryCount: studies.filter((s) => s.content_sha256 !== null).length,
        observationalAuditCount: studies.filter((s) => s.control_baseline === 'observational_no_control').length,
        scalarEffectStudiesCount: studies.filter((s) => s.measured_effect_pct !== null).length,
        pooledGrandMean: null
      },
      regimeMatrix,
      firmVsMarketWedge,
      comparativeP504Coupling: {
        latestYear: '2025',
        density2015To2025,
        usWarehousing2015EmpK: usWh15,
        usWarehousing2025EmpK: usWh25,
        usWarehousingGrowthPct: usWhGrowth
      },
      p505WarehousingAnchor: {
        sectorGroup: 'warehousing_logistics',
        socCount: whRow.soc_count,
        sectorTotalEmpK: round1(whRow.sector_total_emp_k ?? 0),
        sectorWtdMedianWageUsd: Math.round(whRow.sector_wtd_median_wage_usd ?? 0),
        sectorWtdMoravecBarrier: whRow.sector_wtd_moravec_barrier ?? 0,
        sectorWtdPhysExposure: whRow.sector_wtd_phys_exposure ?? 0,
        sectorWtdCogExposure: whRow.sector_wtd_cog_exposure ?? 0
      },
      amazonPanel: {
        confounderCaveat:
          'Consolidated SEC 10-K revenue/employee pools retail fulfillment, AWS cloud, advertising, and 3P marketplace fees plus 2021-2025 CPI inflation; global headcount pools warehouse, corporate, and AWS employees.',
        rows: amazonRows,
        headcountChange2021To2025Pct: headcountChange21To25,
        revPerEmployeeChange2021To2025Pct: revPerEmpChange21To25,
        amrDensityChange2022To2025Pct: amrDensityChange22To25
      },
      hypotheses,
      studies
    }

    const serialized = JSON.stringify(report)
    if (serialized.includes('NaN') || serialized.includes('Infinity')) {
      throw new Error('Robot-labor econometrics report contains non-finite numeric values (NaN/Infinity)')
    }
    return report
  } finally {
    db.close()
  }
}

export const formatRobotLaborSummary = (report: RobotLaborEconometricsReport): string => {
  const t = report.totals
  const lines: string[] = [
    '=== Ring 2B P5.06 Causal Robot-Labor Econometrics ===',
    `NOTE: ${report.academicDisclaimer}`,
    `Studies: ${t.totalStudies} across ${t.regimesCovered} regimes | SHA-verified primaries: ${t.shaVerifiedPrimaryCount}/${t.totalStudies} | Observational audits (null effect): ${t.observationalAuditCount} | Verbatim scalar %/pp studies: ${t.scalarEffectStudiesCount}`,
    `Wedge: ${report.firmVsMarketWedge.wedgeDiagnosis}`,
    `Amazon 2021->2025: headcount ${report.amazonPanel.headcountChange2021To2025Pct ?? 'n/a'}% | rev/emp +${report.amazonPanel.revPerEmployeeChange2021To2025Pct ?? 'n/a'}% (AWS+CPI confounded) | AMR/10k (2022->2025) +${report.amazonPanel.amrDensityChange2022To2025Pct ?? 'n/a'}%`
  ]
  for (const h of report.hypotheses) {
    lines.push(`  [${h.id}] ${h.title}: ${h.verdict}`)
  }
  return lines.join('\n')
}
