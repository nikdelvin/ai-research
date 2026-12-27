import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES, type SecurityAuditViewRow } from './cyber-asymmetry.ts'

export const IDENTITY_SECURITY_DOMAIN = 'identity_fraud_cognitive_warfare' as const
export const MILITARY_SECURITY_DOMAIN = 'autonomous_military_escalation' as const
export const ALL_SECURITY_DOMAINS_POPULATED = 8 as const

export const P431_SOCIOLOGY_METRICS = [
  'deepfake_fraud_incident_share_pct',
  'kyc_biometric_bypass_rate_pct',
  'spear_phishing_click_rate_pct',
  'autonomous_uav_annual_production_count'
] as const

export const P431_POLICY_FRICTION_DOMAINS = ['identity_deepfake_provenance', 'autonomous_military_governance'] as const

export interface IdentityMilitaryRoleStratifiedSummary {
  readonly securityDomain: string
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

export interface IdentityVerificationTaxInput {
  readonly scenarioId: string
  readonly label: string
  readonly syntheticAttackSharePct: number
  readonly rawBiometricBypassRatePct: number
  readonly c2paStrippingRatePct: number
  readonly hardwareAttestedCoveragePct: number
  readonly verificationCostUsdPerTx: number
}

export interface IdentityVerificationTaxResult extends IdentityVerificationTaxInput {
  readonly c2paSurvivalEffectivePct: number
  readonly residualBreachRatePct: number
  readonly verificationTaxUsdPerThousandTx: number
}

export interface C2DecisionCompressionInput {
  readonly scenarioId: string
  readonly label: string
  readonly sensorAlertsPerHour: number
  readonly humanReviewSecondsPerAlert: number
  readonly availableOperators: number
  readonly decisionDeadlineSeconds: number
  readonly detectorFalsePositiveRatePct: number
}

export interface C2DecisionCompressionResult extends C2DecisionCompressionInput {
  readonly requiredOperators: number
  readonly oversightFeasibilityRatio: number
  readonly expectedFalsePositivesPerHr: number
  readonly rubberStampOverloadFlag: boolean
}

export interface Ring1bTrustBotBaselines {
  readonly c2paTotalProductsLatest: number | null
  readonly c2paActiveGenerators: number | null
  readonly c2paActiveValidators: number | null
  readonly c2paLevel2HardwareGenerators: number | null
  readonly c2paTrustListRootCas: number | null
  readonly cloudflareHtmlBotGlobalPct: number | null
  readonly cloudflareHtmlBotFixedCohortPct: number | null
  readonly cloudflareContentSignalsPct: number | null
  readonly impervaBadBot2018Pct: number | null
  readonly impervaBadBot2025Pct: number | null
  readonly ahrefsNewPagesAnyAiPct: number | null
  readonly deezerDailyAiMusicLatestPct: number | null
}

export interface P431SociologyMetricSummary {
  readonly metricName: string
  readonly rowCount: number
  readonly minVal: number | null
  readonly maxVal: number | null
  readonly units: readonly string[]
}

export interface P431PolicyMilestoneRow {
  readonly event_id: string
  readonly date: string
  readonly country_iso2: string
  readonly friction_domain: string
  readonly impact_direction: string
  readonly docket_or_statute_id: string | null
  readonly legal_posture: string | null
}

export interface CyberPhishingRctSummaryRow {
  readonly study_id: string
  readonly measured_effect_pct: number | null
  readonly control_baseline: string | null
}

export interface IdentityMilitaryHypothesisSummary {
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingAuditIds: readonly string[]
  readonly disconfirmingAuditIds: readonly string[]
  readonly synthesisNote: string
}

export interface IdentityMilitaryReport {
  readonly stepId: 'P4.31'
  readonly securityDomainFilters: readonly [typeof IDENTITY_SECURITY_DOMAIN, typeof MILITARY_SECURITY_DOMAIN]
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalP431Audits: number
    readonly identityFraudCognitiveWarfareCount: number
    readonly autonomousMilitaryEscalationCount: number
    readonly cyberOffenseDefenseCount: number
    readonly agenticPromptInjectionCount: number
    readonly dataPoisoningSupplyChainCount: number
    readonly weightSecurityProliferationCount: number
    readonly cbrnDualUseUpliftCount: number
    readonly alignmentControlIntegrityCount: number
    readonly populatedDomainsCount: number
    readonly deferredDomainsCount: number
    readonly identityRolesCovered: readonly string[]
    readonly militaryRolesCovered: readonly string[]
    readonly shaVerifiedPrimarySources: number
    readonly nullShaPrimarySources: number
    readonly realWorldIncidentsConfirmed: number
    readonly p431SociologyIndicatorCount: number
    readonly p431PolicyMilestoneCount: number
    readonly identityPolicyCount: number
    readonly militaryPolicyCount: number
  }
  readonly byDomainRoleUnitMaturity: readonly IdentityMilitaryRoleStratifiedSummary[]
  readonly identityVerificationTaxModel: readonly IdentityVerificationTaxResult[]
  readonly c2DecisionCompressionModel: readonly C2DecisionCompressionResult[]
  readonly crossRingCoupling: {
    readonly ring1bTrustAndBots: Ring1bTrustBotBaselines
    readonly p431SociologySummary: readonly P431SociologyMetricSummary[]
    readonly p431PolicyMilestones: readonly P431PolicyMilestoneRow[]
    readonly cyberPhishingGroundTruth: readonly CyberPhishingRctSummaryRow[]
  }
  readonly hypothesisTests: readonly IdentityMilitaryHypothesisSummary[]
}

