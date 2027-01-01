import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS,
  COGNITION_FORECASTS_METACULUS_SPECS,
  COGNITION_FORECASTS_OPENALEX_SPECS,
  cognitionForecastsAdapter,
  mergeStagedRun,
  parseClinicalTrialStudy,
  parseMetaculusSsrSummary,
  parseOpenAlexBciWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockOpenAlexWork = (spec: (typeof COGNITION_FORECASTS_OPENALEX_SPECS)[number]): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: `https://doi.org/${spec.expectedDoi}`,
    title: spec.fallbackTitle,
    publication_date: spec.fallbackPublishedAt,
    publication_year: Number(spec.fallbackPublishedAt.slice(0, 4)),
    cited_by_count: 250,
    counts_by_year: [
      { year: 2024, cited_by_count: 40 },
      { year: 2025, cited_by_count: 55 }
    ],
    authorships: [{ author: { display_name: spec.fallbackAuthors } }],
    primary_location: { source: { display_name: 'Mock Journal' } }
  })

const makeMockClinicalTrial = (spec: (typeof COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS)[number]): string =>
  JSON.stringify({
    protocolSection: {
      identificationModule: {
        nctId: spec.nctId,
        briefTitle: spec.fallbackTitle,
        organization: { fullName: spec.fallbackOrg }
      },
      statusModule: {
        overallStatus: 'RECRUITING',
        startDateStruct: { date: spec.fallbackPublishedAt }
      },
      sponsorCollaboratorsModule: {
        leadSponsor: { name: spec.fallbackOrg }
      }
    }
  })

