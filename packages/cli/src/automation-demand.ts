import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export const ACADEMIC_DISCLAIMER_DEMAND =
  'Academic economic research anchored in audited public filings, FRED/BEA/BLS/Census/NY Fed data, and canonical macroeconomic literature — strictly NOT investment, policy, or trading advice. Zero subjective Brier equilibrium probabilities are assigned in P4.23 (deferred to P4.32).'

export interface DemandSignalRow {
  readonly indicator_id: string
  readonly panel_dimension: string
  readonly indicator_name: string
  readonly baseline_period: string
  readonly baseline_value: number
  readonly latest_period: string
  readonly latest_value: number
  readonly delta_value: number
  readonly delta_unit: string
  readonly unit: string
  readonly eq1_reinstatement_threshold: string
  readonly eq2_jevons_threshold: string
  readonly eq3_collapse_threshold: string
  readonly current_signal_alignment: string
  readonly source_id: string
}

export interface CapexLaborTrendRow {
  readonly period: string
  readonly gdp_usd_b: number | null
  readonly gdi_usd_b: number | null
  readonly coe_usd_b: number | null
  readonly ict_pct_gdp: number | null
  readonly computers_plus_dc_pct_gdp: number | null
  readonly coe_pct_gdp: number | null
  readonly coe_pct_gdi: number | null
  readonly bls_labor_share_idx: number | null
}

export interface HyperscalerFlowRow {
  readonly org_id: string
  readonly ttm_capex_usd_b: number | null
  readonly ttm_ocf_usd_b: number | null
  readonly ttm_fcf_usd_b: number | null
  readonly ttm_da_usd_b: number | null
  readonly ttm_ebitda_usd_b: number | null
  readonly latest_q_annualized_capex_usd_b: number | null
}

export interface RctContextRow {
  readonly study_id: string
  readonly title: string
  readonly field_id: string
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly perceived_effect_pct: number | null
  readonly source_id: string
}

export interface LaborShareWindowResult {
  readonly windowId: string
  readonly startPeriod: string
  readonly endPeriod: string
  readonly yearsElapsed: number
  readonly startValue: number
  readonly endValue: number
  readonly totalChangeBpsOrPts: number
  readonly annualizedBpsOrPtsPerYr: number
}

export interface LaborShareDecompositionReport {
  readonly coePctGdp: readonly LaborShareWindowResult[]
  readonly coePctGdi: readonly LaborShareWindowResult[]
  readonly blsNonfarmIdx: readonly LaborShareWindowResult[]
  readonly aiRampVsPre2019PaceRatioCoeGdp: number
  readonly aiRampVsPre2019PaceRatioCoeGdi: number
  readonly aiRampVsPre2019PaceRatioBlsIdx: number
}

export interface AcemogluRestrepoParams {
  readonly gammaBase: number
  readonly wOverR: number
  readonly sigmas: readonly number[]
  readonly deltaGammas: readonly number[]
}

export interface CesSweepCell {
  readonly sigma: number
  readonly deltaGamma: number
  readonly gammaEffective: number
  readonly laborShare: number
  readonly changeVsBasePp: number
}

export interface HultenEnvelopeRow {
  readonly scenario: 'low_acemoglu_2024' | 'mid_moderate' | 'high_reinstatement_agi'
  readonly profitableTaskShare: number
  readonly averageCostSavingShare: number
  readonly tenYearTfpGainPct: number
  readonly annualizedTfpGainPctPerYr: number
  readonly rationale: string
}

export interface AcemogluRestrepoReport {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly gammaBase: number
  readonly wOverR: number
  readonly cobbDouglasInvariantCheckMaxErr: number
  readonly cesSweep: readonly CesSweepCell[]
  readonly hultenTenYearTfpEnvelopes: readonly HultenEnvelopeRow[]
}

export interface ComputeJevonsCase {
  readonly label: string
  readonly priceDeflationMultiple: number
  readonly epsilonCompute: number
  readonly impliedVolumeMultiple: number
  readonly impliedSpendRatio: number
}

export interface SectorJevonsArchetype {
  readonly sectorId: string
  readonly sectorName: string
  readonly aiCostShareTheta: number
  readonly taskLaborSavingDelta: number
  readonly outputDemandElasticityEpsilon: number
  readonly priceChangePct: number
  readonly outputChangePct: number
  readonly netLaborChangePct: number
  readonly breakevenOutputElasticity: number
  readonly laborJevonsActive: boolean
  readonly bessenRegimeNote: string
}

export interface BessenSaturationPoint {
  readonly epsilonOutput: number
  readonly netLaborChangePct: number
  readonly regime: 'labor_jevons_expansion' | 'neutral_breakeven' | 'labor_displacement_contraction'
}

