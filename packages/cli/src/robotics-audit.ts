import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export const ROBOTICS_LAYER6_NODE_IDS = [
  'dexterous-tactile-hands',
  'ndfeb-rare-earth-magnets',
  'precision-robot-actuators'
] as const

export interface RoboticsPlatformAuditRow {
  readonly id: string
  readonly org_id: string
  readonly org_name: string
  readonly org_country: string
  readonly name: string
  readonly form_factor: string
  readonly status: string
  readonly payload_kg: number | null
  readonly dof_total: number | null
  readonly hand_dof_per_hand: number | null
  readonly battery_runtime_hours: number | null
  readonly est_bom_usd: number | null
  readonly target_asp_usd: number | null
  readonly claimed_annual_production_units: number | null
  readonly verified_annual_shipments_units: number | null
  readonly verified_shipments_period: string | null
  readonly claimed_to_verified_ratio: number | null
  readonly claim_count: number
  readonly resolved_claim_count: number
  readonly verified_claim_count: number
  readonly falsified_or_inflated_count: number
  readonly embodied_model_count: number
  readonly source_count: number
  readonly embodied_ai_stack: string
}

export interface Ring2bClaimRow {
  readonly claim_id: string
  readonly issuer_org_id: string
  readonly issuer_org_name: string
  readonly published_at: string
  readonly claim_type: string
  readonly audit_dimension: string | null
  readonly target_date: string | null
  readonly self_reported_value: number | null
  readonly independent_value: number | null
  readonly hype_delta: number | null
  readonly metric_unit: string | null
  readonly verification_status: string
  readonly is_resolved: number
  readonly evidence_tier: string | null
  readonly primary_source_sha256: string | null
  readonly independent_source_id: string | null
}

export interface Layer6SpofAuditRow {
  readonly id: string
  readonly name: string
  readonly top_country_concentration_pct: number
  readonly lead_time_years_low: number | null
  readonly lead_time_to_diversify_years: number
  readonly lead_time_years_high: number | null
  readonly halt_months_low: number | null
  readonly estimated_global_halt_months_if_failed: number | null
  readonly halt_months_high: number | null
  readonly audited_flag: number
  readonly last_audited_at: string | null
  readonly primary_source_count: number
  readonly site_count: number
  readonly sub_tier_count: number
  readonly annual_capacity_ceiling: string | null
}

export interface BomEnvelopeBand {
  readonly envelope: 'low' | 'mid' | 'high'
  readonly ndfebKgPerUnit: number
  readonly ndfebMetricTonsPerYear: number
  readonly actuatorsPerUnit: number
  readonly actuatorsMillionsPerYear: number
  readonly actuatorMultipleVsGlobalIndustrial: number
}

export interface OptimusBomEnvelopes {
  readonly weeklyTargetUnits: number
  readonly annualTargetUnits: number
  readonly ifr2025GlobalIndustrialUnits: number
  readonly q32026CumulativeHumanoidsUnits: number
  readonly ratioVsIfr2025GlobalIndustrial: number
  readonly ratioVsQ32026CumulativeHumanoids: number
  readonly ifr2025AssumedAxesPerIndustrialRobot: number
  readonly ifr2025ImpliedIndustrialActuatorsMillions: number
  readonly optimusHandDofsPerHand: number
  readonly handDofsPerUnit: number
  readonly handDofsMillionsPerYear: number
  readonly bands: readonly BomEnvelopeBand[]
}

