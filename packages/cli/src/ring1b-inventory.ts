import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { computePhase3SourceIds, MULTI_FILE_ADAPTER_SOURCE_IDS } from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export interface Ring1bInventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export type Ring1bUnreportedReason =
  | 'waf_blocked_403_no_bypass'
  | 'unindexed_non_doi_paper'
  | 'ring2b_pending_wave3b'
  | 'no_public_frontier_benchmark'
  | 'embedded_in_broad_scholarly_or_web_mix'

export interface Ring1bCellResolution {
  readonly state: EpistemicCellState
  readonly reason: Ring1bUnreportedReason | null
  readonly display: string
}

export type Ring1bDomainId = 'sources' | 'training_sources' | 'open_corpora' | 'fields' | 'tier1_usage'

export interface Ring1bAuditRow {
  readonly domain: Ring1bDomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Ring1bCellResolution>>
}

export interface Ring1bDomainSummary {
  readonly domain: Ring1bDomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Ring1bCoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Ring1bDomainSummary[]
  readonly rows: readonly Ring1bAuditRow[]
}

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Ring1bUnreportedReason | null = null
): Ring1bCellResolution => ({ state, reason, display })

const isBareRootUrl = (rawUrl: string): boolean => {
  try {
    const u = new URL(rawUrl)
    return u.pathname === '/' || u.pathname === '/press/' || u.pathname === '/investors/'
  } catch {
    return true
  }
}

const collectVerifiedShas = (rootDir: string): ReadonlySet<string> => {
  const shas = new Set<string>()
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      const st = statSync(full)
      if (st.isDirectory()) walk(full)
      else if (!entry.endsWith('.meta.json')) {
        shas.add(createHash('sha256').update(readFileSync(full)).digest('hex'))
      }
    }
  }
  walk(join(rootDir, '.cache', 'raw'))
  walk(join(rootDir, 'content', 'sources'))
  return shas
}

const META_DIRECTORY_SOURCE_IDS = new Set(['src/base-search', 'src/scolary-directory'])
const NON_OVERLAP_FTS_EXEMPT_IDS = new Set([
  'src/base-search',
  'src/scolary-directory',
  'src/s2orc-pes2o',
  'src/gitlab-bitbucket',
  'src/wikipedia-wikidata',
  'src/reddit-forums',
  'src/meta-fb-ig-public',
  'src/x-twitter-stream',
  'src/commercial-publisher-deals',
  'src/human-expert-annotation',
  'src/synthetic-textbooks-distill'
])
const CATALOG_OR_BENCH_ONLY_TRAINING_SOURCES = new Set([
  'src/base-search',
  'src/scolary-directory',
  'src/oclc-worldcat',
  'src/hathitrust',
  'src/core-ac-uk',
  'src/bio-sequence-banks',
  'src/biorxiv-medrxiv-chemrxiv',
  'src/cve-ctf-security',
  'src/sec-edgar-filings',
  'src/gitlab-bitbucket'
])

const PHASE2_MODEL_CARD_PROVENANCE_IDS = new Set([
  'src-paper-gpt2-radford-2019',
  'src-system-card-gpt-4o-2024',
  'src-system-card-openai-o1-2024',
  'src-system-card-openai-o3-2025',
  'src-system-card-claude-4-2025',
  'src-lab-blog-apple-afm-on-device',
  'src-model-card-bytedance-doubao-seed-2-0-pro'
])

const EVIDENCE_TIER_RANK: Readonly<Record<string, number>> = {
  E1_DISCLOSED_EXACT: 1,
  E2_DISCLOSED_QUALITATIVE: 2,
  E3_LEGAL_REGULATORY_RECORD: 3,
  E4_EMPIRICAL_FORENSIC: 4,
  E5_STRUCTURAL_ESTIMATE: 5
}

