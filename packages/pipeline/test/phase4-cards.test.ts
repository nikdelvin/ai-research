import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import {
  computePhase4CardsTargetIds,
  computePhase4SourceIds,
  extractScholarlyLookupKey,
  PHASE4_CANONICAL_URL_UPGRADES,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_SKIP_LIVE_FETCH_IDS,
  PHASE4_VERBATIM_OPEN_CARD_URLS,
  renderPhase4DigestMarkdown
} from '../src/adapters/phase4-cards.ts'
import { computePhase3SourceIds, isChallengeHtml } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase4-cards adapter helpers & staging preservation', () => {
  test('all 9 PHASE4_CANONICAL_URL_UPGRADES resolve to dedicated non-root HTTPS paths', () => {
    expect(Object.keys(PHASE4_CANONICAL_URL_UPGRADES).length).toBe(9)
    for (const [sid, rawUrl] of Object.entries(PHASE4_CANONICAL_URL_UPGRADES)) {
      const parsed = new URL(rawUrl)
      expect(parsed.protocol).toBe('https:')
      expect(parsed.pathname).not.toBe('/')
      expect(parsed.pathname.length).toBeGreaterThan(2)
      expect(sid.startsWith('src-')).toBe(true)
    }
  })

  test('all 7 PHASE4_VERBATIM_OPEN_CARD_URLS target raw Markdown files with permissive SPDX licenses', () => {
    expect(Object.keys(PHASE4_VERBATIM_OPEN_CARD_URLS).length).toBe(7)
    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }
    for (const [sid, url] of Object.entries(PHASE4_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
      const src = sourcesById.get(sid)
      expect(src).toBeDefined()
      expect(isPermissiveSnapshotLicense(src?.license_spdx ?? '')).toBe(true)
    }
    expect(PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS.size).toBe(3)
    expect(PHASE4_SKIP_LIVE_FETCH_IDS.has('src-tesla-optimus-20k-week-2026')).toBe(true)
  })

  test('extractScholarlyLookupKey handles arXiv, percent-encoded DOIs without double-encoding, Crossref, and PubMed', () => {
    const arxivAbs = extractScholarlyLookupKey('https://arxiv.org/abs/2410.12944')
    expect(arxivAbs?.kind).toBe('arxiv')
    expect(arxivAbs?.id).toBe('2410.12944')
    expect(arxivAbs?.openAlexUrl).toContain('10.48550/arXiv.2410.12944')

    const arxivPdf = extractScholarlyLookupKey('https://arxiv.org/pdf/2502.10517v1.pdf')
    expect(arxivPdf?.kind).toBe('arxiv')
    expect(arxivPdf?.id).toBe('2502.10517')

    const arxivHtml = extractScholarlyLookupKey('https://arxiv.org/html/2404.13208v1')
    expect(arxivHtml?.kind).toBe('arxiv')
    expect(arxivHtml?.id).toBe('2404.13208')

    const crossrefDoi = extractScholarlyLookupKey(
      'https://api.crossref.org/works/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2'
    )
    expect(crossrefDoi?.kind).toBe('doi')
    expect(crossrefDoi?.id).toBe('10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2')
    expect(crossrefDoi?.openAlexUrl).not.toContain('%253C')
    expect(crossrefDoi?.fallbackFilterUrl).toContain('filter=doi:')

    const aeaDoi = extractScholarlyLookupKey('https://www.aeaweb.org/articles?id=10.1257/jep.4.2.67')
    expect(aeaDoi?.kind).toBe('doi')
    expect(aeaDoi?.id).toBe('10.1257/jep.4.2.67')

    const pubmed = extractScholarlyLookupKey(
      'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=41037625&retmode=xml'
    )
    expect(pubmed?.kind).toBe('pmid')
    expect(pubmed?.id).toBe('41037625')
    expect(pubmed?.openAlexUrl).toContain('/works/pmid:41037625')

    expect(extractScholarlyLookupKey('https://www.rand.org/pubs/research_reports/RRA2849-1.html')).toBeNull()
  })

  test('computePhase4SourceIds covers >=630 sources and computePhase4CardsTargetIds is strictly disjoint from Phase 3', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const targets = computePhase4CardsTargetIds(REPO_ROOT)
    expect(p4.size).toBeGreaterThanOrEqual(630)
    expect(targets.size).toBeGreaterThanOrEqual(640)
    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments preserves full_markdown_snapshot storage_mode and non-root canonical_url', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p4-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-paperbench-leaderboard-2026-12-24',
          source_kind: 'dataset',
          title: 'PaperBench',
          authors_or_org: 'OpenAI',
          published_at: '2025-04-01',
          captured_at: '2026-12-24T00:00:00Z',
          canonical_url: 'https://raw.githubusercontent.com/openai/frontier-evals/main/project/paperbench/README.md',
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: 'a1b2c3d4'.repeat(8),
          local_path: 'content/sources/open-cards/paperbench-leaderboard-2026-12-24.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-tbench-2-0-2026-12-24',
          source_kind: 'dataset',
          title: 'Terminal-Bench 2.0',
          authors_or_org: 'Harbor',
          published_at: '2025-11-01',
          captured_at: '2026-12-24T00:00:00Z',
          canonical_url: 'https://www.tbench.ai/leaderboard/terminal-bench/2.0',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: 'b1c2d3e4'.repeat(8),
          local_path: 'content/sources/digests/tbench-2-0-2026-12-24.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-digest-keep-sha-fixture',
          source_kind: 'policy_doc',
          title: 'Keep SHA Digest Fixture',
          authors_or_org: 'Fixture Org',
          published_at: '2026-01-01',
          captured_at: '2026-12-24T00:00:00Z',
          canonical_url: 'https://example.org/reports/keep-sha',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'structured_digest_only',
          content_sha256: 'c1d2e3f4'.repeat(8),
          local_path: 'content/sources/digests/keep-sha-fixture.md',
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]
      writeFileSync(
        join(tmp, 'data/observations/sources.jsonl'),
        `${canonical.map((r) => JSON.stringify(r)).join('\n')}\n`,
        'utf-8'
      )

      const replayed = [
        {
          ...canonical[0],
          storage_mode: 'structured_digest_only',
          local_path: null,
          content_sha256: 'f0e1d2c3'.repeat(8)
        },
        {
          ...canonical[1],
          canonical_url: 'https://www.tbench.ai/?version=2.0',
          local_path: null
        },
        {
          ...canonical[2],
          content_sha256: null
        }
      ]
      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/paperbench-leaderboard-2026-12-24.md')
      expect(preserved[0]?.content_sha256).toBe('a1b2c3d4'.repeat(8))
      expect(preserved[1]?.canonical_url).toBe('https://www.tbench.ai/leaderboard/terminal-bench/2.0')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/tbench-2-0-2026-12-24.md')
      expect(preserved[2]?.local_path).toBe('content/sources/digests/keep-sha-fixture.md')
      expect(preserved[2]?.content_sha256).toBe('c1d2e3f4'.repeat(8))
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase4DigestMarkdown emits >=200B, ownership marker, zero copyrighted prose notice, and accurate Total Linked Rows', () => {
    const md = renderPhase4DigestMarkdown({
      source: {
        source_id: 'src-test-digest',
        source_kind: 'policy_doc',
        title: 'Test Primary Policy Report',
        authors_or_org: 'Test Agency',
        published_at: '2026-03-01',
        captured_at: '2026-12-27T00:00:00Z',
        canonical_url: 'https://example.org/reports/test-2026',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/test-digest.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote: 'Public-record documentary reference (`content_sha256: null`).',
      refs: {
        synthesis_findings: [
          {
            finding_id: 'find-test-1',
            step_id: 'P4.10',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            title: 'Test verified empirical finding'
          }
        ],
        data_centers: [{ dc_id: 'dc-1' }, { dc_id: 'dc-2' }]
      }
    })
    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase4-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('**Total Linked Rows**: `3`')
    expect(md).toContain('synthesis_findings: `1`')
    expect(md).toContain('data_centers: `2`')
  })

  test('isChallengeHtml catches AWS WAF, Akamai bm-verify refresh, and Aliyun WAF challenge pages', () => {
    expect(isChallengeHtml('<script>window.awsWafCookieDomainList = []; window.gokuProps = {};</script>')).toBe(true)
    expect(isChallengeHtml('<meta http-equiv="refresh" content="5; URL=\'/pr?bm-verify=AAQAAAA\'">')).toBe(true)
    expect(isChallengeHtml('<meta name="aliyun_waf_aa" content="1adb65ab">')).toBe(true)
    expect(isChallengeHtml('<html><head><title>Generation of EUV radiation | TRUMPF</title></head></html>')).toBe(false)
  })
})