export interface RoboticsHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface RoboticsScalingAuditReport {
  readonly stepId: 'P5.03'
  readonly academicDisclaimer: string
  readonly platforms: readonly RoboticsPlatformAuditRow[]
  readonly platformSummary: {
    readonly totalPlatforms: number
    readonly humanoidPlatforms: number
    readonly industrialOrAmrControls: number
  }
  readonly ring2bClaimLedger: {
    readonly totalClaims: number
    readonly legacyPendingAnchorCount: number
    readonly newAppendedClaimsCount: number
    readonly resolvedClaims: number
    readonly pooledHypeDeltaGrandMean: null
    readonly antiPoolingPolicy: string
    readonly byStatus: Readonly<Record<string, number>>
    readonly byOrg: Readonly<Record<string, number>>
    readonly shaVerifiedPrimaryClaims: number
    readonly rows: readonly Ring2bClaimRow[]
  }
  readonly optimusBomEnvelopes: OptimusBomEnvelopes
  readonly spofLayer6Audit: {
    readonly totalDagNodes: number
    readonly auditedDagNodes: number
    readonly layer6AuditedCount: number
    readonly all19NodesAudited: boolean
    readonly nodes: readonly Layer6SpofAuditRow[]
  }
  readonly hypotheses: readonly RoboticsHypothesisCheck[]
}

const round2 = (n: number): number => Math.round(n * 100) / 100

/**
 * Pure parametric BOM demand envelope calculator for humanoid manufacturing scale.
 * Compares annualized Optimus target against IFR 2025 industrial installations and cumulative humanoid stock.
 */
export const computeOptimusBomEnvelopes = (
  annualTargetUnits: number,
  ifr2025GlobalIndustrialUnits: number,
  q32026CumulativeHumanoidsUnits: number,
  optimusHandDofsPerHand = 22
): OptimusBomEnvelopes => {
  if (annualTargetUnits <= 0 || ifr2025GlobalIndustrialUnits <= 0 || q32026CumulativeHumanoidsUnits <= 0) {
    throw new Error('computeOptimusBomEnvelopes inputs must all be strictly positive finite numbers')
  }
  const assumedAxes = 6
  const ifrActuatorsMillions = (ifr2025GlobalIndustrialUnits * assumedAxes) / 1_000_000
  const specs: readonly {
    readonly env: 'low' | 'mid' | 'high'
    readonly ndfebKg: number
    readonly actuators: number
  }[] = [
    { env: 'low', ndfebKg: 2.0, actuators: 28 },
    { env: 'mid', ndfebKg: 3.0, actuators: 40 },
    { env: 'high', ndfebKg: 4.0, actuators: 50 }
  ]
  const bands: BomEnvelopeBand[] = specs.map((s) => {
    const actuatorsM = (annualTargetUnits * s.actuators) / 1_000_000
    return {
      envelope: s.env,
      ndfebKgPerUnit: s.ndfebKg,
      ndfebMetricTonsPerYear: round2((annualTargetUnits * s.ndfebKg) / 1000),
      actuatorsPerUnit: s.actuators,
      actuatorsMillionsPerYear: round2(actuatorsM),
      actuatorMultipleVsGlobalIndustrial: round2(actuatorsM / ifrActuatorsMillions)
    }
  })

  const handDofsPerUnit = optimusHandDofsPerHand * 2
  return {
    weeklyTargetUnits: Math.round(annualTargetUnits / 52),
    annualTargetUnits,
    ifr2025GlobalIndustrialUnits,
    q32026CumulativeHumanoidsUnits,
    ratioVsIfr2025GlobalIndustrial: round2(annualTargetUnits / ifr2025GlobalIndustrialUnits),
    ratioVsQ32026CumulativeHumanoids: round2(annualTargetUnits / q32026CumulativeHumanoidsUnits),
    ifr2025AssumedAxesPerIndustrialRobot: assumedAxes,
    ifr2025ImpliedIndustrialActuatorsMillions: round2(ifrActuatorsMillions),
    optimusHandDofsPerHand,
    handDofsPerUnit,
    handDofsMillionsPerYear: round2((annualTargetUnits * handDofsPerUnit) / 1_000_000),
    bands
  }
}

