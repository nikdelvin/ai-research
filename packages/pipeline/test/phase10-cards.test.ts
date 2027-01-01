import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import { computePhase5SourceIds } from '../src/adapters/phase5-cards.ts'
import { computePhase6SourceIds } from '../src/adapters/phase6-cards.ts'
import { computePhase7SourceIds } from '../src/adapters/phase7-cards.ts'
import { computePhase8SourceIds } from '../src/adapters/phase8-cards.ts'
import { computePhase9SourceIds } from '../src/adapters/phase9-cards.ts'
import {
  computePhase10CardsTargetIds,
  computePhase10SourceIds,
  PHASE10_LICENSE_OVERRIDES,
  PHASE10_VERBATIM_OPEN_CARD_URLS,
  renderPhase10DigestMarkdown
} from '../src/adapters/phase10-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase10-cards adapter helpers, boundaries & staging preservation', () => {
  test('PHASE10_VERBATIM_OPEN_CARD_URLS pins 4 OSI GitHub READMEs and PHASE10_LICENSE_OVERRIDES pins 2 lockstep R4 D2 / R5 D1 fixes', () => {
    expect(Object.keys(PHASE10_VERBATIM_OPEN_CARD_URLS).sort()).toEqual([
      'src-p1003-adobe-brackets-eol',
      'src-p1005-llamacpp-github',
      'src-p1005-ollama-github',
      'src-p1005-rethinkdb-github'
    ])
    expect(PHASE10_LICENSE_OVERRIDES).toEqual({
      'src-p1005-valkey-lf-press': 'All-Rights-Reserved',
      'src-p1005-veracrypt-github': 'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'
    })
  })

  test('computePhase10SourceIds and computePhase10CardsTargetIds both cover 651 sources strictly disjoint from Phases 3-9', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const p8 = computePhase8SourceIds(REPO_ROOT)
    const p9 = computePhase9SourceIds(REPO_ROOT)
    const p10 = computePhase10SourceIds(REPO_ROOT)
    const targets = computePhase10CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(p7.size).toBe(109)
    expect(p8.size).toBe(219)
    expect(p9.size).toBe(319)
    expect(p10.size).toBe(651)
    expect(targets.size).toBe(651)

    for (const sid of [
      'src-p1003-adobe-brackets-eol',
      'src-p1004-galactica-arxiv-2022',
      'src-p1005-ollama-github',
      'src-p1005-llamacpp-github',
      'src-p1005-rethinkdb-github',
      'src-p1005-valkey-lf-press',
      'src-p1005-veracrypt-github',
      'src-p1008-doc-conway-1968-committees',
      'src-p1008-pdf-royce-1970-waterfall'
    ]) {
      expect(p10.has(sid)).toBe(true)
      expect(targets.has(sid)).toBe(true)
    }

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
      expect(p5.has(tid)).toBe(false)
      expect(p6.has(tid)).toBe(false)
      expect(p7.has(tid)).toBe(false)
      expect(p8.has(tid)).toBe(false)
      expect(p9.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments guards all 3 Phase 10 replay branches (open-card README SHA, OpenAlex citation, license-corrected digest)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p10-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p1005-ollama-github',
          source_kind: 'dataset',
          title: 'Ollama — Local LLM Runner (GitHub Repository)',
          authors_or_org: 'Ollama',
          published_at: '2023-07-18',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://github.com/ollama/ollama',
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: 'a1b2c3d4'.repeat(8),
          local_path: 'content/sources/open-cards/p1005-ollama-github.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p1004-galactica-arxiv-2022',
          source_kind: 'paper',
          title: 'Galactica: A Large Language Model for Science (arXiv:2211.09085)',
          authors_or_org: 'Ross Taylor et al. (Meta AI)',
          published_at: '2022-11-16',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://arxiv.org/abs/2211.09085',
          wayback_url: null,
          license_spdx: 'CC-BY-SA-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/digests/p1004-galactica-arxiv-2022.md',
          citation_count: 1577,
          citation_velocity_per_yr: 394.3
        },
        {
          source_id: 'src-p1005-valkey-lf-press',
          source_kind: 'lab_blog',
          title: 'Linux Foundation Launches Open-Source Valkey Community (Redis Fork)',
          authors_or_org: 'The Linux Foundation',
          published_at: '2024-03-28',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://www.linuxfoundation.org/press/linux-foundation-launches-open-source-valkey-community',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: '9f8e7d6c'.repeat(8),
          local_path: 'content/sources/digests/p1005-valkey-lf-press.md',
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
        // Branch 1: metadata_only + null local_path + GitHub HTML SHA -> preserves open-card & README disk SHA
        {
          ...canonical[0],
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: 'f0e1d2c3'.repeat(8)
        },
        // Branch 2: metadata_only + null local_path + null citations -> preserves digest, .cache/raw/ SHA & OpenAlex counts
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        // Branch 3: metadata_only + null local_path + fallback license -> preserves digest, .cache/raw/ SHA & corrected license
        {
          ...canonical[2],
          storage_mode: 'metadata_only',
          local_path: null,
          license_spdx: 'All-Rights-Reserved-Metadata-Only'
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/p1005-ollama-github.md')
      expect(preserved[0]?.content_sha256).toBe('a1b2c3d4'.repeat(8))

      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p1004-galactica-arxiv-2022.md')
      expect(preserved[1]?.content_sha256).toBe('1a2b3c4d'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(1577)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(394.3)

      expect(preserved[2]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[2]?.local_path).toBe('content/sources/digests/p1005-valkey-lf-press.md')
      expect(preserved[2]?.content_sha256).toBe('9f8e7d6c'.repeat(8))
      expect(preserved[2]?.license_spdx).toBe('All-Rights-Reserved')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase10DigestMarkdown renders all 7 Ring 2C tables cleanly with >=200B, Paper XII heading, zero stale labels, and zero template corruption', () => {
    const md = renderPhase10DigestMarkdown({
      source: {
        source_id: 'src-p1005-valkey-lf-press',
        source_kind: 'lab_blog',
        title: 'All-7 Phase 10 Table Formatter Regression Fixture',
        authors_or_org: 'Primary Public Authority',
        published_at: '2024-03-28',
        captured_at: '2026-12-30T00:00:00Z',
        canonical_url: 'https://www.linuxfoundation.org/press/linux-foundation-launches-open-source-valkey-community',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: '9f8e7d6c'.repeat(8),
        local_path: 'content/sources/digests/p1005-valkey-lf-press.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote: 'Verified against cached raw HTML SHA-256.',
      refs: {
        software_supply_series: [
          {
            record_id: 'sup-steam-2025',
            registry_source: 'steam',
            segment: 'games_drm_storefronts',
            period: '2025',
            metric_name: 'annual_new_releases',
            value: 18940,
            unit: 'releases'
          }
        ],
        software_product_cohort: [
          {
            product_id: 'valkey-db',
            name: 'Valkey',
            segment: 'oss_local_first',
            release_year: 2024,
            lifecycle_status: 'active',
            ownership_revocability_tier: 'offline_perpetual'
          }
        ],
        policy_social_events: [
          {
            event_id: 'pse-p1007-ca-ab2426',
            date: '2024-09-24',
            jurisdiction: 'California, US',
            docket_or_statute_id: 'AB 2426',
            legal_posture: 'statutory_rule_or_guidance',
            summary:
              'Requires disclosure when digital storefront transactions convey revocable licenses rather than ownership.'
          }
        ],
        milestones: [
          {
            date: '2024-03-28',
            event_id: 'ms-2024-03-valkey-fork',
            title: 'Linux Foundation Launches Valkey Community Fork of Redis'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p10-test',
            step_id: 'P10.05',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            title: 'Synthetic Ring 2C finding'
          }
        ],
        blockers: [
          {
            id: 'blk/capex-depreciation-patience',
            ring: '2',
            name: 'CapEx Depreciation & Investor Patience'
          }
        ],
        cross_ring_mechanisms: [
          {
            id: 'mech-saas-seat-compression-and-agent-outcome-shift',
            empirical_status: 'hypothesized',
            name: 'SaaS Seat Compression & Agent Outcome Shift'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase10-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('`Ring 2C`')
    expect(md).toContain('**Total Linked Rows**: `7`')
    expect(md).toContain('### Software Ecosystem & Release Supply Series (`software_supply_series`)')
    expect(md).toContain('### Longitudinal Software Product Cohort (`software_product_cohort`)')
    expect(md).toContain('### Digital Ownership & Consumer Law Events (`policy_social_events`)')
    expect(md).toContain('### Timeline Milestones (`milestones`)')
    expect(md).toContain('### Paper XII Synthesis Findings (`synthesis_findings`)')
    expect(md).toContain('### Structural Progress Blockers (`blockers`)')
    expect(md).toContain('### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)')
    expect(md).not.toContain('Paper VIII')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })
})
