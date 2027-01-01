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
  buildPhase10CoverageInventory,
  renderPhase10InventoryCsv,
  renderPhase10InventoryHtml,
  renderPhase10InventoryMarkdown
} from '../src/phase10-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 651,
  software_supply_series: 54,
  software_product_cohort: 296,
  digital_ownership_revocation_events: 31,
  statutory_judicial_preservation_orgs: 10,
  ring2c_milestones_findings_coupling: 31,
  ring2c_dossiers_and_monographs: 12
}

describe('phase10-inventory — 7-domain Phase 10 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p10-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 7 Phase 10 domains (1,085 entities, 6,488 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase10CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(7)
    expect(report.totalAuditedCells).toBe(6488)
    expect(report.epistemicTotals.populated.count).toBe(5541)
    expect(report.epistemicTotals.not_applicable.count).toBe(868)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(0)
    expect(report.epistemicTotals.unreported.count).toBe(79)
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
    expect(totalEntities).toBe(1085)
    expect(grandTotal).toBe(6488)

    // Closed 5-code enum (3 active codes summing to 79 + 403/429 parity)
    expect(report.unreportedReasons).toEqual({
      non_discrete_monetization_evolution_no_single_shift_year: 45,
      zombie_undated_right_censored_manski_bounded: 32,
      pre_doi_paper_unindexed_in_openalex: 2
    })

    // Domain A strict provenance lock: 4 verbatim open-cards + 647 digests, 0 null/synthetic/unbacked SHAs
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(651)
    const openCards = domainA.filter((r) => r.cells.provenance_grade?.display === 'A_verbatim_open_card')
    const digests = domainA.filter((r) => r.cells.provenance_grade?.display === 'B_dedicated_primary_url')
    expect(openCards.length).toBe(4)
    expect(digests.length).toBe(647)
    for (const row of domainA) {
      expect(row.cells.local_artifact_md?.state).toBe('populated')
      expect(row.cells.provenance_grade?.state).toBe('populated')
      expect(row.cells.sha256_integrity?.state).toBe('populated')
      expect(row.cells.license_spdx?.state).toBe('populated')
      expect(row.cells.published_at?.state).toBe('populated')
      expect(row.cells.sha256_integrity?.display.startsWith('phase2_model_card_sha:')).toBe(false)
      expect(row.cells.sha256_integrity?.display.startsWith('unbacked:')).toBe(false)
      expect(row.cells.sha256_integrity?.display).not.toBe('synthetic_json_sha')
      expect(row.cells.sha256_integrity?.display).not.toBe('repeated_char_sha')
    }

    // 253/255 (99.2%) scholarly papers OpenAlex-cited + 2 pre-DOI classics honestly unreported + 396 non-papers
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(255)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'populated').length).toBe(253)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'unreported').length).toBe(2)
    expect(domainA.filter((r) => r.cells.paper_citation_count?.state === 'not_applicable').length).toBe(396)

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase10InventoryMarkdown(report)
    expect(md).toContain('# Phase 10 (Ring 2C — Paper X) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 6,488`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase10-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase10InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(6489)

    const html = renderPhase10InventoryHtml(report)
    expect(html).toContain('Phase 10 (Ring 2C) 7-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: SQLite anomalies across Domains A-F flip to unfilled_gap while honest 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p10-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase10CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id.startsWith('src-p1001-')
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
      expect(synShaRow).toBeDefined()
      expect(repShaRow).toBeDefined()
      expect(bareUrlRow).toBeDefined()
      expect(urlRow404).toBeDefined()
      expect(urlRow410).toBeDefined()
      expect(urlRow403).toBeDefined()
      expect(urlRow429).toBeDefined()
      expect(unallowNullRow).toBeDefined()
      expect(pressUpperRow).toBeDefined()

      const missingCitCandidate = baseline.rows.find(
        (r) =>
          r.domain === 'sources' &&
          r.cells.paper_citation_count?.state === 'populated' &&
          r.entity_id.startsWith('src-p1009-oa-')
      )
      expect(missingCitCandidate).toBeDefined()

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
          'https://example.org/unfetched-p10-null-sha-probe',
          unallowNullRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET citation_count = NULL WHERE source_id = ?').run(
          missingCitCandidate?.entity_id ?? ''
        )
        // License regression on valkey-lf-press
        db.query('UPDATE sources SET license_spdx = ? WHERE source_id = ?').run(
          'BSD-3-Clause',
          'src-p1005-valkey-lf-press'
        )

        // Domain B: Phase 11 product_hunt bleed onto a Phase 10 src-p10% supply row
        db.query(
          "UPDATE software_supply_series SET registry_source = ? WHERE record_id = (SELECT record_id FROM software_supply_series WHERE source_id LIKE 'src-p10%' LIMIT 1)"
        ).run('product_hunt')

        // Domain C: non-whitelisted shift null, partial shift null, sunset null exit, active non-null exit
        const unchangedProduct = db
          .query(
            'SELECT product_id FROM software_product_cohort WHERE initial_monetization_model = current_monetization_model AND pricing_shift_year IS NULL AND pricing_shift_summary IS NULL LIMIT 1'
          )
          .get() as { product_id: string } | null
        const datedShiftProduct = db
          .query('SELECT product_id FROM software_product_cohort WHERE pricing_shift_year IS NOT NULL LIMIT 1')
          .get() as { product_id: string } | null
        const sunsetProduct = db
          .query("SELECT product_id FROM software_product_cohort WHERE lifecycle_status = 'sunset' LIMIT 1")
          .get() as { product_id: string } | null
        const activeProduct = db
          .query("SELECT product_id FROM software_product_cohort WHERE lifecycle_status = 'active' LIMIT 1")
          .get() as { product_id: string } | null

        db.query(
          "UPDATE software_product_cohort SET current_monetization_model = 'usage_consumption' WHERE product_id = ?"
        ).run(unchangedProduct?.product_id ?? '')
        db.query('UPDATE software_product_cohort SET pricing_shift_summary = NULL WHERE product_id = ?').run(
          datedShiftProduct?.product_id ?? ''
        )
        db.query('UPDATE software_product_cohort SET failure_or_exit_year = NULL WHERE product_id = ?').run(
          sunsetProduct?.product_id ?? ''
        )
        db.query('UPDATE software_product_cohort SET failure_or_exit_year = 2025 WHERE product_id = ?').run(
          activeProduct?.product_id ?? ''
        )

        // Domain D: other-* org on Ring 2C policy event (also tests Domain E unreferenced software-heritage if removed)
        db.query(
          "UPDATE policy_social_events SET linked_org_ids = '[\"other-government\"]' WHERE event_id = (SELECT event_id FROM policy_social_events WHERE category = 'digital_ownership_consumer_law' ORDER BY event_id LIMIT 1)"
        ).run()
        // Domain E: unlink software-heritage from all Ring 2C policy events & milestones
        db.query(
          "UPDATE policy_social_events SET linked_org_ids = '[\"cjeu\"]' WHERE linked_org_ids LIKE '%software-heritage%' AND category = 'digital_ownership_consumer_law'"
        ).run()
        db.query(
          "UPDATE milestones SET linked_entity_ids = '[\"cjeu\"]' WHERE linked_entity_ids LIKE '%software-heritage%' AND source_id LIKE 'src-p10%'"
        ).run()

        // Domain F: mechanism downgrade, premature empirically_observed (with Ring 2D cleared in mutant DB), and Ring 2 blocker bleed
        db.query('DELETE FROM post_ai_archetypes').run()
        db.query(
          "UPDATE cross_ring_mechanisms SET empirical_status = 'structural_hypothesis' WHERE id = 'mech-marginal-code-collapse-saas-oversupply-loop'"
        ).run()
        db.query(
          "UPDATE cross_ring_mechanisms SET empirical_status = 'empirically_observed' WHERE id = 'mech-digital-ownership-erosion-sovereign-software-backlash'"
        ).run()
        db.query('UPDATE blockers SET source_ids = ? WHERE id = ?').run(
          JSON.stringify(['src-p1001-ia-software-all']),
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

      const tampered = buildPhase10CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(20)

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
      expect(findSrc(pressUpperRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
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
      expect(findSrc(missingCitCandidate?.entity_id)?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_cit'
      })
      expect(findSrc('src-p1005-valkey-lf-press')?.cells.license_spdx?.state).toBe('unfilled_gap')

      expect(
        tampered.rows.some(
          (r) => r.domain === 'software_supply_series' && r.cells.phase11_reservation_clean?.state === 'unfilled_gap'
        )
      ).toBe(true)

      const cohortGapShifts = tampered.rows.filter(
        (r) => r.domain === 'software_product_cohort' && r.cells.pricing_shift_coverage?.state === 'unfilled_gap'
      )
      expect(cohortGapShifts.length).toBeGreaterThanOrEqual(2)
      const cohortGapExits = tampered.rows.filter(
        (r) => r.domain === 'software_product_cohort' && r.cells.exit_or_eol_year?.state === 'unfilled_gap'
      )
      expect(cohortGapExits.length).toBeGreaterThanOrEqual(2)

      expect(
        tampered.rows.some(
          (r) =>
            r.domain === 'digital_ownership_revocation_events' &&
            r.cells.linked_org_ids_no_placeholder?.state === 'unfilled_gap'
        )
      ).toBe(true)

      const swhOrg = tampered.rows.find(
        (r) => r.domain === 'statutory_judicial_preservation_orgs' && r.entity_id === 'software-heritage'
      )
      expect(swhOrg?.cells.official_url_and_referenced).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'unreferenced_steward_org'
      })

      const mechMarginal = tampered.rows.find(
        (r) =>
          r.domain === 'ring2c_milestones_findings_coupling' &&
          r.entity_id === 'mech-marginal-code-collapse-saas-oversupply-loop'
      )
      expect(mechMarginal?.cells.falsification_or_isolation?.state).toBe('unfilled_gap')
      const mechOwn = tampered.rows.find(
        (r) =>
          r.domain === 'ring2c_milestones_findings_coupling' &&
          r.entity_id === 'mech-digital-ownership-erosion-sovereign-software-backlash'
      )
      expect(mechOwn?.cells.falsification_or_isolation?.state).toBe('unfilled_gap')

      const coupledBlk = tampered.rows.find(
        (r) => r.domain === 'ring2c_milestones_findings_coupling' && r.entity_id === 'blk/liability-insurability-trust'
      )
      expect(coupledBlk?.cells.falsification_or_isolation).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'non_coupled_blocker_p10_bleed'
      })
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('anti-cheating negative test: Domain G hard-fails on missing catalog anchors, stale Post-Wave 1–3, missing inventory link, banned advice phrase, and stale Paper VIII / Paper X Synthesis Findings label in dossier or src-p10* digest', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p10-inv-domg-'))
    try {
      const db = new Database(sharedDbPath, { readonly: true })
      let targetSourceId = ''
      let targetRelPath = ''
      let targetSourceId2 = ''
      let targetRelPath2 = ''
      let sampleProductId = ''
      let sampleEventId = ''
      try {
        const hits = db
          .query(
            "SELECT source_id, local_path FROM sources WHERE source_id LIKE 'src-p1001-%' AND local_path LIKE 'content/sources/digests/%' ORDER BY source_id LIMIT 2"
          )
          .all() as { source_id: string; local_path: string }[]
        targetSourceId = hits[0]?.source_id ?? ''
        targetRelPath = hits[0]?.local_path ?? ''
        targetSourceId2 = hits[1]?.source_id ?? ''
        targetRelPath2 = hits[1]?.local_path ?? ''
        sampleProductId =
          (
            db.query('SELECT product_id FROM software_product_cohort ORDER BY product_id LIMIT 1').get() as {
              product_id: string
            } | null
          )?.product_id ?? ''
        sampleEventId =
          (
            db
              .query(
                "SELECT event_id FROM policy_social_events WHERE category = 'digital_ownership_consumer_law' ORDER BY event_id LIMIT 1"
              )
              .get() as { event_id: string } | null
          )?.event_id ?? ''
      } finally {
        db.close()
      }
      expect(targetSourceId.length).toBeGreaterThan(0)
      expect(targetSourceId2.length).toBeGreaterThan(0)
      expect(sampleProductId.length).toBeGreaterThan(0)
      expect(sampleEventId.length).toBeGreaterThan(0)

      const targetBaseName = targetRelPath.slice('content/sources/digests/'.length)
      const targetBaseName2 = targetRelPath2.slice('content/sources/digests/'.length)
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
        if (entry === targetBaseName || entry === targetBaseName2) {
          copyFileSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        } else {
          symlinkSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        }
      }

      const catalogPath = join(tmpRoot, 'content', 'software', 'product-cohort-and-ownership-events-catalog.md')
      writeFileSync(
        catalogPath,
        readFileSync(catalogPath, 'utf-8')
          .replaceAll(`{#${sampleProductId}}`, '')
          .replaceAll(`{#${sampleEventId}}`, ''),
        'utf-8'
      )

      const p1006Path = join(tmpRoot, 'content', 'software', 'monetization-and-subscription-transitions.md')
      const bannedAdvice = ['buy', 'rating'].join(' ')
      writeFileSync(p1006Path, `${readFileSync(p1006Path, 'utf-8')}\n\nClear ${bannedAdvice} signal.\n`, 'utf-8')

      const p1010Path = join(tmpRoot, 'content', 'software', 'historical-laws-of-software-longevity.md')
      writeFileSync(p1010Path, `${readFileSync(p1010Path, 'utf-8')}\n\nSee Paper VIII Finding #110.\n`, 'utf-8')

      const readmePath = join(tmpRoot, 'content', 'software', 'README.md')
      writeFileSync(
        readmePath,
        `${readFileSync(readmePath, 'utf-8').replaceAll('../audits/phase10-coverage-inventory.md', './missing.md')}\n\nPost-Wave 1–3\n`,
        'utf-8'
      )

      const digestAbs = join(tmpDigestsDir, targetBaseName)
      writeFileSync(digestAbs, `${readFileSync(digestAbs, 'utf-8')}\n\nStale Paper VIII reference.\n`, 'utf-8')
      const digestAbs2 = join(tmpDigestsDir, targetBaseName2)
      writeFileSync(digestAbs2, `${readFileSync(digestAbs2, 'utf-8')}\n\n## Paper X Synthesis Findings\n`, 'utf-8')

      const tampered = buildPhase10CoverageInventory(tmpRoot, sharedDbPath)
      const findDoc = (relPath: string) =>
        tampered.rows.find((r) => r.domain === 'ring2c_dossiers_and_monographs' && r.entity_id === relPath)

      expect(
        findDoc('content/software/product-cohort-and-ownership-events-catalog.md')?.cells.drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_catalog_anchors:2'
      })
      expect(
        findDoc('content/software/monetization-and-subscription-transitions.md')?.cells.drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'banned_advice_phrase_violation'
      })
      expect(
        findDoc('content/software/historical-laws-of-software-longevity.md')?.cells.drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_paper_viii_label'
      })
      expect(findDoc('content/software/README.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_post_wave_1_3_banner'
      })
      expect(findDoc('content/software/README.md')?.cells.index_linked?.state).toBe('unfilled_gap')

      const badDigestSrc = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === targetSourceId)
      expect(badDigestSrc?.cells.local_artifact_md?.state).toBe('unfilled_gap')
      const badDigestSrc2 = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === targetSourceId2)
      expect(badDigestSrc2?.cells.local_artifact_md?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)
})