export interface BaumolDriftResult {
  readonly initialAutomatedNominalShare: number
  readonly initialBottleneckNominalShare: number
  readonly automatedPriceDeflationFactor: number
  readonly automatedDemandElasticity: number
  readonly finalAutomatedNominalShare: number
  readonly finalBottleneckNominalShare: number
  readonly bottleneckShareGainPp: number
}

export interface TwoElasticityJevonsReport {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly computeVsLaborProof: {
    readonly priceDeflationMultiple: number
    readonly epsilonCompute: number
    readonly computeSpendRatio: number
    readonly sectorThetaAi: number
    readonly sectorDeltaLaborSaving: number
    readonly sectorEpsilonOutput: number
    readonly sectorNetLaborChangePct: number
    readonly bothCoexist: boolean
  }
  readonly computeJevonsCases: readonly ComputeJevonsCase[]
  readonly sectorArchetypes: readonly SectorJevonsArchetype[]
  readonly bessenSaturationSweep: readonly BessenSaturationPoint[]
  readonly baumolBottleneckDrift: BaumolDriftResult
}

export interface KaleckianDemandCell {
  readonly deltaLaborSharePp: number
  readonly deltaMpc: number
  readonly annualConsumptionChangeUsdB: number
  readonly annualConsumptionChangePctGdp: number
  readonly ratioVsHurdleLow: number
  readonly ratioVsHurdleHigh: number
}

export interface FiscalBaseShockCell {
  readonly tierId: 'us_federal_income_payroll' | 'oecd_narrow_labor_tax' | 'oecd_broad_household_linked'
  readonly tierLabel: string
  readonly taxBaseShareRangePct: string
  readonly taxBaseShareMidpoint: number
  readonly deltaLaborSharePp: number
  readonly proportionalDirectReceiptShockPct: number
  readonly scopeNote: string
}

export interface CapexDemandAnchors {
  readonly gdpUsdB: number
  readonly gdiUsdB: number
  readonly coeUsdB: number
  readonly coePctGdp: number
  readonly coePctGdi: number
  readonly ictPctGdp: number
  readonly computersPlusDcPctGdp: number
  readonly blsLaborShareIdx: number
  readonly fiveHyperscalerTtmCapexUsdB: number
  readonly fiveHyperscalerTtmOcfUsdB: number
  readonly fiveHyperscalerTtmFcfUsdB: number
  readonly fiveHyperscalerTtmDaUsdB: number
  readonly fiveHyperscalerQAnnCapexUsdB: number
  readonly aiRevHurdleLowUsdB: number
  readonly aiRevHurdleHighUsdB: number
  readonly aiRevHurdleMidUsdB: number
  readonly hurdleLowPctGdp: number
  readonly hurdleHighPctGdp: number
  readonly hurdleLowPctCoe: number
  readonly hurdleHighPctCoe: number
  readonly ttmCapexPctCoe: number
  readonly qAnnCapexPctCoe: number
  readonly ttmCapexPctGdp: number
}

export interface KaleckianFiscalReport {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly formula: string
  readonly demandLossGrid: readonly KaleckianDemandCell[]
  readonly dualTierFiscalShockGrid: readonly FiscalBaseShockCell[]
  readonly capexDemandParadox: {
    readonly aiRevHurdleRangeUsdB: readonly [number, number]
    readonly aiRevHurdlePctGdpRange: readonly [number, number]
    readonly aiRevHurdlePctCoeRange: readonly [number, number]
    readonly deltaCAtMinus3PpAnd05MpcUsdB: number
    readonly deltaCAtMinus5PpAnd05MpcUsdB: number
    readonly deltaCAtMinus10PpAnd05MpcUsdB: number
    readonly ratioMinus5PpDeltaCToHurdleLow: number
  }
}

export interface AutomationDemandReport {
  readonly generatedAt: string
  readonly stepId: 'P4.23'
  readonly academicDisclaimer: string
  readonly overallVerdict: string
  readonly evidenceBoundaries: {
    readonly sqliteEmpiricalTier: 'E1_DISCLOSED_EXACT'
    readonly structuralModelTier: 'E5_STRUCTURAL_ESTIMATE'
    readonly forecastsCount: number
    readonly subjectiveBrierProbabilitiesAssigned: false
    readonly note: string
  }
  readonly anchors: CapexDemandAnchors
  readonly laborShareDecomposition: LaborShareDecompositionReport
  readonly equilibrium1AcemogluRestrepo: AcemogluRestrepoReport
  readonly equilibrium2TwoElasticityJevons: TwoElasticityJevonsReport
  readonly equilibrium3KaleckianFiscalParadox: KaleckianFiscalReport
  readonly scorecard: {
    readonly totalIndicators: number
    readonly nullValueCount: number
    readonly panelCounts: Record<string, number>
    readonly alignmentCounts: Record<string, number>
    readonly rows: readonly DemandSignalRow[]
  }
  readonly rctContext: readonly RctContextRow[]
}

