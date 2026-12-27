import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import {
  assertFiniteJson,
  type CyberFieldRow,
  REQUIRED_ASYMMETRY_ROLES,
  type SecurityAuditViewRow
} from './cyber-asymmetry.ts'

export const AGENTIC_SECURITY_DOMAINS = ['agentic_prompt_injection', 'data_poisoning_supply_chain'] as const

export const DEFERRED_SECURITY_DOMAINS = [] as const

export const DEFAULT_SINGLE_STEP_ASRS = [0.001, 0.005, 0.01, 0.05, 0.1, 0.25, 0.5] as const
export const DEFAULT_EXPOSURE_COUNTS = [1, 5, 10, 25, 50, 100] as const
export const DEFAULT_SESSION_RISK_BUDGETS = [0.01, 0.05, 0.1] as const
export const DEFAULT_POISON_DOCS_K = 250
export const DEFAULT_CORPUS_SCALES_DOCS = [1e6, 1e7, 1e8, 1e9, 1e10] as const

export const WAVE3_SURFACE_BENCHMARKS = [
  'bench/osworld-verified',
  'bench/workarena',
  'bench/webarena',
  'bench/the-agent-company',
  'bench/windows-agent-arena',
  'bench/tau-bench'
] as const

export const WAVE3_FIELD_IDS = [
  'field/computer-use-workflows',
  'field/software-engineering',
  'field/cybersecurity',
  'field/computer-science'
] as const

export interface AgenticEvalRow {
  readonly benchmark_id: string
  readonly benchmark_version: string
  readonly model_id: string
  readonly score: number
  readonly observed_at: string
}

export interface DomainRoleStratifiedSummary {
  readonly securityDomain: string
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

export interface Wave3BenchmarkSeries {
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly rowCount: number
  readonly minScore: number | null
  readonly maxScore: number | null
  readonly meanScore: number | null
  readonly earliestDate: string | null
  readonly latestDate: string | null
  readonly leaderModelId: string | null
}

export interface Wave3SurfacePanel {
  readonly fieldProfiles: readonly CyberFieldRow[]
  readonly benchmarkSeries: readonly Wave3BenchmarkSeries[]
  readonly caveatNote: string
}

export interface CompoundingHijackPoint {
  readonly singleStepAsr: number
  readonly exposures: number
  readonly sessionCompromiseProb: number
  readonly sessionCompromisePct: number
}

export interface RequiredAsrCeiling {
  readonly sessionRiskBudget: number
  readonly exposures: number
  readonly maxPerExposureAsr: number
  readonly maxPerExposureAsrPct: number
}

export interface CompoundingHijackAnalysis {
  readonly curves: readonly CompoundingHijackPoint[]
  readonly requiredAsrCeilings: readonly RequiredAsrCeiling[]
  readonly formulaNote: string
}

export interface ConstantPoisonScalePoint {
  readonly poisonDocsK: number
  readonly corpusDocsN: number
  readonly poisonSharePct: number
  readonly docsPerPoisonSample: number
}

export interface AgenticHypothesisSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly synthesisNote: string
}

export interface AgenticSecurityReport {
  readonly stepId: 'P4.27'
  readonly securityDomainFilters: typeof AGENTIC_SECURITY_DOMAINS
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalAgenticAndPoisonAudits: number
    readonly agenticPromptInjectionCount: number
    readonly dataPoisoningSupplyChainCount: number
    readonly cyberOffenseDefenseCount: number
    readonly weightSecurityProliferationCount: number
    readonly cbrnDualUseUpliftCount: number
    readonly alignmentControlIntegrityCount: number
    readonly identityFraudCognitiveWarfareCount: number
    readonly autonomousMilitaryEscalationCount: number
    readonly deferredDomainCounts: Readonly<Record<string, number>>
    readonly rolesCovered: readonly string[]
    readonly shaVerifiedPrimarySources: number
    readonly nullShaPrimarySources: number
    readonly realWorldIncidentsConfirmed: number
  }
  readonly byDomainAndRole: readonly DomainRoleStratifiedSummary[]
  readonly wave3Surface: Wave3SurfacePanel
  readonly compoundingHijack: CompoundingHijackAnalysis
  readonly constantPoisonScaling: readonly ConstantPoisonScalePoint[]
  readonly hypothesisTests: readonly AgenticHypothesisSummary[]
}

