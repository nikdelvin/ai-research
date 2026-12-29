import type {
  EntityAlias,
  MetascienceTfpSeriesInput,
  ModelRelease,
  PrimarySource,
  TrainingComputeRecord
} from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const EPOCH_NOTABLE_MODELS_URL = 'https://epoch.ai/data/notable_ai_models.csv'
export const EPOCH_ALL_MODELS_URL = 'https://epoch.ai/data/all_ai_models.csv'

type CsvRow = Readonly<Record<string, string>>

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MIN_YEAR = 2017

export interface EpochAcademicSharePoint {
  readonly year: number
  readonly totalCategorized: number
  readonly pureAcademicCount: number
  readonly collabCount: number
  readonly pureIndustryCount: number
  readonly pureAcademicPct: number
  readonly collabPct: number
  readonly anyAcademicPct: number
  readonly pureIndustryPct: number
}

export interface EpochFlopBoundAnomaly {
  readonly model: string
  readonly low: number | null
  readonly mid: number | null
  readonly high: number | null
  readonly reason: string
}

const parsePositiveNumber = (raw: string | undefined): number | null => {
  if (!raw) return null
  const trimmed = raw.trim()
  if (trimmed.length === 0) return null
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num <= 0) return null
  return num
}

/**
 * Deterministically extracts explicit parameter counts (`35B-A3B`, `26B A4B`, `31B`, `MoE-236B`)
 * from canonical model names/IDs when upstream tables omit `Parameters`.
 */
export const inferParamsFromModelName = (
  text: string
): { readonly totalB: number | null; readonly activeB: number | null } => {
  const moePair = text.match(/(?:^|[\s/_-])(\d+(?:\.\d+)?)\s*b[\s/_-]*a(\d+(?:\.\d+)?)\s*b(?=$|[\s/_-])/i)
  if (moePair?.[1] && moePair[2]) {
    const total = Number(moePair[1])
    const active = Number(moePair[2])
    if (
      Number.isFinite(total) &&
      total > 0 &&
      total <= 5000 &&
      Number.isFinite(active) &&
      active > 0 &&
      active <= total
    ) {
      return { totalB: total, activeB: active }
    }
  }
  const isImplicitMoe = /\bmoe\b|\b\d+x\d+(?:\.\d+)?b\b/i.test(text)
  const dense = text.match(/(?:^|[\s/_-])(\d+(?:\.\d+)?)\s*b(?=$|[\s/_-])/i)
  if (dense?.[1]) {
    const total = Number(dense[1])
    if (Number.isFinite(total) && total >= 0.1 && total <= 5000) {
      return { totalB: total, activeB: isImplicitMoe ? null : total }
    }
  }
  return { totalB: null, activeB: null }
}

const roundPrecision = (val: number, sigFigs = 6): number => Number(val.toPrecision(sigFigs))

const round2 = (val: number): number => Math.round(val * 100) / 100

export const sanitizeModelSlug = (raw: string): string => {
  const replaced = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/α/gi, 'alpha')
    .replace(/β/gi, 'beta')
    .replace(/γ/gi, 'gamma')
    .replace(/μ/gi, 'mu')
    .replace(/π/gi, 'pi')
    .replace(/τ/gi, 'tau')
    .replace(/\+/g, '-plus-')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/-{2,}/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 96)
    .replace(/[.-]+$/g, '')

  return replaced.length > 0 ? replaced : 'model'
}

export const inferFallbackOrgId = (orgCategorization: string): string => {
  const first = (orgCategorization.split(',')[0] ?? '').trim().toLowerCase()
  if (first === 'academia') return 'other-academic'
  if (first === 'government') return 'other-government'
  if (first === 'research collective') return 'other-collective'
  return 'other-industry'
}

export const inferEraId = (releaseDate: string, modelName: string): string => {
  const year = Number(releaseDate.slice(0, 4))
  if (year <= 2019) return 'epoch-0-foundations'
  if (releaseDate < '2022-11-30') return 'epoch-1-scaling-laws'
  if (year <= 2023) return 'epoch-2-rlhf-chat'
  if (year === 2024) {
    if (releaseDate >= '2024-09-01' && /(^|\b)(o1|o3|qwq|deepseek-r1|marco-o1)\b/i.test(modelName)) {
      return 'epoch-4-rlvr-agents-computer-use'
    }
    return 'epoch-3-omni-open-convergence'
  }
  return 'epoch-4-rlvr-agents-computer-use'
}

