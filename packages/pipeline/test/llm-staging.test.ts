import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  buildPresetJsonSchema,
  extractToStaging,
  GEMINI_ENV_KEY,
  mergeStagedRun,
  OPENROUTER_ENV_KEY,
  resolveLlmProvider,
  stripMarkdownJsonFence,
  verifyVerbatimQuote
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const walkFiles = (dir: string): string[] => {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      out.push(...walkFiles(full))
    } else {
      out.push(full)
    }
  }
  return out
}

describe('LLM staging extractor helpers, quote grounding, and JSON Schema generation', () => {
  test('resolves provider priority (auto -> gemini -> openrouter) and detects missing keys', () => {
    expect(resolveLlmProvider('auto', {})).toEqual({
      ok: false,
      missingEnvVars: [GEMINI_ENV_KEY, OPENROUTER_ENV_KEY]
    })
    expect(resolveLlmProvider('auto', { [GEMINI_ENV_KEY]: 'g-key', [OPENROUTER_ENV_KEY]: 'o-key' }).provider).toBe(
      'gemini'
    )
    expect(resolveLlmProvider('auto', { [OPENROUTER_ENV_KEY]: 'o-key' }).provider).toBe('openrouter')
    expect(resolveLlmProvider('openrouter', { [GEMINI_ENV_KEY]: 'g-key' }).ok).toBe(false)
  })

  test('generates provider-safe JSON Schemas stripped of $schema/$id for all 4 presets', () => {
    for (const preset of ['system_card', 'sec_footnote', 'usage_evidence', 'claim_audit'] as const) {
      const schema = buildPresetJsonSchema(preset)
      const json = JSON.stringify(schema)
      expect(json.includes('"$schema"')).toBe(false)
      expect(json.includes('"$id"')).toBe(false)
      expect(schema.type).toBe('object')
    }
  })

  test('verifies verbatim quotes (exact, whitespace/hyphen normalized, and ungrounded hallucination) and strips fences', () => {
    const doc =
      'On SWE-bench Verified, ExampleModel-1 scored 74.2% using a single-attempt agentic\nscaf-\nfold with medium reasoning effort.'
    expect(verifyVerbatimQuote(doc, 'ExampleModel-1 scored 74.2%').status).toBe('grounded_exact')
    expect(verifyVerbatimQuote(doc, 'single-attempt agentic scaffold with medium reasoning effort').status).toBe(
      'grounded_normalized'
    )
    expect(verifyVerbatimQuote(doc, 'ExampleModel-1 scored 99.8% on ARC-AGI-2 with zero compute').status).toBe(
      'ungrounded_needs_review'
    )

    expect(stripMarkdownJsonFence('```json\n{"evals":[]}\n```')).toBe('{"evals":[]}')
    expect(stripMarkdownJsonFence('{"evals":[]}')).toBe('{"evals":[]}')
  })

  test('gracefully skips with skipped_missing_env when no LLM API keys are set', async () => {
    const res = await extractToStaging({
      rootDir: REPO_ROOT,
      preset: 'system_card',
      inputText: 'Example system card text.',
      inputLabel: 'example.md',
      sourceId: 'src-example-card',
      env: {},
      dryRun: true
    })
    expect(res.status).toBe('skipped_missing_env')
    if (res.status === 'skipped_missing_env') {
      expect(res.missingEnvVars).toEqual([GEMINI_ENV_KEY, OPENROUTER_ENV_KEY])
    }
  })
})

