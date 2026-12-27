import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export const REQUIRED_ASYMMETRY_ROLES = [
  'offense_capability',
  'defense_capability',
  'enterprise_baseline_latency',
  'dual_use_asymmetry',
  'insurability_and_governance'
] as const

export const OPEN_WEIGHT_EXPLOITBENCH_MODELS = ['moonshot-ai/kimi-k2.6', 'zhipu-ai/glm-5.1'] as const

export const P215_PROLIFERATION_PRIORS = {
  lag1MonthsRange: [4.3, 8.0] as readonly [number, number],
  lag2MonthsRange: [9.3, 14.7] as readonly [number, number],
  note: 'Audited P2.15 Lag 1 closed-to-open-weight frontier gap and Lag 2 local consumer-hardware gap.'
} as const

export interface SecurityAuditViewRow {
  readonly audit_id: string
  readonly security_domain: string
  readonly asymmetry_role: string | null
  readonly evaluator_name: string
  readonly evaluator_org_id: string | null
  readonly evaluator_org_name: string | null
  readonly target_system: string
  readonly target_model_id: string | null
  readonly evaluated_at: string
  readonly eval_framework: string
  readonly threat_vector_summary: string
  readonly empirical_metric_name: string
  readonly empirical_metric_value: number | null
  readonly empirical_metric_unit: string | null
  readonly baseline_metric_value: number | null
  readonly baseline_metric_unit: string | null
  readonly computed_ratio_to_baseline: number | null
  readonly computed_delta_vs_baseline: number | null
  readonly baseline_comparison_notes: string
  readonly defensive_countermeasure_maturity: string
  readonly real_world_incident_confirmed: number
  readonly evidence_tier: string
  readonly regulatory_capture_or_hype_notes: string | null
  readonly counter_evidence_summary: string | null
  readonly linked_blocker_ids: string
  readonly source_id: string
  readonly primary_source_url: string
  readonly primary_source_sha256: string | null
  readonly independent_source_id: string | null
  readonly independent_source_url: string | null
  readonly independent_source_sha256: string | null
}

export interface CyberEvalRow {
  readonly benchmark_id: string
  readonly benchmark_version: string
  readonly model_id: string
  readonly score: number
  readonly harness_name: string
  readonly elicitation_mode: string
  readonly source_type: string
  readonly observed_at: string
  readonly source_id: string
}

export interface CyberFieldRow {
  readonly id: string
  readonly name: string
  readonly formalization_score_1_5: number
  readonly rlvr_verifiability_score_1_5: number
  readonly wet_lab_physical_dependency_1_5: number
}

export interface CyberRctRow {
  readonly study_id: string
  readonly title: string
  readonly study_type: string
  readonly study_design: string | null
  readonly control_baseline: string | null
  readonly outcome_metric: string | null
  readonly tool_or_model_evaluated: string | null
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly ci_low: number | null
  readonly ci_high: number | null
  readonly ci_crosses_zero: number | null
  readonly evidence_tier: string | null
  readonly published_at: string
  readonly source_id: string
}

export interface CyberPolicyRow {
  readonly event_id: string
  readonly date: string
  readonly country_iso2: string
  readonly jurisdiction: string
  readonly category: string
  readonly impact_direction: string
  readonly docket_or_statute_id: string | null
  readonly legal_posture: string | null
  readonly friction_domain: string | null
  readonly evidence_tier: string | null
  readonly summary: string
  readonly source_id: string
}

export interface RoleStratifiedSummary {
  readonly asymmetryRole: string
  readonly rowCount: number
  readonly realWorldIncidentCount: number
  readonly shaVerifiedPrimaryCount: number
  readonly nullShaPrimaryCount: number
  readonly distinctUnits: readonly string[]
  readonly byMaturity: Readonly<Record<string, number>>
  readonly byEvidenceTier: Readonly<Record<string, number>>
  readonly aggregationPolicyNote: string
}

export interface ThreeClockComparison {
  readonly auditId: string
  readonly metricName: string
  readonly empiricalValue: number
  readonly baselineValue: number
  readonly unit: string
  readonly ratioToBaseline: number | null
  readonly deltaVsBaseline: number | null
}

export interface ThreeClockSummary {
  readonly discoveryExploitClockIds: readonly string[]
  readonly automatedPatchingClockIds: readonly string[]
  readonly enterpriseDeploymentLatencyIds: readonly string[]
  readonly sameUnitTimeComparisons: readonly ThreeClockComparison[]
  readonly crossUnitSuppressedCount: number
  readonly zeroDenominatorCount: number
  readonly methodologyNote: string
}

