import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import { computePhase5SourceIds } from '../src/adapters/phase5-cards.ts'
import { computePhase6SourceIds } from '../src/adapters/phase6-cards.ts'
import { computePhase7SourceIds } from '../src/adapters/phase7-cards.ts'
import {
  computePhase8CardsTargetIds,
  computePhase8SourceIds,
  PHASE8_LICENSE_OVERRIDES,
  PHASE8_VERBATIM_OPEN_CARD_URLS,
  renderPhase8DigestMarkdown
} from '../src/adapters/phase8-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase8-cards adapter helpers, boundaries & staging preservation', () => {
  test('PHASE8_VERBATIM_OPEN_CARD_URLS mirrors solely DeepSeek Day 6 raw Markdown with permissive CC0-1.0 override', () => {
    expect(Object.keys(PHASE8_VERBATIM_OPEN_CARD_URLS)).toEqual(['src-p802-deepseek-open-infra-2025'])
    expect(Object.keys(PHASE8_LICENSE_OVERRIDES)).toEqual(['src-p802-deepseek-open-infra-2025'])
    expect(PHASE8_LICENSE_OVERRIDES['src-p802-deepseek-open-infra-2025']).toBe('CC0-1.0')
    expect(isPermissiveSnapshotLicense('CC0-1.0')).toBe(true)

    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }

    for (const [sid, url] of Object.entries(PHASE8_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://raw.githubusercontent.com/')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
      const src = sourcesById.get(sid)
      expect(src).toBeDefined()
      const effectiveSpdx = PHASE8_LICENSE_OVERRIDES[sid] ?? src?.license_spdx ?? ''
      expect(isPermissiveSnapshotLicense(effectiveSpdx)).toBe(true)
      expect(src?.license_spdx).toBe('CC0-1.0')
    }
  })

  test('computePhase8SourceIds and computePhase8CardsTargetIds both cover 219 sources strictly disjoint from Phases 3-7', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const p8 = computePhase8SourceIds(REPO_ROOT)
    const targets = computePhase8CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(p7.size).toBe(109)
    expect(p8.size).toBe(219)
    expect(targets.size).toBe(219)

    for (const w1Id of ['src-p8w1-doeller-2010', 'src-p8w1-olofsson-2014']) {
      expect(p8.has(w1Id)).toBe(true)
      expect(targets.has(w1Id)).toBe(true)
    }

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
      expect(p5.has(tid)).toBe(false)
      expect(p6.has(tid)).toBe(false)
      expect(p7.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments guards BOTH metadata_only -> full_markdown_snapshot and structured_digest_only + null local_path replay branches', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p8-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p802-deepseek-open-infra-2025',
          source_kind: 'lab_blog',
          title: 'Day 6: One More Thing, DeepSeek-V3/R1 Inference System Overview (24h Production Statistics)',
          authors_or_org: 'DeepSeek-AI (Open Infra Index)',
          published_at: '2025-03-01',
          captured_at: '2026-12-29T16:56:29.594Z',
          canonical_url:
            'https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205',
          local_path: 'content/sources/open-cards/p802-deepseek-open-infra-2025.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p801-zador-2019',
          source_kind: 'paper',
          title: 'A critique of pure learning and what artificial neural networks can learn from animal brains',
          authors_or_org: 'Anthony M. Zador (Nature Communications)',
          published_at: '2019-08-21',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://api.openalex.org/works/W2968868757',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: '2b3c4d5e'.repeat(8),
          local_path: 'content/sources/digests/p801-zador-2019.md',
          citation_count: 1450,
          citation_velocity_per_yr: 210.5
        },
        {
          source_id: 'src-p806-mc-4966-neuralink-fda',
          source_kind: 'dataset',
          title: 'Metaculus #4966: Date of FDA approval for Neuralink BCIs (SSR snapshot)',
          authors_or_org: 'Metaculus Community Forecasters',
          published_at: '2020-08-06',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://www.metaculus.com/questions/4966/date-of-fda-approval-for-neuralink-bcis/',
          wayback_url: 'https://www.metaculus.com/api/posts/4966/',
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: 'content/sources/digests/p806-mc-4966-neuralink-fda.md',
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
        // Branch 1: metadata_only + local_path: null + MIT downgrade attempt -> full_markdown_snapshot + CC0-1.0 + snap SHA
        {
          ...canonical[0],
          license_spdx: 'MIT',
          storage_mode: 'metadata_only',
          local_path: null,
          content_sha256: 'f0e1d2c3'.repeat(8)
        },
        // Branch 1 (paper): metadata_only + null citations -> structured_digest_only + preserved OpenAlex counts
        {
          ...canonical[1],
          storage_mode: 'metadata_only',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        // Branch 2 (staging.ts:313-324): structured_digest_only + local_path: null -> local_path preserved + honest null SHA
        {
          ...canonical[2],
          storage_mode: 'structured_digest_only',
          local_path: null,
          content_sha256: null
        }
      ]

      const preserved = preserveCanonicalSourceEnrichments(tmp, replayed) as readonly Record<string, unknown>[]
      expect(preserved[0]?.storage_mode).toBe('full_markdown_snapshot')
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/p802-deepseek-open-infra-2025.md')
      expect(preserved[0]?.content_sha256).toBe('3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205')
      expect(preserved[0]?.license_spdx).toBe('MIT')
      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p801-zador-2019.md')
      expect(preserved[1]?.content_sha256).toBe('2b3c4d5e'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(1450)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(210.5)
      expect(preserved[2]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[2]?.local_path).toBe('content/sources/digests/p806-mc-4966-neuralink-fda.md')
      expect(preserved[2]?.content_sha256).toBeNull()
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase8DigestMarkdown renders all 7 Ring 3C tables cleanly with >=200B, honest null SHA, zero stale label, and zero template corruption', () => {
    const md = renderPhase8DigestMarkdown({
      source: {
        source_id: 'src-p806-mc-4966-neuralink-fda',
        source_kind: 'dataset',
        title: 'All-7 Phase 8 Table Formatter Regression Fixture',
        authors_or_org: 'Metaculus Community Forecasters',
        published_at: '2020-08-06',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://www.metaculus.com/questions/4966/date-of-fda-approval-for-neuralink-bcis/',
        wayback_url: 'https://www.metaculus.com/api/posts/4966/',
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/p806-mc-4966-neuralink-fda.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote:
        'Public-record forecast reference; upstream host WAF-403/429 gated (`content_sha256: null`; never bypassed).',
      refs: {
        brain_subsystems: [
          {
            id: 'sub-written-text-vwfa-reading',
            name: 'Visual Word Form Area Reading Circuit',
            modality_domain: 'written_text_recycled_vwfa',
            evolutionary_origin_bucket: 'cultural_self_evolution_lt10kyr',
            moravec_advantage_polarity: 'silicon_dominant'
          }
        ],
        human_ai_bandwidth: [
          {
            obs_id: 'bw-reading-silent-fiction-wpm',
            task_or_channel_name: 'Silent adult fiction reading baseline',
            channel_category: 'silent_reading',
            human_metric_value: 260,
            human_metric_unit: 'wpm',
            ai_metric_value: 15000,
            silicon_to_human_ratio: 57.6923
          }
        ],
        forecasts: [
          {
            forecast_id: 'fcst-pre-bci-fda-clinical-pma-2030',
            forecaster_type: 'ai_research_preregistered',
            horizon_bucket: '2029_2030',
            probability_0_to_1: 0.34,
            outcome_resolved: null,
            question_text: 'Will FDA grant PMA to an invasive cortical speech BCI before end of 2030?'
          }
        ],
        milestones: [
          {
            date: '2019-08-09',
            event_id: 'ms-2019-08-brysbaert-238wpm-reading-meta',
            title: 'Brysbaert Meta-Analysis Establishes 238 WPM Adult Silent Reading Baseline'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p8-test',
            step_id: 'P8.06',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            title: 'Synthetic Ring 3C finding'
          }
        ],
        blockers: [
          {
            id: 'blk/continual-online-learning',
            ring: '1A',
            name: 'Continual Online Learning'
          }
        ],
        cross_ring_mechanisms: [
          {
            id: 'mech-evolutionary-recency-inverse-moravec-prosthetic',
            empirical_status: 'active',
            name: 'Evolutionary-Recency Inverse-Moravec Cognitive Prosthetic Feedback'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase8-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('**Total Linked Rows**: `7`')
    expect(md).toContain('`null` (live capture unavailable or WAF-gated; never bypassed)')
    expect(md).toContain('### Modular Biological Brain Subsystems (`brain_subsystems`)')
    expect(md).toContain('### Human-AI Bandwidth & Cognitive Prosthetic Benchmarks (`human_ai_bandwidth`)')
    expect(md).toContain('### Pre-Registered Cognition & BCI Forecasts (`forecasts`)')
    expect(md).toContain('### Timeline Milestones (`milestones`)')
    expect(md).toContain('### Paper X Synthesis Findings (`synthesis_findings`)')
    expect(md).toContain('### Structural Progress Blockers (`blockers`)')
    expect(md).toContain('### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)')
    expect(md).not.toContain('Paper VIII')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })

  test('preserveCanonicalSourceEnrichments blocks /press/ and /investors/ generic hub URL clobbers while allowing dedicated URL updates', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p8-cards-hub-guard-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource = {
        source_id: 'src-p806-ct-neuralink-prime',
        source_kind: 'dataset',
        title: 'PRIME Study (ClinicalTrials.gov)',
        authors_or_org: 'Neuralink Corp.',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://clinicaltrials.gov/api/v2/studies/NCT06429735',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'structured_digest_only',
        content_sha256: 'a'.repeat(64),
        local_path: 'content/sources/digests/p806-ct-neuralink-prime.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(join(tmp, 'data/observations/sources.jsonl'), `${JSON.stringify(canonical)}\n`, 'utf-8')

      for (const hubUrl of [
        'https://clinicaltrials.gov/',
        'https://clinicaltrials.gov/press/',
        'https://clinicaltrials.gov/press',
        'https://clinicaltrials.gov/PRESS/',
        'https://clinicaltrials.gov/investors/',
        'https://clinicaltrials.gov/investors'
      ]) {
        const preserved = preserveCanonicalSourceEnrichments(tmp, [
          { ...canonical, canonical_url: hubUrl }
        ]) as readonly Record<string, unknown>[]
        expect(preserved[0]?.canonical_url).toBe('https://clinicaltrials.gov/api/v2/studies/NCT06429735')
      }

      const dedicatedUpdate = preserveCanonicalSourceEnrichments(tmp, [
        { ...canonical, canonical_url: 'https://clinicaltrials.gov/study/NCT06429735' }
      ]) as readonly Record<string, unknown>[]
      expect(dedicatedUpdate[0]?.canonical_url).toBe('https://clinicaltrials.gov/study/NCT06429735')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