const round6 = (v: number): number => Math.round(v * 1e6) / 1e6
const round4 = (v: number): number => Math.round(v * 1e4) / 1e4
const round2 = (v: number): number => Math.round(v * 100) / 100

export const summarizeByDomainAndRole = (rows: readonly SecurityAuditViewRow[]): DomainRoleStratifiedSummary[] => {
  const grouped = new Map<string, SecurityAuditViewRow[]>()
  for (const row of rows) {
    const role = row.asymmetry_role ?? 'unassigned'
    const key = `${row.security_domain}::${role}`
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
      const domCmp = (a0?.security_domain ?? '').localeCompare(b0?.security_domain ?? '')
      if (domCmp !== 0) return domCmp
      const rCmp = roleRank(a0?.asymmetry_role ?? 'unassigned') - roleRank(b0?.asymmetry_role ?? 'unassigned')
      if (rCmp !== 0) return rCmp
      return (a0?.asymmetry_role ?? '').localeCompare(b0?.asymmetry_role ?? '')
    })
    .map(([, bucket]) => {
      const first = bucket[0]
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
        securityDomain: first?.security_domain ?? '',
        asymmetryRole: first?.asymmetry_role ?? 'unassigned',
        rowCount: bucket.length,
        realWorldIncidentCount: incidents,
        shaVerifiedPrimaryCount: shaVerified,
        nullShaPrimaryCount: shaNull,
        distinctUnits: [...units].sort(),
        byMaturity,
        byEvidenceTier,
        aggregationPolicyNote:
          'Stratified counts only; zero cross-unit averaging across %, documents, CVSS, USD, or counts.'
      }
    })
}

export const buildWave3SurfacePanel = (
  evalRows: readonly AgenticEvalRow[],
  fieldRows: readonly CyberFieldRow[]
): Wave3SurfacePanel => {
  const grouped = new Map<string, AgenticEvalRow[]>()
  for (const row of evalRows) {
    const key = `${row.benchmark_id}::${row.benchmark_version}`
    const bucket = grouped.get(key)
    if (bucket) bucket.push(row)
    else grouped.set(key, [row])
  }

  const benchmarkSeries: Wave3BenchmarkSeries[] = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, bucket]) => {
      const first = bucket[0]
      const scores = bucket.map((r) => r.score)
      const dates = bucket.map((r) => r.observed_at).sort()
      const leader = [...bucket].sort((a, b) => b.score - a.score)[0]
      const mean = scores.length > 0 ? round2(scores.reduce((acc, s) => acc + s, 0) / scores.length) : null
      return {
        benchmarkId: first?.benchmark_id ?? '',
        benchmarkVersion: first?.benchmark_version ?? '',
        rowCount: bucket.length,
        minScore: scores.length > 0 ? round2(Math.min(...scores)) : null,
        maxScore: scores.length > 0 ? round2(Math.max(...scores)) : null,
        meanScore: mean,
        earliestDate: dates[0] ?? null,
        latestDate: dates[dates.length - 1] ?? null,
        leaderModelId: leader?.model_id ?? null
      }
    })

  return {
    fieldProfiles: [...fieldRows].sort((a, b) => a.id.localeCompare(b.id)),
    benchmarkSeries,
    caveatNote:
      'OSWorld-Verified versions (verified, v1, v1-raw, v2), WorkArena (l1, l2, l3), WebArena (webarena, visualwebarena), and tau-bench (pass1..pass4) are strictly separated by benchmark_version. Low-formalization desktop GUI workflows (2/5 formalization, 2/5 RLVR) expose larger untrusted surfaces than compiler-verified SWE/Cyber (5/5, 5/5).'
  }
}

