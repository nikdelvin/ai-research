import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  buildPhase4CoverageInventory,
  renderPhase4InventoryCsv,
  renderPhase4InventoryHtml,
  renderPhase4InventoryMarkdown
} from '../src/phase4-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 652,
  supply_chokepoints: 19,
  data_centers: 101,
  corporate_financials: 121,
  structured_financing_deals: 52,
  historical_bubbles: 8,
  real_world_rcts: 47,
  claim_audits: 39,
  security_audits: 181,
  forecasts: 56,
  blockers_regimes_tier1: 40
}

describe('phase4-inventory — 11-domain Phase 4 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p4-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 11 Phase 4 domains (1,316 entities, 7,856 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase4CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(11)
    expect(report.totalAuditedCells).toBe(7856)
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
    expect(totalEntities).toBe(1316)
    expect(grandTotal).toBe(7856)

    // Domain A strict non-null local_path & dedicated URL lock (kept out of validator.ts for Phases 5-8)
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(652)
    for (const row of domainA) {
      expect(row.cells.local_artifact_md?.state).toBe('populated')
      expect(row.cells.provenance_grade?.state).toBe('populated')
      expect(row.cells.license_spdx?.state).toBe('populated')
      expect(row.cells.published_at?.state).toBe('populated')
      expect(row.cells.sha256_integrity?.display.startsWith('phase2_model_card_sha:')).toBe(false)
      expect(row.cells.sha256_integrity?.display.startsWith('unbacked:')).toBe(false)
    }

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase4InventoryMarkdown(report)
    expect(md).toContain('# Phase 4 (Rings 2 & 4) 11-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 7,856`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase4-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase4InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(7857)

    const html = renderPhase4InventoryHtml(report)
    expect(html).toContain('Phase 4 (Rings 2 &amp; 4) 11-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }

    // Phase 5 Red-Team R1 (D4): zero stale deferred-P5.03 labels post-Phase-5 completion
    const staleTerms = ['deferred P5.03', 'ring2b_deferred_p5_03', 'video_media_deferred_p5_03']
    for (const term of staleTerms) {
      expect(md.includes(term)).toBe(false)
    }
    for (const row of report.rows) {
      for (const cell of Object.values(row.cells)) {
        for (const term of staleTerms) {
          expect(cell.display.includes(term)).toBe(false)
          expect((cell.reason ?? '').includes(term)).toBe(false)
        }
      }
    }
    const optimusSrc = report.rows.find(
      (r) => r.domain === 'sources' && r.entity_id === 'src-tesla-optimus-20k-week-2026'
    )
    expect(optimusSrc?.cells.sha256_integrity).toEqual({
      state: 'unreported',
      reason: 'video_media_oembed_only',
      display: 'null (video media oEmbed only)'
    })
    const legacyOptimusClaim = report.rows.find(
      (r) => r.domain === 'claim_audits' && r.entity_id === 'claim-tesla-optimus-20k-week'
    )
    for (const col of [
      'audit_dimension_and_unit',
      'quantitative_hype_delta',
      'independent_source_citation',
      'evidence_tier',
      'counter_evidence_summary'
    ]) {
      expect(legacyOptimusClaim?.cells[col]).toEqual({
        state: 'not_applicable',
        reason: null,
        display: 'n/a (superseded by P5.03 row)'
      })
    }
  }, 30_000)

  test('anti-cheating negative test: unbacked synthetic SHA, bare-root URL, and cached HTTP 404/410 flip cells to unfilled_gap', () => {
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p4-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase4CoverageInventory(REPO_ROOT, clonedDbPath)
      const shaRow = baseline.rows.find(
        (r) => r.domain === 'sources' && r.cells.sha256_integrity?.state === 'populated'
      )
      const urlRow = baseline.rows.find(
        (r) =>
          r.domain === 'sources' &&
          r.entity_id !== shaRow?.entity_id &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url'
      )
      const usedIds = new Set([shaRow?.entity_id, urlRow?.entity_id])
      const deadCandidates = baseline.rows.filter(
        (r) => r.domain === 'sources' && !usedIds.has(r.entity_id) && r.cells.sha256_integrity?.state === 'populated'
      )
      const urlRow404 = deadCandidates[0]
      const urlRow410 = deadCandidates[1]
      const urlRow403 = deadCandidates[2]
      expect(shaRow).toBeDefined()
      expect(urlRow).toBeDefined()
      expect(urlRow404).toBeDefined()
      expect(urlRow410).toBeDefined()
      expect(urlRow403).toBeDefined()

      const db = new Database(clonedDbPath)
      let url404 = ''
      let url410 = ''
      let url403 = ''
      try {
        url404 =
          (
            db.query('SELECT canonical_url FROM sources WHERE source_id = ?').get(urlRow404?.entity_id ?? '') as {
              canonical_url: string
            } | null
          )?.canonical_url ?? ''
        url410 =
          (
            db.query('SELECT canonical_url FROM sources WHERE source_id = ?').get(urlRow410?.entity_id ?? '') as {
              canonical_url: string
            } | null
          )?.canonical_url ?? ''
        url403 =
          (
            db.query('SELECT canonical_url FROM sources WHERE source_id = ?').get(urlRow403?.entity_id ?? '') as {
              canonical_url: string
            } | null
          )?.canonical_url ?? ''

        db.query('UPDATE sources SET content_sha256 = ? WHERE source_id = ?').run(
          'a'.repeat(64),
          shaRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/',
          urlRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET content_sha256 = NULL WHERE source_id IN (?, ?, ?)').run(
          urlRow404?.entity_id ?? '',
          urlRow410?.entity_id ?? '',
          urlRow403?.entity_id ?? ''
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

      const tampered = buildPhase4CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(4)
      const badSha = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === shaRow?.entity_id)
      const badUrl = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === urlRow?.entity_id)
      const bad404 = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === urlRow404?.entity_id)
      const bad410 = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === urlRow410?.entity_id)
      const kept403 = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === urlRow403?.entity_id)
      expect(badSha?.cells.sha256_integrity?.state).toBe('unfilled_gap')
      expect(badUrl?.cells.provenance_grade?.state).toBe('unfilled_gap')
      expect(bad404?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'dead_url_http_404'
      })
      expect(bad410?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'dead_url_http_410'
      })
      expect(kept403?.cells.sha256_integrity?.state).toBe('unreported')
      expect(kept403?.cells.sha256_integrity?.reason).toBe('waf_blocked_403_no_bypass')
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)
})