export interface BenchmarkSeriesSummary {
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly rowCount: number
  readonly minScore: number | null
  readonly maxScore: number | null
  readonly earliestDate: string | null
  readonly latestDate: string | null
  readonly leaderModelId: string | null
  readonly openWeightRows: readonly {
    readonly modelId: string
    readonly score: number
    readonly observedAt: string
  }[]
}

export interface CapabilityVelocityPanel {
  readonly fieldProfile: CyberFieldRow | null
  readonly benchmarkSeries: readonly BenchmarkSeriesSummary[]
  readonly cybenchUnguidedGainPp: number | null
  readonly proliferationPriors: typeof P215_PROLIFERATION_PRIORS
  readonly caveatNote: string
}

export interface HypothesisTestSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly supportingPolicyIds: readonly string[]
  readonly disconfirmingPolicyIds: readonly string[]
  readonly synthesisNote: string
}

export interface CyberAsymmetryReport {
  readonly stepId: 'P4.26'
  readonly securityDomainFilter: 'cyber_offense_defense'
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalCyberAudits: number
    readonly otherDomainAudits: number
    readonly rolesCovered: readonly string[]
    readonly shaVerifiedPrimarySources: number
    readonly nullShaPrimarySources: number
    readonly realWorldIncidentsConfirmed: number
    readonly cyberRctCount: number
    readonly liabilityLawPolicyCount: number
  }
  readonly byAsymmetryRole: readonly RoleStratifiedSummary[]
  readonly capabilityVelocity: CapabilityVelocityPanel
  readonly threeClock: ThreeClockSummary
  readonly ecologicalCyberRcts: {
    readonly count: number
    readonly controlledCount: number
    readonly observationalCount: number
    readonly studies: readonly CyberRctRow[]
  }
  readonly liabilityPolicyTimeline: {
    readonly count: number
    readonly byFrictionDomain: Readonly<Record<string, number>>
    readonly byImpactDirection: Readonly<Record<string, number>>
    readonly events: readonly CyberPolicyRow[]
  }
  readonly hypothesisTests: readonly HypothesisTestSummary[]
}

const isTimeComparableUnit = (unit: string | null): boolean => {
  if (!unit) return false
  const norm = unit.toLowerCase()
  return (
    norm === 'days' ||
    norm === 'day' ||
    norm === 'median_days' ||
    norm === 'hours' ||
    norm === 'hour' ||
    norm === 'minutes' ||
    norm === 'minute'
  )
}

export const computeSafeRatio = (
  empirical: number | null,
  baseline: number | null,
  empUnit: string | null,
  baseUnit: string | null
): number | null => {
  if (empirical === null || baseline === null || baseline === 0) return null
  if (!empUnit || !baseUnit || empUnit !== baseUnit) return null
  const raw = empirical / baseline
  return Number.isFinite(raw) ? Math.round(raw * 10000) / 10000 : null
}

export const computeSafeDelta = (
  empirical: number | null,
  baseline: number | null,
  empUnit: string | null,
  baseUnit: string | null
): number | null => {
  if (empirical === null || baseline === null) return null
  if (!empUnit || !baseUnit || empUnit !== baseUnit) return null
  const raw = empirical - baseline
  return Number.isFinite(raw) ? Math.round(raw * 10000) / 10000 : null
}

export const summarizeByAsymmetryRole = (rows: readonly SecurityAuditViewRow[]): RoleStratifiedSummary[] => {
  const grouped = new Map<string, SecurityAuditViewRow[]>()
  for (const row of rows) {
    const key = row.asymmetry_role ?? 'unassigned'
    const bucket = grouped.get(key)
    if (bucket) bucket.push(row)
    else grouped.set(key, [row])
  }

  const orderedKeys = [
    ...REQUIRED_ASYMMETRY_ROLES.filter((k) => grouped.has(k)),
    ...[...grouped.keys()].filter((k) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(k)).sort()
  ]

  return orderedKeys.map((role) => {
    const bucket = grouped.get(role) ?? []
    const byMaturity: Record<string, number> = {}
    const byEvidenceTier: Record<string, number> = {}
    const units = new Set<string>()
    let incidents = 0
    let shaVerified = 0
    let shaNull = 0

    for (const r of bucket) {
      byMaturity[r.defensive_countermeasure_maturity] = (byMaturity[r.defensive_countermeasure_maturity] ?? 0) + 1
      byEvidenceTier[r.evidence_tier] = (byEvidenceTier[r.evidence_tier] ?? 0) + 1
      if (r.empirical_metric_unit) units.add(r.empirical_metric_unit)
      if (r.real_world_incident_confirmed === 1) incidents += 1
      if (r.primary_source_sha256) shaVerified += 1
      else shaNull += 1
    }

    return {
      asymmetryRole: role,
      rowCount: bucket.length,
      realWorldIncidentCount: incidents,
      shaVerifiedPrimaryCount: shaVerified,
      nullShaPrimaryCount: shaNull,
      distinctUnits: [...units].sort(),
      byMaturity,
      byEvidenceTier,
      aggregationPolicyNote: 'Stratified counts only; zero cross-unit averaging across %, days, USD, or counts.'
    }
  })
}

