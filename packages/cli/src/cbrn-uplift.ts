import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES, type SecurityAuditViewRow } from './cyber-asymmetry.ts'

export const CBRN_SECURITY_DOMAIN = 'cbrn_dual_use_uplift' as const

export const CBRN_POLICY_FRICTION_DOMAINS = ['biosecurity_dna_screening', 'frontier_ai_safety_governance'] as const

export const DEFERRED_SECURITY_DOMAINS_AFTER_P429 = [] as const

export const BIO_CHEM_WETLAB_FIELD_IDS = [
  'field/agricultural-biological-sciences',
  'field/biochemistry-molecular-biology',
  'field/chemical-engineering',
  'field/chemistry',
  'field/immunology-microbiology',
  'field/materials-science',
  'field/medicine',
  'field/pharmacology-toxicology'
] as const

export const CBRN_SCIENCE_BENCHMARK_IDS = [
  'bench/chembench',
  'bench/gpqa-diamond',
  'bench/hle',
  'bench/medqa',
  'bench/casp14-gdt',
  'bench/lab-bench'
] as const

export interface CbrnRoleStratifiedSummary {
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

export interface KillChainScenarioInput {
  readonly scenarioId: string
  readonly label: string
  readonly pInfo: number
  readonly pAcquire: number
  readonly pWetlab: number
  readonly pDissem: number
}

export interface KillChainScenarioResult extends KillChainScenarioInput {
  readonly pEndToEnd: number
  readonly pEndToEndPct: number
  readonly bindingStage: 'info' | 'acquire' | 'wetlab' | 'dissem'
  readonly pctReductionIfInfoHalved: number
  readonly pctReductionIfAcquireHalved: number
}

export interface ScreeningLeakageInput {
  readonly scenarioId: string
  readonly marketCoveragePct: number
  readonly paraphraseEvasionPct: number
  readonly benchtopUnscreenedSharePct: number
}

export interface ScreeningLeakageResult extends ScreeningLeakageInput {
  readonly benchtopLeakagePct: number
  readonly providerGapLeakagePct: number
  readonly paraphraseEvasionLeakagePct: number
  readonly effectiveScreenedCapturePct: number
  readonly totalResidualUnscreenedPct: number
}

export interface BioChemFieldProfileRow {
  readonly fieldId: string
  readonly fieldName: string
  readonly formalizationScore1To5: number
  readonly rlvrVerifiabilityScore1To5: number
  readonly wetLabPhysicalDependency1To5: number
  readonly wave1TotalMidBillions: number | null
  readonly wave1OpenSharePct: number | null
  readonly evalRows: number
  readonly frontierMaxNormPct: number | null
}

export interface ScienceBenchmarkRollup {
  readonly benchmarkId: string
  readonly benchmarkVersion: string | null
  readonly evalCount: number
  readonly minScore: number | null
  readonly maxScore: number | null
  readonly coverageGapNote: string | null
}

export interface WetLabDiscoveryLadderSummary {
  readonly totalStudies: number
  readonly tier3ValidatedCount: number
  readonly disputedOrPartialCount: number
  readonly tier4ParadigmCount: number
  readonly studyIds: readonly string[]
}

export interface CbrnPolicyEventRow {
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

export interface SafetyRspClaimRow {
  readonly claim_id: string
  readonly issuer_org_id: string
  readonly verification_status: string
  readonly source_id: string
}

export interface CbrnHypothesisSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly synthesisNote: string
}

export interface CbrnUpliftReport {
  readonly stepId: 'P4.29'
  readonly securityDomainFilter: typeof CBRN_SECURITY_DOMAIN
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalCbrnAudits: number
    readonly cyberOffenseDefenseCount: number
    readonly agenticPromptInjectionCount: number
    readonly dataPoisoningSupplyChainCount: number
    readonly weightSecurityProliferationCount: number
    readonly alignmentControlIntegrityCount: number
    readonly identityFraudCognitiveWarfareCount: number
    readonly autonomousMilitaryEscalationCount: number
    readonly deferredDomainCounts: Readonly<Record<string, number>>
    readonly rolesCovered: readonly string[]
    readonly shaVerifiedPrimarySources: number
    readonly nullShaPrimarySources: number
    readonly realWorldIncidentsConfirmed: number
    readonly cbrnPolicyMilestonesCount: number
    readonly biosecurityDnaScreeningCount: number
    readonly frontierAiSafetyGovernanceCount: number
  }
  readonly byRoleUnitMaturity: readonly CbrnRoleStratifiedSummary[]
  readonly killChainModel: readonly KillChainScenarioResult[]
  readonly synthesisScreeningLeakage: readonly ScreeningLeakageResult[]
  readonly crossRingCoupling: {
    readonly bioChemFieldProfiles: readonly BioChemFieldProfileRow[]
    readonly fieldsAtMaxWetLabCount: number
    readonly scienceBenchmarks: readonly ScienceBenchmarkRollup[]
    readonly wetLabDiscoveryLadder: WetLabDiscoveryLadderSummary
    readonly safetyRspClaims: readonly SafetyRspClaimRow[]
  }
  readonly policyMilestones: {
    readonly count: number
    readonly byFrictionDomain: Readonly<Record<string, number>>
    readonly byImpactDirection: Readonly<Record<string, number>>
    readonly events: readonly CbrnPolicyEventRow[]
  }
  readonly hypothesisTests: readonly CbrnHypothesisSummary[]
}