const round4 = (n: number): number => Math.round(n * 10_000) / 10_000
const round2 = (n: number): number => Math.round(n * 100) / 100

const assertPctRange = (name: string, v: number): void => {
  if (!Number.isFinite(v) || v < 0 || v > 100) {
    throw new Error(`${name} must be finite within [0, 100]; got ${v}`)
  }
}

const DEFAULT_VERIFICATION_TAX_SCENARIOS: readonly IdentityVerificationTaxInput[] = [
  {
    scenarioId: 'unverified_voice_video_baseline',
    label: 'Unverified Voice/Video Call (no C2PA, no OOB callback)',
    syntheticAttackSharePct: 5.0,
    rawBiometricBypassRatePct: 35.0,
    c2paStrippingRatePct: 95.0,
    hardwareAttestedCoveragePct: 2.71,
    verificationCostUsdPerTx: 0.05
  },
  {
    scenarioId: 'social_media_stripped_soft_binding',
    label: 'Social Re-Encode + Software C2PA (high stripping, 2.71% L2)',
    syntheticAttackSharePct: 5.0,
    rawBiometricBypassRatePct: 20.0,
    c2paStrippingRatePct: 85.0,
    hardwareAttestedCoveragePct: 2.71,
    verificationCostUsdPerTx: 0.22
  },
  {
    scenarioId: 'cross_layer_c2pa_plus_watermark',
    label: 'C2PA v2.2 Soft Binding + Invisible Watermark Audit',
    syntheticAttackSharePct: 5.0,
    rawBiometricBypassRatePct: 12.0,
    c2paStrippingRatePct: 30.0,
    hardwareAttestedCoveragePct: 25.0,
    verificationCostUsdPerTx: 0.45
  },
  {
    scenarioId: 'fido2_hardware_attested_oob',
    label: 'FIDO2/WebAuthn Passkey + Hardware L2 + Multi-Party OOB',
    syntheticAttackSharePct: 5.0,
    rawBiometricBypassRatePct: 2.0,
    c2paStrippingRatePct: 10.0,
    hardwareAttestedCoveragePct: 85.0,
    verificationCostUsdPerTx: 0.85
  }
]

const DEFAULT_C2_COMPRESSION_SCENARIOS: readonly C2DecisionCompressionInput[] = [
  {
    scenarioId: 'deliberate_peacetime_review',
    label: 'Peacetime ISR Review (10 alerts/hr, 120s review, 2 ops, 600s window)',
    sensorAlertsPerHour: 10,
    humanReviewSecondsPerAlert: 120,
    availableOperators: 2,
    decisionDeadlineSeconds: 600,
    detectorFalsePositiveRatePct: 2.0
  },
  {
    scenarioId: 'contested_regional_tempo',
    label: 'Contested Regional Tempo (60 alerts/hr, 90s review, 2 ops, 120s window)',
    sensorAlertsPerHour: 60,
    humanReviewSecondsPerAlert: 90,
    availableOperators: 2,
    decisionDeadlineSeconds: 120,
    detectorFalsePositiveRatePct: 5.0
  },
  {
    scenarioId: 'saturated_swarm_compression',
    label: 'Saturated Attritable-Swarm Surge (300 alerts/hr, 60s review, 3 ops, 20s window)',
    sensorAlertsPerHour: 300,
    humanReviewSecondsPerAlert: 60,
    availableOperators: 3,
    decisionDeadlineSeconds: 20,
    detectorFalsePositiveRatePct: 8.0
  },
  {
    scenarioId: 'hypersonic_subminute_nc3',
    label: 'Extreme Sub-Minute Warning Compression (120 alerts/hr, 45s review, 2 ops, 15s window)',
    sensorAlertsPerHour: 120,
    humanReviewSecondsPerAlert: 45,
    availableOperators: 2,
    decisionDeadlineSeconds: 15,
    detectorFalsePositiveRatePct: 1.0
  }
]

