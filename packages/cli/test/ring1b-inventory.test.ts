import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  buildRing1bCoverageInventory,
  renderRing1bInventoryCsv,
  renderRing1bInventoryHtml,
  renderRing1bInventoryMarkdown
} from '../src/ring1b-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('ring1b-inventory — 5-domain Phase 3 epistemic coverage & zero-gap lock', () => {
  test('live canonical DB achieves 0 unfilled_gap across all 5 Ring 1B domains with 100% local .md, 23 open corpora, 28 field dossiers, and 22 Tier-1 usage models', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-r1b-inv-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const report = buildRing1bCoverageInventory(REPO_ROOT, built.dbPath)

      expect(report.domains.length).toBe(5)
      expect(report.epistemicTotals.unfilled_gap.count).toBe(0)
      expect(report.totalAuditedCells).toBeGreaterThanOrEqual(1200)

      // Exact 5-state partition sum per domain + zero unfilled_gap per domain
      let grandTotal = 0
      for (const d of report.domains) {
        const sum =
          d.counts.populated +
          d.counts.not_applicable +
          d.counts.undisclosed_proprietary +
          d.counts.unreported +
          d.counts.unfilled_gap
        expect(sum).toBe(d.totalCells)
        expect(d.counts.unfilled_gap).toBe(0)
        grandTotal += d.totalCells
      }
      expect(grandTotal).toBe(report.totalAuditedCells)

      // Domain A: Phase 3 PrimarySources (>=114 rows, 100% local .md, >=13 verbatim open-cards, >=35 cited papers)
      const domainA = report.rows.filter((r) => r.domain === 'sources')
      expect(domainA.length).toBeGreaterThanOrEqual(114)
      let openCardCount = 0
      let citedPaperCount = 0
      for (const row of domainA) {
        expect(row.cells.local_artifact_md?.state).toBe('populated')
        expect(row.cells.provenance_grade?.state).toBe('populated')
        expect(row.cells.license_spdx?.state).toBe('populated')
        expect(row.cells.published_at?.state).toBe('populated')
        if (row.cells.local_artifact_md?.display === 'open_card_md') openCardCount += 1
        if (row.cells.paper_citation_count?.state === 'populated') citedPaperCount += 1
        if (row.cells.sha256_integrity?.state === 'unreported') {
          expect(row.cells.sha256_integrity.reason).toBe('waf_blocked_403_no_bypass')
        }
      }
      expect(openCardCount).toBeGreaterThanOrEqual(13)
      expect(citedPaperCount).toBeGreaterThanOrEqual(35)

      // Domain B: 37 Training Data Sources
      const domainB = report.rows.filter((r) => r.domain === 'training_sources')
      expect(domainB.length).toBe(37)

      // Domain C: 23 Open Reference Corpora (100% populated!)
      const domainC = report.rows.filter((r) => r.domain === 'open_corpora')
      expect(domainC.length).toBe(23)
      for (const row of domainC) {
        for (const res of Object.values(row.cells)) {
          expect(res.state).toBe('populated')
        }
      }

      // Domain D: 28 Scientific Fields (28/28 dedicated dossiers on disk!)
      const domainD = report.rows.filter((r) => r.domain === 'fields')
      expect(domainD.length).toBe(28)
      for (const row of domainD) {
        const dossierCell = row.cells.dedicated_field_dossier_md
        expect(dossierCell?.state).toBe('populated')
        expect(dossierCell ? existsSync(join(REPO_ROOT, dossierCell.display)) : false).toBe(true)
        expect(row.cells.field_token_stock_rows?.state).toBe('populated')
        expect(row.cells.structural_scores?.state).toBe('populated')
      }

      // Domain E: 22 Tier-1 Anchor Models (100% populated!)
      const domainE = report.rows.filter((r) => r.domain === 'tier1_usage')
      expect(domainE.length).toBe(22)
      for (const row of domainE) {
        for (const res of Object.values(row.cells)) {
          expect(res.state).toBe('populated')
        }
      }

      // Renderers produce clean Markdown, CSV, and interactive HTML explorer
      const md = renderRing1bInventoryMarkdown(report)
      expect(md).toContain('# Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
      expect(md).toContain('Unfilled Gap: `0 /')

      const csv = renderRing1bInventoryCsv(report)
      const csvLines = csv.trim().split('\n')
      expect(csvLines.length).toBe(report.totalAuditedCells + 1)

      const html = renderRing1bInventoryHtml(report)
      expect(html).toContain('Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory')
      expect(html).toContain('"open_corpora"')
      expect(html).toContain('"tier1_usage"')
      expect(html).toContain('Export Filtered CSV')
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