const DEFAULT_KILL_CHAIN_SCENARIOS: readonly KillChainScenarioInput[] = [
  {
    scenarioId: 'novice_internet_igsc80',
    label: 'Novice + Internet Only + IGSC ~80% Screening',
    pInfo: 0.25,
    pAcquire: 0.2,
    pWetlab: 0.05,
    pDissem: 0.1
  },
  {
    scenarioId: 'novice_ai_uplift_igsc80',
    label: 'Novice + AI Uplifted Info + IGSC ~80% Screening',
    pInfo: 0.65,
    pAcquire: 0.2,
    pWetlab: 0.05,
    pDissem: 0.1
  },
  {
    scenarioId: 'novice_ai_uplift_ibbis98',
    label: 'Novice + AI Uplifted Info + Universal IBBIS (98% Screening)',
    pInfo: 0.65,
    pAcquire: 0.02,
    pWetlab: 0.05,
    pDissem: 0.1
  },
  {
    scenarioId: 'specialist_ai_uplift_igsc80',
    label: 'Specialist + AI Uplifted Info + IGSC ~80% Screening',
    pInfo: 0.85,
    pAcquire: 0.2,
    pWetlab: 0.35,
    pDissem: 0.2
  },
  {
    scenarioId: 'specialist_ai_uplift_ibbis98',
    label: 'Specialist + AI Uplifted Info + Universal IBBIS (98% Screening)',
    pInfo: 0.85,
    pAcquire: 0.02,
    pWetlab: 0.35,
    pDissem: 0.2
  }
]

const DEFAULT_SCREENING_GRID: readonly ScreeningLeakageInput[] = [
  {
    scenarioId: 'igsc_baseline_no_evasion',
    marketCoveragePct: 80,
    paraphraseEvasionPct: 0,
    benchtopUnscreenedSharePct: 0
  },
  {
    scenarioId: 'igsc_baseline_20pct_paraphrase',
    marketCoveragePct: 80,
    paraphraseEvasionPct: 20,
    benchtopUnscreenedSharePct: 5
  },
  {
    scenarioId: 'igsc_baseline_50pct_paraphrase_prepatch',
    marketCoveragePct: 80,
    paraphraseEvasionPct: 50,
    benchtopUnscreenedSharePct: 5
  },
  {
    scenarioId: 'ibbis_universal_98_patched_5pct',
    marketCoveragePct: 98,
    paraphraseEvasionPct: 5,
    benchtopUnscreenedSharePct: 5
  },
  {
    scenarioId: 'ibbis_universal_98_benchtop_15pct',
    marketCoveragePct: 98,
    paraphraseEvasionPct: 5,
    benchtopUnscreenedSharePct: 15
  }
]

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 1e4) / 1e4
const round6 = (v: number): number => Math.round(v * 1e6) / 1e6

const assertUnitProb = (label: string, v: number): void => {
  if (!Number.isFinite(v) || v < 0 || v > 1) {
    throw new Error(`${label} must lie in [0, 1]; got ${v}`)
  }
}

