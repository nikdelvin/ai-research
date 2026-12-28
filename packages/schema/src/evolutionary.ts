import { z } from 'zod'
import { EvidenceTierSchema, SlugIdSchema } from './common.ts'
import { RingCodeSchema } from './synthesis.ts'

export const NeuromodulatorClassSchema = z.enum([
  'dopamine_rpe_seeking',
  'serotonin_status_calibration',
  'hpa_cortisol_stress_control',
  'noradrenaline_arousal_vigilance',
  'oxytocin_vasopressin_prosocial',
  'endogenous_opioid_hedonic',
  'prefrontal_executive_override'
])

export const EvolutionaryConservationSchema = z.enum([
  'pan_bilaterian',
  'vertebrate_conserved',
  'mammalian_conserved',
  'primate_expanded'
])

/**
 * Conserved biological neuromodulatory drive registry (Ring 3D — Paper IX).
 * Mechanically requires explicit pop-neuroscience myth correction, prosocial/balancing
 * counter-mechanisms, and primary peer-reviewed citations.
 */
export const NeuromodulatoryDriveSchema = z
  .object({
    id: SlugIdSchema,
    system_name: z.string().min(3),
    primary_neuromodulator_class: NeuromodulatorClassSchema,
    evolutionary_conservation_level: EvolutionaryConservationSchema,
    core_computational_role: z.string().min(15),
    problem_solving_and_possession_loop_role: z.string().min(15),
    economic_and_tech_incentive_mapping: z.string().min(15),
    popular_myth_corrected: z.string().min(15),
    prosocial_or_balancing_counter_mechanism: z.string().min(15),
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()

export const NicheDomainScaleSchema = z.enum([
  'biological_primate',
  'cultural_intergenerational',
  'corporate_capital_markets',
  'algorithmic_performative_ml',
  'open_source_commons',
  'geopolitical_multipolar'
])

export const EquilibriumPolaritySchema = z.enum([
  'power_ess_lock_in',
  'cooperative_or_commons_equilibrium',
  'contested_mixed_regime'
])

/**
 * Append-only empirical and game-theoretic case ledger testing Performative Niche Construction,
 * intergenerational imitation, and Power-ESS vs. cooperative/commons equilibria (Ring 3D — Paper IX).
 */
export const NicheConstructionEquilibriumSchema = z
  .object({
    case_id: SlugIdSchema,
    title: z.string().min(8),
    domain_scale: NicheDomainScaleSchema,
    equilibrium_polarity: EquilibriumPolaritySchema,
    performative_feedback_mechanism: z.string().min(15),
    intergenerational_imitation_channel: z.string().min(15),
    dominant_strategy_description: z.string().min(15),
    empirical_indicator_summary: z.string().min(10),
    linked_ring_codes: z.array(RingCodeSchema).min(1),
    linked_org_ids: z.array(SlugIdSchema).default([]),
    linked_mechanism_ids: z.array(SlugIdSchema).default([]),
    evidence_tier: EvidenceTierSchema,
    steelmanned_counter_explanation: z.string().min(15),
    falsification_condition: z.string().min(15),
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()

export type NeuromodulatorClass = z.infer<typeof NeuromodulatorClassSchema>
export type EvolutionaryConservation = z.infer<typeof EvolutionaryConservationSchema>
export type NeuromodulatoryDrive = z.infer<typeof NeuromodulatoryDriveSchema>
export type NicheDomainScale = z.infer<typeof NicheDomainScaleSchema>
export type EquilibriumPolarity = z.infer<typeof EquilibriumPolaritySchema>
export type NicheConstructionEquilibrium = z.infer<typeof NicheConstructionEquilibriumSchema>
