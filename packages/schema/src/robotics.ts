import { z } from 'zod'
import { CountryOrGlobalSchema, IsoDateSchema, OpennessLevelSchema, Score1To5Schema, SlugIdSchema } from './common.ts'

export const RobotFormFactorSchema = z.enum([
  'humanoid_bipedal',
  'humanoid_wheeled',
  'industrial_arm',
  'amr_warehouse',
  'quadruped',
  'specialized_medical_ag'
])

export const RobotPlatformStatusSchema = z.enum([
  'rd_prototype',
  'internal_pilot',
  'commercial_pilot',
  'mass_production'
])

export const RobotPlatformSchema = z.object({
  id: SlugIdSchema,
  org_id: SlugIdSchema,
  name: z.string().min(1),
  form_factor: RobotFormFactorSchema,
  status: RobotPlatformStatusSchema,
  payload_kg: z.number().nonnegative().nullable().default(null),
  dof_total: z.number().int().positive().nullable().default(null),
  hand_dof_per_hand: z.number().int().nonnegative().nullable().default(null),
  battery_runtime_hours: z.number().positive().nullable().default(null),
  est_bom_usd: z.number().positive().nullable().default(null),
  target_asp_usd: z.number().positive().nullable().default(null),
  claimed_annual_production_units: z.number().int().nonnegative().nullable().default(null),
  verified_annual_shipments_units: z.number().int().nonnegative().nullable().default(null),
  human_teleop_ratio_notes: z.string().min(1),
  embodied_ai_stack: z.string().min(1),
  primary_use_cases: z.array(z.string().min(1)).min(1),
  notes: z.string().min(1)
})

export const RoboticsDeploymentSeriesSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: CountryOrGlobalSchema,
  sector: z.enum([
    'all_industries',
    'automotive',
    'electronics',
    'warehousing_logistics',
    'food_beverage',
    'healthcare_eldercare',
    'agriculture',
    'commercial_service',
    'research_education'
  ]),
  robot_category: z.enum(['industrial_all', 'humanoid_fullsize', 'warehouse_amr', 'service_professional']),
  period: z.string().min(4),
  annual_installations_units: z.number().int().nonnegative().nullable().default(null),
  operational_stock_units: z.number().int().nonnegative().nullable().default(null),
  robot_density_per_10k_workers: z.number().nonnegative().nullable().default(null),
  linked_org_id: SlugIdSchema.nullable().default(null),
  source_id: SlugIdSchema
})

export const RepetitiveSectorGroupSchema = z.enum([
  'automotive_assembly',
  'warehousing_logistics',
  'food_prep_qsr',
  'agriculture_harvesting',
  'commercial_cleaning',
  'construction_trades',
  'retail_stocking',
  'eldercare_support',
  'white_collar_reference'
])

export const OccupationAutomationExposureSchema = z
  .object({
    occ_id: SlugIdSchema,
    soc_or_isco_code: z.string().min(2),
    title: z.string().min(1),
    sector_group: RepetitiveSectorGroupSchema,
    country_iso2: CountryOrGlobalSchema,
    employment_thousands: z.number().nonnegative(),
    median_annual_wage_usd: z.number().positive().nullable().default(null),
    cognitive_automation_exposure_0_1: z.number().min(0).max(1),
    physical_repetitive_exposure_0_1: z.number().min(0).max(1),
    moravec_dexterity_barrier_1_5: Score1To5Schema,
    robot_fte_breakeven_capex_usd: z.number().positive().nullable().default(null),
    replacement_rate_2030_low_pct: z.number().min(0).max(100),
    replacement_rate_2030_mid_pct: z.number().min(0).max(100),
    replacement_rate_2030_high_pct: z.number().min(0).max(100),
    replacement_rate_2035_mid_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2040_mid_pct: z.number().min(0).max(100).nullable().default(null),
    notes: z.string().min(1),
    source_id: SlugIdSchema
  })
  .superRefine((val, ctx) => {
    if (val.replacement_rate_2030_low_pct > val.replacement_rate_2030_mid_pct) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_low_pct must be <= replacement_rate_2030_mid_pct'
      })
    }
    if (val.replacement_rate_2030_mid_pct > val.replacement_rate_2030_high_pct) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_mid_pct must be <= replacement_rate_2030_high_pct'
      })
    }
  })

export const EmbodiedAiModelSchema = z.object({
  id: SlugIdSchema,
  org_id: SlugIdSchema,
  name: z.string().min(1),
  release_date: IsoDateSchema,
  architecture_type: z.enum(['vla_end_to_end', 'hierarchical_vlm_policy', 'sim_to_real_rl', 'world_model_action']),
  openness_level: OpennessLevelSchema,
  real_world_teleop_hours_est: z.number().nonnegative().nullable().default(null),
  sim_hours_est: z.number().nonnegative().nullable().default(null),
  control_frequency_hz: z.number().positive().nullable().default(null),
  zero_shot_eval_notes: z.string().min(1),
  source_id: SlugIdSchema
})

export type RobotPlatform = z.infer<typeof RobotPlatformSchema>
export type RoboticsDeploymentSeries = z.infer<typeof RoboticsDeploymentSeriesSchema>
export type OccupationAutomationExposure = z.infer<typeof OccupationAutomationExposureSchema>
export type EmbodiedAiModel = z.infer<typeof EmbodiedAiModelSchema>