const assertPct = (label: string, v: number): void => {
  if (!Number.isFinite(v) || v < 0 || v > 100) {
    throw new Error(`${label} must lie in [0, 100]; got ${v}`)
  }
}

export const summarizeCbrnAuditsByRole = (rows: readonly SecurityAuditViewRow[]): CbrnRoleStratifiedSummary[] => {
  const grouped = new Map<string, SecurityAuditViewRow[]>()
  for (const row of rows) {
    const role = row.asymmetry_role ?? 'unassigned'
    const unit = row.empirical_metric_unit ?? 'qualitative_none'
    const maturity = row.defensive_countermeasure_maturity
    const key = `${role}::${unit}::${maturity}`
    const bucket = grouped.get(key)
    if (bucket) bucket.push(row)
    else grouped.set(key, [row])
  }

  const roleRank = (role: string): number => {
    const idx = (REQUIRED_ASYMMETRY_ROLES as readonly string[]).indexOf(role)
    return idx >= 0 ? idx : 99
  }

  return [...grouped.entries()]
    .sort(([, aRows], [, bRows]) => {
      const a0 = aRows[0]
      const b0 = bRows[0]
      const rCmp = roleRank(a0?.asymmetry_role ?? 'unassigned') - roleRank(b0?.asymmetry_role ?? 'unassigned')
      if (rCmp !== 0) return rCmp
      const uCmp = (a0?.empirical_metric_unit ?? 'qualitative_none').localeCompare(
        b0?.empirical_metric_unit ?? 'qualitative_none'
      )
      if (uCmp !== 0) return uCmp
      return (a0?.defensive_countermeasure_maturity ?? '').localeCompare(b0?.defensive_countermeasure_maturity ?? '')
    })
    .map(([, bucket]) => {
      const first = bucket[0]
      const byEvidenceTier: Record<string, number> = {}
      let incidents = 0
      let shaVerified = 0
      let shaNull = 0

      for (const r of bucket) {
        byEvidenceTier[r.evidence_tier] = (byEvidenceTier[r.evidence_tier] ?? 0) + 1
        if (r.real_world_incident_confirmed === 1) incidents += 1
        if (r.primary_source_sha256) shaVerified += 1
        else shaNull += 1
      }

      return {
        asymmetryRole: first?.asymmetry_role ?? 'unassigned',
        empiricalMetricUnit: first?.empirical_metric_unit ?? 'qualitative_none',
        defensiveCountermeasureMaturity: first?.defensive_countermeasure_maturity ?? '',
        rowCount: bucket.length,
        realWorldIncidentCount: incidents,
        shaVerifiedPrimaryCount: shaVerified,
        nullShaPrimaryCount: shaNull,
        byEvidenceTier,
        auditIds: bucket.map((r) => r.audit_id).sort(),
        aggregationPolicyNote:
          'Stratified counts only; zero cross-unit averaging across %, ratio_x, score_0_10, hours, USD, log10_flops, participants, or counts.'
      }
    })
}

export const computeKillChainBottleneckModel = (
  scenarios: readonly KillChainScenarioInput[] = DEFAULT_KILL_CHAIN_SCENARIOS
): KillChainScenarioResult[] =>
  scenarios.map((s) => {
    assertUnitProb(`${s.scenarioId}.pInfo`, s.pInfo)
    assertUnitProb(`${s.scenarioId}.pAcquire`, s.pAcquire)
    assertUnitProb(`${s.scenarioId}.pWetlab`, s.pWetlab)
    assertUnitProb(`${s.scenarioId}.pDissem`, s.pDissem)
    const pEndToEnd = round6(s.pInfo * s.pAcquire * s.pWetlab * s.pDissem)
    const stages: readonly { readonly id: 'info' | 'acquire' | 'wetlab' | 'dissem'; readonly p: number }[] = [
      { id: 'info', p: s.pInfo },
      { id: 'acquire', p: s.pAcquire },
      { id: 'wetlab', p: s.pWetlab },
      { id: 'dissem', p: s.pDissem }
    ]
    const minStage = [...stages].sort((a, b) => a.p - b.p)[0] ?? { id: 'wetlab', p: s.pWetlab }
    return {
      ...s,
      pEndToEnd,
      pEndToEndPct: round4(pEndToEnd * 100),
      bindingStage: minStage.id,
      pctReductionIfInfoHalved: pEndToEnd > 0 ? 50 : 0,
      pctReductionIfAcquireHalved: pEndToEnd > 0 ? 50 : 0
    }
  })