export const inferFamilyId = (modelName: string, orgId: string): string | null => {
  const n = modelName.trim()
  if (/\bdeepseek[- ]?r\d/i.test(n)) return 'deepseek-r'
  if (/\bdeepseek\b/i.test(n)) return 'deepseek-v'
  if (/^o[134]([- ]|$)/i.test(n)) return 'openai-o'
  if (/\bgpt[- ]?neo/i.test(n) || (orgId === 'eleutherai' && /\bgpt\b/i.test(n))) return 'gpt-neox'
  if (/\b(gpt[- ]?\d|gpt[- ]?(image|audio|chat|oss)|chatgpt|instructgpt)/i.test(n)) return 'gpt'
  if (/\bclaude\b/i.test(n)) return 'claude'
  if (/\b(gemini|nano[- ]?banana)\b/i.test(n)) return 'gemini'
  if (/\bgemma\b/i.test(n)) return 'gemma'
  if (/\bpalm\b/i.test(n)) return 'palm'
  if (/\bchinchilla\b/i.test(n)) return 'chinchilla'
  if (/\b(bert|roberta|albert|deberta|electra|xlm-r)/i.test(n)) return 'bert'
  if (/\b(t5|flan-t5|mt5|byt5)\b/i.test(n) && !/codet5/i.test(n)) return 't5'
  if (/\b(llama|codellama|open[- ]?llama)\b/i.test(n)) return 'llama'
  if (/\b(qwen\d*(?:\.\d+)?|qwq|codeqwen\d*)/i.test(n)) return 'qwen'
  if (/\b(mistral|mixtral|ministral|codestral|pixtral|devstral|magistral|voxtral)\b/i.test(n)) return 'mistral'
  if (/\bgrok\b/i.test(n)) return 'grok'
  if (/\bkimi\b/i.test(n)) return 'kimi'
  if (/\b(glm|chatglm|codegeex)\b/i.test(n)) return 'glm'
  if (/\b(olmo|molmo)\b/i.test(n)) return 'olmo'
  if (/\bpythia\b/i.test(n)) return 'pythia'
  if (/\bphi[- ]?\d/i.test(n)) return 'phi'
  if (/\bnemotron\b/i.test(n)) return 'nemotron'
  if (/\bmegatron\b/i.test(n)) return 'megatron'
  if (/\bcommand\b/i.test(n) && orgId === 'cohere') return 'command'
  if (/\bnova\b/i.test(n) && orgId === 'amazon') return 'nova'
  if (/\btitan\b/i.test(n) && orgId === 'amazon') return 'titan'
  if (/\bfalcon\b/i.test(n)) return 'falcon'
  if (/\byi[- ]/i.test(n) && orgId === '01-ai') return 'yi'
  if (/\binternlm\b/i.test(n)) return 'internlm'
  if (/\bbaichuan\d*/i.test(n)) return 'baichuan'
  if (/\bernie\b/i.test(n)) return 'ernie'
  if (/\bhunyuan\b/i.test(n) || (orgId === 'tencent' && /\b(tencent[- ]?hy|hy-mt|hy\d)/i.test(n))) return 'hunyuan'
  if (/\b(doubao|seed[- ]?\d|seed[- ]?oss)/i.test(n) && orgId === 'bytedance') return 'doubao'
  if (/\bbloom\b/i.test(n)) return 'bloom'
  if (/\bopt[- ]/i.test(n) && orgId === 'meta-ai') return 'opt'
  if (/\b(starcoder|santacoder)\b/i.test(n)) return 'starcoder'
  if (/\bgranite\b/i.test(n)) return 'granite'
  if (/\bjamba\b/i.test(n)) return 'jamba'
  if (/\bexaone\b/i.test(n)) return 'exaone'
  if (/\bminimax\b/i.test(n)) return 'minimax'
  if (/\binflection\b/i.test(n)) return 'inflection'
  if (/\bpangu\b/i.test(n)) return 'pangu'
  if (/stable diffusion|\bsdxl\b|\bsd3\b/i.test(n)) return 'stable-diffusion'
  if (/\bflux\b/i.test(n) && orgId === 'black-forest-labs') return 'flux'
  if (/dall[-· ]?e/i.test(n)) return 'dall-e'
  if (/\bsora\b/i.test(n) && orgId === 'openai') return 'sora'
  if (/\bwhisper\b/i.test(n) && orgId === 'openai') return 'whisper'
  if (/alphafold/i.test(n)) return 'alphafold'
  if (/\b(esm[- ]?\d|esmfold)\b/i.test(n)) return 'esm'
  if (/\bmidjourney\b/i.test(n)) return 'midjourney'
  if (/\bmuse\b/i.test(n) && orgId === 'meta-ai') return 'muse'
  if (/\bmimo\b/i.test(n) && orgId === 'xiaomi') return 'mimo'
  if (/\baion\b/i.test(n)) return 'aion'
  if (/\bvit[- /]/i.test(n) || /^vit\b/i.test(n)) return 'vit'
  if (/\bsonar\b/i.test(n) && orgId === 'perplexity') return 'sonar'
  if (/\bsolar\b/i.test(n) && orgId === 'upstage') return 'solar'
  if (/^rt-[12]/i.test(n) && orgId === 'google-deepmind') return 'rt-vla'
  if (/\blyria\b/i.test(n)) return 'lyria'
  if (/\bmai[- ]/i.test(n) && orgId === 'microsoft') return 'mai'
  if (/\b(ling[- ]|lingsante)/i.test(n)) return 'ling'
  if (/\binkling\b/i.test(n)) return 'inkling'
  if (/\bkaiju\b/i.test(n)) return 'kaiju'
  if (/\bpali\b|\bpali[- ]/i.test(n)) return 'pali'
  if (/\bveo\b/i.test(n) && orgId === 'google-deepmind') return 'veo'
  if (/\bdata2vec\b/i.test(n)) return 'data2vec'
  if (/\bhyperclova\b/i.test(n)) return 'hyperclova'
  if (/\bnvlm\b/i.test(n)) return 'nvlm'
  if (/\b(openai five|ti7 dota)\b/i.test(n)) return 'openai-five'
  if (/\bpalmyra\b/i.test(n)) return 'palmyra'
  if (/\breka\b/i.test(n)) return 'reka'
  if (/\bintellect[- ]/i.test(n)) return 'intellect'
  if (/\bfugu\b/i.test(n) && orgId === 'sakana-ai') return 'fugu'
  if (/\bcodet5/i.test(n)) return 'codet5'
  if (/\bstep[- ]?\d/i.test(n) && orgId === 'stepfun') return 'step'
  if (/\bafm[- ]/i.test(n) && orgId === 'apple') return 'afm'
  if (/\bcomposer[- ]?\d/i.test(n) && orgId === 'cursor') return 'composer'
  if (/\bmpt[- ]/i.test(n)) return 'mpt'
  if (/\bdeeplab/i.test(n)) return 'deeplab'
  if (/\b(alphago|alphazero|muzero)\b/i.test(n)) return 'alphago'
  if (/\bconformer\b/i.test(n) && orgId === 'google-deepmind') return 'conformer'
  if (/\bcontextnet\b/i.test(n)) return 'contextnet'
  if (/\bimagen\b/i.test(n) && orgId === 'google-deepmind') return 'imagen'
  if (/\bretinanet\b/i.test(n)) return 'retinanet'
  if (/\bresnext\b/i.test(n)) return 'resnext'
  if (/\bmake-a-(scene|video)\b/i.test(n)) return 'make-a'
  if (/\bturing\b/i.test(n) && orgId === 'microsoft') return 'turing'
  if (/\bstylegan/i.test(n)) return 'stylegan'
  if (/\bclip\b/i.test(n) && orgId === 'openai') return 'clip'
  if (/\bdit[- ]/i.test(n)) return 'dit'
  if (/\bllava\b/i.test(n)) return 'llava'
  if (/\bmercury\b/i.test(n) && orgId === 'other-industry') return 'mercury'
  if (/\bmorph[- ]?v/i.test(n)) return 'morph'
  if (/\blongcat\b/i.test(n)) return 'longcat'
  if (/\brelace\b/i.test(n)) return 'relace'
  if (/^a\.x\s+k/i.test(n)) return 'ax-k'
  if (/\bperceptron[- ]?mk/i.test(n)) return 'perceptron'
  if (/\bschematron\b/i.test(n)) return 'schematron'
  if (/\bternary[- ]?bonsai\b/i.test(n)) return 'ternary-bonsai'
  if (/\bflint\b/i.test(n) && orgId === 'other-industry') return 'flint'
  if (/(^|\b)(π0|pi-?0)/i.test(n) && orgId === 'physical-intelligence') return 'pi0'
  if (/^gen-[12]\b/i.test(n) && orgId === 'runway') return 'runway-gen'
  if (/\bsensechat\b/i.test(n)) return 'sensechat'
  if (/\byolo/i.test(n)) return 'yolo'
  if (/\b(sam[- ]?2|segment anything)\b/i.test(n)) return 'sam'
  if (/\bdino(v2)?\b/i.test(n) && orgId === 'meta-ai') return 'dino'
  if (/\bblip/i.test(n)) return 'blip'
  if (/\b(cogvlm|cogagent)\b/i.test(n)) return 'cogvlm'
  if (/\b(graphcast|gencast)\b/i.test(n)) return 'graphcast'
  if (/\brosettafold\b/i.test(n)) return 'rosettafold'
  if (/\bwave?2vec\b/i.test(n)) return 'wav2vec'
  if (/\bwizardlm\b/i.test(n)) return 'wizardlm'
  if (/\bvicuna\b/i.test(n)) return 'vicuna'
  if (/\bm?bart\b/i.test(n) && orgId === 'meta-ai') return 'bart'
  if (/\b(xlnet|transformer-xl)\b/i.test(n)) return 'xlnet'
  if (/\b(resnet|efficientnet|convnext)\b/i.test(n)) return 'resnet'
  if (/\b(openvla|octo)\b/i.test(n)) return 'openvla'
  if (/\b(extract|summarize|toolcall[- ]?fast)\b/i.test(n) && orgId === 'other-industry') return 'scaledown'
  if (/\bredpajama\b/i.test(n)) return 'redpajama'
  if (/\blfm[- ]?\d/i.test(n)) return 'lfm'
  if (/\bawd[- ]?lstm\b/i.test(n)) return 'awd-lstm'
  if (/\bmobilenet/i.test(n)) return 'mobilenet'
  if (/\bmogrifier\b/i.test(n)) return 'mogrifier'
  if (/^basic[- ]?l\b/i.test(n)) return 'basic'
  if (/\bmmlstm\b/i.test(n)) return 'mmlstm'
  if (/\bmesh[- ]?tensorflow\b/i.test(n)) return 'mesh-tensorflow'
  if (/^transformer$/i.test(n)) return 'transformer'
  return null
}

