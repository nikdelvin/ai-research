import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  aggregateDailyFredToMonthly,
  fredBlsAdapter,
  parseBlsApiV1Response,
  parseBlsCpsTable11bHtml,
  parseCensusC30PrivSaWorkbook,
  parseFredCsv,
  parseNyFedCollegeCsv,
  parseNyFedMajorsCsv,
  runAdapter
} from '../src/index.ts'
import { createZipBuffer } from '../src/zip.ts'

const buildFakeCensusXlsx = (): Uint8Array => {
  const wbXml = `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Private SA" sheetId="1" r:id="rId1"/></sheets>
</workbook>`
  const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`
  const sheetXml = `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="inlineStr"><is><t>Value of Private Construction Put in Place</t></is></c></row>
    <row r="2"><c r="A2" t="inlineStr"><is><t>(Millions of dollars.)</t></is></c></row>
    <row r="3">
      <c r="A3" t="inlineStr"><is><t>Date</t></is></c>
      <c r="H3" t="inlineStr"><is><t>Office</t></is></c>
      <c r="I3" t="inlineStr"><is><t>General</t></is></c>
      <c r="J3" t="inlineStr"><is><t>Data center</t></is></c>
      <c r="BO3" t="inlineStr"><is><t>Computer/ electronic/ electrical</t></is></c>
    </row>
    <row r="4">
      <c r="A4" t="inlineStr"><is><t>Oct-26p</t></is></c>
      <c r="H4"><v>154045</v></c>
      <c r="I4"><v>45895</v></c>
      <c r="J4"><v>105186</v></c>
      <c r="BO4"><v>51906</v></c>
    </row>
    <row r="5">
      <c r="A5" t="inlineStr"><is><t>Sep-26r</t></is></c>
      <c r="H5"><v>147041</v></c>
      <c r="I5"><v>46356</v></c>
      <c r="J5"><v>97392</v></c>
      <c r="BO5"><v>52494</v></c>
    </row>
    <row r="6">
      <c r="A6" t="inlineStr"><is><t>Dec-13</t></is></c>
      <c r="H6" t="inlineStr"><is><t>NA</t></is></c>
      <c r="I6" t="inlineStr"><is><t>NA</t></is></c>
      <c r="J6" t="inlineStr"><is><t>NA</t></is></c>
      <c r="BO6" t="inlineStr"><is><t>NA</t></is></c>
    </row>
    <row r="7"><c r="A7" t="inlineStr"><is><t>Source: Census</t></is></c></row>
  </sheetData>
</worksheet>`
  return createZipBuffer({
    'xl/workbook.xml': wbXml,
    'xl/_rels/workbook.xml.rels': relsXml,
    'xl/worksheets/sheet1.xml': sheetXml
  })
}

describe('fred-bls adapter #41 parsers and offline replay', () => {
  test('parseFredCsv skips dot sentinels and aggregateDailyFredToMonthly computes exact means', () => {
    const csv = `observation_date,IHLIDXUSTPSOFTDEVE\n2026-11-01,80.0\n2026-11-02,.\n2026-11-03,85.0\n2026-12-01,82.4\n`
    const parsed = parseFredCsv(csv)
    expect(parsed.length).toBe(3)
    expect(parsed[0]).toEqual({ date: '2026-11-01', value: 80 })
    const monthly = aggregateDailyFredToMonthly(parsed)
    expect(monthly).toEqual([
      { ym: '2026-11', mean: 82.5, count: 2 },
      { ym: '2026-12', mean: 82.4, count: 1 }
    ])
  })

  test('parseBlsApiV1Response skips M13, tags P footnotes as actual_preliminary, and rejects non-succeeded status', () => {
    const okPayload = new TextEncoder().encode(
      JSON.stringify({
        status: 'REQUEST_SUCCEEDED',
        Results: {
          series: [
            {
              seriesID: 'CES5051320001',
              data: [
                { year: '2026', period: 'M13', value: '655.0', footnotes: [{}] },
                { year: '2026', period: 'M10', value: '655.9', footnotes: [{ code: 'P', text: 'preliminary' }] },
                { year: '2026', period: 'M09', value: '655.8', footnotes: [{}] }
              ]
            }
          ]
        }
      })
    )
    const pts = parseBlsApiV1Response(okPayload)
    expect(pts).toEqual([
      { seriesId: 'CES5051320001', period: '2026-09', value: 655.8, observationKind: 'actual_final' },
      { seriesId: 'CES5051320001', period: '2026-10', value: 655.9, observationKind: 'actual_preliminary' }
    ])

    const failPayload = new TextEncoder().encode(
      JSON.stringify({ status: 'REQUEST_FAILED', message: ['Daily threshold exceeded'] })
    )
    expect(() => parseBlsApiV1Response(failPayload)).toThrow('REQUEST_FAILED')
  })

  test('parseCensusC30PrivSaWorkbook parses reverse-chronological Oct-26p, converts USD-M to USD-B, and skips NA/footnotes', () => {
    const parsed = parseCensusC30PrivSaWorkbook(buildFakeCensusXlsx())
    expect(parsed.rows).toEqual([
      {
        ym: '2026-09',
        observationKind: 'actual_final',
        officeUsdB: 147.041,
        generalOfficeUsdB: 46.356,
        dataCenterUsdB: 97.392,
        compElecMfgUsdB: 52.494
      },
      {
        ym: '2026-10',
        observationKind: 'actual_preliminary',
        officeUsdB: 154.045,
        generalOfficeUsdB: 45.895,
        dataCenterUsdB: 105.186,
        compElecMfgUsdB: 51.906
      }
    ])
    expect(parsed.excludedNaMonths).toBe(1)
    expect(parsed.excludedNonDataRows).toBe(1)
  })

  test('parseNyFedCollegeCsv and parseNyFedMajorsCsv parse M/D/YYYY dates and retain target majors', () => {
    const unempCsv = `Date,Young workers,All workers,Recent graduates,College graduates,NBER\n9/1/2026,7.424,3.974,5.227,2.767,0\n1/1/1990,7.603,5.132,3.381,2.270,0\n`
    const pts = parseNyFedCollegeCsv(unempCsv)
    expect(pts.length).toBe(2)
    expect(pts[0]?.ym).toBe('1990-01')
    expect(pts[1]?.ym).toBe('2026-09')
    expect(pts[1]?.values['Recent graduates']).toBe(5.227)

    const majorsCsv = [
      'Major,Unemployment Rate,Underemployment Rate,Median Wage Early Career,Median Wage Mid-Career,Share with Graduate Degree',
      'Agriculture,1.395,57.098,56000,80000,22.516',
      'Information Systems & Management,5.979,25.637,67000,100000,27.853',
      'Computer Science,6.992,19.127,87000,120000,32.691',
      'Overall,4.210,41.000,60000,98000,35.000'
    ].join('\n')
    const majors = parseNyFedMajorsCsv(majorsCsv)
    expect(majors.excludedMajorsCount).toBe(1)
    expect(majors.rows.map((r) => r.slug)).toEqual([
      'computer_science',
      'information_systems_and_management',
      'overall'
    ])
  })

  test('parseBlsCpsTable11bHtml uses Total employed, computes exact shares, and excludes 2019 legacy Software developers label', () => {
    const html2019 = `<table>
      <tr><th>Total employed</th><td>157,538</td><td>5,150</td><td>14,172</td></tr>
      <tr><th>Software developers, applications and systems software</th><td>1,815</td><td>2</td><td>111</td></tr>
    </table>`
    const rows19 = parseBlsCpsTable11bHtml(html2019, 2019)
    expect(rows19.map((r) => r.slug)).toEqual(['total_employed'])

    const html2025 = `<table>
      <tr><th>Total employed</th><td>163,493</td><td>5,551</td><td>14,347</td></tr>
      <tr><th>Software developers</th><td>2,254</td><td>3</td><td>140</td></tr>
      <tr><th>Web developers</th><td>66</td><td>-</td><td>8</td></tr>
    </table>`
    const rows25 = parseBlsCpsTable11bHtml(html2025, 2025)
    const sw = rows25.find((r) => r.slug === 'software_developers')
    expect(sw?.age20To24Pct).toBe(6.21)
    expect(sw?.age16To24Pct).toBe(6.34)
    const web = rows25.find((r) => r.slug === 'web_developers')
    expect(web?.age16To19K).toBe(0)
    expect(web?.age20To24Pct).toBe(12.12)
  })

  test('fredBlsAdapter replays offline with 0 diffs and 0 conflicts when cache is populated', async () => {
    const repoRoot = join(import.meta.dir, '..', '..', '..')
    const cacheDir = join(repoRoot, '.cache', 'raw', 'fred-bls')
    if (!existsSync(cacheDir)) {
      return
    }
    const tmpStaging = mkdtempSync(join(tmpdir(), 'ai-research-fred-bls-replay-'))
    try {
      const res = await runAdapter(fredBlsAdapter, {
        rootDir: repoRoot,
        mode: 'offline',
        dryRun: true,
        stagingBaseDir: tmpStaging
      })
      if (res.status !== 'completed') {
        throw new Error(`Expected completed offline run, got ${res.status}`)
      }
      expect(res.staged.manifest.prismaWarnings).toEqual([])
      for (const summary of res.staged.manifest.tables) {
        if (
          summary.table === 'sources' ||
          summary.table === 'macro_labor_series' ||
          summary.table === 'sociology_indicators'
        ) {
          expect(summary.added).toBe(0)
          expect(summary.updated).toBe(0)
          expect(summary.conflicts).toBe(0)
        }
      }
    } catch (err) {
      // Allow test to skip gracefully strictly before initial live sync populates cache
      if (err instanceof Error && err.name === 'CacheMissError') {
        mkdirSync(tmpStaging, { recursive: true })
        writeFileSync(join(tmpStaging, 'skipped.txt'), 'pre-sync')
        return
      }
      throw err
    } finally {
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  })

  test('canonical macro-labor-series maps BEA Y034 to Information Processing Equipment and B985 to Software (R7 D1)', () => {
    const repoRoot = join(import.meta.dir, '..', '..', '..')
    const rows = readFileSync(join(repoRoot, 'data', 'macro', 'macro-labor-series.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            obs_id: string
            series_id: string
            region_or_segment: string
            notes: string | null
          }
      )

    const y034 = rows.filter((r) => r.series_id === 'Y034RC1Q027SBEA' || r.series_id === 'Y034RC1Q027SBEA_PCT_GDP')
    const b985 = rows.filter((r) => r.series_id === 'B985RC1Q027SBEA' || r.series_id === 'B985RC1Q027SBEA_PCT_GDP')
    expect(y034.length).toBe(294)
    expect(b985.length).toBe(294)
    for (const r of y034) {
      expect(r.region_or_segment).toBe('bea_info_processing_equipment')
      expect(r.notes).toContain('Information Processing Equipment')
      expect(r.obs_id).toContain('bea-info-processing-equipment')
    }
    for (const r of b985) {
      expect(r.region_or_segment).toBe('bea_software_ipp')
      expect(r.notes).toContain('Private Fixed Investment: Software')
      expect(r.obs_id).toContain('bea-software-ipp')
    }
    expect(rows.some((r) => r.region_or_segment === 'bea_comm_equipment')).toBe(false)
  })
})
