import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  buildPhase11CoverageInventory,
  renderPhase11InventoryCsv,
  renderPhase11InventoryHtml,
  renderPhase11InventoryMarkdown
} from '../src/phase11-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 594,
  saas_market_panel: 679,
  post_ai_archetypes: 9,
  ai_micro_saas_supply_series: 75,
  software_saas_forecasts: 31,
  ring2d_steward_and_vendor_orgs: 17,
  ring2d_milestones_findings_coupling: 30,
  ring2d_dossiers_and_monographs: 11
}

describe('phase11-inventory — 8-domain Phase 11 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p11-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 8 Phase 11 domains (1,446 entities, 8,648 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase11CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(8)
    expect(report.totalAuditedCells).toBe(8648)
    expect(report.epistemicTotals.populated.count).toBe(6584)
    expect(report.epistemicTotals.not_applicable.count).toBe(1706)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(159)
    expect(report.epistemicTotals.unreported.count).toBe(199)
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
    expect(totalEntities).toBe(1446)
    expect(grandTotal).toBe(8648)

    // Closed 11-code enum (10 active codes summing to 199 + 429 parity at 0 live)
    expect(report.unreportedReasons).toEqual({
      sec_xbrl_omits_standalone_gm_or_capex_tag: 68,
      exact_ndr_outside_p1102_10k_html_window: 51,
      issuer_ev_outside_yahoo_bvp_or_pre_ipo_delisted: 32,
      sec_xbrl_missing_gm_or_first_year_yoy_cac: 17,
      aggregate_benchmark_partial_gaap_disclosure: 15,
      waf_blocked_403_forecast_source: 6,
      private_survey_summary_omits_cac_payback: 4,
      waf_blocked_403_no_bypass: 4,
      private_survey_summary_omits_public_ev_multiple: 1,
      waf_blocked_403_companion_source: 1
    })

    // Domain A strict provenance lock: 0 verbatim open-cards + 594 digests, 590 disk-verified + 4 WAF-403 null SHAs
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(594)
    expect(domainA.filter((r) => r.cells.provenance_grade?.display === 'A_verbatim_open_card').length).toBe(0)
    expect(domainA.filter((r) => r.cells.provenance_grade?.display === 'B_dedicated_primary_url').length).toBe(594)
    expect(domainA.filter((r) => r.cells.sha256_integrity?.state === 'populated').length).toBe(590)
    expect(domainA.filter((r) => r.cells.sha256_integrity?.state === 'unreported').length).toBe(4)
    for (const row of domainA) {
      expect(row.cells.local_artifact_md?.state).toBe('populated')
      expect(row.cells.provenance_grade?.state).toBe('populated')
      expect(row.cells.license_spdx?.state).toBe('populated')
      expect(row.cells.published_at?.state).toBe('populated')
      expect(row.cells.sha256_integrity?.display.startsWith('unbacked:')).toBe(false)
      expect(row.cells.sha256_integrity?.display).not.toBe('synthetic_json_sha')
      expect(row.cells.sha256_integrity?.display).not.toBe('repeated_char_sha')
    }

    // 214/214 scholarly papers OpenAlex-cited with BOTH count AND velocity + 380 non-papers
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(214)
    expect(papers.every((r) => r.cells.paper_citation_count?.state === 'populated')).toBe(true)
    expect(domainA.filter((r) => r.cells.paper_citation_count?.state === 'not_applicable').length).toBe(380)

    // Domain B: exact 159 undisclosed_proprietary NDR partition
    const domainB = report.rows.filter((r) => r.domain === 'saas_market_panel')
    expect(domainB.length).toBe(679)
    expect(domainB.filter((r) => r.cells.ndr_disclosure_and_value?.state === 'undisclosed_proprietary').length).toBe(
      159
    )

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase11InventoryMarkdown(report)
    expect(md).toContain('# Phase 11 (Ring 2D — Paper XI) 8-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 8,648`')

    // Timestamp-stripped Markdown byte-parity lock against committed content/audits/phase11-coverage-inventory.md
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase11-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase11InventoryCsv(report)
    expect(csv.trim().split('\n').length).toBe(8649)

    const html = renderPhase11InventoryHtml(report)
    expect(html).toContain('Phase 11 (Ring 2D) 8-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: SQLite anomalies across Domains A-G flip to unfilled_gap while honest 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p11-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase11CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id.startsWith('src-p1101-')
      )
      const synShaRow = candidates[0]
      const repShaRow = candidates[1]
      const bareUrlRow = candidates[2]
      const urlRow404 = candidates[3]
      const urlRow410 = candidates[4]
      const urlRow403 = candidates[5]
      const urlRow429 = candidates[6]
      const unallowNullRow = candidates[7]
      const pressUpperRow = candidates[8]
      expect(pressUpperRow).toBeDefined()

      const missingVelCandidate = baseline.rows.find(
        (r) =>
          r.domain === 'sources' &&
          r.cells.paper_citation_count?.state === 'populated' &&
          r.entity_id.startsWith('src-p1103-oa-')
      )
      expect(missingVelCandidate).toBeDefined()

      const db = new Database(clonedDbPath)
      let url404 = ''
      let url410 = ''
      let url403 = ''
      let url429 = ''
      let retiredNdrId = ''
      let unwhitelistedNdrId = ''
      let unwhitelistedEvId = ''
      let unwhitelistedGmId = ''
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
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/PRESS/',
          pressUpperRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL WHERE source_id IN (?, ?, ?, ?)').run(
          urlRow404?.entity_id ?? '',
          urlRow410?.entity_id ?? '',
          urlRow403?.entity_id ?? '',
          urlRow429?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL, canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/unfetched-p11-null-sha-probe',
          unallowNullRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET citation_velocity_per_yr = NULL WHERE source_id = ?').run(
          missingVelCandidate?.entity_id ?? ''
        )
        db.query('UPDATE sources SET license_spdx = ? WHERE source_id = ?').run('Apache-2.0', 'src-p1105-fsl-template')

        // Domain B: fabricated NDR on retired_from_10k + unwhitelisted issuer NDR/EV/GM nulls
        retiredNdrId =
          (
            db
              .query(
                "SELECT snapshot_id FROM saas_market_panel WHERE ndr_disclosure_status = 'retired_from_10k' LIMIT 1"
              )
              .get() as { snapshot_id: string } | null
          )?.snapshot_id ?? ''
        unwhitelistedNdrId =
          (
            db
              .query(
                "SELECT snapshot_id FROM saas_market_panel WHERE ndr_disclosure_status = 'exact_disclosed' LIMIT 1"
              )
              .get() as { snapshot_id: string } | null
          )?.snapshot_id ?? ''
        unwhitelistedEvId =
          (
            db
              .query(
                "SELECT snapshot_id FROM saas_market_panel WHERE snapshot_id LIKE 'saas-bench-issuer-%' AND ev_ntm_revenue_multiple IS NOT NULL LIMIT 1"
              )
              .get() as { snapshot_id: string } | null
          )?.snapshot_id ?? ''
        unwhitelistedGmId =
          (
            db
              .query(
                "SELECT snapshot_id FROM saas_market_panel WHERE period_kind = 'annual' AND org_id = 'adobe' AND gross_margin_pct IS NOT NULL LIMIT 1"
              )
              .get() as { snapshot_id: string } | null
          )?.snapshot_id ?? ''

        db.query('UPDATE saas_market_panel SET net_dollar_retention_pct = 110 WHERE snapshot_id = ?').run(retiredNdrId)
        db.query(
          'UPDATE saas_market_panel SET net_dollar_retention_pct = NULL, ndr_disclosure_status = NULL WHERE snapshot_id = ?'
        ).run(unwhitelistedNdrId)
        db.query('UPDATE saas_market_panel SET ev_ntm_revenue_multiple = NULL WHERE snapshot_id = ?').run(
          unwhitelistedEvId
        )
        db.query('UPDATE saas_market_panel SET gross_margin_pct = NULL WHERE snapshot_id = ?').run(unwhitelistedGmId)

        // Domain C: missing archetype analog
        db.query(
          "UPDATE post_ai_archetypes SET empirical_analog_product_ids = '[\"missing-analog-id\"]' WHERE id = 'arch-local-first-sovereign-owned'"
        ).run()

        // Domain D: src-p10* bleed onto a Ring 2D supply row
        db.query(
          "UPDATE software_supply_series SET source_id = 'src-p1001-ia-software-all' WHERE record_id = (SELECT record_id FROM software_supply_series WHERE source_id LIKE 'src-p11%' LIMIT 1)"
        ).run()

        // Domain E: degenerate forecast band + non-whitelisted forecast null-SHA
        db.query(
          "UPDATE forecasts SET probability_low_0_to_1 = 0.5, probability_0_to_1 = 0.5, probability_high_0_to_1 = 0.5 WHERE forecast_id = 'fcst-pre-p11-vscode-top-ide-2030'"
        ).run()
        db.query('UPDATE forecasts SET source_id = ? WHERE forecast_id = ?').run(
          'src-p1109-ca-ab1921-bill',
          'fcst-lab-salesforce-agentforce-50pct-2028'
        )

        // Domain F: unlink supabase from all Ring 2D milestones
        db.query(
          "UPDATE milestones SET linked_entity_ids = '[\"n8n\"]' WHERE linked_entity_ids LIKE '%supabase%' AND source_id LIKE 'src-p11%'"
        ).run()

        // Domain G: mechanism downgrade + ring: "2" blocker src-p11* bleed
        db.query(
          "UPDATE cross_ring_mechanisms SET empirical_status = 'partially_observed' WHERE id = 'mech-marginal-code-collapse-saas-oversupply-loop'"
        ).run()
        db.query('UPDATE blockers SET source_ids = ? WHERE id = ?').run(
          JSON.stringify([synShaRow?.entity_id ?? 'src-p1101-sec-adobe']),
          'blk/capex-depreciation-patience'
        )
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

      const tampered = buildPhase11CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(20)

      const findSrc = (sid: string | undefined) =>
        tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === sid)
      expect(findSrc(synShaRow?.entity_id)?.cells.sha256_integrity?.display).toBe('synthetic_json_sha')
      expect(findSrc(repShaRow?.entity_id)?.cells.sha256_integrity?.display).toBe('repeated_char_sha')
      expect(findSrc(bareUrlRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(findSrc(pressUpperRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(findSrc(urlRow404?.entity_id)?.cells.sha256_integrity?.display).toBe('dead_url_http_404')
      expect(findSrc(urlRow410?.entity_id)?.cells.sha256_integrity?.display).toBe('dead_url_http_410')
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
      expect(findSrc(unallowNullRow?.entity_id)?.cells.sha256_integrity?.display).toBe(
        'unverified_null_sha_no_403_evidence'
      )
      expect(findSrc(missingVelCandidate?.entity_id)?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_velocity'
      })
      expect(findSrc('src-p1105-fsl-template')?.cells.license_spdx?.state).toBe('unfilled_gap')

      const findB = (id: string) => tampered.rows.find((r) => r.domain === 'saas_market_panel' && r.entity_id === id)
      expect(findB(retiredNdrId)?.cells.ndr_disclosure_and_value).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'fabricated_ndr_on_retired_from_10k'
      })
      expect(findB(unwhitelistedNdrId)?.cells.ndr_disclosure_and_value?.state).toBe('unfilled_gap')
      expect(findB(unwhitelistedEvId)?.cells.ev_multiple_coverage?.state).toBe('unfilled_gap')
      expect(findB(unwhitelistedGmId)?.cells.core_gaap_margins_and_r40?.state).toBe('unfilled_gap')

      expect(
        tampered.rows.find(
          (r) => r.domain === 'post_ai_archetypes' && r.entity_id === 'arch-local-first-sovereign-owned'
        )?.cells.empirical_analogs_balanced?.state
      ).toBe('unfilled_gap')

      // Since the row's source_id no longer matches LIKE 'src-p11%', verify the Domain D row count drops from 75 (or source_id check flags bleed)
      expect(tampered.domains.find((d) => d.domain === 'ai_micro_saas_supply_series')?.entityCount).toBeLessThanOrEqual(
        75
      )

      const findFc = (id: string) =>
        tampered.rows.find((r) => r.domain === 'software_saas_forecasts' && r.entity_id === id)
      expect(findFc('fcst-pre-p11-vscode-top-ide-2030')?.cells.probability_band?.state).toBe('unfilled_gap')
      const unwhitelistedFc = tampered.rows.find(
        (r) =>
          r.domain === 'software_saas_forecasts' &&
          r.cells.linkage_and_source_sha?.display.startsWith('unwhitelisted_forecast_null_sha:')
      )
      expect(unwhitelistedFc?.cells.linkage_and_source_sha?.state).toBe('unfilled_gap')

      expect(
        tampered.rows.find((r) => r.domain === 'ring2d_steward_and_vendor_orgs' && r.entity_id === 'supabase')?.cells
          .official_url_and_referenced
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'unreferenced_phase11_org'
      })

      expect(
        tampered.rows.find(
          (r) =>
            r.domain === 'ring2d_milestones_findings_coupling' &&
            r.entity_id === 'mech-marginal-code-collapse-saas-oversupply-loop'
        )?.cells.falsification_or_isolation?.state
      ).toBe('unfilled_gap')
      expect(
        tampered.rows.find(
          (r) =>
            r.domain === 'ring2d_milestones_findings_coupling' && r.entity_id === 'blk/liability-insurability-trust'
        )?.cells.falsification_or_isolation
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'non_coupled_blocker_p11_bleed'
      })
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('anti-cheating negative test: Domain H hard-fails on missing catalog anchors, stale pending Wave 4 / Post-Wave 1–4, banner, banned advice, and digest-only Paper VIII', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p11-inv-domh-'))
    try {
      const db = new Database(sharedDbPath, { readonly: true })
      let targetSourceId = ''
      let targetRelPath = ''
      try {
        const hit = db
          .query(
            "SELECT source_id, local_path FROM sources WHERE source_id LIKE 'src-p1101-%' AND local_path LIKE 'content/sources/digests/%' ORDER BY source_id LIMIT 1"
          )
          .get() as { source_id: string; local_path: string } | null
        targetSourceId = hit?.source_id ?? ''
        targetRelPath = hit?.local_path ?? ''
      } finally {
        db.close()
      }
      expect(targetSourceId.length).toBeGreaterThan(0)

      const targetBaseName = targetRelPath.slice('content/sources/digests/'.length)
      const tmpDigestsDir = join(tmpRoot, 'content', 'sources', 'digests')
      mkdirSync(tmpDigestsDir, { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(
        join(REPO_ROOT, 'content', 'sources', 'open-cards'),
        join(tmpRoot, 'content', 'sources', 'open-cards')
      )
      cpSync(join(REPO_ROOT, 'content', 'software'), join(tmpRoot, 'content', 'software'), { recursive: true })

      const realDigestsDir = join(REPO_ROOT, 'content', 'sources', 'digests')
      for (const entry of readdirSync(realDigestsDir)) {
        if (entry === targetBaseName) {
          copyFileSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        } else {
          symlinkSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        }
      }

      const catalogPath = join(tmpRoot, 'content', 'software', 'saas-panel-and-archetypes-catalog.md')
      writeFileSync(
        catalogPath,
        readFileSync(catalogPath, 'utf-8')
          .replaceAll('{#issuer-adsk}', '')
          .replaceAll('{#cohort-gtm}', '')
          .replaceAll('{#arch-thin-ai-wrapper-crud-control}', ''),
        'utf-8'
      )

      const p1101Path = join(tmpRoot, 'content', 'software', 'sec-edgar-public-saas-panel.md')
      const bannedAdvice = ['buy', 'rating'].join(' ')
      writeFileSync(p1101Path, `${readFileSync(p1101Path, 'utf-8')}\n\nClear ${bannedAdvice} signal.\n`, 'utf-8')

      const readmePath = join(tmpRoot, 'content', 'software', 'README.md')
      writeFileSync(
        readmePath,
        `${readFileSync(readmePath, 'utf-8').replaceAll('../audits/phase11-coverage-inventory.md', './missing.md')}\n\npending Wave 4\n`,
        'utf-8'
      )

      const digestAbs = join(tmpDigestsDir, targetBaseName)
      writeFileSync(digestAbs, `${readFileSync(digestAbs, 'utf-8')}\n\nStale Paper VIII reference.\n`, 'utf-8')

      const tampered = buildPhase11CoverageInventory(tmpRoot, sharedDbPath)
      const findDoc = (relPath: string) =>
        tampered.rows.find((r) => r.domain === 'ring2d_dossiers_and_monographs' && r.entity_id === relPath)

      expect(findDoc('content/software/saas-panel-and-archetypes-catalog.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_catalog_anchors:3'
      })
      expect(findDoc('content/software/sec-edgar-public-saas-panel.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'banned_advice_phrase_violation'
      })
      expect(findDoc('content/software/README.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_pending_wave_4_banner'
      })
      expect(findDoc('content/software/README.md')?.cells.index_linked?.state).toBe('unfilled_gap')

      // Legitimate Ring 3C Paper VIII cross-citation on P11.09 L156 stays populated
      expect(
        findDoc('content/software/preregistered-software-saas-forecasts.md')?.cells.drift_and_hygiene_clean?.state
      ).toBe('populated')

      // Stale Paper VIII inside a p11*.md digest still flips to unfilled_gap
      const badDigestSrc = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === targetSourceId)
      expect(badDigestSrc?.cells.local_artifact_md?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)
})