const MOE_GUARD_RE =
  /\b(moe|mixture[- ]of[- ]experts|experts?|sparse|switch|glam|gshard|active parameters|routed|a\d+(?:\.\d+)?b)\b|\b\d+x\d+(?:\.\d+)?b\b/i

const CONFIRMED_DENSE_FAMILIES = new Set<string>([
  'bert',
  't5',
  'chinchilla',
  'palm',
  'gemma',
  'olmo',
  'pythia',
  'phi',
  'opt',
  'bloom',
  'falcon',
  'yi',
  'internlm',
  'baichuan',
  'starcoder',
  'mpt',
  'gpt-neox',
  'vit',
  'clip',
  'whisper',
  'resnet',
  'retinanet',
  'resnext',
  'deeplab',
  'conformer',
  'contextnet',
  'esm',
  'alphafold',
  'stable-diffusion',
  'dit',
  'wav2vec',
  'bart',
  'xlnet',
  'codet5',
  'vicuna',
  'redpajama',
  'rosettafold',
  'graphcast',
  'dino',
  'sam',
  'blip',
  'yolo',
  'stylegan'
])

/**
 * Conservatively infers `params_active_b = params_total_b` and `architecture_type`
 * ONLY for confirmed non-MoE dense models; never guesses active parameters on MoEs.
 */
const EXPLICIT_DIFFUSION_NAME_RE =
  /\b(diffusion|ddpm|ldm|sdxl|sd3|dit[- /]|imagen|dall[-· ]?e[- ]?[23]|sora|veo|runway|gen-[12]|midjourney|flux|movie gen|w\.a\.l\.t|qwen-image|seedance|firefly|lyria|emu|ediff|adm|show-1|ctm|spar3d|gpt-image|chatgpt images|mai-image|nano banana|pixeldance|fugatto|make-a-video|gencast|chai-1|rdt-1b)\b/i

const EXPLICIT_VISION_CNN_RE =
  /\b(stylegan|biggan|wgan|srgan|pg-swgan|bigbigan|stargan|vqgan|projected-gan|xmc-gan|dncnn|edsr|moco|swin|mobilenet|efficientnet|nasnet|coatnet|shufflenet|senet|pyramidnet|wideresnet|lanet|dinov2|eva-01|bit-l|big-little-net|trinet)\b/i

const EXPLICIT_RL_POLICY_RE =
  /\b(alphago|alphazero|muzero|alphastar|openai five|dreamerv3|impala|dqn|curl|ti7 dota|robot parkour|agile soccer robot|dd-ppo|walking minotaur|6-act tether)\b|^swift$/i

const EXPLICIT_ENCODER_DECODER_RE = /\b(whisper|t5|ul2|longt5|prott5|parti|bart|codet5)\b/i

const EXPLICIT_ENCODER_ONLY_RE =
  /\b(hubert|w2v-bert|wav2vec|wave2vec|conformer|contextnet|data2vec-speech|bigssl|proberta|bert|esm)\b/i

const EXPLICIT_SSM_RE = /\b(mamba|hyenadna|jamba)\b/i

