import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import {
  computePhase3SourceIds,
  computeVelocityFromOpenAlex,
  isChallengeHtml,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  RING1B_CANONICAL_URL_UPGRADES,
  RING1B_VERBATIM_OPEN_CARD_URLS
} from '../src/adapters/ring1b-cards.ts'
import { preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('ring1b-cards adapter helpers & enrichment preservation', () => {
  test('all RING1B_CANONICAL_URL_UPGRADES resolve to dedicated non-root HTTPS paths', () => {
    expect(Object.keys(RING1B_CANONICAL_URL_UPGRADES).length).toBeGreaterThanOrEqual(10)
    for (const [sid, rawUrl] of Object.entries(RING1B_CANONICAL_URL_UPGRADES)) {
      const parsed = new URL(rawUrl)
      expect(parsed.protocol).toBe('https:')
      expect(parsed.pathname).not.toBe('/')
      expect(parsed.pathname.length).toBeGreaterThan(2)
      expect(sid.startsWith('src-')).toBe(true)
    }
  })

  test('all RING1B_VERBATIM_OPEN_CARD_URLS target raw Markdown documents', () => {
    expect(Object.keys(RING1B_VERBATIM_OPEN_CARD_URLS).length).toBeGreaterThanOrEqual(12)
    for (const url of Object.values(RING1B_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
    }
    expect(MULTI_FILE_ADAPTER_SOURCE_IDS.has('src-oclc-worldcat-stats-2026')).toBe(true)
  })

  test('isChallengeHtml flags Cloudflare/Anubis anti-bot pages without false positives on real docs', () => {
    expect(isChallengeHtml('<title>Just a moment...</title><div class="cf-browser-verification"></div>')).toBe(true)
    expect(isChallengeHtml("<h1>Making sure you're not a bot!</h1>")).toBe(true)
    expect(isChallengeHtml('<html><title>Access Denied</title></html>')).toBe(true)
    expect(
      isChallengeHtml('<html><head><title>Dolma: an Open Corpus of Three Trillion Tokens</title></head></html>')
    ).toBe(false)
  })

  test('computeVelocityFromOpenAlex averages latest 2 years and falls back cleanly when counts_by_year is empty', () => {
    expect(
      computeVelocityFromOpenAlex({
        cited_by_count: 1000,
        publication_year: 2024,
        counts_by_year: [
          { year: 2024, cited_by_count: 200 },
          { year: 2025, cited_by_count: 450 },
          { year: 2026, cited_by_count: 350 }
        ]
      })
    ).toBe(400)

    expect(
      computeVelocityFromOpenAlex({
        cited_by_count: 300,
        publication_year: 2023,
        counts_by_year: []
      })
    ).toBe(100)

    expect(computeVelocityFromOpenAlex({ cited_by_count: null })).toBeNull()
  })

  test('computePhase3SourceIds discovers >=110 Ring 1B PrimarySources in canonical repo', () => {
    const ids = computePhase3SourceIds(REPO_ROOT)
    expect(ids.size).toBeGreaterThanOrEqual(110)
    expect(ids.has('src-cloudflare-radar-yir-2026')).toBe(true)
    expect(ids.has('src-hf-dataset-redpajama-v1')).toBe(true)
    expect(ids.has('src-e3-bartz-v-anthropic-ndcal-2025-2026')).toBe(true)
    expect(ids.has('src-bis-fr-2022-21658-oct7-ac-sme')).toBe(false)
  })

  test('preserveCanonicalSourceEnrichments keeps local_path, verified SHA-256, and OpenAlex citations across upstream replays', () => {
    const replayed = [
      {
        source_id: 'src-cloudflare-radar-yir-2026',
        storage_mode: 'metadata_only',
        local_path: null,
        content_sha256: 'f0e1d2c3'.repeat(8),
        canonical_url: 'https://radar.cloudflare.com/year-in-review/2026',
        citation_count: null,
        citation_velocity_per_yr: null,
        wayback_url: null
      },
      {
        source_id: 'src-arxiv-2402-00159',
        storage_mode: 'metadata_only',
        local_path: null,
        content_sha256: null,
        canonical_url: 'https://arxiv.org/abs/2402.00159',
        citation_count: null,
        citation_velocity_per_yr: null,
        wayback_url: null
      }
    ]
    const preserved = preserveCanonicalSourceEnrichments(REPO_ROOT, replayed) as readonly Record<string, unknown>[]
    expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
    expect(preserved[0]?.local_path).toBe('content/sources/open-cards/cloudflare-radar-yir-2026.md')
    expect(preserved[0]?.content_sha256).not.toBe('f0e1d2c3'.repeat(8))
    expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
    expect(typeof preserved[1]?.citation_count).toBe('number')
    expect((preserved[1]?.citation_count as number) > 100).toBe(true)
  })
})
