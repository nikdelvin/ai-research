import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import { computePhase5SourceIds } from '../src/adapters/phase5-cards.ts'
import { computePhase6SourceIds } from '../src/adapters/phase6-cards.ts'
import { computePhase7SourceIds } from '../src/adapters/phase7-cards.ts'
import { computePhase8SourceIds } from '../src/adapters/phase8-cards.ts'
import { computePhase9SourceIds } from '../src/adapters/phase9-cards.ts'
import { computePhase10SourceIds } from '../src/adapters/phase10-cards.ts'
import {
  buildCachedOpenAlexIndex,
  computePhase11CardsTargetIds,
  computePhase11SourceIds,
  PHASE11_LICENSE_OVERRIDES,
  PHASE11_VERBATIM_OPEN_CARD_URLS,
  renderPhase11DigestMarkdown,
  resolveCachedOpenAlexWorkBySha
} from '../src/adapters/phase11-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from '../src/adapters/ring1b-cards.ts'
import { preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase11-cards adapter helpers, boundaries, cached velocity repair & staging preservation', () => {
  test('PHASE11_VERBATIM_OPEN_CARD_URLS is empty and PHASE11_LICENSE_OVERRIDES pins lockstep FSL fix', () => {
    expect(Object.keys(PHASE11_VERBATIM_OPEN_CARD_URLS)).toEqual([])
    expect(PHASE11_LICENSE_OVERRIDES).toEqual({
      'src-p1105-fsl-template': 'All-Rights-Reserved'
    })
  })

  test('computePhase11SourceIds and computePhase11CardsTargetIds both cover 594 sources strictly disjoint from Phases 3-10', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const p8 = computePhase8SourceIds(REPO_ROOT)
    const p9 = computePhase9SourceIds(REPO_ROOT)
    const p10 = computePhase10SourceIds(REPO_ROOT)
    const p11 = computePhase11SourceIds(REPO_ROOT)
    const targets = computePhase11CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(p7.size).toBe(109)
    expect(p8.size).toBe(219)
    expect(p9.size).toBe(319)
    expect(p10.size).toBe(651)
    expect(p11.size).toBe(594)
    expect(targets.size).toBe(594)

    for (const sid of [
      'src-p1105-fsl-template',
      'src-p1103-oa-w2015355316',
      'src-p1103-oa-w2134262660',
      'src-p1103-oa-w2626931015',
      'src-p1103-oa-w2744045543',
      'src-p1103-oa-w2888230425',
      'src-p1109-ca-ab1921-bill',
      'src-p1109-mc-14145-vscode-2030',
      'src-p1109-mc-47028-agent-pi-breach',
      'src-p1109-mc-20039-adobe-figma-2024',
      'src-p1109-mc-38867-openai-15m-biz'
    ]) {
      expect(p11.has(sid)).toBe(true)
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
      expect(p10.has(tid)).toBe(false)
    }
  })

  test('resolveCachedOpenAlexWorkBySha deterministically computes all 5 src-p1103-oa-* citation velocities from cached JSONs', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const sources = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line) as PrimarySource)
    const byId = new Map(sources.map((s) => [s.source_id, s]))
    const oaIndex = buildCachedOpenAlexIndex(REPO_ROOT)

    const expected: readonly [string, number][] = [
      ['src-p1103-oa-w2015355316', 11.5],
      ['src-p1103-oa-w2134262660', 6.5],
      ['src-p1103-oa-w2626931015', 14],
      ['src-p1103-oa-w2744045543', 8],
      ['src-p1103-oa-w2888230425', 102]
    ]

    for (const [sid, expectedVel] of expected) {
      const src = byId.get(sid)
      expect(src).toBeDefined()
      expect(typeof src?.content_sha256).toBe('string')
      const work = resolveCachedOpenAlexWorkBySha(REPO_ROOT, src?.content_sha256 ?? '', oaIndex)
      expect(work).not.toBeNull()
      expect(computeVelocityFromOpenAlex(work ?? {})).toBe(expectedVel)
    }
  })

  test('preserveCanonicalSourceEnrichments guards all 4 Phase 11 replay branches', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p11-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p1105-fsl-template',
          source_kind: 'policy_doc',
          title: 'Functional Source License Version 1.1, ALv2 Future License Template (FSL-1.1-ALv2)',
          authors_or_org: 'Functional Software, Inc. (Sentry)',
          published_at: '2024-02-01',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://fsl.software/FSL-1.1-ALv2.template.md',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: 'a1b2c3d4'.repeat(8),
          local_path: 'content/sources/digests/p1105-fsl-template.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p1103-oa-w2015355316',
          source_kind: 'paper',
          title: 'OpenAlex Work W2015355316',
          authors_or_org: 'Example Author',
          published_at: '2014-01-01',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://doi.org/10.1000/p1103-test',
          wayback_url: 'https://openalex.org/W2015355316',
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: 'b1c2d3e4'.repeat(8),
          local_path: 'content/sources/digests/p1103-oa-w2015355316.md',
          citation_count: 162,
          citation_velocity_per_yr: 11.5
        },
        {
          source_id: 'src-p1109-mc-38867-openai-15m-biz',
          source_kind: 'dataset',
          title: 'Metaculus 38867',
          authors_or_org: 'Metaculus',
          published_at: '2025-07-01',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.metaculus.com/questions/38867/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: 'c1d2e3f4'.repeat(8),
          local_path: 'content/sources/digests/p1109-mc-38867-openai-15m-biz.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p1109-mc-14145-vscode-2030',
          source_kind: 'dataset',
          title: 'Metaculus 14145',
          authors_or_org: 'Metaculus',
          published_at: '2023-01-01',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.metaculus.com/questions/14145/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: 'content/sources/digests/p1109-mc-14145-vscode-2030.md',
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
        // Branch 1: metadata_only + null local_path + fallback license -> preserves digest, SHA & All-Rights-Reserved
        {
          ...canonical[0],
          storage_mode: 'metadata_only',
          local_path: null,
          license_spdx: 'All-Rights-Reserved-Metadata-Only'
        },
        // Branch 2: metadata_only + null local_path + null velocity -> preserves digest, SHA, count=162 & vel=11.5
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          citation_velocity_per_yr: null
        },
        // Branch 3: pre-W2 structured_digest_only + null local_path (staging.ts:321 branch) -> preserves digest & SHA
        {
          ...canonical[2],
          storage_mode: 'structured_digest_only',
          local_path: null
        },
        // Branch 4: honest null-SHA WAF-403 Metaculus digest -> preserves digest & content_sha256: null
        {
          ...canonical[3],
          storage_mode: 'structured_digest_only',
          local_path: null,
          content_sha256: null
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]

      expect(preserved[0]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[0]?.local_path).toBe('content/sources/digests/p1105-fsl-template.md')
      expect(preserved[0]?.content_sha256).toBe('a1b2c3d4'.repeat(8))
      expect(preserved[0]?.license_spdx).toBe('All-Rights-Reserved')

      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p1103-oa-w2015355316.md')
      expect(preserved[1]?.content_sha256).toBe('b1c2d3e4'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(162)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(11.5)

      expect(preserved[2]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[2]?.local_path).toBe('content/sources/digests/p1109-mc-38867-openai-15m-biz.md')
      expect(preserved[2]?.content_sha256).toBe('c1d2e3f4'.repeat(8))

      expect(preserved[3]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[3]?.local_path).toBe('content/sources/digests/p1109-mc-14145-vscode-2030.md')
      expect(preserved[3]?.content_sha256).toBeNull()
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase11DigestMarkdown renders all 8 Ring 2D tables cleanly with >=200B, Paper XII heading, zero stale labels, and zero template corruption', () => {
    const md = renderPhase11DigestMarkdown({
      source: {
        source_id: 'src-p1105-fsl-template',
        source_kind: 'policy_doc',
        title: 'All-8 Phase 11 Table Formatter Regression Fixture',
        authors_or_org: 'Functional Software, Inc. (Sentry)',
        published_at: '2024-02-01',
        captured_at: '2026-12-30T00:00:00Z',
        canonical_url: 'https://fsl.software/FSL-1.1-ALv2.template.md',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: 'a1b2c3d4'.repeat(8),
        local_path: 'content/sources/digests/p1105-fsl-template.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote:
        'Verified against cached raw Markdown SHA-256; license corrected from Apache-2.0 to All-Rights-Reserved.',
      refs: {
        saas_market_panel: [
          {
            snapshot_id: 'saas-sec-adobe-2025',
            ticker_or_cohort: 'ADBE',
            period: '2025',
            period_kind: 'fiscal_year',
            segment: 'public_saas_bellwether',
            era_class: 'ai_era',
            pricing_model_type: 'hybrid_seat_plus_usage'
          }
        ],
        post_ai_archetypes: [
          {
            id: 'arch-local-first-sovereign-owned',
            name: 'Local-First Sovereign-Owned Software',
            archetype_class: 'sovereign_local_first',
            target_horizon_window: '2026-2031',
            is_negative_control: false
          }
        ],
        software_supply_series: [
          {
            record_id: 'sup-p1103-yc-2026',
            registry_source: 'yc_oss',
            segment: 'micro_saas_wrapper',
            period: '2026',
            metric_name: 'yc_cohort_companies_count',
            value: 450,
            unit: 'companies'
          }
        ],
        forecasts: [
          {
            forecast_id: 'fc-p1109-test',
            forecaster_type: 'ai_research_preregistered',
            horizon_bucket: '2027_2030',
            probability_0_to_1: 0.62,
            outcome_resolved: null,
            question_text: 'Synthetic Ring 2D forecast test question?'
          }
        ],
        milestones: [
          {
            date: '2024-02-01',
            event_id: 'ms-p1105-fsl',
            title: 'Functional Source License 1.1 Published'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p1105-test',
            step_id: 'P11.05',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            title: 'Synthetic Ring 2D finding'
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
            empirical_status: 'partially_observed',
            name: 'SaaS Seat Compression & Agent Outcome Shift'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase11-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('`Ring 2D`')
    expect(md).toContain('**Total Linked Rows**: `8`')
    expect(md).toContain('### Public & Private SaaS Financial Panel (`saas_market_panel`)')
    expect(md).toContain('### Post-AI Product & Business-Model Archetypes (`post_ai_archetypes`)')
    expect(md).toContain('### Software Ecosystem & AI Micro-SaaS Supply Series (`software_supply_series`)')
    expect(md).toContain('### Pre-Registered Software & SaaS Evolution Forecasts (`forecasts`)')
    expect(md).toContain('### Timeline Milestones (`milestones`)')
    expect(md).toContain('### Paper XII Synthesis Findings (`synthesis_findings`)')
    expect(md).toContain('### Structural Progress Blockers (`blockers`)')
    expect(md).toContain('### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)')
    expect(md).not.toContain('Paper VIII')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })
})