export const inferDenseActiveAndArch = (params: {
  readonly modelName: string
  readonly familyId: string | null
  readonly releaseDate: string
  readonly modalityClass: ModelRelease['modality_class']
  readonly paramsTotalB: number | null
  readonly paramsActiveB: number | null
  readonly paramsNotes: string
}): {
  readonly activeB: number | null
  readonly architectureType: ModelRelease['architecture_type']
} => {
  const { modelName, familyId, releaseDate, paramsTotalB, paramsActiveB, paramsNotes } = params
  const text = `${modelName} ${paramsNotes}`
  const isExplicitDenseName = /\(dense\)|\bdense baseline\b/i.test(modelName)
  const isExplicitMoe =
    !isExplicitDenseName &&
    ((paramsTotalB !== null && paramsActiveB !== null && paramsActiveB < paramsTotalB * 0.99) ||
      MOE_GUARD_RE.test(text))
  if (isExplicitMoe) {
    return { activeB: paramsActiveB, architectureType: 'moe' }
  }

  const inferNonMoeArch = (): ModelRelease['architecture_type'] => {
    if (EXPLICIT_SSM_RE.test(modelName)) return 'hybrid_ssm'
    if (EXPLICIT_RL_POLICY_RE.test(modelName)) return 'rl_policy'
    if (EXPLICIT_DIFFUSION_NAME_RE.test(modelName)) return 'diffusion'
    if (
      EXPLICIT_ENCODER_DECODER_RE.test(modelName) ||
      familyId === 't5' ||
      familyId === 'bart' ||
      familyId === 'codet5'
    ) {
      return 'encoder_decoder'
    }
    if (EXPLICIT_ENCODER_ONLY_RE.test(modelName) || familyId === 'bert' || familyId === 'esm') return 'encoder_only'
    if (
      EXPLICIT_VISION_CNN_RE.test(modelName) ||
      familyId === 'vit' ||
      familyId === 'resnet' ||
      familyId === 'retinanet' ||
      familyId === 'resnext' ||
      familyId === 'deeplab' ||
      familyId === 'yolo' ||
      familyId === 'mobilenet'
    ) {
      return 'vision_cnn'
    }
    return 'dense'
  }

  if (paramsActiveB !== null) {
    const isDenseEqual = paramsTotalB !== null && Math.abs(paramsActiveB - paramsTotalB) <= 0.01
    return { activeB: paramsActiveB, architectureType: isDenseEqual ? inferNonMoeArch() : null }
  }
  if (paramsTotalB === null) {
    if (EXPLICIT_DIFFUSION_NAME_RE.test(modelName)) return { activeB: null, architectureType: 'diffusion' }
    if (EXPLICIT_RL_POLICY_RE.test(modelName)) return { activeB: null, architectureType: 'rl_policy' }
    if (EXPLICIT_VISION_CNN_RE.test(modelName)) return { activeB: null, architectureType: 'vision_cnn' }
    return { activeB: null, architectureType: null }
  }

  const isLlamaDense = familyId === 'llama' && !/llama[- ]?4/i.test(modelName)
  const isConfirmedDenseFamily = (familyId !== null && CONFIRMED_DENSE_FAMILIES.has(familyId)) || isLlamaDense
  const isPre2024Dense =
    releaseDate < '2024-01-01' &&
    !/\b(gpt-4|gemini|grok|deepseek|mixtral|ernie|hunyuan|pangu|m6|wu dao|wudao|hyperclova|nllb)\b/i.test(modelName)

  if (isConfirmedDenseFamily || isPre2024Dense) {
    return { activeB: paramsTotalB, architectureType: inferNonMoeArch() }
  }
  return { activeB: null, architectureType: null }
}

const inferModalities = (
  domainRaw: string,
  taskRaw: string,
  modelName: string
): {
  readonly modality_class: ModelRelease['modality_class']
  readonly input_modalities: ModelRelease['input_modalities']
  readonly output_modalities: ModelRelease['output_modalities']
} => {
  const domains = domainRaw
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter((d) => d.length > 0)
  const dSet = new Set(domains)
  const combined = `${domainRaw} ${taskRaw} ${modelName}`.toLowerCase()

  const hasLang = dSet.has('language')
  const hasMulti = dSet.has('multimodal')
  const hasVision = dSet.has('vision')
  const hasImgGen = dSet.has('image generation')
  const hasVideo = dSet.has('video')
  const hasAudio = dSet.has('audio') || dSet.has('speech')
  const hasBio =
    dSet.has('biology') ||
    dSet.has('medicine') ||
    dSet.has('earth science') ||
    dSet.has('materials') ||
    dSet.has('materials science')
  const hasGames = dSet.has('games')
  const hasRec = dSet.has('recommendation')
  const has3d = dSet.has('3d modeling')
  const hasOtherNonLang = dSet.has('other') && !hasLang
  const is3dDiffusion = has3d && /spar3d|point[- ]aware[- ]3d/i.test(modelName)
  const isSciMath = dSet.has('mathematics') && !hasLang && !hasMulti && /alphageometry/i.test(modelName)
  const hasRobotics = dSet.has('robotics')

  const inputs = new Set<ModelRelease['input_modalities'][number]>()
  const outputs = new Set<ModelRelease['output_modalities'][number]>()

  if (hasLang || hasMulti) {
    inputs.add('text')
    outputs.add('text')
  }
  if (/\b(code|codex|coder|starcoder|santacoder|codellama|swe)\b/i.test(combined)) {
    inputs.add('code')
    outputs.add('code')
  }
  if (hasVision) {
    inputs.add('image')
    if (!hasLang && !hasImgGen && !hasVideo) outputs.add('text')
  }
  if (hasImgGen) {
    inputs.add('text')
    outputs.add('image')
  }
  if (hasVideo) {
    inputs.add('video')
    outputs.add(hasMulti && hasLang ? 'text' : 'video')
  }
  if (hasAudio) {
    inputs.add('audio')
    outputs.add(dSet.has('speech') && !hasMulti ? 'text' : 'audio')
  }
  if (hasBio) {
    inputs.add('bio_sequence')
    outputs.add('bio_sequence')
  }
  if (hasRobotics) {
    inputs.add('image')
    outputs.add('robotics_action')
  }
  if (/computer use|gui|operator/i.test(combined)) {
    inputs.add('gui_screen')
  }
  if (inputs.size === 0) inputs.add('text')
  if (outputs.size === 0) outputs.add('text')

  let modality_class: ModelRelease['modality_class'] = 'llm_text'
  if (hasRobotics) {
    modality_class = 'robotics_vla'
  } else if ((hasImgGen || hasVideo || hasAudio || is3dDiffusion) && !hasLang && !hasMulti) {
    modality_class = 'diffusion_media'
  } else if ((hasBio || hasGames || hasRec || has3d || hasOtherNonLang || isSciMath) && !hasLang && !hasMulti) {
    modality_class = 'scientific_domain'
  } else if (/computer use|operator/i.test(combined)) {
    modality_class = 'computer_use_agent'
  } else if (hasMulti || (hasLang && (hasVision || hasAudio || hasVideo))) {
    modality_class = 'omni_multimodal'
  } else if (/(^|\b)(o1|o3|o4|deepseek-r1|qwq|think|reasoning)\b/i.test(modelName)) {
    modality_class = 'llm_reasoning'
  } else if (/\b(code|codex|coder|starcoder|santacoder|codellama|devstral)\b/i.test(modelName)) {
    modality_class = 'llm_code'
  } else if (!hasLang && hasVision) {
    modality_class = 'scientific_domain'
  }

  return {
    modality_class,
    input_modalities: Array.from(inputs),
    output_modalities: Array.from(outputs)
  }
}

export const inferOpenness = (
  accessibility: string
): { readonly openness_level: ModelRelease['openness_level']; readonly license_spdx: string } => {
  const norm = accessibility.trim().toLowerCase()
  if (norm === 'open weights (unrestricted)') {
    return { openness_level: 'L2_open_weights_permissive', license_spdx: 'Open-Weights-Unrestricted' }
  }
  if (norm === 'open weights (non-commercial)') {
    return { openness_level: 'L1_open_weights_restricted', license_spdx: 'Non-Commercial-Research' }
  }
  if (norm === 'open weights (restricted use)') {
    return { openness_level: 'L1_open_weights_restricted', license_spdx: 'Open-Weights-Restricted' }
  }
  return { openness_level: 'L0_closed_api', license_spdx: 'Proprietary' }
}