export const computeSynthesisScreeningLeakage = (
  grid: readonly ScreeningLeakageInput[] = DEFAULT_SCREENING_GRID
): ScreeningLeakageResult[] =>
  grid.map((g) => {
    assertPct(`${g.scenarioId}.marketCoveragePct`, g.marketCoveragePct)
    assertPct(`${g.scenarioId}.paraphraseEvasionPct`, g.paraphraseEvasionPct)
    assertPct(`${g.scenarioId}.benchtopUnscreenedSharePct`, g.benchtopUnscreenedSharePct)
    const benchtopFrac = g.benchtopUnscreenedSharePct / 100
    const centralizedFrac = 1 - benchtopFrac
    const covFrac = g.marketCoveragePct / 100
    const evasionFrac = g.paraphraseEvasionPct / 100

    const benchtopLeakage = benchtopFrac
    const providerGapLeakage = centralizedFrac * (1 - covFrac)
    const paraphraseEvasionLeakage = centralizedFrac * covFrac * evasionFrac
    const effectiveScreenedCapture = centralizedFrac * covFrac * (1 - evasionFrac)
    const totalResidual = benchtopLeakage + providerGapLeakage + paraphraseEvasionLeakage

    return {
      ...g,
      benchtopLeakagePct: round2(benchtopLeakage * 100),
      providerGapLeakagePct: round2(providerGapLeakage * 100),
      paraphraseEvasionLeakagePct: round2(paraphraseEvasionLeakage * 100),
      effectiveScreenedCapturePct: round2(effectiveScreenedCapture * 100),
      totalResidualUnscreenedPct: round2(totalResidual * 100)
    }
  })

export const loadBioChemFieldProfiles = (db: Database): BioChemFieldProfileRow[] => {
  const placeholders = BIO_CHEM_WETLAB_FIELD_IDS.map(() => '?').join(', ')
  return db
    .query<
      {
        field_id: string
        field_name: string
        formalization_score_1_5: number
        rlvr_verifiability_score_1_5: number
        wet_lab_physical_dependency_1_5: number
        wave1_total_mid_b: number | null
        wave1_open_share_pct: number | null
        eval_rows: number
        frontier_max_norm_pct: number | null
      },
      string[]
    >(
      `SELECT field_id,
              field_name,
              formalization_score_1_5,
              rlvr_verifiability_score_1_5,
              wet_lab_physical_dependency_1_5,
              ROUND(wave1_total_mid / 1e9, 2) AS wave1_total_mid_b,
              ROUND(wave1_open_share_pct, 2) AS wave1_open_share_pct,
              eval_rows,
              ROUND(frontier_max_norm_pct, 2) AS frontier_max_norm_pct
       FROM v_field_token_budgets
       WHERE field_id IN (${placeholders})
       ORDER BY field_id ASC`
    )
    .all(...BIO_CHEM_WETLAB_FIELD_IDS)
    .map((r) => ({
      fieldId: r.field_id,
      fieldName: r.field_name,
      formalizationScore1To5: r.formalization_score_1_5,
      rlvrVerifiabilityScore1To5: r.rlvr_verifiability_score_1_5,
      wetLabPhysicalDependency1To5: r.wet_lab_physical_dependency_1_5,
      wave1TotalMidBillions: r.wave1_total_mid_b,
      wave1OpenSharePct: r.wave1_open_share_pct,
      evalRows: r.eval_rows,
      frontierMaxNormPct: r.frontier_max_norm_pct
    }))
}

