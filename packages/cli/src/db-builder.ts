import { Database } from 'bun:sqlite'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildCroissantMetadata, type CroissantFileEntry, DATASET_MANIFEST, emitJsonSchemas } from '@ai-research/schema'
import { type ParsedRow, validateDataset } from './validator.ts'

export interface BuildDbResult {
  readonly dbPath: string
  readonly schemasWritten: number
  readonly viewsWritten: readonly string[]
  readonly croissantPath: string
  readonly ftsIndexedRows: number
  readonly totalRows: number
}

type SqliteBindable = string | number | null

const toSqliteValue = (val: unknown): SqliteBindable => {
  if (val === null || val === undefined) return null
  if (typeof val === 'string') return val
  if (typeof val === 'number') return val
  if (typeof val === 'boolean') return val ? 1 : 0
  return JSON.stringify(val)
}

const inferColumnSqlType = (rows: readonly ParsedRow[], col: string): 'INTEGER' | 'REAL' | 'TEXT' => {
  let sawNumber = false
  let sawFloat = false
  let sawBool = false
  for (const r of rows) {
    const v = r[col]
    if (v === null || v === undefined) continue
    if (typeof v === 'boolean') {
      sawBool = true
      continue
    }
    if (typeof v === 'number') {
      sawNumber = true
      if (!Number.isInteger(v)) sawFloat = true
      continue
    }
    return 'TEXT'
  }
  if (sawNumber) return sawFloat ? 'REAL' : 'INTEGER'
  if (sawBool) return 'INTEGER'
  return 'TEXT'
}

const collectColumns = (rows: readonly ParsedRow[], primaryKey: string | null, schema?: unknown): string[] => {
  const cols = new Set<string>()
  if (primaryKey !== null) cols.add(primaryKey)
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      cols.add(key)
    }
  }
  if (rows.length === 0 && schema !== null && typeof schema === 'object' && 'shape' in schema) {
    const shape = (schema as { readonly shape?: Record<string, unknown> }).shape
    if (shape && typeof shape === 'object') {
      for (const key of Object.keys(shape)) {
        cols.add(key)
      }
    }
  }
  if (cols.size === 0) cols.add('id')
  return [...cols]
}