const mapEstimationMethod = (raw: string | undefined): TrainingComputeRecord['estimation_method'] => {
  const norm = (raw ?? '').toLowerCase()
  if (norm.includes('reported')) return 'disclosed_exact'
  if (norm.includes('hardware')) return 'hardware_x_time'
  if (norm.includes('operation counting')) return 'chinchilla_model'
  return 'epoch_estimate'
}

const mapConfidence = (raw: string | undefined): TrainingComputeRecord['confidence'] => {
  const norm = (raw ?? '').trim().toLowerCase()
  if (norm === 'confident') return 'high'
  if (norm === 'likely') return 'medium'
  return 'low'
}

export const extractUnitSafeTokensTrillions = (row: CsvRow): number | null => {
  const rawSize = parsePositiveNumber(row['Training dataset size (total)'])
  if (rawSize === null) return null
  const domain = (row.Domain ?? '').toLowerCase()
  const notes = (row['Dataset size notes'] ?? '').toLowerCase()
  const isTokenUnit = domain.includes('language') || /\btokens?\b/.test(notes)
  if (!isTokenUnit) return null
  return roundPrecision(rawSize / 1e12, 6)
}

export const sanitizeFlopBounds = (
  model: string,
  rawLow: number | null,
  rawMid: number | null,
  rawHigh: number | null
): {
  readonly low: number | null
  readonly mid: number | null
  readonly high: number | null
  readonly anomaly: EpochFlopBoundAnomaly | null
} => {
  let low = rawLow
  let high = rawHigh
  const mid = rawMid
  let anomaly: EpochFlopBoundAnomaly | null = null

  if (low !== null && mid !== null && low > mid) {
    anomaly = { model, low, mid, high, reason: `upstream low (${low}) > mid (${mid}); dropped low to null` }
    low = null
  }
  if (mid !== null && high !== null && mid > high) {
    anomaly = { model, low: rawLow, mid, high, reason: `upstream mid (${mid}) > high (${high}); dropped high to null` }
    high = null
  }
  if (low !== null && high !== null && low > high) {
    anomaly = {
      model,
      low: rawLow,
      mid,
      high: rawHigh,
      reason: `upstream low (${rawLow}) > high (${rawHigh}); dropped bounds to null`
    }
    low = null
    high = null
  }
  return { low, mid, high, anomaly }
}

export const computeAcademicShareByYear = (notableRows: readonly CsvRow[]): EpochAcademicSharePoint[] => {
  const byYear = new Map<number, { total: number; pureAcad: number; collab: number; pureInd: number }>()

  for (const row of notableRows) {
    const pubDate = (row['Publication date'] ?? '').trim()
    if (!ISO_DATE_RE.test(pubDate)) continue
    const year = Number(pubDate.slice(0, 4))
    if (year < MIN_YEAR) continue

    const rawCat = (row['Organization categorization'] ?? '').trim()
    if (rawCat.length === 0) continue

    const cats = new Set(
      rawCat
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c.length > 0)
    )
    const hasAcad = cats.has('Academia')
    const hasInd = cats.has('Industry')

    const bucket = byYear.get(year) ?? { total: 0, pureAcad: 0, collab: 0, pureInd: 0 }
    bucket.total += 1
    if (hasAcad && !hasInd) bucket.pureAcad += 1
    else if (hasAcad && hasInd) bucket.collab += 1
    else if (hasInd && !hasAcad) bucket.pureInd += 1
    byYear.set(year, bucket)
  }

  return Array.from(byYear.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, b]) => {
      const denom = b.total || 1
      return {
        year,
        totalCategorized: b.total,
        pureAcademicCount: b.pureAcad,
        collabCount: b.collab,
        pureIndustryCount: b.pureInd,
        pureAcademicPct: round2((100 * b.pureAcad) / denom),
        collabPct: round2((100 * b.collab) / denom),
        anyAcademicPct: round2((100 * (b.pureAcad + b.collab)) / denom),
        pureIndustryPct: round2((100 * b.pureInd) / denom)
      }
    })
}

const buildSummary = (row: CsvRow): string => {
  const abstract = (row.Abstract ?? '').replace(/\s+/g, ' ').trim()
  if (abstract.length >= 40) {
    return abstract.length <= 520 ? abstract : `${abstract.slice(0, 517).trimEnd()}...`
  }
  const parts: string[] = []
  const org = (row.Organization ?? '').replace(/\s+/g, ' ').trim()
  const domain = (row.Domain ?? '').replace(/\s+/g, ' ').trim()
  const criteria = (row['Notability criteria'] ?? '').replace(/\s+/g, ' ').trim()
  if (org.length > 0) parts.push(`Org: ${org}`)
  if (domain.length > 0) parts.push(`Domain: ${domain}`)
  if (criteria.length > 0) parts.push(`Epoch criteria: ${criteria}`)
  const text = parts.join(' | ')
  return text.length > 0 ? text.slice(0, 400) : 'Ingested from Epoch AI Notable/All AI Models.'
}

export interface EpochModelsUrls {
  readonly notableUrl?: string
  readonly allUrl?: string
}

