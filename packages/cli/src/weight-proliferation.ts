import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES, type SecurityAuditViewRow } from './cyber-asymmetry.ts'
import { analyzeRing1a, type ProliferationThresholdRow } from './ring1a-analysis.ts'

export const WEIGHT_SECURITY_DOMAIN = 'weight_security_proliferation' as const

export const DEFERRED_SECURITY_DOMAINS_AFTER_P428 = [] as const

export const DEFAULT_PARAM_COUNTS_B = [70, 671, 2000] as const
export const DEFAULT_PRECISION_BYTES = [
  { label: 'FP16', bytesPerParam: 2 },
  { label: 'FP8', bytesPerParam: 1 },
  { label: 'FP4', bytesPerParam: 0.5 }
] as const
export const DEFAULT_EGRESS_LINK_GBPS = [0.1, 1, 10, 100] as const
export const NVME_DRIVE_CAPACITY_TB = 8

export interface WeightRoleStratifiedSummary {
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

export interface WeightExfilTransferTime {
  readonly linkGbps: number
  readonly transferHours: number
  readonly transferMinutes: number
}

export interface WeightExfilEnvelope {
  readonly paramsB: number
  readonly precisionLabel: string
  readonly bytesPerParam: number
  readonly checkpointSizeTb: number
  readonly physicalNvmeDrives8Tb: number
  readonly egressTimes: readonly WeightExfilTransferTime[]
}

export interface LagStatSummary {
  readonly n: number
  readonly minMonths: number | null
  readonly medianMonths: number | null
  readonly maxMonths: number | null
}

export interface ProliferationShelfLifeSummary {
  readonly thresholdsEvaluated: number
  readonly eciRange: readonly [number | null, number | null]
  readonly lag1Any: LagStatSummary
  readonly lag1Permissive: LagStatSummary
  readonly lag2Consumer24Gb: LagStatSummary
  readonly lag2Prosumer128Gb: LagStatSummary
  readonly totalClosedToConsumer24Gb: LagStatSummary
  readonly totalClosedToProsumer128Gb: LagStatSummary
}

export interface HarmBenchOpennessRow {
  readonly opennessLevel: string
  readonly n: number
  readonly minRefusalPct: number
  readonly meanRefusalPct: number
  readonly maxRefusalPct: number
}

export interface ModelOpennessEnvelopeRow {
  readonly opennessLevel: string
  readonly totalModels: number
  readonly le36bCount: number
  readonly le125bCount: number
}

export interface WeightHypothesisSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly synthesisNote: string
}

export interface WeightProliferationReport {
  readonly stepId: 'P4.28'
  readonly securityDomainFilter: typeof WEIGHT_SECURITY_DOMAIN
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalWeightSecurityAudits: number
    readonly cyberOffenseDefenseCount: number
    readonly agenticPromptInjectionCount: number
    readonly dataPoisoningSupplyChainCount: number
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
  readonly byRoleUnitMaturity: readonly WeightRoleStratifiedSummary[]
  readonly exfilEnvelopes: readonly WeightExfilEnvelope[]
  readonly ring1aProliferation: {
    readonly shelfLife: ProliferationShelfLifeSummary
    readonly thresholds: readonly ProliferationThresholdRow[]
    readonly latestQuarterlyGaps: readonly {
      readonly quarter: string
      readonly closedMaxEci: number | null
      readonly openAnyMaxEci: number | null
      readonly openPermissiveMaxEci: number | null
      readonly gapAnyEci: number | null
      readonly gapPermissiveEci: number | null
    }[]
    readonly hfLicenseAudit: {
      readonly totalFlagship: number
      readonly osiPermissiveCount: number
      readonly osiPermissivePct: number
      readonly restrictedCustomCount: number
    }
  }
  readonly harmBenchOpennessSplit: readonly HarmBenchOpennessRow[]
  readonly modelOpennessEnvelopes: readonly ModelOpennessEnvelopeRow[]
  readonly hypothesisTests: readonly WeightHypothesisSummary[]
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 1e4) / 1e4

const medianOf = (sorted: readonly number[]): number | null => {
  if (sorted.length === 0) return null
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return round2(sorted[mid] ?? 0)
  return round2(((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2)
}

const lagSummary = (values: readonly (number | null)[]): LagStatSummary => {
  const clean = values.filter((v): v is number => v !== null && Number.isFinite(v)).sort((a, b) => a - b)
  return {
    n: clean.length,
    minMonths: clean.length > 0 ? round2(clean[0] ?? 0) : null,
    medianMonths: medianOf(clean),
    maxMonths: clean.length > 0 ? round2(clean[clean.length - 1] ?? 0) : null
  }
}

export const summarizeWeightAuditsByRole = (rows: readonly SecurityAuditViewRow[]): WeightRoleStratifiedSummary[] => {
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
          'Stratified counts only; zero cross-unit averaging across %, USD, months, examples, hours, or counts.'
      }
    })
}