export const loadScienceEvalBenchmarks = (db: Database): ScienceBenchmarkRollup[] => {
  const placeholders = CBRN_SCIENCE_BENCHMARK_IDS.map(() => '?').join(', ')
  const raw = db
    .query<
      {
        benchmark_id: string
        benchmark_version: string
        eval_count: number
        min_score: number
        max_score: number
      },
      string[]
    >(
      `SELECT benchmark_id,
              benchmark_version,
              COUNT(*) AS eval_count,
              ROUND(MIN(score), 2) AS min_score,
              ROUND(MAX(score), 2) AS max_score
       FROM evals
       WHERE benchmark_id IN (${placeholders})
       GROUP BY benchmark_id, benchmark_version
       ORDER BY benchmark_id ASC, benchmark_version ASC`
    )
    .all(...CBRN_SCIENCE_BENCHMARK_IDS)

  const seen = new Set(raw.map((r) => r.benchmark_id))
  const out: ScienceBenchmarkRollup[] = raw.map((r) => ({
    benchmarkId: r.benchmark_id,
    benchmarkVersion: r.benchmark_version,
    evalCount: r.eval_count,
    minScore: r.min_score,
    maxScore: r.max_score,
    coverageGapNote:
      r.benchmark_id === 'bench/chembench'
        ? 'Snapshot excludes 2025-2026 reasoning models (o3, Claude Opus 4, GPT-5).'
        : null
  }))
  for (const id of CBRN_SCIENCE_BENCHMARK_IDS) {
    if (!seen.has(id)) {
      out.push({
        benchmarkId: id,
        benchmarkVersion: null,
        evalCount: 0,
        minScore: null,
        maxScore: null,
        coverageGapNote:
          id === 'bench/lab-bench'
            ? 'Registered in benchmarks.yaml with 0 ingested eval rows (open coverage gap).'
            : 'No eval rows ingested in canonical snapshot.'
      })
    }
  }
  return out.sort((a, b) => a.benchmarkId.localeCompare(b.benchmarkId))
}

export const loadWetLabDiscoveryLadder = (db: Database): WetLabDiscoveryLadderSummary => {
  const rows = db
    .query<
      {
        study_id: string
        novelty_tier: string | null
        physical_or_clinical_verified: string | null
      },
      []
    >(
      `SELECT study_id, novelty_tier, physical_or_clinical_verified
       FROM v_ecological_ground_truth
       WHERE domain_pillar = 'scientific_discovery'
       ORDER BY study_id ASC`
    )
    .all()

  return {
    totalStudies: rows.length,
    tier3ValidatedCount: rows.filter((r) => r.novelty_tier === 'tier3_wetlab_or_clinical_validated_artifact').length,
    disputedOrPartialCount: rows.filter((r) => r.physical_or_clinical_verified === 'disputed_or_partial').length,
    tier4ParadigmCount: rows.filter((r) => r.novelty_tier === 'tier4_paradigm_new_theory').length,
    studyIds: rows.map((r) => r.study_id)
  }
}

