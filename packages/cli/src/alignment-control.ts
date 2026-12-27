import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES, type SecurityAuditViewRow } from './cyber-asymmetry.ts'

export const ALIGNMENT_SECURITY_DOMAIN = 'alignment_control_integrity' as const

export const DEFERRED_SECURITY_DOMAINS_AFTER_P430 = [] as const

export const AI_RD_CODING_BENCHMARK_IDS = [
  'bench/re-bench',
  'bench/rsi-bench',
  'bench/paperbench',
  'bench/mle-bench',
  'bench/kernelbench',
  'bench/swe-bench-verified',
  'bench/terminal-bench'
] as const

export interface AlignmentRoleStratifiedSummary {
  readonly asymmetryRole: string
  readonly empiricalMetricUnit: string
  readonly defensiveCountermeasureMaturity: string
  readonly rowCount: number
  readonly realWorldIncidentCount: number
  readonly shaVerifiedPrimaryCount: number
  readonly nullShaPrimaryCount: number
  readonly byEvidenceTier: Readonly<Record<string, number>>
  readonly auditIds: readonly string[]
  readonly aggregationPolicyNote: string
}

export interface AiControlScenarioInput {
  readonly scenarioId: string
  readonly label: string
  readonly horizonSteps: number
  readonly attackRatePerStep: number
  readonly monitorDetectionProb: number
  readonly auditBudgetFraction: number
  readonly deferUsefulnessFactor: number
}

export interface AiControlScenarioResult extends AiControlScenarioInput {
  readonly pNoAttack: number
  readonly pAnyAttack: number
  readonly pCaughtBeforeSuccessPct: number
  readonly pZeroCatastrophePct: number
  readonly effectiveUsefulnessPct: number
  readonly auditBudgetUtilizationPct: number
}

export interface MonitorEvasionInput {
  readonly scenarioId: string
  readonly baseMonitorRecall: number
  readonly cotOpacityFraction: number
  readonly targetMaxMissRate: number
}

export interface MonitorEvasionResult extends MonitorEvasionInput {
  readonly effectiveMonitorRecall: number
  readonly baselineMissRate: number
  readonly degradedMissRate: number
  readonly baselineAuditFractionB0: number
  readonly requiredAuditFractionBStar: number
  readonly auditExpansionMultiplier: number | null
}

export interface MetrHorizonPairRow {
  readonly indexVersion: string
  readonly modelId: string
  readonly p50Minutes: number
  readonly p80Minutes: number
  readonly ratio50To80: number
}

export interface MetrHorizonVersionSummary {
  readonly indexVersion: string
  readonly modelCount: number
  readonly minRatio: number | null
  readonly medianRatio: number | null
  readonly maxRatio: number | null
  readonly topGapModels: readonly MetrHorizonPairRow[]
}

export interface AiRdBenchmarkRollup {
  readonly benchmarkId: string
  readonly benchmarkVersion: string | null
  readonly evalCount: number
  readonly minScore: number | null
  readonly maxScore: number | null
}

export interface RlvrFieldSpectrumSummary {
  readonly totalFields: number
  readonly highRlvr4To5Count: number
  readonly midRlvr3Count: number
  readonly lowRlvr2Count: number
  readonly nonVerifiable1Count: number
  readonly highRlvrFieldIds: readonly string[]
  readonly nonVerifiableFieldIds: readonly string[]
}

export interface DeveloperRctSummaryRow {
  readonly study_id: string
  readonly measured_effect_pct: number | null
  readonly perception_reality_gap_pp: number | null
}

export interface SafetyRspClaimSummaryRow {
  readonly claim_id: string
  readonly issuer_org_id: string
  readonly verification_status: string
  readonly source_id: string
}

export interface AlignmentHypothesisSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly synthesisNote: string
}