export const buildRing1bCoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Ring1bInventoryOptions = {}
): Ring1bCoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Ring1bAuditRow[] = []

    // Domain A: Phase 3 PrimarySources
    const p3Ids = Array.from(computePhase3SourceIds(rootDir)).sort()
    const ph = p3Ids.map(() => '?').join(',')
    const sourceRows = (
      p3Ids.length > 0
        ? db.query(`SELECT * FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`).all(...p3Ids)
        : []
    ) as {
      readonly source_id: string
      readonly source_kind: string
      readonly title: string
      readonly published_at: string
      readonly canonical_url: string
      readonly license_spdx: string
      readonly storage_mode: string
      readonly content_sha256: string | null
      readonly local_path: string | null
      readonly citation_count: number | null
      readonly citation_velocity_per_yr: number | null
    }[]

    const sourceLocalOkSet = new Set<string>()
    for (const s of sourceRows) {
      const localExists =
        typeof s.local_path === 'string' &&
        s.local_path.length > 0 &&
        existsSync(join(rootDir, s.local_path)) &&
        statSync(join(rootDir, s.local_path)).size >= 200
      if (localExists) sourceLocalOkSet.add(s.source_id)

      const gradeCell: Ring1bCellResolution =
        s.storage_mode === 'full_markdown_snapshot' && localExists
          ? cell('populated', 'A_verbatim_open_card')
          : !isBareRootUrl(s.canonical_url)
            ? cell('populated', 'B_dedicated_primary_url')
            : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Ring1bCellResolution = localExists
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Ring1bCellResolution
      if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
        }
      } else if (
        verifiedShas.has(s.content_sha256) ||
        MULTI_FILE_ADAPTER_SOURCE_IDS.has(s.source_id) ||
        PHASE2_MODEL_CARD_PROVENANCE_IDS.has(s.source_id)
      ) {
        shaCell = cell('populated', s.content_sha256.slice(0, 12))
      } else {
        shaCell = cell('unfilled_gap', `unbacked:${s.content_sha256.slice(0, 10)}`)
      }

      let citCell: Ring1bCellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', 'n/a (non-paper)')
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else if (!/arxiv\.org/i.test(s.canonical_url)) {
        citCell = cell('unreported', 'unindexed non-DOI PDF', 'unindexed_non_doi_paper')
      } else {
        citCell = cell('unfilled_gap', 'missing_openalex_cit')
      }

      rows.push({
        domain: 'sources',
        entity_id: s.source_id,
        entity_label: s.title.slice(0, 90),
        cells: {
          provenance_grade: gradeCell,
          local_artifact_md: localCell,
          sha256_integrity: shaCell,
          paper_citation_count: citCell,
          license_spdx: s.license_spdx ? cell('populated', s.license_spdx) : cell('unfilled_gap', 'missing'),
          published_at: s.published_at ? cell('populated', s.published_at) : cell('unfilled_gap', 'missing')
        }
      })
    }

    // Domain B: training_sources (37)
    const tsRows = db
      .query(
        `SELECT ts.*,
          (SELECT COUNT(*) FROM field_token_stock f WHERE f.source_id = ts.id) AS fts_rows,
          (SELECT COUNT(*) FROM usage_evidence u WHERE u.source_id = ts.id) AS usage_rows,
          (SELECT COUNT(*) FROM open_corpus_mixes m WHERE m.component_source_id = ts.id) AS mix_rows
         FROM training_sources ts ORDER BY ts.data_wave, ts.id`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly data_wave: string
      readonly legal_access_tier: string
      readonly doc_count_est: number | null
      readonly raw_bytes_est: number | null
      readonly tokens_mid: number | null
      readonly metadata_stats_url: string | null
      readonly fts_rows: number
      readonly usage_rows: number
      readonly mix_rows: number
    }[]

    for (const ts of tsRows) {
      const isMetaDir = META_DIRECTORY_SOURCE_IDS.has(ts.id)
      const isProprietary = ts.legal_access_tier === 'proprietary_first_party'
      const isCommercialWave2 = ts.legal_access_tier === 'commercial_licensed' && ts.data_wave === 'wave_2_curated_rlvr'
      const isSyntheticClass = ts.id === 'src/synthetic-textbooks-distill'
      const isWave3bRobotics = ts.id === 'src/wave3-embodied-robotics'

      const tokCell: Ring1bCellResolution =
        ts.tokens_mid !== null
          ? cell('populated', `${(ts.tokens_mid / 1e12).toFixed(3)}T`)
          : isMetaDir
            ? cell('not_applicable', 'n/a (meta-directory)')
            : isWave3bRobotics
              ? cell('unreported', 'Ring 2B P5.01', 'ring2b_pending_wave3b')
              : cell('unfilled_gap', 'missing_tokens_mid')

      const docCell: Ring1bCellResolution =
        ts.doc_count_est !== null
          ? cell('populated', ts.doc_count_est.toLocaleString('en-US'))
          : isProprietary || isCommercialWave2
            ? cell('undisclosed_proprietary', 'proprietary/undisclosed')
            : isSyntheticClass
              ? cell('not_applicable', 'n/a (synthetic class)')
              : cell('unfilled_gap', 'missing_doc_count')

      const bytesCell: Ring1bCellResolution =
        ts.raw_bytes_est !== null
          ? cell('populated', `${(ts.raw_bytes_est / 1e12).toFixed(3)} TB`)
          : isMetaDir || isSyntheticClass
            ? cell('not_applicable', 'n/a')
            : isProprietary || isCommercialWave2
              ? cell('undisclosed_proprietary', 'proprietary/undisclosed')
              : cell('unfilled_gap', 'missing_raw_bytes')

      const ftsCell: Ring1bCellResolution =
        ts.fts_rows > 0
          ? cell('populated', String(ts.fts_rows))
          : isWave3bRobotics
            ? cell('unreported', 'Ring 2B P5.01', 'ring2b_pending_wave3b')
            : NON_OVERLAP_FTS_EXEMPT_IDS.has(ts.id)
              ? cell('not_applicable', 'n/a (overlap-guarded)')
              : cell('unfilled_gap', '0_fts_rows')

      const linkTotal = ts.usage_rows + ts.mix_rows
      const linkCell: Ring1bCellResolution =
        linkTotal > 0
          ? cell('populated', `u=${ts.usage_rows}, m=${ts.mix_rows}`)
          : isWave3bRobotics
            ? cell('unreported', 'Ring 2B P5.01', 'ring2b_pending_wave3b')
            : CATALOG_OR_BENCH_ONLY_TRAINING_SOURCES.has(ts.id)
              ? cell('not_applicable', 'n/a (catalog/directory)')
              : cell('unfilled_gap', '0_links')

      const urlCell: Ring1bCellResolution =
        ts.metadata_stats_url !== null
          ? cell('populated', 'public_url')
          : ts.legal_access_tier === 'shadow_gray_market'
            ? cell('not_applicable', 'n/a (Pass 4n shadow guard)')
            : isProprietary || isCommercialWave2 || isSyntheticClass
              ? cell('undisclosed_proprietary', 'no public stats API')
              : cell('unfilled_gap', 'missing_url')

      rows.push({
        domain: 'training_sources',
        entity_id: ts.id,
        entity_label: ts.name,
        cells: {
          tokens_mid: tokCell,
          doc_count_est: docCell,
          raw_bytes_est: bytesCell,
          field_token_stock_rows: ftsCell,
          usage_or_mix_links: linkCell,
          metadata_stats_url: urlCell
        }
      })
    }

    // Domain C: open_corpora (23)
    const corpusRows = db
      .query(
        `SELECT c.*,
          (SELECT COUNT(*) FROM open_corpus_mixes m WHERE m.corpus_id = c.id) AS mix_rows,
          (SELECT COUNT(*) FROM usage_evidence u WHERE u.corpus_id = c.id) AS usage_rows,
          (SELECT MIN(m.source_id) FROM open_corpus_mixes m WHERE m.corpus_id = c.id) AS primary_src_id
         FROM open_corpora c ORDER BY c.release_date, c.id`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly total_tokens_billions: number
      readonly raw_size_tb: number | null
      readonly mix_rows: number
      readonly usage_rows: number
      readonly primary_src_id: string | null
    }[]

    for (const c of corpusRows) {
      const hasLocalCard = c.primary_src_id !== null && sourceLocalOkSet.has(c.primary_src_id)
      rows.push({
        domain: 'open_corpora',
        entity_id: c.id,
        entity_label: c.name,
        cells: {
          total_tokens_billions:
            c.total_tokens_billions > 0
              ? cell('populated', `${c.total_tokens_billions}B`)
              : cell('unfilled_gap', 'missing'),
          raw_size_tb: c.raw_size_tb !== null ? cell('populated', `${c.raw_size_tb} TB`) : cell('unfilled_gap', 'null'),
          open_corpus_mixes_rows:
            c.mix_rows > 0 ? cell('populated', String(c.mix_rows)) : cell('unfilled_gap', '0_mixes'),
          local_open_card_or_digest: hasLocalCard
            ? cell('populated', c.primary_src_id as string)
            : cell('unfilled_gap', 'missing_card'),
          usage_evidence_links:
            c.usage_rows > 0 ? cell('populated', String(c.usage_rows)) : cell('unfilled_gap', '0_usage_links'),
          primary_source_citation:
            c.primary_src_id !== null ? cell('populated', c.primary_src_id) : cell('unfilled_gap', 'missing_source')
        }
      })
    }

    // Domain D: 28 Scientific fields
    const fieldRows = db
      .query(
        `SELECT f.*,
          (SELECT COUNT(*) FROM field_token_stock s WHERE s.field_id = f.id) AS fts_rows,
          (SELECT COUNT(*) FROM open_corpus_mixes m WHERE m.field_id = f.id) AS mix_rows,
          (SELECT COUNT(*) FROM benchmarks b WHERE b.field_ids LIKE '%"' || f.id || '"%') AS bench_cnt,
          (SELECT COUNT(*) FROM openalex_field_stats o WHERE o.canonical_field_ids LIKE '%"' || f.id || '"%') AS oa_rows
         FROM fields f ORDER BY f.id`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly openalex_field_id: string | null
      readonly formalization_score_1_5: number
      readonly rlvr_verifiability_score_1_5: number
      readonly wet_lab_physical_dependency_1_5: number
      readonly fts_rows: number
      readonly mix_rows: number
      readonly bench_cnt: number
      readonly oa_rows: number
    }[]

    for (const f of fieldRows) {
      const slug = f.id.replace('field/', '')
      const dossierPath = join(rootDir, 'content', 'fields', `${slug}.md`)
      const hasDossier = existsSync(dossierPath) && statSync(dossierPath).size >= 400

      rows.push({
        domain: 'fields',
        entity_id: f.id,
        entity_label: f.name,
        cells: {
          field_token_stock_rows:
            f.fts_rows > 0 ? cell('populated', String(f.fts_rows)) : cell('unfilled_gap', '0_fts'),
          openalex_field_stats_rows:
            f.oa_rows > 0
              ? cell('populated', String(f.oa_rows))
              : f.openalex_field_id === null
                ? cell('not_applicable', 'n/a (non-OpenAlex field)')
                : cell('unfilled_gap', '0_oa_rows'),
          dedicated_field_dossier_md: hasDossier
            ? cell('populated', `content/fields/${slug}.md`)
            : cell('unfilled_gap', 'missing_dossier'),
          structural_scores: cell(
            'populated',
            `F=${f.formalization_score_1_5} R=${f.rlvr_verifiability_score_1_5} W=${f.wet_lab_physical_dependency_1_5}`
          ),
          linked_benchmarks:
            f.bench_cnt > 0
              ? cell('populated', String(f.bench_cnt))
              : cell('unreported', '0 (selection-bias gap)', 'no_public_frontier_benchmark'),
          open_corpus_mix_links:
            f.mix_rows > 0
              ? cell('populated', String(f.mix_rows))
              : cell('unreported', 'embedded in aggregate mix', 'embedded_in_broad_scholarly_or_web_mix')
        }
      })
    }

    // Domain E: 22 Tier-1 anchor models usage_evidence
    const tier1Rows = db
      .query(
        `SELECT m.id, m.name, m.org_id,
          (SELECT COUNT(*) FROM usage_evidence u WHERE u.model_id = m.id) AS model_ev,
          (SELECT COUNT(*) FROM usage_evidence u WHERE u.org_id = m.org_id) AS org_ev
         FROM models m ORDER BY m.release_date, m.id`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly org_id: string
      readonly model_ev: number
      readonly org_ev: number
    }[]

    for (const m of tier1Rows) {
      const evRows = db
        .query('SELECT evidence_tier, source_id_citation FROM usage_evidence WHERE model_id = ?')
        .all(m.id) as { readonly evidence_tier: string; readonly source_id_citation: string }[]
      const sortedTiers = evRows
        .map((e) => e.evidence_tier)
        .sort((a, b) => (EVIDENCE_TIER_RANK[a] ?? 9) - (EVIDENCE_TIER_RANK[b] ?? 9))
      const topTier = sortedTiers[0] ?? null
      const allCitationsHaveLocal = evRows.length > 0 && evRows.every((e) => sourceLocalOkSet.has(e.source_id_citation))

      rows.push({
        domain: 'tier1_usage',
        entity_id: m.id,
        entity_label: m.name,
        cells: {
          model_usage_rows: m.model_ev > 0 ? cell('populated', String(m.model_ev)) : cell('unfilled_gap', '0_rows'),
          org_usage_rows: m.org_ev > 0 ? cell('populated', String(m.org_ev)) : cell('unfilled_gap', '0_org_rows'),
          highest_evidence_tier: topTier ? cell('populated', topTier) : cell('unfilled_gap', 'none'),
          primary_citation_verified: allCitationsHaveLocal
            ? cell('populated', `${evRows.length}/${evRows.length} local .md`)
            : cell('unfilled_gap', 'missing_local_citation')
        }
      })
    }

    const domainMeta: readonly {
      readonly domain: Ring1bDomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: 'Domain A: Phase 3 PrimarySources',
        cols: [
          'provenance_grade',
          'local_artifact_md',
          'sha256_integrity',
          'paper_citation_count',
          'license_spdx',
          'published_at'
        ]
      },
      {
        domain: 'training_sources',
        title: 'Domain B: Training Data Sources (37)',
        cols: [
          'tokens_mid',
          'doc_count_est',
          'raw_bytes_est',
          'field_token_stock_rows',
          'usage_or_mix_links',
          'metadata_stats_url'
        ]
      },
      {
        domain: 'open_corpora',
        title: 'Domain C: Open Reference Corpora',
        cols: [
          'total_tokens_billions',
          'raw_size_tb',
          'open_corpus_mixes_rows',
          'local_open_card_or_digest',
          'usage_evidence_links',
          'primary_source_citation'
        ]
      },
      {
        domain: 'fields',
        title: 'Domain D: 28 Scientific Fields',
        cols: [
          'field_token_stock_rows',
          'openalex_field_stats_rows',
          'dedicated_field_dossier_md',
          'structural_scores',
          'linked_benchmarks',
          'open_corpus_mix_links'
        ]
      },
      {
        domain: 'tier1_usage',
        title: 'Domain E: 22 Tier-1 Anchor Models (Usage Evidence)',
        cols: ['model_usage_rows', 'org_usage_rows', 'highest_evidence_tier', 'primary_citation_verified']
      }
    ]

    const globalCounts: Record<EpistemicCellState, number> = {
      populated: 0,
      not_applicable: 0,
      undisclosed_proprietary: 0,
      unreported: 0,
      unfilled_gap: 0
    }
    const unreportedReasons: Record<string, number> = {}
    let totalAuditedCells = 0

    const domains: Ring1bDomainSummary[] = domainMeta.map((meta) => {
      const domainRows = rows.filter((r) => r.domain === meta.domain)
      const counts: Record<EpistemicCellState, number> = {
        populated: 0,
        not_applicable: 0,
        undisclosed_proprietary: 0,
        unreported: 0,
        unfilled_gap: 0
      }
      for (const r of domainRows) {
        for (const c of Object.values(r.cells)) {
          counts[c.state] += 1
          globalCounts[c.state] += 1
          totalAuditedCells += 1
          if (c.state === 'unreported' && c.reason) {
            unreportedReasons[c.reason] = (unreportedReasons[c.reason] ?? 0) + 1
          }
        }
      }
      return {
        domain: meta.domain,
        title: meta.title,
        entityCount: domainRows.length,
        columns: meta.cols,
        totalCells: domainRows.length * meta.cols.length,
        counts
      }
    })

    return {
      generatedAt: new Date().toISOString(),
      totalAuditedCells,
      epistemicTotals: {
        populated: { count: globalCounts.populated, pct: pctOf(globalCounts.populated, totalAuditedCells) },
        not_applicable: {
          count: globalCounts.not_applicable,
          pct: pctOf(globalCounts.not_applicable, totalAuditedCells)
        },
        undisclosed_proprietary: {
          count: globalCounts.undisclosed_proprietary,
          pct: pctOf(globalCounts.undisclosed_proprietary, totalAuditedCells)
        },
        unreported: { count: globalCounts.unreported, pct: pctOf(globalCounts.unreported, totalAuditedCells) },
        unfilled_gap: { count: globalCounts.unfilled_gap, pct: pctOf(globalCounts.unfilled_gap, totalAuditedCells) }
      },
      unreportedReasons,
      domains,
      rows
    }
  } finally {
    db.close()
  }
}