const HYPERSCALER_ORG_IDS = ['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle'] as const

const round = (val: number, decimals = 3): number => {
  const factor = 10 ** decimals
  const result = Math.round(val * factor) / factor
  return Object.is(result, -0) ? 0 : result
}

const parseQuarterIndex = (period: string): number => {
  const m = period.match(/^(\d{4})-Q([1-4])$/)
  if (!m) {
    throw new Error(`Invalid quarterly period format: "${period}"`)
  }
  return Number(m[1]) * 4 + (Number(m[2]) - 1)
}

const computeLaborShareForCes = (gamma: number, sigma: number, wOverR: number): number => {
  if (gamma <= 0 || gamma >= 1) {
    throw new Error(`gamma must lie strictly in (0, 1); got ${gamma}`)
  }
  if (sigma <= 0) {
    throw new Error(`sigma must be > 0; got ${sigma}`)
  }
  if (wOverR <= 0) {
    throw new Error(`wOverR must be > 0; got ${wOverR}`)
  }
  if (Math.abs(sigma - 1.0) < 1e-12) {
    return gamma
  }
  const ratio = ((1 - gamma) / gamma) * wOverR ** (sigma - 1)
  return 1 / (1 + ratio)
}

/**
 * Computes the Acemoglu-Restrepo CES task-space labor share and Hulten 10-year TFP bounds.
 * At sigma === 1.0 (Cobb-Douglas), s_L === gamma exactly regardless of relative factor prices w/r.
 */
export const computeAcemogluRestrepoTaskModel = (params?: Partial<AcemogluRestrepoParams>): AcemogluRestrepoReport => {
  const gammaBase = params?.gammaBase ?? 0.5
  const wOverR = params?.wOverR ?? 1.25
  const sigmas = params?.sigmas ?? [0.6, 1.0, 1.25]
  const deltaGammas = params?.deltaGammas ?? [-0.05, -0.02, 0.0, 0.02]

  let cobbDouglasMaxErr = 0
  for (const testPrice of [0.5, 1.0, 1.25, 2.0]) {
    const err = Math.abs(computeLaborShareForCes(gammaBase, 1.0, testPrice) - gammaBase)
    if (err > cobbDouglasMaxErr) {
      cobbDouglasMaxErr = err
    }
  }

  const cesSweep: CesSweepCell[] = []
  for (const sigma of sigmas) {
    for (const deltaGamma of deltaGammas) {
      const gammaEffective = round(gammaBase + deltaGamma, 4)
      const laborShare = computeLaborShareForCes(gammaEffective, sigma, wOverR)
      cesSweep.push({
        sigma,
        deltaGamma,
        gammaEffective,
        laborShare: round(laborShare, 4),
        changeVsBasePp: round((laborShare - computeLaborShareForCes(gammaBase, sigma, wOverR)) * 100, 2)
      })
    }
  }

  const hultenSpecs: {
    scenario: HultenEnvelopeRow['scenario']
    profitableTaskShare: number
    averageCostSavingShare: number
    rationale: string
  }[] = [
    {
      scenario: 'low_acemoglu_2024',
      profitableTaskShare: 0.046,
      averageCostSavingShare: 0.144,
      rationale: 'Acemoglu (2024/2025 NBER 32487) conservative Hulten upper-bound benchmark (~0.66% 10-yr TFP)'
    },
    {
      scenario: 'mid_moderate',
      profitableTaskShare: 0.12,
      averageCostSavingShare: 0.25,
      rationale: 'Moderate enterprise workflow redesign across digital and back-office task bundles (~3.0% 10-yr TFP)'
    },
    {
      scenario: 'high_reinstatement_agi',
      profitableTaskShare: 0.3,
      averageCostSavingShare: 0.35,
      rationale: 'Strong task reinstatement and broad autonomous reliability across R&D/services (~10.5% 10-yr TFP)'
    }
  ]

  const hultenTenYearTfpEnvelopes: HultenEnvelopeRow[] = hultenSpecs.map((s) => {
    const tenYearTfpGainPct = round(s.profitableTaskShare * s.averageCostSavingShare * 100, 2)
    return {
      scenario: s.scenario,
      profitableTaskShare: s.profitableTaskShare,
      averageCostSavingShare: s.averageCostSavingShare,
      tenYearTfpGainPct,
      annualizedTfpGainPctPerYr: round(tenYearTfpGainPct / 10, 3),
      rationale: s.rationale
    }
  })

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    gammaBase,
    wOverR,
    cobbDouglasInvariantCheckMaxErr: cobbDouglasMaxErr,
    cesSweep,
    hultenTenYearTfpEnvelopes
  }
}

