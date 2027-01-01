import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { EvalObservation, TrainingComputeRecord } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export interface VerifiedPaperEvalEntry {
  readonly modelId: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly score: number
  readonly elicitationMode: EvalObservation['elicitation_mode']
  readonly harnessName: string
  readonly observedAt?: string
  readonly sourceIdOverride?: string
}

/**
 * Primary-paper-verified benchmark anchors strictly tagged `source_type: 'self_reported'`,
 * citing each model's canonical primary paper or official model-card `source_id`.
 * Covers Tier-1 classics (Transformer 2017, BERT, GPT-3, Chinchilla, LLaMA-1), historical NLP
 * (RoBERTa, XLNet, T5, ELECTRA, DeBERTa), VLMs (MMMU, MathVista), Computer Vision (ImageNet-1K),
 * Structural Biology (CASP14), Text-to-Image Diffusion (GenEval), and Embodied VLAs (LIBERO).
 */
export const VERIFIED_PAPER_EVALS: readonly VerifiedPaperEvalEntry[] = [
  // --- Tier-1 Foundational Classics ---
  {
    modelId: 'google-deepmind/transformer-2017',
    benchmarkId: 'bench/wmt14-en-de',
    benchmarkVersion: 'wmt14-en-de-newstest2014',
    score: 28.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-vaswani-2017'
  },
  {
    modelId: 'google-deepmind/bert-large',
    benchmarkId: 'bench/glue',
    benchmarkVersion: 'glue-test',
    score: 80.5,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-devlin-2018'
  },
  {
    modelId: 'google-deepmind/bert-large',
    benchmarkId: 'bench/squad-2',
    benchmarkVersion: 'squad-v2.0-f1',
    score: 83.1,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-devlin-2018'
  },
  {
    modelId: 'openai/gpt-3-175b',
    benchmarkId: 'bench/hellaswag',
    benchmarkVersion: 'hellaswag-few-shot',
    score: 78.9,
    elicitationMode: 'few_shot',
    harnessName: 'primary-paper-brown-2020'
  },
  {
    modelId: 'openai/gpt-3-175b',
    benchmarkId: 'bench/superglue',
    benchmarkVersion: 'superglue-few-shot',
    score: 71.8,
    elicitationMode: 'few_shot',
    harnessName: 'primary-paper-brown-2020'
  },
  {
    modelId: 'openai/gpt-3-175b',
    benchmarkId: 'bench/mmlu',
    benchmarkVersion: 'mmlu-5-shot',
    score: 43.9,
    elicitationMode: 'few_shot',
    harnessName: 'primary-paper-hendrycks-2020',
    observedAt: '2020-09-07',
    sourceIdOverride: 'src-arxiv-2009-03300'
  },
  {
    modelId: 'google-deepmind/chinchilla-70b',
    benchmarkId: 'bench/mmlu',
    benchmarkVersion: 'mmlu-5-shot',
    score: 67.5,
    elicitationMode: 'few_shot',
    harnessName: 'primary-paper-hoffmann-2022'
  },
  {
    modelId: 'google-deepmind/chinchilla-70b',
    benchmarkId: 'bench/hellaswag',
    benchmarkVersion: 'hellaswag-0-shot',
    score: 80.8,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-hoffmann-2022'
  },
  {
    modelId: 'meta-ai/llama-1-65b',
    benchmarkId: 'bench/mmlu',
    benchmarkVersion: 'mmlu-5-shot',
    score: 63.4,
    elicitationMode: 'few_shot',
    harnessName: 'primary-paper-touvron-2023'
  },
  {
    modelId: 'meta-ai/llama-1-65b',
    benchmarkId: 'bench/hellaswag',
    benchmarkVersion: 'hellaswag-0-shot',
    score: 84.2,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-touvron-2023'
  },
  {
    modelId: 'meta-ai/llama-1-65b',
    benchmarkId: 'bench/arc-challenge',
    benchmarkVersion: 'arc-c-0-shot',
    score: 56.0,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-touvron-2023'
  },

  // --- Historical Pre-2022 NLP Landmarks (GLUE / SuperGLUE / SQuAD 2.0) ---
  {
    modelId: 'meta-ai/roberta-large',
    benchmarkId: 'bench/glue',
    benchmarkVersion: 'glue-dev-avg',
    score: 88.5,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-liu-2019'
  },
  {
    modelId: 'meta-ai/roberta-large',
    benchmarkId: 'bench/squad-2',
    benchmarkVersion: 'squad-v2.0-f1',
    score: 89.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-liu-2019'
  },
  {
    modelId: 'cmu/xlnet',
    benchmarkId: 'bench/squad-2',
    benchmarkVersion: 'squad-v2.0-f1',
    score: 90.7,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-yang-2019'
  },
  {
    modelId: 'google-deepmind/t5-11b',
    benchmarkId: 'bench/superglue',
    benchmarkVersion: 'superglue-test',
    score: 88.9,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-raffel-2019'
  },
  {
    modelId: 'google-deepmind/t5-11b',
    benchmarkId: 'bench/glue',
    benchmarkVersion: 'glue-test',
    score: 89.7,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-raffel-2019'
  },
  {
    modelId: 'google-deepmind/t5-3b',
    benchmarkId: 'bench/superglue',
    benchmarkVersion: 'superglue-test',
    score: 86.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-raffel-2019'
  },
  {
    modelId: 'stanford-university/electra',
    benchmarkId: 'bench/glue',
    benchmarkVersion: 'glue-test',
    score: 89.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-clark-2020'
  },
  {
    modelId: 'microsoft/deberta',
    benchmarkId: 'bench/superglue',
    benchmarkVersion: 'superglue-test',
    score: 89.9,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-he-2021'
  },

  // --- Multimodal & Vision-Language Anchors (MMMU & MathVista) ---
  {
    modelId: 'alibaba-qwen/qwen2.5-vl-72b-instruct',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 70.2,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-qwen2.5-vl-2025'
  },
  {
    modelId: 'alibaba-qwen/qwen2.5-vl-72b-instruct',
    benchmarkId: 'bench/mathvista',
    benchmarkVersion: 'mathvista-testmini',
    score: 74.8,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-qwen2.5-vl-2025'
  },
  {
    modelId: 'mistral-ai/pixtral-large',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 69.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-card-mistral-2024'
  },
  {
    modelId: 'openai/gpt-4o-2024-05',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 69.1,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-card-openai-2024'
  },
  {
    modelId: 'anthropic/claude-3.5-sonnet-2024-06',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 68.3,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-card-anthropic-2024'
  },
  {
    modelId: 'google-deepmind/gemini-1.5-pro',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 62.2,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-gemini-1.5-2024'
  },
  {
    modelId: 'nvidia/nvlm-d-72b',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 59.7,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-nvlm-2024'
  },
  {
    modelId: 'nvidia/nvlm-d-72b',
    benchmarkId: 'bench/mathvista',
    benchmarkVersion: 'mathvista-testmini',
    score: 65.2,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-nvlm-2024'
  },
  {
    modelId: 'bytedance/llava-ov-72b',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 56.8,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-llava-ov-2024'
  },
  {
    modelId: 'openai/gpt-4v',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 56.8,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-mmmu-2023',
    observedAt: '2023-11-28'
  },
  {
    modelId: 'other-academic/llava-1.5',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 36.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-mmmu-2023',
    observedAt: '2023-11-28'
  },
  {
    modelId: 'tsinghua-university/cogvlm-17b',
    benchmarkId: 'bench/mmmu',
    benchmarkVersion: 'mmmu-val',
    score: 32.1,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-mmmu-2023',
    observedAt: '2023-11-28'
  },

  // --- Computer Vision Anchors (ImageNet-1K Top-1 Accuracy) ---
  {
    modelId: 'google-deepmind/vit-g-14',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 90.45,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-zhai-2021'
  },
  {
    modelId: 'microsoft/beit-3',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 89.6,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-wang-2022'
  },
  {
    modelId: 'google-deepmind/vit-22b',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 89.51,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-dehghani-2023'
  },
  {
    modelId: 'google-deepmind/vit-huge-14',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 88.55,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-dosovitskiy-2020'
  },
  {
    modelId: 'google-deepmind/efficientnet-l2',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 88.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-xie-2020'
  },
  {
    modelId: 'meta-ai/masked-autoencoders-vit-h',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 87.8,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-he-2021'
  },
  {
    modelId: 'google-deepmind/efficientnetv2-xl',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 87.3,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-tan-2021'
  },
  {
    modelId: 'meta-ai/dinov2',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-linear-top1',
    score: 86.5,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-oquab-2023'
  },
  {
    modelId: 'meta-ai/fixres-resnext-101-wsl',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 86.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-touvron-2019'
  },
  {
    modelId: 'meta-ai/resnext-101-32x48d',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 85.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-mahajan-2018'
  },
  {
    modelId: 'other-academic/senet-imagenet',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 82.7,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-hu-2017'
  },
  {
    modelId: 'google-deepmind/vit-base-32',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-val-top1',
    score: 81.28,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-dosovitskiy-2020'
  },
  {
    modelId: 'openai/clip-vit-l-14-336px',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-zero-shot-top1',
    score: 76.2,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-radford-2021'
  },
  {
    modelId: 'openai/clip-resnet-50',
    benchmarkId: 'bench/imagenet-1k',
    benchmarkVersion: 'imagenet-1k-zero-shot-top1',
    score: 59.6,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-radford-2021'
  },

  // --- Structural Biology Anchor (CASP14 Median GDT-TS) ---
  {
    modelId: 'google-deepmind/alphafold-2',
    benchmarkId: 'bench/casp14-gdt',
    benchmarkVersion: 'casp14-median-gdt-ts',
    score: 92.4,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-jumper-2021'
  },

  // --- Text-to-Image Diffusion Anchors (GenEval) ---
  {
    modelId: 'stability-ai/stable-diffusion-3',
    benchmarkId: 'bench/geneval',
    benchmarkVersion: 'geneval-overall',
    score: 74.0,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-esser-2024'
  },
  {
    modelId: 'openai/dall-e-3',
    benchmarkId: 'bench/geneval',
    benchmarkVersion: 'geneval-overall',
    score: 67.0,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-esser-2024',
    observedAt: '2024-02-22'
  },
  {
    modelId: 'stability-ai/stable-diffusion-xl-sdxl',
    benchmarkId: 'bench/geneval',
    benchmarkVersion: 'geneval-overall',
    score: 55.0,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-ghosh-2023',
    observedAt: '2023-10-17'
  },
  {
    modelId: 'runway/stable-diffusion-ldm-kl-8-g',
    benchmarkId: 'bench/geneval',
    benchmarkVersion: 'geneval-overall',
    score: 43.0,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-ghosh-2023',
    observedAt: '2023-10-17'
  },

  // --- Embodied Robotics VLA Anchors (LIBERO 4-Suite Avg Success) ---
  {
    modelId: 'other-industry/pi0.5-pi-0.5',
    benchmarkId: 'bench/libero',
    benchmarkVersion: 'libero-4-suite-avg',
    score: 96.85,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-pi0.5-2025'
  },
  {
    modelId: 'stanford-university/openvla',
    benchmarkId: 'bench/libero',
    benchmarkVersion: 'libero-4-suite-avg',
    score: 76.5,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-kim-2024'
  },
  {
    modelId: 'uc-berkeley/octo-base',
    benchmarkId: 'bench/libero',
    benchmarkVersion: 'libero-4-suite-avg',
    score: 75.1,
    elicitationMode: 'zero_shot',
    harnessName: 'primary-paper-kim-2024',
    observedAt: '2024-06-13'
  }
]