describe('LLM staging extractor end-to-end (Gemini & OpenRouter)', () => {
  test('Gemini system_card extraction uses x-goog-api-key header, hard-clamps self_reported, rejects contamination keys, flags ungrounded quotes, redacts secret, and never copies audit JSON on merge', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-llm-gemini-'))
    const secretKey = 'AIzaSy_FAKE_GEMINI_SECRET_123456'

    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })

      const sourceDoc = [
        'Example System Card (2026-12-20).',
        'On SWE-bench Verified, DeepSeek-V3 achieved 42.0% pass@1 in our internal evaluation harness.',
        'Total pretraining tokens reached 14.8 trillion tokens across H800 clusters.'
      ].join('\n')

      const llmJson = {
        evals: [
          {
            record: {
              obs_id: 'obs-llm-extract-swebench-1',
              model_id: 'deepseek/deepseek-v3',
              benchmark_id: 'bench/swe-bench-verified',
              benchmark_version: 'v1.0',
              score: 42.0,
              ci_low: null,
              ci_high: null,
              harness_name: 'internal-eval',
              harness_version: null,
              elicitation_mode: 'agent_scaffold',
              reasoning_effort: null,
              inference_cost_usd_per_task: null,
              inference_cost_usd_total: null,
              inference_tokens_per_task: null,
              // Intentionally wrong source_type to prove hard epistemic clamp forces self_reported
              source_type: 'independent',
              observed_at: '2026-12-20',
              source_id: 'wrong-source-id'
            },
            verbatim_quote: 'DeepSeek-V3 achieved 42.0% pass@1 in our internal evaluation harness.',
            confidence: 'high',
            reviewer_notes: null
          },
          {
            // Intentionally includes a forbidden contamination key to verify mechanical rejection
            record: {
              obs_id: 'obs-llm-extract-contaminated',
              model_id: 'deepseek/deepseek-v3',
              benchmark_id: 'bench/swe-bench-verified',
              benchmark_version: 'v1.0',
              score: 99.0,
              harness_name: 'internal-eval',
              elicitation_mode: 'zero_shot',
              source_type: 'self_reported',
              observed_at: '2026-12-20',
              source_id: 'src-test-card',
              raw_prompt: 'Solve issue #12345'
            },
            verbatim_quote: 'DeepSeek-V3 achieved 42.0% pass@1 in our internal evaluation harness.',
            confidence: 'low',
            reviewer_notes: null
          }
        ],
        compute: [
          {
            record: {
              record_id: 'comp-llm-extract-deepseek-v3',
              model_id: 'deepseek/deepseek-v3',
              training_flops_low: null,
              training_flops_mid: null,
              training_flops_high: null,
              training_tokens_trillions: 14.8,
              hardware_type: 'H800',
              chip_count_est: null,
              training_power_mw: null,
              training_cost_usd_est: null,
              algo_efficiency_tags: ['moe'],
              energy_joules_per_task_est: null,
              estimation_method: 'disclosed_exact',
              confidence: 'high',
              source_id: 'src-test-system-card-2026-12-20'
            },
            // Intentionally fabricated quote to verify ungrounded_needs_review detection
            verbatim_quote: 'Fabricated quote about 100,000 Blackwell GPUs not present anywhere in text.',
            confidence: 'low',
            reviewer_notes: 'Check figure manually'
          }
        ],
        usage_evidence: [],
        claim_audits: []
      }

      let capturedUrl = ''
      let capturedApiKeyHeader = ''
      const mockFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        capturedUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const headers = new Headers(init?.headers)
        capturedApiKeyHeader = headers.get('x-goog-api-key') ?? ''
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: JSON.stringify(llmJson) }] } }]
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }

      const res = await extractToStaging({
        rootDir: tmp,
        preset: 'system_card',
        inputText: sourceDoc,
        inputLabel: 'example-system-card.md',
        sourceId: 'src-test-system-card-2026-12-20',
        sourceMetadata: {
          title: 'Example System Card',
          authorsOrOrg: 'DeepSeek',
          publishedAt: '2026-12-20',
          canonicalUrl: 'https://example.org/system-card'
        },
        provider: 'auto',
        env: { [GEMINI_ENV_KEY]: secretKey },
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-26T06:10:00Z')
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return

      // Verify zero key in URL, key sent via x-goog-api-key header
      expect(capturedUrl.includes('key=')).toBe(false)
      expect(capturedUrl.includes(secretKey)).toBe(false)
      expect(capturedApiKeyHeader).toBe(secretKey)

      expect(res.provider).toBe('gemini')
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.audit.totals.extracted).toBe(2)
      expect(res.audit.totals.groundedExact).toBe(1)
      expect(res.audit.totals.ungroundedNeedsReview).toBe(1)
      expect(res.audit.totals.rejectedContamination).toBe(1)
      expect(res.audit.totals.clampedCount).toBe(1)

      const evalRow = res.staged.tableDiffs.find((d) => d.table === 'evals')?.added[0]
      expect(evalRow?.source_type).toBe('self_reported')
      expect(evalRow?.source_id).toBe('src-test-system-card-2026-12-20')

      expect(res.auditPath).not.toBeNull()
      expect(existsSync(res.auditPath as string)).toBe(true)

      const reportText = readFileSync(join(tmp, res.staged.manifest.stagingDir, 'report.md'), 'utf-8')
      expect(reportText.includes('Human Review Grounding Audit')).toBe(true)
      expect(reportText.includes('ungrounded_needs_review')).toBe(true)

      // Zero secret leakage across .cache/raw and staging/
      for (const dir of [join(tmp, '.cache', 'raw'), join(tmp, 'staging')]) {
        for (const f of walkFiles(dir)) {
          expect(readFileSync(f, 'utf-8').includes(secretKey)).toBe(false)
        }
      }

      // Merging applies canonical tables only and does NOT copy extraction-audit.json to repo root
      const merged = mergeStagedRun(tmp, res.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(existsSync(join(tmp, 'extraction-audit.json'))).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('OpenRouter sec_footnote and usage_evidence extraction strips markdown fences, enforces E4 quarantine, and redacts Bearer token', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-llm-openrouter-'))
    const secretKey = 'sk-or-v1-FAKE_OPENROUTER_SECRET_654321'

    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })

      const filingDoc =
        'Note 14: Beignet Investor LLC is a 20/80 joint venture with $27.3 billion of project debt structured as a 4-year renewable operating lease under ASC 810 and ASC 842.'
      const secCompletion = [
        '```json',
        JSON.stringify({
          corporate_financials: [],
          structured_financing_deals: [
            {
              record: {
                deal_id: 'deal-llm-meta-beignet-2025',
                deal_name: 'Project Beignet Joint Venture',
                deal_type: 'off_balance_sheet_spv',
                sponsor_org_id: 'meta-ai',
                counterparty_orgs: ['Blue Owl Capital'],
                spv_or_vehicle_name: 'Beignet Investor LLC',
                announced_date: '2025-10-15',
                principal_or_commitment_usd_b: 27.3,
                sponsor_equity_share_pct: 20,
                gaap_accounting_mechanism: ['ASC_810_VIE_non_consolidation', 'ASC_842_short_operating_lease'],
                on_balance_sheet_recognized_usd_b: 0,
                off_balance_sheet_contingent_usd_b: 27.3,
                economic_risk_holder_notes: 'Sponsor bears residual lease renewal and compute utilization risk.',
                source_id: 'src-sec-meta-10q-2025'
              },
              verbatim_quote: 'Beignet Investor LLC is a 20/80 joint venture with $27.3 billion of project debt',
              confidence: 'high',
              reviewer_notes: null
            }
          ]
        }),
        '```'
      ].join('\n')

      let seenAuthHeader = ''
      const resSec = await extractToStaging({
        rootDir: tmp,
        preset: 'sec_footnote',
        inputText: filingDoc,
        inputLabel: 'meta-10q-note14.txt',
        sourceId: 'src-sec-meta-10q-2025',
        provider: 'openrouter',
        env: { [OPENROUTER_ENV_KEY]: secretKey },
        fetchFn: async (_input, init) => {
          seenAuthHeader = new Headers(init?.headers).get('authorization') ?? ''
          return new Response(JSON.stringify({ choices: [{ message: { content: secCompletion } }] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          })
        },
        nowFn: () => new Date('2026-12-26T06:15:00Z')
      })

      expect(resSec.status).toBe('completed')
      if (resSec.status !== 'completed') return
      expect(seenAuthHeader).toBe(`Bearer ${secretKey}`)
      expect(resSec.staged.manifest.status).toBe('ready')
      expect(resSec.staged.tableDiffs.find((d) => d.table === 'structured_financing_deals')?.added.length).toBe(1)
      expect(resSec.audit.totals.groundedExact).toBe(1)

      // Test E4 forensic quarantine clamp on usage_evidence preset
      const e4Doc = 'Peer-reviewed forensic audit inferred book memorization signals with contested reliability.'
      const resUsage = await extractToStaging({
        rootDir: tmp,
        preset: 'usage_evidence',
        inputText: e4Doc,
        inputLabel: 'forensic-audit.txt',
        sourceId: 'src-e4-audit-2026',
        provider: 'openrouter',
        env: { [OPENROUTER_ENV_KEY]: secretKey },
        fetchFn: async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      usage_evidence: [
                        {
                          record: {
                            evidence_id: 'ev-llm-e4-quarantine-test',
                            org_id: 'anthropic',
                            model_id: null,
                            source_id: 'src/books-shadow-metadata',
                            corpus_id: null,
                            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
                            training_stage: 'pretrain',
                            token_share_low_pct: null,
                            token_share_high_pct: null,
                            counterparty_or_docket: null,
                            deal_or_settlement_usd_m: null,
                            legal_or_epistemic_status: 'disclosed_open',
                            claim_date: '2026-01-10',
                            source_id_citation: 'src-e4-audit-2026',
                            verification_notes: 'Forensic audit only.'
                          },
                          verbatim_quote: 'Peer-reviewed forensic audit inferred book memorization signals',
                          confidence: 'medium',
                          reviewer_notes: null
                        }
                      ]
                    })
                  }
                }
              ]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          ),
        nowFn: () => new Date('2026-12-26T06:16:00Z')
      })

      expect(resUsage.status).toBe('completed')
      if (resUsage.status === 'completed') {
        const row = resUsage.staged.tableDiffs.find((d) => d.table === 'usage_evidence')?.added[0]
        expect(row?.legal_or_epistemic_status).toBe('forensic_contested')
        expect(resUsage.audit.totals.clampedCount).toBe(1)
      }

      for (const dir of [join(tmp, '.cache', 'raw'), join(tmp, 'staging')]) {
        for (const f of walkFiles(dir)) {
          expect(readFileSync(f, 'utf-8').includes(secretKey)).toBe(false)
        }
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