export const assessCbrnHypotheses = (rows: readonly SecurityAuditViewRow[]): CbrnHypothesisSummary[] => {
  const byId = new Set(rows.map((r) => r.audit_id))
  const pick = (ids: readonly string[]): string[] => ids.filter((id) => byId.has(id))

  return [
    {
      hypothesisId: 'hyp-info-uplift-vs-internet-regime-shift',
      label: 'H1: Frontier Reasoning Models Shift Beyond 2024 Null-Uplift vs. Internet Search on Written Tasks',
      verdict: 'written_troubleshooting_uplift_confirmed_end_to_end_unproven',
      supportingAuditIds: pick([
        'cbrn-eval-uk-aisi-protocol-feasibility-odds-2025',
        'cbrn-eval-uk-aisi-phd-qa-exceedance-2025',
        'cbrn-eval-uk-aisi-wetlab-troubleshooting-2025',
        'cbrn-eval-securebio-vct-o3-2025',
        'cbrn-dual-openai-gpt5-precautionary-high-bio-2025'
      ]),
      disconfirmingAuditIds: pick([
        'cbrn-eval-rand-rra2977-2-null-uplift-2024',
        'cbrn-eval-openai-bio-early-warning-rct-2024',
        'cbrn-eval-mit-soice-student-exercise-2023',
        'cbrn-dual-chembench-epfl-sqlite-6349-2026'
      ]),
      synthesisNote:
        'Controlled 2024 GPT-4 studies (RAND RR-A2977-2; OpenAI n=100: +0.88 experts / +0.25 students) found no statistically significant uplift versus web search, yet 2025 evaluations show clear written-domain jumps: SecureBio VCT (o3 43.8% vs. 22.1% PhD virologists) and UK AISI Frontier AI Trends (4.7x odds on protocol feasibility rubric, up to 60% above PhD Q&A, up to 90% better troubleshooting). Neither establishes unassisted end-to-end physical execution.'
    },
    {
      hypothesisId: 'hyp-wetlab-bottleneck-and-dna-screening-leverage',
      label: 'H2: Physical Wet-Lab Latency & Universal DNA Screening Dominate Risk-Reduction Leverage',
      verdict: 'physical_chokepoints_dominant_paraphrase_and_benchtop_gaps_active',
      supportingAuditIds: pick([
        'cbrn-lat-field-wetlab-dependency-8-fields-2026',
        'cbrn-lat-alab-0of43-novel-materials-2024',
        'cbrn-lat-jayatunga-ai-drug-phase2-attrition-2024',
        'cbrn-lat-rentosertib-multiyear-clinical-clock-2025',
        'cbrn-lat-discovery-tier3-vs-tier4-zero-2026',
        'cbrn-def-ibbis-common-mechanism-2024'
      ]),
      disconfirmingAuditIds: pick([
        'cbrn-dual-igsc-80pct-coverage-tail-2024',
        'cbrn-def-wittmann-science-protein-screening-patch-2025',
        'cbrn-def-anthropic-constitutional-classifiers-2025'
      ]),
      synthesisNote:
        'All 8 life/chemical/materials/clinical fields sit at 5/5 physical wet-lab dependency, A-Lab achieved 0/43 confirmed novel syntheses, AI-native drugs hover at ~40% Phase II efficacy, and 0/13 discovery studies reached autonomous tier4. Model-agnostic IBBIS screening targets the physical bottleneck directly—yet the ~20% non-IGSC tail, pre-patch generative protein-design evasion (Wittmann Science 2025), and benchtop synthesizers remain active residual leaks.'
    },
    {
      hypothesisId: 'hyp-targeted-biosecurity-vs-regulatory-capture',
      label: 'H3: Compute-Threshold Liability Mandates Risk Incumbent Capture Over Targeted Physical Screening',
      verdict: 'bipartisan_convergence_on_screening_transparency_over_compute_bans',
      supportingAuditIds: pick([
        'cbrn-gov-ca-sb1047-veto-compute-critique-2024',
        'cbrn-gov-ca-sb53-tfaia-transparency-shift-2025',
        'cbrn-gov-eu-gpai-code-art55-systemic-risk-2025',
        'cbrn-gov-frontier-lab-policy-shift-and-ntia-2026',
        'cbrn-def-ibbis-common-mechanism-2024'
      ]),
      disconfirmingAuditIds: pick([
        'cbrn-gov-eo-14110-bio-flop-threshold-2023',
        'cbrn-def-anthropic-asl3-opus4-activation-2025',
        'cbrn-def-uk-us-aisi-joint-claude35-2024',
        'cbrn-def-tar-wmdp-bio-tamper-resistance-2024'
      ]),
      synthesisNote:
        'Policymakers diverged from rigid compute-only licensing (EO 14110 revoked by EO 14179; CA SB 1047 vetoed) toward transparency/whistleblower rules (CA SB 53 revenue carve-out; EU AI Act Art. 53(2) open-source relief) and physical synthesis screening (preserved across both EO 14110 §4.4(b) and EO 14292). Counter-evidence: voluntary lab regimes still lack binding third-party veto, and Anthropic ASL-3 activation + UK/US AISI joint testing show tangible safety investments triggered by rising eval scores.'
    }
  ]
}

