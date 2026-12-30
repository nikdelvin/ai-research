import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import { parseMetaculusSsrSummary } from '../src/adapters/cognition-forecasts.ts'
import {
  BANNED_P906_TRAP_DOIS,
  EVOLUTIONARY_FORECASTS_METACULUS_SPECS,
  EVOLUTIONARY_FORECASTS_OPENALEX_SPECS,
  EVOLUTIONARY_FORECASTS_PROVIDER_ID,
  EVOLUTIONARY_FORECASTS_STATUTORY_SPECS,
  parseOpenAlexPowerForecastWork,
  parseStatutoryPrimarySource
} from '../src/adapters/evolutionary-forecasts.ts'
import { loadCanonicalTable } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const SAMPLE_SHA = 'a'.repeat(64).replace(/a$/, 'b')

describe('evolutionary-forecasts adapter (P9.06 Adapter #69)', () => {
  test('exposes 41 unique src-p906-* specs with zero banned DOI traps', () => {
    expect(EVOLUTIONARY_FORECASTS_PROVIDER_ID).toBe('evolutionary-forecasts-sources')
    expect(EVOLUTIONARY_FORECASTS_OPENALEX_SPECS.length).toBe(30)
    expect(EVOLUTIONARY_FORECASTS_STATUTORY_SPECS.length).toBe(5)
    expect(EVOLUTIONARY_FORECASTS_METACULUS_SPECS.length).toBe(6)

    const allIds = [
      ...EVOLUTIONARY_FORECASTS_OPENALEX_SPECS.map((s) => s.source_id),
      ...EVOLUTIONARY_FORECASTS_STATUTORY_SPECS.map((s) => s.source_id),
      ...EVOLUTIONARY_FORECASTS_METACULUS_SPECS.map((s) => s.source_id)
    ]
    expect(allIds.length).toBe(41)
    expect(new Set(allIds).size).toBe(41)
    for (const sid of allIds) {
      expect(sid.startsWith('src-p906-')).toBe(true)
    }

    expect(EVOLUTIONARY_FORECASTS_STATUTORY_SPECS.some((s) => s.source_id === 'src-p906-de-ag-openai-pbc-2025')).toBe(
      true
    )
    const mc6728 = EVOLUTIONARY_FORECASTS_METACULUS_SPECS.find((s) => s.source_id === 'src-p906-mc-6728-oss-imo-gold')
    expect(mc6728?.fallbackTitle).toContain('open-source (public-weight)')

    const bannedSet = new Set(BANNED_P906_TRAP_DOIS.map((d) => d.toLowerCase()))
    for (const spec of EVOLUTIONARY_FORECASTS_OPENALEX_SPECS) {
      expect(bannedSet.has(spec.expectedDoi.toLowerCase())).toBe(false)
      expect(spec.fallbackPublishedAt >= '1900-01-01').toBe(true)
    }
    const mcIds = EVOLUTIONARY_FORECASTS_METACULUS_SPECS.map((s) => s.questionId)
    expect(mcIds.includes(39163)).toBe(false)
    expect(mcIds.includes(38418)).toBe(false)
  })

  test('parseOpenAlexPowerForecastWork enforces historical 1950 floor, OpenAlex ID lock, DOI lock & banned trap guard', () => {
    const brierSpec = EVOLUTIONARY_FORECASTS_OPENALEX_SPECS.find((s) => s.source_id === 'src-p906-brier-1950-score')
    expect(brierSpec).toBeDefined()
    if (!brierSpec) return

    const validJson = JSON.stringify({
      id: 'https://openalex.org/W2073241381',
      doi: 'https://doi.org/10.1175/1520-0493(1950)078<0001:vofeit>2.0.co;2',
      title: 'Verification of Forecasts Expressed in Terms of Probability',
      publication_date: '1950-01-01',
      cited_by_count: 8590,
      counts_by_year: [{ year: 2025, cited_by_count: 420 }],
      authorships: [{ author: { display_name: 'Glenn W. Brier' } }],
      primary_location: { source: { display_name: 'Monthly Weather Review' } }
    })
    const parsed = parseOpenAlexPowerForecastWork(brierSpec, validJson, '2026-12-30T03:00:00Z', SAMPLE_SHA)
    expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
    expect(parsed.published_at).toBe('1950-01-01')
    expect(parsed.local_path).toBeNull()
    expect(parsed.citation_count).toBe(8590)

    const badIdJson = JSON.stringify({
      id: 'https://openalex.org/W9999999999',
      doi: `https://doi.org/${brierSpec.expectedDoi}`
    })
    expect(() => parseOpenAlexPowerForecastWork(brierSpec, badIdJson, '2026-12-30T03:00:00Z', SAMPLE_SHA)).toThrow(
      /ID mismatch/
    )

    const badDoiJson = JSON.stringify({
      id: 'https://openalex.org/W2073241381',
      doi: 'https://doi.org/10.1234/wrong-paper'
    })
    expect(() => parseOpenAlexPowerForecastWork(brierSpec, badDoiJson, '2026-12-30T03:00:00Z', SAMPLE_SHA)).toThrow(
      /DOI mismatch/
    )

    const trapDoiJson = JSON.stringify({
      id: 'https://openalex.org/W2073241381',
      doi: 'https://doi.org/10.1093/oxrep/grad021'
    })
    expect(() => parseOpenAlexPowerForecastWork(brierSpec, trapDoiJson, '2026-12-30T03:00:00Z', SAMPLE_SHA)).toThrow(
      /Banned wrong-paper DOI trap/
    )
  })

  test('parseStatutoryPrimarySource emits valid metadata_only PrimarySource', () => {
    const spec = EVOLUTIONARY_FORECASTS_STATUTORY_SPECS[0]
    expect(spec).toBeDefined()
    if (!spec) return
    const parsed = parseStatutoryPrimarySource(spec, '2026-12-30T03:00:00Z', SAMPLE_SHA)
    expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
    expect(parsed.storage_mode).toBe('metadata_only')
    expect(parsed.local_path).toBeNull()
    expect(parsed.content_sha256).toBe(SAMPLE_SHA)
  })

  test('parseMetaculusSsrSummary rejects <100 KB challenge shells with null content_sha256', () => {
    const spec = EVOLUTIONARY_FORECASTS_METACULUS_SPECS[0]
    expect(spec).toBeDefined()
    if (!spec) return
    const shell = '<html><title>Just a moment...</title><body>Cloudflare</body></html>'
    const res = parseMetaculusSsrSummary(spec, shell, '2026-12-30T03:00:00Z', SAMPLE_SHA)
    expect(res.valid).toBe(false)
    expect(res.source.content_sha256).toBeNull()
  })

  test('all 41 canonical URLs have zero collisions with existing non-p906 sources.jsonl rows', () => {
    const existing = loadCanonicalTable(REPO_ROOT, 'sources')
    const existingUrls = new Set<string>()
    for (const row of existing) {
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      if (sid.startsWith('src-p906-')) continue
      if (typeof row.canonical_url === 'string') existingUrls.add(row.canonical_url)
    }

    const specUrls = [
      ...EVOLUTIONARY_FORECASTS_OPENALEX_SPECS.map((s) => `https://api.openalex.org/works/${s.openAlexId}`),
      ...EVOLUTIONARY_FORECASTS_STATUTORY_SPECS.map((s) => s.canonicalUrl),
      ...EVOLUTIONARY_FORECASTS_METACULUS_SPECS.map((s) => s.canonicalUrl)
    ]
    expect(new Set(specUrls).size).toBe(41)
    for (const url of specUrls) {
      expect(existingUrls.has(url)).toBe(false)
    }
  })
})
