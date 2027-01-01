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
  buildPhase8CoverageInventory,
  renderPhase8InventoryCsv,
  renderPhase8InventoryHtml,
  renderPhase8InventoryMarkdown
} from '../src/phase8-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 219,
  brain_subsystems: 12,
  human_ai_bandwidth: 59,
  cognition_forecasts: 27,
  bci_sponsor_orgs: 4,
  ring3c_milestones_findings_coupling: 26,
  ring3c_dossiers_and_monographs: 8
}

describe('phase8-inventory — 7-domain Phase 8 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p8-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 7 Phase 8 domains (355 entities, 2,118 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase8CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(7)
    expect(report.totalAuditedCells).toBe(2118)
    expect(report.epistemicTotals.populated.count).toBe(1970)
    expect(report.epistemicTotals.not_applicable.count).toBe(120)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(0)
    expect(report.epistemicTotals.unreported.count).toBe(28)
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
    expect(totalEntities).toBe(355)
    expect(grandTotal).toBe(2118)

    // Closed 7-code enum (6 active codes summing to 28 + rate_limited_429_no_bypass parity)
    expect(report.unreportedReasons).toEqual({
      waf_blocked_403_no_bypass: 1,
      no_peer_reviewed_cortical_bits_s_consensus: 6,
      non_additive_metabolic_partition_unmeasured: 6,
      rct_percentage_ci_not_reported_upstream: 12,
      metaculus_cdf_point_no_binary_ci_band: 2,
      waf_blocked_403_companion_source: 1
    })

    // Domain A strict zero-exemption SHA, local_path, CC0-1.0 & dedicated URL lock
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(219)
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

    // 206/206 (100.0%) scholarly papers OpenAlex-cited + 13 non-paper records
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(206)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'populated').length).toBe(206)

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase8InventoryMarkdown(report)
    expect(md).toContain('# Phase 8 (Ring 3C — Paper VIII) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 2,118`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase8-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase8InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(2119)

    const html = renderPhase8InventoryHtml(report)
    expect(html).toContain('Phase 8 (Ring 3C) 7-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: synthetic SHA, repeated SHA, bare-root URL, cached 404/410, unallowlisted null SHA, missing OpenAlex citation, MIT license drift, non-whitelisted nulls, unlinked subsystem, and quarantined ID flip to unfilled_gap while 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p8-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase8CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id !== 'src-p802-deepseek-open-infra-2025' &&
          r.entity_id !== 'src-p805-shannon-1948'
      )
      const synShaRow = candidates[0]
      const repShaRow = candidates[1]
      const bareUrlRow = candidates[2]
      const urlRow404 = candidates[3]
      const urlRow410 = candidates[4]
      const urlRow403 = candidates[5]
      const urlRow429 = candidates[6]
      const unallowNullRow = candidates[7]
      const pressNoSlashRow = candidates[8]
      const pressUpperRow = candidates[9]
      const investorsNoSlashRow = candidates[10]
      expect(synShaRow).toBeDefined()
      expect(repShaRow).toBeDefined()
      expect(bareUrlRow).toBeDefined()
      expect(urlRow404).toBeDefined()
      expect(urlRow410).toBeDefined()
      expect(urlRow403).toBeDefined()
      expect(urlRow429).toBeDefined()
      expect(unallowNullRow).toBeDefined()
      expect(pressNoSlashRow).toBeDefined()
      expect(pressUpperRow).toBeDefined()
      expect(investorsNoSlashRow).toBeDefined()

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
          'https://example.org/press',
          pressNoSlashRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/PRESS/',
          pressUpperRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/investors',
          investorsNoSlashRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL WHERE source_id IN (?, ?, ?, ?)').run(
          urlRow404?.entity_id ?? '',
          urlRow410?.entity_id ?? '',
          urlRow403?.entity_id ?? '',
          urlRow429?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL, canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/unfetched-p8-null-sha-probe',
          unallowNullRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET citation_count = NULL WHERE source_id = ?').run('src-p805-shannon-1948')
        db.query('UPDATE sources SET license_spdx = ? WHERE source_id = ?').run(
          'MIT',
          'src-p802-deepseek-open-infra-2025'
        )
        db.query('UPDATE brain_subsystems SET effective_bandwidth_bits_per_sec_est = NULL WHERE id = ?').run(
          'sub-spoken-language-perisylvian'
        )
        db.query('UPDATE brain_subsystems SET metabolic_power_share_pct_est = NULL WHERE id = ?').run(
          'sub-vision-ventral-object-face'
        )
        db.query(
          'UPDATE human_ai_bandwidth SET human_ci_or_range_low = NULL, human_ci_or_range_high = NULL WHERE obs_id = ?'
        ).run('bw-reading-silent-nonfiction-wpm')
        db.query('UPDATE human_ai_bandwidth SET source_id = ? WHERE obs_id = ?').run(
          'src-p804-kosmyna-2025',
          'bw-speech-production-rate-wpm'
        )
        db.query('DELETE FROM human_ai_bandwidth WHERE subsystem_id = ?').run('sub-vestibular-balance-gyroscope')
        db.query(
          'UPDATE forecasts SET probability_low_0_to_1 = NULL, probability_high_0_to_1 = NULL WHERE forecast_id = ?'
        ).run('fcst-pre-bci-fda-clinical-pma-2030')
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

      const tampered = buildPhase8CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(16)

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
      expect(findSrc(pressNoSlashRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(findSrc(pressUpperRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(findSrc(investorsNoSlashRow?.entity_id)?.cells.provenance_grade?.state).toBe('unfilled_gap')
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
      expect(findSrc('src-p805-shannon-1948')?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_cit'
      })
      expect(findSrc('src-p802-deepseek-open-infra-2025')?.cells.license_spdx?.state).toBe('unfilled_gap')

      const spoken = tampered.rows.find(
        (r) => r.domain === 'brain_subsystems' && r.entity_id === 'sub-spoken-language-perisylvian'
      )
      expect(spoken?.cells.effective_bandwidth_bits_s?.state).toBe('unfilled_gap')

      const ventral = tampered.rows.find(
        (r) => r.domain === 'brain_subsystems' && r.entity_id === 'sub-vision-ventral-object-face'
      )
      expect(ventral?.cells.metabolic_power_share_pct?.state).toBe('unfilled_gap')

      const vestib = tampered.rows.find(
        (r) => r.domain === 'brain_subsystems' && r.entity_id === 'sub-vestibular-balance-gyroscope'
      )
      expect(vestib?.cells.bandwidth_linkage_and_sources?.state).toBe('unfilled_gap')

      const bwCi = tampered.rows.find(
        (r) => r.domain === 'human_ai_bandwidth' && r.entity_id === 'bw-reading-silent-nonfiction-wpm'
      )
      expect(bwCi?.cells.human_ci_or_range?.state).toBe('unfilled_gap')

      const bwQuar = tampered.rows.find(
        (r) => r.domain === 'human_ai_bandwidth' && r.entity_id === 'bw-speech-production-rate-wpm'
      )
      expect(bwQuar?.cells.dual_source_provenance?.state).toBe('unfilled_gap')
      expect(bwQuar?.cells.subsystem_and_category?.state).toBe('unfilled_gap')

      const fcBand = tampered.rows.find(
        (r) => r.domain === 'cognition_forecasts' && r.entity_id === 'fcst-pre-bci-fda-clinical-pma-2030'
      )
      expect(fcBand?.cells.probability_band?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('anti-cheating negative test: Domain G hard-fails on missing catalog anchor, stale Wave 4 handoff in P8.06, and missing open-card link in cognition README', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p8-inv-domg-'))
    try {
      mkdirSync(join(tmpRoot, 'content'), { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(join(REPO_ROOT, 'content', 'sources'), join(tmpRoot, 'content', 'sources'))
      cpSync(join(REPO_ROOT, 'content', 'cognition'), join(tmpRoot, 'content', 'cognition'), { recursive: true })

      const catalogPath = join(tmpRoot, 'content', 'cognition', 'brain-subsystems-and-bci-catalog.md')
      writeFileSync(
        catalogPath,
        readFileSync(catalogPath, 'utf-8').replaceAll('{#sub-vestibular-balance-gyroscope}', ''),
        'utf-8'
      )

      const p806Path = join(tmpRoot, 'content', 'cognition', 'preregistered-cognition-forecasts.md')
      writeFileSync(
        p806Path,
        `${readFileSync(p806Path, 'utf-8')}\n\nhanding cleanly to **Convergence Wave 4**\n`,
        'utf-8'
      )

      const readmePath = join(tmpRoot, 'content', 'cognition', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replaceAll(
          '../sources/open-cards/p802-deepseek-open-infra-2025.md',
          './missing-open-card.md'
        ),
        'utf-8'
      )

      const tampered = buildPhase8CoverageInventory(tmpRoot, sharedDbPath)
      const findDoc = (relPath: string) =>
        tampered.rows.find((r) => r.domain === 'ring3c_dossiers_and_monographs' && r.entity_id === relPath)

      expect(findDoc('content/cognition/brain-subsystems-and-bci-catalog.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_catalog_anchors:1'
      })
      expect(findDoc('content/cognition/preregistered-cognition-forecasts.md')?.cells.drift_and_hygiene_clean).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_wave4_handoff_in_p806'
      })
      expect(findDoc('content/cognition/README.md')?.cells.index_linked?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)
})