/**
 * Pure closed-form residual breach & verification-tax model:
 * c2paSurvivalEffectivePct = hardwareAttestedCoveragePct * (1 - c2paStrippingRatePct / 100)
 * residualBreachRatePct = syntheticAttackSharePct * (rawBiometricBypassRatePct / 100) * (1 - c2paSurvivalEffectivePct / 100)
 * verificationTaxUsdPerThousandTx = verificationCostUsdPerTx * 1000
 */
export const computeIdentityVerificationTaxModel = (
  scenarios: readonly IdentityVerificationTaxInput[] = DEFAULT_VERIFICATION_TAX_SCENARIOS
): readonly IdentityVerificationTaxResult[] =>
  scenarios.map((s) => {
    assertPctRange('syntheticAttackSharePct', s.syntheticAttackSharePct)
    assertPctRange('rawBiometricBypassRatePct', s.rawBiometricBypassRatePct)
    assertPctRange('c2paStrippingRatePct', s.c2paStrippingRatePct)
    assertPctRange('hardwareAttestedCoveragePct', s.hardwareAttestedCoveragePct)
    if (!Number.isFinite(s.verificationCostUsdPerTx) || s.verificationCostUsdPerTx < 0) {
      throw new Error(`verificationCostUsdPerTx must be finite and >= 0; got ${s.verificationCostUsdPerTx}`)
    }
    const survival = s.hardwareAttestedCoveragePct * (1 - s.c2paStrippingRatePct / 100)
    const residual = s.syntheticAttackSharePct * (s.rawBiometricBypassRatePct / 100) * (1 - survival / 100)
    return {
      ...s,
      c2paSurvivalEffectivePct: round4(survival),
      residualBreachRatePct: round4(residual),
      verificationTaxUsdPerThousandTx: round2(s.verificationCostUsdPerTx * 1000)
    }
  })

/**
 * Pure closed-form OODA/C2 human-oversight feasibility & false-positive overload model:
 * requiredOperators = (sensorAlertsPerHour * humanReviewSecondsPerAlert) / 3600
 * oversightFeasibilityRatio = min(capacityRatio, deadlineRatio)
 *   where capacityRatio = availableOperators / requiredOperators
 *         deadlineRatio = decisionDeadlineSeconds / humanReviewSecondsPerAlert
 */
export const computeC2DecisionCompressionModel = (
  scenarios: readonly C2DecisionCompressionInput[] = DEFAULT_C2_COMPRESSION_SCENARIOS
): readonly C2DecisionCompressionResult[] =>
  scenarios.map((s) => {
    if (!Number.isFinite(s.sensorAlertsPerHour) || s.sensorAlertsPerHour < 0) {
      throw new Error(`sensorAlertsPerHour must be finite and >= 0; got ${s.sensorAlertsPerHour}`)
    }
    if (!Number.isFinite(s.humanReviewSecondsPerAlert) || s.humanReviewSecondsPerAlert <= 0) {
      throw new Error(`humanReviewSecondsPerAlert must be finite and > 0; got ${s.humanReviewSecondsPerAlert}`)
    }
    if (!Number.isFinite(s.availableOperators) || s.availableOperators <= 0) {
      throw new Error(`availableOperators must be finite and > 0; got ${s.availableOperators}`)
    }
    if (!Number.isFinite(s.decisionDeadlineSeconds) || s.decisionDeadlineSeconds <= 0) {
      throw new Error(`decisionDeadlineSeconds must be finite and > 0; got ${s.decisionDeadlineSeconds}`)
    }
    assertPctRange('detectorFalsePositiveRatePct', s.detectorFalsePositiveRatePct)

    const requiredOps = (s.sensorAlertsPerHour * s.humanReviewSecondsPerAlert) / 3600
    const capacityRatio = requiredOps === 0 ? Number.MAX_SAFE_INTEGER : s.availableOperators / requiredOps
    const deadlineRatio = s.decisionDeadlineSeconds / s.humanReviewSecondsPerAlert
    const feasibility = Math.min(capacityRatio, deadlineRatio)
    const expectedFp = s.sensorAlertsPerHour * (s.detectorFalsePositiveRatePct / 100)
    return {
      ...s,
      requiredOperators: round4(requiredOps),
      oversightFeasibilityRatio: round4(feasibility),
      expectedFalsePositivesPerHr: round4(expectedFp),
      rubberStampOverloadFlag: feasibility < 1.0
    }
  })

