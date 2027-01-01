import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-r1b-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 5 Ring 1B domains with 100% local .md, 23 open corpora, 28 field dossiers, and 22 Tier-1 usage models', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildRing1bCoverageInventory(REPO_ROOT, sharedDbPath)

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
      expect(row.cells.sha256_integrity?.display.startsWith('phase2_model_card_sha:')).toBe(false)
      expect(row.cells.sha256_integrity?.display.startsWith('unbacked:')).toBe(false)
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

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/ring1b-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderRing1bInventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(report.totalAuditedCells + 1)

    const html = renderRing1bInventoryHtml(report)
    expect(html).toContain('Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory')
    expect(html).toContain('"open_corpora"')
    expect(html).toContain('"tier1_usage"')
    expect(html).toContain('Export Filtered CSV')

    // Phase 5 Red-Team R1 (D4): zero stale pending-Wave-3B / Ring 2B P5.01 labels post-Phase-5 completion
    const staleTerms = ['Ring 2B P5.01', 'ring2b_pending_wave3b']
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
    const wave3bRow = report.rows.find(
      (r) => r.domain === 'training_sources' && r.entity_id === 'src/wave3-embodied-robotics'
    )
    for (const col of ['tokens_mid', 'field_token_stock_rows', 'usage_or_mix_links']) {
      expect(wave3bRow?.cells[col]).toEqual({
        state: 'not_applicable',
        reason: null,
        display: 'n/a (tracked in Ring 2B embodied_models)'
      })
    }
  }, 30_000)

  test('anti-cheating negative test: unbacked synthetic SHA, bare-root URL, and cached HTTP 404/410 flip cells to unfilled_gap while 403 remains unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-r1b-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildRing1bCoverageInventory(REPO_ROOT, clonedDbPath)
      const populatedSources = baseline.rows.filter(
        (r) => r.domain === 'sources' && r.cells.sha256_integrity?.state === 'populated'
      )
      const shaRow = populatedSources[0]
      const urlRow = populatedSources[1]
      const urlRow404 = populatedSources[2]
      const urlRow410 = populatedSources[3]
      const urlRow403 = populatedSources[4]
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

      const tampered = buildRing1bCoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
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
