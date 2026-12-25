import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  AUDITED_EPISTEMIC_COLUMNS,
  buildModelCoverageInventory,
  classifyDescriptionQuality,
  classifyInventoryCell,
  classifyProvenanceGrade,
  type EpistemicRowInput,
  PHASE2_SOURCE_IDS,
  renderInventoryCsv,
  renderInventoryHtml,
  renderInventoryMarkdown
} from '../src/model-inventory.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('model-inventory — 1,202-model coverage & universal 5-state epistemic audit', () => {
  test('classifyDescriptionQuality separates curated prose, Epoch templates, and thin auto-stubs', () => {
    expect(classifyDescriptionQuality(1, 'Hand-authored scientific summary.')).toBe('curated_prose')
    expect(classifyDescriptionQuality(2, 'Org: OpenAI | Domain: Language | Epoch criteria: Frontier')).toBe(
      'epoch_structured_template'
    )
    expect(classifyDescriptionQuality(2, 'Auto-registered from Epoch AI Benchmarks/ECI')).toBe('epoch_bench_stub')
    expect(classifyDescriptionQuality(2, 'Ingested from OpenRouter API (openrouter/foo)')).toBe('openrouter_api_stub')
    expect(classifyDescriptionQuality(2, 'Custom third-party summary')).toBe('other_summary')
  })

  test('classifyProvenanceGrade cleanly separates Grades A through F including generic hubs and OpenRouter fallbacks', () => {
    expect(
      classifyProvenanceGrade({
        sourceId: 'src-hf-card-deepseek-r1',
        storageMode: 'full_markdown_snapshot',
        canonicalUrl: 'https://huggingface.co/deepseek-ai/DeepSeek-R1',
        sharedModelCount: 1
      })
    ).toBe('A_verbatim_open_card')

    expect(
      classifyProvenanceGrade({
        sourceId: 'src-hf-card-llama-3-1',
        storageMode: 'structured_digest_only',
        canonicalUrl: 'https://huggingface.co/meta-llama/Llama-3.1-405B-Instruct',
        sharedModelCount: 1
      })
    ).toBe('B_dedicated_card_or_paper')

    expect(
      classifyProvenanceGrade({
        sourceId: 'src-model-card-gemini-2-5-flash',
        storageMode: 'structured_digest_only',
        canonicalUrl: 'https://storage.googleapis.com/deepmind-media/gemini/gemini_2_5_flash_model_card.pdf',
        sharedModelCount: 6
      })
    ).toBe('C_shared_family_card')

    expect(
      classifyProvenanceGrade({
        sourceId: 'src-model-card-openai-gpt-audio',
        storageMode: 'structured_digest_only',
        canonicalUrl: 'https://platform.openai.com/docs/models/',
        sharedModelCount: 3
      })
    ).toBe('D_generic_hub_url')

    expect(
      classifyProvenanceGrade({
        sourceId: 'src-model-card-aion-2',
        storageMode: 'structured_digest_only',
        canonicalUrl: 'https://openrouter.ai/aion-labs/aion-2.0',
        sharedModelCount: 1
      })
    ).toBe('E_aggregator_fallback')

    expect(
      classifyProvenanceGrade({
        sourceId: null,
        storageMode: null,
        canonicalUrl: null,
        sharedModelCount: 0
      })
    ).toBe('F_none')
  })

  test('classifyInventoryCell enforces strict 5-state epistemic rules and never marks open-weight or papers as undisclosed_proprietary', () => {
    const openPaperRow: EpistemicRowInput = {
      name: 'AlphaFold 3',
      release_date: '2024-05-08',
      family_id: 'alphafold',
      is_standalone_release: false,
      modality_class: 'scientific_domain',
      architecture_type: null,
      openness_level: 'L1_open_weights_restricted',
      description_quality: 'other_summary',
      provenance_grade: 'B_dedicated_card_or_paper',
      primary_source_kind: 'paper',
      local_card_path: 'content/sources/digests/alphafold-3.md',
      params_total_b: null,
      params_active_b: null,
      context_window_tokens: null,
      training_flops_mid: null,
      training_tokens_trillions: null,
      training_power_mw: null,
      eval_count: 0,
      distinct_benchmarks: 0,
      eci_score: null,
      pricing_points: 0
    }
    expect(classifyInventoryCell('params_total_b', openPaperRow)).toEqual({
      state: 'unreported',
      reason: 'author_omitted_spec'
    })
    expect(classifyInventoryCell('context_window_tokens', openPaperRow)).toEqual({
      state: 'not_applicable',
      reason: null
    })
    expect(classifyInventoryCell('pricing_points', openPaperRow)).toEqual({
      state: 'not_applicable',
      reason: null
    })
    expect(classifyInventoryCell('eval_count', openPaperRow)).toEqual({
      state: 'unreported',
      reason: 'no_public_benchmark_score_found'
    })

    const closedStubRow: EpistemicRowInput = {
      ...openPaperRow,
      name: 'Proprietary Flagship X',
      modality_class: 'llm_text',
      openness_level: 'L0_closed_api',
      primary_source_kind: 'lab_blog',
      description_quality: 'openrouter_api_stub',
      local_card_path: null,
      family_id: null,
      is_standalone_release: false
    }
    expect(classifyInventoryCell('params_total_b', closedStubRow)).toEqual({
      state: 'undisclosed_proprietary',
      reason: null
    })
    expect(classifyInventoryCell('local_card_path', closedStubRow)).toEqual({
      state: 'unfilled_gap',
      reason: null
    })
    expect(classifyInventoryCell('description_quality', closedStubRow)).toEqual({
      state: 'unfilled_gap',
      reason: null
    })
    expect(classifyInventoryCell('family_id', closedStubRow)).toEqual({
      state: 'unfilled_gap',
      reason: null
    })
  })

  test('live canonical DB achieves 0 unfilled_gap across all 1,202 models, 100% local .md, 0 thin stubs, and exact 5-state partition', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-inv-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const inv = buildModelCoverageInventory(built.dbPath)

      expect(inv.totalModels).toBe(1202)
      expect(inv.rows.length).toBe(1202)
      expect(inv.totalAuditedCells).toBe(1202 * AUDITED_EPISTEMIC_COLUMNS.length)

      // Unique model_ids and zero dropped models
      const uniqueIds = new Set(inv.rows.map((r) => r.model_id))
      expect(uniqueIds.size).toBe(1202)

      // Hard milestone assertions: 0 unfilled_gap, 100% local .md, 0 thin stubs, 0 Grade E/F
      expect(inv.epistemicTotals.unfilled_gap.count).toBe(0)
      expect(inv.localCardStatuses.metadata_only.count).toBe(0)
      expect(inv.localCardStatuses.none.count).toBe(0)
      expect(inv.localCardStatuses.open_card_md.count + inv.localCardStatuses.digest_md.count).toBe(1202)
      expect(inv.descriptionQualities.epoch_bench_stub.count).toBe(0)
      expect(inv.descriptionQualities.openrouter_api_stub.count).toBe(0)
      expect(inv.descriptionQualities.epoch_structured_template.count).toBe(0)
      expect(inv.provenanceGrades.E_aggregator_fallback.count).toBe(0)
      expect(inv.provenanceGrades.F_none.count).toBe(0)

      // Exact 5-state partition sum === 1,202 per audited column + zero open-weight/paper proprietary leaks
      for (const colSummary of inv.epistemicByColumn) {
        const sum =
          colSummary.populated.count +
          colSummary.not_applicable.count +
          colSummary.undisclosed_proprietary.count +
          colSummary.unreported.count +
          colSummary.unfilled_gap.count
        expect(sum).toBe(1202)
        expect(colSummary.unfilled_gap.count).toBe(0)
      }

      for (const r of inv.rows) {
        expect(r.unfilled_gap_count).toBe(0)
        for (const col of AUDITED_EPISTEMIC_COLUMNS) {
          const res = r.cell_statuses[col]
          if (res.state === 'unreported') {
            expect(res.reason).not.toBeNull()
          }
          if (r.openness_level !== 'L0_closed_api' || r.primary_source_kind === 'paper') {
            expect(res.state).not.toBe('undisclosed_proprietary')
          }
        }
        if (r.local_card_status === 'open_card_md') {
          expect(r.local_card_path?.startsWith('content/sources/open-cards/')).toBe(true)
          expect(r.local_card_path ? existsSync(join(REPO_ROOT, r.local_card_path)) : false).toBe(true)
        } else {
          expect(r.local_card_status).toBe('digest_md')
          expect(r.local_card_path?.startsWith('content/sources/digests/')).toBe(true)
          expect(r.local_card_path ? existsSync(join(REPO_ROOT, r.local_card_path)) : false).toBe(true)
        }
      }

      // Exact parity with SQLite view directly
      const db = new Database(built.dbPath, { readonly: true })
      try {
        const sqlTotal = (db.query('SELECT COUNT(*) AS n FROM v_model_coverage_inventory').get() as { n: number }).n
        expect(sqlTotal).toBe(1202)
      } finally {
        db.close()
      }

      // Verify CSV headers (39 base columns + 21 source flags = 60) and exact row count
      const csv = renderInventoryCsv(inv.rows)
      const csvLines = csv.trim().split('\n')
      expect(csvLines.length).toBe(1203)
      const headers = (csvLines[0] ?? '').split(',')
      expect(headers.length).toBe(39 + PHASE2_SOURCE_IDS.length)

      // Verify Markdown and HTML renderers produce complete 5-state epistemic output
      const md = renderInventoryMarkdown(inv)
      expect(md).toContain('# Complete 1,202-Model Coverage Inventory & 5-State Epistemic Audit Ledger')
      expect(md).toContain('## 1. Universal 5-State Epistemic Resolution Matrix (`unfilled_gap = 0`)')
      expect(md).toContain('## 6. Complete 1202-Model Inventory Ledger')
      expect(md).toContain('`openai/gpt-6.1-skydive`')

      const html = renderInventoryHtml(inv)
      expect(html).toContain('Universal 5-State Epistemic Matrix by Column')
      expect(html).toContain('Export Filtered CSV')
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
