import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { analyzeStanceShifts, formatStanceShiftsReport } from '../src/stance-shifts.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildSyntheticStanceDb = (): Database => {
  const db = new Database(':memory:')
  db.exec(`
    CREATE TABLE orgs (id TEXT PRIMARY KEY, name TEXT, org_type TEXT);
    CREATE TABLE key_figures (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      cohorts TEXT NOT NULL,
      primary_org_id TEXT NOT NULL
    );
    CREATE VIEW v_figure_stance_shifts AS
      SELECT shift_id, figure_id, primary_org_id, cohorts, topic, earlier_date, later_date,
             shift_span_years, revealed_action_alignment, source_count, verified_sha_source_count
      FROM raw_shifts;
    CREATE TABLE raw_shifts (
      shift_id TEXT PRIMARY KEY,
      figure_id TEXT NOT NULL,
      primary_org_id TEXT,
      cohorts TEXT,
      topic TEXT NOT NULL,
      earlier_date TEXT NOT NULL,
      later_date TEXT NOT NULL,
      shift_span_years REAL,
      revealed_action_alignment TEXT NOT NULL,
      source_count INTEGER NOT NULL,
      verified_sha_source_count INTEGER NOT NULL
    );
    CREATE TABLE v_claim_audits (issuer_org_id TEXT, verification_status TEXT);
    CREATE TABLE structured_financing_deals (deal_type TEXT, sponsor_org_id TEXT);
    CREATE TABLE v_governance_forensics_sbc (
      org_id TEXT,
      fiscal_period TEXT,
      period_kind TEXT,
      period_end_date TEXT,
      stock_based_compensation_usd_b REAL,
      share_repurchases_usd_b REAL,
      sbc_adjusted_fcf_usd_b REAL,
      buyback_to_sbc_ratio REAL
    );
    CREATE TABLE v_figure_relationships (
      edge_id TEXT PRIMARY KEY,
      source_figure_id TEXT NOT NULL,
      target_figure_id TEXT NOT NULL,
      relation_type TEXT NOT NULL,
      tension_or_alliance TEXT NOT NULL,
      start_year INTEGER,
      end_year INTEGER,
      is_cross_cohort INTEGER NOT NULL,
      source_id TEXT NOT NULL
    );
  `)

  const insOrg = db.prepare('INSERT INTO orgs VALUES (?, ?, ?)')
  insOrg.run('uni-a', 'Uni A', 'academic')
  insOrg.run('lab-b', 'Lab B', 'frontier_lab')
  insOrg.run('chip-c', 'Chip C', 'chipmaker')
  insOrg.run('rob-d', 'Rob D', 'robotics_oem')
  insOrg.run('gov-e', 'Gov E', 'sovereign')
  insOrg.run('vc-f', 'VC F', 'capital_investor')
  insOrg.run('hyp-g', 'Hyp G', 'hyperscaler')

  const insFig = db.prepare('INSERT INTO key_figures VALUES (?, ?, ?, ?)')
  insFig.run(
    'geoffrey-hinton',
    'Geoffrey Hinton',
    JSON.stringify(['foundational_scientist', 'policy_safety_architect']),
    'uni-a'
  )
  insFig.run('sam-altman', 'Sam Altman', JSON.stringify(['frontier_ai_leader']), 'lab-b')
  insFig.run('jensen-huang', 'Jensen Huang', JSON.stringify(['hardware_spof_steward']), 'chip-c')
  insFig.run('wang-xingxing', 'Wang Xingxing', JSON.stringify(['robotics_leader']), 'rob-d')
  insFig.run('lina-khan', 'Lina Khan', JSON.stringify(['policy_safety_architect']), 'gov-e')
  insFig.run('marc-andreessen', 'Marc Andreessen', JSON.stringify(['capital_vc_broker']), 'vc-f')
  insFig.run('satya-nadella', 'Satya Nadella', JSON.stringify(['hyperscaler_allocator']), 'hyp-g')

  const insShift = db.prepare('INSERT INTO raw_shifts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
  insShift.run(
    's1',
    'geoffrey-hinton',
    'uni-a',
    JSON.stringify(['foundational_scientist']),
    'safety_vs_speed',
    '2016-01-01',
    '2023-05-01',
    7.33,
    'evolved_openly',
    2,
    2
  )
  insShift.run(
    's2',
    'lina-khan',
    'gov-e',
    JSON.stringify(['policy_safety_architect']),
    'regulatory_posture',
    '2017-01-01',
    '2025-01-17',
    8.04,
    'consistent',
    2,
    1
  )
  insShift.run(
    's3',
    'sam-altman',
    'lab-b',
    JSON.stringify(['frontier_ai_leader']),
    'nonprofit_vs_forprofit',
    '2015-12-11',
    '2025-10-28',
    9.88,
    'reversed_or_diverged',
    2,
    2
  )
  insShift.run(
    's4',
    'sam-altman',
    'lab-b',
    JSON.stringify(['frontier_ai_leader']),
    'open_vs_closed_weights',
    '2015-12-11',
    '2023-03-14',
    7.25,
    'reversed_or_diverged',
    2,
    2
  )
  insShift.run(
    's5',
    'jensen-huang',
    'chip-c',
    JSON.stringify(['hardware_spof_steward']),
    'china_export_controls',
    '2022-10-01',
    '2025-04-15',
    2.54,
    'consistent',
    2,
    2
  )
  insShift.run(
    's6',
    'wang-xingxing',
    'rob-d',
    JSON.stringify(['robotics_leader']),
    'robotics_timelines',
    '2023-01-01',
    '2026-01-01',
    3.0,
    'consistent',
    2,
    2
  )
  insShift.run(
    's7',
    'satya-nadella',
    'hyp-g',
    JSON.stringify(['hyperscaler_allocator']),
    'labor_displacement',
    '2023-03-16',
    '2025-07-01',
    2.29,
    'reversed_or_diverged',
    2,
    0
  )

  db.prepare('INSERT INTO v_claim_audits VALUES (?, ?)').run('lab-b', 'inflated_or_cherrypicked')
  db.prepare('INSERT INTO v_claim_audits VALUES (?, ?)').run('rob-d', 'verified')
  db.prepare('INSERT INTO structured_financing_deals VALUES (?, ?)').run('reverse_acquihire_license_hire', 'hyp-g')
  db.prepare('INSERT INTO v_governance_forensics_sbc VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'hyp-g',
    'FY2026',
    'annual',
    '2026-06-30',
    12.0,
    20.0,
    50.0,
    1.67
  )
  db.prepare('INSERT INTO v_figure_relationships VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    'e1',
    'sam-altman',
    'satya-nadella',
    'capital_investor',
    'alliance',
    2019,
    null,
    1,
    'src-1'
  )
  return db
}

