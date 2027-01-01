import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import {
  ClaimAuditRecordSchema,
  ForecastEntrySchema,
  PrismaScreeningLogSchema,
  ProgressBlockerSchema,
  RegimeHypothesisSchema,
  SecurityThreatAuditSchema
} from './audits.ts'
import { BrainSubsystemSpecSchema, HumanAiBandwidthBenchmarkSchema } from './cognition.ts'
import {
  CompositeIndexPointSchema,
  DataProviderSchema,
  EntityAliasSchema,
  EraSchema,
  EvalBenchmarkSchema,
  EvalObservationSchema,
  MilestoneEventSchema,
  ModelFamilySchema,
  ModelReleaseSchema,
  OrganizationSchema,
  PricingPerformancePointSchema,
  PrimarySourceSchema,
  RealWorldImpactStudySchema,
  TrainingComputeRecordSchema
} from './core.ts'
import {
  CommonCrawlCrawlStatSchema,
  FieldTokenStockObservationSchema,
  OpenAlexFieldStatSchema,
  OpenCorpusMixSchema,
  OpenCorpusSchema,
  ScientificFieldSchema,
  SubProviderRecordSchema,
  TrainingDataSourceSchema,
  TrainingUsageEvidenceSchema
} from './corpora.ts'
import { NeuromodulatoryDriveSchema, NicheConstructionEquilibriumSchema } from './evolutionary.ts'
import {
  DefenseGeopoliticsRecordSchema,
  DemographicTaxProfileSchema,
  LongWaveCycleSchema,
  MetascienceTfpSeriesSchema,
  SociologyIndicatorSchema,
  SovereignMacroFiscalSchema,
  SupplyChainChokepointSchema
} from './history.ts'
import {
  CorporateFinancialSnapshotSchema,
  DataCenterFacilitySchema,
  EquityMarketSnapshotSchema,
  GlobalComputeSupplySchema,
  HistoricalTechBubbleSchema,
  MacroEconomicSeriesSchema,
  PolicySocialEventSchema,
  StructuredFinancingDealSchema
} from './macro.ts'
import {
  MethodologyDecisionSchema,
  MethodologyPhaseMetricSchema,
  MethodologyQualityAuditSchema,
  MethodologySessionSchema
} from './methodology.ts'
import { FigureRelationshipSchema, FigureStanceShiftSchema, KeyFigureSchema } from './people.ts'
import {
  EmbodiedAiModelSchema,
  OccupationAutomationExposureSchema,
  RoboticsDeploymentSeriesSchema,
  RobotPlatformSchema
} from './robotics.ts'
import {
  PostAiProductArchetypeSchema,
  SaasMarketPanelSchema,
  SoftwareProductCohortSchema,
  SoftwareSupplySeriesSchema
} from './software.ts'
import { CrossRingMechanismSchema, type RingCode, SynthesisFindingSchema } from './synthesis.ts'

export type DatasetTableName =
  | 'eras'
  | 'orgs'
  | 'providers'
  | 'fields'
  | 'blockers'
  | 'regimes'
  | 'benchmarks'
  | 'families'
  | 'models'
  | 'models_tier2'
  | 'aliases'
  | 'sources'
  | 'evals'
  | 'composites'
  | 'pricing_perf'
  | 'compute'
  | 'milestones'
  | 'real_world_rcts'
  | 'training_sources'
  | 'open_corpora'
  | 'open_corpus_mixes'
  | 'usage_evidence'
  | 'field_token_stock'
  | 'core_data_providers'
  | 'scolary_tools'
  | 'openalex_field_stats'
  | 'common_crawl_stats'
  | 'historical_bubbles'
  | 'data_centers'
  | 'chip_supply'
  | 'corporate_financials'
  | 'equity_valuations'
  | 'structured_financing_deals'
  | 'policy_social_events'
  | 'macro_labor_series'
  | 'robot_platforms'
  | 'robotics_deployments'
  | 'occupation_exposure'
  | 'embodied_models'
  | 'software_supply_series'
  | 'software_product_cohort'
  | 'saas_market_panel'
  | 'post_ai_archetypes'
  | 'long_waves'
  | 'sovereign_macro'
  | 'demographics_fiscal'
  | 'metascience_tfp'
  | 'defense_budgets'
  | 'supply_chokepoints'
  | 'sociology_indicators'
  | 'key_figures'
  | 'figure_relationships'
  | 'figure_stance_shifts'
  | 'brain_subsystems'
  | 'human_ai_bandwidth'
  | 'neuromodulatory_loops'
  | 'niche_construction_equilibria'
  | 'claim_audits'
  | 'security_audits'
  | 'forecasts'
  | 'prisma_logs'
  | 'cross_ring_mechanisms'
  | 'synthesis_findings'
  | 'methodology_sessions'
  | 'methodology_phase_metrics'
  | 'methodology_decisions'
  | 'methodology_quality_audits'

