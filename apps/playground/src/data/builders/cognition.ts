import { Database } from 'bun:sqlite'
import {
  analyzeCognition,
  type BitsPerJouleRow,
  type CognitionAnalysisReport,
  type CognitionHypothesisTest,
  type CounterEvidencePillar,
  type EvolutionaryClassBreakdown,
  type ExactPermutationResult,
  type InverseMoravecPanelRow,
  type LeaveOneOutSpearmanResult
} from '../../../../../packages/cli/src/cognition-analysis.ts'
import { type CognitionForecastSlice, scoreForecasts } from '../../../../../packages/cli/src/forecast-scorer.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type {
  BitsPerJouleRow,
  CognitionForecastSlice,
  CognitionHypothesisTest,
  CounterEvidencePillar,
  EvolutionaryClassBreakdown,
  ExactPermutationResult,
  LeaveOneOutSpearmanResult
}

export const QUARANTINED_P804_SOURCE_IDS = [
  'src-p804-gerlich-eoc-2026',
  'src-p804-kosmyna-2025',
  'src-p804-kosmyna-comment-2026',
  'src-p804-wang-fan-retraction-2026'
] as const

export const BCI_CLINICAL_TRIAL_SOURCE_IDS = [
  'src-p806-ct-neuralink-prime',
  'src-p806-ct-synchron-command',
  'src-p806-ct-braingate2-speech',
  'src-p806-ct-paradromics-connect'
] as const

export interface CognitionDicts {
  readonly srcs: readonly string[]
  readonly models: readonly string[]
  readonly subIds: readonly string[]
  readonly categories: readonly string[]
  readonly units: readonly string[]
  readonly directions: readonly string[]
  readonly tiers: readonly string[]
}

export interface CognitionMeta {
  readonly generatedAt: string
  readonly subsystemCount: number
  readonly modalityCount: number
  readonly bucketCount: number
  readonly genomicPriorSplitCount: number
  readonly linkedSubsystemCount: number
  readonly bitsNullCount: number
  readonly powerNullCount: number
  readonly bandwidthCount: number
  readonly pairedBandwidthCount: number
  readonly humanOnlyBaselineCount: number
  readonly rctCount: number
  readonly rctPositiveCount: number
  readonly rctNegativeCount: number
  readonly comparatorModelCount: number
  readonly pricingPerfTotalRows: number
  readonly pricingPerfThroughputNonNull: number
  readonly pricingPerfTtftNonNull: number
  readonly forecastCount: number
  readonly preregisteredForecastCount: number
  readonly externalForecastCount: number
  readonly prospectiveBrierNullCount: number
  readonly resolvedForecastCount: number
  readonly findingCount: number
  readonly milestoneCount: number
  readonly ecologicalCrossRefCount: number
  readonly quarantinedSourceCount: number
  readonly bciTrialCount: number
  readonly vlaLoopCount: number
  readonly vlaInterventionNonNullCount: number
  readonly phase8SourceCount: number
  readonly phase8ShaVerifiedCount: number
  readonly phase8NullShaCount: number
  readonly phase8NullShaSourceIds: readonly string[]
  readonly phase8CitedSourceCount: number
  readonly phase8TotalCitations: number
  readonly linkedSourceCount: number
  readonly linkedSourceShaVerifiedCount: number
  readonly pooledInverseMoravecScore: null
  readonly antiPoolingPolicy: string
  readonly neurobiologicalPrecisionNotice: string
}

/**
 * [0:subIdx, 1:name, 2:neuroanatomicalRegion, 3:modalityDomain, 4:evolutionaryOriginBucket,
 *  5:bucketOrder, 6:onsetLow, 7:onsetMid, 8:onsetHigh, 9:log10Low, 10:log10Mid, 11:log10High,
 *  12:onsetUncertaintyRatio, 13:genomicPriorSplit, 14:genomicPriorOrdinal, 15:evolutionaryClass,
 *  16:physicalActuationFlag, 17:latencyLowMs, 18:latencyHighMs, 19:latencyMidMs,
 *  20:effectiveBitsPerSec, 21:metabolicPowerSharePct, 22:aiAnalog, 23:moravecPolarity,
 *  24:moravecPolarityScore, 25:plasticityNotes, 26:sourceIdxs, 27:pairedBwCount,
 *  28:humanOnlyBwCount, 29:maxThroughputRatio, 30:minLatencyRatioMs, 31:powerPenaltyRatioWatts,
 *  32:accuracyRatioPct, 33:rctPosCount, 34:rctNegCount]
 */
export type SubsystemTuple = readonly [
  number,
  string,
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  string,
  number,
  'embodied_closed_loop' | 'sensory_feedforward' | 'symbolic_cultural',
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  'human_dominant' | 'mixed_transitional' | 'silicon_dominant',
  number,
  string,
  readonly number[],
  number,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number
]

/**
 * [0:obsId, 1:subIdx(-1 if null), 2:taskOrChannelName, 3:catIdx, 4:humanValue, 5:unitIdx,
 *  6:humanCiLow, 7:humanCiHigh, 8:modelIdx(-1 if null), 9:aiValue, 10:aiUnitIdx(-1 if null),
 *  11:siliconToHumanRatio, 12:dirIdx, 13:readingHourUsd, 14:tierIdx, 15:populationNotes,
 *  16:counterEvidence, 17:srcIdx, 18:indepSrcIdx(-1 if null)]
 */
export type BandwidthTuple = readonly [
  string,
  number,
  string,
  number,
  number,
  number,
  number | null,
  number | null,
  number,
  number | null,
  number,
  number | null,
  number,
  number | null,
  number,
  string,
  string,
  number,
  number
]

export interface ComparatorModelSpec {
  readonly modelId: string
  readonly canonicalName: string
  readonly opennessLevel: string | null
  readonly contextWindowTokens: number | null
  readonly paramsTotalB: number | null
  readonly paramsActiveB: number | null
  readonly epochEci: number | null
  readonly minBlended3to1Usd: number | null
  readonly minOutputUsdPerM: number | null
  readonly minInputUsdPerM: number | null
  readonly humanReadingHourOutputUsd: number | null
  readonly livePricingThroughputTokS: number | null
  readonly livePricingTtftMs: number | null
  readonly pricingObservedAt: string | null
}

/**
 * [0:forecastId, 1:questionClusterId, 2:forecasterType, 3:horizonBucket, 4:resolutionDate,
 *  5:questionText, 6:resolutionThreshold, 7:prob, 8:probLow, 9:probHigh, 10:outcomeResolved,
 *  11:isPreregistered, 12:isResolved, 13:brierScore, 14:logLoss, 15:tierIdx, 16:issuerOrgName,
 *  17:srcIdx, 18:hasSha, 19:linkedRegimeIds, 20:linkedBlockerIds, 21:rationaleSummary,
 *  22:counterEvidenceSummary]
 */