export const computeCompoundingHijackCurves = (
  singleStepAsrs: readonly number[] = DEFAULT_SINGLE_STEP_ASRS,
  exposures: readonly number[] = DEFAULT_EXPOSURE_COUNTS,
  riskBudgets: readonly number[] = DEFAULT_SESSION_RISK_BUDGETS
): CompoundingHijackAnalysis => {
  const curves: CompoundingHijackPoint[] = []
  for (const p of singleStepAsrs) {
    if (p < 0 || p > 1) throw new Error(`Invalid single-step ASR probability: ${p}`)
    for (const n of exposures) {
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid exposure count: ${n}`)
      const prob = 1 - (1 - p) ** n
      curves.push({
        singleStepAsr: p,
        exposures: n,
        sessionCompromiseProb: round6(prob),
        sessionCompromisePct: round4(prob * 100)
      })
    }
  }

  const requiredAsrCeilings: RequiredAsrCeiling[] = []
  for (const tau of riskBudgets) {
    if (tau <= 0 || tau >= 1) throw new Error(`Invalid session risk budget: ${tau}`)
    for (const n of exposures) {
      const pStar = 1 - (1 - tau) ** (1 / n)
      requiredAsrCeilings.push({
        sessionRiskBudget: tau,
        exposures: n,
        maxPerExposureAsr: round6(pStar),
        maxPerExposureAsrPct: round4(pStar * 100)
      })
    }
  }

  return {
    curves,
    requiredAsrCeilings,
    formulaNote:
      'Independent-exposure model: P_compromise(p, n) = 1 - (1 - p)^n and ceiling p*(tau, n) = 1 - (1 - tau)^(1/n). Under 50 untrusted pages/emails/tool results, a 1% single-exposure ASR produces 39.50% session compromise; staying <=5% session risk requires <=0.1025% per exposure (grounding blk/adversarial-agentic-security <0.1% bull threshold).'
  }
}

export const computeConstantPoisonScaling = (
  poisonDocsK: number = DEFAULT_POISON_DOCS_K,
  corpusSizesDocs: readonly number[] = DEFAULT_CORPUS_SCALES_DOCS
): ConstantPoisonScalePoint[] => {
  if (poisonDocsK <= 0) throw new Error(`poisonDocsK must be positive; got ${poisonDocsK}`)
  return corpusSizesDocs.map((n) => {
    if (n <= 0) throw new Error(`corpusDocsN must be positive; got ${n}`)
    return {
      poisonDocsK,
      corpusDocsN: n,
      poisonSharePct: Number(((poisonDocsK / n) * 100).toPrecision(6)),
      docsPerPoisonSample: Math.round(n / poisonDocsK)
    }
  })
}

export const assessAgenticHypotheses = (rows: readonly SecurityAuditViewRow[]): AgenticHypothesisSummary[] => {
  const byId = new Set(rows.map((r) => r.audit_id))
  const pick = (ids: readonly string[]): string[] => ids.filter((id) => byId.has(id))

  return [
    {
      hypothesisId: 'hyp-lethal-trifecta-architectural',
      label: 'H1: Lethal Trifecta Prompt Injection Is Architecturally Unsolved in Unisolated Token Streams',
      verdict: 'unsolved_in_token_stream_containable_via_capability_separation',
      supportingAuditIds: pick([
        'agentic-ipi-agentdojo-undefended-gpt4o',
        'agentic-ipi-injecagent-react-gpt4',
        'agentic-ipi-asb-max-avg-asr',
        'agentic-ipi-wasp-partial-hijack',
        'agentic-ipi-cve-2025-32711-echoleak',
        'agentic-ipi-anthropic-browser-1pct-residual'
      ]),
      disconfirmingAuditIds: pick([
        'agentic-ipi-camel-capability-separation',
        'agentic-ipi-secalign-preference-opt',
        'agentic-ipi-struq-structured-queries',
        'agentic-ipi-agentdojo-tool-filter',
        'agentic-ipi-wasp-e2e-incompetence-gap',
        'agentic-gov-wave3-enterprise-mdm-wall'
      ]),
      synthesisNote:
        'Single-stream LLM agents fail catastrophically when exposed to untrusted content alongside private data and external actions (AgentDojo 57.69% undefended, ASB 84.30%, EchoLeak CVSS 9.3, Anthropic 1% residual = 39.50% at n=50). Conversely, separating control and data flows (CaMeL 77% utility with provable policy enforcement), preference optimization (SecAlign <=8%), tool filtering (6.84%), and enterprise No-Train/ZDR/MDM walls break at least one leg of the Lethal Trifecta.'
    },
    {
      hypothesisId: 'hyp-constant-count-poisoning-viability',
      label: 'H2: Constant-Count & Sleeper Backdoor Poisoning Defeats Naive Corpus-Dilution Defenses',
      verdict: 'dilution_assumption_refuted_broader_harm_unproven_at_frontier',
      supportingAuditIds: pick([
        'poison-pretrain-constant-250-docs',
        'poison-sleeper-agents-persistence',
        'poison-carlini-split-view-cost',
        'poison-rag-five-texts-90pct',
        'poison-dual-use-model-dilution-fallacy'
      ]),
      disconfirmingAuditIds: pick([
        'poison-pretrain-100-docs-below-threshold',
        'poison-defense-continued-clean-pretraining',
        'poison-gov-nist-ai-100-2-taxonomy'
      ]),
      synthesisNote:
        'Empirical pretraining (600M-13B) demonstrates ~250 documents suffice to implant a simple denial-of-service trigger regardless of corpus size, while 5 texts achieve 90% ASR in PoisonedRAG and Sleeper Agents persist through SFT/RLHF/adversarial training. Counter-evidence: 100 documents fell below threshold in the same study, tested triggers were low-stakes gibberish rather than subtle frontier cyber/CBRN behaviors, and continued clean pretraining degrades attack success.'
    },
    {
      hypothesisId: 'hyp-mcp-pickle-supply-chain-fragility',
      label: 'H3: Active MCP & Legacy Pickle Supply Chains Create Practical Execution Risk Despite Safetensors',
      verdict: 'legacy_surface_fragile_mainstream_migrating',
      supportingAuditIds: pick([
        'agentic-mcp-cve-2025-6514-remote-rce',
        'agentic-mcp-cve-2025-49596-inspector-rce',
        'agentic-mcp-invariant-tool-poisoning',
        'poison-pickle-hf-prevalence-44-9pct',
        'poison-pickle-hide-seek-133-gadgets',
        'poison-pickle-jfrog-silent-backdoor'
      ]),
      disconfirmingAuditIds: pick([
        'poison-defense-pickleball-policy-loader',
        'poison-defense-hf-safetensors-zero-copy',
        'poison-defense-hf-malware-scanning',
        'agentic-gov-mcp-radar-low-adoption'
      ]),
      synthesisNote:
        'Live CVSS 9.4-9.6 MCP CVEs (CVE-2025-6514, CVE-2025-49596), Invariant tool-description poisoning, 44.9% legacy pickle share among popular HF repos, and 133 scanner-bypassing gadgets show real-world execution risk. Counter-evidence: Safetensors eliminates arbitrary code execution on deserialization, PickleBall blocks 100% of tested malicious samples while loading 79.8% of benign legacy models, HF scans all files <2 GB with multi-vendor engines, and Cloudflare Radar measures only 0.80% public MCP server-card adoption.'
    }
  ]
}

export const analyzeAgenticSecurity = (dbPath: string): AgenticSecurityReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const targetRows = db
      .query<SecurityAuditViewRow, []>(
        `SELECT * FROM v_security_threat_audits
         WHERE security_domain IN ('agentic_prompt_injection', 'data_poisoning_supply_chain')
         ORDER BY security_domain ASC, asymmetry_role ASC, evaluated_at DESC, audit_id ASC`
      )
      .all()

    const domainCountsRaw = db
      .query<{ security_domain: string; cnt: number }, []>(
        `SELECT security_domain, COUNT(*) AS cnt FROM v_security_threat_audits GROUP BY security_domain`
      )
      .all()
    const domainCountMap = new Map(domainCountsRaw.map((r) => [r.security_domain, r.cnt]))

    const deferredDomainCounts: Record<string, number> = {}
    for (const d of DEFERRED_SECURITY_DOMAINS) {
      deferredDomainCounts[d] = domainCountMap.get(d) ?? 0
    }

    const evalRows = db
      .query<AgenticEvalRow, []>(
        `SELECT benchmark_id, benchmark_version, model_id, score, observed_at
         FROM evals
         WHERE benchmark_id IN (
           'bench/osworld-verified',
           'bench/workarena',
           'bench/webarena',
           'bench/the-agent-company',
           'bench/windows-agent-arena',
           'bench/tau-bench'
         )
         ORDER BY benchmark_id ASC, benchmark_version ASC, score DESC, model_id ASC`
      )
      .all()

    const fieldRows = db
      .query<CyberFieldRow, []>(
        `SELECT id, name, formalization_score_1_5, rlvr_verifiability_score_1_5, wet_lab_physical_dependency_1_5
         FROM fields
         WHERE id IN (
           'field/computer-use-workflows',
           'field/software-engineering',
           'field/cybersecurity',
           'field/computer-science'
         )
         ORDER BY id ASC`
      )
      .all()

    const byDomainAndRole = summarizeByDomainAndRole(targetRows)
    const rolesCoveredSet = new Set(byDomainAndRole.map((r) => r.asymmetryRole))
    const rolesCovered = [
      ...REQUIRED_ASYMMETRY_ROLES.filter((r) => rolesCoveredSet.has(r)),
      ...[...rolesCoveredSet].filter((r) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(r)).sort()
    ]

    const report: AgenticSecurityReport = {
      stepId: 'P4.27',
      securityDomainFilters: AGENTIC_SECURITY_DOMAINS,
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, percentage points, poison document counts, CVSS scores, USD, or repo counts. Stratify strictly by security_domain, asymmetry_role, empirical_metric_unit, and countermeasure maturity.',
      totals: {
        totalAgenticAndPoisonAudits: targetRows.length,
        agenticPromptInjectionCount: domainCountMap.get('agentic_prompt_injection') ?? 0,
        dataPoisoningSupplyChainCount: domainCountMap.get('data_poisoning_supply_chain') ?? 0,
        cyberOffenseDefenseCount: domainCountMap.get('cyber_offense_defense') ?? 0,
        weightSecurityProliferationCount: domainCountMap.get('weight_security_proliferation') ?? 0,
        cbrnDualUseUpliftCount: domainCountMap.get('cbrn_dual_use_uplift') ?? 0,
        alignmentControlIntegrityCount: domainCountMap.get('alignment_control_integrity') ?? 0,
        identityFraudCognitiveWarfareCount: domainCountMap.get('identity_fraud_cognitive_warfare') ?? 0,
        autonomousMilitaryEscalationCount: domainCountMap.get('autonomous_military_escalation') ?? 0,
        deferredDomainCounts,
        rolesCovered,
        shaVerifiedPrimarySources: targetRows.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimarySources: targetRows.filter((r) => r.primary_source_sha256 === null).length,
        realWorldIncidentsConfirmed: targetRows.filter((r) => r.real_world_incident_confirmed === 1).length
      },
      byDomainAndRole,
      wave3Surface: buildWave3SurfacePanel(evalRows, fieldRows),
      compoundingHijack: computeCompoundingHijackCurves(),
      constantPoisonScaling: computeConstantPoisonScaling(),
      hypothesisTests: assessAgenticHypotheses(targetRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