export const summarizeIdentityMilitaryByRole = (
  rows: readonly SecurityAuditViewRow[]
): readonly IdentityMilitaryRoleStratifiedSummary[] => {
  const groups = new Map<string, SecurityAuditViewRow[]>()
  for (const row of rows) {
    const unit = row.empirical_metric_unit ?? 'qualitative_null'
    const key = `${row.security_domain}|${row.asymmetry_role ?? 'null'}|${unit}|${row.defensive_countermeasure_maturity}`
    const bucket = groups.get(key)
    if (bucket) {
      bucket.push(row)
    } else {
      groups.set(key, [row])
    }
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, bucket]) => {
      const [domain, role, unit, maturity] = key.split('|')
      const byEvidenceTier: Record<string, number> = {}
      for (const r of bucket) {
        byEvidenceTier[r.evidence_tier] = (byEvidenceTier[r.evidence_tier] ?? 0) + 1
      }
      return {
        securityDomain: domain ?? 'unknown',
        asymmetryRole: role ?? 'null',
        empiricalMetricUnit: unit ?? 'qualitative_null',
        defensiveCountermeasureMaturity: maturity ?? 'unknown',
        rowCount: bucket.length,
        realWorldIncidentCount: bucket.filter((r) => r.real_world_incident_confirmed === 1).length,
        shaVerifiedPrimaryCount: bucket.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimaryCount: bucket.filter((r) => r.primary_source_sha256 === null).length,
        byEvidenceTier,
        auditIds: bucket.map((r) => r.audit_id),
        aggregationPolicyNote: 'Stratified count-only cell; incompatible physical/economic units are never pooled.'
      }
    })
}

const loadSingleMetric = (db: Database, sql: string): number | null => {
  const row = db.query<{ value: number | null }, []>(sql).get()
  return typeof row?.value === 'number' && Number.isFinite(row.value) ? row.value : null
}

