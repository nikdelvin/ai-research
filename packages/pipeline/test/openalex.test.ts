import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type FieldTokenStockObservation,
  FieldTokenStockObservationSchema,
  type OpenAlexFieldStat,
  OpenAlexFieldStatSchema,
  PrimarySourceSchema
} from '@ai-research/schema'
import {
  createOpenAlexAdapter,
  OPENALEX_FIELD_IDS,
  OPENALEX_TOKENS_PER_DOC_HIGH,
  OPENALEX_TOKENS_PER_DOC_LOW,
  OPENALEX_TOKENS_PER_DOC_MID,
  runAdapter
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

/**
 * Deterministic mock OpenAlex CC0 API server returning exact self-consistent counts across all 26 fields,
 * unclassified works, license buckets, OA statuses, pre-2022 cleanroom, annual curves, and subfields 3308 & 1712.
 */
const buildMockOpenAlexFetch = (capturedHeaders: Record<string, string>[] = []) => {
  const fieldTotals = new Map<string, number>()
  for (const id of OPENALEX_FIELD_IDS) {
    const num = Number(id)
    fieldTotals.set(id, num * 100_000)
  }
  const unclassifiedBase = 500_000

  const makeGroupResponse = (multiplier: number, extraUnclassifiedMultiplier = multiplier) => {
    const group_by = OPENALEX_FIELD_IDS.map((id) => ({
      key: `https://openalex.org/fields/${id}`,
      key_display_name: `Field ${id}`,
      count: Math.round((fieldTotals.get(id) ?? 0) * multiplier)
    }))
    const groupedSum = group_by.reduce((s, g) => s + g.count, 0)
    const unclassified = Math.round(unclassifiedBase * extraUnclassifiedMultiplier)
    return { meta: { count: groupedSum + unclassified }, group_by }
  }

  return async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const hdrObj: Record<string, string> = {}
    if (init?.headers && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
      for (const [k, v] of Object.entries(init.headers)) {
        hdrObj[k.toLowerCase()] = String(v)
      }
    }
    capturedHeaders.push(hdrObj)

    const u = new URL(urlStr)
    if (u.pathname.endsWith('/fields')) {
      return Response.json({
        meta: { count: 26 },
        results: OPENALEX_FIELD_IDS.map((id) => ({
          id: `https://openalex.org/fields/${id}`,
          display_name: `Mock Field ${id}`,
          domain: { id: 'https://openalex.org/domains/1', display_name: 'Physical Sciences' }
        }))
      })
    }

    const filter = u.searchParams.get('filter') ?? ''
    const groupBy = u.searchParams.get('group_by') ?? ''

    // Subfield 3308 (Law) inside Field 33 (3,300,000 total; 2,640,000 prose)
    if (filter.includes('primary_topic.subfield.id:3308')) {
      if (groupBy === 'is_oa') {
        return Response.json({
          meta: { count: 500_000 },
          group_by: [
            { key: 'true', count: 200_000 },
            { key: 'false', count: 300_000 }
          ]
        })
      }
      return Response.json({ meta: { count: 60_000 }, results: [] })
    }

    // Subfield 1712 (Software) inside Field 17 (1,700,000 total; 1,360,000 prose)
    if (filter.includes('primary_topic.subfield.id:1712')) {
      if (groupBy === 'is_oa') {
        return Response.json({
          meta: { count: 200_000 },
          group_by: [
            { key: 'true', count: 80_000 },
            { key: 'false', count: 120_000 }
          ]
        })
      }
      return Response.json({ meta: { count: 25_000 }, results: [] })
    }

    // Annual years
    const yrMatch = filter.match(/publication_year:(\d{4})/)
    if (yrMatch) {
      const yrScale = yrMatch[1] === '2026' ? 0.08 : 0.05
      if (filter.includes('best_oa_location.license:')) return Response.json(makeGroupResponse(yrScale * 0.16))
      if (filter.includes('type:') && filter.includes('is_oa:true'))
        return Response.json(makeGroupResponse(yrScale * 0.32))
      if (filter.includes('type:')) return Response.json(makeGroupResponse(yrScale * 0.8))
      if (filter.includes('is_oa:true')) return Response.json(makeGroupResponse(yrScale * 0.4))
      return Response.json(makeGroupResponse(yrScale))
    }

    // pre_2022_cleanroom (<2023)
    if (filter.includes('publication_year:<2023')) {
      if (filter.includes('best_oa_location.license:')) return Response.json(makeGroupResponse(0.12))
      if (filter.includes('type:') && filter.includes('is_oa:true')) return Response.json(makeGroupResponse(0.24))
      if (filter.includes('type:')) return Response.json(makeGroupResponse(0.6))
      if (filter.includes('has_fulltext:true')) return Response.json(makeGroupResponse(0.2))
      if (filter.includes('is_oa:true')) return Response.json(makeGroupResponse(0.3))
      return Response.json(makeGroupResponse(0.75))
    }

    // all_time oa_status (sum = 0.40 = all_oa)
    if (filter === 'open_access.oa_status:gold') return Response.json(makeGroupResponse(0.08))
    if (filter === 'open_access.oa_status:diamond') return Response.json(makeGroupResponse(0.06))
    if (filter === 'open_access.oa_status:green') return Response.json(makeGroupResponse(0.18))
    if (filter === 'open_access.oa_status:hybrid') return Response.json(makeGroupResponse(0.04))
    if (filter === 'open_access.oa_status:bronze') return Response.json(makeGroupResponse(0.04))

    // all_time prose filters (total=0.80, oa=0.32, perm=0.12, restr_lic=0.10 -> unspec=0.10)
    if (filter.includes('type:')) {
      if (filter.includes('cc-by-nc')) return Response.json(makeGroupResponse(0.1))
      if (filter.includes('best_oa_location.license:')) return Response.json(makeGroupResponse(0.12))
      if (filter.includes('is_oa:true')) return Response.json(makeGroupResponse(0.32))
      return Response.json(makeGroupResponse(0.8))
    }

    // all_time individual & combined licenses (perm=0.15, restr=0.12 -> unspec=0.13)
    if (filter.includes('best_oa_location.license:cc-by|')) return Response.json(makeGroupResponse(0.15))
    if (filter.includes('best_oa_location.license:cc-by-nc|')) return Response.json(makeGroupResponse(0.12))
    if (filter.endsWith('license:cc-by')) return Response.json(makeGroupResponse(0.1))
    if (filter.endsWith('license:public-domain|cc0')) return Response.json(makeGroupResponse(0.04))
    if (filter.endsWith('license:cc-by-sa')) return Response.json(makeGroupResponse(0.01))
    if (filter.endsWith('license:cc-by-nc')) return Response.json(makeGroupResponse(0.04))
    if (filter.endsWith('license:cc-by-nc-sa')) return Response.json(makeGroupResponse(0.02))
    if (filter.endsWith('license:cc-by-nc-nd')) return Response.json(makeGroupResponse(0.03))
    if (filter.endsWith('license:cc-by-nd')) return Response.json(makeGroupResponse(0.01))
    if (filter.endsWith('license:other-oa|publisher-specific-oa')) return Response.json(makeGroupResponse(0.02))

    // all_time core
    if (filter === 'has_fulltext:true') return Response.json(makeGroupResponse(0.25))
    if (filter === 'is_oa:true') return Response.json(makeGroupResponse(0.4))
    return Response.json(makeGroupResponse(1.0))
  }
}