const evalLaborJevons = (
  thetaAi: number,
  deltaLaborSaving: number,
  epsilonOutput: number
): { priceChangePct: number; outputChangePct: number; netLaborChangePct: number; breakevenEpsilon: number } => {
  const priceDrop = thetaAi * deltaLaborSaving
  const outputGain = epsilonOutput * priceDrop
  const netLabor = (1 + outputGain) * (1 - deltaLaborSaving) - 1
  const breakevenEpsilon = thetaAi * (1 - deltaLaborSaving) > 0 ? 1 / (thetaAi * (1 - deltaLaborSaving)) : 999
  return {
    priceChangePct: round(-priceDrop * 100, 2),
    outputChangePct: round(outputGain * 100, 2),
    netLaborChangePct: round(netLabor * 100, 2),
    breakevenEpsilon: round(breakevenEpsilon, 2)
  }
}

/**
 * Separates Compute/Token-Jevons from Labor-Jevons under Bessen demand saturation
 * and Baumol cost-disease share migration toward unautomated physical/liability bottlenecks.
 */
export const computeTwoElasticityJevonsModel = (params?: {
  majorCloudDeflationMultiple?: number
  allHostDeflationMultiple?: number
}): TwoElasticityJevonsReport => {
  const majorCloudDeflation = params?.majorCloudDeflationMultiple ?? 681.8
  const allHostDeflation = params?.allHostDeflationMultiple ?? 865.8

  const computeJevonsCases: ComputeJevonsCase[] = [
    { label: 'Major-Cloud ECI>=120 (unit elastic)', priceDeflationMultiple: majorCloudDeflation, epsilonCompute: 1.0 },
    {
      label: 'Major-Cloud ECI>=120 (agentic elastic)',
      priceDeflationMultiple: majorCloudDeflation,
      epsilonCompute: 1.2
    },
    { label: 'All-Host ECI>=120 (agentic elastic)', priceDeflationMultiple: allHostDeflation, epsilonCompute: 1.2 },
    { label: 'Major-Cloud ECI>=120 (inelastic)', priceDeflationMultiple: majorCloudDeflation, epsilonCompute: 0.8 }
  ].map((c) => {
    const pRatio = 1 / c.priceDeflationMultiple
    return {
      label: c.label,
      priceDeflationMultiple: c.priceDeflationMultiple,
      epsilonCompute: c.epsilonCompute,
      impliedVolumeMultiple: round(pRatio ** -c.epsilonCompute, 1),
      impliedSpendRatio: round(pRatio ** (1 - c.epsilonCompute), 2)
    }
  })

  const rawArchetypes = [
    {
      sectorId: 'custom_software',
      sectorName: 'Custom Software & Systems Design (NAICS 5415)',
      aiCostShareTheta: 0.55,
      taskLaborSavingDelta: 0.35,
      outputDemandElasticityEpsilon: 1.6,
      bessenRegimeNote: 'High latent backlog, yet maintenance/liability & ZIRP unwind mute net headcount'
    },
    {
      sectorId: 'legal_litigation',
      sectorName: 'Legal Services & Litigation (NAICS 5411)',
      aiCostShareTheta: 0.35,
      taskLaborSavingDelta: 0.2,
      outputDemandElasticityEpsilon: 1.3,
      bessenRegimeNote: 'Lower drafting costs expand discovery/dispute volume under human-in-loop liability'
    },
    {
      sectorId: 'management_consulting',
      sectorName: 'Management & Strategy Consulting (NAICS 5416)',
      aiCostShareTheta: 0.4,
      taskLaborSavingDelta: 0.22,
      outputDemandElasticityEpsilon: 1.4,
      bessenRegimeNote: 'AI transformation advisory temporarily reinstates hours alongside cheaper analysis'
    },
    {
      sectorId: 'scientific_rd',
      sectorName: 'Scientific R&D Services (NAICS 5417)',
      aiCostShareTheta: 0.25,
      taskLaborSavingDelta: 0.15,
      outputDemandElasticityEpsilon: 2.0,
      bessenRegimeNote: 'Bottlenecked by wet-lab/clinical latency (Moravec 2.0); high elasticity favors complements'
    },
    {
      sectorId: 'routine_support_bpo',
      sectorName: 'Routine Customer Support & BPO',
      aiCostShareTheta: 0.65,
      taskLaborSavingDelta: 0.45,
      outputDemandElasticityEpsilon: 0.8,
      bessenRegimeNote: 'Saturating ticket demand (epsilon < 1): direct labor substitution dominates'
    },
    {
      sectorId: 'accounting_tax',
      sectorName: 'Routine Accounting, Tax & Compliance',
      aiCostShareTheta: 0.45,
      taskLaborSavingDelta: 0.3,
      outputDemandElasticityEpsilon: 0.9,
      bessenRegimeNote: 'Statutory filing counts are fixed/inelastic unless regulatory scope expands'
    }
  ]

  const sectorArchetypes: SectorJevonsArchetype[] = rawArchetypes.map((a) => {
    const res = evalLaborJevons(a.aiCostShareTheta, a.taskLaborSavingDelta, a.outputDemandElasticityEpsilon)
    return {
      sectorId: a.sectorId,
      sectorName: a.sectorName,
      aiCostShareTheta: a.aiCostShareTheta,
      taskLaborSavingDelta: a.taskLaborSavingDelta,
      outputDemandElasticityEpsilon: a.outputDemandElasticityEpsilon,
      priceChangePct: res.priceChangePct,
      outputChangePct: res.outputChangePct,
      netLaborChangePct: res.netLaborChangePct,
      breakevenOutputElasticity: res.breakevenEpsilon,
      laborJevonsActive: res.netLaborChangePct > 0,
      bessenRegimeNote: a.bessenRegimeNote
    }
  })

  // Canonical proof that Compute-Jevons > 0 and Labor-Jevons < 0 coexist simultaneously
  const proofCompute = computeJevonsCases.find(
    (c) => c.epsilonCompute === 1.2 && c.priceDeflationMultiple === majorCloudDeflation
  )
  const proofSector = evalLaborJevons(0.55, 0.35, 1.6)
  if (!proofCompute) {
    throw new Error('Missing canonical Compute-Jevons proof case')
  }

  const bessenSaturationSweep: BessenSaturationPoint[] = [2.8, 2.2, 1.6, 1.2, 0.9, 0.5].map((eps) => {
    const res = evalLaborJevons(0.55, 0.25, eps)
    return {
      epsilonOutput: eps,
      netLaborChangePct: res.netLaborChangePct,
      regime:
        res.netLaborChangePct > 0.05
          ? 'labor_jevons_expansion'
          : res.netLaborChangePct < -0.05
            ? 'labor_displacement_contraction'
            : 'neutral_breakeven'
    }
  })

  // Baumol cost-disease drift: digital automated sector deflates with epsilon < 1 nominal spend shrinkage
  const initAuto = 0.3
  const initBottle = 0.7
  const deflationFactor = 0.5
  const autoElasticity = 0.7
  const autoNominalAfter = initAuto * deflationFactor ** (1 - autoElasticity)
  const bottleNominalAfter = initBottle
  const totalAfter = autoNominalAfter + bottleNominalAfter
  const finalAuto = autoNominalAfter / totalAfter
  const finalBottle = bottleNominalAfter / totalAfter

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    computeVsLaborProof: {
      priceDeflationMultiple: majorCloudDeflation,
      epsilonCompute: 1.2,
      computeSpendRatio: proofCompute.impliedSpendRatio,
      sectorThetaAi: 0.55,
      sectorDeltaLaborSaving: 0.35,
      sectorEpsilonOutput: 1.6,
      sectorNetLaborChangePct: proofSector.netLaborChangePct,
      bothCoexist: proofCompute.impliedSpendRatio > 1 && proofSector.netLaborChangePct < 0
    },
    computeJevonsCases,
    sectorArchetypes,
    bessenSaturationSweep,
    baumolBottleneckDrift: {
      initialAutomatedNominalShare: initAuto,
      initialBottleneckNominalShare: initBottle,
      automatedPriceDeflationFactor: deflationFactor,
      automatedDemandElasticity: autoElasticity,
      finalAutomatedNominalShare: round(finalAuto, 4),
      finalBottleneckNominalShare: round(finalBottle, 4),
      bottleneckShareGainPp: round((finalBottle - initBottle) * 100, 2)
    }
  }
}