const countBy = (values: readonly string[]): Readonly<Record<string, number>> => {
  const counts: Record<string, number> = {}
  for (const v of values) {
    counts[v] = (counts[v] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

export const analyzeRoboticsScaling = (dbPath: string): RoboticsScalingAuditReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const platforms = db.query('SELECT * FROM v_robotics_oem_scaling_audit').all() as RoboticsPlatformAuditRow[]

    const claimRows = db
      .query(
        `SELECT
           claim_id, issuer_org_id, issuer_org_name, published_at, claim_type, audit_dimension,
           target_date, self_reported_value, independent_value, hype_delta, metric_unit,
           verification_status, is_resolved, evidence_tier, primary_source_sha256, independent_source_id
         FROM v_claim_audits
         WHERE issuer_org_id NOT IN ('openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai')
         ORDER BY issuer_org_id ASC, published_at ASC, claim_id ASC`
      )
      .all() as Ring2bClaimRow[]

    const ifrGlobalRow = db
      .query(
        `SELECT annual_installations_units
         FROM robotics_deployments
         WHERE country_iso2 = 'GLOBAL'
           AND sector = 'all_industries'
           AND robot_category = 'industrial_all'
           AND period = '2025'
           AND tracker_methodology = 'ifr_industrial_final'
         LIMIT 1`
      )
      .get() as { annual_installations_units: number } | null
    const ifr2025 = ifrGlobalRow?.annual_installations_units ?? 603_307

    const q3CumRow = db
      .query(
        `SELECT operational_stock_units, annual_installations_units
         FROM robotics_deployments
         WHERE country_iso2 = 'GLOBAL'
           AND robot_category = 'humanoid_fullsize'
           AND period = '2026-9M'
           AND tracker_methodology = 'counterpoint_humanoid_all'
         ORDER BY record_id ASC
         LIMIT 1`
      )
      .get() as { operational_stock_units: number | null; annual_installations_units: number | null } | null
    const q3CumHumanoids = q3CumRow?.operational_stock_units ?? q3CumRow?.annual_installations_units ?? 38_000

    const optimus = platforms.find((p) => p.id === 'tesla-optimus-gen3')
    const optimusAnnualTarget = optimus?.claimed_annual_production_units ?? 1_040_000
    const optimusHandDofs = optimus?.hand_dof_per_hand ?? 22
    const optimusBomEnvelopes = computeOptimusBomEnvelopes(
      optimusAnnualTarget,
      ifr2025,
      q3CumHumanoids,
      optimusHandDofs
    )

    const dagTotals = db
      .query('SELECT COUNT(*) AS total, SUM(audited_flag) AS audited FROM v_supply_chokepoints_dag')
      .get() as { total: number; audited: number }
    const layer6Nodes = db
      .query(
        `SELECT
           id, name, top_country_concentration_pct,
           lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high,
           halt_months_low, estimated_global_halt_months_if_failed, halt_months_high,
           audited_flag, last_audited_at, primary_source_count, site_count, sub_tier_count,
           annual_capacity_ceiling
         FROM v_supply_chokepoints_dag
         WHERE id IN ('ndfeb-rare-earth-magnets', 'precision-robot-actuators', 'dexterous-tactile-hands')
         ORDER BY id ASC`
      )
      .all() as Layer6SpofAuditRow[]

    const humanoidPlatforms = platforms.filter((p) => p.form_factor.startsWith('humanoid_')).length
    const legacyCount = claimRows.filter((c) => c.claim_id === 'claim-tesla-optimus-20k-week').length
    const lowBand = optimusBomEnvelopes.bands[0]
    const midBand = optimusBomEnvelopes.bands[1]
    const highBand = optimusBomEnvelopes.bands[2]

    const hypotheses: RoboticsHypothesisCheck[] = [
      {
        id: 'H1',
        title: '20k/week (1.04M/yr) Humanoid Target vs. Near-Term Physical Output Reality',
        verdict: 'supported',
        keyMetrics: [
          `Tesla Optimus target ${optimusBomEnvelopes.annualTargetUnits.toLocaleString('en-US')} units/yr vs. ~1,000 verified 2025 pilot baseline (${optimus?.claimed_to_verified_ratio ?? 1040}x gap)`,
          `Equals ${optimusBomEnvelopes.ratioVsIfr2025GlobalIndustrial}x all IFR 2025 global industrial robot installations (${ifr2025.toLocaleString('en-US')})`,
          `Equals ${optimusBomEnvelopes.ratioVsQ32026CumulativeHumanoids}x cumulative Q3 2026 global humanoid shipments (${q3CumHumanoids.toLocaleString('en-US')})`
        ],
        steelmannedCounterEvidence:
          'Tesla historically missed initial ramp dates (Model 3, Cybertruck) before scaling automotive manufacturing above 1.7M units/yr via vertical integration and gigacasting; long-horizon targets (2028+) need not clear 2026 supply capacity immediately.',
        falsificationTrigger:
          'Falsified if Tesla records >= 250,000 audited commercial Optimus deliveries in a single fiscal year on Form 10-K by 2029-12-31 with multi-shift autonomous uptime.'
      },
      {
        id: 'H2',
        title: 'China NdFeB & Domestic Actuator Supply Chain Advantage vs. Non-China Reshoring',
        verdict: 'mixed_conditional',
        keyMetrics: [
          `NdFeB magnet refining/processing ~90% China concentration; 1.04M/yr humanoids demand ${lowBand?.ndfebMetricTonsPerYear ?? 2080}-${highBand?.ndfebMetricTonsPerYear ?? 4160} t/yr sintered NdFeB`,
          `Precision actuators at 28-50/unit require ${lowBand?.actuatorsMillionsPerYear ?? 29.12}M-${highBand?.actuatorsMillionsPerYear ?? 52}M/yr (${lowBand?.actuatorMultipleVsGlobalIndustrial ?? 8.04}x-${highBand?.actuatorMultipleVsGlobalIndustrial ?? 14.37}x IFR 2025 implied ${optimusBomEnvelopes.ifr2025ImpliedIndustrialActuatorsMillions}M industrial actuators/yr)`,
          'AgiBot (5,168 in 2025, ~12k 9M-2026) and Unitree (4,200 in 2025, ~10k 9M-2026, ~$16k ASP) verified positive controls leverage Chinese supply density'
        ],
        steelmannedCounterEvidence:
          'Chinese actuator scaling cut BOM 50-70% (2024-2026), while non-Chinese NdFeB reshoring (MP Materials Mountain Pass + Independence TX) and grain-boundary-diffusion/heavy-REE-reduced magnet designs reduce long-run single-country vulnerability.',
        falsificationTrigger:
          'Falsified if non-China sintered NdFeB refining/magnet supply exceeds 35% global share and Western OEMs achieve <$25k BOM without Chinese actuator sub-tiers by 2030.'
      },
      {
        id: 'H3',
        title: 'Pragmatic Low-DoF End-Effectors vs. Dexterous Multi-Finger Hand Reliability Wall',
        verdict: 'supported',
        keyMetrics: [
          `Optimus 22-DoF/hand (${optimusBomEnvelopes.handDofsPerUnit}/unit) demands ${optimusBomEnvelopes.handDofsMillionsPerYear}M miniature hand DoFs/yr at 20k/wk`,
          'Agility Digit (2-DoF paddles) secured paid commercial RaaS uptime (GXO) and Nasdaq listing (AGLT) while bypassing finger fragility',
          `Mid-envelope precision actuators (${midBand?.actuatorsMillionsPerYear ?? 41.6}M/yr) and hand assembly represent primary DFM bottlenecks cited across Tesla, Figure 03, and Boston Dynamics`
        ],
        steelmannedCounterEvidence:
          'Figure 03 and Boston Dynamics vertically redesigned industrial hands specifically for high-volume DFM, tactile sensing, and rapid cartridge swaps, showing active engineering progress toward durable multi-finger grippers.',
        falsificationTrigger:
          'Falsified if >= 16-DoF/hand humanoids sustain >1,000 hr mean time between hand failures under industrial 2-shift loads at scale (>50k units/yr) by 2029.'
      }
    ]

    const report: RoboticsScalingAuditReport = {
      stepId: 'P5.03',
      academicDisclaimer:
        'Strictly academic industrial-economics and supply-chain research anchored in public filings (SEC EDGAR, USGS, IEA, IFR, Omdia, Counterpoint). Not investment advice.',
      platforms,
      platformSummary: {
        totalPlatforms: platforms.length,
        humanoidPlatforms,
        industrialOrAmrControls: platforms.length - humanoidPlatforms
      },
      ring2bClaimLedger: {
        totalClaims: claimRows.length,
        legacyPendingAnchorCount: legacyCount,
        newAppendedClaimsCount: claimRows.length - legacyCount,
        resolvedClaims: claimRows.filter((c) => c.is_resolved === 1).length,
        pooledHypeDeltaGrandMean: null,
        antiPoolingPolicy:
          'Never pool heterogeneous hype_delta values across units, time horizons, or claim types into a grand mean.',
        byStatus: countBy(claimRows.map((c) => c.verification_status)),
        byOrg: countBy(claimRows.map((c) => c.issuer_org_id)),
        shaVerifiedPrimaryClaims: claimRows.filter((c) => c.primary_source_sha256 !== null).length,
        rows: claimRows
      },
      optimusBomEnvelopes,
      spofLayer6Audit: {
        totalDagNodes: dagTotals.total,
        auditedDagNodes: dagTotals.audited,
        layer6AuditedCount: layer6Nodes.filter((n) => n.audited_flag === 1).length,
        all19NodesAudited: dagTotals.total === 19 && dagTotals.audited === 19,
        nodes: layer6Nodes
      },
      hypotheses
    }

    const serialized = JSON.stringify(report)
    if (serialized.includes('NaN') || serialized.includes('Infinity')) {
      throw new Error('Robotics scaling audit report contains non-finite numeric values (NaN/Infinity)')
    }
    return report
  } finally {
    db.close()
  }
}

export const formatRoboticsScalingSummary = (report: RoboticsScalingAuditReport): string => {
  const e = report.optimusBomEnvelopes
  const l = report.ring2bClaimLedger
  const s = report.spofLayer6Audit
  const lines: string[] = [
    '=== Ring 2B P5.03 Humanoid OEM Scaling & Layer-6 SPOF Audit ===',
    `NOTE: ${report.academicDisclaimer}`,
    `Platforms: ${report.platformSummary.totalPlatforms} total (${report.platformSummary.humanoidPlatforms} humanoids + ${report.platformSummary.industrialOrAmrControls} controls) | Ring 2B Claims: ${l.totalClaims} (${l.legacyPendingAnchorCount} legacy + ${l.newAppendedClaimsCount} appended; ${l.resolvedClaims} resolved; ${l.shaVerifiedPrimaryClaims}/${l.totalClaims} SHA-verified)`,
    `SPOF DAG: ${s.auditedDagNodes}/${s.totalDagNodes} audited (Layer 6: ${s.layer6AuditedCount}/3; all19=${s.all19NodesAudited})`,
    `Optimus 20k/wk (${e.annualTargetUnits.toLocaleString('en-US')}/yr): ${e.ratioVsIfr2025GlobalIndustrial}x IFR 2025 (${e.ifr2025GlobalIndustrialUnits.toLocaleString('en-US')}) | ${e.ratioVsQ32026CumulativeHumanoids}x Q3-2026 hum. (${e.q32026CumulativeHumanoidsUnits.toLocaleString('en-US')}) | ${e.handDofsMillionsPerYear}M hand DoFs/yr`
  ]
  for (const b of e.bands) {
    lines.push(
      `  [${b.envelope.toUpperCase()}] NdFeB ${b.ndfebKgPerUnit} kg/u = ${b.ndfebMetricTonsPerYear} t/yr | Actuators ${b.actuatorsPerUnit}/u = ${b.actuatorsMillionsPerYear}M/yr (${b.actuatorMultipleVsGlobalIndustrial}x IFR ${e.ifr2025ImpliedIndustrialActuatorsMillions}M)`
    )
  }
  return lines.join('\n')
}
