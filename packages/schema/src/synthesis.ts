import { z } from 'zod'
import { EvidenceTierSchema, IsoDateSchema, NamespacedIdSchema, SlugIdSchema } from './common.ts'

export const RingCodeSchema = z.enum(['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M'])

export const SpecificPaperIdSchema = z.enum([
  'paper_1',
  'paper_2',
  'paper_3',
  'paper_4',
  'paper_5',
  'paper_6',
  'paper_7',
  'paper_8',
  'paper_9',
  'paper_10',
  'paper_11',
  'paper_12',
  'paper_13'
])

/**
 * Typed causal feedback loop coupling two or more distinct rings and papers
 * in Paper XII (Cross-Domain Epilogue). Strictly rejects single-ring loops
 * and unauthorized fields.
 */
export const CrossRingMechanismSchema = z
  .object({
    id: SlugIdSchema,
    name: z.string().min(5),
    loop_polarity: z.enum(['reinforcing', 'balancing', 'threshold_phase_shift']),
    source_rings: z.array(RingCodeSchema).min(1),
    target_rings: z.array(RingCodeSchema).min(1),
    linked_paper_ids: z.array(SpecificPaperIdSchema).min(2),
    mechanism_summary: z.string().min(20),
    transmission_channel: z.string().min(15),
    quantified_elasticity_or_threshold: z.string().min(5).nullable().default(null),
    linked_blocker_ids: z.array(NamespacedIdSchema).default([]),
    favors_regime_ids: z.array(SlugIdSchema).default([]),
    opposes_regime_ids: z.array(SlugIdSchema).default([]),
    counter_mechanism_notes: z.string().min(15),
    empirical_status: z.enum(['empirically_observed', 'partially_observed', 'structural_hypothesis']),
    source_ids: z.array(SlugIdSchema).default([])
  })
  .strict()
  .superRefine((val, ctx) => {
    const distinctRings = new Set([...val.source_rings, ...val.target_rings])
    if (distinctRings.size < 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'CrossRingMechanism must couple at least 2 distinct rings across source_rings and target_rings',
        path: ['target_rings']
      })
    }
    const distinctPapers = new Set(val.linked_paper_ids)
    if (distinctPapers.size < 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'CrossRingMechanism must link at least 2 distinct papers in linked_paper_ids',
        path: ['linked_paper_ids']
      })
    }
  })

/**
 * Living canonical meta-analysis findings ledger feeding Paper XII and Lens 14.
 * Every empirical law, breakthrough, cross-ring paradox, or falsified myth MUST carry
 * primary source_ids, explicit evidence_tier, counter-evidence, and a falsification trigger.
 */
export const SynthesisFindingSchema = z
  .object({
    finding_id: SlugIdSchema,
    recorded_at: IsoDateSchema,
    step_id: z.string().regex(/^P(?:[0-9]|1[0-3])\.\d{2}$/, 'Must match roadmap step ID P<phase>.<step>'),
    finding_kind: z.enum([
      'empirical_law',
      'breakthrough_discovery',
      'falsified_myth',
      'cross_ring_paradox',
      'methodological_artifact',
      'policy_or_macro_verdict'
    ]),
    title: z.string().min(8),
    rings: z.array(RingCodeSchema).min(1),
    paper_ids: z.array(SpecificPaperIdSchema).min(1),
    evidence_tier: EvidenceTierSchema,
    confidence_level: z.enum(['high', 'moderate', 'preliminary']),
    headline_claim: z.string().min(20),
    quantitative_effect_summary: z.string().min(10),
    baseline_or_prior_refuted: z.string().min(5).nullable().default(null),
    counter_evidence_and_limits: z.string().min(15),
    falsification_trigger: z.string().min(15),
    linked_mechanism_ids: z.array(SlugIdSchema).default([]),
    linked_blocker_ids: z.array(NamespacedIdSchema).default([]),
    linked_regime_ids: z.array(SlugIdSchema).default([]),
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()

export type RingCode = z.infer<typeof RingCodeSchema>
export type SpecificPaperId = z.infer<typeof SpecificPaperIdSchema>
export type CrossRingMechanism = z.infer<typeof CrossRingMechanismSchema>
export type SynthesisFinding = z.infer<typeof SynthesisFindingSchema>
