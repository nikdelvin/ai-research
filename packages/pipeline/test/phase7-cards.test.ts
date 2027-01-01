import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { computePhase4SourceIds } from '../src/adapters/phase4-cards.ts'
import { computePhase5SourceIds } from '../src/adapters/phase5-cards.ts'
import { computePhase6SourceIds } from '../src/adapters/phase6-cards.ts'
import {
  computePhase7CardsTargetIds,
  computePhase7SourceIds,
  PHASE7_EXPLICIT_OPENALEX_LOOKUPS,
  PHASE7_VERBATIM_OPEN_CARD_URLS,
  renderPhase7DigestMarkdown
} from '../src/adapters/phase7-cards.ts'
import { computePhase3SourceIds } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase7-cards adapter helpers, boundaries & staging preservation', () => {
  test('all 3 PHASE7_VERBATIM_OPEN_CARD_URLS target raw HTTPS .md READMEs with permissive SPDX licenses', () => {
    expect(Object.keys(PHASE7_VERBATIM_OPEN_CARD_URLS).sort()).toEqual([
      'src-p704-github-deepseek-v3',
      'src-p704-github-qwen3',
      'src-p704-github-vllm-ascend'
    ])
    const sourcesById = new Map<string, PrimarySource>()
    for (const row of loadCanonicalTable(REPO_ROOT, 'sources') as unknown as PrimarySource[]) {
      sourcesById.set(row.source_id, row)
    }

    for (const [sid, url] of Object.entries(PHASE7_VERBATIM_OPEN_CARD_URLS)) {
      expect(url.startsWith('https://raw.githubusercontent.com/')).toBe(true)
      expect(url.endsWith('.md')).toBe(true)
      const src = sourcesById.get(sid)
      expect(src).toBeDefined()
      expect(isPermissiveSnapshotLicense(src?.license_spdx ?? '')).toBe(true)
    }

    expect(Object.keys(PHASE7_EXPLICIT_OPENALEX_LOOKUPS).sort()).toEqual([
      'src-p705-oa-bloom-2020-ideas',
      'src-p705-oa-scannell-2012-eroom'
    ])
    expect(PHASE7_EXPLICIT_OPENALEX_LOOKUPS['src-p705-oa-bloom-2020-ideas']?.workId).toBe('W2750722266')
    expect(PHASE7_EXPLICIT_OPENALEX_LOOKUPS['src-p705-oa-scannell-2012-eroom']?.workId).toBe('W2028279608')
  })

  test('computePhase7SourceIds covers 109 sources and computePhase7CardsTargetIds covers 108 targets strictly disjoint from Phases 3-6', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const targets = computePhase7CardsTargetIds(REPO_ROOT)

    expect(p3.size).toBe(116)
    expect(p4.size).toBe(652)
    expect(p5.size).toBe(181)
    expect(p6.size).toBe(326)
    expect(p7.size).toBe(109)
    expect(targets.size).toBe(108)

    for (const r2Id of [
      'src-p7r2-oecd-rsglobal-v2-1-s13-ukr',
      'src-p7r2-wb-rd-pct-gdp-w1',
      'src-p7r2-wb-researchers-pm-w1',
      'src-p7r2-wb-patents-resident-w1',
      'src-p7r2-wb-patents-nonresident-w1'
    ]) {
      expect(p7.has(r2Id)).toBe(true)
      expect(targets.has(r2Id)).toBe(true)
    }

    expect(p7.has('src-epoch-notable-ai-models-2026-12-24')).toBe(true)
    expect(targets.has('src-epoch-notable-ai-models-2026-12-24')).toBe(false)

    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
      expect(p4.has(tid)).toBe(false)
      expect(p5.has(tid)).toBe(false)
      expect(p6.has(tid)).toBe(false)
    }
  })

  test('preserveCanonicalSourceEnrichments preserves full_markdown_snapshot, structured_digest_only, and OpenAlex citation enrichments on Phase 7 replay', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p7-cards-preserve-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      const canonical: PrimarySource[] = [
        {
          source_id: 'src-p704-github-deepseek-v3',
          source_kind: 'dataset',
          title: 'DeepSeek-V3 Repository README',
          authors_or_org: 'DeepSeek',
          published_at: '2024-12-26',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://github.com/deepseek-ai/DeepSeek-V3',
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '1a2b3c4d'.repeat(8),
          local_path: 'content/sources/open-cards/p704-github-deepseek-v3.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p705-oa-bloom-2020-ideas',
          source_kind: 'paper',
          title: 'Are Ideas Getting Harder to Find?',
          authors_or_org: 'Bloom, Jones, Van Reenen & Webb',
          published_at: '2020-04-01',
          captured_at: '2026-12-29T00:00:00Z',
          canonical_url: 'https://api.openalex.org/works/W2750722266',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: '2b3c4d5e'.repeat(8),
          local_path: 'content/sources/digests/p705-oa-bloom-2020-ideas.md',
          citation_count: 1537,
          citation_velocity_per_yr: 394.5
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
      expect(preserved[0]?.local_path).toBe('content/sources/open-cards/p704-github-deepseek-v3.md')
      expect(preserved[0]?.content_sha256).toBe('1a2b3c4d'.repeat(8))
      expect(preserved[1]?.storage_mode).toBe('structured_digest_only')
      expect(preserved[1]?.local_path).toBe('content/sources/digests/p705-oa-bloom-2020-ideas.md')
      expect(preserved[1]?.content_sha256).toBe('2b3c4d5e'.repeat(8))
      expect(preserved[1]?.citation_count).toBe(1537)
      expect(preserved[1]?.citation_velocity_per_yr).toBe(394.5)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renderPhase7DigestMarkdown renders all 10 tables cleanly with >=200B, honest null SHA, zero Paper VIII, and zero template corruption', () => {
    const md = renderPhase7DigestMarkdown({
      source: {
        source_id: 'src-p703-dod-fy2026-budget-overview',
        source_kind: 'policy_doc',
        title: 'All-10 Phase 7 Table Formatter Regression Fixture',
        authors_or_org: 'Office of the Under Secretary of Defense (Comptroller)',
        published_at: '2025-06-26',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url:
          'https://comptroller.defense.gov/Portals/45/Documents/defbudget/FY2026/FY2026_Budget_Request_Overview_Book.pdf',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/p703-dod-fy2026-budget-overview.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote:
        'Public-record documentary reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).',
      refs: {
        sovereign_macro: [
          {
            record_id: 'sov-us-2026',
            country_iso2: 'US',
            year: 2026,
            public_debt_pct_gdp: 126.8,
            gdp_per_capita_ppp: null,
            debt_source_tag: 'imf_weo_oct2026',
            observation_kind: 'preliminary_or_weo_estimate'
          }
        ],
        demographics_fiscal: [
          {
            record_id: 'demo-kr-2025',
            country_iso2: 'KR',
            year: 2025,
            working_age_share_15_64_pct: 69.2,
            old_age_dependency_ratio: 28.4,
            labor_payroll_tax_share_of_total_rev_pct: 38.1,
            demographic_kind: 'wpp2024_medium_projection',
            tax_source_tag: 'oecd_rsoecd_v2_s13'
          }
        ],
        defense_budgets: [
          {
            record_id: 'def-us-2025',
            country_iso2: 'US',
            year: 2025,
            military_spend_usd_b: 954.4,
            military_spend_pct_gdp: 3.12,
            sovereign_compute_fund_usd_b: null,
            sovereign_compute_pledge_total_usd_b: null,
            spend_source_tag: 'sipri_v1_2_country',
            geopolitical_bloc: 'us_nato_allies'
          }
        ],
        metascience_tfp: [
          {
            record_id: 'meta-us-2021',
            country_iso2: 'US',
            year: 2021,
            tfp_index: 1.0,
            bls_us_nonfarm_tfp_index_2017_100: 103.5,
            rd_spend_pct_gdp: 3.45,
            novel_fda_nme_approvals: 50,
            patent_cd_disruptiveness_index: null,
            paper_cd_disruptiveness_index: null
          }
        ],
        supply_chokepoints: [
          {
            id: 'copper-supply',
            name: 'Refined Copper Supply',
            category: 'critical_mineral',
            china_parallel_status: 'china_dominant_exporter',
            usgs_mineral_audit_edition: 'MCS2026',
            top_country_concentration_pct: 45
          }
        ],
        sociology_indicators: [
          {
            record_id: 'soc-us-stem-2022',
            country_iso2: 'US',
            period: '2022',
            metric_name: 'tertiary_stem_grad_ratio',
            value: 20.1,
            unit: 'pct'
          }
        ],
        milestones: [
          {
            date: '2020-04-01',
            event_id: 'ms-p705-test',
            title: 'Bloom et al. (AER 2020) Document Secular Research-Productivity Decline'
          }
        ],
        synthesis_findings: [
          {
            finding_id: 'find-p7-test',
            step_id: 'P7.06',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            title: 'Synthetic Ring 3A finding'
          }
        ],
        blockers: [
          {
            id: 'blk/macro-demand-fiscal-shock',
            ring: '3',
            name: 'Macro Demand & Fiscal Shock'
          }
        ],
        cross_ring_mechanisms: [
          {
            id: 'mech-dual-front-displacement-fiscal-contraction',
            empirical_status: 'active',
            name: 'Dual-Front Displacement & Fiscal Contraction'
          }
        ]
      }
    })

    expect(Buffer.byteLength(md, 'utf-8')).toBeGreaterThanOrEqual(200)
    expect(md).toContain('generated deterministically by `phase7-cards`')
    expect(md).toContain('zero copied copyrighted prose')
    expect(md).toContain('**Total Linked Rows**: `10`')
    expect(md).toContain('`null` (live capture unavailable or WAF-gated; never bypassed)')
    expect(md).toContain('### Sovereign Macro & Fiscal Panel (`sovereign_macro`)')
    expect(md).toContain('### Demographics & Fiscal Tax Collision (`demographics_fiscal`)')
    expect(md).toContain('### Defense & Sovereign Compute Budgets (`defense_budgets`)')
    expect(md).toContain('### Metascience & TFP Series (`metascience_tfp`)')
    expect(md).toContain('### Supply-Chain Chokepoints (`supply_chokepoints`)')
    expect(md).toContain('### STEM & Sociology Indicators (`sociology_indicators`)')
    expect(md).toContain('### Timeline Milestones (`milestones`)')
    expect(md).toContain('### Paper X Synthesis Findings (`synthesis_findings`)')
    expect(md).toContain('### Structural Progress Blockers (`blockers`)')
    expect(md).toContain('### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)')
    expect(md).not.toContain('Paper VIII')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })
})
