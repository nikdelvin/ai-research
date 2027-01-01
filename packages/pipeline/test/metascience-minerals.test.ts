import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SupplyChainChokepoint } from '@ai-research/schema'
import {
  ARXIV_HOLST_2024_URL,
  ARXIV_HOLST_2026_URL,
  ARXIV_MACHER_2024_URL,
  ARXIV_MACHER_2026_URL,
  ARXIV_PARK_2023_URL,
  ARXIV_PETERSEN_2024_URL,
  BLS_TFP_XLSX_URL,
  composeMetascienceAndMinerals,
  computeMineralConcentrationStats,
  FDA_2025_HTML_URL,
  FDA_2026_HTML_URL,
  FDA_CDER_XLSX_URL,
  FRED_OPHNFB_URL,
  FRED_PATENT_URL,
  FRED_RTFPNA_URL,
  OA_BLOOM_2020_URL,
  OA_SCANNELL_2012_URL,
  OECD_MSTI_ISR_NOR_TUR_URL,
  OECD_MSTI_TWN_URL,
  PWT_110_META_URL,
  PWT_110_XLSX_URL,
  parseFdaNmeXlsx,
  parseFdaNovelHtmlCount,
  parseOecdMstiMulti,
  parseParkTable3CdSeries,
  parseUsgsCommoditiesWindows1252,
  REQUIRED_METASCIENCE_CODES_29,
  SRC_P7R2_WB_PAT_NRES_W1,
  SRC_P7R2_WB_PAT_RES_W1,
  SRC_P7R2_WB_RD_W1,
  SRC_P7R2_WB_RES_W1,
  SRC_P7W1_OECD_MSTI_ISR_NOR_TUR,
  USGS_COMMODITIES_URL,
  USGS_FIG2_URL,
  USGS_T4_URL,
  USGS_T7_URL,
  WB_PAT_NRES_URL,
  WB_PAT_NRES_W1_URL,
  WB_PAT_RES_URL,
  WB_PAT_RES_W1_URL,
  WB_RD_URL,
  WB_RD_W1_URL,
  WB_RES_URL,
  WB_RES_W1_URL
} from '../src/adapters/metascience-minerals.ts'
import { getAdapterById, runAdapter } from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const makeBaseChokepoint = (id: string): SupplyChainChokepoint => ({
  id,
  name: `Test ${id}`,
  category: 'critical_mineral',
  country_iso2s: ['CN'],
  dominant_geography: 'Test',
  key_monopoly_companies: ['TestCo'],
  upstream_dependency_ids: [],
  top_country_concentration_pct: 50,
  lead_time_to_diversify_years: 5,
  estimated_global_halt_months_if_failed: 12,
  kinetic_or_embargo_risk_level: 'high',
  natural_hazard_risk_level: 'medium',
  primary_hazard_types: [],
  natural_hazard_and_climate_risk: 'Test hazard.',
  engineering_defense_and_resilience: 'Test resilience.',
  notes: 'Test notes.',
  primary_source_ids: ['src-usgs-mcs2026-gallium'],
  key_sites: [],
  annual_capacity_ceiling: null,
  lead_time_years_low: null,
  lead_time_years_high: null,
  halt_months_low: null,
  halt_months_high: null,
  sub_tier_dependencies: [],
  last_audited_at: '2026-12-26',
  primary_transport_mode: null,
  maritime_corridors: [],
  key_ports_and_airports: [],
  reshoring_programs: [],
  china_parallel_status: 'china_dominant_exporter',
  china_domestic_champions: ['TestCN'],
  china_gap_vs_frontier_years_low: 0,
  china_gap_vs_frontier_years_high: 0,
  china_parallel_assessment: 'Test assessment.',
  china_parallel_source_ids: ['src-p704-uscc-2026-ch8-silicon-sovereignty'],
  usgs_mineral_audit_edition: null,
  usgs_mine_top_country_iso2: null,
  usgs_mine_top_share_pct: null,
  usgs_mine_hhi_0_to_10000: null,
  usgs_refining_top_country_iso2: null,
  usgs_refining_top_share_pct: null,
  usgs_refining_hhi_0_to_10000: null,
  usgs_us_net_import_reliance_label: null,
  usgs_mineral_audit_summary: null,
  usgs_mineral_source_ids: []
})