describe('stance-shifts revealed-preference analyzer', () => {
  test('computes stratified 7x3 matrices, role splits, null pooled index, and cross-ring joins', () => {
    const db = buildSyntheticStanceDb()
    try {
      const report = analyzeStanceShifts(db)
      expect(report.pooledCrossTopicHypocrisyScore).toBeNull()
      expect(report.shiftCount).toBe(7)
      expect(report.distinctFiguresCovered).toBe(6)
      expect(report.topicsCovered).toBe(7)
      expect(report.alignmentsCovered).toBe(3)
      expect(report.shaAnchoredShiftCount).toBe(6)
      expect(report.allSourcesShaVerifiedCount).toBe(5)

      const [acad, comm] = report.institutionalRoleSplit
      expect(acad.shiftCount).toBe(2)
      expect(acad.counts.reversed_or_diverged).toBe(0)
      expect(acad.counts.evolved_openly).toBe(1)
      expect(comm.shiftCount).toBe(5)
      expect(comm.counts.reversed_or_diverged).toBe(3)
      expect(comm.counts.consistent).toBe(2)

      expect(report.crossRingCouplings.claimAudits[0].inflated_or_cherrypicked).toBe(1)
      expect(report.crossRingCouplings.claimAudits[1].verified).toBe(1)
      expect(report.crossRingCouplings.governanceAndFinancing[0].reverseAcquihireDeals).toBe(1)
      expect(report.crossRingCouplings.governanceAndFinancing[0].latestSbcAdjustedFcfOrgs[0]?.orgId).toBe('hyp-g')
      expect(report.crossRingCouplings.networkHubs.chinaControlShifts.shiftCount).toBe(1)
      expect(report.hypothesisTests.length).toBe(3)
      expect(formatStanceShiftsReport(report)).toContain('Pooled hypocrisy index: null')
      expect(report.crossRingCouplings.claimAuditMappingNote).not.toContain('tesla and xai are mapped directly')
      expect(report.crossRingCouplings.claimAuditMappingNote).toContain('xai (8 claims) is excluded')
    } finally {
      db.close()
    }
  })

  test('breaks same-date annual vs quarterly ties in favor of quarterly in v_governance_forensics_sbc', () => {
    const db = buildSyntheticStanceDb()
    try {
      db.prepare('INSERT INTO v_governance_forensics_sbc VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
        'hyp-g',
        'Q4-FY2026',
        'quarterly',
        '2026-06-30',
        3.5,
        6.0,
        14.2,
        1.71
      )
      const report = analyzeStanceShifts(db)
      const row = report.crossRingCouplings.governanceAndFinancing[0].latestSbcAdjustedFcfOrgs.find(
        (o) => o.orgId === 'hyp-g'
      )
      expect(row?.fiscalPeriod).toBe('Q4-FY2026')
      expect(row?.sbcAdjustedFcfUsdB).toBe(14.2)
    } finally {
      db.close()
    }
  })

  test('live dist/ai-research.sqlite produces valid P6.05 stance-shifts report', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const report = analyzeStanceShifts(db)
      expect(report.pooledCrossTopicHypocrisyScore).toBeNull()
      expect(report.shiftCount).toBeGreaterThanOrEqual(55)
      expect(report.distinctFiguresCovered).toBeGreaterThanOrEqual(32)
      expect(report.topicsCovered).toBe(7)
      expect(report.alignmentsCovered).toBe(3)
      expect(report.hypothesisTests.length).toBe(3)
      expect(report.hypothesisTests.find((h) => h.id === 'H1')?.verdict).toBe('supported')
      expect(report.hypothesisTests.find((h) => h.id === 'H2')?.verdict).toBe('supported')
      expect(report.hypothesisTests.find((h) => h.id === 'H3')?.verdict).toBe('mixed_conditional')
      expect(report.shaAnchoredShiftCount).toBeGreaterThanOrEqual(45)
    } finally {
      db.close()
    }
  })

  test('empty and actively falsified databases flip H1, H2, and H3 verdicts to refuted (R3 D1)', () => {
    const emptyDb = new Database(':memory:')
    try {
      emptyDb.exec(`
        CREATE TABLE orgs (id TEXT PRIMARY KEY, name TEXT, org_type TEXT);
        CREATE TABLE key_figures (id TEXT PRIMARY KEY, full_name TEXT NOT NULL, cohorts TEXT NOT NULL, primary_org_id TEXT NOT NULL);
        CREATE TABLE v_figure_stance_shifts (
          shift_id TEXT PRIMARY KEY,
          figure_id TEXT NOT NULL,
          primary_org_id TEXT,
          cohorts TEXT,
          topic TEXT NOT NULL,
          earlier_date TEXT NOT NULL,
          later_date TEXT NOT NULL,
          shift_span_years REAL,
          revealed_action_alignment TEXT NOT NULL,
          source_count INTEGER NOT NULL,
          verified_sha_source_count INTEGER NOT NULL
        );
        CREATE TABLE v_claim_audits (issuer_org_id TEXT, verification_status TEXT);
        CREATE TABLE structured_financing_deals (deal_type TEXT, sponsor_org_id TEXT);
        CREATE TABLE v_governance_forensics_sbc (
          org_id TEXT, fiscal_period TEXT, period_kind TEXT, period_end_date TEXT,
          stock_based_compensation_usd_b REAL, share_repurchases_usd_b REAL,
          sbc_adjusted_fcf_usd_b REAL, buyback_to_sbc_ratio REAL
        );
        CREATE TABLE v_figure_relationships (
          edge_id TEXT PRIMARY KEY, source_figure_id TEXT NOT NULL, target_figure_id TEXT NOT NULL,
          relation_type TEXT NOT NULL, tension_or_alliance TEXT NOT NULL, start_year INTEGER,
          end_year INTEGER, is_cross_cohort INTEGER NOT NULL, source_id TEXT NOT NULL
        );
      `)
      const emptyReport = analyzeStanceShifts(emptyDb)
      expect(emptyReport.hypothesisTests.find((h) => h.id === 'H1')?.verdict).toBe('refuted')
      expect(emptyReport.hypothesisTests.find((h) => h.id === 'H2')?.verdict).toBe('refuted')
      expect(emptyReport.hypothesisTests.find((h) => h.id === 'H3')?.verdict).toBe('refuted')
    } finally {
      emptyDb.close()
    }

    const invertedDb = buildSyntheticStanceDb()
    try {
      invertedDb.exec(`
        DELETE FROM raw_shifts;
        DELETE FROM structured_financing_deals;
        INSERT INTO raw_shifts VALUES ('inv-acad', 'geoffrey-hinton', 'uni-a', '["foundational_scientist"]', 'safety_vs_speed', '2020-01-01', '2025-01-01', 5.0, 'reversed_or_diverged', 2, 2);
        INSERT INTO raw_shifts VALUES ('inv-comm', 'sam-altman', 'lab-b', '["frontier_ai_leader"]', 'safety_vs_speed', '2020-01-01', '2025-01-01', 5.0, 'evolved_openly', 2, 2);
      `)
      const invertedReport = analyzeStanceShifts(invertedDb)
      expect(invertedReport.hypothesisTests.find((h) => h.id === 'H1')?.verdict).toBe('refuted')
      expect(invertedReport.hypothesisTests.find((h) => h.id === 'H2')?.verdict).toBe('refuted')
      expect(invertedReport.hypothesisTests.find((h) => h.id === 'H3')?.verdict).toBe('refuted')
    } finally {
      invertedDb.close()
    }
  })

  test('zero academic control shifts with 1 commercial reversal flips H1 to refuted (R4 D1)', () => {
    const db = buildSyntheticStanceDb()
    try {
      db.exec(`
        DELETE FROM raw_shifts;
        INSERT INTO raw_shifts VALUES ('only-comm', 'sam-altman', 'lab-b', '["frontier_ai_leader"]', 'safety_vs_speed', '2020-01-01', '2025-01-01', 5.0, 'reversed_or_diverged', 2, 2);
      `)
      const report = analyzeStanceShifts(db)
      expect(report.institutionalRoleSplit[0].counts.total).toBe(0)
      expect(report.institutionalRoleSplit[1].counts.total).toBe(1)
      expect(report.hypothesisTests.find((h) => h.id === 'H1')?.verdict).toBe('refuted')
    } finally {
      db.close()
    }
  })
})