export type ForecastTuple = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number,
  number | null,
  number | null,
  number | null,
  0 | 1,
  0 | 1,
  number | null,
  number | null,
  number,
  string | null,
  number,
  0 | 1,
  readonly string[],
  readonly string[],
  string,
  string
]

/**
 * [0:findingId, 1:stepId, 2:findingKind, 3:tierIdx, 4:confidenceLevel, 5:title,
 *  6:headlineClaim, 7:quantitativeEffectSummary, 8:baselineRefuted, 9:counterEvidence,
 *  10:falsificationTrigger, 11:srcIdxs]
 */
export type FindingTuple = readonly [
  string,
  string,
  string,
  number,
  string,
  string,
  string,
  string,
  string | null,
  string,
  string,
  readonly number[]
]

/**
 * [0:eventId, 1:date, 2:epochId, 3:category, 4:title, 5:summary, 6:linkedEntityIds, 7:srcIdx]
 */
export type MilestoneTuple = readonly [string, string, string, string, string, string, readonly string[], number]

/**
 * [0:studyId, 1:title, 2:domainPillar, 3:studyDesign, 4:controlBaseline, 5:sampleSizeN,
 *  6:measuredEffectPct, 7:perceivedEffectPct, 8:perceptionRealityGapPp, 9:ciCrossesZero,
 *  10:publishedAt, 11:tierIdx, 12:outcomeMetric, 13:srcIdx]
 */
export type EcologicalCrossTuple = readonly [
  string,
  string,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  number,
  string,
  number
]

export interface QuarantinedSourceRecord {
  readonly sourceId: string
  readonly title: string
  readonly publishedAt: string | null
  readonly citationCount: number | null
  readonly shaVerified: boolean
  readonly quarantineStatus: string
  readonly quarantineReason: string
}

export interface BciTrialRecord {
  readonly sourceId: string
  readonly nctId: string
  readonly sponsorOrProgram: string
  readonly enrolledOrTargetN: number
  readonly title: string
  readonly publishedAt: string | null
  readonly shaVerified: boolean
  readonly modalityNote: string
}

export interface VlaLoopRecord {
  readonly id: string
  readonly name: string
  readonly orgName: string
  readonly releaseDate: string
  readonly architectureType: string
  readonly opennessLevel: string
  readonly teleopHours: number | null
  readonly simHours: number | null
  readonly simToRealRatio: number | null
  readonly semanticHz: number | null
  readonly controlHz: number | null
  readonly motorToSemanticRatio: number | null
  readonly humanInterventionRatePct: number | null
  readonly sourceId: string
}

export interface GenomicBottleneckEntry {
  readonly id: string
  readonly label: string
  readonly kind: 'dna_denominator' | 'silicon_checkpoint' | 'human_connectome'
  readonly sizeBytes: number
  readonly sizeLabel: string
  readonly sourceNote: string
  readonly sourceId: string
  readonly liveModelAnchored: boolean
}

export interface GenomicRegimeCard {
  readonly id: string
  readonly label: string
  readonly timeHorizon: string
  readonly count: number
  readonly polarities: string
  readonly mechanismNote: string
}

export interface PlasticityCounterPillar {
  readonly id: string
  readonly title: string
  readonly challenge: string
  readonly bound: string
  readonly sourceId: string
}

export interface GenomicBottleneckLedger {
  readonly entries: readonly GenomicBottleneckEntry[]
  readonly foxp2Refutation: {
    readonly findingId: string
    readonly claimRefuted: string
    readonly evidenceSummary: string
    readonly sourceId: string
  }
  readonly multimodalExposureCorrection: {
    readonly childhoodWordsRange: string
    readonly multimodalBitsEstimate: string
    readonly implication: string
    readonly sourceIds: readonly string[]
  }
  readonly regimes: readonly GenomicRegimeCard[]
  readonly plasticityCounterPillars: readonly PlasticityCounterPillar[]
}

export interface CognitionAnalysisSummary {
  readonly evolutionaryRecency: CognitionAnalysisReport['evolutionaryRecency']
  readonly bandwidthAtlas: CognitionAnalysisReport['bandwidthAtlas']
  readonly ring1aBiologicalCoupling: CognitionAnalysisReport['ring1aBiologicalCoupling']
  readonly ring2bEmbodiedVlaCoupling: CognitionAnalysisReport['ring2bEmbodiedVlaCoupling']
  readonly cognitiveProstheticParadox: CognitionAnalysisReport['cognitiveProstheticParadox']
  readonly hypotheses: readonly CognitionHypothesisTest[]
  readonly sixCounterEvidencePillars: readonly CounterEvidencePillar[]
  readonly p805ProvenanceAudit: CognitionAnalysisReport['p805ProvenanceAudit']
}

export interface CognitionPayload {
  readonly dicts: CognitionDicts
  readonly meta: CognitionMeta
  readonly subsystems: readonly SubsystemTuple[]
  readonly bandwidth: readonly BandwidthTuple[]
  readonly comparatorModels: readonly ComparatorModelSpec[]
  readonly forecasts: readonly ForecastTuple[]
  readonly findings: readonly FindingTuple[]
  readonly milestones: readonly MilestoneTuple[]
  readonly ecologicalCrossRef: readonly EcologicalCrossTuple[]
  readonly quarantinedSources: readonly QuarantinedSourceRecord[]
  readonly bciTrials: readonly BciTrialRecord[]
  readonly vlaLoops: readonly VlaLoopRecord[]
  readonly genomicBottleneck: GenomicBottleneckLedger
  readonly analysis: CognitionAnalysisSummary
  readonly forecastSummary: CognitionForecastSlice
}

interface RawSubsystemRow {
  readonly id: string
  readonly name: string
  readonly neuroanatomical_region: string
  readonly modality_domain: string
  readonly evolutionary_origin_bucket: string
  readonly evolutionary_bucket_order: number
  readonly evolutionary_onset_years_ago_low: number
  readonly evolutionary_onset_years_ago_mid: number
  readonly evolutionary_onset_years_ago_high: number
  readonly log10_onset_years_low: number
  readonly log10_onset_years_mid: number
  readonly log10_onset_years_high: number
  readonly onset_uncertainty_ratio: number
  readonly genomic_prior_vs_lifetime_learning: string
  readonly processing_latency_ms_low: number | null
  readonly processing_latency_ms_high: number | null
  readonly processing_latency_ms_mid: number | null
  readonly effective_bandwidth_bits_per_sec_est: number | null
  readonly metabolic_power_share_pct_est: number | null
  readonly closest_ai_architectural_analog: string
  readonly moravec_advantage_polarity: 'human_dominant' | 'mixed_transitional' | 'silicon_dominant'
  readonly moravec_polarity_score: number
  readonly plasticity_and_counter_evidence_notes: string
  readonly source_ids: string
}

