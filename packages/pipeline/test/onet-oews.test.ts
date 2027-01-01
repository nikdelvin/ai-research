import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { RepetitiveSectorGroupSchema } from '@ai-research/schema'
import {
  buildOccupationExposureRows,
  CURATED_64_SOC_ROSTER,
  computeMoravecBarrier,
  computePhysicalRepetitiveExposure,
  ELOUNDOU_CSV_URL,
  extractExactZipCsv,
  FELTEN_SOC2018_TO_SOC2010_CROSSWALK,
  FELTEN_XLSX_URL,
  OEWS_ZIP_URL,
  ONET_ZIP_URL,
  onetOewsAdapter,
  parseFilteredOnetRatings,
  parseOewsNationalXlsx,
  resolveFeltenAioeScore
} from '../src/adapters/onet-oews.ts'
import { runAdapter } from '../src/index.ts'
import { loadCanonicalTable } from '../src/staging.ts'
import { createZipBuffer, extractZipEntries } from '../src/zip.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildMinimalXlsx = (sheetName: string, rows: readonly (readonly (string | number)[])[]): Uint8Array => {
  const colLetter = (idx: number): string => String.fromCharCode(65 + idx)
  const rowXml = rows
    .map((cells, rIdx) => {
      const cellXml = cells
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rIdx + 1}`
          if (typeof val === 'number') return `<c r="${ref}"><v>${val}</v></c>`
          const escaped = val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          return `<c r="${ref}" t="inlineStr"><is><t>${escaped}</t></is></c>`
        })
        .join('')
      return `<row r="${rIdx + 1}">${cellXml}</row>`
    })
    .join('')

  return createZipBuffer({
    'xl/workbook.xml': `<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sheetName}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':
      '<?xml version="1.0"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<?xml version="1.0"?><worksheet><sheetData>${rowXml}</sheetData></worksheet>`
  })
}