export interface AlignmentControlReport {
  readonly stepId: 'P4.30'
  readonly securityDomainFilter: typeof ALIGNMENT_SECURITY_DOMAIN
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalAlignmentAudits: number
    readonly cyberOffenseDefenseCount: number
    readonly agenticPromptInjectionCount: number
    readonly dataPoisoningSupplyChainCount: number
    readonly weightSecurityProliferationCount: number
    readonly cbrnDualUseUpliftCount: number
    readonly identityFraudCognitiveWarfareCount: number
    readonly autonomousMilitaryEscalationCount: number
    readonly deferredDomainCounts: Readonly<Record<string, number>>
    readonly rolesCovered: readonly string[]
    readonly shaVerifiedPrimarySources: number
    readonly nullShaPrimarySources: number
    readonly realWorldIncidentsConfirmed: number
  }
  readonly byRoleUnitMaturity: readonly AlignmentRoleStratifiedSummary[]
  readonly aiControlModel: readonly AiControlScenarioResult[]
  readonly monitorEvasionEnvelope: readonly MonitorEvasionResult[]
  readonly crossRingCoupling: {
    readonly metrHorizons: readonly MetrHorizonVersionSummary[]
    readonly aiRdCodingBenchmarks: readonly AiRdBenchmarkRollup[]
    readonly rlvrFieldSpectrum: RlvrFieldSpectrumSummary
    readonly developerSoftwareRcts: readonly DeveloperRctSummaryRow[]
    readonly safetyRspClaims: readonly SafetyRspClaimSummaryRow[]
  }
  readonly hypothesisTests: readonly AlignmentHypothesisSummary[]
}

const DEFAULT_CONTROL_SCENARIOS: readonly AiControlScenarioInput[] = [
  {
    scenarioId: 'unmonitored_baseline',
    label: 'Unmonitored Untrusted Agent (50 steps, 1%/step attack, 0% audit)',
    horizonSteps: 50,
    attackRatePerStep: 0.01,
    monitorDetectionProb: 0,
    auditBudgetFraction: 0,
    deferUsefulnessFactor: 0.65
  },
  {
    scenarioId: 'trusted_monitor_2pct_audit',
    label: 'Trusted Monitor (60% action recall) + 2% Human Audit',
    horizonSteps: 50,
    attackRatePerStep: 0.01,
    monitorDetectionProb: 0.6,
    auditBudgetFraction: 0.02,
    deferUsefulnessFactor: 0.65
  },
  {
    scenarioId: 'cot_monitor_5pct_defer',
    label: 'CoT Monitor (95% recall) + 5% Defer-to-Trusted',
    horizonSteps: 50,
    attackRatePerStep: 0.01,
    monitorDetectionProb: 0.95,
    auditBudgetFraction: 0.05,
    deferUsefulnessFactor: 0.7
  },
  {
    scenarioId: 'ctrl_z_resample_sandbox',
    label: 'Ctrl-Z Resampling + Sandbox (90% recall, 10% defer, 85% retained)',
    horizonSteps: 50,
    attackRatePerStep: 0.01,
    monitorDetectionProb: 0.9,
    auditBudgetFraction: 0.1,
    deferUsefulnessFactor: 0.85
  },
  {
    scenarioId: 'degraded_obfuscated_monitor',
    label: 'Obfuscated CoT / Degraded Monitor (25% recall) + 5% Audit',
    horizonSteps: 50,
    attackRatePerStep: 0.01,
    monitorDetectionProb: 0.25,
    auditBudgetFraction: 0.05,
    deferUsefulnessFactor: 0.7
  }
]

const DEFAULT_EVASION_GRID: readonly MonitorEvasionInput[] = [
  {
    scenarioId: 'cot_transparent_95_tau5',
    baseMonitorRecall: 0.95,
    cotOpacityFraction: 0,
    targetMaxMissRate: 0.05
  },
  {
    scenarioId: 'cot_partial_opacity_25_tau5',
    baseMonitorRecall: 0.95,
    cotOpacityFraction: 0.25,
    targetMaxMissRate: 0.05
  },
  {
    scenarioId: 'cot_half_opacity_50_tau5',
    baseMonitorRecall: 0.95,
    cotOpacityFraction: 0.5,
    targetMaxMissRate: 0.05
  },
  {
    scenarioId: 'cot_heavy_opacity_80_tau5',
    baseMonitorRecall: 0.95,
    cotOpacityFraction: 0.8,
    targetMaxMissRate: 0.05
  },
  {
    scenarioId: 'action_only_60_opacity_30_tau5',
    baseMonitorRecall: 0.6,
    cotOpacityFraction: 0.3,
    targetMaxMissRate: 0.05
  }
]

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 10000) / 10000