/**
 * Closed-form Kaleckian MPC consumption shock ΔC = (MPC_L - MPC_K) * Y * Δs_L
 * coupled to dual-tier U.S./OECD fiscal reliance and P4.21's steady-state AI revenue hurdle.
 */
export const computeKaleckianDemandAndFiscalShock = (anchors: CapexDemandAnchors): KaleckianFiscalReport => {
  const deltaSharesPp = [-1, -3, -5, -10] as const
  const deltaMpcs = [0.3, 0.5, 0.7] as const

  const demandLossGrid: KaleckianDemandCell[] = []
  for (const dPp of deltaSharesPp) {
    for (const dMpc of deltaMpcs) {
      const deltaC = dMpc * anchors.gdpUsdB * (dPp / 100)
      demandLossGrid.push({
        deltaLaborSharePp: dPp,
        deltaMpc: dMpc,
        annualConsumptionChangeUsdB: round(deltaC, 2),
        annualConsumptionChangePctGdp: round((deltaC / anchors.gdpUsdB) * 100, 3),
        ratioVsHurdleLow: round(Math.abs(deltaC) / anchors.aiRevHurdleLowUsdB, 3),
        ratioVsHurdleHigh: round(Math.abs(deltaC) / anchors.aiRevHurdleHighUsdB, 3)
      })
    }
  }

  const fiscalTiers: {
    tierId: FiscalBaseShockCell['tierId']
    tierLabel: string
    taxBaseShareRangePct: string
    taxBaseShareMidpoint: number
    scopeNote: string
  }[] = [
    {
      tierId: 'us_federal_income_payroll',
      tierLabel: 'U.S. Federal Receipts (Individual Income + Social Insurance)',
      taxBaseShareRangePct: '84.1%–86.2%',
      taxBaseShareMidpoint: 0.8516,
      scopeNote:
        'Federal level only (U.S. Treasury MTS Table 4: FY2025 84.14%, FY2026 86.19%); excludes state/local sales & property taxes'
    },
    {
      tierId: 'oecd_narrow_labor_tax',
      tierLabel: 'OECD General Govt. (Narrow PIT + SSC/Payroll)',
      taxBaseShareRangePct: '50%–60%',
      taxBaseShareMidpoint: 0.55,
      scopeNote: 'Excludes VAT/consumption taxes; bulk country panel deferred to P7.02'
    },
    {
      tierId: 'oecd_broad_household_linked',
      tierLabel: 'OECD General Govt. (Broad Household/Labor + VAT)',
      taxBaseShareRangePct: '60%–75%',
      taxBaseShareMidpoint: 0.675,
      scopeNote: 'Includes VAT/GST linked to household consumption; bulk country panel deferred to P7.02'
    }
  ]

  const dualTierFiscalShockGrid: FiscalBaseShockCell[] = []
  for (const tier of fiscalTiers) {
    for (const dPp of [-3, -5, -10] as const) {
      const laborSharePctChange = dPp / anchors.coePctGdp
      dualTierFiscalShockGrid.push({
        tierId: tier.tierId,
        tierLabel: tier.tierLabel,
        taxBaseShareRangePct: tier.taxBaseShareRangePct,
        taxBaseShareMidpoint: tier.taxBaseShareMidpoint,
        deltaLaborSharePp: dPp,
        proportionalDirectReceiptShockPct: round(tier.taxBaseShareMidpoint * laborSharePctChange * 100, 2),
        scopeNote: tier.scopeNote
      })
    }
  }

  const findCell = (dPp: number, dMpc: number): KaleckianDemandCell => {
    const found = demandLossGrid.find((c) => c.deltaLaborSharePp === dPp && c.deltaMpc === dMpc)
    if (!found) {
      throw new Error(`Missing Kaleckian grid cell (${dPp}, ${dMpc})`)
    }
    return found
  }

  const c3 = findCell(-3, 0.5)
  const c5 = findCell(-5, 0.5)
  const c10 = findCell(-10, 0.5)

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    formula: 'ΔC = (MPC_L - MPC_K) × Y × Δs_L',
    demandLossGrid,
    dualTierFiscalShockGrid,
    capexDemandParadox: {
      aiRevHurdleRangeUsdB: [anchors.aiRevHurdleLowUsdB, anchors.aiRevHurdleHighUsdB],
      aiRevHurdlePctGdpRange: [anchors.hurdleLowPctGdp, anchors.hurdleHighPctGdp],
      aiRevHurdlePctCoeRange: [anchors.hurdleLowPctCoe, anchors.hurdleHighPctCoe],
      deltaCAtMinus3PpAnd05MpcUsdB: c3.annualConsumptionChangeUsdB,
      deltaCAtMinus5PpAnd05MpcUsdB: c5.annualConsumptionChangeUsdB,
      deltaCAtMinus10PpAnd05MpcUsdB: c10.annualConsumptionChangeUsdB,
      ratioMinus5PpDeltaCToHurdleLow: c5.ratioVsHurdleLow
    }
  }
}

