import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PrimarySourceSchema, type SociologyIndicator, SociologyIndicatorSchema } from '@ai-research/schema'
import {
  aggregateC2paProducts,
  aggregateCloudflareTrafficMonthly,
  createCloudflareRadarAdapter,
  runAdapter
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const seedTmpWorkspace = (tmpRoot: string): void => {
  mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'geopolitics'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'audits'), { recursive: true })

  writeFileSync(join(tmpRoot, 'data', 'registries', 'aliases.yaml'), '[]\n')
  writeFileSync(join(tmpRoot, 'data', 'observations', 'sources.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'geopolitics', 'sociology-indicators.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')
}

describe('P3.06 Cloudflare Radar, Imperva Bad Bot & C2PA Conformance adapter', () => {
  test('aggregates Cloudflare daily traffic and C2PA conformance assurance levels accurately', () => {
    const cfSummary = aggregateCloudflareTrafficMonthly({
      requests: {
        time: [1767225600, 1767312000], // 2026-01-01, 2026-01-02
        humans: [0.6, 0.6],
        bots: [0.4, 0.4]
      },
      growth: { humans: [null, 27.92], bots: [null, 93.84], end: { humans: 27.2, bots: 93.7 } },
      requests_html: {
        time: [1767225600, 1767312000],
        humans: [0.4, 0.4],
        bots: [0.6, 0.6]
      },
      growth_html: { humans: [null, 2.57], bots: [null, 44.59], end: { humans: 1.6, bots: 43.7 } }
    })
    expect(cfSummary.monthlyAllHttpBotSharePct).toEqual([{ month: '2026-01', pct: 40 }])
    expect(cfSummary.monthlyHtmlBotSharePct).toEqual([{ month: '2026-01', pct: 60 }])
    expect(cfSummary.growthAllHttpBotsPct).toBe(93.7)
    expect(cfSummary.growthHtmlHumansPct).toBe(1.6)

    const c2pa = aggregateC2paProducts([
      {
        applicant: 'Google LLC',
        status: 'conformant',
        product: { productType: 'generatorProduct', assurance: { maxAssuranceLevel: 2 } },
        dates: { conformance: '2025-07-01' }
      },
      {
        applicant: 'Acme Corp',
        status: 'conformant',
        product: { productType: 'generatorProduct', assurance: { maxAssuranceLevel: 1 } },
        dates: { conformance: '2026-10-15' }
      },
      {
        applicant: 'Verify Inc',
        status: 'conformant',
        product: { productType: 'validatorProduct' },
        dates: { conformance: '2026-11-01' }
      },
      {
        applicant: 'Old Co',
        status: 'revoked_eol',
        product: { productType: 'generatorProduct', assurance: { maxAssuranceLevel: 1 } },
        dates: { conformance: '2025-08-01' }
      }
    ])
    expect(c2pa.activeConformant).toBe(3)
    expect(c2pa.revokedOrEol).toBe(1)
    expect(c2pa.activeGenerators).toBe(2)
    expect(c2pa.activeValidators).toBe(1)
    expect(c2pa.activeLevel2HardwareGenerators).toBe(1)
    expect(c2pa.level2ShareOfGeneratorsPct).toBe(50)
    expect(c2pa.quarterlyNew).toEqual([
      { quarter: '2025-Q3', added: 1, cumulative: 1 },
      { quarter: '2026-Q4', added: 2, cumulative: 3 }
    ])
  })

  test('ingests Cloudflare 2026 JSONs, Imperva 2018-2025, C2PA, optional Bearer token isolation, and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-cf-test-'))
    try {
      seedTmpWorkspace(tmpRoot)
      const capturedAuthHeaders: string[] = []

      const mockFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.endsWith('/bot-share.json')) {
          return Response.json({ start: '2026-12-03T18:00:00Z', end: '2026-12-10T18:00:00Z', bot: 59.75, human: 40.25 })
        }
        if (url.endsWith('/traffic.WW.json')) {
          return Response.json({
            requests: { time: [1767225600], humans: [0.65], bots: [0.35] },
            growth: { humans: [27.92], bots: [93.84] },
            requests_html: { time: [1767225600], humans: [0.48], bots: [0.52] },
            growth_html: { humans: [2.57], bots: [44.59] }
          })
        }
        if (url.endsWith('/bots-categories-monthly-evolution.json')) {
          return Response.json([
            {
              category: 'Training',
              rank: 2,
              'total-share': 21.18,
              months: [
                { month: '2026-01', 'monthly-share': 20.4 },
                { month: '2026-11', 'monthly-share': 17.52 }
              ]
            },
            {
              category: 'Search',
              rank: 1,
              'total-share': 11.86,
              months: [
                { month: '2026-01', 'monthly-share': 6.11 },
                { month: '2026-11', 'monthly-share': 18.54 }
              ]
            }
          ])
        }
        if (url.endsWith('/bots-agents-monthly-evolution.json')) {
          return Response.json([
            {
              operator: 'Claude',
              rank: 1,
              'total-share': 20.0,
              months: [
                { month: '2026-01', 'monthly-share': 1.31 },
                { month: '2026-11', 'monthly-share': 59.74 }
              ]
            }
          ])
        }
        if (url.endsWith('/bots-providers-monthly-evolution.json')) {
          return Response.json([
            {
              operator: 'Google',
              rank: 1,
              'total-share': 29.85,
              months: [
                { month: '2026-01', 'monthly-share': 36.83 },
                { month: '2026-11', 'monthly-share': 26.14 }
              ]
            }
          ])
        }
        if (url.endsWith('/agent-readiness-by-industry.json')) {
          return Response.json({
            cards: [
              {
                name: 'Content signals',
                series: [
                  {
                    industry: 'All sites',
                    data: [
                      { time: '2026-04-06', value: 3.984 },
                      { time: '2026-11-30', value: 9.562 }
                    ]
                  }
                ]
              }
            ]
          })
        }
        if (url.endsWith('/conforming-products-list.json')) {
          return Response.json([
            {
              applicant: 'Google LLC',
              status: 'conformant',
              product: { productType: 'generatorProduct', assurance: { maxAssuranceLevel: 2 } },
              dates: { conformance: '2026-10-01' }
            }
          ])
        }
        if (url.endsWith('/C2PA-TRUST-LIST.pem')) {
          return new Response(
            '-----BEGIN CERTIFICATE-----\nAAA\n-----END CERTIFICATE-----\n-----BEGIN CERTIFICATE-----\nBBB\n-----END CERTIFICATE-----\n'
          )
        }
        if (url.includes('/radar/http/summary/bot_class')) {
          if (init?.headers && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
            capturedAuthHeaders.push(String((init.headers as Record<string, string>).Authorization ?? ''))
          }
          return Response.json({ result: { summary_0: { bot: '36.4' } } })
        }
        return new Response('Not found', { status: 404 })
      }

      const adapter = createCloudflareRadarAdapter()
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T20:55:00Z'),
        sleepFn: async () => {},
        env: { CLOUDFLARE_RADAR_TOKEN: 'cf-secret-never-in-url' }
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)
      expect(capturedAuthHeaders).toEqual(['Bearer cf-secret-never-in-url'])
      for (const art of res.staged.manifest.cacheArtifacts) {
        expect(art.url).not.toContain('cf-secret')
      }

      const srcRows = res.staged.tableDiffs.find((d) => d.table === 'sources')?.added ?? []
      const socRows = (res.staged.tableDiffs.find((d) => d.table === 'sociology_indicators')?.added ??
        []) as readonly SociologyIndicator[]
      expect(srcRows).toHaveLength(3)
      for (const s of srcRows) expect(PrimarySourceSchema.safeParse(s).success).toBe(true)
      for (const r of socRows) expect(SociologyIndicatorSchema.safeParse(r).success).toBe(true)

      expect(socRows.find((r) => r.record_id === 'soc-cf-html-bot-share-2026-12')?.value).toBe(59.75)
      expect(socRows.find((r) => r.record_id === 'soc-imperva-automated-share-2025')?.value).toBe(53)
      expect(socRows.find((r) => r.record_id === 'soc-imperva-bad-bot-share-2025')?.value).toBe(40)
      expect(socRows.find((r) => r.record_id === 'soc-c2pa-trust-list-cas-2026-12')?.value).toBe(2)

      const merged = mergeStagedRun(tmpRoot, res.runId, { apply: true })
      expect(merged.ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'offline',
        nowFn: () => new Date('2026-12-26T12:00:00Z'),
        sleepFn: async () => {},
        env: { CLOUDFLARE_RADAR_TOKEN: 'cf-secret-never-in-url' },
        fetchFn: async () => {
          throw new Error('Offline replay must never perform network fetches')
        }
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const t of replay.staged.manifest.tables) {
        expect(t.added).toBe(0)
        expect(t.updated).toBe(0)
        expect(t.conflicts).toBe(0)
      }
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