const LLM_MODALITIES = new Set<string>([
  'llm_text',
  'omni_multimodal',
  'llm_reasoning',
  'llm_code',
  'computer_use_agent'
])

/**
 * Conservatively extracts explicit pre-training token counts (in trillions) from mirrored
 * permissive Hugging Face open-cards (`content/sources/open-cards/*.md`), requiring explicit
 * training/pretraining phrasing and rejecting model-name or context-length false positives.
 */
export const extractOpenCardTrainingTokensT = (markdown: string): number | null => {
  const patterns: readonly RegExp[] = [
    /(?:pre[- ]?train(?:ed)?|trained)\s+(?:both\s+models\s+|from\s+scratch\s+|with\s+only\s+)?(?:on\s+|with\s+)?(?:a\s+total\s+of\s+)?(?:only\s+|over\s+|more\s+than\s+|approximately\s+|around\s+|about\s+|up\s+to\s+|~|>\s*)?\*{0,2}(\d+(?:\.\d+)?)\s*(T|trillion)\*{0,2}\s+(?:[a-z0-9,/-]+\s+){0,4}tokens\b/i,
    /\|\s*\*{0,2}(?:Training\s+(?:data|tokens)|Pretraining\s+Tokens)\*{0,2}\s*\|\s*(?:~|approx\.?\s*)?(\d+(?:\.\d+)?)\s*(T|trillion)(?:\s+tokens)?\s*\|/i,
    /^\s*[-*]\s*\*{0,2}(?:Training\s+(?:data|tokens)|Pretraining\s+Tokens)\*{0,2}:\s*(?:~)?(\d+(?:\.\d+)?)\s*(T|trillion)\s+tokens\b/im,
    /<td><b>Pretraining\s+Tokens<\/b><\/td><td>~?(\d+(?:\.\d+)?)\s*(T|trillion)<\/td>/i,
    /Pretraining\s*\((\d+(?:\.\d+)?)\s*(T|trillion)\s+tokens\)/i,
    /increases?\s+pre[- ]?training\s+data\s+from\s+\d+(?:\.\d+)?\s*T\s+to\s+(\d+(?:\.\d+)?)\s*(T|trillion)\s+tokens/i,
    /scale\s+up\s+the\s+training\s+tokens\s+into\s+(\d+(?:\.\d+)?)\s*(T|trillion)\b/i
  ]

  for (const re of patterns) {
    const m = markdown.match(re)
    if (m?.[1]) {
      const val = Number(m[1])
      if (Number.isFinite(val) && val >= 0.05 && val <= 200) {
        return Math.round(val * 1000) / 1000
      }
    }
  }
  return null
}