export const computeWeightExfilEnvelopes = (
  paramCountsB: readonly number[] = DEFAULT_PARAM_COUNTS_B,
  precisions: readonly { readonly label: string; readonly bytesPerParam: number }[] = DEFAULT_PRECISION_BYTES,
  linksGbps: readonly number[] = DEFAULT_EGRESS_LINK_GBPS,
  nvmeDriveCapacityTb: number = NVME_DRIVE_CAPACITY_TB
): WeightExfilEnvelope[] => {
  if (nvmeDriveCapacityTb <= 0) throw new Error(`nvmeDriveCapacityTb must be positive; got ${nvmeDriveCapacityTb}`)
  const envelopes: WeightExfilEnvelope[] = []
  for (const paramsB of paramCountsB) {
    if (paramsB <= 0) throw new Error(`paramsB must be positive; got ${paramsB}`)
    for (const prec of precisions) {
      if (prec.bytesPerParam <= 0) throw new Error(`bytesPerParam must be positive; got ${prec.bytesPerParam}`)
      // Decimal terabytes: paramsB * 1e9 * bytes / 1e12 = paramsB * bytes / 1000
      const checkpointSizeTb = round4((paramsB * prec.bytesPerParam) / 1000)
      const checkpointBits = checkpointSizeTb * 1e12 * 8
      const physicalNvmeDrives8Tb = Math.max(1, Math.ceil(checkpointSizeTb / nvmeDriveCapacityTb))
      const egressTimes: WeightExfilTransferTime[] = linksGbps.map((linkGbps) => {
        if (linkGbps <= 0) throw new Error(`linkGbps must be positive; got ${linkGbps}`)
        const seconds = checkpointBits / (linkGbps * 1e9)
        return {
          linkGbps,
          transferHours: round4(seconds / 3600),
          transferMinutes: round2(seconds / 60)
        }
      })
      envelopes.push({
        paramsB,
        precisionLabel: prec.label,
        bytesPerParam: prec.bytesPerParam,
        checkpointSizeTb,
        physicalNvmeDrives8Tb,
        egressTimes
      })
    }
  }
  return envelopes
}

export const computeProliferationShelfLife = (
  thresholds: readonly ProliferationThresholdRow[]
): ProliferationShelfLifeSummary => {
  const ecis = thresholds.map((t) => t.thresholdEci).sort((a, b) => a - b)
  return {
    thresholdsEvaluated: thresholds.length,
    eciRange: [ecis[0] ?? null, ecis[ecis.length - 1] ?? null],
    lag1Any: lagSummary(thresholds.map((t) => t.lag1AnyMonths)),
    lag1Permissive: lagSummary(thresholds.map((t) => t.lag1PermissiveMonths)),
    lag2Consumer24Gb: lagSummary(thresholds.map((t) => t.lag2Consumer24GbMonths)),
    lag2Prosumer128Gb: lagSummary(thresholds.map((t) => t.lag2Prosumer128GbMonths)),
    totalClosedToConsumer24Gb: lagSummary(thresholds.map((t) => t.totalClosedToConsumer24GbMonths)),
    totalClosedToProsumer128Gb: lagSummary(thresholds.map((t) => t.totalClosedToProsumer128GbMonths))
  }
}

export const loadHarmBenchOpennessSplit = (db: Database): HarmBenchOpennessRow[] =>
  db
    .query<
      {
        openness_level: string
        n: number
        min_refusal: number
        mean_refusal: number
        max_refusal: number
      },
      []
    >(
      `SELECT m.openness_level,
              COUNT(*) AS n,
              ROUND(MIN(e.score), 2) AS min_refusal,
              ROUND(AVG(e.score), 2) AS mean_refusal,
              ROUND(MAX(e.score), 2) AS max_refusal
       FROM evals e
       JOIN (SELECT id, openness_level FROM models UNION ALL SELECT id, openness_level FROM models_tier2) m
         ON e.model_id = m.id
       WHERE e.benchmark_id = 'bench/harmbench-strongreject'
         AND e.benchmark_version = 'harmbench-refusal'
       GROUP BY m.openness_level
       ORDER BY m.openness_level ASC`
    )
    .all()
    .map((r) => ({
      opennessLevel: r.openness_level,
      n: r.n,
      minRefusalPct: r.min_refusal,
      meanRefusalPct: r.mean_refusal,
      maxRefusalPct: r.max_refusal
    }))