interface RawBandwidthRow {
  readonly obs_id: string
  readonly subsystem_id: string | null
  readonly task_or_channel_name: string
  readonly channel_category: string
  readonly human_metric_value: number
  readonly human_metric_unit: string
  readonly human_ci_or_range_low: number | null
  readonly human_ci_or_range_high: number | null
  readonly ai_comparator_model_id: string | null
  readonly ai_metric_value: number | null
  readonly ai_metric_unit: string | null
  readonly silicon_to_human_ratio: number | null
  readonly ratio_direction: string
  readonly human_reading_hour_output_usd: number | null
  readonly evidence_tier: string
  readonly population_or_phenomenon_notes: string
  readonly counter_evidence_and_limits: string
  readonly source_id: string
  readonly independent_source_id: string | null
}

interface RawComparatorRow {
  readonly ai_comparator_model_id: string
  readonly canonical_model_name: string | null
  readonly openness_level: string | null
  readonly context_window_tokens: number | null
  readonly params_total_b: number | null
  readonly params_active_b: number | null
  readonly epoch_eci: number | null
  readonly min_blended_3to1_usd: number | null
  readonly min_output_usd_per_m: number | null
  readonly min_input_usd_per_m: number | null
  readonly human_reading_hour_output_usd: number | null
  readonly live_pricing_throughput_tok_s: number | null
  readonly live_pricing_ttft_ms: number | null
  readonly pricing_observed_at: string | null
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly question_cluster_id: string
  readonly forecaster_type: string
  readonly horizon_bucket: string
  readonly resolution_date: string
  readonly question_text: string
  readonly resolution_threshold: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly outcome_resolved: number | null
  readonly is_preregistered: number
  readonly is_resolved: number
  readonly brier_score: number | null
  readonly log_loss: number | null
  readonly evidence_tier: string
  readonly issuer_org_name: string | null
  readonly source_id: string
  readonly source_sha256: string | null
  readonly linked_regime_ids: string
  readonly linked_blocker_ids: string
  readonly rationale_and_anchor_summary: string
  readonly counter_evidence_summary: string
}

interface RawFindingRow {
  readonly finding_id: string
  readonly step_id: string
  readonly finding_kind: string
  readonly evidence_tier: string
  readonly confidence_level: string
  readonly title: string
  readonly headline_claim: string
  readonly quantitative_effect_summary: string
  readonly baseline_or_prior_refuted: string | null
  readonly counter_evidence_and_limits: string
  readonly falsification_trigger: string
  readonly source_ids: string
}

interface RawMilestoneRow {
  readonly event_id: string
  readonly date: string
  readonly epoch_id: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linked_entity_ids: string
  readonly source_id: string
}

interface RawEcologicalRow {
  readonly study_id: string
  readonly title: string
  readonly domain_pillar: string
  readonly study_design: string
  readonly control_baseline: string
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly perceived_effect_pct: number | null
  readonly perception_reality_gap_pp: number | null
  readonly ci_crosses_zero: number | null
  readonly published_at: string
  readonly evidence_tier: string
  readonly outcome_metric: string
  readonly source_id: string
}

interface RawVlaRow {
  readonly id: string
  readonly name: string
  readonly org_name: string
  readonly release_date: string
  readonly architecture_type: string
  readonly openness_level: string
  readonly real_world_teleop_hours_est: number | null
  readonly sim_hours_est: number | null
  readonly sim_to_real_hours_ratio: number | null
  readonly semantic_loop_frequency_hz: number | null
  readonly control_frequency_hz: number | null
  readonly motor_to_semantic_freq_ratio: number | null
  readonly human_intervention_rate_pct: number | null
  readonly source_id: string
}

interface RawSourceRow {
  readonly source_id: string
  readonly title: string
  readonly published_at: string | null
  readonly citation_count: number | null
  readonly content_sha256: string | null
}

const makeInterner = () => {
  const list: string[] = []
  const map = new Map<string, number>()
  const intern = (value: string): number => {
    const existing = map.get(value)
    if (existing !== undefined) return existing
    const idx = list.length
    list.push(value)
    map.set(value, idx)
    return idx
  }
  return { list, intern }
}

const QUARANTINE_META: Readonly<Record<string, { readonly status: string; readonly reason: string }>> = {
  'src-p804-gerlich-eoc-2026': {
    status: 'Expression of Concern',
    reason:
      'Editorial Expression of Concern issued 2026-12-21 over methodological and sample-integrity issues; excluded from RCT synthesis.'
  },
  'src-p804-kosmyna-2025': {
    status: 'Unreviewed preprint (n=54)',
    reason:
      'Non-peer-reviewed arXiv EEG preprint (small convenience sample, n=54); flagged and excluded pending independent replication.'
  },
  'src-p804-kosmyna-comment-2026': {
    status: 'Critical comment',
    reason:
      'Published methodological critique noting design, confounding, and small-sample limits in the Kosmyna 2025 EEG preprint.'
  },
  'src-p804-wang-fan-retraction-2026': {
    status: 'Retracted meta-analysis',
    reason:
      'Formal retraction notice issued 2026-04-22; excluded from all quantitative cognitive-prosthetic counts and ranges.'
  }
}

const BCI_TRIAL_META: Readonly<
  Record<
    string,
    {
      readonly nctId: string
      readonly sponsorOrProgram: string
      readonly enrolledOrTargetN: number
      readonly modalityNote: string
    }
  >
> = {
  'src-p806-ct-neuralink-prime': {
    nctId: 'NCT06429735',
    sponsorOrProgram: 'Neuralink PRIME',
    enrolledOrTargetN: 15,
    modalityNote: 'Intracortical flexible threads EFS; cursor/device control in severe paralysis.'
  },
  'src-p806-ct-synchron-command': {
    nctId: 'NCT05035823',
    sponsorOrProgram: 'Synchron COMMAND',
    enrolledOrTargetN: 6,
    modalityNote: 'Endovascular stent-electrode array EFS; safety & digital switch control.'
  },
  'src-p806-ct-braingate2-speech': {
    nctId: 'NCT06094205',
    sponsorOrProgram: 'BrainGate2 BG-Speech-02',
    enrolledOrTargetN: 2,
    modalityNote: 'Intracortical microelectrode array speech decoding EFS in tetraplegia.'
  },
  'src-p806-ct-paradromics-connect': {
    nctId: 'NCT07357428',
    sponsorOrProgram: 'Paradromics Connect-One',
    enrolledOrTargetN: 2,
    modalityNote: 'High-density intracortical Connexus BCI early feasibility study.'
  }
}

