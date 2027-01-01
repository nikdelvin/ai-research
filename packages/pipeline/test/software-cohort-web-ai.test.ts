import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SoftwareProductCohortSchema } from '@ai-research/schema'
import {
  buildSoftwareCohortWebAiAdapter,
  classifyWebAiCohortEra,
  runAdapter,
  SOFTWARE_COHORT_DESKTOP_PRODUCTS,
  SOFTWARE_COHORT_WEB_AI_PRODUCTS,
  SOFTWARE_COHORT_WEB_AI_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.04 software-cohort-web-ai adapter invariants & offline replay', () => {
  test('declares 108 unique non-bare-root src-p1004-* specs with zero collisions vs canonical non-P10.04 sources', () => {
    expect(SOFTWARE_COHORT_WEB_AI_SOURCES.length).toBe(108)
    const ids = new Set(SOFTWARE_COHORT_WEB_AI_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_COHORT_WEB_AI_SOURCES.map((s) => s.url))
    const slugs = new Set(SOFTWARE_COHORT_WEB_AI_SOURCES.map((s) => s.slug))
    expect(ids.size).toBe(108)
    expect(urls.size).toBe(108)
    expect(slugs.size).toBe(108)

    for (const spec of SOFTWARE_COHORT_WEB_AI_SOURCES) {
      expect(spec.source_id.startsWith('src-p1004-')).toBe(true)
      expect(spec.slug.startsWith('p1004-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1004Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1004-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_COHORT_WEB_AI_SOURCES) {
      expect(nonP1004Urls.has(spec.url)).toBe(false)
    }

    const wikiTitleCount = SOFTWARE_COHORT_WEB_AI_SOURCES.filter((s) => s.group === 'wikipedia_batch').reduce(
      (sum, s) => sum + (s.expectedTitles?.length ?? 0),
      0
    )
    expect(wikiTitleCount).toBe(108)
  })

  test('validates 120-product Cohort 2 anti-survivorship, FK, era_class, pricing pivots, and 100% citation coverage', () => {
    expect(SOFTWARE_COHORT_WEB_AI_PRODUCTS.length).toBe(120)
    const desktopIds = new Set(SOFTWARE_COHORT_DESKTOP_PRODUCTS.map((p) => p.product_id))
    const orgs = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data/registries/orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgs.map((o) => o.id))
    const sourceIds = new Set(SOFTWARE_COHORT_WEB_AI_SOURCES.map((s) => s.source_id))
    const citedIds = new Set<string>()
    const productIds = new Set<string>()

    const lifecycleCounts = new Map<string, number>()
    const eraCounts = new Map<string, number>()
    const revCounts = new Map<string, number>()
    const currDistCounts = new Map<string, number>()
    let pricingShifts = 0
    let seatToUsageOrOutcome = 0
    let outcomeBased = 0
    let aiNative2022Plus = 0

    for (const p of SOFTWARE_COHORT_WEB_AI_PRODUCTS) {
      expect(productIds.has(p.product_id)).toBe(false)
      expect(desktopIds.has(p.product_id)).toBe(false)
      productIds.add(p.product_id)
      expect(orgIds.has(p.vendor_org_id)).toBe(true)
      expect(p.source_ids.length).toBeGreaterThanOrEqual(2)
      expect(new Set(p.source_ids).size).toBe(p.source_ids.length)
      for (const sid of p.source_ids) {
        expect(sourceIds.has(sid)).toBe(true)
        citedIds.add(sid)
      }

      const era = classifyWebAiCohortEra(p.release_year, p.lifecycle_status, p.failure_or_exit_year)
      const parsed = SoftwareProductCohortSchema.safeParse({
        ...p,
        segment: 'b2b_web_saas',
        era_class: era
      })
      expect(parsed.success).toBe(true)

      lifecycleCounts.set(p.lifecycle_status, (lifecycleCounts.get(p.lifecycle_status) ?? 0) + 1)
      eraCounts.set(era, (eraCounts.get(era) ?? 0) + 1)
      revCounts.set(p.ownership_revocability_tier, (revCounts.get(p.ownership_revocability_tier) ?? 0) + 1)
      currDistCounts.set(p.current_distribution_model, (currDistCounts.get(p.current_distribution_model) ?? 0) + 1)

      if (p.pricing_shift_year !== null) {
        pricingShifts += 1
        expect((p.pricing_shift_summary ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
      if (
        p.initial_monetization_model === 'seat_subscription' &&
        (p.current_monetization_model === 'usage_or_credit_consumption' ||
          p.current_monetization_model === 'outcome_based')
      ) {
        seatToUsageOrOutcome += 1
      }
      if (p.current_monetization_model === 'outcome_based') {
        outcomeBased += 1
      }
      if (
        p.release_year >= 2022 &&
        (p.initial_distribution_model === 'ai_native_agent' || p.current_distribution_model === 'ai_native_agent')
      ) {
        aiNative2022Plus += 1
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

    expect(lifecycleCounts.get('active')).toBe(52)
    expect(lifecycleCounts.get('acquired')).toBe(12)
    expect(lifecycleCounts.get('zombie')).toBe(14)
    expect(lifecycleCounts.get('sunset')).toBe(28)
    expect(lifecycleCounts.get('failed_bankrupt')).toBe(14)
    expect(eraCounts.get('pre_ai')).toBe(21)
    expect(eraCounts.get('spanning')).toBe(80)
    expect(eraCounts.get('ai_era')).toBe(19)
    expect(revCounts.get('cloud_revocable')).toBe(116)
    expect(revCounts.get('drm_tethered')).toBe(4)
    expect(revCounts.get('offline_perpetual') ?? 0).toBe(0)
    expect(currDistCounts.get('web_saas')).toBe(62)
    expect(currDistCounts.get('mobile_app_store')).toBe(24)
    expect(currDistCounts.get('ai_native_agent')).toBe(34)
    expect(pricingShifts).toBe(36)
    expect(seatToUsageOrOutcome).toBe(8)
    expect(outcomeBased).toBe(3)
    expect(aiNative2022Plus).toBe(28)
    expect(citedIds.size).toBe(108)
  })

  test('classifies uniform calendar-year era_class boundaries cleanly', () => {
    expect(classifyWebAiCohortEra(2023, 'active', null)).toBe('ai_era')
    expect(classifyWebAiCohortEra(2024, 'sunset', 2025)).toBe('ai_era')
    expect(classifyWebAiCohortEra(2022, 'sunset', 2022)).toBe('pre_ai')
    expect(classifyWebAiCohortEra(2022, 'active', null)).toBe('spanning')
    expect(classifyWebAiCohortEra(2022, 'failed_bankrupt', 2026)).toBe('spanning')
    expect(classifyWebAiCohortEra(2019, 'failed_bankrupt', 2022)).toBe('pre_ai')
    expect(classifyWebAiCohortEra(2010, 'acquired', 2014)).toBe('spanning')
  })

  test('supports deterministic 0-diff offline replay when canonical Cohort 2 is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const cohortText = readFileSync(join(REPO_ROOT, 'data/software/product-cohort.jsonl'), 'utf-8')
    if (!cohortText.includes('"b2b_web_saas"')) return
    const adapter = buildSoftwareCohortWebAiAdapter()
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
