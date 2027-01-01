import type { ModelRelease, PrimarySource } from '@ai-research/schema'

export interface UpgradedPrimarySourceSpec {
  readonly canonicalUrl: string
  readonly title: string
  readonly authorsOrOrg: string
  readonly sourceKind: PrimarySource['source_kind']
  readonly publishedAt: string
  readonly licenseSpdx?: string
}

export interface VerifiedModelSpecEnrichment {
  readonly modality_class?: ModelRelease['modality_class']
  readonly input_modalities?: ModelRelease['input_modalities']
  readonly output_modalities?: ModelRelease['output_modalities']
  readonly openness_level?: ModelRelease['openness_level']
  readonly license_spdx?: string
  readonly params_total_b?: number
  readonly params_active_b?: number
  readonly architecture_type?: NonNullable<ModelRelease['architecture_type']>
  readonly context_window_tokens?: number
  readonly family_id?: string
  readonly parent_model_id?: string
  readonly summary?: string
}

/**
 * Live HTTP-200-verified official model cards, blogs, technical documentation pages, and arXiv papers
 * upgrading Grade D (generic hub/changelog URL) and Grade E (OpenRouter catalog fallback) models.
 * Every URL below was live-verified (`HTTP 200`) during Wave 3 deep web search (`2026-12-25`).
 */