const NEUROBIOLOGICAL_PRECISION_NOTICE =
  'Strictly peer-reviewed neuroscience, psycholinguistics, evolutionary biology, and ClinicalTrials.gov v2 academic research (Paper VIII / Ring 3C). Zero pop-neuroscience slogans, zero cross-unit or cross-horizon scalar pooling (pooledInverseMoravecScore === null), zero medical or investment advice. Exact peer-reviewed terminology preserved (anendophasia; FOXP2 recent-sweep refutation via Atkinson et al. 2018). Structural biological explanation is strictly distinct from institutional, clinical, or fiduciary accountability.'

const buildGenomicBottleneckLedger = (
  modelsMap: ReadonlyMap<string, { readonly params_total_b: number; readonly params_active_b: number | null }>
): GenomicBottleneckLedger => {
  const llama405 = modelsMap.get('meta-ai/llama-3.1-405b')
  const dsv3 = modelsMap.get('deepseek/deepseek-v3')
  const dsr1 = modelsMap.get('deepseek/deepseek-r1')
  const llamaB = llama405?.params_total_b ?? 405
  const dsB = dsv3?.params_total_b ?? dsr1?.params_total_b ?? 671
  const MB = 1_000_000
  const GB = 1_000_000_000
  const TB = 1_000_000_000_000

  const entries: GenomicBottleneckEntry[] = [
    {
      id: 'dna-coding-exons',
      label: 'Human coding exons (~1.5% genome)',
      kind: 'dna_denominator',
      sizeBytes: 11.5 * MB,
      sizeLabel: '11.5 MB',
      sourceNote: 'Protein-coding fraction of haploid genome (~30M–46M bp at 2 bits/bp).',
      sourceId: 'src-p803-nurk-2022',
      liveModelAnchored: false
    },
    {
      id: 'dna-zoonomia-low',
      label: 'Zoonomia constrained DNA (low bound)',
      kind: 'dna_denominator',
      sizeBytes: 25.2 * MB,
      sizeLabel: '25.2 MB',
      sourceNote: 'Christmas et al. (2023) Science lower bound of evolutionarily constrained bases.',
      sourceId: 'src-p803-christmas-2023',
      liveModelAnchored: false
    },
    {
      id: 'dna-rands-2014',
      label: 'Functional constrained DNA (Rands 2014)',
      kind: 'dna_denominator',
      sizeBytes: 62.6 * MB,
      sizeLabel: '62.6 MB',
      sourceNote: '8.2% human genome constrained across mammalian turnover analysis.',
      sourceId: 'src-p803-rands-2014',
      liveModelAnchored: false
    },
    {
      id: 'dna-zoonomia-high',
      label: 'Zoonomia constrained DNA (high bound)',
      kind: 'dna_denominator',
      sizeBytes: 81.7 * MB,
      sizeLabel: '81.7 MB',
      sourceNote: 'Christmas et al. (2023) upper bound of evolutionarily constrained regulatory/coding DNA.',
      sourceId: 'src-p803-christmas-2023',
      liveModelAnchored: false
    },
    {
      id: 'dna-t2t-chm13-raw',
      label: 'Raw T2T-CHM13 haploid genome (2 bits/bp)',
      kind: 'dna_denominator',
      sizeBytes: 763.8 * MB,
      sizeLabel: '763.8 MB',
      sourceNote: 'Complete 3.055 Gb T2T-CHM13 assembly (728.4 MiB / 763.8 MB raw uncompacted).',
      sourceId: 'src-p803-nurk-2022',
      liveModelAnchored: false
    },
    {
      id: 'ckpt-llama405b-fp8',
      label: `Llama-3.1-405B FP8 (${llamaB}B params)`,
      kind: 'silicon_checkpoint',
      sizeBytes: llamaB * GB,
      sizeLabel: `${llamaB} GB`,
      sourceNote: 'Live SQLite models table (1 B/param FP8). ~530x raw DNA.',
      sourceId: 'src-p801-zador-2019',
      liveModelAnchored: true
    },
    {
      id: 'ckpt-deepseek-v3r1-fp8',
      label: `DeepSeek-V3/R1 FP8 (${dsB}B / 37B active)`,
      kind: 'silicon_checkpoint',
      sizeBytes: dsB * GB,
      sizeLabel: `${dsB} GB`,
      sourceNote: 'Live SQLite models table (sparse MoE FP8 weights). ~879x raw DNA.',
      sourceId: 'src-p802-deepseek-open-infra-2025',
      liveModelAnchored: true
    },
    {
      id: 'ckpt-llama405b-bf16',
      label: `Llama-3.1-405B BF16 (${llamaB}B × 2 B)`,
      kind: 'silicon_checkpoint',
      sizeBytes: llamaB * 2 * GB,
      sizeLabel: `${llamaB * 2} GB`,
      sourceNote: 'Live SQLite models table (2 B/param BF16). ~1,061x raw DNA.',
      sourceId: 'src-p801-zador-2019',
      liveModelAnchored: true
    },
    {
      id: 'conn-pakkenberg-bartol',
      label: 'Neocortical synapses (Pakkenberg / Bartol)',
      kind: 'human_connectome',
      sizeBytes: 88.1 * TB,
      sizeLabel: '88.1 TB',
      sourceNote: '~1.5e14 neocortical synapses × 4.7 bits/synapse (no sparse address overhead).',
      sourceId: 'src-p801-zador-2019',
      liveModelAnchored: false
    },
    {
      id: 'conn-tang-2001',
      label: 'Neocortical synapses (Tang 2001 upper)',
      kind: 'human_connectome',
      sizeBytes: 96.4 * TB,
      sizeLabel: '96.4 TB',
      sourceNote: 'Upper stereological synaptic count × 4.7 bits/synapse (~96.4 TB payload).',
      sourceId: 'src-p801-zador-2019',
      liveModelAnchored: false
    },
    {
      id: 'conn-sparse-addressed',
      label: 'Sparse-addressed connectome graph',
      kind: 'human_connectome',
      sizeBytes: 656.3 * TB,
      sizeLabel: '656.3 TB',
      sourceNote: 'Includes sparse target-neuron indexing overhead per synapse (35 bits/edge).',
      sourceId: 'src-p801-zador-2019',
      liveModelAnchored: false
    }
  ]

  const regimes: GenomicRegimeCard[] = [
    {
      id: 'ancient-scaffolds',
      label: 'Ancient Scaffolds',
      timeHorizon: '520 Myr – 55 Myr',
      count: 8,
      polarities: '6 human_dominant · 2 mixed · 0 silicon',
      mechanismNote:
        'Deep vertebrate/mammalian/primate wiring compressed through DNA + rapid developmental calibration.'
    },
    {
      id: 'gene-culture',
      label: 'Gene–Culture Coevolution',
      timeHorizon: '300 kyr – 200 kyr',
      count: 2,
      polarities: '0 human_dominant · 1 mixed · 1 silicon',
      mechanismNote: 'Perisylvian spoken language and inner-speech articulatory loop co-evolved with social syntax.'
    },
    {
      id: 'cultural-recycling',
      label: 'Cultural Neuronal Recycling',
      timeHorizon: '5.3 kyr – 5.0 kyr (~210 gen)',
      count: 2,
      polarities: '0 human_dominant · 0 mixed · 2 silicon',
      mechanismNote: 'VWFA reading & formal math recycle primate cortex; mass literacy spans ~6 generations.'
    }
  ]

  const plasticityCounterPillars: PlasticityCounterPillar[] = [
    {
      id: 'retinal-waves',
      title: 'Spontaneous retinal waves & self-organization',
      challenge:
        'DNA does not store synapse coordinates; stochastic developmental activity calibrates retinotopic maps.',
      bound: 'Supports generative wiring-program framing rather than static hard-coded lookup tables.',
      sourceId: 'src-p801-zador-2019'
    },
    {
      id: 'cross-modal-v1',
      title: 'Cross-modal V1 plasticity (Saygin / congenitally blind)',
      challenge:
        'Deprived visual cortex recruits tactile Braille and auditory localization, proving broad cortical flexibility.',
      bound: 'Bounded by macro-connectivity constraints (Saygin 2016: VWFA connectivity precedes reading).',
      sourceId: 'src-p803-saygin-2016'
    },
    {
      id: 'babylm-saycam',
      title: 'Childhood multimodal data (SAYCam 61 h & BabyLM)',
      challenge: 'From-scratch contrastive learners acquire word-object mappings from ~61 h single-child video.',
      bound: 'Still trails adult cross-domain transfer while confirming text-only token counts understate input.',
      sourceId: 'src-p803-frank-2023'
    },
    {
      id: 'lct-vs-foxp2',
      title: 'LCT lactose persistence vs. FOXP2 null sweep',
      challenge: 'Rapid cultural selection occurred on LCT digestion, demonstrating human evolution did not freeze.',
      bound: 'Yet classic FOXP2 speech-sweep claim failed re-test under expanded global sequencing (Atkinson 2018).',
      sourceId: 'src-p803-atkinson-2018'
    },
    {
      id: 'nested-phylogeny',
      title: 'Nested phylogenetic non-independence',
      challenge: 'Neural subsystems share overlapping evolutionary lineages rather than 12 independent coin flips.',
      bound: 'Limits asymptotic inference; mitigated via exact 18,480 permutation & 4-row strict motor checks.',
      sourceId: 'src-p803-rands-2014'
    }
  ]

  return {
    entries,
    foxp2Refutation: {
      findingId: 'F-P8.03-FOXP2',
      claimRefuted: 'Recent ~200 kyr FOXP2 selective sweep drove uniquely modern human speech origins.',
      evidenceSummary:
        'Expanded global population genomes (Atkinson et al. 2018, Cell) found no recent selective sweep signature at FOXP2; the previously observed signal reflected European demographic sample bias.',
      sourceId: 'src-p803-atkinson-2018'
    },
    multimodalExposureCorrection: {
      childhoodWordsRange: '100M–1B lifetime childhood words (text-only lower bound)',
      multimodalBitsEstimate: '~10^15 bits visual/auditory/proprioceptive stream (Gilkerson 2017 + Frank 2023)',
      implication:
        'Comparing 50T LLM tokens solely to 100M–1B spoken words exaggerates the sample-efficiency gap unless continuous egocentric sensory streams are disclosed alongside text.',
      sourceIds: ['src-p803-frank-2023', 'src-p803-gilkerson-2017']
    },
    regimes,
    plasticityCounterPillars
  }
}