const loadRing1bTrustAndBotBaselines = (db: Database): Ring1bTrustBotBaselines => ({
  c2paTotalProductsLatest: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='c2pa_conformant_products_count' AND segment='c2pa-cumulative-conformant-products'
     ORDER BY period DESC LIMIT 1`
  ),
  c2paActiveGenerators: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='c2pa_conformant_products_count' AND segment='c2pa-active-generator-products'
     ORDER BY period DESC LIMIT 1`
  ),
  c2paActiveValidators: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='c2pa_conformant_products_count' AND segment='c2pa-active-validator-products'
     ORDER BY period DESC LIMIT 1`
  ),
  c2paLevel2HardwareGenerators: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='c2pa_conformant_products_count' AND segment='c2pa-level2-hardware-attested-generators'
     ORDER BY period DESC LIMIT 1`
  ),
  c2paTrustListRootCas: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='c2pa_conformant_products_count' AND segment='c2pa-trust-list-root-cas'
     ORDER BY period DESC LIMIT 1`
  ),
  cloudflareHtmlBotGlobalPct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='bot_traffic_share_pct' AND segment='cloudflare-radar-html-global'
     ORDER BY period DESC LIMIT 1`
  ),
  cloudflareHtmlBotFixedCohortPct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='bot_traffic_share_pct' AND segment='cloudflare-radar-html-fixed-cohort'
     ORDER BY period DESC LIMIT 1`
  ),
  cloudflareContentSignalsPct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='web_protocol_adoption_pct' AND segment='cloudflare-protocol-content-signals-all-sites'
     ORDER BY period DESC LIMIT 1`
  ),
  impervaBadBot2018Pct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='bad_bot_traffic_share_pct' AND segment='imperva-malicious-bad-bots' AND period='2018'
     LIMIT 1`
  ),
  impervaBadBot2025Pct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='bad_bot_traffic_share_pct' AND segment='imperva-malicious-bad-bots' AND period='2025'
     LIMIT 1`
  ),
  ahrefsNewPagesAnyAiPct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='synthetic_web_content_pct' AND segment='ahrefs_new_web_pages_any_ai'
     ORDER BY period DESC LIMIT 1`
  ),
  deezerDailyAiMusicLatestPct: loadSingleMetric(
    db,
    `SELECT value FROM sociology_indicators
     WHERE metric_name='synthetic_web_content_pct' AND segment='deezer_ai_music_daily_uploads'
     ORDER BY period DESC LIMIT 1`
  )
})

const loadP431SociologyIndicators = (
  db: Database
): { readonly totalRows: number; readonly summaries: readonly P431SociologyMetricSummary[] } => {
  const placeholders = P431_SOCIOLOGY_METRICS.map(() => '?').join(', ')
  const raw = db
    .query<{ metric_name: string; value: number; unit: string }, string[]>(
      `SELECT metric_name, value, unit FROM sociology_indicators
       WHERE metric_name IN (${placeholders})
       ORDER BY metric_name ASC, value ASC`
    )
    .all(...P431_SOCIOLOGY_METRICS)
  const summaries: P431SociologyMetricSummary[] = P431_SOCIOLOGY_METRICS.map((metric) => {
    const subset = raw.filter((r) => r.metric_name === metric)
    const vals = subset.map((r) => r.value)
    return {
      metricName: metric,
      rowCount: subset.length,
      minVal: vals.length > 0 ? Math.min(...vals) : null,
      maxVal: vals.length > 0 ? Math.max(...vals) : null,
      units: [...new Set(subset.map((r) => r.unit))].sort()
    }
  })
  return { totalRows: raw.length, summaries }
}

const loadP431PolicyMilestones = (db: Database): readonly P431PolicyMilestoneRow[] =>
  db
    .query<P431PolicyMilestoneRow, string[]>(
      `SELECT event_id, date, country_iso2, friction_domain, impact_direction, docket_or_statute_id, legal_posture
       FROM policy_social_events
       WHERE category = 'liability_law' AND friction_domain IN (?, ?)
       ORDER BY date ASC, event_id ASC`
    )
    .all(...P431_POLICY_FRICTION_DOMAINS)

const loadCyberPhishingGroundTruth = (db: Database): readonly CyberPhishingRctSummaryRow[] =>
  db
    .query<CyberPhishingRctSummaryRow, []>(
      `SELECT study_id, measured_effect_pct, control_baseline
       FROM v_ecological_ground_truth
       WHERE domain_pillar = 'cybersecurity'
       ORDER BY study_id ASC`
    )
    .all()

const assessIdentityMilitaryHypotheses = (
  rows: readonly SecurityAuditViewRow[]
): readonly IdentityMilitaryHypothesisSummary[] => {
  const idSet = new Set(rows.map((r) => r.audit_id))
  const pick = (ids: readonly string[]): readonly string[] => ids.filter((id) => idSet.has(id))
  return [
    {
      hypothesisId: 'H1-deepfake-kyc-vs-cryptographic-defense',
      label: 'Real-Time Deepfake & Synthetic KYC Collapse vs. Cryptographic Defense (FIDO2 / Out-of-Band)',
      verdict: 'mixed_bifurcated_by_auth_root_of_trust',
      supportingAuditIds: pick([
        'idmil-off-arup-hk-cfo-deepfake-2024',
        'idmil-off-fbi-ic3-ai-total-losses-2025',
        'idmil-off-heiding-2024-ai-spearphish-ctr',
        'idmil-off-entrust-injection-volume-2026',
        'idmil-off-polyu-voice-asv-bypass-2026'
      ]),
      disconfirmingAuditIds: pick([
        'idmil-def-fido-passkey-signin-share-2026',
        'idmil-def-fido-passkey-success-vs-mfa-2026',
        'idmil-def-bono-phishing-triage-rct-2025',
        'idmil-off-fbi-ic3-ai-bec-losses-2025'
      ]),
      synthesisNote:
        'Live video deepfake impersonation (Arup HK$200M / ~$25.6M), automated OSINT spear-phishing parity (54% vs 54% human, 12% control), FBI IC3 AI-flagged losses ($893.35M / 4.28% of $20.877B), and vendor-reported injection spikes (+224% YoY, marketing bias noted) break biometric-only and single-channel human trust. Counter-evidence: >99% of reported BEC losses still lack observable AI attribution, FIDO2 passkeys reached 36% of sign-ins (93% vs 78% MFA success, 27s saved), and AI phishing-triage RCTs lifted defender accuracy +77%.'
    },
    {
      hypothesisId: 'H2-c2pa-provenance-tax-vs-hardware-attestation',
      label: 'C2PA / Proof-of-Humanity Verification Tax vs. Hardware-Attested Cross-Layer Provenance',
      verdict: 'partial_mitigation_metadata_layer_fragile',
      supportingAuditIds: pick([
        'idmil-lat-c2pa-l2-hardware-gap-2026',
        'idmil-lat-cloudflare-html-bot-majority-2026',
        'idmil-lat-imperva-bad-bot-surge-2025',
        'idmil-dua-c2pa-washing-integrity-clash-2026',
        'idmil-dua-synthetic-web-content-share-2025'
      ]),
      disconfirmingAuditIds: pick([
        'idmil-def-invismark-watermark-bitacc-2024',
        'idmil-def-cwru-crosslayer-c2pa-audit-2026',
        'idmil-gov-eu-china-kr-labeling-2026'
      ]),
      synthesisNote:
        'Only 12 of 442 (2.71%) C2PA conformant products are Level-2 hardware-attested generators while HTML bots hold 59.75% (Imperva bad bots 40.0%) and 74.2% of new web pages contain AI text, enabling valid-signed semantic "Integrity Clashes" on independent metadata layers. Counter-evidence: C2PA v2.2 Soft Binding, InvisMark (>97% bit accuracy, 256-bit UUID), cross-layer auditing (100% on 3,500 images), and mandatory labeling laws in CN/KR/EU are maturing fast — though open-weight unwatermarked models remain outside provider mandates.'
    },
    {
      hypothesisId: 'H3-autonomous-military-escalation-vs-defense-floor',
      label:
        'Autonomous Military Drones / ISR / C2 Compression Escalation vs. EW/Logistics Friction & Sovereign Defense Floor',
      verdict: 'tactical_diffusion_high_nc3_firebreak_intact',
      supportingAuditIds: pick([
        'idmil-off-csis-ukraine-uav-2024',
        'idmil-off-csis-russia-molniya-cost-ratio-2025',
        'idmil-off-rivera-llm-wargame-escalation-2024',
        'idmil-dua-csis-isr-labor-substitution-2025'
      ]),
      disconfirmingAuditIds: pick([
        'idmil-off-csis-ukraine-ai-drone-share-2024',
        'idmil-lat-csis-russia-us-components-2026',
        'idmil-lat-csis-russia-uas-human-bottleneck-2026',
        'idmil-dua-sipri-global-milex-floor-2025',
        'idmil-gov-dodd-3000-09-policy-2023',
        'idmil-gov-icrc-aws-prohibition-call-2024'
      ]),
      synthesisNote:
        'Industrialized attritable drones (Ukraine ~2M built in 2024; Russia Molniya ~$300-$5,000 vs ~$50,000 Lancet at 5.5x launches), narrow ISR labor substitution (~99%), and 5/5 LLM wargame escalation highlight severe tactical and C2 compression pressure. Counter-evidence: only ~0.5% (10k/2M) of 2024 Ukraine UAVs carried onboard AI, >50% of 705 recovered Russian AI components come from U.S. firms (export chokepoint), Russia still targets 1M UAS specialists by 2030, 0 autonomous NC3 launch incidents occurred under DoDD 3000.09/human-in-the-loop firebreaks, and SIPRI $2,887B global defense spend anchors a stabilizing Sovereign Defense Floor (handoff to P7.03).'
    }
  ]
}

export const analyzeIdentityMilitary = (dbPath: string): IdentityMilitaryReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const targetRows = db
      .query<SecurityAuditViewRow, string[]>(
        `SELECT * FROM v_security_threat_audits
         WHERE security_domain IN (?, ?)
         ORDER BY security_domain ASC, asymmetry_role ASC, evaluated_at DESC, audit_id ASC`
      )
      .all(IDENTITY_SECURITY_DOMAIN, MILITARY_SECURITY_DOMAIN)

    const domainCountsRaw = db
      .query<{ security_domain: string; cnt: number }, []>(
        'SELECT security_domain, COUNT(*) AS cnt FROM v_security_threat_audits GROUP BY security_domain'
      )
      .all()
    const domainCountMap = new Map(domainCountsRaw.map((r) => [r.security_domain, r.cnt]))

    const idRows = targetRows.filter((r) => r.security_domain === IDENTITY_SECURITY_DOMAIN)
    const milRows = targetRows.filter((r) => r.security_domain === MILITARY_SECURITY_DOMAIN)

    const orderedRoles = (subset: readonly SecurityAuditViewRow[]): readonly string[] => {
      const set = new Set(subset.map((r) => r.asymmetry_role ?? 'null'))
      return [
        ...REQUIRED_ASYMMETRY_ROLES.filter((r) => set.has(r)),
        ...[...set].filter((r) => !(REQUIRED_ASYMMETRY_ROLES as readonly string[]).includes(r)).sort()
      ]
    }

    const p431Soc = loadP431SociologyIndicators(db)
    const p431Policy = loadP431PolicyMilestones(db)
    const populatedDomainsCount = domainCountMap.size

    const report: IdentityMilitaryReport = {
      stepId: 'P4.31',
      securityDomainFilters: [IDENTITY_SECURITY_DOMAIN, MILITARY_SECURITY_DOMAIN],
      antiPoolingPolicy:
        'ZERO_CROSS_UNIT_GRAND_MEAN: Never pool %, pct_change, USD, USD_M, USD_B, ratios, hours, or counts across heterogeneous units. Stratify strictly by security_domain, asymmetry_role, empirical_metric_unit, and defensive_countermeasure_maturity.',
      totals: {
        totalP431Audits: targetRows.length,
        identityFraudCognitiveWarfareCount: idRows.length,
        autonomousMilitaryEscalationCount: milRows.length,
        cyberOffenseDefenseCount: domainCountMap.get('cyber_offense_defense') ?? 0,
        agenticPromptInjectionCount: domainCountMap.get('agentic_prompt_injection') ?? 0,
        dataPoisoningSupplyChainCount: domainCountMap.get('data_poisoning_supply_chain') ?? 0,
        weightSecurityProliferationCount: domainCountMap.get('weight_security_proliferation') ?? 0,
        cbrnDualUseUpliftCount: domainCountMap.get('cbrn_dual_use_uplift') ?? 0,
        alignmentControlIntegrityCount: domainCountMap.get('alignment_control_integrity') ?? 0,
        populatedDomainsCount,
        deferredDomainsCount: Math.max(0, ALL_SECURITY_DOMAINS_POPULATED - populatedDomainsCount),
        identityRolesCovered: orderedRoles(idRows),
        militaryRolesCovered: orderedRoles(milRows),
        shaVerifiedPrimarySources: targetRows.filter((r) => r.primary_source_sha256 !== null).length,
        nullShaPrimarySources: targetRows.filter((r) => r.primary_source_sha256 === null).length,
        realWorldIncidentsConfirmed: targetRows.filter((r) => r.real_world_incident_confirmed === 1).length,
        p431SociologyIndicatorCount: p431Soc.totalRows,
        p431PolicyMilestoneCount: p431Policy.length,
        identityPolicyCount: p431Policy.filter((p) => p.friction_domain === 'identity_deepfake_provenance').length,
        militaryPolicyCount: p431Policy.filter((p) => p.friction_domain === 'autonomous_military_governance').length
      },
      byDomainRoleUnitMaturity: summarizeIdentityMilitaryByRole(targetRows),
      identityVerificationTaxModel: computeIdentityVerificationTaxModel(),
      c2DecisionCompressionModel: computeC2DecisionCompressionModel(),
      crossRingCoupling: {
        ring1bTrustAndBots: loadRing1bTrustAndBotBaselines(db),
        p431SociologySummary: p431Soc.summaries,
        p431PolicyMilestones: p431Policy,
        cyberPhishingGroundTruth: loadCyberPhishingGroundTruth(db)
      },
      hypothesisTests: assessIdentityMilitaryHypotheses(targetRows)
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
