import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import {
  buildSoftwareCensusEcosystemsAdapter,
  classifyEcosystemEra,
  extractPdfStreamText,
  parse42MattersStats,
  parseAppBrainHtml,
  parseAppleTransparencyPdf,
  parseChromeStatsHtml,
  parseCratesSummary,
  parseEcosystemsRegistry,
  parseModulecountsYearEnd,
  parseNpmAllDocs,
  parseOpenAlexEcosystemWork,
  parsePypiHomepageStats,
  parseSwhCounters,
  parseWikipediaAppleAppStore,
  parseWikipediaDebianReleases,
  parseWikipediaGooglePlay,
  parseWikipediaLinuxReleases,
  runAdapter,
  SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

const makeSyntheticPdfWithStream = (text: string): Uint8Array => {
  const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  const compressed = deflateSync(Buffer.from(`BT (${escaped}) Tj ET`, 'latin1'))
  const head = Buffer.from('%PDF-1.4\n1 0 obj << /Length 10 >> stream\n', 'latin1')
  const tail = Buffer.from('\nendstream\nendobj\n%%EOF', 'latin1')
  return new Uint8Array(Buffer.concat([head, compressed, tail]))
}

describe('P10.02 software-census-ecosystems adapter parsers & invariants', () => {
  test('declares 49 unique non-bare-root src-p1002-* specs with zero collisions vs canonical sources', () => {
    expect(SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES.length).toBe(49)
    const ids = new Set(SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES.map((s) => s.url))
    expect(ids.size).toBe(49)
    expect(urls.size).toBe(49)
    for (const spec of SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES) {
      expect(spec.source_id.startsWith('src-p1002-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1002Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1002-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES) {
      expect(nonP1002Urls.has(spec.url)).toBe(false)
    }

    expect(classifyEcosystemEra(2022, false)).toBe('pre_ai')
    expect(classifyEcosystemEra(2023, false)).toBe('ai_era')
    expect(classifyEcosystemEra(2026, false)).toBe('ai_era')
    expect(classifyEcosystemEra(2026, true)).toBe('spanning')
  })

  test('parses SWH counters, npm replicate, PyPI HTML, crates.io summary, and ecosyste.ms JSON', () => {
    expect(parseSwhCounters(JSON.stringify({ origin: 469350266, content: 32244505708 }))).toEqual({
      origin: 469350266,
      content: 32244505708
    })
    expect(
      parseSwhCounters(
        '<!DOCTYPE html><html><body><pre><code class=json>{"origin": 93454740, "content": 6686069432}</code></pre></body></html>'
      )
    ).toEqual({
      origin: 93454740,
      content: 6686069432
    })
    expect(parseNpmAllDocs(JSON.stringify({ total_rows: 4793731 }))).toBe(4793731)
    expect(parseNpmAllDocs(JSON.stringify({ doc_count: 3743799 }))).toBe(3743799)
    expect(
      parsePypiHomepageStats('<p>956,933 projects</p><p class="statistics-bar__statistic">10,378,195 releases</p>')
    ).toEqual({ projects: 956933, releases: 10378195 })
    expect(parseCratesSummary(JSON.stringify({ num_crates: 431555, num_downloads: 670600000000 }))).toEqual({
      numCrates: 431555,
      numDownloads: 670600000000
    })
    expect(parseEcosystemsRegistry(JSON.stringify({ packages_count: 6291438 }))).toBe(6291438)
    expect(() => parseNpmAllDocs('{}')).toThrow()
    expect(() => parsePypiHomepageStats('<html>no stats</html>')).toThrow()
  })

  test('parses modulecounts.csv year-end stocks across npm, PyPI, Cargo, and RubyGems', () => {
    const csv = [
      'date,Crates.io (Rust),npm (node.js),PyPI,Rubygems.org',
      '2010/03/20,,,11457,19217',
      '2010/12/31,,,12800,20100',
      '2014/12/31,950,115000,53000,92000',
      '2024/12/18,165571,3402934,,183623'
    ].join('\n')
    const out = parseModulecountsYearEnd(csv)
    expect(out.npm).toEqual([
      { year: 2014, value: 115000 },
      { year: 2024, value: 3402934 }
    ])
    expect(out.pypi).toEqual([
      { year: 2010, value: 12800 },
      { year: 2014, value: 53000 }
    ])
    expect(out.cargo).toEqual([
      { year: 2014, value: 950 },
      { year: 2024, value: 165571 }
    ])
    expect(out.rubygems).toEqual([
      { year: 2010, value: 20100 },
      { year: 2014, value: 92000 },
      { year: 2024, value: 183623 }
    ])
  })

  test('parses Wikipedia Debian (with Archs rowspan), Linux kernel, Apple (skipping uncited 2020), and Google Play', () => {
    const debianWt = [
      '== Release table ==',
      '{| class="wikitable"',
      '! Version !! Codename !! Date !! Final !! Archs !! Binary !! Source',
      '|-',
      '| {{Version|o|0.90}}',
      '| {{Version|o|}}',
      '| {{dts|26 January 1994}}',
      '|',
      '| rowspan="4" | 1',
      '| {{dunno}}',
      '| {{dunno}}',
      '|-',
      '| {{Version|o|0.93R6}}',
      '| {{Version|o|}}',
      '| 9 {{dts|November 1995}}',
      '|',
      '| 256',
      '| {{dunno}}',
      '|-',
      '| style="background:silver;|1.0',
      '| style="background:silver;|{{zwsp}}',
      '| {{N/a|Never released}}',
      '| {{N/a}}',
      '| {{N/a}}',
      '| {{N/a}}',
      '|-',
      '| {{Version|o|1.1}}',
      '| {{Version|o|Buzz}}',
      '| {{dts|17 June 1996}}',
      '|',
      '| 474',
      '| {{dunno}}',
      '|-',
      '| {{Version|o|2.0}}',
      '| {{Version|o|Hamm}}',
      '| {{dts|24 July 1998}}',
      '|',
      '| 2',
      '| data-sort-value=1500 | ≈1,500',
      '| {{dunno}}',
      '|-',
      '| {{Version|o|2.2}}',
      '| {{Version|o|Potato}}',
      '| {{dts|14 August 2000}}',
      '|',
      '| 6',
      '| data-sort-value=3900 | ≈3,900',
      '| data-sort-value=2600 | ≈2,600',
      '|-',
      '| {{Version|c|13}}',
      '| {{Version|c|Trixie}}',
      '| 9 August 2025',
      '| 13.1',
      '| 7',
      '| 69,830',
      '| ≈30,000',
      '|-',
      "| colspan=2 {{Version|cp|Sid (''unstable'')}}",
      '| {{N/a|Development branch}}',
      '| {{N/a}}',
      '| 22',
      '| >67,000',
      '| >32,000',
      '|}'
    ].join('\n')
    const deb = parseWikipediaDebianReleases(JSON.stringify({ parse: { wikitext: { '*': debianWt } } }))
    expect(deb.binary).toEqual([
      { year: 1995, value: 256 },
      { year: 1996, value: 474 },
      { year: 1998, value: 1500 },
      { year: 2000, value: 3900 },
      { year: 2025, value: 69830 }
    ])
    expect(deb.source).toEqual([
      { year: 2000, value: 2600 },
      { year: 2025, value: 30000 }
    ])

    const linuxWt = [
      '|-',
      '| {{Version|o|0.01}}',
      '| {{dts|format=dmy|1991|09|17}}',
      '|-',
      '| {{Version|o|6.19}}',
      '| 8 February 2026',
      '|-',
      '| {{Version|o|7.0}}',
      '| {{wikidata|qualifier|reference}}',
      '| 7.0.14<ref>{{Cite web |url=https://lore.kernel.org/lkml/2026062744-test/}}</ref>'
    ].join('\n')
    expect(parseWikipediaLinuxReleases(JSON.stringify({ parse: { wikitext: { '*': linuxWt } } }))).toEqual([
      { year: 1991, value: 1 },
      { year: 2026, value: 2 }
    ])

    const appleWt = [
      '{| class="wikitable" style="text-align: right;"',
      '! Date !! Available apps !! Downloads',
      '|-',
      '| July 11, 2008',
      '| 500',
      '| 0',
      '|-',
      '| January 5, 2017',
      '| 2,200,000',
      '| 130,000,000,000+',
      '|-',
      '| 2020',
      '| ~1,800,000 {{citation needed|date=October 2024}}',
      '|',
      '|-',
      '| 2024',
      '| 1,961,596',
      '|',
      '|}'
    ].join('\n')
    expect(parseWikipediaAppleAppStore(JSON.stringify({ parse: { wikitext: { '*': appleWt } } }))).toEqual([
      { year: 2008, value: 500 },
      { year: 2017, value: 2200000 }
    ])

    const gpWt = [
      '{| class="wikitable"',
      '! Year !! Month !! Applications available',
      '|-',
      '|rowspan="2"|2009',
      '|March',
      '|2,300',
      '|-',
      '|December',
      '|16,000',
      '|-',
      '||2018',
      '|March',
      '|3.6 million',
      '|-',
      '||2026',
      '|May',
      '|2.5 million',
      '|}'
    ].join('\n')
    expect(parseWikipediaGooglePlay(JSON.stringify({ parse: { wikitext: { '*': gpWt } } }))).toEqual([
      { year: 2009, value: 16000 },
      { year: 2018, value: 3600000 }
    ])
  })

  test('extracts Apple Transparency Report PDF FlateDecode metrics stripping footnote superscripts', () => {
    const pdfBytes = makeSyntheticPdfWithStream(
      'Total number of apps on the App Store 1,961,596 App submissions reviewed1 7,771,599 App submissions rejected 1,931,400 Apps removed from the App Store4 82,509'
    )
    expect(extractPdfStreamText(pdfBytes)).toContain('1,961,596')
    expect(parseAppleTransparencyPdf(pdfBytes, 2024)).toEqual({
      activeApps: 1961596,
      submissionsReviewed: 7771599,
      submissionsRejected: 1931400,
      appsRemoved: 82509
    })
  })

  test('parses AppBrain JSON (excluding partial 2021), 42matters, Chrome-Stats, and OpenAlex DOI lock', () => {
    const abHtml = `<script>var appsData = ${JSON.stringify({
      apps: { startTime: Date.UTC(2021, 11, 30) / 1000, values: [2800000, 2795000, 2790000] },
      launchedMonthly: {
        datapoints: [
          ['2021-12-31', 65321],
          ...Array.from({ length: 12 }, (_, i) => [`2022-${String(i + 1).padStart(2, '0')}-28`, 1000])
        ]
      },
      unpublishedMonthly: {
        datapoints: [
          ['2021-12-31', 85093],
          ...Array.from({ length: 12 }, (_, i) => [`2022-${String(i + 1).padStart(2, '0')}-28`, 500])
        ]
      }
    })};</script>`
    expect(parseAppBrainHtml(abHtml)).toEqual({
      activeStockByYear: [
        { year: 2021, value: 2795000 },
        { year: 2022, value: 2790000 }
      ],
      launchedAnnual: [{ year: 2022, value: 12000 }],
      unpublishedAnnual: [{ year: 2022, value: 6000 }]
    })

    expect(
      parse42MattersStats(
        '<p>There are 3,220,987 apps available on the Apple App Store, 352,580 are gaming apps and 2,868,407 are non-gaming apps.</p>',
        'ios'
      )
    ).toEqual({ totalApps: 3220987, gamingApps: 352580, nonGamingApps: 2868407 })

    expect(
      parseChromeStatsHtml(
        'How many Extensions are in Chrome Web Store: 333,263 How many Themes are in Chrome Web Store: 70,673 80% of listings have fewer than 100 users, and 58% of listings have no ratings yet.'
      )
    ).toEqual({ extensions: 333263, themes: 70673, under100UsersSharePct: 80, unratedSharePct: 58 })

    const spec = SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES.find((s) => s.source_id === 'src-p1002-oa-dicosmo-swh-2020')
    if (!spec) throw new Error('missing OpenAlex spec')
    const ok = parseOpenAlexEcosystemWork(
      spec,
      JSON.stringify({
        doi: 'https://doi.org/10.1007/978-3-030-52200-1_36',
        title: 'Archiving and Referencing Source Code with Software Heritage',
        publication_date: '1850-01-01',
        cited_by_count: 55
      }),
      '2026-12-30T09:00:00Z',
      'b'.repeat(64)
    )
    expect(ok.published_at).toBe(spec.fallbackPublishedAt)
    expect(ok.citation_count).toBe(55)
    expect(() =>
      parseOpenAlexEcosystemWork(
        spec,
        JSON.stringify({ doi: 'https://doi.org/10.1007/wrong', title: 'Wrong' }),
        '2026-12-30T09:00:00Z',
        'b'.repeat(64)
      )
    ).toThrow(/DOI mismatch/)
  })

  test('offline replay produces 0 diffs and 0 conflicts against canonical data once cached', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcPath = join(REPO_ROOT, 'data/observations/sources.jsonl')
    if (!existsSync(srcPath) || !readFileSync(srcPath, 'utf-8').includes('src-p1002-')) return
    const adapter = buildSoftwareCensusEcosystemsAdapter()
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
  }, 30_000)
})