export const buildCognitionData = (paths?: { readonly dbPath?: string }): CognitionPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const report = analyzeCognition(dbPath)
  const forecastSummary = scoreForecasts(dbPath).cognitionSlice

  const db = new Database(dbPath, { readonly: true })
  try {
    const rawSubs = db
      .query(
        'SELECT * FROM v_brain_subsystems ORDER BY evolutionary_bucket_order ASC, evolutionary_onset_years_ago_mid DESC, id ASC'
      )
      .all() as unknown as RawSubsystemRow[]
    const rawBw = db
      .query('SELECT * FROM v_human_ai_bandwidth ORDER BY channel_category ASC, obs_id ASC')
      .all() as unknown as RawBandwidthRow[]
    const rawComparators = db
      .query(
        `SELECT DISTINCT
           ai_comparator_model_id, canonical_model_name, openness_level, context_window_tokens,
           params_total_b, params_active_b, epoch_eci, min_blended_3to1_usd, min_output_usd_per_m,
           min_input_usd_per_m, human_reading_hour_output_usd, live_pricing_throughput_tok_s,
           live_pricing_ttft_ms, pricing_observed_at
         FROM v_human_ai_bandwidth
         WHERE ai_comparator_model_id IS NOT NULL
         ORDER BY ai_comparator_model_id ASC`
      )
      .all() as unknown as RawComparatorRow[]
    const rawForecasts = db
      .query(
        `SELECT * FROM v_cognition_forecast_scorecard
         ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC`
      )
      .all() as unknown as RawForecastRow[]
    const rawFindings = db
      .query("SELECT * FROM v_synthesis_findings WHERE step_id LIKE 'P8.%' ORDER BY finding_id ASC")
      .all() as unknown as RawFindingRow[]
    const rawMilestones = db
      .query("SELECT * FROM milestones WHERE source_id LIKE 'src-p8%' ORDER BY date ASC, event_id ASC")
      .all() as unknown as RawMilestoneRow[]
    const rawEco = db
      .query(
        `SELECT * FROM v_ecological_ground_truth
         WHERE domain_pillar IN ('developer_software', 'enterprise_knowledge_work', 'clinical_medicine')
         ORDER BY domain_pillar ASC, published_at DESC, study_id ASC`
      )
      .all() as unknown as RawEcologicalRow[]
    const rawVla = db
      .query(
        `SELECT id, name, org_name, release_date, architecture_type, openness_level,
                real_world_teleop_hours_est, sim_hours_est, sim_to_real_hours_ratio,
                semantic_loop_frequency_hz, control_frequency_hz, motor_to_semantic_freq_ratio,
                human_intervention_rate_pct, source_id
         FROM v_embodied_vla_landscape
         ORDER BY release_date ASC, id ASC`
      )
      .all() as unknown as RawVlaRow[]

    const qPlaceholders = QUARANTINED_P804_SOURCE_IDS.map(() => '?').join(',')
    const rawQuarantined = db
      .query(
        `SELECT source_id, title, published_at, citation_count, content_sha256
         FROM sources WHERE source_id IN (${qPlaceholders}) ORDER BY source_id ASC`
      )
      .all(...QUARANTINED_P804_SOURCE_IDS) as unknown as RawSourceRow[]

    const bciPlaceholders = BCI_CLINICAL_TRIAL_SOURCE_IDS.map(() => '?').join(',')
    const rawBci = db
      .query(
        `SELECT source_id, title, published_at, citation_count, content_sha256
         FROM sources WHERE source_id IN (${bciPlaceholders}) ORDER BY source_id ASC`
      )
      .all(...BCI_CLINICAL_TRIAL_SOURCE_IDS) as unknown as RawSourceRow[]

    const liveModelRows = db
      .query(
        "SELECT id, params_total_b, params_active_b FROM models WHERE id IN ('meta-ai/llama-3.1-405b', 'deepseek/deepseek-v3', 'deepseek/deepseek-r1')"
      )
      .all() as unknown as readonly {
      readonly id: string
      readonly params_total_b: number
      readonly params_active_b: number | null
    }[]
    const liveModelsMap = new Map(liveModelRows.map((m) => [m.id, m]))

    const pricingAgg = db
      .query(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN throughput_tok_s IS NOT NULL THEN 1 ELSE 0 END) AS tok_s,
           SUM(CASE WHEN ttft_ms IS NOT NULL THEN 1 ELSE 0 END) AS ttft
         FROM pricing_perf`
      )
      .get() as { readonly total: number; readonly tok_s: number; readonly ttft: number }

    const p8Agg = db
      .query(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_ok,
           SUM(CASE WHEN content_sha256 IS NULL THEN 1 ELSE 0 END) AS sha_null,
           SUM(CASE WHEN citation_count IS NOT NULL THEN 1 ELSE 0 END) AS cited_cnt,
           COALESCE(SUM(citation_count), 0) AS total_cites
         FROM sources WHERE source_id LIKE 'src-p8%'`
      )
      .get() as {
      readonly total: number
      readonly sha_ok: number
      readonly sha_null: number
      readonly cited_cnt: number
      readonly total_cites: number
    }

    const p8NullShaRows = db
      .query(
        "SELECT source_id FROM sources WHERE source_id LIKE 'src-p8%' AND content_sha256 IS NULL ORDER BY source_id ASC"
      )
      .all() as unknown as readonly { readonly source_id: string }[]

    const linkedAgg = db
      .query(
        `WITH linked AS (
           SELECT json_each.value AS sid FROM brain_subsystems, json_each(brain_subsystems.source_ids)
           UNION SELECT source_id FROM human_ai_bandwidth WHERE source_id IS NOT NULL
           UNION SELECT independent_source_id FROM human_ai_bandwidth WHERE independent_source_id IS NOT NULL
           UNION SELECT source_id FROM forecasts WHERE forecast_domain = 'cognitive_bandwidth_and_bci' AND source_id IS NOT NULL
         )
         SELECT
           COUNT(DISTINCT l.sid) AS total,
           SUM(CASE WHEN s.content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_ok
         FROM linked l LEFT JOIN sources s ON s.source_id = l.sid`
      )
      .get() as { readonly total: number; readonly sha_ok: number }

    // Intern shared string dictionaries
    const srcs = makeInterner()
    const models = makeInterner()
    const subIds = makeInterner()
    const categories = makeInterner()
    const units = makeInterner()
    const directions = makeInterner()
    const tiers = makeInterner()

    const panelById = new Map<string, InverseMoravecPanelRow>(report.panel.map((r) => [r.id, r]))

    const subsystems: SubsystemTuple[] = rawSubs.map((r) => {
      const p = panelById.get(r.id)
      if (!p) throw new Error(`Missing Inverse-Moravec panel row for subsystem "${r.id}"`)
      const sIdx = subIds.intern(r.id)
      const sIdxs = parseJsonStringArray(r.source_ids).map((s) => srcs.intern(s))
      return [
        sIdx,
        r.name,
        r.neuroanatomical_region,
        r.modality_domain,
        r.evolutionary_origin_bucket,
        r.evolutionary_bucket_order,
        r.evolutionary_onset_years_ago_low,
        r.evolutionary_onset_years_ago_mid,
        r.evolutionary_onset_years_ago_high,
        r.log10_onset_years_low,
        r.log10_onset_years_mid,
        r.log10_onset_years_high,
        r.onset_uncertainty_ratio,
        r.genomic_prior_vs_lifetime_learning,
        p.genomic_prior_ordinal,
        p.evolutionary_class,
        p.physical_actuation_flag,
        r.processing_latency_ms_low,
        r.processing_latency_ms_high,
        r.processing_latency_ms_mid,
        r.effective_bandwidth_bits_per_sec_est,
        r.metabolic_power_share_pct_est,
        r.closest_ai_architectural_analog,
        r.moravec_advantage_polarity,
        r.moravec_polarity_score,
        r.plasticity_and_counter_evidence_notes,
        sIdxs,
        p.paired_bandwidth_count,
        p.human_only_baseline_count,
        p.max_throughput_ratio_bits_or_wpm,
        p.min_latency_ratio_ms,
        p.power_penalty_ratio_watts,
        p.accuracy_ratio_pct,
        p.rct_positive_count,
        p.rct_negative_count
      ]
    })

    const bandwidth: BandwidthTuple[] = rawBw.map((r) => [
      r.obs_id,
      r.subsystem_id ? subIds.intern(r.subsystem_id) : -1,
      r.task_or_channel_name,
      categories.intern(r.channel_category),
      r.human_metric_value,
      units.intern(r.human_metric_unit),
      r.human_ci_or_range_low,
      r.human_ci_or_range_high,
      r.ai_comparator_model_id ? models.intern(r.ai_comparator_model_id) : -1,
      r.ai_metric_value,
      r.ai_metric_unit ? units.intern(r.ai_metric_unit) : -1,
      r.silicon_to_human_ratio,
      directions.intern(r.ratio_direction),
      r.human_reading_hour_output_usd,
      tiers.intern(r.evidence_tier),
      r.population_or_phenomenon_notes,
      r.counter_evidence_and_limits,
      srcs.intern(r.source_id),
      r.independent_source_id ? srcs.intern(r.independent_source_id) : -1
    ])

    const comparatorModels: ComparatorModelSpec[] = rawComparators.map((c) => ({
      modelId: c.ai_comparator_model_id,
      canonicalName: c.canonical_model_name ?? c.ai_comparator_model_id,
      opennessLevel: c.openness_level,
      contextWindowTokens: c.context_window_tokens,
      paramsTotalB: c.params_total_b,
      paramsActiveB: c.params_active_b,
      epochEci: c.epoch_eci,
      minBlended3to1Usd: c.min_blended_3to1_usd,
      minOutputUsdPerM: c.min_output_usd_per_m,
      minInputUsdPerM: c.min_input_usd_per_m,
      humanReadingHourOutputUsd: c.human_reading_hour_output_usd,
      livePricingThroughputTokS: c.live_pricing_throughput_tok_s,
      livePricingTtftMs: c.live_pricing_ttft_ms,
      pricingObservedAt: c.pricing_observed_at
    }))

    const forecasts: ForecastTuple[] = rawForecasts.map((f) => [
      f.forecast_id,
      f.question_cluster_id,
      f.forecaster_type,
      f.horizon_bucket,
      f.resolution_date,
      f.question_text,
      f.resolution_threshold,
      f.probability_0_to_1,
      f.probability_low_0_to_1,
      f.probability_high_0_to_1,
      f.outcome_resolved,
      f.is_preregistered === 1 ? 1 : 0,
      f.is_resolved === 1 ? 1 : 0,
      f.brier_score,
      f.log_loss,
      tiers.intern(f.evidence_tier),
      f.issuer_org_name,
      srcs.intern(f.source_id),
      f.source_sha256 ? 1 : 0,
      parseJsonStringArray(f.linked_regime_ids),
      parseJsonStringArray(f.linked_blocker_ids),
      f.rationale_and_anchor_summary,
      f.counter_evidence_summary
    ])

    const findings: FindingTuple[] = rawFindings.map((f) => [
      f.finding_id,
      f.step_id,
      f.finding_kind,
      tiers.intern(f.evidence_tier),
      f.confidence_level,
      f.title,
      f.headline_claim,
      f.quantitative_effect_summary,
      f.baseline_or_prior_refuted,
      f.counter_evidence_and_limits,
      f.falsification_trigger,
      parseJsonStringArray(f.source_ids).map((s) => srcs.intern(s))
    ])

    const milestones: MilestoneTuple[] = rawMilestones.map((ms) => [
      ms.event_id,
      ms.date,
      ms.epoch_id,
      ms.category,
      ms.title,
      ms.summary,
      parseJsonStringArray(ms.linked_entity_ids),
      srcs.intern(ms.source_id)
    ])

    const ecologicalCrossRef: EcologicalCrossTuple[] = rawEco.map((e) => [
      e.study_id,
      e.title,
      e.domain_pillar,
      e.study_design,
      e.control_baseline,
      e.sample_size_n,
      e.measured_effect_pct,
      e.perceived_effect_pct,
      e.perception_reality_gap_pp,
      e.ci_crosses_zero,
      e.published_at,
      tiers.intern(e.evidence_tier),
      e.outcome_metric,
      srcs.intern(e.source_id)
    ])

    const vlaLoops: VlaLoopRecord[] = rawVla.map((v) => ({
      id: v.id,
      name: v.name,
      orgName: v.org_name,
      releaseDate: v.release_date,
      architectureType: v.architecture_type,
      opennessLevel: v.openness_level,
      teleopHours: v.real_world_teleop_hours_est,
      simHours: v.sim_hours_est,
      simToRealRatio: v.sim_to_real_hours_ratio,
      semanticHz: v.semantic_loop_frequency_hz,
      controlHz: v.control_frequency_hz,
      motorToSemanticRatio: v.motor_to_semantic_freq_ratio,
      humanInterventionRatePct: v.human_intervention_rate_pct,
      sourceId: v.source_id
    }))

    const quarantinedSources: QuarantinedSourceRecord[] = rawQuarantined.map((q) => {
      const meta = QUARANTINE_META[q.source_id]
      if (!meta) throw new Error(`Missing quarantine metadata for ${q.source_id}`)
      return {
        sourceId: q.source_id,
        title: q.title,
        publishedAt: q.published_at,
        citationCount: q.citation_count,
        shaVerified: q.content_sha256 !== null,
        quarantineStatus: meta.status,
        quarantineReason: meta.reason
      }
    })

    const bciTrials: BciTrialRecord[] = rawBci
      .map((b) => {
        const meta = BCI_TRIAL_META[b.source_id]
        if (!meta) throw new Error(`Missing BCI trial metadata for ${b.source_id}`)
        return {
          sourceId: b.source_id,
          nctId: meta.nctId,
          sponsorOrProgram: meta.sponsorOrProgram,
          enrolledOrTargetN: meta.enrolledOrTargetN,
          title: b.title,
          publishedAt: b.published_at,
          shaVerified: b.content_sha256 !== null,
          modalityNote: meta.modalityNote
        }
      })
      .sort((a, b) => b.enrolledOrTargetN - a.enrolledOrTargetN || a.nctId.localeCompare(b.nctId))

    const genomicBottleneck = buildGenomicBottleneckLedger(liveModelsMap)

    // Build-time structural invariant guards (P12.11-Q1/Q2/Q5)
    const distinctModalities = new Set(rawSubs.map((r) => r.modality_domain)).size
    const distinctBuckets = new Set(rawSubs.map((r) => r.evolutionary_origin_bucket)).size
    const distinctGenomicSplits = new Set(rawSubs.map((r) => r.genomic_prior_vs_lifetime_learning)).size
    const linkedSubCount = new Set(rawBw.map((r) => r.subsystem_id).filter((s): s is string => s !== null)).size
    const bitsNullCount = rawSubs.filter((r) => r.effective_bandwidth_bits_per_sec_est === null).length
    const powerNullCount = rawSubs.filter((r) => r.metabolic_power_share_pct_est === null).length
    const quarantinedSet = new Set<string>(QUARANTINED_P804_SOURCE_IDS)
    const leakedQuarantined = rawBw.filter(
      (r) =>
        quarantinedSet.has(r.source_id) ||
        (r.independent_source_id !== null && quarantinedSet.has(r.independent_source_id))
    )
    const vlaIntervNonNull = rawVla.filter((v) => v.human_intervention_rate_pct !== null).length
    const preregForecasts = rawForecasts.filter((f) => f.is_preregistered === 1)
    const prospectiveBrierNullCount = preregForecasts.filter((f) => f.brier_score === null).length

    if (subsystems.length !== 12) throw new Error(`Expected 12 subsystems, got ${subsystems.length}`)
    if (bandwidth.length !== 59) throw new Error(`Expected 59 bandwidth rows, got ${bandwidth.length}`)
    if (forecasts.length !== 27) throw new Error(`Expected 27 cognition forecasts, got ${forecasts.length}`)
    if (findings.length !== 6) throw new Error(`Expected 6 P8.* findings, got ${findings.length}`)
    if (milestones.length !== 16) throw new Error(`Expected 16 Ring 3C milestones, got ${milestones.length}`)
    if (ecologicalCrossRef.length !== 24)
      throw new Error(`Expected 24 ecological cross-refs, got ${ecologicalCrossRef.length}`)
    if (quarantinedSources.length !== 4)
      throw new Error(`Expected 4 quarantined sources, got ${quarantinedSources.length}`)
    if (bciTrials.length !== 4) throw new Error(`Expected 4 BCI trials, got ${bciTrials.length}`)
    if (comparatorModels.length !== 6) throw new Error(`Expected 6 comparator models, got ${comparatorModels.length}`)
    if (vlaLoops.length !== 27) throw new Error(`Expected 27 VLA loops, got ${vlaLoops.length}`)
    if (bitsNullCount !== 6) throw new Error(`Expected 6 null bits/s subsystems, got ${bitsNullCount}`)
    if (powerNullCount !== 6) throw new Error(`Expected 6 null metabolic % subsystems, got ${powerNullCount}`)
    if (linkedSubCount !== 12) throw new Error(`Expected 12/12 linked subsystems, got ${linkedSubCount}`)
    if (report.pooledInverseMoravecScore !== null) throw new Error('pooledInverseMoravecScore must stay null')
    if (
      report.cognitiveProstheticParadox.positiveCount !== 9 ||
      report.cognitiveProstheticParadox.negativeCount !== 9
    ) {
      throw new Error('Expected balanced 9+/9- cognitive prosthetic RCTs')
    }
    if (leakedQuarantined.length > 0)
      throw new Error(`Quarantined Pass 4bh source leaked into bandwidth: ${leakedQuarantined.length}`)
    if (pricingAgg.tok_s !== 0 || pricingAgg.ttft !== 0) {
      throw new Error(
        `Expected 0 live pricing_perf speed cells, got tok_s=${pricingAgg.tok_s}, ttft=${pricingAgg.ttft}`
      )
    }
    if (vlaIntervNonNull !== 0)
      throw new Error(`Expected 0 VLA continuous intervention % leaks, got ${vlaIntervNonNull}`)
    if (report.bandwidthAtlas.powerWattsRow.siliconOverHumanPowerPenaltyX !== 70) {
      throw new Error(
        `Expected 70x power penalty, got ${report.bandwidthAtlas.powerWattsRow.siliconOverHumanPowerPenaltyX}`
      )
    }
    if (prospectiveBrierNullCount !== 17) {
      throw new Error(`Expected 17 prospective null-Brier forecasts, got ${prospectiveBrierNullCount}`)
    }

    const meta: CognitionMeta = {
      generatedAt: report.generatedAt,
      subsystemCount: subsystems.length,
      modalityCount: distinctModalities,
      bucketCount: distinctBuckets,
      genomicPriorSplitCount: distinctGenomicSplits,
      linkedSubsystemCount: linkedSubCount,
      bitsNullCount,
      powerNullCount,
      bandwidthCount: bandwidth.length,
      pairedBandwidthCount: report.bandwidthAtlas.pairedRows,
      humanOnlyBaselineCount: report.bandwidthAtlas.humanOnlyBaselinesCount,
      rctCount: report.bandwidthAtlas.signedRctCount,
      rctPositiveCount: report.cognitiveProstheticParadox.positiveCount,
      rctNegativeCount: report.cognitiveProstheticParadox.negativeCount,
      comparatorModelCount: comparatorModels.length,
      pricingPerfTotalRows: pricingAgg.total,
      pricingPerfThroughputNonNull: pricingAgg.tok_s,
      pricingPerfTtftNonNull: pricingAgg.ttft,
      forecastCount: forecasts.length,
      preregisteredForecastCount: preregForecasts.length,
      externalForecastCount: forecasts.length - preregForecasts.length,
      prospectiveBrierNullCount,
      resolvedForecastCount: forecastSummary.totals.resolvedCount,
      findingCount: findings.length,
      milestoneCount: milestones.length,
      ecologicalCrossRefCount: ecologicalCrossRef.length,
      quarantinedSourceCount: quarantinedSources.length,
      bciTrialCount: bciTrials.length,
      vlaLoopCount: vlaLoops.length,
      vlaInterventionNonNullCount: vlaIntervNonNull,
      phase8SourceCount: p8Agg.total,
      phase8ShaVerifiedCount: p8Agg.sha_ok,
      phase8NullShaCount: p8Agg.sha_null,
      phase8NullShaSourceIds: p8NullShaRows.map((r) => r.source_id),
      phase8CitedSourceCount: p8Agg.cited_cnt,
      phase8TotalCitations: p8Agg.total_cites,
      linkedSourceCount: linkedAgg.total,
      linkedSourceShaVerifiedCount: linkedAgg.sha_ok,
      pooledInverseMoravecScore: null,
      antiPoolingPolicy: report.antiPoolingPolicy,
      neurobiologicalPrecisionNotice: NEUROBIOLOGICAL_PRECISION_NOTICE
    }

    const analysis: CognitionAnalysisSummary = {
      evolutionaryRecency: report.evolutionaryRecency,
      bandwidthAtlas: report.bandwidthAtlas,
      ring1aBiologicalCoupling: report.ring1aBiologicalCoupling,
      ring2bEmbodiedVlaCoupling: report.ring2bEmbodiedVlaCoupling,
      cognitiveProstheticParadox: report.cognitiveProstheticParadox,
      hypotheses: report.hypotheses,
      sixCounterEvidencePillars: report.sixCounterEvidencePillars,
      p805ProvenanceAudit: report.p805ProvenanceAudit
    }

    return {
      dicts: {
        srcs: srcs.list,
        models: models.list,
        subIds: subIds.list,
        categories: categories.list,
        units: units.list,
        directions: directions.list,
        tiers: tiers.list
      },
      meta,
      subsystems,
      bandwidth,
      comparatorModels,
      forecasts,
      findings,
      milestones,
      ecologicalCrossRef,
      quarantinedSources,
      bciTrials,
      vlaLoops,
      genomicBottleneck,
      analysis,
      forecastSummary
    }
  } finally {
    db.close()
  }
}
