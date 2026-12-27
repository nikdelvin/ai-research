import { z } from 'zod'
import {
  CountryOrGlobalSchema,
  EvidenceTierSchema,
  IsoDateSchema,
  OpennessLevelSchema,
  Score1To5Schema,
  SlugIdSchema
} from './common.ts'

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

export const TrackerMethodologySchema = z.enum([
  'ifr_industrial_final',
  'ifr_industrial_preliminary',
  'ifr_industrial_forecast',
  'ifr_service_professional',
  'ifr_humanoid_commercial_gt140cm',
  'counterpoint_humanoid_all',
  'omdia_humanoid_all',
  'oem_self_disclosed_amr',
  'oem_self_disclosed_humanoid'
])

export const RoboticsObservationKindSchema = z.enum([
  'actual_final',
  'actual_preliminary',
  'tracker_estimate',
  'oem_disclosed',
  'official_forecast'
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
  verified_shipments_period: z.string().min(4).nullable().default(null),
  human_teleop_ratio_notes: z.string().min(1),
  embodied_ai_stack: z.string().min(1),
  primary_use_cases: z.array(z.string().min(1)).min(1),
  source_ids: z.array(SlugIdSchema).default([]),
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
  tracker_methodology: TrackerMethodologySchema.nullable().default(null),
  observation_kind: RoboticsObservationKindSchema.default('actual_final'),
  annual_installations_units: z.number().int().nonnegative().nullable().default(null),
  operational_stock_units: z.number().int().nonnegative().nullable().default(null),
  robot_density_per_10k_workers: z.number().nonnegative().nullable().default(null),
  market_share_pct: z.number().min(0).max(100).nullable().default(null),
  linked_headcount_units: z.number().int().positive().nullable().default(null),
  methodology_break_flag: z.boolean().default(false),
  linked_org_id: SlugIdSchema.nullable().default(null),
  notes: z.string().min(1).nullable().default(null),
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
    replacement_rate_2030_low_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2030_mid_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2030_high_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2035_low_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2035_mid_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2035_high_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2040_low_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2040_mid_pct: z.number().min(0).max(100).nullable().default(null),
    replacement_rate_2040_high_pct: z.number().min(0).max(100).nullable().default(null),
    employer_benefit_multiplier: z.number().min(1).max(2.5).nullable().default(null),
    fully_loaded_annual_wage_usd: z.number().positive().nullable().default(null),
    robot_fte_annual_tco_mid_usd: z.number().positive().nullable().default(null),
    tco_wage_ratio_2030_mid: z.number().positive().nullable().default(null),
    tco_model_evidence_tier: EvidenceTierSchema.nullable().default(null),
    tco_model_source_ids: z.array(SlugIdSchema).default([]),
    tco_model_notes: z.string().min(1).nullable().default(null),
    onet_soc_codes: z.array(z.string().min(7)).default([]),
    onet_version: z.string().min(1).nullable().default(null),
    oews_period: z.string().min(4).nullable().default(null),
    median_hourly_wage_usd: z.number().positive().nullable().default(null),
    annual_wage_p10_usd: z.number().positive().nullable().default(null),
    annual_wage_p90_usd: z.number().positive().nullable().default(null),
    onet_dexterity_im_1_5: z.number().min(1).max(5).nullable().default(null),
    onet_unstructured_env_cx_1_5: z.number().min(1).max(5).nullable().default(null),
    onet_physical_proximity_cx_1_5: z.number().min(1).max(5).nullable().default(null),
    onet_routine_motion_cx_1_5: z.number().min(1).max(5).nullable().default(null),
    onet_physical_handling_im_1_5: z.number().min(1).max(5).nullable().default(null),
    onet_indoors_controlled_cx_1_5: z.number().min(1).max(5).nullable().default(null),
    eloundou_gpt4_beta_0_1: z.number().min(0).max(1).nullable().default(null),
    felten_aioe_score: z.number().finite().nullable().default(null),
    notes: z.string().min(1),
    source_id: SlugIdSchema,
    secondary_source_ids: z.array(SlugIdSchema).default([])
  })
  .superRefine((val, ctx) => {
    const rLow = val.replacement_rate_2030_low_pct
    const rMid = val.replacement_rate_2030_mid_pct
    const rHigh = val.replacement_rate_2030_high_pct
    const nonNull2030Count = [rLow, rMid, rHigh].filter((v) => v !== null).length
    if (nonNull2030Count !== 0 && nonNull2030Count !== 3) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_{low,mid,high}_pct must be either all null or all non-null'
      })
    } else if (nonNull2030Count === 3 && rLow !== null && rMid !== null && rHigh !== null) {
      if (rLow > rMid) {
        ctx.addIssue({
          code: 'custom',
          message: 'replacement_rate_2030_low_pct must be <= replacement_rate_2030_mid_pct'
        })
      }
      if (rMid > rHigh) {
        ctx.addIssue({
          code: 'custom',
          message: 'replacement_rate_2030_mid_pct must be <= replacement_rate_2030_high_pct'
        })
      }
    }
    const r2035Low = val.replacement_rate_2035_low_pct
    const r2035 = val.replacement_rate_2035_mid_pct
    const r2035High = val.replacement_rate_2035_high_pct
    const r2040Low = val.replacement_rate_2040_low_pct
    const r2040 = val.replacement_rate_2040_mid_pct
    const r2040High = val.replacement_rate_2040_high_pct

    if ((r2035Low === null) !== (r2035High === null)) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2035_{low,high}_pct must be either both null or both non-null'
      })
    } else if (r2035Low !== null && r2035High !== null) {
      if (r2035 === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'replacement_rate_2035_{low,high}_pct require non-null replacement_rate_2035_mid_pct'
        })
      } else {
        if (r2035Low > r2035) {
          ctx.addIssue({
            code: 'custom',
            message: 'replacement_rate_2035_low_pct must be <= replacement_rate_2035_mid_pct'
          })
        }
        if (r2035 > r2035High) {
          ctx.addIssue({
            code: 'custom',
            message: 'replacement_rate_2035_mid_pct must be <= replacement_rate_2035_high_pct'
          })
        }
      }
    }

    if ((r2040Low === null) !== (r2040High === null)) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2040_{low,high}_pct must be either both null or both non-null'
      })
    } else if (r2040Low !== null && r2040High !== null) {
      if (r2040 === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'replacement_rate_2040_{low,high}_pct require non-null replacement_rate_2040_mid_pct'
        })
      } else {
        if (r2040Low > r2040) {
          ctx.addIssue({
            code: 'custom',
            message: 'replacement_rate_2040_low_pct must be <= replacement_rate_2040_mid_pct'
          })
        }
        if (r2040 > r2040High) {
          ctx.addIssue({
            code: 'custom',
            message: 'replacement_rate_2040_mid_pct must be <= replacement_rate_2040_high_pct'
          })
        }
      }
    }

    if (rMid === null && (r2035 !== null || r2040 !== null)) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2035_mid_pct and replacement_rate_2040_mid_pct require non-null 2030 midpoints'
      })
    }
    if (rLow !== null && r2035Low !== null && rLow > r2035Low) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_low_pct must be <= replacement_rate_2035_low_pct'
      })
    }
    if (r2035Low !== null && r2040Low !== null && r2035Low > r2040Low) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2035_low_pct must be <= replacement_rate_2040_low_pct'
      })
    }
    if (rLow !== null && r2040Low !== null && rLow > r2040Low) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_low_pct must be <= replacement_rate_2040_low_pct'
      })
    }
    if (rMid !== null && r2035 !== null && rMid > r2035) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_mid_pct must be <= replacement_rate_2035_mid_pct'
      })
    }
    if (r2035 !== null && r2040 !== null && r2035 > r2040) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2035_mid_pct must be <= replacement_rate_2040_mid_pct'
      })
    }
    if (rMid !== null && r2040 !== null && rMid > r2040) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_mid_pct must be <= replacement_rate_2040_mid_pct'
      })
    }
    if (rHigh !== null && r2035High !== null && rHigh > r2035High) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_high_pct must be <= replacement_rate_2035_high_pct'
      })
    }
    if (r2035High !== null && r2040High !== null && r2035High > r2040High) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2035_high_pct must be <= replacement_rate_2040_high_pct'
      })
    }
    if (rHigh !== null && r2040High !== null && rHigh > r2040High) {
      ctx.addIssue({
        code: 'custom',
        message: 'replacement_rate_2030_high_pct must be <= replacement_rate_2040_high_pct'
      })
    }
  })