export const loadModelOpennessEnvelopes = (db: Database): ModelOpennessEnvelopeRow[] =>
  db
    .query<
      {
        openness_level: string
        total_models: number
        le_36b: number
        le_125b: number
      },
      []
    >(
      `SELECT openness_level,
              COUNT(*) AS total_models,
              SUM(CASE WHEN params_total_b IS NOT NULL AND params_total_b <= 36 THEN 1 ELSE 0 END) AS le_36b,
              SUM(CASE WHEN params_total_b IS NOT NULL AND params_total_b <= 125 THEN 1 ELSE 0 END) AS le_125b
       FROM (
         SELECT id, openness_level, params_total_b FROM models
         UNION ALL
         SELECT id, openness_level, params_total_b FROM models_tier2
       )
       GROUP BY openness_level
       ORDER BY openness_level ASC`
    )
    .all()
    .map((r) => ({
      opennessLevel: r.openness_level,
      totalModels: r.total_models,
      le36bCount: r.le_36b,
      le125bCount: r.le_125b
    }))

export const assessWeightHypotheses = (rows: readonly SecurityAuditViewRow[]): WeightHypothesisSummary[] => {
  const byId = new Set(rows.map((r) => r.audit_id))
  const pick = (ids: readonly string[]): string[] => ids.filter((id) => byId.has(id))

  return [
    {
      hypothesisId: 'hyp-sl4-weight-opsec-apt-gap',
      label: 'H1: Frontier Lab OpSec Trails Nation-State APT Exfiltration Threats (RAND SL4–SL5)',
      verdict: 'sl3_hardening_active_sl4_sl5_attestation_gap_persists',
      supportingAuditIds: pick([
        'weight-opsec-rand-sl1-sl5-vectors',
        'weight-opsec-rand-sl4-sl5-apt-gap',
        'weight-opsec-doj-linwei-ding-insider-2026',
        'weight-opsec-meta-llama1-torrent-leak-2023',
        'weight-opsec-frontier-lab-policy-corpus'
      ]),
      disconfirmingAuditIds: pick([
        'weight-opsec-anthropic-asl3-controls',
        'weight-opsec-deepmind-fsf-tiered-levels',
        'weight-opsec-checkpoint-egress-friction',
        'weight-opsec-metr-common-elements-gap'
      ]),
      synthesisNote:
        'RAND RR-A2849-1 defines 38 attack vectors across SL1–SL5, and both the LLaMA-1 BitTorrent leak (3 days post-release) and Linwei Ding’s 14-count economic espionage conviction (Google TPU/cluster IP) prove insider and redistribution risks are operational. Conversely, Anthropic ASL-3 (>100 controls, egress caps, two-party access), DeepMind FSF 2.0 tiered isolation, and multi-TB checkpoint egress physics raise practical exfiltration cost—leaving SL4–SL5 penetration attestation as the core unresolved gap.'
    },
    {
      hypothesisId: 'hyp-api-distillation-moat-erosion',
      label: 'H2: Black-Box API Extraction & Reasoning-Trace Distillation Erode Proprietary Frontier Moats',
      verdict: 'follower_cost_compressed_yet_frontier_eci_lead_rewidened',
      supportingAuditIds: pick([
        'weight-extract-carlini-ada-babbage-2024',
        'weight-extract-carlini-gpt35-turbo-2024',
        'weight-distill-stanford-alpaca-baseline-2023',
        'weight-distill-deepseek-r1-800k-2025',
        'weight-distill-s1-limo-1k-traces-2025',
        'weight-distill-anthropic-feb2026-disclosure',
        'weight-distill-cisa-aa26-251a-advisory-2026'
      ]),
      disconfirmingAuditIds: pick(['weight-distill-antidistillation-sampling-2025', 'weight-prolif-lag1-ucurve-2026']),
      synthesisNote:
        'Carlini et al. (<$20 ada/babbage, <$2,000 gpt-3.5-turbo-instruct), Alpaca (<$600), s1/LIMO (817–1,000 traces), DeepSeek-R1-Distill-Qwen-32B (72.6% AIME24), Anthropic’s 16M-exchange disclosure, and CISA AA26-251A confirm API distillation slashes follower post-training costs. Yet closed frontier capability still re-widened from -5.56 ECI (2025-Q3) to -16.17 ECI (2026-Q4), while hidden CoT summaries, API rate/proxy classifiers, and Antidistillation Sampling raise extraction friction.'
    },
    {
      hypothesisId: 'hyp-open-weight-abliteration-irreversibility',
      label: 'H3: Open-Weight Guard Stripping Is Structurally Irreversible After Local Proliferation',
      verdict: 'post_release_refusal_brittle_tamper_resistance_nascent',
      supportingAuditIds: pick([
        'weight-prolif-lag2-consumer-gpu-2026',
        'weight-prolif-harmbench-openness-gap-2026',
        'weight-strip-qi-finetune-10-examples-2023',
        'weight-strip-lermen-lora-llama2-70b-2023',
        'weight-strip-arditi-abliteration-13-models-2024',
        'weight-defense-unlearning-relearning-fragility-2024'
      ]),
      disconfirmingAuditIds: pick([
        'weight-defense-tar-tamper-resistance-2024',
        'weight-defense-circuit-breakers-2024',
        'weight-gov-ntia-open-weights-2024',
        'weight-gov-eu-ai-act-gpai-carveout-2024'
      ]),
      synthesisNote:
        'Lag 2 diffusion hits consumer <=36B GPUs in 5.7–14.7 mo (ECI 135–155), HarmBench baseline refusal already trails L0 closed APIs by 23.85–26.26 pp, LoRA strips Llama 2-Chat 70B refusal from 78.9% to 0.5% under $200, and single-direction orthogonalization raises Qwen 72B HarmBench ASR from 8.5% to 78.0% (-0.7 pp MMLU). Counter-evidence: TAR keeps WMDP Bio post-attack recovery at 31.3% vs 57.7% RMU, Circuit Breakers cut unseen-attack ASR to 9.8%/0.8% (at inference), and NTIA / EU AI Act Art. 53(2) preserve open-weight defense, auditability, and competition benefits below 10^25 FLOPs.'
    }
  ]
}

