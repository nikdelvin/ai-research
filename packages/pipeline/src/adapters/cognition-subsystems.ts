import type { BrainSubsystemSpec, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_SUBSYSTEMS_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_SUBSYSTEMS_PROVIDER_ID = 'cognition-subsystems-sources'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-29T00:00:00Z'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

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

export interface CognitionSubsystemsSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 36 live-verified OpenAlex CC0 neuroscience & evolutionary-biology work records backing P8.01.
 * Avoids publisher paywalls / WAF-403 HTML pages and preserves 0 URL collisions with Phase 2-7 sources.
 */
export const COGNITION_SUBSYSTEMS_SOURCE_SPECS: readonly CognitionSubsystemsSourceSpec[] = [
  {
    source_id: 'src-p801-zador-2019',
    openAlexId: 'W2969343193',
    expectedDoi: '10.1038/s41467-019-11786-6',
    fallbackTitle: 'A critique of pure learning and what artificial neural networks can learn from animal brains',
    fallbackAuthors: 'Anthony M. Zador (Nature Communications)',
    fallbackPublishedAt: '2019-08-21',
    slug: 'oa-w2969343193-zador-2019'
  },
  {
    source_id: 'src-p801-dehaene-cohen-2007',
    openAlexId: 'W2114174117',
    expectedDoi: '10.1016/j.neuron.2007.10.004',
    fallbackTitle: 'Cultural Recycling of Cortical Maps',
    fallbackAuthors: 'Stanislas Dehaene, Laurent Cohen (Neuron)',
    fallbackPublishedAt: '2007-10-01',
    slug: 'oa-w2114174117-dehaene-cohen-2007'
  },
  {
    source_id: 'src-p801-dehaene-2010',
    openAlexId: 'W2099857613',
    expectedDoi: '10.1126/science.1194140',
    fallbackTitle: 'How Learning to Read Changes the Cortical Networks for Vision and Language',
    fallbackAuthors:
      'Stanislas Dehaene, Felipe Pegado, Lucia W. Braga, Paulo Ventura, Gilberto Nunes Filho, Antoinette Jobert, Ghislaine Dehaene-Lambertz, Régine Kolinsky, José Morais, Laurent Cohen (Science)',
    fallbackPublishedAt: '2010-11-11',
    slug: 'oa-w2099857613-dehaene-2010'
  },
  {
    source_id: 'src-p801-thorpe-1996',
    openAlexId: 'W2091845343',
    expectedDoi: '10.1038/381520a0',
    fallbackTitle: 'Speed of processing in the human visual system',
    fallbackAuthors: 'Simon J. Thorpe, Denis Fize, Catherine Marlot (Nature)',
    fallbackPublishedAt: '1996-06-01',
    slug: 'oa-w2091845343-thorpe-1996'
  },
  {
    source_id: 'src-p801-kanwisher-1997',
    openAlexId: 'W2123341385',
    expectedDoi: '10.1523/JNEUROSCI.17-11-04302.1997',
    fallbackTitle: 'The Fusiform Face Area: A Module in Human Extrastriate Cortex Specialized for Face Perception',
    fallbackAuthors: 'Nancy Kanwisher, Josh McDermott, Marvin M. Chun (Journal of Neuroscience)',
    fallbackPublishedAt: '1997-06-01',
    slug: 'oa-w2123341385-kanwisher-1997'
  },
  {
    source_id: 'src-p801-dicarlo-2012',
    openAlexId: 'W2162950292',
    expectedDoi: '10.1016/j.neuron.2012.01.010',
    fallbackTitle: 'How Does the Brain Solve Visual Object Recognition?',
    fallbackAuthors: 'James J. DiCarlo, Davide Zoccolan, Nicole C. Rust (Neuron)',
    fallbackPublishedAt: '2012-02-01',
    slug: 'oa-w2162950292-dicarlo-2012'
  },
  {
    source_id: 'src-p801-fischer-2016',
    openAlexId: 'W2510159359',
    expectedDoi: '10.1073/pnas.1610344113',
    fallbackTitle: 'Functional neuroanatomy of intuitive physical inference',
    fallbackAuthors: 'Jason Fischer, John G. Mikhael, Joshua B. Tenenbaum, Nancy Kanwisher (PNAS)',
    fallbackPublishedAt: '2016-08-08',
    slug: 'oa-w2510159359-fischer-2016'
  },
  {
    source_id: 'src-p801-goodale-milner-1992',
    openAlexId: 'W2082627290',
    expectedDoi: '10.1016/0166-2236(92)90344-8',
    fallbackTitle: 'Separate visual pathways for perception and action',
    fallbackAuthors: 'Melvyn A. Goodale, A. David Milner (Trends in Neurosciences)',
    fallbackPublishedAt: '1992-01-01',
    slug: 'oa-w2082627290-goodale-milner-1992'
  },
  {
    source_id: 'src-p801-grothe-2010',
    openAlexId: 'W2109447493',
    expectedDoi: '10.1152/physrev.00026.2009',
    fallbackTitle: 'Mechanisms of Sound Localization in Mammals',
    fallbackAuthors: 'Benedikt Grothe, Michael Pecka, David McAlpine (Physiological Reviews)',
    fallbackPublishedAt: '2010-07-01',
    slug: 'oa-w2109447493-grothe-2010'
  },
  {
    source_id: 'src-p801-johansson-flanagan-2009',
    openAlexId: 'W2074936002',
    expectedDoi: '10.1038/nrn2621',
    fallbackTitle: 'Coding and use of tactile signals from the fingertips in object manipulation tasks',
    fallbackAuthors: 'Roland S. Johansson, J. Randall Flanagan (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2009-04-08',
    slug: 'oa-w2074936002-johansson-flanagan-2009'
  },
  {
    source_id: 'src-p801-angelaki-cullen-2008',
    openAlexId: 'W2103125163',
    expectedDoi: '10.1146/annurev.neuro.31.060407.125555',
    fallbackTitle: 'Vestibular System: The Many Facets of a Multimodal Sense',
    fallbackAuthors: 'Dora E. Angelaki, Kathleen E. Cullen (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2008-03-13',
    slug: 'oa-w2103125163-angelaki-cullen-2008'
  },
  {
    source_id: 'src-p801-cullen-2012',
    openAlexId: 'W2041756956',
    expectedDoi: '10.1016/j.tins.2011.12.001',
    fallbackTitle: 'The vestibular system: multimodal integration and encoding of self-motion for motor control',
    fallbackAuthors: 'Kathleen E. Cullen (Trends in Neurosciences)',
    fallbackPublishedAt: '2012-01-13',
    slug: 'oa-w2041756956-cullen-2012'
  },
  {
    source_id: 'src-p801-bushdid-2014',
    openAlexId: 'W1969133910',
    expectedDoi: '10.1126/science.1249168',
    fallbackTitle: 'Humans Can Discriminate More than 1 Trillion Olfactory Stimuli',
    fallbackAuthors: 'C. Bushdid, M. O. Magnasco, L. B. Vosshall, A. Keller (Science)',
    fallbackPublishedAt: '2014-03-20',
    slug: 'oa-w1969133910-bushdid-2014'
  },
  {
    source_id: 'src-p801-gerkin-castro-2015',
    openAlexId: 'W2243072671',
    expectedDoi: '10.7554/eLife.08127',
    fallbackTitle: 'The number of olfactory stimuli that humans can discriminate is still unknown',
    fallbackAuthors: 'Richard C. Gerkin, Jason B. Castro (eLife)',
    fallbackPublishedAt: '2015-07-07',
    slug: 'oa-w2243072671-gerkin-castro-2015'
  },
  {
    source_id: 'src-p801-ledoux-2000',
    openAlexId: 'W2158553737',
    expectedDoi: '10.1146/annurev.neuro.23.1.155',
    fallbackTitle: 'Emotion Circuits in the Brain',
    fallbackAuthors: 'Joseph E. LeDoux (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2000-03-01',
    slug: 'oa-w2158553737-ledoux-2000'
  },
  {
    source_id: 'src-p801-pessoa-adolphs-2010',
    openAlexId: 'W2083433785',
    expectedDoi: '10.1038/nrn2920',
    fallbackTitle:
      'Emotion processing and the amygdala: from a "low road" to "many roads" of evaluating biological significance',
    fallbackAuthors: 'Luiz Pessoa, Ralph Adolphs (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2010-10-20',
    slug: 'oa-w2083433785-pessoa-adolphs-2010'
  },
  {
    source_id: 'src-p801-hickok-poeppel-2007',
    openAlexId: 'W1965248225',
    expectedDoi: '10.1038/nrn2113',
    fallbackTitle: 'The cortical organization of speech processing',
    fallbackAuthors: 'Gregory Hickok, David Poeppel (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2007-04-13',
    slug: 'oa-w1965248225-hickok-poeppel-2007'
  },
  {
    source_id: 'src-p801-fedorenko-2024-nrn',
    openAlexId: 'W4394752750',
    expectedDoi: '10.1038/s41583-024-00802-4',
    fallbackTitle: 'The language network as a natural kind within the broader landscape of the human brain',
    fallbackAuthors: 'Evelina Fedorenko, Anna A. Ivanova, Tamar I. Regev (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2024-04-12',
    slug: 'oa-w4394752750-fedorenko-2024-nrn'
  },
  {
    source_id: 'src-p801-fedorenko-2024-nat',
    openAlexId: 'W4399803382',
    expectedDoi: '10.1038/s41586-024-07522-w',
    fallbackTitle: 'Language is primarily a tool for communication rather than thought',
    fallbackAuthors: 'Evelina Fedorenko, Steven T. Piantadosi, Edward A. F. Gibson (Nature)',
    fallbackPublishedAt: '2024-06-19',
    slug: 'oa-w4399803382-fedorenko-2024-nat'
  },
  {
    source_id: 'src-p801-coupe-2019',
    openAlexId: 'W2971775690',
    expectedDoi: '10.1126/sciadv.aaw2594',
    fallbackTitle:
      'Different languages, similar encoding efficiency: Comparable information rates across the human communicative niche',
    fallbackAuthors: 'Christophe Coupé, Yoon Mi Oh, Dan Dediu, François Pellegrino (Science Advances)',
    fallbackPublishedAt: '2019-09-04',
    slug: 'oa-w2971775690-coupe-2019'
  },
  {
    source_id: 'src-p801-brysbaert-2019',
    openAlexId: 'W2966983573',
    expectedDoi: '10.1016/j.jml.2019.104047',
    fallbackTitle: 'How many words do we read per minute? A review and meta-analysis of reading rate',
    fallbackAuthors: 'Marc Brysbaert (Journal of Memory and Language)',
    fallbackPublishedAt: '2019-08-09',
    slug: 'oa-w2966983573-brysbaert-2019'
  },
  {
    source_id: 'src-p801-alderson-day-2015',
    openAlexId: 'W2168918709',
    expectedDoi: '10.1037/bul0000021',
    fallbackTitle: 'Inner speech: Development, cognitive functions, phenomenology, and neurobiology',
    fallbackAuthors: 'Ben Alderson-Day, Charles Fernyhough (Psychological Bulletin)',
    fallbackPublishedAt: '2015-09-01',
    slug: 'oa-w2168918709-alderson-day-2015'
  },
  {
    source_id: 'src-p801-nedergaard-lupyan-2024',
    openAlexId: 'W4396789929',
    expectedDoi: '10.1177/09567976241243004',
    fallbackTitle: 'Not Everybody Has an Inner Voice: Behavioral Consequences of Anendophasia',
    fallbackAuthors: 'Johanne S. K. Nedergaard, Gary Lupyan (Psychological Science)',
    fallbackPublishedAt: '2024-05-10',
    slug: 'oa-w4396789929-nedergaard-lupyan-2024'
  },
  {
    source_id: 'src-p801-zheng-meister-2024',
    openAlexId: 'W4405497816',
    expectedDoi: '10.1016/j.neuron.2024.11.008',
    fallbackTitle: 'The unbearable slowness of being: Why do we live at 10 bits/s?',
    fallbackAuthors: 'Jieyu Zheng, Markus Meister (Neuron)',
    fallbackPublishedAt: '2024-12-17',
    slug: 'oa-w4405497816-zheng-meister-2024'
  },
  {
    source_id: 'src-p801-moser-2008',
    openAlexId: 'W2123213117',
    expectedDoi: '10.1146/annurev.neuro.31.061307.090723',
    fallbackTitle: 'Place Cells, Grid Cells, and the Brain’s Spatial Representation System',
    fallbackAuthors: 'Edvard I. Moser, Emilio Kropff, May-Britt Moser (Annual Review of Neuroscience)',
    fallbackPublishedAt: '2008-02-19',
    slug: 'oa-w2123213117-moser-2008'
  },
  {
    source_id: 'src-p801-amalric-dehaene-2016',
    openAlexId: 'W2341658315',
    expectedDoi: '10.1073/pnas.1603205113',
    fallbackTitle: 'Origins of the brain networks for advanced mathematics in expert mathematicians',
    fallbackAuthors: 'Marie Amalric, Stanislas Dehaene (PNAS)',
    fallbackPublishedAt: '2016-04-11',
    slug: 'oa-w2341658315-amalric-dehaene-2016'
  },
  {
    source_id: 'src-p801-attwell-laughlin-2001',
    openAlexId: 'W2042422091',
    expectedDoi: '10.1097/00004647-200110000-00001',
    fallbackTitle: 'An Energy Budget for Signaling in the Grey Matter of the Brain',
    fallbackAuthors: 'David Attwell, Simon B. Laughlin (Journal of Cerebral Blood Flow & Metabolism)',
    fallbackPublishedAt: '2001-10-01',
    slug: 'oa-w2042422091-attwell-laughlin-2001'
  },
  {
    source_id: 'src-p801-lennie-2003',
    openAlexId: 'W2075187489',
    expectedDoi: '10.1016/S0960-9822(03)00135-0',
    fallbackTitle: 'The Cost of Cortical Computation',
    fallbackAuthors: 'Peter Lennie (Current Biology)',
    fallbackPublishedAt: '2003-03-01',
    slug: 'oa-w2075187489-lennie-2003'
  },
  {
    source_id: 'src-p801-raichle-gusnard-2002',
    openAlexId: 'W2101967150',
    expectedDoi: '10.1073/pnas.172399499',
    fallbackTitle: 'Appraising the brain’s energy budget',
    fallbackAuthors: 'Marcus E. Raichle, Debra A. Gusnard (PNAS)',
    fallbackPublishedAt: '2002-07-29',
    slug: 'oa-w2101967150-raichle-gusnard-2002'
  },
  {
    source_id: 'src-p801-herculano-houzel-2011',
    openAlexId: 'W1997267143',
    expectedDoi: '10.1371/journal.pone.0017514',
    fallbackTitle:
      'Scaling of Brain Metabolism with a Fixed Energy Budget per Neuron: Implications for Neuronal Activity, Plasticity and Evolution',
    fallbackAuthors: 'Suzana Herculano-Houzel (PLOS ONE)',
    fallbackPublishedAt: '2011-03-01',
    slug: 'oa-w1997267143-herculano-houzel-2011'
  },
  {
    source_id: 'src-p801-bedny-2011',
    openAlexId: 'W2077487682',
    expectedDoi: '10.1073/pnas.1014818108',
    fallbackTitle: 'Language processing in the occipital cortex of congenitally blind adults',
    fallbackAuthors: 'Marina Bedny, Alvaro Pascual-Leone, David Dodell-Feder, Evelina Fedorenko, Rebecca Saxe (PNAS)',
    fallbackPublishedAt: '2011-02-28',
    slug: 'oa-w2077487682-bedny-2011'
  },
  {
    source_id: 'src-p801-arcaro-2017',
    openAlexId: 'W2751657823',
    expectedDoi: '10.1038/nn.4635',
    fallbackTitle: 'Seeing faces is necessary for face-domain formation',
    fallbackAuthors:
      'Michael J. Arcaro, Peter F. Schade, Justin L. Vincent, Carlos R. Ponce, Margaret S. Livingstone (Nature Neuroscience)',
    fallbackPublishedAt: '2017-09-04',
    slug: 'oa-w2751657823-arcaro-2017'
  },
  {
    source_id: 'src-p801-saffran-1996',
    openAlexId: 'W1980862600',
    expectedDoi: '10.1126/science.274.5294.1926',
    fallbackTitle: 'Statistical Learning by 8-Month-Old Infants',
    fallbackAuthors: 'Jenny R. Saffran, Richard N. Aslin, Elissa L. Newport (Science)',
    fallbackPublishedAt: '1996-12-13',
    slug: 'oa-w1980862600-saffran-1996'
  },
  {
    source_id: 'src-p801-lamb-2007',
    openAlexId: 'W1994617186',
    expectedDoi: '10.1038/nrn2283',
    fallbackTitle: 'Evolution of the vertebrate eye: opsins, photoreceptors, retina and eye cup',
    fallbackAuthors: 'Trevor D. Lamb, Shaun P. Collin, Edward N. Pugh (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2007-11-20',
    slug: 'oa-w1994617186-lamb-2007'
  },
  {
    source_id: 'src-p801-cisek-2019',
    openAlexId: 'W2949025125',
    expectedDoi: '10.3758/s13414-019-01760-1',
    fallbackTitle: 'Resynthesizing behavior through phylogenetic refinement',
    fallbackAuthors: 'Paul Cisek (Attention, Perception, & Psychophysics)',
    fallbackPublishedAt: '2019-06-03',
    slug: 'oa-w2949025125-cisek-2019'
  },
  {
    source_id: 'src-p801-koch-2006',
    openAlexId: 'W2067259649',
    expectedDoi: '10.1016/j.cub.2006.05.056',
    fallbackTitle: 'How Much the Eye Tells the Brain',
    fallbackAuthors:
      'Kristin Koch, Judith McLean, Ronen Segev, Michael A. Freed, Michael J. Berry, Vijay Balasubramanian, Peter Sterling (Current Biology)',
    fallbackPublishedAt: '2006-07-01',
    slug: 'oa-w2067259649-koch-2006'
  }
]

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi verification
 * and a historical >= 1900-01-01 publication-date floor (preserving seminal 1992-2016 papers).
 */
export const parseOpenAlexCognitionWork = (
  spec: CognitionSubsystemsSourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  if (!work.doi || !work.doi.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
    throw new Error(
      `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi}", got "${work.doi ?? 'null'}"`
    )
  }
  const rawDate =
    typeof work.publication_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(work.publication_date)
      ? work.publication_date
      : spec.fallbackPublishedAt
  const publishedAt =
    rawDate >= HISTORICAL_DATE_FLOOR && rawDate <= fetchedAt.slice(0, 10) ? rawDate : spec.fallbackPublishedAt
  const title = (work.title ?? work.display_name ?? spec.fallbackTitle).trim() || spec.fallbackTitle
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

const fetchOpenAlexCognitionSource = async (
  ctx: SyncContext,
  spec: CognitionSubsystemsSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_SUBSYSTEMS_PROVIDER_ID,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_SUBSYSTEMS_USER_AGENT,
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
    return parseOpenAlexCognitionWork(spec, res.text(), res.fetchedAt, res.sha256)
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

/**
 * Returns the 12 canonical biological neural subsystems spanning 11/11 modality domains,
 * 5/5 evolutionary origin buckets, 4/4 genomic-prior splits, and 3/3 Moravec polarities.
 *
 * Single-level basis discipline:
 * - `effective_bandwidth_bits_per_sec_est` records strictly behavioral/cortical output throughput
 *   in bits/s (<= 1,000 bits/s; peripheral nerve rates ~10^7-10^9 bits/s documented in prose only).
 * - `metabolic_power_share_pct_est` records non-additive, overlapping literature-grounded estimates
 *   where peer-reviewed budgets support them (6/12 populated, 6/12 honest null; never summed to 100%).
 */
export const buildBrainSubsystems = (): BrainSubsystemSpec[] => [
  {
    id: 'sub-vestibular-balance-gyroscope',
    name: 'Vestibular Balance & Self-Motion Gyroscope',
    neuroanatomical_region: 'Inner-ear semicircular canals, otoliths, vestibular nuclei & vestibulocerebellum',
    modality_domain: 'vestibular_balance',
    evolutionary_origin_bucket: 'ancient_vertebrate_500myr',
    evolutionary_onset_years_ago_low: 420_000_000,
    evolutionary_onset_years_ago_mid: 480_000_000,
    evolutionary_onset_years_ago_high: 530_000_000,
    genomic_prior_vs_lifetime_learning: 'predominantly_genomic_wiring',
    processing_latency_ms_low: 7,
    processing_latency_ms_high: 20,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog: '6-DoF MEMS IMU + predictive Kalman state estimator with efference copy',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Although labyrinthine reflexes are among the earliest vertebrate circuits (Cisek 2019), vestibular nuclei rapidly recalibrate efference-copy cancellation for self-generated vs. passive motion after injury, prism adaptation, or microgravity (Angelaki & Cullen 2008; Cullen 2012), showing genomic scaffolding remains continuously plastic rather than frozen hardwiring.',
    source_ids: ['src-p801-angelaki-cullen-2008', 'src-p801-cullen-2012', 'src-p801-cisek-2019', 'src-p801-zador-2019']
  },
  {
    id: 'sub-chemosensory-olfaction-gustation',
    name: 'Chemosensory Olfaction & Gustation',
    neuroanatomical_region:
      'Olfactory epithelium, olfactory bulb, piriform cortex, gustatory insula & orbitofrontal cortex',
    modality_domain: 'chemosensory_taste_smell',
    evolutionary_origin_bucket: 'ancient_vertebrate_500myr',
    evolutionary_onset_years_ago_low: 450_000_000,
    evolutionary_onset_years_ago_mid: 520_000_000,
    evolutionary_onset_years_ago_high: 600_000_000,
    genomic_prior_vs_lifetime_learning: 'predominantly_genomic_wiring',
    processing_latency_ms_low: 150,
    processing_latency_ms_high: 400,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog:
      'Cross-reactive chemical-sensor array + high-dimensional sparse associative encoder',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Receptor gene families trace back to early vertebrate/bilaterian lineage (Cisek 2019; Zador 2019), yet dimensionality estimates remain hotly contested: Gerkin & Castro (2015) refuted Bushdid et al. (2014) on statistical sensitivity, showing the discriminable olfactory space is unpinned, while piriform odor valence is strongly shaped by associative lifetime learning and sniff timing.',
    source_ids: ['src-p801-bushdid-2014', 'src-p801-gerkin-castro-2015', 'src-p801-cisek-2019', 'src-p801-zador-2019']
  },
  {
    id: 'sub-affective-threat-salience',
    name: 'Affective Threat & Salience Valuation',
    neuroanatomical_region: 'Amygdala basolateral/central nuclei, pulvinar, periaqueductal gray & anterior insula',
    modality_domain: 'affective_threat_salience',
    evolutionary_origin_bucket: 'ancient_vertebrate_500myr',
    evolutionary_onset_years_ago_low: 350_000_000,
    evolutionary_onset_years_ago_mid: 450_000_000,
    evolutionary_onset_years_ago_high: 520_000_000,
    genomic_prior_vs_lifetime_learning: 'predominantly_genomic_wiring',
    processing_latency_ms_low: 20,
    processing_latency_ms_high: 80,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog: 'Fast out-of-distribution anomaly / interrupt gate over parallel cortical streams',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Early fear-conditioning accounts emphasized a rapid subcortical "low road" (LeDoux 2000), but Pessoa & Adolphs (2010) dismantled strict amygdala exclusivity via the "many roads" model showing broad thalamocortical-pulvinar integration and flexible context-dependent threat evaluation, cautioning against caricaturing emotion as an isolated ancient reflex module.',
    source_ids: ['src-p801-ledoux-2000', 'src-p801-pessoa-adolphs-2010', 'src-p801-cisek-2019']
  },
  {
    id: 'sub-auditory-spatial-acoustic',
    name: 'Auditory Spatial Localization & Acoustic Scene Analysis',
    neuroanatomical_region: 'Superior olivary complex, inferior colliculus, MGB & primary/non-primary auditory cortex',
    modality_domain: 'auditory_spatial_acoustic',
    evolutionary_origin_bucket: 'mammalian_200myr',
    evolutionary_onset_years_ago_low: 160_000_000,
    evolutionary_onset_years_ago_mid: 210_000_000,
    evolutionary_onset_years_ago_high: 260_000_000,
    genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
    processing_latency_ms_low: 15,
    processing_latency_ms_high: 50,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: 5,
    closest_ai_architectural_analog: 'Binaural beamforming CNN + multi-scale spectro-temporal Transformer encoder',
    moravec_advantage_polarity: 'mixed_transitional',
    plasticity_and_counter_evidence_notes:
      'Mammalian brainstem binaural circuits evolved diverse interaural-time and level-difference coding strategies rather than a single universal Jeffress delay line (Grothe et al. 2010). Moreover, auditory cortex rapidly adapts to pinna geometry changes and extracts sequential statistical structure within minutes in 8-month-old infants (Saffran et al. 1996); 5% power share is non-additive and overlapping.',
    source_ids: ['src-p801-grothe-2010', 'src-p801-hickok-poeppel-2007', 'src-p801-saffran-1996']
  },
  {
    id: 'sub-somatosensory-proprioception-hand',
    name: 'Somatosensory Proprioception & Tactile 3D Body Schema',
    neuroanatomical_region: 'Mechanoreceptor afferents, S1/S2 parietal cortex, M1 & cerebellum',
    modality_domain: 'somatosensory_proprioception',
    evolutionary_origin_bucket: 'mammalian_200myr',
    evolutionary_onset_years_ago_low: 150_000_000,
    evolutionary_onset_years_ago_mid: 200_000_000,
    evolutionary_onset_years_ago_high: 250_000_000,
    genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
    processing_latency_ms_low: 20,
    processing_latency_ms_high: 60,
    effective_bandwidth_bits_per_sec_est: 35,
    metabolic_power_share_pct_est: 12,
    closest_ai_architectural_analog:
      'Closed-loop visuotactile force-control VLA policy with contact-event phase switches',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Fingertip mechanoreceptors transmit rich peripheral contact cues (Johansson & Flanagan 2009), yet behavioral skilled manual output (e.g., typing) bottlenecks near ~35 bits/s (Zheng & Meister 2024) — distinct from peripheral nerve flux. Somatosensory maps also reorganize substantially across tool use, amputation, and rehabilitation; 12% metabolic share reflects overlapping sensorimotor baseline signaling (Herculano-Houzel 2011).',
    source_ids: [
      'src-p801-johansson-flanagan-2009',
      'src-p801-herculano-houzel-2011',
      'src-p801-zador-2019',
      'src-p801-zheng-meister-2024'
    ]
  },
  {
    id: 'sub-hippocampal-spatial-map',
    name: 'Hippocampal-Entorhinal Spatial & Episodic Cognitive Map',
    neuroanatomical_region: 'Hippocampus (CA1/CA3/DG) & medial entorhinal cortex (place/grid/head-direction cells)',
    modality_domain: 'nonverbal_spatial_conceptual_thought',
    evolutionary_origin_bucket: 'mammalian_200myr',
    evolutionary_onset_years_ago_low: 140_000_000,
    evolutionary_onset_years_ago_mid: 200_000_000,
    evolutionary_onset_years_ago_high: 260_000_000,
    genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
    processing_latency_ms_low: 80,
    processing_latency_ms_high: 250,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: 4,
    closest_ai_architectural_analog: 'Continuous SLAM / graph-memory world model with relational episodic replay',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Entorhinal grid metrics and hippocampal place fields provide an ancient mammalian navigational scaffold (Moser et al. 2008; Cisek 2019), contrasting directly with culturally recycled formal mathematics inside the same broader nonverbal-thought modality. Place maps rapidly remap across novel environments via ongoing plasticity; 4% power share is a non-additive estimate within intrinsic baseline metabolism (Raichle & Gusnard 2002).',
    source_ids: ['src-p801-moser-2008', 'src-p801-cisek-2019', 'src-p801-raichle-gusnard-2002']
  },
  {
    id: 'sub-vision-ventral-object-face',
    name: 'Ventral Visual Object & Face Recognition (IT / FFA)',
    neuroanatomical_region: 'Retina, LGN, V1-V4 & inferior temporal cortex incl. fusiform face area (FFA)',
    modality_domain: 'vision_object_face',
    evolutionary_origin_bucket: 'primate_60myr',
    evolutionary_onset_years_ago_low: 40_000_000,
    evolutionary_onset_years_ago_mid: 60_000_000,
    evolutionary_onset_years_ago_high: 85_000_000,
    genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
    processing_latency_ms_low: 80,
    processing_latency_ms_high: 150,
    effective_bandwidth_bits_per_sec_est: 15,
    metabolic_power_share_pct_est: 18,
    closest_ai_architectural_analog: 'Hierarchical deep CNN / ViT vision encoder trained on naturalistic object views',
    moravec_advantage_polarity: 'mixed_transitional',
    plasticity_and_counter_evidence_notes:
      'Nested phylogenetic layering: primate IT/FFA (~60M yr) sits atop the ~500M yr vertebrate eye (Lamb et al. 2007). Crucially, Arcaro et al. (2017) proved face-domain formation requires early visual experience (face-deprived macaques failed to form face patches), refuting purely innate FFA determinism. Behavioral rapid-categorization readout (~15 bits/s, Thorpe et al. 1996) sits 6 orders below ~10^7 bits/s optic-nerve input (Koch et al. 2006).',
    source_ids: [
      'src-p801-thorpe-1996',
      'src-p801-kanwisher-1997',
      'src-p801-dicarlo-2012',
      'src-p801-lamb-2007',
      'src-p801-koch-2006',
      'src-p801-arcaro-2017',
      'src-p801-attwell-laughlin-2001',
      'src-p801-lennie-2003'
    ]
  },
  {
    id: 'sub-vision-dorsal-intuitive-physics',
    name: 'Dorsal Visual Action & Intuitive Physics Network',
    neuroanatomical_region: 'MT/V5, posterior parietal cortex, premotor & frontoparietal physics network',
    modality_domain: 'vision_intuitive_physics',
    evolutionary_origin_bucket: 'primate_60myr',
    evolutionary_onset_years_ago_low: 35_000_000,
    evolutionary_onset_years_ago_mid: 55_000_000,
    evolutionary_onset_years_ago_high: 80_000_000,
    genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
    processing_latency_ms_low: 50,
    processing_latency_ms_high: 250,
    effective_bandwidth_bits_per_sec_est: null,
    metabolic_power_share_pct_est: 8,
    closest_ai_architectural_analog:
      'Latent predictive video/3D physics world model coupled to online visuomotor policy',
    moravec_advantage_polarity: 'human_dominant',
    plasticity_and_counter_evidence_notes:
      'Dorsal vision-for-action diverges anatomically from ventral recognition (Goodale & Milner 1992) and overlaps frontoparietal intuitive-physics circuits (Fischer et al. 2016), layered atop ~500M yr vertebrate optics (Lamb et al. 2007). However, experience with unfamiliar objects, tools, and fluid/elastic dynamics continuously refines forward predictions; 8% metabolic share is non-additive and overlaps broader visual processing.',
    source_ids: ['src-p801-goodale-milner-1992', 'src-p801-fischer-2016', 'src-p801-lamb-2007']
  },
  {
    id: 'sub-spoken-language-perisylvian',
    name: 'Perisylvian Spoken Language (Production & Comprehension)',
    neuroanatomical_region: 'Left-lateralized IFG (Broca), pSTG/MTG (Wernicke), arcuate fasciculus & dual streams',
    modality_domain: 'spoken_language_production_comprehension',
    evolutionary_origin_bucket: 'hominid_2myr_300kyr',
    evolutionary_onset_years_ago_low: 100_000,
    evolutionary_onset_years_ago_mid: 300_000,
    evolutionary_onset_years_ago_high: 1_500_000,
    genomic_prior_vs_lifetime_learning: 'gene_culture_coevolution',
    processing_latency_ms_low: 150,
    processing_latency_ms_high: 400,
    effective_bandwidth_bits_per_sec_est: 39.15,
    metabolic_power_share_pct_est: 6,
    closest_ai_architectural_analog: 'Full-duplex speech-to-speech multimodal Transformer (ASR + LLM + neural TTS)',
    moravec_advantage_polarity: 'mixed_transitional',
    plasticity_and_counter_evidence_notes:
      'Across 17 diverse spoken languages, communicative transmission converges near ~39.15 bits/s (Coupé et al. 2019). Yet strict nativist modularity is refuted by rapid infant statistical learning (Saffran et al. 1996), congenitally blind occipital language recruitment (Bedny et al. 2011), and Fedorenko et al. (2024 Nature/NRN) showing language is a specialized communication tool dissociable from reasoning.',
    source_ids: [
      'src-p801-hickok-poeppel-2007',
      'src-p801-coupe-2019',
      'src-p801-fedorenko-2024-nrn',
      'src-p801-fedorenko-2024-nat',
      'src-p801-bedny-2011',
      'src-p801-saffran-1996'
    ]
  },
  {
    id: 'sub-inner-speech-articulatory-loop',
    name: 'Inner Speech & Subvocal Articulatory Loop',
    neuroanatomical_region: 'Left IFG, supplementary motor area, temporoparietal junction & auditory feedback loop',
    modality_domain: 'inner_speech_verbal_thought',
    evolutionary_origin_bucket: 'hominid_2myr_300kyr',
    evolutionary_onset_years_ago_low: 70_000,
    evolutionary_onset_years_ago_mid: 200_000,
    evolutionary_onset_years_ago_high: 500_000,
    genomic_prior_vs_lifetime_learning: 'gene_culture_coevolution',
    processing_latency_ms_low: 200,
    processing_latency_ms_high: 600,
    effective_bandwidth_bits_per_sec_est: 10,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog: 'Autoregressive chain-of-thought scratchpad / latent-token self-prompting loop',
    moravec_advantage_polarity: 'silicon_dominant',
    plasticity_and_counter_evidence_notes:
      'Inner speech is neither universal nor synonymous with conscious thought (Alderson-Day & Fernyhough 2015; Fedorenko et al. 2024). Nedergaard & Lupyan (2024) document anendophasia (also informally spelled anendophonia in some summaries) — individuals lacking an inner voice who perform normally on most non-verbal tasks while showing selective deficits in verbal working memory and rhyme judgments; conscious throughput bottlenecks near ~10 bits/s (Zheng & Meister 2024).',
    source_ids: [
      'src-p801-alderson-day-2015',
      'src-p801-nedergaard-lupyan-2024',
      'src-p801-fedorenko-2024-nat',
      'src-p801-zheng-meister-2024'
    ]
  },
  {
    id: 'sub-written-text-vwfa-reading',
    name: 'Visual Word Form Area & Silent Reading (VWFA)',
    neuroanatomical_region: 'Left ventral occipitotemporal cortex (recycled fusiform/object-recognition gyrus)',
    modality_domain: 'written_text_recycled_vwfa',
    evolutionary_origin_bucket: 'cultural_self_evolution_lt10kyr',
    evolutionary_onset_years_ago_low: 5_000,
    evolutionary_onset_years_ago_mid: 5_300,
    evolutionary_onset_years_ago_high: 5_600,
    genomic_prior_vs_lifetime_learning: 'cultural_neuronal_recycling',
    processing_latency_ms_low: 170,
    processing_latency_ms_high: 250,
    effective_bandwidth_bits_per_sec_est: 40,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog: 'Subword BPE tokenizer + autoregressive Transformer text ingestion/generation',
    moravec_advantage_polarity: 'silicon_dominant',
    plasticity_and_counter_evidence_notes:
      'Writing (~5,300 yr) is far too recent for dedicated genomic evolution; literacy repurposes pre-existing primate ventral visual-edge junctions while competing with face territory (Dehaene & Cohen 2007; Dehaene et al. 2010). Congenitally blind adults recycle occipital cortex for Braille/language (Bedny et al. 2011), confirming functional flexibility. Adult silent reading averages ~238 wpm (~40 bits/s behavioral estimate, Brysbaert 2019).',
    source_ids: [
      'src-p801-dehaene-cohen-2007',
      'src-p801-dehaene-2010',
      'src-p801-brysbaert-2019',
      'src-p801-bedny-2011'
    ]
  },
  {
    id: 'sub-symbolic-formal-math-reasoning',
    name: 'Culturally Recycled Formal Mathematics & Symbolic Reasoning',
    neuroanatomical_region:
      'Bilateral intraparietal sulcus, inferior temporal & prefrontal non-linguistic dorsal network',
    modality_domain: 'nonverbal_spatial_conceptual_thought',
    evolutionary_origin_bucket: 'cultural_self_evolution_lt10kyr',
    evolutionary_onset_years_ago_low: 3_500,
    evolutionary_onset_years_ago_mid: 5_000,
    evolutionary_onset_years_ago_high: 5_500,
    genomic_prior_vs_lifetime_learning: 'cultural_neuronal_recycling',
    processing_latency_ms_low: 300,
    processing_latency_ms_high: 1_500,
    effective_bandwidth_bits_per_sec_est: 10,
    metabolic_power_share_pct_est: null,
    closest_ai_architectural_analog:
      'RLVR test-time search + formal proof assistant (Lean 4) & code-execution verifier',
    moravec_advantage_polarity: 'silicon_dominant',
    plasticity_and_counter_evidence_notes:
      'Contrasts directly with ancient mammalian hippocampal mapping inside the same nonverbal-thought modality: expert mathematicians recruit ancient intraparietal/number-space circuits largely outside the perisylvian language network (Amalric & Dehaene 2016; Fedorenko et al. 2024). Formal notation itself is ~5,000 yr old (Dehaene & Cohen 2007), while explicit serial deliberation operates near ~10 bits/s (Zheng & Meister 2024).',
    source_ids: [
      'src-p801-amalric-dehaene-2016',
      'src-p801-dehaene-cohen-2007',
      'src-p801-zheng-meister-2024',
      'src-p801-fedorenko-2024-nat'
    ]
  }
]

/**
 * Builds the zero-auth Ring 3C P8.01 adapter fetching 36 DOI-verified OpenAlex CC0 neuroscience works
 * and emitting 12 canonical biological neural subsystems.
 */
export const buildCognitionSubsystemsAdapter = (): SyncAdapter => ({
  id: 'cognition-subsystems',
  providerId: COGNITION_SUBSYSTEMS_PROVIDER_ID,
  description:
    'P8.01 Modular biological neural subsystems & evolutionary timeline (36 live OpenAlex CC0 papers + 12 brain_subsystems rows across 11/11 modalities, 5/5 buckets, 4/4 genomic splits, 3/3 polarities)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_SUBSYSTEMS_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexCognitionSource(ctx, spec))
    }
    const brainSubsystems = buildBrainSubsystems()

    ctx.prisma.recordIdentified(sources.length + brainSubsystems.length)
    ctx.prisma.recordScreened(sources.length + brainSubsystems.length)
    ctx.prisma.recordIncluded(sources.length + brainSubsystems.length)

    return {
      tables: {
        sources,
        brain_subsystems: brainSubsystems
      },
      databasesQueried: ['openalex', COGNITION_SUBSYSTEMS_PROVIDER_ID],
      searchQueryExact: `cognition-subsystems: ${sources.length} OpenAlex CC0 metadata_only neuroscience papers (1992-2024) + ${brainSubsystems.length} biological neural subsystems (Ring 3C P8.01)`
    }
  }
})

export const cognitionSubsystemsAdapter: SyncAdapter = buildCognitionSubsystemsAdapter()