const isDatasetOrRegistrySource = (sid: string): boolean =>
  sid.startsWith('src-epoch-') ||
  sid.startsWith('src-openrouter-') ||
  sid.startsWith('src-models-dev-') ||
  sid.startsWith('src-litellm-') ||
  sid.startsWith('src-lmarena-') ||
  sid.startsWith('src-swebench-') ||
  sid.startsWith('src-tbench-') ||
  sid.startsWith('src-arc-prize-') ||
  sid.startsWith('src-metr-') ||
  sid.startsWith('src-evaleval-') ||
  sid.startsWith('src-osworld-') ||
  sid.startsWith('src-browsergym-') ||
  sid.startsWith('src-screenspot-') ||
  sid.startsWith('src-frontier-') ||
  sid.startsWith('src-hf-open-llm-') ||
  sid.startsWith('src-stanford-helm-')

export interface PaperEvalsAdapterOptions {
  readonly curatedEvals?: readonly VerifiedPaperEvalEntry[]
  readonly enableOpenCardTokenMining?: boolean
}

export const createPaperEvalsAdapter = (options: PaperEvalsAdapterOptions = {}): SyncAdapter => {
  const curatedEvals = options.curatedEvals ?? VERIFIED_PAPER_EVALS
  const enableOpenCardTokenMining = options.enableOpenCardTokenMining ?? true

  return {
    id: 'paper-evals',
    providerId: 'paper-evals',
    description:
      'Primary-Paper & Open-Card Verified Benchmark & Token Ledger: self_reported primary-paper scores across Tier-1 classics and domain anchors (MMMU, MathVista, ImageNet-1K, CASP14, GenEval, LIBERO) plus deterministic training-token extraction from mirrored HF open-cards',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const modelsById = new Map<string, Record<string, unknown>>()
      for (const r of [
        ...loadCanonicalTable(ctx.rootDir, 'models'),
        ...loadCanonicalTable(ctx.rootDir, 'models_tier2')
      ]) {
        if (typeof r.id === 'string') modelsById.set(r.id, r)
      }

      const sourcesById = new Map<string, Record<string, unknown>>()
      for (const s of loadCanonicalTable(ctx.rootDir, 'sources')) {
        if (typeof s.source_id === 'string') sourcesById.set(s.source_id, s)
      }

      // Track models that already have a non-null training_tokens_trillions in compute.jsonl
      // (excluding our own comp-hf-card-* records so replay remains strictly 0-diff!)
      const existingNonSelfTokenModels = new Set<string>()
      for (const c of loadCanonicalTable(ctx.rootDir, 'compute')) {
        if (
          typeof c.model_id === 'string' &&
          typeof c.record_id === 'string' &&
          !c.record_id.startsWith('comp-hf-card-') &&
          typeof c.training_tokens_trillions === 'number' &&
          c.training_tokens_trillions > 0
        ) {
          existingNonSelfTokenModels.add(c.model_id)
        }
      }

      const pickPrimarySourceId = (model: Record<string, unknown>, override?: string): string | null => {
        if (override && sourcesById.has(override)) return override
        const sids = Array.isArray(model.primary_source_ids)
          ? model.primary_source_ids.filter((s): s is string => typeof s === 'string')
          : []
        const nonDs = sids.filter((sid) => !isDatasetOrRegistrySource(sid) && sourcesById.has(sid))
        if (nonDs.length === 0) return null
        // Prefer paper / system_card / model_card over lab_blog
        const rank = (sid: string): number => {
          const kind = String(sourcesById.get(sid)?.source_kind ?? '')
          if (kind === 'paper') return 0
          if (kind === 'system_card') return 1
          if (kind === 'model_card') return 2
          return 3
        }
        nonDs.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
        return nonDs[0] ?? null
      }

      const evals: EvalObservation[] = []
      const seenEvalIds = new Set<string>()

      for (const item of curatedEvals) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const model = modelsById.get(item.modelId)
        if (!model) {
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }
        const sourceId = pickPrimarySourceId(model, item.sourceIdOverride)
        if (!sourceId) {
          ctx.prisma.recordExcluded('missing_primary_source', 1)
          continue
        }
        const releaseDate = String(model.release_date ?? '2020-01-01')
        const rawObs = item.observedAt ?? releaseDate
        const observedAt = rawObs.localeCompare(releaseDate) < 0 ? releaseDate : rawObs

        const obsId = sanitizeSlug(
          `eval-paper-${item.modelId.replace('/', '-')}-${item.benchmarkId.replace('bench/', '')}`,
          120
        )
        if (seenEvalIds.has(obsId)) {
          ctx.prisma.recordExcluded('duplicate_observation', 1)
          continue
        }
        seenEvalIds.add(obsId)

        evals.push({
          obs_id: obsId,
          model_id: item.modelId,
          benchmark_id: item.benchmarkId,
          benchmark_version: item.benchmarkVersion,
          score: item.score,
          ci_low: null,
          ci_high: null,
          harness_name: item.harnessName,
          harness_version: 'primary-paper-reported',
          elicitation_mode: item.elicitationMode,
          reasoning_effort: 'none',
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'self_reported',
          observed_at: observedAt,
          source_id: sourceId
        })
        ctx.prisma.recordIncluded(1)
      }

      const computeRecords: TrainingComputeRecord[] = []
      // Curated primary-paper disclosed compute for Tier-1 L4 anchor models omitted from Epoch CSV
      if (enableOpenCardTokenMining && modelsById.has('allenai/olmo-7b') && sourcesById.has('src-arxiv-2402-00838')) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        existingNonSelfTokenModels.add('allenai/olmo-7b')
        computeRecords.push({
          record_id: 'comp-paper-allenai-olmo-7b',
          model_id: 'allenai/olmo-7b',
          training_flops_low: 1.0e23,
          training_flops_mid: 1.03e23,
          training_flops_high: 1.06e23,
          training_tokens_trillions: 2.46,
          hardware_type: 'AMD MI250X / NVIDIA A100',
          chip_count_est: null,
          training_power_mw: null,
          training_cost_usd_est: null,
          algo_efficiency_tags: ['open_science_l4_paper_disclosed', 'dolma_2.46t'],
          energy_joules_per_task_est: null,
          estimation_method: 'disclosed_exact',
          confidence: 'high',
          source_id: 'src-arxiv-2402-00838'
        })
        ctx.prisma.recordIncluded(1)
      }
      if (enableOpenCardTokenMining && modelsById.has('openai/gpt-3-175b') && sourcesById.has('src-arxiv-2005-14165')) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        existingNonSelfTokenModels.add('openai/gpt-3-175b')
        computeRecords.push({
          record_id: 'comp-paper-openai-gpt-3-175b',
          model_id: 'openai/gpt-3-175b',
          training_flops_low: null,
          training_flops_mid: 3.14e23,
          training_flops_high: null,
          training_tokens_trillions: 0.3,
          hardware_type: 'NVIDIA Tesla V100',
          chip_count_est: null,
          training_power_mw: null,
          training_cost_usd_est: null,
          algo_efficiency_tags: ['primary_paper_disclosed_tokens', 'brown_2020_table_2_2'],
          energy_joules_per_task_est: null,
          estimation_method: 'disclosed_exact',
          confidence: 'high',
          source_id: 'src-arxiv-2005-14165'
        })
        ctx.prisma.recordIncluded(1)
      }
      if (enableOpenCardTokenMining) {
        for (const [modelId, model] of Array.from(modelsById.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
          if (!LLM_MODALITIES.has(String(model.modality_class ?? ''))) continue
          if (existingNonSelfTokenModels.has(modelId)) continue

          const sids = Array.isArray(model.primary_source_ids)
            ? model.primary_source_ids.filter((s): s is string => typeof s === 'string')
            : []
          const openCardSrc = sids
            .map((sid) => sourcesById.get(sid))
            .find(
              (s) =>
                s !== undefined &&
                typeof s.local_path === 'string' &&
                s.local_path.startsWith('content/sources/open-cards/')
            )
          if (!openCardSrc || typeof openCardSrc.local_path !== 'string' || typeof openCardSrc.source_id !== 'string') {
            continue
          }
          const absPath = join(ctx.rootDir, openCardSrc.local_path)
          if (!existsSync(absPath)) continue

          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          const md = readFileSync(absPath, 'utf-8')
          const tokensT = extractOpenCardTrainingTokensT(md)
          if (tokensT === null) {
            ctx.prisma.recordExcluded('no_token_disclosure_in_card', 1)
            continue
          }

          computeRecords.push({
            record_id: sanitizeSlug(`comp-hf-card-${modelId.replace('/', '-')}`, 110),
            model_id: modelId,
            training_flops_low: null,
            training_flops_mid: null,
            training_flops_high: null,
            training_tokens_trillions: tokensT,
            hardware_type: null,
            chip_count_est: null,
            training_power_mw: null,
            training_cost_usd_est: null,
            algo_efficiency_tags: ['open_card_disclosed_tokens'],
            energy_joules_per_task_est: null,
            estimation_method: 'disclosed_exact',
            confidence: 'high',
            source_id: openCardSrc.source_id
          })
          ctx.prisma.recordIncluded(1)
        }
      }

      evals.sort((a, b) => a.obs_id.localeCompare(b.obs_id))
      computeRecords.sort((a, b) => a.record_id.localeCompare(b.record_id))

      return {
        databasesQueried: ['paper-evals'],
        searchQueryExact: `Primary-paper verified evals (${evals.length} self_reported observations across Tier-1 classics & domain anchors) + open-card token extraction (${computeRecords.length} disclosed compute records)`,
        tables: {
          ...(evals.length > 0 ? { evals } : {}),
          ...(computeRecords.length > 0 ? { compute: computeRecords } : {})
        }
      }
    }
  }
}

export const paperEvalsAdapter: SyncAdapter = createPaperEvalsAdapter()
