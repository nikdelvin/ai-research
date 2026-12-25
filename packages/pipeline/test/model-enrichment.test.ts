import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { inferDenseActiveAndArch, inferFamilyId } from '../src/adapters/epoch-models.ts'
import { parseHfConfigJson, parseSafetensorsTotalB } from '../src/adapters/hf-cards.ts'
import {
  createModelEnrichmentAdapter,
  extractOpenCardIntroParagraph,
  isWeakFallbackUrl,
  sanitizeOpenRouterDescription,
  synthesizeFactualSummary
} from '../src/adapters/model-enrichment.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const createFixtureWorkspace = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-research-enrich-'))
  cpSync(join(REPO_ROOT, 'data'), join(dir, 'data'), { recursive: true })
  return dir
}

describe('Wave 1-3 Enrichment & HF Config / Dense Guard', () => {
  test('parseHfConfigJson extracts text_config context and distinguishes MoE vs confirmed dense safely', () => {
    const denseCfg = parseHfConfigJson(
      {
        model_type: 'llama',
        architectures: ['LlamaForCausalLM'],
        hidden_size: 8192,
        num_hidden_layers: 80,
        max_position_embeddings: 131072
      },
      'llm_text',
      'meta-llama/Llama-3.1-70B-Instruct'
    )
    expect(denseCfg.contextWindowTokens).toBe(131072)
    expect(denseCfg.isMoe).toBe(false)
    expect(denseCfg.denseConfirmed).toBe(true)
    expect(denseCfg.architectureType).toBe('dense')

    const moeCfg = parseHfConfigJson(
      {
        model_type: 'deepseek_v3',
        hidden_size: 7168,
        num_hidden_layers: 61,
        n_routed_experts: 256,
        num_experts_per_tok: 8,
        max_position_embeddings: 163840
      },
      'llm_text',
      'deepseek-ai/DeepSeek-V3'
    )
    expect(moeCfg.contextWindowTokens).toBe(163840)
    expect(moeCfg.isMoe).toBe(true)
    expect(moeCfg.denseConfirmed).toBe(false)
    expect(moeCfg.architectureType).toBe('moe')

    // Vision-only models must NOT extract patch counts as text context windows
    const vitCfg = parseHfConfigJson(
      {
        model_type: 'vit',
        hidden_size: 1024,
        num_hidden_layers: 24,
        max_position_embeddings: 577
      },
      'scientific_domain',
      'google/vit-large-patch16-224'
    )
    expect(vitCfg.contextWindowTokens).toBeNull()

    // Explicit num_local_experts: 0 with pure attention layers (IBM Granite 4.0 Micro/1B/350M) must classify as dense
    const graniteDenseCfg = parseHfConfigJson(
      {
        model_type: 'granitemoehybrid',
        architectures: ['GraniteMoeHybridForCausalLM'],
        hidden_size: 2560,
        num_hidden_layers: 40,
        layer_types: ['attention', 'attention'],
        num_local_experts: 0,
        num_experts_per_tok: 0,
        max_position_embeddings: 131072
      },
      'llm_text',
      'ibm-granite/granite-4.0-micro'
    )
    expect(graniteDenseCfg.isMoe).toBe(false)
    expect(graniteDenseCfg.denseConfirmed).toBe(true)
    expect(graniteDenseCfg.architectureType).toBe('dense')
    expect(graniteDenseCfg.contextWindowTokens).toBe(131072)

    // NVFP4-packed uint8 MoE safetensors (MiniMax-M3.1-Flash) unpacks 2 weights per U8 byte
    expect(
      parseSafetensorsTotalB(
        220_490_854_016,
        { F32: 46_339_200, BF16: 3_323_222_528, F8_E4M3: 10_560_208_896, U8: 206_561_083_392 },
        { quantization_config: { moe_quant_algo: 'NVFP4', moe_quant_format: 'nvfp4-pack-quantized' } }
      )
    ).toBe(427.05)
    // Standard FP8 U8 models must NOT be doubled
    expect(
      parseSafetensorsTotalB(310_760_000_000, { U8: 302_800_000_000 }, { quantization_config: { quant_method: 'fp8' } })
    ).toBe(310.76)
  })

  test('inferFamilyId and inferDenseActiveAndArch cover expanded families and never corrupt MoEs', () => {
    expect(inferFamilyId('Qwen3-235B-A22B', 'alibaba-qwen')).toBe('qwen')
    expect(inferFamilyId('Qwen2.5-Coder-32B', 'alibaba-qwen')).toBe('qwen')
    expect(inferFamilyId('Tencent Hy4 flash', 'tencent')).toBe('hunyuan')
    expect(inferFamilyId('Nano Banana 3', 'google-deepmind')).toBe('gemini')
    expect(inferFamilyId('Solar Mini 4.5', 'upstage')).toBe('solar')
    expect(inferFamilyId('MiMo-V2.6-Flash', 'xiaomi')).toBe('mimo')

    const moeSafe = inferDenseActiveAndArch({
      modelName: 'DeepSeek V4.1 Flash',
      familyId: 'deepseek-v',
      releaseDate: '2026-12-14',
      modalityClass: 'llm_text',
      paramsTotalB: 763.21,
      paramsActiveB: null,
      paramsNotes: 'Mixture of Experts architecture'
    })
    expect(moeSafe.activeB).toBeNull()
    expect(moeSafe.architectureType).toBe('moe')

    const denseSafe = inferDenseActiveAndArch({
      modelName: 'Llama 3 70B',
      familyId: 'llama',
      releaseDate: '2024-04-18',
      modalityClass: 'llm_text',
      paramsTotalB: 70,
      paramsActiveB: null,
      paramsNotes: ''
    })
    expect(denseSafe.activeB).toBe(70)
    expect(denseSafe.architectureType).toBe('dense')
  })

  test('isWeakFallbackUrl flags OpenRouter and generic hubs while accepting specific official cards', () => {
    expect(isWeakFallbackUrl('https://openrouter.ai/aion-labs/aion-3.5')).toBe(true)
    expect(isWeakFallbackUrl('https://docs.x.ai/developers/models')).toBe(true)
    expect(isWeakFallbackUrl('https://help.aliyun.com/zh/model-studio/models?scm=123')).toBe(true)
    expect(isWeakFallbackUrl('https://docs.x.ai/developers/models/grok-4.3')).toBe(false)
    expect(isWeakFallbackUrl('https://openai.com/index/meet-skydive/')).toBe(false)
  })

  test('Wave 5A description sanitizers and factual metadata synthesis eliminate thin stubs without speculation', () => {
    expect(sanitizeOpenRouterDescription('Too short')).toBeNull()
    expect(sanitizeOpenRouterDescription('Ingested from OpenRouter API (foo/bar)')).toBeNull()
    expect(
      sanitizeOpenRouterDescription(
        'Check out [Model X](https://example.com) — a fast **multimodal** coding model trained for long-horizon agent workflows.'
      )
    ).toBe('Check out Model X — a fast multimodal coding model trained for long-horizon agent workflows.')

    const mdCard = `---
license: apache-2.0
---
# Example-7B
![badge](https://img.shields.io/badge/test-pass-green)

> Quote line to skip

Example-7B is an Apache-2.0 licensed dense language model trained on open web and scientific corpora for reproducible research.`
    expect(extractOpenCardIntroParagraph(mdCard)).toBe(
      'Example-7B is an Apache-2.0 licensed dense language model trained on open web and scientific corpora for reproducible research.'
    )

    // Reject emoji link-list banners and non-English-dominant paragraphs
    const bannerAndCjkCard = `🎉 Phi-3.5: [[mini-instruct]](https://huggingface.co/microsoft/Phi-3.5-mini-instruct); [[MoE-instruct]](https://huggingface.co/microsoft/Phi-3.5-MoE-instruct)

我们采用标准的 Decoder-only 结构设计了模型，使用 Rotary Embedding 的位置编码方法。

Clean English fallback description explaining the model architecture, training corpus, and benchmark characteristics.`
    expect(extractOpenCardIntroParagraph(bannerAndCjkCard)).toBe(
      'Clean English fallback description explaining the model architecture, training corpus, and benchmark characteristics.'
    )

    const synth = synthesizeFactualSummary({
      model: {
        id: 'acme/alpha-30b-a3b',
        family_id: 'alpha',
        org_id: 'acme',
        era_id: 'epoch-4-rlvr-agents-computer-use',
        tier: 2,
        name: 'Alpha 30B-A3B',
        release_date: '2026-08-01',
        parent_model_id: null,
        modality_class: 'llm_reasoning',
        input_modalities: ['text'],
        output_modalities: ['text'],
        openness_level: 'L2_open_weights_permissive',
        license_spdx: 'Apache-2.0',
        architecture_type: 'moe',
        is_standalone_release: false,
        params_total_b: 30,
        params_active_b: 3,
        context_window_tokens: 131_072,
        effective_context_95pct: null,
        post_training_tags: [],
        consumer_hw_runnable_date: null,
        primary_source_ids: [],
        summary: ''
      },
      orgName: 'Acme AI',
      primarySourceTitle: 'Alpha Technical Report'
    })
    expect(synth).toContain('Alpha 30B-A3B is a permissive open-weight sparse MoE reasoning language model')
    expect(synth).toContain('30B total / 3B active parameters')
    expect(synth).toContain('128K-token context')
    expect(synth).toContain('licensed under Apache-2.0')
    expect(synth).toContain('Alpha Technical Report')
  })

  test('model-enrichment adapter upgrades weak provenance, applies spec patches, merges cleanly, and replays with 0 diffs', async () => {
    const tmp = createFixtureWorkspace()
    try {
      // Inject an isolated synthetic Tier-2 model + weak OpenRouter fallback source so test is independent of live data/
      const testModelId = 'other-industry/synth-enrichment-test'
      const weakSourceId = 'src-model-card-synth-enrichment-test'
      const modelsPath = join(tmp, 'data/registries/models-tier2.jsonl')
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')

      const synthModel = {
        id: testModelId,
        family_id: null,
        org_id: 'other-industry',
        era_id: 'epoch-4-rlvr-agents-computer-use',
        tier: 2,
        name: 'Synth Enrichment Test',
        release_date: '2026-10-01',
        parent_model_id: null,
        modality_class: 'llm_text',
        input_modalities: ['text'],
        output_modalities: ['text'],
        openness_level: 'L0_closed_api',
        license_spdx: 'Proprietary',
        architecture_type: null,
        is_standalone_release: false,
        params_total_b: null,
        params_active_b: null,
        context_window_tokens: null,
        effective_context_95pct: null,
        post_training_tags: [],
        consumer_hw_runnable_date: null,
        primary_source_ids: [weakSourceId],
        summary: 'Ingested from OpenRouter API (other/synth-enrichment-test)'
      }
      const weakSource = {
        source_id: weakSourceId,
        source_kind: 'model_card',
        title: 'Synth OpenRouter Fallback',
        authors_or_org: 'OpenRouter',
        published_at: '2026-10-01',
        captured_at: '2026-12-25T00:00:00Z',
        canonical_url: 'https://openrouter.ai/other/synth-enrichment-test',
        wayback_url: null,
        license_spdx: 'Proprietary',
        storage_mode: 'structured_digest_only',
        content_sha256: 'a'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(
        modelsPath,
        `${readFileSync(modelsPath, 'utf-8').trimEnd()}\n${JSON.stringify(synthModel)}\n`,
        'utf-8'
      )
      writeFileSync(
        sourcesPath,
        `${readFileSync(sourcesPath, 'utf-8').trimEnd()}\n${JSON.stringify(weakSource)}\n`,
        'utf-8'
      )

      const adapter = createModelEnrichmentAdapter({
        provenanceUpgrades: {
          [testModelId]: {
            canonicalUrl: 'https://example.org/blog/synth-enrichment-test',
            title: 'Synth Official Model Card',
            authorsOrOrg: 'Example Lab',
            sourceKind: 'lab_blog',
            publishedAt: '2026-10-01'
          }
        },
        specEnrichments: {
          [testModelId]: {
            modality_class: 'diffusion_media',
            params_total_b: 34,
            params_active_b: 3,
            architecture_type: 'moe',
            context_window_tokens: 524_288,
            summary: 'Synthetic primary-verified model enrichment test with 34B-A3B MoE and 512K context window.'
          }
        },
        runFamilyAndDenseSweep: false
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const srcDiff = run1.staged.tableDiffs.find((d) => d.table === 'sources')
      const mDiff = run1.staged.tableDiffs.find((d) => d.table === 'models_tier2')
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(mDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.added.length).toBe(1)
      expect(mDiff?.updated.length).toBe(1)
      const upgradedRow = mDiff?.updated[0]?.row as Record<string, unknown> | undefined
      expect(upgradedRow?.modality_class).toBe('diffusion_media')
      expect(upgradedRow?.params_total_b).toBe(34)
      expect(upgradedRow?.params_active_b).toBe(3)
      expect(upgradedRow?.context_window_tokens).toBe(524_288)
      expect(upgradedRow?.primary_source_ids).toEqual(['src-enriched-other-industry-synth-enrichment-test'])

      const rawLines = readFileSync(modelsPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const updatedMap = new Map((mDiff?.updated ?? []).map((u) => [u.key, u.row]))
      const nextLines = rawLines.map((r) => JSON.stringify(updatedMap.get(String(r.id)) ?? r))
      writeFileSync(modelsPath, `${nextLines.join('\n')}\n`, 'utf-8')

      const srcLines: unknown[] = readFileSync(sourcesPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as unknown)
      for (const a of srcDiff?.added ?? []) srcLines.push(a)
      writeFileSync(sourcesPath, `${srcLines.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const run2 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline', dryRun: true })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      expect(run2.staged.tableDiffs.every((d) => d.added.length === 0 && d.updated.length === 0)).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
