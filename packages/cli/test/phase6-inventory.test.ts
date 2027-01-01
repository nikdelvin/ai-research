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
  buildPhase6CoverageInventory,
  renderPhase6InventoryCsv,
  renderPhase6InventoryHtml,
  renderPhase6InventoryMarkdown
} from '../src/phase6-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 326,
  key_figures: 59,
  figure_relationships: 117,
  figure_stance_shifts: 81,
  ring3b_milestones: 14,
  findings_and_mechanisms: 7,
  ring3b_dossiers_and_monographs: 66
}

describe('phase6-inventory — 7-domain Phase 6 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p6-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 7 Phase 6 domains (670 entities, 3,940 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase6CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(7)
    expect(report.totalAuditedCells).toBe(3940)
    expect(report.epistemicTotals.populated.count).toBe(3567)
    expect(report.epistemicTotals.not_applicable.count).toBe(344)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(0)
    expect(report.epistemicTotals.unreported.count).toBe(29)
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
    expect(totalEntities).toBe(670)
    expect(grandTotal).toBe(3940)

    // Closed 6-code unreported reason counts
    expect(report.unreportedReasons).toEqual({
      video_media_oembed_only: 1,
      waf_blocked_403_no_bypass: 11,
      wikipedia_encyclopedia_tagged_paper: 6,
      birth_year_undisclosed_public_record: 6,
      waf_blocked_403_companion_source: 5
    })

    // Domain A strict zero-exemption SHA, local_path & dedicated URL lock
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(326)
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

    // 29 papers = 23 actual scholarly papers cited via OpenAlex + 6 Wikipedia summaries tagged paper
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(29)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'populated').length).toBe(23)
    expect(
      papers.filter((r) => r.cells.paper_citation_count?.reason === 'wikipedia_encyclopedia_tagged_paper').length
    ).toBe(6)

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase6InventoryMarkdown(report)
    expect(md).toContain('# Phase 6 (Ring 3B — Paper VII) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 3,940`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase6-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase6InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(3941)

    const html = renderPhase6InventoryHtml(report)
    expect(html).toContain('Phase 6 (Ring 3B) 7-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: synthetic SHA, repeated SHA, bare-root URL, cached 404/410, unindexed arXiv paper, non-whitelisted nulls, and Goldwater term flip to unfilled_gap while 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p6-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase6CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id !== 'src-p601-arxiv-2405-04434-deepseek-v2'
      )
      const synShaRow = candidates[0]
      const repShaRow = candidates[1]
      const bareUrlRow = candidates[2]
      const urlRow404 = candidates[3]
      const urlRow410 = candidates[4]
      const urlRow403 = candidates[5]
      const urlRow429 = candidates[6]
      expect(synShaRow).toBeDefined()
      expect(repShaRow).toBeDefined()
      expect(bareUrlRow).toBeDefined()
      expect(urlRow404).toBeDefined()
      expect(urlRow410).toBeDefined()
      expect(urlRow403).toBeDefined()
      expect(urlRow429).toBeDefined()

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
        db.query('UPDATE sources SET citation_count = NULL WHERE source_id = ?').run(
          'src-p601-arxiv-2405-04434-deepseek-v2'
        )
        db.query('UPDATE key_figures SET birth_year = NULL, decision_style_notes = ? WHERE id = ?').run(
          'Contains prohibited narcissistic personality disorder phrase.',
          'sam-altman'
        )
        db.query('UPDATE key_figures SET affiliated_org_ids = ? WHERE id = ?').run('[]', 'jensen-huang')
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

      const tampered = buildPhase6CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
      expect(tampered.epistemicTotals.unfilled_gap.count).toBeGreaterThanOrEqual(9)

      const findSrc = (sid: string | undefined) =>
        tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === sid)
      const findFig = (fid: string) => tampered.rows.find((r) => r.domain === 'key_figures' && r.entity_id === fid)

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
      expect(findSrc('src-p601-arxiv-2405-04434-deepseek-v2')?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_cit'
      })
      expect(findFig('sam-altman')?.cells.birth_year_record?.state).toBe('unfilled_gap')
      expect(findFig('sam-altman')?.cells.biography_and_governance).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'goldwater_or_pii_violation'
      })
      expect(findFig('jensen-huang')?.cells.org_affiliations?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 6 Red-Team R1 (D1–D2): Domain G hard-fails on dropped dossier bio/trajectory prose, blank-section holes, and false-isolate labeling', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p6-inv-d1d2-'))
    try {
      mkdirSync(join(tmpRoot, 'content'), { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(join(REPO_ROOT, 'content', 'sources'), join(tmpRoot, 'content', 'sources'))
      cpSync(join(REPO_ROOT, 'content', 'people'), join(tmpRoot, 'content', 'people'), { recursive: true })

      const db = new Database(sharedDbPath, { readonly: true })
      let samBio = ''
      let darioTraj = ''
      try {
        samBio =
          (
            db.query("SELECT formative_background_summary FROM key_figures WHERE id = 'sam-altman'").get() as {
              formative_background_summary: string
            } | null
          )?.formative_background_summary.trim() ?? ''
        darioTraj =
          (
            db.query("SELECT personal_growth_trajectory FROM key_figures WHERE id = 'dario-amodei'").get() as {
              personal_growth_trajectory: string
            } | null
          )?.personal_growth_trajectory.trim() ?? ''
      } finally {
        db.close()
      }
      expect(samBio.length).toBeGreaterThan(20)
      expect(darioTraj.length).toBeGreaterThan(20)

      const samPath = join(tmpRoot, 'content', 'people', 'figures', 'sam-altman.md')
      writeFileSync(samPath, readFileSync(samPath, 'utf-8').replace(samBio, 'REDACTED_BIO'), 'utf-8')

      const darioPath = join(tmpRoot, 'content', 'people', 'figures', 'dario-amodei.md')
      writeFileSync(darioPath, readFileSync(darioPath, 'utf-8').replace(darioTraj, 'REDACTED_TRAJ'), 'utf-8')

      const hintonPath = join(tmpRoot, 'content', 'people', 'figures', 'geoffrey-hinton.md')
      writeFileSync(
        hintonPath,
        readFileSync(hintonPath, 'utf-8').replace(
          '## 2. Formative Background & Education / Mentors\n\n',
          '## 2. Formative Background & Education / Mentors\n\n\n\n'
        ),
        'utf-8'
      )

      const ilyaPath = join(tmpRoot, 'content', 'people', 'figures', 'ilya-sutskever.md')
      writeFileSync(
        ilyaPath,
        readFileSync(ilyaPath, 'utf-8').replace(
          /\| \*\*Brandes Betweenness Rank \/ Raw \/ Norm\*\* \|.*$/m,
          '| **Brandes Betweenness Rank / Raw / Norm** | `0.00` *(isolated — no edges in 59-node graph)* |'
        ),
        'utf-8'
      )

      const hockPath = join(tmpRoot, 'content', 'people', 'figures', 'hock-tan.md')
      writeFileSync(
        hockPath,
        readFileSync(hockPath, 'utf-8').replace('unique neighbors: `3`', 'unique neighbors: `0`'),
        'utf-8'
      )

      const readmePath = join(tmpRoot, 'content', 'people', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replace(/(\| `hock-tan` \|[^\n]*?)#16 \(`66\.50`\)/, '$1iso (`0.00`)'),
        'utf-8'
      )

      const tampered = buildPhase6CoverageInventory(tmpRoot, sharedDbPath)
      const cellOf = (entityId: string) =>
        tampered.rows.find((r) => r.domain === 'ring3b_dossiers_and_monographs' && r.entity_id === entityId)?.cells
          .portability_and_hygiene

      expect(cellOf('content/people/figures/sam-altman.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_formative_prose'
      })
      expect(cellOf('content/people/figures/dario-amodei.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_trajectory_prose'
      })
      expect(cellOf('content/people/figures/geoffrey-hinton.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'blank_section_hole'
      })
      expect(cellOf('content/people/figures/ilya-sutskever.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'false_isolate_dossier'
      })
      expect(cellOf('content/people/figures/hock-tan.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'false_isolate_dossier'
      })
      expect(cellOf('content/people/README.md')).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'false_isolate_in_readme'
      })
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 6 Red-Team R4 (D4): unallowlisted null-SHA source without cached 403/429 metadata flips Domain A and Domain D to unfilled_gap', () => {
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p6-inv-r4d4-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    copyFileSync(sharedDbPath, clonedDbPath)
    try {
      const db = new Database(clonedDbPath)
      try {
        db.query('UPDATE sources SET content_sha256 = NULL, canonical_url = ? WHERE source_id = ?').run(
          'https://example.org/unfetched-null-sha-probe',
          'src-p602-asml-20f-fy2024'
        )
      } finally {
        db.close()
      }
      const tampered = buildPhase6CoverageInventory(REPO_ROOT, clonedDbPath)
      const domA = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === 'src-p602-asml-20f-fy2024')
      const domD = tampered.rows.find(
        (r) => r.domain === 'figure_stance_shifts' && r.entity_id === 'shift-christophe-fouquet-export'
      )
      expect(domA?.cells.sha256_integrity).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'unverified_null_sha_no_403_evidence'
      })
      expect(domD?.cells.dual_source_sha_anchoring?.state).toBe('unfilled_gap')
      expect(domD?.cells.dual_source_sha_anchoring?.display.startsWith('bad_sha_anchor')).toBe(true)
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)
})
