import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isChallengeHtml } from '../src/adapters/ring1b-cards.ts'
import {
  computeRing2bClaimRows,
  extractFilingTimestamp,
  extractPageTitle,
  ROBOTICS_SPOF_SOURCE_SPECS,
  roboticsSpofClaimsAdapter
} from '../src/adapters/robotics-spof-claims.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildMockHtml = (spec: (typeof ROBOTICS_SPOF_SOURCE_SPECS)[number]): string => {
  const tokens = (spec.expectedTokens ?? []).join(' ')
  return `<!doctype html><html><head><title>${spec.title}</title><meta property="article:published_time" content="${spec.published_at}T12:00:00Z"></head><body><p>${tokens} ${spec.authors_or_org}</p></body></html>`
}

describe('robotics-spof-claims adapter helpers, claim invariants & offline replay', () => {
  test('extractFilingTimestamp, extractPageTitle, and isChallengeHtml behave deterministically', () => {
    const html =
      '<html><head><title>BotQ  —  Figure AI</title><meta property="article:published_time" content="2025-03-15T09:00:00Z"></head><body></body></html>'
    expect(extractPageTitle(html)).toBe('BotQ — Figure AI')
    expect(extractFilingTimestamp(html, '2026-01-01')).toBe('2025-03-15')

    const textDate = '<html><body>Published October 9, 2025 by Figure AI</body></html>'
    expect(extractFilingTimestamp(textDate, '2026-01-01')).toBe('2025-10-09')
    expect(extractFilingTimestamp('<html><body>no date</body></html>', '2025-05-01')).toBe('2025-05-01')
    expect(
      extractFilingTimestamp(
        '<html><head><meta property="article:published_time" content="2099-01-01"></head></html>',
        '2025-05-01'
      )
    ).toBe('2025-05-01')
    expect(extractPageTitle('<html><body>no title</body></html>')).toBeNull()
    expect(isChallengeHtml('<script>window.awsWafCookieDomainList = [];</script>')).toBe(true)
  })

  test('19 source specs have dedicated non-root HTTPS URLs and zero duplicate canonical_url vs canonical sources.jsonl', () => {
    expect(ROBOTICS_SPOF_SOURCE_SPECS.length).toBe(19)
    expect(new Set(ROBOTICS_SPOF_SOURCE_SPECS.map((s) => s.source_id)).size).toBe(19)
    expect(new Set(ROBOTICS_SPOF_SOURCE_SPECS.map((s) => s.canonical_url)).size).toBe(19)

    const existingSources = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line) as { source_id: string; canonical_url: string })
    const specIds = new Set(ROBOTICS_SPOF_SOURCE_SPECS.map((s) => s.source_id))
    const otherUrls = new Set(existingSources.filter((s) => !specIds.has(s.source_id)).map((s) => s.canonical_url))

    for (const spec of ROBOTICS_SPOF_SOURCE_SPECS) {
      const parsed = new URL(spec.canonical_url)
      expect(parsed.protocol).toBe('https:')
      expect(parsed.pathname).not.toBe('/')
      expect(otherUrls.has(spec.canonical_url)).toBe(false)
    }
  })

  test('9 Ring 2B claim rows obey append_only safety, hype_delta arithmetic, and symmetric positive controls', () => {
    const claims = computeRing2bClaimRows()
    expect(claims.length).toBe(9)
    expect(new Set(claims.map((c) => c.claim_id)).size).toBe(9)
    expect(claims.some((c) => c.claim_id === 'claim-tesla-optimus-20k-week')).toBe(false)

    const verifiedControls = claims.filter((c) => c.verification_status === 'verified')
    expect(verifiedControls.map((c) => c.issuer_org_id).sort()).toEqual(['agibot', 'unitree-robotics'])

    for (const c of claims) {
      expect(c.linked_model_id).toBeNull()
      expect(c.linked_benchmark_id).toBeNull()
      expect(c.audit_dimension).not.toBeNull()
      expect(c.metric_unit).toBe('units_per_year')
      expect(c.evidence_tier).not.toBeNull()
      expect(c.counter_evidence_summary?.length ?? 0).toBeGreaterThanOrEqual(10)
      expect(c.methodology_caveats?.length ?? 0).toBeGreaterThanOrEqual(1)
      if (
        typeof c.self_reported_value === 'number' &&
        typeof c.independent_value === 'number' &&
        typeof c.hype_delta === 'number'
      ) {
        expect(Math.abs(c.hype_delta - (c.self_reported_value - c.independent_value))).toBeLessThanOrEqual(0.05)
      }
      if (c.verification_status !== 'pending' && c.verification_status !== 'unverifiable') {
        expect(c.independent_source_id).not.toBeNull()
        expect(c.resolution_evaluated_at).not.toBeNull()
        expect((c.resolution_evaluated_at ?? '') >= c.published_at).toBe(true)
      }
    }

    const line1 = readFileSync(join(REPO_ROOT, 'data/audits/claim-audits.jsonl'), 'utf-8').split('\n')[0] ?? ''
    expect(JSON.parse(line1).claim_id).toBe('claim-tesla-optimus-20k-week')
    expect(JSON.parse(line1).verification_status).toBe('pending')
  })

  test('offline mock replay produces zero conflicts and zero schema errors across consecutive runs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p503-replay-'))
    const cacheDir = join(tmp, '.cache', 'raw')
    const stagingDir = join(tmp, 'staging')
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const byUrl = new Map(ROBOTICS_SPOF_SOURCE_SPECS.map((s) => [s.canonical_url, buildMockHtml(s)]))
      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const body = byUrl.get(url)
        if (!body) return new Response('not found', { status: 404 })
        return new Response(body, {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' }
        })
      }

      const first = await runAdapter(roboticsSpofClaimsAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'refresh',
        dryRun: true,
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-27T16:00:00Z'),
        sleepFn: async () => {}
      })
      expect(first.status).toBe('completed')
      if (first.status !== 'completed') return
      expect(first.staged.manifest.status).toBe('ready')
      for (const t of first.staged.manifest.tables) {
        expect(t.conflicts).toBe(0)
        expect(t.schemaErrors).toBe(0)
      }

      const second = await runAdapter(roboticsSpofClaimsAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'offline',
        dryRun: true,
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-27T16:00:00Z'),
        sleepFn: async () => {}
      })
      expect(second.status).toBe('completed')
      if (second.status !== 'completed') return
      expect(second.staged.manifest.status).toBe('ready')
      for (const t of second.staged.manifest.tables) {
        expect(t.conflicts).toBe(0)
        expect(t.schemaErrors).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
