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
import {
  computePhase9CardsTargetIds,
  computePhase9SourceIds,
  PHASE9_VERBATIM_OPEN_CARD_URLS,
  renderPhase9DigestMarkdown
} from '../src/adapters/phase9-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase9-cards adapter helpers, boundaries & staging preservation', () => {
  test('PHASE9_VERBATIM_OPEN_CARD_URLS is empty (0 native Markdown documents across 319 Ring 3D sources)', () => {
    expect(Object.keys(PHASE9_VERBATIM_OPEN_CARD_URLS)).toEqual([])
  })

  test('computePhase9SourceIds and computePhase9CardsTargetIds both cover 319 sources strictly disjoint from Phases 3-8', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const p8 = computePhase8SourceIds(REPO_ROOT)
    const p9 = computePhase9SourceIds(REPO_ROOT)
    const targets = computePhase9CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(p7.size).toBe(109)
    expect(p8.size).toBe(219)
    expect(p9.size).toBe(319)
    expect(targets.size).toBe(319)

    for (const sid of [
      'src-p901-schultz-1997',
      'src-p906-ca-sb53-2025',
      'src-p906-de-ag-openai-pbc-2025',
      'src-p906-mc-38597-us-gov-veto',
      'src-p906-eurlex-eu-ai-act-2024'
    ]) {
      expect(p9.has(sid)).toBe(true)
      expect(targets.has(sid)).toBe(true)
    }

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
      expect(p5.has(tid)).toBe(false)
      expect(p6.has(tid)).toBe(false)
      expect(p7.has(tid)).toBe(false)
      expect(p8.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments guards BOTH metadata_only -> structured_digest_only and structured_digest_only + null local_path replay branches', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p9-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p901-schultz-1997',
          source_kind: 'paper',
          title: 'A Neural Substrate of Prediction and Reward',
          authors_or_org: 'Wolfram Schultz, Peter Dayan, P. Read Montague (Science)',
          published_at: '1997-03-14',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://api.openalex.org/works/W2145339207',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/digests/p901-schultz-1997.md',
          citation_count: 18500,
          citation_velocity_per_yr: 625.4
        },
        {
          source_id: 'src-p906-ca-sb53-2025',
          source_kind: 'policy_doc',
          title: 'California SB 53 Transparency in Frontier Artificial Intelligence Act (2025)',
          authors_or_org: 'California State Legislature',
          published_at: '2025-09-29',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB53',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: 'content/sources/digests/p906-ca-sb53-2025.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p906-mc-38597-us-gov-veto',
          source_kind: 'dataset',
          title: 'Metaculus #38597: US Government Veto or Restriction on Frontier AI Deployment',
          authors_or_org: 'Metaculus Community Forecasters',
          published_at: '2025-06-01',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://www.metaculus.com/questions/38597/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: 'content/sources/digests/p906-mc-38597-us-gov-veto.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p906-mc-6728-oss-imo-gold',
          source_kind: 'dataset',
          title: 'Metaculus #6728: Open-Source AI Winning IMO Gold',
          authors_or_org: 'Metaculus Community Forecasters',
          published_at: '2021-03-10',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://www.metaculus.com/questions/6728/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: '9f8e7d6c'.repeat(8),
          local_path: 'content/sources/digests/p906-mc-6728-oss-imo-gold.md',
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
        // Branch 1 (paper): metadata_only + null local_path + null citations -> preserves digest, SHA & OpenAlex counts
        {
          ...canonical[0],
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        // Branch 1 (statutory WAF-403): metadata_only + null local_path + honest null SHA -> preserves digest & null SHA
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: null
        },
        // Branch 2 (Metaculus WAF-403): structured_digest_only + null local_path -> preserves digest & honest null SHA
        {
          ...canonical[2],
          storage_mode: 'structured_digest_only',
          local_path: null,
          content_sha256: null
        },
        // Branch 2 (Metaculus cached): structured_digest_only + null local_path + null SHA -> preserves digest & real SHA
        {
          ...canonical[3],
          storage_mode: 'structured_digest_only',
          local_path: null,
          content_sha256: null
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[0]?.local_path).toBe('content/sources/digests/p901-schultz-1997.md')
      expect(preserved[0]?.content_sha256).toBe('1a2b3c4d'.repeat(8))
      expect(preserved[0]?.citation_count).toBe(18500)
      expect(preserved[0]?.citation_velocity_per_yr).toBe(625.4)
      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p906-ca-sb53-2025.md')
      expect(preserved[1]?.content_sha256).toBeNull()
      expect(preserved[2]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[2]?.local_path).toBe('content/sources/digests/p906-mc-38597-us-gov-veto.md')
      expect(preserved[2]?.content_sha256).toBeNull()
      expect(preserved[3]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[3]?.local_path).toBe('content/sources/digests/p906-mc-6728-oss-imo-gold.md')
      expect(preserved[3]?.content_sha256).toBe('9f8e7d6c'.repeat(8))
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase9DigestMarkdown renders all 7 Ring 3D tables cleanly with >=200B, honest null SHA, Paper XII heading, and zero template corruption', () => {
    const baseRefs = {
      neuromodulatory_loops: [
        {
          id: 'loop-dopamine-mesolimbic-rpe-seeking',
          system_name: 'Mesolimbic Dopamine Reward-Prediction-Error & Incentive-Salience Seeking Circuit',
          primary_neuromodulator_class: 'dopamine_rpe_seeking',
          evolutionary_conservation_level: 'pan_bilaterian'
        }
      ],
      niche_construction_equilibria: [
        {
          case_id: 'case-ostrom-polycentric-cpr-commons',
          title: 'Ostrom Polycentric Common-Pool Resource Governance',
          domain_scale: 'human_institutional',
          equilibrium_polarity: 'cooperative_escape',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC'
        }
      ],
      forecasts: [
        {
          forecast_id: 'fcst-pre-p9-nvidia-dc-share-70pct-2029',
          forecaster_type: 'ai_research_preregistered',
          horizon_bucket: '2029_2030',
          probability_0_to_1: 0.55,
          outcome_resolved: null,
          question_text: 'Will NVIDIA retain >= 70% share of AI datacenter accelerator revenue in 2029?'
        }
      ],
      milestones: [
        {
          date: '1997-03-14',
          event_id: 'ms-1997-03-schultz-td-rpe',
          title: 'Schultz, Dayan & Montague Formalize Mesolimbic Dopamine TD-RPE'
        }
      ],
      synthesis_findings: [
        {
          finding_id: 'find-p9-test',
          step_id: 'P9.06',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          title: 'Synthetic Ring 3D finding'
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
          id: 'mech-performative-niche-construction-power-ess',
          empirical_status: 'active',
          name: 'Performative Niche Construction & Power-ESS Feedback'
        }
      ]
    }

    const cases = [
      {
        source_id: 'src-p906-ca-sb53-2025',
        source_kind: 'policy_doc' as const,
        license_spdx: 'CC0-1.0',
        canonical_url: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB53',
        captureNote:
          'Official California Legislature statutory reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).'
      },
      {
        source_id: 'src-p906-mc-38597-us-gov-veto',
        source_kind: 'dataset' as const,
        license_spdx: 'All-Rights-Reserved',
        canonical_url: 'https://www.metaculus.com/questions/38597/',
        captureNote:
          'Public-record Metaculus forecast reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).'
      }
    ]

    for (const c of cases) {
      const md = renderPhase9DigestMarkdown({
        source: {
          source_id: c.source_id,
          source_kind: c.source_kind,
          title: 'All-7 Phase 9 Table Formatter Regression Fixture',
          authors_or_org: 'Primary Public Authority',
          published_at: '2025-09-29',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: c.canonical_url,
          wayback_url: null,
          license_spdx: c.license_spdx,
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: `content/sources/digests/${c.source_id.replace(/^src-/, '')}.md`,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        captureNote: c.captureNote,
        refs: baseRefs
      })

      expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
      expect(md).toContain('generated deterministically by `phase9-cards`')
      expect(md).toContain('zero copied copyrighted prose')
      expect(md).toContain('**Total Linked Rows**: `7`')
      expect(md).toContain('`null` (live capture unavailable or WAF-gated; never bypassed)')
      expect(md).toContain('### Conserved Neuromodulatory Drive Loops (`neuromodulatory_loops`)')
      expect(md).toContain(
        '### Performative Niche Construction & Power Equilibria Cases (`niche_construction_equilibria`)'
      )
      expect(md).toContain('### Pre-Registered Power Equilibria & Coordination Forecasts (`forecasts`)')
      expect(md).toContain('### Timeline Milestones (`milestones`)')
      expect(md).toContain('### Paper XII Synthesis Findings (`synthesis_findings`)')
      expect(md).toContain('### Structural Progress Blockers (`blockers`)')
      expect(md).toContain('### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)')
      expect(md).not.toContain('Paper VIII')
      expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
    }
  })
})
