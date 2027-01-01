import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import { parseMetaculusSsrSummary } from '../src/adapters/cognition-forecasts.ts'
import {
  BANNED_P1109_TRAP_DOIS,
  buildSoftwareSaasForecastsAdapter,
  parseOpenAlexSoftwareForecastWork,
  parseStatutoryPrimarySource,
  SOFTWARE_SAAS_FORECASTS_PROVIDER_ID,
  SOFTWARE_SAAS_METACULUS_SPECS,
  SOFTWARE_SAAS_OPENALEX_SPECS,
  SOFTWARE_SAAS_STATUTORY_SPECS
} from '../src/adapters/software-saas-forecasts.ts'
import { ADAPTER_REGISTRY, runAdapter } from '../src/index.ts'
import { loadCanonicalTable } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const SYNTH_SHA = 'a'.repeat(64)

describe('P11.09 software-saas-forecasts Adapter #90', () => {
  test('registers as zero-auth Ring 2D Adapter #90 with 46 unique src-p1109-* specs and zero banned traps', () => {
    const adapter = ADAPTER_REGISTRY.find((a) => a.id === 'software-saas-forecasts')
    expect(adapter).toBeDefined()
    expect(adapter?.providerId).toBe(SOFTWARE_SAAS_FORECASTS_PROVIDER_ID)
    expect(adapter?.ring).toBe('2D')
    expect(adapter?.paperId).toBe('paper_11')
    expect(adapter?.requiredEnvVars).toEqual([])
    expect(ADAPTER_REGISTRY.length).toBeGreaterThanOrEqual(90)

    expect(SOFTWARE_SAAS_OPENALEX_SPECS.length).toBe(32)
    expect(SOFTWARE_SAAS_STATUTORY_SPECS.length).toBe(5)
    expect(SOFTWARE_SAAS_METACULUS_SPECS.length).toBe(9)
    expect(BANNED_P1109_TRAP_DOIS.length).toBe(25)

    const allIds = [
      ...SOFTWARE_SAAS_OPENALEX_SPECS.map((s) => s.source_id),
      ...SOFTWARE_SAAS_STATUTORY_SPECS.map((s) => s.source_id),
      ...SOFTWARE_SAAS_METACULUS_SPECS.map((s) => s.source_id)
    ]
    expect(allIds.length).toBe(46)
    expect(new Set(allIds).size).toBe(46)
    for (const sid of allIds) {
      expect(sid.startsWith('src-p1109-')).toBe(true)
    }

    const bannedSet = new Set(BANNED_P1109_TRAP_DOIS.map((d) => d.toLowerCase()))
    for (const spec of SOFTWARE_SAAS_OPENALEX_SPECS) {
      expect(bannedSet.has(spec.expectedDoi.toLowerCase())).toBe(false)
    }

    const quarantinedMcIds = new Set([43800, 39352, 41806])
    for (const spec of SOFTWARE_SAAS_METACULUS_SPECS) {
      expect(quarantinedMcIds.has(spec.questionId)).toBe(false)
    }
  })

  test('parseOpenAlexSoftwareForecastWork enforces 1900 date floor, OpenAlex ID lock, DOI lock & trap rejection', () => {
    const spec = SOFTWARE_SAAS_OPENALEX_SPECS[0]
    if (!spec) throw new Error('missing spec')
    const validJson = JSON.stringify({
      id: `https://openalex.org/${spec.openAlexId}`,
      doi: `https://doi.org/${spec.expectedDoi}`,
      title: 'Commodity Bundling and the Burden of Monopoly',
      publication_date: '1976-08-01',
      cited_by_count: 1817,
      authorships: [
        { author: { display_name: 'William James Adams' } },
        { author: { display_name: 'Janet L. Yellen' } }
      ],
      primary_location: { source: { display_name: 'The Quarterly Journal of Economics' } },
      counts_by_year: [{ year: 2025, cited_by_count: 50 }]
    })
    const parsed = parseOpenAlexSoftwareForecastWork(spec, validJson, '2026-12-31T00:00:00Z', SYNTH_SHA)
    expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
    expect(parsed.published_at).toBe('1976-08-01')
    expect(parsed.license_spdx).toBe('CC0-1.0')
    expect(parsed.local_path).toBeNull()

    expect(() =>
      parseOpenAlexSoftwareForecastWork(
        spec,
        JSON.stringify({ id: 'https://openalex.org/W999999', doi: `https://doi.org/${spec.expectedDoi}` }),
        '2026-12-31T00:00:00Z',
        SYNTH_SHA
      )
    ).toThrow(/ID mismatch/)

    expect(() =>
      parseOpenAlexSoftwareForecastWork(
        spec,
        JSON.stringify({
          id: `https://openalex.org/${spec.openAlexId}`,
          doi: 'https://doi.org/10.1287/mnsc.1070.0725'
        }),
        '2026-12-31T00:00:00Z',
        SYNTH_SHA
      )
    ).toThrow(/trap/)

    expect(() =>
      parseOpenAlexSoftwareForecastWork(
        spec,
        JSON.stringify({ id: `https://openalex.org/${spec.openAlexId}`, doi: 'https://doi.org/10.0000/wrong' }),
        '2026-12-31T00:00:00Z',
        SYNTH_SHA
      )
    ).toThrow(/DOI mismatch/)
  })

  test('parseStatutoryPrimarySource produces valid metadata_only record with SHA-256 or honest null', () => {
    const spec = SOFTWARE_SAAS_STATUTORY_SPECS[0]
    if (!spec) throw new Error('missing spec')
    const ok = parseStatutoryPrimarySource(spec, '2026-12-31T00:00:00Z', SYNTH_SHA)
    expect(PrimarySourceSchema.safeParse(ok).success).toBe(true)
    expect(ok.storage_mode).toBe('metadata_only')
    expect(ok.local_path).toBeNull()
    expect(ok.content_sha256).toBe(SYNTH_SHA)

    const blocked = parseStatutoryPrimarySource(spec, '2026-12-31T00:00:00Z', null)
    expect(PrimarySourceSchema.safeParse(blocked).success).toBe(true)
    expect(blocked.content_sha256).toBeNull()
  })

  test('parseMetaculusSsrSummary rejects short challenge shells and missing recency_weighted', () => {
    const spec = SOFTWARE_SAAS_METACULUS_SPECS[0]
    if (!spec) throw new Error('missing spec')
    const tooShort = parseMetaculusSsrSummary(spec, '<html>Just a moment...</html>', '2026-12-31T00:00:00Z', SYNTH_SHA)
    expect(tooShort.valid).toBe(false)
    expect(tooShort.source.content_sha256).toBeNull()

    const noRw = parseMetaculusSsrSummary(spec, 'x'.repeat(120_000), '2026-12-31T00:00:00Z', SYNTH_SHA)
    expect(noRw.valid).toBe(false)
    expect(noRw.source.content_sha256).toBeNull()
  })

  test('all 46 src-p1109-* URLs have zero collisions with non-p1109 canonical sources', () => {
    const existing = loadCanonicalTable(REPO_ROOT, 'sources')
    const nonP1109Urls = new Set<string>()
    for (const row of existing) {
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!sid.startsWith('src-p1109-') && url) nonP1109Urls.add(url)
    }

    const candidateUrls = [
      ...SOFTWARE_SAAS_OPENALEX_SPECS.map((s) => `https://api.openalex.org/works/${s.openAlexId}`),
      ...SOFTWARE_SAAS_STATUTORY_SPECS.map((s) => s.canonicalUrl),
      ...SOFTWARE_SAAS_METACULUS_SPECS.map((s) => s.canonicalUrl)
    ]
    expect(new Set(candidateUrls).size).toBe(46)
    for (const url of candidateUrls) {
      expect(nonP1109Urls.has(url)).toBe(false)
      expect(new URL(url).pathname).not.toBe('/')
    }
  })

  test('offline replay dry-run succeeds cleanly against cached raw files or zero-conflict stub', async () => {
    if (!existsSync(resolve(REPO_ROOT, '.cache/raw'))) return
    const adapter = buildSoftwareSaasForecastsAdapter()
    const res = await runAdapter(adapter, {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true
    })
    expect(res.status).toBe('completed')
    if (res.status !== 'completed') return
    const srcDiff = res.staged.tableDiffs.find((t) => t.table === 'sources')
    expect(srcDiff).toBeDefined()
    expect(srcDiff?.added.length).toBe(0)
    expect(srcDiff?.updated.length).toBe(0)
    expect(srcDiff?.unchangedCount).toBe(46)
    expect(srcDiff?.conflicts.length).toBe(0)
    expect(srcDiff?.schemaErrors.length).toBe(0)
  })
})