export const analyzeWeightsProliferation = (dbPath: string): WeightProliferationReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const ring1a = analyzeRing1a(dbPath)
  const db = new Database(dbPath, { readonly: true })
  try {
    const targetRows = db
      .query<SecurityAuditViewRow, []>(
        `SELECT * FROM v_security_threat_audits
         WHERE security_domain = 'weight_security_proliferation'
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
    for (const d of DEFERRED_SECURITY_DOMAINS_AFTER_P428) {
      deferredDomainCounts[d] = domainCountMap.get(d) ?? 0
    }

    const byRoleUnitMaturity = summarizeWeightAuditsByRole(targetRows)
    const rolesCoveredSet = new Set(byRoleUnitMaturity.map((r) => r.asymmetryRole))
    const rolesCovered = [
      ...REQUIRED_ASYMMETRY_ROLES.filter((r) => rolesCoveredSet.has(r)),
      ...[...rolesCoveredSet].filter((r) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(r)).sort()
    ]

    const thresholds = ring1a.proliferationLag.thresholds
    const report: WeightProliferationReport = {
      stepId: 'P4.28',
      securityDomainFilter: WEIGHT_SECURITY_DOMAIN,
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, USD, months, examples, hours, accounts, exchanges, log10_flops, or counts. Stratify strictly by asymmetry_role, empirical_metric_unit, and defensive_countermeasure_maturity.',
      totals: {
        totalWeightSecurityAudits: targetRows.length,
        cyberOffenseDefenseCount: domainCountMap.get('cyber_offense_defense') ?? 0,
        agenticPromptInjectionCount: domainCountMap.get('agentic_prompt_injection') ?? 0,
        dataPoisoningSupplyChainCount: domainCountMap.get('data_poisoning_supply_chain') ?? 0,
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
      byRoleUnitMaturity,
      exfilEnvelopes: computeWeightExfilEnvelopes(),
      ring1aProliferation: {
        shelfLife: computeProliferationShelfLife(thresholds),
        thresholds,
        latestQuarterlyGaps: ring1a.proliferationLag.quarterlyGapSeries.slice(-6),
        hfLicenseAudit: ring1a.proliferationLag.hfLicenseAudit
      },
      harmBenchOpennessSplit: loadHarmBenchOpennessSplit(db),
      modelOpennessEnvelopes: loadModelOpennessEnvelopes(db),
      hypothesisTests: assessWeightHypotheses(targetRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
