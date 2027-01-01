import { describe, expect, it } from 'bun:test'
import {
  parseEpochBooks3Prior,
  parseGutenbergCatalogCsv,
  parseHathiTrustManifest,
  parseIaSolrNumFound,
  parseWikipediaAnnasSummary,
  parseWorldCatInsideHtml
} from '../src/adapters/bibliographic-meta.ts'

describe('P3.08 bibliographic-meta parsers and metadata-only invariants', () => {
  it('parses OCLC Inside WorldCat vital statistics, English share, and Knowledge Base counts', () => {
    const html = `
      <div>
        <h2>Vital statistics</h2>
        <p>Number of bibliographic records 632,502,346 (as of November 2026)</p>
        <p>Number of holdings 3,684,897,821 (as of November 2026)</p>
        <p>Number of languages 488 (as of November 2026)</p>
        <p>Top 10 languages English 39% 245.87 million German 11% 70 million</p>
        <p>Non-Latin scripts represented in WorldCat 71 (as of November 2026)</p>
        <p>As of September 2026, the knowledge base provides access to more than 103,680,306 records and 35,834 content collections.</p>
      </div>
    `
    const parsed = parseWorldCatInsideHtml(html)
    expect(parsed.bibliographicRecords).toBe(632_502_346)
    expect(parsed.holdings).toBe(3_684_897_821)
    expect(parsed.languages).toBe(488)
    expect(parsed.englishSharePct).toBe(39)
    expect(parsed.englishRecordsMillions).toBe(245.87)
    expect(parsed.nonLatinScripts).toBe(71)
    expect(parsed.knowledgeBaseRecords).toBe(103_680_306)
    expect(parsed.asOfLabel).toBe('November 2026')
  })

  it('parses Project Gutenberg pg_catalog.csv separating Text eBooks from Sound items and counting English share', () => {
    const csv = [
      'Text#,Type,Issued,Title,Language,Authors,Subjects,LoCC,Bookshelves',
      '1,Text,1971-12-01,"Declaration of Independence",en,"Jefferson, Thomas","US History",E201,""',
      '2,Text,1972-01-01,"Multiline\nTitle",en; fr,"Author A","Fiction",PR,""',
      '3,Text,1999-05-01,"Les Miserables",fr,"Hugo, Victor","Fiction",PQ,""',
      '4,Sound,2005-01-01,"Audio Reading",en,"Narrator","Audio",PR,""'
    ].join('\n')

    const parsed = parseGutenbergCatalogCsv(csv)
    expect(parsed.totalRows).toBe(4)
    expect(parsed.textBooks).toBe(3)
    expect(parsed.englishTextBooks).toBe(2)
    expect(parsed.englishSharePct).toBe(66.67)
    expect(parsed.soundItems).toBe(1)
    expect(parsed.topLanguages[0]).toEqual({ lang: 'en', count: 2 })
  })

  it('parses Internet Archive Solr counts, HathiTrust manifest, Epoch AI Books3 prior, and Wikipedia summary', () => {
    expect(parseIaSolrNumFound(JSON.stringify({ response: { numFound: 53_940_299 } }), 'all')).toBe(53_940_299)

    const hathi = parseHathiTrustManifest(
      JSON.stringify([
        { filename: 'hathi_full_20261101.txt.gz', full: true, size: 1_232_643_243, created: '2026-11-01' },
        { filename: 'hathi_full_20261201.txt.gz', full: true, size: 1_238_006_014, created: '2026-12-01' }
      ])
    )
    expect(hathi.latestFullFilename).toBe('hathi_full_20261201.txt.gz')
    expect(hathi.latestFullDate).toBe('2026-12-01')
    expect(hathi.latestFullSizeGb).toBe(1.24)
    expect(hathi.fullSnapshotsListed).toBe(2)

    const ep = parseEpochBooks3Prior('<table><tr><td>Books3</td><td>301</td><td>587352</td><td>4.15</td></tr></table>')
    expect(ep.meanCharsPerBook).toBe(587_352)
    expect(ep.gpt2CharsPerToken).toBe(4.15)
    expect(ep.gpt2TokensPerBook).toBe(141_531)

    const wiki = parseWikipediaAnnasSummary(
      JSON.stringify({
        title: "Anna's Archive",
        extract: "Anna's Archive ceased operations on December 16, 2026."
      })
    )
    expect(wiki.shutdownConfirmed).toBe(true)
    expect(wiki.shutdownDate).toBe('2026-12-16')
  })
})