const makeMockMetaculusHtml = (spec: (typeof COGNITION_FORECASTS_METACULUS_SPECS)[number], center = 0.42): string => {
  const i18n = String.raw`recency_weighted\":\"Recency weighted\"`
  const nullRec = `"recency_weighted":{"history":[],"latest":null}`
  const liveRec = `"scaling":{"range_min":0,"range_max":1,"continuous_range":[0,0.5,1]},"recency_weighted":{"history":[],"latest":{"forecaster_count":120,"centers":[${center}],"interval_lower_bounds":[0.2],"interval_upper_bounds":[0.6],"forecast_values":[0.1,0.5,0.9]}}`
  const qMeta = `"id":${spec.questionId},"title":"${spec.fallbackTitle.replace(/^Metaculus #\d+:\s*/, '').replace(/\s*\([^)]*\)$/, '')}","created_at":"${spec.fallbackPublishedAt}T00:00:00Z","resolution":null`
  const escaped = `{${qMeta},${nullRec},${liveRec}}`.replace(/"/g, '\\"')
  const padding = 'x'.repeat(105_000)
  return `<!doctype html><html><body><script>${i18n}</script><script>${escaped}</script><!--${padding}--></body></html>`
}

describe('P8.06 cognition-forecasts adapter & pure parsers', () => {
  test('parseOpenAlexBciWork enforces DOI lock and preserves historical >= 1900-01-01 dates', () => {
    const sha = 'a'.repeat(64)
    for (const sid of [
      'src-p806-nunez-srinivasan-2006',
      'src-p806-hochberg-2012',
      'src-p806-baranauskas-2014',
      'src-p806-chen-2015-ssvep'
    ]) {
      const spec = COGNITION_FORECASTS_OPENALEX_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexBciWork(spec, makeMockOpenAlexWork(spec), '2026-12-29T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(spec.fallbackPublishedAt)
      expect(parsed.license_spdx).toBe('CC0-1.0')
      expect(parsed.storage_mode).toBe('metadata_only')
    }

    const first = COGNITION_FORECASTS_OPENALEX_SPECS[0]
    if (!first) return
    expect(() =>
      parseOpenAlexBciWork(
        first,
        JSON.stringify({ doi: 'https://doi.org/10.9999/wrong', title: 'Wrong' }),
        '2026-12-29T00:00:00Z',
        sha
      )
    ).toThrow(/OpenAlex DOI mismatch/)
    expect(() =>
      parseOpenAlexBciWork(first, JSON.stringify({ doi: null, title: 'Null DOI' }), '2026-12-29T00:00:00Z', sha)
    ).toThrow(/OpenAlex DOI mismatch/)
  })

  test('parseClinicalTrialStudy enforces NCT lock and normalizes YYYY-MM dates', () => {
    const sha = 'b'.repeat(64)
    const prime = COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS[0]
    expect(prime).toBeDefined()
    if (!prime) return
    const payload = JSON.stringify({
      protocolSection: {
        identificationModule: {
          nctId: 'NCT06429735',
          briefTitle: 'PRIME Study'
        },
        statusModule: {
          startDateStruct: { date: '2024-01' }
        },
        sponsorCollaboratorsModule: {
          leadSponsor: { name: 'Neuralink Corp.' }
        }
      }
    })
    const parsed = parseClinicalTrialStudy(prime, payload, '2026-12-29T00:00:00Z', sha)
    expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
    expect(parsed.published_at).toBe('2024-01-01')
    expect(parsed.license_spdx).toBe('CC0-1.0')
    expect(parsed.canonical_url).toBe('https://clinicaltrials.gov/api/v2/studies/NCT06429735')

    expect(() =>
      parseClinicalTrialStudy(
        prime,
        JSON.stringify({ protocolSection: { identificationModule: { nctId: 'NCT99999999' } } }),
        '2026-12-29T00:00:00Z',
        sha
      )
    ).toThrow(/ClinicalTrials NCT mismatch/)
  })

  test('parseMetaculusSsrSummary parses escaped RSC payload and rejects <100KB challenge shells', () => {
    const sha = 'c'.repeat(64)
    const spec = COGNITION_FORECASTS_METACULUS_SPECS[3]
    expect(spec).toBeDefined()
    if (!spec) return

    const ok = parseMetaculusSsrSummary(spec, makeMockMetaculusHtml(spec, 0.75), '2026-12-29T00:00:00Z', sha)
    expect(ok.valid).toBe(true)
    expect(ok.source.content_sha256).toBe(sha)
    expect(ok.summary?.center).toBeCloseTo(0.75, 6)
    expect(ok.summary?.forecasterCount).toBe(120)
    expect(ok.summary?.lowerBound).toBeCloseTo(0.2, 6)
    expect(ok.summary?.upperBound).toBeCloseTo(0.6, 6)
    expect(ok.summary?.continuousRange).toEqual([0, 0.5, 1])

    const shell = parseMetaculusSsrSummary(spec, '<html>challenge</html>', '2026-12-29T00:00:00Z', sha)
    expect(shell.valid).toBe(false)
    expect(shell.summary).toBeNull()
    expect(shell.source.content_sha256).toBeNull()
  })

  test('parseMetaculusSsrSummary parses ISO-8601 date continuous_range to epoch seconds and rejects mixed/malformed/empty arrays', () => {
    const sha = 'd'.repeat(64)
    const spec = COGNITION_FORECASTS_METACULUS_SPECS[3]
    expect(spec).toBeDefined()
    if (!spec) return

    const buildWithRange = (rawRangeJson: string): string => {
      const i18n = String.raw`recency_weighted\":\"Recency weighted\"`
      const nullRec = `"recency_weighted":{"history":[],"latest":null}`
      const liveRec = `"scaling":{"range_min":1640995200,"range_max":2051222400,"continuous_range":${rawRangeJson}},"recency_weighted":{"history":[],"latest":{"forecaster_count":120,"centers":[0.5],"interval_lower_bounds":[0.2],"interval_upper_bounds":[0.8],"forecast_values":[0.1,0.5,0.9]}}`
      const qMeta = `"id":${spec.questionId},"title":"ISO Range Fixture","created_at":"${spec.fallbackPublishedAt}T00:00:00Z","resolution":null`
      const escaped = `{${qMeta},${nullRec},${liveRec}}`.replace(/"/g, '\\"')
      const padding = 'x'.repeat(105_000)
      return `<!doctype html><html><body><script>${i18n}</script><script>${escaped}</script><!--${padding}--></body></html>`
    }

    const isoOk = parseMetaculusSsrSummary(
      spec,
      buildWithRange('["2022-01-01T00:00:00Z","2028-07-02T12:00:00Z","2035-01-01T00:00:00Z"]'),
      '2026-12-29T00:00:00Z',
      sha
    )
    expect(isoOk.valid).toBe(true)
    expect(isoOk.summary?.continuousRange).toEqual([1640995200, 1846152000, 2051222400])

    for (const badRange of ['[0,"2022-01-01T00:00:00Z"]', '["not-a-date"]', '["2022-13-01T00:00:00Z"]', '[]']) {
      const bad = parseMetaculusSsrSummary(spec, buildWithRange(badRange), '2026-12-29T00:00:00Z', sha)
      expect(bad.valid).toBe(true)
      expect(bad.summary?.continuousRange).toBeNull()
    }
  })

  test('parseMetaculusSsrSummary extracts string, numeric, and null resolution past 2500-char offset while ignoring earlier i18n decoy', () => {
    const sha = 'e'.repeat(64)
    const spec = COGNITION_FORECASTS_METACULUS_SPECS[3]
    expect(spec).toBeDefined()
    if (!spec) return

    const buildWithOffsetResolution = (padLen: number, rawResolutionJson: string): string => {
      const i18n = String.raw`recency_weighted\":\"Recency weighted\",\"resolution\":\"resolution\"`
      const descPad = 'd'.repeat(padLen)
      const qMeta = `"id":${spec.questionId},"title":"Offset Resolution Fixture","created_at":"${spec.fallbackPublishedAt}T00:00:00Z","description":"${descPad}","resolution":${rawResolutionJson}`
      const nullRec = `"recency_weighted":{"history":[],"latest":null}`
      const liveRec = `"scaling":{"range_min":0,"range_max":1,"continuous_range":[0,0.5,1]},"recency_weighted":{"history":[],"latest":{"forecaster_count":120,"centers":[0.5],"interval_lower_bounds":[0.2],"interval_upper_bounds":[0.8],"forecast_values":[0.1,0.5,0.9]}}`
      const escaped = `{${qMeta},${nullRec},${liveRec}}`.replace(/"/g, '\\"')
      const padding = 'x'.repeat(105_000)
      return `<!doctype html><html><body><script>${i18n}</script><script>${escaped}</script><!--${padding}--></body></html>`
    }

    const isoRes = parseMetaculusSsrSummary(
      spec,
      buildWithOffsetResolution(3500, '"2024-01-28T12:00:00+00:00"'),
      '2026-12-29T00:00:00Z',
      sha
    )
    expect(isoRes.valid).toBe(true)
    expect(isoRes.summary?.resolution).toBe('2024-01-28T12:00:00+00:00')

    for (const [raw, expected] of [
      ['42.5', 42.5],
      ['0', 0],
      ['-1.25', -1.25]
    ] as const) {
      const numRes = parseMetaculusSsrSummary(spec, buildWithOffsetResolution(3500, raw), '2026-12-29T00:00:00Z', sha)
      expect(numRes.valid).toBe(true)
      expect(numRes.summary?.resolution).toBe(expected)
    }

    for (const raw of ['null', '"null"']) {
      const nullRes = parseMetaculusSsrSummary(spec, buildWithOffsetResolution(3100, raw), '2026-12-29T00:00:00Z', sha)
      expect(nullRes.valid).toBe(true)
      expect(nullRes.summary?.resolution).toBeNull()
    }
  })

  test('parseMetaculusSsrSummary prevents cross-question scaling.continuous_range bleed on binary questions and enforces length parity', () => {
    const sha = 'f'.repeat(64)
    const spec = COGNITION_FORECASTS_METACULUS_SPECS[3]
    expect(spec).toBeDefined()
    if (!spec) return

    const buildBleedHtml = (forecastValuesJson: string, continuousRangeJson: string, gapLen: number): string => {
      const i18n = String.raw`recency_weighted\":\"Recency weighted\"`
      const sidebar = `"id":41627,"scaling":{"range_min":15,"range_max":45,"continuous_range":${continuousRangeJson}}`
      const gap = 's'.repeat(gapLen)
      const qMeta = `"id":${spec.questionId},"title":"Binary Bleed Guard Fixture","created_at":"${spec.fallbackPublishedAt}T00:00:00Z","resolution":"no"`
      const liveRec = `"recency_weighted":{"history":[],"latest":{"forecaster_count":1059,"centers":[0.001],"interval_lower_bounds":[0.001],"interval_upper_bounds":[0.002],"forecast_values":${forecastValuesJson}}}`
      const escaped = `{${sidebar},"pad":"${gap}",${qMeta},${liveRec}}`.replace(/"/g, '\\"')
      const padding = 'x'.repeat(105_000)
      return `<!doctype html><html><body><script>${i18n}</script><script>${escaped}</script><!--${padding}--></body></html>`
    }

    const binaryBleed = parseMetaculusSsrSummary(
      spec,
      buildBleedHtml('[0.999,0.001]', '[15,30,45]', 3395),
      '2026-12-30T00:00:00Z',
      sha
    )
    expect(binaryBleed.valid).toBe(true)
    expect(binaryBleed.summary?.forecastValues).toEqual([0.999, 0.001])
    expect(binaryBleed.summary?.continuousRange).toBeNull()

    const lengthMismatch = parseMetaculusSsrSummary(
      spec,
      buildBleedHtml('[0.1,0.2,0.4,0.3]', '[15,30,45]', 200),
      '2026-12-30T00:00:00Z',
      sha
    )
    expect(lengthMismatch.valid).toBe(true)
    expect(lengthMismatch.summary?.forecastValues).toEqual([0.1, 0.2, 0.4, 0.3])
    expect(lengthMismatch.summary?.continuousRange).toBeNull()

    const lengthMatched = parseMetaculusSsrSummary(
      spec,
      buildBleedHtml('[0.1,0.2,0.4,0.3]', '[15,25,35,45]', 200),
      '2026-12-30T00:00:00Z',
      sha
    )
    expect(lengthMatched.valid).toBe(true)
    expect(lengthMatched.summary?.continuousRange).toEqual([15, 25, 35, 45])
  })

  test('31 unique src-p806-* specs have 0 canonical_url collisions against non-p806 sources.jsonl rows', () => {
    expect(COGNITION_FORECASTS_OPENALEX_SPECS.length).toBe(21)
    expect(COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS.length).toBe(4)
    expect(COGNITION_FORECASTS_METACULUS_SPECS.length).toBe(6)

    const allIds = [
      ...COGNITION_FORECASTS_OPENALEX_SPECS.map((s) => s.source_id),
      ...COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS.map((s) => s.source_id),
      ...COGNITION_FORECASTS_METACULUS_SPECS.map((s) => s.source_id)
    ]
    const allUrls = [
      ...COGNITION_FORECASTS_OPENALEX_SPECS.map((s) => `https://api.openalex.org/works/${s.openAlexId}`),
      ...COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS.map((s) => `https://clinicaltrials.gov/api/v2/studies/${s.nctId}`),
      ...COGNITION_FORECASTS_METACULUS_SPECS.map((s) => s.canonicalUrl)
    ]
    expect(new Set(allIds).size).toBe(31)
    expect(new Set(allUrls).size).toBe(31)
    expect(allIds.every((id) => id.startsWith('src-p806-'))).toBe(true)

    const existingNonP806Urls = new Set<string>()
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p806-')) continue
      if (row.canonical_url) existingNonP806Urls.add(row.canonical_url)
    }
    const collisions = allUrls.filter((u) => existingNonP806Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 31 sources and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p806-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map<string, { body: string; contentType: string }>()
      for (const s of COGNITION_FORECASTS_OPENALEX_SPECS) {
        byUrl.set(`https://api.openalex.org/works/${s.openAlexId}`, {
          body: makeMockOpenAlexWork(s),
          contentType: 'application/json'
        })
      }
      for (const s of COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS) {
        byUrl.set(`https://clinicaltrials.gov/api/v2/studies/${s.nctId}`, {
          body: makeMockClinicalTrial(s),
          contentType: 'application/json'
        })
      }
      for (const s of COGNITION_FORECASTS_METACULUS_SPECS) {
        byUrl.set(s.canonicalUrl, {
          body: makeMockMetaculusHtml(s),
          contentType: 'text/html'
        })
      }

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const hit = byUrl.get(url)
        if (!hit) return new Response('Not Found', { status: 404 })
        return new Response(hit.body, { status: 200, headers: { 'Content-Type': hit.contentType } })
      }
      const fixedNow = () => new Date('2026-12-29T19:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionForecastsAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p806-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p806-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(cognitionForecastsAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p806-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(31)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
