import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  computeAcademicShareByYear,
  createEpochModelsAdapter,
  extractUnitSafeTokensTrillions,
  inferFamilyId,
  mergeStagedRun,
  parseCsvObjects,
  runAdapter,
  sanitizeFlopBounds,
  sanitizeModelSlug
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('RFC-4180 CSV parser', () => {
  test('handles multiline quoted fields, escaped quotes, CRLF, and UTF-8 BOM', () => {
    const csv =
      '\uFEFFModel,Organization,Notes\r\n"Alpha, ""v1""","Lab A,\nLab B","Line 1\nLine 2"\r\nBeta,Lab C,Plain\r\n'
    const rows = parseCsvObjects(csv)
    expect(rows.length).toBe(2)
    expect(rows[0]?.Model).toBe('Alpha, "v1"')
    expect(rows[0]?.Organization).toBe('Lab A,\nLab B')
    expect(rows[0]?.Notes).toBe('Line 1\nLine 2')
    expect(rows[1]?.Model).toBe('Beta')
  })
})

describe('epoch-models transformation invariants', () => {
  test('sanitizes Unicode/punctuation model names cleanly and infers families accurately', () => {
    expect(sanitizeModelSlug('α-Geometry 2.5 (Pro+)')).toBe('alpha-geometry-2.5-pro-plus')
    expect(sanitizeModelSlug('GPT-4 (Mar 2023)')).toBe('gpt-4-mar-2023')
    expect(inferFamilyId('DeepSeek-R1-Zero', 'deepseek')).toBe('deepseek-r')
    expect(inferFamilyId('DeepSeek-V3.2', 'deepseek')).toBe('deepseek-v')
    expect(inferFamilyId('Claude Sonnet 4.6', 'anthropic')).toBe('claude')
    expect(inferFamilyId('Phi-3.5-mini', 'microsoft')).toBe('phi')
    expect(inferFamilyId('Random One-Off Paper', 'other-academic')).toBeNull()
  })

  test('enforces unit-safe training_tokens_trillions and drops inverted upstream FLOP bounds', () => {
    expect(
      extractUnitSafeTokensTrillions({
        Domain: 'Language',
        'Training dataset size (total)': '15000000000000',
        'Dataset size notes': ''
      })
    ).toBe(15)

    expect(
      extractUnitSafeTokensTrillions({
        Domain: 'Biology',
        'Training dataset size (total)': '771000000000',
        'Dataset size notes': '771 billion tokens'
      })
    ).toBe(0.771)

    // Non-token datasets (pathology slides / images / ball states) MUST remain null
    expect(
      extractUnitSafeTokensTrillions({
        Domain: 'Vision,Medicine',
        'Training dataset size (total)': '144450',
        'Dataset size notes': '37,195 pathology slides'
      })
    ).toBeNull()

    // Inverted upstream bound (ConvS2S rounding quirk) drops low without corrupting mid
    const fixed = sanitizeFlopBounds('ConvS2S', 5.65000000001e19, 5.64e19, null)
    expect(fixed.low).toBeNull()
    expect(fixed.mid).toBe(5.64e19)
    expect(fixed.anomaly).not.toBeNull()
  })

  test('computes Pure-Academic, Collaboration, and Any-Academic shares accurately by year', () => {
    const series = computeAcademicShareByYear([
      { 'Publication date': '2017-06-12', 'Organization categorization': 'Academia' },
      { 'Publication date': '2017-08-01', 'Organization categorization': 'Industry,Academia' },
      { 'Publication date': '2017-10-01', 'Organization categorization': 'Industry' },
      { 'Publication date': '2017-11-01', 'Organization categorization': 'Academia,Academia' },
      { 'Publication date': '2026-05-01', 'Organization categorization': 'Industry' },
      { 'Publication date': '2026-06-01', 'Organization categorization': 'Industry' }
    ])
    expect(series.length).toBe(2)
    expect(series[0]?.year).toBe(2017)
    expect(series[0]?.pureAcademicPct).toBe(50)
    expect(series[0]?.collabPct).toBe(25)
    expect(series[0]?.anyAcademicPct).toBe(75)
    expect(series[1]?.year).toBe(2026)
    expect(series[1]?.pureAcademicPct).toBe(0)
    expect(series[1]?.pureIndustryPct).toBe(100)
  })

  test('runs end-to-end against fixture Epoch CSVs: deduplicates Tier-1, populates Tier-2/compute/metascience, and merges cleanly', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-epoch-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    // Isolate fixture run from previously ingested live canonical observations/tier-2 rows
    for (const rel of [
      'data/registries/models-tier2.jsonl',
      'data/observations/compute.jsonl',
      'data/observations/sources.jsonl',
      'data/history/metascience-tfp.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    const notableHeaders = [
      'Model',
      'Organization',
      'Publication date',
      'Domain',
      'Task',
      'Parameters',
      'Active parameters',
      'Training compute (FLOP)',
      'Training dataset size (total)',
      'Dataset size notes',
      'Confidence',
      'Organization categorization',
      'Notability criteria',
      'Training hardware',
      'Hardware quantity',
      'Training compute cost (2023 USD)',
      'Training power draw (W)',
      'Model accessibility',
      'Numerical format',
      'Frontier model',
      'Training compute cost (cloud)',
      'Training compute cost (upfront)'
    ]
    const allHeaders = [
      'Model',
      'Domain',
      'Task',
      'Organization',
      'Publication date',
      'Parameters',
      'Active parameters',
      'Training compute (FLOP)',
      'Training compute lower bound',
      'Training compute upper bound',
      'Training dataset size (total)',
      'Dataset size notes',
      'Training hardware',
      'Hardware quantity',
      'Confidence',
      'Model accessibility',
      'Organization categorization',
      'Foundation model',
      'Frontier model',
      'Training compute cost (2023 USD)',
      'Training power draw (W)',
      'Training compute estimation method',
      'Numerical format',
      'Post-training compute (FLOP)'
    ]
    const toCsv = (headers: readonly string[], rows: readonly Record<string, string>[]): string =>
      [
        headers.join(','),
        ...rows.map((r) =>
          headers
            .map((h) => {
              const v = r[h] ?? ''
              return /[,"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
            })
            .join(',')
        )
      ].join('\n')

    const notableCsv = toCsv(notableHeaders, [
      {
        Model: 'GPT-4 (Mar 2023)',
        Organization: 'OpenAI',
        'Publication date': '2023-03-15',
        Domain: 'Language,Multimodal',
        Task: 'Chat',
        Parameters: '1800000000000',
        'Training compute (FLOP)': '2.1e25',
        'Training dataset size (total)': '13000000000000',
        Confidence: 'Likely',
        'Organization categorization': 'Industry',
        'Notability criteria': 'High citations',
        'Training hardware': 'NVIDIA A100',
        'Hardware quantity': '25000',
        'Training compute cost (2023 USD)': '41000000',
        'Training power draw (W)': '15000000',
        'Model accessibility': 'API access',
        'Numerical format': 'BF16',
        'Frontier model': 'True'
      },
      {
        Model: 'Qwen3-32B',
        Organization: 'Alibaba',
        'Publication date': '2025-04-29',
        Domain: 'Language',
        Task: 'Reasoning',
        Parameters: '32000000000',
        'Active parameters': '32000000000',
        'Training compute (FLOP)': '5.2e24',
        'Training dataset size (total)': '36000000000000',
        Confidence: 'Confident',
        'Organization categorization': 'Industry',
        'Notability criteria': 'SOTA',
        'Training hardware': 'NVIDIA H800',
        'Hardware quantity': '4096',
        'Training power draw (W)': '4000000',
        'Model accessibility': 'Open weights (unrestricted)',
        'Numerical format': 'BF16',
        'Training compute cost (cloud)': '12000000'
      },
      {
        Model: 'ConvS2S',
        Organization: 'Facebook AI Research',
        'Publication date': '2017-05-08',
        Domain: 'Language',
        Task: 'Translation',
        Parameters: '200000000',
        'Training compute (FLOP)': '5.64e19',
        Confidence: 'Confident',
        'Organization categorization': 'Industry',
        'Notability criteria': 'Historical',
        'Training hardware': 'NVIDIA M40',
        'Hardware quantity': '8',
        'Model accessibility': 'Open weights (unrestricted)',
        'Numerical format': 'FP32'
      },
      {
        Model: 'EXAONE Path 2.0',
        Organization: 'LG AI Research',
        'Publication date': '2025-07-01',
        Domain: 'Vision,Medicine',
        Task: 'Pathology',
        Parameters: '300000000',
        'Training dataset size (total)': '144450',
        'Dataset size notes': '37195 slides',
        Confidence: 'Unknown',
        'Organization categorization': 'Industry',
        'Notability criteria': 'Domain SOTA',
        'Model accessibility': 'API access'
      },
      {
        Model: 'Small Uni Model',
        Organization: 'Obscure University',
        'Publication date': '2018-02-01',
        Domain: 'Language',
        Task: 'NLP',
        Parameters: '110000000',
        'Training compute (FLOP)': '1e19',
        Confidence: 'Confident',
        'Organization categorization': 'Academia',
        'Notability criteria': 'Citation',
        'Model accessibility': 'Open weights (non-commercial)'
      },
      {
        Model: 'Pre-2017 AlexNet',
        Organization: 'University of Toronto',
        'Publication date': '2012-09-30',
        Domain: 'Vision',
        Task: 'Classification',
        Parameters: '60000000',
        'Training compute (FLOP)': '4.7e17',
        Confidence: 'Confident',
        'Organization categorization': 'Academia',
        'Notability criteria': 'Historical',
        'Model accessibility': 'Open weights (unrestricted)'
      }
    ])

    const allCsv = toCsv(allHeaders, [
      {
        Model: 'GPT-4 (Mar 2023)',
        Domain: 'Language,Multimodal',
        Task: 'Chat',
        Organization: 'OpenAI',
        'Publication date': '2023-03-15',
        Parameters: '1800000000000',
        'Training compute (FLOP)': '2.1e25',
        'Training compute lower bound': '1.5e25',
        'Training compute upper bound': '3.0e25',
        'Training dataset size (total)': '13000000000000',
        'Training hardware': 'NVIDIA A100',
        'Hardware quantity': '25000',
        Confidence: 'Likely',
        'Model accessibility': 'API access',
        'Organization categorization': 'Industry',
        'Foundation model': 'True',
        'Frontier model': 'True',
        'Training compute cost (2023 USD)': '41000000',
        'Training power draw (W)': '15000000',
        'Training compute estimation method': 'Third-party estimation',
        'Numerical format': 'BF16'
      },
      {
        Model: 'Qwen3-32B',
        Domain: 'Language',
        Task: 'Reasoning',
        Organization: 'Alibaba',
        'Publication date': '2025-04-29',
        Parameters: '32000000000',
        'Active parameters': '32000000000',
        'Training compute (FLOP)': '5.2e24',
        'Training dataset size (total)': '36000000000000',
        'Training hardware': 'NVIDIA H800',
        'Hardware quantity': '4096',
        Confidence: 'Confident',
        'Model accessibility': 'Open weights (unrestricted)',
        'Organization categorization': 'Industry',
        'Frontier model': 'True',
        'Training power draw (W)': '4000000',
        'Training compute estimation method': 'Reported',
        'Numerical format': 'BF16',
        'Post-training compute (FLOP)': '1e23'
      },
      {
        Model: 'ConvS2S',
        Domain: 'Language',
        Task: 'Translation',
        Organization: 'Facebook AI Research',
        'Publication date': '2017-05-08',
        Parameters: '200000000',
        'Training compute (FLOP)': '5.64e19',
        'Training compute lower bound': '5.65000000001e19',
        'Training hardware': 'NVIDIA M40',
        'Hardware quantity': '8',
        Confidence: 'Confident',
        'Model accessibility': 'Open weights (unrestricted)',
        'Organization categorization': 'Industry',
        'Training compute estimation method': 'Hardware',
        'Numerical format': 'FP32'
      },
      {
        Model: 'EXAONE Path 2.0',
        Domain: 'Vision,Medicine',
        Task: 'Pathology',
        Organization: 'LG AI Research',
        'Publication date': '2025-07-01',
        Parameters: '300000000',
        'Training dataset size (total)': '144450',
        'Dataset size notes': '37195 slides',
        Confidence: 'Unknown',
        'Model accessibility': 'API access',
        'Organization categorization': 'Industry'
      },
      {
        Model: 'Small Uni Model',
        Domain: 'Language',
        Task: 'NLP',
        Organization: 'Obscure University',
        'Publication date': '2018-02-01',
        Parameters: '110000000',
        'Training compute (FLOP)': '1e19',
        'Training hardware': 'NVIDIA V100',
        'Hardware quantity': '4',
        Confidence: 'Confident',
        'Model accessibility': 'Open weights (non-commercial)',
        'Organization categorization': 'Academia',
        'Training compute estimation method': 'Operation counting'
      },
      {
        Model: 'Command R+',
        Domain: 'Language',
        Task: 'Chat',
        Organization: 'Cohere',
        'Publication date': '2024-04-04',
        Parameters: '104000000000',
        'Training compute (FLOP)': '9.4e24',
        Confidence: 'Likely',
        'Model accessibility': 'Open weights (non-commercial)',
        'Organization categorization': 'Industry',
        'Foundation model': 'True',
        'Training compute estimation method': 'Operation counting'
      },
      {
        Model: 'Hobbyist Fine-Tune',
        Domain: 'Language',
        Task: 'Chat',
        Organization: 'Random User',
        'Publication date': '2024-05-01',
        Parameters: '7000000000',
        'Model accessibility': 'Open weights (unrestricted)',
        'Organization categorization': 'Academia'
      },
      {
        Model: 'Pre-2017 AlexNet',
        Domain: 'Vision',
        Task: 'Classification',
        Organization: 'University of Toronto',
        'Publication date': '2012-09-30',
        Parameters: '60000000',
        'Training compute (FLOP)': '4.7e17',
        'Model accessibility': 'Open weights (unrestricted)',
        'Organization categorization': 'Academia'
      }
    ])

    const srv = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/notable.csv') return new Response(notableCsv, { headers: { 'content-type': 'text/csv' } })
        if (path === '/all.csv') return new Response(allCsv, { headers: { 'content-type': 'text/csv' } })
        return new Response('not found', { status: 404 })
      }
    })

    try {
      const adapter = createEpochModelsAdapter({
        notableUrl: `http://127.0.0.1:${srv.port}/notable.csv`,
        allUrl: `http://127.0.0.1:${srv.port}/all.csv`
      })
      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T200000Z_epoch-fixture',
        nowFn: () => new Date('2026-12-24T20:00:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      const modelsSummary = run.staged.manifest.tables.find((t) => t.table === 'models_tier2')
      const computeSummary = run.staged.manifest.tables.find((t) => t.table === 'compute')
      const metaSummary = run.staged.manifest.tables.find((t) => t.table === 'metascience_tfp')

      // 6 included (GPT-4 is Tier-1 -> NOT added to models_tier2; 5 added to models_tier2; Hobbyist + Pre-2017 excluded)
      expect(modelsSummary?.added).toBe(5)
      // EXAONE Path 2.0 has no FLOP/hardware/tokens (slides ignored!) -> 5 models have compute records (incl Tier-1 GPT-4)
      expect(computeSummary?.added).toBe(5)
      // 4 distinct post-2017 years in notableCsv (2017, 2018, 2023, 2025)
      expect(metaSummary?.added).toBe(4)

      const mergeRes = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(mergeRes.ok).toBe(true)
      expect(mergeRes.applied).toBe(true)

      const computeJsonl = readFileSync(join(tmp, 'data/observations/compute.jsonl'), 'utf-8')
      expect(computeJsonl).toContain('"model_id":"openai/gpt-4-0314"')
      expect(computeJsonl).toContain('"training_flops_low":1.5e+25')
      expect(computeJsonl).toContain('"training_flops_mid":56400000000000000000')
      expect(computeJsonl).not.toContain('exaone-path-2.0')

      const modelsJsonl = readFileSync(join(tmp, 'data/registries/models-tier2.jsonl'), 'utf-8')
      expect(modelsJsonl).toContain('"org_id":"other-academic"')
      expect(modelsJsonl).toContain('"family_id":"command"')
      expect(modelsJsonl).not.toContain('openai/gpt-4-0314')
      expect(modelsJsonl).not.toContain('Hobbyist Fine-Tune')
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('canonical repo epoch-models offline replay produces exact 0 data diffs and 0 file drift', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const run = await runAdapter(createEpochModelsAdapter(), {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true
    })
    expect(run.status).toBe('completed')
    if (run.status !== 'completed') return
    for (const summary of run.staged.manifest.tables) {
      expect(summary.added).toBe(0)
      expect(summary.updated).toBe(0)
      expect(summary.conflicts).toBe(0)
      expect(summary.schemaErrors).toBe(0)
    }
    expect(run.staged.manifest.stagedFiles?.length ?? 0).toBe(0)
  }, 30_000)
})
