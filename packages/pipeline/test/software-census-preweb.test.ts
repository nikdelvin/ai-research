import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  BANNED_WIKIDATA_QIDS,
  buildSoftwareCensusPrewebAdapter,
  classifyEra,
  parseChmTimelineMilestones,
  parseGamalyticSteamStats,
  parseInternetArchiveNumFound,
  parseOpenAlexSoftwareWork,
  parseValveStoreSearchCount,
  parseWikidataYearCounts,
  parseWikipediaIeeeComputingMilestones,
  runAdapter,
  SOFTWARE_CENSUS_PREWEB_SOURCES,
  WIKIDATA_SPECS
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.01 software-census-preweb adapter parsers & invariants', () => {
  test('declares 26 unique src-p1001-* specs and strictly bans Q21198342 (manga series)', () => {
    expect(SOFTWARE_CENSUS_PREWEB_SOURCES.length).toBe(26)
    const ids = new Set(SOFTWARE_CENSUS_PREWEB_SOURCES.map((s) => s.source_id))
    expect(ids.size).toBe(26)
    expect(BANNED_WIKIDATA_QIDS.has('Q21198342')).toBe(true)
    for (const spec of WIKIDATA_SPECS) {
      expect(spec.qidOrProp).not.toBe('Q21198342')
      expect(spec.sparql.includes('Q21198342')).toBe(false)
    }
    expect(classifyEra(2022)).toBe('pre_ai')
    expect(classifyEra(2023)).toBe('ai_era')
    expect(classifyEra(2026)).toBe('ai_era')
    expect(classifyEra(2026, true)).toBe('spanning')
  })

  test('parses Wikidata SPARQL JSON year counts cleanly', () => {
    const raw = JSON.stringify({
      results: {
        bindings: [
          { year: { value: '1947' }, count: { value: '99' } },
          { year: { value: '1948' }, count: { value: '2' } },
          { year: { value: '2026' }, count: { value: '351' } },
          { year: { value: '2027' }, count: { value: '10' } }
        ]
      }
    })
    expect(parseWikidataYearCounts(raw)).toEqual([
      { year: 1948, count: 2 },
      { year: 2026, count: 351 }
    ])
  })

  test('parses Internet Archive Solr numFound and rejects invalid payloads', () => {
    expect(parseInternetArchiveNumFound(JSON.stringify({ response: { numFound: 23118 } }))).toBe(23118)
    expect(() => parseInternetArchiveNumFound(JSON.stringify({ response: {} }))).toThrow()
    expect(() => parseInternetArchiveNumFound(JSON.stringify({ response: { numFound: -1 } }))).toThrow()
  })

  test('parses Gamalytic stats and Valve store search JSON', () => {
    const g = parseGamalyticSteamStats(
      JSON.stringify({
        numberOfGames: 145233,
        timeDistribution: {
          'Sat Jan 01 2022': 11427,
          'Thu Jan 01 2026': 34858
        },
        revenueQuartals: { '50%': 642 },
        revenueDistribution: { '<$1k': 79671 },
        salesDistribution: { '<100': 44336 }
      })
    )
    expect(g.numberOfGames).toBe(145233)
    expect(g.annualReleases).toEqual([
      { year: 2022, count: 11427 },
      { year: 2026, count: 34858 }
    ])
    expect(g.medianLifetimeRevenueUsd).toBe(642)
    expect(g.under1kUsdSharePct).toBe(54.86)
    expect(g.under100CopiesSharePct).toBe(30.53)

    expect(parseValveStoreSearchCount(JSON.stringify({ success: 1, total_count: 200848 }))).toBe(200848)
    expect(() => parseValveStoreSearchCount(JSON.stringify({ success: 0, total_count: 10 }))).toThrow()
  })

  test('parses CHM static HTML timeline cards deduplicating anchor IDs', () => {
    const html = `
      <a class="link" href="/timeline/1945/#aaa111"><h2 class="title">Plankalkul</h2></a>
      <a class="link" href="/timeline/1948/#bbb222"><h2 class="title">Manchester Baby</h2></a>
      <a class="link" href="/timeline/1948/#bbb222"><h2 class="title">Duplicate</h2></a>
      <a class="link" href="/timeline/2014/#ccc333"><h2 class="title">Swift</h2></a>
    `
    expect(parseChmTimelineMilestones(html)).toEqual([
      { year: 1948, count: 1 },
      { year: 2014, count: 1 }
    ])
  })

  test('Wikipedia IEEE Milestones filter retains computing milestones and rejects power/medical/space false positives', () => {
    const wikitext = [
      '* 1948 – [[Shannon Scheme]] hydroelectric power',
      '* 1951–1952 – A-0 Compiler and Initial Development of Automatic Programming',
      '* 1972 – Computerized Tomography medical imaging',
      '* 1974 – [[Transmission Control Protocol]] (TCP) Enables the Internet',
      '* 1975 – Gapless Metal Oxide Surge Arrester (MOSA) for electric power systems',
      '* 1969 – Apollo 11 Lunar Laser Ranging',
      '* 1985 – IEEE Standard 754 for Binary Floating-Point Arithmetic'
    ].join('\n')
    const parsed = parseWikipediaIeeeComputingMilestones(JSON.stringify({ parse: { wikitext: { '*': wikitext } } }))
    expect(parsed.counts).toEqual([
      { year: 1951, count: 1 },
      { year: 1974, count: 1 },
      { year: 1985, count: 1 }
    ])
    expect(parsed.matchedTitles.some((t) => /shannon|tomography|surge arrester|lunar laser/i.test(t))).toBe(false)
  })

  test('OpenAlex parser locks expectedDoi and enforces >= 1900-01-01 historical date floor', () => {
    const spec = SOFTWARE_CENSUS_PREWEB_SOURCES.find((s) => s.source_id === 'src-p1001-oa-mahoney-2008')
    if (spec?.kind !== 'openalex') throw new Error('missing spec')
    const good = parseOpenAlexSoftwareWork(
      spec,
      JSON.stringify({
        doi: 'https://doi.org/10.1109/mahc.2008.55',
        title: 'What Makes the History of Software Hard',
        publication_date: '2008-07-01',
        cited_by_count: 86,
        authorships: [{ author: { display_name: 'Michael S. Mahoney' } }],
        primary_location: { source: { display_name: 'IEEE Annals of the History of Computing' } }
      }),
      '2026-12-30T08:00:00Z',
      'a'.repeat(64)
    )
    expect(good.published_at).toBe('2008-07-01')
    expect(good.citation_count).toBe(86)

    const pre1900 = parseOpenAlexSoftwareWork(
      spec,
      JSON.stringify({
        doi: 'https://doi.org/10.1109/mahc.2008.55',
        title: 'What Makes the History of Software Hard',
        publication_date: '1850-01-01',
        cited_by_count: 86
      }),
      '2026-12-30T08:00:00Z',
      'a'.repeat(64)
    )
    expect(pre1900.published_at).toBe(spec.fallbackPublishedAt)

    expect(() =>
      parseOpenAlexSoftwareWork(
        spec,
        JSON.stringify({ doi: 'https://doi.org/10.1109/mahc.2008.45', title: 'Wrong Editor Note' }),
        '2026-12-30T08:00:00Z',
        'a'.repeat(64)
      )
    ).toThrow(/DOI mismatch/)
  })

  test('offline replay produces 0 diffs and 0 conflicts against canonical data once cached', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const supplyPath = join(REPO_ROOT, 'data/software/supply-series.jsonl')
    if (!existsSync(supplyPath) || readFileSync(supplyPath, 'utf-8').trim().length === 0) return
    const adapter = buildSoftwareCensusPrewebAdapter()
    const run1 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    const run2 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    expect(run1.status).toBe('completed')
    expect(run2.status).toBe('completed')
    if (run1.status !== 'completed' || run2.status !== 'completed') return

    for (const table of ['sources', 'software_supply_series'] as const) {
      const s1 = run1.staged.manifest.tables.find((x) => x.table === table)
      const s2 = run2.staged.manifest.tables.find((x) => x.table === table)
      expect(s1?.conflicts ?? 0).toBe(0)
      expect(s1?.schemaErrors ?? 0).toBe(0)
      expect(s2?.added ?? 0).toBe(0)
      expect(s2?.updated ?? 0).toBe(0)
      expect(s2?.conflicts ?? 0).toBe(0)
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const p1001 = srcLines.filter((r) => r.source_id.startsWith('src-p1001-'))
    const others = new Set(srcLines.filter((r) => !r.source_id.startsWith('src-p1001-')).map((r) => r.canonical_url))
    for (const r of p1001) {
      expect(others.has(r.canonical_url)).toBe(false)
    }
  }, 30_000)
})