const buildThreeWindowSeries = (
  byPeriod: ReadonlyMap<string, CapexLaborTrendRow>,
  field: 'coe_pct_gdp' | 'coe_pct_gdi' | 'bls_labor_share_idx',
  scaleToBps: boolean
): readonly LaborShareWindowResult[] => {
  const windows: readonly { id: string; start: string; end: string }[] = [
    { id: 'pre_ai_secular', start: '2000-Q3', end: '2019-Q4' },
    { id: 'pandemic_early_ai', start: '2019-Q4', end: '2024-Q4' },
    { id: 'ai_ramp', start: '2024-Q4', end: '2026-Q3' }
  ]

  return windows.map((w) => {
    const startRow = byPeriod.get(w.start)
    const endRow = byPeriod.get(w.end)
    const startVal = startRow?.[field]
    const endVal = endRow?.[field]
    if (startVal === null || startVal === undefined || endVal === null || endVal === undefined) {
      throw new Error(`Missing "${field}" value for window ${w.start}..${w.end}`)
    }
    const yearsElapsed = (parseQuarterIndex(w.end) - parseQuarterIndex(w.start)) / 4
    const totalChange = (endVal - startVal) * (scaleToBps ? 100 : 1)
    return {
      windowId: w.id,
      startPeriod: w.start,
      endPeriod: w.end,
      yearsElapsed,
      startValue: round(startVal, 3),
      endValue: round(endVal, 3),
      totalChangeBpsOrPts: round(totalChange, scaleToBps ? 1 : 3),
      annualizedBpsOrPtsPerYr: round(totalChange / yearsElapsed, scaleToBps ? 1 : 3)
    }
  })
}

