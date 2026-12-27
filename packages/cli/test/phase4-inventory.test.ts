import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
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
  test('live canonical DB achieves 0 unfilled_gap across all 11 Phase 4 domains (1,316 entities, 7,856 audited cells)', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p4-inv-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const report = buildPhase4CoverageInventory(REPO_ROOT, built.dbPath)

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
      }

      // Renderers produce clean Markdown, CSV, and interactive HTML explorer
      const md = renderPhase4InventoryMarkdown(report)
      expect(md).toContain('# Phase 4 (Rings 2 & 4) 11-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
      expect(md).toContain('Unfilled Gap: `0 / 7,856`')

      const csv = renderPhase4InventoryCsv(report)
      const csvLines = csv.trim().split('\n')
      expect(csvLines.length).toBe(7857)

      const html = renderPhase4InventoryHtml(report)
      expect(html).toContain('Phase 4 (Rings 2 &amp; 4) 11-Domain Epistemic Coverage Inventory')
      expect(html).toContain('Export Filtered CSV')
      for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
        expect(html).toContain(`"${domainId}"`)
      }
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('anti-cheating negative test: unbacked synthetic SHA and bare-root URL flip cells to unfilled_gap', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p4-inv-neg-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const baseline = buildPhase4CoverageInventory(REPO_ROOT, built.dbPath)
      const shaRow = baseline.rows.find(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          !r.cells.sha256_integrity.display.startsWith('phase2_model_card_sha:')
      )
      const urlRow = baseline.rows.find(
        (r) =>
          r.domain === 'sources' &&
          r.entity_id !== shaRow?.entity_id &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url'
      )
      expect(shaRow).toBeDefined()
      expect(urlRow).toBeDefined()

      const db = new Database(built.dbPath)
      try {
        db.query('UPDATE sources SET content_sha256 = ? WHERE source_id = ?').run(
          'a'.repeat(64),
          shaRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/',
          urlRow?.entity_id ?? ''
        )
      } finally {
        db.close()
      }

      const tampered = buildPhase4CoverageInventory(REPO_ROOT, built.dbPath)
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(2)
      const badSha = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === shaRow?.entity_id)
      const badUrl = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === urlRow?.entity_id)
      expect(badSha?.cells.sha256_integrity?.state).toBe('unfilled_gap')
      expect(badUrl?.cells.provenance_grade?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