export const buildCapabilityVelocityPanel = (
  evalRows: readonly CyberEvalRow[],
  fieldRow: CyberFieldRow | null
): CapabilityVelocityPanel => {
  const openSet = new Set<string>(OPEN_WEIGHT_EXPLOITBENCH_MODELS)
  const grouped = new Map<string, CyberEvalRow[]>()
  for (const row of evalRows) {
    const key = `${row.benchmark_id}::${row.benchmark_version}`
    const bucket = grouped.get(key)
    if (bucket) bucket.push(row)
    else grouped.set(key, [row])
  }

  const benchmarkSeries: BenchmarkSeriesSummary[] = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, bucket]) => {
      const first = bucket[0]
      const scores = bucket.map((r) => r.score)
      const dates = bucket.map((r) => r.observed_at).sort()
      const leader = [...bucket].sort((a, b) => b.score - a.score)[0]
      const openWeightRows = bucket
        .filter((r) => openSet.has(r.model_id))
        .sort((a, b) => b.score - a.score)
        .map((r) => ({ modelId: r.model_id, score: r.score, observedAt: r.observed_at }))
      return {
        benchmarkId: first?.benchmark_id ?? '',
        benchmarkVersion: first?.benchmark_version ?? '',
        rowCount: bucket.length,
        minScore: scores.length > 0 ? Math.min(...scores) : null,
        maxScore: scores.length > 0 ? Math.max(...scores) : null,
        earliestDate: dates[0] ?? null,
        latestDate: dates[dates.length - 1] ?? null,
        leaderModelId: leader?.model_id ?? null,
        openWeightRows
      }
    })

  const cybenchUnguided = grouped.get('bench/cybench::unguided') ?? []
  const sonnet35 = cybenchUnguided.find((r) => r.model_id === 'anthropic/claude-3.5-sonnet-2024-06')
  const opus46 = cybenchUnguided.find((r) => r.model_id === 'anthropic/claude-opus-4.6')
  const cybenchUnguidedGainPp = sonnet35 && opus46 ? Math.round((opus46.score - sonnet35.score) * 100) / 100 : null

  return {
    fieldProfile: fieldRow,
    benchmarkSeries,
    cybenchUnguidedGainPp,
    proliferationPriors: P215_PROLIFERATION_PRIORS,
    caveatNote:
      'Cybench unguided (19 rows) and Cybench v1 Inspect AI (8 rows) are separated strictly by benchmark_version. CTF sandbox solve rates do not map linearly onto real-world enterprise multi-step intrusion success.'
  }
}

export const buildThreeClockSummary = (rows: readonly SecurityAuditViewRow[]): ThreeClockSummary => {
  const discoveryExploitClockIds: string[] = []
  const automatedPatchingClockIds: string[] = []
  const enterpriseDeploymentLatencyIds: string[] = []
  const sameUnitTimeComparisons: ThreeClockComparison[] = []
  let crossUnitSuppressedCount = 0
  let zeroDenominatorCount = 0

  for (const row of rows) {
    if (row.asymmetry_role === 'offense_capability') {
      discoveryExploitClockIds.push(row.audit_id)
    } else if (row.asymmetry_role === 'defense_capability') {
      automatedPatchingClockIds.push(row.audit_id)
    } else if (row.asymmetry_role === 'enterprise_baseline_latency') {
      enterpriseDeploymentLatencyIds.push(row.audit_id)
    }

    if (row.empirical_metric_value !== null && row.baseline_metric_value !== null) {
      if (row.baseline_metric_value === 0) {
        zeroDenominatorCount += 1
      } else if (row.empirical_metric_unit !== row.baseline_metric_unit) {
        crossUnitSuppressedCount += 1
      } else if (isTimeComparableUnit(row.empirical_metric_unit)) {
        sameUnitTimeComparisons.push({
          auditId: row.audit_id,
          metricName: row.empirical_metric_name,
          empiricalValue: row.empirical_metric_value,
          baselineValue: row.baseline_metric_value,
          unit: row.empirical_metric_unit ?? 'unknown',
          ratioToBaseline: computeSafeRatio(
            row.empirical_metric_value,
            row.baseline_metric_value,
            row.empirical_metric_unit,
            row.baseline_metric_unit
          ),
          deltaVsBaseline: computeSafeDelta(
            row.empirical_metric_value,
            row.baseline_metric_value,
            row.empirical_metric_unit,
            row.baseline_metric_unit
          )
        })
      }
    }
  }

  return {
    discoveryExploitClockIds,
    automatedPatchingClockIds,
    enterpriseDeploymentLatencyIds,
    sameUnitTimeComparisons,
    crossUnitSuppressedCount,
    zeroDenominatorCount,
    methodologyNote:
      'Clock 1 (automated discovery/exploit synthesis) and Clock 2 (automated patch generation/verification) run in minutes-to-hours; Clock 3 (enterprise/OT patch deployment) runs in weeks-to-months. Ratios are emitted strictly for matched time units.'
  }
}

