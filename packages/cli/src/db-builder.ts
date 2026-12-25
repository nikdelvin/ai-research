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

const collectColumns = (rows: readonly ParsedRow[], primaryKey: string | null): string[] => {
  const cols = new Set<string>()
  if (primaryKey !== null) cols.add(primaryKey)
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      cols.add(key)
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
        kf.dossier_path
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
      const cols = collectColumns(rows, spec.primaryKey)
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
