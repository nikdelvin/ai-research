import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LENSES } from '../src/config/lenses.ts'
import { buildSearchIndexData } from '../src/data/builders/overview.ts'
import {
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  PUBLIC_TIMELINE_DATA_DIR,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { buildTimelineData, SOURCE_FLAG } from '../src/data/builders/timeline.ts'
import {
  buildEntityBadges,
  buildSourceCsvRows,
  decodeSourceFlags,
  filterMilestones,
  filterPolicyEvents,
  filterProviders,
  filterSources,
  sortSources,
  unpackSourceTuple
} from '../src/features/timeline/timeline-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.05 Lens 4 (/lens/04-timeline)', () => {
  test('LENSES[3] is live with v_provider_catalog at [0] and Cmd+K source deep links', () => {
    const fourth = LENSES[3]
    expect(fourth?.slug).toBe('04-timeline')
    expect(fourth?.status).toBe('live')
    expect(fourth?.primaryViews[0]).toBe('v_provider_catalog')
    expect(LENSES.length).toBe(15)

    const searchIndex = buildSearchIndexData()
    const sourceItems = searchIndex.items.filter((item) => item.kind === 'source')
    expect(sourceItems.length).toBe(250)
    expect(
      sourceItems.every((item) => item.href === `/lens/04-timeline?tab=sources&q=${encodeURIComponent(item.id)}`)
    ).toBe(true)
  })

  test('buildTimelineData matches live SQLite linkage, provenance, and 12-ring counts exactly', () => {
    const built = buildTimelineData()
    const m = built.core.meta

    expect(m.totalSources).toBe(4177)
    expect(m.linkedSources).toBe(4177)
    expect(m.unlinkedSources).toBe(0)
    expect(m.referencingTables).toBe(48)
    expect(m.totalRowRefs).toBe(87069)
    expect(m.shaVerifiedCount).toBe(4107)
    expect(m.shaNullCount).toBe(70)
    expect(m.waybackCount).toBe(144)
    expect(m.openCardCount).toBe(282)
    expect(m.digestCount).toBe(3895)
    expect(m.citationIndexedCount).toBe(1468)
    expect(m.totalCitations).toBe(4810848)
    expect(m.uniqueDomains).toBe(624)
    expect(m.rawHostnames).toBe(628)
    expect(m.bareRootUrls).toBe(0)
    expect(m.duplicateUrlGroups).toBe(4)
    expect(m.milestoneCount).toBe(163)
    expect(m.milestoneDistinctSources).toBe(162)
    expect(m.policyEventCount).toBe(216)
    expect(m.policyLinkedCount).toBe(185)
    expect(m.providerCount).toBe(91)
    expect(m.modelLinkedCount).toBe(1153)
    expect(m.fieldLinkedCount).toBe(74)
    expect(m.fieldDirectCount).toBe(17)
    expect(m.fieldIndirectOnlyCount).toBe(57)
    expect(m.figureLinkedCount).toBe(305)
    expect(m.blockerLinkedCount).toBe(404)
    expect(m.findingLinkedCount).toBe(2552)
    expect(m.minPublishedDate).toBe('1865-01-01')
    expect(m.maxPublishedDate).toBe('2026-12-30')

    const ringMap = Object.fromEntries(built.core.ringCounts.map((r) => [r.ring, r.count]))
    expect(ringMap).toEqual({
      '1A': 1374,
      '1B': 75,
      '2': 434,
      '2B': 104,
      '2C': 340,
      '2D': 225,
      '3A': 79,
      '3B': 305,
      '3C': 101,
      '3D': 142,
      '4': 592,
      X: 2557
    })
  })

  test('shards cover 100% of 4,177 unredacted sources under 256,000 B each', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1205-test-'))
    try {
      const built = buildTimelineData()
      expect(built.shards.length).toBe(built.core.meta.shardCount)
      expect(built.shards.length).toBe(6)

      const seen = new Set<string>()
      let shardSum = 0
      for (const shard of built.shards) {
        shardSum += shard.count
        expect(shard.count).toBe(shard.items.length)
        for (const tuple of shard.items) {
          expect(seen.has(tuple[0])).toBe(false)
          seen.add(tuple[0])
        }
        const entry = writeGeneratedSlice(tmpDir, `sources-${shard.shardIndex}.json`, shard)
        expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
        expect(statSync(join(PUBLIC_TIMELINE_DATA_DIR, `sources-${shard.shardIndex}.json`)).size).toBeLessThanOrEqual(
          MAX_ROUTE_SLICE_BYTES
        )
      }

      expect(shardSum).toBe(4177)
      expect(seen.size).toBe(4177)

      // Confirm previously false-positive canonical sources remain completely unredacted
      for (const id of [
        'src-siemens-energy-omterra-q4-fy2026',
        'src-amkor-tsmc-arizona-packaging-2026',
        'src-atlanta-beltline-ban-2024',
        'src-vla-arxiv-2109-11978'
      ]) {
        expect(seen.has(id)).toBe(true)
      }

      const coreEntry = writeGeneratedSlice(tmpDir, 'timeline.json', built.core)
      expect(coreEntry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(GENERATED_DATA_DIR, 'timeline.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('pure timeline-engine decodes flags, filters, sorts, and distinguishes direct vs indirect field links', () => {
    const built = buildTimelineData()
    const sample = built.shards.flatMap((s) => s.items).map((t) => unpackSourceTuple(t, built.core.dicts))

    const directDecoded = decodeSourceFlags(SOURCE_FLAG.FIELD | SOURCE_FLAG.FIELD_DIRECT | SOURCE_FLAG.HAS_SHA)
    expect(directDecoded.hasField).toBe(true)
    expect(directDecoded.hasFieldDirect).toBe(true)
    expect(directDecoded.hasFieldIndirectOnly).toBe(false)

    const indirectDecoded = decodeSourceFlags(SOURCE_FLAG.FIELD | SOURCE_FLAG.OPEN_CARD)
    expect(indirectDecoded.hasField).toBe(true)
    expect(indirectDecoded.hasFieldDirect).toBe(false)
    expect(indirectDecoded.hasFieldIndirectOnly).toBe(true)
    expect(indirectDecoded.isOpenCard).toBe(true)

    const fieldSources = filterSources(sample, {
      q: '',
      kind: 'all',
      ring: 'all',
      entity: 'field',
      sha: 'all',
      year: ''
    })
    expect(fieldSources.length).toBe(74)
    expect(fieldSources.filter((s) => s.decoded.hasFieldDirect).length).toBe(17)
    expect(fieldSources.filter((s) => s.decoded.hasFieldIndirectOnly).length).toBe(57)

    const firstIndirect = fieldSources.find((s) => s.decoded.hasFieldIndirectOnly)
    expect(firstIndirect).toBeDefined()
    if (firstIndirect) {
      const badge = buildEntityBadges(firstIndirect).find((b) => b.kind === 'field')
      expect(badge?.label).toBe('field · via usage_evidence')
      const csvRow = buildSourceCsvRows([firstIndirect])[0]
      expect(csvRow?.field_link_mode).toBe('via_usage_evidence')
    }

    const pre2017 = filterSources(sample, {
      q: '',
      kind: 'all',
      ring: 'all',
      entity: 'all',
      sha: 'all',
      year: 'pre-2017'
    })
    expect(pre2017.length).toBe(816)

    const sortedByCites = sortSources(sample, 'citations_desc')
    expect(sortedByCites[0]?.citationCount).toBe(162282)

    expect(
      filterMilestones(built.core.milestones, { q: 'llama', epoch: 'all', category: 'all', year: '' }).length
    ).toBeGreaterThanOrEqual(2)
    expect(filterPolicyEvents(built.core.policyEvents, { q: '', category: 'copyright_ruling', year: '' }).length).toBe(
      45
    )
    expect(filterProviders(built.core.providers, { q: '', ring: 'all', authMode: 'none' }).length).toBe(78)
  })

  test('build-hygiene precision-hardens /home/ and nikita regexes without weakening leak guards', () => {
    // MUST reject real leaks, local paths, portfolio PII, and external CDNs
    expect(findForbiddenPatternHits('path=/home/alice/repo/file.ts')).toContain('local /home/ path')
    expect(findForbiddenPatternHits('file:///home/alice/secret')).toContain('local /home/ path')
    expect(findForbiddenPatternHits('/Users/dev/project')).toContain('local /Users/ path')
    expect(findForbiddenPatternHits('file:///tmp/x')).toContain('local file:// URI')
    expect(findForbiddenPatternHits('Author: Nikita Stadnik')).toContain('portfolio PII (nikita stadnik)')
    expect(findForbiddenPatternHits('stadnik')).toContain('portfolio PII (stadnik)')
    expect(findForbiddenPatternHits('https://nikdelv.in/about')).toContain('portfolio domain (nikdelv.in)')
    expect(findForbiddenPatternHits('nikita-stadnik-cv.pdf')).toContain('portfolio CV asset')
    expect(findForbiddenPatternHits('https://fonts.googleapis.com/css')).toContain('external Google Fonts CDN')
    expect(findForbiddenPatternHits('https://cdn.jsdelivr.net/npm/x')).toContain('external jsDelivr CDN')

    // MUST permit legitimate public HTTPS URLs and unrelated peer-reviewed researchers
    expect(findForbiddenPatternHits('https://www.businesswire.com/news/home/20260616574153/en/')).toEqual([])
    expect(findForbiddenPatternHits('https://www.atlantaga.gov/Home/Components/News/News/14605/672')).toEqual([])
    expect(findForbiddenPatternHits('https://omterra.com/home/press-releases/q4')).toEqual([])
    expect(findForbiddenPatternHits('Nikita Rudin, David Hoeller, Philipp Reist, Marco Hutter')).toEqual([])
  })
})