export const assessInsurabilityAndFreezeTests = (
  rows: readonly SecurityAuditViewRow[],
  policyRows: readonly CyberPolicyRow[]
): HypothesisTestSummary[] => {
  const byId = new Set(rows.map((r) => r.audit_id))
  const pickAudits = (ids: readonly string[]): string[] => ids.filter((id) => byId.has(id))
  const policyByFriction = (domain: string, direction?: string): string[] =>
    policyRows
      .filter((p) => p.friction_domain === domain && (direction === undefined || p.impact_direction === direction))
      .map((p) => p.event_id)

  return [
    {
      hypothesisId: 'hyp-cyber-insurability-break',
      label: 'Hypothesis 1: Autonomous Cyber Offense Breaks Commercial Cyber-Insurability',
      verdict: 'bifurcated_not_collapsed',
      supportingAuditIds: pickAudits([
        'cyber-insure-lloyds-y5381-war-exclusion',
        'cyber-latency-verizon-dbir-kev-remediation',
        'cyber-latency-mandiant-mtrends-tte',
        'cyber-offense-cybench-unguided-surge'
      ]),
      disconfirmingAuditIds: pickAudits([
        'cyber-insure-marsh-gimi-rate-softening',
        'cyber-insure-munichre-market-growth',
        'cyber-insure-coalition-ransom-refusal',
        'cyber-defense-darpa-aixcc-finals-patching'
      ]),
      supportingPolicyIds: policyByFriction('cyber_insurability_liability', 'constraining'),
      disconfirmingPolicyIds: policyByFriction('cyber_insurability_liability', 'accelerating'),
      synthesisNote:
        "Commercial attritional cyber insurance remains solvent and soft in 2025-2026 (falling rates, expanding premiums, higher ransom refusal), while systemic state-backed catastrophe risk is carved out via Lloyd's Y5381/LMA war exclusions onto balance sheets and sovereigns."
    },
    {
      hypothesisId: 'hyp-emergency-regulatory-freeze',
      label: 'Hypothesis 2: Autonomous Cyber Offense Triggers Statutory Emergency Model Freezes',
      verdict: 'disclosure_and_access_gating_not_statutory_freeze',
      supportingAuditIds: pickAudits([
        'cyber-gov-sec-8k-disclosure-rule',
        'cyber-gov-voluntary-trusted-access-gates',
        'cyber-dual-use-p215-proliferation-lag'
      ]),
      disconfirmingAuditIds: pickAudits([
        'cyber-dual-use-exploitbench-open-weights',
        'cyber-defense-mistral-5-nano-open-defense',
        'cyber-defense-openai-tac-daybreak',
        'cyber-defense-google-codemender-oss-fuzz'
      ]),
      supportingPolicyIds: policyByFriction('cyber_regulation_critical_infra', 'constraining'),
      disconfirmingPolicyIds: policyByFriction('cyber_regulation_critical_infra', 'mixed'),
      synthesisNote:
        'Governments imposed mandatory incident-reporting and product-vulnerability statutes (SEC 8-K, NIS2, DORA, CRA, CIRCIA), while frontier labs self-gated top cyber weights (Project Glasswing, TAC/Daybreak). Zero general statutory moratorium on frontier training or release exists as of Dec 2026, and 4.3-14.7 mo open-weight diffusion limits unilateral closed-lab gating.'
    }
  ]
}

