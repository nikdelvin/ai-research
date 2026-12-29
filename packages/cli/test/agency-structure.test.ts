import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { analyzeAgencyStructure, formatAgencyStructureReport } from '../src/agency-structure.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildSyntheticAgencyDb = (): Database => {
  const db = new Database(':memory:')
  db.exec(`
    CREATE TABLE orgs (id TEXT PRIMARY KEY, name TEXT, org_type TEXT);
    CREATE TABLE key_figures (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      cohorts TEXT NOT NULL,
      primary_org_id TEXT NOT NULL
    );
    CREATE TABLE figure_relationships (
      edge_id TEXT PRIMARY KEY,
      source_figure_id TEXT NOT NULL,
      target_figure_id TEXT NOT NULL,
      relation_type TEXT NOT NULL,
      tension_or_alliance TEXT NOT NULL,
      start_year INTEGER,
      end_year INTEGER,
      source_id TEXT NOT NULL
    );
    CREATE TABLE figure_stance_shifts (
      shift_id TEXT PRIMARY KEY,
      figure_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      earlier_date TEXT NOT NULL,
      later_date TEXT NOT NULL,
      revealed_action_alignment TEXT NOT NULL,
      source_ids TEXT NOT NULL
    );
    CREATE TABLE models (id TEXT PRIMARY KEY, org_id TEXT NOT NULL, openness_level TEXT NOT NULL);
    CREATE TABLE models_tier2 (id TEXT PRIMARY KEY, org_id TEXT NOT NULL, openness_level TEXT NOT NULL);
    CREATE TABLE claim_audits (claim_id TEXT PRIMARY KEY, issuer_org_id TEXT NOT NULL, verification_status TEXT NOT NULL);
    CREATE TABLE structured_financing_deals (
      deal_id TEXT PRIMARY KEY,
      deal_type TEXT NOT NULL,
      sponsor_org_id TEXT NOT NULL,
      principal_or_commitment_usd_b REAL
    );
    CREATE TABLE sources (source_id TEXT PRIMARY KEY, content_sha256 TEXT);
    CREATE TABLE cross_ring_mechanisms (id TEXT PRIMARY KEY);
    CREATE TABLE blockers (id TEXT PRIMARY KEY, "order" INTEGER, name TEXT, current_severity_1_5 INTEGER);
    CREATE TABLE regimes (id TEXT PRIMARY KEY, name TEXT);
    CREATE TABLE forecasts (forecast_id TEXT PRIMARY KEY);
    CREATE TABLE supply_chokepoints (
      id TEXT PRIMARY KEY,
      dominant_geography TEXT,
      top_country_concentration_pct REAL,
      lead_time_to_diversify_years REAL,
      estimated_global_halt_months_if_failed REAL
    );
    CREATE TABLE robot_platforms (
      id TEXT PRIMARY KEY,
      name TEXT,
      org_id TEXT,
      verified_annual_shipments_units INTEGER
    );
    CREATE TABLE v_chip_supply_quarterly (
      period_quarter TEXT,
      cumulative_h100_eq_millions REAL,
      nvidia_cumulative_h100_eq_millions REAL,
      nvidia_h100_eq_share_pct REAL,
      cumulative_priced_capex_usd_b REAL
    );
    CREATE TABLE v_governance_forensics_sbc (
      org_id TEXT,
      fiscal_period TEXT,
      period_kind TEXT,
      period_end_date TEXT,
      capex_usd_b REAL,
      free_cash_flow_usd_b REAL,
      stock_based_compensation_usd_b REAL,
      share_repurchases_usd_b REAL,
      sbc_adjusted_fcf_usd_b REAL,
      buyback_to_sbc_ratio REAL
    );
    CREATE TABLE v_forecast_scorecard (
      forecast_id TEXT,
      forecaster_type TEXT,
      forecast_domain TEXT,
      horizon_bucket TEXT,
      probability_0_to_1 REAL,
      probability_low_0_to_1 REAL,
      probability_high_0_to_1 REAL
    );
    CREATE VIEW v_claim_audits AS SELECT issuer_org_id, verification_status FROM claim_audits;
    CREATE VIEW v_figure_relationships AS
      SELECT fr.edge_id, fr.source_figure_id, fr.target_figure_id, fr.relation_type, fr.tension_or_alliance,
             fr.start_year, fr.end_year, 1 AS is_cross_cohort, fr.source_id
      FROM figure_relationships fr;
    CREATE VIEW v_figure_stance_shifts AS
      SELECT fss.shift_id, fss.figure_id, kf.primary_org_id, kf.cohorts, fss.topic, fss.earlier_date, fss.later_date,
             2.0 AS shift_span_years, fss.revealed_action_alignment, 2 AS source_count, 2 AS verified_sha_source_count
      FROM figure_stance_shifts fss JOIN key_figures kf ON kf.id = fss.figure_id;
    CREATE VIEW v_figure_agency_structure_panel AS
      SELECT
        kf.id AS figure_id,
        kf.full_name,
        kf.cohorts,
        kf.primary_org_id,
        o.name AS primary_org_name,
        o.org_type AS primary_org_type,
        (SELECT COUNT(*) FROM figure_relationships fr WHERE fr.target_figure_id = kf.id) AS rel_in_degree,
        (SELECT COUNT(*) FROM figure_relationships fr WHERE fr.source_figure_id = kf.id) AS rel_out_degree,
        (SELECT COUNT(*) FROM figure_relationships fr WHERE fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id) AS rel_total_degree,
        (SELECT COUNT(*) FROM figure_relationships fr WHERE (fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id) AND (fr.relation_type IN ('board_governance_conflict', 'litigation_adversary') OR fr.tension_or_alliance = 'tension_or_schism')) AS schism_or_litigation_edge_count,
        (SELECT COUNT(*) FROM figure_relationships fr WHERE (fr.source_figure_id = kf.id OR fr.target_figure_id = kf.id) AND fr.relation_type IN ('capital_investor', 'supply_chain_dependency')) AS capital_or_spof_edge_count,
        (SELECT COUNT(*) FROM figure_stance_shifts fss WHERE fss.figure_id = kf.id) AS shift_total,
        (SELECT COUNT(*) FROM figure_stance_shifts fss WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'consistent') AS shift_consistent,
        (SELECT COUNT(*) FROM figure_stance_shifts fss WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'evolved_openly') AS shift_evolved_openly,
        (SELECT COUNT(*) FROM figure_stance_shifts fss WHERE fss.figure_id = kf.id AND fss.revealed_action_alignment = 'reversed_or_diverged') AS shift_reversed,
        ((SELECT COUNT(*) FROM models m WHERE m.org_id = kf.primary_org_id) + (SELECT COUNT(*) FROM models_tier2 m2 WHERE m2.org_id = kf.primary_org_id)) AS org_models_total,
        ((SELECT COUNT(*) FROM models m WHERE m.org_id = kf.primary_org_id AND (m.openness_level LIKE 'L1%' OR m.openness_level LIKE 'L2%' OR m.openness_level LIKE 'L3%' OR m.openness_level LIKE 'L4%')) + (SELECT COUNT(*) FROM models_tier2 m2 WHERE m2.org_id = kf.primary_org_id AND (m2.openness_level LIKE 'L1%' OR m2.openness_level LIKE 'L2%' OR m2.openness_level LIKE 'L3%' OR m2.openness_level LIKE 'L4%'))) AS org_open_weight_models,
        (SELECT COUNT(*) FROM claim_audits ca WHERE ca.issuer_org_id = kf.primary_org_id) AS org_claim_audits,
        (SELECT COUNT(*) FROM claim_audits ca WHERE ca.issuer_org_id = kf.primary_org_id AND ca.verification_status IN ('inflated_or_cherrypicked', 'falsified')) AS org_inflated_or_falsified_claims,
        (SELECT COUNT(*) FROM structured_financing_deals sfd WHERE sfd.sponsor_org_id = kf.primary_org_id) AS org_structured_deals,
        (SELECT ROUND(COALESCE(SUM(sfd.principal_or_commitment_usd_b), 0), 3) FROM structured_financing_deals sfd WHERE sfd.sponsor_org_id = kf.primary_org_id) AS org_structured_deals_usd_b,
        (SELECT gfs.fiscal_period FROM v_governance_forensics_sbc gfs WHERE gfs.org_id = kf.primary_org_id ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC LIMIT 1) AS org_latest_fiscal_period,
        (SELECT gfs.capex_usd_b FROM v_governance_forensics_sbc gfs WHERE gfs.org_id = kf.primary_org_id ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC LIMIT 1) AS org_latest_capex_usd_b,
        (SELECT gfs.sbc_adjusted_fcf_usd_b FROM v_governance_forensics_sbc gfs WHERE gfs.org_id = kf.primary_org_id ORDER BY gfs.period_end_date DESC, CASE WHEN gfs.period_kind = 'quarterly' THEN 0 ELSE 1 END ASC LIMIT 1) AS org_latest_sbc_adj_fcf_usd_b,
        (SELECT MAX(rp.verified_annual_shipments_units) FROM robot_platforms rp WHERE rp.org_id = kf.primary_org_id) AS org_verified_robot_shipments_max
      FROM key_figures kf
      LEFT JOIN orgs o ON o.id = kf.primary_org_id
      ORDER BY kf.id ASC;
  `)

  const insOrg = db.prepare('INSERT INTO orgs VALUES (?, ?, ?)')
  insOrg.run('nvidia', 'NVIDIA', 'chipmaker')
  insOrg.run('tsmc', 'TSMC', 'chipmaker')
  insOrg.run('deepseek', 'DeepSeek', 'frontier_lab')
  insOrg.run('anthropic', 'Anthropic', 'frontier_lab')
  insOrg.run('alphabet', 'Alphabet', 'hyperscaler')
  insOrg.run('google-deepmind', 'Google DeepMind', 'frontier_lab')
  insOrg.run('university-of-toronto', 'University of Toronto', 'academic')

  const insFig = db.prepare('INSERT INTO key_figures VALUES (?, ?, ?, ?)')
  insFig.run('jensen-huang', 'Jensen Huang', JSON.stringify(['hardware_spof_steward']), 'nvidia')
  insFig.run('cc-wei', 'C.C. Wei', JSON.stringify(['hardware_spof_steward']), 'tsmc')
  insFig.run('liang-wenfeng', 'Liang Wenfeng', JSON.stringify(['frontier_ai_leader']), 'deepseek')
  insFig.run('dario-amodei', 'Dario Amodei', JSON.stringify(['frontier_ai_leader']), 'anthropic')
  insFig.run('sundar-pichai', 'Sundar Pichai', JSON.stringify(['hyperscaler_allocator']), 'alphabet')
  insFig.run('demis-hassabis', 'Demis Hassabis', JSON.stringify(['frontier_ai_leader']), 'google-deepmind')
  insFig.run('geoffrey-hinton', 'Geoffrey Hinton', JSON.stringify(['foundational_scientist']), 'university-of-toronto')

  db.prepare('INSERT INTO figure_relationships VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'e1',
    'jensen-huang',
    'cc-wei',
    'supply_chain_dependency',
    'alliance',
    2000,
    null,
    'src-1'
  )
  db.prepare('INSERT INTO figure_relationships VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'e2',
    'dario-amodei',
    'sundar-pichai',
    'capital_investor',
    'neutral_institutional',
    2023,
    null,
    'src-2'
  )
  db.prepare('INSERT INTO figure_stance_shifts VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    's1',
    'geoffrey-hinton',
    'safety_vs_speed',
    '2016-01-01',
    '2023-05-01',
    'evolved_openly',
    '["src-1","src-2"]'
  )
  db.prepare('INSERT INTO figure_stance_shifts VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    's2',
    'dario-amodei',
    'safety_vs_speed',
    '2023-09-01',
    '2026-02-01',
    'reversed_or_diverged',
    '["src-1","src-2"]'
  )
  db.prepare('INSERT INTO figure_stance_shifts VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    's3',
    'liang-wenfeng',
    'open_vs_closed_weights',
    '2024-01-01',
    '2026-01-01',
    'consistent',
    '["src-1","src-2"]'
  )

  db.prepare('INSERT INTO models VALUES (?, ?, ?)').run('ds-v3', 'deepseek', 'L2_open_weights_permissive')
  db.prepare('INSERT INTO models_tier2 VALUES (?, ?, ?)').run('claude-4', 'anthropic', 'L0_closed_api')
  db.prepare('INSERT INTO v_chip_supply_quarterly VALUES (?, ?, ?, ?, ?)').run('2026-Q4', 27.85, 27.85, 100.0, 501.18)
  db.prepare('INSERT INTO v_chip_supply_quarterly VALUES (?, ?, ?, ?, ?)').run('2026-Q3', 33.24, 26.28, 79.07, 518.87)
  db.prepare('INSERT INTO v_governance_forensics_sbc VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    'alphabet',
    'Q3-FY2026',
    'quarterly',
    '2026-09-30',
    51.355,
    -9.065,
    8.63,
    10.0,
    -17.695,
    1.16
  )
  db.prepare('INSERT INTO v_governance_forensics_sbc VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    'nvidia',
    'Q3-FY2027',
    'quarterly',
    '2026-10-25',
    4.422,
    43.832,
    2.088,
    15.0,
    41.744,
    7.18
  )
  db.prepare('INSERT INTO supply_chokepoints VALUES (?, ?, ?, ?, ?)').run(
    'ndfeb-rare-earth-magnets',
    'China',
    90,
    7,
    24
  )
  db.prepare('INSERT INTO robot_platforms VALUES (?, ?, ?, ?)').run(
    'amazon-proteus-amr',
    'Amazon Proteus',
    'amazon',
    200000
  )
  db.prepare('INSERT INTO structured_financing_deals VALUES (?, ?, ?, ?)').run(
    'd1',
    'reverse_acquihire_license_hire',
    'alphabet',
    10.0
  )
  db.prepare('INSERT INTO blockers VALUES (?, ?, ?, ?)').run('blk/capex-depreciation-patience', 9, 'CapEx Trap', 4)
  db.prepare('INSERT INTO regimes VALUES (?, ?)').run('regime-b-jagged-tool-ai', 'Regime B')
  db.prepare('INSERT INTO v_forecast_scorecard VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    'fcst-pre-regime-b-2030',
    'ai_research_preregistered',
    'macro_regime',
    '2029_2030',
    0.32,
    0.22,
    0.44
  )
  return db
}