export const ActionHeadTypeSchema = z.enum([
  'autoregressive_discrete',
  'flow_matching',
  'diffusion_transformer',
  'continuous_l1_regression',
  'latent_action_diffusion',
  'world_model_planner',
  'end_to_end_neural_policy'
])

export const EmbodimentScopeSchema = z.enum([
  'single_arm',
  'bimanual_arms',
  'mobile_manipulator',
  'humanoid_upper_body',
  'humanoid_full_body',
  'cross_embodiment'
])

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
  source_id: SlugIdSchema,
  param_count_billions: z.number().positive().nullable().default(null),
  action_head_type: ActionHeadTypeSchema.nullable().default(null),
  target_embodiment_scope: EmbodimentScopeSchema.default('cross_embodiment'),
  semantic_loop_frequency_hz: z.number().positive().nullable().default(null),
  human_intervention_rate_pct: z.number().min(0).max(100).nullable().default(null),
  human_intervention_notes: z.string().min(1).nullable().default(null),
  data_scale_evidence_tier: EvidenceTierSchema.default('E4_EMPIRICAL_FORENSIC'),
  sim_engine_or_dataset_notes: z.string().min(1).nullable().default(null),
  linked_platform_ids: z.array(SlugIdSchema).default([]),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export type TrackerMethodology = z.infer<typeof TrackerMethodologySchema>
export type RoboticsObservationKind = z.infer<typeof RoboticsObservationKindSchema>
export type ActionHeadType = z.infer<typeof ActionHeadTypeSchema>
export type EmbodimentScope = z.infer<typeof EmbodimentScopeSchema>
export type RobotPlatform = z.infer<typeof RobotPlatformSchema>
export type RoboticsDeploymentSeries = z.infer<typeof RoboticsDeploymentSeriesSchema>
export type RoboticsDeploymentSeriesInput = z.input<typeof RoboticsDeploymentSeriesSchema>
export type OccupationAutomationExposure = z.infer<typeof OccupationAutomationExposureSchema>
export type OccupationAutomationExposureInput = z.input<typeof OccupationAutomationExposureSchema>
export type EmbodiedAiModel = z.infer<typeof EmbodiedAiModelSchema>
export type EmbodiedAiModelInput = z.input<typeof EmbodiedAiModelSchema>