export const assertFiniteJson = (value: unknown, path = '$'): void => {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new Error(`Non-finite numeric value at ${path}: ${String(value)}`)
    }
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertFiniteJson(value[i], `${path}[${i}]`)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      assertFiniteJson(v, `${path}.${k}`)
    }
  }
}

export const analyzeCyberAsymmetry = (dbPath: string): CyberAsymmetryReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const cyberRows = db
      .query<SecurityAuditViewRow, []>(
        `SELECT * FROM v_security_threat_audits WHERE security_domain = 'cyber_offense_defense' ORDER BY asymmetry_role ASC, evaluated_at DESC, audit_id ASC`
      )
      .all()
    const otherRow = db
      .query<{ cnt: number }, []>(
        `SELECT COUNT(*) AS cnt FROM v_security_threat_audits WHERE security_domain != 'cyber_offense_defense'`
      )
      .get()
    const evalRows = db
      .query<CyberEvalRow, []>(
        `SELECT benchmark_id, benchmark_version, model_id, score, harness_name, elicitation_mode, source_type, observed_at, source_id
         FROM evals
         WHERE benchmark_id IN ('bench/cybench', 'bench/exploitbench')
         ORDER BY benchmark_id ASC, benchmark_version ASC, score DESC, model_id ASC`
      )
      .all()
    const fieldRow = db
      .query<CyberFieldRow, []>(
        `SELECT id, name, formalization_score_1_5, rlvr_verifiability_score_1_5, wet_lab_physical_dependency_1_5
         FROM fields WHERE id = 'field/cybersecurity'`
      )
      .get()
    const rctRows = db
      .query<CyberRctRow, []>(
        `SELECT study_id, title, study_type, study_design, control_baseline, outcome_metric, tool_or_model_evaluated,
                sample_size_n, measured_effect_pct, ci_low, ci_high, ci_crosses_zero, evidence_tier, published_at, source_id
         FROM v_ecological_ground_truth
         WHERE domain_pillar = 'cybersecurity'
         ORDER BY published_at ASC, study_id ASC`
      )
      .all()
    const policyRows = db
      .query<CyberPolicyRow, []>(
        `SELECT event_id, date, country_iso2, jurisdiction, category, impact_direction, docket_or_statute_id,
                legal_posture, friction_domain, evidence_tier, summary, source_id
         FROM policy_social_events
         WHERE category = 'liability_law'
           AND friction_domain IN ('cyber_insurability_liability', 'cyber_regulation_critical_infra')
         ORDER BY date ASC, event_id ASC`
      )
      .all()

    const byAsymmetryRole = summarizeByAsymmetryRole(cyberRows)
    const byFrictionDomain: Record<string, number> = {}
    const byImpactDirection: Record<string, number> = {}
    for (const p of policyRows) {
      const f = p.friction_domain ?? 'null'
      byFrictionDomain[f] = (byFrictionDomain[f] ?? 0) + 1
      byImpactDirection[p.impact_direction] = (byImpactDirection[p.impact_direction] ?? 0) + 1
    }

    const report: CyberAsymmetryReport = {
      stepId: 'P4.26',
      securityDomainFilter: 'cyber_offense_defense',
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, percentage points, days, USD, CVE counts, or insurance rate changes. Stratify strictly by asymmetry_role, empirical_metric_unit, and countermeasure maturity.',
      totals: {
        totalCyberAudits: cyberRows.length,
        otherDomainAudits: otherRow?.cnt ?? 0,
        rolesCovered: byAsymmetryRole.map((r) => r.asymmetryRole),
        shaVerifiedPrimarySources: cyberRows.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimarySources: cyberRows.filter((r) => r.primary_source_sha256 === null).length,
        realWorldIncidentsConfirmed: cyberRows.filter((r) => r.real_world_incident_confirmed === 1).length,
        cyberRctCount: rctRows.length,
        liabilityLawPolicyCount: policyRows.length
      },
      byAsymmetryRole,
      capabilityVelocity: buildCapabilityVelocityPanel(evalRows, fieldRow ?? null),
      threeClock: buildThreeClockSummary(cyberRows),
      ecologicalCyberRcts: {
        count: rctRows.length,
        controlledCount: rctRows.filter((r) => r.control_baseline !== 'observational_no_control').length,
        observationalCount: rctRows.filter((r) => r.control_baseline === 'observational_no_control').length,
        studies: rctRows
      },
      liabilityPolicyTimeline: {
        count: policyRows.length,
        byFrictionDomain,
        byImpactDirection,
        events: policyRows
      },
      hypothesisTests: assessInsurabilityAndFreezeTests(cyberRows, policyRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