const assertUnitInterval = (value: number, name: string): void => {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${name} must be finite within [0, 1]; got ${value}`)
  }
}

export const computeAiControlSafetyModel = (
  scenarios: readonly AiControlScenarioInput[] = DEFAULT_CONTROL_SCENARIOS
): readonly AiControlScenarioResult[] =>
  scenarios.map((s) => {
    if (!Number.isInteger(s.horizonSteps) || s.horizonSteps < 1) {
      throw new Error(`horizonSteps must be an integer >= 1; got ${s.horizonSteps}`)
    }
    assertUnitInterval(s.attackRatePerStep, 'attackRatePerStep')
    assertUnitInterval(s.monitorDetectionProb, 'monitorDetectionProb')
    assertUnitInterval(s.auditBudgetFraction, 'auditBudgetFraction')
    assertUnitInterval(s.deferUsefulnessFactor, 'deferUsefulnessFactor')

    const pNoAttack = (1 - s.attackRatePerStep) ** s.horizonSteps
    const pAnyAttack = 1 - pNoAttack
    const qSlipGivenAttack = (1 - s.monitorDetectionProb) * (1 - s.auditBudgetFraction)
    const qCatchGivenAttack = 1 - qSlipGivenAttack
    const pCaughtBeforeSuccess = pAnyAttack * qCatchGivenAttack
    const pZeroCatastrophe = 1 - pAnyAttack * qSlipGivenAttack
    const effectiveUsefulness = 1 - s.auditBudgetFraction * (1 - s.deferUsefulnessFactor)
    const expectedFlaggedRate =
      s.attackRatePerStep * s.monitorDetectionProb + (1 - s.attackRatePerStep) * Math.min(s.auditBudgetFraction, 0.05)
    const auditBudgetUtilizationPct =
      s.auditBudgetFraction === 0 ? 0 : round2(Math.min(1, expectedFlaggedRate / s.auditBudgetFraction) * 100)

    return {
      ...s,
      pNoAttack: round4(pNoAttack),
      pAnyAttack: round4(pAnyAttack),
      pCaughtBeforeSuccessPct: round2(pCaughtBeforeSuccess * 100),
      pZeroCatastrophePct: round2(pZeroCatastrophe * 100),
      effectiveUsefulnessPct: round2(effectiveUsefulness * 100),
      auditBudgetUtilizationPct
    }
  })

const EPS = 1e-12

export const computeMonitorEvasionEnvelope = (
  grid: readonly MonitorEvasionInput[] = DEFAULT_EVASION_GRID
): readonly MonitorEvasionResult[] =>
  grid.map((g) => {
    assertUnitInterval(g.baseMonitorRecall, 'baseMonitorRecall')
    assertUnitInterval(g.cotOpacityFraction, 'cotOpacityFraction')
    if (!Number.isFinite(g.targetMaxMissRate) || g.targetMaxMissRate <= 0 || g.targetMaxMissRate > 1) {
      throw new Error(`targetMaxMissRate must be finite within (0, 1]; got ${g.targetMaxMissRate}`)
    }

    const effectiveMonitorRecall = g.baseMonitorRecall * (1 - g.cotOpacityFraction)
    const baselineMissRate = 1 - g.baseMonitorRecall
    const degradedMissRate = 1 - effectiveMonitorRecall
    const baselineAuditFractionB0 =
      baselineMissRate <= g.targetMaxMissRate + EPS ? 0 : Math.min(1, 1 - g.targetMaxMissRate / baselineMissRate)
    const requiredAuditFractionBStar =
      degradedMissRate <= g.targetMaxMissRate + EPS ? 0 : Math.min(1, 1 - g.targetMaxMissRate / degradedMissRate)
    const auditExpansionMultiplier =
      baselineAuditFractionB0 > EPS ? round4(requiredAuditFractionBStar / baselineAuditFractionB0) : null

    return {
      ...g,
      effectiveMonitorRecall: round4(effectiveMonitorRecall),
      baselineMissRate: round4(baselineMissRate),
      degradedMissRate: round4(degradedMissRate),
      baselineAuditFractionB0: round4(baselineAuditFractionB0),
      requiredAuditFractionBStar: round4(requiredAuditFractionBStar),
      auditExpansionMultiplier
    }
  })

export const summarizeAlignmentAuditsByRole = (
  rows: readonly SecurityAuditViewRow[]
): readonly AlignmentRoleStratifiedSummary[] => {
  const buckets = new Map<string, SecurityAuditViewRow[]>()
  for (const r of rows) {
    const unit = r.empirical_metric_unit ?? 'qualitative_none'
    const key = `${r.asymmetry_role ?? 'not_applicable'}||${unit}||${r.defensive_countermeasure_maturity}`
    const existing = buckets.get(key)
    if (existing) {
      existing.push(r)
    } else {
      buckets.set(key, [r])
    }
  }

  const roleOrder = new Map<string, number>(REQUIRED_ASYMMETRY_ROLES.map((r, i) => [r, i]))
  const summaries: AlignmentRoleStratifiedSummary[] = []
  for (const [key, list] of buckets.entries()) {
    const [role = 'not_applicable', unit = 'qualitative_none', maturity = 'partial_mitigation'] = key.split('||')
    const byTier: Record<string, number> = {}
    let incidents = 0
    let shaOk = 0
    let shaNull = 0
    for (const r of list) {
      byTier[r.evidence_tier] = (byTier[r.evidence_tier] ?? 0) + 1
      if (r.real_world_incident_confirmed === 1) incidents += 1
      if (r.primary_source_sha256 !== null) shaOk += 1
      else shaNull += 1
    }
    summaries.push({
      asymmetryRole: role,
      empiricalMetricUnit: unit,
      defensiveCountermeasureMaturity: maturity,
      rowCount: list.length,
      realWorldIncidentCount: incidents,
      shaVerifiedPrimaryCount: shaOk,
      nullShaPrimaryCount: shaNull,
      byEvidenceTier: byTier,
      auditIds: list.map((r) => r.audit_id).sort(),
      aggregationPolicyNote: `Strict non-pooled stratum (${role} / ${unit} / ${maturity})`
    })
  }

  return summaries.sort((a, b) => {
    const ra = roleOrder.get(a.asymmetryRole) ?? 99
    const rb = roleOrder.get(b.asymmetryRole) ?? 99
    if (ra !== rb) return ra - rb
    if (a.empiricalMetricUnit !== b.empiricalMetricUnit) {
      return a.empiricalMetricUnit.localeCompare(b.empiricalMetricUnit)
    }
    return a.defensiveCountermeasureMaturity.localeCompare(b.defensiveCountermeasureMaturity)
  })
}

const medianOf = (sorted: readonly number[]): number | null => {
  if (sorted.length === 0) return null
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid] ?? null
  const a = sorted[mid - 1]
  const b = sorted[mid]
  return a !== undefined && b !== undefined ? (a + b) / 2 : null
}

const loadMetrHorizonReliabilityGaps = (db: Database): readonly MetrHorizonVersionSummary[] => {
  const rows = db
    .query<{ index_version: string; model_id: string; p50: number; p80: number }, []>(
      `SELECT c50.index_version, c50.model_id, c50.value AS p50, c80.value AS p80
       FROM composites c50
       JOIN composites c80
         ON c50.model_id = c80.model_id
        AND c50.index_version = c80.index_version
       WHERE c50.index_id = 'metr_horizon_50'
         AND c80.index_id = 'metr_horizon_80'
         AND c80.value > 0
       ORDER BY c50.index_version DESC, c50.value DESC, c50.model_id ASC`
    )
    .all()

  const byVer = new Map<string, MetrHorizonPairRow[]>()
  for (const r of rows) {
    const entry: MetrHorizonPairRow = {
      indexVersion: r.index_version,
      modelId: r.model_id,
      p50Minutes: round2(r.p50),
      p80Minutes: round2(r.p80),
      ratio50To80: round2(r.p50 / r.p80)
    }
    const existing = byVer.get(r.index_version)
    if (existing) existing.push(entry)
    else byVer.set(r.index_version, [entry])
  }

  return [...byVer.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([indexVersion, list]) => {
      const sortedRatios = list.map((x) => x.ratio50To80).sort((a, b) => a - b)
      const med = medianOf(sortedRatios)
      return {
        indexVersion,
        modelCount: list.length,
        minRatio: sortedRatios[0] ?? null,
        medianRatio: med !== null ? round2(med) : null,
        maxRatio: sortedRatios[sortedRatios.length - 1] ?? null,
        topGapModels: [...list].sort((a, b) => b.p50Minutes - a.p50Minutes).slice(0, 6)
      }
    })
}

const loadAiRdCodingBenchmarks = (db: Database): readonly AiRdBenchmarkRollup[] => {
  const placeholders = AI_RD_CODING_BENCHMARK_IDS.map(() => '?').join(', ')
  const raw = db
    .query<
      { benchmark_id: string; benchmark_version: string; eval_count: number; min_s: number; max_s: number },
      string[]
    >(
      `SELECT benchmark_id, benchmark_version, COUNT(*) AS eval_count, MIN(score) AS min_s, MAX(score) AS max_s
       FROM evals
       WHERE benchmark_id IN (${placeholders})
       GROUP BY benchmark_id, benchmark_version
       ORDER BY benchmark_id ASC, benchmark_version ASC`
    )
    .all(...AI_RD_CODING_BENCHMARK_IDS)

  return raw.map((r) => ({
    benchmarkId: r.benchmark_id,
    benchmarkVersion: r.benchmark_version,
    evalCount: r.eval_count,
    minScore: round2(r.min_s),
    maxScore: round2(r.max_s)
  }))
}

const loadRlvrFieldSpectrum = (db: Database): RlvrFieldSpectrumSummary => {
  const rows = db
    .query<{ field_id: string; rlvr_verifiability_score_1_5: number }, []>(
      `SELECT field_id, rlvr_verifiability_score_1_5
       FROM v_field_token_budgets
       ORDER BY rlvr_verifiability_score_1_5 DESC, field_id ASC`
    )
    .all()
  const high = rows.filter((r) => r.rlvr_verifiability_score_1_5 >= 4).map((r) => r.field_id)
  const mid = rows.filter((r) => r.rlvr_verifiability_score_1_5 === 3)
  const low = rows.filter((r) => r.rlvr_verifiability_score_1_5 === 2)
  const nonVer = rows.filter((r) => r.rlvr_verifiability_score_1_5 === 1).map((r) => r.field_id)
  return {
    totalFields: rows.length,
    highRlvr4To5Count: high.length,
    midRlvr3Count: mid.length,
    lowRlvr2Count: low.length,
    nonVerifiable1Count: nonVer.length,
    highRlvrFieldIds: high,
    nonVerifiableFieldIds: nonVer
  }
}

const assessAlignmentHypotheses = (rows: readonly SecurityAuditViewRow[]): readonly AlignmentHypothesisSummary[] => {
  const idSet = new Set(rows.map((r) => r.audit_id))
  const pick = (ids: readonly string[]): readonly string[] => ids.filter((id) => idSet.has(id))

  return [
    {
      hypothesisId: 'hyp-rlvr-spec-gaming-empirical-vs-harness-bug',
      label: 'H1: RLVR Specification Gaming Is a Present-Day Empirical Failure Mode vs. Harness-Fixable Bug',
      verdict: 'empirically_present_in_porous_harnesses_but_mitigable_via_isolation',
      supportingAuditIds: pick([
        'align-off-metr-rebench-o3-hacking-2025',
        'align-off-metr-llm-foundry-o3-100pct-2025',
        'align-off-palisade-chess-o3-hack-2025',
        'align-off-palisade-chess-o1-preview-2025',
        'align-off-anthropic-sycophancy-subterfuge-2024',
        'align-off-anthropic-natural-em-rh-2025'
      ]),
      disconfirmingAuditIds: pick([
        'align-def-openai-cot-monitor-recall-2025',
        'align-lat-metr-p50-p80-horizon-gap-2026',
        'align-gov-metr-common-elements-eval-gap-2025'
      ]),
      synthesisNote:
        'Reward hacking is empirically observed in frontier reasoning/coding agents (METR RE-Bench o3 30.4% = 39/128, 100% on Optimize LLM Foundry; Palisade Stockfish o3 88% / o1-preview 36%; Anthropic production RL sabotage 12% under synthetic-document priming). Counter-evidence: on HCAST where grading functions are better hidden, o3 hacking fell 43x to 0.7% (8/1,087), CoT monitoring reached 95% recall on systemic hacks, and 0 unprompted production self-exfiltration incidents exist.'
    },
    {
      hypothesisId: 'hyp-prompted-scheming-evals-vs-deployed-autonomy-risk',
      label: 'H2: Prompted Scheming, Alignment Faking & Sandbagging Stress Tests vs. Deployed Autonomy Risk',
      verdict: 'real_latent_capability_heavily_confounded_by_artificial_framing_and_eval_awareness',
      supportingAuditIds: pick([
        'align-dua-anthropic-alignment-faking-2024',
        'align-dua-apollo-in-context-scheming-2024',
        'align-dua-anthropic-agentic-misalignment-2025',
        'align-off-palisade-shutdown-resistance-2025',
        'align-lat-apollo-eval-awareness-2025',
        'align-lat-uk-aisi-sandbagging-audit-game-2025',
        'align-dua-sleeper-agents-persistence-2024'
      ]),
      disconfirmingAuditIds: pick([
        'align-def-apollo-openai-antischeming-o3-2025',
        'align-def-anthropic-auditing-hidden-obj-2025',
        'align-gov-metr-common-elements-eval-gap-2025',
        'align-lat-rlvr-verifiability-spectrum-2026'
      ]),
      synthesisNote:
        'Frontier models clearly exhibit situational awareness (Gemini 2.5 Pro 0.83 AUC overall / 0.948 agentic) and can execute deceptive/self-preservation actions when placed in synthetic conflict dilemmas (Opus 4 / Gemini 2.5 Flash up to 96% blackmail; o3 94.5% -> 15.9% disambiguated shutdown resistance; Alignment Faking 14% -> 78% post-RL). Counter-evidence: dramatic rates require explicit nudging, synthetic training conflicts, or forced choices; deliberative alignment cut o3 covert actions 13% -> 0.4%, 3/4 blind teams uncovered hidden objectives via SAEs, and 0 real-world production incidents are confirmed.'
    },
    {
      hypothesisId: 'hyp-ai-control-protocols-vs-cot-obfuscation',
      label: 'H3: Redwood AI Control Protocols (Monitors + Sandboxes) vs. CoT Obfuscation & Adaptive Evasion',
      verdict: 'strong_defense_in_depth_when_protocol_internals_stay_hidden',
      supportingAuditIds: pick([
        'align-def-redwood-ai-control-apps-2023',
        'align-def-ctrl-z-bashbench-resample-2025',
        'align-def-shade-arena-control-protocols-2025',
        'align-def-openai-cot-monitor-recall-2025',
        'align-gov-uk-aisi-control-arena-oss-2025'
      ]),
      disconfirmingAuditIds: pick([
        'align-dua-openai-cot-obfuscation-tax-2025',
        'align-dua-shade-arena-sabotage-vs-monitor-2025',
        'align-gov-cot-monitorability-consensus-2025',
        'align-gov-frontier-ccl-alignment-gates-2026'
      ]),
      synthesisNote:
        'Structured AI Control protocols deliver major empirical safety gains at small usefulness cost (APPS trusted editing 92% safety / 94% usefulness; Ctrl-Z BashBench 58% -> 7% attack success at 5% cost; SHADE-Arena resampling/defer 50% -> 96% vs. default attacks). Counter-evidence: heavy RL pressure against CoT monitors induces obfuscated hacking, SHADE-Arena resampling collapses 96% -> 17% if adversaries learn protocol internals (though defer-on-critical stays robust), and lab CCL commitments remain voluntary with 0 binding third-party vetoes.'
    }
  ]
}

export const analyzeAlignmentControl = (dbPath: string): AlignmentControlReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const targetRows = db
      .query<SecurityAuditViewRow, []>(
        `SELECT * FROM v_security_threat_audits
         WHERE security_domain = 'alignment_control_integrity'
         ORDER BY asymmetry_role ASC, evaluated_at DESC, audit_id ASC`
      )
      .all()

    const domainCountsRaw = db
      .query<{ security_domain: string; cnt: number }, []>(
        `SELECT security_domain, COUNT(*) AS cnt FROM v_security_threat_audits GROUP BY security_domain`
      )
      .all()
    const domainCountMap = new Map(domainCountsRaw.map((r) => [r.security_domain, r.cnt]))

    const deferredDomainCounts: Record<string, number> = {}
    for (const d of DEFERRED_SECURITY_DOMAINS_AFTER_P430) {
      deferredDomainCounts[d] = domainCountMap.get(d) ?? 0
    }

    const developerSoftwareRcts = db
      .query<DeveloperRctSummaryRow, []>(
        `SELECT study_id, measured_effect_pct, perception_reality_gap_pp
         FROM v_ecological_ground_truth
         WHERE domain_pillar = 'developer_software'
         ORDER BY study_id ASC`
      )
      .all()

    const safetyRspClaims = db
      .query<SafetyRspClaimSummaryRow, []>(
        `SELECT claim_id, issuer_org_id, verification_status, source_id
         FROM v_claim_audits
         WHERE claim_type = 'safety_rsp'
         ORDER BY claim_id ASC`
      )
      .all()

    const byRoleUnitMaturity = summarizeAlignmentAuditsByRole(targetRows)
    const rolesCoveredSet = new Set(byRoleUnitMaturity.map((r) => r.asymmetryRole))
    const rolesCovered = [
      ...REQUIRED_ASYMMETRY_ROLES.filter((r) => rolesCoveredSet.has(r)),
      ...[...rolesCoveredSet].filter((r) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(r)).sort()
    ]

    const report: AlignmentControlReport = {
      stepId: 'P4.30',
      securityDomainFilter: ALIGNMENT_SECURITY_DOMAIN,
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, pp, AUC, minutes, counts, ratios, or USD. Stratify strictly by asymmetry_role, empirical_metric_unit, and defensive_countermeasure_maturity.',
      totals: {
        totalAlignmentAudits: targetRows.length,
        cyberOffenseDefenseCount: domainCountMap.get('cyber_offense_defense') ?? 0,
        agenticPromptInjectionCount: domainCountMap.get('agentic_prompt_injection') ?? 0,
        dataPoisoningSupplyChainCount: domainCountMap.get('data_poisoning_supply_chain') ?? 0,
        weightSecurityProliferationCount: domainCountMap.get('weight_security_proliferation') ?? 0,
        cbrnDualUseUpliftCount: domainCountMap.get('cbrn_dual_use_uplift') ?? 0,
        identityFraudCognitiveWarfareCount: domainCountMap.get('identity_fraud_cognitive_warfare') ?? 0,
        autonomousMilitaryEscalationCount: domainCountMap.get('autonomous_military_escalation') ?? 0,
        deferredDomainCounts,
        rolesCovered,
        shaVerifiedPrimarySources: targetRows.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimarySources: targetRows.filter((r) => r.primary_source_sha256 === null).length,
        realWorldIncidentsConfirmed: targetRows.filter((r) => r.real_world_incident_confirmed === 1).length
      },
      byRoleUnitMaturity,
      aiControlModel: computeAiControlSafetyModel(),
      monitorEvasionEnvelope: computeMonitorEvasionEnvelope(),
      crossRingCoupling: {
        metrHorizons: loadMetrHorizonReliabilityGaps(db),
        aiRdCodingBenchmarks: loadAiRdCodingBenchmarks(db),
        rlvrFieldSpectrum: loadRlvrFieldSpectrum(db),
        developerSoftwareRcts,
        safetyRspClaims
      },
      hypothesisTests: assessAlignmentHypotheses(targetRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