const escapeCsv = (val: string): string => (/[",\n\r]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val)

export const renderRing1bInventoryMarkdown = (report: Ring1bCoverageReport): string => {
  const lines: string[] = [
    '# Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${report.totalAuditedCells.toLocaleString('en-US')}\` across \`5\` Ring 1B domains  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${report.totalAuditedCells}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**`,
    '',
    '## Domain Summary',
    '',
    '| Domain | Entities | Cells | Populated | N/A | Undisclosed Proprietary | Unreported | Unfilled Gap |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'
  ]
  for (const d of report.domains) {
    lines.push(
      `| ${d.title} | ${d.entityCount} | ${d.totalCells} | ${d.counts.populated} | ${d.counts.not_applicable} | ${d.counts.undisclosed_proprietary} | ${d.counts.unreported} | **${d.counts.unfilled_gap}** |`
    )
  }

  lines.push('', '## Explicit `unreported_reason` Breakdown', '', '| Reason Code | Cells |', '| :--- | ---: |')
  for (const [k, v] of Object.entries(report.unreportedReasons).sort((a, b) => b[1] - a[1])) {
    lines.push(`| \`${k}\` | ${v} |`)
  }

  for (const d of report.domains) {
    const domainRows = report.rows.filter((r) => r.domain === d.domain)
    lines.push('', `## ${d.title} (${d.entityCount} rows)`, '')
    lines.push(`| Entity ID | ${d.columns.join(' | ')} |`)
    lines.push(`| :--- | ${d.columns.map(() => ':---').join(' | ')} |`)
    for (const r of domainRows) {
      const vals = d.columns.map((col) => {
        const c = r.cells[col]
        if (!c) return '-'
        return c.state === 'populated' ? c.display : `\`${c.state}\` (${c.display})`
      })
      lines.push(`| \`${r.entity_id}\` | ${vals.join(' | ')} |`)
    }
  }
  lines.push('')
  return `${lines.join('\n')}\n`
}

export const renderRing1bInventoryCsv = (report: Ring1bCoverageReport): string => {
  const header = ['domain', 'entity_id', 'entity_label', 'column', 'state', 'reason', 'display']
  const lines = [header.join(',')]
  for (const r of report.rows) {
    for (const [col, c] of Object.entries(r.cells)) {
      lines.push(
        [r.domain, r.entity_id, r.entity_label, col, c.state, c.reason ?? '', c.display].map(escapeCsv).join(',')
      )
    }
  }
  return `${lines.join('\n')}\n`
}

export const renderRing1bInventoryHtml = (report: Ring1bCoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory</title>
<style>
  :root { --bg:#0b1020; --card:#131a2e; --border:#243050; --text:#e6ecf7; --muted:#95a4c6; --ok:#22c55e; --na:#64748b; --prop:#f59e0b; --unrep:#38bdf8; --gap:#ef4444; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:ui-sans-serif,system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  h1 { margin:0 0 6px; font-size:22px; }
  .sub { color:var(--muted); font-size:13px; margin-bottom:18px; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:18px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:12px 14px; }
  .kpi .lbl { font-size:11px; text-transform:uppercase; color:var(--muted); letter-spacing:.05em; }
  .kpi .val { font-size:22px; font-weight:700; margin-top:4px; }
  .tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }
  .tab { background:var(--card); border:1px solid var(--border); color:var(--text); padding:8px 14px; border-radius:8px; cursor:pointer; font-size:13px; }
  .tab.active { background:#1d4ed8; border-color:#3b82f6; }
  .controls { display:flex; gap:10px; margin-bottom:12px; flex-wrap:wrap; }
  input, select { background:var(--card); border:1px solid var(--border); color:var(--text); padding:7px 10px; border-radius:8px; font-size:13px; }
  input { min-width:260px; }
  .wrap { overflow-x:auto; background:var(--card); border:1px solid var(--border); border-radius:10px; }
  table { width:100%; border-collapse:collapse; font-size:12px; }
  th, td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--border); vertical-align:top; }
  th { background:#0f1629; position:sticky; top:0; font-weight:600; color:var(--muted); text-transform:uppercase; font-size:11px; }
  .badge { display:inline-block; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:600; white-space:nowrap; }
  .s-populated { background:rgba(34,197,94,.16); color:#4ade80; }
  .s-not_applicable { background:rgba(100,116,139,.2); color:#cbd5e1; }
  .s-undisclosed_proprietary { background:rgba(245,158,11,.18); color:#fbbf24; }
  .s-unreported { background:rgba(56,189,248,.18); color:#7dd3fc; }
  .s-unfilled_gap { background:rgba(239,68,68,.25); color:#fca5a5; }
  code { font-family:ui-monospace,SFMono-Regular,monospace; font-size:11px; }
</style>
</head>
<body>
  <h1>Ring 1B (Phase 3) 5-Domain Epistemic Coverage Inventory</h1>
  <div class="sub" id="sub"></div>
  <div class="kpis" id="kpis"></div>
  <div class="tabs" id="tabs"></div>
  <div class="controls">
    <input id="q" type="search" placeholder="Filter entity ID, label, or cell..." />
    <select id="stateFilter">
      <option value="all">All states</option>
      <option value="unfilled_gap">unfilled_gap only</option>
      <option value="unreported">unreported only</option>
      <option value="undisclosed_proprietary">undisclosed_proprietary only</option>
      <option value="not_applicable">not_applicable only</option>
      <option value="populated">populated only</option>
    </select>
    <button id="exportCsv" class="tab" type="button">Export Filtered CSV</button>
  </div>
  <div class="wrap"><table id="tbl"></table></div>
<script>
const REPORT = ${payloadJson};
let activeDomain = REPORT.domains[0].domain;
let lastFilteredRows = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across 5 Ring 1B domains | Generated ' + REPORT.generatedAt;
const kpiData = [
  ['Total Audited Cells', REPORT.totalAuditedCells, '#e6ecf7'],
  ['Populated', REPORT.epistemicTotals.populated.count + ' (' + REPORT.epistemicTotals.populated.pct + '%)', '#4ade80'],
  ['Not Applicable', REPORT.epistemicTotals.not_applicable.count + ' (' + REPORT.epistemicTotals.not_applicable.pct + '%)', '#cbd5e1'],
  ['Undisclosed Prop.', REPORT.epistemicTotals.undisclosed_proprietary.count + ' (' + REPORT.epistemicTotals.undisclosed_proprietary.pct + '%)', '#fbbf24'],
  ['Unreported', REPORT.epistemicTotals.unreported.count + ' (' + REPORT.epistemicTotals.unreported.pct + '%)', '#7dd3fc'],
  ['Unfilled Gap', REPORT.epistemicTotals.unfilled_gap.count + ' (' + REPORT.epistemicTotals.unfilled_gap.pct + '%)', REPORT.epistemicTotals.unfilled_gap.count === 0 ? '#4ade80' : '#f87171']
];
document.getElementById('kpis').innerHTML = kpiData.map(([l,v,c]) => '<div class="kpi"><div class="lbl">'+esc(l)+'</div><div class="val" style="color:'+c+'">'+esc(v)+'</div></div>').join('');
function renderTabs() {
  document.getElementById('tabs').innerHTML = REPORT.domains.map(d =>
    '<button class="tab '+(d.domain===activeDomain?'active':'')+'" data-d="'+d.domain+'">'+esc(d.title)+' ('+d.entityCount+' | gap:'+d.counts.unfilled_gap+')</button>'
  ).join('');
  document.querySelectorAll('.tab[data-d]').forEach(btn => btn.onclick = () => { activeDomain = btn.dataset.d; renderTabs(); renderTable(); });
}
function renderTable() {
  const dom = REPORT.domains.find(d => d.domain === activeDomain);
  const q = document.getElementById('q').value.trim().toLowerCase();
  const sf = document.getElementById('stateFilter').value;
  const rows = REPORT.rows.filter(r => {
    if (r.domain !== activeDomain) return false;
    if (sf !== 'all' && !Object.values(r.cells).some(c => c.state === sf)) return false;
    if (!q) return true;
    const hay = (r.entity_id + ' ' + r.entity_label + ' ' + Object.values(r.cells).map(c => c.state + ' ' + c.display + ' ' + (c.reason||'')).join(' ')).toLowerCase();
    return hay.includes(q);
  });
  lastFilteredRows = rows;
  const head = '<thead><tr><th>Entity</th><th>Label</th>' + dom.columns.map(c => '<th>'+esc(c)+'</th>').join('') + '</tr></thead>';
  const body = '<tbody>' + rows.map(r => '<tr><td><code>'+esc(r.entity_id)+'</code></td><td>'+esc(r.entity_label)+'</td>' +
    dom.columns.map(col => {
      const c = r.cells[col];
      return '<td><span class="badge s-'+c.state+'">'+esc(c.display)+'</span>' + (c.reason ? '<div style="font-size:10px;color:#95a4c6;margin-top:2px">'+esc(c.reason)+'</div>' : '') + '</td>';
    }).join('') + '</tr>').join('') + '</tbody>';
  document.getElementById('tbl').innerHTML = head + body;
}
document.getElementById('exportCsv').onclick = () => {
  const dom = REPORT.domains.find(d => d.domain === activeDomain);
  const csvEsc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = [['entity_id', 'entity_label', ...dom.columns].map(csvEsc).join(',')];
  for (const r of lastFilteredRows) {
    lines.push([r.entity_id, r.entity_label, ...dom.columns.map(col => r.cells[col].state + ': ' + r.cells[col].display)].map(csvEsc).join(','));
  }
  const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ring1b-' + activeDomain + '.csv';
  a.click();
};
document.getElementById('q').oninput = renderTable;
document.getElementById('stateFilter').onchange = renderTable;
renderTabs();
renderTable();
</script>
</body>
</html>
`
}

export interface WriteRing1bInventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WriteRing1bInventoryResult {
  readonly report: Ring1bCoverageReport
  readonly markdownPath: string | null
  readonly csvPath: string | null
  readonly jsonPath: string | null
  readonly distHtmlPath: string | null
  readonly extraHtmlPath: string | null
}

export const writeRing1bInventoryArtifacts = (
  rootDir: string,
  options: WriteRing1bInventoryOptions = {}
): WriteRing1bInventoryResult => {
  const report = buildRing1bCoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'ring1b-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderRing1bInventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'ring1b-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'ring1b-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'ring1b-coverage-inventory.html')
    writeFileSync(csvPath, renderRing1bInventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, `${JSON.stringify(report, null, 2)}\n`, 'utf-8')
    writeFileSync(distHtmlPath, renderRing1bInventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderRing1bInventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