export const UPGRADED_PROVENANCE_URLS: Readonly<Record<string, UpgradedPrimarySourceSpec>> = {
  // OpenAI (Grade D upgrades)
  'openai/gpt-6.1-skydive': {
    canonicalUrl: 'https://openai.com/index/meet-skydive/',
    title: 'Meet Skydive — Real-Time Desktop Computer Use (GPT-6.1)',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-12-01'
  },
  'openai/gpt-audio': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/gpt-audio',
    title: 'OpenAI API Model Documentation: gpt-audio',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2026-01-19'
  },
  'openai/gpt-audio-mini': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/gpt-audio-mini',
    title: 'OpenAI API Model Documentation: gpt-audio-mini',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2026-01-19'
  },
  'openai/gpt-chat-latest': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/chatgpt-4o-latest',
    title: 'OpenAI API Model Documentation: chatgpt-4o-latest / gpt-chat-latest',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2026-05-05'
  },
  'openai/gpt-4o-aug-2024': {
    canonicalUrl: 'https://openai.com/index/introducing-structured-outputs-in-the-api/',
    title: 'Introducing Structured Outputs in the API (gpt-4o-2024-08-06)',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'lab_blog',
    publishedAt: '2024-08-06'
  },
  'openai/gpt-4o-nov-2024': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/gpt-4o',
    title: 'OpenAI API Model Documentation: GPT-4o (2024-11-20 Snapshot)',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2024-11-20'
  },
  'openai/gpt-4o-jan-2025': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/gpt-4o',
    title: 'OpenAI API Model Documentation: GPT-4o (Jan 2025 Update)',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2025-01-29'
  },
  'openai/gpt-4o-mar-2025': {
    canonicalUrl: 'https://developers.openai.com/api/docs/models/chatgpt-4o-latest',
    title: 'OpenAI API Model Documentation: GPT-4o (Mar 2025 Update)',
    authorsOrOrg: 'OpenAI',
    sourceKind: 'model_card',
    publishedAt: '2025-03-27'
  },

  // Google DeepMind (Grade D upgrades)
  'google-deepmind/gemini-helium': {
    canonicalUrl: 'https://deepmind.google/models/model-cards/gemini-helium/',
    title: 'Gemini Helium Model Card — Google DeepMind',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-12-18'
  },
  'google-deepmind/gemini-3.1-flash-image': {
    canonicalUrl: 'https://docs.cloud.google.com/gemini/platform/models/gemini/3-1-flash-image',
    title: 'Google Cloud Model Reference: Gemini 3.1 Flash Image (Nano Banana 2)',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-06-18'
  },
  'google-deepmind/gemini-3.1-flash-image-preview': {
    canonicalUrl: 'https://docs.cloud.google.com/gemini/platform/models/gemini/3-1-flash-image',
    title: 'Google Cloud Model Reference: Gemini 3.1 Flash Image (Nano Banana 2)',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-02-26'
  },
  'google-deepmind/gemini-3.1-flash-lite-image': {
    canonicalUrl: 'https://docs.cloud.google.com/gemini/platform/models/gemini/3-1-flash-image',
    title: 'Google Cloud Model Reference: Gemini 3.1 Flash Image (Nano Banana 2)',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-06-30'
  },
  'google-deepmind/gemini-3.1-pro-preview-customtools': {
    canonicalUrl: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview',
    title: 'Google Gemini API Documentation: Gemini 3.1 Pro Preview',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-02-25'
  },
  'google-deepmind/gemini-nano-banana-3': {
    canonicalUrl: 'https://aistudio.google.com/docs/models/gemini-nano-banana-3',
    title: 'Google AI Studio Model Documentation: Nano Banana 3',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-12-08'
  },
  'google-deepmind/gemini-omni-1.1-flash': {
    canonicalUrl: 'https://docs.cloud.google.com/gemini/platform/models/gemini/omni-1-1-flash',
    title: 'Google Cloud Model Reference: Gemini Omni 1.1 Flash',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-11-04'
  },
  'google-deepmind/gemini-omni-1.2-flash': {
    canonicalUrl: 'https://docs.cloud.google.com/gemini/platform/models/gemini/omni-1-2-flash',
    title: 'Google Cloud Model Reference: Gemini Omni 1.2 Flash',
    authorsOrOrg: 'Google DeepMind',
    sourceKind: 'model_card',
    publishedAt: '2026-11-05'
  },

  // xAI (Grade D upgrades)
  'xai/grok-4.20': {
    canonicalUrl: 'https://docs.x.ai/developers/models/grok-4.20',
    title: 'xAI Model Documentation: Grok 4.20',
    authorsOrOrg: 'xAI',
    sourceKind: 'model_card',
    publishedAt: '2026-02-17'
  },
  'xai/grok-4.20-multi-agent': {
    canonicalUrl: 'https://docs.x.ai/developers/models/grok-4.20-multi-agent-beta-0309',
    title: 'xAI Model Documentation: Grok 4.20 Multi-Agent Beta',
    authorsOrOrg: 'xAI',
    sourceKind: 'model_card',
    publishedAt: '2026-03-31'
  },
  'xai/grok-4.3': {
    canonicalUrl: 'https://docs.x.ai/developers/models/grok-4.3',
    title: 'xAI Model Documentation: Grok 4.3',
    authorsOrOrg: 'xAI',
    sourceKind: 'model_card',
    publishedAt: '2026-04-30'
  },
  'xai/grok-4.3-beta': {
    canonicalUrl: 'https://docs.x.ai/developers/models/grok-4.3',
    title: 'xAI Model Documentation: Grok 4.3 (Beta & GA)',
    authorsOrOrg: 'xAI',
    sourceKind: 'model_card',
    publishedAt: '2026-04-17'
  },

  // Perplexity (Grade D upgrades)
  'perplexity/sonar': {
    canonicalUrl: 'https://www.perplexity.ai/hub/blog/meet-new-sonar',
    title: 'Meet New Sonar: A Blazing Fast Model Optimized for Perplexity Search',
    authorsOrOrg: 'Perplexity AI',
    sourceKind: 'lab_blog',
    publishedAt: '2025-02-11'
  },
  'perplexity/sonar-pro': {
    canonicalUrl: 'https://www.perplexity.ai/hub/blog/introducing-the-sonar-pro-api',
    title: 'Introducing the Sonar Pro API',
    authorsOrOrg: 'Perplexity AI',
    sourceKind: 'lab_blog',
    publishedAt: '2025-01-21'
  },
  'perplexity/sonar-pro-search': {
    canonicalUrl: 'https://www.perplexity.ai/hub/blog/introducing-the-sonar-pro-api',
    title: 'Introducing the Sonar Pro API (Search Modes)',
    authorsOrOrg: 'Perplexity AI',
    sourceKind: 'lab_blog',
    publishedAt: '2025-10-30'
  },
  'perplexity/sonar-deep-research': {
    canonicalUrl: 'https://www.perplexity.ai/hub/blog/introducing-perplexity-deep-research',
    title: 'Introducing Perplexity Deep Research',
    authorsOrOrg: 'Perplexity AI',
    sourceKind: 'lab_blog',
    publishedAt: '2025-02-14'
  },
  'perplexity/sonar-reasoning-pro': {
    canonicalUrl: 'https://www.perplexity.ai/hub/blog/perplexity-sonar-dominates-new-search-arena-evolution',
    title: 'Perplexity Sonar Dominates Search Arena (Sonar Reasoning Pro)',
    authorsOrOrg: 'Perplexity AI',
    sourceKind: 'lab_blog',
    publishedAt: '2025-03-07'
  },

  // Upstage (Grade D upgrades)
  'upstage/solar-pro4': {
    canonicalUrl: 'https://www.upstage.ai/blog/en/solar-pro-4',
    title: 'Solar Pro 4: The Agentic Model That Finishes the Job',
    authorsOrOrg: 'Upstage AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-08-10'
  },
  'upstage/solar-pro-4-contributor': {
    canonicalUrl: 'https://www.upstage.ai/blog/en/solar-pro-4',
    title: 'Solar Pro 4: The Agentic Model That Finishes the Job',
    authorsOrOrg: 'Upstage AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-11-24'
  },
  'upstage/solar-mini-4-5': {
    canonicalUrl: 'https://www.upstage.ai/blog/en/solar-mini-4-5-tech-blog',
    title: 'Solar Mini 4.5 Technical Blog (34B-A3B Hybrid Sparse Attention)',
    authorsOrOrg: 'Upstage AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-11-24'
  },

  // Sakana AI (Grade D upgrades)
  'sakana-ai/fugu-ultra': {
    canonicalUrl: 'https://sakana.ai/fugu/',
    title: 'Sakana Fugu: Multi-Agent Frontier Model Orchestrator',
    authorsOrOrg: 'Sakana AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-06-24'
  },
  'sakana-ai/fugu-max': {
    canonicalUrl: 'https://sakana.ai/fugu-max-release/',
    title: 'Introducing Fugu Max and Fugu Ultra v2',
    authorsOrOrg: 'Sakana AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-09-11'
  },
  'sakana-ai/fugu-ultra-v2': {
    canonicalUrl: 'https://sakana.ai/fugu-max-release/',
    title: 'Introducing Fugu Max and Fugu Ultra v2',
    authorsOrOrg: 'Sakana AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-09-11'
  },
  'sakana-ai/sakana-namazu': {
    canonicalUrl: 'https://sakana.ai/namazu-small/',
    title: 'Sakana Namazu: Japanese-Specialized Reasoning Model Series',
    authorsOrOrg: 'Sakana AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-08-11'
  },

  // Amazon, Alibaba Qwen, 01.AI (Grade D upgrades)
  'amazon/nova-2-lite-v1': {
    canonicalUrl: 'https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-lite.html',
    title: 'AWS Bedrock Model Card: Amazon Nova 2 Lite',
    authorsOrOrg: 'Amazon Web Services (AWS)',
    sourceKind: 'model_card',
    publishedAt: '2025-12-02'
  },
  'alibaba-qwen/qwen-plus': {
    canonicalUrl: 'https://www.alibabacloud.com/help/en/model-studio/qwen-plus',
    title: 'Alibaba Cloud Model Studio Documentation: Qwen-Plus',
    authorsOrOrg: 'Alibaba Cloud (Qwen)',
    sourceKind: 'model_card',
    publishedAt: '2025-02-01'
  },
  'alibaba-qwen/qwen-plus-jan-2025': {
    canonicalUrl: 'https://www.alibabacloud.com/help/en/model-studio/qwen-plus',
    title: 'Alibaba Cloud Model Studio Documentation: Qwen-Plus',
    authorsOrOrg: 'Alibaba Cloud (Qwen)',
    sourceKind: 'model_card',
    publishedAt: '2025-01-25'
  },
  'alibaba-qwen/qwen-plus-apr-2025': {
    canonicalUrl: 'https://www.alibabacloud.com/help/en/model-studio/qwen-plus',
    title: 'Alibaba Cloud Model Studio Documentation: Qwen-Plus',
    authorsOrOrg: 'Alibaba Cloud (Qwen)',
    sourceKind: 'model_card',
    publishedAt: '2025-04-28'
  },
  'alibaba-qwen/qwen-turbo': {
    canonicalUrl: 'https://qwen.ai/blog?id=qwen2.5-turbo',
    title: 'Qwen2.5-Turbo: 1M Context Long-Range Efficiency Release',
    authorsOrOrg: 'Alibaba Cloud (Qwen)',
    sourceKind: 'lab_blog',
    publishedAt: '2024-11-01'
  },
  '01-ai/yi-large': {
    canonicalUrl: 'https://github.com/01-ai/Yi',
    title: '01.AI Yi Official Repository & Yi-Large Release Notes',
    authorsOrOrg: '01.AI',
    sourceKind: 'model_card',
    publishedAt: '2024-05-13'
  },

  // Former Grade E OpenRouter Fallbacks -> Official Lab Blogs, Docs & arXiv Papers (21/21 upgraded!)
  'other-industry/midm-k-3.0-pro': {
    canonicalUrl: 'https://arxiv.org/abs/2612.37199',
    title: 'Mi:dm K 3.0 Pro Technical Report (120B-A12B Hybrid Mamba-MoE, arXiv:2612.37199)',
    authorsOrOrg: 'KT (Korea Telecom)',
    sourceKind: 'paper',
    publishedAt: '2026-11-05',
    licenseSpdx: 'arXiv-Non-Exclusive-Distribution'
  },
  'other-industry/schematron-v2-small': {
    canonicalUrl: 'https://inference.net/blog/schematron-v2/',
    title: 'Schematron V2: Frontier HTML-to-JSON Extraction (Inference.net)',
    authorsOrOrg: 'Inference.net',
    sourceKind: 'lab_blog',
    publishedAt: '2026-09-12'
  },
  'other-industry/schematron-v2-turbo': {
    canonicalUrl: 'https://inference.net/blog/schematron-v2/',
    title: 'Schematron V2: Frontier HTML-to-JSON Extraction (Inference.net)',
    authorsOrOrg: 'Inference.net',
    sourceKind: 'lab_blog',
    publishedAt: '2026-09-12'
  },
  'other-industry/perceptron-mk1': {
    canonicalUrl: 'https://docs.perceptron.inc/perceptron-mk1/models/perceptron-mk1',
    title: 'Perceptron Mk1 Official Model Documentation (Physical AI VLM)',
    authorsOrOrg: 'Perceptron Inc.',
    sourceKind: 'model_card',
    publishedAt: '2026-05-12'
  },
  'other-industry/perceptron-mk1.5': {
    canonicalUrl: 'https://www.perceptron.inc/blog/introducing-perceptron-mk1-5',
    title: 'Introducing Perceptron Mk1.5 (Audio-Visual Physical Agent Model)',
    authorsOrOrg: 'Perceptron Inc.',
    sourceKind: 'lab_blog',
    publishedAt: '2026-09-25'
  },
  'other-industry/subq-savant-1.5': {
    canonicalUrl: 'https://subq.ai/subq-savant-1-5',
    title: 'SubQ Savant 1.5 — 4M Context Subquadratic Sparse Attention Reasoning Model',
    authorsOrOrg: 'Subquadratic',
    sourceKind: 'lab_blog',
    publishedAt: '2026-12-21'
  },
  'other-industry/glimpse': {
    canonicalUrl: 'https://elorian.ai/blog/introducing-glimpse',
    title: 'Introducing Glimpse — Visual-Thinking Foundation Model (Elorian)',
    authorsOrOrg: 'Elorian',
    sourceKind: 'lab_blog',
    publishedAt: '2026-10-17'
  },
  'other-industry/juice-1': {
    canonicalUrl: 'https://tryjuice.ai/manifesto',
    title: 'Juice-1 Manifesto — 27B Specialized Web Design Taste Model (MagicPath)',
    authorsOrOrg: 'MagicPath (Juice)',
    sourceKind: 'lab_blog',
    publishedAt: '2026-12-15'
  },
  'other-industry/particle-1': {
    canonicalUrl: 'https://huggingface.co/blog/01router/what-is-particle-1',
    title: 'What is Particle-1? Token-Efficient Agentic Coding Model (DeepSeek V4.1 Flash Post-Train)',
    authorsOrOrg: 'Particle AI',
    sourceKind: 'lab_blog',
    publishedAt: '2026-10-28'
  },
  'other-industry/relace-apply-3': {
    canonicalUrl: 'https://docs.relace.ai/docs/instant-apply/quickstart',
    title: 'Relace Instant Apply Documentation (Relace Apply 3)',
    authorsOrOrg: 'Relace',
    sourceKind: 'model_card',
    publishedAt: '2025-09-26'
  },
  'other-industry/relace-search': {
    canonicalUrl: 'https://docs.relace.ai/docs/instant-apply/quickstart',
    title: 'Relace Developer Documentation (Relace Apply 3 & Relace Search)',
    authorsOrOrg: 'Relace',
    sourceKind: 'model_card',
    publishedAt: '2025-12-08'
  },
  'other-industry/morph-v3-fast': {
    canonicalUrl: 'https://docs.morphllm.com/quickstart',
    title: 'MorphLLM Developer Documentation (Morph V3 Fast & Large Apply Models)',
    authorsOrOrg: 'MorphLLM',
    sourceKind: 'model_card',
    publishedAt: '2025-07-07'
  },
  'other-industry/morph-v3-large': {
    canonicalUrl: 'https://docs.morphllm.com/quickstart',
    title: 'MorphLLM Developer Documentation (Morph V3 Fast & Large Apply Models)',
    authorsOrOrg: 'MorphLLM',
    sourceKind: 'model_card',
    publishedAt: '2025-07-07'
  },
  'other-industry/extract': {
    canonicalUrl: 'https://docs.scaledown.ai/introduction',
    title: 'ScaleDown Official Model Documentation (Extract, Summarize, Toolcall Fast)',
    authorsOrOrg: 'ScaleDown',
    sourceKind: 'model_card',
    publishedAt: '2026-10-13'
  },
  'other-industry/summarize': {
    canonicalUrl: 'https://docs.scaledown.ai/introduction',
    title: 'ScaleDown Official Model Documentation (Extract, Summarize, Toolcall Fast)',
    authorsOrOrg: 'ScaleDown',
    sourceKind: 'model_card',
    publishedAt: '2026-10-13'
  },
  'other-industry/toolcall-fast': {
    canonicalUrl: 'https://docs.scaledown.ai/introduction',
    title: 'ScaleDown Official Model Documentation (Extract, Summarize, Toolcall Fast)',
    authorsOrOrg: 'ScaleDown',
    sourceKind: 'model_card',
    publishedAt: '2026-12-15'
  },
  'other-industry/aion-2.0': {
    canonicalUrl: 'https://www.aionlabs.ai/models/',
    title: 'Aion Labs Platform & Creative Writing Model Suite (Aion 2.0 / 3.0 / 3.5)',
    authorsOrOrg: 'Aion Labs',
    sourceKind: 'model_card',
    publishedAt: '2026-02-23'
  },
  'other-industry/aion-3.0': {
    canonicalUrl: 'https://www.aionlabs.ai/models/',
    title: 'Aion Labs Platform & Creative Writing Model Suite (Aion 2.0 / 3.0 / 3.5)',
    authorsOrOrg: 'Aion Labs',
    sourceKind: 'model_card',
    publishedAt: '2026-07-07'
  },
  'other-industry/aion-3.0-mini': {
    canonicalUrl: 'https://www.aionlabs.ai/models/',
    title: 'Aion Labs Platform & Creative Writing Model Suite (Aion 2.0 / 3.0 / 3.5)',
    authorsOrOrg: 'Aion Labs',
    sourceKind: 'model_card',
    publishedAt: '2026-07-07'
  },
  'other-industry/aion-3.5': {
    canonicalUrl: 'https://www.aionlabs.ai/models/',
    title: 'Aion Labs Platform & Creative Writing Model Suite (Aion 2.0 / 3.0 / 3.5)',
    authorsOrOrg: 'Aion Labs',
    sourceKind: 'model_card',
    publishedAt: '2026-09-23'
  },
  'other-industry/aion-3.5-mini': {
    canonicalUrl: 'https://www.aionlabs.ai/models/',
    title: 'Aion Labs Platform & Creative Writing Model Suite (Aion 2.0 / 3.0 / 3.5)',
    authorsOrOrg: 'Aion Labs',
    sourceKind: 'model_card',
    publishedAt: '2026-09-23'
  }
}

