import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SoftwareProductCohortSchema } from '@ai-research/schema'
import {
  buildSoftwareCohortGamesOssAdapter,
  classifyGamesOssCohortEra,
  runAdapter,
  SOFTWARE_COHORT_DESKTOP_PRODUCTS,
  SOFTWARE_COHORT_GAMES_OSS_PRODUCTS,
  SOFTWARE_COHORT_GAMES_OSS_SOURCES,
  SOFTWARE_COHORT_WEB_AI_PRODUCTS
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.05 software-cohort-games-oss adapter invariants & offline replay', () => {
  test('declares 98 unique non-bare-root src-p1005-* specs with zero collisions vs canonical non-P10.05 sources', () => {
    expect(SOFTWARE_COHORT_GAMES_OSS_SOURCES.length).toBe(98)
    const ids = new Set(SOFTWARE_COHORT_GAMES_OSS_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_COHORT_GAMES_OSS_SOURCES.map((s) => s.url))
    const slugs = new Set(SOFTWARE_COHORT_GAMES_OSS_SOURCES.map((s) => s.slug))
    expect(ids.size).toBe(98)
    expect(urls.size).toBe(98)
    expect(slugs.size).toBe(98)

    for (const spec of SOFTWARE_COHORT_GAMES_OSS_SOURCES) {
      expect(spec.source_id.startsWith('src-p1005-')).toBe(true)
      expect(spec.slug.startsWith('p1005-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1005Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1005-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_COHORT_GAMES_OSS_SOURCES) {
      expect(nonP1005Urls.has(spec.url)).toBe(false)
    }

    const wikiBatches = SOFTWARE_COHORT_GAMES_OSS_SOURCES.filter((s) => s.group === 'wikipedia_batch')
    expect(wikiBatches.length).toBe(4)
    expect(wikiBatches.every((b) => (b.expectedTitles?.length ?? 0) === 20)).toBe(true)
    const wikiTitleCount = wikiBatches.reduce((sum, s) => sum + (s.expectedTitles?.length ?? 0), 0)
    expect(wikiTitleCount).toBe(80)
  })

  test('validates 80-product Cohort 3 dual-segment anti-survivorship, FK, era_class, revocability, and 100% citation coverage', () => {
    expect(SOFTWARE_COHORT_GAMES_OSS_PRODUCTS.length).toBe(80)
    const priorIds = new Set([
      ...SOFTWARE_COHORT_DESKTOP_PRODUCTS.map((p) => p.product_id),
      ...SOFTWARE_COHORT_WEB_AI_PRODUCTS.map((p) => p.product_id)
    ])
    const orgs = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data/registries/orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgs.map((o) => o.id))
    const sourceIds = new Set(SOFTWARE_COHORT_GAMES_OSS_SOURCES.map((s) => s.source_id))
    const citedIds = new Set<string>()
    const productIds = new Set<string>()

    const makeSegmentStats = () => ({
      count: 0,
      lifecycle: new Map<string, number>(),
      era: new Map<string, number>(),
      rev: new Map<string, number>()
    })
    const games = makeSegmentStats()
    const oss = makeSegmentStats()

    for (const p of SOFTWARE_COHORT_GAMES_OSS_PRODUCTS) {
      expect(productIds.has(p.product_id)).toBe(false)
      expect(priorIds.has(p.product_id)).toBe(false)
      productIds.add(p.product_id)
      expect(orgIds.has(p.vendor_org_id)).toBe(true)
      expect(p.source_ids.length).toBeGreaterThanOrEqual(2)
      expect(new Set(p.source_ids).size).toBe(p.source_ids.length)
      for (const sid of p.source_ids) {
        expect(sourceIds.has(sid)).toBe(true)
        citedIds.add(sid)
      }

      const era = classifyGamesOssCohortEra(p.release_year, p.lifecycle_status, p.failure_or_exit_year)
      const parsed = SoftwareProductCohortSchema.safeParse({
        ...p,
        era_class: era
      })
      expect(parsed.success).toBe(true)

      const bucket = p.segment === 'games_drm_storefronts' ? games : oss
      bucket.count += 1
      bucket.lifecycle.set(p.lifecycle_status, (bucket.lifecycle.get(p.lifecycle_status) ?? 0) + 1)
      bucket.era.set(era, (bucket.era.get(era) ?? 0) + 1)
      bucket.rev.set(p.ownership_revocability_tier, (bucket.rev.get(p.ownership_revocability_tier) ?? 0) + 1)

      if (p.pricing_shift_year !== null) {
        expect((p.pricing_shift_summary ?? '').trim().length).toBeGreaterThanOrEqual(40)
      } else {
        expect(p.pricing_shift_summary).toBeNull()
      }
      if (p.lifecycle_status === 'sunset' || p.lifecycle_status === 'failed_bankrupt') {
        expect(p.failure_or_exit_year).not.toBeNull()
        expect((p.failure_mechanism ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
      if (p.lifecycle_status === 'acquired') {
        expect(p.failure_or_exit_year).not.toBeNull()
      }
      if (p.lifecycle_status === 'active' || p.lifecycle_status === 'zombie') {
        expect(p.failure_or_exit_year).toBeNull()
      }
      if (p.lifecycle_status === 'zombie') {
        expect((p.failure_mechanism ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
    }

    // games_drm_storefronts exact distribution
    expect(games.count).toBe(40)
    expect(games.lifecycle.get('active')).toBe(18)
    expect(games.lifecycle.get('acquired')).toBe(2)
    expect(games.lifecycle.get('zombie')).toBe(3)
    expect(games.lifecycle.get('sunset')).toBe(13)
    expect(games.lifecycle.get('failed_bankrupt')).toBe(4)
    expect(games.era.get('pre_ai')).toBe(9)
    expect(games.era.get('spanning')).toBe(27)
    expect(games.era.get('ai_era')).toBe(4)
    expect(games.rev.get('offline_perpetual')).toBe(7)
    expect(games.rev.get('drm_tethered')).toBe(17)
    expect(games.rev.get('cloud_revocable')).toBe(16)

    // oss_local_first exact distribution
    expect(oss.count).toBe(40)
    expect(oss.lifecycle.get('active')).toBe(22)
    expect(oss.lifecycle.get('acquired')).toBe(3)
    expect(oss.lifecycle.get('zombie')).toBe(4)
    expect(oss.lifecycle.get('sunset')).toBe(8)
    expect(oss.lifecycle.get('failed_bankrupt')).toBe(3)
    expect(oss.era.get('pre_ai')).toBe(10)
    expect(oss.era.get('spanning')).toBe(26)
    expect(oss.era.get('ai_era')).toBe(4)
    expect(oss.rev.get('offline_perpetual')).toBe(37)
    expect(oss.rev.get('drm_tethered')).toBe(3)
    expect(oss.rev.get('cloud_revocable') ?? 0).toBe(0)

    // 100% citation linkage across all 98 src-p1005-* sources
    expect(citedIds.size).toBe(98)
  })

  test('classifies uniform calendar-year era_class boundaries cleanly', () => {
    expect(classifyGamesOssCohortEra(2023, 'active', null)).toBe('ai_era')
    expect(classifyGamesOssCohortEra(2024, 'sunset', 2025)).toBe('ai_era')
    expect(classifyGamesOssCohortEra(2022, 'sunset', 2023)).toBe('spanning')
    expect(classifyGamesOssCohortEra(2016, 'sunset', 2022)).toBe('pre_ai')
    expect(classifyGamesOssCohortEra(2010, 'failed_bankrupt', 2015)).toBe('pre_ai')
    expect(classifyGamesOssCohortEra(2004, 'sunset', 2024)).toBe('spanning')
    expect(classifyGamesOssCohortEra(2009, 'acquired', 2014)).toBe('spanning')
  })

  test('supports deterministic 0-diff offline replay when canonical Cohort 3 is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const cohortText = readFileSync(join(REPO_ROOT, 'data/software/product-cohort.jsonl'), 'utf-8')
    if (!cohortText.includes('"games_drm_storefronts"') || !cohortText.includes('"oss_local_first"')) return
    const adapter = buildSoftwareCohortGamesOssAdapter()
    const run1 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    const run2 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    expect(run1.status).toBe('completed')
    expect(run2.status).toBe('completed')
    if (run1.status !== 'completed' || run2.status !== 'completed') return

    for (const table of ['sources', 'software_product_cohort'] as const) {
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
