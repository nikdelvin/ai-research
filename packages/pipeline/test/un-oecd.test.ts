import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import {
  composeDemographicsFiscalPanel,
  decompressIfGzip,
  OECD_RSGLOBAL_SGP_URL,
  OECD_RSGLOBAL_UKR_URL,
  OECD_RSGLOBAL_URL,
  OECD_RSOECD_ISR_TUR_URL,
  OECD_RSOECD_URL,
  parseOecdRevenueCsv,
  parseWppAge5Csv,
  parseWppDemoIndicatorsCsv,
  REQUIRED_CODES_44,
  runAdapter,
  SRC_P7R2_OECD_RSGLOBAL_UKR,
  SRC_P7W1_OECD_RSGLOBAL_SGP,
  SRC_P7W1_OECD_RSOECD_ISR_TUR,
  SRC_P702_OECD_RSGLOBAL,
  SRC_P702_OECD_RSOECD,
  SRC_P702_WPP_AGE5,
  SRC_P702_WPP_DEMO,
  unOecdAdapter,
  WB_SOURCE40_URL,
  WPP2024_AGE5_URL,
  WPP2024_DEMO_URL
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const buildAge5Fixture = (): string => {
  const header =
    '\uFEFFSortOrder,LocID,Notes,ISO3_code,ISO2_code,SDMX_code,LocTypeID,LocTypeName,ParentID,Location,VarID,Variant,Time,MidPeriod,AgeGrp,AgeGrpStart,AgeGrpSpan,PopMale,PopFemale,PopTotal'
  const lines: string[] = [header]
  const push21 = (
    locId: string,
    iso3: string,
    location: string,
    year: number,
    youthEach: number,
    workEach: number,
    oldEach: number
  ): void => {
    for (let age = 0; age <= 100; age += 5) {
      const pop = age < 15 ? youthEach : age <= 60 ? workEach : oldEach
      const grp = age === 100 ? '100+' : `${age}-${age + 4}`
      lines.push(`,${locId},,${iso3},,,,,,${location},2,Medium,${year},${year + 0.5},${grp},${age},5,0,0,${pop}`)
    }
  }
  // KOR 2083: 3*100=300 youth, 10*100=1000 working, 8*142.1375=1137.1 65+ -> OADR = 113.71 (>100!)
  push21('410', 'KOR', '"Korea, Republic of"', 2083, 100, 100, 142.1375)
  // CHN 2015 & 2024
  push21('156', 'CHN', 'China', 2015, 80000, 100000, 17500)
  push21('156', 'CHN', 'China', 2024, 70000, 98000, 27500)
  // IDN 2000 & 2024
  push21('360', 'IDN', 'Indonesia', 2000, 20000, 14000, 1500)
  push21('360', 'IDN', 'Indonesia', 2024, 21000, 19000, 2500)
  // IND 2024 (absent from OECD)
  push21('356', 'IND', 'India', 2024, 120000, 95000, 12000)
  // UKR 2024 (R2 RSGLOBAL backfill)
  push21('804', 'UKR', 'Ukraine', 2024, 5500, 24000, 8000)
  // Regional LocIDs (EU=1551, SSA=1834, GLOBAL=900)
  push21('1551', '', 'European Union (EU: 27)', 2025, 20000, 28000, 12000)
  push21('1834', '', 'Sub-Saharan Africa', 2025, 160000, 70000, 5000)
  push21('900', '', 'World', 2025, 650000, 530000, 105000)
  // Non-target country skipped
  push21('999', 'ZZZ', 'Ignored Country', 2025, 100, 100, 100)
  return lines.join('\n')
}

const buildDemoFixture = (): string =>
  [
    '\uFEFFSortOrder,LocID,Notes,ISO3_code,ISO2_code,SDMX_code,LocTypeID,LocTypeName,ParentID,Location,VarID,Variant,Time,TPopulation1July,TFR,MedianAgePop',
    ',410,,KOR,,,,,,,2,Medium,2083,2437.1,0.95,58.2',
    ',156,,CHN,,,,,,,2,Medium,2015,1380000,1.65,36.8',
    ',156,,CHN,,,,,,,2,Medium,2024,1410000,1.01,39.9',
    ',360,,IDN,,,,,,,2,Medium,2000,212000,2.52,24.4',
    ',360,,IDN,,,,,,,2,Medium,2024,282000,2.11,30.1',
    ',356,,IND,,,,,,,2,Medium,2024,1440000,1.98,28.4',
    ',804,,UKR,,,,,,,2,Medium,2024,37500,1.0,42.0',
    ',1551,,,,,,,,European Union (EU: 27),2,Medium,2025,450000,1.49,44.7',
    ',1834,,,,,,,,Sub-Saharan Africa,2,Medium,2025,1220000,4.28,18.9',
    ',900,,,,,,,,World,2,Medium,2025,8235000,2.24,30.9'
  ].join('\n')

const buildOecdFixture = (): string =>
  [
    'DATAFLOW,REF_AREA,MEASURE,SECTOR,STANDARD_REVENUE,CTRY_SPECIFIC_REVENUE,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,REVENUE_CODE,DECIMALS,CURRENCY',
    // OECD_REP 2024 valid + 2025 Tax/GDP only
    'DF,OECD_REP,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2024,24.5,A,0,1100,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,T_2000,_T,PT_OTR_SECTOR,A,2024,25.5,A,0,2000,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,T_3000,_T,PT_OTR_SECTOR,A,2024,1.07,A,0,3000,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,T_1200,_T,PT_OTR_SECTOR,A,2024,11.0,A,0,1200,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,T_5000,_T,PT_OTR_SECTOR,A,2024,30.9,A,0,5000,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,T_5111,_T,PT_OTR_SECTOR,A,2024,20.5,A,0,5111,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,_T,_T,PT_B1GQ,A,2024,34.1,A,0,TOTALTAX,1,_Z',
    // Should NOT overwrite PT_OTR_SECTOR T_1100!
    'DF,OECD_REP,TAX_REV,S13,T_1100,_T,PT_B1GQ,A,2024,8.35,A,0,1100,1,_Z',
    'DF,OECD_REP,TAX_REV,S13,_T,_T,PT_B1GQ,A,2025,34.2,A,0,TOTALTAX,1,_Z',
    // Post-2025 row must be excluded
    'DF,OECD_REP,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2026,25.0,A,0,1100,1,_Z'
  ].join('\n')

const buildRsGlobalFixture = (): string =>
  [
    'DATAFLOW,REF_AREA,MEASURE,SECTOR,STANDARD_REVENUE,CTRY_SPECIFIC_REVENUE,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,REVENUE_CODE,DECIMALS,CURRENCY',
    // CHN 2015 placeholder zeros -> quarantine shares, preserve Tax/GDP
    'DF,CHN,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2015,0,A,0,1100,1,_Z',
    'DF,CHN,TAX_REV,S13,T_1200,_T,PT_OTR_SECTOR,A,2015,0,A,0,1200,1,_Z',
    'DF,CHN,TAX_REV,S13,T_5000,_T,PT_OTR_SECTOR,A,2015,0,A,0,5000,1,_Z',
    'DF,CHN,TAX_REV,S13,_T,_T,PT_B1GQ,A,2015,18.2,A,0,TOTALTAX,1,_Z',
    // CHN 2024 valid disaggregated
    'DF,CHN,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2024,5.52,A,0,1100,1,_Z',
    'DF,CHN,TAX_REV,S13,T_2000,_T,PT_OTR_SECTOR,A,2024,33.53,A,0,2000,1,_Z',
    'DF,CHN,TAX_REV,S13,T_3000,_T,PT_OTR_SECTOR,A,2024,0,A,0,3000,1,_Z',
    'DF,CHN,TAX_REV,S13,T_1200,_T,PT_OTR_SECTOR,A,2024,18.0,A,0,1200,1,_Z',
    'DF,CHN,TAX_REV,S13,T_1300,_T,PT_OTR_SECTOR,A,2024,1.85,A,0,1300,1,_Z',
    'DF,CHN,TAX_REV,S13,T_5000,_T,PT_OTR_SECTOR,A,2024,38.0,A,0,5000,1,_Z',
    'DF,CHN,TAX_REV,S13,T_5111,_T,PT_OTR_SECTOR,A,2024,24.97,A,0,5111,1,_Z',
    'DF,CHN,TAX_REV,S13,_T,_T,PT_B1GQ,A,2024,19.51,A,0,TOTALTAX,1,_Z',
    // IDN 2000 T_1300 > 15% contamination -> quarantine labor & broad, preserve unalloc & Tax/GDP
    'DF,IDN,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2000,10.0,A,0,1100,1,_Z',
    'DF,IDN,TAX_REV,S13,T_1300,_T,PT_OTR_SECTOR,A,2000,49.5,A,0,1300,1,_Z',
    'DF,IDN,TAX_REV,S13,T_5000,_T,PT_OTR_SECTOR,A,2000,25.0,A,0,5000,1,_Z',
    'DF,IDN,TAX_REV,S13,_T,_T,PT_B1GQ,A,2000,11.0,A,0,TOTALTAX,1,_Z',
    // UKR 2024 valid RSGLOBAL v2.1
    'DF,UKR,TAX_REV,S13,T_1100,_T,PT_OTR_SECTOR,A,2024,22.6301,A,0,1100,1,_Z',
    'DF,UKR,TAX_REV,S13,T_2000,_T,PT_OTR_SECTOR,A,2024,21.2717,A,0,2000,1,_Z',
    'DF,UKR,TAX_REV,S13,T_3000,_T,PT_OTR_SECTOR,A,2024,0,A,0,3000,1,_Z',
    'DF,UKR,TAX_REV,S13,T_5000,_T,PT_OTR_SECTOR,A,2024,42.5473,A,0,5000,1,_Z',
    'DF,UKR,TAX_REV,S13,T_5111,_T,PT_OTR_SECTOR,A,2024,28.4785,A,0,5111,1,_Z',
    'DF,UKR,TAX_REV,S13,_T,_T,PT_B1GQ,A,2024,33.6578,A,0,TOTALTAX,1,_Z'
  ].join('\n')

const concatGzipMembers = (a: string, b: string): Uint8Array => {
  const ga = gzipSync(Buffer.from(a, 'utf-8'))
  const gb = gzipSync(Buffer.from(b, 'utf-8'))
  const merged = new Uint8Array(ga.length + gb.length)
  merged.set(ga, 0)
  merged.set(gb, ga.length)
  return merged
}

describe('un-oecd adapter (P7.02)', () => {
  test('decompressIfGzip decodes multi-member gzip streams completely and strips UTF-8 BOM', () => {
    const merged = concatGzipMembers('\uFEFFrow1,val1\n', 'row2,val2\nrow3,val3\n')
    const decoded = decompressIfGzip(merged)
    expect(decoded.charCodeAt(0)).not.toBe(0xfeff)
    expect(decoded).toBe('row1,val1\nrow2,val2\nrow3,val3\n')
  })

  test('parseWppAge5Csv and composeDemographicsFiscalPanel handle bracket sums, LocIDs, OADR > 100, quarantines, and UNIT_MEASURE isolation', () => {
    expect(REQUIRED_CODES_44.length).toBe(44)
    const age5Rows = parseWppAge5Csv(buildAge5Fixture())
    const demoRows = parseWppDemoIndicatorsCsv(buildDemoFixture())
    const oecdParsed = parseOecdRevenueCsv(buildOecdFixture(), 'oecd_rsoecd_v2_s13')
    const rsGlobalParsed = parseOecdRevenueCsv(buildRsGlobalFixture(), 'oecd_rsglobal_v2_1_s13')

    expect(oecdParsed.excludedPost2025Rows).toBe(1)
    const combinedOecd = new Map([...oecdParsed.rows.entries(), ...rsGlobalParsed.rows.entries()])
    const composed = composeDemographicsFiscalPanel({ age5Rows, demoIndicatorRows: demoRows, oecdRows: combinedOecd })

    expect(composed.bracketMismatchCount).toBe(0)
    expect(composed.placeholderZeroQuarantined).toBe(1)
    expect(composed.highUnallocableQuarantined).toBe(1)
    expect(composed.missingPitTaxOnlyRows).toBe(1)

    const kor2083 = composed.rows.find((r) => r.record_id === 'demo-kr-2083')
    expect(kor2083?.country_iso2).toBe('KR')
    expect(kor2083?.demographic_kind).toBe('wpp2024_medium_projection')
    expect(kor2083?.old_age_dependency_ratio).toBeCloseTo(113.71, 2)
    expect(kor2083?.labor_payroll_tax_share_of_total_rev_pct).toBeNull()
    expect(kor2083?.secondary_source_ids).toEqual([SRC_P702_WPP_DEMO])

    const eu2025 = composed.rows.find((r) => r.record_id === 'demo-eu-2025')
    const ssa2025 = composed.rows.find((r) => r.record_id === 'demo-ssa-2025')
    const global2025 = composed.rows.find((r) => r.record_id === 'demo-global-2025')
    expect(eu2025?.region_group).toBe('eu_bloc')
    expect(ssa2025?.region_group).toBe('global_south_ssa')
    expect(global2025?.region_group).toBe('global_aggregate')
    expect(composed.rows.some((r) => r.country_iso2 === 'ZZ')).toBe(false)

    // OECD_REP 2024 keeps PT_OTR_SECTOR (24.5), not PT_B1GQ (8.35)
    const oecd2024 = composed.rows.find((r) => r.record_id === 'demo-oecd-2024')
    expect(oecd2024?.working_age_share_15_64_pct).toBeNull()
    expect(oecd2024?.demographic_kind).toBeNull()
    expect(oecd2024?.pit_share_pct).toBe(24.5)
    expect(oecd2024?.labor_payroll_tax_share_of_total_rev_pct).toBe(51.07)
    expect(oecd2024?.broad_household_tax_share_pct).toBe(81.97)
    expect(oecd2024?.source_id).toBe(SRC_P702_OECD_RSOECD)

    const oecd2025 = composed.rows.find((r) => r.record_id === 'demo-oecd-2025')
    expect(oecd2025?.tax_to_gdp_pct).toBe(34.2)
    expect(oecd2025?.labor_payroll_tax_share_of_total_rev_pct).toBeNull()

    // CHN 2015 placeholder zeros quarantined, Tax/GDP retained, historical_estimate tag
    const cn2015 = composed.rows.find((r) => r.record_id === 'demo-cn-2015')
    expect(cn2015?.demographic_kind).toBe('historical_estimate')
    expect(cn2015?.labor_payroll_tax_share_of_total_rev_pct).toBeNull()
    expect(cn2015?.broad_household_tax_share_pct).toBeNull()
    expect(cn2015?.tax_to_gdp_pct).toBe(18.2)

    // CHN 2024 valid disaggregated
    const cn2024 = composed.rows.find((r) => r.record_id === 'demo-cn-2024')
    expect(cn2024?.demographic_kind).toBe('wpp2024_medium_projection')
    expect(cn2024?.labor_payroll_tax_share_of_total_rev_pct).toBe(39.05)
    expect(cn2024?.broad_household_tax_share_pct).toBe(77.05)
    expect(cn2024?.secondary_source_ids).toEqual([SRC_P702_WPP_DEMO, SRC_P702_OECD_RSGLOBAL])

    // IDN 2000 T_1300 > 15% quarantined
    const id2000 = composed.rows.find((r) => r.record_id === 'demo-id-2000')
    expect(id2000?.labor_payroll_tax_share_of_total_rev_pct).toBeNull()
    expect(id2000?.broad_household_tax_share_pct).toBeNull()
    expect(id2000?.unallocable_income_tax_share_pct).toBe(49.5)
    expect(id2000?.tax_to_gdp_pct).toBe(11.0)

    // IND honest null tax
    const in2024 = composed.rows.find((r) => r.record_id === 'demo-in-2024')
    expect(in2024?.labor_payroll_tax_share_of_total_rev_pct).toBeNull()
    expect(in2024?.tax_source_tag).toBeNull()
    expect(in2024?.source_id).toBe(SRC_P702_WPP_AGE5)

    // UKR 2024 routes to SRC_P7R2_OECD_RSGLOBAL_UKR
    const ua2024 = composed.rows.find((r) => r.record_id === 'demo-ua-2024')
    expect(ua2024?.labor_payroll_tax_share_of_total_rev_pct).toBeCloseTo(43.9018, 4)
    expect(ua2024?.broad_household_tax_share_pct).toBeCloseTo(86.4491, 4)
    expect(ua2024?.tax_to_gdp_pct).toBeCloseTo(33.6578, 4)
    expect(ua2024?.secondary_source_ids).toEqual([SRC_P702_WPP_DEMO, SRC_P7R2_OECD_RSGLOBAL_UKR])
  })

  test('src-p702-* canonical URLs have zero collisions with canonical data/observations/sources.jsonl', () => {
    const existingUrls = new Set(
      readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line) as { source_id: string; canonical_url: string })
        .filter(
          (s) =>
            !s.source_id.startsWith('src-p702-') &&
            !s.source_id.startsWith('src-p7w1-oecd-') &&
            !s.source_id.startsWith('src-p7r2-oecd-')
        )
        .map((s) => s.canonical_url)
    )
    for (const url of [
      WPP2024_AGE5_URL,
      WPP2024_DEMO_URL,
      OECD_RSOECD_URL,
      OECD_RSGLOBAL_URL,
      OECD_RSOECD_ISR_TUR_URL,
      OECD_RSGLOBAL_SGP_URL,
      OECD_RSGLOBAL_UKR_URL,
      WB_SOURCE40_URL
    ]) {
      expect(existingUrls.has(url)).toBe(false)
      expect(new URL(url).pathname).not.toBe('/')
    }
    expect(SRC_P7W1_OECD_RSOECD_ISR_TUR).toBe('src-p7w1-oecd-rsoecd-v2-s13-isr-tur')
    expect(SRC_P7W1_OECD_RSGLOBAL_SGP).toBe('src-p7w1-oecd-rsglobal-v2-1-s13-sgp')
    expect(SRC_P7R2_OECD_RSGLOBAL_UKR).toBe('src-p7r2-oecd-rsglobal-v2-1-s13-ukr')
  })

  test('runAdapter offline replay produces deterministic 0-conflict append_only output', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-unoecd-'))
    try {
      const cacheDir = join(tmp, '.cache', 'raw')
      const stagingDir = join(tmp, 'staging')
      const age5Gz = concatGzipMembers(buildAge5Fixture(), '')
      const demoGz = concatGzipMembers(buildDemoFixture(), '')
      const oecdCsv = buildOecdFixture()
      const rsGlobalCsv = buildRsGlobalFixture()
      const wbJson = JSON.stringify([{ lastupdated: '2026-07-01', total: 0 }, []])

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url === WPP2024_AGE5_URL) return new Response(age5Gz, { status: 200 })
        if (url === WPP2024_DEMO_URL) return new Response(demoGz, { status: 200 })
        if (url === OECD_RSOECD_URL) return new Response(oecdCsv, { status: 200 })
        if (url === OECD_RSGLOBAL_URL) return new Response(rsGlobalCsv, { status: 200 })
        if (url === OECD_RSOECD_ISR_TUR_URL) {
          return new Response(
            'DATAFLOW,REF_AREA,MEASURE,SECTOR,STANDARD_REVENUE,CTRY_SPECIFIC_REVENUE,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,REVENUE_CODE,DECIMALS,CURRENCY\n',
            { status: 200 }
          )
        }
        if (url === OECD_RSGLOBAL_SGP_URL) {
          return new Response(
            'DATAFLOW,REF_AREA,MEASURE,SECTOR,STANDARD_REVENUE,CTRY_SPECIFIC_REVENUE,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,REVENUE_CODE,DECIMALS,CURRENCY\n',
            { status: 200 }
          )
        }
        if (url === OECD_RSGLOBAL_UKR_URL) {
          return new Response(
            'DATAFLOW,REF_AREA,MEASURE,SECTOR,STANDARD_REVENUE,CTRY_SPECIFIC_REVENUE,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS,UNIT_MULT,REVENUE_CODE,DECIMALS,CURRENCY\n',
            { status: 200 }
          )
        }
        if (url === WB_SOURCE40_URL) return new Response(wbJson, { status: 200 })
        return new Response('not found', { status: 404 })
      }

      const first = await runAdapter(unOecdAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'refresh',
        dryRun: false,
        runId: 'run-unoecd-1',
        nowFn: () => new Date('2026-12-29T08:00:00.000Z'),
        fetchFn: mockFetch,
        sleepFn: async () => {}
      })
      const second = await runAdapter(unOecdAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'offline',
        dryRun: false,
        runId: 'run-unoecd-2',
        nowFn: () => new Date('2026-12-29T08:05:00.000Z'),
        fetchFn: async () => {
          throw new Error('offline replay must not touch network')
        },
        sleepFn: async () => {}
      })

      expect(first.status).toBe('completed')
      expect(second.status).toBe('completed')
      if (first.status === 'completed' && second.status === 'completed') {
        expect(first.staged.manifest.prismaWarnings).toEqual([])
        expect(second.staged.manifest.prismaWarnings).toEqual([])
        const firstDemo = readFileSync(join(stagingDir, first.runId, 'tables/demographics_fiscal.jsonl'), 'utf-8')
        const secondDemo = readFileSync(join(stagingDir, second.runId, 'tables/demographics_fiscal.jsonl'), 'utf-8')
        const firstSrc = readFileSync(join(stagingDir, first.runId, 'tables/sources.jsonl'), 'utf-8')
        const secondSrc = readFileSync(join(stagingDir, second.runId, 'tables/sources.jsonl'), 'utf-8')
        expect(firstDemo.trim().split('\n').length).toBe(12)
        expect(secondDemo).toBe(firstDemo)
        expect(firstSrc.trim().split('\n').length).toBe(8)
        expect(secondSrc).toBe(firstSrc)
        const firstSummary = first.staged.manifest.tables.find((t) => t.table === 'demographics_fiscal')
        const secondSummary = second.staged.manifest.tables.find((t) => t.table === 'demographics_fiscal')
        expect(firstSummary?.conflicts).toBe(0)
        expect(secondSummary?.conflicts).toBe(0)
        expect(firstSummary?.schemaErrors).toBe(0)
        expect(secondSummary?.schemaErrors).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
