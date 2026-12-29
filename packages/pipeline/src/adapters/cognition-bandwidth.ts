import type { HumanAiBandwidthBenchmark, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_BANDWIDTH_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_BANDWIDTH_PROVIDER_ID = 'cognition-bandwidth-sources'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-29T00:00:00Z'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

/** Single-source-of-truth token-to-linguistic conversion constants (Shannon entropy, never raw UTF-8 32 bits/tok). */
export const WORDS_PER_TOKEN = 0.75
export const TOK_S_TO_WPM = WORDS_PER_TOKEN * 60
export const SHANNON_BITS_PER_TOKEN_LOW = 4.0
export const SHANNON_BITS_PER_TOKEN_MID = 5.5
export const SHANNON_BITS_PER_TOKEN_HIGH = 10.0

interface OpenAlexWorkJson {
  readonly id?: string
  readonly doi?: string | null
  readonly title?: string | null
  readonly display_name?: string | null
  readonly publication_date?: string | null
  readonly publication_year?: number | null
  readonly cited_by_count?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
  readonly authorships?: readonly {
    readonly author?: { readonly display_name?: string | null }
  }[]
  readonly primary_location?: {
    readonly source?: { readonly display_name?: string | null } | null
  } | null
}

export interface CognitionBandwidthOpenAlexSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string | null
  readonly expectedTitleFragment?: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface CognitionBandwidthGithubSpec {
  readonly source_id: string
  readonly url: string
  readonly source_kind: PrimarySource['source_kind']
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
  readonly slug: string
  readonly extension: 'json' | 'conf' | 'md'
}

export interface MlperfV60Metrics {
  readonly submissionId: string
  readonly totalAccelerators: number
  readonly tgpWattsPerGpu: number
  readonly hasPower: boolean
  readonly deepseekR1RackTokS: number
  readonly deepseekR1GpuTokS: number
  readonly llama405bRackTokS: number
  readonly llama405bGpuTokS: number
  readonly gptOss120bRackTokS: number
  readonly gptOss120bGpuTokS: number
}

export interface MlperfLoadgenSlaMetrics {
  readonly deepseekR1InteractiveTtftMs: number
  readonly llama405bInteractiveTtftMs: number
  readonly gptOss120bInteractiveTpotMs: number
  readonly llama8bInteractiveTpotMs: number
}

export interface DeepSeekOpenInfraMetrics {
  readonly outputSpeedLowTokS: number
  readonly outputSpeedHighTokS: number
  readonly outputSpeedMidTokS: number
  readonly kvCacheHitPct: number
  readonly nodePrefillTotalTokS: number
  readonly nodePrefillUncachedTokS: number
  readonly nodeDecodeTokS: number
}

export interface ParsedSiliconBandwidthMetrics {
  readonly mlperf: MlperfV60Metrics
  readonly loadgen: MlperfLoadgenSlaMetrics
  readonly deepseek: DeepSeekOpenInfraMetrics
}

/**
 * 27 live-verified OpenAlex CC0 work records (1951-2025) backing P8.02 human I/O & silicon-systems baselines.
 * DOI-less Brown et al. (1992) W2149741699 is mechanically locked via expectedTitleFragment.
 */
export const COGNITION_BANDWIDTH_OPENALEX_SPECS: readonly CognitionBandwidthOpenAlexSpec[] = [
  {
    source_id: 'src-p802-potter-2014',
    openAlexId: 'W1981794758',
    expectedDoi: '10.3758/s13414-013-0605-z',
    fallbackTitle: 'Detecting meaning in RSVP at 13 ms per picture',
    fallbackAuthors:
      'Mary C. Potter, Brad Wyble, Carl Erick Hagmann, Emily S. McCourt (Attention, Perception, & Psychophysics)',
    fallbackPublishedAt: '2013-12-28',
    slug: 'oa-w1981794758-potter-2014'
  },
  {
    source_id: 'src-p802-kirchner-thorpe-2006',
    openAlexId: 'W2129673518',
    expectedDoi: '10.1016/j.visres.2005.10.002',
    fallbackTitle: 'Ultra-rapid object detection with saccadic eye movements: Visual processing speed revisited',
    fallbackAuthors: 'Holle Kirchner, Simon J. Thorpe (Vision Research)',
    fallbackPublishedAt: '2005-11-15',
    slug: 'oa-w2129673518-kirchner-thorpe-2006'
  },
  {
    source_id: 'src-p802-crouzet-2010',
    openAlexId: 'W2107032718',
    expectedDoi: '10.1167/10.4.16',
    fallbackTitle: 'Fast saccades toward faces: Face detection in just 100 ms',
    fallbackAuthors: 'Sébastien M. Crouzet, Holle Kirchner, Simon J. Thorpe (Journal of Vision)',
    fallbackPublishedAt: '2010-04-01',
    slug: 'oa-w2107032718-crouzet-2010'
  },
  {
    source_id: 'src-p802-liu-kreiman-2009',
    openAlexId: 'W2117406337',
    expectedDoi: '10.1016/j.neuron.2009.02.025',
    fallbackTitle:
      'Timing, Timing, Timing: Fast Decoding of Object Information from Intracranial Field Potentials in Human Visual Cortex',
    fallbackAuthors: 'Hesheng Liu, Yigal Agam, Joseph R. Madsen, Gabriel Kreiman (Neuron)',
    fallbackPublishedAt: '2009-04-01',
    slug: 'oa-w2117406337-liu-kreiman-2009'
  },
  {
    source_id: 'src-p802-pellegrino-2011',
    openAlexId: 'W2026356512',
    expectedDoi: '10.1353/lan.2011.0057',
    fallbackTitle: 'A cross-language perspective on speech information rate',
    fallbackAuthors: 'François Pellegrino, Christophe Coupé, Egidio Marsico (Language)',
    fallbackPublishedAt: '2011-09-01',
    slug: 'oa-w2026356512-pellegrino-2011'
  },
  {
    source_id: 'src-p802-rayner-2016',
    openAlexId: 'W2272351350',
    expectedDoi: '10.1177/1529100615623267',
    fallbackTitle: 'So Much to Read, So Little Time: How Do We Read, and Can Speed Reading Help?',
    fallbackAuthors:
      'Keith Rayner, Elizabeth R. Schotter, Michael E. J. Masson, Mary C. Potter, Rebecca Treiman (Psychological Science in the Public Interest)',
    fallbackPublishedAt: '2016-01-14',
    slug: 'oa-w2272351350-rayner-2016'
  },
  {
    source_id: 'src-p802-foulke-sticht-1969',
    openAlexId: 'W2150982281',
    expectedDoi: '10.1037/h0027575',
    fallbackTitle: 'Review of research on the intelligibility and comprehension of accelerated speech',
    fallbackAuthors: 'Emerson Foulke, Thomas G. Sticht (Psychological Bulletin)',
    fallbackPublishedAt: '1969-07-01',
    slug: 'oa-w2150982281-foulke-sticht-1969'
  },
  {
    source_id: 'src-p802-heavey-hurlburt-2008',
    openAlexId: 'W2163474444',
    expectedDoi: '10.1016/j.concog.2007.12.006',
    fallbackTitle: 'The phenomena of inner experience',
    fallbackAuthors: 'Christopher L. Heavey, Russell T. Hurlburt (Consciousness and Cognition)',
    fallbackPublishedAt: '2008-02-08',
    slug: 'oa-w2163474444-heavey-hurlburt-2008'
  },
  {
    source_id: 'src-p802-perrone-bertolotti-2014',
    openAlexId: 'W1968158650',
    expectedDoi: '10.1016/j.bbr.2013.12.034',
    fallbackTitle:
      'What is that little voice inside my head? Inner speech phenomenology, its role in cognitive performance, and its relation to self-monitoring',
    fallbackAuthors:
      'Marcela Perrone-Bertolotti, Ladislas Rapin, Jean-Philippe Lachaux, Monica Baciu, Hélène Lœvenbruck (Behavioural Brain Research)',
    fallbackPublishedAt: '2014-01-08',
    slug: 'oa-w1968158650-perrone-bertolotti-2014'
  },
  {
    source_id: 'src-p802-trauzettel-2012',
    openAlexId: 'W2141504799',
    expectedDoi: '10.1167/iovs.11-8284',
    fallbackTitle: 'Standardized Assessment of Reading Performance: The New International Reading Speed Texts IReST',
    fallbackAuthors: 'Susanne Trauzettel-Klosinski, Klaus Dietz (Investigative Ophthalmology & Visual Science)',
    fallbackPublishedAt: '2012-06-01',
    slug: 'oa-w2141504799-trauzettel-2012'
  },
  {
    source_id: 'src-p802-levelt-1999',
    openAlexId: 'W2973314835',
    expectedDoi: '10.1017/s0140525x99001776',
    fallbackTitle: 'A theory of lexical access in speech production',
    fallbackAuthors: 'Willem J. M. Levelt, Ardi Roelofs, Antje S. Meyer (Behavioral and Brain Sciences)',
    fallbackPublishedAt: '1999-02-01',
    slug: 'oa-w2973314835-levelt-1999'
  },
  {
    source_id: 'src-p802-tauroza-1990',
    openAlexId: 'W2132347018',
    expectedDoi: '10.1093/applin/11.1.90',
    fallbackTitle: 'Speech Rates in British English',
    fallbackAuthors: 'Steve Tauroza, Desmond Allison (Applied Linguistics)',
    fallbackPublishedAt: '1990-03-01',
    slug: 'oa-w2132347018-tauroza-1990'
  },
  {
    source_id: 'src-p802-shannon-1951',
    openAlexId: 'W2079145130',
    expectedDoi: '10.1002/j.1538-7305.1951.tb01366.x',
    fallbackTitle: 'Prediction and Entropy of Printed English',
    fallbackAuthors: 'Claude E. Shannon (Bell System Technical Journal)',
    fallbackPublishedAt: '1951-01-01',
    slug: 'oa-w2079145130-shannon-1951'
  },
  {
    source_id: 'src-p802-brown-1992',
    openAlexId: 'W2149741699',
    expectedDoi: null,
    expectedTitleFragment: 'estimate of an upper bound for the entropy of english',
    fallbackTitle: 'An estimate of an upper bound for the entropy of English',
    fallbackAuthors:
      'Peter F. Brown, Stephen A. Della Pietra, Vincent J. Della Pietra, Jennifer C. Lai, Robert L. Mercer (Computational Linguistics)',
    fallbackPublishedAt: '1992-03-01',
    slug: 'oa-w2149741699-brown-1992'
  },
  {
    source_id: 'src-p802-hick-1952',
    openAlexId: 'W1990242729',
    expectedDoi: '10.1080/17470215208416600',
    fallbackTitle: 'On the Rate of Gain of Information',
    fallbackAuthors: 'W. E. Hick (Quarterly Journal of Experimental Psychology)',
    fallbackPublishedAt: '1952-03-01',
    slug: 'oa-w1990242729-hick-1952'
  },
  {
    source_id: 'src-p802-fitts-1954',
    openAlexId: 'W4239127880',
    expectedDoi: '10.1037/h0055392',
    fallbackTitle: 'The information capacity of the human motor system in controlling the amplitude of movement',
    fallbackAuthors: 'Paul M. Fitts (Journal of Experimental Psychology)',
    fallbackPublishedAt: '1954-01-01',
    slug: 'oa-w4239127880-fitts-1954'
  },
  {
    source_id: 'src-p802-salthouse-1986',
    openAlexId: 'W2034225924',
    expectedDoi: '10.1037/0033-2909.99.3.303',
    fallbackTitle: 'Perceptual, cognitive, and motoric aspects of transcription typing',
    fallbackAuthors: 'Timothy A. Salthouse (Psychological Bulletin)',
    fallbackPublishedAt: '1986-05-01',
    slug: 'oa-w2034225924-salthouse-1986'
  },
  {
    source_id: 'src-p802-miller-1956',
    openAlexId: 'W2579555219',
    expectedDoi: '10.1037/h0043158',
    fallbackTitle:
      'The magical number seven, plus or minus two: Some limits on our capacity for processing information',
    fallbackAuthors: 'George A. Miller (Psychological Review)',
    fallbackPublishedAt: '1956-03-01',
    slug: 'oa-w2579555219-miller-1956'
  },
  {
    source_id: 'src-p802-kwon-vllm-2023',
    openAlexId: 'W4387321091',
    expectedDoi: '10.1145/3600006.3613165',
    fallbackTitle: 'Efficient Memory Management for Large Language Model Serving with PagedAttention',
    fallbackAuthors:
      'Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao Zhang, Ion Stoica (SOSP 2023)',
    fallbackPublishedAt: '2023-10-23',
    slug: 'oa-w4387321091-kwon-vllm-2023'
  },
  {
    source_id: 'src-p802-zhong-distserve-2024',
    openAlexId: 'W4391045969',
    expectedDoi: '10.48550/arxiv.2401.09670',
    fallbackTitle: 'DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving',
    fallbackAuthors:
      'Yinmin Zhong, Shengyu Liu, Junda Chen, Jianbo Hu, Yibo Zhu, Xuanzhe Liu, Xin Jin, Hao Zhang (OSDI 2024)',
    fallbackPublishedAt: '2024-01-18',
    slug: 'oa-w4391045969-zhong-distserve-2024'
  },
  {
    source_id: 'src-p802-agrawal-sarathi-2024',
    openAlexId: 'W4392489911',
    expectedDoi: '10.48550/arxiv.2403.02310',
    fallbackTitle: 'Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve',
    fallbackAuthors:
      'Amey Agrawal, Nitin Kedia, Ashish Panwar, Jayashree Mohan, Nipun Kwatra, Bhargav S. Gulavani, Alexey Tumanov, Ramachandran Ramjee (OSDI 2024)',
    fallbackPublishedAt: '2024-03-04',
    slug: 'oa-w4392489911-agrawal-sarathi-2024'
  },
  {
    source_id: 'src-p802-zheng-sglang-2024',
    openAlexId: 'W4415797413',
    expectedDoi: '10.52202/079017-2000',
    fallbackTitle: 'SGLang: Efficient Execution of Structured Language Model Programs',
    fallbackAuthors:
      'Lianmin Zheng, Liangsheng Yin, Zhiqiang Xie, Chuyue Sun, Jeff Huang, Cody Hao Yu, Shiyi Cao, Christos Kozyrakis, Ion Stoica, Joseph E. Gonzalez, Clark Barrett, Ying Sheng (NeurIPS 2024)',
    fallbackPublishedAt: '2024-01-01',
    slug: 'oa-w4415797413-zheng-sglang-2024'
  },
  {
    source_id: 'src-p802-reddi-mlperf-2020',
    openAlexId: 'W3043571714',
    expectedDoi: '10.1109/isca45697.2020.00045',
    fallbackTitle: 'MLPerf Inference Benchmark',
    fallbackAuthors:
      'Vijay Janapa Reddi, Christine Cheng, David Kanter, Peter Mattson, Carole-Jean Wu et al. (ISCA 2020)',
    fallbackPublishedAt: '2020-05-01',
    slug: 'oa-w3043571714-reddi-mlperf-2020'
  },
  {
    source_id: 'src-p802-deepseek-v3-2024',
    openAlexId: 'W4405903187',
    expectedDoi: '10.48550/arxiv.2412.19437',
    fallbackTitle: 'DeepSeek-V3 Technical Report',
    fallbackAuthors: 'DeepSeek-AI (arXiv:2412.19437)',
    fallbackPublishedAt: '2024-12-27',
    slug: 'oa-w4405903187-deepseek-v3-2024'
  },
  {
    source_id: 'src-p802-deepseek-r1-2025',
    openAlexId: 'W4414281281',
    expectedDoi: '10.1038/s41586-025-09422-z',
    fallbackTitle: 'DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning',
    fallbackAuthors: 'DeepSeek-AI (Nature)',
    fallbackPublishedAt: '2025-09-17',
    slug: 'oa-w4414281281-deepseek-r1-2025'
  },
  {
    source_id: 'src-p802-liu-lost-middle-2024',
    openAlexId: 'W4391876619',
    expectedDoi: '10.1162/tacl_a_00638',
    fallbackTitle: 'Lost in the Middle: How Language Models Use Long Contexts',
    fallbackAuthors:
      'Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, Percy Liang (TACL)',
    fallbackPublishedAt: '2024-02-23',
    slug: 'oa-w4391876619-liu-lost-middle-2024'
  },
  {
    source_id: 'src-p802-hsieh-ruler-2024',
    openAlexId: 'W4394778349',
    expectedDoi: '10.52202/087200-0102',
    fallbackTitle: "RULER: What's the Real Context Size of Your Long-Context Language Models?",
    fallbackAuthors:
      'Cheng-Ping Hsieh, Simeng Sun, Samuel Kriman, Shantanu Acharya, Dima Rekesh, Fei Jia, Yang Zhang, Boris Ginsburg (COLM 2024)',
    fallbackPublishedAt: '2024-01-01',
    slug: 'oa-w4394778349-hsieh-ruler-2024'
  },
  {
    source_id: 'src-p8w1-doeller-2010',
    openAlexId: 'W2081197259',
    expectedDoi: '10.1038/nature08704',
    fallbackTitle: 'Evidence for grid cells in a human memory network',
    fallbackAuthors: 'Christian F. Doeller, Caswell Barry, Neil Burgess (Nature)',
    fallbackPublishedAt: '2010-01-20',
    slug: 'oa-w2081197259-doeller-2010'
  },
  {
    source_id: 'src-p8w1-olofsson-2014',
    openAlexId: 'W1964365324',
    expectedDoi: '10.3389/fpsyg.2014.00033',
    fallbackTitle:
      'Time to smell: a cascade model of human olfactory perception based on response-time (RT) measurement',
    fallbackAuthors: 'Jonas Olofsson (Frontiers in Psychology)',
    fallbackPublishedAt: '2014-01-01',
    slug: 'oa-w1964365324-olofsson-2014'
  }
]

/**
 * 3 live-verified permissive raw GitHub primary artifacts providing audited silicon throughput,
 * MLPerf LoadGen SLA targets, and DeepSeek 24h production serving telemetry.
 */
export const COGNITION_BANDWIDTH_GITHUB_SPECS: readonly CognitionBandwidthGithubSpec[] = [
  {
    source_id: 'src-p802-mlperf-v60-results',
    url: 'https://raw.githubusercontent.com/mlcommons/inference_results_v6.0/main/summary_results.json',
    source_kind: 'dataset',
    license_spdx: 'Apache-2.0',
    title: 'MLCommons MLPerf Inference v6.0 Official Summary Results (summary_results.json)',
    authors_or_org: 'MLCommons Inference Working Group',
    published_at: '2026-04-01',
    slug: 'mlperf-inference-v60-summary-results',
    extension: 'json'
  },
  {
    source_id: 'src-p802-mlperf-loadgen-conf',
    url: 'https://raw.githubusercontent.com/mlcommons/inference/master/loadgen/mlperf.conf',
    source_kind: 'dataset',
    license_spdx: 'Apache-2.0',
    title: 'MLCommons MLPerf Inference LoadGen Latency SLA Configuration (loadgen/mlperf.conf)',
    authors_or_org: 'MLCommons Inference Working Group',
    published_at: '2026-04-01',
    slug: 'mlperf-inference-loadgen-conf',
    extension: 'conf'
  },
  {
    source_id: 'src-p802-deepseek-open-infra-2025',
    url: 'https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md',
    source_kind: 'lab_blog',
    license_spdx: 'CC0-1.0',
    title: 'Day 6: One More Thing, DeepSeek-V3/R1 Inference System Overview (24h Production Statistics)',
    authors_or_org: 'DeepSeek-AI (Open Infra Index)',
    published_at: '2025-03-01',
    slug: 'deepseek-open-infra-day6-overview',
    extension: 'md'
  }
]

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const computeSiliconToHumanRatio = (
  humanValue: number,
  aiValue: number,
  unit: HumanAiBandwidthBenchmark['human_metric_unit']
): number => {
  const raw = unit === 'ms' ? humanValue / aiValue : aiValue / humanValue
  return roundTo(raw, 4)
}

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi check (or mandatory
 * expectedTitleFragment check when expectedDoi === null, e.g., DOI-less Brown et al. 1992).
 */
export const parseOpenAlexBandwidthWork = (
  spec: CognitionBandwidthOpenAlexSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  const title = (work.title ?? work.display_name ?? spec.fallbackTitle).trim() || spec.fallbackTitle

  if (spec.expectedDoi !== null) {
    if (!work.doi || !work.doi.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
      throw new Error(
        `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi}", got "${work.doi ?? 'null'}"`
      )
    }
  } else {
    const fragment = (spec.expectedTitleFragment ?? '').trim().toLowerCase()
    if (!fragment) {
      throw new Error(`OpenAlex spec ${spec.source_id} has expectedDoi=null without expectedTitleFragment`)
    }
    if (!title.toLowerCase().includes(fragment)) {
      throw new Error(
        `OpenAlex title mismatch for DOI-less ${spec.source_id}: expected fragment "${fragment}", got "${title}"`
      )
    }
  }

  const rawDate =
    typeof work.publication_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(work.publication_date)
      ? work.publication_date
      : spec.fallbackPublishedAt
  const publishedAt =
    rawDate >= HISTORICAL_DATE_FLOOR && rawDate <= fetchedAt.slice(0, 10) ? rawDate : spec.fallbackPublishedAt
  const authors = formatAuthorsFromOpenAlex(work, spec.fallbackAuthors)
  const citationCount =
    typeof work.cited_by_count === 'number' && Number.isInteger(work.cited_by_count) && work.cited_by_count >= 0
      ? work.cited_by_count
      : null
  const velocity = computeVelocityFromOpenAlex(work)

  return {
    source_id: spec.source_id,
    source_kind: 'paper',
    title,
    authors_or_org: authors,
    published_at: publishedAt,
    captured_at: fetchedAt,
    canonical_url: url,
    wayback_url: null,
    license_spdx: 'CC0-1.0',
    storage_mode: 'metadata_only',
    content_sha256: sha256,
    local_path: null,
    citation_count: citationCount,
    citation_velocity_per_yr: velocity
  }
}

interface MlperfSummaryRow {
  readonly ID?: string
  readonly Model?: string
  readonly Scenario?: string
  readonly 'Total Accelerators'?: number
  readonly Performance_Result?: number
  readonly Performance_Units?: string
  readonly Notes?: string
  readonly has_power?: boolean
}

/**
 * Dynamically extracts audited NVIDIA GB300 NVL72 (6.0-0078) Interactive throughput & GPU TGP
 * from MLCommons MLPerf Inference v6.0 summary_results.json.
 */
export const parseMlperfV60Metrics = (rawJsonText: string): MlperfV60Metrics => {
  const rows = JSON.parse(rawJsonText) as MlperfSummaryRow[]
  if (!Array.isArray(rows)) {
    throw new Error('MLPerf v6.0 summary_results.json is not an array')
  }
  const submissionId = '6.0-0078'
  const interactive = rows.filter((r) => r.ID === submissionId && r.Scenario === 'Interactive')
  const findModel = (modelName: string): MlperfSummaryRow => {
    const match = interactive.find((r) => r.Model === modelName)
    if (!match) throw new Error(`MLPerf ${submissionId} Interactive missing model "${modelName}"`)
    if (typeof match.Performance_Result !== 'number' || !Number.isFinite(match.Performance_Result)) {
      throw new Error(`MLPerf ${submissionId} Interactive invalid Performance_Result for "${modelName}"`)
    }
    if (typeof match['Total Accelerators'] !== 'number' || match['Total Accelerators'] <= 0) {
      throw new Error(`MLPerf ${submissionId} Interactive invalid Total Accelerators for "${modelName}"`)
    }
    return match
  }

  const dsr1 = findModel('deepseek-r1')
  const llama405b = findModel('llama3.1-405b')
  const gptOss120b = findModel('gpt-oss-120b')

  const totalAccelerators = dsr1['Total Accelerators'] as number
  const tgpMatch = String(dsr1.Notes ?? '').match(/(\d{3,4})\s*W\s+TGP\s+Per\s+GPU/i)
  if (!tgpMatch?.[1]) {
    throw new Error(`MLPerf ${submissionId} Interactive Notes missing per-GPU TGP wattage: "${String(dsr1.Notes)}"`)
  }
  const tgpWattsPerGpu = Number(tgpMatch[1])
  const dsr1Rack = dsr1.Performance_Result as number
  const llamaRack = llama405b.Performance_Result as number
  const gptRack = gptOss120b.Performance_Result as number

  return {
    submissionId,
    totalAccelerators,
    tgpWattsPerGpu,
    hasPower: Boolean(dsr1.has_power),
    deepseekR1RackTokS: dsr1Rack,
    deepseekR1GpuTokS: dsr1Rack / totalAccelerators,
    llama405bRackTokS: llamaRack,
    llama405bGpuTokS: llamaRack / totalAccelerators,
    gptOss120bRackTokS: gptRack,
    gptOss120bGpuTokS: gptRack / totalAccelerators
  }
}

/**
 * Dynamically extracts MLPerf Interactive TTFT/TPOT latency SLA thresholds from loadgen/mlperf.conf.
 */
export const parseMlperfLoadgenConf = (rawText: string): MlperfLoadgenSlaMetrics => {
  const kv = new Map<string, number>()
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const match = line.match(/^([a-zA-Z0-9._-]+)\s*=\s*([0-9]+(?:\.[0-9]+)?)$/)
    if (match?.[1] && match[2]) {
      kv.set(match[1], Number(match[2]))
    }
  }
  const req = (key: string): number => {
    const val = kv.get(key)
    if (val === undefined || !Number.isFinite(val) || val <= 0) {
      throw new Error(`MLPerf loadgen/mlperf.conf missing positive numeric key "${key}"`)
    }
    return val
  }
  return {
    deepseekR1InteractiveTtftMs: req('deepseek-r1-interactive.Server.ttft_latency'),
    llama405bInteractiveTtftMs: req('llama3_1-405b-interactive.Server.ttft_latency'),
    gptOss120bInteractiveTpotMs: req('gpt-oss-120b-interactive.Server.tpot_latency'),
    llama8bInteractiveTpotMs: req('llama3_1-8b-interactive.Server.tpot_latency')
  }
}