const ANALYTICAL_VIEWS_SQL: readonly { readonly name: string; readonly sql: string }[] = [
  {
    name: 'v_model_lineage',
    sql: `
      CREATE VIEW v_model_lineage AS
      SELECT
        m.id,
        m.name,
        m.release_date,
        m.tier,
        m.openness_level,
        m.modality_class,
        m.params_total_b,
        m.params_active_b,
        m.context_window_tokens,
        o.name AS org_name,
        o.country_iso2 AS org_country,
        f.name AS family_name,
        f.architecture_lineage,
        e.name AS era_name,
        p.name AS parent_model_name
      FROM models m
      LEFT JOIN orgs o ON o.id = m.org_id
      LEFT JOIN families f ON f.id = m.family_id
      LEFT JOIN eras e ON e.id = m.era_id
      LEFT JOIN models p ON p.id = m.parent_model_id
      ORDER BY m.release_date ASC
    `
  },
  {
    name: 'v_field_capability_matrix',
    sql: `
      CREATE VIEW v_field_capability_matrix AS
      SELECT
        f.id,
        f.name,
        f.parent_group,
        f.openalex_field_id,
        f.formalization_score_1_5,
        f.rlvr_verifiability_score_1_5,
        f.wet_lab_physical_dependency_1_5,
        (f.formalization_score_1_5 + f.rlvr_verifiability_score_1_5 - f.wet_lab_physical_dependency_1_5) AS digital_readiness_delta,
        (SELECT COUNT(*) FROM benchmarks b WHERE instr(b.field_ids, '"' || f.id || '"') > 0) AS linked_benchmarks,
        (SELECT COUNT(*) FROM training_sources s WHERE instr(s.primary_field_ids, '"' || f.id || '"') > 0) AS linked_training_sources,
        (SELECT COUNT(*) FROM blockers bl WHERE instr(bl.affected_field_ids, '"' || f.id || '"') > 0) AS linked_blockers
      FROM fields f
      ORDER BY f.rlvr_verifiability_score_1_5 DESC, f.formalization_score_1_5 DESC, f.name ASC
    `
  },
  {
    name: 'v_benchmark_catalog',
    sql: `
      CREATE VIEW v_benchmark_catalog AS
      SELECT
        id,
        name,
        domain,
        introduced_date,
        metric_unit,
        saturation_status,
        contamination_risk,
        field_ids,
        blocker_ids,
        upstream_url
      FROM benchmarks
      ORDER BY domain ASC, introduced_date ASC
    `
  },
  {
    name: 'v_corpus_universe',
    sql: `
      CREATE VIEW v_corpus_universe AS
      SELECT
        id,
        name,
        data_wave,
        source_class,
        legal_access_tier,
        doc_count_est,
        tokens_low,
        tokens_mid,
        tokens_high,
        pre_2022_cleanroom_available,
        synthetic_contamination_pct_est,
        primary_field_ids
      FROM training_sources
      ORDER BY data_wave ASC, source_class ASC, name ASC
    `
  },
  {
    name: 'v_provider_catalog',
    sql: `
      CREATE VIEW v_provider_catalog AS
      SELECT
        id,
        name,
        tier,
        ring,
        auth_mode,
        format,
        license_spdx,
        refresh_cadence,
        endpoint_or_url
      FROM providers
      ORDER BY tier ASC, ring ASC, id ASC
    `
  },
  {
    name: 'v_robotics_platforms',
    sql: `
      CREATE VIEW v_robotics_platforms AS
      SELECT
        rp.id,
        rp.name,
        rp.form_factor,
        rp.status,
        o.name AS org_name,
        o.country_iso2 AS org_country,
        rp.payload_kg,
        rp.dof_total,
        rp.hand_dof_per_hand,
        rp.battery_runtime_hours,
        rp.est_bom_usd,
        rp.target_asp_usd,
        rp.claimed_annual_production_units,
        rp.verified_annual_shipments_units,
        CASE
          WHEN rp.claimed_annual_production_units IS NOT NULL AND rp.verified_annual_shipments_units > 0
          THEN ROUND(CAST(rp.claimed_annual_production_units AS REAL) / rp.verified_annual_shipments_units, 1)
          ELSE NULL
        END AS claimed_to_verified_ratio,
        rp.embodied_ai_stack
      FROM robot_platforms rp
      LEFT JOIN orgs o ON o.id = rp.org_id
      ORDER BY rp.form_factor ASC, rp.claimed_annual_production_units DESC
    `
  },
  {
    name: 'v_key_figures',
    sql: `
      CREATE VIEW v_key_figures AS
      SELECT
        kf.id,
        kf.full_name,
        kf.birth_year,
        kf.nationality_iso2s,
        kf.cohorts,
        kf.primary_org_id,
        o.name AS primary_org_name,
        o.country_iso2 AS primary_org_country,
        kf.stated_worldview_tags,
        kf.key_tension_points,
        kf.dossier_path,
        kf.affiliated_org_ids,
        kf.education_and_mentors,
        kf.decision_style_notes,
        kf.governance_control_notes,
        kf.primary_source_ids,
        json_array_length(kf.primary_source_ids) AS primary_source_count
      FROM key_figures kf
      LEFT JOIN orgs o ON o.id = kf.primary_org_id
      ORDER BY kf.full_name ASC
    `
  },
  {
    name: 'v_synthesis_findings',
    sql: `
      CREATE VIEW v_synthesis_findings AS
      SELECT
        sf.finding_id,
        sf.recorded_at,
        sf.step_id,
        sf.finding_kind,
        sf.title,
        sf.rings,
        sf.paper_ids,
        sf.evidence_tier,
        sf.confidence_level,
        sf.headline_claim,
        sf.quantitative_effect_summary,
        sf.baseline_or_prior_refuted,
        sf.counter_evidence_and_limits,
        sf.falsification_trigger,
        sf.linked_mechanism_ids,
        sf.linked_blocker_ids,
        sf.linked_regime_ids,
        sf.source_ids
      FROM synthesis_findings sf
      ORDER BY sf.recorded_at DESC, sf.finding_id ASC
    `
  },
  {
    name: 'v_model_coverage_inventory',
    sql: `
      CREATE VIEW v_model_coverage_inventory AS
      WITH all_models AS (
        SELECT id, family_id, org_id, era_id, tier, name, release_date, parent_model_id,
               modality_class, openness_level, license_spdx, architecture_type, is_standalone_release,
               params_total_b, params_active_b, context_window_tokens, primary_source_ids, summary
        FROM models
        UNION ALL
        SELECT id, family_id, org_id, era_id, tier, name, release_date, parent_model_id,
               modality_class, openness_level, license_spdx, architecture_type, is_standalone_release,
               params_total_b, params_active_b, context_window_tokens, primary_source_ids, summary
        FROM models_tier2
      ),
      model_non_dataset_sources AS (
        SELECT
          am.id AS model_id,
          s.source_id,
          s.source_kind,
          s.title,
          s.canonical_url,
          s.storage_mode,
          s.local_path,
          s.citation_count,
          CASE
            WHEN s.storage_mode = 'full_markdown_snapshot' AND s.source_id LIKE 'src-hf-card-%' THEN 1
            WHEN s.storage_mode = 'full_markdown_snapshot' AND s.source_id LIKE 'src-gh-card-%' THEN 2
            WHEN s.source_id LIKE 'src-hf-card-%' AND s.local_path IS NOT NULL THEN 3
            WHEN s.source_id LIKE 'src-hf-card-%' THEN 4
            WHEN s.local_path IS NOT NULL THEN 5
            WHEN s.source_kind = 'system_card' THEN 6
            WHEN s.source_kind = 'model_card' AND lower(s.canonical_url) NOT LIKE '%openrouter.ai/%' THEN 7
            WHEN s.source_kind = 'paper' THEN 8
            WHEN s.source_kind = 'lab_blog' THEN 9
            ELSE 10
          END AS source_rank
        FROM all_models am
        JOIN json_each(am.primary_source_ids) je
        JOIN sources s ON s.source_id = je.value
        WHERE s.source_id NOT LIKE 'src-epoch-%'
          AND s.source_id NOT LIKE 'src-openrouter-%'
          AND s.source_id NOT LIKE 'src-models-dev-%'
          AND s.source_id NOT LIKE 'src-litellm-%'
          AND s.source_id NOT LIKE 'src-lmarena-%'
          AND s.source_id NOT LIKE 'src-swebench-%'
          AND s.source_id NOT LIKE 'src-tbench-%'
          AND s.source_id NOT LIKE 'src-arc-prize-%'
          AND s.source_id NOT LIKE 'src-metr-%'
          AND s.source_id NOT LIKE 'src-evaleval-%'
          AND s.source_id NOT LIKE 'src-osworld-%'
          AND s.source_id NOT LIKE 'src-browsergym-%'
          AND s.source_id NOT LIKE 'src-screenspot-%'
          AND s.source_id NOT LIKE 'src-frontier-%'
          AND s.source_id NOT LIKE 'src-hf-open-llm-%'
          AND s.source_id NOT LIKE 'src-stanford-helm-%'
      ),
      source_share_counts AS (
        SELECT source_id, COUNT(DISTINCT model_id) AS shared_model_count
        FROM model_non_dataset_sources
        GROUP BY source_id
      ),
      best_source AS (
        SELECT
          mns.model_id,
          mns.source_id,
          mns.source_kind,
          mns.title,
          mns.canonical_url,
          mns.storage_mode,
          mns.local_path,
          mns.citation_count,
          ssc.shared_model_count,
          ROW_NUMBER() OVER (PARTITION BY mns.model_id ORDER BY mns.source_rank ASC, mns.source_id ASC) AS rn
        FROM model_non_dataset_sources mns
        JOIN source_share_counts ssc ON ssc.source_id = mns.source_id
      ),
      eval_agg AS (
        SELECT
          model_id,
          COUNT(*) AS eval_count,
          COUNT(DISTINCT benchmark_id) AS distinct_benchmarks,
          MAX(CASE WHEN source_id LIKE 'src-epoch-benchmark-%' THEN 1 ELSE 0 END) AS has_epoch_bench_evals,
          MAX(CASE WHEN source_id LIKE 'src-swebench-%' THEN 1 ELSE 0 END) AS has_swebench,
          MAX(CASE WHEN source_id LIKE 'src-tbench-%' THEN 1 ELSE 0 END) AS has_tbench,
          MAX(CASE WHEN source_id LIKE 'src-arc-prize-%' THEN 1 ELSE 0 END) AS has_arc_prize,
          MAX(CASE WHEN source_id LIKE 'src-osworld-%' THEN 1 ELSE 0 END) AS has_osworld,
          MAX(CASE WHEN source_id LIKE 'src-browsergym-%' THEN 1 ELSE 0 END) AS has_browsergym,
          MAX(CASE WHEN source_id LIKE 'src-screenspot-%' OR source_id LIKE 'src-windows-agent-arena-%' THEN 1 ELSE 0 END) AS has_screenspot,
          MAX(CASE WHEN source_id LIKE 'src-metr-%' THEN 1 ELSE 0 END) AS has_metr_evals,
          MAX(CASE WHEN source_id LIKE 'src-evaleval-%' THEN 1 ELSE 0 END) AS has_evaleval_eee,
          MAX(CASE WHEN source_id LIKE 'src-frontier-rsi-%' OR source_id LIKE 'src-kernelbench-%' OR source_id LIKE 'src-livebench-%' OR source_id LIKE 'src-livecodebench-%' OR source_id LIKE 'src-mle-bench-%' OR source_id LIKE 'src-paperbench-%' THEN 1 ELSE 0 END) AS has_frontier_suites,
          MAX(CASE WHEN source_id LIKE 'src-hf-open-llm-%' THEN 1 ELSE 0 END) AS has_hf_open_llm,
          MAX(CASE WHEN source_id LIKE 'src-stanford-helm-%' THEN 1 ELSE 0 END) AS has_stanford_helm,
          MAX(CASE WHEN obs_id LIKE 'eval-paper-%' THEN 1 ELSE 0 END) AS has_paper_evals
        FROM evals
        GROUP BY model_id
      ),
      comp_agg AS (
        SELECT
          model_id,
          MAX(CASE WHEN index_id = 'epoch_eci' THEN value END) AS eci_score,
          MAX(CASE WHEN index_id LIKE 'lmarena_%' THEN 1 ELSE 0 END) AS has_lmarena,
          MAX(CASE WHEN index_id LIKE 'metr_%' THEN 1 ELSE 0 END) AS has_metr_comp
        FROM composites
        GROUP BY model_id
      ),
      price_agg AS (
        SELECT
          model_id,
          COUNT(*) AS pricing_points,
          MAX(CASE WHEN source_id LIKE 'src-openrouter-%' THEN 1 ELSE 0 END) AS has_or_price,
          MAX(CASE WHEN source_id LIKE 'src-models-dev-%' THEN 1 ELSE 0 END) AS has_md_price,
          MAX(CASE WHEN source_id LIKE 'src-litellm-%' THEN 1 ELSE 0 END) AS has_litellm_price
        FROM pricing_perf
        WHERE pricing_kind = 'llm_api_token' AND model_id IS NOT NULL
        GROUP BY model_id
      ),
      compute_agg AS (
        SELECT
          model_id,
          MAX(training_flops_mid) AS training_flops_mid,
          MAX(training_tokens_trillions) AS training_tokens_trillions,
          MAX(training_power_mw) AS training_power_mw,
          MAX(CASE WHEN record_id LIKE 'comp-hf-card-%' THEN 1 ELSE 0 END) AS has_hf_card_tokens
        FROM compute
        GROUP BY model_id
      ),
      alias_agg AS (
        SELECT
          canonical_id AS model_id,
          MAX(CASE WHEN provider_id = 'epoch-models' THEN 1 ELSE 0 END) AS has_epoch_alias,
          MAX(CASE WHEN provider_id = 'openrouter' THEN 1 ELSE 0 END) AS has_or_alias,
          MAX(CASE WHEN provider_id = 'models-dev' THEN 1 ELSE 0 END) AS has_md_alias,
          MAX(CASE WHEN provider_id = 'litellm-prices' THEN 1 ELSE 0 END) AS has_litellm_alias
        FROM aliases
        WHERE entity_type = 'model'
        GROUP BY canonical_id
      ),
      src_kind_agg AS (
        SELECT
          model_id,
          MAX(CASE WHEN source_id LIKE 'src-hf-card-%' THEN 1 ELSE 0 END) AS has_hf_card,
          MAX(CASE WHEN source_id LIKE 'src-arxiv-%' OR source_id IN ('src-paper-gpt2-radford-2019','src-system-card-gpt-4o-2024','src-model-card-claude-3-5-sonnet-2024','src-system-card-openai-o1-2024','src-system-card-openai-o3-2025','src-system-card-claude-4-2025','src-lab-blog-gpt-6-1-skydive-2026') THEN 1 ELSE 0 END) AS has_arxiv_or_t1,
          MAX(CASE WHEN source_id LIKE 'src-gh-card-%' OR ((source_id LIKE 'src-model-card-%' OR source_id LIKE 'src-system-card-%' OR source_id LIKE 'src-paper-%' OR source_id LIKE 'src-lab-blog-%') AND source_id NOT IN ('src-paper-gpt2-radford-2019','src-system-card-gpt-4o-2024','src-model-card-claude-3-5-sonnet-2024','src-system-card-openai-o1-2024','src-system-card-openai-o3-2025','src-system-card-claude-4-2025','src-lab-blog-gpt-6-1-skydive-2026')) THEN 1 ELSE 0 END) AS has_model_cards
        FROM model_non_dataset_sources
        GROUP BY model_id
      ),
      base AS (
        SELECT
          am.id AS model_id,
          am.name,
          am.tier,
          am.org_id,
          COALESCE(o.name, am.org_id) AS org_name,
          COALESCE(o.org_type, 'frontier_lab') AS org_type,
          am.era_id,
          am.family_id,
          am.parent_model_id,
          am.modality_class,
          am.architecture_type,
          am.is_standalone_release,
          am.release_date,
          am.openness_level,
          am.license_spdx,
          CASE
            WHEN am.tier = 1 THEN 'curated_prose'
            WHEN am.summary LIKE 'Org:%' OR am.summary LIKE 'Domain:%' OR am.summary LIKE 'Epoch criteria:%' OR am.summary LIKE 'Ingested from Epoch AI%' THEN 'epoch_structured_template'
            WHEN am.summary LIKE 'Auto-registered from Epoch%' THEN 'epoch_bench_stub'
            WHEN am.summary LIKE 'Ingested from OpenRouter API%' THEN 'openrouter_api_stub'
            WHEN length(trim(COALESCE(am.summary, ''))) < 40
              OR trim(am.summary) LIKE 'http://%'
              OR trim(am.summary) LIKE 'https://%'
              OR (am.summary LIKE '%[[%' AND am.summary LIKE '%](http%')
              OR (length(am.summary) > 0 AND length(CAST(am.summary AS BLOB)) > length(am.summary) * 1.45)
              THEN 'corrupt_or_non_english'
            ELSE 'other_summary'
          END AS description_quality,
          CASE
            WHEN bs.source_id IS NULL THEN 'F_none'
            WHEN bs.storage_mode = 'full_markdown_snapshot' THEN 'A_verbatim_open_card'
            WHEN bs.source_id LIKE 'src-hf-card-%' THEN 'B_dedicated_card_or_paper'
            WHEN lower(bs.canonical_url) LIKE '%openrouter.ai/%' THEN 'E_aggregator_fallback'
            WHEN lower(rtrim(bs.canonical_url, '/')) IN (
              'https://platform.openai.com/docs/models',
              'https://openai.com/news',
              'https://help.openai.com/en/articles/9624314-model-release-notes',
              'https://help.openai.com/en/articles/6825453-chatgpt-release-notes',
              'https://deepmind.google/discover/model-cards',
              'https://deepmind.google/technologies/gemini/model-cards',
              'https://docs.x.ai/developers/models',
              'https://grok.com/release-notes',
              'https://docs.perplexity.ai/guides/model-cards',
              'https://docs.midjourney.com/docs/model-versions',
              'https://www.alibabacloud.com/help/en/model-studio/models',
              'https://platform.01.ai/docs',
              'https://sakana.ai',
              'https://www.upstage.ai/solar',
              'https://seed.bytedance.com/en',
              'https://cloud.baidu.com/doc/wenxinworkshop/index.html',
              'https://aws.amazon.com/ai/generative-ai/nova'
            ) OR lower(bs.canonical_url) LIKE 'https://help.aliyun.com/zh/model-studio/models%' THEN 'D_generic_hub_url'
            WHEN bs.shared_model_count > 1 THEN 'C_shared_family_card'
            ELSE 'B_dedicated_card_or_paper'
          END AS provenance_grade,
          CASE
            WHEN bs.source_id IS NULL THEN 'none'
            WHEN bs.storage_mode = 'full_markdown_snapshot' AND bs.local_path IS NOT NULL THEN 'open_card_md'
            WHEN bs.local_path LIKE 'content/sources/digests/%' THEN 'digest_md'
            ELSE 'metadata_only'
          END AS local_card_status,
          bs.source_id AS primary_source_id,
          bs.source_kind AS primary_source_kind,
          bs.title AS primary_source_title,
          bs.canonical_url AS primary_source_url,
          bs.local_path AS local_card_path,
          bs.citation_count,
          am.params_total_b,
          am.params_active_b,
          am.context_window_tokens,
          ca.training_flops_mid,
          ca.training_tokens_trillions,
          ca.training_power_mw,
          COALESCE(ea.eval_count, 0) AS eval_count,
          COALESCE(ea.distinct_benchmarks, 0) AS distinct_benchmarks,
          cpa.eci_score,
          COALESCE(pa.pricing_points, 0) AS pricing_points,
          CASE WHEN COALESCE(aa.has_epoch_alias, 0) = 1 OR ca.model_id IS NOT NULL OR am.primary_source_ids LIKE '%src-epoch-notable-%' OR am.primary_source_ids LIKE '%src-epoch-all-%' THEN 1 ELSE 0 END AS s_epoch_models,
          CASE WHEN COALESCE(ea.has_epoch_bench_evals, 0) = 1 OR cpa.eci_score IS NOT NULL THEN 1 ELSE 0 END AS s_epoch_benchmarks,
          CASE WHEN COALESCE(pa.has_or_price, 0) = 1 OR COALESCE(aa.has_or_alias, 0) = 1 THEN 1 ELSE 0 END AS s_openrouter,
          CASE WHEN COALESCE(pa.has_md_price, 0) = 1 OR COALESCE(aa.has_md_alias, 0) = 1 THEN 1 ELSE 0 END AS s_models_dev,
          CASE WHEN COALESCE(pa.has_litellm_price, 0) = 1 OR COALESCE(aa.has_litellm_alias, 0) = 1 THEN 1 ELSE 0 END AS s_litellm_history,
          COALESCE(cpa.has_lmarena, 0) AS s_lmarena,
          COALESCE(ea.has_swebench, 0) AS s_swebench,
          COALESCE(ea.has_tbench, 0) AS s_terminal_bench,
          COALESCE(ea.has_arc_prize, 0) AS s_arc_prize,
          COALESCE(ea.has_osworld, 0) AS s_osworld,
          COALESCE(ea.has_browsergym, 0) AS s_browsergym,
          COALESCE(ea.has_screenspot, 0) AS s_screenspot_pro,
          CASE WHEN COALESCE(cpa.has_metr_comp, 0) = 1 OR COALESCE(ea.has_metr_evals, 0) = 1 THEN 1 ELSE 0 END AS s_metr_horizon,
          COALESCE(ea.has_evaleval_eee, 0) AS s_evaleval_eee,
          COALESCE(ea.has_frontier_suites, 0) AS s_frontier_suites,
          COALESCE(ska.has_hf_card, 0) AS s_hf_cards,
          COALESCE(ska.has_arxiv_or_t1, 0) AS s_arxiv,
          COALESCE(ska.has_model_cards, 0) AS s_model_cards,
          COALESCE(ea.has_hf_open_llm, 0) AS s_hf_open_llm,
          COALESCE(ea.has_stanford_helm, 0) AS s_stanford_helm,
          CASE WHEN COALESCE(ea.has_paper_evals, 0) = 1 OR COALESCE(ca.has_hf_card_tokens, 0) = 1 THEN 1 ELSE 0 END AS s_paper_evals
        FROM all_models am
        LEFT JOIN orgs o ON o.id = am.org_id
        LEFT JOIN best_source bs ON bs.model_id = am.id AND bs.rn = 1
        LEFT JOIN eval_agg ea ON ea.model_id = am.id
        LEFT JOIN comp_agg cpa ON cpa.model_id = am.id
        LEFT JOIN price_agg pa ON pa.model_id = am.id
        LEFT JOIN compute_agg ca ON ca.model_id = am.id
        LEFT JOIN alias_agg aa ON aa.model_id = am.id
        LEFT JOIN src_kind_agg ska ON ska.model_id = am.id
      )
      SELECT
        model_id,
        name,
        tier,
        org_id,
        org_name,
        org_type,
        era_id,
        family_id,
        parent_model_id,
        modality_class,
        architecture_type,
        is_standalone_release,
        release_date,
        openness_level,
        license_spdx,
        description_quality,
        provenance_grade,
        local_card_status,
        primary_source_id,
        primary_source_kind,
        primary_source_title,
        primary_source_url,
        local_card_path,
        citation_count,
        params_total_b,
        params_active_b,
        context_window_tokens,
        training_flops_mid,
        training_tokens_trillions,
        training_power_mw,
        eval_count,
        distinct_benchmarks,
        eci_score,
        pricing_points,
        trim(
          CASE WHEN s_epoch_models = 1 THEN 'epoch-models|' ELSE '' END ||
          CASE WHEN s_epoch_benchmarks = 1 THEN 'epoch-benchmarks|' ELSE '' END ||
          CASE WHEN s_openrouter = 1 THEN 'openrouter|' ELSE '' END ||
          CASE WHEN s_models_dev = 1 THEN 'models-dev|' ELSE '' END ||
          CASE WHEN s_litellm_history = 1 THEN 'litellm-history|' ELSE '' END ||
          CASE WHEN s_lmarena = 1 THEN 'lmarena|' ELSE '' END ||
          CASE WHEN s_swebench = 1 THEN 'swebench|' ELSE '' END ||
          CASE WHEN s_terminal_bench = 1 THEN 'terminal-bench|' ELSE '' END ||
          CASE WHEN s_arc_prize = 1 THEN 'arc-prize|' ELSE '' END ||
          CASE WHEN s_osworld = 1 THEN 'osworld|' ELSE '' END ||
          CASE WHEN s_browsergym = 1 THEN 'browsergym-leaderboard|' ELSE '' END ||
          CASE WHEN s_screenspot_pro = 1 THEN 'screenspot-pro|' ELSE '' END ||
          CASE WHEN s_metr_horizon = 1 THEN 'metr-horizon|' ELSE '' END ||
          CASE WHEN s_evaleval_eee = 1 THEN 'evaleval-eee|' ELSE '' END ||
          CASE WHEN s_frontier_suites = 1 THEN 'frontier-suites|' ELSE '' END ||
          CASE WHEN s_hf_cards = 1 THEN 'hf-cards|' ELSE '' END ||
          CASE WHEN s_arxiv = 1 THEN 'arxiv|' ELSE '' END ||
          CASE WHEN s_model_cards = 1 THEN 'model-cards|' ELSE '' END ||
          CASE WHEN s_hf_open_llm = 1 THEN 'hf-open-llm|' ELSE '' END ||
          CASE WHEN s_stanford_helm = 1 THEN 'stanford-helm|' ELSE '' END ||
          CASE WHEN s_paper_evals = 1 THEN 'paper-evals|' ELSE '' END,
          '|'
        ) AS present_sources,
        trim(
          CASE WHEN provenance_grade IN ('E_aggregator_fallback','F_none') THEN 'weak_provenance_url|' ELSE '' END ||
          CASE WHEN local_card_status IN ('metadata_only','none') THEN 'no_local_md|' ELSE '' END ||
          CASE WHEN description_quality IN ('epoch_bench_stub','openrouter_api_stub','epoch_structured_template') THEN 'thin_summary|' ELSE '' END ||
          CASE WHEN family_id IS NULL AND is_standalone_release = 0 THEN 'missing_family|' ELSE '' END,
          '|'
        ) AS missing_gaps
      FROM base
      ORDER BY tier ASC, COALESCE(eci_score, -1) DESC, release_date DESC, model_id ASC
    `
  },
  {
    name: 'v_openalex_field_supply',
    sql: `
      CREATE VIEW v_openalex_field_supply AS
      SELECT
        a.openalex_field_id,
        a.field_name,
        a.domain_name,
        a.canonical_field_ids,
        a.works_total,
        a.works_oa,
        a.works_closed,
        a.oa_share_pct,
        a.works_has_fulltext,
        a.works_prose_total,
        a.works_prose_oa,
        a.works_prose_closed,
        a.works_prose_permissive,
        a.works_prose_restricted_oa,
        a.works_prose_restricted_license,
        a.works_prose_oa_unspecified,
        CASE
          WHEN a.works_prose_total > 0 THEN ROUND(CAST(a.works_prose_permissive AS REAL) * 100.0 / a.works_prose_total, 2)
          ELSE 0
        END AS permissive_prose_share_pct,
        a.works_oa_gold,
        a.works_oa_diamond,
        a.works_oa_green,
        a.works_oa_hybrid,
        a.works_oa_bronze,
        p.works_total AS pre_2022_works_total,
        p.works_oa AS pre_2022_works_oa,
        p.works_prose_total AS pre_2022_works_prose_total,
        p.works_prose_permissive AS pre_2022_works_prose_permissive,
        (a.works_total - COALESCE(p.works_total, 0)) AS post_2022_works_added,
        CASE
          WHEN COALESCE(p.works_total, 0) > 0
          THEN ROUND(CAST(a.works_total - p.works_total AS REAL) * 100.0 / p.works_total, 2)
          ELSE NULL
        END AS post_2022_growth_pct,
        (a.works_prose_total - COALESCE(p.works_prose_total, 0)) AS post_2022_prose_added,
        y24.works_total AS y2024_works_total,
        y25.works_total AS y2025_works_total,
        y26.works_total AS y2026_works_total,
        ROUND(CAST(a.works_prose_total AS REAL) * 8000.0 / 1000000000.0, 2) AS tokens_mid_all_prose_b,
        ROUND(CAST(a.works_prose_permissive AS REAL) * 8000.0 / 1000000000.0, 2) AS tokens_mid_permissive_b,
        ROUND(CAST(a.works_prose_closed AS REAL) * 8000.0 / 1000000000.0, 2) AS tokens_mid_closed_b
      FROM openalex_field_stats a
      LEFT JOIN openalex_field_stats p
        ON p.openalex_field_id = a.openalex_field_id AND p.period_kind = 'pre_2022_cleanroom'
      LEFT JOIN openalex_field_stats y24
        ON y24.openalex_field_id = a.openalex_field_id AND y24.period_kind = 'annual' AND y24.publication_year = 2024
      LEFT JOIN openalex_field_stats y25
        ON y25.openalex_field_id = a.openalex_field_id AND y25.period_kind = 'annual' AND y25.publication_year = 2025
      LEFT JOIN openalex_field_stats y26
        ON y26.openalex_field_id = a.openalex_field_id AND y26.period_kind = 'annual' AND y26.publication_year = 2026
      WHERE a.period_kind = 'all_time'
      ORDER BY a.works_total DESC
    `
  },
  {
    name: 'v_core_provider_concentration',
    sql: `
      CREATE VIEW v_core_provider_concentration AS
      SELECT
        COALESCE(country_iso2, 'UNKNOWN') AS country_iso2,
        COUNT(*) AS total_providers,
        SUM(CASE WHEN category = 'global_or_subject_hub' THEN 1 ELSE 0 END) AS global_or_subject_hubs,
        SUM(CASE WHEN category = 'institutional_repository' THEN 1 ELSE 0 END) AS institutional_repositories,
        SUM(CASE WHEN category = 'journal_or_ojs_portal' THEN 1 ELSE 0 END) AS journal_or_ojs_portals,
        SUM(CASE WHEN category = 'other_provider' OR category IS NULL THEN 1 ELSE 0 END) AS other_providers,
        SUM(CASE WHEN ror_id IS NOT NULL THEN 1 ELSE 0 END) AS ror_linked_count,
        ROUND(CAST(SUM(CASE WHEN ror_id IS NOT NULL THEN 1 ELSE 0 END) AS REAL) * 100.0 / COUNT(*), 2) AS ror_coverage_pct,
        SUM(CASE WHEN opendoar_id IS NOT NULL THEN 1 ELSE 0 END) AS opendoar_linked_count,
        SUM(CASE WHEN latitude IS NOT NULL AND longitude IS NOT NULL THEN 1 ELSE 0 END) AS valid_geo_count,
        SUM(CASE WHEN metadata_count IS NOT NULL THEN 1 ELSE 0 END) AS stats_enriched_count,
        COALESCE(SUM(metadata_count), 0) AS enriched_metadata_sum,
        COALESCE(SUM(fulltext_count), 0) AS enriched_fulltext_sum
      FROM core_data_providers
      GROUP BY COALESCE(country_iso2, 'UNKNOWN')
      ORDER BY total_providers DESC, country_iso2 ASC
    `
  },
  {
    name: 'v_scolary_tools_summary',
    sql: `
      CREATE VIEW v_scolary_tools_summary AS
      SELECT
        COALESCE(category, 'Uncategorized') AS category,
        COALESCE(institution_name, 'General') AS field_of_science,
        COUNT(*) AS tool_count,
        SUM(CASE WHEN is_free = 1 THEN 1 ELSE 0 END) AS free_count,
        ROUND(CAST(SUM(CASE WHEN is_free = 1 THEN 1 ELSE 0 END) AS REAL) * 100.0 / COUNT(*), 2) AS free_pct,
        SUM(CASE WHEN is_open_source = 1 THEN 1 ELSE 0 END) AS open_source_count,
        ROUND(CAST(SUM(CASE WHEN is_open_source = 1 THEN 1 ELSE 0 END) AS REAL) * 100.0 / COUNT(*), 2) AS open_source_pct
      FROM scolary_tools
      GROUP BY COALESCE(category, 'Uncategorized'), COALESCE(institution_name, 'General')
      ORDER BY tool_count DESC, category ASC, field_of_science ASC
    `
  },
  {
    name: 'v_human_qa_collapse',
    sql: `
      CREATE VIEW v_human_qa_collapse AS
      SELECT
        period,
        COALESCE(segment, 'global') AS segment,
        MAX(CASE WHEN metric_name = 'human_qa_questions_count' THEN value END) AS questions_count,
        MAX(CASE WHEN metric_name = 'human_qa_answers_count' THEN value END) AS answers_count,
        MAX(CASE WHEN metric_name = 'human_qa_influx_index' THEN value END) AS influx_index_2022_100,
        MAX(CASE WHEN metric_name = 'public_code_repos_created' THEN value END) AS github_new_public_repos
      FROM sociology_indicators
      WHERE metric_name IN (
        'human_qa_questions_count',
        'human_qa_answers_count',
        'human_qa_influx_index',
        'public_code_repos_created'
      )
      GROUP BY period, COALESCE(segment, 'global')
      ORDER BY segment ASC, period ASC
    `
  },
  {
    name: 'v_common_crawl_attrition',
    sql: `
      CREATE VIEW v_common_crawl_attrition AS
      WITH cleanroom_ref AS (
        SELECT
          MAX(cumul_pages) AS cleanroom_pages,
          MAX(cumul_digests) AS cleanroom_digests,
          MAX(cumul_urls) AS cleanroom_urls
        FROM common_crawl_stats
        WHERE is_pre_2022_cleanroom = 1
      )
      SELECT
        c.crawl_id,
        c.crawl_date,
        c.crawl_end_date,
        c.is_pre_2022_cleanroom,
        c.pages,
        c.unique_urls,
        c.unique_digests,
        c.new_urls,
        c.cumul_pages,
        c.cumul_urls,
        c.cumul_digests,
        c.domains,
        c.hosts,
        c.tlds,
        c.fetch_total,
        c.fetch_success_pct,
        c.fetch_denied_pct,
        c.fetch_failed_pct,
        c.fetch_skipped_pct,
        c.bytes_downloaded,
        c.eng_share_pct,
        c.zho_share_pct,
        c.rus_share_pct,
        c.deu_share_pct,
        c.jpn_share_pct,
        c.spa_share_pct,
        c.fra_share_pct,
        c.languages_detected_count,
        CASE
          WHEN c.is_pre_2022_cleanroom = 0 AND r.cleanroom_digests IS NOT NULL AND c.cumul_digests > 0
          THEN ROUND(CAST(c.cumul_digests - r.cleanroom_digests AS REAL) * 100.0 / c.cumul_digests, 2)
          ELSE 0.0
        END AS post_2022_digest_share_pct
      FROM common_crawl_stats c
      CROSS JOIN cleanroom_ref r
      ORDER BY c.crawl_date ASC, c.crawl_id ASC
    `
  },
  {
    name: 'v_dpi_consent_attrition',
    sql: `
      CREATE VIEW v_dpi_consent_attrition AS
      SELECT
        period,
        COALESCE(segment, 'global') AS segment,
        metric_name,
        value,
        unit,
        source_id
      FROM sociology_indicators
      WHERE metric_name IN (
        'robots_txt_restricted_pct',
        'tos_restricted_pct',
        'cc_fetch_denied_pct',
        'cc_fetch_skipped_pct',
        'dpi_dataset_license_share_pct'
      )
      ORDER BY metric_name ASC, segment ASC, period ASC
    `
  },
  {
    name: 'v_bot_internet_telemetry',
    sql: `
      CREATE VIEW v_bot_internet_telemetry AS
      SELECT
        period,
        COALESCE(segment, 'global') AS segment,
        metric_name,
        value,
        unit,
        source_id
      FROM sociology_indicators
      WHERE metric_name IN (
        'bot_traffic_share_pct',
        'bad_bot_traffic_share_pct',
        'ai_crawler_share_pct',
        'traffic_yoy_growth_pct',
        'web_protocol_adoption_pct',
        'c2pa_conformant_products_count'
      )
      ORDER BY metric_name ASC, segment ASC, period ASC
    `
  },
  {
    name: 'v_open_corpus_waterfall',
    sql: `
      CREATE VIEW v_open_corpus_waterfall AS
      SELECT
        m.corpus_id,
        c.name AS corpus_name,
        c.org_id,
        m.version,
        m.release_date,
        m.dedup_state,
        COUNT(*) AS component_count,
        ROUND(SUM(m.tokens_billions), 3) AS total_tokens_billions,
        ROUND(SUM(m.share_pct), 2) AS share_sum_pct,
        ROUND(SUM(COALESCE(m.raw_size_gb, 0)), 2) AS total_raw_size_gb,
        ROUND(SUM(COALESCE(m.doc_count_millions, 0)), 3) AS total_docs_millions,
        ROUND(MIN(m.epoch_multiplier), 2) AS min_epoch_multiplier,
        ROUND(MAX(m.epoch_multiplier), 2) AS max_epoch_multiplier,
        ROUND(
          CASE
            WHEN SUM(m.tokens_billions) > 0
            THEN SUM(m.tokens_billions * m.epoch_multiplier) / SUM(m.tokens_billions)
            ELSE AVG(m.epoch_multiplier)
          END,
          2
        ) AS weighted_avg_epoch,
        ROUND(MIN(m.retention_pct), 2) AS min_retention_pct,
        ROUND(MAX(m.retention_pct), 2) AS max_retention_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'web_crawl_forums' THEN m.share_pct ELSE 0 END), 2) AS web_crawl_share_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'open_scholarly' THEN m.share_pct ELSE 0 END), 2) AS academic_share_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'code_security' THEN m.share_pct ELSE 0 END), 2) AS code_share_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'books_catalogs_shadow' THEN m.share_pct ELSE 0 END), 2) AS books_share_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'patents_legal_finance' THEN m.share_pct ELSE 0 END), 2) AS legal_patent_share_pct,
        ROUND(SUM(CASE WHEN s.source_class = 'synthetic_rlvr' THEN m.share_pct ELSE 0 END), 2) AS synthetic_share_pct,
        MAX(m.tokenizer_basis) AS tokenizer_basis
      FROM open_corpus_mixes m
      JOIN open_corpora c ON c.id = m.corpus_id
      JOIN training_sources s ON s.id = m.component_source_id
      GROUP BY m.corpus_id, c.name, c.org_id, m.version, m.release_date, m.dedup_state
      ORDER BY m.release_date ASC, m.corpus_id ASC, m.version ASC, m.dedup_state ASC
    `
  },
  {
    name: 'v_book_supply_ceilings',
    sql: `
      CREATE VIEW v_book_supply_ceilings AS
      WITH worldcat_ref AS (
        SELECT MAX(tokens_mid) AS global_unique_book_tokens_mid
        FROM field_token_stock
        WHERE source_id = 'src/oclc-worldcat'
          AND dedup_state = 'exact_dedup'
          AND obs_id LIKE '%global-unique%'
      )
      SELECT
        f.obs_id,
        f.source_id,
        s.name AS source_name,
        f.field_id,
        f.access_bucket,
        f.dedup_state,
        f.observed_at,
        f.doc_count,
        f.avg_tokens_per_doc_prior,
        ROUND(CAST(f.tokens_low AS REAL) / 1000000000000.0, 4) AS tokens_low_trillions,
        ROUND(CAST(f.tokens_mid AS REAL) / 1000000000000.0, 4) AS tokens_mid_trillions,
        ROUND(CAST(f.tokens_high AS REAL) / 1000000000000.0, 4) AS tokens_high_trillions,
        CASE
          WHEN r.global_unique_book_tokens_mid IS NOT NULL AND r.global_unique_book_tokens_mid > 0
          THEN ROUND(CAST(f.tokens_mid AS REAL) * 100.0 / r.global_unique_book_tokens_mid, 2)
          ELSE NULL
        END AS share_of_global_unique_books_pct,
        f.estimation_method,
        f.confidence,
        f.source_id_citation
      FROM field_token_stock f
      JOIN training_sources s ON s.id = f.source_id
      CROSS JOIN worldcat_ref r
      WHERE s.source_class = 'books_catalogs_shadow'
         OR f.obs_id LIKE 'fts-google-books-%'
      ORDER BY f.tokens_mid DESC, f.obs_id ASC
    `
  },
  {
    name: 'v_training_usage_ledger',
    sql: `
      CREATE VIEW v_training_usage_ledger AS
      SELECT
        u.evidence_id,
        u.org_id,
        o.name AS org_name,
        u.model_id,
        u.source_id,
        ts.name AS training_source_name,
        ts.data_wave,
        ts.source_class,
        ts.legal_access_tier,
        u.corpus_id,
        u.evidence_tier,
        u.training_stage,
        u.token_share_low_pct,
        u.token_share_high_pct,
        u.counterparty_or_docket,
        u.deal_or_settlement_usd_m,
        u.legal_or_epistemic_status,
        u.claim_date,
        u.source_id_citation,
        ps.title AS citation_title,
        ps.canonical_url AS citation_url,
        u.verification_notes
      FROM usage_evidence u
      JOIN orgs o ON o.id = u.org_id
      JOIN training_sources ts ON ts.id = u.source_id
      JOIN sources ps ON ps.source_id = u.source_id_citation
      ORDER BY u.evidence_tier ASC, u.claim_date DESC, u.org_id ASC, u.evidence_id ASC
    `
  },
  {
    name: 'v_copyright_litigation_timeline',
    sql: `
      CREATE VIEW v_copyright_litigation_timeline AS
      SELECT
        p.event_id,
        p.date,
        p.country_iso2,
        p.jurisdiction,
        p.category,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.content_modality,
        p.linked_org_ids,
        p.monetary_impact_usd_m,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      WHERE p.category = 'copyright_ruling'
         OR (p.content_modality IS NOT NULL AND p.content_modality != 'infrastructure_non_ip')
      ORDER BY p.date ASC, p.country_iso2 ASC, p.event_id ASC
    `
  },
  {
    name: 'v_field_token_budgets',
    sql: `
      CREATE VIEW v_field_token_budgets AS
      WITH canonical_wave1 AS (
        SELECT
          field_id,
          source_id,
          access_bucket,
          tokens_low,
          tokens_mid,
          tokens_high
        FROM field_token_stock
        WHERE (source_id = 'src/openalex' AND dedup_state = 'raw')
           OR source_id IN (
             'src/software-heritage',
             'src/stack-exchange',
             'src/bio-sequence-banks',
             'src/cve-ctf-security',
             'src/uspto-epo-patents',
             'src/courtlistener-eurlex',
             'src/sec-edgar-filings'
           )
           OR obs_id IN (
             'fts-common-crawl-general-multidisciplinary-quality-filtered-2026-12-01',
             'fts-worldcat-global-unique-books-exact-dedup-2026-12-25'
           )
      ),
      w1_agg AS (
        SELECT
          field_id,
          SUM(CASE WHEN access_bucket IN ('open_permissive', 'open_access_restricted') THEN tokens_low ELSE 0 END) AS wave1_open_low,
          SUM(CASE WHEN access_bucket IN ('open_permissive', 'open_access_restricted') THEN tokens_mid ELSE 0 END) AS wave1_open_mid,
          SUM(CASE WHEN access_bucket IN ('open_permissive', 'open_access_restricted') THEN tokens_high ELSE 0 END) AS wave1_open_high,
          SUM(CASE WHEN access_bucket NOT IN ('open_permissive', 'open_access_restricted') THEN tokens_low ELSE 0 END) AS wave1_nonopen_low,
          SUM(CASE WHEN access_bucket NOT IN ('open_permissive', 'open_access_restricted') THEN tokens_mid ELSE 0 END) AS wave1_nonopen_mid,
          SUM(CASE WHEN access_bucket NOT IN ('open_permissive', 'open_access_restricted') THEN tokens_high ELSE 0 END) AS wave1_nonopen_high,
          SUM(tokens_low) AS wave1_total_low,
          SUM(tokens_mid) AS wave1_total_mid,
          SUM(tokens_high) AS wave1_total_high,
          SUM(CASE WHEN source_id = 'src/openalex' THEN tokens_mid ELSE 0 END) AS openalex_prose_mid,
          SUM(CASE WHEN source_id = 'src/openalex' AND access_bucket IN ('open_permissive', 'open_access_restricted') THEN tokens_mid ELSE 0 END) AS openalex_open_mid
        FROM canonical_wave1
        GROUP BY field_id
      ),
      w23_agg AS (
        SELECT
          field_id,
          SUM(CASE WHEN source_id = 'src/rlvr-formal-rollouts' THEN tokens_mid ELSE 0 END) AS wave2_rlvr_mid,
          SUM(CASE WHEN source_id IN ('src/wave3-desktop-computer-use', 'src/wave3-ide-coding-traces') THEN tokens_mid ELSE 0 END) AS wave3_telemetry_mid
        FROM field_token_stock
        GROUP BY field_id
      ),
      bench_eval_agg AS (
        SELECT
          f.id AS field_id,
          COUNT(DISTINCT b.id) AS linked_benchmarks,
          COUNT(DISTINCT CASE WHEN b.saturation_status IN ('saturated', 'approaching_ceiling') THEN b.id END) AS saturated_benchmarks,
          COUNT(DISTINCT CASE WHEN b.saturation_status = 'active' THEN b.id END) AS active_benchmarks,
          COUNT(e.obs_id) AS eval_rows,
          ROUND(MAX(CASE WHEN b.scale_max > b.scale_min THEN (e.score - b.scale_min) * 100.0 / (b.scale_max - b.scale_min) END), 2) AS frontier_max_norm_pct,
          ROUND(MAX(CASE WHEN b.saturation_status = 'active' AND b.scale_max > b.scale_min THEN (e.score - b.scale_min) * 100.0 / (b.scale_max - b.scale_min) END), 2) AS active_frontier_max_norm_pct,
          ROUND(MAX(CASE WHEN e.observed_at < '2024-09-12' AND b.scale_max > b.scale_min THEN (e.score - b.scale_min) * 100.0 / (b.scale_max - b.scale_min) END), 2) AS pre_o1_max_norm_pct,
          ROUND(MAX(CASE WHEN e.observed_at >= '2024-09-12' AND b.scale_max > b.scale_min THEN (e.score - b.scale_min) * 100.0 / (b.scale_max - b.scale_min) END), 2) AS post_o1_max_norm_pct
        FROM fields f
        LEFT JOIN benchmarks b ON instr(b.field_ids, '"' || f.id || '"') > 0
        LEFT JOIN evals e ON e.benchmark_id = b.id
        GROUP BY f.id
      )
      SELECT
        f.id AS field_id,
        f.name AS field_name,
        f.parent_group,
        f.openalex_field_id,
        f.formalization_score_1_5,
        f.rlvr_verifiability_score_1_5,
        f.wet_lab_physical_dependency_1_5,
        (f.formalization_score_1_5 + f.rlvr_verifiability_score_1_5 - f.wet_lab_physical_dependency_1_5) AS dcri_score,
        CASE WHEN f.id IN (
          'field/software-engineering',
          'field/mathematics',
          'field/cybersecurity',
          'field/physics-astronomy',
          'field/biochemistry-molecular-biology'
        ) THEN 1 ELSE 0 END AS is_hypothesized_top5,
        COALESCE(w1.wave1_open_low, 0) AS wave1_open_low,
        COALESCE(w1.wave1_open_mid, 0) AS wave1_open_mid,
        COALESCE(w1.wave1_open_high, 0) AS wave1_open_high,
        COALESCE(w1.wave1_nonopen_low, 0) AS wave1_nonopen_low,
        COALESCE(w1.wave1_nonopen_mid, 0) AS wave1_nonopen_mid,
        COALESCE(w1.wave1_nonopen_high, 0) AS wave1_nonopen_high,
        COALESCE(w1.wave1_total_low, 0) AS wave1_total_low,
        COALESCE(w1.wave1_total_mid, 0) AS wave1_total_mid,
        COALESCE(w1.wave1_total_high, 0) AS wave1_total_high,
        COALESCE(w1.openalex_prose_mid, 0) AS openalex_prose_mid,
        CASE
          WHEN COALESCE(w1.wave1_total_mid, 0) > 0
          THEN ROUND(CAST(COALESCE(w1.wave1_open_mid, 0) AS REAL) * 100.0 / w1.wave1_total_mid, 2)
          ELSE NULL
        END AS wave1_open_share_pct,
        CASE
          WHEN COALESCE(w1.openalex_prose_mid, 0) > 0
          THEN ROUND(CAST(COALESCE(w1.openalex_open_mid, 0) AS REAL) * 100.0 / w1.openalex_prose_mid, 2)
          ELSE NULL
        END AS openalex_oa_share_pct,
        COALESCE(w23.wave2_rlvr_mid, 0) AS wave2_rlvr_mid,
        COALESCE(w23.wave3_telemetry_mid, 0) AS wave3_telemetry_mid,
        COALESCE(be.linked_benchmarks, 0) AS linked_benchmarks,
        COALESCE(be.saturated_benchmarks, 0) AS saturated_benchmarks,
        COALESCE(be.active_benchmarks, 0) AS active_benchmarks,
        COALESCE(be.eval_rows, 0) AS eval_rows,
        be.frontier_max_norm_pct,
        be.active_frontier_max_norm_pct,
        be.pre_o1_max_norm_pct,
        be.post_o1_max_norm_pct
      FROM fields f
      LEFT JOIN w1_agg w1 ON w1.field_id = f.id
      LEFT JOIN w23_agg w23 ON w23.field_id = f.id
      LEFT JOIN bench_eval_agg be ON be.field_id = f.id
      ORDER BY is_hypothesized_top5 DESC, dcri_score DESC, wave1_total_mid DESC, f.id ASC
    `
  },
  {
    name: 'v_slopification_indicators',
    sql: `
      CREATE VIEW v_slopification_indicators AS
      SELECT
        s.record_id,
        s.country_iso2,
        s.period,
        s.segment,
        s.metric_name,
        s.value,
        s.unit,
        s.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM sociology_indicators s
      JOIN sources ps ON ps.source_id = s.source_id
      WHERE s.metric_name IN (
        'synthetic_web_content_pct',
        'search_referral_ctr_pct',
        'bot_traffic_share_pct',
        'bad_bot_traffic_share_pct',
        'cc_fetch_denied_pct',
        'cc_fetch_skipped_pct',
        'human_qa_influx_index',
        'c2pa_conformant_products_count'
      )
      ORDER BY s.metric_name ASC, s.segment ASC, s.period ASC
    `
  },
  {
    name: 'v_datacenter_pipeline',
    sql: `
      CREATE VIEW v_datacenter_pipeline AS
      SELECT
        dc.facility_id,
        dc.name,
        dc.owner_org_id,
        o.name AS owner_org_name,
        dc.operator_org_id,
        dc.owner_confidence,
        dc.project_name,
        dc.country_iso2,
        dc.region_state,
        dc.status,
        dc.current_it_power_mw,
        dc.planned_it_power_mw,
        dc.current_power_capacity_mw,
        dc.power_capacity_mw,
        ROUND(COALESCE(dc.power_capacity_mw, 0) - COALESCE(dc.current_power_capacity_mw, 0), 2) AS unbuilt_expansion_mw,
        ROUND(COALESCE(dc.current_power_capacity_mw, 0) * 100.0 / NULLIF(dc.power_capacity_mw, 0), 2) AS operational_utilization_pct,
        dc.pue_est,
        dc.current_h100_equivalents_est,
        dc.h100_equivalents_est,
        dc.current_capex_usd_b,
        dc.capex_usd_b,
        ROUND(dc.capex_usd_b * 1000.0 / NULLIF(dc.power_capacity_mw, 0), 2) AS planned_capex_usd_m_per_mw,
        dc.water_usage_m_gal_yr,
        dc.cooling_technologies,
        dc.power_source_mix,
        dc.zoning_friction_flag,
        dc.first_observed_construction_date,
        dc.actual_online_date,
        dc.target_online_date,
        dc.timeline_milestones_count,
        dc.chip_types,
        dc.tenant_org_ids,
        dc.source_id
      FROM data_centers dc
      JOIN orgs o ON o.id = dc.owner_org_id
      ORDER BY dc.power_capacity_mw DESC, dc.facility_id ASC
    `
  },
  {
    name: 'v_chip_supply_quarterly',
    sql: `
      CREATE VIEW v_chip_supply_quarterly AS
      SELECT
        period_quarter,
        COUNT(DISTINCT vendor_org_id) AS reporting_vendors_count,
        COUNT(*) AS total_chip_lines_count,
        SUM(CASE WHEN COALESCE(shipped_units_est, 0) > 0 THEN 1 ELSE 0 END) AS active_chip_lines_count,
        SUM(CASE WHEN is_incomplete_quarter = 1 THEN 1 ELSE 0 END) AS incomplete_rows_count,
        CASE
          WHEN COUNT(DISTINCT vendor_org_id) = 6
            AND SUM(CASE WHEN is_incomplete_quarter = 1 THEN 1 ELSE 0 END) = 0
          THEN 1
          ELSE 0
        END AS complete_6vendor_panel_flag,
        SUM(COALESCE(shipped_units_est, 0)) AS quarterly_shipped_units,
        SUM(COALESCE(cumulative_units_est, 0)) AS cumulative_shipped_units,
        ROUND(SUM(COALESCE(quarterly_h100_eq_millions, 0)), 4) AS quarterly_h100_eq_millions,
        ROUND(SUM(COALESCE(cumulative_h100_eq_millions, 0)), 4) AS cumulative_h100_eq_millions,
        ROUND(SUM(COALESCE(cumulative_h100_eq_p05_millions, 0)), 4) AS cumulative_h100_eq_p05_millions,
        ROUND(SUM(COALESCE(cumulative_h100_eq_p95_millions, 0)), 4) AS cumulative_h100_eq_p95_millions,
        ROUND(SUM(COALESCE(quarterly_power_gw, 0)), 4) AS quarterly_power_gw,
        ROUND(SUM(COALESCE(estimated_power_gw, 0)), 4) AS cumulative_power_gw,
        ROUND(SUM(COALESCE(implied_hardware_capex_usd_b, 0)), 4) AS quarterly_priced_capex_usd_b,
        ROUND(SUM(COALESCE(cumulative_hardware_capex_usd_b, 0)), 4) AS cumulative_priced_capex_usd_b,
        SUM(CASE WHEN COALESCE(shipped_units_est, 0) > 0 AND implied_hardware_capex_usd_b IS NULL THEN 1 ELSE 0 END) AS unpriced_active_rows_count,
        SUM(CASE WHEN estimated_power_gw IS NULL THEN 1 ELSE 0 END) AS missing_tdp_rows_count,
        ROUND(SUM(CASE WHEN is_china_market = 1 THEN COALESCE(cumulative_h100_eq_millions, 0) ELSE 0 END), 4) AS china_market_cumulative_h100_eq_millions,
        ROUND(SUM(CASE WHEN vendor_org_id = 'nvidia' THEN COALESCE(cumulative_h100_eq_millions, 0) ELSE 0 END), 4) AS nvidia_cumulative_h100_eq_millions,
        ROUND(SUM(CASE WHEN vendor_org_id = 'nvidia' THEN COALESCE(cumulative_h100_eq_millions, 0) ELSE 0 END) * 100.0 / NULLIF(SUM(COALESCE(cumulative_h100_eq_millions, 0)), 0), 2) AS nvidia_h100_eq_share_pct
      FROM chip_supply
      GROUP BY period_quarter
      ORDER BY period_quarter ASC
    `
  },
  {
    name: 'v_supply_chokepoints_dag',
    sql: `
      CREATE VIEW v_supply_chokepoints_dag AS
      SELECT
        sc.id,
        sc.name,
        sc.category,
        sc.dominant_geography,
        sc.country_iso2s,
        sc.key_monopoly_companies,
        sc.top_country_concentration_pct,
        sc.kinetic_or_embargo_risk_level,
        json_array_length(COALESCE(sc.upstream_dependency_ids, '[]')) AS upstream_count,
        (
          SELECT COUNT(*)
          FROM supply_chokepoints child
          WHERE EXISTS (
            SELECT 1
            FROM json_each(COALESCE(child.upstream_dependency_ids, '[]')) je
            WHERE je.value = sc.id
          )
        ) AS downstream_dependents_count,
        sc.lead_time_years_low,
        sc.lead_time_to_diversify_years,
        sc.lead_time_years_high,
        sc.halt_months_low,
        sc.estimated_global_halt_months_if_failed,
        sc.halt_months_high,
        sc.annual_capacity_ceiling,
        CASE WHEN sc.last_audited_at IS NOT NULL THEN 1 ELSE 0 END AS audited_flag,
        sc.last_audited_at,
        json_array_length(COALESCE(sc.primary_source_ids, '[]')) AS primary_source_count,
        json_array_length(COALESCE(sc.key_sites, '[]')) AS site_count,
        json_array_length(COALESCE(sc.sub_tier_dependencies, '[]')) AS sub_tier_count,
        sc.primary_transport_mode,
        sc.maritime_corridors,
        json_array_length(COALESCE(sc.maritime_corridors, '[]')) AS maritime_corridor_count,
        json_array_length(COALESCE(sc.key_ports_and_airports, '[]')) AS port_airport_count,
        json_array_length(COALESCE(sc.reshoring_programs, '[]')) AS reshoring_program_count,
        sc.natural_hazard_risk_level,
        sc.primary_hazard_types,
        json_array_length(COALESCE(sc.primary_hazard_types, '[]')) AS hazard_type_count
      FROM supply_chokepoints sc
      ORDER BY downstream_dependents_count DESC, sc.top_country_concentration_pct DESC, sc.id ASC
    `
  },
  {
    name: 'v_geopolitical_export_controls',
    sql: `
      CREATE VIEW v_geopolitical_export_controls AS
      SELECT
        p.event_id,
        p.date,
        p.country_iso2,
        p.jurisdiction,
        p.category,
        p.bilateral_theater,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.target_country_iso2s,
        p.linked_org_ids,
        p.linked_chokepoint_ids,
        json_array_length(COALESCE(p.linked_chokepoint_ids, '[]')) AS linked_chokepoint_count,
        p.monetary_impact_usd_m,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      WHERE p.category IN ('export_control', 'geopolitical_escalation')
      ORDER BY p.date ASC, p.bilateral_theater ASC, p.event_id ASC
    `
  },
  {
    name: 'v_supply_chain_disasters',
    sql: `
      CREATE VIEW v_supply_chain_disasters AS
      SELECT
        p.event_id,
        p.date,
        p.country_iso2,
        p.jurisdiction,
        p.category,
        p.hazard_class,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.target_country_iso2s,
        p.linked_org_ids,
        p.linked_chokepoint_ids,
        p.linked_facility_ids,
        json_array_length(COALESCE(p.linked_chokepoint_ids, '[]')) AS linked_chokepoint_count,
        p.monetary_impact_usd_m,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      WHERE p.category = 'natural_disaster_climate'
      ORDER BY p.date ASC, p.hazard_class ASC, p.event_id ASC
    `
  },
  {
    name: 'v_spof_blast_radius',
    sql: `
      CREATE VIEW v_spof_blast_radius AS
      WITH RECURSIVE
      edges(src_id, dst_id) AS (
        SELECT je.value AS src_id, sc.id AS dst_id
        FROM supply_chokepoints sc, json_each(COALESCE(sc.upstream_dependency_ids, '[]')) je
      ),
      paths(src_id, dst_id, depth) AS (
        SELECT src_id, dst_id, 1 AS depth
        FROM edges
        UNION
        SELECT p.src_id, e.dst_id, p.depth + 1 AS depth
        FROM paths p
        JOIN edges e ON e.src_id = p.dst_id
        WHERE p.depth < 32
      ),
      depth_agg AS (
        SELECT dst_id AS node_id, MAX(depth) AS dag_depth
        FROM paths
        GROUP BY dst_id
      ),
      direct_up_agg AS (
        SELECT dst_id AS node_id, COUNT(DISTINCT src_id) AS direct_upstream_count
        FROM edges
        GROUP BY dst_id
      ),
      anc_agg AS (
        SELECT dst_id AS node_id, COUNT(DISTINCT src_id) AS transitive_ancestor_count
        FROM paths
        GROUP BY dst_id
      ),
      direct_down_agg AS (
        SELECT src_id AS node_id, COUNT(DISTINCT dst_id) AS direct_downstream_count
        FROM edges
        GROUP BY src_id
      ),
      desc_agg AS (
        SELECT src_id AS node_id, COUNT(DISTINCT dst_id) AS transitive_descendant_count
        FROM paths
        GROUP BY src_id
      ),
      geo_agg AS (
        SELECT je.value AS node_id, COUNT(DISTINCT g.event_id) AS geopolitical_events_count
        FROM v_geopolitical_export_controls g, json_each(COALESCE(g.linked_chokepoint_ids, '[]')) je
        GROUP BY je.value
      ),
      dis_agg AS (
        SELECT je.value AS node_id, COUNT(DISTINCT d.event_id) AS disaster_events_count
        FROM v_supply_chain_disasters d, json_each(COALESCE(d.linked_chokepoint_ids, '[]')) je
        GROUP BY je.value
      )
      SELECT
        sc.id,
        sc.name,
        sc.category,
        CASE
          WHEN sc.id IN ('ndfeb-rare-earth-magnets', 'precision-robot-actuators', 'dexterous-tactile-hands')
            THEN 'robotics'
          WHEN sc.id IN ('copper-supply', 'heavy-duty-gas-turbines', 'grid-transformers', 'liquid-cooling-power-gear')
            THEN 'power_grid_cooling'
          WHEN sc.id = 'freshwater-arid-hubs'
            THEN 'cross_bridge_water'
          WHEN sc.id = 'gallium-germanium'
            THEN 'cross_bridge_minerals'
          ELSE 'silicon_euv_stack'
        END AS subsystem,
        sc.dominant_geography,
        sc.top_country_concentration_pct,
        COALESCE(da.dag_depth, 0) AS dag_depth,
        COALESCE(du.direct_upstream_count, 0) AS direct_upstream_count,
        COALESCE(aa.transitive_ancestor_count, 0) AS transitive_ancestor_count,
        COALESCE(dd.direct_downstream_count, 0) AS direct_downstream_count,
        COALESCE(ds.transitive_descendant_count, 0) AS transitive_descendant_count,
        sc.lead_time_years_low,
        sc.lead_time_to_diversify_years,
        sc.lead_time_years_high,
        sc.halt_months_low,
        sc.estimated_global_halt_months_if_failed,
        sc.estimated_global_halt_months_if_failed AS halt_months_mid,
        sc.halt_months_high,
        sc.kinetic_or_embargo_risk_level,
        sc.natural_hazard_risk_level,
        sc.primary_transport_mode,
        CASE WHEN sc.last_audited_at IS NOT NULL THEN 1 ELSE 0 END AS audited_flag,
        COALESCE(ga.geopolitical_events_count, 0) AS geopolitical_events_count,
        COALESCE(di.disaster_events_count, 0) AS disaster_events_count,
        COALESCE(ga.geopolitical_events_count, 0) + COALESCE(di.disaster_events_count, 0) AS total_linked_events_count
      FROM supply_chokepoints sc
      LEFT JOIN depth_agg da ON da.node_id = sc.id
      LEFT JOIN direct_up_agg du ON du.node_id = sc.id
      LEFT JOIN anc_agg aa ON aa.node_id = sc.id
      LEFT JOIN direct_down_agg dd ON dd.node_id = sc.id
      LEFT JOIN desc_agg ds ON ds.node_id = sc.id
      LEFT JOIN geo_agg ga ON ga.node_id = sc.id
      LEFT JOIN dis_agg di ON di.node_id = sc.id
      ORDER BY transitive_descendant_count DESC, sc.estimated_global_halt_months_if_failed DESC, sc.id ASC
    `
  },
  {
    name: 'v_corporate_financials_panel',
    sql: `
      CREATE VIEW v_corporate_financials_panel AS
      SELECT
        cf.snapshot_id,
        cf.org_id,
        o.name AS org_name,
        o.country_iso2 AS org_country_iso2,
        cf.sec_cik,
        cf.fiscal_period,
        cf.filing_type,
        cf.period_kind,
        cf.period_start_date,
        cf.period_end_date,
        cf.filing_date,
        cf.sec_accession_number,
        cf.reporting_currency,
        cf.fx_rate_to_usd,
        cf.total_revenue_usd_b,
        cf.ai_attributed_revenue_usd_b,
        cf.ai_revenue_scope_note,
        cf.capex_usd_b,
        cf.operating_cash_flow_usd_b,
        cf.free_cash_flow_usd_b,
        cf.depreciation_amortization_usd_b,
        cf.gpu_useful_life_years_accounting,
        cf.total_debt_usd_b,
        cf.operating_lease_liability_usd_b,
        cf.finance_lease_liability_usd_b,
        cf.uncommenced_lease_commitments_usd_b,
        cf.unconsolidated_vie_rvg_exposure_usd_b,
        cf.off_balance_sheet_leases_spv_usd_b,
        cf.stock_based_compensation_usd_b,
        cf.share_repurchases_usd_b,
        cf.vendor_financing_exposure_usd_b,
        cf.top_customers_count_disclosed,
        cf.top_customers_revenue_share_pct,
        cf.custom_asic_substitution_share_pct,
        ROUND(cf.capex_usd_b * 100.0 / NULLIF(cf.total_revenue_usd_b, 0), 2) AS capex_to_revenue_pct,
        ROUND(cf.capex_usd_b * 100.0 / NULLIF(cf.operating_cash_flow_usd_b, 0), 2) AS capex_to_ocf_pct,
        ROUND(cf.free_cash_flow_usd_b * 100.0 / NULLIF(cf.total_revenue_usd_b, 0), 2) AS fcf_margin_pct,
        ROUND(cf.depreciation_amortization_usd_b * 100.0 / NULLIF(cf.capex_usd_b, 0), 2) AS da_to_capex_pct,
        ROUND(cf.stock_based_compensation_usd_b * 100.0 / NULLIF(cf.operating_cash_flow_usd_b, 0), 2) AS sbc_to_ocf_pct,
        ROUND(
          COALESCE(cf.total_debt_usd_b, 0) +
          COALESCE(cf.operating_lease_liability_usd_b, 0) +
          COALESCE(cf.finance_lease_liability_usd_b, 0),
          3
        ) AS on_bs_debt_plus_leases_usd_b,
        ROUND(
          COALESCE(cf.total_debt_usd_b, 0) +
          COALESCE(cf.operating_lease_liability_usd_b, 0) +
          COALESCE(cf.finance_lease_liability_usd_b, 0) +
          COALESCE(cf.off_balance_sheet_leases_spv_usd_b, 0),
          3
        ) AS all_in_commitments_usd_b,
        cf.footnote_audit_notes,
        cf.source_id
      FROM corporate_financials cf
      JOIN orgs o ON o.id = cf.org_id
      ORDER BY cf.org_id ASC, cf.period_end_date ASC, cf.filing_type ASC
    `
  },
  {
    name: 'v_equity_valuation_cycles',
    sql: `
      CREATE VIEW v_equity_valuation_cycles AS
      SELECT
        eq.snapshot_id,
        eq.ticker_or_index,
        eq.period,
        eq.as_of_date,
        eq.shiller_cape,
        ROUND(PERCENT_RANK() OVER (ORDER BY eq.shiller_cape) * 100.0, 2) AS shiller_cape_pct_rank,
        eq.shiller_tr_cape,
        eq.shiller_excess_cape_yield_pct,
        eq.shiller_real_price,
        eq.shiller_real_earnings,
        eq.shiller_gs10_pct,
        eq.real_10y_yield_pct,
        eq.hy_credit_spread_bps,
        eq.ig_credit_spread_bps,
        eq.baa_10y_spread_bps,
        eq.index_top10_concentration_pct,
        eq.index_top10_securities_pct,
        eq.notes,
        eq.source_id
      FROM equity_valuations eq
      WHERE eq.entity_scope = 'market_index'
        AND eq.ticker_or_index = 'SP500'
      ORDER BY eq.period ASC
    `
  },
  {
    name: 'v_investor_patience_thermometer',
    sql: `
      CREATE VIEW v_investor_patience_thermometer AS
      SELECT
        eq.snapshot_id,
        eq.org_id,
        o.name AS org_name,
        eq.ticker_or_index,
        eq.period,
        eq.fiscal_period,
        eq.as_of_date,
        eq.earnings_release_date,
        eq.sec_accession_number,
        eq.market_cap_or_valuation_usd_b,
        eq.enterprise_value_usd_b,
        eq.ttm_revenue_usd_b,
        eq.ttm_ebitda_usd_b,
        eq.ttm_net_income_usd_b,
        eq.trailing_pe,
        eq.forward_pe,
        eq.ev_to_ebitda,
        eq.price_to_sales_or_arr,
        eq.share_buybacks_usd_b,
        eq.capex_guidance_direction,
        eq.post_earnings_reaction_pct,
        eq.post_earnings_5d_reaction_pct,
        eq.capex_guidance_notes,
        cf.period_kind AS cf_period_kind,
        cf.capex_usd_b,
        cf.operating_cash_flow_usd_b,
        cf.free_cash_flow_usd_b,
        cf.share_repurchases_usd_b,
        eq.notes,
        eq.source_id
      FROM equity_valuations eq
      JOIN orgs o ON o.id = eq.org_id
      LEFT JOIN corporate_financials cf
        ON cf.org_id = eq.org_id
       AND cf.fiscal_period = eq.fiscal_period
      WHERE eq.entity_scope = 'public_company'
      ORDER BY eq.ticker_or_index ASC, eq.period ASC
    `
  },
  {
    name: 'v_structured_financing_audit',
    sql: `
      CREATE VIEW v_structured_financing_audit AS
      WITH latest_fin AS (
        SELECT
          org_id,
          fiscal_period,
          total_debt_usd_b,
          off_balance_sheet_leases_spv_usd_b,
          capex_usd_b,
          free_cash_flow_usd_b,
          ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period_end_date DESC, filing_type ASC) AS rn
        FROM corporate_financials
      )
      SELECT
        d.deal_id,
        d.deal_name,
        d.deal_type,
        d.deal_status,
        d.sponsor_org_id,
        o.name AS sponsor_name,
        d.spv_or_vehicle_name,
        d.counterparty_org_ids,
        d.counterparty_orgs,
        d.announced_date,
        d.as_of_date,
        d.sec_accession_number,
        d.evidence_tier,
        d.circular_flow_direction,
        d.gaap_accounting_mechanism,
        d.principal_or_commitment_usd_b,
        d.sponsor_equity_share_pct,
        d.on_balance_sheet_recognized_usd_b,
        d.off_balance_sheet_contingent_usd_b,
        d.annual_earnings_or_da_impact_usd_b,
        d.reconsolidation_overlap_group,
        d.include_in_net_off_bs_sum,
        CASE
          WHEN d.include_in_net_off_bs_sum = 1 AND d.deal_status != 'historical_benchmark'
            THEN COALESCE(d.off_balance_sheet_contingent_usd_b, 0)
          ELSE 0
        END AS net_off_bs_contribution_usd_b,
        lf.fiscal_period AS sponsor_latest_fiscal_period,
        lf.total_debt_usd_b AS sponsor_on_bs_debt_usd_b,
        lf.off_balance_sheet_leases_spv_usd_b AS sponsor_reported_off_bs_usd_b,
        lf.capex_usd_b AS sponsor_latest_capex_usd_b,
        lf.free_cash_flow_usd_b AS sponsor_latest_fcf_usd_b,
        d.economic_risk_holder_notes,
        d.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url,
        d.ultimate_risk_holder_classes,
        d.credit_rating_or_naic_tier,
        d.rating_regime,
        d.coupon_or_spread_bps_note,
        d.maturity_year_or_range,
        d.covenant_and_redemption_notes,
        d.liquidity_mismatch_severity,
        d.bank_interlinkage_channel,
        d.contagion_analog_classification,
        d.governance_workaround_type,
        d.goodwill_recognized_usd_b,
        d.hsr_notified_flag,
        d.insider_retention_pct,
        d.regulatory_review_status
      FROM structured_financing_deals d
      JOIN orgs o ON o.id = d.sponsor_org_id
      JOIN sources ps ON ps.source_id = d.source_id
      LEFT JOIN latest_fin lf ON lf.org_id = d.sponsor_org_id AND lf.rn = 1
      ORDER BY
        CASE WHEN d.deal_status = 'historical_benchmark' THEN 1 ELSE 0 END ASC,
        d.deal_type ASC,
        d.principal_or_commitment_usd_b DESC,
        d.deal_id ASC
    `
  },
  {
    name: 'v_gpu_spot_depreciation',
    sql: `
      CREATE VIEW v_gpu_spot_depreciation AS
      WITH gen_map(gpu_gen, chip_gen, vendor_org_id) AS (
        VALUES
          ('A100', 'A100', 'nvidia'),
          ('H100', 'H100/H200', 'nvidia'),
          ('H200', 'H100/H200', 'nvidia'),
          ('GH200', 'H100/H200', 'nvidia'),
          ('B200', 'B200', 'nvidia'),
          ('GB200', 'B200', 'nvidia'),
          ('B300', 'B300', 'nvidia'),
          ('GB300', 'B300', 'nvidia'),
          ('MI300X', 'Instinct MI300X', 'amd')
      ),
      chip_specs AS (
        SELECT
          gm.gpu_gen,
          MAX(c.chip_cost_usd) AS chip_cost_usd,
          MAX(c.chip_tdp_watts) AS chip_tdp_watts,
          ROUND(AVG(c.unit_h100e), 4) AS unit_h100e
        FROM gen_map gm
        JOIN chip_supply c
          ON c.vendor_org_id = gm.vendor_org_id
         AND c.chip_generation = gm.chip_gen
        GROUP BY gm.gpu_gen
      )
      SELECT
        p.point_id,
        p.pricing_kind,
        p.provider_host,
        p.observed_at,
        p.gpu_generation,
        p.gpu_form_factor,
        p.gpu_count_per_unit,
        p.vram_gb_per_gpu,
        p.pricing_tier,
        p.gpu_hourly_usd,
        p.gpu_hourly_p25_usd,
        p.gpu_hourly_min_usd,
        p.gpu_sample_size_n,
        p.gpu_secondary_price_usd,
        p.hardware_age_months,
        p.evidence_tier,
        cs.chip_cost_usd,
        cs.chip_tdp_watts,
        cs.unit_h100e,
        CASE
          WHEN p.gpu_hourly_usd IS NOT NULL AND cs.unit_h100e > 0
          THEN ROUND(p.gpu_hourly_usd / cs.unit_h100e, 4)
        END AS usd_per_h100e_hr,
        CASE
          WHEN p.gpu_hourly_usd IS NOT NULL
          THEN ROUND(p.gpu_hourly_usd * 8760 * 0.70, 0)
        END AS implied_annual_gross_usd_70pct,
        CASE
          WHEN p.gpu_hourly_usd > 0 AND cs.chip_cost_usd > 0
          THEN ROUND((cs.chip_cost_usd * 1.40) / (p.gpu_hourly_usd * 8760 * 0.70), 2)
        END AS gross_simple_payback_yr_1p4x_capex,
        p.pricing_notes,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM pricing_perf p
      JOIN sources ps ON ps.source_id = p.source_id
      LEFT JOIN chip_specs cs ON cs.gpu_gen = p.gpu_generation
      WHERE p.pricing_kind IN ('gpu_cloud_rental', 'gpu_secondary_hardware')
      ORDER BY p.pricing_kind ASC, p.gpu_generation ASC, p.observed_at DESC, p.provider_host ASC, p.pricing_tier ASC
    `
  },
  {
    name: 'v_private_credit_contagion',
    sql: `
      CREATE VIEW v_private_credit_contagion AS
      WITH latest_fin AS (
        SELECT
          org_id,
          fiscal_period,
          total_debt_usd_b,
          off_balance_sheet_leases_spv_usd_b,
          operating_cash_flow_usd_b,
          capex_usd_b,
          free_cash_flow_usd_b,
          ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period_end_date DESC, filing_type ASC) AS rn
        FROM corporate_financials
      ),
      latest_macro AS (
        SELECT
          period AS macro_period,
          shiller_cape AS macro_shiller_cape,
          hy_credit_spread_bps AS macro_hy_oas_bps,
          ig_credit_spread_bps AS macro_ig_oas_bps,
          baa_10y_spread_bps AS macro_baa10y_bps,
          real_10y_yield_pct AS macro_real_10y_yield_pct
        FROM equity_valuations
        WHERE entity_scope = 'market_index' AND hy_credit_spread_bps IS NOT NULL
        ORDER BY period DESC
        LIMIT 1
      )
      SELECT
        d.deal_id,
        d.deal_name,
        d.deal_type,
        d.deal_status,
        d.sponsor_org_id,
        o.name AS sponsor_name,
        o.org_type AS sponsor_org_type,
        d.counterparty_org_ids,
        d.counterparty_orgs,
        d.spv_or_vehicle_name,
        d.announced_date,
        d.as_of_date,
        d.evidence_tier,
        d.principal_or_commitment_usd_b,
        d.on_balance_sheet_recognized_usd_b,
        d.off_balance_sheet_contingent_usd_b,
        d.reconsolidation_overlap_group,
        d.include_in_net_off_bs_sum,
        CASE
          WHEN d.include_in_net_off_bs_sum = 1 AND d.deal_status != 'historical_benchmark'
            THEN COALESCE(d.off_balance_sheet_contingent_usd_b, 0)
          ELSE 0
        END AS net_off_bs_contribution_usd_b,
        d.gaap_accounting_mechanism,
        d.ultimate_risk_holder_classes,
        d.credit_rating_or_naic_tier,
        d.rating_regime,
        d.coupon_or_spread_bps_note,
        d.maturity_year_or_range,
        d.covenant_and_redemption_notes,
        d.liquidity_mismatch_severity,
        d.bank_interlinkage_channel,
        d.contagion_analog_classification,
        lf.fiscal_period AS sponsor_latest_fiscal_period,
        lf.total_debt_usd_b AS sponsor_on_bs_debt_usd_b,
        lf.off_balance_sheet_leases_spv_usd_b AS sponsor_reported_off_bs_usd_b,
        lf.operating_cash_flow_usd_b AS sponsor_latest_ocf_usd_b,
        lf.capex_usd_b AS sponsor_latest_capex_usd_b,
        lf.free_cash_flow_usd_b AS sponsor_latest_fcf_usd_b,
        lm.macro_period,
        lm.macro_shiller_cape,
        lm.macro_hy_oas_bps,
        lm.macro_ig_oas_bps,
        lm.macro_baa10y_bps,
        lm.macro_real_10y_yield_pct,
        d.economic_risk_holder_notes,
        d.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM structured_financing_deals d
      JOIN orgs o ON o.id = d.sponsor_org_id
      JOIN sources ps ON ps.source_id = d.source_id
      LEFT JOIN latest_fin lf ON lf.org_id = d.sponsor_org_id AND lf.rn = 1
      CROSS JOIN latest_macro lm
      WHERE d.deal_type IN (
        'off_balance_sheet_spv',
        'vendor_lease_backstop',
        'gpu_collateralized_debt',
        'private_credit_dc_financing',
        'insurer_pension_credit_channel'
      ) OR d.deal_status = 'historical_benchmark'
      ORDER BY
        CASE WHEN d.deal_status = 'historical_benchmark' THEN 1 ELSE 0 END ASC,
        CASE d.deal_type
          WHEN 'insurer_pension_credit_channel' THEN 0
          WHEN 'private_credit_dc_financing' THEN 1
          WHEN 'off_balance_sheet_spv' THEN 2
          WHEN 'vendor_lease_backstop' THEN 3
          WHEN 'gpu_collateralized_debt' THEN 4
          ELSE 5
        END ASC,
        d.principal_or_commitment_usd_b DESC,
        d.deal_id ASC
    `
  },
  {
    name: 'v_governance_forensics_sbc',
    sql: `
      CREATE VIEW v_governance_forensics_sbc AS
      SELECT
        cf.snapshot_id,
        cf.org_id,
        o.name AS org_name,
        cf.fiscal_period,
        cf.period_kind,
        cf.period_end_date,
        cf.filing_type,
        cf.sec_accession_number,
        cf.total_revenue_usd_b,
        cf.operating_cash_flow_usd_b,
        cf.capex_usd_b,
        cf.free_cash_flow_usd_b,
        cf.stock_based_compensation_usd_b,
        cf.share_repurchases_usd_b,
        CASE
          WHEN cf.total_revenue_usd_b > 0 AND cf.stock_based_compensation_usd_b IS NOT NULL
          THEN ROUND(100.0 * cf.stock_based_compensation_usd_b / cf.total_revenue_usd_b, 2)
        END AS sbc_pct_of_revenue,
        CASE
          WHEN cf.operating_cash_flow_usd_b > 0 AND cf.stock_based_compensation_usd_b IS NOT NULL
          THEN ROUND(100.0 * cf.stock_based_compensation_usd_b / cf.operating_cash_flow_usd_b, 2)
        END AS sbc_pct_of_ocf,
        CASE
          WHEN cf.free_cash_flow_usd_b IS NOT NULL AND cf.stock_based_compensation_usd_b IS NOT NULL
          THEN ROUND(cf.free_cash_flow_usd_b - cf.stock_based_compensation_usd_b, 3)
        END AS sbc_adjusted_fcf_usd_b,
        CASE
          WHEN cf.share_repurchases_usd_b IS NOT NULL AND cf.stock_based_compensation_usd_b IS NOT NULL
          THEN ROUND(cf.share_repurchases_usd_b - cf.stock_based_compensation_usd_b, 3)
        END AS buybacks_minus_sbc_usd_b,
        CASE
          WHEN cf.stock_based_compensation_usd_b > 0 AND cf.share_repurchases_usd_b IS NOT NULL
          THEN ROUND(cf.share_repurchases_usd_b / cf.stock_based_compensation_usd_b, 2)
        END AS buyback_to_sbc_ratio,
        cf.source_id,
        ps.canonical_url AS source_url
      FROM corporate_financials cf
      JOIN orgs o ON o.id = cf.org_id
      JOIN sources ps ON ps.source_id = cf.source_id
      ORDER BY cf.org_id ASC, cf.period_kind ASC, cf.period_end_date ASC
    `
  },
  {
    name: 'v_antitrust_acquihire_rulings',
    sql: `
      CREATE VIEW v_antitrust_acquihire_rulings AS
      SELECT
        p.event_id,
        p.date,
        p.country_iso2,
        p.jurisdiction,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.linked_org_ids,
        p.monetary_impact_usd_m,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      WHERE p.category = 'antitrust_merger_ruling'
      ORDER BY p.date ASC, p.event_id ASC
    `
  },
  {
    name: 'v_grid_interconnection_queues',
    sql: `
      CREATE VIEW v_grid_interconnection_queues AS
      SELECT
        m.obs_id,
        m.series_id,
        m.provider_id,
        m.country_iso2,
        m.region_or_segment,
        m.metric_name,
        m.period,
        m.period_granularity,
        m.observation_kind,
        m.value,
        m.unit,
        m.evidence_tier,
        CASE
          WHEN m.metric_name = 'grid_interconnection_queue_years'
          THEN ROUND(m.value / 1.75, 2)
        END AS grid_to_gpu_cycle_ratio,
        m.notes,
        m.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM macro_labor_series m
      JOIN sources ps ON ps.source_id = m.source_id
      WHERE m.metric_name IN (
        'grid_interconnection_queue_years',
        'grid_queue_active_gw',
        'grid_queue_completion_rate_pct'
      )
      ORDER BY m.country_iso2 ASC, m.metric_name ASC, m.period ASC, m.region_or_segment ASC
    `
  },
  {
    name: 'v_electricity_prices_and_dc_load',
    sql: `
      CREATE VIEW v_electricity_prices_and_dc_load AS
      WITH dc_rollups AS (
        SELECT
          country_iso2,
          region_state AS region_key,
          COUNT(*) AS dc_count,
          ROUND(SUM(COALESCE(current_power_capacity_mw, 0)) / 1000.0, 3) AS active_gw,
          ROUND(SUM(COALESCE(power_capacity_mw, 0)) / 1000.0, 3) AS planned_gw
        FROM data_centers
        GROUP BY country_iso2, region_state
        UNION ALL
        SELECT
          country_iso2,
          country_iso2 AS region_key,
          COUNT(*) AS dc_count,
          ROUND(SUM(COALESCE(current_power_capacity_mw, 0)) / 1000.0, 3) AS active_gw,
          ROUND(SUM(COALESCE(power_capacity_mw, 0)) / 1000.0, 3) AS planned_gw
        FROM data_centers
        GROUP BY country_iso2
      ),
      tagged AS (
        SELECT
          m.*,
          CASE
            WHEN m.series_id LIKE 'eia-861m-%' THEN 'eia_861m'
            WHEN m.series_id LIKE 'cso-ie-%' THEN 'cso_ie_metered'
            WHEN m.series_id = 'iea-elec2026-large-industrial-price' THEN 'iea_large_industrial'
            ELSE REPLACE(REPLACE(m.series_id, '-share-pct', ''), '-twh', '')
          END AS series_group
        FROM macro_labor_series m
        WHERE m.metric_name IN (
          'industrial_electricity_price',
          'commercial_electricity_price',
          'residential_electricity_price',
          'electricity_retail_sales_twh',
          'datacenter_electricity_twh',
          'datacenter_electricity_share_pct'
        )
      )
      SELECT
        t.provider_id,
        t.series_group,
        t.country_iso2,
        t.region_or_segment,
        dc.dc_count,
        dc.active_gw,
        dc.planned_gw,
        t.period,
        t.period_granularity,
        t.observation_kind,
        MAX(CASE WHEN t.metric_name = 'industrial_electricity_price' AND t.unit = 'cents_per_kwh' THEN t.value END) AS ind_price_ckwh,
        MAX(CASE WHEN t.metric_name = 'commercial_electricity_price' AND t.unit = 'cents_per_kwh' THEN t.value END) AS com_price_ckwh,
        MAX(CASE WHEN t.metric_name = 'residential_electricity_price' AND t.unit = 'cents_per_kwh' THEN t.value END) AS res_price_ckwh,
        MAX(CASE WHEN t.metric_name = 'industrial_electricity_price' AND t.unit = 'usd_per_mwh' THEN t.value END) AS iea_large_ind_usd_mwh,
        MAX(CASE WHEN t.metric_name = 'electricity_retail_sales_twh' AND t.series_id LIKE '%-industrial' THEN t.value END) AS ind_sales_twh,
        MAX(CASE WHEN t.metric_name = 'electricity_retail_sales_twh' AND t.series_id LIKE '%-commercial' THEN t.value END) AS com_sales_twh,
        MAX(CASE WHEN t.metric_name = 'electricity_retail_sales_twh' AND (t.series_id LIKE '%-total' OR t.series_id = 'cso-ie-total-metered-twh') THEN t.value END) AS total_sales_twh,
        MAX(CASE WHEN t.metric_name = 'datacenter_electricity_twh' THEN t.value END) AS dc_electricity_twh,
        MAX(CASE WHEN t.metric_name = 'datacenter_electricity_share_pct' THEN t.value END) AS dc_electricity_share_pct
      FROM tagged t
      LEFT JOIN dc_rollups dc
        ON dc.country_iso2 = t.country_iso2
       AND dc.region_key = t.region_or_segment
      GROUP BY
        t.provider_id,
        t.series_group,
        t.country_iso2,
        t.region_or_segment,
        dc.dc_count,
        dc.active_gw,
        dc.planned_gw,
        t.period,
        t.period_granularity,
        t.observation_kind
      ORDER BY t.country_iso2 ASC, COALESCE(dc.planned_gw, -1) DESC, t.region_or_segment ASC, t.period ASC, t.series_group ASC
    `
  },
  {
    name: 'v_grid_land_zoning_policy',
    sql: `
      CREATE VIEW v_grid_land_zoning_policy AS
      WITH fac_rollup AS (
        SELECT
          p.event_id,
          COUNT(dc.facility_id) AS linked_facility_count,
          ROUND(SUM(COALESCE(dc.power_capacity_mw, 0)) / 1000.0, 3) AS linked_facility_planned_gw
        FROM policy_social_events p, json_each(COALESCE(p.linked_facility_ids, '[]')) je
        JOIN data_centers dc ON dc.facility_id = je.value
        WHERE p.category IN ('zoning_moratorium', 'grid_tariff_ruling', 'community_opposition', 'energy_ppa_deal', 'sovereign_subsidy')
        GROUP BY p.event_id
      )
      SELECT
        p.event_id,
        p.date,
        p.country_iso2,
        p.jurisdiction,
        p.category,
        p.friction_domain,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.power_source_type,
        p.capacity_mw,
        p.monetary_impact_usd_m,
        p.evidence_tier,
        p.linked_org_ids,
        p.linked_facility_ids,
        COALESCE(f.linked_facility_count, 0) AS linked_facility_count,
        COALESCE(f.linked_facility_planned_gw, 0.0) AS linked_facility_planned_gw,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      LEFT JOIN fac_rollup f ON f.event_id = p.event_id
      WHERE p.category IN ('zoning_moratorium', 'grid_tariff_ruling', 'community_opposition', 'energy_ppa_deal', 'sovereign_subsidy')
      ORDER BY p.category ASC, p.date ASC, p.event_id ASC
    `
  },
  {
    name: 'v_macro_capex_and_labor_share',
    sql: `
      CREATE VIEW v_macro_capex_and_labor_share AS
      WITH peak_2000q4 AS (
        SELECT MAX(value) AS ict_2000q4_pct_gdp
        FROM macro_labor_series
        WHERE provider_id = 'fred-bls'
          AND series_id = 'A679RC1Q027SBEA_PCT_GDP'
          AND period = '2000-Q4'
      ),
      pivoted AS (
        SELECT
          m.period,
          MAX(CASE WHEN m.series_id = 'GDP' THEN m.value END) AS gdp_usd_b,
          MAX(CASE WHEN m.series_id = 'GDI' THEN m.value END) AS gdi_usd_b,
          MAX(CASE WHEN m.series_id = 'COE' THEN m.value END) AS coe_usd_b,
          MAX(CASE WHEN m.series_id = 'A679RC1Q027SBEA' THEN m.value END) AS ict_usd_b,
          MAX(CASE WHEN m.series_id = 'A679RC1Q027SBEA_PCT_GDP' THEN m.value END) AS ict_pct_gdp,
          MAX(CASE WHEN m.series_id = 'Y034RC1Q027SBEA' THEN m.value END) AS info_proc_equip_usd_b,
          MAX(CASE WHEN m.series_id = 'Y034RC1Q027SBEA_PCT_GDP' THEN m.value END) AS info_proc_equip_pct_gdp,
          MAX(CASE WHEN m.series_id = 'B935RC1Q027SBEA' THEN m.value END) AS computers_usd_b,
          MAX(CASE WHEN m.series_id = 'B935RC1Q027SBEA_PCT_GDP' THEN m.value END) AS computers_pct_gdp,
          MAX(CASE WHEN m.series_id = 'B985RC1Q027SBEA' THEN m.value END) AS software_usd_b,
          MAX(CASE WHEN m.series_id = 'B985RC1Q027SBEA_PCT_GDP' THEN m.value END) AS software_pct_gdp,
          MAX(CASE WHEN m.series_id = 'Y001RC1Q027SBEA' THEN m.value END) AS ipp_usd_b,
          MAX(CASE WHEN m.series_id = 'Y001RC1Q027SBEA_PCT_GDP' THEN m.value END) AS ipp_pct_gdp,
          MAX(CASE WHEN m.series_id = 'Y006RC1Q027SBEA' THEN m.value END) AS rd_usd_b,
          MAX(CASE WHEN m.series_id = 'Y006RC1Q027SBEA_PCT_GDP' THEN m.value END) AS rd_pct_gdp,
          MAX(CASE WHEN m.series_id = 'PNFI' THEN m.value END) AS pnfi_usd_b,
          MAX(CASE WHEN m.series_id = 'PNFI_PCT_GDP' THEN m.value END) AS pnfi_pct_gdp,
          MAX(CASE WHEN m.series_id = 'CENSUS_C30_DATA_CENTER' THEN m.value END) AS dc_construction_usd_b,
          MAX(CASE WHEN m.series_id = 'CENSUS_C30_DC_PCT_GDP' THEN m.value END) AS dc_construction_pct_gdp,
          MAX(CASE WHEN m.series_id = 'B935_PLUS_C30_DC' THEN m.value END) AS computers_plus_dc_usd_b,
          MAX(CASE WHEN m.series_id = 'B935_PLUS_C30_DC_PCT_GDP' THEN m.value END) AS computers_plus_dc_pct_gdp,
          MAX(CASE WHEN m.series_id = 'COE_PCT_GDP' THEN m.value END) AS coe_pct_gdp,
          MAX(CASE WHEN m.series_id = 'COE_PCT_GDI' THEN m.value END) AS coe_pct_gdi,
          MAX(CASE WHEN m.series_id = 'PRS85006173' THEN m.value END) AS bls_labor_share_idx,
          MAX(CASE WHEN m.series_id = 'PRS84006173' THEN m.value END) AS bls_business_labor_share_idx
        FROM macro_labor_series m
        WHERE m.provider_id = 'fred-bls'
          AND m.period_granularity = 'quarterly'
        GROUP BY m.period
      )
      SELECT
        p.period,
        p.gdp_usd_b,
        p.gdi_usd_b,
        p.coe_usd_b,
        p.ict_usd_b,
        p.ict_pct_gdp,
        CASE
          WHEN p.ict_pct_gdp IS NOT NULL AND pk.ict_2000q4_pct_gdp IS NOT NULL
          THEN ROUND(p.ict_pct_gdp - pk.ict_2000q4_pct_gdp, 3)
        END AS ict_vs_2000q4_peak_pp,
        p.info_proc_equip_usd_b,
        p.info_proc_equip_pct_gdp,
        p.computers_usd_b,
        p.computers_pct_gdp,
        p.software_usd_b,
        p.software_pct_gdp,
        p.ipp_usd_b,
        p.ipp_pct_gdp,
        p.rd_usd_b,
        p.rd_pct_gdp,
        p.pnfi_usd_b,
        p.pnfi_pct_gdp,
        p.dc_construction_usd_b,
        p.dc_construction_pct_gdp,
        p.computers_plus_dc_usd_b,
        p.computers_plus_dc_pct_gdp,
        p.coe_pct_gdp,
        p.coe_pct_gdi,
        p.bls_labor_share_idx,
        p.bls_business_labor_share_idx
      FROM pivoted p
      CROSS JOIN peak_2000q4 pk
      ORDER BY p.period ASC
    `
  },
  {
    name: 'v_white_collar_and_apprenticeship_cliff',
    sql: `
      CREATE VIEW v_white_collar_and_apprenticeship_cliff AS
      SELECT
        'macro_labor_series' AS panel_table,
        CASE
          WHEN m.region_or_segment LIKE 'nyfed_major_%' THEN 'major_outcomes_2024'
          WHEN m.metric_name IN ('white_collar_employment_k', 'manufacturing_employment_k') THEN 'employment'
          WHEN m.metric_name = 'white_collar_wage_index' THEN 'wages'
          WHEN m.metric_name IN ('jolts_hires_rate_pct', 'job_postings_index') THEN 'hiring_flow'
          WHEN m.metric_name = 'entry_level_hiring_share' THEN 'apprenticeship_stock_cps11b'
          ELSE 'unemployment_underemployment'
        END AS panel_domain,
        m.obs_id AS record_id,
        m.series_id,
        m.country_iso2,
        m.region_or_segment AS segment,
        m.metric_name,
        m.period,
        m.period_granularity,
        m.observation_kind,
        m.value,
        m.unit,
        m.evidence_tier,
        m.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM macro_labor_series m
      JOIN sources ps ON ps.source_id = m.source_id
      WHERE m.provider_id = 'fred-bls'
        AND m.metric_name IN (
          'white_collar_employment_k',
          'manufacturing_employment_k',
          'white_collar_wage_index',
          'jolts_hires_rate_pct',
          'job_postings_index',
          'unemployment_rate_u3_pct',
          'unemployment_rate_u6_pct',
          'prime_age_epop_pct',
          'recent_grad_underemployment_pct',
          'entry_level_hiring_share'
        )
      UNION ALL
      SELECT
        'sociology_indicators' AS panel_table,
        'apprenticeship_stock_cps11b' AS panel_domain,
        s.record_id,
        'BLS_CPS11B_SOC' AS series_id,
        s.country_iso2,
        s.segment,
        s.metric_name,
        s.period,
        'annual' AS period_granularity,
        'actual_final' AS observation_kind,
        s.value,
        s.unit,
        'E1_DISCLOSED_EXACT' AS evidence_tier,
        s.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM sociology_indicators s
      JOIN sources ps ON ps.source_id = s.source_id
      WHERE s.metric_name = 'entry_level_white_collar_hiring_share_pct'
      ORDER BY panel_domain ASC, segment ASC, metric_name ASC, period ASC, series_id ASC
    `
  },
  {
    name: 'v_macro_debt_reconsolidation',
    sql: `
      CREATE VIEW v_macro_debt_reconsolidation AS
      WITH latest_annual AS (
        SELECT
          cf.*,
          ROW_NUMBER() OVER (PARTITION BY cf.org_id ORDER BY cf.period_end_date DESC) AS rn
        FROM corporate_financials cf
        WHERE cf.period_kind = 'annual'
      ),
      base_fy AS (
        SELECT * FROM latest_annual WHERE rn = 1
      ),
      latest_any AS (
        SELECT
          cf.*,
          ROW_NUMBER() OVER (
            PARTITION BY cf.org_id
            ORDER BY cf.period_end_date DESC, CASE WHEN cf.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC
          ) AS rn
        FROM corporate_financials cf
      ),
      latest_snap AS (
        SELECT * FROM latest_any WHERE rn = 1
      ),
      post_fy_q AS (
        SELECT
          q.org_id,
          q.fiscal_period,
          substr(q.fiscal_period, 1, 2) AS q_prefix,
          q.period_end_date,
          q.total_revenue_usd_b,
          q.capex_usd_b,
          q.operating_cash_flow_usd_b,
          q.free_cash_flow_usd_b,
          q.depreciation_amortization_usd_b,
          q.stock_based_compensation_usd_b
        FROM corporate_financials q
        JOIN base_fy b ON b.org_id = q.org_id
        WHERE q.period_kind = 'quarterly'
          AND q.period_end_date > b.period_end_date
      ),
      post_fy_agg AS (
        SELECT
          org_id,
          COUNT(*) AS post_fy_quarters_count,
          SUM(total_revenue_usd_b) AS post_rev,
          SUM(capex_usd_b) AS post_capex,
          SUM(operating_cash_flow_usd_b) AS post_ocf,
          SUM(free_cash_flow_usd_b) AS post_fcf,
          SUM(depreciation_amortization_usd_b) AS post_da,
          SUM(stock_based_compensation_usd_b) AS post_sbc
        FROM post_fy_q
        GROUP BY org_id
      ),
      prior_fy_matching_agg AS (
        SELECT
          pq.org_id,
          COUNT(*) AS matched_prior_quarters_count,
          SUM(prior_q.total_revenue_usd_b) AS prior_rev,
          SUM(prior_q.capex_usd_b) AS prior_capex,
          SUM(prior_q.operating_cash_flow_usd_b) AS prior_ocf,
          SUM(prior_q.free_cash_flow_usd_b) AS prior_fcf,
          SUM(prior_q.depreciation_amortization_usd_b) AS prior_da,
          SUM(prior_q.stock_based_compensation_usd_b) AS prior_sbc
        FROM post_fy_q pq
        JOIN base_fy b ON b.org_id = pq.org_id
        JOIN corporate_financials prior_q
          ON prior_q.org_id = pq.org_id
         AND prior_q.period_kind = 'quarterly'
         AND prior_q.fiscal_period = pq.q_prefix || '-' || b.fiscal_period
        GROUP BY pq.org_id
      ),
      latest_val AS (
        SELECT
          org_id,
          period AS valuation_period,
          ttm_ebitda_usd_b,
          market_cap_or_valuation_usd_b,
          enterprise_value_usd_b,
          ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period DESC, as_of_date DESC) AS rn
        FROM v_investor_patience_thermometer
      ),
      latest_val_ebitda AS (
        SELECT
          org_id,
          ttm_ebitda_usd_b,
          ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period DESC, as_of_date DESC) AS rn
        FROM v_investor_patience_thermometer
        WHERE ttm_ebitda_usd_b IS NOT NULL
      ),
      sfd_agg AS (
        SELECT
          sponsor_org_id AS org_id,
          ROUND(SUM(CASE
            WHEN sponsor_org_id = 'nvidia'
             AND deal_type IN ('off_balance_sheet_spv', 'vendor_lease_backstop')
             AND include_in_net_off_bs_sum = 1
             AND deal_status != 'historical_benchmark'
            THEN COALESCE(off_balance_sheet_contingent_usd_b, 0)
            ELSE 0
          END), 3) AS nvda_non_overlapping_backstops_usd_b,
          ROUND(SUM(CASE
            WHEN deal_type = 'circular_equity_compute_loop'
             AND include_in_net_off_bs_sum = 1
             AND deal_status != 'historical_benchmark'
            THEN COALESCE(off_balance_sheet_contingent_usd_b, 0)
            ELSE 0
          END), 3) AS undrawn_lab_equity_commitments_usd_b
        FROM structured_financing_deals
        GROUP BY sponsor_org_id
      ),
      computed AS (
        SELECT
          ls.org_id,
          o.name AS org_name,
          ls.fiscal_period AS latest_fiscal_period,
          b.fiscal_period AS base_annual_period,
          COALESCE(pa.post_fy_quarters_count, 0) AS post_fy_quarters_count,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.total_revenue_usd_b - COALESCE(pr.prior_rev, 0) + COALESCE(pa.post_rev, 0) ELSE b.total_revenue_usd_b END, 3) AS ttm_revenue_usd_b,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.capex_usd_b - COALESCE(pr.prior_capex, 0) + COALESCE(pa.post_capex, 0) ELSE b.capex_usd_b END, 3) AS ttm_capex_usd_b,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.operating_cash_flow_usd_b - COALESCE(pr.prior_ocf, 0) + COALESCE(pa.post_ocf, 0) ELSE b.operating_cash_flow_usd_b END, 3) AS ttm_ocf_usd_b,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.free_cash_flow_usd_b - COALESCE(pr.prior_fcf, 0) + COALESCE(pa.post_fcf, 0) ELSE b.free_cash_flow_usd_b END, 3) AS ttm_fcf_usd_b,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.depreciation_amortization_usd_b - COALESCE(pr.prior_da, 0) + COALESCE(pa.post_da, 0) ELSE b.depreciation_amortization_usd_b END, 3) AS ttm_da_usd_b,
          ROUND(CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN b.stock_based_compensation_usd_b - COALESCE(pr.prior_sbc, 0) + COALESCE(pa.post_sbc, 0) ELSE b.stock_based_compensation_usd_b END, 3) AS ttm_sbc_usd_b,
          CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN ROUND(ls.capex_usd_b * 4.0, 3) ELSE NULL END AS latest_q_annualized_capex_usd_b,
          CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN ROUND(ls.free_cash_flow_usd_b * 4.0, 3) ELSE NULL END AS latest_q_annualized_fcf_usd_b,
          CASE WHEN COALESCE(pa.post_fy_quarters_count, 0) > 0 THEN ROUND(ls.depreciation_amortization_usd_b * 4.0, 3) ELSE NULL END AS latest_q_annualized_da_usd_b,
          lv.valuation_period,
          COALESCE(lv.ttm_ebitda_usd_b, lve.ttm_ebitda_usd_b) AS ttm_ebitda_usd_b,
          lv.market_cap_or_valuation_usd_b,
          lv.enterprise_value_usd_b,
          COALESCE(ls.total_debt_usd_b, 0) AS tier1_financial_debt_usd_b,
          COALESCE(ls.operating_lease_liability_usd_b, 0) AS operating_lease_liability_usd_b,
          COALESCE(ls.finance_lease_liability_usd_b, 0) AS finance_lease_liability_usd_b,
          COALESCE(ls.uncommenced_lease_commitments_usd_b, 0) AS uncommenced_lease_commitments_usd_b,
          COALESCE(ls.unconsolidated_vie_rvg_exposure_usd_b, 0) AS unconsolidated_vie_rvg_exposure_usd_b,
          COALESCE(sfd.nvda_non_overlapping_backstops_usd_b, 0) AS nvda_non_overlapping_backstops_usd_b,
          COALESCE(sfd.undrawn_lab_equity_commitments_usd_b, 0) AS undrawn_lab_equity_commitments_usd_b,
          ls.gpu_useful_life_years_accounting,
          ls.source_id
        FROM latest_snap ls
        JOIN base_fy b ON b.org_id = ls.org_id
        JOIN orgs o ON o.id = ls.org_id
        LEFT JOIN post_fy_agg pa ON pa.org_id = ls.org_id
        LEFT JOIN prior_fy_matching_agg pr ON pr.org_id = ls.org_id
        LEFT JOIN latest_val lv ON lv.org_id = ls.org_id AND lv.rn = 1
        LEFT JOIN latest_val_ebitda lve ON lve.org_id = ls.org_id AND lve.rn = 1
        LEFT JOIN sfd_agg sfd ON sfd.org_id = ls.org_id
      )
      SELECT
        c.org_id,
        c.org_name,
        c.latest_fiscal_period,
        c.base_annual_period,
        c.post_fy_quarters_count,
        c.ttm_revenue_usd_b,
        c.ttm_capex_usd_b,
        c.ttm_ocf_usd_b,
        c.ttm_fcf_usd_b,
        c.ttm_da_usd_b,
        c.ttm_sbc_usd_b,
        ROUND(c.ttm_fcf_usd_b - COALESCE(c.ttm_sbc_usd_b, 0), 3) AS ttm_sbc_adjusted_fcf_usd_b,
        ROUND(c.ttm_capex_usd_b / NULLIF(c.ttm_da_usd_b, 0), 2) AS ttm_capex_to_da_ratio,
        c.latest_q_annualized_capex_usd_b,
        c.latest_q_annualized_fcf_usd_b,
        c.latest_q_annualized_da_usd_b,
        c.valuation_period,
        c.ttm_ebitda_usd_b,
        c.market_cap_or_valuation_usd_b,
        c.enterprise_value_usd_b,
        c.tier1_financial_debt_usd_b,
        ROUND(c.tier1_financial_debt_usd_b / NULLIF(c.ttm_ebitda_usd_b, 0), 2) AS tier1_debt_to_ebitda,
        c.operating_lease_liability_usd_b,
        c.finance_lease_liability_usd_b,
        ROUND(c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b, 3) AS tier2_on_bs_debt_plus_leases_usd_b,
        ROUND((c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b) / NULLIF(c.ttm_ebitda_usd_b, 0), 2) AS tier2_on_bs_to_ebitda,
        c.uncommenced_lease_commitments_usd_b,
        c.unconsolidated_vie_rvg_exposure_usd_b,
        ROUND(c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + 0.70 * c.uncommenced_lease_commitments_usd_b, 3) AS tier3_pv70_reconsolidated_usd_b,
        ROUND((c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + 0.70 * c.uncommenced_lease_commitments_usd_b) / NULLIF(c.ttm_ebitda_usd_b, 0), 2) AS tier3_pv70_to_ebitda,
        ROUND(c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + c.uncommenced_lease_commitments_usd_b, 3) AS tier4_nominal_all_in_usd_b,
        ROUND((c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + c.uncommenced_lease_commitments_usd_b) / NULLIF(c.ttm_ebitda_usd_b, 0), 2) AS tier4_nominal_to_ebitda,
        c.nvda_non_overlapping_backstops_usd_b,
        ROUND(c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + c.uncommenced_lease_commitments_usd_b + c.nvda_non_overlapping_backstops_usd_b, 3) AS tier4_plus_vendor_backstops_usd_b,
        ROUND((c.tier1_financial_debt_usd_b + c.operating_lease_liability_usd_b + c.finance_lease_liability_usd_b + c.unconsolidated_vie_rvg_exposure_usd_b + c.uncommenced_lease_commitments_usd_b + c.nvda_non_overlapping_backstops_usd_b) / NULLIF(c.ttm_ebitda_usd_b, 0), 2) AS tier4_plus_backstops_to_ebitda,
        c.undrawn_lab_equity_commitments_usd_b,
        c.gpu_useful_life_years_accounting,
        c.source_id
      FROM computed c
      ORDER BY tier3_pv70_to_ebitda DESC NULLS LAST, c.org_id ASC
    `
  },
  {
    name: 'v_historical_bubble_cliometrics',
    sql: `
      CREATE VIEW v_historical_bubble_cliometrics AS
      WITH ai_ref AS (
        SELECT
          (SELECT asset_useful_life_years FROM historical_bubbles WHERE id = 'ai-cycle-2022-present') AS ai_life_yr,
          (SELECT MAX(shiller_cape) FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' AND period >= '2022-01') AS ai_peak_cape,
          (SELECT shiller_cape FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' ORDER BY period DESC LIMIT 1) AS latest_cape,
          (SELECT hy_credit_spread_bps FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' AND hy_credit_spread_bps IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_hy_oas_bps,
          (SELECT ig_credit_spread_bps FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' AND ig_credit_spread_bps IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_ig_oas_bps,
          (SELECT baa_10y_spread_bps FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' AND baa_10y_spread_bps IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_baa10y_bps,
          (SELECT real_10y_yield_pct FROM equity_valuations WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500' AND real_10y_yield_pct IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_real_10y_yield_pct,
          (SELECT computers_pct_gdp FROM v_macro_capex_and_labor_share WHERE computers_plus_dc_pct_gdp IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_b935_pct_gdp,
          (SELECT computers_plus_dc_pct_gdp FROM v_macro_capex_and_labor_share WHERE computers_plus_dc_pct_gdp IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_b935_dc_pct_gdp,
          (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE computers_plus_dc_pct_gdp IS NOT NULL ORDER BY period DESC LIMIT 1) AS latest_ict_pct_gdp
      )
      SELECT
        hb.id,
        hb.name,
        hb.era_start_year,
        hb.peak_year,
        hb.trough_year,
        hb.peak_capex_pct_gdp_low,
        hb.peak_capex_pct_gdp_high,
        ROUND((hb.peak_capex_pct_gdp_low + hb.peak_capex_pct_gdp_high) / 2.0, 3) AS capex_pct_gdp_mid,
        hb.capex_gdp_scope_note,
        hb.asset_useful_life_years,
        hb.asset_useful_life_years_low,
        hb.asset_useful_life_years_high,
        hb.asset_survival_class,
        ROUND(hb.asset_useful_life_years / NULLIF(ai_ref.ai_life_yr, 0), 2) AS asset_life_ratio_vs_ai,
        hb.buildout_to_productivity_lag_years,
        hb.equity_drawdown_pct,
        hb.broad_market_drawdown_pct,
        hb.equity_drawdown_scope,
        hb.debt_default_severity,
        hb.investor_patience_quarters,
        CASE WHEN hb.debt_default_severity = 'ongoing' THEN 1 ELSE 0 END AS is_ongoing_cycle,
        COALESCE(hb.investor_patience_quarters, (2026 - hb.era_start_year) * 4) AS elapsed_or_completed_patience_quarters,
        hb.peak_shiller_cape,
        hb.trough_shiller_cape,
        CASE
          WHEN hb.peak_shiller_cape IS NOT NULL AND ai_ref.ai_peak_cape IS NOT NULL
          THEN ROUND((hb.peak_shiller_cape / ai_ref.ai_peak_cape - 1.0) * 100.0, 2)
        END AS shiller_cape_vs_2026_peak_pct,
        hb.peak_excess_cape_yield_pct,
        hb.peak_index_top10_concentration_pct,
        hb.peak_real_10y_yield_pct,
        hb.peak_credit_spread_bps,
        hb.trough_credit_spread_bps,
        CASE
          WHEN hb.trough_credit_spread_bps IS NOT NULL AND hb.peak_credit_spread_bps IS NOT NULL
          THEN hb.trough_credit_spread_bps - hb.peak_credit_spread_bps
        END AS credit_spread_widening_bps,
        hb.credit_spread_metric_note,
        hb.financing_regime,
        hb.vendor_or_shadow_financing_intensity,
        hb.financing_structure_notes,
        hb.linked_long_wave_id,
        lw.wave_number AS long_wave_number,
        lw.name AS long_wave_name,
        hb.perez_phase_classification,
        hb.evidence_tier,
        json_array_length(hb.red_flags_present) AS red_flag_count,
        json_array_length(hb.source_ids) AS source_count,
        hb.post_crash_infra_survival_notes,
        ai_ref.latest_b935_pct_gdp AS latest_ai_2026q3_b935_pct_gdp,
        ai_ref.latest_b935_dc_pct_gdp AS latest_ai_2026q3_b935_dc_pct_gdp,
        ai_ref.latest_ict_pct_gdp AS latest_ai_2026q3_ict_pct_gdp,
        ai_ref.latest_cape AS latest_ai_2026_12_cape,
        ai_ref.latest_hy_oas_bps AS latest_ai_2026_12_hy_oas_bps,
        ai_ref.latest_ig_oas_bps AS latest_ai_2026_12_ig_oas_bps,
        ai_ref.latest_baa10y_bps AS latest_ai_2026_12_baa10y_bps,
        ai_ref.latest_real_10y_yield_pct AS latest_ai_2026_12_real_10y_yield_pct
      FROM historical_bubbles hb
      LEFT JOIN long_waves lw ON lw.id = hb.linked_long_wave_id
      CROSS JOIN ai_ref
      ORDER BY hb.era_start_year ASC
    `
  },
  {
    name: 'v_automation_demand_signals',
    sql: `
      CREATE VIEW v_automation_demand_signals AS
      WITH h5_orgs(org_id) AS (
        VALUES ('alphabet'), ('amazon'), ('meta-ai'), ('microsoft'), ('oracle')
      ),
      h5_fy22 AS (
        SELECT ROUND(SUM(cf.capex_usd_b), 3) AS capex_fy22_usd_b
        FROM corporate_financials cf
        JOIN h5_orgs h ON h.org_id = cf.org_id
        WHERE cf.period_kind = 'annual' AND cf.fiscal_period = 'FY2022'
      ),
      h5_ttm AS (
        SELECT ROUND(SUM(r.ttm_capex_usd_b), 3) AS capex_ttm_usd_b
        FROM v_macro_debt_reconsolidation r
        JOIN h5_orgs h ON h.org_id = r.org_id
      ),
      coe_22q4 AS (
        SELECT coe_usd_b FROM v_macro_capex_and_labor_share WHERE period = '2022-Q4'
      ),
      coe_26q3 AS (
        SELECT coe_usd_b FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3'
      ),
      signals AS (
        SELECT
          'coe_share_of_gdp_sec' AS indicator_id,
          'factor_share' AS panel_dimension,
          'BEA Compensation of Employees / GDP (Post-2019 Secular Drift)' AS indicator_name,
          '2019-Q4' AS baseline_period,
          (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2019-Q4') AS baseline_value,
          '2026-Q3' AS latest_period,
          (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') AS latest_value,
          ROUND(
            (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
            (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2019-Q4'),
            3
          ) AS delta_value,
          'pp' AS delta_unit,
          'percent_of_gdp' AS unit,
          '>= 51.0% (reinstatement stabilizes share)' AS eq1_reinstatement_threshold,
          '50.0%-51.5% (elastic output offsets labor saving)' AS eq2_jevons_threshold,
          '< 48.0% (sustained demand-eroding shift)' AS eq3_collapse_threshold,
          CASE
            WHEN (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') < 48.0 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') < 50.5 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END AS current_signal_alignment,
          'src-fred-bea-nipa-capex-labor-2026' AS source_id
        UNION ALL
        SELECT
          'coe_share_of_gdp_ai_ramp',
          'factor_share',
          'BEA Compensation of Employees / GDP (AI-Ramp Window)',
          '2024-Q4',
          (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2024-Q4'),
          '2026-Q3',
          (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3'),
          ROUND(
            (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
            (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2024-Q4'),
            3
          ),
          'pp',
          'percent_of_gdp',
          '>= -0.5 pp (new tasks absorb automation)',
          '-0.5 to +0.5 pp (volume growth balances displacement)',
          '<= -2.5 pp (accelerated capital substitution)',
          CASE
            WHEN (
              (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
              (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2024-Q4')
            ) <= -2.5 THEN 'eq3_collapse_confirmed'
            WHEN (
              (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
              (SELECT coe_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2024-Q4')
            ) <= -0.75 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          'src-fred-bea-nipa-capex-labor-2026'
        UNION ALL
        SELECT
          'bls_nonfarm_labor_share_idx',
          'factor_share',
          'BLS Nonfarm Business Labor Share Index (2017=100)',
          '2019-Q4',
          (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2019-Q4'),
          '2026-Q3',
          (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3'),
          ROUND(
            (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
            (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2019-Q4'),
            3
          ),
          'index_pts',
          'index_2017_100',
          '>= 97.0 (reinstatement restores business share)',
          '95.0-99.0 (broad elastic demand stabilizes)',
          '< 90.0 (structural business labor-share drop)',
          CASE
            WHEN (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') < 90.0 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') < 96.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          'src-fred-bls-labor-productivity-2026'
        UNION ALL
        SELECT
          'us_prime_age_epop_pct',
          'sector_output_employment',
          'U.S. Prime-Age (25-54) Employment-Population Ratio',
          '2019-12',
          (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2019-12'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2026-11'),
          ROUND(
            (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2019-12'),
            3
          ),
          'pp',
          'percent',
          '>= 80.0% (broad workforce absorption)',
          '>= 80.0% (elastic sectors absorb entrants)',
          '< 78.5% (non-recession structural drop)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2026-11') < 78.5 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2026-11') < 80.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'LNS12300060' AND region_or_segment = 'us_prime_age_25_54_epop' AND period = '2026-11')
        UNION ALL
        SELECT
          'us_unemployment_u3_pct',
          'sector_output_employment',
          'U.S. Aggregate Unemployment Rate (U-3)',
          '2019-12',
          (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2019-12'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2026-11'),
          ROUND(
            (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2019-12'),
            3
          ),
          'pp',
          'percent',
          '< 4.5% (reinstatement keeps frictional U-3)',
          '< 4.5% (demand growth clears displaced workers)',
          '>= 5.5% (structural white-collar spillover)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2026-11') >= 5.5 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2026-11') >= 4.5 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'UNRATE' AND region_or_segment = 'us_aggregate_u3' AND period = '2026-11')
        UNION ALL
        SELECT
          'naics_51_info_employment_k',
          'sector_output_employment',
          'NAICS 51 Information Employment (Thousands)',
          '2022-10',
          (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2026-11'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10'),
            2
          ),
          'pct',
          'thousands',
          '>= -2.0% vs. 2022-10 (new digital roles offset)',
          '>= +5.0% vs. 2022-10 (Labor-Jevons expansion)',
          '<= -15.0% vs. 2022-10 (sustained contraction)',
          CASE
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10'), 2) <= -15.0 THEN 'eq3_collapse_confirmed'
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2022-10'), 2) < -2.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'USINFO' AND region_or_segment = 'naics_51_information' AND period = '2026-11')
        UNION ALL
        SELECT
          'naics_5415_comp_sys_design_k',
          'sector_output_employment',
          'NAICS 5415 Computer Systems Design Employment (Thousands)',
          '2022-10',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2026-11'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10'),
            2
          ),
          'pct',
          'thousands',
          '>= -2.0% vs. 2022-10 (integration/AI ops offset)',
          '>= +5.0% vs. 2022-10 (software Labor-Jevons)',
          '<= -10.0% vs. 2022-10 (coding substitution dominates)',
          CASE
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10'), 2) <= -10.0 THEN 'eq3_collapse_confirmed'
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2022-10'), 2) < -2.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'CES6054150001' AND region_or_segment = 'naics_5415_computer_systems_design' AND period = '2026-11')
        UNION ALL
        SELECT
          'naics_5411_legal_employment_k',
          'sector_output_employment',
          'NAICS 5411 Legal Services Employment (Thousands)',
          '2022-10',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2026-11'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10'),
            2
          ),
          'pct',
          'thousands',
          '>= 0.0% (liability & judgment preserve headcount)',
          '>= +3.0% (lower drafting cost expands caseloads)',
          '<= -3.0% (white-collar contraction spreads)',
          CASE
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10'), 2) <= -3.0 THEN 'eq3_collapse_confirmed'
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2022-10'), 2) < 0.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'CES6054110001' AND region_or_segment = 'naics_5411_legal_services' AND period = '2026-11')
        UNION ALL
        SELECT
          'naics_5416_consulting_employment_k',
          'sector_output_employment',
          'NAICS 5416 Management Consulting Employment (Thousands)',
          '2022-10',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2026-11'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10'),
            2
          ),
          'pct',
          'thousands',
          '>= 0.0% (AI-transformation advisory reinstates)',
          '>= +3.0% (cheaper analysis lifts advisory demand)',
          '<= -3.0% (broad NAICS 54 headcount contraction)',
          CASE
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10'), 2) <= -3.0 THEN 'eq3_collapse_confirmed'
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2022-10'), 2) < 0.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'CES6054160001' AND region_or_segment = 'naics_5416_management_consulting' AND period = '2026-11')
        UNION ALL
        SELECT
          'real_prof_biz_wage_2022_usd',
          'wages_and_apprenticeship',
          'Real Avg Hourly Earnings - Prof. & Business Services (2022 USD)',
          '2022-10',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10'),
          '2026-11',
          (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2026-11'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2026-11') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10'),
            2
          ),
          'pct',
          'real_usd_per_hour_2022',
          '>= 0.0% (productivity lifts real incumbent wages)',
          '>= 0.0% (higher output supports real wages)',
          '<= -2.0% (broad white-collar real wage erosion)',
          CASE
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10'), 2) <= -2.0 THEN 'eq3_collapse_confirmed'
            WHEN ROUND(((SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2026-11') - (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10')) * 100.0 / (SELECT value FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2022-10'), 2) < 0.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'CES6000000003_REAL_2022' AND region_or_segment = 'naics_54_56_prof_biz_services' AND period = '2026-11')
        UNION ALL
        SELECT
          'nyfed_recent_grad_unemp_pct',
          'wages_and_apprenticeship',
          'NY Fed Recent College Graduate (22-27) Unemployment Rate',
          '2019-12',
          (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2019-12'),
          '2026-09',
          (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2026-09'),
          ROUND(
            (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2026-09') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2019-12'),
            3
          ),
          'pp',
          'percent',
          '< 4.0% (entry-level ladder stays intact)',
          '< 4.5% (new junior demand absorbs graduates)',
          '>= 7.5% (severe apprenticeship-cliff rupture)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2026-09') >= 7.5 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2026-09') >= 4.5 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'NYFED_UNEMP_NYU-RG' AND region_or_segment = 'nyfed_recent_graduates_22_27' AND period = '2026-09')
        UNION ALL
        SELECT
          'indeed_software_dev_postings_idx',
          'wages_and_apprenticeship',
          'Indeed Software Development Job Postings (Feb 2020 = 100)',
          '2022-02',
          (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2022-02'),
          '2026-12',
          (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2026-12'),
          ROUND(
            ((SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2026-12') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2022-02')) * 100.0 /
            (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2022-02'),
            2
          ),
          'pct',
          'index_feb2020_100',
          '>= 120.0 (rebound above pre-pandemic flow)',
          '>= 100.0 (Labor-Jevons restores hiring flow)',
          '< 60.0 (structural collapse below 2020 baseline)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2026-12') < 60.0 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2026-12') < 100.0 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'IHLIDXUSTPSOFTDEVE' AND region_or_segment = 'indeed_software_development' AND period = '2026-12')
        UNION ALL
        SELECT
          'cps11b_age20_24_sw_dev_share_pct',
          'wages_and_apprenticeship',
          'BLS CPS 11b Age 20-24 Share - Software Developers (2018-SOC, 2020 Base)',
          '2020',
          (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2020'),
          '2025',
          (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2025'),
          ROUND(
            (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2025') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2020'),
            3
          ),
          'pp',
          'percent',
          '>= 6.0% (junior coding cohort stock intact)',
          '>= 6.5% (junior hiring expands w/ output)',
          '< 4.5% (apprenticeship stock hollowing out)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2025') < 4.5 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2025') < 5.5 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'software_developers' AND period = '2025')
        UNION ALL
        SELECT
          'cps11b_age20_24_csr_share_pct',
          'wages_and_apprenticeship',
          'BLS CPS 11b Age 20-24 Share - Customer Service Reps',
          '2019',
          (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2019'),
          '2025',
          (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2025'),
          ROUND(
            (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2025') -
            (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2019'),
            3
          ),
          'pp',
          'percent',
          '>= 14.5% (entry routine tier preserved)',
          '>= 15.0% (support volume grows > automation)',
          '< 11.0% (steep entry-rung replacement)',
          CASE
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2025') < 11.0 THEN 'eq3_collapse_confirmed'
            WHEN (SELECT value FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2025') < 14.5 THEN 'amber_mixed_or_confounded'
            ELSE 'eq1_eq2_resilient'
          END,
          (SELECT source_id FROM macro_labor_series WHERE series_id = 'BLS_CPS11B_AGE20_24' AND region_or_segment = 'customer_service_representatives' AND period = '2025')
        UNION ALL
        SELECT
          'broad_ict_capex_pct_gdp',
          'capex_demand_coupling',
          'BEA Broad ICT Investment A679 / Nominal GDP (vs. 2000-Q4 Peak)',
          '2000-Q4',
          (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2000-Q4'),
          '2026-Q3',
          (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3'),
          ROUND(
            (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') -
            (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2000-Q4'),
            3
          ),
          'pp',
          'percent_of_gdp',
          '3.5%-4.5% (balanced CapEx matching TFP lift)',
          '>= 5.0% ONLY if end-user AI revenue covers D&A',
          '>= 5.0% w/ sub-breakeven revenue (CapEx overhang)',
          CASE
            WHEN (SELECT ict_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3') >= 5.0 THEN 'compute_jevons_capex_surge'
            ELSE 'eq1_eq2_resilient'
          END,
          'src-fred-bea-nipa-capex-labor-2026'
        UNION ALL
        SELECT
          'hyperscaler_ttm_capex_pct_us_coe',
          'capex_demand_coupling',
          '5-Hyperscaler Annual/True-TTM CapEx as % of U.S. COE (FY22 vs. 2026-Q3)',
          '2022-Q4',
          ROUND((SELECT capex_fy22_usd_b FROM h5_fy22) * 100.0 / (SELECT coe_usd_b FROM coe_22q4), 3),
          '2026-Q3',
          ROUND((SELECT capex_ttm_usd_b FROM h5_ttm) * 100.0 / (SELECT coe_usd_b FROM coe_26q3), 3),
          ROUND(
            ((SELECT capex_ttm_usd_b FROM h5_ttm) * 100.0 / (SELECT coe_usd_b FROM coe_26q3)) -
            ((SELECT capex_fy22_usd_b FROM h5_fy22) * 100.0 / (SELECT coe_usd_b FROM coe_22q4)),
            3
          ),
          'pp',
          'percent_of_us_coe',
          '< 2.5% (organic CapEx easily absorbed by wage bill)',
          '2.5%-4.5% funded by expanding elastic demand',
          '>= 4.0% w/ 6.16%-11.32% COE rev hurdle vs. falling s_L',
          CASE
            WHEN ROUND((SELECT capex_ttm_usd_b FROM h5_ttm) * 100.0 / (SELECT coe_usd_b FROM coe_26q3), 3) >= 4.0 THEN 'compute_jevons_capex_surge'
            ELSE 'eq1_eq2_resilient'
          END,
          'src-fred-bea-nipa-capex-labor-2026'
      )
      SELECT * FROM signals
      ORDER BY panel_dimension ASC, indicator_id ASC
    `
  },
  {
    name: 'v_ecological_ground_truth',
    sql: `
      CREATE VIEW v_ecological_ground_truth AS
      SELECT
        r.study_id,
        r.title,
        r.study_type,
        COALESCE(
          r.domain_pillar,
          CASE WHEN r.study_id LIKE 'study-metr-%' THEN 'developer_software' ELSE NULL END
        ) AS domain_pillar,
        COALESCE(
          r.study_design,
          CASE
            WHEN r.study_id = 'study-metr-nov-2026-fixed-research-task-pilot' THEN 'rct_lab_controlled'
            WHEN r.study_id LIKE 'study-metr-%' THEN 'rct_field_experiment'
            ELSE NULL
          END
        ) AS study_design,
        COALESCE(
          r.novelty_tier,
          CASE WHEN r.study_id LIKE 'study-metr-%' THEN 'not_applicable' ELSE NULL END
        ) AS novelty_tier,
        COALESCE(
          r.control_baseline,
          CASE
            WHEN r.study_id = 'study-metr-nov-2026-fixed-research-task-pilot' THEN 'prior_model_generation'
            WHEN r.study_id LIKE 'study-metr-%' THEN 'human_standard_tools'
            ELSE NULL
          END
        ) AS control_baseline,
        COALESCE(
          r.physical_or_clinical_verified,
          CASE WHEN r.study_id LIKE 'study-metr-%' THEN 'not_applicable' ELSE NULL END
        ) AS physical_or_clinical_verified,
        r.outcome_metric,
        r.tool_or_model_evaluated,
        COALESCE(
          r.evidence_tier,
          CASE WHEN r.study_id LIKE 'study-metr-%' THEN 'E1_DISCLOSED_EXACT' ELSE NULL END
        ) AS evidence_tier,
        r.field_id,
        f.name AS field_name,
        f.formalization_score_1_5,
        f.rlvr_verifiability_score_1_5,
        f.wet_lab_physical_dependency_1_5,
        r.sample_size_n,
        r.measured_effect_pct,
        r.perceived_effect_pct,
        CASE
          WHEN r.perceived_effect_pct IS NOT NULL AND r.measured_effect_pct IS NOT NULL
          THEN ROUND(r.perceived_effect_pct - r.measured_effect_pct, 2)
          ELSE NULL
        END AS perception_reality_gap_pp,
        r.ci_low,
        r.ci_high,
        CASE
          WHEN r.ci_low IS NOT NULL AND r.ci_high IS NOT NULL
          THEN CASE WHEN r.ci_low <= 0 AND r.ci_high >= 0 THEN 1 ELSE 0 END
          ELSE NULL
        END AS ci_crosses_zero,
        r.published_at,
        r.source_id,
        s.source_kind,
        s.authors_or_org,
        s.canonical_url,
        s.storage_mode,
        s.content_sha256,
        r.caveats
      FROM real_world_rcts r
      JOIN fields f ON f.id = r.field_id
      JOIN sources s ON s.source_id = r.source_id
      ORDER BY domain_pillar ASC, r.published_at DESC, r.study_id ASC
    `
  },
  {
    name: 'v_claim_audits',
    sql: `
      CREATE VIEW v_claim_audits AS
      SELECT
        c.claim_id,
        c.issuer_org_id,
        o.name AS issuer_org_name,
        c.issuer_role,
        c.published_at,
        c.claim_type,
        COALESCE(
          c.audit_dimension,
          CASE WHEN c.claim_id = 'claim-tesla-optimus-20k-week' THEN 'timeline_forecast_accuracy' ELSE NULL END
        ) AS audit_dimension,
        c.claim_summary,
        c.target_date,
        c.self_reported_value,
        c.independent_value,
        c.hype_delta,
        COALESCE(
          c.metric_unit,
          CASE WHEN c.claim_id = 'claim-tesla-optimus-20k-week' THEN 'units_per_year' ELSE NULL END
        ) AS metric_unit,
        CASE
          WHEN c.self_reported_value IS NOT NULL AND c.independent_value IS NOT NULL AND c.independent_value != 0
          THEN ROUND(c.self_reported_value / c.independent_value, 4)
          ELSE NULL
        END AS computed_ratio_self_to_ind,
        c.verification_status,
        CASE
          WHEN c.verification_status IN ('verified', 'partially_verified', 'inflated_or_cherrypicked', 'falsified')
          THEN 1
          ELSE 0
        END AS is_resolved,
        COALESCE(
          c.evidence_tier,
          CASE WHEN c.claim_id = 'claim-tesla-optimus-20k-week' THEN 'E2_DISCLOSED_QUALITATIVE' ELSE NULL END
        ) AS evidence_tier,
        c.resolution_evaluated_at,
        c.linked_model_id,
        c.linked_benchmark_id,
        b.name AS benchmark_name,
        c.source_id,
        ps.canonical_url AS primary_source_url,
        ps.content_sha256 AS primary_source_sha256,
        c.independent_source_id,
        isrc.canonical_url AS independent_source_url,
        isrc.content_sha256 AS independent_source_sha256,
        c.methodology_caveats,
        c.counter_evidence_summary
      FROM claim_audits c
      JOIN orgs o ON o.id = c.issuer_org_id
      JOIN sources ps ON ps.source_id = c.source_id
      LEFT JOIN sources isrc ON isrc.source_id = c.independent_source_id
      LEFT JOIN benchmarks b ON b.id = c.linked_benchmark_id
      ORDER BY c.issuer_org_id ASC, c.published_at DESC, c.claim_id ASC
    `
  },
  {
    name: 'v_security_threat_audits',
    sql: `
      CREATE VIEW v_security_threat_audits AS
      SELECT
        sa.audit_id,
        sa.security_domain,
        sa.asymmetry_role,
        sa.evaluator_name,
        sa.evaluator_org_id,
        o.name AS evaluator_org_name,
        sa.target_system,
        sa.target_model_id,
        sa.evaluated_at,
        sa.eval_framework,
        sa.threat_vector_summary,
        sa.empirical_metric_name,
        sa.empirical_metric_value,
        sa.empirical_metric_unit,
        sa.baseline_metric_value,
        sa.baseline_metric_unit,
        CASE
          WHEN sa.empirical_metric_value IS NOT NULL
           AND sa.baseline_metric_value IS NOT NULL
           AND sa.baseline_metric_value != 0
           AND sa.empirical_metric_unit IS NOT NULL
           AND sa.empirical_metric_unit = sa.baseline_metric_unit
          THEN ROUND(sa.empirical_metric_value / sa.baseline_metric_value, 4)
          ELSE NULL
        END AS computed_ratio_to_baseline,
        CASE
          WHEN sa.empirical_metric_value IS NOT NULL
           AND sa.baseline_metric_value IS NOT NULL
           AND sa.empirical_metric_unit IS NOT NULL
           AND sa.empirical_metric_unit = sa.baseline_metric_unit
          THEN ROUND(sa.empirical_metric_value - sa.baseline_metric_value, 4)
          ELSE NULL
        END AS computed_delta_vs_baseline,
        sa.baseline_comparison_notes,
        sa.defensive_countermeasure_maturity,
        sa.real_world_incident_confirmed,
        sa.evidence_tier,
        sa.regulatory_capture_or_hype_notes,
        sa.counter_evidence_summary,
        sa.linked_blocker_ids,
        sa.source_id,
        ps.canonical_url AS primary_source_url,
        ps.content_sha256 AS primary_source_sha256,
        sa.independent_source_id,
        isrc.canonical_url AS independent_source_url,
        isrc.content_sha256 AS independent_source_sha256
      FROM security_audits sa
      LEFT JOIN orgs o ON o.id = sa.evaluator_org_id
      JOIN sources ps ON ps.source_id = sa.source_id
      LEFT JOIN sources isrc ON isrc.source_id = sa.independent_source_id
      ORDER BY sa.security_domain ASC, sa.asymmetry_role ASC, sa.evaluated_at DESC, sa.audit_id ASC
    `
  },
  {
    name: 'v_forecast_scorecard',
    sql: `
      CREATE VIEW v_forecast_scorecard AS
      SELECT
        f.forecast_id,
        f.question_cluster_id,
        f.forecaster_type,
        f.forecast_domain,
        f.horizon_bucket,
        f.question_text,
        f.resolution_metric_id,
        f.resolution_threshold,
        f.resolution_date,
        f.registered_at,
        f.git_commit_or_doi_anchor,
        f.probability_0_to_1,
        f.probability_low_0_to_1,
        f.probability_high_0_to_1,
        CASE
          WHEN f.probability_low_0_to_1 IS NOT NULL AND f.probability_high_0_to_1 IS NOT NULL
          THEN ROUND(f.probability_high_0_to_1 - f.probability_low_0_to_1, 4)
          ELSE NULL
        END AS uncertainty_band_width,
        f.outcome_resolved,
        CASE WHEN f.forecaster_type = 'ai_research_preregistered' THEN 1 ELSE 0 END AS is_preregistered,
        CASE WHEN f.outcome_resolved IS NOT NULL THEN 1 ELSE 0 END AS is_resolved,
        f.brier_score,
        CASE
          WHEN f.outcome_resolved IS NOT NULL
          THEN ROUND(
            (f.probability_0_to_1 - f.outcome_resolved) * (f.probability_0_to_1 - f.outcome_resolved),
            6
          )
          ELSE NULL
        END AS computed_brier_score,
        f.log_loss,
        CASE
          WHEN f.outcome_resolved IS NOT NULL
          THEN ROUND(
            -(
              f.outcome_resolved * LN(MIN(0.999999, MAX(0.000001, f.probability_0_to_1)))
              + (1 - f.outcome_resolved) * LN(1 - MIN(0.999999, MAX(0.000001, f.probability_0_to_1)))
            ),
            6
          )
          ELSE NULL
        END AS computed_log_loss,
        f.evidence_tier,
        f.issuer_org_id,
        o.name AS issuer_org_name,
        f.source_id,
        s.canonical_url AS source_url,
        s.content_sha256 AS source_sha256,
        f.linked_regime_ids,
        f.linked_blocker_ids,
        f.resolution_criteria_summary,
        f.rationale_and_anchor_summary,
        f.counter_evidence_summary
      FROM forecasts f
      LEFT JOIN orgs o ON o.id = f.issuer_org_id
      LEFT JOIN sources s ON s.source_id = f.source_id
      ORDER BY f.forecast_domain ASC, f.horizon_bucket ASC, f.question_cluster_id ASC, f.forecaster_type ASC, f.forecast_id ASC
    `
  },
  {
    name: 'v_robotics_deployments_panel',
    sql: `
      CREATE VIEW v_robotics_deployments_panel AS
      SELECT
        rd.record_id,
        rd.period,
        rd.robot_category,
        rd.tracker_methodology,
        rd.observation_kind,
        rd.country_iso2,
        rd.sector,
        rd.linked_org_id,
        o.name AS linked_org_name,
        rd.annual_installations_units,
        rd.operational_stock_units,
        rd.robot_density_per_10k_workers,
        rd.market_share_pct,
        rd.linked_headcount_units,
        CASE
          WHEN rd.operational_stock_units IS NOT NULL AND rd.linked_headcount_units IS NOT NULL AND rd.linked_headcount_units > 0
          THEN ROUND((rd.operational_stock_units * 10000.0) / rd.linked_headcount_units, 1)
          ELSE NULL
        END AS robots_per_10k_headcount_check,
        rd.methodology_break_flag,
        rd.notes,
        rd.source_id,
        s.title AS source_title,
        s.published_at AS source_published_at,
        s.canonical_url AS source_url,
        s.content_sha256 AS source_sha256
      FROM robotics_deployments rd
      LEFT JOIN orgs o ON o.id = rd.linked_org_id
      JOIN sources s ON s.source_id = rd.source_id
      ORDER BY
        rd.period ASC,
        rd.robot_category ASC,
        rd.tracker_methodology ASC,
        rd.country_iso2 ASC,
        rd.sector ASC,
        rd.linked_org_id ASC,
        rd.record_id ASC
    `
  },
  {
    name: 'v_embodied_vla_landscape',
    sql: `
      CREATE VIEW v_embodied_vla_landscape AS
      SELECT
        em.id,
        em.org_id,
        o.name AS org_name,
        o.country_iso2 AS org_country_iso2,
        em.name,
        em.release_date,
        em.architecture_type,
        em.action_head_type,
        em.target_embodiment_scope,
        em.openness_level,
        em.param_count_billions,
        em.real_world_teleop_hours_est,
        em.sim_hours_est,
        CASE
          WHEN em.real_world_teleop_hours_est IS NOT NULL AND em.real_world_teleop_hours_est > 0 AND em.sim_hours_est IS NOT NULL
          THEN ROUND(CAST(em.sim_hours_est AS REAL) / em.real_world_teleop_hours_est, 2)
          ELSE NULL
        END AS sim_to_real_hours_ratio,
        em.semantic_loop_frequency_hz,
        em.control_frequency_hz,
        CASE
          WHEN em.semantic_loop_frequency_hz IS NOT NULL AND em.semantic_loop_frequency_hz > 0 AND em.control_frequency_hz IS NOT NULL
          THEN ROUND(CAST(em.control_frequency_hz AS REAL) / em.semantic_loop_frequency_hz, 2)
          ELSE NULL
        END AS motor_to_semantic_freq_ratio,
        em.human_intervention_rate_pct,
        em.human_intervention_notes,
        em.data_scale_evidence_tier,
        em.sim_engine_or_dataset_notes,
        em.zero_shot_eval_notes,
        em.linked_platform_ids,
        em.secondary_source_ids,
        em.source_id,
        s.title AS source_title,
        s.published_at AS source_published_at,
        s.canonical_url AS source_url,
        s.content_sha256 AS source_sha256
      FROM embodied_models em
      JOIN orgs o ON o.id = em.org_id
      JOIN sources s ON s.source_id = em.source_id
      ORDER BY em.release_date ASC, em.id ASC
    `
  },
  {
    name: 'v_robotics_oem_scaling_audit',
    sql: `
      CREATE VIEW v_robotics_oem_scaling_audit AS
      WITH claim_agg AS (
        SELECT
          issuer_org_id,
          COUNT(*) AS claim_count,
          SUM(CASE WHEN verification_status IN ('verified', 'partially_verified', 'inflated_or_cherrypicked', 'falsified') THEN 1 ELSE 0 END) AS resolved_claim_count,
          SUM(CASE WHEN verification_status = 'verified' THEN 1 ELSE 0 END) AS verified_claim_count,
          SUM(CASE WHEN verification_status IN ('inflated_or_cherrypicked', 'falsified') THEN 1 ELSE 0 END) AS falsified_or_inflated_count,
          SUM(CASE WHEN verification_status = 'pending' THEN 1 ELSE 0 END) AS pending_claim_count
        FROM claim_audits
        GROUP BY issuer_org_id
      ),
      vla_agg AS (
        SELECT
          jp.value AS platform_id,
          COUNT(DISTINCT em.id) AS embodied_model_count
        FROM embodied_models em,
             json_each(COALESCE(em.linked_platform_ids, '[]')) jp
        GROUP BY jp.value
      )
      SELECT
        rp.id,
        rp.org_id,
        o.name AS org_name,
        o.country_iso2 AS org_country,
        rp.name,
        rp.form_factor,
        rp.status,
        rp.payload_kg,
        rp.dof_total,
        rp.hand_dof_per_hand,
        rp.battery_runtime_hours,
        rp.est_bom_usd,
        rp.target_asp_usd,
        rp.claimed_annual_production_units,
        rp.verified_annual_shipments_units,
        rp.verified_shipments_period,
        CASE
          WHEN rp.claimed_annual_production_units IS NOT NULL AND rp.verified_annual_shipments_units > 0
          THEN ROUND(CAST(rp.claimed_annual_production_units AS REAL) / rp.verified_annual_shipments_units, 1)
          ELSE NULL
        END AS claimed_to_verified_ratio,
        COALESCE(ca.claim_count, 0) AS claim_count,
        COALESCE(ca.resolved_claim_count, 0) AS resolved_claim_count,
        COALESCE(ca.verified_claim_count, 0) AS verified_claim_count,
        COALESCE(ca.falsified_or_inflated_count, 0) AS falsified_or_inflated_count,
        COALESCE(ca.pending_claim_count, 0) AS pending_claim_count,
        COALESCE(va.embodied_model_count, 0) AS embodied_model_count,
        json_array_length(COALESCE(rp.source_ids, '[]')) AS source_count,
        rp.embodied_ai_stack
      FROM robot_platforms rp
      LEFT JOIN orgs o ON o.id = rp.org_id
      LEFT JOIN claim_agg ca ON ca.issuer_org_id = rp.org_id
      LEFT JOIN vla_agg va ON va.platform_id = rp.id
      ORDER BY rp.form_factor ASC, rp.claimed_annual_production_units DESC, rp.id ASC
    `
  },
  {
    name: 'v_comparative_labor_and_robot_density',
    sql: `
      CREATE VIEW v_comparative_labor_and_robot_density AS
      WITH countries(country_iso2) AS (
        VALUES ('US'), ('CN'), ('EU'), ('DE'), ('JP'), ('KR')
      ),
      years(period) AS (
        VALUES ('2015'), ('2016'), ('2017'), ('2018'), ('2019'), ('2020'),
               ('2021'), ('2022'), ('2023'), ('2024'), ('2025'), ('2026')
      ),
      spine AS (
        SELECT c.country_iso2, y.period
        FROM countries c
        CROSS JOIN years y
      ),
      labor_annual AS (
        SELECT
          country_iso2,
          series_id,
          metric_name,
          SUBSTR(period, 1, 4) AS yr,
          COALESCE(
            AVG(CASE WHEN period_granularity = 'annual' THEN value END),
            AVG(value)
          ) AS val
        FROM macro_labor_series
        WHERE country_iso2 IN ('US', 'CN', 'EU', 'DE', 'JP', 'KR')
          AND SUBSTR(period, 1, 4) BETWEEN '2015' AND '2026'
        GROUP BY country_iso2, series_id, metric_name, SUBSTR(period, 1, 4)
      ),
      rob_agg AS (
        SELECT
          country_iso2,
          period,
          COALESCE(
            MAX(CASE WHEN observation_kind = 'actual_final' THEN robot_density_per_10k_workers END),
            MAX(CASE WHEN observation_kind = 'actual_preliminary' THEN robot_density_per_10k_workers END)
          ) AS ifr_robot_density_per_10k,
          CASE
            WHEN MAX(CASE WHEN observation_kind = 'actual_final' AND robot_density_per_10k_workers IS NOT NULL THEN 1 ELSE 0 END) = 1
              THEN 'actual_final'
            WHEN MAX(CASE WHEN observation_kind = 'actual_preliminary' AND robot_density_per_10k_workers IS NOT NULL THEN 1 ELSE 0 END) = 1
              THEN 'actual_preliminary'
            ELSE NULL
          END AS ifr_observation_kind,
          MAX(CASE WHEN robot_density_per_10k_workers IS NOT NULL THEN methodology_break_flag ELSE 0 END) AS ifr_methodology_break_flag,
          COALESCE(
            MAX(CASE WHEN observation_kind = 'actual_final' THEN annual_installations_units END),
            MAX(CASE WHEN observation_kind = 'actual_preliminary' THEN annual_installations_units END)
          ) AS ifr_annual_installations_units
        FROM robotics_deployments
        WHERE sector = 'all_industries'
          AND robot_category = 'industrial_all'
          AND country_iso2 IN ('US', 'CN', 'EU', 'DE', 'JP', 'KR')
        GROUP BY country_iso2, period
      )
      SELECT
        sp.country_iso2,
        sp.period,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'UNRATE' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_UNE_RT_M_TOTAL' AND yr = sp.period)
            WHEN 'DE' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_UNE_RT_M_TOTAL' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'LRHUTTTTDEM156S' AND yr = sp.period)
            )
            WHEN 'JP' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'LRHUTTTTJPM156S' AND yr = sp.period)
            WHEN 'KR' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'LRHUTTTTKRM156S' AND yr = sp.period)
            WHEN 'CN' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'ILO_NAT_UNE_DEAP_YGE15' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'WB_NAT_SL_UEM_TOTL_NE' AND yr = sp.period)
            )
          END,
          2
        ) AS u3_national_pct,
        ROUND(
          (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_MODEL_UNE_2EAP_YGE15' AND yr = sp.period),
          2
        ) AS u3_ilo_modelled_pct,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'OECD_IALFS_UNE_M_Y15T24' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'ILO_NAT_UNE_DEAP_Y15_24' AND yr = sp.period)
            )
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_UNE_RT_M_LT25' AND yr = sp.period)
            WHEN 'DE' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_UNE_RT_M_LT25' AND yr = sp.period)
            WHEN 'JP' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'OECD_IALFS_UNE_M_Y15T24' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'ILO_NAT_UNE_DEAP_Y15_24' AND yr = sp.period)
            )
            WHEN 'KR' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'OECD_IALFS_UNE_M_Y15T24' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_NAT_UNE_DEAP_Y15_24' AND yr = sp.period)
            )
            WHEN 'CN' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'ILO_NAT_UNE_DEAP_Y15_24' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'WB_NAT_SL_UEM_1524_NE' AND yr = sp.period)
            )
          END,
          2
        ) AS youth_unemp_national_pct,
        ROUND(
          COALESCE(
            (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_MODEL_UNE_2EAP_Y15_24' AND yr = sp.period),
            (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'WB_ILO_SL_UEM_1524' AND yr = sp.period)
          ),
          2
        ) AS youth_unemp_ilo_modelled_pct,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'U6RATE' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LFSI_SLA_Q_SLACK' AND yr = sp.period)
            WHEN 'DE' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LFSI_SLA_Q_SLACK' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'ILO_NAT_LUU_XLU4_YGE15' AND yr = sp.period)
            )
            WHEN 'KR' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_NAT_LUU_XLU3_YGE15' AND yr = sp.period)
            ELSE NULL
          END,
          2
        ) AS broad_slack_u6_or_lu4_pct,
        CASE sp.country_iso2
          WHEN 'US' THEN 'BLS U-6 (% labor force + marginal)'
          WHEN 'EU' THEN 'Eurostat SLACK (% extended labor force 15-74; not BLS U-6)'
          WHEN 'DE' THEN 'Eurostat SLACK (% extended labor force 15-74; not BLS U-6)'
          WHEN 'KR' THEN 'ILOSTAT national LU3 (unemp + potential LF; narrower than U-6/LU4)'
          WHEN 'JP' THEN 'No national U-6/LU4 reported (see lu2_ilo_modelled_pct)'
          WHEN 'CN' THEN 'No national U-6/LU4 reported (see lu2_ilo_modelled_pct)'
        END AS broad_slack_metric_note,
        ROUND(
          (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_MODEL_LUU_2LU2' AND yr = sp.period),
          2
        ) AS lu2_ilo_modelled_pct,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'LNS12300060' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LFSI_EMP_Q_25_54' AND yr = sp.period)
            WHEN 'DE' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LFSI_EMP_Q_25_54' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'ILO_NAT_EMP_DWAP_25_54' AND yr = sp.period)
            )
            WHEN 'JP' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'LREM25TTJPM156S' AND yr = sp.period)
            WHEN 'KR' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'LREM25TTKRM156S' AND yr = sp.period)
            WHEN 'CN' THEN NULL
          END,
          2
        ) AS prime_age_epop_25_54_pct,
        ROUND(
          CASE WHEN sp.country_iso2 = 'CN'
            THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'ILO_MODEL_EMP_2WAP_YGE25' AND yr = sp.period)
            ELSE NULL
          END,
          2
        ) AS cn_epop_25plus_ilo_modelled_pct,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'MANEMP' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LFSQ_EGAN2_C' AND yr = sp.period)
            WHEN 'DE' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LFSQ_EGAN2_C' AND yr = sp.period)
            WHEN 'JP' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'ILO_NAT_EMP_TEMP_ISIC4_C' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_C' AND yr = sp.period)
            )
            WHEN 'KR' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_NAT_EMP_TEMP_ISIC4_C' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_C' AND yr = sp.period)
            )
            WHEN 'CN' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_C' AND yr = sp.period)
          END,
          1
        ) AS manufacturing_emp_k,
        CASE
          WHEN sp.country_iso2 = 'CN' THEN 1
          WHEN sp.country_iso2 IN ('JP', 'KR')
            AND (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_NAT_EMP_TEMP_ISIC4_C' AND yr = sp.period) IS NULL
            AND (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_C' AND yr = sp.period) IS NOT NULL
            THEN 1
          ELSE 0
        END AS manufacturing_emp_is_modelled,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'CES4349300001' AND yr = sp.period)
            WHEN 'EU' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LFSQ_EGAN22D_H52' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LFSQ_EGAN2_H' AND yr = sp.period)
            )
            WHEN 'DE' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LFSQ_EGAN22D_H52' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LFSQ_EGAN2_H' AND yr = sp.period)
            )
            WHEN 'JP' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'ILO_NAT_EMP_TEMP_ISIC4_H' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'JP' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_H' AND yr = sp.period)
            )
            WHEN 'KR' THEN COALESCE(
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_NAT_EMP_TEMP_ISIC4_H' AND yr = sp.period),
              (SELECT val FROM labor_annual WHERE country_iso2 = 'KR' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_H' AND yr = sp.period)
            )
            WHEN 'CN' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'CN' AND series_id = 'ILO_MODEL_EMP_2EMP_ISIC4_H' AND yr = sp.period)
          END,
          1
        ) AS warehousing_or_transport_emp_k,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'CES3000000003' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LC_LCI_LEV_C_USD' AND yr = sp.period)
            WHEN 'DE' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LC_LCI_LEV_C_USD' AND yr = sp.period)
            ELSE (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'ILO_NAT_EAR_EMTA_C_USD' AND yr = sp.period)
          END,
          2
        ) AS mfg_wage_usd_hr_or_mo,
        CASE sp.country_iso2
          WHEN 'US' THEN 'usd_per_hour'
          WHEN 'EU' THEN 'usd_per_hour_total_labor_cost'
          WHEN 'DE' THEN 'usd_per_hour_total_labor_cost'
          ELSE 'usd_per_month'
        END AS mfg_wage_unit,
        ROUND(
          CASE sp.country_iso2
            WHEN 'US' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'US' AND series_id = 'CES4349300003' AND yr = sp.period)
            WHEN 'EU' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'EU' AND series_id = 'EUROSTAT_LC_LCI_LEV_H_USD' AND yr = sp.period)
            WHEN 'DE' THEN (SELECT val FROM labor_annual WHERE country_iso2 = 'DE' AND series_id = 'EUROSTAT_LC_LCI_LEV_H_USD' AND yr = sp.period)
            ELSE NULL
          END,
          2
        ) AS warehousing_wage_usd_hr,
        ROUND(
          (SELECT val FROM labor_annual WHERE country_iso2 = sp.country_iso2 AND series_id = 'OECD_AV_AN_WAGE_USD_PPP' AND yr = sp.period),
          0
        ) AS avg_annual_wage_usd_ppp,
        ra.ifr_robot_density_per_10k,
        ra.ifr_observation_kind,
        COALESCE(ra.ifr_methodology_break_flag, 0) AS ifr_methodology_break_flag,
        ra.ifr_annual_installations_units
      FROM spine sp
      LEFT JOIN rob_agg ra ON ra.country_iso2 = sp.country_iso2 AND ra.period = sp.period
      ORDER BY sp.country_iso2 ASC, sp.period ASC
    `
  },
  {
    name: 'v_occupation_exposure_panel',
    sql: `
      CREATE VIEW v_occupation_exposure_panel AS
      SELECT
        oe.occ_id,
        oe.soc_or_isco_code,
        oe.title,
        oe.sector_group,
        oe.country_iso2,
        oe.employment_thousands,
        ROUND(SUM(oe.employment_thousands) OVER (PARTITION BY oe.sector_group), 3) AS sector_total_emp_k,
        ROUND(
          oe.employment_thousands * 100.0 / NULLIF(SUM(oe.employment_thousands) OVER (PARTITION BY oe.sector_group), 0),
          2
        ) AS sector_emp_share_pct,
        oe.median_annual_wage_usd,
        oe.median_hourly_wage_usd,
        oe.annual_wage_p10_usd,
        oe.annual_wage_p90_usd,
        ROUND(
          SUM(CASE WHEN oe.median_annual_wage_usd IS NOT NULL THEN oe.employment_thousands * oe.median_annual_wage_usd ELSE 0 END)
            OVER (PARTITION BY oe.sector_group) /
          NULLIF(
            SUM(CASE WHEN oe.median_annual_wage_usd IS NOT NULL THEN oe.employment_thousands ELSE 0 END)
              OVER (PARTITION BY oe.sector_group),
            0
          ),
          0
        ) AS sector_wtd_median_wage_usd,
        oe.cognitive_automation_exposure_0_1,
        ROUND(
          SUM(oe.employment_thousands * oe.cognitive_automation_exposure_0_1) OVER (PARTITION BY oe.sector_group) /
          NULLIF(SUM(oe.employment_thousands) OVER (PARTITION BY oe.sector_group), 0),
          4
        ) AS sector_wtd_cog_exposure,
        oe.eloundou_gpt4_beta_0_1,
        oe.felten_aioe_score,
        oe.physical_repetitive_exposure_0_1,
        ROUND(
          SUM(oe.employment_thousands * oe.physical_repetitive_exposure_0_1) OVER (PARTITION BY oe.sector_group) /
          NULLIF(SUM(oe.employment_thousands) OVER (PARTITION BY oe.sector_group), 0),
          4
        ) AS sector_wtd_phys_exposure,
        oe.moravec_dexterity_barrier_1_5,
        ROUND(
          SUM(oe.employment_thousands * oe.moravec_dexterity_barrier_1_5) OVER (PARTITION BY oe.sector_group) /
          NULLIF(SUM(oe.employment_thousands) OVER (PARTITION BY oe.sector_group), 0),
          2
        ) AS sector_wtd_moravec_barrier,
        oe.onet_dexterity_im_1_5,
        oe.onet_unstructured_env_cx_1_5,
        oe.onet_physical_proximity_cx_1_5,
        oe.onet_routine_motion_cx_1_5,
        oe.onet_physical_handling_im_1_5,
        oe.onet_indoors_controlled_cx_1_5,
        oe.robot_fte_breakeven_capex_usd,
        oe.employer_benefit_multiplier,
        oe.fully_loaded_annual_wage_usd,
        oe.robot_fte_annual_tco_mid_usd,
        oe.tco_wage_ratio_2030_mid,
        oe.replacement_rate_2030_low_pct,
        oe.replacement_rate_2030_mid_pct,
        oe.replacement_rate_2030_high_pct,
        oe.replacement_rate_2035_low_pct,
        oe.replacement_rate_2035_mid_pct,
        oe.replacement_rate_2035_high_pct,
        oe.replacement_rate_2040_low_pct,
        oe.replacement_rate_2040_mid_pct,
        oe.replacement_rate_2040_high_pct,
        oe.tco_model_evidence_tier,
        oe.tco_model_source_ids,
        oe.tco_model_notes,
        oe.onet_soc_codes,
        oe.onet_version,
        oe.oews_period,
        oe.notes,
        oe.source_id,
        oe.secondary_source_ids,
        ps.title AS source_title,
        ps.canonical_url AS source_url
      FROM occupation_exposure oe
      JOIN sources ps ON ps.source_id = oe.source_id
      ORDER BY oe.sector_group ASC, oe.employment_thousands DESC, oe.occ_id ASC
    `
  },
  {
    name: 'v_robotics_causal_econometrics',
    sql: `
      CREATE VIEW v_robotics_causal_econometrics AS
      SELECT
        r.study_id,
        r.title,
        r.study_type,
        r.study_design,
        r.domain_pillar,
        r.control_baseline,
        r.evidence_tier,
        r.country_or_region,
        r.institutional_regime,
        r.analysis_unit_level,
        r.identification_strategy,
        r.sample_period,
        r.employment_effect_direction,
        r.wage_effect_summary,
        r.field_id,
        f.name AS field_name,
        r.sample_size_n,
        r.measured_effect_pct,
        r.ci_low,
        r.ci_high,
        r.outcome_metric,
        r.tool_or_model_evaluated,
        r.published_at,
        r.source_id,
        r.secondary_source_ids,
        s.source_kind,
        s.authors_or_org,
        s.canonical_url,
        s.license_spdx,
        s.storage_mode,
        s.content_sha256,
        s.citation_count,
        s.citation_velocity_per_yr,
        r.caveats
      FROM real_world_rcts r
      JOIN fields f ON f.id = r.field_id
      JOIN sources s ON s.source_id = r.source_id
      WHERE r.domain_pillar = 'physical_robotics'
      ORDER BY r.institutional_regime ASC, r.analysis_unit_level ASC, r.published_at DESC, r.study_id ASC
    `
  },
  {
    name: 'v_robotics_tco_replacement_curves',
    sql: `
      CREATE VIEW v_robotics_tco_replacement_curves AS
      SELECT
        oe.sector_group,
        COUNT(*) AS soc_count,
        ROUND(SUM(oe.employment_thousands), 3) AS sector_emp_k,
        ROUND(SUM(oe.employment_thousands * oe.median_annual_wage_usd) / NULLIF(SUM(oe.employment_thousands), 0), 0) AS wtd_base_annual_wage_usd,
        ROUND(SUM(oe.employment_thousands * oe.employer_benefit_multiplier) / NULLIF(SUM(oe.employment_thousands), 0), 4) AS wtd_benefit_multiplier,
        ROUND(SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd) / NULLIF(SUM(oe.employment_thousands), 0), 0) AS wtd_loaded_annual_wage_usd,
        ROUND(SUM(oe.employment_thousands * oe.robot_fte_breakeven_capex_usd) / NULLIF(SUM(oe.employment_thousands), 0), 0) AS wtd_breakeven_capex_usd,
        ROUND(SUM(oe.employment_thousands * oe.robot_fte_annual_tco_mid_usd) / NULLIF(SUM(oe.employment_thousands), 0), 0) AS wtd_robot_fte_tco_mid_usd,
        ROUND(SUM(oe.employment_thousands * oe.tco_wage_ratio_2030_mid) / NULLIF(SUM(oe.employment_thousands), 0), 4) AS wtd_tco_wage_ratio_2030_mid,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_low_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2030_low_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_mid_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2030_mid_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_high_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2030_high_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2035_low_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2035_low_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2035_mid_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2035_mid_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2035_high_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2035_high_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2040_low_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2040_low_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2040_mid_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2040_mid_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2040_high_pct) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_rep_2040_high_pct,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_low_pct / 100.0), 2) AS implied_displaced_2030_low_k,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_mid_pct / 100.0), 2) AS implied_displaced_2030_mid_k,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2030_high_pct / 100.0), 2) AS implied_displaced_2030_high_k,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2035_mid_pct / 100.0), 2) AS implied_displaced_2035_mid_k,
        ROUND(SUM(oe.employment_thousands * oe.replacement_rate_2040_mid_pct / 100.0), 2) AS implied_displaced_2040_mid_k,
        ROUND(SUM(oe.employment_thousands * oe.physical_repetitive_exposure_0_1) / NULLIF(SUM(oe.employment_thousands), 0), 4) AS wtd_phys_exposure,
        ROUND(SUM(oe.employment_thousands * oe.moravec_dexterity_barrier_1_5) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_moravec_barrier,
        MAX(oe.tco_model_evidence_tier) AS tco_model_evidence_tier
      FROM occupation_exposure oe
      GROUP BY oe.sector_group
      ORDER BY wtd_rep_2035_mid_pct DESC, oe.sector_group ASC
    `
  },
  {
    name: 'v_dual_front_exposure_summary',
    sql: `
      CREATE VIEW v_dual_front_exposure_summary AS
      SELECT
        oe.sector_group,
        COUNT(*) AS soc_count,
        ROUND(SUM(oe.employment_thousands), 3) AS sector_emp_k,
        ROUND(SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd) / 1e6, 2) AS loaded_wage_bill_usd_b,
        ROUND(
          100.0 * (SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd) / 1e6) /
            (SELECT coe_usd_b FROM v_macro_capex_and_labor_share
             WHERE period = (SELECT MAX(period) FROM v_macro_capex_and_labor_share WHERE coe_usd_b IS NOT NULL)),
          3
        ) AS pct_of_us_coe_2026q3,
        ROUND(SUM(oe.employment_thousands * oe.cognitive_automation_exposure_0_1) / NULLIF(SUM(oe.employment_thousands), 0), 4) AS wtd_cognitive_exposure,
        ROUND(SUM(oe.employment_thousands * oe.eloundou_gpt4_beta_0_1) / NULLIF(SUM(CASE WHEN oe.eloundou_gpt4_beta_0_1 IS NOT NULL THEN oe.employment_thousands ELSE 0 END), 0), 4) AS wtd_eloundou_beta,
        ROUND(SUM(oe.employment_thousands * oe.physical_repetitive_exposure_0_1) / NULLIF(SUM(oe.employment_thousands), 0), 4) AS wtd_physical_exposure,
        ROUND(SUM(oe.employment_thousands * oe.moravec_dexterity_barrier_1_5) / NULLIF(SUM(oe.employment_thousands), 0), 2) AS wtd_moravec_barrier,
        SUM(CASE WHEN oe.cognitive_automation_exposure_0_1 >= 0.30 AND oe.physical_repetitive_exposure_0_1 >= 0.25 THEN 1 ELSE 0 END) AS dual_exposed_soc_count,
        ROUND(SUM(CASE WHEN oe.cognitive_automation_exposure_0_1 >= 0.30 AND oe.physical_repetitive_exposure_0_1 >= 0.25 THEN oe.employment_thousands ELSE 0 END), 3) AS dual_exposed_emp_k,
        ROUND(SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd * oe.replacement_rate_2030_mid_pct / 1e8), 2) AS gross_phys_displaced_wb_2030_mid_usd_b,
        ROUND(SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd * oe.replacement_rate_2035_mid_pct / 1e8), 2) AS gross_phys_displaced_wb_2035_mid_usd_b,
        ROUND(SUM(oe.employment_thousands * oe.fully_loaded_annual_wage_usd * oe.replacement_rate_2040_mid_pct / 1e8), 2) AS gross_phys_displaced_wb_2040_mid_usd_b,
        MAX(oe.tco_model_evidence_tier) AS tco_model_evidence_tier
      FROM occupation_exposure oe
      GROUP BY oe.sector_group
      ORDER BY gross_phys_displaced_wb_2035_mid_usd_b DESC, oe.sector_group ASC
    `
  },
  {
    name: 'v_robotics_forecast_scorecard',
    sql: `
      CREATE VIEW v_robotics_forecast_scorecard AS
      SELECT *
      FROM v_forecast_scorecard
      WHERE forecast_domain IN (
        'robotics_scaling_and_spof',
        'embodied_autonomy_and_workspace',
        'regional_unemployment_and_fiscal'
      )
      OR question_cluster_id = 'cluster-embodied-optimus-2028'
      ORDER BY forecast_domain ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
    `
  },
  {
    name: 'v_figure_relationships',
    sql: `
      CREATE VIEW v_figure_relationships AS
      SELECT
        fr.edge_id,
        fr.source_figure_id,
        sf.full_name AS source_full_name,
        sf.cohorts AS source_cohorts,
        sf.primary_org_id AS source_primary_org_id,
        so.name AS source_primary_org_name,
        fr.target_figure_id,
        tf.full_name AS target_full_name,
        tf.cohorts AS target_cohorts,
        tf.primary_org_id AS target_primary_org_id,
        to_org.name AS target_primary_org_name,
        fr.relation_type,
        fr.tension_or_alliance,
        fr.start_year,
        fr.end_year,
        CASE
          WHEN EXISTS (
            SELECT 1
            FROM json_each(COALESCE(sf.cohorts, '[]')) sc
            JOIN json_each(COALESCE(tf.cohorts, '[]')) tc ON sc.value = tc.value
          )
          THEN 0
          ELSE 1
        END AS is_cross_cohort,
        fr.summary,
        fr.source_id,
        s.source_kind,
        s.canonical_url AS source_canonical_url,
        s.content_sha256 AS source_content_sha256
      FROM figure_relationships fr
      LEFT JOIN key_figures sf ON sf.id = fr.source_figure_id
      LEFT JOIN key_figures tf ON tf.id = fr.target_figure_id
      LEFT JOIN orgs so ON so.id = sf.primary_org_id
      LEFT JOIN orgs to_org ON to_org.id = tf.primary_org_id
      LEFT JOIN sources s ON s.source_id = fr.source_id
      ORDER BY fr.relation_type ASC, fr.start_year ASC, fr.edge_id ASC
    `
  },
  {
    name: 'v_figure_stance_shifts',
    sql: `
      CREATE VIEW v_figure_stance_shifts AS
      SELECT
        fss.shift_id,
        fss.figure_id,
        kf.full_name,
        kf.cohorts,
        kf.primary_org_id,
        o.name AS primary_org_name,
        fss.topic,
        fss.earlier_date,
        fss.earlier_stated_position,
        fss.later_date,
        fss.later_stated_or_revealed_position,
        ROUND((julianday(fss.later_date) - julianday(fss.earlier_date)) / 365.25, 2) AS shift_span_years,
        fss.catalyst_event,
        fss.revealed_action_alignment,
        fss.source_ids,
        json_array_length(fss.source_ids) AS source_count,
        (
          SELECT COUNT(*)
          FROM json_each(fss.source_ids) je
          JOIN sources s ON s.source_id = je.value
          WHERE s.content_sha256 IS NOT NULL
        ) AS verified_sha_source_count
      FROM figure_stance_shifts fss
      LEFT JOIN key_figures kf ON kf.id = fss.figure_id
      LEFT JOIN orgs o ON o.id = kf.primary_org_id
      ORDER BY fss.topic ASC, fss.later_date DESC, fss.shift_id ASC
    `
  },
  {
    name: 'v_figure_agency_structure_panel',
    sql: `
      CREATE VIEW v_figure_agency_structure_panel AS
      SELECT
        kf.id AS figure_id,
        kf.full_name,
        kf.cohorts,
        kf.primary_org_id,
        o.name AS primary_org_name,
        o.org_type AS primary_org_type,
        (
          SELECT COUNT(*)
          FROM figure_relationships fr
          WHERE fr.target_figure_id = kf.id
        ) AS rel_in_degree,
        (
          SELECT COUNT(*)
          FROM figure_relationships fr
          WHERE fr.source_figure_id = kf.id
        ) AS rel_out_degree,
        (
          SELECT COUNT(*)
          FROM figure_relationships fr
          WHERE fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id
        ) AS rel_total_degree,
        (
          SELECT COUNT(*)
          FROM figure_relationships fr
          WHERE (fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id)
            AND (
              fr.relation_type IN ('board_governance_conflict', 'litigation_adversary')
              OR fr.tension_or_alliance = 'tension_or_schism'
            )
        ) AS schism_or_litigation_edge_count,
        (
          SELECT COUNT(*)
          FROM figure_relationships fr
          WHERE (fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id)
            AND fr.relation_type IN ('capital_investor', 'supply_chain_dependency')
        ) AS capital_or_spof_edge_count,
        (
          SELECT COUNT(*)
          FROM figure_stance_shifts fss
          WHERE fss.figure_id = kf.id
        ) AS shift_total,
        (
          SELECT COUNT(*)
          FROM figure_stance_shifts fss
          WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'consistent'
        ) AS shift_consistent,
        (
          SELECT COUNT(*)
          FROM figure_stance_shifts fss
          WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'evolved_openly'
        ) AS shift_evolved_openly,
        (
          SELECT COUNT(*)
          FROM figure_stance_shifts fss
          WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'reversed_or_diverged'
        ) AS shift_reversed,
        (
          (SELECT COUNT(*) FROM models m WHERE m.org_id = kf.primary_org_id) +
          (SELECT COUNT(*) FROM models_tier2 m2 WHERE m2.org_id = kf.primary_org_id)
        ) AS org_models_total,
        (
          (SELECT COUNT(*) FROM models m WHERE m.org_id = kf.primary_org_id AND (m.openness_level LIKE 'L1%' OR m.openness_level LIKE 'L2%' OR m.openness_level LIKE 'L3%' OR m.openness_level LIKE 'L4%')) +
          (SELECT COUNT(*) FROM models_tier2 m2 WHERE m2.org_id = kf.primary_org_id AND (m2.openness_level LIKE 'L1%' OR m2.openness_level LIKE 'L2%' OR m2.openness_level LIKE 'L3%' OR m2.openness_level LIKE 'L4%'))
        ) AS org_open_weight_models,
        (
          SELECT COUNT(*)
          FROM claim_audits ca
          WHERE ca.issuer_org_id = kf.primary_org_id
        ) AS org_claim_audits,
        (
          SELECT COUNT(*)
          FROM claim_audits ca
          WHERE ca.issuer_org_id = kf.primary_org_id
            AND ca.verification_status IN ('inflated_or_cherrypicked', 'falsified')
        ) AS org_inflated_or_falsified_claims,
        (
          SELECT COUNT(*)
          FROM structured_financing_deals sfd
          WHERE sfd.sponsor_org_id = kf.primary_org_id
        ) AS org_structured_deals,
        (
          SELECT ROUND(COALESCE(SUM(sfd.principal_or_commitment_usd_b), 0), 3)
          FROM structured_financing_deals sfd
          WHERE sfd.sponsor_org_id = kf.primary_org_id
        ) AS org_structured_deals_usd_b,
        (
          SELECT gfs.fiscal_period
          FROM v_governance_forensics_sbc gfs
          WHERE gfs.org_id = kf.primary_org_id
          ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC
          LIMIT 1
        ) AS org_latest_fiscal_period,
        (
          SELECT gfs.capex_usd_b
          FROM v_governance_forensics_sbc gfs
          WHERE gfs.org_id = kf.primary_org_id
          ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC
          LIMIT 1
        ) AS org_latest_capex_usd_b,
        (
          SELECT gfs.sbc_adjusted_fcf_usd_b
          FROM v_governance_forensics_sbc gfs
          WHERE gfs.org_id = kf.primary_org_id
          ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC
          LIMIT 1
        ) AS org_latest_sbc_adj_fcf_usd_b,
        (
          SELECT MAX(rp.verified_annual_shipments_units)
          FROM robot_platforms rp
          WHERE rp.org_id = kf.primary_org_id
        ) AS org_verified_robot_shipments_max
      FROM key_figures kf
      LEFT JOIN orgs o ON o.id = kf.primary_org_id
      ORDER BY kf.id ASC
    `
  },
  {
    name: 'v_sovereign_macro_headroom',
    sql: `
      CREATE VIEW v_sovereign_macro_headroom AS
      SELECT
        sm.record_id,
        sm.country_iso2,
        sm.year,
        sm.gdp_per_capita_ppp,
        sm.gdp_ppp_basis,
        sm.public_debt_pct_gdp,
        sm.debt_source_tag,
        sm.interest_payments_pct_gdp,
        sm.interest_basis,
        sm.net_interest_pct_gdp,
        sm.primary_balance_pct_gdp,
        sm.real_gdp_growth_pct,
        sm.real_long_rate_pct,
        sm.real_rate_basis,
        sm.financial_crisis_flag,
        sm.crisis_series_covered,
        sm.observation_kind,
        sm.source_id,
        sm.secondary_source_ids,
        CASE
          WHEN sm.real_long_rate_pct IS NOT NULL AND sm.real_gdp_growth_pct IS NOT NULL
          THEN ROUND(sm.real_long_rate_pct - sm.real_gdp_growth_pct, 4)
          ELSE NULL
        END AS r_minus_g_pct,
        CASE
          WHEN sm.interest_payments_pct_gdp IS NOT NULL AND sm.net_interest_pct_gdp IS NOT NULL
          THEN ROUND(sm.interest_payments_pct_gdp - sm.net_interest_pct_gdp, 4)
          ELSE NULL
        END AS gross_vs_net_interest_gap_pct,
        CASE
          WHEN sm.real_long_rate_pct IS NOT NULL
            AND sm.real_gdp_growth_pct IS NOT NULL
            AND sm.public_debt_pct_gdp IS NOT NULL
            AND (100.0 + sm.real_gdp_growth_pct) > 0
          THEN ROUND(((sm.real_long_rate_pct - sm.real_gdp_growth_pct) / (100.0 + sm.real_gdp_growth_pct)) * sm.public_debt_pct_gdp, 4)
          ELSE NULL
        END AS debt_stabilizing_primary_balance_pct,
        CASE
          WHEN sm.primary_balance_pct_gdp IS NOT NULL
            AND sm.real_long_rate_pct IS NOT NULL
            AND sm.real_gdp_growth_pct IS NOT NULL
            AND sm.public_debt_pct_gdp IS NOT NULL
            AND (100.0 + sm.real_gdp_growth_pct) > 0
          THEN ROUND(
            sm.primary_balance_pct_gdp - (((sm.real_long_rate_pct - sm.real_gdp_growth_pct) / (100.0 + sm.real_gdp_growth_pct)) * sm.public_debt_pct_gdp),
            4
          )
          ELSE NULL
        END AS fiscal_headroom_gap_pct,
        CASE
          WHEN sm.year BETWEEN 1870 AND 1913 THEN '1870_1913_gold_standard'
          WHEN sm.year BETWEEN 1914 AND 1945 THEN '1914_1945_wars_depression'
          WHEN sm.year BETWEEN 1946 AND 1973 THEN '1946_1973_postwar_bretton_woods'
          WHEN sm.year BETWEEN 1974 AND 1998 THEN '1974_1998_disinflation_ict'
          WHEN sm.year = 1999 THEN '1999_dotcom_baseline'
          WHEN sm.year BETWEEN 2000 AND 2019 THEN '2000_2019_gfc_zlb'
          WHEN sm.year BETWEEN 2020 AND 2024 THEN '2020_2024_covid_reset'
          WHEN sm.year BETWEEN 2025 AND 2026 THEN '2025_2026_ai_capex_rate_reset'
          ELSE 'other'
        END AS era_benchmark_tag,
        s.title AS source_title,
        s.canonical_url AS source_url,
        s.content_sha256 AS source_sha256
      FROM sovereign_macro sm
      LEFT JOIN sources s ON s.source_id = sm.source_id
      ORDER BY sm.country_iso2 ASC, sm.year ASC
    `
  },
  {
    name: 'v_demographics_fiscal_stress',
    sql: `
      CREATE VIEW v_demographics_fiscal_stress AS
      WITH base_2025 AS (
        SELECT
          country_iso2,
          working_age_pop_15_64_thousands AS wa_pop_2025
        FROM demographics_fiscal
        WHERE year = 2025
      )
      SELECT
        df.record_id,
        df.country_iso2,
        df.region_group,
        df.year,
        df.demographic_kind,
        df.total_population_thousands,
        df.working_age_pop_15_64_thousands,
        df.pop_65_plus_thousands,
        df.working_age_share_15_64_pct,
        df.old_age_dependency_ratio,
        df.total_fertility_rate,
        df.median_age_years,
        CASE
          WHEN df.working_age_pop_15_64_thousands IS NOT NULL
            AND b.wa_pop_2025 IS NOT NULL
            AND b.wa_pop_2025 > 0
          THEN ROUND((df.working_age_pop_15_64_thousands / b.wa_pop_2025) * 100.0, 2)
          ELSE NULL
        END AS wa_pop_index_2025_100,
        df.labor_payroll_tax_share_of_total_rev_pct,
        df.pit_share_pct,
        df.ssc_share_pct,
        df.payroll_tax_share_pct,
        df.cit_share_pct,
        df.unallocable_income_tax_share_pct,
        df.goods_services_tax_share_pct,
        df.vat_share_pct,
        df.broad_household_tax_share_pct,
        df.tax_to_gdp_pct,
        df.tax_source_tag,
        CASE
          WHEN df.labor_payroll_tax_share_of_total_rev_pct IS NOT NULL
            AND df.vat_share_pct IS NOT NULL
          THEN ROUND(df.labor_payroll_tax_share_of_total_rev_pct + df.vat_share_pct, 4)
          ELSE NULL
        END AS narrow_plus_vat_share_pct,
        CASE
          WHEN df.labor_payroll_tax_share_of_total_rev_pct IS NOT NULL
            AND df.cit_share_pct IS NOT NULL
            AND df.cit_share_pct > 0
          THEN ROUND(df.labor_payroll_tax_share_of_total_rev_pct / df.cit_share_pct, 4)
          ELSE NULL
        END AS labor_to_cit_ratio,
        CASE
          WHEN df.year BETWEEN 1950 AND 1979 THEN '1950_1979_postwar_boom'
          WHEN df.year BETWEEN 1980 AND 2009 THEN '1980_2009_demographic_dividend'
          WHEN df.year BETWEEN 2010 AND 2023 THEN '2010_2023_inflection_historical'
          WHEN df.year BETWEEN 2024 AND 2040 THEN '2024_2040_ai_transition_proj'
          WHEN df.year BETWEEN 2041 AND 2050 THEN '2041_2050_midcentury_proj'
          WHEN df.year BETWEEN 2051 AND 2100 THEN '2051_2100_long_horizon_proj'
          ELSE 'other'
        END AS era_horizon_tag,
        sm.public_debt_pct_gdp,
        sm.fiscal_headroom_gap_pct,
        df.source_id,
        df.secondary_source_ids,
        s.title AS source_title,
        s.canonical_url AS source_url,
        s.content_sha256 AS source_sha256
      FROM demographics_fiscal df
      LEFT JOIN base_2025 b ON b.country_iso2 = df.country_iso2
      LEFT JOIN v_sovereign_macro_headroom sm ON sm.country_iso2 = df.country_iso2 AND sm.year = df.year
      LEFT JOIN sources s ON s.source_id = df.source_id
      ORDER BY df.country_iso2 ASC, df.year ASC
    `
  },
  {
    name: 'v_sovereign_defense_floor',
    sql: `
      CREATE VIEW v_sovereign_defense_floor AS
      WITH hyp_annual AS (
        SELECT
          CAST(SUBSTR(fiscal_period, 3) AS INTEGER) AS year,
          ROUND(SUM(capex_usd_b), 4) AS hyperscaler_capex_usd_b,
          'annual_fy_5_complete' AS hyperscaler_capex_basis
        FROM corporate_financials
        WHERE org_id IN ('microsoft', 'alphabet', 'meta-ai', 'amazon', 'oracle')
          AND period_kind = 'annual'
          AND capex_usd_b IS NOT NULL
          AND fiscal_period GLOB 'FY[0-9][0-9][0-9][0-9]'
        GROUP BY CAST(SUBSTR(fiscal_period, 3) AS INTEGER)
        HAVING COUNT(DISTINCT org_id) = 5
      ),
      hyp_q_ranked AS (
        SELECT
          org_id,
          capex_usd_b,
          ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period_end_date DESC) AS rn
        FROM corporate_financials
        WHERE org_id IN ('microsoft', 'alphabet', 'meta-ai', 'amazon', 'oracle')
          AND period_kind = 'quarterly'
          AND capex_usd_b IS NOT NULL
      ),
      hyp_ttm_2026 AS (
        SELECT
          2026 AS year,
          ROUND(SUM(capex_usd_b), 4) AS hyperscaler_capex_usd_b,
          'ttm_4q_latest' AS hyperscaler_capex_basis
        FROM hyp_q_ranked
        WHERE rn <= 4
        HAVING COUNT(*) = 20 AND COUNT(DISTINCT org_id) = 5
          AND 2026 NOT IN (SELECT year FROM hyp_annual)
      ),
      hyp_all AS (
        SELECT year, hyperscaler_capex_usd_b, hyperscaler_capex_basis FROM hyp_annual
        UNION ALL
        SELECT year, hyperscaler_capex_usd_b, hyperscaler_capex_basis FROM hyp_ttm_2026
      ),
      enriched AS (
        SELECT
          db.record_id,
          db.country_iso2,
          db.geopolitical_bloc,
          db.year,
          db.military_spend_usd_b,
          db.military_spend_const_2024_usd_b,
          db.military_spend_pct_gdp,
          db.military_spend_pct_govt,
          db.darpa_or_defense_rd_usd_b,
          db.ai_autonomy_defense_budget_usd_b,
          db.sovereign_compute_fund_usd_b,
          db.sovereign_compute_pledge_total_usd_b,
          db.sovereign_compute_horizon_years,
          db.spend_source_tag,
          db.ai_budget_evidence_tier,
          db.budget_scope_notes,
          CASE
            WHEN db.ai_autonomy_defense_budget_usd_b IS NOT NULL
              OR db.sovereign_compute_fund_usd_b IS NOT NULL
              OR db.darpa_or_defense_rd_usd_b IS NOT NULL
            THEN ROUND(
              COALESCE(db.ai_autonomy_defense_budget_usd_b, 0.0)
              + COALESCE(db.sovereign_compute_fund_usd_b, 0.0)
              + COALESCE(db.darpa_or_defense_rd_usd_b, 0.0),
              4
            )
            ELSE NULL
          END AS total_sovereign_ai_compute_usd_b,
          h.hyperscaler_capex_usd_b,
          h.hyperscaler_capex_basis,
          CASE
            WHEN db.year BETWEEN 1949 AND 1991 THEN '1949_1991_cold_war'
            WHEN db.year BETWEEN 1992 AND 2013 THEN '1992_2013_peace_dividend'
            WHEN db.year BETWEEN 2014 AND 2021 THEN '2014_2021_great_power_return'
            WHEN db.year BETWEEN 2022 AND 2026 THEN '2022_2026_rearmament_ai_era'
            ELSE 'other'
          END AS era_geopolitics_tag,
          sm.public_debt_pct_gdp,
          sm.fiscal_headroom_gap_pct,
          df.old_age_dependency_ratio,
          df.wa_pop_index_2025_100,
          db.source_id,
          db.secondary_source_ids,
          s.title AS source_title,
          s.canonical_url AS source_url,
          s.content_sha256 AS source_sha256
        FROM defense_budgets db
        LEFT JOIN hyp_all h ON h.year = db.year
        LEFT JOIN v_sovereign_macro_headroom sm ON sm.country_iso2 = db.country_iso2 AND sm.year = db.year
        LEFT JOIN v_demographics_fiscal_stress df ON df.country_iso2 = db.country_iso2 AND df.year = db.year
        LEFT JOIN sources s ON s.source_id = db.source_id
      )
      SELECT
        record_id,
        country_iso2,
        geopolitical_bloc,
        year,
        military_spend_usd_b,
        military_spend_const_2024_usd_b,
        military_spend_pct_gdp,
        military_spend_pct_govt,
        darpa_or_defense_rd_usd_b,
        ai_autonomy_defense_budget_usd_b,
        sovereign_compute_fund_usd_b,
        sovereign_compute_pledge_total_usd_b,
        sovereign_compute_horizon_years,
        total_sovereign_ai_compute_usd_b,
        hyperscaler_capex_usd_b,
        hyperscaler_capex_basis,
        CASE
          WHEN military_spend_usd_b IS NOT NULL
            AND hyperscaler_capex_usd_b IS NOT NULL
            AND hyperscaler_capex_usd_b > 0
          THEN ROUND(military_spend_usd_b / hyperscaler_capex_usd_b, 4)
          ELSE NULL
        END AS headline_defense_to_hyperscaler_capex_ratio,
        CASE
          WHEN total_sovereign_ai_compute_usd_b IS NOT NULL
            AND hyperscaler_capex_usd_b IS NOT NULL
            AND hyperscaler_capex_usd_b > 0
          THEN ROUND((100.0 * total_sovereign_ai_compute_usd_b) / hyperscaler_capex_usd_b, 4)
          ELSE NULL
        END AS dedicated_ai_floor_to_hyperscaler_capex_pct,
        CASE
          WHEN ai_autonomy_defense_budget_usd_b IS NOT NULL
            AND military_spend_usd_b IS NOT NULL
            AND military_spend_usd_b > 0
          THEN ROUND((100.0 * ai_autonomy_defense_budget_usd_b) / military_spend_usd_b, 4)
          ELSE NULL
        END AS ai_share_of_defense_pct,
        era_geopolitics_tag,
        spend_source_tag,
        ai_budget_evidence_tier,
        budget_scope_notes,
        public_debt_pct_gdp,
        fiscal_headroom_gap_pct,
        old_age_dependency_ratio,
        wa_pop_index_2025_100,
        source_id,
        secondary_source_ids,
        source_title,
        source_url,
        source_sha256
      FROM enriched
      ORDER BY country_iso2 ASC, year ASC
    `
  },
  {
    name: 'v_china_parallel_stack_audit',
    sql: `
      CREATE VIEW v_china_parallel_stack_audit AS
      WITH chip_2026q2 AS (
        SELECT
          ROUND(SUM(cumulative_h100_eq_millions), 4) AS global_2026q2_h100e_m,
          ROUND(SUM(CASE WHEN is_china_market = 1 THEN cumulative_h100_eq_millions ELSE 0 END), 4) AS china_market_2026q2_h100e_m,
          ROUND(SUM(CASE WHEN vendor_org_id IN ('huawei', 'cambricon') THEN cumulative_h100_eq_millions ELSE 0 END), 4) AS china_domestic_2026q2_h100e_m,
          COUNT(DISTINCT vendor_org_id) AS chip_2026q2_vendor_count
        FROM chip_supply
        WHERE period_quarter = '2026-Q2' AND is_incomplete_quarter = 0
      ),
      cn_sov AS (
        SELECT
          record_id AS cn_sovereign_record_id,
          sovereign_compute_fund_usd_b AS cn_sovereign_compute_annual_usd_b,
          sovereign_compute_pledge_total_usd_b AS cn_sovereign_compute_pledge_total_usd_b,
          sovereign_compute_horizon_years AS cn_sovereign_compute_horizon_years,
          ai_budget_evidence_tier AS cn_sovereign_evidence_tier
        FROM defense_budgets
        WHERE record_id = 'def-cn-2026'
      ),
      cn_dc AS (
        SELECT
          COUNT(*) AS cn_satellite_dc_count,
          ROUND(SUM(power_capacity_mw) / 1000.0, 4) AS cn_satellite_dc_planned_gw
        FROM data_centers
        WHERE country_iso2 = 'CN'
      )
      SELECT
        sc.id,
        sc.name,
        sc.category,
        sc.dominant_geography,
        sc.top_country_concentration_pct,
        sc.kinetic_or_embargo_risk_level,
        sc.china_parallel_status,
        sc.china_domestic_champions,
        sc.china_gap_vs_frontier_years_low,
        sc.china_gap_vs_frontier_years_high,
        sc.china_parallel_assessment,
        sc.china_parallel_source_ids,
        json_array_length(sc.china_parallel_source_ids) AS china_parallel_source_count,
        c.global_2026q2_h100e_m,
        c.china_market_2026q2_h100e_m,
        c.china_domestic_2026q2_h100e_m,
        CASE
          WHEN c.global_2026q2_h100e_m > 0
          THEN ROUND((100.0 * c.china_domestic_2026q2_h100e_m) / c.global_2026q2_h100e_m, 2)
          ELSE NULL
        END AS china_domestic_share_of_global_pct,
        CASE
          WHEN c.china_market_2026q2_h100e_m > 0
          THEN ROUND((100.0 * c.china_domestic_2026q2_h100e_m) / c.china_market_2026q2_h100e_m, 2)
          ELSE NULL
        END AS china_domestic_share_of_china_pct,
        s.cn_sovereign_record_id,
        s.cn_sovereign_compute_annual_usd_b,
        s.cn_sovereign_compute_pledge_total_usd_b,
        s.cn_sovereign_compute_horizon_years,
        s.cn_sovereign_evidence_tier,
        d.cn_satellite_dc_count,
        d.cn_satellite_dc_planned_gw
      FROM supply_chokepoints sc
      CROSS JOIN chip_2026q2 c
      LEFT JOIN cn_sov s ON 1 = 1
      CROSS JOIN cn_dc d
      ORDER BY sc.id ASC
    `
  },
  {
    name: 'v_metascience_tfp_and_minerals',
    sql: `
      CREATE VIEW v_metascience_tfp_and_minerals AS
      WITH coalesced AS (
        SELECT
          COALESCE(
            MAX(CASE WHEN m.record_id LIKE 'meta-%' THEN m.record_id END),
            MAX(m.record_id)
          ) AS record_id,
          m.country_iso2,
          m.year,
          COUNT(*) AS source_row_count,
          MAX(m.tfp_index) AS tfp_index,
          MAX(m.tfp_level_vs_us) AS tfp_level_vs_us,
          MAX(m.tfp_basis) AS tfp_basis,
          MAX(m.bls_us_nonfarm_tfp_index_2017_100) AS bls_us_nonfarm_tfp_index_2017_100,
          MAX(m.rd_spend_pct_gdp) AS rd_spend_pct_gdp,
          MAX(m.researchers_per_million) AS researchers_per_million,
          MAX(m.rd_source_tag) AS rd_source_tag,
          MAX(m.novel_fda_nme_approvals) AS novel_fda_nme_approvals,
          MAX(m.fda_cder_nda_approvals) AS fda_cder_nda_approvals,
          MAX(m.fda_cder_bla_approvals) AS fda_cder_bla_approvals,
          MAX(m.resident_patent_applications) AS resident_patent_applications,
          MAX(m.nonresident_patent_applications) AS nonresident_patent_applications,
          MAX(m.uspto_utility_patents_granted) AS uspto_utility_patents_granted,
          MAX(m.patent_cd_disruptiveness_index) AS patent_cd_disruptiveness_index,
          MAX(m.paper_cd_disruptiveness_index) AS paper_cd_disruptiveness_index,
          MAX(m.cd_index_basis) AS cd_index_basis,
          MAX(m.academic_share_of_frontier_ai_pct) AS academic_share_of_frontier_ai_pct,
          MAX(m.industry_academic_collab_share_pct) AS industry_academic_collab_share_pct,
          MAX(m.series_scope_notes) AS series_scope_notes,
          COALESCE(
            MAX(CASE WHEN m.record_id LIKE 'meta-%' THEN m.source_id END),
            MAX(m.source_id)
          ) AS source_id,
          MAX(CASE WHEN m.record_id LIKE 'epoch-acad-share-%' THEN m.source_id END) AS epoch_overlay_source_id
        FROM metascience_tfp m
        GROUP BY m.country_iso2, m.year
      ),
      fda_sum AS (
        SELECT SUM(novel_fda_nme_approvals) AS us_total_fda_1985_2026
        FROM metascience_tfp
        WHERE country_iso2 = 'US' AND year BETWEEN 1985 AND 2026
      ),
      usgs_ctx AS (
        SELECT COUNT(*) AS usgs_audited_spof_count
        FROM supply_chokepoints
        WHERE usgs_mineral_audit_edition IS NOT NULL
      )
      SELECT
        c.record_id,
        c.country_iso2,
        c.year,
        CASE
          WHEN c.year <= 1973 THEN '1950_1973_golden_age'
          WHEN c.year <= 1995 THEN '1974_1995_solow_computer_lag'
          WHEN c.year <= 2007 THEN '1996_2007_ict_boom'
          WHEN c.year <= 2019 THEN '2008_2019_great_slowdown'
          ELSE '2020_2026_ai_transition'
        END AS era_metascience_tag,
        c.source_row_count,
        c.tfp_index,
        c.tfp_level_vs_us,
        c.tfp_basis,
        c.bls_us_nonfarm_tfp_index_2017_100,
        c.rd_spend_pct_gdp,
        c.researchers_per_million,
        c.rd_source_tag,
        c.novel_fda_nme_approvals,
        c.fda_cder_nda_approvals,
        c.fda_cder_bla_approvals,
        c.resident_patent_applications,
        c.nonresident_patent_applications,
        c.uspto_utility_patents_granted,
        c.patent_cd_disruptiveness_index,
        c.paper_cd_disruptiveness_index,
        c.cd_index_basis,
        c.academic_share_of_frontier_ai_pct,
        c.industry_academic_collab_share_pct,
        c.series_scope_notes,
        c.source_id,
        c.epoch_overlay_source_id,
        ps.canonical_url AS primary_source_url,
        ps.content_sha256 AS primary_source_sha256,
        f.us_total_fda_1985_2026,
        u.usgs_audited_spof_count
      FROM coalesced c
      JOIN sources ps ON ps.source_id = c.source_id
      CROSS JOIN fda_sum f
      CROSS JOIN usgs_ctx u
      ORDER BY c.country_iso2 ASC, c.year ASC
    `
  },
  {
    name: 'v_long_duree_ring3_synthesis',
    sql: `
      CREATE VIEW v_long_duree_ring3_synthesis AS
      SELECT
        e.country_iso2,
        e.geopolitical_bloc,
        -- P7.01: Sovereign debt & fiscal headroom (1999 vs 2026)
        (
          SELECT m.public_debt_pct_gdp
          FROM v_sovereign_macro_headroom m
          WHERE m.country_iso2 = e.country_iso2 AND m.year = 1999
          LIMIT 1
        ) AS debt_pct_gdp_1999,
        (
          SELECT m.public_debt_pct_gdp
          FROM v_sovereign_macro_headroom m
          WHERE m.country_iso2 = e.country_iso2 AND m.year = 2026
          LIMIT 1
        ) AS debt_pct_gdp_2026,
        (
          SELECT m.r_minus_g_pct
          FROM v_sovereign_macro_headroom m
          WHERE m.country_iso2 = e.country_iso2 AND m.year = 2026
          LIMIT 1
        ) AS r_minus_g_pct_2026,
        (
          SELECT m.fiscal_headroom_gap_pct
          FROM v_sovereign_macro_headroom m
          WHERE m.country_iso2 = e.country_iso2 AND m.year = 2026
          LIMIT 1
        ) AS fiscal_headroom_gap_pct_2026,
        (
          SELECT CASE
            WHEN SUM(CASE WHEN m.crisis_series_covered = 1 THEN 1 ELSE 0 END) > 0
            THEN SUM(CASE WHEN m.crisis_series_covered = 1 AND m.financial_crisis_flag = 1 THEN 1 ELSE 0 END)
            ELSE NULL
          END
          FROM v_sovereign_macro_headroom m
          WHERE m.country_iso2 = e.country_iso2
        ) AS jst_crisis_years_count,
        -- P7.02: Demographic inversion & OECD labor-tax shares
        (
          SELECT d.wa_pop_index_2025_100
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2040
          LIMIT 1
        ) AS wa_pop_idx_2040,
        (
          SELECT d.wa_pop_index_2025_100
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2050
          LIMIT 1
        ) AS wa_pop_idx_2050,
        (
          SELECT d.old_age_dependency_ratio
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2025
          LIMIT 1
        ) AS oadr_2025,
        (
          SELECT d.old_age_dependency_ratio
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2040
          LIMIT 1
        ) AS oadr_2040,
        (
          SELECT d.old_age_dependency_ratio
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2050
          LIMIT 1
        ) AS oadr_2050,
        (
          SELECT d.labor_payroll_tax_share_of_total_rev_pct
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2024
          LIMIT 1
        ) AS oecd_labor_narrow_2024_pct,
        (
          SELECT d.narrow_plus_vat_share_pct
          FROM v_demographics_fiscal_stress d
          WHERE d.country_iso2 = e.country_iso2 AND d.year = 2024
          LIMIT 1
        ) AS oecd_labor_plus_vat_2024_pct,
        -- P7.03 / P7.04: Sovereign Defense Floor & latest disclosed AI/compute line
        (
          SELECT f.military_spend_usd_b
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.year = 2025
          LIMIT 1
        ) AS mil_spend_2025_usd_b,
        (
          SELECT f.military_spend_pct_gdp
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.year = 2025
          LIMIT 1
        ) AS mil_spend_2025_pct_gdp,
        (
          SELECT f.headline_defense_to_hyperscaler_capex_ratio
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.year = 2025
          LIMIT 1
        ) AS headline_def_to_capex_2025_ratio,
        (
          SELECT f.year
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.total_sovereign_ai_compute_usd_b IS NOT NULL
          ORDER BY f.year DESC
          LIMIT 1
        ) AS latest_sovereign_ai_year,
        (
          SELECT f.total_sovereign_ai_compute_usd_b
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.total_sovereign_ai_compute_usd_b IS NOT NULL
          ORDER BY f.year DESC
          LIMIT 1
        ) AS latest_sovereign_ai_usd_b,
        (
          SELECT f.dedicated_ai_floor_to_hyperscaler_capex_pct
          FROM v_sovereign_defense_floor f
          WHERE f.country_iso2 = e.country_iso2 AND f.total_sovereign_ai_compute_usd_b IS NOT NULL
          ORDER BY f.year DESC
          LIMIT 1
        ) AS latest_sovereign_ai_pct_capex,
        -- P7.05: Metascience TFP, R&D intensity, FDA NMEs & academic frontier AI share
        (
          SELECT mt.tfp_index
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 1973
          LIMIT 1
        ) AS pwt_tfp_1973,
        (
          SELECT mt.tfp_index
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2000
          LIMIT 1
        ) AS pwt_tfp_2000,
        (
          SELECT mt.tfp_index
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2019
          LIMIT 1
        ) AS pwt_tfp_2019,
        (
          SELECT mt.tfp_index
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2023
          LIMIT 1
        ) AS pwt_tfp_2023,
        (
          SELECT mt.rd_spend_pct_gdp
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year IN (2022, 2023) AND mt.rd_spend_pct_gdp IS NOT NULL
          ORDER BY mt.year DESC
          LIMIT 1
        ) AS latest_rd_pct_gdp_2022_2023,
        (
          SELECT mt.bls_us_nonfarm_tfp_index_2017_100
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2025
          LIMIT 1
        ) AS us_bls_tfp_2025,
        (
          SELECT mt.novel_fda_nme_approvals
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2026
          LIMIT 1
        ) AS us_fda_nme_2026,
        (
          SELECT mt.academic_share_of_frontier_ai_pct
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2017
          LIMIT 1
        ) AS global_acad_ai_share_2017_pct,
        (
          SELECT mt.academic_share_of_frontier_ai_pct
          FROM v_metascience_tfp_and_minerals mt
          WHERE mt.country_iso2 = e.country_iso2 AND mt.year = 2026
          LIMIT 1
        ) AS global_acad_ai_share_2026_pct
      FROM (
        SELECT DISTINCT country_iso2, geopolitical_bloc
        FROM v_sovereign_defense_floor
      ) e
      ORDER BY e.country_iso2 ASC
    `
  },
  {
    name: 'v_brain_subsystems',
    sql: `
      CREATE VIEW v_brain_subsystems AS
      SELECT
        id,
        name,
        neuroanatomical_region,
        modality_domain,
        evolutionary_origin_bucket,
        evolutionary_onset_years_ago_low,
        evolutionary_onset_years_ago_mid,
        evolutionary_onset_years_ago_high,
        genomic_prior_vs_lifetime_learning,
        processing_latency_ms_low,
        processing_latency_ms_high,
        effective_bandwidth_bits_per_sec_est,
        metabolic_power_share_pct_est,
        closest_ai_architectural_analog,
        moravec_advantage_polarity,
        plasticity_and_counter_evidence_notes,
        source_ids,
        ROUND(LOG10(evolutionary_onset_years_ago_low), 4) AS log10_onset_years_low,
        ROUND(LOG10(evolutionary_onset_years_ago_mid), 4) AS log10_onset_years_mid,
        ROUND(LOG10(evolutionary_onset_years_ago_high), 4) AS log10_onset_years_high,
        ROUND(CAST(evolutionary_onset_years_ago_high AS REAL) / evolutionary_onset_years_ago_low, 4) AS onset_uncertainty_ratio,
        CASE
          WHEN processing_latency_ms_low IS NOT NULL AND processing_latency_ms_high IS NOT NULL
          THEN ROUND((processing_latency_ms_low + processing_latency_ms_high) / 2.0, 2)
          ELSE NULL
        END AS processing_latency_ms_mid,
        CASE evolutionary_origin_bucket
          WHEN 'ancient_vertebrate_500myr' THEN 1
          WHEN 'mammalian_200myr' THEN 2
          WHEN 'primate_60myr' THEN 3
          WHEN 'hominid_2myr_300kyr' THEN 4
          WHEN 'cultural_self_evolution_lt10kyr' THEN 5
          ELSE 99
        END AS evolutionary_bucket_order,
        CASE moravec_advantage_polarity
          WHEN 'human_dominant' THEN 1
          WHEN 'mixed_transitional' THEN 0
          WHEN 'silicon_dominant' THEN -1
          ELSE NULL
        END AS moravec_polarity_score,
        json_array_length(source_ids) AS source_count
      FROM brain_subsystems
      ORDER BY evolutionary_bucket_order ASC, evolutionary_onset_years_ago_mid DESC, id ASC
    `
  },
  {
    name: 'v_human_ai_bandwidth',
    sql: `
      CREATE VIEW v_human_ai_bandwidth AS
      SELECT
        hb.obs_id,
        hb.subsystem_id,
        bs.name AS subsystem_name,
        bs.evolutionary_origin_bucket,
        bs.moravec_advantage_polarity,
        hb.task_or_channel_name,
        hb.channel_category,
        hb.human_metric_value,
        hb.human_metric_unit,
        hb.human_ci_or_range_low,
        hb.human_ci_or_range_high,
        hb.ai_comparator_model_id,
        m.name AS canonical_model_name,
        m.openness_level,
        m.context_window_tokens,
        m.params_total_b,
        m.params_active_b,
        hb.ai_metric_value,
        hb.ai_metric_unit,
        hb.silicon_to_human_ratio,
        CASE
          WHEN hb.silicon_to_human_ratio IS NOT NULL AND hb.silicon_to_human_ratio > 0
          THEN ROUND(LOG10(hb.silicon_to_human_ratio), 4)
          ELSE NULL
        END AS log10_silicon_to_human_ratio,
        CASE
          WHEN hb.channel_category = 'cognitive_prosthetic_rct' OR hb.human_metric_unit = 'effect_pct' THEN 'signed_rct_effect_pct'
          WHEN hb.ai_metric_value IS NULL THEN 'human_only_baseline'
          WHEN hb.human_metric_unit = 'ms' THEN 'lower_is_better_human_over_ai'
          WHEN hb.human_metric_unit = 'watts' THEN 'lower_is_better_ai_over_human_cost_penalty'
          ELSE 'higher_is_better_ai_over_human'
        END AS ratio_direction,
        (
          SELECT c.value
          FROM composites c
          WHERE c.model_id = hb.ai_comparator_model_id AND c.index_id = 'epoch_eci'
          ORDER BY c.observed_at DESC
          LIMIT 1
        ) AS epoch_eci,
        p.min_blended_3to1_usd,
        p.min_output_usd_per_m,
        p.min_input_usd_per_m,
        p.live_pricing_throughput_tok_s,
        p.live_pricing_ttft_ms,
        p.pricing_observed_at,
        CASE
          WHEN p.min_output_usd_per_m IS NOT NULL
          THEN ROUND(19040.0 * p.min_output_usd_per_m / 1000000.0, 6)
          ELSE NULL
        END AS human_reading_hour_output_usd,
        hb.evidence_tier,
        hb.population_or_phenomenon_notes,
        hb.counter_evidence_and_limits,
        hb.source_id,
        s.title AS primary_source_title,
        s.published_at AS primary_source_published_at,
        hb.independent_source_id,
        s2.title AS independent_source_title
      FROM human_ai_bandwidth hb
      LEFT JOIN brain_subsystems bs ON bs.id = hb.subsystem_id
      LEFT JOIN (
        SELECT id, name, openness_level, context_window_tokens, params_total_b, params_active_b FROM models
        UNION ALL
        SELECT id, name, openness_level, context_window_tokens, params_total_b, params_active_b FROM models_tier2
      ) m ON m.id = hb.ai_comparator_model_id
      LEFT JOIN (
        SELECT
          model_id,
          MIN(CASE WHEN blended_3to1_usd > 0 AND is_dynamic_sentinel = 0 THEN blended_3to1_usd END) AS min_blended_3to1_usd,
          MIN(CASE WHEN price_output_per_m_usd > 0 AND is_dynamic_sentinel = 0 THEN price_output_per_m_usd END) AS min_output_usd_per_m,
          MIN(CASE WHEN price_input_per_m_usd > 0 AND is_dynamic_sentinel = 0 THEN price_input_per_m_usd END) AS min_input_usd_per_m,
          MAX(throughput_tok_s) AS live_pricing_throughput_tok_s,
          MIN(ttft_ms) AS live_pricing_ttft_ms,
          MAX(observed_at) AS pricing_observed_at
        FROM pricing_perf
        WHERE pricing_kind = 'llm_api_token' AND model_id IS NOT NULL
        GROUP BY model_id
      ) p ON p.model_id = hb.ai_comparator_model_id
      LEFT JOIN sources s ON s.source_id = hb.source_id
      LEFT JOIN sources s2 ON s2.source_id = hb.independent_source_id
      ORDER BY hb.channel_category ASC, hb.obs_id ASC
    `
  },
  {
    name: 'v_cognition_inverse_moravec_panel',
    sql: `
      CREATE VIEW v_cognition_inverse_moravec_panel AS
      SELECT
        b.id,
        b.name,
        b.modality_domain,
        b.evolutionary_origin_bucket,
        b.evolutionary_bucket_order,
        b.evolutionary_onset_years_ago_low,
        b.evolutionary_onset_years_ago_mid,
        b.evolutionary_onset_years_ago_high,
        b.log10_onset_years_low,
        b.log10_onset_years_mid,
        b.log10_onset_years_high,
        b.onset_uncertainty_ratio,
        b.genomic_prior_vs_lifetime_learning,
        CASE b.genomic_prior_vs_lifetime_learning
          WHEN 'predominantly_genomic_wiring' THEN 3
          WHEN 'genomic_scaffold_rapid_calibration' THEN 2
          WHEN 'gene_culture_coevolution' THEN 1
          WHEN 'cultural_neuronal_recycling' THEN 0
          ELSE NULL
        END AS genomic_prior_ordinal,
        CASE
          WHEN b.modality_domain IN ('vision_object_face', 'auditory_spatial_acoustic') THEN 'sensory_feedforward'
          WHEN b.modality_domain IN (
            'spoken_language_production_comprehension',
            'inner_speech_verbal_thought',
            'written_text_recycled_vwfa'
          ) OR b.id = 'sub-symbolic-formal-math-reasoning' THEN 'symbolic_cultural'
          ELSE 'embodied_closed_loop'
        END AS evolutionary_class,
        CASE
          WHEN b.modality_domain IN (
            'vision_object_face',
            'auditory_spatial_acoustic',
            'spoken_language_production_comprehension',
            'inner_speech_verbal_thought',
            'written_text_recycled_vwfa'
          ) OR b.id = 'sub-symbolic-formal-math-reasoning' THEN 0
          ELSE 1
        END AS physical_actuation_flag,
        b.processing_latency_ms_mid,
        b.effective_bandwidth_bits_per_sec_est,
        b.metabolic_power_share_pct_est,
        b.moravec_advantage_polarity,
        b.moravec_polarity_score,
        b.source_count,
        (
          SELECT COUNT(*)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id AND hb.ai_metric_value IS NOT NULL
        ) AS paired_bandwidth_count,
        (
          SELECT COUNT(*)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.ai_metric_value IS NULL
            AND hb.channel_category != 'cognitive_prosthetic_rct'
        ) AS human_only_baseline_count,
        (
          SELECT MAX(hb.silicon_to_human_ratio)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.human_metric_unit IN ('bits_per_sec', 'wpm')
            AND hb.silicon_to_human_ratio IS NOT NULL
        ) AS max_throughput_ratio_bits_or_wpm,
        (
          SELECT MIN(hb.silicon_to_human_ratio)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.human_metric_unit = 'ms'
            AND hb.silicon_to_human_ratio IS NOT NULL
        ) AS min_latency_ratio_ms,
        (
          SELECT MAX(hb.silicon_to_human_ratio)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.human_metric_unit = 'watts'
            AND hb.silicon_to_human_ratio IS NOT NULL
        ) AS power_penalty_ratio_watts,
        (
          SELECT MIN(hb.silicon_to_human_ratio)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.human_metric_unit = 'pct_accuracy'
            AND hb.silicon_to_human_ratio IS NOT NULL
        ) AS accuracy_ratio_pct,
        (
          SELECT COUNT(*)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.channel_category = 'cognitive_prosthetic_rct'
            AND hb.human_metric_value > 0
        ) AS rct_positive_count,
        (
          SELECT COUNT(*)
          FROM human_ai_bandwidth hb
          WHERE hb.subsystem_id = b.id
            AND hb.channel_category = 'cognitive_prosthetic_rct'
            AND hb.human_metric_value < 0
        ) AS rct_negative_count
      FROM v_brain_subsystems b
      ORDER BY b.evolutionary_bucket_order ASC, b.evolutionary_onset_years_ago_mid DESC, b.id ASC
    `
  },
  {
    name: 'v_cognition_forecast_scorecard',
    sql: `
      CREATE VIEW v_cognition_forecast_scorecard AS
      SELECT *
      FROM v_forecast_scorecard
      WHERE forecast_domain = 'cognitive_bandwidth_and_bci'
      ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
    `
  },
  {
    name: 'v_neuromodulatory_loops',
    sql: `
      CREATE VIEW v_neuromodulatory_loops AS
      SELECT
        id,
        system_name,
        primary_neuromodulator_class,
        evolutionary_conservation_level,
        core_computational_role,
        problem_solving_and_possession_loop_role,
        economic_and_tech_incentive_mapping,
        popular_myth_corrected,
        prosocial_or_balancing_counter_mechanism,
        source_ids,
        CASE evolutionary_conservation_level
          WHEN 'pan_bilaterian' THEN 1
          WHEN 'vertebrate_conserved' THEN 2
          WHEN 'mammalian_conserved' THEN 3
          WHEN 'primate_expanded' THEN 4
          ELSE 99
        END AS conservation_order,
        CASE primary_neuromodulator_class
          WHEN 'dopamine_rpe_seeking' THEN 1
          WHEN 'serotonin_status_calibration' THEN 2
          WHEN 'hpa_cortisol_stress_control' THEN 3
          WHEN 'noradrenaline_arousal_vigilance' THEN 4
          WHEN 'oxytocin_vasopressin_prosocial' THEN 5
          WHEN 'endogenous_opioid_hedonic' THEN 6
          WHEN 'prefrontal_executive_override' THEN 7
          ELSE 99
        END AS class_order,
        json_array_length(source_ids) AS source_count,
        LENGTH(popular_myth_corrected) AS myth_correction_chars,
        LENGTH(prosocial_or_balancing_counter_mechanism) AS counter_mechanism_chars
      FROM neuromodulatory_loops
      ORDER BY conservation_order ASC, class_order ASC, id ASC
    `
  },
  {
    name: 'v_niche_construction_equilibria',
    sql: `
      CREATE VIEW v_niche_construction_equilibria AS
      SELECT
        case_id,
        title,
        domain_scale,
        equilibrium_polarity,
        performative_feedback_mechanism,
        intergenerational_imitation_channel,
        dominant_strategy_description,
        empirical_indicator_summary,
        linked_ring_codes,
        linked_org_ids,
        linked_mechanism_ids,
        evidence_tier,
        steelmanned_counter_explanation,
        falsification_condition,
        source_ids,
        CASE domain_scale
          WHEN 'biological_primate' THEN 1
          WHEN 'cultural_intergenerational' THEN 2
          WHEN 'corporate_capital_markets' THEN 3
          WHEN 'algorithmic_performative_ml' THEN 4
          WHEN 'open_source_commons' THEN 5
          WHEN 'geopolitical_multipolar' THEN 6
          ELSE 99
        END AS scale_order,
        CASE equilibrium_polarity
          WHEN 'power_ess_lock_in' THEN 1
          WHEN 'cooperative_or_commons_equilibrium' THEN 2
          WHEN 'contested_mixed_regime' THEN 3
          ELSE 99
        END AS polarity_order,
        json_array_length(source_ids) AS source_count,
        json_array_length(linked_ring_codes) AS ring_count,
        json_array_length(linked_org_ids) AS org_count,
        json_array_length(linked_mechanism_ids) AS mechanism_count,
        LENGTH(steelmanned_counter_explanation) AS counter_explanation_chars,
        LENGTH(falsification_condition) AS falsification_chars
      FROM niche_construction_equilibria
      ORDER BY scale_order ASC, polarity_order ASC, case_id ASC
    `
  },
  {
    name: 'v_power_equilibria_panel',
    sql: `
      CREATE VIEW v_power_equilibria_panel AS
      SELECT
        case_id,
        title,
        domain_scale,
        equilibrium_polarity,
        evidence_tier,
        CASE
          WHEN performative_feedback_mechanism LIKE '%2nd/3rd-degree%' THEN '2nd_3rd_mixed'
          WHEN performative_feedback_mechanism LIKE '%3rd-degree%' THEN '3rd_degree'
          WHEN performative_feedback_mechanism LIKE '%2nd-degree%' THEN '2nd_degree'
          WHEN performative_feedback_mechanism LIKE '%1st-degree%' THEN '1st_degree'
          WHEN LOWER(performative_feedback_mechanism) LIKE '%counter-lock-in%' THEN 'counter_lock_in'
          ELSE 'other'
        END AS lm_lock_in_degree,
        CASE
          WHEN performative_feedback_mechanism LIKE '%slow%' AND performative_feedback_mechanism LIKE '%fast%' THEN 'coupled_slow_fast'
          WHEN performative_feedback_mechanism LIKE '%fast%' THEN 'fast'
          WHEN performative_feedback_mechanism LIKE '%slow%' THEN 'slow'
          WHEN performative_feedback_mechanism LIKE '%medium%' THEN 'medium'
          ELSE 'other'
        END AS gamma_timescale_bucket,
        CASE
          WHEN LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%sanction%'
            OR (
              LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%statutory%'
              AND LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) NOT LIKE '%forestall%statutory%'
              AND LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) NOT LIKE '%political influence, statutory rules%'
            )
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%decree%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%antitrust%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%treaty%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%gplv2%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%copyleft%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description || ' ' || empirical_indicator_summary) LIKE '%export control%'
          THEN 1
          ELSE 0
        END AS statutory_or_sanction_flag,
        CASE
          WHEN equilibrium_polarity = 'contested_mixed_regime'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description) LIKE '%oscillat%'
            OR LOWER(performative_feedback_mechanism || ' ' || dominant_strategy_description) LIKE '%hopf%'
          THEN 1
          ELSE 0
        END AS oscillatory_or_contested_flag,
        CASE equilibrium_polarity
          WHEN 'power_ess_lock_in' THEN -1
          WHEN 'contested_mixed_regime' THEN 0
          WHEN 'cooperative_or_commons_equilibrium' THEN 1
          ELSE 0
        END AS polarity_score,
        CASE domain_scale
          WHEN 'biological_primate' THEN 1
          WHEN 'cultural_intergenerational' THEN 2
          WHEN 'corporate_capital_markets' THEN 3
          WHEN 'algorithmic_performative_ml' THEN 4
          WHEN 'open_source_commons' THEN 5
          WHEN 'geopolitical_multipolar' THEN 6
          ELSE 99
        END AS scale_order,
        CASE equilibrium_polarity
          WHEN 'power_ess_lock_in' THEN 1
          WHEN 'cooperative_or_commons_equilibrium' THEN 2
          WHEN 'contested_mixed_regime' THEN 3
          ELSE 99
        END AS polarity_order,
        json_array_length(source_ids) AS source_count,
        json_array_length(linked_ring_codes) AS ring_count,
        json_array_length(linked_org_ids) AS org_count,
        json_array_length(linked_mechanism_ids) AS mechanism_count
      FROM niche_construction_equilibria
      ORDER BY scale_order ASC, polarity_order ASC, case_id ASC
    `
  },
  {
    name: 'v_methodology_sessions',
    sql: `
      CREATE VIEW v_methodology_sessions AS
      SELECT
        session_id,
        track_type,
        tick_role,
        phase_number,
        step_or_round_id,
        started_at,
        ended_at,
        wall_clock_seconds,
        active_agentic_seconds,
        ROUND(active_agentic_seconds / 60.0, 2) AS active_agentic_minutes,
        active_sensitivity_60s_seconds,
        active_sensitivity_300s_seconds,
        llm_inference_seconds,
        tool_execution_seconds,
        idle_excluded_seconds,
        standardized_2min_idle_seconds,
        standardized_2min_idle_min_seconds,
        standardized_2min_idle_max_seconds,
        standardized_2min_wall_seconds,
        turn_count,
        tool_call_count,
        subagent_spawn_count,
        models_used,
        input_tokens,
        cache_read_tokens,
        output_tokens,
        cache_hit_ratio_0_to_1,
        api_cost_proxy_usd_low,
        api_cost_proxy_usd_mid,
        api_cost_proxy_usd_high,
        weekly_quota_pct_used,
        weekly_quota_pct_low,
        weekly_quota_pct_high,
        weekly_quota_measurement_basis,
        quota_weekly_remaining_at_start,
        quota_5h_remaining_at_start,
        git_commits_produced,
        outcome_status,
        telemetry_origin,
        notes
      FROM methodology_sessions
      ORDER BY started_at ASC, session_id ASC
    `
  },
  {
    name: 'v_methodology_phase_metrics',
    sql: `
      CREATE VIEW v_methodology_phase_metrics AS
      SELECT
        snapshot_id,
        freeze_tag,
        phase_number,
        ring_codes,
        steps_planned,
        steps_completed,
        calendar_start_at,
        calendar_end_at,
        tick_a_count,
        tick_b_count,
        tick_a_active_hours,
        tick_b_active_hours,
        autonomous_plan_hours,
        autonomous_implement_hours,
        convergence_active_hours,
        redteam_active_hours,
        total_active_agentic_hours,
        overhead_and_retry_hours,
        gross_active_agentic_hours,
        standardized_2min_idle_hours,
        standardized_2min_idle_min_hours,
        standardized_2min_idle_max_hours,
        standardized_2min_total_wall_hours,
        total_wall_clock_hours,
        total_idle_excluded_hours,
        session_count_autonomous,
        total_input_tokens,
        total_cache_read_tokens,
        total_output_tokens,
        api_cost_proxy_usd_mid,
        weekly_quota_pct_observed,
        weekly_quota_pct_estimated,
        weekly_quota_pct_total,
        weekly_quota_pct_low,
        weekly_quota_pct_high,
        sessions_with_observed_quota,
        redteam_rounds_executed,
        defects_found_total,
        defects_fixed_total,
        convergence_cells_audited,
        convergence_unfilled_gaps,
        cumulative_canonical_rows,
        cumulative_registered_tables,
        cumulative_sources,
        cumulative_sources_sha_verified,
        cumulative_tests_passing,
        cumulative_dossier_words,
        notes
      FROM methodology_phase_metrics
      ORDER BY freeze_tag ASC, phase_number ASC
    `
  },
  {
    name: 'v_methodology_quality_audits',
    sql: `
      CREATE VIEW v_methodology_quality_audits AS
      SELECT
        audit_id,
        phase_number,
        audit_kind,
        round_or_wave_number,
        executed_at,
        checks_or_cells_evaluated,
        defects_found_total,
        defects_critical_high,
        defects_medium_low,
        defects_fixed,
        remaining_unfilled_gaps,
        root_cause_categories,
        ci_tests_passing,
        ci_assertions_passing,
        notes
      FROM methodology_quality_audits
      ORDER BY phase_number ASC, audit_kind ASC, round_or_wave_number ASC, audit_id ASC
    `
  },
  {
    name: 'v_power_equilibria_forecast_scorecard',
    sql: `
      CREATE VIEW v_power_equilibria_forecast_scorecard AS
      SELECT *
      FROM v_forecast_scorecard
      WHERE forecast_domain = 'power_equilibria_and_coordination'
      ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
    `
  },
  {
    name: 'v_software_supply_series',
    sql: `
      CREATE VIEW v_software_supply_series AS
      WITH base AS (
        SELECT
          s.record_id,
          s.registry_source,
          s.segment,
          s.era_class,
          s.period,
          s.metric_name,
          s.value,
          s.unit,
          s.sampling_frame_notes,
          s.left_truncation_caveat,
          s.evidence_tier,
          s.source_id,
          src.title AS source_title,
          src.license_spdx,
          src.content_sha256,
          CAST(SUBSTR(s.period, 1, 4) AS INTEGER) AS year_int,
          CASE
            WHEN s.metric_name LIKE '%_cumulative'
              OR s.metric_name LIKE '%_median_%'
              OR s.metric_name LIKE '%_share_pct'
            THEN 'cumulative_or_distribution_snapshot'
            WHEN s.metric_name LIKE '%_stock' THEN 'annual_stock'
            ELSE 'annual_flow'
          END AS series_kind,
          CASE
            WHEN s.registry_source IN ('yc_directory', 'product_hunt')
              OR s.source_id LIKE 'src-p1103-%'
            THEN 'startup_launch_and_distribution_funnel'
            WHEN s.registry_source IN ('github', 'npm', 'pypi', 'cargo', 'rubygems', 'debian_oss')
              OR s.metric_name LIKE 'swh_%'
              OR s.metric_name LIKE 'linux_kernel_%'
            THEN 'package_or_code_volume'
            WHEN s.registry_source IN ('steam', 'apple_app_store', 'google_play', 'chrome_web_store')
            THEN 'commercial_app_or_game_storefront'
            ELSE 'encyclopedic_archival_or_curated_census'
          END AS supply_layer
        FROM software_supply_series s
        INNER JOIN sources src ON src.source_id = s.source_id
      ),
      lagged AS (
        SELECT
          *,
          LAG(value) OVER (
            PARTITION BY registry_source, segment, metric_name
            ORDER BY period ASC
          ) AS prev_value,
          LAG(period) OVER (
            PARTITION BY registry_source, segment, metric_name
            ORDER BY period ASC
          ) AS prev_period,
          LAG(year_int) OVER (
            PARTITION BY registry_source, segment, metric_name
            ORDER BY period ASC
          ) AS prev_year_int
        FROM base
      )
      SELECT
        record_id,
        registry_source,
        segment,
        era_class,
        period,
        metric_name,
        value,
        unit,
        sampling_frame_notes,
        left_truncation_caveat,
        evidence_tier,
        source_id,
        source_title,
        license_spdx,
        content_sha256,
        year_int,
        series_kind,
        supply_layer,
        CASE
          WHEN series_kind = 'cumulative_or_distribution_snapshot' THEN 'snapshot_no_flow'
          WHEN metric_name LIKE 'chm_%' OR metric_name LIKE 'ieee_%' THEN 'curatorial_right_truncated'
          WHEN year_int < 1990 THEN 'pre1990_left_truncated'
          WHEN registry_source = 'internet_archive' AND year_int BETWEEN 2005 AND 2015 THEN 'drm_saas_opacity_band'
          WHEN (registry_source = 'apple_app_store' AND year_int >= 2017)
            OR (registry_source = 'google_play' AND year_int >= 2023)
          THEN 'platform_purge_regime'
          WHEN registry_source IN ('npm', 'pypi', 'cargo', 'github') AND year_int >= 2023
          THEN 'registry_spam_or_takedown_wedge'
          WHEN year_int >= 2023 THEN 'ai_era_catalog_divergence'
          ELSE 'standard_observed'
        END AS truncation_risk_class,
        CASE
          WHEN series_kind IN ('annual_flow', 'annual_stock')
            AND LENGTH(period) = 4
            AND LENGTH(prev_period) = 4
            AND prev_year_int = year_int - 1
            AND prev_value IS NOT NULL
            AND prev_value > 0
          THEN ROUND(((value - prev_value) * 100.0) / prev_value, 2)
          ELSE NULL
        END AS yoy_pct_change
      FROM lagged
      ORDER BY registry_source ASC, segment ASC, metric_name ASC, period ASC
    `
  },
  {
    name: 'v_software_product_cohort',
    sql: `
      CREATE VIEW v_software_product_cohort AS
      SELECT
        c.product_id,
        c.name,
        c.vendor_org_id,
        o.name AS vendor_name,
        o.org_type AS vendor_org_type,
        o.country_iso2 AS vendor_country_iso2,
        o.sec_cik AS vendor_sec_cik,
        c.segment,
        c.business_category,
        c.release_year,
        (c.release_year / 10) * 10 AS release_decade,
        c.era_class,
        c.initial_distribution_model,
        c.current_distribution_model,
        c.initial_monetization_model,
        c.current_monetization_model,
        c.ownership_revocability_tier,
        c.pricing_shift_year,
        c.pricing_shift_summary,
        c.lifecycle_status,
        c.failure_or_exit_year,
        c.failure_mechanism,
        COALESCE(c.failure_or_exit_year, 2026) AS observed_end_year,
        COALESCE(c.failure_or_exit_year, 2026) - c.release_year AS observed_lifespan_years,
        CASE WHEN c.lifecycle_status IN ('sunset', 'failed_bankrupt') THEN 1 ELSE 0 END AS is_terminal_death,
        CASE WHEN c.lifecycle_status IN ('sunset', 'failed_bankrupt', 'zombie') THEN 1 ELSE 0 END AS is_distressed_or_dead,
        CASE WHEN c.initial_distribution_model != c.current_distribution_model THEN 1 ELSE 0 END AS shifted_distribution_flag,
        CASE WHEN c.initial_monetization_model != c.current_monetization_model THEN 1 ELSE 0 END AS shifted_monetization_flag,
        CASE
          WHEN c.initial_monetization_model = 'perpetual_owned'
            AND c.current_monetization_model IN ('seat_subscription', 'annual_license_key')
          THEN 1
          ELSE 0
        END AS perpetual_to_subscription_flag,
        CASE
          WHEN c.initial_monetization_model = 'seat_subscription'
            AND c.current_monetization_model IN ('usage_or_credit_consumption', 'outcome_based')
          THEN 1
          ELSE 0
        END AS seat_to_usage_or_outcome_flag,
        CASE
          WHEN c.release_year >= 2022
            AND (c.initial_distribution_model = 'ai_native_agent' OR c.current_distribution_model = 'ai_native_agent')
          THEN 1
          ELSE 0
        END AS is_ai_native_2022_plus_flag,
        CASE WHEN c.ownership_revocability_tier = 'cloud_revocable' THEN 1 ELSE 0 END AS is_cloud_revocable_flag,
        CASE WHEN c.ownership_revocability_tier = 'offline_perpetual' THEN 1 ELSE 0 END AS is_offline_perpetual_flag,
        CASE
          WHEN c.segment = 'oss_local_first'
            OR c.initial_distribution_model IN ('open_source_package', 'local_first_sovereign')
            OR c.current_distribution_model IN ('open_source_package', 'local_first_sovereign')
          THEN 1
          ELSE 0
        END AS is_sovereign_or_oss_flag,
        c.evidence_tier,
        json_array_length(c.source_ids) AS source_count,
        c.source_ids
      FROM software_product_cohort c
      LEFT JOIN orgs o ON o.id = c.vendor_org_id
      ORDER BY c.segment ASC, c.release_year ASC, c.product_id ASC
    `
  },
  {
    name: 'v_digital_ownership_revocation_events',
    sql: `
      CREATE VIEW v_digital_ownership_revocation_events AS
      SELECT
        p.event_id,
        p.date,
        CAST(SUBSTR(p.date, 1, 4) AS INTEGER) AS year_int,
        p.country_iso2,
        p.jurisdiction,
        p.category,
        p.friction_domain,
        CASE
          WHEN p.friction_domain = 'digital_ownership_eula_revocation' THEN 'eula_lockout_or_shutdown'
          ELSE 'statutory_or_judicial_countermovement'
        END AS event_regime,
        p.impact_direction,
        p.docket_or_statute_id,
        p.legal_posture,
        p.evidence_tier,
        p.linked_org_ids,
        json_array_length(COALESCE(p.linked_org_ids, '[]')) AS linked_org_count,
        p.summary,
        p.source_id,
        ps.title AS source_title,
        ps.canonical_url AS source_url,
        ps.license_spdx,
        ps.content_sha256
      FROM policy_social_events p
      JOIN sources ps ON ps.source_id = p.source_id
      WHERE p.category = 'digital_ownership_consumer_law'
      ORDER BY p.date ASC, p.friction_domain ASC, p.event_id ASC
    `
  },
  {
    name: 'v_software_survival_panel',
    sql: `
      CREATE VIEW v_software_survival_panel AS
      SELECT
        c.product_id,
        c.name,
        c.vendor_org_id,
        c.vendor_name,
        c.segment,
        c.business_category,
        c.release_year,
        c.release_decade,
        c.era_class,
        c.initial_distribution_model,
        c.current_distribution_model,
        c.initial_monetization_model,
        c.current_monetization_model,
        c.ownership_revocability_tier,
        c.pricing_shift_year,
        c.lifecycle_status,
        c.failure_or_exit_year,
        c.failure_mechanism,
        c.observed_end_year,
        c.observed_lifespan_years,
        MAX(0.5, CAST(c.observed_lifespan_years AS REAL)) AS analysis_duration_years,
        c.is_terminal_death,
        c.is_distressed_or_dead,
        CASE
          WHEN c.lifecycle_status IN ('sunset', 'failed_bankrupt') THEN 1
          WHEN c.lifecycle_status = 'acquired' THEN 2
          ELSE 0
        END AS competing_event_code,
        CASE
          WHEN c.release_year BETWEEN 1948 AND 1989 THEN '1948-1989'
          WHEN c.release_year BETWEEN 1990 AND 2007 THEN '1990-2007'
          WHEN c.release_year BETWEEN 2008 AND 2021 THEN '2008-2021'
          WHEN c.release_year >= 2022 THEN '2022-2026'
          ELSE 'other'
        END AS launch_epoch,
        CASE WHEN c.release_year >= 2022 THEN 1 ELSE 0 END AS is_ai_era_launch_2022_plus,
        CASE
          WHEN c.initial_distribution_model IN (
            'physical_media_floppy_cd',
            'open_source_package',
            'digital_download_perpetual',
            'local_first_sovereign'
          ) THEN 'init_offline_or_oss_perpetual'
          WHEN c.initial_distribution_model IN (
            'mainframe_bundled',
            'digital_game_storefront'
          ) THEN 'init_bundled_or_drm_storefront'
          WHEN c.initial_distribution_model IN (
            'web_saas',
            'ai_native_agent',
            'mobile_app_store',
            'desktop_subscription'
          ) THEN 'init_cloud_mobile_or_ai_tethered'
          ELSE 'other'
        END AS initial_ownership_regime,
        CASE
          WHEN (
            c.initial_distribution_model IN (
              'physical_media_floppy_cd',
              'open_source_package',
              'digital_download_perpetual',
              'local_first_sovereign'
            )
            AND c.ownership_revocability_tier IN ('drm_tethered', 'cloud_revocable')
          ) OR (
            c.initial_distribution_model IN ('mainframe_bundled', 'digital_game_storefront')
            AND c.ownership_revocability_tier = 'cloud_revocable'
          ) THEN 'eroded_to_tethered_or_cloud'
          WHEN c.initial_distribution_model IN (
            'mainframe_bundled',
            'digital_game_storefront',
            'web_saas',
            'ai_native_agent',
            'mobile_app_store',
            'desktop_subscription'
          ) AND c.ownership_revocability_tier = 'offline_perpetual' THEN 'opened_to_offline'
          ELSE 'stable'
        END AS revocability_ratchet_direction,
        CASE
          WHEN c.initial_monetization_model IN ('perpetual_owned', 'perpetual_plus_maintenance') THEN 1
          ELSE 0
        END AS is_initial_perpetual,
        CASE
          WHEN c.initial_monetization_model IN ('perpetual_owned', 'perpetual_plus_maintenance')
            AND c.current_monetization_model IN (
              'seat_subscription',
              'annual_license_key',
              'usage_or_credit_consumption',
              'outcome_based'
            )
          THEN 1
          ELSE 0
        END AS is_broad_recurring_switcher,
        CASE
          WHEN c.initial_monetization_model IN ('perpetual_owned', 'perpetual_plus_maintenance')
            AND c.current_monetization_model IN (
              'seat_subscription',
              'annual_license_key',
              'usage_or_credit_consumption',
              'outcome_based'
            )
            AND c.pricing_shift_year IS NOT NULL
          THEN c.pricing_shift_year - c.release_year
          ELSE NULL
        END AS switch_age_years,
        c.perpetual_to_subscription_flag,
        c.is_ai_native_2022_plus_flag,
        c.is_cloud_revocable_flag,
        c.is_offline_perpetual_flag,
        c.is_sovereign_or_oss_flag,
        c.evidence_tier,
        c.source_count
      FROM v_software_product_cohort c
      ORDER BY c.segment ASC, c.release_year ASC, c.product_id ASC
    `
  },
  {
    name: 'v_saas_market_panel',
    sql: `
      CREATE VIEW v_saas_market_panel AS
      SELECT
        s.snapshot_id,
        s.org_id,
        o.name AS org_name,
        o.country_iso2 AS org_country_iso2,
        o.sec_cik AS org_sec_cik,
        s.ticker_or_cohort,
        s.period,
        s.period_kind,
        s.filing_type,
        s.period_end_date,
        s.era_class,
        s.segment,
        s.revenue_usd_m,
        s.yoy_growth_pct,
        s.gross_margin_pct,
        s.operating_margin_pct,
        s.fcf_margin_pct,
        s.rd_pct_revenue,
        s.sbc_pct_revenue,
        s.net_dollar_retention_pct,
        s.ndr_disclosure_status,
        s.rule_of_40_pct,
        s.sm_pct_revenue,
        s.cac_payback_months,
        s.cac_payback_method,
        s.ev_ntm_revenue_multiple,
        s.ev_multiple_basis,
        s.pricing_model_type,
        s.ai_pricing_shift_notes,
        s.evidence_tier,
        s.source_id,
        ps.canonical_url AS source_url,
        ps.content_sha256 AS source_sha256,
        CASE WHEN s.period_kind = 'annual' THEN 1 ELSE 0 END AS is_annual_flag,
        CASE WHEN s.period_kind = 'quarterly' THEN 1 ELSE 0 END AS is_quarterly_flag,
        CASE WHEN s.period_kind = 'benchmark_cohort' THEN 1 ELSE 0 END AS is_benchmark_flag,
        CASE
          WHEN s.org_id IN ('hashicorp', 'splunk', 'new-relic', 'zendesk', 'confluent') THEN 1
          ELSE 0
        END AS is_exited_control_flag,
        CASE WHEN s.era_class = 'ai_era' THEN 1 ELSE 0 END AS is_ai_era_flag,
        CASE
          WHEN s.rule_of_40_pct IS NULL THEN NULL
          WHEN s.rule_of_40_pct >= 40 THEN 1
          ELSE 0
        END AS is_rule_of_40_pass,
        CASE
          WHEN s.fcf_margin_pct IS NOT NULL AND s.operating_margin_pct IS NOT NULL
          THEN ROUND(s.fcf_margin_pct - s.operating_margin_pct, 2)
          ELSE NULL
        END AS gaap_op_to_fcf_sbc_wedge_pp
      FROM saas_market_panel s
      LEFT JOIN orgs o ON o.id = s.org_id
      JOIN sources ps ON ps.source_id = s.source_id
      ORDER BY s.org_id ASC, s.period_kind ASC, s.period ASC
    `
  },
  {
    name: 'v_saas_benchmarks_and_pivots',
    sql: `
      CREATE VIEW v_saas_benchmarks_and_pivots AS
      SELECT
        s.snapshot_id,
        s.org_id,
        o.name AS org_name,
        o.country_iso2 AS org_country_iso2,
        o.sec_cik AS org_sec_cik,
        s.ticker_or_cohort,
        s.period,
        s.period_kind,
        s.filing_type,
        s.period_end_date,
        s.era_class,
        s.segment,
        COALESCE(s.revenue_usd_m, a.revenue_usd_m) AS revenue_usd_m,
        COALESCE(s.yoy_growth_pct, a.yoy_growth_pct) AS yoy_growth_pct,
        COALESCE(s.gross_margin_pct, a.gross_margin_pct) AS gross_margin_pct,
        COALESCE(s.operating_margin_pct, a.operating_margin_pct) AS operating_margin_pct,
        COALESCE(s.fcf_margin_pct, a.fcf_margin_pct) AS fcf_margin_pct,
        COALESCE(s.rd_pct_revenue, a.rd_pct_revenue) AS rd_pct_revenue,
        COALESCE(s.sbc_pct_revenue, a.sbc_pct_revenue) AS sbc_pct_revenue,
        s.net_dollar_retention_pct,
        s.ndr_disclosure_status,
        COALESCE(s.rule_of_40_pct, a.rule_of_40_pct) AS rule_of_40_pct,
        COALESCE(s.sm_pct_revenue, a.sm_pct_revenue) AS sm_pct_revenue,
        s.cac_payback_months,
        s.cac_payback_method,
        s.ev_ntm_revenue_multiple,
        s.ev_multiple_basis,
        s.pricing_model_type,
        s.ai_pricing_shift_notes,
        s.evidence_tier,
        s.source_id,
        ps.canonical_url AS source_url,
        ps.content_sha256 AS source_sha256,
        a.snapshot_id AS matched_annual_snapshot_id,
        CASE
          WHEN s.yoy_growth_pct IS NOT NULL AND s.fcf_margin_pct IS NOT NULL
          THEN ROUND(2 * s.yoy_growth_pct + s.fcf_margin_pct, 2)
          ELSE NULL
        END AS rule_of_x_2x,
        CASE
          WHEN s.ev_ntm_revenue_multiple IS NOT NULL AND s.rule_of_40_pct IS NOT NULL AND s.rule_of_40_pct > 0
          THEN ROUND(s.ev_ntm_revenue_multiple / s.rule_of_40_pct, 4)
          ELSE NULL
        END AS ev_to_rule_of_40_ratio,
        CASE
          WHEN s.net_dollar_retention_pct IS NULL THEN NULL
          WHEN s.net_dollar_retention_pct < 100 THEN 1
          ELSE 0
        END AS is_sub_100_ndr_contraction,
        CASE
          WHEN s.snapshot_id LIKE 'saas-bench-pivot-%' THEN 1
          ELSE 0
        END AS is_ai_pricing_pivot_case,
        CASE
          WHEN s.org_id IS NULL THEN 1
          ELSE 0
        END AS is_cohort_index_row
      FROM saas_market_panel s
      LEFT JOIN saas_market_panel a
        ON a.org_id = s.org_id
       AND a.period = substr(s.period, 1, 4)
       AND a.period_kind = 'annual'
      LEFT JOIN orgs o ON o.id = s.org_id
      JOIN sources ps ON ps.source_id = s.source_id
      WHERE s.period_kind = 'benchmark_cohort'
      ORDER BY is_cohort_index_row DESC, is_ai_pricing_pivot_case DESC, s.ticker_or_cohort ASC, s.period ASC
    `
  },
  {
    name: 'v_ai_micro_saas_saturation_panel',
    sql: `
      CREATE VIEW v_ai_micro_saas_saturation_panel AS
      SELECT
        'supply_velocity' AS panel_dimension,
        s.record_id,
        '2D' AS ring,
        s.registry_source AS source_regime,
        s.segment,
        s.metric_name,
        s.period,
        s.value,
        s.value AS signed_value,
        s.unit,
        s.source_id,
        s.source_title,
        src.canonical_url AS source_url
      FROM v_software_supply_series s
      INNER JOIN sources src ON src.source_id = s.source_id
      WHERE s.source_id LIKE 'src-p1103-%'
        AND (
          s.registry_source IN ('yc_directory', 'github', 'npm')
          OR (
            s.registry_source = 'other_open_registry'
            AND (
              s.metric_name LIKE 'vercel_%'
              OR s.metric_name LIKE 'supabase_%'
              OR s.metric_name LIKE 'stripe_%'
            )
          )
        )
      UNION ALL
      SELECT
        'distribution_funnel_decay' AS panel_dimension,
        sl.record_id,
        '1B' AS ring,
        'p3_12_slopification_and_ctr' AS source_regime,
        sl.segment,
        sl.metric_name,
        sl.period,
        sl.value,
        sl.value AS signed_value,
        sl.unit,
        sl.source_id,
        sl.source_title,
        sl.source_url
      FROM v_slopification_indicators sl
      WHERE sl.source_id IN (
        'src-pew-research-ai-overviews-ctr-2025',
        'src-cloudflare-radar-yir-2026',
        'src-imperva-bad-bot-reports-2019-2026',
        'src-stack-exchange-qa-collapse-2026'
      )
      UNION ALL
      SELECT
        'distribution_funnel_decay' AS panel_dimension,
        s.record_id,
        '2D' AS ring,
        'p11_03_search_ctr_triangulation' AS source_regime,
        s.segment,
        s.metric_name,
        s.period,
        s.value,
        CASE
          WHEN s.metric_name LIKE 'ahrefs_%_decline_pct' THEN -s.value
          ELSE s.value
        END AS signed_value,
        s.unit,
        s.source_id,
        s.source_title,
        src.canonical_url AS source_url
      FROM v_software_supply_series s
      INNER JOIN sources src ON src.source_id = s.source_id
      WHERE s.source_id LIKE 'src-p1103-%'
        AND (s.metric_name LIKE 'sparktoro_%' OR s.metric_name LIKE 'ahrefs_%')
      UNION ALL
      SELECT
        'thin_wrapper_churn_and_mortality' AS panel_dimension,
        s.record_id,
        '2D' AS ring,
        CASE
          WHEN s.registry_source = 'product_hunt' THEN 'product_hunt_graveyard_deadpool'
          WHEN s.metric_name LIKE 'chartmogul_%' THEN 'chartmogul_private_saas'
          WHEN s.metric_name LIKE 'revenuecat_%' THEN 'revenuecat_subscription_apps'
          ELSE 'a16z_top100_turnover'
        END AS source_regime,
        s.segment,
        s.metric_name,
        s.period,
        s.value,
        CASE
          WHEN s.metric_name = 'chartmogul_arr_growth_bottom25_index_pct' THEN ROUND(s.value - 100.0, 2)
          WHEN s.metric_name LIKE 'chartmogul_2026_net_new_customer_decline_%' THEN -s.value
          ELSE s.value
        END AS signed_value,
        s.unit,
        s.source_id,
        s.source_title,
        src.canonical_url AS source_url
      FROM v_software_supply_series s
      INNER JOIN sources src ON src.source_id = s.source_id
      WHERE s.source_id LIKE 'src-p1103-%'
        AND (
          s.registry_source = 'product_hunt'
          OR s.metric_name LIKE 'chartmogul_%'
          OR s.metric_name LIKE 'revenuecat_%'
          OR s.metric_name LIKE 'a16z_%'
        )
      UNION ALL
      SELECT
        'incumbent_cac_overlay' AS panel_dimension,
        'p1102-cac-' || b.cac_payback_method || '-' || b.period AS record_id,
        '2D' AS ring,
        b.cac_payback_method AS source_regime,
        'b2b_web_saas' AS segment,
        'saas_cac_payback_months_mean' AS metric_name,
        b.period,
        ROUND(AVG(b.cac_payback_months), 2) AS value,
        ROUND(AVG(b.cac_payback_months), 2) AS signed_value,
        'months_cac_payback_mean' AS unit,
        MIN(b.source_id) AS source_id,
        src.title AS source_title,
        src.canonical_url AS source_url
      FROM v_saas_benchmarks_and_pivots b
      INNER JOIN sources src ON src.source_id = (
        SELECT MIN(b2.source_id)
        FROM v_saas_benchmarks_and_pivots b2
        WHERE b2.cac_payback_months IS NOT NULL
          AND b2.period = b.period
          AND b2.cac_payback_method = b.cac_payback_method
      )
      WHERE b.cac_payback_months IS NOT NULL
      GROUP BY b.period, b.cac_payback_method, src.title, src.canonical_url
      ORDER BY panel_dimension ASC, source_regime ASC, metric_name ASC, period ASC
    `
  },
  {
    name: 'v_post_ai_archetypes',
    sql: `
      CREATE VIEW v_post_ai_archetypes AS
      SELECT
        a.id,
        a.name,
        a.archetype_class,
        a.is_negative_control,
        a.distribution_channel,
        a.monetization_and_ownership_model,
        a.code_commoditization_exposure_1_5,
        (6 - a.code_commoditization_exposure_1_5) AS code_insulation_1_5,
        a.non_code_moat_strength_1_5,
        a.ownership_backlash_resilience_1_5,
        a.distribution_cac_defensibility_1_5,
        a.target_horizon_window,
        a.linked_rings,
        a.linked_blocker_ids,
        a.empirical_analog_product_ids,
        a.steelmanned_failure_mode,
        a.bull_confirmation_trigger,
        a.bear_falsification_trigger,
        a.evidence_tier,
        a.source_ids,
        json_array_length(COALESCE(a.linked_rings, '[]')) AS linked_ring_count,
        json_array_length(COALESCE(a.linked_blocker_ids, '[]')) AS linked_blocker_count,
        json_array_length(COALESCE(a.source_ids, '[]')) AS source_count,
        (
          SELECT COUNT(*)
          FROM json_each(COALESCE(a.empirical_analog_product_ids, '[]')) je
          INNER JOIN software_product_cohort c ON c.product_id = je.value
        ) AS analog_count,
        (
          SELECT COUNT(*)
          FROM json_each(COALESCE(a.empirical_analog_product_ids, '[]')) je
          INNER JOIN software_product_cohort c ON c.product_id = je.value
          WHERE c.lifecycle_status IN ('active', 'acquired')
        ) AS active_or_acquired_analog_count,
        (
          SELECT COUNT(*)
          FROM json_each(COALESCE(a.empirical_analog_product_ids, '[]')) je
          INNER JOIN software_product_cohort c ON c.product_id = je.value
          WHERE c.lifecycle_status IN ('failed_bankrupt', 'sunset', 'zombie')
        ) AS non_survivor_analog_count,
        (
          SELECT COUNT(*)
          FROM json_each(COALESCE(a.empirical_analog_product_ids, '[]')) je
          INNER JOIN software_product_cohort c ON c.product_id = je.value
          WHERE c.ownership_revocability_tier = 'offline_perpetual'
        ) AS offline_perpetual_analog_count
      FROM post_ai_archetypes a
      ORDER BY a.is_negative_control ASC, a.id ASC
    `
  },
  {
    name: 'v_saas_equilibrium_panel',
    sql: `
      CREATE VIEW v_saas_equilibrium_panel AS
      SELECT
        a.snapshot_id,
        a.org_id,
        a.org_name,
        a.org_country_iso2,
        a.org_sec_cik,
        a.ticker_or_cohort,
        a.period,
        CAST(a.period AS INTEGER) AS fiscal_year_int,
        a.filing_type,
        a.period_end_date,
        a.era_class,
        a.is_ai_era_flag,
        a.segment,
        a.pricing_model_type,
        CASE
          WHEN a.pricing_model_type = 'per_seat' THEN 'per_seat'
          ELSE 'non_seat_hybrid_usage_outcome'
        END AS pricing_cohort_binary,
        CASE WHEN a.org_id = 'palantir' THEN 1 ELSE 0 END AS is_pltr_outcome_outlier,
        a.is_exited_control_flag,
        CASE
          WHEN EXISTS (
            SELECT 1
            FROM v_saas_benchmarks_and_pivots p
            WHERE p.is_ai_pricing_pivot_case = 1
              AND p.org_id = a.org_id
          ) THEN 1
          ELSE 0
        END AS has_ai_pricing_pivot_flag,
        a.revenue_usd_m,
        a.yoy_growth_pct,
        a.gross_margin_pct,
        a.operating_margin_pct,
        a.fcf_margin_pct,
        a.rd_pct_revenue,
        a.sbc_pct_revenue,
        a.sm_pct_revenue,
        a.rule_of_40_pct,
        a.is_rule_of_40_pass,
        a.gaap_op_to_fcf_sbc_wedge_pp,
        CASE
          WHEN a.yoy_growth_pct IS NOT NULL AND a.fcf_margin_pct IS NOT NULL
          THEN ROUND(2 * a.yoy_growth_pct + a.fcf_margin_pct, 2)
          ELSE NULL
        END AS rule_of_x_2x,
        CASE
          WHEN a.sm_pct_revenue IS NOT NULL AND a.rd_pct_revenue IS NOT NULL AND a.rd_pct_revenue > 0
          THEN ROUND(a.sm_pct_revenue / a.rd_pct_revenue, 4)
          ELSE NULL
        END AS sm_to_rd_ratio,
        b.snapshot_id AS benchmark_snapshot_id,
        b.ticker_or_cohort AS benchmark_ticker,
        b.net_dollar_retention_pct,
        b.ndr_disclosure_status,
        CASE
          WHEN b.ndr_disclosure_status = 'exact_disclosed' THEN b.net_dollar_retention_pct
          ELSE NULL
        END AS ndr_exact_disclosed_pct,
        b.cac_payback_months,
        b.cac_payback_method,
        CASE
          WHEN b.cac_payback_method = 'gaap_implied_gm_adjusted' THEN b.cac_payback_months
          ELSE NULL
        END AS cac_payback_gaap_implied_mo,
        b.ev_ntm_revenue_multiple,
        b.ev_multiple_basis,
        CASE
          WHEN b.ev_multiple_basis IS NOT NULL AND b.ev_multiple_basis <> 'trailing_ltm'
          THEN b.ev_ntm_revenue_multiple
          ELSE NULL
        END AS ev_multiple_forward_ntm,
        a.evidence_tier,
        a.source_id,
        b.source_id AS benchmark_source_id
      FROM v_saas_market_panel a
      LEFT JOIN v_saas_benchmarks_and_pivots b
        ON a.org_id = b.org_id
       AND a.period = b.period
       AND b.is_cohort_index_row = 0
       AND b.is_ai_pricing_pivot_case = 0
      WHERE a.period_kind = 'annual'
      ORDER BY a.org_id ASC, fiscal_year_int ASC
    `
  },
  {
    name: 'v_software_saas_forecast_scorecard',
    sql: `
      CREATE VIEW v_software_saas_forecast_scorecard AS
      SELECT *
      FROM v_forecast_scorecard
      WHERE forecast_domain = 'software_and_saas_evolution'
      ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
    `
  }
]

