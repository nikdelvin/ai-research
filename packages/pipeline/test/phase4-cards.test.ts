import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import {
  computePhase4CardsTargetIds,
  computePhase4SourceIds,
  extractScholarlyLookupKey,
  indexAllTableRefs,
  PHASE4_CANONICAL_URL_UPGRADES,
  PHASE4_FRONTIER_CLAIM_ORGS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_SKIP_LIVE_FETCH_IDS,
  PHASE4_VERBATIM_OPEN_CARD_URLS,
  PHASE7_SOCIOLOGY_METRICS,
  RING2B_FORECAST_DOMAINS,
  RING2B_SPOF_NODE_IDS,
  RING2D_FORECAST_DOMAINS,
  RING3C_FORECAST_DOMAINS,
  RING3D_FORECAST_DOMAINS,
  renderPhase4DigestMarkdown
} from '../src/adapters/phase4-cards.ts'
import { computePhase3SourceIds, isChallengeHtml } from '../src/adapters/ring1b-cards.ts'
import { loadCanonicalTable, preserveCanonicalSourceEnrichments } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('phase4-cards adapter helpers & staging preservation', () => {
  test('all 11 PHASE4_CANONICAL_URL_UPGRADES resolve to dedicated non-root HTTPS paths', () => {
    expect(Object.keys(PHASE4_CANONICAL_URL_UPGRADES).length).toBe(11)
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

  test('computePhase4SourceIds covers >=630 sources and computePhase4CardsTargetIds is strictly disjoint from Phase 3 and unreferenced Phase 5 sources', () => {
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const targets = computePhase4CardsTargetIds(REPO_ROOT)
    expect(p4.size).toBe(652)
    expect(PHASE7_SOCIOLOGY_METRICS.has('tertiary_stem_grad_ratio')).toBe(true)
    expect(RING2B_SPOF_NODE_IDS.size).toBe(3)
    expect(RING2B_FORECAST_DOMAINS.size).toBe(3)
    expect(RING2D_FORECAST_DOMAINS.size).toBe(1)
    expect(RING3C_FORECAST_DOMAINS.size).toBe(1)
    expect(RING3D_FORECAST_DOMAINS.size).toBe(1)
    expect(PHASE4_FRONTIER_CLAIM_ORGS.size).toBe(5)
    expect(targets.size).toBeGreaterThanOrEqual(640)
    for (const sid of p4) {
      expect(sid.startsWith('src-p503-')).toBe(false)
      expect(sid.startsWith('src-p509-')).toBe(false)
      expect(sid.startsWith('src-p7')).toBe(false)
      expect(sid.startsWith('src-p806-')).toBe(false)
      expect(sid.startsWith('src-p906-')).toBe(false)
      expect(sid.startsWith('src-p1109-')).toBe(false)
    }
    for (const tid of targets) {
      expect(p3.has(tid)).toBe(false)
    }

    const tmp = mkdtempSync(join(tmpdir(), 'p4-cards-boundary-'))
    try {
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      mkdirSync(join(tmp, 'data/geopolitics'), { recursive: true })
      const p5Row = {
        source_id: 'src-rob-test-p5',
        source_kind: 'policy_doc',
        title: 'Synthetic Phase 5 Robotics Source',
        authors_or_org: 'IFR',
        published_at: '2026-09-24',
        captured_at: '2026-12-27T00:00:00Z',
        canonical_url: 'https://ifr.org/ifr-press-releases/news/synthetic-p5-test',
        wayback_url: null,
        license_spdx: 'Report-Attribution',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const p7StemSrcRow = {
        source_id: 'src-p7w1-test-stem',
        source_kind: 'dataset',
        title: 'Synthetic Phase 7 STEM Source',
        authors_or_org: 'NCES',
        published_at: '2023-09-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://nces.ed.gov/programs/digest/d23/tables/synthetic-p7w1-test',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const p7StemSocRow = {
        record_id: 'soc-p7w1-test-stem',
        country_iso2: 'US',
        period: '2021-22',
        segment: 'test_stem',
        metric_name: 'tertiary_stem_grad_ratio',
        value: 24.69,
        unit: 'pct',
        source_id: 'src-p7w1-test-stem'
      }
      writeFileSync(
        join(tmp, 'data/observations/sources.jsonl'),
        `${JSON.stringify(p5Row)}\n${JSON.stringify(p7StemSrcRow)}\n`,
        'utf-8'
      )
      writeFileSync(
        join(tmp, 'data/geopolitics/sociology-indicators.jsonl'),
        `${JSON.stringify(p7StemSocRow)}\n`,
        'utf-8'
      )
      const boundaryP4Ids = computePhase4SourceIds(tmp)
      const boundaryTargets = computePhase4CardsTargetIds(tmp)
      expect(boundaryTargets.has('src-rob-test-p5')).toBe(false)
      expect(boundaryP4Ids.has('src-p7w1-test-stem')).toBe(false)
      expect(boundaryTargets.has('src-p7w1-test-stem')).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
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

  test('renderPhase4DigestMarkdown renders all 8 fixed Phase 4 table formatters with zero undefined or [object Object] tokens (R6 D2)', () => {
    const md = renderPhase4DigestMarkdown({
      source: {
        source_id: 'src-test-all8',
        source_kind: 'policy_doc',
        title: 'All-8 Table Formatter Regression Fixture',
        authors_or_org: 'Fixture Agency',
        published_at: '2026-06-01',
        captured_at: '2026-12-27T00:00:00Z',
        canonical_url: 'https://example.org/reports/all8-2026',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: 'content/sources/digests/test-all8.md',
        citation_count: null,
        citation_velocity_per_yr: null
      },
      captureNote: 'Public-record documentary reference (`content_sha256: null`).',
      refs: {
        security_audits: [
          {
            audit_id: 'sec-test-1',
            security_domain: 'cyber_offense_defense',
            empirical_metric_name: 'patch_rate_pct',
            threat_vector_summary: 'Synthetic defensive patch benchmark summary.'
          }
        ],
        supply_chokepoints: [
          {
            id: 'spof-test-1',
            category: 'euv_lithography',
            top_country_concentration_pct: 95,
            name: 'Synthetic EUV node'
          },
          {
            id: 'spof-test-2',
            category: 'quartz_crucibles',
            top_country_concentration_pct: null,
            name: 'Nullable share node'
          }
        ],
        structured_financing_deals: [
          {
            deal_id: 'deal-test-1',
            deal_type: 'off_balance_sheet_spv',
            announced_date: '2026-02-01',
            deal_name: 'Synthetic SPV JV'
          }
        ],
        real_world_rcts: [
          {
            study_id: 'study-test-1',
            domain_pillar: 'developer_software',
            published_at: '2025-07-10',
            title: 'Synthetic developer RCT'
          },
          {
            study_id: 'study-test-2',
            domain_pillar: null,
            study_type: 'rct_productivity',
            published_at: '2025-08-12',
            title: 'Fallback pillar RCT'
          }
        ],
        historical_bubbles: [
          { id: 'bub-test-1', peak_year: 2000, name: 'Telecom Cycle' },
          { id: 'bub-test-2', peak_year: null, name: 'Ongoing AI Cycle' }
        ],
        forecasts: [
          {
            forecast_id: 'fcst-test-1',
            forecaster_type: 'ai_research_preregistered',
            probability_0_to_1: 0.42,
            question_text: 'Synthetic forecast question?'
          }
        ],
        claim_audits: [
          {
            claim_id: 'claim-test-1',
            issuer_org_id: 'openai',
            published_at: '2025-12-11',
            claim_summary: 'Synthetic claim summary.'
          }
        ],
        key_figures: [{ id: 'fig-test-1', full_name: 'Ada Lovelace' }]
      }
    })
    expect(md).toContain('**Total Linked Rows**: `11`')
    expect(md).toContain('`sec-test-1` (`cyber_offense_defense`, `patch_rate_pct`): Synthetic defensive patch')
    expect(md).toContain('`spof-test-1` (`euv_lithography`, top-country share `95%`): Synthetic EUV node')
    expect(md).toContain('`spof-test-2` (`quartz_crucibles`, top-country share `n/a`): Nullable share node')
    expect(md).toContain('`deal-test-1` (`off_balance_sheet_spv`, `2026-02-01`): Synthetic SPV JV')
    expect(md).toContain('`study-test-1` (`developer_software`, `2025-07-10`): Synthetic developer RCT')
    expect(md).toContain('`study-test-2` (`rct_productivity`, `2025-08-12`): Fallback pillar RCT')
    expect(md).toContain('`bub-test-1` (peak `2000`): Telecom Cycle')
    expect(md).toContain('`bub-test-2` (peak `ongoing`): Ongoing AI Cycle')
    expect(md).toContain('`fcst-test-1` (`ai_research_preregistered`, p=`0.42`): Synthetic forecast question?')
    expect(md).toContain('`claim-test-1` (`openai`, `2025-12-11`): Synthetic claim summary.')
    expect(md).toContain('`fig-test-1` (Ada Lovelace).')
    expect(md).not.toMatch(/`undefined`|\(undefined\)|\[object Object\]/)
  })

  test('isChallengeHtml catches AWS WAF, Akamai bm-verify refresh, and Aliyun WAF challenge pages', () => {
    expect(isChallengeHtml('<script>window.awsWafCookieDomainList = []; window.gokuProps = {};</script>')).toBe(true)
    expect(isChallengeHtml('<meta http-equiv="refresh" content="5; URL=\'/pr?bm-verify=AAQAAAA\'">')).toBe(true)
    expect(isChallengeHtml('<meta name="aliyun_waf_aa" content="1adb65ab">')).toBe(true)
    expect(isChallengeHtml('<html><head><title>Generation of EUV radiation | TRUMPF</title></head></html>')).toBe(false)
  })

  test('indexAllTableRefs isolates Phase 4 key_figures strictly to elon-musk + src-tesla-optimus-20k-week-2026 (P6.01)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'p4-cards-kf-guard-'))
    try {
      mkdirSync(join(tmp, 'data/people'), { recursive: true })
      const yaml = [
        '- id: elon-musk',
        '  full_name: "Elon Musk"',
        '  birth_year: 1971',
        '  nationality_iso2s: [ZA, CA, US]',
        '  cohorts: [frontier_ai_leader]',
        '  primary_org_id: tesla',
        '  formative_background_summary: "Fixture summary for testing key_figures boundary guard."',
        '  personal_growth_trajectory: "Fixture trajectory for testing key_figures boundary guard."',
        '  stated_worldview_tags: [vertical-integration]',
        '  decision_style_notes: "Fixture decision style note."',
        '  governance_control_notes: "Fixture governance note."',
        '  primary_source_ids: ["src-tesla-optimus-20k-week-2026", "src-p601-musk-test"]',
        '- id: geoffrey-hinton',
        '  full_name: "Geoffrey Hinton"',
        '  birth_year: 1947',
        '  nationality_iso2s: [GB, CA]',
        '  cohorts: [foundational_scientist]',
        '  primary_org_id: university-of-toronto',
        '  formative_background_summary: "Fixture summary for testing key_figures boundary guard."',
        '  personal_growth_trajectory: "Fixture trajectory for testing key_figures boundary guard."',
        '  stated_worldview_tags: [connectionism]',
        '  decision_style_notes: "Fixture decision style note."',
        '  governance_control_notes: "Fixture governance note."',
        '  primary_source_ids: ["src-p601-hinton-test"]'
      ].join('\n')
      writeFileSync(join(tmp, 'data/people/figures.yaml'), `${yaml}\n`, 'utf-8')
      const refs = indexAllTableRefs(tmp)
      expect(refs.get('src-tesla-optimus-20k-week-2026')?.key_figures.length).toBe(1)
      expect(refs.get('src-p601-musk-test')).toBeUndefined()
      expect(refs.get('src-p601-hinton-test')).toBeUndefined()
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