/**
 * Decomposes U.S. labor-share drift across three non-overlapping quarterly windows:
 * 2000-Q3..2019-Q4 (pre-AI secular), 2019-Q4..2024-Q4 (pandemic/early-AI), and 2024-Q4..2026-Q3 (AI ramp).
 */
export const computeLaborShareTrendDecomposition = (
  rows: readonly CapexLaborTrendRow[]
): LaborShareDecompositionReport => {
  const byPeriod = new Map<string, CapexLaborTrendRow>()
  for (const r of rows) {
    byPeriod.set(r.period, r)
  }

  const coePctGdp = buildThreeWindowSeries(byPeriod, 'coe_pct_gdp', true)
  const coePctGdi = buildThreeWindowSeries(byPeriod, 'coe_pct_gdi', true)
  const blsNonfarmIdx = buildThreeWindowSeries(byPeriod, 'bls_labor_share_idx', false)

  const paceRatio = (series: readonly LaborShareWindowResult[]): number => {
    const pre = series[0]?.annualizedBpsOrPtsPerYr ?? 0
    const ramp = series[2]?.annualizedBpsOrPtsPerYr ?? 0
    return pre === 0 ? 0 : round(Math.abs(ramp / pre), 2)
  }

  return {
    coePctGdp,
    coePctGdi,
    blsNonfarmIdx,
    aiRampVsPre2019PaceRatioCoeGdp: paceRatio(coePctGdp),
    aiRampVsPre2019PaceRatioCoeGdi: paceRatio(coePctGdi),
    aiRampVsPre2019PaceRatioBlsIdx: paceRatio(blsNonfarmIdx)
  }
}