describe('P3.01 OpenAlex 26-field scholarly supply adapter', () => {
  test('emits exact schema-valid field stats, 100% conserved disjoint token stock, Bearer auth header isolation, and 0-diff offline replay', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-openalex-test-'))
    try {
      // Seed minimal canonical registries needed by staging & loadCanonicalTable
      mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'corpora', 'directories'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'audits'), { recursive: true })

      writeFileSync(join(tmpRoot, 'data', 'registries', 'aliases.yaml'), '[]\n')
      writeFileSync(
        join(tmpRoot, 'data', 'registries', 'fields.yaml'),
        readFileSync(join(REPO_ROOT, 'data', 'registries', 'fields.yaml'))
      )
      writeFileSync(
        join(tmpRoot, 'data', 'corpora', 'sources.yaml'),
        readFileSync(join(REPO_ROOT, 'data', 'corpora', 'sources.yaml'))
      )
      writeFileSync(join(tmpRoot, 'data', 'observations', 'sources.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'corpora', 'field-token-stock.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'corpora', 'directories', 'openalex-field-stats.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')

      const capturedHeaders: Record<string, string>[] = []
      const adapter = createOpenAlexAdapter({
        annualYears: [2024, 2025, 2026],
        concurrency: 2
      })
      const fixedNow = (): Date => new Date('2026-12-25T11:00:00Z')

      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: buildMockOpenAlexFetch(capturedHeaders),
        nowFn: fixedNow,
        sleepFn: async () => {},
        env: { OPENALEX_API_KEY: 'secret-test-key-never-in-url' }
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return

      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      // Verify secret API key was sent via Authorization header only and NEVER embedded in cached URLs
      expect(capturedHeaders.length).toBeGreaterThan(20)
      expect(capturedHeaders.every((h) => h.authorization === 'Bearer secret-test-key-never-in-url')).toBe(true)
      for (const art of res.staged.manifest.cacheArtifacts) {
        expect(art.url).not.toContain('secret-test-key')
        expect(art.url).not.toContain('api_key=')
      }

      // Inspect staged rows directly
      const statsDiff = res.staged.tableDiffs.find((d) => d.table === 'openalex_field_stats')
      const stockDiff = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')
      const srcDiff = res.staged.tableDiffs.find((d) => d.table === 'sources')
      const trainSrcDiff = res.staged.tableDiffs.find((d) => d.table === 'training_sources')

      // 27 all_time + 27 pre_2022 + (3 years * 27) = 135 rows
      expect(statsDiff?.added.length).toBe(135)
      // 26 mapped canonical fields * 3 disjoint access buckets = 78 rows
      expect(stockDiff?.added.length).toBe(78)
      expect(srcDiff?.added.length).toBe(1)
      expect(trainSrcDiff?.updated.length).toBe(1)

      const stats = (statsDiff?.added ?? []) as readonly OpenAlexFieldStat[]
      const stock = (stockDiff?.added ?? []) as readonly FieldTokenStockObservation[]

      for (const row of stats) {
        expect(OpenAlexFieldStatSchema.safeParse(row).success).toBe(true)
      }
      for (const row of stock) {
        expect(FieldTokenStockObservationSchema.safeParse(row).success).toBe(true)
      }
      expect(PrimarySourceSchema.safeParse(srcDiff?.added[0]).success).toBe(true)

      // Exact conservation-of-mass proof: sum(78 field_token_stock rows) === sum(27 all_time prose works)
      const allTimeRows = stats.filter((r) => r.period_kind === 'all_time')
      expect(allTimeRows.length).toBe(27)

      const allTimeProseTotal = allTimeRows.reduce((s, r) => s + r.works_prose_total, 0)
      const allTimeProsePerm = allTimeRows.reduce((s, r) => s + r.works_prose_permissive, 0)
      const allTimeProseRestr = allTimeRows.reduce((s, r) => s + r.works_prose_restricted_oa, 0)
      const allTimeProseClosed = allTimeRows.reduce((s, r) => s + r.works_prose_closed, 0)

      const stockTotal = stock.reduce((s, r) => s + (r.doc_count ?? 0), 0)
      const stockPerm = stock
        .filter((r) => r.access_bucket === 'open_permissive')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      const stockRestr = stock
        .filter((r) => r.access_bucket === 'open_access_restricted')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      const stockClosed = stock
        .filter((r) => r.access_bucket === 'commercial_licensed')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)

      expect(stockTotal).toBe(allTimeProseTotal)
      expect(stockPerm).toBe(allTimeProsePerm)
      expect(stockRestr).toBe(allTimeProseRestr)
      expect(stockClosed).toBe(allTimeProseClosed)

      // Verify exact 4-field health rollup (29+34+35+36)
      const expectedHealthProse = allTimeRows
        .filter((r) => ['29', '34', '35', '36'].includes(r.openalex_field_id))
        .reduce((s, r) => s + r.works_prose_total, 0)
      const actualHealthProse = stock
        .filter((r) => r.field_id === 'field/health-professions')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      expect(actualHealthProse).toBe(expectedHealthProse)

      // Verify exact disjoint Law + Social Sciences === Field 33
      const f33Prose = allTimeRows.find((r) => r.openalex_field_id === '33')?.works_prose_total ?? 0
      const lawProse = stock
        .filter((r) => r.field_id === 'field/law-governance')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      const socProse = stock
        .filter((r) => r.field_id === 'field/social-sciences')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      expect(lawProse).toBe(500_000)
      expect(lawProse + socProse).toBe(f33Prose)

      // Verify exact disjoint Software Engineering + Computer Science === Field 17
      const f17Prose = allTimeRows.find((r) => r.openalex_field_id === '17')?.works_prose_total ?? 0
      const swProse = stock
        .filter((r) => r.field_id === 'field/software-engineering')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      const csProse = stock
        .filter((r) => r.field_id === 'field/computer-science')
        .reduce((s, r) => s + (r.doc_count ?? 0), 0)
      expect(swProse).toBe(200_000)
      expect(swProse + csProse).toBe(f17Prose)

      // Verify SPEC §7.4 token priors
      const sampleLawPerm = stock.find(
        (r) => r.field_id === 'field/law-governance' && r.access_bucket === 'open_permissive'
      )
      expect(sampleLawPerm?.doc_count).toBe(60_000)
      expect(sampleLawPerm?.tokens_low).toBe(60_000 * OPENALEX_TOKENS_PER_DOC_LOW)
      expect(sampleLawPerm?.tokens_mid).toBe(60_000 * OPENALEX_TOKENS_PER_DOC_MID)
      expect(sampleLawPerm?.tokens_high).toBe(60_000 * OPENALEX_TOKENS_PER_DOC_HIGH)

      // Merge into canonical temp dir and prove exact 0-diff offline replay
      const merged = mergeStagedRun(tmpRoot, res.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)
      expect(merged.plans.length).toBeGreaterThanOrEqual(4)

      const offlineReplay = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'offline',
        nowFn: () => new Date('2026-12-26T15:00:00Z'),
        sleepFn: async () => {},
        fetchFn: async () => {
          throw new Error('Offline replay must never perform live network fetches')
        }
      })
      expect(offlineReplay.status).toBe('completed')
      if (offlineReplay.status !== 'completed') return
      expect(offlineReplay.staged.manifest.status).toBe('ready')
      for (const t of offlineReplay.staged.manifest.tables) {
        expect(t.added).toBe(0)
        expect(t.updated).toBe(0)
        expect(t.conflicts).toBe(0)
        expect(t.schemaErrors).toBe(0)
      }

      // Verify raw cache directory exists cleanly under .cache/raw/openalex/2026-12-25
      const cacheDayDir = join(tmpRoot, '.cache', 'raw', 'openalex', '2026-12-25')
      expect(existsSync(cacheDayDir)).toBe(true)
      expect(readdirSync(cacheDayDir).length).toBeGreaterThan(20)
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
