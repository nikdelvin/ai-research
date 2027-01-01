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
  buildPhase9CoverageInventory,
  renderPhase9InventoryCsv,
  renderPhase9InventoryHtml,
  renderPhase9InventoryMarkdown
} from '../src/phase9-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const EXPECTED_DOMAIN_COUNTS: Readonly<Record<string, number>> = {
  sources: 319,
  neuromodulatory_loops: 10,
  niche_construction_equilibria: 21,
  power_equilibria_forecasts: 28,
  commons_and_treaty_steward_orgs: 7,
  ring3d_milestones_findings_coupling: 26,
  ring3d_dossiers_and_monographs: 8
}

describe('phase9-inventory — 7-domain Phase 9 epistemic coverage & zero-gap lock', () => {
  let sharedTmpDist = ''
  let sharedDbPath = ''

  beforeAll(() => {
    sharedTmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p9-inv-'))
    const built = buildDatabase(REPO_ROOT, sharedTmpDist)
    sharedDbPath = built.dbPath
  }, 30_000)

  afterAll(() => {
    if (sharedTmpDist) {
      rmSync(sharedTmpDist, { recursive: true, force: true })
    }
  })

  test('live canonical DB achieves 0 unfilled_gap across all 7 Phase 9 domains (419 entities, 2,499 audited cells)', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const report = buildPhase9CoverageInventory(REPO_ROOT, sharedDbPath)

    expect(report.domains.length).toBe(7)
    expect(report.totalAuditedCells).toBe(2499)
    expect(report.epistemicTotals.populated.count).toBe(2411)
    expect(report.epistemicTotals.not_applicable.count).toBe(81)
    expect(report.epistemicTotals.undisclosed_proprietary.count).toBe(0)
    expect(report.epistemicTotals.unreported.count).toBe(7)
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
    expect(totalEntities).toBe(419)
    expect(grandTotal).toBe(2499)

    // Closed 5-code enum (4 active codes summing to 7 + rate_limited_429_no_bypass parity)
    expect(report.unreportedReasons).toEqual({
      waf_blocked_403_no_bypass: 2,
      metaculus_cdf_point_no_binary_ci_band: 2,
      waf_blocked_403_forecast_source: 2,
      waf_blocked_403_companion_source: 1
    })

    // Domain A strict zero-exemption SHA, local_path, license & dedicated URL lock
    const domainA = report.rows.filter((r) => r.domain === 'sources')
    expect(domainA.length).toBe(319)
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

    // 308/308 (100.0%) scholarly papers OpenAlex-cited + 10 non-paper records
    const papers = domainA.filter((r) => r.cells.paper_citation_count?.state !== 'not_applicable')
    expect(papers.length).toBe(308)
    expect(papers.filter((r) => r.cells.paper_citation_count?.state === 'populated').length).toBe(308)

    // Renderers produce clean Markdown, CSV, and interactive HTML explorer
    const md = renderPhase9InventoryMarkdown(report)
    expect(md).toContain('# Phase 9 (Ring 3D — Paper IX) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit')
    expect(md).toContain('Unfilled Gap: `0 / 2,499`')

    // D1 lock: committed inventory Markdown matches freshly compiled SQLite output (timestamp-stripped)
    const stripTimestamps = (s: string): string => s.replace(/^.*Generated.*\d{4}-\d{2}-\d{2}T.*$/gm, '').trimEnd()
    const diskMd = readFileSync(join(REPO_ROOT, 'content/audits/phase9-coverage-inventory.md'), 'utf-8')
    expect(stripTimestamps(diskMd)).toBe(stripTimestamps(md))

    const csv = renderPhase9InventoryCsv(report)
    const csvLines = csv.trim().split('\n')
    expect(csvLines.length).toBe(2500)

    const html = renderPhase9InventoryHtml(report)
    expect(html).toContain('Phase 9 (Ring 3D) 7-Domain Epistemic Coverage Inventory')
    expect(html).toContain('Export Filtered CSV')
    for (const domainId of Object.keys(EXPECTED_DOMAIN_COUNTS)) {
      expect(html).toContain(`"${domainId}"`)
    }
  }, 30_000)

  test('anti-cheating negative test: synthetic SHA, repeated SHA, bare-root/hub URLs, cached 404/410, unallowlisted null SHA, missing OpenAlex citation, org-link rules, non-whitelisted forecast nulls/WAF, unreferenced steward org, and Ring 2 blocker bleed flip to unfilled_gap while 403/429 stay unreported', () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpNeg = mkdtempSync(join(tmpdir(), 'ai-research-p9-inv-neg-'))
    const clonedDbPath = join(tmpNeg, 'ai-research.sqlite')
    const tmpMetaDir = join(tmpNeg, 'meta')
    mkdirSync(tmpMetaDir, { recursive: true })
    copyFileSync(sharedDbPath, clonedDbPath)

    try {
      const baseline = buildPhase9CoverageInventory(REPO_ROOT, clonedDbPath)
      const candidates = baseline.rows.filter(
        (r) =>
          r.domain === 'sources' &&
          r.cells.sha256_integrity?.state === 'populated' &&
          r.cells.provenance_grade?.display === 'B_dedicated_primary_url' &&
          r.entity_id.startsWith('src-p901-')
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
      const missingCitRow = candidates[11]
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
      expect(missingCitRow).toBeDefined()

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
          'https://example.org/unfetched-p9-null-sha-probe',
          unallowNullRow?.entity_id ?? ''
        )
        db.query('UPDATE sources SET citation_count = NULL WHERE source_id = ?').run(missingCitRow?.entity_id ?? '')

        // Domain C: empty modern institutional linked_org_ids & non-empty bio/cultural linked_org_ids
        db.query('UPDATE niche_construction_equilibria SET linked_org_ids = ? WHERE case_id = ?').run(
          '[]',
          'case-linux-kernel-copyleft-peer-production'
        )
        db.query('UPDATE niche_construction_equilibria SET linked_org_ids = ? WHERE case_id = ?').run(
          '["huggingface","meta-ai","arxiv","stanford-crfm"]',
          'case-open-eval-benchmarks-reproducible-ml'
        )
        db.query('UPDATE niche_construction_equilibria SET linked_org_ids = ? WHERE case_id = ?').run(
          '["openai"]',
          'case-nowak-five-rules-reciprocity'
        )

        // Domain D: non-whitelisted null band & non-whitelisted WAF-403 forecast source
        db.query(
          'UPDATE forecasts SET probability_low_0_to_1 = NULL, probability_high_0_to_1 = NULL WHERE forecast_id = ?'
        ).run('fcst-pre-p9-nvidia-dc-share-70pct-2029')
        db.query('UPDATE forecasts SET source_id = ? WHERE forecast_id = ?').run(
          'src-p906-ca-sb53-2025',
          'fcst-pre-p9-nvidia-dc-share-70pct-2029'
        )

        // Domain E: unreferenced steward org (linux-foundation was removed above; verify wikimedia-foundation if unlinked from milestones too)
        db.query('UPDATE milestones SET linked_entity_ids = ? WHERE source_id LIKE ?').run(
          '["loop-hpa-cortisol-uncertainty-control"]',
          'src-p9%'
        )

        // Domain F: Ring 2 blocker bleed
        db.query('UPDATE blockers SET source_ids = ? WHERE id = ?').run(
          JSON.stringify(['src-p901-peters-2017']),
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

      const tampered = buildPhase9CoverageInventory(REPO_ROOT, clonedDbPath, { extraMetaDirs: [tmpMetaDir] })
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
      expect(findSrc(missingCitRow?.entity_id)?.cells.paper_citation_count).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_openalex_cit'
      })

      const linuxCase = tampered.rows.find(
        (r) =>
          r.domain === 'niche_construction_equilibria' && r.entity_id === 'case-linux-kernel-copyleft-peer-production'
      )
      expect(linuxCase?.cells.linked_org_ids_coverage?.state).toBe('unfilled_gap')

      const nowakCase = tampered.rows.find(
        (r) => r.domain === 'niche_construction_equilibria' && r.entity_id === 'case-nowak-five-rules-reciprocity'
      )
      expect(nowakCase?.cells.linked_org_ids_coverage?.state).toBe('unfilled_gap')

      const fcRow = tampered.rows.find(
        (r) => r.domain === 'power_equilibria_forecasts' && r.entity_id === 'fcst-pre-p9-nvidia-dc-share-70pct-2029'
      )
      expect(fcRow?.cells.probability_band?.state).toBe('unfilled_gap')
      expect(fcRow?.cells.linkage_counter_ev_and_source?.state).toBe('unfilled_gap')

      const lfOrg = tampered.rows.find(
        (r) => r.domain === 'commons_and_treaty_steward_orgs' && r.entity_id === 'linux-foundation'
      )
      expect(lfOrg?.cells.official_url_and_referenced).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'unreferenced_steward_org'
      })

      const coupledBlk = tampered.rows.find(
        (r) => r.domain === 'ring3d_milestones_findings_coupling' && r.entity_id === 'blk/liability-insurability-trust'
      )
      expect(coupledBlk?.cells.falsification_or_isolation).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'non_coupled_blocker_p9_bleed'
      })
    } finally {
      rmSync(tmpNeg, { recursive: true, force: true })
    }
  }, 30_000)

  test('anti-cheating negative test: Domain G hard-fails on missing catalog anchor, affirmative pop-myth, literal banned advice phrase, Paper X #96 label, missing inventory link in README, and stale Wave 4 handoff in P9.06', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p9-inv-domg-'))
    try {
      mkdirSync(join(tmpRoot, 'content'), { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(join(REPO_ROOT, 'content', 'sources'), join(tmpRoot, 'content', 'sources'))
      cpSync(join(REPO_ROOT, 'content', 'evolutionary-dynamics'), join(tmpRoot, 'content', 'evolutionary-dynamics'), {
        recursive: true
      })

      const catalogPath = join(
        tmpRoot,
        'content',
        'evolutionary-dynamics',
        'neuromodulatory-loops-and-equilibria-catalog.md'
      )
      writeFileSync(
        catalogPath,
        readFileSync(catalogPath, 'utf-8')
          .replaceAll('{#loop-hpa-cortisol-uncertainty-control}', '')
          .replaceAll('{#case-ostrom-polycentric-cpr-commons}', ''),
        'utf-8'
      )

      const p901Path = join(tmpRoot, 'content', 'evolutionary-dynamics', 'conserved-neuromodulatory-drive-loops.md')
      writeFileSync(p901Path, `${readFileSync(p901Path, 'utf-8')}\n\nClaims a dopamine hit loop.\n`, 'utf-8')

      const p902Path = join(tmpRoot, 'content', 'evolutionary-dynamics', 'performative-niche-construction-framework.md')
      writeFileSync(p902Path, `${readFileSync(p902Path, 'utf-8')}\n\nSee Paper X Finding #96 for details.\n`, 'utf-8')

      const p904Path = join(
        tmpRoot,
        'content',
        'evolutionary-dynamics',
        'structural-non-moralism-frontier-ai-capital.md'
      )
      const bannedPhrase = ['investment', 'advice'].join(' ')
      writeFileSync(p904Path, `${readFileSync(p904Path, 'utf-8')}\n\nNever ${bannedPhrase}.\n`, 'utf-8')

      const p906Path = join(tmpRoot, 'content', 'evolutionary-dynamics', 'preregistered-power-equilibria-forecasts.md')
      writeFileSync(p906Path, `${readFileSync(p906Path, 'utf-8')}\n\n## Handoff to Convergence Wave 4\n`, 'utf-8')

      const readmePath = join(tmpRoot, 'content', 'evolutionary-dynamics', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replaceAll(
          '../audits/phase9-coverage-inventory.md',
          './missing-inventory.md'
        ),
        'utf-8'
      )

      const tampered = buildPhase9CoverageInventory(tmpRoot, sharedDbPath)
      const findDoc = (relPath: string) =>
        tampered.rows.find((r) => r.domain === 'ring3d_dossiers_and_monographs' && r.entity_id === relPath)

      expect(
        findDoc('content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md')?.cells
          .drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'missing_catalog_anchors:2'
      })
      expect(
        findDoc('content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md')?.cells.drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'pop_neuro_myth_violation'
      })
      expect(
        findDoc('content/evolutionary-dynamics/performative-niche-construction-framework.md')?.cells
          .drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_paper_x_finding_label'
      })
      expect(
        findDoc('content/evolutionary-dynamics/structural-non-moralism-frontier-ai-capital.md')?.cells
          .drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'banned_advice_phrase_violation'
      })
      expect(
        findDoc('content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md')?.cells
          .drift_and_hygiene_clean
      ).toEqual({
        state: 'unfilled_gap',
        reason: null,
        display: 'stale_wave4_handoff_in_p906'
      })
      expect(findDoc('content/evolutionary-dynamics/README.md')?.cells.index_linked?.state).toBe('unfilled_gap')
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 9 Red-Team R2 (D4): stale standalone Paper X label inside a src-p9* digest flips local_artifact_md to unfilled_gap while Paper XII stays populated', () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p9-inv-d4-'))
    try {
      const db = new Database(sharedDbPath, { readonly: true })
      let targetSourceId = ''
      let targetRelPath = ''
      try {
        const hit = db
          .query(
            "SELECT source_id, local_path FROM sources WHERE source_id LIKE 'src-p901-%' AND local_path LIKE 'content/sources/digests/%' ORDER BY source_id LIMIT 1"
          )
          .get() as { source_id: string; local_path: string } | null
        targetSourceId = hit?.source_id ?? ''
        targetRelPath = hit?.local_path ?? ''
      } finally {
        db.close()
      }
      expect(targetSourceId.length).toBeGreaterThan(0)
      expect(targetRelPath.startsWith('content/sources/digests/')).toBe(true)

      const targetBaseName = targetRelPath.slice('content/sources/digests/'.length)
      const tmpDigestsDir = join(tmpRoot, 'content', 'sources', 'digests')
      mkdirSync(tmpDigestsDir, { recursive: true })
      symlinkSync(join(REPO_ROOT, 'data'), join(tmpRoot, 'data'))
      if (existsSync(join(REPO_ROOT, '.cache'))) symlinkSync(join(REPO_ROOT, '.cache'), join(tmpRoot, '.cache'))
      symlinkSync(
        join(REPO_ROOT, 'content', 'sources', 'open-cards'),
        join(tmpRoot, 'content', 'sources', 'open-cards')
      )
      symlinkSync(
        join(REPO_ROOT, 'content', 'evolutionary-dynamics'),
        join(tmpRoot, 'content', 'evolutionary-dynamics')
      )

      const realDigestsDir = join(REPO_ROOT, 'content', 'sources', 'digests')
      for (const entry of readdirSync(realDigestsDir)) {
        if (entry === targetBaseName) {
          copyFileSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        } else {
          symlinkSync(join(realDigestsDir, entry), join(tmpDigestsDir, entry))
        }
      }

      const targetAbs = join(tmpDigestsDir, targetBaseName)
      const origContent = readFileSync(targetAbs, 'utf-8')
      expect(origContent.includes('Paper XII')).toBe(true)

      writeFileSync(targetAbs, origContent.replaceAll('Paper XII', 'Paper X'), 'utf-8')
      const tampered = buildPhase9CoverageInventory(tmpRoot, sharedDbPath)
      const badRow = tampered.rows.find((r) => r.domain === 'sources' && r.entity_id === targetSourceId)
      expect(badRow?.cells.local_artifact_md?.state).toBe('unfilled_gap')

      writeFileSync(targetAbs, origContent, 'utf-8')
      const restored = buildPhase9CoverageInventory(tmpRoot, sharedDbPath)
      const okRow = restored.rows.find((r) => r.domain === 'sources' && r.entity_id === targetSourceId)
      expect(okRow?.cells.local_artifact_md?.state).toBe('populated')
      if (existsSync(join(REPO_ROOT, '.cache', 'raw'))) {
        expect(restored.epistemicTotals.unfilled_gap.count).toBe(0)
      }
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  }, 30_000)
})