describe('agency-structure capstone synthesis analyzer', () => {
  test('selects latest complete chip quarter, avoids google-deepmind double-count, keeps pooled score null, and emits 8 cases + H1-H4', () => {
    const db = buildSyntheticAgencyDb()
    try {
      const report = analyzeAgencyStructure(db)
      expect(report.stepId).toBe('P6.06')
      expect(report.pooledAgencyVsStructureScore).toBeNull()
      expect(report.globalCounts.panelRows).toBe(7)
      expect(report.ring2SiliconAndSpof.latestCompleteQuarter?.periodQuarter).toBe('2026-Q3')
      expect(report.ring2SiliconAndSpof.partialLatestQuarter?.periodQuarter).toBe('2026-Q4')
      expect(report.ring2CapitalAndSpv.financialParents.filter((p) => p.orgId === 'alphabet').length).toBe(1)
      expect(report.ring2CapitalAndSpv.financialParents.some((p) => p.orgId === 'google-deepmind')).toBe(false)
      expect(report.counterfactualCases.length).toBe(8)
      expect(report.hypothesisTests.length).toBe(4)
      expect(report.ring4BlockersAndRegimes.regimes[0]?.p2030).toBe(0.32)
      const text = formatAgencyStructureReport(report)
      expect(text).toContain('Pooled agency score: null')
      expect(text).toContain('2026-Q3 complete')
      expect(text).toContain('partial 2026-Q4 excluded from share')
    } finally {
      db.close()
    }
  })

  test('adversarial falsification and empty robot/deal tables flip H1-H4 verdicts to refuted and render n/a dynamically', () => {
    const db = buildSyntheticAgencyDb()
    try {
      db.exec(`
        DELETE FROM structured_financing_deals;
        DELETE FROM robot_platforms;
        UPDATE v_chip_supply_quarterly SET nvidia_h100_eq_share_pct = 30.0 WHERE period_quarter = '2026-Q3';
        UPDATE models SET openness_level = 'L0_closed_api' WHERE org_id = 'deepseek';
        INSERT INTO models VALUES ('qwen-closed', 'alibaba-qwen', 'L0_closed_api');
        INSERT INTO figure_relationships VALUES ('e-cross-1', 'liang-wenfeng', 'dario-amodei', 'cofounder', 'alliance', 2024, null, 'src-x1');
        INSERT INTO figure_relationships VALUES ('e-cross-2', 'liang-wenfeng', 'sundar-pichai', 'capital_investor', 'alliance', 2024, null, 'src-x2');
        DELETE FROM figure_stance_shifts WHERE figure_id = 'dario-amodei';
      `)
      const report = analyzeAgencyStructure(db)
      const byId = new Map(report.hypothesisTests.map((h) => [h.id, h]))
      expect(byId.get('H1')?.verdict).toBe('refuted')
      expect(byId.get('H2')?.verdict).toBe('refuted')
      expect(byId.get('H3')?.verdict).toBe('refuted')
      expect(byId.get('H4')?.verdict).toBe('refuted')
      expect(byId.get('H3')?.keyMetrics).toContain(
        'structured_financing_deals=0; Western humanoids n/a vs Proteus n/a / FANUC n/a'
      )
    } finally {
      db.close()
    }
  })

  test('live dist/ai-research.sqlite produces valid 59-row P6.06 capstone synthesis report', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const report = analyzeAgencyStructure(db)
      expect(report.pooledAgencyVsStructureScore).toBeNull()
      expect(report.globalCounts.figures).toBe(59)
      expect(report.globalCounts.panelRows).toBe(59)
      expect(report.globalCounts.relationships).toBe(117)
      expect(report.globalCounts.stanceShifts).toBe(81)
      expect(report.ring2SiliconAndSpof.latestCompleteQuarter?.periodQuarter).toBe('2026-Q3')
      expect(report.ring2SiliconAndSpof.latestCompleteQuarter?.nvidiaH100EqSharePct).toBeCloseTo(79.07, 1)
      expect(report.counterfactualCases.length).toBe(8)
      expect(report.hypothesisTests.length).toBe(4)
      const byId = new Map(report.hypothesisTests.map((h) => [h.id, h]))
      expect(byId.get('H1')?.verdict).toBe('supported')
      expect(byId.get('H2')?.verdict).toBe('mixed_conditional')
      expect(byId.get('H3')?.verdict).toBe('supported')
      expect(byId.get('H4')?.verdict).toBe('supported')
      expect(
        byId
          .get('H3')
          ?.keyMetrics.some((m) => m.includes('Western humanoids 100–1,000 vs Proteus 200,000 / FANUC 110,000'))
      ).toBe(true)
      expect(report.networkSummary.chinaInGiantCount).toBe(0)
      expect(report.networkSummary.chinaCrossWestEdgeCount).toBe(0)
    } finally {
      db.close()
    }
  })

  test('empty Ring 3B with open Qwen flips H4 to refuted, and collapsed TSMC SPOF (20%) flips H1 to refuted (R4 D1)', () => {
    const emptyRing3b = buildSyntheticAgencyDb()
    try {
      emptyRing3b.exec(`
        DELETE FROM key_figures;
        DELETE FROM figure_relationships;
        DELETE FROM figure_stance_shifts;
        INSERT INTO models VALUES ('qwen-open', 'alibaba-qwen', 'L2_open_weights_permissive');
      `)
      const report = analyzeAgencyStructure(emptyRing3b)
      const byId = new Map(report.hypothesisTests.map((h) => [h.id, h]))
      expect(byId.get('H4')?.verdict).toBe('refuted')
    } finally {
      emptyRing3b.close()
    }

    const collapsedSpof = buildSyntheticAgencyDb()
    try {
      collapsedSpof
        .prepare('INSERT INTO supply_chokepoints VALUES (?, ?, ?, ?, ?)')
        .run('tsmc-advanced-node', 'Taiwan', 20, 4, 3)
      collapsedSpof
        .prepare('INSERT INTO v_governance_forensics_sbc VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run('tsmc', 'Q3-FY2026', 'quarterly', '2026-09-30', 10.0, 35.0, 3.0, 2.0, 32.0, 0.67)
      const report = analyzeAgencyStructure(collapsedSpof)
      const byId = new Map(report.hypothesisTests.map((h) => [h.id, h]))
      expect(byId.get('H1')?.verdict).toBe('refuted')
    } finally {
      collapsedSpof.close()
    }
  })
})