describe('onet-oews adapter parsers, formulas & offline replay', () => {
  test('extractExactZipCsv avoids abilities_to_work_activities.csv suffix collision', () => {
    const zipBytes = createZipBuffer({
      'db_31_1_csv/abilities_to_work_activities.csv': 'O*NET-SOC Code,Element ID\ncollision-file',
      'db_31_1_csv/work_activities.csv': 'O*NET-SOC Code,Element ID\nreal-file'
    })
    const entries = extractZipEntries(zipBytes)
    expect(extractExactZipCsv(entries, 'work_activities.csv')).toBe('O*NET-SOC Code,Element ID\nreal-file')
    expect(() => extractExactZipCsv(entries, 'missing.csv')).toThrow('missing.csv')
  })

  test('parseFilteredOnetRatings handles quoted comma-bearing titles and strict Scale ID / Element ID filtering', () => {
    const csv = [
      'O*NET-SOC Code,Title,Element ID,Element Name,Scale ID,Scale Name,Data Value',
      '53-7062.00,"Laborers and Freight, Stock, and Material Movers, Hand",4.A.3.a.1,Performing General Physical Activities,IM,Importance,4.32',
      '53-7062.00,"Laborers and Freight, Stock, and Material Movers, Hand",4.A.3.a.1,Performing General Physical Activities,LV,Level,5.01',
      '53-7062.00,"Laborers and Freight, Stock, and Material Movers, Hand",4.A.3.a.3,Operating Vehicles,IM,Importance,2.10',
      '43-9021.00,"Data Entry Keyers",4.A.3.a.2,"Handling and Moving Objects",IM,Importance,1.65'
    ].join('\n')

    const parsed = parseFilteredOnetRatings(csv, new Set(['4.A.3.a.1', '4.A.3.a.2']), 'IM')
    expect(parsed.get('53-7062.00')?.get('4.A.3.a.1')).toBe(4.32)
    expect(parsed.get('53-7062.00')?.has('4.A.3.a.3')).toBe(false)
    expect(parsed.get('43-9021.00')?.get('4.A.3.a.2')).toBe(1.65)
  })

  test('parseOewsNationalXlsx skips non-detailed rows and guards #/* sentinels', () => {
    const xlsxBytes = buildMinimalXlsx('national_M2025_dl', [
      ['OCC_CODE', 'OCC_TITLE', 'O_GROUP', 'TOT_EMP', 'H_MEDIAN', 'A_MEDIAN', 'A_PCT10', 'A_PCT90'],
      ['00-0000', 'All Occupations', 'total', 155495730, 24.51, 50980, 31200, 128560],
      ['53-0000', 'Transportation Major', 'major', 14000000, 22.0, 45760, 30000, 80000],
      ['53-7062', 'Freight Movers', 'detailed', 3000000, 19.5, 40560, 32000, 55000],
      ['23-1011', 'Lawyers', 'detailed', 750000, 72.0, 149760, 75000, '#'],
      ['99-9999', 'Suppressed Row', 'detailed', '*', '*', '*', '*', '*']
    ])

    const res = parseOewsNationalXlsx(xlsxBytes)
    expect(res.totalAllOccEmp).toBe(155495730)
    expect(res.rows.size).toBe(2)
    expect(res.rows.get('53-7062')?.totalEmp).toBe(3000000)
    expect(res.rows.get('23-1011')?.annualWageP90Usd).toBeNull()
  })

  test('CURATED_64_SOC_ROSTER has 64 unique SOCs covering all 9 sector groups and averages hybrid crosswalk children', () => {
    expect(CURATED_64_SOC_ROSTER.length).toBe(64)
    expect(new Set(CURATED_64_SOC_ROSTER.map((r) => r.socCode)).size).toBe(64)
    const sectors = new Set(CURATED_64_SOC_ROSTER.map((r) => r.sectorGroup))
    expect(sectors.size).toBe(RepetitiveSectorGroupSchema.options.length)
    for (const sector of RepetitiveSectorGroupSchema.options) {
      expect(sectors.has(sector)).toBe(true)
    }

    const hybridEntry = CURATED_64_SOC_ROSTER.find((r) => r.socCode === '51-2028')
    expect(hybridEntry?.onetCodes).toEqual(['51-2022.00', '51-2023.00'])

    const makeMap = (code1: number, code2: number, elems: readonly string[]): Map<string, Map<string, number>> => {
      const m1 = new Map<string, number>()
      const m2 = new Map<string, number>()
      for (const e of elems) {
        m1.set(e, code1)
        m2.set(e, code2)
      }
      return new Map([
        ['51-2022.00', m1],
        ['51-2023.00', m2]
      ])
    }

    const rows = buildOccupationExposureRows({
      roster: hybridEntry ? [hybridEntry] : [],
      oews: {
        totalAllOccEmp: 155495730,
        rows: new Map([
          [
            '51-2028',
            {
              socCode: '51-2028',
              title: 'Electrical, Electronic, and Electromechanical Assemblers',
              totalEmp: 250000,
              medianAnnualWageUsd: 43680,
              medianHourlyWageUsd: 21,
              annualWageP10Usd: 33000,
              annualWageP90Usd: 62000
            }
          ]
        ])
      },
      abilities: makeMap(3, 4, ['1.A.2.a.1', '1.A.2.a.2', '1.A.2.a.3', '1.A.2.b.2']),
      workContext: makeMap(2, 4, [
        '4.C.2.a.1.c',
        '4.C.2.b.1.e',
        '4.C.2.d.1.c',
        '4.C.2.d.1.e',
        '4.C.2.d.1.f',
        '4.C.2.a.3',
        '4.C.2.d.1.i',
        '4.C.3.b.7',
        '4.C.3.d.3',
        '4.C.2.d.1.g',
        '4.C.2.a.1.a'
      ]),
      workActivities: makeMap(3.5, 4.5, ['4.A.3.a.1', '4.A.3.a.2']),
      eloundou: new Map([
        ['51-2022.00', { humanBeta: 0.1, dvBeta: 0.2, humanAlpha: 0 }],
        ['51-2023.00', { humanBeta: 0.3, dvBeta: 0.4, humanAlpha: 0.1 }]
      ]),
      felten: new Map(),
      existingByOccId: new Map([
        [
          'us-51-2028',
          {
            occ_id: 'us-51-2028',
            robot_fte_breakeven_capex_usd: 78500,
            replacement_rate_2030_low_pct: 12,
            replacement_rate_2030_mid_pct: 22,
            replacement_rate_2030_high_pct: 36,
            replacement_rate_2035_low_pct: 20,
            replacement_rate_2035_mid_pct: 40,
            replacement_rate_2035_high_pct: 58,
            replacement_rate_2040_low_pct: 28,
            replacement_rate_2040_mid_pct: 55,
            replacement_rate_2040_high_pct: 72,
            employer_benefit_multiplier: 1.529,
            fully_loaded_annual_wage_usd: 66787,
            robot_fte_annual_tco_mid_usd: 29500,
            tco_wage_ratio_2030_mid: 0.4417,
            tco_model_evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            tco_model_source_ids: ['src-p507-bls-ecec-2026-q3', 'src-oews-may-2025-nat'],
            tco_model_notes: 'Preserved P5.07 TCO modeling note.'
          }
        ]
      ])
    })

    expect(rows.length).toBe(1)
    const r = rows[0]
    expect(r?.onet_dexterity_im_1_5).toBe(3.5)
    expect(r?.onet_physical_handling_im_1_5).toBe(4)
    expect(r?.cognitive_automation_exposure_0_1).toBe(0.2)
    expect(r?.eloundou_gpt4_beta_0_1).toBe(0.3)
    expect(r?.felten_aioe_score).toBeNull()
    expect(r?.secondary_source_ids).toEqual(['src-oews-may-2025-nat', 'src-eloundou-gpts-2024'])
    // P5.07 modeled fields preserved on upsert replay (all 17 columns)
    expect(r?.robot_fte_breakeven_capex_usd).toBe(78500)
    expect(r?.replacement_rate_2030_low_pct).toBe(12)
    expect(r?.replacement_rate_2030_mid_pct).toBe(22)
    expect(r?.replacement_rate_2030_high_pct).toBe(36)
    expect(r?.replacement_rate_2035_low_pct).toBe(20)
    expect(r?.replacement_rate_2035_mid_pct).toBe(40)
    expect(r?.replacement_rate_2035_high_pct).toBe(58)
    expect(r?.replacement_rate_2040_low_pct).toBe(28)
    expect(r?.replacement_rate_2040_mid_pct).toBe(55)
    expect(r?.replacement_rate_2040_high_pct).toBe(72)
    expect(r?.employer_benefit_multiplier).toBe(1.529)
    expect(r?.fully_loaded_annual_wage_usd).toBe(66787)
    expect(r?.robot_fte_annual_tco_mid_usd).toBe(29500)
    expect(r?.tco_wage_ratio_2030_mid).toBe(0.4417)
    expect(r?.tco_model_evidence_tier).toBe('E5_STRUCTURAL_ESTIMATE')
    expect(r?.tco_model_source_ids).toEqual(['src-p507-bls-ecec-2026-q3', 'src-oews-may-2025-nat'])
    expect(r?.tco_model_notes).toBe('Preserved P5.07 TCO modeling note.')
  })

  test('keyboard-typing artifact guard keeps desk jobs <= 0.25 while physical handling scores high', () => {
    const deskPhys = computePhysicalRepetitiveExposure({
      physicalHandlingIm: 1.5,
      routineMotionCx: 3.75,
      handControlCx: 3.99
    })
    const warehousePhys = computePhysicalRepetitiveExposure({
      physicalHandlingIm: 4.4,
      routineMotionCx: 3.8,
      handControlCx: 4.4
    })
    expect(deskPhys).toBeLessThan(0.25)
    expect(warehousePhys).toBeGreaterThan(0.55)

    const deskMoravec = computeMoravecBarrier({
      dexterityIm: 1.6,
      unstructuredEnvCx: 1.1,
      physicalProximityCx: 2.0,
      indoorsControlledCx: 4.9
    })
    const tradeMoravec = computeMoravecBarrier({
      dexterityIm: 4.1,
      unstructuredEnvCx: 3.7,
      physicalProximityCx: 3.9,
      indoorsControlledCx: 2.1
    })
    expect(deskMoravec.score).toBe(1)
    expect(tradeMoravec.score).toBeGreaterThanOrEqual(4)
  })

  test('new canonical URLs do not collide with pre-existing non-P5.05 sources', () => {
    const existing = loadCanonicalTable(REPO_ROOT, 'sources')
    const p505Ids = new Set([
      'src-onet-31-1-db',
      'src-oews-may-2025-nat',
      'src-eloundou-gpts-2024',
      'src-felten-aioe-2021'
    ])
    const existingUrls = new Set(
      existing
        .filter((r) => typeof r.source_id === 'string' && !p505Ids.has(r.source_id))
        .map((r) => String(r.canonical_url ?? ''))
    )
    for (const url of [ONET_ZIP_URL, OEWS_ZIP_URL, ELOUNDOU_CSV_URL, FELTEN_XLSX_URL]) {
      expect(existingUrls.has(url)).toBe(false)
    }
  })

  test('FELTEN_SOC2018_TO_SOC2010_CROSSWALK resolves direct, single, and 2->1 averages while keeping 15-2051 honestly null', () => {
    expect(Object.keys(FELTEN_SOC2018_TO_SOC2010_CROSSWALK).length).toBe(9)
    expect('15-2051' in FELTEN_SOC2018_TO_SOC2010_CROSSWALK).toBe(false)

    const sampleFelten = new Map<string, number>([
      ['53-7062', -0.95],
      ['51-2092', -0.8305],
      ['51-2022', -0.6249],
      ['51-2023', -0.4977],
      ['15-1132', 1.2009],
      ['15-1133', 1.2833]
    ])
    expect(resolveFeltenAioeScore('53-7062', sampleFelten)).toEqual({ score: -0.95, crosswalkCodes: null })
    expect(resolveFeltenAioeScore('51-2090', sampleFelten)).toEqual({
      score: -0.8305,
      crosswalkCodes: ['51-2092']
    })
    const merged = resolveFeltenAioeScore('51-2028', sampleFelten)
    expect(merged.crosswalkCodes).toEqual(['51-2022', '51-2023'])
    expect(merged.score).toBeCloseTo((-0.6249 + -0.4977) / 2, 6)
    const swe = resolveFeltenAioeScore('15-1252', sampleFelten)
    expect(swe.crosswalkCodes).toEqual(['15-1132', '15-1133'])
    expect(swe.score).toBeCloseTo((1.2009 + 1.2833) / 2, 6)
    expect(resolveFeltenAioeScore('15-2051', sampleFelten)).toEqual({ score: null, crosswalkCodes: null })
  })

  test('offline replay via runAdapter uses cached bundles and produces deterministic 64-row output', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpStaging = mkdtempSync(join(tmpdir(), 'ai-research-onet-replay-'))
    try {
      const res = await runAdapter(onetOewsAdapter, {
        rootDir: REPO_ROOT,
        mode: 'offline',
        dryRun: true,
        stagingBaseDir: tmpStaging
      })
      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.prismaWarnings.length).toBe(0)
      const occDiff = res.staged.manifest.tables.find((t) => t.table === 'occupation_exposure')
      expect(occDiff).toBeDefined()
      expect(occDiff?.conflicts).toBe(0)
      expect(occDiff?.schemaErrors).toBe(0)
      const totalOcc = (occDiff?.added ?? 0) + (occDiff?.updated ?? 0) + (occDiff?.unchanged ?? 0)
      expect(totalOcc).toBe(64)
    } finally {
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  })
})
