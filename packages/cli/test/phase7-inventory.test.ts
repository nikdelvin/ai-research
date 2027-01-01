import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  buildPhase7CoverageInventory,
  renderPhase7InventoryCsv,
  renderPhase7InventoryHtml,
  renderPhase7InventoryMarkdown
} from '../src/phase7-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 109,
  long_waves: 7,
  sovereign_macro_panel: 30,
  demographics_fiscal_panel: 44,
  defense_budgets_panel: 26,
  china_spof_and_usgs_minerals: 19,
  metascience_tfp_panel: 29,
  stem_credentials_panel: 20,
  ring3a_milestones_findings_coupling: 27,
  ring3a_dossiers_and_monographs: 8
}

describe('phase7-inventory — 10-domain Phase 7 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p7-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 10 Phase 7 domains (319 entities, 1,886 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase7CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(10)
    expect(report.totalAuditedCells).toBe(1886)
    expect(report.epistemicTotals.populated.count).toBe(1631)
    expect(report.epistemicTotals.not_applicable.count).toBe(212)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(0)
    expect(report.epistemicTotals.unreported.count).toBe(43)
    expect(report.epistemicTotals.unfilled_gap.count).toBe(0)

    let grandTotal = 0
    let totalEntities = 0
    for (const d of report.domains) {
      expect(d.entityCount).toBe(EXPECTED_DOMAIN_COUNTS[d.domain] ?? -1)
      const sum =
        d.counts.populated +
        d.counts.not_applicable +
        d.counts.undisclosed_proprietary +
        d.counts.unreported +
        d.counts.unfilled_gap
      expect(sum).toBe(d.totalCells)
      expect(d.counts.unfilled_gap).toBe(0)
      grandTotal += d.totalCells
      totalEntities += d.entityCount
    }
    expect(totalEntities).toBe(319)
    expect(grandTotal).toBe(1886)

    // Closed 12-code enum (11 active codes summing to 43 + rate_limited_429_no_bypass parity)
    expect(report.unreportedReasons).toEqual({
      waf_blocked_403_no_bypass: 1,
      unindexed_working_paper_pdf: 1,
      imf_fpp_no_10y_yield_series: 4,
      imf_fpp_fiscal_flow_absent: 2,
      oecd_revenue_stats_unreported_economy: 12,
      sipri_uae_post_2014_omitted: 1,
      no_line_item_sovereign_ai_budget_disclosed: 17,
      waf_blocked_403_companion_source: 2,
      usgs_mcs2026_quartz_global_table_omitted: 1,
      oecd_msti_wdi_researchers_unreported: 1,
      wb_wdi_patents_absent_for_entity: 1
    })

    // Domain A strict zero-exemption SHA, local_path & dedicated URL lock
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(109)
    for (const row of domainA) {
      expect(row.cells.local_artifact_md?.state).toBe('populated')
      expect(row.cells.provenance_grade?.state).toBe('populated')
      expect(row.cells.license_spdx?.state).toBe('populated')
      expect(row.cells.published_at?.state).toBe('populated')
      expect(row.cells.sha256_integrity?.display.startsWith('phase2_model_card_sha:')).toBe(false)
      expect(row.cells.sha256_integrity?.display.startsWith('unbacked:')).toBe(false)
      expect(row.cells.sha256_integrity?.display).not.toBe('synthetic_json_sha')
      expect(row.cells.sha256_integrity?.display).not.toBe('repeated_char_sha')
    }

    // 28 scholarly papers = 27 OpenAlex-cited + 1 unindexed working-paper PDF
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(28)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'populated').length).toBe(27)
    expect(papers.filter((r) => r.cells.paper_citation_count?.reason === 'unindexed_working_paper_pdf').length).toBe(1)

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase7InventoryMarkdown(report)
    expect(md).toContain('# Phase 7 (Ring 3A — Paper IV) 10-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 1,886`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase7-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase7InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(1887)

    const html = renderPhase7InventoryHtml(report)
    expect(html).toContain('Phase 7 (Ring 3A) 10-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: synthetic SHA, repeated SHA, bare-root URL, cached 404/410, unallowlisted null SHA, missing OpenAlex citation, premature wave-6 end year, and non-whitelisted panel nulls flip to unfilled_gap while 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p7-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase7CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id !== 'src-p704-arxiv-2512-02556-deepseek-v3-2'
      )
      const synShaRow = candidates[0]
      const repShaRow = candidates[1]
      const bareUrlRow = candidates[2]
      const urlRow404 = candidates[3]
      const urlRow410 = candidates[4]
      const urlRow403 = candidates[5]
      const urlRow429 = candidates[6]
      const unallowNullRow = candidates[7]
      expect(synShaRow).toBeDefined()
      expect(repShaRow).toBeDefined()
      expect(bareUrlRow).toBeDefined()
      expect(urlRow404).toBeDefined()
      expect(urlRow410).toBeDefined()
      expect(urlRow403).toBeDefined()
      expect(urlRow429).toBeDefined()
      expect(unallowNullRow).toBeDefined()

      const db = new Database(clonedDbPath)
      let url404 = ''
      let url410 = ''
      let url403 = ''
      let url429 = ''
      try {
        const synMeta = db
          .query(
            'SELECT canonical_url, source_kind, title, authors_or_org, published_at FROM sources WHERE source_id = ?'
          )
          .get(synShaRow?.entity_id ?? '') as {
          canonical_url: string
          source_kind: string
          title: string
          authors_or_org: string
          published_at: string
        }
        const syntheticHash = createHash('sha256').update(JSON.stringify(synMeta)).digest('hex')

        const getUrl = (sid: string): string =>
          (
            db.query('SELECT canonical_url FROM sources WHERE source_id = ?').get(sid) as {
              canonical_url: string
            } | null
          )?.canonical_url ?? ''

        url404 = getUrl(urlRow404?.entity_id ?? '')
        url410 = getUrl(urlRow410?.entity_id ?? '')
        url403 = getUrl(urlRow403?.entity_id ?? '')
        url429 = getUrl(urlRow429?.entity_id ?? '')

        db.query('UPDATE sources SET content_sha256 = ? WHERE source_id = ?').run(
          syntheticHash,
          synShaRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = ? WHERE source_id = ?').run(
          'a'.repeat(64),
          repShaRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/',
          bareUrlRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL WHERE source_id IN (?, ?, ?, ?)').run(
          urlRow404?.entity_id ?? '',
          urlRow410?.entity_id ?? '',
          urlRow403?.entity_id ?? '',
          urlRow429?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL, canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/unfetched-p7-null-sha-probe',
          unallowNullRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET citation_count = NULL WHERE source_id = ?').run(
          'src-p704-arxiv-2512-02556-deepseek-v3-2'
        )
        db.query('UPDATE long_waves SET turning_point_year = 2028 WHERE id = ?').run('wave-6-ai-biotech-energy')
        db.query('UPDATE sovereign_macro SET real_long_rate_pct = NULL WHERE country_iso2 = ?').run('JP')
        db.query('UPDATE metascience_tfp SET rd_spend_pct_gdp = NULL WHERE country_iso2 = ?').run('US')
        db.query('UPDATE metascience_tfp SET rd_spend_pct_gdp = NULL WHERE country_iso2 = ?').run('SA')
        db.query(
          'UPDATE demographics_fiscal SET labor_payroll_tax_share_of_total_rev_pct = NULL WHERE country_iso2 = ?'
        ).run('UA')
      } finally {
        db.close()
      }

      writeFileSync(
        join(tmpMetaDir, 'dead-404.meta.json'),
        JSON.stringify({ url: url404, status: 404, fetched_at: '2099-01-01T00:00:00Z' }),
        'utf-8'
      )
      writeFileSync(
        join(tmpMetaDir, 'dead-410.meta.json'),
        JSON.stringify({ url: url410, status: 410, fetched_at: '2099-01-01T00:00:00Z' }),
        'utf-8'
      )
      writeFileSync(
        join(tmpMetaDir, 'waf-403.meta.json'),
        JSON.stringify({ url: url403, status: 403, fetched_at: '2099-01-01T00:00:00Z' }),
        'utf-8'
      )
      writeFileSync(
        join(tmpMetaDir, 'rate-429.meta.json'),
        JSON.stringify({ url: url429, status: 429, fetched_at: '2099-01-01T00:00:00Z' }),
        'utf-8'
      )

      const tampered = buildPhase7CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(10)

      const findSrc = (sid: string | undefined) =>
        tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === sid)
      expect(findSrc(synShaRow?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'synthetic_json_sha'
      })
      expect(findSrc(repShaRow?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'repeated_char_sha'
      })
      expect(findSrc(bareUrlRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(findSrc(urlRow404?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'dead_url_http_404'
      })
      expect(findSrc(urlRow410?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'dead_url_http_410'
      })
      expect(findSrc(urlRow403?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unreported',
        reason: 'waf_blocked_403_no_bypass',
        display: 'null (WAF/403)'
      })
      expect(findSrc(urlRow429?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unreported',
        reason: 'rate_limited_429_no_bypass',
        display: 'null (HTTP 429 rate-limited)'
      })
      expect(findSrc(unallowNullRow?.entity_id)?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'unverified_null_sha_no_403_evidence'
      })
      expect(findSrc('src-p704-arxiv-2512-02556-deepseek-v3-2')?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_cit'
      })

      const wave6 = tampered.rows.find((r) => r.domain === 'long_waves' && r.entity_id === 'wave-6-ai-biotech-energy')
      expect(wave6?.cells.wave_chronology_closed?.state).toBe('unfilled_gap')

      const jpMacro = tampered.rows.find((r) => r.domain === 'sovereign_macro_panel' && r.entity_id === 'JP')
      expect(jpMacro?.cells.real_long_rate_10y?.state).toBe('unfilled_gap')

      const usMeta = tampered.rows.find((r) => r.domain === 'metascience_tfp_panel' && r.entity_id === 'US')
      expect(usMeta?.cells.rd_spend_pct_gdp?.state).toBe('unfilled_gap')

      const saMeta = tampered.rows.find((r) => r.domain === 'metascience_tfp_panel' && r.entity_id === 'SA')
      expect(saMeta?.cells.rd_spend_pct_gdp?.state).toBe('unfilled_gap')

      const uaDemo = tampered.rows.find((r) => r.domain === 'demographics_fiscal_panel' && r.entity_id === 'UA')
      expect(uaDemo?.cells.oecd_labor_tax_shares?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('anti-cheating negative test: Domain J hard-fails on Reserved CN 2026 in P7.03, stale null on NO in P7.06, and missing GitHub open-card link in macro README', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p7-inv-domj-'))
    try {
      mkdirSync(join(tmpRoot, 'content'), { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(join(REPO_ROOT, 'content', 'sources'), join(tmpRoot, 'content', 'sources'))
      cpSync(join(REPO_ROOT, 'content', 'macro'), join(tmpRoot, 'content', 'macro'), { recursive: true })

      const p703Path = join(tmpRoot, 'content', 'macro', 'sovereign-defense-floor-1949-2026.md')
      writeFileSync(p703Path, `${readFileSync(p703Path, 'utf-8')}\n\n| *(Reserved)* | CN 2026 |\n`, 'utf-8')

      const p706Path = join(tmpRoot, 'content', 'macro', 'long-duree-geopolitics-and-metascience.md')
      const p706Lines = readFileSync(p706Path, 'utf-8').split('\n')
      const mutatedP706 = p706Lines
        .map((line) => (line.includes('| **`NO`** |') ? line.replace('`0.9810`', '*null*') : line))
        .join('\n')
      writeFileSync(p706Path, mutatedP706, 'utf-8')

      const readmePath = join(tmpRoot, 'content', 'macro', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replaceAll('../sources/open-cards/p704-github-qwen3.md', './missing-card.md'),
        'utf-8'
      )

      const tampered = buildPhase7CoverageInventory(tmpRoot, sharedDbPath)
      const findDoc = (relPath: string) =>
        tampered.rows.find((r) => r.domain === 'ring3a_dossiers_and_monographs' && r.entity_id === relPath)

      expect(findDoc('content/macro/sovereign-defense-floor-1949-2026.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_reserved_cn_2026'
      })
      expect(findDoc('content/macro/long-duree-geopolitics-and-metascience.md')?.cells.drift_and_hygiene_clean).toEqual(
        {
          state: 'unfilled_gap',
          reason: null,
          display: 'stale_no_null_in_p706_table'
        }
      )
      expect(findDoc('content/macro/README.md')?.cells.index_linked?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)
})