/**
 * Dynamically parses DeepSeek Day 6 24-hour production H800 inference telemetry from raw Markdown.
 */
export const parseDeepSeekOpenInfraMetrics = (rawMdText: string): DeepSeekOpenInfraMetrics => {
  const speedMatch = rawMdText.match(
    /average output speed was\s+(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*tokens per second/i
  )
  if (!speedMatch?.[1] || !speedMatch[2]) {
    throw new Error('DeepSeek Day 6 markdown missing average output speed range')
  }
  const outputSpeedLowTokS = Number(speedMatch[1])
  const outputSpeedHighTokS = Number(speedMatch[2])
  const outputSpeedMidTokS = (outputSpeedLowTokS + outputSpeedHighTokS) / 2

  const kvMatch = rawMdText.match(/\((\d+(?:\.\d+)?)%\)\s*hit the on-disk KV cache/i)
  if (!kvMatch?.[1]) {
    throw new Error('DeepSeek Day 6 markdown missing on-disk KV cache hit percentage')
  }
  const kvCacheHitPct = Number(kvMatch[1])

  const prefillMatch = rawMdText.match(/~(\d+(?:\.\d+)?)k\s*tokens\/s\s*input/i)
  if (!prefillMatch?.[1]) {
    throw new Error('DeepSeek Day 6 markdown missing H800 node prefill input throughput')
  }
  const nodePrefillTotalTokS = Number(prefillMatch[1]) * 1000
  const nodePrefillUncachedTokS = nodePrefillTotalTokS * (1 - kvCacheHitPct / 100)

  const decodeMatch = rawMdText.match(/~(\d+(?:\.\d+)?)k\s*tokens\/s\s*output/i)
  if (!decodeMatch?.[1]) {
    throw new Error('DeepSeek Day 6 markdown missing H800 node decode output throughput')
  }
  const nodeDecodeTokS = Number(decodeMatch[1]) * 1000

  return {
    outputSpeedLowTokS,
    outputSpeedHighTokS,
    outputSpeedMidTokS,
    kvCacheHitPct,
    nodePrefillTotalTokS,
    nodePrefillUncachedTokS,
    nodeDecodeTokS
  }
}

const fetchOpenAlexBandwidthSource = async (
  ctx: SyncContext,
  spec: CognitionBandwidthOpenAlexSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_BANDWIDTH_PROVIDER_ID,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_BANDWIDTH_USER_AGENT,
        Accept: 'application/json'
      },
      timeoutMs: 20_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      return {
        source_id: spec.source_id,
        source_kind: 'paper',
        title: spec.fallbackTitle,
        authors_or_org: spec.fallbackAuthors,
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    return parseOpenAlexBandwidthWork(spec, res.text(), res.fetchedAt, res.sha256)
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return {
        source_id: spec.source_id,
        source_kind: 'paper',
        title: spec.fallbackTitle,
        authors_or_org: spec.fallbackAuthors,
        published_at: spec.fallbackPublishedAt,
        captured_at: FALLBACK_BLOCKED_CAPTURED_AT,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    throw err
  }
}

const fetchGithubBandwidthSource = async (
  ctx: SyncContext,
  spec: CognitionBandwidthGithubSpec
): Promise<{ source: PrimarySource; text: string }> => {
  const res = await ctx.http.fetch({
    providerId: COGNITION_BANDWIDTH_PROVIDER_ID,
    url: spec.url,
    slug: spec.slug,
    extension: spec.extension,
    headers: {
      'User-Agent': COGNITION_BANDWIDTH_USER_AGENT,
      Accept: spec.extension === 'json' ? 'application/json' : 'text/plain'
    },
    timeoutMs: 30_000,
    signal: ctx.signal
  })
  if (res.status !== 200) {
    throw new Error(`Expected HTTP 200 for ${spec.source_id} (${spec.url}), got ${res.status}`)
  }
  return {
    source: {
      source_id: spec.source_id,
      source_kind: spec.source_kind,
      title: spec.title,
      authors_or_org: spec.authors_or_org,
      published_at: spec.published_at,
      captured_at: res.fetchedAt,
      canonical_url: spec.url,
      wayback_url: null,
      license_spdx: spec.license_spdx,
      storage_mode: 'metadata_only',
      content_sha256: res.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    },
    text: res.text()
  }
}

/**
 * 12 Ring 3C Convergence Wave 1 human_only_baseline rows (no fabricated LLM comparator pairings):
 * - 6 bw-w1-sub-* baselines closing the 6 previously unlinked neural subsystems (6/12 -> 12/12 = 100%).
 * - 6 bw-w1-bci-* empirical clinical and non-invasive BCI channel benchmarks grounded in src-p806-*.
 */
export const WAVE1_SUBSYSTEM_AND_BCI_BANDWIDTH_ROWS: readonly HumanAiBandwidthBenchmark[] = [
  {
    obs_id: 'bw-w1-sub-vestibular-vor-ms',
    subsystem_id: 'sub-vestibular-balance-gyroscope',
    task_or_channel_name: 'Human vestibulo-ocular reflex (VOR) stabilization latency',
    channel_category: 'proprioceptive_motor_control',
    human_metric_value: 10,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 7,
    human_ci_or_range_high: 20,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Three-neuron vestibular-ocular reflex arc stabilizes retinal image slip during rapid head rotation in roughly 7-20 ms (~10 ms typical onset; Angelaki & Cullen 2008; Cullen 2012), enabling continuous active self-motion cancellation via efference copy.',
    counter_evidence_and_limits:
      'Three-neuron VOR reflex onset reflects low-level brainstem sensorimotor stabilization rather than conscious spatial awareness or volitional postural recovery (which takes 80-200 ms), and no canonical LLM comparator runs a closed-loop head-stabilization reflex (Cullen 2012).',
    source_id: 'src-p801-angelaki-cullen-2008',
    independent_source_id: 'src-p801-cullen-2012'
  },
  {
    obs_id: 'bw-w1-sub-chemosensory-odor-ms',
    subsystem_id: 'sub-chemosensory-olfaction-gustation',
    task_or_channel_name: 'Human sniff-onset olfactory perceptual detection latency (cascade stage 1)',
    channel_category: 'raw_sensory_input',
    human_metric_value: 250,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 150,
    human_ci_or_range_high: 400,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Olfactory mental-chronometry cascade places early sniff-locked odor detection onset in the ~150-400 ms window (mid 250 ms) preceding full odor-object, valence, and edibility decisions that complete within ~1 s of sniff onset (Olofsson 2014; Gerkin & Castro 2015).',
    counter_evidence_and_limits:
      'Olfactory latency is strongly confounded by respiratory sniff flow rate, nasal-mucosa sorption kinetics, stimulus volatility, and motor-response overhead; total human olfactory discriminable dimensionality remains unpinned after Gerkin & Castro (2015) refuted the trillion-odor lower-bound claim.',
    source_id: 'src-p8w1-olofsson-2014',
    independent_source_id: 'src-p801-gerkin-castro-2015'
  },
  {
    obs_id: 'bw-w1-sub-affective-threat-ms',
    subsystem_id: 'sub-affective-threat-salience',
    task_or_channel_name: 'Subcortical and multi-road amygdala threat-salience evaluation onset',
    channel_category: 'raw_sensory_input',
    human_metric_value: 50,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 20,
    human_ci_or_range_high: 80,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Rapid valuation of biological salience across amygdala-pulvinar-cortical circuits initiates affective screening within ~20-80 ms (mid 50 ms) across distributed parallel pathways rather than a single linear relay (Pessoa & Adolphs 2010; LeDoux 2000).',
    counter_evidence_and_limits:
      'Pessoa & Adolphs (2010) critique simplistic "low-road-only" accounts, showing cortical visual routes operate on overlapping fast latencies and that salience responses vary sharply with attention, context, and arousal; early neural onset cannot be equated with full emotional appraisal or behavioral action.',
    source_id: 'src-p801-pessoa-adolphs-2010',
    independent_source_id: 'src-p801-ledoux-2000'
  },
  {
    obs_id: 'bw-w1-sub-auditory-spatial-itd-ms',
    subsystem_id: 'sub-auditory-spatial-acoustic',
    task_or_channel_name: 'Mammalian binaural sound-localization brainstem-to-cortical latency',
    channel_category: 'auditory_comprehension',
    human_metric_value: 30,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 15,
    human_ci_or_range_high: 50,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Central auditory pathways compute interaural time and level differences (ITD/ILD) from bilateral cochlear spikes to construct spatial source coordinates within ~15-50 ms (mid 30 ms; Grothe et al. 2010; dual-stream dorsal spatial/motor interface reviewed in Hickok & Poeppel 2007).',
    counter_evidence_and_limits:
      'Subcortical ITD sensitivity reaches sub-millisecond phase precision inside the brainstem, yet full reverberant acoustic scene segregation and conscious source-localization responses require slower cortical integration (>100-250 ms) and degrade under competing talkers and pinna-cue occlusion (Grothe et al. 2010).',
    source_id: 'src-p801-grothe-2010',
    independent_source_id: 'src-p801-hickok-poeppel-2007'
  },
  {
    obs_id: 'bw-w1-sub-hippocampal-spatial-ms',
    subsystem_id: 'sub-hippocampal-spatial-map',
    task_or_channel_name: 'Hippocampal-entorhinal spatial and episodic context retrieval onset',
    channel_category: 'conscious_throughput',
    human_metric_value: 150,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 80,
    human_ci_or_range_high: 250,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Entorhinal grid cells and hippocampal place networks provide metric path-integration coordinates supporting spatial navigation and episodic recall on theta-cycle timescales (~80-250 ms, mid 150 ms; Moser et al. 2008; human grid-like fMRI representation demonstrated in Doeller et al. 2010).',
    counter_evidence_and_limits:
      'Human evidence relies primarily on macroscopic fMRI hexagonal directional modulation (Doeller et al. 2010) and intracranial epilepsy cohorts rather than dense population recordings in freely foraging adults; allocentric cognitive-map dynamics cannot be mapped directly onto stateless transformer KV-cache lookup.',
    source_id: 'src-p801-moser-2008',
    independent_source_id: 'src-p8w1-doeller-2010'
  },
  {
    obs_id: 'bw-w1-sub-dorsal-visuomotor-ms',
    subsystem_id: 'sub-vision-dorsal-intuitive-physics',
    task_or_channel_name: 'Dorsal stream visuomotor action-correction and intuitive-physics onset',
    channel_category: 'proprioceptive_motor_control',
    human_metric_value: 100,
    human_metric_unit: 'ms',
    human_ci_or_range_low: 50,
    human_ci_or_range_high: 150,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    population_or_phenomenon_notes:
      'Dorsal occipitoparietal-premotor circuits update online reach trajectories and egocentric spatial affordances within ~50-150 ms (mid 100 ms; Goodale & Milner 1992), interfacing with frontoparietal intuitive-physics networks engaged during object collision and stability prediction (Fischer et al. 2016).',
    counter_evidence_and_limits:
      'Fast ~100 ms online trajectory correction reflects automatic dorsal visual-to-motor updating, whereas deliberate multi-object intuitive-physics prediction engages slower recurrent frontoparietal activity (~150-250+ ms) and strongly interacts with ventral semantic identity cues (Fischer et al. 2016).',
    source_id: 'src-p801-goodale-milner-1992',
    independent_source_id: 'src-p801-fischer-2016'
  },
  {
    obs_id: 'bw-w1-bci-willett-2021-handwriting-wpm',
    subsystem_id: 'sub-somatosensory-proprioception-hand',
    task_or_channel_name: 'Intracortical handwriting BCI typing rate (Willett et al. 2021, BrainGate)',
    channel_category: 'proprioceptive_motor_control',
    human_metric_value: 18,
    human_metric_unit: 'wpm',
    human_ci_or_range_low: 15,
    human_ci_or_range_high: 20,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Single participant (T5, spinal cord injury) with two 96-channel intracortical microelectrode arrays in hand-knob motor cortex achieved 90 characters/min (~18 wpm; 94.1% raw accuracy, >99% with autocorrect; Willett et al. 2021), more than doubling prior point-and-click BCI benchmarks (Pandarinath et al. 2017).',
    counter_evidence_and_limits:
      'Single-participant n=1 feasibility demonstration requiring invasive craniotomy, daily/periodic RNN decoder calibration, and external language-model autocorrect; CI reflects approximate character-to-word rate variance (~15-20 wpm) and excludes long-term electrode signal drift or non-paralysis generalization.',
    source_id: 'src-p806-willett-2021-handwriting',
    independent_source_id: 'src-p806-pandarinath-2017'
  },
  {
    obs_id: 'bw-w1-bci-willett-2023-speech-wpm',
    subsystem_id: 'sub-spoken-language-perisylvian',
    task_or_channel_name: 'Intracortical speech-to-text BCI decoding rate (Willett et al. 2023, Nature)',
    channel_category: 'speech_production',
    human_metric_value: 62,
    human_metric_unit: 'wpm',
    human_ci_or_range_low: 50,
    human_ci_or_range_high: 75,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Attempted-speech decoding from intracortical microelectrode arrays in a participant with ALS reached 62 wpm (9.1% WER on 50-word vocabulary; 23.8% WER on 125,000-word vocabulary; Willett et al. 2023), 3.4x faster than earlier subdural ECoG speech decoding (Moses et al. 2021, NEJM).',
    counter_evidence_and_limits:
      'Single-participant ALS case study with high large-vocabulary word error rate (23.8% WER on 125k words), ~2.6x slower than ~160 wpm natural conversation, and reliant on an external language model prior plus invasive Utah-array implantation; range reflects session-level speed fluctuation rather than multi-site RCT bounds.',
    source_id: 'src-p806-willett-2023-speech',
    independent_source_id: 'src-p806-moses-2021-nejm'
  },
  {
    obs_id: 'bw-w1-bci-metzger-2023-ecog-speech-wpm',
    subsystem_id: 'sub-spoken-language-perisylvian',
    task_or_channel_name: 'High-density subdural ECoG speech & avatar BCI rate (Metzger et al. 2023)',
    channel_category: 'speech_production',
    human_metric_value: 78,
    human_metric_unit: 'wpm',
    human_ci_or_range_low: 60,
    human_ci_or_range_high: 90,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Subdural high-density ECoG electrode grid over speech sensorimotor cortex in a brainstem-stroke survivor achieved median 78 wpm large-vocabulary text decoding (median 25% WER) alongside personalized voice synthesis and facial-avatar animation (Metzger et al. 2023; paired benchmark Willett et al. 2023).',
    counter_evidence_and_limits:
      'Single-participant n=1 clinical feasibility study requiring open neurosurgery for subdural ECoG grid placement, carrying a 25% median word error rate and heavy neural-decoder training overhead; headline WPM measures gross decoded words rather than error-corrected Shannon information transfer rate (ITR).',
    source_id: 'src-p806-metzger-2023-avatar',
    independent_source_id: 'src-p806-willett-2023-speech'
  },
  {
    obs_id: 'bw-w1-bci-card-2024-nejm-speech-wpm',
    subsystem_id: 'sub-spoken-language-perisylvian',
    task_or_channel_name: 'BrainGate2 self-paced conversational speech BCI rate (Card et al. 2024, NEJM)',
    channel_category: 'speech_production',
    human_metric_value: 32,
    human_metric_unit: 'wpm',
    human_ci_or_range_low: 25,
    human_ci_or_range_high: 40,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Four microelectrode arrays (256 intracortical electrodes) in left ventral precentral gyrus of a 45-year-old man with ALS delivered rapid 30-min day-one calibration (99.6% 50-word accuracy; 90.2% 125k-word day-two accuracy) and ~32 wpm sustained self-paced conversational use at 97.5% accuracy over 248+ cumulative hours (Card et al. 2024).',
    counter_evidence_and_limits:
      'Self-paced naturalistic speech trades raw burst speed (~32 wpm vs. 62-78 wpm prompted decoding) for high accuracy (97.5%) and user control; remains an n=1 invasive BrainGate2 feasibility case (NCT06094205) still ~5x below natural 160 wpm conversation and unapproved for commercial deployment.',
    source_id: 'src-p806-card-2024-nejm',
    independent_source_id: 'src-p806-willett-2023-speech'
  },
  {
    obs_id: 'bw-w1-bci-chen-2015-noninvasive-ssvep-bits',
    subsystem_id: 'sub-vision-ventral-object-face',
    task_or_channel_name: 'Non-invasive EEG SSVEP evoked-potential speller average ITR (Chen et al. 2015)',
    channel_category: 'visual_classification',
    human_metric_value: 4.45,
    human_metric_unit: 'bits_per_sec',
    human_ci_or_range_low: 3.5,
    human_ci_or_range_high: 5.32,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Joint frequency-phase modulation (JFPM) 40-target EEG SSVEP speller achieved ~267 bits/min average peak ITR (4.45 bits/s; single-subject max 5.32 bits/s) across 12 healthy subjects using 0.5-s visual flicker stimulation (Chen et al. 2015; critically contextualized in Edelman et al. 2024 review).',
    counter_evidence_and_limits:
      'SSVEP measures gaze-locked evoked steady-state visual responses to external flickering screens rather than endogenous free-form thought decoding, causes visual fatigue under prolonged use, requires healthy oculomotor gaze control, and excludes skull/CSF-limited spontaneous cortical decoding (Edelman et al. 2024).',
    source_id: 'src-p806-chen-2015-ssvep',
    independent_source_id: 'src-p806-edelman-2024-review'
  },
  {
    obs_id: 'bw-w1-bci-kaifosh-2025-semg-handwriting-wpm',
    subsystem_id: 'sub-somatosensory-proprioception-hand',
    task_or_channel_name: 'Generic non-invasive wrist sEMG handwriting rate (Kaifosh et al. 2025, Nature)',
    channel_category: 'proprioceptive_motor_control',
    human_metric_value: 20.9,
    human_metric_unit: 'wpm',
    human_ci_or_range_low: 17,
    human_ci_or_range_high: 25,
    ai_comparator_model_id: null,
    ai_metric_value: null,
    ai_metric_unit: null,
    silicon_to_human_ratio: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    population_or_phenomenon_notes:
      'Calibration-free surface electromyography (sEMG) wristband trained across thousands of consenting participants achieved median 20.9 wpm handwriting decoding out-of-the-box (+16% with individual personalization; Kaifosh et al. 2025, CTRL-labs/Meta), eliminating surgical risk for general HCI (Edelman et al. 2024).',
    counter_evidence_and_limits:
      'Surface EMG captures peripheral neuromuscular forearm/wrist motor-unit potentials rather than direct central cortical signals; it cannot restore communication for completely locked-in patients lacking intact peripheral nerve/muscle pathways and trails skilled keyboard typing (~60 wpm) by nearly 3x.',
    source_id: 'src-p806-kaifosh-2025-semg',
    independent_source_id: 'src-p806-edelman-2024-review'
  }
]

/**
 * Builds the 41 canonical Ring 3C P8.02 + Convergence Wave 1 Human-vs.-Silicon bandwidth benchmarks
 * spanning 10/11 categories (cognitive_prosthetic_rct reserved for P8.04), 5/6 units (effect_pct reserved for P8.04),
 * 16 silicon-paired rows across 6 canonical live-priced models, and 25 honest human-only null rows
 * (13 P8.02 + 6 unlinked subsystem baselines + 6 clinical/non-invasive BCI channel baselines).
 * Covers 32/32 adapter specs (30 src-p802-* + 2 src-p8w1-*) with zero unreferenced records.
 */
export const buildHumanAiBandwidthRows = (metrics: ParsedSiliconBandwidthMetrics): HumanAiBandwidthBenchmark[] => {
  const { mlperf, loadgen, deepseek } = metrics

  const dsr1ProdWpm = roundTo(deepseek.outputSpeedMidTokS * TOK_S_TO_WPM, 2)
  const dsr1ProdBits = roundTo(deepseek.outputSpeedMidTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const gptOssTpotTokS = 1000 / loadgen.gptOss120bInteractiveTpotMs
  const gptOssTpotBits = roundTo(gptOssTpotTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const llama8bTpotTokS = 1000 / loadgen.llama8bInteractiveTpotMs
  const llama8bTpotWpm = roundTo(llama8bTpotTokS * TOK_S_TO_WPM, 2)

  const dsr1GpuBits = roundTo(mlperf.deepseekR1GpuTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const llama405bGpuBits = roundTo(mlperf.llama405bGpuTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const gptOss120bGpuBits = roundTo(mlperf.gptOss120bGpuTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const dsv3NodeDecodeBits = roundTo(deepseek.nodeDecodeTokS * SHANNON_BITS_PER_TOKEN_MID, 2)
  const dsv3UncachedPrefillWpm = roundTo(deepseek.nodePrefillUncachedTokS * TOK_S_TO_WPM, 2)
  const dsv3TotalPrefillBits = roundTo(deepseek.nodePrefillTotalTokS * SHANNON_BITS_PER_TOKEN_MID, 2)

  const mixtralRuler128kPct = 44.5

  return [
    {
      obs_id: 'bw-visual-rsvp-gist-ms',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Ultra-rapid RSVP visual scene gist detection (per image)',
      channel_category: 'visual_classification',
      human_metric_value: 13,
      human_metric_unit: 'ms',
      human_ci_or_range_low: 13,
      human_ci_or_range_high: 80,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Human adults detect conceptual scene categories (e.g., smiling couple, picnic) in Rapid Serial Visual Presentation streams as brief as 13 ms per image, with stronger consolidation up to 80 ms (Potter et al. 2014; corroborated by Thorpe et al. 1996 ERP divergence).',
      counter_evidence_and_limits:
        'RSVP exposure duration (13 ms) measures minimal retinal-capture time before backward masking, not complete conscious readout or post-saccadic behavioral RT (typically 300-500 ms). Cannot be equated directly to VLM TTFT without matching accuracy and masking controls (Potter et al. 2014).',
      source_id: 'src-p802-potter-2014',
      independent_source_id: 'src-p801-thorpe-1996'
    },
    {
      obs_id: 'bw-visual-saccade-face-ms',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Fastest reliable saccadic eye-movement latency toward faces',
      channel_category: 'visual_classification',
      human_metric_value: 100,
      human_metric_unit: 'ms',
      human_ci_or_range_low: 100,
      human_ci_or_range_high: 120,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'In two-alternative forced-choice saccade tasks, humans initiate selective eye movements toward faces in 100-110 ms and toward animals in ~120 ms (Crouzet et al. 2010; Kirchner & Thorpe 2006), including oculomotor initiation delay.',
      counter_evidence_and_limits:
        'Only the earliest ~5-10% tail of trials exceeds chance at 100 ms; mean saccadic RT across trials sits near 140-170 ms and degrades under clutter, inversion, or low contrast. Dedicated feedforward detection speed does not imply general visual reasoning or invariance (Crouzet et al. 2010).',
      source_id: 'src-p802-crouzet-2010',
      independent_source_id: 'src-p802-kirchner-thorpe-2006'
    },
    {
      obs_id: 'bw-visual-it-object-decode-ms',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Human ventral IT cortex category-invariant object decoding onset',
      channel_category: 'visual_classification',
      human_metric_value: 125,
      human_metric_unit: 'ms',
      human_ci_or_range_low: 100,
      human_ci_or_range_high: 150,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Intracranial field potentials in human visual cortex decode category-invariant object identity across scale and viewpoint within 100-150 ms post-stimulus (Liu et al. 2009; DiCarlo et al. 2012). Non-LLM vision control note: MLPerf ResNet-class inference runs sub-millisecond (~0.303 ms/image) on accelerators, omitted here to keep silicon rows strictly paired to canonical LLM models.',
      counter_evidence_and_limits:
        'Intracranial recordings derive from neurosurgical epilepsy cohorts with limited electrode coverage and isolated stimulus presentations, and core feedforward decoding excludes slower recurrent reasoning (>200 ms) needed for occlusion, crowding, and physical scene understanding (Liu et al. 2009; DiCarlo et al. 2012).',
      source_id: 'src-p802-liu-kreiman-2009',
      independent_source_id: 'src-p801-dicarlo-2012'
    },
    {
      obs_id: 'bw-auditory-conversation-listen-wpm',
      subsystem_id: 'sub-spoken-language-perisylvian',
      task_or_channel_name: 'Natural conversational English speech listening rate',
      channel_category: 'auditory_comprehension',
      human_metric_value: 160,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 120,
      human_ci_or_range_high: 210,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Conversational British English speech spans roughly 150-210 wpm depending on register (radio monologue ~160 wpm; free conversation ~180-210 wpm; formal lectures ~120-160 wpm; Tauroza & Allison 1990), aligning with cross-linguistic syllable/information balance (Pellegrino et al. 2011).',
      counter_evidence_and_limits:
        'Word-per-minute rates vary markedly across languages, morphological density, speaker fluency, background noise, and syntactic complexity; raw WPM without syllabic entropy misrepresents true semantic load (Tauroza & Allison 1990; Pellegrino et al. 2011).',
      source_id: 'src-p802-tauroza-1990',
      independent_source_id: 'src-p802-pellegrino-2011'
    },
    {
      obs_id: 'bw-auditory-accelerated-ceiling-wpm',
      subsystem_id: 'sub-spoken-language-perisylvian',
      task_or_channel_name: 'Time-compressed speech comprehension cliff (accelerated listening)',
      channel_category: 'auditory_comprehension',
      human_metric_value: 275,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 250,
      human_ci_or_range_high: 300,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Classic review of accelerated-speech experiments shows comprehension remains near baseline up to ~250-275 wpm (~1.5x-1.7x conversational speed), dropping sharply beyond ~300 wpm even when acoustic intelligibility persists (Foulke & Sticht 1969).',
      counter_evidence_and_limits:
        'Foulke & Sticht (1969) note modest training gains among blind listeners accustomed to screen readers and simple factual material, yet deep inferential comprehension still degrades sharply above ~275-300 wpm due to central working-memory and lexical-access bottlenecks rather than cochlear bandwidth.',
      source_id: 'src-p802-foulke-sticht-1969',
      independent_source_id: 'src-p802-tauroza-1990'
    },
    {
      obs_id: 'bw-speech-production-rate-wpm',
      subsystem_id: 'sub-spoken-language-perisylvian',
      task_or_channel_name: 'Human spontaneous speech production vs. DeepSeek-R1 per-user decode (wpm)',
      channel_category: 'speech_production',
      human_metric_value: 150,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 120,
      human_ci_or_range_high: 180,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: dsr1ProdWpm,
      ai_metric_unit: 'wpm',
      silicon_to_human_ratio: computeSiliconToHumanRatio(150, dsr1ProdWpm, 'wpm'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user online production stream. Human lexical-access and articulatory planning produces ~2-3 words/s (~120-180 wpm; Levelt et al. 1999). DeepSeek 24h H800 production telemetry (2025-02-27/28) reports 20-22 tok/s average output speed (mid 21 tok/s = 945.0 wpm at 0.75 words/tok).',
      counter_evidence_and_limits:
        'DeepSeek-R1 per-user output is throttled to match interactive reading comfort and batch efficiency, includes verbose chain-of-thought reasoning tokens (lowering task-normalized information density per emitted word), and operates inside a 226.75-node H800 cluster rather than a ~20 W embodied vocal-auditory agent.',
      source_id: 'src-p802-levelt-1999',
      independent_source_id: 'src-p802-deepseek-open-infra-2025'
    },
    {
      obs_id: 'bw-speech-universal-rate-bits',
      subsystem_id: 'sub-spoken-language-perisylvian',
      task_or_channel_name: 'Cross-linguistic universal speech rate vs. DeepSeek-R1 per-user stream (bits/s)',
      channel_category: 'speech_production',
      human_metric_value: 39.15,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 37,
      human_ci_or_range_high: 41,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: dsr1ProdBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(39.15, dsr1ProdBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user online production stream. Across 17 diverse spoken languages, Coupé et al. (2019) measured an invariant ~39.15 bits/s communicative information rate. Paired against DeepSeek-R1 24h prod. midpoint 21 tok/s × 5.5 Shannon bits/tok = 115.5 bits/s (sensitivity sweep [4.0, 10.0] bits/tok yields 84.0-210.0 bits/s).',
      counter_evidence_and_limits:
        'Shannon bits/tok (~5.5 mid; sensitivity 4.0-10.0) omits semantic redundancy, repeated CoT boilerplate, and hallucination risk; human 39.15 bits/s reflects grounded acoustic communication carrying prosody, turn-taking, and real-time pragmatic repair rather than ungrounded autoregressive sampling.',
      source_id: 'src-p801-coupe-2019',
      independent_source_id: 'src-p802-deepseek-open-infra-2025'
    },
    {
      obs_id: 'bw-speech-crosslang-syllable-bits',
      subsystem_id: 'sub-spoken-language-perisylvian',
      task_or_channel_name: 'Cross-language syllable-density-normalized speech rate (Pellegrino 2011)',
      channel_category: 'speech_production',
      human_metric_value: 39.0,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 43,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Across 7 typologically diverse languages (English, French, German, Italian, Japanese, Mandarin, Spanish), faster syllabic speakers trade off lower per-syllable information density to converge near ~39 bits/s (Pellegrino et al. 2011), grounded in Shannon (1951) printed-English redundancy (~1.0-1.3 bits/char).',
      counter_evidence_and_limits:
        'Pellegrino et al. (2011) relied on read-speech corpora in only 7 languages using syllable-level entropy estimates relative to Vietnamese; spontaneous multi-party dialogue, tonal languages, and child-directed speech shift instantaneous bitrates materially around the ~39 bits/s mean (Shannon 1951; Coupé et al. 2019).',
      source_id: 'src-p802-pellegrino-2011',
      independent_source_id: 'src-p802-shannon-1951'
    },
    {
      obs_id: 'bw-reading-silent-nonfiction-wpm',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'Adult silent non-fiction reading vs. DeepSeek-V3 per-user decode (wpm)',
      channel_category: 'silent_reading',
      human_metric_value: 238,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 175,
      human_ci_or_range_high: 300,
      ai_comparator_model_id: 'deepseek/deepseek-v3',
      ai_metric_value: dsr1ProdWpm,
      ai_metric_unit: 'wpm',
      silicon_to_human_ratio: computeSiliconToHumanRatio(238, dsr1ProdWpm, 'wpm'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user online production stream. Brysbaert (2019) meta-analysis (190 studies, 18,573 participants) estimates average adult silent non-fiction reading at 238 wpm (19,040 tokens per reading-hour at 0.75 words/tok). Paired against DeepSeek-V3/R1 combined 24h prod. output midpoint 21 tok/s = 945.0 wpm.',
      counter_evidence_and_limits:
        'DeepSeek reports a combined V3+R1 24h mean (20-22 tok/s) rather than separating V3 from R1 streams, and silicon streaming speed ignores human reading bottlenecks when a human must audit or comprehend the generated output. Technical prose, math, and code push human reading rates well below 175 wpm (Brysbaert 2019).',
      source_id: 'src-p801-brysbaert-2019',
      independent_source_id: 'src-p802-deepseek-open-infra-2025'
    },
    {
      obs_id: 'bw-reading-silent-fiction-wpm',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'Adult silent fiction reading rate (English meta-analysis & IReST)',
      channel_category: 'silent_reading',
      human_metric_value: 260,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 175,
      human_ci_or_range_high: 320,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Brysbaert (2019) reports 260 wpm mean for silent fiction reading (faster than non-fiction due to lower lexical rarity and stronger discourse predictability), corroborated by standardized multi-language IReST paragraphs (Trauzettel-Klosinski & Dietz 2012).',
      counter_evidence_and_limits:
        'Cross-linguistic WPM diverges sharply across scripts and word lengths (e.g., German compound nouns vs. English vs. Chinese characters); standardizing on characters/min or entropy-adjusted bits/s removes script bias. Studies skew toward university-educated young adults (Brysbaert 2019; Trauzettel-Klosinski & Dietz 2012).',
      source_id: 'src-p801-brysbaert-2019',
      independent_source_id: 'src-p802-trauzettel-2012'
    },
    {
      obs_id: 'bw-reading-comprehension-ceiling-wpm',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'Silent reading comprehension ceiling before saccade-skipping loss',
      channel_category: 'silent_reading',
      human_metric_value: 300,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 250,
      human_ci_or_range_high: 350,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Comprehensive eye-movement review shows normal adult reading operates near 250-350 wpm constrained by ~200-250 ms fixation durations and narrow foveal span; commercial "speed-reading" claims above 500-1,000 wpm sacrifice comprehension via skimming (Rayner et al. 2016; Brysbaert 2019).',
      counter_evidence_and_limits:
        'Strategic skimming can exceed 500 wpm for familiar topical gist or keyword search, and RSVP devices eliminate saccades — yet Rayner et al. (2016) prove eliminating regressive eye movements impairs syntactic integration and detailed comprehension, confirming a hard speed-accuracy trade-off.',
      source_id: 'src-p802-rayner-2016',
      independent_source_id: 'src-p801-brysbaert-2019'
    },
    {
      obs_id: 'bw-inner-speech-articulatory-latency-ms',
      subsystem_id: 'sub-inner-speech-articulatory-loop',
      task_or_channel_name: 'Subvocal inner-speech latency vs. MLPerf DeepSeek-R1 interactive TTFT SLA',
      channel_category: 'inner_speech',
      human_metric_value: 300,
      human_metric_unit: 'ms',
      human_ci_or_range_low: 200,
      human_ci_or_range_high: 600,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: loadgen.deepseekR1InteractiveTtftMs,
      ai_metric_unit: 'ms',
      silicon_to_human_ratio: computeSiliconToHumanRatio(300, loadgen.deepseekR1InteractiveTtftMs, 'ms'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: MLPerf LoadGen interactive TTFT SLA ceiling (ratio = human / ai, so < 1 means human faster). Human subvocal articulation onset spans ~200-600 ms (mid 300 ms; Perrone-Bertolotti et al. 2014). Descriptive Experience Sampling finds inner speech occurs in ~26% of waking moments (0-75% across individuals; Heavey & Hurlburt 2008).',
      counter_evidence_and_limits:
        'MLPerf 1,500 ms TTFT is a P99 contractual SLA ceiling rather than typical unloaded P50 latency (which can drop below 500 ms), and DeepSeek-R1 reasoning models frequently emit hidden thinking tokens before final answer delivery, increasing true time-to-first-useful-answer well beyond raw TTFT.',
      source_id: 'src-p802-perrone-bertolotti-2014',
      independent_source_id: 'src-p802-heavey-hurlburt-2008'
    },
    {
      obs_id: 'bw-inner-speech-anendophasia-bits',
      subsystem_id: 'sub-inner-speech-articulatory-loop',
      task_or_channel_name: 'Inner-speech verbal thought bandwidth & anendophasia heterogeneity',
      channel_category: 'inner_speech',
      human_metric_value: 10,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 5,
      human_ci_or_range_high: 15,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Self-reported verbal thought and articulatory-loop serial deliberation operates near ~10 bits/s, yet Nedergaard & Lupyan (2024) document anendophasia (informally spelled anendophonia in some summaries) — individuals with absent or minimal inner speech who perform normally on most nonverbal tasks.',
      counter_evidence_and_limits:
        'Phenomenological self-report suffers from high inter-individual variance and introspection noise (Alderson-Day & Fernyhough 2015). Anendophasia participants exhibit selective verbal working-memory and rhyme-judgment deficits rather than global cognitive impairment, decoupling inner speech from general reasoning.',
      source_id: 'src-p801-nedergaard-lupyan-2024',
      independent_source_id: 'src-p801-alderson-day-2015'
    },
    {
      obs_id: 'bw-conscious-throughput-zheng-bits',
      subsystem_id: 'sub-symbolic-formal-math-reasoning',
      task_or_channel_name: 'Human conscious behavioral throughput vs. MLPerf gpt-oss-120b TPOT SLA (bits/s)',
      channel_category: 'conscious_throughput',
      human_metric_value: 10,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 5,
      human_ci_or_range_high: 15,
      ai_comparator_model_id: 'openai/gpt-oss-120b',
      ai_metric_value: gptOssTpotBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(10, gptOssTpotBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user stream minimum decode floor under MLPerf LoadGen interactive TPOT SLA (15 ms/tok = 66.67 tok/s × 5.5 Shannon bits/tok = 366.67 bits/s). Zheng & Meister (2024) synthesize ~10 bits/s as the universal human conscious/behavioral decision throughput across reading, typing, gaming, and memory tasks.',
      counter_evidence_and_limits:
        'Comparing human conscious decision throughput (which integrates sensory grounding, goal selection, and motor control) to an LLM token-emission SLA floor conflates syntax/entropy bitrate with genuine decision information; Zheng & Meister (2024) note ~10 bits/s reflects an outer-loop serial bottleneck rather than total neural computation.',
      source_id: 'src-p801-zheng-meister-2024',
      independent_source_id: 'src-p802-mlperf-loadgen-conf'
    },
    {
      obs_id: 'bw-conscious-hick-choice-bits',
      subsystem_id: 'sub-symbolic-formal-math-reasoning',
      task_or_channel_name: 'Hick-Hyman choice reaction-time & channel-capacity rate',
      channel_category: 'conscious_throughput',
      human_metric_value: 7,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 4,
      human_ci_or_range_high: 10,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Classic information-theoretic psychology places human unpracticed stimulus-response gain near ~5-7 bits/s (Hick 1952) and unidimensional absolute-judgment channel capacity near ~2.5-3.2 bits ("7 +/- 2" items, Miller 1956), aligning tightly with Zheng & Meister (2024) ~10 bits/s upper ceiling.',
      counter_evidence_and_limits:
        'Hick (1952) linearity breaks down for highly over-learned stimulus-response mappings (e.g., saccades toward targets, compatible key-presses) and chunking allows experts (chess, Morse, transcription) to bypass naive bit-count limits by compressing recurring patterns into larger discrete symbols (Miller 1956).',
      source_id: 'src-p802-hick-1952',
      independent_source_id: 'src-p802-miller-1956'
    },
    {
      obs_id: 'bw-conscious-power-watts',
      subsystem_id: 'sub-symbolic-formal-math-reasoning',
      task_or_channel_name: 'Whole human brain metabolic power vs. single NVIDIA GB300 GPU TGP (W)',
      channel_category: 'conscious_throughput',
      human_metric_value: 20,
      human_metric_unit: 'watts',
      human_ci_or_range_low: 18,
      human_ci_or_range_high: 22,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: mlperf.tgpWattsPerGpu,
      ai_metric_unit: 'watts',
      silicon_to_human_ratio: computeSiliconToHumanRatio(20, mlperf.tgpWattsPerGpu, 'watts'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: 1x NVIDIA GB300 GPU die/module TGP (1,400 W from MLPerf 6.0-0078 Notes; 72-GPU NVL72 rack draws 100,800 W GPU-TGP = 5,040x brain). Adult human brain draws ~20 W (~20% of resting metabolic power; Raichle & Gusnard 2002) while sustaining continuous sensory, autonomic, motor, and conscious activity.',
      counter_evidence_and_limits:
        'MLPerf v6.0 summary_results.json reports has_power=false across all 520 rows; 1,400 W TGP is strictly a GPU-module lower bound excluding Grace CPUs, DRAM, NVLink switches, cooling, power-delivery losses, and datacenter PUE (1.1x-1.3x), whereas 20 W covers the complete brain excluding body maintenance.',
      source_id: 'src-p801-raichle-gusnard-2002',
      independent_source_id: 'src-p802-mlperf-v60-results'
    },
    {
      obs_id: 'bw-raw-sensory-total-bits',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Peripheral total sensory receptor flux (non-conscious input ceiling)',
      channel_category: 'raw_sensory_input',
      human_metric_value: 1_000_000_000,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 100_000_000,
      human_ci_or_range_high: 1_000_000_000,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      population_or_phenomenon_notes:
        'Aggregate peripheral transduction across photoreceptors, cochlea, skin mechanoreceptors, vestibular, and chemosensory afferents transmits ~10^8-10^9 bits/s raw flux — ~10^8:1 above ~10 bits/s conscious serial throughput (Zheng & Meister 2024; Koch et al. 2006). Kept isolated from behavioral output rows.',
      counter_evidence_and_limits:
        'Order-of-magnitude E5 structural estimate rather than a direct Shannon mutual-information measurement of natural sensory scenes; photoreceptor redundancy and retinal predictive coding compress visual signals dramatically before V1, so effective non-redundant receptor entropy is far lower than raw spike-capacity ceilings.',
      source_id: 'src-p801-zheng-meister-2024',
      independent_source_id: 'src-p801-koch-2006'
    },
    {
      obs_id: 'bw-raw-optic-nerve-bits',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Human/mammalian optic-nerve total retinal ganglion output',
      channel_category: 'raw_sensory_input',
      human_metric_value: 8_750_000,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 8_700_000,
      human_ci_or_range_high: 10_000_000,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Scaled from guinea-pig retinal ganglion cell spike-train entropy (~875,000 bits/s across ~100k RGCs) to ~1M human optic-nerve fibers yields ~8.75 x 10^6 bits/s (~10^7 bits/s Ethernet-scale link; Koch et al. 2006; Zheng & Meister 2024). Peripheral input only — never spliced onto behavioral output.',
      counter_evidence_and_limits:
        'Koch et al. (2006) extrapolate from ex vivo guinea-pig retinal patches rather than direct in vivo human optic-nerve recordings, and assume naturalistic movie statistics; foveal-to-peripheral ganglion density differences and microsaccadic sampling introduce substantial uncertainty around the ~8.75 Mb/s extrapolation.',
      source_id: 'src-p801-koch-2006',
      independent_source_id: 'src-p801-zheng-meister-2024'
    },
    {
      obs_id: 'bw-motor-fitts-manual-bits',
      subsystem_id: 'sub-somatosensory-proprioception-hand',
      task_or_channel_name: 'Fitts law closed-loop manual aiming information capacity',
      channel_category: 'proprioceptive_motor_control',
      human_metric_value: 10,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 8,
      human_ci_or_range_high: 12,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Classic Fitts (1954) reciprocal tapping and disc-transfer experiments establish an index-of-performance capacity of ~10-12 bits/s for conscious goal-directed arm-hand targeting, complemented by much faster subcortical spinal/tactile grip reflexes (<60 ms; Johansson & Flanagan 2009).',
      counter_evidence_and_limits:
        'Fitts law captures strictly serial endpoint targeting under visual feedback and misses parallel high-DoF tactile micro-adjustments (slip arrest, compliance, force distribution across 17,000+ fingertip mechanoreceptors) that sustain human dexterous manipulation well beyond current robotic hands (Johansson & Flanagan 2009).',
      source_id: 'src-p802-fitts-1954',
      independent_source_id: 'src-p801-johansson-flanagan-2009'
    },
    {
      obs_id: 'bw-motor-typing-skilled-wpm',
      subsystem_id: 'sub-somatosensory-proprioception-hand',
      task_or_channel_name: 'Skilled transcription typing vs. MLPerf Llama-3.1-8B interactive TPOT SLA (wpm)',
      channel_category: 'proprioceptive_motor_control',
      human_metric_value: 60,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 40,
      human_ci_or_range_high: 100,
      ai_comparator_model_id: 'meta-ai/llama-3.1-8b',
      ai_metric_value: llama8bTpotWpm,
      ai_metric_unit: 'wpm',
      silicon_to_human_ratio: computeSiliconToHumanRatio(60, llama8bTpotWpm, 'wpm'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user stream minimum decode floor under MLPerf LoadGen interactive TPOT SLA for Llama-3.1-8B (30 ms/tok = 33.33 tok/s = 1,500.0 wpm at 0.75 words/tok). Average skilled transcription typists sustain ~60 wpm (40-100 wpm across typical/expert typists; Salthouse 1986).',
      counter_evidence_and_limits:
        'Transcription typing copies pre-existing text without composing ideas (original prose composition averages ~20-40 wpm), whereas world-record burst typists reach ~200 wpm. Conversely, Llama-3.1-8B is a compact 8B model trading reasoning fidelity for low serving latency and cannot execute physical keystroke motor tasks.',
      source_id: 'src-p802-salthouse-1986',
      independent_source_id: 'src-p802-mlperf-loadgen-conf'
    },
    {
      obs_id: 'bw-llm-gen-dsr1-user-wpm',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'DeepSeek-R1 24h production per-user output speed vs. silent reading (wpm)',
      channel_category: 'llm_text_generation',
      human_metric_value: 238,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 175,
      human_ci_or_range_high: 300,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: dsr1ProdWpm,
      ai_metric_unit: 'wpm',
      silicon_to_human_ratio: computeSiliconToHumanRatio(238, dsr1ProdWpm, 'wpm'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: per-user online production stream (web, app, and API combined; 226.75 average 8-H800 nodes, 168B output tokens / 24h). DeepSeek reports 20-22 tok/s average output speed (mid 21 tok/s = 945.0 wpm), ~4x adult silent non-fiction reading speed.',
      counter_evidence_and_limits:
        'Production telemetry pools DeepSeek-V3 and DeepSeek-R1 streams across daytime peaks and off-peak nights; R1 emits long reasoning traces whose useful answer-per-word ratio is lower than edited human prose, and hardware leasing assumed $2/H800-hr rather than fully burdened hyperscaler CapEx+PUE (DeepSeek-R1 Nature 2025).',
      source_id: 'src-p802-deepseek-open-infra-2025',
      independent_source_id: 'src-p802-deepseek-r1-2025'
    },
    {
      obs_id: 'bw-llm-gen-dsr1-gb300-gpu-bits',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'DeepSeek-R1 MLPerf v6.0 1x GB300 interactive decode vs. reading bitrate (bits/s)',
      channel_category: 'llm_text_generation',
      human_metric_value: 40,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 45,
      ai_comparator_model_id: 'deepseek/deepseek-r1',
      ai_metric_value: dsr1GpuBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(40, dsr1GpuBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-GPU aggregate interactive throughput across 72-GPU GB300 NVL72 rack (MLPerf 6.0-0078: ${mlperf.deepseekR1RackTokS} tok/s ÷ ${mlperf.totalAccelerators} = ${roundTo(mlperf.deepseekR1GpuTokS, 2)} tok/s/GPU × 5.5 Shannon bits/tok). Human silent reading anchor ~40 bits/s.`,
      counter_evidence_and_limits:
        'Aggregate per-GPU batch throughput serves dozens of concurrent user streams and requires NVLink72 domain coupling (100.8 kW rack GPU-TGP; ~13.68 bits/J GPU-only vs ~1.96 bits/J symbolic brain), not single-stream latency. MLPerf Closed Division uses TensorRT-LLM quantization and synthetic benchmark prompts (Reddi et al. 2020).',
      source_id: 'src-p802-mlperf-v60-results',
      independent_source_id: 'src-p802-reddi-mlperf-2020'
    },
    {
      obs_id: 'bw-llm-gen-llama405b-gb300-gpu-bits',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'Llama-3.1-405B dense MLPerf v6.0 1x GB300 interactive decode (bits/s)',
      channel_category: 'llm_text_generation',
      human_metric_value: 40,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 45,
      ai_comparator_model_id: 'meta-ai/llama-3.1-405b',
      ai_metric_value: llama405bGpuBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(40, llama405bGpuBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-GPU aggregate interactive throughput across 72-GPU GB300 NVL72 rack (MLPerf 6.0-0078: ${mlperf.llama405bRackTokS} tok/s ÷ ${mlperf.totalAccelerators} = ${roundTo(mlperf.llama405bGpuTokS, 2)} tok/s/GPU × 5.5 Shannon bits/tok). Entropy anchor: Brown et al. (1992) upper-bound printed-English entropy ~1.75 bits/char.`,
      counter_evidence_and_limits:
        'Dense 405B-active-parameter serving is heavily HBM-bandwidth-bound: 1x GB300 yields only ~1.00 bits/J GPU-TGP-only (below the ~1.96 bits/J symbolic brain reading baseline and orders below raw sensory efficiency), illustrating the massive energy penalty of dense activation vs. sparse MoE routing (Brown et al. 1992).',
      source_id: 'src-p802-mlperf-v60-results',
      independent_source_id: 'src-p802-brown-1992'
    },
    {
      obs_id: 'bw-llm-gen-gptoss120b-gb300-gpu-bits',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'gpt-oss-120b sparse MoE MLPerf v6.0 1x GB300 interactive decode (bits/s)',
      channel_category: 'llm_text_generation',
      human_metric_value: 40,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 45,
      ai_comparator_model_id: 'openai/gpt-oss-120b',
      ai_metric_value: gptOss120bGpuBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(40, gptOss120bGpuBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-GPU aggregate interactive throughput across 72-GPU GB300 NVL72 rack (MLPerf 6.0-0078: ${mlperf.gptOss120bRackTokS} tok/s ÷ ${mlperf.totalAccelerators} = ${roundTo(mlperf.gptOss120bGpuTokS, 2)} tok/s/GPU × 5.5 Shannon bits/tok). Sparse 116.8B/5.1B-active MoE maximizes memory-bandwidth leverage (Kwon et al. 2023).`,
      counter_evidence_and_limits:
        'High per-GPU bitrate (~36.95 bits/J GPU-TGP-only) relies on aggressive active-parameter sparsity (5.1B active), PagedAttention KV batching, and NVFP4/FP8 serving precision over 72 pooled GPUs; single-user streams remain memory-latency-limited and rack-level TCO excludes host CPUs, networking, and PUE overhead.',
      source_id: 'src-p802-mlperf-v60-results',
      independent_source_id: 'src-p802-kwon-vllm-2023'
    },
    {
      obs_id: 'bw-llm-gen-dsv3-node-decode-bits',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'DeepSeek-V3/R1 8-H800 node aggregate decode throughput (bits/s)',
      channel_category: 'llm_text_generation',
      human_metric_value: 40,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 45,
      ai_comparator_model_id: 'deepseek/deepseek-v3',
      ai_metric_value: dsv3NodeDecodeBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(40, dsv3NodeDecodeBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-8-H800-GPU node aggregate decoding (NOT single-GPU or single-user). DeepSeek Day 6 reports ~${deepseek.nodeDecodeTokS / 1000}k tok/s/node × 5.5 Shannon bits/tok using cross-node EP144/DP144 expert parallelism and FP8/BF16 mixed precision (DeepSeek-V3 Technical Report 2024).`,
      counter_evidence_and_limits:
        'Comparing an entire 8-GPU node (~5.6 kW GPU-TDP alone, ~14.5 bits/J GPU-only) against one 20 W human brain inflates apparent speed by 8x relative to per-GPU baselines and hundreds-fold relative to per-user streams; requires massive 18-node (144-GPU) EP144 deployment units to sustain batch saturation.',
      source_id: 'src-p802-deepseek-open-infra-2025',
      independent_source_id: 'src-p802-deepseek-v3-2024'
    },
    {
      obs_id: 'bw-llm-gen-llama405b-ttft-ms',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'Human visual word recognition vs. MLPerf Llama-3.1-405B interactive TTFT SLA (ms)',
      channel_category: 'llm_text_generation',
      human_metric_value: 210,
      human_metric_unit: 'ms',
      human_ci_or_range_low: 170,
      human_ci_or_range_high: 250,
      ai_comparator_model_id: 'meta-ai/llama-3.1-405b',
      ai_metric_value: loadgen.llama405bInteractiveTtftMs,
      ai_metric_unit: 'ms',
      silicon_to_human_ratio: computeSiliconToHumanRatio(210, loadgen.llama405bInteractiveTtftMs, 'ms'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes:
        'Serving scale: MLPerf LoadGen interactive TTFT SLA ceiling (ratio = human / ai, so 0.0467x means human is ~21.4x faster at first-token latency). Human VWFA silent-reading fixation takes ~170-250 ms (mid 210 ms); MLPerf allows up to 4,500 ms TTFT for dense 405B prefill.',
      counter_evidence_and_limits:
        'Prefill-decode interference under shared batching drives large tail TTFT spikes; chunked-prefill schedulers like Sarathi-Serve (Agrawal et al. 2024) trade slight decode stalls to bound TTFT. Moreover, 4,500 ms reflects a P99 SLA ceiling over multi-hundred-token prompts rather than a single-word latency.',
      source_id: 'src-p802-mlperf-loadgen-conf',
      independent_source_id: 'src-p802-agrawal-sarathi-2024'
    },
    {
      obs_id: 'bw-llm-ingest-dsv3-uncached-wpm',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'DeepSeek-V3/R1 8-H800 node uncached compute prefill vs. silent reading (wpm)',
      channel_category: 'llm_context_ingestion',
      human_metric_value: 238,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 175,
      human_ci_or_range_high: 300,
      ai_comparator_model_id: 'deepseek/deepseek-v3',
      ai_metric_value: dsv3UncachedPrefillWpm,
      ai_metric_unit: 'wpm',
      silicon_to_human_ratio: computeSiliconToHumanRatio(238, dsv3UncachedPrefillWpm, 'wpm'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-8-H800-GPU node uncached compute prefill (excludes ${deepseek.kvCacheHitPct}% on-disk KV-cache prefix hits: ${deepseek.nodePrefillTotalTokS / 1000}k × (1 - ${deepseek.kvCacheHitPct / 100}) = ${roundTo(deepseek.nodePrefillUncachedTokS, 1)} tok/s × 45 wpm/tok/s). Prefill-decode disaggregation architecture documented in DistServe (Zhong et al. 2024).`,
      counter_evidence_and_limits:
        'High parallel prefill ingestion does NOT equal durable episodic encoding or guaranteed long-context retrieval (see RULER degradation row); it scales over 8 GPUs using EP32/DP32 disaggregation and processes transient KV tensors discarded after the session rather than updating synaptic weights.',
      source_id: 'src-p802-deepseek-open-infra-2025',
      independent_source_id: 'src-p802-zhong-distserve-2024'
    },
    {
      obs_id: 'bw-llm-ingest-mixtral-ruler-128k-pct',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'RULER long-context effective retrieval accuracy at 128K (Mixtral-8x7B)',
      channel_category: 'llm_context_ingestion',
      human_metric_value: 90,
      human_metric_unit: 'pct_accuracy',
      human_ci_or_range_low: 80,
      human_ci_or_range_high: 95,
      ai_comparator_model_id: 'mistral-ai/mixtral-8x7b',
      ai_metric_value: mixtralRuler128kPct,
      ai_metric_unit: 'pct_accuracy',
      silicon_to_human_ratio: computeSiliconToHumanRatio(90, mixtralRuler128kPct, 'pct_accuracy'),
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes:
        'Mixtral-8x7B (32K claimed canonical window) scores 94.9% at 4K, degrades to 85.9% at 32K, and collapses to 44.5% at 128K on RULER (13 synthetic tasks across retrieval, tracking, aggregation, QA; Hsieh et al. 2024). Contrast 128K-claimed models: Llama-3.1-8B-Instruct drops 95.5% -> 77.0% (eff. 32K); GPT-4-1106-preview drops 96.6% -> 81.2% (eff. 64K).',
      counter_evidence_and_limits:
        'Mixtral-8x7B is extrapolated 4x beyond its 32K native window here to illustrate nominal-vs.-effective decay; newer 1M-window models (e.g., Gemini 1.5 Pro 94.4% at 128K) retain far more fidelity, yet U-shaped "Lost in the Middle" position biases persist on multi-document QA (Liu et al. 2024). Human 90% anchor reflects attentive short-pass recall, not unaided 128K-token verbatim recall.',
      source_id: 'src-p802-hsieh-ruler-2024',
      independent_source_id: 'src-p802-liu-lost-middle-2024'
    },
    {
      obs_id: 'bw-llm-ingest-dsv3-total-kvcache-bits',
      subsystem_id: 'sub-written-text-vwfa-reading',
      task_or_channel_name: 'DeepSeek-V3/R1 8-H800 node total prefill incl. KV-cache prefix hits (bits/s)',
      channel_category: 'llm_context_ingestion',
      human_metric_value: 40,
      human_metric_unit: 'bits_per_sec',
      human_ci_or_range_low: 35,
      human_ci_or_range_high: 45,
      ai_comparator_model_id: 'deepseek/deepseek-v3',
      ai_metric_value: dsv3TotalPrefillBits,
      ai_metric_unit: 'bits_per_sec',
      silicon_to_human_ratio: computeSiliconToHumanRatio(40, dsv3TotalPrefillBits, 'bits_per_sec'),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      population_or_phenomenon_notes: `Serving scale: per-8-H800-GPU node total prefill INCLUDING ${deepseek.kvCacheHitPct}% on-disk KV-cache prefix hits (342B cached / 608B total input tokens = 2.29x headline inflation vs. uncached 32.2k tok/s compute prefill; ${deepseek.nodePrefillTotalTokS / 1000}k tok/s × 5.5 Shannon bits/tok). Prefix reuse mechanisms parallel SGLang RadixAttention (Zheng et al. 2024).`,
      counter_evidence_and_limits:
        'Headline prefill throughput counts repeated system prompts, chat histories, and multi-turn document prefixes read from SSD cache rather than fresh attentional processing — inflating raw token-ingestion ratios by 2.29x over uncached compute prefill. Purified to bits_per_sec so pct_accuracy remains strictly retrieval accuracy.',
      source_id: 'src-p802-deepseek-open-infra-2025',
      independent_source_id: 'src-p802-zheng-sglang-2024'
    },
    ...WAVE1_SUBSYSTEM_AND_BCI_BANDWIDTH_ROWS
  ]
}

/**
 * Builds the zero-auth Ring 3C P8.02 + Convergence Wave 1 adapter fetching 29 OpenAlex CC0 works (1951-2025)
 * + 3 raw GitHub permissive primary artifacts (MLPerf v6.0, mlperf.conf, DeepSeek Day 6),
 * emitting 32 non-colliding metadata_only sources and 41 human-vs.-silicon bandwidth rows.
 */
export const buildCognitionBandwidthAdapter = (): SyncAdapter => ({
  id: 'cognition-bandwidth',
  providerId: COGNITION_BANDWIDTH_PROVIDER_ID,
  description:
    'P8.02 + Wave 1 Human biological I/O, BCI channels & frontier AI symbolic bandwidth benchmarks (29 OpenAlex CC0 + 3 GitHub MLPerf/DeepSeek artifacts = 32 sources + 41 human_ai_bandwidth rows across 10/11 categories, 5/6 units)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_BANDWIDTH_OPENALEX_SPECS) {
      sources.push(await fetchOpenAlexBandwidthSource(ctx, spec))
    }

    const githubTexts = new Map<string, string>()
    for (const spec of COGNITION_BANDWIDTH_GITHUB_SPECS) {
      const fetched = await fetchGithubBandwidthSource(ctx, spec)
      sources.push(fetched.source)
      githubTexts.set(spec.source_id, fetched.text)
    }

    const mlperfJson = githubTexts.get('src-p802-mlperf-v60-results')
    const confText = githubTexts.get('src-p802-mlperf-loadgen-conf')
    const deepseekMd = githubTexts.get('src-p802-deepseek-open-infra-2025')
    if (!mlperfJson || !confText || !deepseekMd) {
      throw new Error('Missing cached GitHub payload required to compute silicon bandwidth metrics')
    }

    const parsedMetrics: ParsedSiliconBandwidthMetrics = {
      mlperf: parseMlperfV60Metrics(mlperfJson),
      loadgen: parseMlperfLoadgenConf(confText),
      deepseek: parseDeepSeekOpenInfraMetrics(deepseekMd)
    }

    const bandwidthRows = buildHumanAiBandwidthRows(parsedMetrics)
    const total = sources.length + bandwidthRows.length
    ctx.prisma.recordIdentified(total)
    ctx.prisma.recordScreened(total)
    ctx.prisma.recordIncluded(total)

    return {
      tables: {
        sources,
        human_ai_bandwidth: bandwidthRows
      },
      databasesQueried: ['openalex', 'mlcommons-github', 'deepseek-open-infra'],
      searchQueryExact: `cognition-bandwidth: ${COGNITION_BANDWIDTH_OPENALEX_SPECS.length} OpenAlex CC0 metadata_only works (1951-2025) + ${COGNITION_BANDWIDTH_GITHUB_SPECS.length} permissive GitHub MLPerf/DeepSeek artifacts + ${bandwidthRows.length} human_ai_bandwidth rows (Ring 3C P8.02 + Wave 1)`
    }
  }
})

export const cognitionBandwidthAdapter: SyncAdapter = buildCognitionBandwidthAdapter()
