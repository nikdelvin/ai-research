import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { mergeStagedRun, PrismaTracker, stageRun } from '@ai-research/pipeline'
import { parquetReadObjects } from 'hyparquet'
import { buildDatabase } from '../src/db-builder.ts'
import { exportParquet } from '../src/parquet-exporter.ts'
import { validateDataset } from '../src/validator.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const copyRepoToTmp = (tmp: string): void => {
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  if (existsSync(join(REPO_ROOT, 'content'))) {
    cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
  }
}

describe('@ai-research/cli validation, SQLite FTS5, and Parquet round-trip', () => {
  test('canonical repository data/ passes full 4-pass validation with zero errors', () => {
    const report = validateDataset(REPO_ROOT)
    if (!report.ok) {
      console.error(report.errors)
    }
    expect(report.ok).toBe(true)
    expect(report.errors.length).toBe(0)
    expect(report.totalRows).toBeGreaterThanOrEqual(250)
    expect(report.counts.eras).toBe(5)
    expect(report.counts.fields).toBe(28)
    expect(report.counts.blockers).toBe(13)
    expect(report.counts.regimes).toBe(5)
    expect(report.counts.historical_bubbles).toBe(8)
    expect(report.counts.long_waves).toBe(7)
    expect(report.counts.supply_chokepoints).toBe(19)
    expect(report.counts.robot_platforms).toBeGreaterThanOrEqual(9)
    expect(report.counts.key_figures).toBeGreaterThanOrEqual(25)
    expect(report.counts.cross_ring_mechanisms).toBeGreaterThanOrEqual(6)
    expect(report.counts.synthesis_findings).toBeGreaterThanOrEqual(4)
  })

  test('validator hard-fails on duplicate IDs, dangling FKs, and cyclic parent_model_id', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-neg-'))
    try {
      copyRepoToTmp(tmp)

      // 1. Inject duplicate org ID
      const orgsPath = join(tmp, 'data/registries/orgs.yaml')
      const origOrgs = readFileSync(orgsPath, 'utf-8')
      writeFileSync(
        orgsPath,
        `${origOrgs}\n- id: openai\n  name: "Duplicate OpenAI"\n  org_type: frontier_lab\n  country_iso2: US\n`
      )
      const dupReport = validateDataset(tmp)
      expect(dupReport.ok).toBe(false)
      expect(dupReport.errors.some((e) => e.pass === 'uniqueness' && e.table === 'orgs')).toBe(true)

      // Restore orgs, inject dangling FK in families.yaml
      writeFileSync(orgsPath, origOrgs)
      const famPath = join(tmp, 'data/registries/families.yaml')
      const origFam = readFileSync(famPath, 'utf-8')
      writeFileSync(
        famPath,
        `${origFam}\n- id: ghost-family\n  org_id: non-existent-org\n  name: "Ghost"\n  architecture_lineage: decoder_dense\n  first_release_date: "2026-01-01"\n`
      )
      const fkReport = validateDataset(tmp)
      expect(fkReport.ok).toBe(false)
      expect(fkReport.errors.some((e) => e.pass === 'foreign_key' && e.table === 'families')).toBe(true)

      // Restore families, inject cyclic parent_model_id in models.yaml
      writeFileSync(famPath, origFam)
      const modelsPath = join(tmp, 'data/registries/models.yaml')
      const origModels = readFileSync(modelsPath, 'utf-8')
      writeFileSync(
        modelsPath,
        `${origModels}
- id: openai/cycle-a
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle A"
  release_date: "2026-01-01"
  parent_model_id: openai/cycle-b
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
- id: openai/cycle-b
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle B"
  release_date: "2026-01-02"
  parent_model_id: openai/cycle-a
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
`
      )
      const cycleReport = validateDataset(tmp)
      expect(cycleReport.ok).toBe(false)
      expect(cycleReport.errors.some((e) => e.pass === 'policy' && e.message.includes('Cyclic'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('buildDatabase and exportParquet produce verified SQLite FTS5, Croissant FAIR metadata, and readable Parquet files', async () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-dist-'))
    try {
      const dbResult = buildDatabase(REPO_ROOT, tmpDist)
      expect(existsSync(dbResult.dbPath)).toBe(true)
      expect(existsSync(dbResult.croissantPath)).toBe(true)
      expect(dbResult.ftsIndexedRows).toBeGreaterThanOrEqual(200)
      expect(dbResult.viewsWritten.length).toBe(10)

      const db = new Database(dbResult.dbPath, { readonly: true })
      try {
        const skydiveHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Skydive'`)
          .all()
        expect(skydiveHits.length).toBeGreaterThanOrEqual(2)

        const spofHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Zeiss OR Ajinomoto'`)
          .all()
        expect(spofHits.length).toBeGreaterThanOrEqual(2)

        const topFields = db
          .query(`SELECT id, rlvr_verifiability_score_1_5 FROM v_field_capability_matrix LIMIT 5`)
          .all() as { id: string; rlvr_verifiability_score_1_5: number }[]
        expect(topFields.length).toBe(5)
        expect(topFields.some((f) => f.id === 'field/software-engineering')).toBe(true)
      } finally {
        db.close()
      }

      // Verify Croissant JSON-LD structure
      const croissant = JSON.parse(readFileSync(dbResult.croissantPath, 'utf-8')) as {
        '@type': string
        distribution: unknown[]
      }
      expect(croissant['@type']).toBe('sc:Dataset')
      expect(croissant.distribution.length).toBeGreaterThanOrEqual(35)

      // Export Parquet and round-trip verify with hyparquet
      const pqResult = exportParquet(REPO_ROOT, join(tmpDist, 'parquet'))
      expect(pqResult.files.length).toBeGreaterThanOrEqual(15)

      for (const file of pqResult.files) {
        const rawBytes = readFileSync(file.path)
        const arrayBuffer = rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength)
        const readRows = await parquetReadObjects({ file: arrayBuffer })
        expect(readRows.length).toBe(file.rows)
      }
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('mergeStagedRun passes 4-pass validateDataset on valid multi-table merge and atomically rolls back on dangling FK', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-merge-cli-'))
    try {
      copyRepoToTmp(tmp)
      const preReport = validateDataset(tmp)
      expect(preReport.ok).toBe(true)

      const prismaOk = new PrismaTracker({
        sweepId: 'sweep-cli-merge-ok',
        paperId: 'paper_1',
        databasesQueried: ['openrouter'],
        searchQueryExact: 'cli-merge-test',
        gitSha: '1234567'
      }).finalize().log

      // 1. Valid multi-table staged run (sources + models_tier2 + aliases + evals + prisma_logs)
      stageRun({
        rootDir: tmp,
        runId: 'run-cli-valid',
        adapterId: 'cli-test',
        providerId: 'openrouter',
        prismaLog: prismaOk,
        tables: {
          sources: [
            {
              source_id: 'src-cli-merge-ok',
              source_kind: 'dataset',
              title: 'CLI Merge Test Source',
              authors_or_org: 'Test Harness',
              published_at: '2026-12-24',
              captured_at: '2026-12-24T12:00:00Z',
              canonical_url: 'https://example.org/cli-merge',
              license_spdx: 'CC-BY-4.0',
              storage_mode: 'metadata_only'
            }
          ],
          models_tier2: [
            {
              id: 'openai/gpt-4o-mini-2024-07',
              family_id: 'gpt',
              org_id: 'openai',
              era_id: 'epoch-3-omni-open-convergence',
              tier: 2,
              name: 'GPT-4o mini',
              release_date: '2024-07-18',
              modality_class: 'omni_multimodal',
              input_modalities: ['text', 'image'],
              output_modalities: ['text'],
              openness_level: 'L0_closed_api',
              license_spdx: 'Proprietary'
            }
          ],
          aliases: [
            {
              canonical_id: 'openai/gpt-4o-mini-2024-07',
              entity_type: 'model',
              provider_id: 'openrouter',
              external_id: 'openai/gpt-4o-mini-test'
            }
          ],
          evals: [
            {
              obs_id: 'obs-cli-merge-1',
              model_id: 'openai/gpt-4o-mini-2024-07',
              benchmark_id: 'bench/glue',
              benchmark_version: '1.0',
              score: 86.4,
              harness_name: 'lm-eval',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-cli-merge-ok'
            }
          ]
        }
      })

      const okMerge = mergeStagedRun(tmp, 'run-cli-valid', {
        apply: true,
        validateAfter: (dir) => validateDataset(dir)
      })
      expect(okMerge.ok).toBe(true)
      expect(okMerge.applied).toBe(true)
      expect(okMerge.rolledBack).toBe(false)

      const postReport = validateDataset(tmp)
      expect(postReport.ok).toBe(true)
      expect(postReport.counts.models_tier2).toBe(preReport.counts.models_tier2 + 1)
      expect(postReport.counts.evals).toBe(preReport.counts.evals + 1)
      expect(postReport.counts.prisma_logs).toBe(preReport.counts.prisma_logs + 1)

      // 2. Dangling FK in staged run -> post-merge validator rejects & rolls back ALL modified files
      const sourcesBefore = readFileSync(join(tmp, 'data/observations/sources.jsonl'), 'utf-8')
      const evalsBefore = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
      const prismaBefore = readFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), 'utf-8')

      const prismaBad = new PrismaTracker({
        sweepId: 'sweep-cli-merge-bad-fk',
        paperId: 'paper_1',
        databasesQueried: ['openrouter'],
        searchQueryExact: 'bad-fk-test',
        gitSha: '1234567'
      }).finalize().log

      stageRun({
        rootDir: tmp,
        runId: 'run-cli-bad-fk',
        adapterId: 'cli-test',
        providerId: 'openrouter',
        prismaLog: prismaBad,
        tables: {
          sources: [
            {
              source_id: 'src-cli-should-rollback',
              source_kind: 'dataset',
              title: 'Should Roll Back',
              authors_or_org: 'Test Harness',
              published_at: '2026-12-24',
              captured_at: '2026-12-24T12:00:00Z',
              canonical_url: 'https://example.org/rollback',
              license_spdx: 'CC-BY-4.0',
              storage_mode: 'metadata_only'
            }
          ],
          evals: [
            {
              obs_id: 'obs-cli-dangling-bench',
              model_id: 'openai/o3',
              benchmark_id: 'bench/does-not-exist',
              benchmark_version: '1.0',
              score: 50.0,
              harness_name: 'lm-eval',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-cli-should-rollback'
            }
          ]
        }
      })

      const badMerge = mergeStagedRun(tmp, 'run-cli-bad-fk', {
        apply: true,
        validateAfter: (dir) => validateDataset(dir)
      })
      expect(badMerge.ok).toBe(false)
      expect(badMerge.applied).toBe(false)
      expect(badMerge.rolledBack).toBe(true)
      expect(badMerge.errors.some((e) => e.includes('bench/does-not-exist'))).toBe(true)

      // Byte-for-byte rollback verification
      expect(readFileSync(join(tmp, 'data/observations/sources.jsonl'), 'utf-8')).toBe(sourcesBefore)
      expect(readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')).toBe(evalsBefore)
      expect(readFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), 'utf-8')).toBe(prismaBefore)
      expect(validateDataset(tmp).ok).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4 validates full_markdown_snapshot disk existence and SHA-256 integrity', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-snap-'))
    try {
      copyRepoToTmp(tmp)
      const mdBody = '# Synthetic MIT Model Card\n\nAggregate documentation snapshot.\n'
      const sha = createHash('sha256').update(mdBody).digest('hex')
      const relPath = 'content/sources/open-cards/test-mit-card.md'
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')
      const origSources = readFileSync(sourcesPath, 'utf-8').trimEnd()
      const row = JSON.stringify({
        source_id: 'src-test-mit-snapshot',
        source_kind: 'model_card',
        title: 'Test MIT Model Card',
        authors_or_org: 'Test Org',
        published_at: '2026-12-24',
        captured_at: '2026-12-24T12:00:00Z',
        canonical_url: 'https://huggingface.co/test/mit-model',
        wayback_url: null,
        license_spdx: 'MIT',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: sha,
        local_path: relPath,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeFileSync(sourcesPath, `${origSources}\n${row}\n`, 'utf-8')

      // 1. Missing file on disk fails Pass 4
      const missingReport = validateDataset(tmp)
      expect(missingReport.ok).toBe(false)
      expect(missingReport.errors.some((e) => e.pass === 'policy' && e.message.includes('not found on disk'))).toBe(
        true
      )

      // 2. Matching file passes Pass 4
      mkdirSync(join(tmp, 'content/sources/open-cards'), { recursive: true })
      writeFileSync(join(tmp, relPath), mdBody, 'utf-8')
      expect(validateDataset(tmp).ok).toBe(true)

      // 3. Tampered file fails Pass 4 SHA-256 check
      writeFileSync(join(tmp, relPath), `${mdBody}tampered\n`, 'utf-8')
      const tamperedReport = validateDataset(tmp)
      expect(tamperedReport.ok).toBe(false)
      expect(tamperedReport.errors.some((e) => e.pass === 'policy' && e.message.includes('SHA-256 mismatch'))).toBe(
        true
      )
      // 4. Pass 4a.2: structured_digest_only pointing into open-cards/ or missing digest file
      writeFileSync(
        sourcesPath,
        `${origSources}\n${JSON.stringify({
          source_id: 'src-test-digest-wrong-dir',
          source_kind: 'system_card',
          title: 'Wrong Dir Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-01-01',
          captured_at: '2026-01-01T00:00:00Z',
          canonical_url: 'https://example.org/digest-wrong',
          license_spdx: 'Proprietary',
          storage_mode: 'structured_digest_only',
          content_sha256: sha,
          local_path: 'content/sources/open-cards/should-be-blocked.md'
        })}\n${JSON.stringify({
          source_id: 'src-test-digest-missing',
          source_kind: 'system_card',
          title: 'Missing Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-01-01',
          captured_at: '2026-01-01T00:00:00Z',
          canonical_url: 'https://example.org/digest-missing',
          license_spdx: 'Proprietary',
          storage_mode: 'structured_digest_only',
          content_sha256: sha,
          local_path: 'content/sources/digests/nonexistent-digest.md'
        })}\n`,
        'utf-8'
      )
      const digestRep = validateDataset(tmp)
      expect(digestRep.ok).toBe(false)
      expect(digestRep.errors.some((e) => e.message.includes('must live under "content/sources/digests/"'))).toBe(true)
      expect(digestRep.errors.some((e) => e.message.includes('digest file not found on disk'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4 scientific-integrity guards hard-fail on bounds, CI, params, pricing math, PRISMA diff, and temporal violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4-guards-'))
    try {
      copyRepoToTmp(tmp)
      expect(validateDataset(tmp).ok).toBe(true)

      const evalsPath = join(tmp, 'data/observations/evals.jsonl')
      const origEvals = readFileSync(evalsPath, 'utf-8').trimEnd()
      const pricingPath = join(tmp, 'data/observations/pricing-perf.jsonl')
      const origPricing = readFileSync(pricingPath, 'utf-8').trimEnd()
      const tier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const origTier2 = readFileSync(tier2Path, 'utf-8').trimEnd()
      const prismaPath = join(tmp, 'data/audits/prisma-logs.jsonl')
      const origPrisma = readFileSync(prismaPath, 'utf-8').trimEnd()

      // 1. Out-of-bounds score & inverted CI & >90d pre-release & >30d pre-benchmark-intro
      const badEvals = [
        JSON.stringify({
          obs_id: 'obs-p4-oob',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 105.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2025-05-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-bad-ci',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 80.0,
          ci_low: 85.0,
          ci_high: 90.0,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2025-05-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-pre-release',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 80.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2024-12-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-pre-bench',
          model_id: 'openai/gpt-4-0314',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 35.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2023-04-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        })
      ]
      writeFileSync(evalsPath, `${origEvals}\n${badEvals.join('\n')}\n`, 'utf-8')

      // 2. Active > total params
      writeFileSync(
        tier2Path,
        `${origTier2}\n${JSON.stringify({
          id: 'openai/p4-bad-params',
          family_id: 'gpt',
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'Bad Params',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L0_closed_api',
          license_spdx: 'Proprietary',
          params_total_b: 10,
          params_active_b: 25,
          context_window_tokens: null,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: [],
          summary: 'Invalid active > total params'
        })}\n`,
        'utf-8'
      )

      // 3. Pricing blended formula mismatch, cached > input, and >90d pre-release
      writeFileSync(
        pricingPath,
        `${origPricing}\n${JSON.stringify({
          point_id: 'price-p4-bad-math',
          model_id: 'openai/o3',
          provider_host: 'test',
          observed_at: '2024-10-01',
          price_input_per_m_usd: 2.0,
          price_output_per_m_usd: 8.0,
          price_cached_input_per_m_usd: 3.0,
          blended_3to1_usd: 9.99,
          throughput_tok_s: null,
          ttft_ms: null,
          is_dynamic_sentinel: false,
          source_id: 'src-openrouter-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      // 4. PRISMA accounting mismatch
      writeFileSync(
        prismaPath,
        `${origPrisma}\n${JSON.stringify({
          sweep_id: 'sweep-p4-bad-prisma',
          paper_id: 'paper_1',
          executed_at: '2026-12-25T00:00:00Z',
          databases_queried: ['test'],
          search_query_exact: 'test',
          n_identified: 100,
          n_deduplicated: 10,
          n_screened: 85,
          n_excluded_by_reason: { noise: 50 },
          n_included: 30,
          git_sha: '1234567'
        })}\n`,
        'utf-8'
      )

      // 5. Pass 4f: Composites inverted CI, out-of-bounds Elo, vote_count <= 0, and >90d pre-release temporal violation
      const compPath = join(tmp, 'data/observations/composites.jsonl')
      const origComp = readFileSync(compPath, 'utf-8').trimEnd()
      writeFileSync(
        compPath,
        `${origComp}\n${JSON.stringify({
          point_id: 'comp-p4-bad',
          model_id: 'openai/o3',
          index_id: 'lmarena_text',
          index_version: 'lmarena-2024-10-01',
          value: 3500,
          ci_low: 1500,
          ci_high: 1400,
          vote_count: 0,
          elicitation_mode: null,
          observed_at: '2024-10-01',
          source_id: 'src-lmarena-text-2026-12-23'
        })}\n`,
        'utf-8'
      )

      // 6. Compute inverted FLOP bounds (low > mid > high)
      const computePath = join(tmp, 'data/observations/compute.jsonl')
      const origCompute = readFileSync(computePath, 'utf-8').trimEnd()
      writeFileSync(
        computePath,
        `${origCompute}\n${JSON.stringify({
          record_id: 'cmp-p4-bad-flops',
          model_id: 'openai/o3',
          training_flops_low: 5e25,
          training_flops_mid: 2e25,
          training_flops_high: 1e25,
          training_tokens_trillions: null,
          hardware_type: null,
          chip_count_est: null,
          training_power_mw: null,
          training_cost_usd_est: null,
          algo_efficiency_tags: [],
          energy_joules_per_task_est: null,
          estimation_method: 'disclosed_exact',
          confidence: 'high',
          source_id: 'src-epoch-notable-ai-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      // 7. Pass 3e: Milestone dangling linked_entity_id + Pass 4b MoE active == total contradiction
      const t2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const origT2 = readFileSync(t2Path, 'utf-8').trimEnd()
      writeFileSync(
        t2Path,
        `${origT2}\n${JSON.stringify({
          id: 'openai/p4-moe-equal-active',
          family_id: null,
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'P4 MoE Equal Active',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L2_open_weights_permissive',
          license_spdx: 'Apache-2.0',
          architecture_type: 'moe',
          is_standalone_release: true,
          params_total_b: 20,
          params_active_b: 20,
          context_window_tokens: 8192,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: ['src-epoch-notable-ai-models-2026-12-24'],
          summary: 'Synthetic MoE model with active == total to verify Pass 4b catches sparse-MoE contradiction.'
        })}\n${JSON.stringify({
          id: 'openai/p4-bad-license-openness',
          family_id: null,
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'P4 Bad License Openness',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L2_open_weights_permissive',
          license_spdx: 'Open-Weights',
          architecture_type: 'dense',
          is_standalone_release: true,
          params_total_b: 7,
          params_active_b: 7,
          context_window_tokens: 8192,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: ['src-hf-card-alibaba-qwen-qwen-2-5-72b'],
          summary: 'Synthetic L2 model with unverified generic Open-Weights license and duplicate HF repo URL.'
        })}\n`,
        'utf-8'
      )

      const msPath = join(tmp, 'data/observations/milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${origMs}\n${JSON.stringify({
          event_id: 'ms-p3e-dangling-entity',
          date: '2026-01-01',
          epoch_id: 'epoch-4-rlvr-agents-computer-use',
          category: 'model_launch',
          title: 'Dangling Entity Test',
          summary: 'Should fail Pass 3e linked_entity_ids FK check.',
          linked_entity_ids: ['nonexistent-org-id'],
          source_id: 'src-epoch-notable-ai-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('obs-p4-oob') && e.message.includes('outside benchmark'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.location.includes('obs-p4-bad-ci') && e.message.includes('falls outside confidence'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('obs-p4-pre-release') && e.message.includes('>90d limit'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('obs-p4-pre-bench') && e.message.includes('>30d limit'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('openai/p4-bad-params') && e.message.includes('params_active_b (25) exceeds')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('price-p4-bad-math') && e.message.includes('blended_3to1_usd'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('price-p4-bad-math') && e.message.includes('price_cached_input_per_m_usd')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('price-p4-bad-math') && e.message.includes('>90d limit'))).toBe(
        true
      )
      expect(
        rep.errors.filter((e) => e.location.includes('sweep-p4-bad-prisma') && e.message.includes('PRISMA accounting'))
          .length
      ).toBe(2)
      expect(
        rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('outside plausible bounds'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('comp-p4-bad') && e.message.includes('inverted composite confidence interval')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('vote_count'))).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('>90d limit'))).toBe(true)
      expect(rep.errors.some((e) => e.table === 'compute' && e.message.includes('training_flops_low must be <='))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.table === 'milestones' && e.message.includes('Dangling linked_entity_id'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('openai/p4-moe-equal-active') &&
            e.message.includes('architecture_type "moe" requires params_active_b')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('openai/p4-bad-license-openness') &&
            e.message.includes('requires an OSI/CC permissive SPDX')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Split-identity duplicate models share identical Hugging Face repo') &&
            e.message.includes('openai/p4-bad-license-openness')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