export interface ForeignKeySpec {
  readonly field: string
  readonly targetTable: DatasetTableName
  readonly isArray?: boolean
  readonly nullable?: boolean
}

export interface DatasetEntrySpec {
  readonly table: DatasetTableName
  readonly ring: RingCode
  readonly filePath: string
  readonly format: 'yaml' | 'jsonl'
  readonly primaryKey: string | null
  readonly schema: z.ZodType
  readonly fks: readonly ForeignKeySpec[]
  readonly searchFields?: {
    readonly title: string
    readonly body: readonly string[]
  }
}

export const DATASET_MANIFEST: readonly DatasetEntrySpec[] = [
  // Ring 1A — Registries & Core Observations
  {
    table: 'eras',
    ring: '1A',
    filePath: 'data/registries/eras.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: EraSchema,
    fks: [],
    searchFields: { title: 'name', body: ['defining_paradigm', 'anchor_milestone', 'summary'] }
  },
  {
    table: 'orgs',
    ring: '1A',
    filePath: 'data/registries/orgs.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: OrganizationSchema,
    fks: [],
    searchFields: { title: 'name', body: ['org_type', 'country_iso2'] }
  },
  {
    table: 'providers',
    ring: '1A',
    filePath: 'data/registries/providers.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: DataProviderSchema,
    fks: [],
    searchFields: { title: 'name', body: ['tier', 'license_spdx', 'endpoint_or_url', 'caveats'] }
  },
  {
    table: 'fields',
    ring: '1B',
    filePath: 'data/registries/fields.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: ScientificFieldSchema,
    fks: [],
    searchFields: { title: 'name', body: ['parent_group', 'notes'] }
  },
  {
    table: 'blockers',
    ring: '4',
    filePath: 'data/registries/blockers.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: ProgressBlockerSchema,
    fks: [
      { field: 'affected_field_ids', targetTable: 'fields', isArray: true },
      { field: 'linked_chokepoint_ids', targetTable: 'supply_chokepoints', isArray: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: ['mechanism', 'tracking_indicators', 'bull_falsification_trigger', 'bear_confirmation_trigger']
    }
  },
  {
    table: 'regimes',
    ring: '4',
    filePath: 'data/registries/regimes.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: RegimeHypothesisSchema,
    fks: [],
    searchFields: { title: 'name', body: ['core_thesis', 'sovereign_floor_interaction'] }
  },
  {
    table: 'benchmarks',
    ring: '1A',
    filePath: 'data/registries/benchmarks.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: EvalBenchmarkSchema,
    fks: [
      { field: 'field_ids', targetTable: 'fields', isArray: true },
      { field: 'blocker_ids', targetTable: 'blockers', isArray: true }
    ],
    searchFields: { title: 'name', body: ['domain', 'saturation_status', 'construct_validity_notes'] }
  },
  {
    table: 'families',
    ring: '1A',
    filePath: 'data/registries/families.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: ModelFamilySchema,
    fks: [{ field: 'org_id', targetTable: 'orgs' }],
    searchFields: { title: 'name', body: ['architecture_lineage', 'org_id'] }
  },
  {
    table: 'models',
    ring: '1A',
    filePath: 'data/registries/models.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: ModelReleaseSchema,
    fks: [
      { field: 'family_id', targetTable: 'families', nullable: true },
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'era_id', targetTable: 'eras' },
      { field: 'parent_model_id', targetTable: 'models', nullable: true },
      { field: 'primary_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: { title: 'name', body: ['org_id', 'openness_level', 'modality_class', 'summary'] }
  },
  {
    table: 'models_tier2',
    ring: '1A',
    filePath: 'data/registries/models-tier2.jsonl',
    format: 'jsonl',
    primaryKey: 'id',
    schema: ModelReleaseSchema,
    fks: [
      { field: 'family_id', targetTable: 'families', nullable: true },
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'era_id', targetTable: 'eras' }
    ],
    searchFields: { title: 'name', body: ['org_id', 'openness_level', 'modality_class', 'summary'] }
  },
  {
    table: 'aliases',
    ring: '1A',
    filePath: 'data/registries/aliases.yaml',
    format: 'yaml',
    primaryKey: null,
    schema: EntityAliasSchema,
    fks: [{ field: 'provider_id', targetTable: 'providers' }]
  },
  {
    table: 'sources',
    ring: '1A',
    filePath: 'data/observations/sources.jsonl',
    format: 'jsonl',
    primaryKey: 'source_id',
    schema: PrimarySourceSchema,
    fks: [],
    searchFields: { title: 'title', body: ['authors_or_org', 'source_kind', 'license_spdx'] }
  },
  {
    table: 'evals',
    ring: '1A',
    filePath: 'data/observations/evals.jsonl',
    format: 'jsonl',
    primaryKey: 'obs_id',
    schema: EvalObservationSchema,
    fks: [
      { field: 'benchmark_id', targetTable: 'benchmarks' },
      { field: 'source_id', targetTable: 'sources' }
    ]
  },
  {
    table: 'composites',
    ring: '1A',
    filePath: 'data/observations/composites.jsonl',
    format: 'jsonl',
    primaryKey: 'point_id',
    schema: CompositeIndexPointSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }]
  },
  {
    table: 'pricing_perf',
    ring: '1A',
    filePath: 'data/observations/pricing-perf.jsonl',
    format: 'jsonl',
    primaryKey: 'point_id',
    schema: PricingPerformancePointSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }]
  },
  {
    table: 'compute',
    ring: '1A',
    filePath: 'data/observations/compute.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: TrainingComputeRecordSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }]
  },
  {
    table: 'milestones',
    ring: '1A',
    filePath: 'data/observations/milestones.jsonl',
    format: 'jsonl',
    primaryKey: 'event_id',
    schema: MilestoneEventSchema,
    fks: [
      { field: 'epoch_id', targetTable: 'eras' },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: { title: 'title', body: ['category', 'summary'] }
  },
  {
    table: 'real_world_rcts',
    ring: '1A',
    filePath: 'data/observations/real-world-rcts.jsonl',
    format: 'jsonl',
    primaryKey: 'study_id',
    schema: RealWorldImpactStudySchema,
    fks: [
      { field: 'field_id', targetTable: 'fields' },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'title',
      body: [
        'study_type',
        'domain_pillar',
        'study_design',
        'novelty_tier',
        'outcome_metric',
        'tool_or_model_evaluated',
        'country_or_region',
        'institutional_regime',
        'analysis_unit_level',
        'identification_strategy',
        'employment_effect_direction',
        'wage_effect_summary',
        'caveats'
      ]
    }
  },
  // Ring 1B — Corpora & Scholarly Supply
  {
    table: 'training_sources',
    ring: '1B',
    filePath: 'data/corpora/sources.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: TrainingDataSourceSchema,
    fks: [{ field: 'primary_field_ids', targetTable: 'fields', isArray: true }],
    searchFields: { title: 'name', body: ['data_wave', 'source_class', 'legal_access_tier', 'notes'] }
  },
  {
    table: 'open_corpora',
    ring: '1B',
    filePath: 'data/corpora/open-corpora.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: OpenCorpusSchema,
    fks: [{ field: 'org_id', targetTable: 'orgs' }],
    searchFields: { title: 'name', body: ['license_spdx', 'notes'] }
  },
  {
    table: 'open_corpus_mixes',
    ring: '1B',
    filePath: 'data/corpora/open-corpus-mixes.jsonl',
    format: 'jsonl',
    primaryKey: 'mix_id',
    schema: OpenCorpusMixSchema,
    fks: [
      { field: 'corpus_id', targetTable: 'open_corpora' },
      { field: 'component_source_id', targetTable: 'training_sources' },
      { field: 'field_id', targetTable: 'fields', nullable: true },
      { field: 'source_id', targetTable: 'sources' }
    ]
  },
  {
    table: 'usage_evidence',
    ring: '1B',
    filePath: 'data/corpora/usage-evidence.jsonl',
    format: 'jsonl',
    primaryKey: 'evidence_id',
    schema: TrainingUsageEvidenceSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'source_id', targetTable: 'training_sources' },
      { field: 'corpus_id', targetTable: 'open_corpora', nullable: true },
      { field: 'source_id_citation', targetTable: 'sources' }
    ]
  },
  {
    table: 'field_token_stock',
    ring: '1B',
    filePath: 'data/corpora/field-token-stock.jsonl',
    format: 'jsonl',
    primaryKey: 'obs_id',
    schema: FieldTokenStockObservationSchema,
    fks: [
      { field: 'field_id', targetTable: 'fields' },
      { field: 'source_id', targetTable: 'training_sources' },
      { field: 'source_id_citation', targetTable: 'sources' }
    ]
  },
  {
    table: 'core_data_providers',
    ring: '1B',
    filePath: 'data/corpora/directories/core-data-providers.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: SubProviderRecordSchema,
    fks: []
  },
  {
    table: 'scolary_tools',
    ring: '1B',
    filePath: 'data/corpora/directories/scolary-tools.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: SubProviderRecordSchema,
    fks: [],
    searchFields: { title: 'name', body: ['category', 'institution_name', 'description'] }
  },
  {
    table: 'openalex_field_stats',
    ring: '1B',
    filePath: 'data/corpora/directories/openalex-field-stats.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: OpenAlexFieldStatSchema,
    fks: [
      { field: 'canonical_field_ids', targetTable: 'fields', isArray: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: { title: 'field_name', body: ['domain_name', 'openalex_field_id', 'period_kind'] }
  },
  {
    table: 'common_crawl_stats',
    ring: '1B',
    filePath: 'data/corpora/directories/common-crawl-stats.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: CommonCrawlCrawlStatSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }],
    searchFields: { title: 'crawl_id', body: ['crawl_date'] }
  },
  // Ring 2 — Infrastructure, Capital Markets & Cliometrics
  {
    table: 'historical_bubbles',
    ring: '2',
    filePath: 'data/registries/historical-bubbles.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: HistoricalTechBubbleSchema,
    fks: [
      { field: 'linked_long_wave_id', targetTable: 'long_waves', nullable: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: [
        'debt_default_severity',
        'financing_regime',
        'asset_survival_class',
        'financing_structure_notes',
        'capex_gdp_scope_note',
        'post_crash_infra_survival_notes'
      ]
    }
  },
  {
    table: 'data_centers',
    ring: '2',
    filePath: 'data/macro/data-centers.jsonl',
    format: 'jsonl',
    primaryKey: 'facility_id',
    schema: DataCenterFacilitySchema,
    fks: [
      { field: 'owner_org_id', targetTable: 'orgs' },
      { field: 'operator_org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'name',
      body: [
        'owner_org_id',
        'operator_org_id',
        'country_iso2',
        'region_state',
        'status',
        'project_name',
        'cooling_notes'
      ]
    }
  },
  {
    table: 'chip_supply',
    ring: '2',
    filePath: 'data/macro/chip-supply.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: GlobalComputeSupplySchema,
    fks: [
      { field: 'vendor_org_id', targetTable: 'orgs' },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'chip_generation',
      body: ['period_quarter', 'vendor_org_id', 'chip_type_linked', 'foundry_bottleneck_notes']
    }
  },
  {
    table: 'corporate_financials',
    ring: '2',
    filePath: 'data/macro/corporate-financials.jsonl',
    format: 'jsonl',
    primaryKey: 'snapshot_id',
    schema: CorporateFinancialSnapshotSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'fiscal_period',
      body: ['org_id', 'filing_type', 'ai_revenue_scope_note', 'footnote_audit_notes']
    }
  },
  {
    table: 'equity_valuations',
    ring: '2',
    filePath: 'data/macro/equity-valuations.jsonl',
    format: 'jsonl',
    primaryKey: 'snapshot_id',
    schema: EquityMarketSnapshotSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'ticker_or_index',
      body: ['period', 'fiscal_period', 'org_id', 'capex_guidance_direction', 'capex_guidance_notes', 'notes']
    }
  },
  {
    table: 'structured_financing_deals',
    ring: '2',
    filePath: 'data/macro/structured-financing-deals.jsonl',
    format: 'jsonl',
    primaryKey: 'deal_id',
    schema: StructuredFinancingDealSchema,
    fks: [
      { field: 'sponsor_org_id', targetTable: 'orgs' },
      { field: 'counterparty_org_ids', targetTable: 'orgs', isArray: true },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'deal_name',
      body: [
        'deal_type',
        'deal_status',
        'spv_or_vehicle_name',
        'counterparty_orgs',
        'gaap_accounting_mechanism',
        'circular_flow_direction',
        'reconsolidation_overlap_group',
        'economic_risk_holder_notes',
        'ultimate_risk_holder_classes',
        'credit_rating_or_naic_tier',
        'covenant_and_redemption_notes',
        'bank_interlinkage_channel',
        'contagion_analog_classification',
        'governance_workaround_type',
        'hsr_notified_flag',
        'regulatory_review_status'
      ]
    }
  },
  {
    table: 'policy_social_events',
    ring: '2',
    filePath: 'data/macro/policy-social-events.jsonl',
    format: 'jsonl',
    primaryKey: 'event_id',
    schema: PolicySocialEventSchema,
    fks: [
      { field: 'linked_facility_ids', targetTable: 'data_centers', isArray: true },
      { field: 'linked_chokepoint_ids', targetTable: 'supply_chokepoints', isArray: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'event_id',
      body: [
        'jurisdiction',
        'category',
        'hazard_class',
        'bilateral_theater',
        'docket_or_statute_id',
        'power_source_type',
        'friction_domain',
        'summary',
        'linked_org_ids',
        'linked_chokepoint_ids'
      ]
    }
  },
  {
    table: 'macro_labor_series',
    ring: '2',
    filePath: 'data/macro/macro-labor-series.jsonl',
    format: 'jsonl',
    primaryKey: 'obs_id',
    schema: MacroEconomicSeriesSchema,
    fks: [
      { field: 'provider_id', targetTable: 'providers' },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'series_id',
      body: ['provider_id', 'country_iso2', 'region_or_segment', 'metric_name', 'period', 'observation_kind', 'notes']
    }
  },
  // Ring 2B — Embodied AI, Robotics Scaling & Repetitive-Workspace Labor Replacement
  {
    table: 'robot_platforms',
    ring: '2B',
    filePath: 'data/robotics/platforms.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: RobotPlatformSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: ['form_factor', 'status', 'embodied_ai_stack', 'human_teleop_ratio_notes', 'primary_use_cases', 'notes']
    }
  },
  {
    table: 'robotics_deployments',
    ring: '2B',
    filePath: 'data/robotics/deployments.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: RoboticsDeploymentSeriesSchema,
    fks: [
      { field: 'linked_org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'record_id',
      body: ['country_iso2', 'sector', 'robot_category', 'period', 'tracker_methodology', 'linked_org_id', 'notes']
    }
  },
  {
    table: 'occupation_exposure',
    ring: '2B',
    filePath: 'data/robotics/occupation-exposure.jsonl',
    format: 'jsonl',
    primaryKey: 'occ_id',
    schema: OccupationAutomationExposureSchema,
    fks: [
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true },
      { field: 'tco_model_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'title',
      body: [
        'soc_or_isco_code',
        'sector_group',
        'onet_soc_codes',
        'onet_version',
        'oews_period',
        'notes',
        'tco_model_notes'
      ]
    }
  },
  {
    table: 'embodied_models',
    ring: '2B',
    filePath: 'data/robotics/embodied-models.jsonl',
    format: 'jsonl',
    primaryKey: 'id',
    schema: EmbodiedAiModelSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs' },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'linked_platform_ids', targetTable: 'robot_platforms', isArray: true },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: [
        'org_id',
        'architecture_type',
        'action_head_type',
        'target_embodiment_scope',
        'openness_level',
        'zero_shot_eval_notes',
        'human_intervention_notes',
        'sim_engine_or_dataset_notes'
      ]
    }
  },
  // Ring 2C — History of Software, Distribution Regimes & Digital Ownership Erosion (Paper X)
  {
    table: 'software_supply_series',
    ring: '2C',
    filePath: 'data/software/supply-series.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: SoftwareSupplySeriesSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }],
    searchFields: {
      title: 'metric_name',
      body: ['registry_source', 'segment', 'era_class', 'period', 'sampling_frame_notes']
    }
  },
  {
    table: 'software_product_cohort',
    ring: '2C',
    filePath: 'data/software/product-cohort.jsonl',
    format: 'jsonl',
    primaryKey: 'product_id',
    schema: SoftwareProductCohortSchema,
    fks: [
      { field: 'vendor_org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: [
        'segment',
        'business_category',
        'era_class',
        'ownership_revocability_tier',
        'lifecycle_status',
        'failure_mechanism',
        'pricing_shift_summary'
      ]
    }
  },
  // Ring 2D — AI-Era SaaS Apocalypse, Marginal-Code Collapse & 2026-2031 Product Architecture (Paper XI)
  {
    table: 'saas_market_panel',
    ring: '2D',
    filePath: 'data/software/saas-market-panel.jsonl',
    format: 'jsonl',
    primaryKey: 'snapshot_id',
    schema: SaasMarketPanelSchema,
    fks: [
      { field: 'org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_id', targetTable: 'sources' }
    ],
    searchFields: {
      title: 'ticker_or_cohort',
      body: ['period', 'segment', 'pricing_model_type', 'ai_pricing_shift_notes']
    }
  },
  {
    table: 'post_ai_archetypes',
    ring: '2D',
    filePath: 'data/software/post-ai-archetypes.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: PostAiProductArchetypeSchema,
    fks: [
      { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true },
      { field: 'empirical_analog_product_ids', targetTable: 'software_product_cohort', isArray: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: [
        'archetype_class',
        'distribution_channel',
        'monetization_and_ownership_model',
        'steelmanned_failure_mode',
        'bull_confirmation_trigger',
        'bear_falsification_trigger'
      ]
    }
  },
  // Ring 3 — Long-Durée History, Geopolitics & Metascience
  {
    table: 'long_waves',
    ring: '3',
    filePath: 'data/history/long-waves.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: LongWaveCycleSchema,
    fks: [],
    searchFields: {
      title: 'name',
      body: ['core_gpt_technology', 'dominant_hegemon', 'epistemic_social_disruption_notes']
    }
  },
  {
    table: 'sovereign_macro',
    ring: '3',
    filePath: 'data/history/sovereign-macro.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: SovereignMacroFiscalSchema,
    fks: [
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ]
  },
  {
    table: 'demographics_fiscal',
    ring: '3',
    filePath: 'data/history/demographics-fiscal.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: DemographicTaxProfileSchema,
    fks: [
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ]
  },
  {
    table: 'metascience_tfp',
    ring: '3',
    filePath: 'data/history/metascience-tfp.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: MetascienceTfpSeriesSchema,
    fks: [
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ]
  },
  {
    table: 'defense_budgets',
    ring: '3',
    filePath: 'data/geopolitics/defense-budgets.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: DefenseGeopoliticsRecordSchema,
    fks: [
      { field: 'source_id', targetTable: 'sources' },
      { field: 'secondary_source_ids', targetTable: 'sources', isArray: true }
    ]
  },
  {
    table: 'supply_chokepoints',
    ring: '3',
    filePath: 'data/geopolitics/supply-chokepoints.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: SupplyChainChokepointSchema,
    fks: [
      { field: 'upstream_dependency_ids', targetTable: 'supply_chokepoints', isArray: true },
      { field: 'primary_source_ids', targetTable: 'sources', isArray: true },
      { field: 'china_parallel_source_ids', targetTable: 'sources', isArray: true },
      { field: 'usgs_mineral_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: [
        'category',
        'dominant_geography',
        'key_monopoly_companies',
        'key_sites',
        'annual_capacity_ceiling',
        'sub_tier_dependencies',
        'maritime_corridors',
        'key_ports_and_airports',
        'reshoring_programs',
        'natural_hazard_risk_level',
        'primary_hazard_types',
        'natural_hazard_and_climate_risk',
        'engineering_defense_and_resilience',
        'notes',
        'china_parallel_status',
        'china_domestic_champions',
        'china_parallel_assessment',
        'usgs_mineral_audit_summary'
      ]
    }
  },
  {
    table: 'sociology_indicators',
    ring: '3',
    filePath: 'data/geopolitics/sociology-indicators.jsonl',
    format: 'jsonl',
    primaryKey: 'record_id',
    schema: SociologyIndicatorSchema,
    fks: [{ field: 'source_id', targetTable: 'sources' }],
    searchFields: {
      title: 'record_id',
      body: ['country_iso2', 'period', 'segment', 'metric_name', 'unit']
    }
  },
  // Ring 3B — Figures Behind (Documentary Psychobiography, Worldviews & Power Networks)
  {
    table: 'key_figures',
    ring: '3B',
    filePath: 'data/people/figures.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: KeyFigureSchema,
    fks: [
      { field: 'primary_org_id', targetTable: 'orgs' },
      { field: 'affiliated_org_ids', targetTable: 'orgs', isArray: true },
      { field: 'primary_source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'full_name',
      body: [
        'cohorts',
        'formative_background_summary',
        'personal_growth_trajectory',
        'stated_worldview_tags',
        'decision_style_notes',
        'governance_control_notes',
        'key_tension_points'
      ]
    }
  },
  {
    table: 'figure_relationships',
    ring: '3B',
    filePath: 'data/people/relationships.jsonl',
    format: 'jsonl',
    primaryKey: 'edge_id',
    schema: FigureRelationshipSchema,
    fks: [
      { field: 'source_figure_id', targetTable: 'key_figures' },
      { field: 'target_figure_id', targetTable: 'key_figures' },
      { field: 'source_id', targetTable: 'sources' }
    ]
  },
  {
    table: 'figure_stance_shifts',
    ring: '3B',
    filePath: 'data/people/stance-shifts.jsonl',
    format: 'jsonl',
    primaryKey: 'shift_id',
    schema: FigureStanceShiftSchema,
    fks: [
      { field: 'figure_id', targetTable: 'key_figures' },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ]
  },
  // Ring 3C — Modular Brains, Evolutionary Recency & Cognitive Prosthetics (Paper VIII)
  {
    table: 'brain_subsystems',
    ring: '3C',
    filePath: 'data/cognition/brain-subsystems.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: BrainSubsystemSpecSchema,
    fks: [{ field: 'source_ids', targetTable: 'sources', isArray: true }],
    searchFields: {
      title: 'name',
      body: [
        'neuroanatomical_region',
        'modality_domain',
        'closest_ai_architectural_analog',
        'plasticity_and_counter_evidence_notes'
      ]
    }
  },
  {
    table: 'human_ai_bandwidth',
    ring: '3C',
    filePath: 'data/cognition/human-ai-bandwidth.jsonl',
    format: 'jsonl',
    primaryKey: 'obs_id',
    schema: HumanAiBandwidthBenchmarkSchema,
    fks: [
      { field: 'subsystem_id', targetTable: 'brain_subsystems', nullable: true },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'independent_source_id', targetTable: 'sources', nullable: true }
    ],
    searchFields: {
      title: 'task_or_channel_name',
      body: ['channel_category', 'population_or_phenomenon_notes', 'counter_evidence_and_limits']
    }
  },
  // Ring 3D — Neurochemical Drives, Performative Niche Construction & Power Equilibria (Paper IX)
  {
    table: 'neuromodulatory_loops',
    ring: '3D',
    filePath: 'data/evolutionary-dynamics/neuromodulatory-loops.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: NeuromodulatoryDriveSchema,
    fks: [{ field: 'source_ids', targetTable: 'sources', isArray: true }],
    searchFields: {
      title: 'system_name',
      body: [
        'primary_neuromodulator_class',
        'core_computational_role',
        'problem_solving_and_possession_loop_role',
        'popular_myth_corrected'
      ]
    }
  },
  {
    table: 'niche_construction_equilibria',
    ring: '3D',
    filePath: 'data/evolutionary-dynamics/niche-construction-equilibria.jsonl',
    format: 'jsonl',
    primaryKey: 'case_id',
    schema: NicheConstructionEquilibriumSchema,
    fks: [
      { field: 'linked_org_ids', targetTable: 'orgs', isArray: true },
      { field: 'linked_mechanism_ids', targetTable: 'cross_ring_mechanisms', isArray: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'title',
      body: [
        'domain_scale',
        'equilibrium_polarity',
        'performative_feedback_mechanism',
        'dominant_strategy_description',
        'steelmanned_counter_explanation'
      ]
    }
  },
  // Ring 4 — Epistemic Audits, Pre-Registered Forecasts & PRISMA
  {
    table: 'claim_audits',
    ring: '4',
    filePath: 'data/audits/claim-audits.jsonl',
    format: 'jsonl',
    primaryKey: 'claim_id',
    schema: ClaimAuditRecordSchema,
    fks: [
      { field: 'issuer_org_id', targetTable: 'orgs' },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'linked_benchmark_id', targetTable: 'benchmarks', nullable: true },
      { field: 'independent_source_id', targetTable: 'sources', nullable: true }
    ],
    searchFields: {
      title: 'claim_summary',
      body: ['issuer_org_id', 'claim_type', 'audit_dimension', 'verification_status', 'counter_evidence_summary']
    }
  },
  {
    table: 'security_audits',
    ring: '4',
    filePath: 'data/audits/security-audits.jsonl',
    format: 'jsonl',
    primaryKey: 'audit_id',
    schema: SecurityThreatAuditSchema,
    fks: [
      { field: 'evaluator_org_id', targetTable: 'orgs', nullable: true },
      { field: 'source_id', targetTable: 'sources' },
      { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true },
      { field: 'independent_source_id', targetTable: 'sources', nullable: true }
    ],
    searchFields: {
      title: 'target_system',
      body: [
        'security_domain',
        'asymmetry_role',
        'eval_framework',
        'threat_vector_summary',
        'baseline_comparison_notes',
        'counter_evidence_summary'
      ]
    }
  },
  {
    table: 'forecasts',
    ring: '4',
    filePath: 'data/audits/forecasts.jsonl',
    format: 'jsonl',
    primaryKey: 'forecast_id',
    schema: ForecastEntrySchema,
    fks: [
      { field: 'linked_regime_ids', targetTable: 'regimes', isArray: true },
      { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true },
      { field: 'source_id', targetTable: 'sources', nullable: true },
      { field: 'issuer_org_id', targetTable: 'orgs', nullable: true }
    ],
    searchFields: {
      title: 'question_text',
      body: [
        'forecast_domain',
        'horizon_bucket',
        'forecaster_type',
        'resolution_metric_id',
        'resolution_criteria_summary',
        'rationale_and_anchor_summary',
        'counter_evidence_summary'
      ]
    }
  },
  {
    table: 'prisma_logs',
    ring: '4',
    filePath: 'data/audits/prisma-logs.jsonl',
    format: 'jsonl',
    primaryKey: 'sweep_id',
    schema: PrismaScreeningLogSchema,
    fks: []
  },
  // Ring X — Cross-Domain Epilogue & Living Meta-Analysis Verdict (Paper XII)
  {
    table: 'cross_ring_mechanisms',
    ring: 'X',
    filePath: 'data/synthesis/mechanisms.yaml',
    format: 'yaml',
    primaryKey: 'id',
    schema: CrossRingMechanismSchema,
    fks: [
      { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true },
      { field: 'favors_regime_ids', targetTable: 'regimes', isArray: true },
      { field: 'opposes_regime_ids', targetTable: 'regimes', isArray: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'name',
      body: ['loop_polarity', 'mechanism_summary', 'transmission_channel', 'counter_mechanism_notes']
    }
  },
  {
    table: 'synthesis_findings',
    ring: 'X',
    filePath: 'data/synthesis/findings.jsonl',
    format: 'jsonl',
    primaryKey: 'finding_id',
    schema: SynthesisFindingSchema,
    fks: [
      { field: 'linked_mechanism_ids', targetTable: 'cross_ring_mechanisms', isArray: true },
      { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true },
      { field: 'linked_regime_ids', targetTable: 'regimes', isArray: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ],
    searchFields: {
      title: 'title',
      body: [
        'finding_kind',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ]
    }
  },
  // Ring M — Research Methodology & Autonomous Meta-Science (Paper XIII)
  {
    table: 'methodology_sessions',
    ring: 'M',
    filePath: 'data/methodology/sessions.jsonl',
    format: 'jsonl',
    primaryKey: 'session_id',
    schema: MethodologySessionSchema,
    fks: []
  },
  {
    table: 'methodology_phase_metrics',
    ring: 'M',
    filePath: 'data/methodology/phase-metrics.jsonl',
    format: 'jsonl',
    primaryKey: 'snapshot_id',
    schema: MethodologyPhaseMetricSchema,
    fks: []
  },
  {
    table: 'methodology_decisions',
    ring: 'M',
    filePath: 'data/methodology/decisions.yaml',
    format: 'yaml',
    primaryKey: 'decision_id',
    schema: MethodologyDecisionSchema,
    fks: [],
    searchFields: {
      title: 'title',
      body: [
        'spec_version',
        'category',
        'trigger_context',
        'decision_taken',
        'alternatives_rejected',
        'measurable_impact'
      ]
    }
  },
  {
    table: 'methodology_quality_audits',
    ring: 'M',
    filePath: 'data/methodology/quality-audits.jsonl',
    format: 'jsonl',
    primaryKey: 'audit_id',
    schema: MethodologyQualityAuditSchema,
    fks: [],
    searchFields: {
      title: 'audit_id',
      body: ['audit_kind', 'notes']
    }
  }
]

export const emitJsonSchemas = (outDir: string): string[] => {
  mkdirSync(outDir, { recursive: true })
  const written: string[] = []
  const seen = new Set<string>()
  for (const entry of DATASET_MANIFEST) {
    if (seen.has(entry.table)) continue
    seen.add(entry.table)
    const jsonSchema = z.toJSONSchema(entry.schema, { unrepresentable: 'any' })
    const outPath = join(outDir, `${entry.table}.schema.json`)
    writeFileSync(outPath, `${JSON.stringify(jsonSchema, null, 2)}\n`, 'utf-8')
    written.push(outPath)
  }
  return written
}

export interface CroissantFileEntry {
  readonly table: string
  readonly filePath: string
  readonly format: 'yaml' | 'jsonl'
  readonly rowCount: number
  readonly sha256: string
}

export const buildCroissantMetadata = (files: readonly CroissantFileEntry[]) => ({
  '@context': {
    '@language': 'en',
    '@vocab': 'https://schema.org/',
    cr: 'http://mlcommons.org/croissant/',
    sc: 'https://schema.org/',
    data: { '@id': 'cr:data', '@type': '@json' },
    fileObject: 'cr:fileObject',
    recordSet: 'cr:recordSet'
  },
  '@type': 'sc:Dataset',
  name: 'ai-research',
  description:
    'Unified FAIR open dataset, meta-analysis engine, and observatory tracking AI capabilities, training corpora, infrastructure, macro-history, and trajectories (2017-2040+).',
  version: '0.12.0-phase12',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  url: 'https://github.com/nikdelvin/ai-research',
  datePublished: new Date().toISOString().slice(0, 10),
  distribution: files.map((f) => ({
    '@type': 'cr:FileObject',
    '@id': `file-${f.table}`,
    name: f.filePath,
    contentUrl: f.filePath,
    encodingFormat: f.format === 'yaml' ? 'application/yaml' : 'application/x-ndjson',
    sha256: f.sha256
  })),
  recordSet: files.map((f) => ({
    '@type': 'cr:RecordSet',
    '@id': `records-${f.table}`,
    name: f.table,
    description: `${f.rowCount} canonical records from ${f.filePath}`,
    source: { fileObject: { '@id': `file-${f.table}` } }
  }))
})