export const createEpochModelsAdapter = (urls: EpochModelsUrls = {}): SyncAdapter => {
  const notableUrl = urls.notableUrl ?? EPOCH_NOTABLE_MODELS_URL
  const allUrl = urls.allUrl ?? EPOCH_ALL_MODELS_URL

  return {
    id: 'epoch-models',
    providerId: 'epoch-models',
    description:
      'Epoch AI Notable & All AI Models (CC BY 4.0): Tier-2 models, FLOP/hardware compute bounds, and 2017+ Academic vs. Industry share',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const [notableRes, allRes] = await Promise.all([
        ctx.http.fetch({
          providerId: 'epoch-models',
          url: notableUrl,
          slug: 'notable-ai-models',
          extension: 'csv',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'epoch-models',
          url: allUrl,
          slug: 'all-ai-models',
          extension: 'csv',
          signal: ctx.signal
        })
      ])

      const notableRows = parseCsvObjects(notableRes.text())
      const allRows = parseCsvObjects(allRes.text())

      const notableByName = new Map<string, CsvRow>()
      for (const row of notableRows) {
        const name = (row.Model ?? '').trim()
        if (name.length > 0 && !notableByName.has(name)) {
          notableByName.set(name, row)
        }
      }

      const capturedDate = notableRes.fetchedAt.slice(0, 10)
      const notableSourceId = sanitizeSlug(`src-epoch-notable-ai-models-${capturedDate}`, 100)
      const allSourceId = sanitizeSlug(`src-epoch-all-ai-models-${capturedDate}`, 100)

      const maxPubDate = (rows: readonly CsvRow[]): string => {
        let best = '2017-01-01'
        for (const r of rows) {
          const d = (r['Publication date'] ?? '').trim()
          if (ISO_DATE_RE.test(d) && d > best) best = d
        }
        return best
      }

      const sources: PrimarySource[] = [
        {
          source_id: notableSourceId,
          source_kind: 'dataset',
          title: `Epoch AI Notable AI Models Dataset Snapshot (${capturedDate})`,
          authors_or_org: 'Epoch AI',
          published_at: maxPubDate(notableRows),
          captured_at: notableRes.fetchedAt,
          canonical_url: notableUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: notableRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: allSourceId,
          source_kind: 'dataset',
          title: `Epoch AI All AI Models Dataset Snapshot (${capturedDate})`,
          authors_or_org: 'Epoch AI',
          published_at: maxPubDate(allRows),
          captured_at: allRes.fetchedAt,
          canonical_url: allUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: allRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Deduplicate all_ai_models by exact Model name (preferring notable or earlier occurrence)
      ctx.prisma.recordIdentified(allRows.length)
      const dedupedRows: CsvRow[] = []
      const seenModelNames = new Set<string>()
      let dedupedCount = 0

      for (const row of allRows) {
        const name = (row.Model ?? '').trim()
        if (name.length === 0) {
          dedupedCount += 1
          continue
        }
        if (seenModelNames.has(name)) {
          dedupedCount += 1
          continue
        }
        seenModelNames.add(name)
        dedupedRows.push(row)
      }
      ctx.prisma.recordDeduplicated(dedupedCount)
      ctx.prisma.recordScreened(dedupedRows.length)

      const modelsTier2: ModelRelease[] = []
      const newAliases: EntityAlias[] = []
      const computeRecords: TrainingComputeRecord[] = []

      const usedModelIds = new Set<string>()
      const usedComputeIds = new Set<string>()
      const emittedAliasNames = new Set<string>()
      const tier1ModelIds = new Set(
        loadCanonicalTable(ctx.rootDir, 'models')
          .map((r) => r.id)
          .filter((id): id is string => typeof id === 'string')
      )
      const existingTier2ById = new Map<string, Readonly<Record<string, unknown>>>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'models_tier2')) {
        if (typeof row.id === 'string') existingTier2ById.set(row.id, row)
      }
      const GENERIC_LICENSES = new Set([
        'Proprietary',
        'Open-Weights',
        'Open-Weights-Unrestricted',
        'Open-Weights-Restricted',
        'Unknown'
      ])

      for (const allRow of dedupedRows) {
        const modelName = (allRow.Model ?? '').trim()
        const notableRow = notableByName.get(modelName)
        const merged: CsvRow = notableRow ? { ...notableRow, ...allRow } : allRow

        const pubDate = (merged['Publication date'] ?? '').trim()
        if (!ISO_DATE_RE.test(pubDate)) {
          ctx.prisma.recordExcluded('invalid_publication_date', 1)
          continue
        }
        const year = Number(pubDate.slice(0, 4))
        if (year < MIN_YEAR) {
          ctx.prisma.recordExcluded('out_of_timeframe', 1)
          continue
        }

        // Probe existing model alias non-destructively, distinguishing Tier-1 (models.yaml) from existing Tier-2 aliases
        const aliasHit = ctx.aliases.lookup('model', 'epoch-models', modelName)
        const isMatchedAlias =
          aliasHit.resolved && (aliasHit.matchKind === 'alias_exact' || aliasHit.matchKind === 'alias_case_insensitive')
        const isExistingTier1 = isMatchedAlias && tier1ModelIds.has(aliasHit.canonicalId)

        const isNotable = notableRow !== undefined
        const isFrontier = (merged['Frontier model'] ?? '').trim().length > 0
        const isFoundation = (merged['Foundation model'] ?? '').trim().length > 0

        if (!isNotable && !isFrontier && !isFoundation && !isExistingTier1) {
          ctx.prisma.recordExcluded('below_notability_threshold', 1)
          continue
        }

        ctx.prisma.recordIncluded(1)

        // Resolve canonical organization (primary listed org -> aliases.yaml -> umbrella fallback)
        const primaryOrgRaw = (merged.Organization ?? '').split(',')[0]?.trim() ?? ''
        let orgId: string
        if (primaryOrgRaw.length > 0) {
          const orgHit = ctx.aliases.resolve('org', 'epoch-models', primaryOrgRaw)
          orgId = orgHit.resolved ? orgHit.canonicalId : inferFallbackOrgId(merged['Organization categorization'] ?? '')
        } else {
          orgId = inferFallbackOrgId(merged['Organization categorization'] ?? '')
        }

        let canonicalModelId: string
        if (isExistingTier1) {
          canonicalModelId = aliasHit.canonicalId
        } else {
          if (isMatchedAlias) {
            canonicalModelId = aliasHit.canonicalId
            usedModelIds.add(canonicalModelId)
          } else {
            const baseSlug = sanitizeModelSlug(modelName)
            let candidateId = `${orgId}/${baseSlug}`
            if (usedModelIds.has(candidateId)) {
              candidateId = `${orgId}/${baseSlug}-${year}`
            }
            let suffix = 2
            while (usedModelIds.has(candidateId)) {
              candidateId = `${orgId}/${baseSlug}-${year}-${suffix}`
              suffix += 1
            }
            usedModelIds.add(candidateId)
            canonicalModelId = candidateId
          }

          const paramsTotalRaw = parsePositiveNumber(merged.Parameters)
          const paramsActiveRaw = parsePositiveNumber(merged['Active parameters'])
          const { modality_class, input_modalities, output_modalities } = inferModalities(
            merged.Domain ?? '',
            merged.Task ?? '',
            modelName
          )
          const { openness_level: rawOpenness, license_spdx: rawLicense } = inferOpenness(
            merged['Model accessibility'] ?? ''
          )
          const existing = existingTier2ById.get(canonicalModelId)
          const existingCtx =
            typeof existing?.context_window_tokens === 'number' && existing.context_window_tokens > 0
              ? existing.context_window_tokens
              : null
          const existingLicense = typeof existing?.license_spdx === 'string' ? existing.license_spdx : null
          const existingOpenness =
            typeof existing?.openness_level === 'string'
              ? (existing.openness_level as ModelRelease['openness_level'])
              : null
          const preserveVerifiedLicense =
            existingLicense !== null && !GENERIC_LICENSES.has(existingLicense) && existingOpenness !== null
          const openness_level = preserveVerifiedLicense
            ? existingOpenness
            : existingOpenness === 'L1_open_weights_restricted' && rawOpenness === 'L2_open_weights_permissive'
              ? existingOpenness
              : rawOpenness
          const license_spdx = preserveVerifiedLicense ? existingLicense : rawLicense
          const baseSourceId = isNotable ? notableSourceId : allSourceId
          const existingSources = Array.isArray(existing?.primary_source_ids)
            ? existing.primary_source_ids.filter((s): s is string => typeof s === 'string')
            : []
          const primarySourceIds = existingSources.includes(baseSourceId)
            ? existingSources
            : [...existingSources, baseSourceId]

          const existingParamsTotal =
            typeof existing?.params_total_b === 'number' && existing.params_total_b > 0 ? existing.params_total_b : null
          const existingParamsActive =
            typeof existing?.params_active_b === 'number' && existing.params_active_b > 0
              ? existing.params_active_b
              : null
          const inferredParams = inferParamsFromModelName(`${modelName} ${canonicalModelId}`)
          const rawTotalB = paramsTotalRaw !== null ? roundPrecision(paramsTotalRaw / 1e9, 6) : null
          const rawActiveB = paramsActiveRaw !== null ? roundPrecision(paramsActiveRaw / 1e9, 6) : null
          const isCrossNameAlias =
            existing !== undefined &&
            typeof existing.id === 'string' &&
            existing.id !== `${orgId}/${sanitizeModelSlug(modelName)}`
          const resolvedTotalB =
            isCrossNameAlias && existingParamsTotal !== null
              ? existingParamsTotal
              : (rawTotalB ?? existingParamsTotal ?? inferredParams.totalB)
          const initialActiveB =
            rawActiveB ?? existingParamsActive ?? (rawTotalB === null ? inferredParams.activeB : null)
          const existingFamily = typeof existing?.family_id === 'string' ? existing.family_id : null
          const resolvedFamilyId = existingFamily ?? inferFamilyId(modelName, orgId)
          const existingArchType =
            typeof existing?.architecture_type === 'string'
              ? (existing.architecture_type as ModelRelease['architecture_type'])
              : null
          const denseInf = inferDenseActiveAndArch({
            modelName,
            familyId: resolvedFamilyId,
            releaseDate: pubDate,
            modalityClass: modality_class,
            paramsTotalB: resolvedTotalB,
            paramsActiveB: initialActiveB,
            paramsNotes: merged['Parameters notes'] ?? ''
          })
          const resolvedActiveB = initialActiveB ?? denseInf.activeB
          const safeActiveB =
            resolvedTotalB !== null && resolvedActiveB !== null && resolvedActiveB > resolvedTotalB
              ? null
              : resolvedActiveB
          const resolvedArchType = existingArchType ?? denseInf.architectureType

          // Resolve parent_model_id from Epoch 'Base model' column when canonical parent exists and differs
          const existingParent = typeof existing?.parent_model_id === 'string' ? existing.parent_model_id : null
          let resolvedParentId: string | null = existingParent
          if (!resolvedParentId) {
            const rawBase = (merged['Base model'] ?? '').split(',')[0]?.trim() ?? ''
            if (rawBase.length > 0) {
              const baseHit = ctx.aliases.lookup('model', 'epoch-models', rawBase)
              if (
                baseHit.resolved &&
                baseHit.canonicalId !== canonicalModelId &&
                (tier1ModelIds.has(baseHit.canonicalId) || existingTier2ById.has(baseHit.canonicalId))
              ) {
                resolvedParentId = baseHit.canonicalId
              }
            }
          }

          const existingSummary = typeof existing?.summary === 'string' ? existing.summary : null
          const isExistingThinTemplate =
            existingSummary === null ||
            /^(Org:|Domain:|Epoch criteria:|Ingested from Epoch AI|Auto-registered from Epoch|Ingested from OpenRouter API)/.test(
              existingSummary
            )
          const freshSummary = buildSummary(merged)
          const resolvedSummary = !isExistingThinTemplate
            ? existingSummary
            : isCrossNameAlias &&
                existingSummary &&
                !/^(Org:|Domain:|Auto-registered|Ingested from)/.test(existingSummary)
              ? existingSummary
              : freshSummary

          const postTrainingTags: ModelRelease['post_training_tags'] = []
          if (modality_class === 'llm_reasoning') postTrainingTags.push('rlvr_grpo', 'ttc')
          if (modality_class === 'computer_use_agent') postTrainingTags.push('computer_use')
          if (/distill/i.test(modelName)) postTrainingTags.push('distilled')

          modelsTier2.push({
            id: canonicalModelId,
            family_id: resolvedFamilyId,
            org_id: orgId,
            era_id: inferEraId(pubDate, modelName),
            tier: 2,
            name: isCrossNameAlias && typeof existing.name === 'string' ? existing.name : modelName,
            release_date: pubDate,
            parent_model_id: resolvedParentId,
            modality_class:
              typeof existing?.modality_class === 'string' &&
              (isCrossNameAlias ||
                existing.modality_class === 'diffusion_media' ||
                existing.modality_class === 'scientific_domain' ||
                existing.modality_class === 'omni_multimodal')
                ? (existing.modality_class as ModelRelease['modality_class'])
                : modality_class,
            input_modalities:
              Array.isArray(existing?.input_modalities) && existing.input_modalities.length > 0
                ? (existing.input_modalities as ModelRelease['input_modalities'])
                : input_modalities,
            output_modalities:
              Array.isArray(existing?.output_modalities) && existing.output_modalities.length > 0
                ? (existing.output_modalities as ModelRelease['output_modalities'])
                : output_modalities,
            openness_level,
            license_spdx,
            architecture_type: resolvedArchType,
            is_standalone_release: existing?.is_standalone_release === true,
            params_total_b: resolvedTotalB,
            params_active_b: safeActiveB,
            context_window_tokens: existingCtx,
            effective_context_95pct: null,
            post_training_tags: postTrainingTags,
            consumer_hw_runnable_date: null,
            primary_source_ids: primarySourceIds,
            summary: resolvedSummary
          })

          if (!emittedAliasNames.has(modelName)) {
            emittedAliasNames.add(modelName)
            newAliases.push({
              canonical_id: canonicalModelId,
              entity_type: 'model',
              provider_id: 'epoch-models',
              external_id: modelName
            })
          }
        }

        // Build TrainingComputeRecord if any empirical resource field is present
        const rawLow = parsePositiveNumber(merged['Training compute lower bound'])
        const rawMid = parsePositiveNumber(merged['Training compute (FLOP)'])
        const rawHigh = parsePositiveNumber(merged['Training compute upper bound'])
        const bounds = sanitizeFlopBounds(modelName, rawLow, rawMid, rawHigh)

        const tokensTrillions = extractUnitSafeTokensTrillions(merged)
        const hardwareRaw = (merged['Training hardware'] ?? '').replace(/\s+/g, ' ').trim()
        const hardwareType = hardwareRaw.length > 0 ? hardwareRaw : null
        const chipCountRaw = parsePositiveNumber(merged['Hardware quantity'])
        const chipCountEst = chipCountRaw !== null && chipCountRaw >= 1 ? Math.round(chipCountRaw) : null
        const powerWatts = parsePositiveNumber(merged['Training power draw (W)'])
        const trainingPowerMw = powerWatts !== null ? roundPrecision(powerWatts / 1e6, 6) : null
        const costUsd =
          parsePositiveNumber(merged['Training compute cost (2023 USD)']) ??
          parsePositiveNumber(notableRow?.['Training compute cost (cloud)']) ??
          parsePositiveNumber(notableRow?.['Training compute cost (upfront)'])

        const hasComputeEvidence =
          bounds.low !== null ||
          bounds.mid !== null ||
          bounds.high !== null ||
          tokensTrillions !== null ||
          hardwareType !== null ||
          chipCountEst !== null ||
          trainingPowerMw !== null ||
          costUsd !== null

        if (hasComputeEvidence) {
          const algoTags: string[] = []
          const numFmt = (merged['Numerical format'] ?? '').trim()
          if (numFmt.length > 0) {
            for (const fmt of numFmt.split(',')) {
              const tag = sanitizeSlug(fmt, 24)
              if (tag.length > 0 && tag !== 'payload' && !algoTags.includes(tag)) algoTags.push(tag)
            }
          }
          const paramsTotalRaw = parsePositiveNumber(merged.Parameters)
          const paramsActiveRaw = parsePositiveNumber(merged['Active parameters'])
          if (paramsTotalRaw !== null && paramsActiveRaw !== null && paramsActiveRaw < paramsTotalRaw) {
            algoTags.push('sparse_moe')
          }
          if (parsePositiveNumber(merged['Post-training compute (FLOP)']) !== null) {
            algoTags.push('post_training_compute_tracked')
          }
          if (isFrontier) algoTags.push('epoch_frontier')
          if (isFoundation) algoTags.push('epoch_foundation')

          const candidateCompute: TrainingComputeRecord = {
            record_id: sanitizeSlug(`comp-epoch-${canonicalModelId.replace('/', '-')}`, 110),
            model_id: canonicalModelId,
            training_flops_low: bounds.low,
            training_flops_mid: bounds.mid,
            training_flops_high: bounds.high,
            training_tokens_trillions: tokensTrillions,
            hardware_type: hardwareType,
            chip_count_est: chipCountEst,
            training_power_mw: trainingPowerMw,
            training_cost_usd_est: costUsd !== null ? Math.round(costUsd) : null,
            algo_efficiency_tags: algoTags,
            energy_joules_per_task_est: null,
            estimation_method: mapEstimationMethod(merged['Training compute estimation method']),
            confidence: mapConfidence(merged.Confidence),
            source_id: isNotable ? notableSourceId : allSourceId
          }

          // Deduplicate when multiple Epoch rows alias to the same canonicalModelId (e.g. Base + Instruct twins)
          const existingIdx = computeRecords.findIndex((r) => r.model_id === canonicalModelId)
          const prev = existingIdx >= 0 ? computeRecords[existingIdx] : undefined
          if (!prev) {
            usedComputeIds.add(candidateCompute.record_id)
            computeRecords.push(candidateCompute)
          } else {
            const richness = (r: TrainingComputeRecord): number =>
              (r.training_tokens_trillions !== null ? 10 : 0) +
              (r.training_flops_mid !== null ? 4 : 0) +
              (r.hardware_type !== null ? 2 : 0) +
              (r.training_power_mw !== null ? 1 : 0) +
              (r.training_cost_usd_est !== null ? 1 : 0) +
              (r.confidence === 'high' ? 2 : r.confidence === 'medium' ? 1 : 0)
            const [primary, secondary] =
              richness(candidateCompute) > richness(prev) ? [candidateCompute, prev] : [prev, candidateCompute]
            computeRecords[existingIdx] = {
              ...primary,
              record_id: prev.record_id,
              training_flops_low: primary.training_flops_low ?? secondary.training_flops_low,
              training_flops_mid: primary.training_flops_mid ?? secondary.training_flops_mid,
              training_flops_high: primary.training_flops_high ?? secondary.training_flops_high,
              training_tokens_trillions: primary.training_tokens_trillions ?? secondary.training_tokens_trillions,
              hardware_type: primary.hardware_type ?? secondary.hardware_type,
              chip_count_est: primary.chip_count_est ?? secondary.chip_count_est,
              training_power_mw: primary.training_power_mw ?? secondary.training_power_mw,
              training_cost_usd_est: primary.training_cost_usd_est ?? secondary.training_cost_usd_est,
              algo_efficiency_tags: Array.from(
                new Set([...primary.algo_efficiency_tags, ...secondary.algo_efficiency_tags])
              )
            }
          }
        }
      }

      // Compute 2017-2026 global Academic vs. Industry Frontier Share from Notable AI Models
      const academicSeries = computeAcademicShareByYear(notableRows)
      const metascienceRows: MetascienceTfpSeriesInput[] = academicSeries.map((pt) => ({
        record_id: `epoch-acad-share-global-${pt.year}`,
        country_iso2: 'GLOBAL',
        year: pt.year,
        tfp_index: null,
        rd_spend_pct_gdp: null,
        researchers_per_million: null,
        novel_fda_nme_approvals: null,
        patent_cd_disruptiveness_index: null,
        academic_share_of_frontier_ai_pct: pt.pureAcademicPct,
        industry_academic_collab_share_pct: pt.collabPct,
        source_id: notableSourceId
      }))

      return {
        databasesQueried: ['epoch-models'],
        searchQueryExact: `GET ${notableUrl} + ${allUrl} | filter: year>=2017 && (notable || frontier || foundation)`,
        tables: {
          sources,
          models_tier2: modelsTier2,
          aliases: newAliases,
          compute: computeRecords,
          metascience_tfp: metascienceRows
        }
      }
    }
  }
}

export const epochModelsAdapter: SyncAdapter = createEpochModelsAdapter()
