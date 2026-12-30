import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  EquilibriumPolaritySchema,
  NicheConstructionEquilibriumSchema,
  NicheDomainScaleSchema,
  PrimarySourceSchema
} from '@ai-research/schema'
import {
  buildNicheConstructionEquilibria,
  EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS,
  evolutionaryEquilibriaLedgerAdapter,
  mergeStagedRun,
  parseOpenAlexEquilibriaWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (
  spec: (typeof EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS)[number],
  options: { readonly emptyAuthorships?: boolean } = {}
): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: `https://doi.org/${spec.expectedDoi}`,
    title: spec.fallbackTitle,
    publication_date: spec.fallbackPublishedAt,
    publication_year: Number(spec.fallbackPublishedAt.slice(0, 4)),
    cited_by_count: 1000,
    counts_by_year: [
      { year: 2024, cited_by_count: 100 },
      { year: 2025, cited_by_count: 120 }
    ],
    authorships: options.emptyAuthorships ? [] : [{ author: { display_name: spec.fallbackAuthors } }],
    primary_location: { source: { display_name: 'Mock Journal' } }
  })

describe('P9.03 evolutionary-equilibria-ledger adapter & pure helpers', () => {
  test('parseOpenAlexEquilibriaWork rejects wrong/null DOIs, honors canonical redirects, falls back on empty authorships[], and preserves >= 1900 dates', () => {
    const sha = 'b'.repeat(64)
    const historicalDates: readonly [string, string][] = [
      ['src-p903-hamilton-1964-kin', '1964-07-01'],
      ['src-p903-olson-1965-collective', '1965-01-01'],
      ['src-p903-hardin-1968-commons', '1968-12-13'],
      ['src-p903-trivers-1971-reciprocal', '1971-03-01'],
      ['src-p903-maynard-smith-price-1973', '1973-11-01']
    ]
    for (const [sid, expectedDate] of historicalDates) {
      const spec = EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexEquilibriaWork(spec, makeMockWork(spec), '2026-12-30T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(expectedDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    // Canonical DOI redirects must reject legacy pre-redirect DOIs
    const redirectChecks: readonly [string, string][] = [
      ['src-p903-ostrom-2010-aer-nobel', '10.1257/aer.100.3.641'],
      ['src-p903-liang-2023-helm', '10.48550/arxiv.2211.09110'],
      ['src-p903-scheidel-2017-leveler', '10.1515/9781400884605']
    ]
    for (const [sid, oldDoi] of redirectChecks) {
      const spec = EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const ok = parseOpenAlexEquilibriaWork(spec, makeMockWork(spec), '2026-12-30T00:00:00Z', sha)
      expect(ok.source_id).toBe(sid)
      const badJson = JSON.stringify({
        id: `https://openalex.org/${spec.openAlexId}`,
        doi: `https://doi.org/${oldDoi}`,
        title: spec.fallbackTitle,
        publication_date: spec.fallbackPublishedAt
      })
      expect(() => parseOpenAlexEquilibriaWork(spec, badJson, '2026-12-30T00:00:00Z', sha)).toThrow(
        /OpenAlex DOI mismatch/
      )
    }

    // Wrong-paper Fischer trap and null DOI must throw
    const sample = EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS[0]
    expect(sample).toBeDefined()
    if (!sample) return
    expect(() =>
      parseOpenAlexEquilibriaWork(
        sample,
        JSON.stringify({ doi: 'https://doi.org/10.1257/jep.15.2.3', title: 'Stanley Fischer trap' }),
        '2026-12-30T00:00:00Z',
        sha
      )
    ).toThrow(/OpenAlex DOI mismatch/)
    expect(() =>
      parseOpenAlexEquilibriaWork(sample, JSON.stringify({ doi: null, title: 'Null DOI' }), '2026-12-30T00:00:00Z', sha)
    ).toThrow(/OpenAlex DOI mismatch/)

    // Keohane 1984 empty authorships[] fallback
    const keohane = EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.find(
      (s) => s.source_id === 'src-p903-keohane-1984-after-hegemony'
    )
    expect(keohane).toBeDefined()
    if (!keohane) return
    const parsedKeohane = parseOpenAlexEquilibriaWork(
      keohane,
      makeMockWork(keohane, { emptyAuthorships: true }),
      '2026-12-30T00:00:00Z',
      sha
    )
    expect(parsedKeohane.authors_or_org).toBe('Robert O. Keohane (Princeton University Press)')
  })

  test('86 unique src-p903-* specs lock 9 canonical redirects, ban 8 DOI traps, and have 0 URL collisions vs. canonical sources', () => {
    expect(EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.length).toBe(86)
    const ids = new Set(EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))

    expect(ids.size).toBe(86)
    expect(oaIds.size).toBe(86)
    expect(dois.size).toBe(86)
    for (const sid of ids) expect(sid.startsWith('src-p903-')).toBe(true)

    const bannedTraps = [
      '10.2307/j.ctt1ww3v3v',
      '10.2307/2098536',
      '10.1257/jep.15.2.3',
      '10.1111/1756-2171.12438',
      '10.3386/w32057',
      '10.1038/s42256-024-00881-z',
      '10.1257/jep.34.4.3',
      '10.1038/d41586-018-05434-0'
    ]
    for (const trap of bannedTraps) expect(dois.has(trap)).toBe(false)

    const lockedRedirects = [
      '10.23943/9780691184319',
      '10.2307/jj.41379766.17',
      '10.5040/9781666993905.ch-6',
      '10.67929/ecgi-fin-590-2019',
      '10.1257/000282806779468526',
      '10.2307/j.ctv24w62m5',
      '10.1111/nyas.15007',
      '10.1017/s1062798700002660',
      '10.3386/w3275'
    ]
    for (const canon of lockedRedirects) expect(dois.has(canon)).toBe(true)

    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP903Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p903-')) continue
      if (row.canonical_url) existingNonP903Urls.add(row.canonical_url)
    }
    const collisions = EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP903Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('buildNicheConstructionEquilibria emits 21 balanced schema-valid cases across 6/6 scales, 18/18 cells, valid FKs, and 86/86 src-p903-* linkage', () => {
    const cases = buildNicheConstructionEquilibria()
    expect(cases.length).toBe(21)

    const orgs = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data', 'registries', 'orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgs.map((o) => o.id))
    const mechanisms = Bun.YAML.parse(
      readFileSync(join(REPO_ROOT, 'data', 'synthesis', 'mechanisms.yaml'), 'utf-8')
    ) as { id: string }[]
    const mechIds = new Set(mechanisms.map((m) => m.id))

    const seenCaseIds = new Set<string>()
    const polarityCounts = new Map<string, number>()
    const seenScales = new Set<string>()
    const seenCells = new Set<string>()
    const citedSources = new Set<string>()

    for (const row of cases) {
      expect(NicheConstructionEquilibriumSchema.safeParse(row).success).toBe(true)
      seenCaseIds.add(row.case_id)
      seenScales.add(row.domain_scale)
      polarityCounts.set(row.equilibrium_polarity, (polarityCounts.get(row.equilibrium_polarity) ?? 0) + 1)
      seenCells.add(`${row.domain_scale}|${row.equilibrium_polarity}`)
      expect(row.steelmanned_counter_explanation.trim().length).toBeGreaterThanOrEqual(100)
      expect(row.falsification_condition.trim().length).toBeGreaterThanOrEqual(80)
      expect(row.source_ids.length).toBeGreaterThanOrEqual(3)
      for (const sid of row.source_ids) {
        expect(sid.startsWith('src-p903-')).toBe(true)
        citedSources.add(sid)
      }
      for (const oid of row.linked_org_ids) expect(orgIds.has(oid)).toBe(true)
      for (const mid of row.linked_mechanism_ids) expect(mechIds.has(mid)).toBe(true)
    }

    expect(seenCaseIds.size).toBe(21)
    expect(seenScales.size).toBe(NicheDomainScaleSchema.options.length)
    expect(polarityCounts.size).toBe(EquilibriumPolaritySchema.options.length)
    expect(polarityCounts.get('power_ess_lock_in')).toBe(7)
    expect(polarityCounts.get('cooperative_or_commons_equilibrium')).toBe(7)
    expect(polarityCounts.get('contested_mixed_regime')).toBe(7)
    expect(seenCells.size).toBe(18)

    const specIds = new Set(EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map((s) => s.source_id))
    const unreferenced = [...specIds].filter((id) => !citedSources.has(id))
    expect(unreferenced).toEqual([])
  })

  test('first run merges 86 sources + 21 append_only cases and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p903-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'evolutionary-dynamics'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'evolutionary-dynamics', 'niche-construction-equilibria.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS.map((s) => [
          `https://api.openalex.org/works/${s.openAlexId}`,
          makeMockWork(s, { emptyAuthorships: s.source_id === 'src-p903-keohane-1984-after-hegemony' })
        ])
      )
      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const body = byUrl.get(url)
        if (!body) return new Response('Not Found', { status: 404 })
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
      const fixedNow = () => new Date('2026-12-30T00:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(evolutionaryEquilibriaLedgerAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p903-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p903-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(evolutionaryEquilibriaLedgerAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p903-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      const caseDiff = run2.staged.tableDiffs.find((d) => d.table === 'niche_construction_equilibria')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(86)

      expect(caseDiff?.added.length ?? 0).toBe(0)
      expect(caseDiff?.updated.length ?? 0).toBe(0)
      expect(caseDiff?.conflicts.length ?? 0).toBe(0)
      expect(caseDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(caseDiff?.unchangedCount).toBe(21)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Phase 9 W1: 15/15 modern institutional cases carry >= 1 linked_org_ids, 6/6 biological/cultural remain [], adapter & canonical JSONL match, and all 7 Wave 1 orgs are linked', () => {
    const adapterCases = buildNicheConstructionEquilibria()
    const canonicalCases = readFileSync(
      join(REPO_ROOT, 'data', 'evolutionary-dynamics', 'niche-construction-equilibria.jsonl'),
      'utf-8'
    )
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { case_id: string; domain_scale: string; linked_org_ids: string[] })
    const canonicalById = new Map(canonicalCases.map((c) => [c.case_id, c]))

    const bioCultScales = new Set(['biological_primate', 'cultural_intergenerational'])
    let bioCultCount = 0
    let instCount = 0
    const referencedOrgs = new Set<string>()

    for (const row of adapterCases) {
      const canon = canonicalById.get(row.case_id)
      expect(canon).toBeDefined()
      expect(canon?.linked_org_ids).toEqual(row.linked_org_ids)
      if (bioCultScales.has(row.domain_scale)) {
        bioCultCount += 1
        expect(row.linked_org_ids).toEqual([])
      } else {
        instCount += 1
        expect(row.linked_org_ids.length).toBeGreaterThanOrEqual(1)
        for (const oid of row.linked_org_ids) referencedOrgs.add(oid)
      }
    }

    expect(bioCultCount).toBe(6)
    expect(instCount).toBe(15)

    const milestones = readFileSync(join(REPO_ROOT, 'data', 'observations', 'milestones.jsonl'), 'utf-8')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { linked_entity_ids?: string[] })
    for (const ms of milestones) {
      for (const eid of ms.linked_entity_ids ?? []) referencedOrgs.add(eid)
    }

    const orgs = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data', 'registries', 'orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgs.map((o) => o.id))
    const wave1Orgs = ['linux-foundation', 'wikimedia-foundation', 'ietf', 'w3c', 'iaea', 'cern', 'arxiv']
    for (const oid of wave1Orgs) {
      expect(orgIds.has(oid)).toBe(true)
      expect(referencedOrgs.has(oid)).toBe(true)
    }
  })
})
