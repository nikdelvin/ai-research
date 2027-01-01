import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  buildLaborObsId,
  laborUnemploymentAdapter,
  parseEurostatJsonStat,
  parseIfrHistoricalDensityHtml,
  parseIlostatCsv,
  parseOecdSdmxCsv,
  parseWorldBankJson
} from '../src/adapters/labor-unemployment.ts'
import { runAdapter } from '../src/index.ts'
import { loadCanonicalTable } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('labor-unemployment adapter parsers & offline replay', () => {
  test('parseEurostatJsonStat decodes multi-dimensional flat indices and normalizes EU27_2020 -> EU', () => {
    const payload = {
      id: ['geo', 'age', 'time'],
      size: [2, 2, 2],
      dimension: {
        geo: { category: { index: { EU27_2020: 0, DE: 1 } } },
        age: { category: { index: { TOTAL: 0, Y_LT25: 1 } } },
        time: { category: { index: { '2024-01': 0, '2024-02': 1 } } }
      },
      value: { '0': 6.0, '3': 14.8, '5': 3.5 }
    }
    const pts = parseEurostatJsonStat(new TextEncoder().encode(JSON.stringify(payload)))
    expect(pts.length).toBe(3)
    const euTot = pts.find((p) => p.geo === 'EU' && p.dims.age === 'TOTAL' && p.time === '2024-01')
    expect(euTot?.value).toBe(6.0)
    const euYouth = pts.find((p) => p.geo === 'EU' && p.dims.age === 'Y_LT25' && p.time === '2024-02')
    expect(euYouth?.value).toBe(14.8)
    const deTot = pts.find((p) => p.geo === 'DE' && p.dims.age === 'TOTAL' && p.time === '2024-02')
    expect(deTot?.value).toBe(3.5)
  })

  test('parseOecdSdmxCsv parses quoted labels and normalizes EU27_2020 -> EU', () => {
    const csv = [
      'REF_AREA,MEASURE,UNIT_MEASURE,PRICE_BASE,ADJUSTMENT,SEX,AGE,FREQ,TIME_PERIOD,OBS_VALUE,Label',
      'USA,WG,USD_PPP,Q,_Z,_Z,_Z,A,2024,80123.45,"US dollars, PPP converted"',
      'EU27_2020,UNE_LF_M,PT_LF_SUB,_Z,Y,_T,Y_GE15,M,2024-06,5.9,"Calendar, seasonally adjusted"',
      'JPN,UNE_LF_M,PT_LF_SUB,_Z,Y,_T,Y_GE15,M,2024-06,,'
    ].join('\n')
    const rows = parseOecdSdmxCsv(csv)
    expect(rows.length).toBe(2)
    expect(rows[0]?.refArea).toBe('US')
    expect(rows[0]?.unitMeasure).toBe('USD_PPP')
    expect(rows[0]?.obsValue).toBe(80123.45)
    expect(rows[1]?.refArea).toBe('EU')
    expect(rows[1]?.timePeriod).toBe('2024-06')
  })

  test('parseIlostatCsv drops blank values, maps ISO3->ISO2, and extracts CUR_TYPE_*', () => {
    const csv = [
      'ref_area,source,indicator,sex,classif1,classif2,time,obs_value,obs_status',
      'CHN,BA:100,EAR_EMTA_SEX_ECO_CUR_NB_A,SEX_T,ECO_ISIC4_C,CUR_TYPE_PPP,2023,2150.4,A',
      'DEU,BA:200,EAR_EMTA_SEX_ECO_CUR_NB_A,SEX_T,ECO_ISIC4_H,CUR_TYPE_USD,2023,,B',
      'KOR,EA:300,EAR_EMTA_SEX_ECO_CUR_NB_A,SEX_T,ECO_ISIC4_C,CUR_TYPE_USD,2023,3890.2,A'
    ].join('\n')
    const rows = parseIlostatCsv(csv)
    expect(rows.length).toBe(2)
    expect(rows[0]?.refArea).toBe('CN')
    expect(rows[0]?.classif2).toBe('CUR_TYPE_PPP')
    expect(rows[1]?.refArea).toBe('KR')
    expect(rows[1]?.obsValue).toBe(3890.2)
  })

  test('parseWorldBankJson filters nulls and normalizes EUU -> EU', () => {
    const payload = [
      { page: 1, total: 3 },
      [
        { indicator: { id: 'SL.UEM.TOTL.ZS' }, countryiso3code: 'EUU', date: '2024', value: 5.95 },
        { indicator: { id: 'SL.UEM.TOTL.ZS' }, countryiso3code: 'CHN', date: '2026', value: null },
        { indicator: { id: 'SL.UEM.TOTL.NE.ZS' }, countryiso3code: 'CHN', date: '2022', value: 4.98 }
      ]
    ]
    const pts = parseWorldBankJson(new TextEncoder().encode(JSON.stringify(payload)))
    expect(pts.length).toBe(2)
    expect(pts[0]?.countryIso2).toBe('CN')
    expect(pts[1]?.countryIso2).toBe('EU')
    expect(pts[1]?.value).toBe(5.95)
  })

  test('parseIfrHistoricalDensityHtml accepts valid release and rejects Jane Heffner soft-200', () => {
    const validHtml =
      '<html><body><h1>Robot density rises globally</h1><p>68 units in 2016 and 631 units in Korea</p></body></html>'
    expect(
      parseIfrHistoricalDensityHtml(validHtml, 'Robot density rises globally', ['68 units in 2016', '631 units'])
        .matched
    ).toBe(true)
    const softRedirect = "<html><body><h1>President's Report by Jane Heffner</h1><p>68 units in 2016</p></body></html>"
    expect(() =>
      parseIfrHistoricalDensityHtml(softRedirect, 'Robot density rises globally', ['68 units in 2016'])
    ).toThrow(/soft-200 redirect/i)
  })

  test('buildLaborObsId produces bounded deterministic SlugIds', () => {
    const id = buildLaborObsId(
      'ilo',
      'ILO_MODEL_EMP_2EMP_ISIC4_C',
      'CN',
      'ilo_modelled_isic4_c_manufacturing',
      'manufacturing_employment_k',
      '2025',
      'estimate'
    )
    expect(id.length).toBeLessThanOrEqual(118)
    expect(/^[a-z0-9][a-z0-9._-]*$/.test(id)).toBe(true)
  })

  test('zero-collision offline replay emits 0 added / 0 updated / 0 conflicts across consecutive runs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-labor-replay-'))
    try {
      mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'robotics'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'macro'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'audits'), { recursive: true })
      writeFileSync(join(tmpRoot, 'data', 'registries', 'orgs.yaml'), '[]\n')
      writeFileSync(join(tmpRoot, 'data', 'registries', 'models.yaml'), '[]\n')
      writeFileSync(join(tmpRoot, 'data', 'registries', 'providers.yaml'), '[]\n')
      writeFileSync(join(tmpRoot, 'data', 'observations', 'sources.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'robotics', 'deployments.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'macro', 'macro-labor-series.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('fredgraph.csv?id=DEX')) {
          return new Response('observation_date,VAL\n2023-01-03,1.06\n2024-01-02,1.08\n', {
            status: 200,
            headers: { 'content-type': 'text/csv' }
          })
        }
        if (url.includes('fredgraph.csv')) {
          return new Response('observation_date,VAL\n2024-01-01,4.1\n', {
            status: 200,
            headers: { 'content-type': 'text/csv' }
          })
        }
        if (url.includes('api.bls.gov')) {
          return new Response(
            JSON.stringify({
              status: 'REQUEST_SUCCEEDED',
              Results: {
                series: [
                  { seriesID: 'CES4349300003', data: [{ year: '2024', period: 'M01', value: '24.50', footnotes: [] }] }
                ]
              }
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        if (url.includes('ec.europa.eu/eurostat')) {
          const isAnnual = url.includes('lc_lci_lev')
          const payload = isAnnual
            ? {
                id: ['nace_r2', 'geo', 'time'],
                size: [1, 1, 1],
                dimension: {
                  nace_r2: { category: { index: { C: 0 } } },
                  geo: { category: { index: { EU27_2020: 0 } } },
                  time: { category: { index: { '2024': 0 } } }
                },
                value: { '0': 33.4 }
              }
            : url.includes('une_rt_m')
              ? {
                  id: ['age', 'geo', 'time'],
                  size: [1, 1, 1],
                  dimension: {
                    age: { category: { index: { TOTAL: 0 } } },
                    geo: { category: { index: { EU27_2020: 0 } } },
                    time: { category: { index: { '2024-01': 0 } } }
                  },
                  value: { '0': 6.0 }
                }
              : {
                  id: ['nace_r2', 'geo', 'time'],
                  size: [1, 1, 1],
                  dimension: {
                    nace_r2: { category: { index: { C: 0 } } },
                    geo: { category: { index: { DE: 0 } } },
                    time: { category: { index: { '2024-Q1': 0 } } }
                  },
                  value: { '0': 50.0 }
                }
          return new Response(JSON.stringify(payload), { status: 200, headers: { 'content-type': 'application/json' } })
        }
        if (url.includes('sdmx.oecd.org')) {
          if (url.includes('AV_AN_WAGE')) {
            return new Response(
              'REF_AREA,MEASURE,UNIT_MEASURE,PRICE_BASE,ADJUSTMENT,SEX,AGE,FREQ,TIME_PERIOD,OBS_VALUE\nUSA,WG,USD_PPP,Q,_Z,_Z,_Z,A,2024,80000\n',
              { status: 200, headers: { 'content-type': 'text/csv' } }
            )
          }
          if (url.includes('EMP_WAP_Q')) {
            return new Response(
              'REF_AREA,MEASURE,UNIT_MEASURE,PRICE_BASE,ADJUSTMENT,SEX,AGE,FREQ,TIME_PERIOD,OBS_VALUE\nJPN,EMP_WAP,PT_WAP_SUB,_Z,Y,_T,Y25T54,Q,2024-Q1,88.1\n',
              { status: 200, headers: { 'content-type': 'text/csv' } }
            )
          }
          return new Response(
            'REF_AREA,MEASURE,UNIT_MEASURE,PRICE_BASE,ADJUSTMENT,SEX,AGE,FREQ,TIME_PERIOD,OBS_VALUE\nKOR,UNE_LF_M,PT_LF_SUB,_Z,Y,_T,Y15T24,M,2024-01,6.2\n',
            { status: 200, headers: { 'content-type': 'text/csv' } }
          )
        }
        if (url.includes('rplumber.ilo.org')) {
          return new Response(
            'ref_area,source,indicator,sex,classif1,classif2,time,obs_value,obs_status\nCHN,BA:1,TEST,SEX_T,AGE_YTHADULT_YGE15,,2024,5.1,A\n',
            { status: 200, headers: { 'content-type': 'text/csv' } }
          )
        }
        if (url.includes('api.worldbank.org')) {
          return new Response(
            JSON.stringify([
              { page: 1 },
              [{ indicator: { id: 'SL.UEM.TOTL.ZS' }, countryiso3code: 'CHN', date: '2024', value: 4.9 }]
            ]),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        if (url.includes('robot-density-rises-globally')) {
          return new Response(
            '<h1>Robot density rises globally</h1><p>68 units in 2016, 631 units, 303 robots, 309 units, 189 robots</p>',
            { status: 200, headers: { 'content-type': 'text/html' } }
          )
        }
        if (url.includes('robot-race-the-worlds-top-10-automated-countries')) {
          return new Response('<h1>Robot Race</h1><p>868 units, 364 robots, 346 units, 228 robots</p>', {
            status: 200,
            headers: { 'content-type': 'text/html' }
          })
        }
        if (url.includes('robot-density-nearly-doubled-globally')) {
          return new Response(
            '<h1>Robot Density nearly Doubled globally</h1><p>49 units in 2015, 246 units in 2020, 932 units, 390 robots, 371 units, 176 units in 2015, 255 units in 2020</p>',
            { status: 200, headers: { 'content-type': 'text/html' } }
          )
        }
        if (url.includes('china-overtakes-usa-in-robot-density')) {
          return new Response(
            '<h1>China overtakes USA in robot density</h1><p>322 units, 1,000 industrial robots, 399 robots, 397 units, 274 units in 2021</p>',
            { status: 200, headers: { 'content-type': 'text/html' } }
          )
        }
        if (url.includes('global-robotics-race-korea-singapore-and-germany-in-the-lead')) {
          return new Response(
            '<h1>Global Robotics Race</h1><p>208 units, 1,012 robots, 415 units, 397 units, 392 robots, 38 million, 285 in 2022</p>',
            { status: 200, headers: { 'content-type': 'text/html' } }
          )
        }
        return new Response('not found', { status: 404 })
      }

      const first = await runAdapter(laborUnemploymentAdapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-27T12:00:00Z'),
        sleepFn: async () => undefined
      })
      expect(first.status).toBe('completed')
      if (first.status !== 'completed') return

      // Write first run's outputs into tmpRoot canonical tables and replay offline
      const firstMacro = first.staged.manifest.tables.find((t) => t.table === 'macro_labor_series')
      const firstRob = first.staged.manifest.tables.find((t) => t.table === 'robotics_deployments')
      expect(firstMacro?.added ?? 0).toBeGreaterThan(10)
      expect(firstRob?.added).toBe(27)

      // Repo-level collision guard: zero canonical_url collisions & zero robotics_deployments tuple collisions
      const existingUrlOwners = new Map<string, string>()
      for (const s of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as {
        source_id: string
        canonical_url: string
      }[]) {
        existingUrlOwners.set(s.canonical_url, s.source_id)
      }
      const existingRobKeys = new Set(
        (
          loadCanonicalTable(REPO_ROOT, 'robotics_deployments') as unknown as {
            country_iso2: string
            sector: string
            robot_category: string
            period: string
            tracker_methodology: string | null
            linked_org_id: string | null
          }[]
        ).map(
          (r) =>
            `${r.country_iso2}|${r.sector}|${r.robot_category}|${r.period}|${r.tracker_methodology ?? ''}|${r.linked_org_id ?? ''}`
        )
      )
      const runDir = join(tmpRoot, 'staging', first.runId)
      const { readFileSync } = await import('node:fs')
      const stagedSources = readFileSync(join(runDir, 'tables', 'sources.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
      for (const s of stagedSources) {
        const owner = existingUrlOwners.get(s.canonical_url)
        if (owner !== undefined && owner !== s.source_id) {
          throw new Error(
            `canonical_url collision with existing sources.jsonl (${owner}): ${s.source_id} -> ${s.canonical_url}`
          )
        }
      }
      const stagedRob = readFileSync(join(runDir, 'tables', 'robotics_deployments.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map(
          (l) =>
            JSON.parse(l) as {
              record_id: string
              country_iso2: string
              sector: string
              robot_category: string
              period: string
              tracker_methodology: string | null
              linked_org_id: string | null
            }
        )
      for (const r of stagedRob) {
        const key = `${r.country_iso2}|${r.sector}|${r.robot_category}|${r.period}|${r.tracker_methodology ?? ''}|${r.linked_org_id ?? ''}`
        // Guard only against pre-P5.04 existing tuples (skip re-runs once P5.04 is merged)
        const existingRec = loadCanonicalTable(REPO_ROOT, 'robotics_deployments').find(
          (e) => e.record_id === r.record_id
        )
        if (!existingRec) {
          expect(existingRobKeys.has(key)).toBe(false)
        }
      }
      for (const tbl of first.staged.manifest.tables) {
        if (tbl.table === 'prisma_logs') continue
        const stagedPath = join(runDir, 'tables', `${tbl.table}.jsonl`)
        if (tbl.table === 'sources') {
          writeFileSync(join(tmpRoot, 'data/observations/sources.jsonl'), readFileSync(stagedPath))
        } else if (tbl.table === 'macro_labor_series') {
          writeFileSync(join(tmpRoot, 'data/macro/macro-labor-series.jsonl'), readFileSync(stagedPath))
        } else if (tbl.table === 'robotics_deployments') {
          writeFileSync(join(tmpRoot, 'data/robotics/deployments.jsonl'), readFileSync(stagedPath))
        }
      }

      const replay = await runAdapter(laborUnemploymentAdapter, {
        rootDir: tmpRoot,
        mode: 'offline',
        nowFn: () => new Date('2026-12-27T12:05:00Z'),
        sleepFn: async () => undefined
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const tbl of replay.staged.manifest.tables) {
        if (tbl.table === 'prisma_logs') continue
        expect(tbl.added).toBe(0)
        expect(tbl.updated).toBe(0)
        expect(tbl.conflicts).toBe(0)
      }

      // Repo-level collision guard: existing P5.01 robotics_deployments tuples stay strictly disjoint
      const existingRob = loadCanonicalTable(REPO_ROOT, 'robotics_deployments')
      expect(existingRob.length).toBeGreaterThanOrEqual(80)
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