describe('metascience-minerals adapter (P7.05)', () => {
  test('parseUsgsCommoditiesWindows1252 decodes Windows-1252 em-dash (0x97) without U+FFFD', () => {
    const csvHeader = 'MCS chapter,Section,Commodity,Country,Statistics,Statistics_detail,Unit,Year,Value\n'
    const csvLinePrefix = 'Gallium,Salient Statistics'
    const csvLineSuffix = 'United States,Gallium,United States,Production,Primary,kilograms,2025,0\n'
    const enc = new TextEncoder()
    const head = enc.encode(csvHeader + csvLinePrefix)
    const tail = enc.encode(csvLineSuffix)
    const bytes = new Uint8Array(head.length + 1 + tail.length)
    bytes.set(head, 0)
    bytes[head.length] = 0x97 // Windows-1252 em-dash
    bytes.set(tail, head.length + 1)

    const rows = parseUsgsCommoditiesWindows1252(bytes)
    expect(rows.length).toBe(1)
    expect(rows[0]?.Section).toBe('Salient Statistics—United States')
    expect(rows[0]?.Section?.includes('\uFFFD')).toBe(false)
  })

  test('computeMineralConcentrationStats guards Gallium rounded World total and keeps Other countries lower bound', () => {
    const galliumRows = [
      {
        Commodity: 'Gallium',
        Section: 'World production',
        Country: 'China',
        Statistics_detail: 'Primary production',
        Unit: 'kilograms',
        Year: '2025',
        Value: '900,000'
      },
      {
        Commodity: 'Gallium',
        Section: 'World production',
        Country: 'Russia',
        Statistics_detail: 'Primary production',
        Unit: 'kilograms',
        Year: '2025',
        Value: '6,000'
      },
      {
        Commodity: 'Gallium',
        Section: 'World production',
        Country: 'Japan',
        Statistics_detail: 'Primary production',
        Unit: 'kilograms',
        Year: '2025',
        Value: '3,000'
      },
      {
        Commodity: 'Gallium',
        Section: 'World production',
        Country: 'World total',
        Statistics_detail: 'Primary production: rounded',
        Unit: 'kilograms',
        Year: '2025',
        Value: '900,000'
      },
      {
        Commodity: 'Copper',
        Section: 'World production',
        Country: 'Chile',
        Statistics_detail: 'Mine production',
        Unit: 'thousand metric tons',
        Year: '2025',
        Value: '5,300'
      },
      {
        Commodity: 'Copper',
        Section: 'World production',
        Country: 'Other countries',
        Statistics_detail: 'Mine production',
        Unit: 'thousand metric tons',
        Year: '2025',
        Value: '3,000'
      },
      {
        Commodity: 'Copper',
        Section: 'World production',
        Country: 'World total',
        Statistics_detail: 'Mine production: rounded',
        Unit: 'thousand metric tons',
        Year: '2025',
        Value: '23,000'
      }
    ]
    const ga = computeMineralConcentrationStats(galliumRows, 'Gallium', 'Primary production', 2025)
    expect(ga.namedSumOverWorldFlag).toBe(true)
    expect(ga.denominatorUsed).toBe(909_000)
    expect(ga.topCountryIso2).toBe('CN')
    expect(ga.topSharePct).toBe(99.01)
    expect(ga.topSharePct).toBeLessThanOrEqual(100)
    expect(ga.hhi0To10000).toBe(9804) // (900/909)^2 + (6/909)^2 + (3/909)^2 = 0.9803505 -> 9804

    const cu = computeMineralConcentrationStats(galliumRows, 'Copper', 'Mine production', 2025)
    expect(cu.topCountryIso2).toBe('CL')
    expect(cu.topSharePct).toBe(23.04)
    expect(cu.otherResidualPct).toBe(13.04)
    expect(cu.hhi0To10000).toBe(531) // lower bound excludes Other countries
  })

  test('parseParkTable3CdSeries computes Constant + beta_year across WoS col (1) and USPTO col (5)', () => {
    const html = `
      <table>
        <tr><th></th><th>Sample: Web of Science</th><th>Sample: Patents View</th></tr>
        <tr><td>Year=1946</td><td>-0.01***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td></td></tr>
        <tr><td>Year=1950</td><td>-0.10***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td></td></tr>
        <tr><td>Year=1980</td><td>-0.21***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td></td></tr>
        <tr><td>Year=1981</td><td>-0.21***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>-0.05***</td></tr>
        <tr><td>Year=2010</td><td>-0.27***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>-0.33***</td></tr>
        <tr><td>Constant</td><td>0.28***</td><td>0.00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0.38***</td></tr>
        <tr><td>N</td><td>22456096</td><td></td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>2926923</td></tr>
      </table>
    `
    const parsed = parseParkTable3CdSeries(html)
    expect(parsed.wosN).toBe(22_456_096)
    expect(parsed.usptoN).toBe(2_926_923)
    expect(parsed.wosCol1ByYear.get(1950)).toBe(0.18)
    expect(parsed.wosCol1ByYear.get(2010)).toBe(0.01)
    expect(parsed.usptoCol5ByYear.get(1980)).toBe(0.38)
    expect(parsed.usptoCol5ByYear.get(1981)).toBe(0.33)
    expect(parsed.usptoCol5ByYear.get(2010)).toBe(0.05)
  })

  test('parseFdaNmeXlsx handles double-space header & pre-2009 Excel serial dates, and parseFdaNovelHtmlCount counts tbody rows', () => {
    const fdaRows: readonly Readonly<Record<string, string>>[] = [
      { 'Proprietary  Name': 'Lupron', 'NDA/BLA': 'NDA', 'FDA Approval Date': '31146' }, // 1985-04-09
      { 'Proprietary  Name': 'DrugB', 'NDA/BLA': 'BLA', 'FDA Approval Date': '12/30/2025' },
      { 'Proprietary  Name': 'DrugC', 'NDA/BLA': 'NDA', 'Approval Year': '2025', 'FDA Approval Date': '12/31/2025' }
    ]
    const counts = parseFdaNmeXlsx(fdaRows)
    expect(counts.get(1985)).toEqual({ year: 1985, total: 1, nda: 1, bla: 0 })
    expect(counts.get(2025)).toEqual({ year: 2025, total: 2, nda: 1, bla: 1 })

    const html =
      '<table><thead><tr><th>Drug</th></tr></thead><tbody><tr><td>A</td></tr><tr><td>B</td></tr><tr><td></td></tr></tbody></table>'
    expect(parseFdaNovelHtmlCount(html, 2026)).toBe(2)
  })

  test('composeMetascienceAndMinerals enforces zero-splice PWT <= 2023 and US-only BLS isolation', () => {
    const existing = [
      'copper-supply',
      'gallium-germanium',
      'japan-wafers-photoresists',
      'ndfeb-rare-earth-magnets',
      'spruce-pine-quartz'
    ].map(makeBaseChokepoint)
    const composed = composeMetascienceAndMinerals({
      pwt: {
        obs: [
          { code: 'US', year: 2021, rtfpna: 1.0, ctfp: 1.0, popMillions: 340 },
          { code: 'US', year: 2023, rtfpna: 0.993, ctfp: 1.0, popMillions: 343 },
          { code: 'TW', year: 2023, rtfpna: 0.987, ctfp: 0.825, popMillions: 23.34 }
        ],
        excludedNonTargetRows: 0
      },
      blsXgByYear: new Map([
        [2017, 100],
        [2025, 108.854]
      ]),
      fdaByYear: new Map([[2025, { year: 2025, total: 46, nda: 34, bla: 12 }]]),
      fda2026Total: 61,
      parkCd: {
        wosCol1ByYear: new Map([[2010, 0.01]]),
        usptoCol5ByYear: new Map([[2010, 0.05]]),
        wosN: 22_456_096,
        usptoN: 2_926_923
      },
      wbRd: new Map(),
      wbRes: new Map(),
      wbPatRes: new Map(),
      wbPatNres: new Map(),
      oecdTwn: new Map([[2023, { year: 2023, gerdPctGdp: 3.9, researchersFte: 180_000 }]]),
      fredPatentByYear: new Map([[2020, 183_147]]),
      usgsRows: [],
      existingChokepoints: existing
    })

    for (const r of composed.metascienceRows) {
      if (r.tfp_index !== null) expect(r.year).toBeLessThanOrEqual(2023)
      if (r.bls_us_nonfarm_tfp_index_2017_100 !== null) expect(r.country_iso2).toBe('US')
    }
    const us2025 = composed.metascienceRows.find((r) => r.record_id === 'meta-us-2025')
    expect(us2025?.tfp_index).toBeNull()
    expect(us2025?.bls_us_nonfarm_tfp_index_2017_100).toBe(108.854)
    expect(us2025?.novel_fda_nme_approvals).toBe(46)
    expect(us2025?.fda_cder_nda_approvals).toBe(34)
    expect(us2025?.fda_cder_bla_approvals).toBe(12)
    const us2026 = composed.metascienceRows.find((r) => r.record_id === 'meta-us-2026')
    expect(us2026?.novel_fda_nme_approvals).toBe(61)
    expect(us2026?.fda_cder_nda_approvals).toBeNull()
    const gl2010 = composed.metascienceRows.find((r) => r.record_id === 'meta-global-2010')
    expect(gl2010?.cd_index_basis).toBe('park_2023_raw_table3_wos_col1')
    const tw2023 = composed.metascienceRows.find((r) => r.record_id === 'meta-tw-2023')
    expect(tw2023?.rd_source_tag).toBe('oecd_msti_v1_3')
    expect(tw2023?.researchers_per_million).toBeCloseTo(180_000 / 23.34, 1)
    expect(composed.updatedChokepoints.length).toBe(5)
  })

  test('REQUIRED_METASCIENCE_CODES_29 and parseOecdMstiMulti cover NO/TR FTE and keep IL researchers honest null', () => {
    expect(REQUIRED_METASCIENCE_CODES_29.length).toBe(29)
    expect(REQUIRED_METASCIENCE_CODES_29).toContain('NO')
    expect(REQUIRED_METASCIENCE_CODES_29).toContain('SA')
    expect(REQUIRED_METASCIENCE_CODES_29).toContain('TR')
    expect(REQUIRED_METASCIENCE_CODES_29).toContain('UA')
    const csv = [
      'REF_AREA,MEASURE,UNIT_MEASURE,TRANSFORMATION,TIME_PERIOD,OBS_VALUE',
      'NOR,G,PT_B1GQ,_Z,2022,1.62',
      'NOR,T_RS,FTE,_Z,2022,38000',
      'TUR,G,PT_B1GQ,_Z,2022,1.32',
      'TUR,T_RS,FTE,_Z,2022,165000',
      'ISR,G,PT_B1GQ,_Z,2022,6.18'
    ].join('\n')
    const parsed = parseOecdMstiMulti(csv, { NOR: 'NO', TUR: 'TR', ISR: 'IL' })
    expect(parsed.get('NO')?.get(2022)).toEqual({ year: 2022, gerdPctGdp: 1.62, researchersFte: 38000 })
    expect(parsed.get('TR')?.get(2022)).toEqual({ year: 2022, gerdPctGdp: 1.32, researchersFte: 165000 })
    expect(parsed.get('IL')?.get(2022)).toEqual({ year: 2022, gerdPctGdp: 6.18, researchersFte: null })
    expect(new URL(OECD_MSTI_ISR_NOR_TUR_URL).pathname).not.toBe('/')
  })

  test('R2 D1: NO/TR preserve OECD MSTI precedence while routing patents to src-p7r2-*, and SA/UA route R&D/researchers/patents to src-p7r2-*', () => {
    const existing = [
      'copper-supply',
      'gallium-germanium',
      'japan-wafers-photoresists',
      'ndfeb-rare-earth-magnets',
      'spruce-pine-quartz'
    ].map(makeBaseChokepoint)
    const composed = composeMetascienceAndMinerals({
      pwt: {
        obs: [
          { code: 'NO', year: 2023, rtfpna: 0.980953, ctfp: 1.0, popMillions: 5.5 },
          { code: 'SA', year: 2023, rtfpna: 0.94667, ctfp: 0.9, popMillions: 36.9 }
        ],
        excludedNonTargetRows: 0
      },
      blsXgByYear: new Map(),
      fdaByYear: new Map(),
      fda2026Total: 0,
      parkCd: { wosCol1ByYear: new Map(), usptoCol5ByYear: new Map(), wosN: 0, usptoN: 0 },
      wbRd: new Map([
        ['NO', new Map([[2023, 1.99]])],
        ['SA', new Map([[2023, 0.4949]])],
        ['UA', new Map([[2024, 0.3697]])]
      ]),
      wbRes: new Map([
        ['NO', new Map([[2023, 7000]])],
        ['SA', new Map([[2023, 1120.63]])]
      ]),
      wbPatRes: new Map([
        ['NO', new Map([[2023, 815]])],
        ['SA', new Map([[2023, 2819]])],
        ['UA', new Map([[2024, 969]])]
      ]),
      wbPatNres: new Map([
        ['NO', new Map([[2023, 582]])],
        ['SA', new Map([[2023, 4265]])],
        ['UA', new Map([[2024, 1590]])]
      ]),
      oecdTwn: new Map(),
      oecdExtraByCode: new Map([['NO', new Map([[2023, { year: 2023, gerdPctGdp: 1.8514, researchersFte: 40751 }]])]]),
      fredPatentByYear: new Map(),
      usgsRows: [],
      existingChokepoints: existing
    })

    const no2023 = composed.metascienceRows.find((r) => r.record_id === 'meta-no-2023')
    expect(no2023?.rd_spend_pct_gdp).toBe(1.8514)
    expect(no2023?.rd_source_tag).toBe('oecd_msti_v1_3')
    expect(no2023?.resident_patent_applications).toBe(815)
    expect(no2023?.secondary_source_ids).toContain(SRC_P7W1_OECD_MSTI_ISR_NOR_TUR)
    expect(no2023?.secondary_source_ids).toContain(SRC_P7R2_WB_PAT_RES_W1)
    expect(no2023?.secondary_source_ids).toContain(SRC_P7R2_WB_PAT_NRES_W1)
    expect(no2023?.secondary_source_ids).not.toContain(SRC_P7R2_WB_RD_W1)

    const sa2023 = composed.metascienceRows.find((r) => r.record_id === 'meta-sa-2023')
    expect(sa2023?.rd_spend_pct_gdp).toBe(0.4949)
    expect(sa2023?.researchers_per_million).toBe(1120.63)
    expect(sa2023?.rd_source_tag).toBe('wb_wdi_uis')
    expect(sa2023?.secondary_source_ids).toContain(SRC_P7R2_WB_RD_W1)
    expect(sa2023?.secondary_source_ids).toContain(SRC_P7R2_WB_RES_W1)
    expect(sa2023?.secondary_source_ids).toContain(SRC_P7R2_WB_PAT_RES_W1)
    expect(sa2023?.secondary_source_ids).toContain(SRC_P7R2_WB_PAT_NRES_W1)

    const ua2024 = composed.metascienceRows.find((r) => r.record_id === 'meta-ua-2024')
    expect(ua2024?.source_id).toBe(SRC_P7R2_WB_RD_W1)
    expect(ua2024?.rd_spend_pct_gdp).toBe(0.3697)
    expect(ua2024?.resident_patent_applications).toBe(969)
  })

  test('src-p705-* and src-p7r2-wb-* URLs have zero collisions with other canonical sources and zero bare-root URLs', () => {
    const p705Urls = [
      PWT_110_XLSX_URL,
      PWT_110_META_URL,
      BLS_TFP_XLSX_URL,
      FRED_RTFPNA_URL,
      FRED_OPHNFB_URL,
      FRED_PATENT_URL,
      WB_RD_URL,
      WB_RES_URL,
      WB_PAT_RES_URL,
      WB_PAT_NRES_URL,
      WB_RD_W1_URL,
      WB_RES_W1_URL,
      WB_PAT_RES_W1_URL,
      WB_PAT_NRES_W1_URL,
      OECD_MSTI_TWN_URL,
      FDA_CDER_XLSX_URL,
      FDA_2025_HTML_URL,
      FDA_2026_HTML_URL,
      ARXIV_PARK_2023_URL,
      ARXIV_MACHER_2024_URL,
      ARXIV_HOLST_2024_URL,
      ARXIV_HOLST_2026_URL,
      ARXIV_PETERSEN_2024_URL,
      ARXIV_MACHER_2026_URL,
      OA_BLOOM_2020_URL,
      OA_SCANNELL_2012_URL,
      USGS_COMMODITIES_URL,
      USGS_T7_URL,
      USGS_FIG2_URL,
      USGS_T4_URL
    ]
    expect(new Set(p705Urls).size).toBe(p705Urls.length)
    for (const u of p705Urls) {
      expect(new URL(u).pathname).not.toBe('/')
    }
    const existingNonP705 = new Set(
      readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
        .filter((s) => !s.source_id.startsWith('src-p705-') && !s.source_id.startsWith('src-p7r2-wb-'))
        .map((s) => s.canonical_url)
    )
    for (const u of p705Urls) {
      expect(existingNonP705.has(u)).toBe(false)
    }
  })

  test('adapter #55 is registered zero-auth and achieves 0-diff offline replay once cached', async () => {
    const adapter = getAdapterById('metascience-minerals')
    expect(adapter).toBeDefined()
    expect(adapter?.requiredEnvVars ?? []).toEqual([])
    expect(adapter?.providerId).toBe('penn-world-table')
    expect(adapter?.ring).toBe('3')
    if (!adapter) return

    // Execute offline replay only after live cache exists in the repo (always true post-merge)
    const canonicalCount = readFileSync(join(REPO_ROOT, 'data', 'history', 'metascience-tfp.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .filter((l) => l.includes('"meta-')).length
    if (canonicalCount === 0) return
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return

    const res = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    expect(res.status).toBe('completed')
    if (res.status !== 'completed') return
    for (const diff of res.staged.tableDiffs) {
      expect(diff.added.length).toBe(0)
      expect(diff.updated.length).toBe(0)
      expect(diff.conflicts.length).toBe(0)
      expect(diff.schemaErrors.length).toBe(0)
    }
  })
})