export const buildDatabase = (rootDir: string, distDir = join(rootDir, 'dist')): BuildDbResult => {
  const report = validateDataset(rootDir)
  if (!report.ok) {
    const sample = report.errors
      .slice(0, 10)
      .map((e) => `  [${e.pass}] ${e.location}: ${e.message}`)
      .join('\n')
    throw new Error(`Cannot build DB: validation failed with ${report.errors.length} error(s):\n${sample}`)
  }

  mkdirSync(distDir, { recursive: true })
  const viewsDir = join(distDir, 'views')
  const schemasDir = join(distDir, 'schemas')
  mkdirSync(viewsDir, { recursive: true })

  const dbPath = join(distDir, 'ai-research.sqlite')
  const tmpPath = join(distDir, 'ai-research.tmp.sqlite')
  rmSync(tmpPath, { force: true })

  const db = new Database(tmpPath)
  let ftsIndexedRows = 0

  try {
    db.exec('PRAGMA journal_mode = OFF;')
    db.exec('PRAGMA synchronous = OFF;')
    db.exec('PRAGMA foreign_keys = ON;')

    db.exec(`
      CREATE VIRTUAL TABLE search_index USING fts5(
        entity_type,
        entity_id,
        title,
        body,
        tokenize = 'porter unicode61'
      );
    `)

    const insertFts = db.prepare('INSERT INTO search_index (entity_type, entity_id, title, body) VALUES (?, ?, ?, ?)')

    for (const spec of DATASET_MANIFEST) {
      const rows = report.parsed[spec.table]
      const cols = collectColumns(rows, spec.primaryKey, spec.schema)
      const colDefs = cols.map((col) => {
        const sqlType = inferColumnSqlType(rows, col)
        const pk = spec.primaryKey === col ? ' PRIMARY KEY' : ''
        return `"${col}" ${sqlType}${pk}`
      })
      db.exec(`CREATE TABLE "${spec.table}" (${colDefs.join(', ')});`)

      if (rows.length > 0) {
        const placeholders = cols.map(() => '?').join(', ')
        const quotedCols = cols.map((c) => `"${c}"`).join(', ')
        const stmt = db.prepare(`INSERT INTO "${spec.table}" (${quotedCols}) VALUES (${placeholders})`)

        const tx = db.transaction((batch: readonly ParsedRow[]) => {
          for (let i = 0; i < batch.length; i += 1) {
            const row = batch[i]
            if (!row) continue
            const values = cols.map((c) => toSqliteValue(row[c]))
            stmt.run(...values)

            if (spec.searchFields) {
              const entityId = spec.primaryKey !== null ? String(row[spec.primaryKey] ?? i) : `${spec.table}-${i}`
              const title = String(row[spec.searchFields.title] ?? entityId)
              const bodyParts = spec.searchFields.body
                .map((f) => row[f])
                .filter((v) => v !== null && v !== undefined)
                .map((v) => (typeof v === 'string' ? v : JSON.stringify(v)))
              insertFts.run(spec.table, entityId, title, bodyParts.join(' | '))
              ftsIndexedRows += 1
            }
          }
        })
        tx(rows)
      }
    }

    for (const view of ANALYTICAL_VIEWS_SQL) {
      db.exec(view.sql)
    }

    const integrityRow = db.query('PRAGMA integrity_check;').get() as { integrity_check?: string } | null
    if (integrityRow?.integrity_check !== 'ok') {
      throw new Error(`SQLite integrity_check failed: ${JSON.stringify(integrityRow)}`)
    }

    // Export static JSON view slices for Astro/React observatory
    const viewsWritten: string[] = []
    for (const view of ANALYTICAL_VIEWS_SQL) {
      const viewRows = db.query(`SELECT * FROM "${view.name}"`).all()
      const outPath = join(viewsDir, `${view.name}.json`)
      writeFileSync(outPath, `${JSON.stringify(viewRows, null, 2)}\n`, 'utf-8')
      viewsWritten.push(outPath)
    }

    const summaryPath = join(viewsDir, 'summary.json')
    writeFileSync(
      summaryPath,
      `${JSON.stringify(
        {
          generated_at: new Date().toISOString(),
          total_rows: report.totalRows,
          fts_indexed_rows: ftsIndexedRows,
          counts: report.counts
        },
        null,
        2
      )}\n`,
      'utf-8'
    )
    viewsWritten.push(summaryPath)

    // Emit Zod v4 JSON Schemas and MLCommons Croissant FAIR metadata
    const schemasWritten = emitJsonSchemas(schemasDir).length
    const croissantEntries: CroissantFileEntry[] = DATASET_MANIFEST.map((spec) => ({
      table: spec.table,
      filePath: spec.filePath,
      format: spec.format,
      rowCount: report.counts[spec.table],
      sha256: report.loaded[spec.table].sha256
    }))
    const croissantPath = join(distDir, 'croissant.json')
    writeFileSync(croissantPath, `${JSON.stringify(buildCroissantMetadata(croissantEntries), null, 2)}\n`, 'utf-8')

    db.close()
    renameSync(tmpPath, dbPath)

    return {
      dbPath,
      schemasWritten,
      viewsWritten,
      croissantPath,
      ftsIndexedRows,
      totalRows: report.totalRows
    }
  } catch (err) {
    db.close()
    rmSync(tmpPath, { force: true })
    throw err
  }
}
