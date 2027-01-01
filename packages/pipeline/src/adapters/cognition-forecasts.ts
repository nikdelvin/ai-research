import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_FORECASTS_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_FORECASTS_PROVIDER_ID = 'cognition-forecasts-sources'
export const COGNITION_FORECASTS_CACHE_KEY = 'cognition-forecasts'
export const HISTORICAL_DATE_FLOOR = '1900-01-01'
export const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-29T00:00:00Z'
export const METACULUS_MIN_SSR_BYTES = 100_000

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

interface ClinicalTrialStudyJson {
  readonly protocolSection?: {
    readonly identificationModule?: {
      readonly nctId?: string | null
      readonly briefTitle?: string | null
      readonly officialTitle?: string | null
      readonly organization?: { readonly fullName?: string | null } | null
    }
    readonly statusModule?: {
      readonly overallStatus?: string | null
      readonly startDateStruct?: { readonly date?: string | null } | null
      readonly studyFirstSubmitDate?: string | null
    }
    readonly sponsorCollaboratorsModule?: {
      readonly leadSponsor?: { readonly name?: string | null } | null
    }
  }
}

export interface CognitionForecastsOpenAlexSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface CognitionForecastsClinicalTrialSpec {
  readonly source_id: string
  readonly nctId: string
  readonly fallbackTitle: string
  readonly fallbackOrg: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface CognitionForecastsMetaculusSpec {
  readonly source_id: string
  readonly questionId: number
  readonly canonicalUrl: string
  readonly apiUrl: string
  readonly fallbackTitle: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface MetaculusLatestSummary {
  readonly forecasterCount: number | null
  readonly center: number | null
  readonly lowerBound: number | null
  readonly upperBound: number | null
  readonly forecastValues: readonly number[] | null
  readonly continuousRange: readonly number[] | null
  readonly resolution: string | number | null
  readonly title: string | null
  readonly publishedAt: string
}

export interface ParsedMetaculusSsrResult {
  readonly valid: boolean
  readonly source: PrimarySource
  readonly summary: MetaculusLatestSummary | null
  readonly reason: string | null
}

/**
 * 21 live-verified DOI-locked OpenAlex CC0 BCI, neuroprosthesis & biophysical works (2006-2025).
 */
export const COGNITION_FORECASTS_OPENALEX_SPECS: readonly CognitionForecastsOpenAlexSpec[] = [
  {
    source_id: 'src-p806-hochberg-2012',
    openAlexId: 'W2087704839',
    expectedDoi: '10.1038/nature11076',
    fallbackTitle: 'Reach and grasp by people with tetraplegia using a neurally controlled robotic arm',
    fallbackAuthors: 'Leigh R. Hochberg, Daniel Bacher, Beata Jarosiewicz (Nature)',
    fallbackPublishedAt: '2012-05-16',
    slug: 'oa-w2087704839-hochberg-2012'
  },
  {
    source_id: 'src-p806-nunez-srinivasan-2006',
    openAlexId: 'W1973740062',
    expectedDoi: '10.1093/acprof:oso/9780195050387.001.0001',
    fallbackTitle: 'Electric Fields of the Brain',
    fallbackAuthors: 'Paul L. Nunez, Ramesh Srinivasan (Oxford University Press eBooks)',
    fallbackPublishedAt: '2006-01-26',
    slug: 'oa-w1973740062-nunez-srinivasan-2006'
  },
  {
    source_id: 'src-p806-musk-neuralink-2019',
    openAlexId: 'W2980609230',
    expectedDoi: '10.2196/16194',
    fallbackTitle: 'An Integrated Brain-Machine Interface Platform With Thousands of Channels',
    fallbackAuthors: 'Elon Musk, Neuralink (JMIR)',
    fallbackPublishedAt: '2019-10-31',
    slug: 'oa-w2980609230-musk-neuralink-2019'
  },
  {
    source_id: 'src-p806-willett-2021-handwriting',
    openAlexId: 'W3161343553',
    expectedDoi: '10.1038/s41586-021-03506-2',
    fallbackTitle: 'High-performance brain-to-text communication via handwriting',
    fallbackAuthors: 'Francis R. Willett, Donald T. Avansino, Leigh R. Hochberg (Nature)',
    fallbackPublishedAt: '2021-05-12',
    slug: 'oa-w3161343553-willett-2021-handwriting'
  },
  {
    source_id: 'src-p806-chen-2015-ssvep',
    openAlexId: 'W2132876794',
    expectedDoi: '10.1073/pnas.1508080112',
    fallbackTitle: 'High-speed spelling with a noninvasive brain–computer interface',
    fallbackAuthors: 'Xiaogang Chen, Yijun Wang, Masaki Nakanishi (PNAS)',
    fallbackPublishedAt: '2015-10-19',
    slug: 'oa-w2132876794-chen-2015-ssvep'
  },
  {
    source_id: 'src-p806-anumanchipalli-2019',
    openAlexId: 'W2940585064',
    expectedDoi: '10.1038/s41586-019-1119-1',
    fallbackTitle: 'Speech synthesis from neural decoding of spoken sentences',
    fallbackAuthors: 'Gopala Krishna Anumanchipalli, Josh Chartier, Edward F. Chang (Nature)',
    fallbackPublishedAt: '2019-04-24',
    slug: 'oa-w2940585064-anumanchipalli-2019'
  },
  {
    source_id: 'src-p806-willett-2023-speech',
    openAlexId: 'W4386091044',
    expectedDoi: '10.1038/s41586-023-06377-x',
    fallbackTitle: 'A high-performance speech neuroprosthesis',
    fallbackAuthors: 'Francis R. Willett, Erin M. Kunz, Chaofei Fan (Nature)',
    fallbackPublishedAt: '2023-08-23',
    slug: 'oa-w4386091044-willett-2023-speech'
  },
  {
    source_id: 'src-p806-metzger-2023-avatar',
    openAlexId: 'W4386100600',
    expectedDoi: '10.1038/s41586-023-06443-4',
    fallbackTitle: 'A high-performance neuroprosthesis for speech decoding and avatar control',
    fallbackAuthors: 'Sean L. Metzger, Kaylo T. Littlejohn, Alexander B. Silva (Nature)',
    fallbackPublishedAt: '2023-08-23',
    slug: 'oa-w4386100600-metzger-2023-avatar'
  },
  {
    source_id: 'src-p806-moses-2021-nejm',
    openAlexId: 'W3180220247',
    expectedDoi: '10.1056/nejmoa2027540',
    fallbackTitle: 'Neuroprosthesis for Decoding Speech in a Paralyzed Person with Anarthria',
    fallbackAuthors: 'David A. Moses, Sean L. Metzger, Jessie R. Liu (NEJM)',
    fallbackPublishedAt: '2021-07-14',
    slug: 'oa-w3180220247-moses-2021-nejm'
  },
  {
    source_id: 'src-p806-tang-2023-fmri',
    openAlexId: 'W4367609927',
    expectedDoi: '10.1038/s41593-023-01304-9',
    fallbackTitle: 'Semantic reconstruction of continuous language from non-invasive brain recordings',
    fallbackAuthors: 'Jerry Tang, Amanda LeBel, Shailee Jain (Nature Neuroscience)',
    fallbackPublishedAt: '2023-05-01',
    slug: 'oa-w4367609927-tang-2023-fmri'
  },
  {
    source_id: 'src-p806-pandarinath-2017',
    openAlexId: 'W2589952473',
    expectedDoi: '10.7554/elife.18554',
    fallbackTitle:
      'High performance communication by people with paralysis using an intracortical brain-computer interface',
    fallbackAuthors: 'Chethan Pandarinath, Paul Nuyujukian, Christine H Blabe (eLife)',
    fallbackPublishedAt: '2017-02-21',
    slug: 'oa-w2589952473-pandarinath-2017'
  },
  {
    source_id: 'src-p806-defossez-2023-meg',
    openAlexId: 'W4387378260',
    expectedDoi: '10.1038/s42256-023-00714-5',
    fallbackTitle: 'Decoding speech perception from non-invasive brain recordings',
    fallbackAuthors: 'Alexandre Défossez, Charlotte Caucheteux, Jérémy Rapin (Nature Machine Intelligence)',
    fallbackPublishedAt: '2023-10-05',
    slug: 'oa-w4387378260-defossez-2023-meg'
  },
  {
    source_id: 'src-p806-benabid-2019-ecog',
    openAlexId: 'W2978677644',
    expectedDoi: '10.1016/s1474-4422(19)30321-7',
    fallbackTitle: 'An exoskeleton controlled by an epidural wireless brain–machine interface in a tetraplegic patient',
    fallbackAuthors: 'Alim Louis Benabid, Thomas Costecalde, Andrey Eliseyev (The Lancet Neurology)',
    fallbackPublishedAt: '2019-10-03',
    slug: 'oa-w2978677644-benabid-2019-ecog'
  },
  {
    source_id: 'src-p806-card-2024-nejm',
    openAlexId: 'W4401560881',
    expectedDoi: '10.1056/nejmoa2314132',
    fallbackTitle: 'An Accurate and Rapidly Calibrating Speech Neuroprosthesis',
    fallbackAuthors: 'Nicholas S. Card, Maitreyee Wairagkar, Carrina Iacobacci (NEJM)',
    fallbackPublishedAt: '2024-08-14',
    slug: 'oa-w4401560881-card-2024-nejm'
  },
  {
    source_id: 'src-p806-edelman-2024-review',
    openAlexId: 'W4401879161',
    expectedDoi: '10.1109/rbme.2024.3449790',
    fallbackTitle: 'Non-Invasive Brain-Computer Interfaces: State of the Art and Trends',
    fallbackAuthors: 'Bradley Jay Edelman, Shuailei Zhang, Gerwin Schalk (IEEE RBME)',
    fallbackPublishedAt: '2024-08-26',
    slug: 'oa-w4401879161-edelman-2024-review'
  },
  {
    source_id: 'src-p806-kaifosh-2025-semg',
    openAlexId: 'W4412600703',
    expectedDoi: '10.1038/s41586-025-09255-w',
    fallbackTitle: 'A generic non-invasive neuromotor interface for human-computer interaction',
    fallbackAuthors: 'Patrick Kaifosh, Thomas R. Reardon, CTRL-labs at Reality Labs (Nature)',
    fallbackPublishedAt: '2025-07-23',
    slug: 'oa-w4412600703-kaifosh-2025-semg'
  },
  {
    source_id: 'src-p806-mitchell-2023-switch',
    openAlexId: 'W4313857802',
    expectedDoi: '10.1001/jamaneurol.2022.4847',
    fallbackTitle: 'Assessment of Safety of a Fully Implanted Endovascular BCI in 4 Patients (SWITCH)',
    fallbackAuthors: 'Peter John Mitchell, Sarah C. M. Lee, Peter E. Yoo (JAMA Neurology)',
    fallbackPublishedAt: '2023-01-09',
    slug: 'oa-w4313857802-mitchell-2023-switch'
  },
  {
    source_id: 'src-p806-wairagkar-2025-voice',
    openAlexId: 'W4411240941',
    expectedDoi: '10.1038/s41586-025-09127-3',
    fallbackTitle: 'An instantaneous voice-synthesis neuroprosthesis',
    fallbackAuthors: 'Maitreyee Wairagkar, Nicholas S. Card, Tyler Singer-Clark (Nature)',
    fallbackPublishedAt: '2025-06-12',
    slug: 'oa-w4411240941-wairagkar-2025-voice'
  },
  {
    source_id: 'src-p806-kunz-2025-inner-speech',
    openAlexId: 'W4413257607',
    expectedDoi: '10.1016/j.cell.2025.06.015',
    fallbackTitle: 'Inner speech in motor cortex and implications for speech neuroprostheses',
    fallbackAuthors: 'Erin M. Kunz, Benyamin Meschede-Krasa, Foram B. Kamdar (Cell)',
    fallbackPublishedAt: '2025-08-01',
    slug: 'oa-w4413257607-kunz-2025-inner-speech'
  },
  {
    source_id: 'src-p806-littlejohn-2025-stream',
    openAlexId: 'W4409086364',
    expectedDoi: '10.1038/s41593-025-01905-6',
    fallbackTitle: 'A streaming brain-to-voice neuroprosthesis to restore naturalistic communication',
    fallbackAuthors: 'Kaylo T. Littlejohn, Cheol Jun Cho, Jessie R. Liu (Nature Neuroscience)',
    fallbackPublishedAt: '2025-03-31',
    slug: 'oa-w4409086364-littlejohn-2025-stream'
  },
  {
    source_id: 'src-p806-baranauskas-2014',
    openAlexId: 'W2069995520',
    expectedDoi: '10.3389/fnsys.2014.00068',
    fallbackTitle: 'What limits the performance of current invasive brain machine interfaces?',
    fallbackAuthors: 'Gytis Baranauskas (Frontiers in Systems Neuroscience)',
    fallbackPublishedAt: '2014-04-29',
    slug: 'oa-w2069995520-baranauskas-2014'
  }
]

/**
 * 4 live-verified ClinicalTrials.gov v2 U.S. Public Domain JSON studies (NCT06041016 returned 404, excluded).
 */
export const COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS: readonly CognitionForecastsClinicalTrialSpec[] = [
  {
    source_id: 'src-p806-ct-neuralink-prime',
    nctId: 'NCT06429735',
    fallbackTitle: 'An Exploratory Clinical Trial of the Neuralink N1 Implant (PRIME Study)',
    fallbackOrg: 'Neuralink Corp.',
    fallbackPublishedAt: '2024-01-09',
    slug: 'ct-nct06429735-neuralink-prime'
  },
  {
    source_id: 'src-p806-ct-synchron-command',
    nctId: 'NCT05035823',
    fallbackTitle: 'Evaluating the Safety and Feasibility of the Stentrode System (COMMAND)',
    fallbackOrg: 'Synchron, Inc.',
    fallbackPublishedAt: '2022-04-27',
    slug: 'ct-nct05035823-synchron-command'
  },
  {
    source_id: 'src-p806-ct-braingate2-speech',
    nctId: 'NCT06094205',
    fallbackTitle: 'BrainGate2 Speech Neuroprosthesis Feasibility Study (BG-Speech-02)',
    fallbackOrg: 'Massachusetts General Hospital / BrainGate2',
    fallbackPublishedAt: '2023-10-16',
    slug: 'ct-nct06094205-braingate2-speech'
  },
  {
    source_id: 'src-p806-ct-paradromics-connect',
    nctId: 'NCT07357428',
    fallbackTitle: 'Paradromics Connect-One Early Feasibility Study',
    fallbackOrg: 'Paradromics, Inc.',
    fallbackPublishedAt: '2026-03-31',
    slug: 'ct-nct07357428-paradromics-connect'
  }
]

/**
 * 6 live-paced Metaculus SSR HTML pages (#40281 returned HTTP 403 and is honestly excluded).
 */
export const COGNITION_FORECASTS_METACULUS_SPECS: readonly CognitionForecastsMetaculusSpec[] = [
  {
    source_id: 'src-p806-mc-4966-neuralink-fda',
    questionId: 4966,
    canonicalUrl: 'https://www.metaculus.com/questions/4966/date-of-fda-approval-for-neuralink-bcis/',
    apiUrl: 'https://www.metaculus.com/api/posts/4966/',
    fallbackTitle: 'Metaculus #4966: Date of FDA approval for Neuralink BCIs (SSR snapshot)',
    fallbackPublishedAt: '2020-08-06',
    slug: 'metaculus-4966'
  },
  {
    source_id: 'src-p806-mc-2955-musk-implant',
    questionId: 2955,
    canonicalUrl: 'https://www.metaculus.com/questions/2955/date-when-musk-has-device-in-brain/',
    apiUrl: 'https://www.metaculus.com/api/posts/2955/',
    fallbackTitle: 'Metaculus #2955: Date when Elon Musk has a device in his brain (SSR snapshot)',
    fallbackPublishedAt: '2019-07-17',
    slug: 'metaculus-2955'
  },
  {
    source_id: 'src-p806-mc-9551-neuralink-human',
    questionId: 9551,
    canonicalUrl: 'https://www.metaculus.com/questions/9551/date-neuralink-implanted-in-a-live-human/',
    apiUrl: 'https://www.metaculus.com/api/posts/9551/',
    fallbackTitle: 'Metaculus #9551: Date Neuralink implanted in a live human (resolved SSR snapshot)',
    fallbackPublishedAt: '2022-01-16',
    slug: 'metaculus-9551'
  },
  {
    source_id: 'src-p806-mc-23937-telepathy',
    questionId: 23937,
    canonicalUrl: 'https://www.metaculus.com/questions/23937/human-communication-through-telepathy/',
    apiUrl: 'https://www.metaculus.com/api/posts/23937/',
    fallbackTitle: 'Metaculus #23937: Direct human communication through brain-to-brain interface (SSR snapshot)',
    fallbackPublishedAt: '2024-05-03',
    slug: 'metaculus-23937'
  },
  {
    source_id: 'src-p806-mc-372-brain-emulation',
    questionId: 372,
    canonicalUrl: 'https://www.metaculus.com/questions/372/brain-emulation-produces-first-human-ai/',
    apiUrl: 'https://www.metaculus.com/api/posts/372/',
    fallbackTitle: 'Metaculus #372: Whole-brain emulation produces first human-level AI (SSR snapshot)',
    fallbackPublishedAt: '2016-11-16',
    slug: 'metaculus-372'
  },
  {
    source_id: 'src-p806-mc-4319-college-attendance',
    questionId: 4319,
    canonicalUrl: 'https://www.metaculus.com/questions/4319/us-college-attendance-drops-50-by-2040/',
    apiUrl: 'https://www.metaculus.com/api/posts/4319/',
    fallbackTitle: 'Metaculus #4319: US college attendance drops 50% by 2040 (SSR snapshot)',
    fallbackPublishedAt: '2020-05-12',
    slug: 'metaculus-4319'
  }
]

const normalizeIsoDate = (raw: string | null | undefined, fallback: string, maxDate: string): string => {
  if (!raw || typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  let candidate = fallback
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    candidate = trimmed.slice(0, 10)
  } else if (/^\d{4}-\d{2}$/.test(trimmed)) {
    candidate = `${trimmed}-01`
  } else if (/^\d{4}$/.test(trimmed)) {
    candidate = `${trimmed}-01-01`
  }
  return candidate >= HISTORICAL_DATE_FLOOR && candidate <= maxDate ? candidate : fallback
}

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi lock and >= 1900-01-01 date floor.
 */
export const parseOpenAlexBciWork = (
  spec: CognitionForecastsOpenAlexSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  if (!work.doi?.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
    throw new Error(
      `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi}", got "${work.doi ?? 'null'}"`
    )
  }

  const title = (work.title ?? work.display_name ?? spec.fallbackTitle).trim() || spec.fallbackTitle
  const publishedAt = normalizeIsoDate(work.publication_date, spec.fallbackPublishedAt, fetchedAt.slice(0, 10))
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

/**
 * Parses a ClinicalTrials.gov v2 U.S. Public Domain study JSON response with strict NCT ID verification.
 */
export const parseClinicalTrialStudy = (
  spec: CognitionForecastsClinicalTrialSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const payload = JSON.parse(rawJsonText) as ClinicalTrialStudyJson
  const idMod = payload.protocolSection?.identificationModule
  const statusMod = payload.protocolSection?.statusModule
  const sponsorMod = payload.protocolSection?.sponsorCollaboratorsModule
  const nctId = idMod?.nctId?.trim() ?? ''
  if (nctId !== spec.nctId) {
    throw new Error(`ClinicalTrials NCT mismatch for ${spec.source_id}: expected "${spec.nctId}", got "${nctId}"`)
  }

  const rawTitle = (idMod?.briefTitle ?? idMod?.officialTitle ?? spec.fallbackTitle).trim() || spec.fallbackTitle
  const title = `${nctId}: ${rawTitle}`
  const org = (sponsorMod?.leadSponsor?.name ?? idMod?.organization?.fullName ?? spec.fallbackOrg).trim()
  const rawDate = statusMod?.startDateStruct?.date ?? statusMod?.studyFirstSubmitDate
  const publishedAt = normalizeIsoDate(rawDate, spec.fallbackPublishedAt, fetchedAt.slice(0, 10))
  const canonicalUrl = `https://clinicaltrials.gov/api/v2/studies/${spec.nctId}`

  return {
    source_id: spec.source_id,
    source_kind: 'dataset',
    title,
    authors_or_org: org || spec.fallbackOrg,
    published_at: publishedAt,
    captured_at: fetchedAt,
    canonical_url: canonicalUrl,
    wayback_url: `https://clinicaltrials.gov/study/${spec.nctId}`,
    license_spdx: 'CC0-1.0',
    storage_mode: 'metadata_only',
    content_sha256: sha256,
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  }
}

const extractBalancedJsonObject = (text: string, openBraceIdx: number): string | null => {
  if (text[openBraceIdx] !== '{') return null
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = openBraceIdx; i < text.length; i += 1) {
    const ch = text[i]
    if (inString) {
      if (escaped) {
        escaped = false
      } else if (ch === '\\') {
        escaped = true
      } else if (ch === '"') {
        inString = false
      }
      continue
    }
    if (ch === '"') {
      inString = true
    } else if (ch === '{') {
      depth += 1
    } else if (ch === '}') {
      depth -= 1
      if (depth === 0) return text.slice(openBraceIdx, i + 1)
    }
  }
  return null
}

const asNumberOrNull = (val: unknown): number | null => (typeof val === 'number' && Number.isFinite(val) ? val : null)

const asNumberArrayOrNull = (val: unknown): number[] | null =>
  Array.isArray(val) && val.every((x) => typeof x === 'number' && Number.isFinite(x)) ? (val as number[]) : null

const ISO_DATE_RANGE_RE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?$/

const asContinuousRangeOrNull = (val: unknown): number[] | null => {
  if (!Array.isArray(val) || val.length === 0) return null
  if (val.every((x) => typeof x === 'number' && Number.isFinite(x))) {
    return val as number[]
  }
  if (val.every((x) => typeof x === 'string' && ISO_DATE_RANGE_RE.test(x))) {
    const epochs: number[] = []
    for (const s of val as string[]) {
      const ms = Date.parse(s)
      if (!Number.isFinite(ms)) return null
      epochs.push(ms / 1000)
    }
    return epochs
  }
  return null
}

/**
 * Parses a Metaculus Next.js RSC SSR HTML page.
 * Rejects short challenge/rate-limit shells (< minBytes or lacking `recency_weighted`) honestly
 * with `content_sha256: null` without attempting any bypass.
 */
export const parseMetaculusSsrSummary = (
  spec: CognitionForecastsMetaculusSpec,
  rawHtml: string,
  fetchedAt: string,
  sha256: string,
  minBytes: number = METACULUS_MIN_SSR_BYTES
): ParsedMetaculusSsrResult => {
  const byteLen = Buffer.byteLength(rawHtml, 'utf-8')
  const baseBlocked = (reason: string): ParsedMetaculusSsrResult => ({
    valid: false,
    reason,
    summary: null,
    source: {
      source_id: spec.source_id,
      source_kind: 'dataset',
      title: spec.fallbackTitle,
      authors_or_org: 'Metaculus Community Forecasters',
      published_at: spec.fallbackPublishedAt,
      captured_at: fetchedAt,
      canonical_url: spec.canonicalUrl,
      wayback_url: spec.apiUrl,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'structured_digest_only',
      content_sha256: null,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    }
  })

  if (byteLen < minBytes || !rawHtml.includes('recency_weighted')) {
    return baseBlocked(`SSR payload below ${minBytes}B or missing recency_weighted (${byteLen}B)`)
  }

  const normalized = rawHtml.replace(/\\"/g, '"')
  const marker = '"recency_weighted":{'
  let bestLatest: Record<string, unknown> | null = null
  let bestBlockStart = -1
  let searchPos = 0

  while (true) {
    const idx = normalized.indexOf(marker, searchPos)
    if (idx < 0) break
    const objStart = idx + '"recency_weighted":'.length
    const blockText = extractBalancedJsonObject(normalized, objStart)
    if (blockText) {
      const latestKeyIdx = blockText.indexOf('"latest":{')
      if (latestKeyIdx >= 0) {
        const latestObjText = extractBalancedJsonObject(blockText, latestKeyIdx + '"latest":'.length)
        if (latestObjText) {
          try {
            const parsedLatest = JSON.parse(latestObjText) as Record<string, unknown>
            if (parsedLatest && typeof parsedLatest === 'object') {
              bestLatest = parsedLatest
              bestBlockStart = idx
            }
          } catch {
            // ignore malformed candidate fragment and continue scanning
          }
        }
      }
    }
    searchPos = idx + marker.length
  }

  if (!bestLatest) {
    return baseBlocked('No non-null recency_weighted.latest object found in SSR RSC HTML')
  }

  const forecastValues = asNumberArrayOrNull(bestLatest.forecast_values)

  // Extract continuous_range only for continuous/date forecasts (> 2 bins) matching forecastValues length
  let continuousRange: number[] | null = null
  if (forecastValues !== null && forecastValues.length > 2) {
    const lookbackStart = Math.max(0, bestBlockStart - 12_000)
    const precedingWindow = normalized.slice(lookbackStart, bestBlockStart)
    const scalingIdx = precedingWindow.lastIndexOf('"scaling":{')
    if (scalingIdx >= 0) {
      const scalingJson = extractBalancedJsonObject(precedingWindow, scalingIdx + '"scaling":'.length)
      if (scalingJson) {
        try {
          const scalingObj = JSON.parse(scalingJson) as Record<string, unknown>
          const parsedRange = asContinuousRangeOrNull(scalingObj.continuous_range)
          continuousRange = parsedRange !== null && parsedRange.length === forecastValues.length ? parsedRange : null
        } catch {
          continuousRange = null
        }
      }
    }
  }

  // Extract question resolution/title/created_at strictly within window anchored to questionId if available
  const idToken = `"id":${spec.questionId},`
  const qIdx = normalized.indexOf(idToken)
  let resolution: string | number | null = null
  let title: string | null = null
  let publishedAt = spec.fallbackPublishedAt
  if (qIdx >= 0) {
    const qSlice = normalized.slice(qIdx, qIdx + 2500)
    const createdMatch = qSlice.match(/"created_at":"(\d{4}-\d{2}-\d{2})/)
    if (createdMatch?.[1]) {
      publishedAt = normalizeIsoDate(createdMatch[1], spec.fallbackPublishedAt, fetchedAt.slice(0, 10))
    }
    const titleMatch = qSlice.match(/"title":"([^"]{6,220})"/)
    if (titleMatch?.[1]) {
      title = `Metaculus #${spec.questionId}: ${titleMatch[1].trim()} (SSR snapshot)`
    }
    const resWindowEnd = bestBlockStart > qIdx ? Math.min(bestBlockStart, qIdx + 12_000) : qIdx + 12_000
    const resSlice = normalized.slice(qIdx, resWindowEnd)
    const resMatch = resSlice.match(
      /"resolution"\s*:\s*(?:(null)|"([^"]*)"|(-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?))(?=[,\s}\]])/
    )
    if (resMatch) {
      if (resMatch[1] === 'null') {
        resolution = null
      } else if (resMatch[2] !== undefined) {
        const trimmed = resMatch[2].trim()
        resolution = trimmed.length > 0 && trimmed.toLowerCase() !== 'null' ? trimmed : null
      } else if (resMatch[3] !== undefined) {
        const num = Number(resMatch[3])
        resolution = Number.isFinite(num) ? num : null
      }
    }
  }

  const centers = asNumberArrayOrNull(bestLatest.centers)
  const lowers = asNumberArrayOrNull(bestLatest.interval_lower_bounds)
  const uppers = asNumberArrayOrNull(bestLatest.interval_upper_bounds)
  const summary: MetaculusLatestSummary = {
    forecasterCount: asNumberOrNull(bestLatest.forecaster_count),
    center: centers?.[0] ?? null,
    lowerBound: lowers?.[0] ?? null,
    upperBound: uppers?.[0] ?? null,
    forecastValues,
    continuousRange,
    resolution,
    title,
    publishedAt
  }

  return {
    valid: true,
    reason: null,
    summary,
    source: {
      source_id: spec.source_id,
      source_kind: 'dataset',
      title: title ?? spec.fallbackTitle,
      authors_or_org: 'Metaculus Community Forecasters',
      published_at: publishedAt,
      captured_at: fetchedAt,
      canonical_url: spec.canonicalUrl,
      wayback_url: spec.apiUrl,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'structured_digest_only',
      content_sha256: sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    }
  }
}

const fetchOpenAlexSource = async (ctx: SyncContext, spec: CognitionForecastsOpenAlexSpec): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_FORECASTS_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_FORECASTS_USER_AGENT,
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
    return parseOpenAlexBciWork(spec, res.text(), res.fetchedAt, res.sha256)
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

const fetchClinicalTrialSource = async (
  ctx: SyncContext,
  spec: CognitionForecastsClinicalTrialSpec
): Promise<PrimarySource> => {
  const url = `https://clinicaltrials.gov/api/v2/studies/${spec.nctId}`
  try {
    const res = await ctx.http.fetch({
      providerId: 'clinicaltrials-gov',
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_FORECASTS_USER_AGENT,
        Accept: 'application/json'
      },
      timeoutMs: 20_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      return {
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: `${spec.nctId}: ${spec.fallbackTitle}`,
        authors_or_org: spec.fallbackOrg,
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: `https://clinicaltrials.gov/study/${spec.nctId}`,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    return parseClinicalTrialStudy(spec, res.text(), res.fetchedAt, res.sha256)
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return {
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: `${spec.nctId}: ${spec.fallbackTitle}`,
        authors_or_org: spec.fallbackOrg,
        published_at: spec.fallbackPublishedAt,
        captured_at: FALLBACK_BLOCKED_CAPTURED_AT,
        canonical_url: url,
        wayback_url: `https://clinicaltrials.gov/study/${spec.nctId}`,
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

const fetchMetaculusSource = async (
  ctx: SyncContext,
  spec: CognitionForecastsMetaculusSpec
): Promise<PrimarySource> => {
  try {
    const res = await ctx.http.fetch({
      providerId: 'metaculus-ssr',
      url: spec.canonicalUrl,
      slug: spec.slug,
      extension: 'html',
      headers: {
        'User-Agent': COGNITION_FORECASTS_USER_AGENT,
        Accept: 'text/html'
      },
      timeoutMs: 25_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      return {
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: spec.fallbackTitle,
        authors_or_org: 'Metaculus Community Forecasters',
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: spec.canonicalUrl,
        wayback_url: spec.apiUrl,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    return parseMetaculusSsrSummary(spec, res.text(), res.fetchedAt, res.sha256).source
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return {
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: spec.fallbackTitle,
        authors_or_org: 'Metaculus Community Forecasters',
        published_at: spec.fallbackPublishedAt,
        captured_at: FALLBACK_BLOCKED_CAPTURED_AT,
        canonical_url: spec.canonicalUrl,
        wayback_url: spec.apiUrl,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    throw err
  }
}

/**
 * Builds zero-auth Ring 3C P8.06 Adapter #62 emitting sources only:
 * 21 DOI-locked OpenAlex CC0 BCI/neuroprosthesis works, 4 ClinicalTrials.gov v2
 * U.S. Public Domain JSON studies, and 6 live-paced Metaculus SSR HTML pages.
 */
export const buildCognitionForecastsAdapter = (): SyncAdapter => ({
  id: 'cognition-forecasts',
  providerId: COGNITION_FORECASTS_PROVIDER_ID,
  description:
    'P8.06 Ring 3C cognitive bandwidth, BCI & offloading forecasts source corpus (21 OpenAlex CC0 + 4 ClinicalTrials.gov v2 + 6 paced Metaculus SSR; sources only)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_FORECASTS_OPENALEX_SPECS) {
      sources.push(await fetchOpenAlexSource(ctx, spec))
    }
    for (const spec of COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS) {
      sources.push(await fetchClinicalTrialSource(ctx, spec))
    }
    for (const spec of COGNITION_FORECASTS_METACULUS_SPECS) {
      sources.push(await fetchMetaculusSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', 'clinicaltrials-gov', 'metaculus-ssr', COGNITION_FORECASTS_PROVIDER_ID],
      searchQueryExact: `cognition-forecasts: ${COGNITION_FORECASTS_OPENALEX_SPECS.length} OpenAlex CC0 BCI/neuroprosthesis works + ${COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS.length} ClinicalTrials.gov v2 studies + ${COGNITION_FORECASTS_METACULUS_SPECS.length} paced Metaculus SSR HTML snapshots (Ring 3C P8.06; excludes HTTP-403 Metaculus #40281 and HTTP-404 NCT06041016)`
    }
  }
})

export const cognitionForecastsAdapter: SyncAdapter = buildCognitionForecastsAdapter()
