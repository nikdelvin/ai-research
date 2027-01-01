import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import {
  computePhase5CardsTargetIds,
  computePhase5SourceIds,
  PHASE5_GATED_SKIP_OPEN_CARD_IDS,
  PHASE5_VERBATIM_OPEN_CARD_URLS,
  renderPhase5DigestMarkdown
} from '../src/adapters/phase5-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase5-cards adapter helpers, boundaries & staging preservation', () => {
  test('all 4 PHASE5_VERBATIM_OPEN_CARD_URLS target raw HTTPS .md files with permissive SPDX licenses and exclude gated/CSV sources', () => {
    expect(Object.keys(PHASE5_VERBATIM_OPEN_CARD_URLS).length).toBe(4)
    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }

    for (const [sid, url] of Object.entries(PHASE5_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
      const src = sourcesById.get(sid)
      expect(src).toBeDefined()
      expect(isPermissiveSnapshotLicense(src?.license_spdx ?? '')).toBe(true)
      expect(PHASE5_GATED_SKIP_OPEN_CARD_IDS.has(sid)).toBe(false)
    }

    expect(PHASE5_GATED_SKIP_OPEN_CARD_IDS.has('src-vla-hf-unitree-unifolm-wma-0')).toBe(true)
    expect(Object.hasOwn(PHASE5_VERBATIM_OPEN_CARD_URLS, 'src-vla-hf-unitree-unifolm-wma-0')).toBe(false)
    expect(Object.hasOwn(PHASE5_VERBATIM_OPEN_CARD_URLS, 'src-eloundou-gpts-2024')).toBe(false)
  })

  test('computePhase5SourceIds covers 181 sources and computePhase5CardsTargetIds covers 168 disjoint targets excluding rt-1', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const targets = computePhase5CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(targets.size).toBe(168)
    expect(targets.has('src-paper-google-deepmind-rt-1')).toBe(false)

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments preserves full_markdown_snapshot and OpenAlex citation enrichments on embodied-vla replay', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p5-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-vla-github-isaac-groot',
          source_kind: 'model_card',
          title: 'NVIDIA Isaac GR00T GitHub Repository',
          authors_or_org: 'NVIDIA',
          published_at: '2025-03-18',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://github.com/NVIDIA/Isaac-GR00T',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/open-cards/vla-github-isaac-groot.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-vla-arxiv-2410-24164',
          source_kind: 'paper',
          title: 'pi0: A Vision-Language-Action Flow Model for General Robot Control',
          authors_or_org: 'Physical Intelligence',
          published_at: '2024-10-31',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://arxiv.org/abs/2410.24164',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'structured_digest_only',
          content_sha256: '2b3c4d5e'.repeat(8),
          local_path: 'content/sources/digests/vla-arxiv-2410-24164.md',
          citation_count: 142,
          citation_velocity_per_yr: 65.4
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
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/vla-github-isaac-groot.md')
      expect(preserved[0]?.content_sha256).toBe('1a2b3c4d'.repeat(8))
      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/vla-arxiv-2410-24164.md')
      expect(preserved[1]?.content_sha256).toBe('2b3c4d5e'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(142)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(65.4)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase5DigestMarkdown renders all 13 referencing tables cleanly with >=200B and zero undefined or [object Object] tokens', () => {
    const md = renderPhase5DigestMarkdown({
      source: {
        source_id: 'src-test-p5-all13',
        source_kind: 'policy_doc',
        title: 'All-13 Phase 5 Table Formatter Regression Fixture',
        authors_or_org: 'Fixture Agency',
        published_at: '2026-06-01',
        captured_at: '2026-12-27T00:00:00Z',
        canonical_url: 'https://example.org/reports/p5-all13-2026',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: '3c4d5e6f'.repeat(8),
        local_path: 'content/sources/digests/test-p5-all13.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote: 'Verified against cached raw artifact SHA-256.',
      refs: {
        robot_platforms: [
          {
            id: 'tesla-optimus-gen2',
            org_id: 'tesla',
            form_factor: 'humanoid_bipedal',
            status: 'internal_pilot',
            name: 'Tesla Optimus Gen 2'
          }
        ],
        robotics_deployments: [
          {
            record_id: 'ifr-2025-global-ind',
            country_iso2: 'GLOBAL',
            robot_category: 'industrial_all',
            period: '2025',
            sector: 'all_industries',
            observation_kind: 'actual_final'
          }
        ],
        embodied_models: [
          {
            id: 'pi-pi0',
            org_id: 'physical-intelligence',
            architecture_type: 'vla_end_to_end',
            release_date: '2024-10-31',
            name: 'pi0'
          }
        ],
        occupation_exposure: [
          {
            occ_id: 'us-53-7062',
            soc_or_isco_code: '53-7062',
            sector_group: 'warehousing_logistics',
            country_iso2: 'US',
            title: 'Laborers and Freight, Stock, and Material Movers'
          }
        ],
        supply_chokepoints: [
          {
            id: 'ndfeb-rare-earth-magnets',
            category: 'rare_earth_magnets',
            top_country_concentration_pct: 90,
            name: 'NdFeB Sintered Magnets'
          }
        ],
        claim_audits: [
          {
            claim_id: 'claim-p5-test',
            issuer_org_id: 'unitree',
            published_at: '2026-03-01',
            claim_summary: 'Synthetic humanoid shipment claim.'
          }
        ],
        macro_labor_series: [{ obs_id: 'obs-1' }, { obs_id: 'obs-2' }],
        real_world_rcts: [
          {
            study_id: 'study-p5-1',
            domain_pillar: 'physical_robotics',
            published_at: '2024-06-01',
            title: 'Synthetic robotics labor econometrics study'
          }
        ],
        forecasts: [
          {
            forecast_id: 'fcst-p5-1',
            forecaster_type: 'ai_research_preregistered',
            probability_0_to_1: 0.35,
            question_text: 'Synthetic robotics forecast question?'
          }
        ],
        milestones: [
          {
            date: '2025-03-18',
            event_id: 'ms-p5-1',
            title: 'Synthetic robotics milestone'
          }
        ],
        blockers: [
          {
            id: 'blk/macro-demand-fiscal-shock',
            ring: '2-3',
            name: 'Macro Demand & Fiscal Shock'
          }
        ],
        cross_ring_mechanisms: [
          {
            id: 'mech-p5-1',
            empirical_status: 'active',
            name: 'Synthetic dual-front mechanism'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p5-1',
            step_id: 'P5.08',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            title: 'Synthetic dual-front finding'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase5-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('**Total Linked Rows**: `14`')
    expect(md).toContain('`tesla-optimus-gen2` (`tesla`, `humanoid_bipedal`, `internal_pilot`): Tesla Optimus Gen 2')
    expect(md).toContain('`ifr-2025-global-ind` (`GLOBAL`, `industrial_all`, `2025`): all_industries (`actual_final`)')
    expect(md).toContain('`pi-pi0` (`physical-intelligence`, `vla_end_to_end`, `2024-10-31`): pi0')
    expect(md).toContain('`us-53-7062` (`53-7062`, `warehousing_logistics`, `US`): Laborers and Freight')
    expect(md).toContain('`ndfeb-rare-earth-magnets` (`rare_earth_magnets`, top-country share `90%`)')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })
})
