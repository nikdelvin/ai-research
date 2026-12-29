import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import { computePhase5SourceIds } from '../src/adapters/phase5-cards.ts'
import {
  computePhase6CardsTargetIds,
  computePhase6SourceIds,
  PHASE6_EXPLICIT_OPENALEX_LOOKUPS,
  PHASE6_LICENSE_NORMALIZATIONS,
  PHASE6_VERBATIM_OPEN_CARD_URLS,
  renderPhase6DigestMarkdown
} from '../src/adapters/phase6-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase6-cards adapter helpers, boundaries & staging preservation', () => {
  test('both PHASE6_VERBATIM_OPEN_CARD_URLS target raw HTTPS .md files with permissive SPDX licenses and exclude HTML blob license pages', () => {
    expect(Object.keys(PHASE6_VERBATIM_OPEN_CARD_URLS).length).toBe(2)
    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }

    for (const [sid, url] of Object.entries(PHASE6_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
      const src = sourcesById.get(sid)
      expect(src).toBeDefined()
      expect(isPermissiveSnapshotLicense(src?.license_spdx ?? '')).toBe(true)
    }

    expect(Object.hasOwn(PHASE6_VERBATIM_OPEN_CARD_URLS, 'src-p606-github-deepseek-r1-mit-license')).toBe(false)
    expect(Object.keys(PHASE6_EXPLICIT_OPENALEX_LOOKUPS).sort()).toEqual([
      'src-p604-neurips-2012-alexnet',
      'src-p605-khan-amazon-paradox-2017'
    ])
  })

  test('PHASE6_LICENSE_NORMALIZATIONS covers all 36 canonical rows with valid permissive or arXiv non-exclusive SPDX values', () => {
    const entries = Object.entries(PHASE6_LICENSE_NORMALIZATIONS)
    expect(entries.length).toBe(36)

    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }

    for (const [sid, normalized] of entries) {
      expect(sourcesById.has(sid), `missing canonical source ${sid}`).toBe(true)
      expect(
        isPermissiveSnapshotLicense(normalized) || normalized === 'arXiv-Non-Exclusive-Distribution',
        `invalid normalized SPDX ${sid} -> ${normalized}`
      ).toBe(true)
    }
  })

  test('computePhase6SourceIds covers 326 sources and computePhase6CardsTargetIds covers 290 targets strictly disjoint from Phases 3-5', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const targets = computePhase6CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(targets.size).toBe(290)

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
      expect(p5.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments preserves full_markdown_snapshot, structured_digest_only, and OpenAlex citation enrichments on replay', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p6-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p6w1-github-openpi',
          source_kind: 'model_card',
          title: 'Physical Intelligence openpi README',
          authors_or_org: 'Physical Intelligence',
          published_at: '2025-01-31',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/open-cards/p6w1-github-openpi.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p601-arxiv-1409-3215-seq2seq',
          source_kind: 'paper',
          title: 'Sequence to Sequence Learning with Neural Networks',
          authors_or_org: 'Sutskever, Vinyals, Le',
          published_at: '2014-09-10',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://arxiv.org/abs/1409.3215',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'structured_digest_only',
          content_sha256: '2b3c4d5e'.repeat(8),
          local_path: 'content/sources/digests/p601-arxiv-1409-3215-seq2seq.md',
          citation_count: 28000,
          citation_velocity_per_yr: 2300.5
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
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: 'f0e1d2c3'.repeat(8)
        },
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/p6w1-github-openpi.md')
      expect(preserved[0]?.content_sha256).toBe('1a2b3c4d'.repeat(8))
      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p601-arxiv-1409-3215-seq2seq.md')
      expect(preserved[1]?.content_sha256).toBe('2b3c4d5e'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(28000)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(2300.5)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('preserveCanonicalSourceEnrichments preserves non-fallback license_spdx on ARR fallback or snapshot downgrade while honoring explicit license updates', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p6-cards-license-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p6w1-github-openpi',
          source_kind: 'model_card',
          title: 'Physical Intelligence openpi README',
          authors_or_org: 'Physical Intelligence',
          published_at: '2025-01-31',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/open-cards/p6w1-github-openpi.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p605-congress-altman-2023',
          source_kind: 'policy_doc',
          title: 'Senate Oversight Testimony',
          authors_or_org: 'U.S. Congress',
          published_at: '2023-05-16',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://www.congress.gov/118/chrg/CHRG-118shrg52002/CHRG-118shrg52002.htm',
          wayback_url: null,
          license_spdx: 'CC-BY-SA-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: '3c4d5e6f'.repeat(8),
          local_path: 'content/sources/digests/p605-congress-altman-2023.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-explicit-relicense',
          source_kind: 'model_card',
          title: 'Relicensed Open Model Card',
          authors_or_org: 'Example Org',
          published_at: '2026-01-01',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://example.org/models/relicensed',
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '4d5e6f70'.repeat(8),
          local_path: 'content/sources/open-cards/relicensed.md',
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
          storage_mode: 'metadata_only',
          local_path: null,
          license_spdx: 'All-Rights-Reserved-Metadata-Only'
        },
        {
          ...canonical[0],
          storage_mode: 'full_markdown_snapshot',
          license_spdx: 'arXiv-Non-Exclusive-Distribution'
        },
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          license_spdx: 'All-Rights-Reserved-Metadata-Only'
        },
        {
          ...canonical[2],
          storage_mode: 'full_markdown_snapshot',
          license_spdx: 'Apache-2.0'
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/p6w1-github-openpi.md')
      expect(preserved[0]?.license_spdx).toBe('Apache-2.0')
      expect(preserved[1]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[1]?.license_spdx).toBe('Apache-2.0')
      expect(preserved[2]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[2]?.license_spdx).toBe('CC-BY-SA-4.0')
      expect(preserved[3]?.license_spdx).toBe('Apache-2.0')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('preserveCanonicalSourceEnrichments blocks synthetic JSON and repeated-char SHAs on digests and honest nulls while allowing legitimate refresh SHAs (R4 D2)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p6-cards-sha-guard-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const realSha = '1234567890abcdef'.repeat(4)
      const refreshedSha = '9e8d7c6b'.repeat(8)
      const syntheticFor = (row: Record<string, unknown>): string =>
        createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')

      const realRow: PrimarySource = {
        source_id: 'src-digest-real-sha',
        source_kind: 'policy_doc',
        title: 'Digest With Real Byte SHA',
        authors_or_org: 'Fixture Agency',
        published_at: '2026-05-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://example.org/reports/real-sha-2026',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: realSha,
        local_path: 'content/sources/digests/real-sha.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const wafNullRow: PrimarySource = {
        source_id: 'src-digest-waf-null',
        source_kind: 'policy_doc',
        title: 'Digest With Honest WAF-403 Null SHA',
        authors_or_org: 'Fixture Agency',
        published_at: '2026-05-02',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://example.org/reports/waf-null-2026',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/waf-null.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const canonical: PrimarySource[] = [realRow, wafNullRow]
      writeFileSync(
        join(tmp, 'data/observations/sources.jsonl'),
        `${canonical.map((r) => JSON.stringify(r)).join('\n')}\n`,
        'utf-8'
      )

      const bareRootIncoming = {
        ...realRow,
        canonical_url: 'https://example.org/',
        storage_mode: 'metadata_only',
        local_path: null
      }
      const replayed = [
        // 1a. Synthetic JSON SHA computed against raw bare-root incoming item vs real byte SHA
        {
          ...bareRootIncoming,
          content_sha256: syntheticFor(bareRootIncoming)
        },
        // 1b. Synthetic JSON SHA computed against normalized dedicated-URL row vs real byte SHA
        {
          ...realRow,
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: syntheticFor(realRow)
        },
        // 2. Repeated-char placeholder SHA vs real byte SHA
        {
          ...realRow,
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: 'a'.repeat(64)
        },
        // 3a. Synthetic JSON SHA vs honest WAF-403 null SHA
        {
          ...wafNullRow,
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: syntheticFor(wafNullRow)
        },
        // 3b. Repeated-char placeholder SHA vs honest WAF-403 null SHA
        {
          ...wafNullRow,
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: '0'.repeat(64)
        },
        // 4. Legitimate non-synthetic --refresh byte-SHA update on structured_digest_only
        {
          ...realRow,
          storage_mode: 'structured_digest_only',
          local_path: 'content/sources/digests/real-sha.md',
          content_sha256: refreshedSha
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.content_sha256).toBe(realSha)
      expect(preserved[0]?.canonical_url).toBe('https://example.org/reports/real-sha-2026')
      expect(preserved[1]?.content_sha256).toBe(realSha)
      expect(preserved[2]?.content_sha256).toBe(realSha)
      expect(preserved[3]?.content_sha256).toBeNull()
      expect(preserved[4]?.content_sha256).toBeNull()
      expect(preserved[5]?.content_sha256).toBe(refreshedSha)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase6DigestMarkdown renders all 7 tables cleanly with >=200B, honest null SHA, zero Paper VIII, and zero template corruption', () => {
    const md = renderPhase6DigestMarkdown({
      source: {
        source_id: 'src-test-p6-all7',
        source_kind: 'policy_doc',
        title: 'All-7 Phase 6 Table Formatter Regression Fixture',
        authors_or_org: 'Fixture Commission',
        published_at: '2026-06-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://example.org/reports/p6-all7-2026',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/test-p6-all7.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote:
        'Public-record documentary reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).',
      refs: {
        key_figures: [
          {
            id: 'geoffrey-hinton',
            primary_org_id: 'university-of-toronto',
            cohorts: ['foundational_scientist'],
            full_name: 'Geoffrey Hinton'
          }
        ],
        figure_relationships: [
          {
            edge_id: 'rel-p6-test',
            source_figure_id: 'geoffrey-hinton',
            target_figure_id: 'ilya-sutskever',
            relation_type: 'mentor_protege',
            tension_or_alliance: 'alliance',
            start_year: 2008,
            end_year: null,
            summary: 'Doctoral supervision in deep learning.'
          }
        ],
        figure_stance_shifts: [
          {
            shift_id: 'shift-p6-test',
            figure_id: 'geoffrey-hinton',
            topic: 'safety_vs_speed',
            earlier_date: '2016-01-01',
            later_date: '2023-05-01',
            revealed_action_alignment: 'evolved_openly',
            catalyst_event: 'Public frontier-risk warning following Google departure.'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p6-test',
            step_id: 'P6.06',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            title: 'Synthetic Ring 3B finding'
          }
        ],
        milestones: [
          {
            date: '2018-03-27',
            event_id: 'ms-p6-test',
            title: 'ACM A.M. Turing Award 2018'
          }
        ],
        blockers: [
          {
            id: 'blk/capex-depreciation-patience',
            ring: '2',
            name: 'CapEx Depreciation Patience'
          }
        ],
        cross_ring_mechanisms: [
          {
            id: 'mech-founder-concentration-governance-drift',
            empirical_status: 'active',
            name: 'Founder Concentration & Governance Drift'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase6-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('**Total Linked Rows**: `7`')
    expect(md).toContain('`null` (live capture unavailable or WAF-gated; never bypassed)')
    expect(md).toContain('### Key Figures (`key_figures`)')
    expect(md).toContain(
      '`geoffrey-hinton` (`university-of-toronto`, cohorts: `foundational_scientist`): Geoffrey Hinton'
    )
    expect(md).toContain(
      '`rel-p6-test` (`geoffrey-hinton` -> `ilya-sutskever`, `mentor_protege`, `alliance`, `2008-present`)'
    )
    expect(md).toContain('### Paper X Synthesis Findings (`synthesis_findings`)')
    expect(md).not.toContain('Paper VIII')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })
})