export const analyzeAutomationDemand = (dbPath: string): AutomationDemandReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }

  const db = new Database(dbPath, { readonly: true })
  try {
    const scorecardRows = db.query('SELECT * FROM v_automation_demand_signals').all() as DemandSignalRow[]
    const capexLaborRows = db
      .query(
        'SELECT period, gdp_usd_b, gdi_usd_b, coe_usd_b, ict_pct_gdp, computers_plus_dc_pct_gdp, coe_pct_gdp, coe_pct_gdi, bls_labor_share_idx FROM v_macro_capex_and_labor_share ORDER BY period ASC'
      )
      .all() as CapexLaborTrendRow[]
    const placeholders = HYPERSCALER_ORG_IDS.map(() => '?').join(', ')
    const debtRows = db
      .query(
        `SELECT org_id, ttm_capex_usd_b, ttm_ocf_usd_b, ttm_fcf_usd_b, ttm_da_usd_b, ttm_ebitda_usd_b, latest_q_annualized_capex_usd_b FROM v_macro_debt_reconsolidation WHERE org_id IN (${placeholders}) ORDER BY org_id ASC`
      )
      .all(...HYPERSCALER_ORG_IDS) as HyperscalerFlowRow[]
    const rctContext = db
      .query(
        'SELECT study_id, title, field_id, sample_size_n, measured_effect_pct, perceived_effect_pct, source_id FROM real_world_rcts ORDER BY published_at ASC, study_id ASC'
      )
      .all() as RctContextRow[]
    const forecastsRow = db.query('SELECT COUNT(*) AS n FROM forecasts').get() as { n: number } | null
    const forecastsCount = forecastsRow?.n ?? 0

    const q3Row = capexLaborRows.find((r) => r.period === '2026-Q3')
    if (
      !q3Row ||
      q3Row.gdp_usd_b === null ||
      q3Row.gdi_usd_b === null ||
      q3Row.coe_usd_b === null ||
      q3Row.coe_pct_gdp === null ||
      q3Row.coe_pct_gdi === null ||
      q3Row.ict_pct_gdp === null ||
      q3Row.computers_plus_dc_pct_gdp === null ||
      q3Row.bls_labor_share_idx === null
    ) {
      throw new Error('Missing required 2026-Q3 anchors in v_macro_capex_and_labor_share')
    }

    const sumField = (key: keyof Omit<HyperscalerFlowRow, 'org_id'>): number =>
      round(
        debtRows.reduce((acc, r) => acc + (r[key] ?? 0), 0),
        3
      )

    const h5TtmCapex = sumField('ttm_capex_usd_b')
    const h5TtmOcf = sumField('ttm_ocf_usd_b')
    const h5TtmFcf = sumField('ttm_fcf_usd_b')
    const h5TtmDa = sumField('ttm_da_usd_b')
    const h5QAnnCapex = sumField('latest_q_annualized_capex_usd_b')

    const hurdleLow = round(h5TtmCapex / 0.7, 2)
    const hurdleHigh = round(h5QAnnCapex / 0.5, 2)
    const hurdleMid = round((hurdleLow + hurdleHigh) / 2, 2)

    const anchors: CapexDemandAnchors = {
      gdpUsdB: round(q3Row.gdp_usd_b, 3),
      gdiUsdB: round(q3Row.gdi_usd_b, 3),
      coeUsdB: round(q3Row.coe_usd_b, 3),
      coePctGdp: round(q3Row.coe_pct_gdp, 3),
      coePctGdi: round(q3Row.coe_pct_gdi, 3),
      ictPctGdp: round(q3Row.ict_pct_gdp, 3),
      computersPlusDcPctGdp: round(q3Row.computers_plus_dc_pct_gdp, 3),
      blsLaborShareIdx: round(q3Row.bls_labor_share_idx, 3),
      fiveHyperscalerTtmCapexUsdB: h5TtmCapex,
      fiveHyperscalerTtmOcfUsdB: h5TtmOcf,
      fiveHyperscalerTtmFcfUsdB: h5TtmFcf,
      fiveHyperscalerTtmDaUsdB: h5TtmDa,
      fiveHyperscalerQAnnCapexUsdB: h5QAnnCapex,
      aiRevHurdleLowUsdB: hurdleLow,
      aiRevHurdleHighUsdB: hurdleHigh,
      aiRevHurdleMidUsdB: hurdleMid,
      hurdleLowPctGdp: round((hurdleLow / q3Row.gdp_usd_b) * 100, 2),
      hurdleHighPctGdp: round((hurdleHigh / q3Row.gdp_usd_b) * 100, 2),
      hurdleLowPctCoe: round((hurdleLow / q3Row.coe_usd_b) * 100, 2),
      hurdleHighPctCoe: round((hurdleHigh / q3Row.coe_usd_b) * 100, 2),
      ttmCapexPctCoe: round((h5TtmCapex / q3Row.coe_usd_b) * 100, 3),
      qAnnCapexPctCoe: round((h5QAnnCapex / q3Row.coe_usd_b) * 100, 3),
      ttmCapexPctGdp: round((h5TtmCapex / q3Row.gdp_usd_b) * 100, 3)
    }

    const panelCounts: Record<string, number> = {}
    const alignmentCounts: Record<string, number> = {}
    let nullValueCount = 0
    for (const row of scorecardRows) {
      panelCounts[row.panel_dimension] = (panelCounts[row.panel_dimension] ?? 0) + 1
      alignmentCounts[row.current_signal_alignment] = (alignmentCounts[row.current_signal_alignment] ?? 0) + 1
      if (row.baseline_value === null || row.latest_value === null || row.delta_value === null) {
        nullValueCount += 1
      }
    }

    return {
      generatedAt: new Date().toISOString(),
      stepId: 'P4.23',
      academicDisclaimer: ACADEMIC_DISCLAIMER_DEMAND,
      overallVerdict:
        'Pre-Equilibrium Jagged Transition — Compute-Jevons Active, Labor Reallocation Mixed, Aggregate-Demand Collapse Unconfirmed',
      evidenceBoundaries: {
        sqliteEmpiricalTier: 'E1_DISCLOSED_EXACT',
        structuralModelTier: 'E5_STRUCTURAL_ESTIMATE',
        forecastsCount,
        subjectiveBrierProbabilitiesAssigned: false,
        note: 'All historical time series & corporate filings are E1_DISCLOSED_EXACT; CES/Jevons/Kaleckian matrices & sector elasticities are E5_STRUCTURAL_ESTIMATE sensitivity sweeps. Zero Brier odds assigned until P4.32.'
      },
      anchors,
      laborShareDecomposition: computeLaborShareTrendDecomposition(capexLaborRows),
      equilibrium1AcemogluRestrepo: computeAcemogluRestrepoTaskModel(),
      equilibrium2TwoElasticityJevons: computeTwoElasticityJevonsModel(),
      equilibrium3KaleckianFiscalParadox: computeKaleckianDemandAndFiscalShock(anchors),
      scorecard: {
        totalIndicators: scorecardRows.length,
        nullValueCount,
        panelCounts,
        alignmentCounts,
        rows: scorecardRows
      },
      rctContext
    }
  } finally {
    db.close()
  }
}