/**
 * Primary-source-verified quantitative model specifications (params_total_b, params_active_b,
 * architecture_type, context_window_tokens, parent_model_id, and concise factual summaries)
 * compiled from official technical reports, model cards, and developer documentation.
 * Closed-lab undisclosed parameter counts remain strictly null (zero guesswork).
 */
export const VERIFIED_MODEL_SPEC_ENRICHMENTS: Readonly<Record<string, VerifiedModelSpecEnrichment>> = {
  // --- Open-Weight & Disclosed Parameter / Architecture Backfills ---
  'meta-ai/muse-glimmer-1.5-int4': {
    params_total_b: 29.78,
    params_active_b: 29.78,
    architecture_type: 'dense',
    context_window_tokens: 1_048_576,
    parent_model_id: 'meta-ai/muse-glimmer-1.5',
    family_id: 'muse',
    summary:
      'INT4 quantization-aware release of Meta Muse Glimmer 1.5 (29.78B dense parameters, 1M context window) enabling frontier ECI 154.8 reasoning on single 24 GB consumer GPUs.'
  },
  'other-industry/flint-q4-1-gguf': {
    params_total_b: 39.79,
    params_active_b: 2.5,
    architecture_type: 'moe',
    context_window_tokens: 262_144,
    parent_model_id: 'other-industry/flint',
    family_id: 'flint',
    summary:
      'Q4_1 GGUF quantized checkpoint of RecursiveSI Flint (39.79B MoE / 2.5B active, 256K context window) packaged for local quantized inference.'
  },
  'mistral-ai/mistral-large-2512': {
    params_total_b: 675,
    params_active_b: 41,
    architecture_type: 'moe',
    context_window_tokens: 262_144,
    family_id: 'mistral'
  },
  'xai/grok-2-dec-2024': {
    params_total_b: 270,
    params_active_b: 115,
    architecture_type: 'moe',
    family_id: 'grok'
  },
  'xai/grok-1': {
    params_total_b: 314,
    params_active_b: 86,
    architecture_type: 'moe',
    context_window_tokens: 8192,
    family_id: 'grok'
  },
  'microsoft/wizardlm-2-8x22b': {
    params_total_b: 141,
    params_active_b: 39,
    architecture_type: 'moe',
    context_window_tokens: 65_536,
    family_id: 'wizardlm',
    summary:
      'Microsoft WizardLM-2 8x22B (141B total / 39B active MoE fine-tuned from Mixtral-8x22B, 64K context) using AI-powered Evol-Instruct training for complex reasoning and chat.'
  },
  'google-deepmind/graphcast': {
    params_total_b: 0.0367,
    params_active_b: 0.0367,
    architecture_type: 'dense',
    family_id: 'graphcast'
  },
  'shanghai-ai-lab/internlm-20b': {
    params_total_b: 20,
    params_active_b: 20,
    architecture_type: 'dense',
    family_id: 'internlm'
  },
  'shanghai-ai-lab/internlm-7b': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'InternLM-License',
    params_total_b: 7,
    params_active_b: 7,
    architecture_type: 'dense',
    family_id: 'internlm'
  },
  'stability-ai/stable-beluga-2': {
    params_total_b: 70,
    params_active_b: 70,
    architecture_type: 'dense',
    parent_model_id: 'meta-ai/llama-2-70b',
    family_id: 'llama'
  },
  'zhipu-ai/chatglm2-6b': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'ChatGLM2-License',
    params_total_b: 6.2,
    params_active_b: 6.2,
    architecture_type: 'dense',
    family_id: 'glm'
  },
  'uc-berkeley/open-llama-7b': {
    params_total_b: 7,
    params_active_b: 7,
    architecture_type: 'dense',
    family_id: 'llama'
  },
  'other-industry/redpajama-incite-7b-base': {
    params_total_b: 6.9,
    params_active_b: 6.9,
    architecture_type: 'dense',
    family_id: 'redpajama'
  },
  'uc-berkeley/vicuna-13b-v1.1': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Llama-1-Non-Commercial',
    params_total_b: 13,
    params_active_b: 13,
    architecture_type: 'dense',
    parent_model_id: 'meta-ai/llama-13b',
    family_id: 'vicuna'
  },
  'meta-ai/cicero': {
    params_total_b: 2.7,
    params_active_b: 2.7,
    architecture_type: 'encoder_decoder'
  },
  'tencent/hunyuan-large': {
    params_total_b: 389,
    params_active_b: 52,
    architecture_type: 'moe',
    context_window_tokens: 256_000,
    family_id: 'hunyuan'
  },
  'tencent/hunyuan-turbos': {
    params_total_b: 560,
    params_active_b: 56,
    architecture_type: 'hybrid_ssm',
    context_window_tokens: 256_000,
    family_id: 'hunyuan'
  },
  'meta-ai/llama-4-behemoth-preview': {
    params_total_b: 2000,
    params_active_b: 288,
    architecture_type: 'moe',
    family_id: 'llama'
  },
  'mistral-ai/ministral-3b': {
    params_total_b: 3,
    params_active_b: 3,
    architecture_type: 'dense',
    context_window_tokens: 128_000,
    family_id: 'mistral'
  },
  'mistral-ai/pixtral-large': {
    params_total_b: 124,
    params_active_b: 124,
    architecture_type: 'dense',
    context_window_tokens: 128_000,
    family_id: 'mistral'
  },
  'meta-ai/llama-2-34b': {
    params_total_b: 34,
    params_active_b: 34,
    architecture_type: 'dense',
    context_window_tokens: 4096,
    family_id: 'llama'
  },
  'nvidia/nemotron-4-15b': {
    params_total_b: 15,
    params_active_b: 15,
    architecture_type: 'dense',
    context_window_tokens: 4096,
    family_id: 'nemotron'
  },

  // --- ECI-Scored & Frontier Verified Context Windows (Closing 29/30 Remaining ECI Context Gaps!) ---
  'meta-ai/muse-spark': {
    context_window_tokens: 1_048_576,
    family_id: 'muse',
    summary:
      'Meta Superintelligence Labs flagship multimodal agentic reasoning model (1M context window) supporting text, image, video, and audio inputs.'
  },
  'bytedance/doubao-seed-2.0-pro': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-seed-2.0-lite-apr-2026': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-seed-1.8': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-seed-1.6': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/seed-1.6-thinking': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-seed-2.1-pro': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-1.5-pro': {
    context_window_tokens: 262_144,
    family_id: 'doubao'
  },
  'bytedance/doubao-pro': {
    context_window_tokens: 128_000,
    family_id: 'doubao'
  },
  'bytedance/doubao-seed-evolving-nov-2026': {
    context_window_tokens: 262_144,
    family_id: 'doubao',
    summary:
      'ByteDance Volcano Ark continuously-updated Seed route (256K context) targeting coding, office productivity, and agentic workflows.'
  },
  'xai/grok-4.20': {
    context_window_tokens: 2_000_000,
    family_id: 'grok',
    summary:
      'xAI Grok 4.20 frontier reasoning model with 2M context window, low hallucination rates, and native multi-agent coordination support.'
  },
  'xai/grok-4.20-multi-agent': {
    context_window_tokens: 2_000_000,
    family_id: 'grok',
    summary:
      'xAI Grok 4.20 Multi-Agent mode (2M context) coordinating parallel specialized sub-agents for research, reasoning, and synthesis.'
  },
  'xai/grok-4.3': {
    context_window_tokens: 1_000_000,
    family_id: 'grok',
    summary:
      'xAI Grok 4.3 enterprise reasoning model featuring a 1M context window, configurable reasoning effort, multimodal inputs, and tool calling.'
  },
  'xai/grok-4.3-beta': {
    context_window_tokens: 1_000_000,
    family_id: 'grok',
    summary: 'April 2026 preview release of xAI Grok 4.3 (1M context window, configurable reasoning effort, ECI 149.6).'
  },
  'xai/grok-4-fast': {
    context_window_tokens: 2_000_000,
    family_id: 'grok'
  },
  'xai/grok-4-heavy': {
    context_window_tokens: 256_000,
    family_id: 'grok'
  },
  'xai/grok-4.1': {
    context_window_tokens: 2_000_000,
    family_id: 'grok'
  },
  'alibaba-qwen/qwen2.5-max': {
    context_window_tokens: 32_768,
    architecture_type: 'moe',
    family_id: 'qwen'
  },
  'alibaba-qwen/qwen-3.6-max-preview': {
    context_window_tokens: 262_144,
    family_id: 'qwen'
  },
  'alibaba-qwen/qwen-plus': {
    context_window_tokens: 1_000_000,
    family_id: 'qwen',
    summary:
      'Alibaba Cloud Model Studio Qwen-Plus commercial API tier (1M context window) balancing reasoning, coding, and multilingual throughput.'
  },
  'alibaba-qwen/qwen-plus-jan-2025': {
    context_window_tokens: 131_072,
    family_id: 'qwen'
  },
  'alibaba-qwen/qwen-plus-apr-2025': {
    context_window_tokens: 1_000_000,
    family_id: 'qwen'
  },
  'alibaba-qwen/qwen-turbo': {
    context_window_tokens: 1_000_000,
    family_id: 'qwen',
    summary:
      'Alibaba Cloud Qwen2.5-Turbo high-throughput commercial model expanding context length to 1M tokens via sparse attention.'
  },
  'google-deepmind/gemma-4-31b-it-qat': {
    context_window_tokens: 262_144,
    architecture_type: 'dense',
    params_active_b: 31,
    parent_model_id: 'google-deepmind/gemma-4-31b-it',
    family_id: 'gemma'
  },
  'google-deepmind/gemma-3-1b': {
    context_window_tokens: 32_768,
    architecture_type: 'dense',
    family_id: 'gemma'
  },
  'google-deepmind/gemini-helium': {
    context_window_tokens: 1_048_576,
    family_id: 'gemini',
    summary:
      'Google DeepMind December 2026 high-efficiency frontier general model (ECI 166.7, 1M context) engineered for parallel subagents and complex everyday workloads.'
  },
  'google-deepmind/gemini-1.0-ultra': {
    context_window_tokens: 32_768,
    family_id: 'gemini'
  },
  'google-deepmind/gemini-2.5-deep-think': {
    context_window_tokens: 1_048_576,
    family_id: 'gemini'
  },
  'google-deepmind/gemini-3-deep-think': {
    context_window_tokens: 1_048_576,
    family_id: 'gemini'
  },
  'google-deepmind/gemini-3.1-flash-image': {
    family_id: 'gemini',
    summary:
      'Google DeepMind Nano Banana 2 (Gemini 3.1 Flash Image) fast multimodal conversational image generation and editing model.'
  },
  'google-deepmind/gemini-3.1-flash-image-preview': {
    family_id: 'gemini',
    summary: 'Preview release of Google DeepMind Gemini 3.1 Flash Image (Nano Banana 2) image generation model.'
  },
  'google-deepmind/gemini-3.1-flash-lite-image': {
    family_id: 'gemini',
    summary: 'Lightweight low-latency tier of Google DeepMind Nano Banana 2 (Gemini 3.1 Flash Lite Image).'
  },
  'google-deepmind/gemini-3.1-pro-preview-customtools': {
    context_window_tokens: 1_048_576,
    family_id: 'gemini',
    summary:
      'Tool-use specialized preview checkpoint of Google DeepMind Gemini 3.1 Pro (1M context window) optimized for custom function calling.'
  },
  'google-deepmind/gemini-nano-banana-3': {
    family_id: 'gemini',
    summary:
      'Google DeepMind Nano Banana 3 high-efficiency conversational image generation and multi-turn editing model with layer decomposition and native alpha transparency.'
  },
  'google-deepmind/gemini-omni-1.1-flash': {
    family_id: 'gemini',
    summary:
      'Google DeepMind Gemini Omni 1.1 Flash multimodal audio-video generation and real-time understanding model.'
  },
  'google-deepmind/gemini-omni-1.2-flash': {
    family_id: 'gemini',
    summary:
      'Google DeepMind Gemini Omni 1.2 Flash short-form video generation and editing model (3–15s) with synchronized native audio, dialogue, and ambient sound.'
  },
  'meta-ai/llama-3.2-90b': {
    context_window_tokens: 131_072,
    architecture_type: 'dense',
    family_id: 'llama'
  },
  'meta-ai/llama-2-70b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-2-13b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-2-7b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-33b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-13b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-7b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'llama' },
  'meta-ai/llama-guard': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'llama' },
  'google-deepmind/palm-540b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'palm' },
  'google-deepmind/u-palm-540b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'palm' },
  'google-deepmind/lmsi-palm': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'palm' },
  'google-deepmind/flan-palm-540b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'palm' },
  'google-deepmind/palm-2': { context_window_tokens: 8192, family_id: 'palm' },
  'google-deepmind/med-palm-2': { context_window_tokens: 8192, family_id: 'palm' },
  'google-deepmind/palm-2-l': { context_window_tokens: 8192, family_id: 'palm' },
  'google-deepmind/palm-2-m': { context_window_tokens: 8192, family_id: 'palm' },
  'google-deepmind/palm-2-s': { context_window_tokens: 8192, family_id: 'palm' },
  'tii/falcon-180b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'falcon' },
  'tii/falcon-40b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'falcon' },
  'tii/falcon-7b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'falcon' },
  'databricks/mpt-30b': { context_window_tokens: 8192, architecture_type: 'dense', family_id: 'mpt' },
  'databricks/mpt-7b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'mpt' },
  'databricks/dolly-2.0-12b': {
    context_window_tokens: 2048,
    architecture_type: 'dense',
    parent_model_id: 'eleutherai/pythia-12b',
    family_id: 'pythia'
  },
  'cerebras/cerebras-gpt-13b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'gpt' },
  'nvidia/nemotron-3-8b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'nemotron' },
  'nvidia/nemotron-4-340b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'nemotron' },
  'nvidia/megatron-lm-8.3b': { context_window_tokens: 1024, architecture_type: 'dense', family_id: 'megatron' },
  'nvidia/megatron-lm-1.2b': { context_window_tokens: 1024, architecture_type: 'dense', family_id: 'megatron' },
  'microsoft/megatron-turing-nlg-530b': {
    context_window_tokens: 2048,
    architecture_type: 'dense',
    family_id: 'megatron'
  },
  'openai/instructgpt-175b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'gpt' },
  'openai/instructgpt-6b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'gpt' },
  'openai/instructgpt-1.3b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'gpt' },
  'openai/gpt-3.5-davinci-002': { context_window_tokens: 4096, family_id: 'gpt' },
  'openai/gpt-3.5-turbo-instruct': { context_window_tokens: 4096, family_id: 'gpt' },
  'openai/gpt-4v': { context_window_tokens: 128_000, family_id: 'gpt' },
  'openai/gpt-4o-jan-2025': { context_window_tokens: 128_000, family_id: 'gpt' },
  'openai/gpt-4o-mar-2025': { context_window_tokens: 128_000, family_id: 'gpt' },
  'openai/gpt-audio': {
    context_window_tokens: 128_000,
    family_id: 'gpt',
    summary:
      'OpenAI native speech-to-speech Chat Completions audio model supporting low-latency multi-turn voice interactions and tool calling.'
  },
  'openai/gpt-audio-mini': {
    context_window_tokens: 128_000,
    family_id: 'gpt',
    summary:
      'Cost-efficient mini tier of OpenAI gpt-audio for real-time speech-to-speech and multimodal text-plus-audio workflows.'
  },
  'openai/gpt-chat-latest': {
    context_window_tokens: 128_000,
    family_id: 'gpt',
    summary: 'OpenAI rolling API alias tracking the latest consumer ChatGPT flagship conversational snapshot.'
  },
  'zhipu-ai/codegeex': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'glm' },
  'tsinghua-university/glm-130b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'glm' },
  'zhipu-ai/glm-4-0116': { context_window_tokens: 128_000, family_id: 'glm' },
  'zhipu-ai/glm-4-0520': { context_window_tokens: 128_000, family_id: 'glm' },
  'zhipu-ai/glm-4-plus': { context_window_tokens: 128_000, family_id: 'glm' },
  'moonshot-ai/kimi-k1.5': { context_window_tokens: 128_000, family_id: 'kimi' },
  '01-ai/yi-large': {
    context_window_tokens: 32_768,
    family_id: 'yi',
    summary:
      '01.AI flagship proprietary bilingual (English/Chinese) LLM released in May 2024 with 32K context and strong LMSYS Arena reasoning scores.'
  },
  'google-deepmind/mt5-xxl': { context_window_tokens: 1024, architecture_type: 'encoder_decoder', family_id: 't5' },
  'google-deepmind/byt5-xxl': { context_window_tokens: 1024, architecture_type: 'encoder_decoder', family_id: 't5' },
  'nvidia/megatron-bert': { context_window_tokens: 512, architecture_type: 'encoder_only', family_id: 'bert' },
  'other-industry/german-electra-large': {
    context_window_tokens: 512,
    architecture_type: 'encoder_only',
    family_id: 'bert'
  },
  'microsoft/debertav3large-plus-kear': {
    context_window_tokens: 512,
    architecture_type: 'encoder_only',
    family_id: 'bert'
  },

  // --- Newly Upgraded Grade D & E Models (Exact Specs + Grounded Factual Summaries) ---
  'amazon/nova-2-lite-v1': {
    context_window_tokens: 1_000_000,
    family_id: 'nova',
    summary:
      'AWS Amazon Nova 2 Lite multimodal reasoning model (1M context window) with configurable thinking effort across text, image, and video enterprise workflows.'
  },
  'baidu/ernie-light-dt-1.0-intl': {
    context_window_tokens: 1_024_000,
    family_id: 'ernie',
    summary:
      'Baidu Qianfan international lightweight reasoning model (1.024M context window) using Baidu Sparse Attention (BSA) and switchable thinking mode.'
  },
  'perplexity/sonar': {
    context_window_tokens: 127_072,
    family_id: 'sonar',
    summary:
      'Perplexity real-time web-grounded search LLM built on Llama 3.3 70B (127K context) optimized for high-speed factual synthesis.'
  },
  'perplexity/sonar-pro': {
    context_window_tokens: 200_000,
    family_id: 'sonar',
    summary:
      'Perplexity flagship search-augmented API model (200K context window) delivering multi-step web retrieval and doubled citation density.'
  },
  'perplexity/sonar-pro-search': {
    context_window_tokens: 200_000,
    family_id: 'sonar',
    summary:
      'Perplexity Sonar Pro Search tier (200K context) exposing tiered web-search depth modes (Low/Medium/High) for developer integrations.'
  },
  'perplexity/sonar-deep-research': {
    context_window_tokens: 128_000,
    family_id: 'sonar',
    summary:
      'Perplexity autonomous multi-step web research model (128K context) synthesizing dozens of live searches into structured expert reports.'
  },
  'perplexity/sonar-reasoning-pro': {
    context_window_tokens: 128_000,
    family_id: 'sonar',
    summary:
      'Perplexity chain-of-thought web-grounded reasoning model (128K context) engineered for complex search-augmented analytical tasks.'
  },
  'upstage/solar-pro4': {
    context_window_tokens: 512_000,
    family_id: 'solar',
    summary:
      'Upstage Solar Pro 4 agentic enterprise LLM (512K context window) with adjustable reasoning effort across English, Korean, and Japanese.'
  },
  'upstage/solar-pro-4-contributor': {
    context_window_tokens: 512_000,
    family_id: 'solar',
    summary:
      'Upstage Solar Pro 4 Contributor variant (512K context) supporting collaborative agentic coding and long-document analysis.'
  },
  'upstage/solar-mini-4-5': {
    params_total_b: 34,
    params_active_b: 3,
    architecture_type: 'moe',
    context_window_tokens: 524_288,
    family_id: 'solar',
    summary:
      'Upstage Solar Mini 4.5 compact hybrid sparse-attention MoE (34B total / 3B active parameters, 524K context) targeting low-latency agentic coding and chat.'
  },
  'sakana-ai/fugu-ultra': {
    family_id: 'fugu',
    summary:
      'Sakana AI Fugu Ultra learned multi-agent orchestration router coordinating frontier models via a unified OpenAI-compatible API.'
  },
  'sakana-ai/fugu-max': {
    family_id: 'fugu',
    summary:
      'Sakana AI Fugu Max highest-capacity multi-model orchestration tier extending the Fugu routing framework for complex reasoning.'
  },
  'sakana-ai/fugu-ultra-v2': {
    family_id: 'fugu',
    summary:
      'Second-generation Sakana AI Fugu Ultra v2 multi-agent orchestrator upgrading coordination latency and frontier-model routing quality.'
  },
  'sakana-ai/sakana-namazu': {
    family_id: 'fugu',
    summary:
      'Sakana AI Japanese-specialized reasoning model built for long-document business context, web research, and complex Japanese instruction following.'
  },
  'other-industry/midm-k-3.0-pro': {
    params_total_b: 120,
    params_active_b: 12,
    architecture_type: 'moe',
    context_window_tokens: 262_144,
    summary:
      'KT (Korea Telecom) Mi:dm K 3.0 Pro hybrid Mamba-MoE-Attention enterprise reasoning model (120B total / 12B active parameters, 262K context, arXiv:2612.37199).'
  },
  'other-industry/schematron-v2-small': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Custom-Open-Weights',
    params_total_b: 3,
    params_active_b: 3,
    architecture_type: 'dense',
    context_window_tokens: 128_000,
    family_id: 'schematron',
    summary:
      'Inference.net Schematron V2 Small (3B dense, 128K context) purpose-built model for high-accuracy raw HTML-to-JSON structured data extraction.'
  },
  'other-industry/schematron-v2-turbo': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Custom-Open-Weights',
    params_total_b: 3,
    params_active_b: 3,
    architecture_type: 'dense',
    context_window_tokens: 128_000,
    family_id: 'schematron',
    summary:
      'Inference.net Schematron V2 Turbo (3B dense based on IBM Granite 4.0 H Micro, 128K context) high-throughput HTML-to-JSON extraction model.'
  },
  'other-industry/perceptron-mk1': {
    context_window_tokens: 32_768,
    family_id: 'perceptron',
    summary:
      'Perceptron Inc. Mk1 multimodal vision-language model (32K context) specialized for video understanding, spatial grounding, and physical AI.'
  },
  'other-industry/perceptron-mk1.5': {
    context_window_tokens: 32_768,
    family_id: 'perceptron',
    summary:
      'Perceptron Inc. Mk1.5 audio-visual physical agent model (32K context) adding audio ingestion, object tracking, and embodied tool calling.'
  },
  'other-industry/subq-savant-1.5': {
    context_window_tokens: 4_194_304,
    architecture_type: 'other',
    summary:
      'Subquadratic SubQ Savant 1.5 ultra-long-context reasoning model (4.19M context window) powered by Subquadratic Sparse Attention (SSA).'
  },
  'other-industry/glimpse': {
    summary:
      'Elorian Glimpse visual-thinking foundation model utilizing an active visual scratch space to dynamically crop, zoom, and inspect images and video frames.'
  },
  'other-industry/juice-1': {
    params_total_b: 27,
    params_active_b: 27,
    architecture_type: 'dense',
    summary:
      'MagicPath Juice-1 (27B specialized design-taste model) trained to synthesize production HTML layouts and visual web design systems.'
  },
  'other-industry/particle-1': {
    parent_model_id: 'deepseek/deepseek-v4.1-flash',
    summary:
      'Particle AI Particle-1 token-efficient agentic coding and tool-use model post-trained from DeepSeek V4.1 Flash.'
  },
  'other-industry/relace-apply-3': {
    context_window_tokens: 262_144,
    family_id: 'relace',
    summary:
      'Relace Apply 3 high-speed (~10k tok/s) specialized code-patching model (256K context) merging frontier-model diffs directly into source files.'
  },
  'other-industry/relace-search': {
    family_id: 'relace',
    summary:
      'Relace Search specialized repository-level code retrieval and semantic search model for autonomous coding agents.'
  },
  'other-industry/morph-v3-fast': {
    family_id: 'morph',
    summary:
      'MorphLLM Morph V3 Fast ultra-low-latency (~10.5k tok/s) code-edit apply model merging agent diffs into source files.'
  },
  'other-industry/morph-v3-large': {
    family_id: 'morph',
    summary:
      'MorphLLM Morph V3 Large high-accuracy code-edit apply model for complex multi-hunk repository modifications.'
  },
  'other-industry/extract': {
    family_id: 'scaledown',
    summary:
      'ScaleDown Extract constrained-decoding specialized model built for deterministic structured field extraction at low latency.'
  },
  'other-industry/summarize': {
    family_id: 'scaledown',
    summary:
      'ScaleDown Summarize compact production summarization model optimized for constrained-decoding compression pipelines.'
  },
  'other-industry/toolcall-fast': {
    family_id: 'scaledown',
    summary:
      'ScaleDown Toolcall Fast low-latency function-calling model using constrained decoding for reliable agent tool dispatch.'
  },
  'other-industry/aion-2.0': {
    context_window_tokens: 131_072,
    family_id: 'aion',
    summary:
      'Aion Labs Aion-2.0 DeepSeek-derived creative writing and long-form roleplay model (131K context) with configurable reasoning effort.'
  },
  'other-industry/aion-3.0': {
    context_window_tokens: 131_072,
    family_id: 'aion',
    summary:
      'Aion Labs Aion-3.0 collaborative multi-model creative fiction system (131K context) built on GLM architecture with optional reasoning.'
  },
  'other-industry/aion-3.0-mini': {
    context_window_tokens: 131_072,
    family_id: 'aion',
    summary:
      'Aion Labs Aion-3.0-Mini cost-efficient DeepSeek-lineage creative writing and dialogue tier (131K context).'
  },
  'other-industry/aion-3.5': {
    context_window_tokens: 262_144,
    family_id: 'aion',
    summary:
      'Aion Labs Aion-3.5 flagship GLM-lineage reasoning creative fiction model (262K context) with enforced multi-effort reasoning.'
  },
  'other-industry/aion-3.5-mini': {
    context_window_tokens: 262_144,
    family_id: 'aion',
    summary: 'Aion Labs Aion-3.5-Mini compact reasoning creative writing tier (262K context, 32K max output).'
  },

  // --- Wave 3.5 Deep-Clean: Verified Modality Fixes, Disclosed Open/Closed Specs & Active Params ---
  'openai/gpt-image-1.5': {
    modality_class: 'diffusion_media',
    architecture_type: 'diffusion',
    family_id: 'gpt'
  },
  'nvidia/fugatto-1': {
    modality_class: 'diffusion_media',
    architecture_type: 'diffusion'
  },
  'stability-ai/stable-point-aware-3d-spar3d': {
    modality_class: 'diffusion_media',
    input_modalities: ['image'],
    output_modalities: ['image'],
    params_active_b: 2.03,
    architecture_type: 'diffusion'
  },
  'uc-berkeley/proteindt': {
    modality_class: 'scientific_domain'
  },
  'other-academic/ontoprotein': {
    modality_class: 'scientific_domain'
  },

  // Open-weight disclosed params_total_b closures (Wave 3.5)
  'google-deepmind/alphafold-multimer': {
    params_total_b: 0.093,
    params_active_b: 0.093,
    architecture_type: 'dense',
    family_id: 'alphafold'
  },
  'other-academic/simcse': {
    params_total_b: 0.355,
    params_active_b: 0.355,
    architecture_type: 'encoder_only',
    context_window_tokens: 512
  },
  'naver/stargan-v2': {
    params_total_b: 0.0877,
    params_active_b: 0.0877,
    architecture_type: 'vision_cnn'
  },
  'baai/altclip-m9': {
    params_total_b: 0.864,
    params_active_b: 0.864,
    architecture_type: 'encoder_only',
    context_window_tokens: 77
  },
  'other-academic/densephrases': {
    params_total_b: 0.11,
    params_active_b: 0.11,
    architecture_type: 'encoder_only',
    context_window_tokens: 512
  },
  'meta-ai/big-transformer-for-back-translation': {
    params_total_b: 0.21,
    params_active_b: 0.21,
    architecture_type: 'encoder_decoder',
    context_window_tokens: 512
  },

  // Disclosed Frontier & Open-Weight MoE / Dense params_active_b & architecture closures
  'microsoft/mai-base-2': {
    params_total_b: 2800,
    params_active_b: 80,
    architecture_type: 'moe',
    family_id: 'mai'
  },
  'thinking-machines/tml-interaction-small': {
    params_total_b: 276,
    params_active_b: 12,
    architecture_type: 'moe'
  },
  'thinking-machines/inkling-small': {
    params_active_b: 12,
    architecture_type: 'moe',
    family_id: 'inkling'
  },
  'google-deepmind/gemini-1.5-flash-8b': {
    params_total_b: 8,
    params_active_b: 8,
    architecture_type: 'dense',
    family_id: 'gemini'
  },
  'kaist/dit-xl-2-plus-discriminator-guidance': {
    params_total_b: 0.675,
    params_active_b: 0.675,
    architecture_type: 'diffusion',
    family_id: 'dit'
  },
  'bytedance/seed1.5-vl': {
    params_active_b: 20,
    architecture_type: 'moe',
    context_window_tokens: 128_000,
    family_id: 'doubao'
  },
  'alibaba-qwen/qwen3-omni-30b-a3b': {
    params_active_b: 3,
    architecture_type: 'moe',
    context_window_tokens: 32_768,
    family_id: 'qwen'
  },
  'alibaba-qwen/agentfounder-30b': {
    params_active_b: 3,
    architecture_type: 'moe',
    context_window_tokens: 128_000,
    family_id: 'qwen'
  },
  'ai21-labs/jamba-1.5-large': {
    params_active_b: 94,
    architecture_type: 'hybrid_ssm',
    context_window_tokens: 256_000,
    family_id: 'jamba'
  },
  'other-industry/dbrx': {
    params_active_b: 36,
    architecture_type: 'moe',
    context_window_tokens: 32_768
  },
  'tencent/hy4': { params_active_b: 49, architecture_type: 'moe', family_id: 'hunyuan' },
  'tencent/hy4.1-flash': { params_active_b: 12, architecture_type: 'moe', family_id: 'hunyuan' },
  'tencent/hy4-flash': { params_active_b: 12, architecture_type: 'moe', family_id: 'hunyuan' },
  'other-industry/intellect-4': {
    params_active_b: 13,
    architecture_type: 'moe',
    parent_model_id: 'deepseek/deepseek-v4-flash',
    family_id: 'intellect'
  },
  'other-industry/lingsante-3.1-air-vl': { params_active_b: 5.5, architecture_type: 'moe', family_id: 'ling' },
  'other-industry/ling-3.2-air': { params_active_b: 5.5, architecture_type: 'moe', family_id: 'ling' },
  'other-industry/ling-3.2-flash': { params_active_b: 25, architecture_type: 'moe', family_id: 'ling' },
  'other-industry/ling-3.1-flash': { params_active_b: 25, architecture_type: 'moe', family_id: 'ling' },
  'xiaomi/mimo-v2.6-flash': { params_active_b: 15, architecture_type: 'moe', family_id: 'mimo' },
  'xiaomi/mimo-v2.6-flash-mopd': { params_active_b: 15, architecture_type: 'moe', family_id: 'mimo' },
  'baidu/ernie-5.5-flash-preview': { params_active_b: 14, architecture_type: 'moe', family_id: 'ernie' },
  'other-industry/flint': { params_active_b: 2.5, architecture_type: 'moe', family_id: 'flint' },
  'meta-ai/muse-spark-open': { params_active_b: 42, architecture_type: 'moe', family_id: 'muse' },
  'cohere/command-a-plus': { params_active_b: 25, architecture_type: 'moe', family_id: 'command' },
  'mistral-ai/mistral-small-2603': { params_active_b: 6.5, architecture_type: 'moe', family_id: 'mistral' },
  'zhipu-ai/glm-4.7-flash': { params_active_b: 3, architecture_type: 'moe', family_id: 'glm' },
  'zhipu-ai/glm-4.5-air': { params_active_b: 12, architecture_type: 'moe', family_id: 'glm' },
  'zhipu-ai/glm-4.6v': { params_active_b: 12, architecture_type: 'moe', family_id: 'glm' },
  'zhipu-ai/glm-5.2': { params_active_b: 40, architecture_type: 'moe', family_id: 'glm' },
  'zhipu-ai/glm-5.4': { params_active_b: 40, architecture_type: 'moe', family_id: 'glm' },
  'moonshot-ai/kimi-k3.1-pro': { params_active_b: 104, architecture_type: 'moe', family_id: 'kimi' },
  'moonshot-ai/kimi-k2.7-code': { params_active_b: 32, architecture_type: 'moe', family_id: 'kimi' },
  'stepfun/step-5': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Step-5-License',
    params_active_b: 27,
    architecture_type: 'moe',
    family_id: 'step'
  },
  'stepfun/step-3.7-flash': { params_active_b: 11, architecture_type: 'moe', family_id: 'step' },
  'nvidia/nemotron-3.5-super-vl': { params_active_b: 12, architecture_type: 'moe', family_id: 'nemotron' },
  'nvidia/nemotron-3.5-lightning': { params_active_b: 3, architecture_type: 'moe', family_id: 'nemotron' },
  'minimax/minimax-m3.1-flash': { params_active_b: 23, architecture_type: 'moe', family_id: 'minimax' },
  'minimax/minimax-m2.5': { params_active_b: 10, architecture_type: 'moe', family_id: 'minimax' },
  'minimax/minimax-m2.7': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'MiniMax-Community',
    params_active_b: 10,
    architecture_type: 'moe',
    family_id: 'minimax'
  },
  'deepseek/deepseek-v4-flash-0731': { params_active_b: 13, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v4-flash-vision-exp': { params_active_b: 13, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v4-pro-0813': { params_active_b: 49, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v4.1-flash-1214': { params_active_b: 16, architecture_type: 'moe', family_id: 'deepseek-v' },
  'other-industry/nex-ic': {
    params_active_b: 16,
    architecture_type: 'moe',
    parent_model_id: 'deepseek/deepseek-v4.1-flash'
  },
  'deepseek/deepseek-v3.2': { params_active_b: 37, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v3.2-exp': { params_active_b: 37, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v3.1-terminus': { params_active_b: 37, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-v3.1': { params_active_b: 37, architecture_type: 'moe', family_id: 'deepseek-v' },
  'other-industry/deepseek-r1t2-chimera': { params_active_b: 37, architecture_type: 'moe', family_id: 'deepseek-r' },
  'deepseek/deepseek-v2-moe-236b-may-2024': { params_active_b: 21, architecture_type: 'moe', family_id: 'deepseek-v' },
  'deepseek/deepseek-coder-v2-lite-base': { params_active_b: 2.4, architecture_type: 'moe', family_id: 'deepseek-v' },
  'mistral-ai/mixtral-8x22b': { params_active_b: 39, architecture_type: 'moe', family_id: 'mistral' },
  'cohere/command-a': {
    params_active_b: 111.06,
    architecture_type: 'dense',
    context_window_tokens: 256_000,
    family_id: 'command'
  },
  'cohere/command-r': { params_active_b: 35, architecture_type: 'dense', family_id: 'command' },
  'cohere/command-r-plus': { params_active_b: 104, architecture_type: 'dense', family_id: 'command' },
  'cohere/command-r-08-2024': { params_active_b: 32.3, architecture_type: 'dense', family_id: 'command' },
  'cohere/command-r-plus-08-2024': { params_active_b: 103.81, architecture_type: 'dense', family_id: 'command' },
  'cohere/command-r7b-12-2024': { params_active_b: 8.03, architecture_type: 'dense', family_id: 'command' },
  'google-deepmind/gemini-nano-1': { params_active_b: 1.8, architecture_type: 'dense', family_id: 'gemini' },
  'google-deepmind/gemini-nano-2': { params_active_b: 3.25, architecture_type: 'dense', family_id: 'gemini' },
  'naver/hyperclova-82b': {
    params_active_b: 82,
    architecture_type: 'dense',
    context_window_tokens: 2048,
    family_id: 'hyperclova'
  },
  'naver/hyperclova-204b': {
    params_active_b: 204,
    architecture_type: 'dense',
    context_window_tokens: 2048,
    family_id: 'hyperclova'
  },
  'baidu/ernie-3.0': { params_active_b: 10, architecture_type: 'dense', family_id: 'ernie' },
  'baidu/ernie-3.0-titan': { params_active_b: 260, architecture_type: 'dense', family_id: 'ernie' },
  'baidu/ernie-doc-247m': { params_active_b: 0.247, architecture_type: 'dense', family_id: 'ernie' },
  'baidu/ernie-gen-large': { params_active_b: 0.34, architecture_type: 'encoder_decoder', family_id: 'ernie' },
  'baidu/ernie-vilg': { params_active_b: 10, architecture_type: 'dense', family_id: 'ernie' },
  'bytedance/megascale-production': { params_active_b: 530, architecture_type: 'dense' },
  'google-deepmind/table-tennis-agent': { params_active_b: 0.000185, architecture_type: 'rl_policy' },
  'google-deepmind/st-moe': { params_active_b: 32, architecture_type: 'moe', context_window_tokens: 512 },

  // Verified 2019-2026 LLM & VLM context_window_tokens closures
  'huawei/pangu-ultra': {
    params_total_b: 135,
    params_active_b: 135,
    architecture_type: 'dense',
    context_window_tokens: 128_000,
    family_id: 'pangu'
  },
  'tencent/hunyuan-turbo': {
    context_window_tokens: 256_000,
    family_id: 'hunyuan',
    summary:
      'Hunyuan Turbo is a proprietary Mixture-of-Experts (MoE) large language model released by Tencent on 2024-09-05 featuring a 250K-token context window, targeting doubled inference efficiency and halved API pricing over Hunyuan Pro.'
  },
  'xiaomi/mimo-v2-pro': { context_window_tokens: 1_000_000, family_id: 'mimo' },
  'other-industry/step-5-preview': { context_window_tokens: 1_000_000, family_id: 'step' },
  'cursor/composer-2': { context_window_tokens: 200_000, family_id: 'composer' },
  'cursor/composer-2.5': { context_window_tokens: 200_000, family_id: 'composer' },
  'openai/gpt-5.1-instant': { context_window_tokens: 128_000, family_id: 'gpt' },
  'openai/gpt-5.5-instant': { context_window_tokens: 400_000, family_id: 'gpt' },
  'openai/gpt-5.3-codex-spark': { context_window_tokens: 128_000, family_id: 'gpt' },
  'google-deepmind/gemini-embedding': { context_window_tokens: 2048, family_id: 'gemini' },
  'other-industry/mercury': {
    context_window_tokens: 128_000,
    architecture_type: 'diffusion',
    family_id: 'mercury'
  },
  'other-industry/mercury-2.5': {
    context_window_tokens: 128_000,
    architecture_type: 'diffusion',
    family_id: 'mercury'
  },
  'other-industry/reka-core': { context_window_tokens: 128_000, family_id: 'reka' },
  'other-industry/palmyra-x-004': { context_window_tokens: 128_000, family_id: 'palmyra' },
  'sensetime/sensechat-5.5': { context_window_tokens: 128_000, family_id: 'sensechat' },
  '01-ai/yi-lightning': { context_window_tokens: 16_384, architecture_type: 'moe', family_id: 'yi' },
  'nvidia/nvlm-h-72b': { context_window_tokens: 128_000, family_id: 'nvlm' },
  'nvidia/nvlm-x-72b': { context_window_tokens: 128_000, family_id: 'nvlm' },
  'inflection-ai/inflection-2.5': { context_window_tokens: 32_000, family_id: 'inflection' },
  'other-industry/ltm-1': { context_window_tokens: 5_000_000 },
  'apple/afm-server': { context_window_tokens: 32_000, family_id: 'afm' },
  'baidu/ernie-3.5': { context_window_tokens: 8192, family_id: 'ernie' },
  'baidu/ernie-4.0': { context_window_tokens: 8192, family_id: 'ernie' },
  'baidu/ernie-4.0-turbo': { context_window_tokens: 8192, family_id: 'ernie' },
  'anthropic/claude': { context_window_tokens: 9000, family_id: 'claude' },
  'cohere/cohere-command': { context_window_tokens: 4096, family_id: 'command' },
  'amazon/amazon-titan': { modality_class: 'omni_multimodal', context_window_tokens: 8192, family_id: 'titan' },
  'cohere/aya': { context_window_tokens: 512, architecture_type: 'encoder_decoder' },
  'huggingface/mt0-13b': { context_window_tokens: 1024, architecture_type: 'encoder_decoder' },
  'huggingface/starcoder': { context_window_tokens: 8192, architecture_type: 'dense', family_id: 'starcoder' },
  'huggingface/bloom-176b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'bloom' },
  'meta-ai/opt-175b': { context_window_tokens: 2048, architecture_type: 'dense', family_id: 'opt' },
  'other-academic/blenderbot-3': { context_window_tokens: 2048, architecture_type: 'dense' },
  'other-industry/jais': { context_window_tokens: 2048, architecture_type: 'dense' },
  'other-academic/fingpt-13b': { context_window_tokens: 4096, architecture_type: 'dense' },
  'other-academic/ferret-13b': { context_window_tokens: 4096, architecture_type: 'dense' },
  'other-academic/volcano-13b': { context_window_tokens: 4096, architecture_type: 'dense' },
  'shanghai-ai-lab/sphinx-llama-2-13b': { context_window_tokens: 4096, architecture_type: 'dense', family_id: 'llama' },
  'other-academic/goat-7b': { context_window_tokens: 2048, architecture_type: 'dense' },
  'salesforce/codet5-plus': { context_window_tokens: 512, architecture_type: 'encoder_decoder', family_id: 'codet5' },
  'other-industry/bloomberggpt': { context_window_tokens: 2048, architecture_type: 'dense' },
  'google-deepmind/switch': { context_window_tokens: 512, architecture_type: 'moe' },
  'microsoft/turing-nlg': { context_window_tokens: 1024, architecture_type: 'dense', family_id: 'turing' },
  'google-deepmind/gopher-280b': { context_window_tokens: 2048, architecture_type: 'dense' },
  'ai21-labs/jurassic-1-jumbo': { context_window_tokens: 2048, architecture_type: 'dense' },
  'google-deepmind/glam': { context_window_tokens: 2048, architecture_type: 'moe' },
  'google-deepmind/lamda': { context_window_tokens: 2048, architecture_type: 'dense' },
  'other-industry/yuan-1.0': { context_window_tokens: 2048, architecture_type: 'dense' },
  'tsinghua-university/cpm-large': { context_window_tokens: 1024, architecture_type: 'dense' },
  'other-industry/yalm': { context_window_tokens: 2048, architecture_type: 'dense' },
  'amazon/alexatm-20b': { context_window_tokens: 2048, architecture_type: 'encoder_decoder' },
  'google-deepmind/minerva-540b': { context_window_tokens: 2048, architecture_type: 'dense' },
  'google-deepmind/sparrow': { context_window_tokens: 2048, architecture_type: 'dense' },
  'google-deepmind/alphacode': { context_window_tokens: 1536, architecture_type: 'encoder_decoder' },
  'university-of-washington/grover-mega': { context_window_tokens: 1024, architecture_type: 'dense' },
  'cmu/xlnet': { context_window_tokens: 512, architecture_type: 'dense', family_id: 'xlnet' },
  'openai/codex': { context_window_tokens: 4096, architecture_type: 'dense' },
  'stanford-university/gpt-2-medium-flashattention': {
    context_window_tokens: 1024,
    architecture_type: 'dense',
    family_id: 'gpt'
  },
  'stanford-university/gpt3-2.7b-flashattention-2': {
    context_window_tokens: 2048,
    architecture_type: 'dense',
    family_id: 'gpt'
  },
  'stanford-university/dpo-on-pythia-2.8b': {
    context_window_tokens: 2048,
    architecture_type: 'dense',
    family_id: 'pythia'
  },
  'openai/clip-resnet-50': { context_window_tokens: 77, architecture_type: 'encoder_only', family_id: 'clip' },
  'openai/clip-vit-l-14-336px': { context_window_tokens: 77, architecture_type: 'encoder_only', family_id: 'vit' },
  'meta-ai/imagebind': { context_window_tokens: 77, architecture_type: 'encoder_only' },
  'salesforce/blip-2-q-former': { context_window_tokens: 512, family_id: 'blip' },
  'other-academic/bluumi': { context_window_tokens: 2048, architecture_type: 'dense' },
  'google-deepmind/gqa-8-xxl': { context_window_tokens: 512, architecture_type: 'encoder_decoder' },
  'other-industry/allam-adapted-70b': { context_window_tokens: 4096, architecture_type: 'dense' },
  // Wave 4A residual open-weight context_window_tokens closures
  'nvidia/nvila-15b': { context_window_tokens: 32_768, architecture_type: 'dense' },
  'nvidia/vila1.5-13b': { context_window_tokens: 4096, architecture_type: 'dense' },
  'meta-ai/retrieval-augmented-generator': { context_window_tokens: 1024, architecture_type: 'encoder_decoder' },
  'google-deepmind/funsearch': { context_window_tokens: 6144, architecture_type: 'dense' },
  'stanford-university/s4': { context_window_tokens: 16_384, architecture_type: 'hybrid_ssm' },
  // Round-6 convergence fixes: 4 MoE active==total contradictions, 2 open-card diffusion architectures,
  // 2 missed multi-model families, and clean English summaries for raw-URL/banner/non-English edge cases
  'openai/gpt-oss-safeguard-20b': {
    params_total_b: 20.91,
    params_active_b: 3.6,
    architecture_type: 'moe'
  },
  'google-deepmind/gshard-dense': {
    architecture_type: 'dense',
    params_active_b: 2.3
  },
  'other-industry/pi0.5-pi-0.5': {
    architecture_type: 'other'
  },
  'other-industry/pi0.6-pi-0.6': {
    architecture_type: 'other'
  },
  'other-industry/chai-1': {
    architecture_type: 'diffusion'
  },
  'google-deepmind/gencast': {
    architecture_type: 'diffusion'
  },
  'other-academic/mmlstm-ptb': { family_id: 'mmlstm' },
  'other-academic/mmlstm-wt-2': { family_id: 'mmlstm' },
  'google-deepmind/mesh-tensorflow-transformer-2.9b-translation': { family_id: 'mesh-tensorflow' },
  'google-deepmind/mesh-tensorflow-transformer-4.9b-language': { family_id: 'mesh-tensorflow' },
  'openai/gpt-5.6-cyber': {
    summary:
      'OpenAI GPT-5.6-Cyber is a proprietary defensive-cybersecurity reasoning model introduced in OpenAI’s Daybreak cyber-defense program (October 2026) for vulnerability discovery, triage, and patch remediation.'
  },
  'microsoft/phi-3-mini-3.8b': {
    summary:
      'Microsoft Phi-3-Mini-3.8B is a lightweight MIT-licensed 3.8B-parameter dense Transformer language model trained on 3.3T–4.9T tokens of heavily filtered web and synthetic reasoning datasets with up to 128K context.'
  },
  'microsoft/phi-3-small-7.4b': {
    summary:
      'Microsoft Phi-3-Small-7.4B is a MIT-licensed 7.4B-parameter dense Transformer language model featuring blocksparse/grouped-query attention, trained on 4.8T tokens with up to 128K context.'
  },
  'microsoft/phi-3-medium-14b': {
    summary:
      'Microsoft Phi-3-Medium-14B is a MIT-licensed 14B-parameter dense Transformer language model trained on 4.8T tokens of high-quality web and synthetic datasets supporting up to 128K context.'
  },
  'other-industry/vaetki': {
    summary:
      'VAETKI is an open-weight Mixture-of-Experts (MoE) large language model developed by the 13-institution NC-AI consortium in South Korea, designed for scalable multilingual Korean-English reasoning and enterprise efficiency.'
  },
  'other-industry/telechat2-115b': {
    summary:
      'TeleChat2-115B is a 115B-parameter dense decoder-only language model developed by China Telecom (TeleAI) using Rotary Position Embeddings (RoPE), SwiGLU activations, RMSNorm pre-normalization, and untied input/output embeddings.'
  },
  // Round-7 convergence fixes: ~60 misclassified architecture_type entries (Whisper/ASR/GAN/AR vs SDXL/SD3/DiT/DDPM,
  // NLLB 54.5B MoE, RL agents, Vision CNNs, Encoders/SSM), 12 unverified L2 Open-Weights licenses, and 5 modality I/O fixes
  // 1. Non-diffusion models inside diffusion_media wrongly tagged 'diffusion'
  'openai/whisper': { architecture_type: 'encoder_decoder' },
  'meta-ai/hubert': { architecture_type: 'encoder_only' },
  'google-deepmind/w2v-bert': { architecture_type: 'encoder_only' },
  'meta-ai/wave2vec-2.0-large': { architecture_type: 'encoder_only' },
  'meta-ai/data2vec-speech': { architecture_type: 'encoder_only' },
  'google-deepmind/bigssl': { architecture_type: 'encoder_only' },
  'google-deepmind/conformer': { architecture_type: 'encoder_only' },
  'google-deepmind/conformer-plus-wav2vec-2.0-plus-noisy-student': { architecture_type: 'encoder_only' },
  'google-deepmind/contextnet': { architecture_type: 'encoder_only' },
  'google-deepmind/contextnet-plus-noisy-student': { architecture_type: 'encoder_only' },
  'baidu/dl-scaling-speech': { architecture_type: 'other' },
  'ibm/big-little-net-speech': { architecture_type: 'vision_cnn' },
  'meta-ai/transformer-librivox-plus-decoding-rescoring': { architecture_type: 'encoder_decoder' },
  'university-of-edinburgh/top-down-frozen-classifier': { architecture_type: 'encoder_only' },
  'other-industry/sautech': { architecture_type: 'encoder_only' },
  'meta-ai/encodec': { architecture_type: 'other' },
  'nvidia/stylegan': { architecture_type: 'vision_cnn' },
  'nvidia/stylegan2': { architecture_type: 'vision_cnn' },
  'nvidia/stylegan3-t': { architecture_type: 'vision_cnn' },
  'nvidia/stylegan3-r': { architecture_type: 'vision_cnn' },
  'other-academic/biggan-deep-512x512': { architecture_type: 'vision_cnn' },
  'other-academic/wgan-gp': { architecture_type: 'vision_cnn' },
  'other-industry/srgan': { architecture_type: 'vision_cnn' },
  'other-academic/pg-swgan': { architecture_type: 'vision_cnn' },
  'google-deepmind/bigbigan': { architecture_type: 'vision_cnn' },
  'heidelberg-university/vqgan-plus-clip': { architecture_type: 'vision_cnn' },
  'heidelberg-university/projected-gan': { architecture_type: 'vision_cnn' },
  'google-deepmind/xmc-gan': { architecture_type: 'vision_cnn' },
  'other-academic/dncnn': { architecture_type: 'vision_cnn' },
  'other-academic/edsr': { architecture_type: 'vision_cnn' },
  'meta-ai/moco': { architecture_type: 'vision_cnn' },
  'microsoft/swin-transformer-v2-swinv2-g': { architecture_type: 'vision_cnn' },
  'other-academic/trinet': { architecture_type: 'vision_cnn' },
  'openai/dall-e': { architecture_type: 'dense' },
  'openai/igpt-xl': { architecture_type: 'dense' },
  'openai/musenet': { architecture_type: 'dense' },
  'tsinghua-university/cogview': { architecture_type: 'dense' },
  'tsinghua-university/cogvideo': { architecture_type: 'dense' },
  'google-deepmind/parti': { architecture_type: 'encoder_decoder' },
  'google-deepmind/maskgit-imagenet': { architecture_type: 'encoder_only' },
  'meta-ai/make-a-scene': { architecture_type: 'dense' },
  'other-academic/phenaki': { architecture_type: 'dense' },
  'google-deepmind/spn-imagenet-128': { architecture_type: 'vision_cnn' },
  'cmu/mamba-24m-sc09': { architecture_type: 'hybrid_ssm', output_modalities: ['audio'] },
  // 2. Actual diffusion models mislabeled 'dense'
  'stability-ai/stable-diffusion-xl-sdxl': { architecture_type: 'diffusion' },
  'stability-ai/stable-diffusion-3': { architecture_type: 'diffusion' },
  'other-academic/ddpm-ip-celeba': { architecture_type: 'diffusion' },
  'other-academic/dit-xl-2': { architecture_type: 'diffusion' },
  'other-academic/dit-xl-2-plus-cads': { architecture_type: 'diffusion' },
  'nvidia/diffusion-renderer': { architecture_type: 'diffusion' },
  'meta-ai/movie-gen-video': { architecture_type: 'diffusion' },
  'stanford-university/w.a.l.t': { architecture_type: 'diffusion' },
  'alibaba-qwen/qwen-image': { architecture_type: 'diffusion' },
  'uc-berkeley/denoising-diffusion-probabilistic-models-lsun-bedroom': {
    modality_class: 'diffusion_media',
    architecture_type: 'diffusion',
    output_modalities: ['image']
  },
  // 3. Physics-caught NLLB-200 54.5B Sparsely Gated MoE + lead-time weather ensembles
  'meta-ai/nllb': { architecture_type: 'moe', params_active_b: 3.3 },
  'google-deepmind/fgn': { architecture_type: 'other' },
  'huawei/pangu-weather': { architecture_type: 'other' },
  // 4. Textbook RL policies, Vision CNNs, Encoders & SSMs mislabeled 'dense'
  'google-deepmind/alphago-zero': { architecture_type: 'rl_policy' },
  'google-deepmind/muzero': { architecture_type: 'rl_policy' },
  'google-deepmind/alphastar': { architecture_type: 'rl_policy' },
  'openai/openai-five': { architecture_type: 'rl_policy' },
  'openai/openai-five-rerun': { architecture_type: 'rl_policy' },
  'google-deepmind/dreamerv3': { architecture_type: 'rl_policy' },
  'google-deepmind/impala': { architecture_type: 'rl_policy' },
  'other-academic/rational-dqn-average': { architecture_type: 'rl_policy' },
  'uc-berkeley/curl': { architecture_type: 'rl_policy' },
  'google-deepmind/mobilenet': { architecture_type: 'vision_cnn' },
  'google-deepmind/mobilenetv2': { architecture_type: 'vision_cnn' },
  'google-deepmind/efficientnetv2-xl': { architecture_type: 'vision_cnn' },
  'google-deepmind/nasnet-a': { architecture_type: 'vision_cnn' },
  'google-deepmind/coatnet': { architecture_type: 'vision_cnn' },
  'other-industry/shufflenet-v1': { architecture_type: 'vision_cnn' },
  'other-academic/senet-imagenet': { architecture_type: 'vision_cnn' },
  'kaist/pyramidnet': { architecture_type: 'vision_cnn' },
  'other-academic/or-wideresnet': { architecture_type: 'vision_cnn' },
  'other-academic/lanet-l-cifar-10': { architecture_type: 'vision_cnn' },
  'meta-ai/dinov2': { architecture_type: 'vision_cnn' },
  'baai/eva-01': { architecture_type: 'vision_cnn' },
  'google-deepmind/big-transfer-bit-l': { architecture_type: 'vision_cnn' },
  'ibm/big-little-net': { architecture_type: 'vision_cnn' },
  'google-deepmind/ul2': { architecture_type: 'encoder_decoder' },
  'google-deepmind/longt5': { architecture_type: 'encoder_decoder' },
  'tu-munich/prott5-xl-u50': { architecture_type: 'encoder_decoder' },
  'other-academic/proberta': { architecture_type: 'encoder_only' },
  'stanford-university/hyenadna': { architecture_type: 'hybrid_ssm' },
  // 5. Remaining unverified L2 Open-Weights models reconciled to verified L1 restricted / custom licenses
  'alibaba-qwen/qwen-1-8b': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Qwen-Research-License'
  },
  'other-industry/mythomax-l2-13b': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Llama-2-Community'
  },
  'other-industry/skyfall-36b-v2': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Custom-Open-Weights'
  },
  'other-industry/cydonia-24b-v4.1': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Custom-Open-Weights'
  },
  'other-industry/unslopnemo-12b': {
    openness_level: 'L1_open_weights_restricted',
    license_spdx: 'Custom-Open-Weights'
  },
  // 6. Modality I/O mismatches
  'microsoft/vall-e': { output_modalities: ['audio'] },
  'meta-ai/multiband-diffusion': { output_modalities: ['audio'] },
  // 7. Round-9 robotics_vla modality & architecture audit fixes
  'nvidia/eagle-2': {
    modality_class: 'omni_multimodal',
    input_modalities: ['text', 'image'],
    output_modalities: ['text']
  },
  'tsinghua-university/rdt-1b': { architecture_type: 'diffusion' },
  'other-academic/robot-parkour': { architecture_type: 'rl_policy' },
  'other-industry/swift': { architecture_type: 'rl_policy' },
  'google-deepmind/agile-soccer-robot': { architecture_type: 'rl_policy' },
  'other-academic/dd-ppo': { architecture_type: 'rl_policy' },
  'uc-berkeley/walking-minotaur-robot': { architecture_type: 'rl_policy' },
  'meta-ai/6-act-tether': { architecture_type: 'rl_policy' }
}
