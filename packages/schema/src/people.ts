import { z } from 'zod'
import { CountryIso2Schema, IsoDateSchema, SlugIdSchema } from './common.ts'

export const FigureCohortSchema = z.enum([
  'foundational_scientist',
  'frontier_ai_leader',
  'robotics_leader',
  'hardware_spof_steward',
  'hyperscaler_allocator',
  'capital_vc_broker',
  'policy_safety_architect'
])

/**
 * Documentary psychobiography & governance profile for a public decision-maker (Paper VII).
 * Uses `.strict()` as a mechanical Goldwater-Rule and anti-doxxing guardrail:
 * unauthorized private PII, clinical medical diagnoses, or uncited gossip fields are rejected at parse time.
 */
export const KeyFigureSchema = z
  .object({
    id: SlugIdSchema,
    full_name: z.string().min(1),
    birth_year: z.number().int().min(1900).max(2020).nullable().default(null),
    nationality_iso2s: z.array(CountryIso2Schema).min(1),
    cohorts: z.array(FigureCohortSchema).min(1),
    primary_org_id: SlugIdSchema,
    affiliated_org_ids: z.array(SlugIdSchema).default([]),
    education_and_mentors: z.array(z.string().min(1)).default([]),
    formative_background_summary: z.string().min(15),
    personal_growth_trajectory: z.string().min(15),
    stated_worldview_tags: z.array(z.string().min(1)).min(1),
    decision_style_notes: z.string().min(10),
    governance_control_notes: z.string().min(10),
    key_tension_points: z.array(z.string().min(1)).default([]),
    dossier_path: z.string().min(1).nullable().default(null),
    primary_source_ids: z.array(SlugIdSchema).default([])
  })
  .strict()

/**
 * Typed interpersonal lineage, co-founder, capital, or governance-schism edge between two tracked figures.
 * Strictly `.strict()` public-record fields only.
 */
export const FigureRelationshipSchema = z
  .object({
    edge_id: SlugIdSchema,
    source_figure_id: SlugIdSchema,
    target_figure_id: SlugIdSchema,
    relation_type: z.enum([
      'mentor_protege',
      'cofounder',
      'lab_successor',
      'board_governance_conflict',
      'litigation_adversary',
      'capital_investor',
      'supply_chain_dependency',
      'policy_coalition'
    ]),
    start_year: z.number().int().min(1950).max(2050).nullable().default(null),
    end_year: z.number().int().min(1950).max(2050).nullable().default(null),
    tension_or_alliance: z.enum(['alliance', 'neutral_institutional', 'tension_or_schism']),
    summary: z.string().min(10),
    source_id: SlugIdSchema
  })
  .strict()

/**
 * Longitudinal stated-vs-revealed-preference and worldview-evolution ledger entry.
 */
export const FigureStanceShiftSchema = z
  .object({
    shift_id: SlugIdSchema,
    figure_id: SlugIdSchema,
    topic: z.enum([
      'open_vs_closed_weights',
      'nonprofit_vs_forprofit',
      'safety_vs_speed',
      'china_export_controls',
      'robotics_timelines',
      'labor_displacement',
      'regulatory_posture'
    ]),
    earlier_date: IsoDateSchema,
    earlier_stated_position: z.string().min(10),
    later_date: IsoDateSchema,
    later_stated_or_revealed_position: z.string().min(10),
    catalyst_event: z.string().min(5),
    revealed_action_alignment: z.enum(['consistent', 'evolved_openly', 'reversed_or_diverged']),
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()

export type KeyFigure = z.infer<typeof KeyFigureSchema>
export type FigureRelationship = z.infer<typeof FigureRelationshipSchema>
export type FigureStanceShift = z.infer<typeof FigureStanceShiftSchema>