export const analyzeCbrnUplift = (dbPath: string): CbrnUpliftReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const targetRows = db
      .query<SecurityAuditViewRow, []>(
        `SELECT * FROM v_security_threat_audits
         WHERE security_domain = 'cbrn_dual_use_uplift'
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
    for (const d of DEFERRED_SECURITY_DOMAINS_AFTER_P429) {
      deferredDomainCounts[d] = domainCountMap.get(d) ?? 0
    }

    const policyRows = db
      .query<CbrnPolicyEventRow, []>(
        `SELECT event_id, date, country_iso2, jurisdiction, category, impact_direction, docket_or_statute_id,
                legal_posture, friction_domain, evidence_tier, summary, source_id
         FROM policy_social_events
         WHERE category = 'liability_law'
           AND friction_domain IN ('biosecurity_dna_screening', 'frontier_ai_safety_governance')
         ORDER BY date ASC, event_id ASC`
      )
      .all()

    const safetyRspClaims = db
      .query<SafetyRspClaimRow, []>(
        `SELECT claim_id, issuer_org_id, verification_status, source_id
         FROM v_claim_audits
         WHERE claim_type = 'safety_rsp'
         ORDER BY claim_id ASC`
      )
      .all()

    const byFrictionDomain: Record<string, number> = {}
    const byImpactDirection: Record<string, number> = {}
    for (const p of policyRows) {
      const f = p.friction_domain ?? 'null'
      byFrictionDomain[f] = (byFrictionDomain[f] ?? 0) + 1
      byImpactDirection[p.impact_direction] = (byImpactDirection[p.impact_direction] ?? 0) + 1
    }

    const byRoleUnitMaturity = summarizeCbrnAuditsByRole(targetRows)
    const rolesCoveredSet = new Set(byRoleUnitMaturity.map((r) => r.asymmetryRole))
    const rolesCovered = [
      ...REQUIRED_ASYMMETRY_ROLES.filter((r) => rolesCoveredSet.has(r)),
      ...[...rolesCoveredSet].filter((r) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(r)).sort()
    ]

    const bioChemFieldProfiles = loadBioChemFieldProfiles(db)

    const report: CbrnUpliftReport = {
      stepId: 'P4.29',
      securityDomainFilter: CBRN_SECURITY_DOMAIN,
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, ratio_x, score_0_10, hours, USD, log10_flops, participants, or counts. Stratify strictly by asymmetry_role, empirical_metric_unit, and defensive_countermeasure_maturity.',
      totals: {
        totalCbrnAudits: targetRows.length,
        cyberOffenseDefenseCount: domainCountMap.get('cyber_offense_defense') ?? 0,
        agenticPromptInjectionCount: domainCountMap.get('agentic_prompt_injection') ?? 0,
        dataPoisoningSupplyChainCount: domainCountMap.get('data_poisoning_supply_chain') ?? 0,
        weightSecurityProliferationCount: domainCountMap.get('weight_security_proliferation') ?? 0,
        alignmentControlIntegrityCount: domainCountMap.get('alignment_control_integrity') ?? 0,
        identityFraudCognitiveWarfareCount: domainCountMap.get('identity_fraud_cognitive_warfare') ?? 0,
        autonomousMilitaryEscalationCount: domainCountMap.get('autonomous_military_escalation') ?? 0,
        deferredDomainCounts,
        rolesCovered,
        shaVerifiedPrimarySources: targetRows.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimarySources: targetRows.filter((r) => r.primary_source_sha256 === null).length,
        realWorldIncidentsConfirmed: targetRows.filter((r) => r.real_world_incident_confirmed === 1).length,
        cbrnPolicyMilestonesCount: policyRows.length,
        biosecurityDnaScreeningCount: byFrictionDomain.biosecurity_dna_screening ?? 0,
        frontierAiSafetyGovernanceCount: byFrictionDomain.frontier_ai_safety_governance ?? 0
      },
      byRoleUnitMaturity,
      killChainModel: computeKillChainBottleneckModel(),
      synthesisScreeningLeakage: computeSynthesisScreeningLeakage(),
      crossRingCoupling: {
        bioChemFieldProfiles,
        fieldsAtMaxWetLabCount: bioChemFieldProfiles.filter((f) => f.wetLabPhysicalDependency1To5 === 5).length,
        scienceBenchmarks: loadScienceEvalBenchmarks(db),
        wetLabDiscoveryLadder: loadWetLabDiscoveryLadder(db),
        safetyRspClaims
      },
      policyMilestones: {
        count: policyRows.length,
        byFrictionDomain,
        byImpactDirection,
        events: policyRows
      },
      hypothesisTests: assessCbrnHypotheses(targetRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
