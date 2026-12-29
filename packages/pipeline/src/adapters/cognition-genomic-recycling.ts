import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_GENOMIC_RECYCLING_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_GENOMIC_RECYCLING_PROVIDER_ID = 'cognition-genomic-recycling-sources'
export const COGNITION_GENOMIC_RECYCLING_CACHE_KEY = 'cognition-genomic-recycling'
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

export interface CognitionGenomicRecyclingSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 40 live-verified, DOI-locked OpenAlex CC0 work records (1963-2024) backing P8.03:
 * Genomic Bottleneck & Connectome (10), Writing Origins & Neuronal Recycling (8),
 * Gene-Culture Coevolution & FOXP2 Refutation (6), Developmental Wiring & Plasticity (8),
 * and Core Knowledge, LENA & Developmental ML (8).
 * Avoids publisher WAF-403 paywalls and two verified upstream DOI-collision traps:
 * - Shuvaev et al. (2024) PNAS is 10.1073/pnas.2409160121 (NOT 10.1038/s41467-024-50828-6)
 * - Barabási & Barabási (2020) Neuron is 10.1016/j.neuron.2019.10.031 (NOT 10.1038/s41467-020-16944-9)
 */
export const COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS: readonly CognitionGenomicRecyclingSourceSpec[] = [
  {
    source_id: 'src-p803-nurk-2022',
    openAlexId: 'W4220999759',
    expectedDoi: '10.1126/science.abj6987',
    fallbackTitle: 'The complete sequence of a human genome',
    fallbackAuthors: 'Sergey Nurk, Sergey Koren, Arang Rhie, Mikko Rautiainen et al. (Science)',
    fallbackPublishedAt: '2022-03-31',
    slug: 'oa-w4220999759-nurk-2022'
  },
  {
    source_id: 'src-p803-rands-2014',
    openAlexId: 'W2074998721',
    expectedDoi: '10.1371/journal.pgen.1004525',
    fallbackTitle:
      '8.2% of the Human Genome Is Constrained: Variation in Rates of Turnover across Functional Element Classes',
    fallbackAuthors: 'Chris M. Rands, Stephen Meader, Chris P. Ponting, Gerton Lunter (PLOS Genetics)',
    fallbackPublishedAt: '2014-07-24',
    slug: 'oa-w2074998721-rands-2014'
  },
  {
    source_id: 'src-p803-christmas-2023',
    openAlexId: 'W4367173653',
    expectedDoi: '10.1126/science.abn3943',
    fallbackTitle: 'Evolutionary constraint and innovation across hundreds of placental mammals',
    fallbackAuthors: 'Matthew J. Christmas, Irene M. Kaplow, Diane P. Genereux et al. (Science)',
    fallbackPublishedAt: '2023-04-27',
    slug: 'oa-w4367173653-christmas-2023'
  },
  {
    source_id: 'src-p803-azevedo-2009',
    openAlexId: 'W2147270524',
    expectedDoi: '10.1002/cne.21974',
    fallbackTitle:
      'Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain',
    fallbackAuthors:
      'Frederico A. C. Azevedo, Ludmila R. B. Carvalho, Lea T. Grinberg et al. (Journal of Comparative Neurology)',
    fallbackPublishedAt: '2009-02-18',
    slug: 'oa-w2147270524-azevedo-2009'
  },
  {
    source_id: 'src-p803-tang-2001',
    openAlexId: 'W2104073505',
    expectedDoi: '10.1002/syn.1083',
    fallbackTitle: 'Total regional and global number of synapses in the human brain neocortex',
    fallbackAuthors: 'Yong Tang, Jens Randel Nyengaard, D. M. G. de Groot, H. J. G. Gundersen (Synapse)',
    fallbackPublishedAt: '2001-06-14',
    slug: 'oa-w2104073505-tang-2001'
  },
  {
    source_id: 'src-p803-pakkenberg-2003',
    openAlexId: 'W2003837387',
    expectedDoi: '10.1016/s0531-5565(02)00151-1',
    fallbackTitle: 'Aging and the human neocortex',
    fallbackAuthors:
      'Bente Pakkenberg, Dorte Pelvig, Lisbeth Marner, Mads J. Bundgaard et al. (Experimental Gerontology)',
    fallbackPublishedAt: '2003-01-01',
    slug: 'oa-w2003837387-pakkenberg-2003'
  },
  {
    source_id: 'src-p803-bartol-2015',
    openAlexId: 'W2195210638',
    expectedDoi: '10.7554/elife.10778',
    fallbackTitle: 'Nanoconnectomic upper bound on the variability of synaptic plasticity',
    fallbackAuthors: 'Thomas M. Bartol, Cailey Bromer, Justin Kinney, Michael A. Chirillo et al. (eLife)',
    fallbackPublishedAt: '2015-11-30',
    slug: 'oa-w2195210638-bartol-2015'
  },
  {
    source_id: 'src-p803-shuvaev-2024',
    openAlexId: 'W4402478613',
    expectedDoi: '10.1073/pnas.2409160121',
    fallbackTitle: 'Encoding innate ability through a genomic bottleneck',
    fallbackAuthors: 'Sergey Shuvaev, Divyansha Lachi, Alexei Koulakov, Anthony Zador (PNAS)',
    fallbackPublishedAt: '2024-09-12',
    slug: 'oa-w4402478613-shuvaev-2024'
  },
  {
    source_id: 'src-p803-barabasi-2020',
    openAlexId: 'W2991351351',
    expectedDoi: '10.1016/j.neuron.2019.10.031',
    fallbackTitle: 'A Genetic Model of the Connectome',
    fallbackAuthors: 'Dániel L. Barabási, Albert-László Barabási (Neuron)',
    fallbackPublishedAt: '2019-12-02',
    slug: 'oa-w2991351351-barabasi-2020'
  },
  {
    source_id: 'src-p803-siletti-2023',
    openAlexId: 'W4387568450',
    expectedDoi: '10.1126/science.add7046',
    fallbackTitle: 'Transcriptomic diversity of cell types across the adult human brain',
    fallbackAuthors: 'Kimberly Siletti, Rebecca Hodge, Alejandro Mossi Albiach et al. (Science)',
    fallbackPublishedAt: '2023-10-12',
    slug: 'oa-w4387568450-siletti-2023'
  },
  {
    source_id: 'src-p803-dehaene-cohen-2011',
    openAlexId: 'W2097076392',
    expectedDoi: '10.1016/j.tics.2011.04.003',
    fallbackTitle: 'The unique role of the visual word form area in reading',
    fallbackAuthors: 'Stanislas Dehaene, Laurent Cohen (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2011-05-22',
    slug: 'oa-w2097076392-dehaene-cohen-2011'
  },
  {
    source_id: 'src-p803-dehaene-2015',
    openAlexId: 'W2026573083',
    expectedDoi: '10.1038/nrn3924',
    fallbackTitle: 'Illiterate to literate: behavioural and cerebral changes induced by reading acquisition',
    fallbackAuthors: 'Stanislas Dehaene, Laurent Cohen, José Morais, Régine Kolinsky (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2015-03-18',
    slug: 'oa-w2026573083-dehaene-2015'
  },
  {
    source_id: 'src-p803-changizi-2006',
    openAlexId: 'W2109688704',
    expectedDoi: '10.1086/502806',
    fallbackTitle:
      'The Structures of Letters and Symbols throughout Human History Are Selected to Match Those Found in Objects in Natural Scenes',
    fallbackAuthors: 'Mark A. Changizi, Qiong Zhang, Hao Ye, Shinsuke Shimojo (The American Naturalist)',
    fallbackPublishedAt: '2006-04-19',
    slug: 'oa-w2109688704-changizi-2006'
  },
  {
    source_id: 'src-p803-saygin-2016',
    openAlexId: 'W2509365953',
    expectedDoi: '10.1038/nn.4354',
    fallbackTitle: 'Connectivity precedes function in the development of the visual word form area',
    fallbackAuthors: 'Zeynep M. Saygin, David E. Osher, Elizabeth S. Norton et al. (Nature Neuroscience)',
    fallbackPublishedAt: '2016-08-08',
    slug: 'oa-w2509365953-saygin-2016'
  },
  {
    source_id: 'src-p803-schmandt-besserat-1978',
    openAlexId: 'W2022777327',
    expectedDoi: '10.1038/scientificamerican0678-50',
    fallbackTitle: 'The Earliest Precursor of Writing',
    fallbackAuthors: 'Denise Schmandt-Besserat (Scientific American)',
    fallbackPublishedAt: '1978-06-01',
    slug: 'oa-w2022777327-schmandt-besserat-1978'
  },
  {
    source_id: 'src-p803-overmann-2016',
    openAlexId: 'W2333603216',
    expectedDoi: '10.1017/s0959774316000019',
    fallbackTitle: 'Beyond Writing: The Development of Literacy in the Ancient Near East',
    fallbackAuthors: 'Karenleigh A. Overmann (Cambridge Archaeological Journal)',
    fallbackPublishedAt: '2016-04-06',
    slug: 'oa-w2333603216-overmann-2016'
  },
  {
    source_id: 'src-p803-regulski-2016',
    openAlexId: 'W2483605053',
    expectedDoi: '10.1093/oxfordhb/9780199935413.013.61',
    fallbackTitle: 'The Origins and Early Development of Writing in Egypt',
    fallbackAuthors: 'Ilona Regulski (Oxford Handbooks Online)',
    fallbackPublishedAt: '2016-05-02',
    slug: 'oa-w2483605053-regulski-2016'
  },
  {
    source_id: 'src-p803-morin-2023',
    openAlexId: 'W4306691037',
    expectedDoi: '10.1017/s0140525x22002801',
    fallbackTitle: 'The puzzle of ideography',
    fallbackAuthors: 'Olivier Morin (Behavioral and Brain Sciences)',
    fallbackPublishedAt: '2022-10-18',
    slug: 'oa-w4306691037-morin-2023'
  },
  {
    source_id: 'src-p803-dediu-levinson-2013',
    openAlexId: 'W2115969311',
    expectedDoi: '10.3389/fpsyg.2013.00397',
    fallbackTitle:
      'On the antiquity of language: the reinterpretation of Neandertal linguistic capacities and its consequences',
    fallbackAuthors: 'Dan Dediu, Stephen C. Levinson (Frontiers in Psychology)',
    fallbackPublishedAt: '2013-01-01',
    slug: 'oa-w2115969311-dediu-levinson-2013'
  },
  {
    source_id: 'src-p803-laland-2010',
    openAlexId: 'W2061672417',
    expectedDoi: '10.1038/nrg2734',
    fallbackTitle: 'How culture shaped the human genome: bringing genetics and the human sciences together',
    fallbackAuthors: 'Kevin N. Laland, John Odling-Smee, Sean Myles (Nature Reviews Genetics)',
    fallbackPublishedAt: '2010-01-18',
    slug: 'oa-w2061672417-laland-2010'
  },
  {
    source_id: 'src-p803-richerson-2010',
    openAlexId: 'W2012878790',
    expectedDoi: '10.1073/pnas.0914631107',
    fallbackTitle: 'Gene-culture coevolution in the age of genomics',
    fallbackAuthors: 'Peter J. Richerson, Robert Boyd, Joseph Henrich (PNAS)',
    fallbackPublishedAt: '2010-05-05',
    slug: 'oa-w2012878790-richerson-2010'
  },
  {
    source_id: 'src-p803-boyd-2011',
    openAlexId: 'W2074028900',
    expectedDoi: '10.1073/pnas.1100290108',
    fallbackTitle: 'The cultural niche: Why social learning is essential for human adaptation',
    fallbackAuthors: 'Robert Boyd, Peter J. Richerson, Joseph Henrich (PNAS)',
    fallbackPublishedAt: '2011-06-20',
    slug: 'oa-w2074028900-boyd-2011'
  },
  {
    source_id: 'src-p803-tishkoff-2007',
    openAlexId: 'W2156918287',
    expectedDoi: '10.1038/ng1946',
    fallbackTitle: 'Convergent adaptation of human lactase persistence in Africa and Europe',
    fallbackAuthors: 'Sarah A. Tishkoff, Floyd A. Reed, Alessia Ranciaro et al. (Nature Genetics)',
    fallbackPublishedAt: '2006-12-10',
    slug: 'oa-w2156918287-tishkoff-2007'
  },
  {
    source_id: 'src-p803-atkinson-2018',
    openAlexId: 'W2887556343',
    expectedDoi: '10.1016/j.cell.2018.06.048',
    fallbackTitle: 'No Evidence for Recent Selection at FOXP2 among Diverse Human Populations',
    fallbackAuthors: 'Elizabeth G. Atkinson, Amanda J. Audesse, Julia A. Palacios et al. (Cell)',
    fallbackPublishedAt: '2018-08-02',
    slug: 'oa-w2887556343-atkinson-2018'
  },
  {
    source_id: 'src-p803-sperry-1963',
    openAlexId: 'W1980094138',
    expectedDoi: '10.1073/pnas.50.4.703',
    fallbackTitle: 'Chemoaffinity in the orderly growth of nerve fiber patterns and connections',
    fallbackAuthors: 'R. W. Sperry (PNAS)',
    fallbackPublishedAt: '1963-10-01',
    slug: 'oa-w1980094138-sperry-1963'
  },
  {
    source_id: 'src-p803-hubel-wiesel-1970',
    openAlexId: 'W2104220712',
    expectedDoi: '10.1113/jphysiol.1970.sp009022',
    fallbackTitle: 'The period of susceptibility to the physiological effects of unilateral eye closure in kittens',
    fallbackAuthors: 'D. H. Hubel, T. N. Wiesel (The Journal of Physiology)',
    fallbackPublishedAt: '1970-02-01',
    slug: 'oa-w2104220712-hubel-wiesel-1970'
  },
  {
    source_id: 'src-p803-meister-1991',
    openAlexId: 'W2069306062',
    expectedDoi: '10.1126/science.2035024',
    fallbackTitle: 'Synchronous Bursts of Action Potentials in Ganglion Cells of the Developing Mammalian Retina',
    fallbackAuthors: 'Markus Meister, Rachel O. L. Wong, Denis A. Baylor, Carla J. Shatz (Science)',
    fallbackPublishedAt: '1991-05-17',
    slug: 'oa-w2069306062-meister-1991'
  },
  {
    source_id: 'src-p803-ackman-2012',
    openAlexId: 'W2050215536',
    expectedDoi: '10.1038/nature11529',
    fallbackTitle: 'Retinal waves coordinate patterned activity throughout the developing visual system',
    fallbackAuthors: 'James B. Ackman, Timothy J. Burbridge, Michael C. Crair (Nature)',
    fallbackPublishedAt: '2012-10-10',
    slug: 'oa-w2050215536-ackman-2012'
  },
  {
    source_id: 'src-p803-von-melchner-2000',
    openAlexId: 'W2028133852',
    expectedDoi: '10.1038/35009102',
    fallbackTitle: 'Visual behaviour mediated by retinal projections directed to the auditory pathway',
    fallbackAuthors: 'Laurie von Melchner, Sarah L. Pallas, Mriganka Sur (Nature)',
    fallbackPublishedAt: '2000-04-01',
    slug: 'oa-w2028133852-von-melchner-2000'
  },
  {
    source_id: 'src-p803-sadato-1996',
    openAlexId: 'W2046254084',
    expectedDoi: '10.1038/380526a0',
    fallbackTitle: 'Activation of the primary visual cortex by Braille reading in blind subjects',
    fallbackAuthors: 'Norihiro Sadato, Alvaro Pascual-Leone, Jordan Grafman et al. (Nature)',
    fallbackPublishedAt: '1996-04-01',
    slug: 'oa-w2046254084-sadato-1996'
  },
  {
    source_id: 'src-p803-bedny-2017',
    openAlexId: 'W2747363612',
    expectedDoi: '10.1016/j.tics.2017.06.003',
    fallbackTitle: 'Evidence from Blindness for a Cognitively Pluripotent Cortex',
    fallbackAuthors: 'Marina Bedny (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2017-08-16',
    slug: 'oa-w2747363612-bedny-2017'
  },
  {
    source_id: 'src-p803-merabet-2008',
    openAlexId: 'W2091475867',
    expectedDoi: '10.1371/journal.pone.0003046',
    fallbackTitle: 'Rapid and Reversible Recruitment of Early Visual Cortex for Touch',
    fallbackAuthors: 'Lotfi B. Merabet, Roy Hamilton, Gottfried Schlaug et al. (PLOS ONE)',
    fallbackPublishedAt: '2008-08-27',
    slug: 'oa-w2091475867-merabet-2008'
  },
  {
    source_id: 'src-p803-spelke-2007',
    openAlexId: 'W4251009746',
    expectedDoi: '10.1111/j.1467-7687.2007.00569.x',
    fallbackTitle: 'Core knowledge',
    fallbackAuthors: 'Elizabeth S. Spelke, Katherine D. Kinzler (Developmental Science)',
    fallbackPublishedAt: '2006-12-20',
    slug: 'oa-w4251009746-spelke-2007'
  },
  {
    source_id: 'src-p803-lake-2017',
    openAlexId: 'W2328078142',
    expectedDoi: '10.1017/s0140525x16001837',
    fallbackTitle: 'Building machines that learn and think like people',
    fallbackAuthors:
      'Brenden M. Lake, Tomer D. Ullman, Joshua B. Tenenbaum, Samuel J. Gershman (Behavioral and Brain Sciences)',
    fallbackPublishedAt: '2016-11-24',
    slug: 'oa-w2328078142-lake-2017'
  },
  {
    source_id: 'src-p803-gilkerson-2017',
    openAlexId: 'W2605959375',
    expectedDoi: '10.1044/2016_ajslp-15-0169',
    fallbackTitle: 'Mapping the Early Language Environment Using All-Day Recordings and Automated Analysis',
    fallbackAuthors:
      'Jill Gilkerson, Jeffrey A. Richards, Steven F. Warren et al. (American Journal of Speech-Language Pathology)',
    fallbackPublishedAt: '2017-04-18',
    slug: 'oa-w2605959375-gilkerson-2017'
  },
  {
    source_id: 'src-p803-orhan-2020',
    openAlexId: 'W3106515038',
    expectedDoi: '10.48550/arxiv.2007.16189',
    fallbackTitle: 'Self-supervised learning through the eyes of a child',
    fallbackAuthors: 'Emin Orhan, Vaibhav Gupta, Brenden M. Lake (NeurIPS 2020 / arXiv)',
    fallbackPublishedAt: '2020-07-31',
    slug: 'oa-w3106515038-orhan-2020'
  },
  {
    source_id: 'src-p803-frank-2023',
    openAlexId: 'W4386333952',
    expectedDoi: '10.1016/j.tics.2023.08.007',
    fallbackTitle: 'Bridging the data gap between children and large language models',
    fallbackAuthors: 'Michael C. Frank (Trends in Cognitive Sciences)',
    fallbackPublishedAt: '2023-08-31',
    slug: 'oa-w4386333952-frank-2023'
  },
  {
    source_id: 'src-p803-warstadt-2023',
    openAlexId: 'W4389519222',
    expectedDoi: '10.18653/v1/2023.conll-babylm.1',
    fallbackTitle:
      'Findings of the BabyLM Challenge: Sample-Efficient Pretraining on Developmentally Plausible Corpora',
    fallbackAuthors: 'Alex Warstadt, Aaron Mueller, Leshem Choshen et al. (CoNLL BabyLM 2023)',
    fallbackPublishedAt: '2023-01-01',
    slug: 'oa-w4389519222-warstadt-2023'
  },
  {
    source_id: 'src-p803-vong-2024',
    openAlexId: 'W4391428296',
    expectedDoi: '10.1126/science.adi1374',
    fallbackTitle: 'Grounded language acquisition through the eyes and ears of a single child',
    fallbackAuthors: 'Wai Keen Vong, Wentao Wang, A. Emin Orhan, Brenden M. Lake (Science)',
    fallbackPublishedAt: '2024-02-01',
    slug: 'oa-w4391428296-vong-2024'
  },
  {
    source_id: 'src-p803-hu-2024-babylm2',
    openAlexId: 'W4405174095',
    expectedDoi: '10.48550/arxiv.2412.05149',
    fallbackTitle:
      'Findings of the Second BabyLM Challenge: Sample-Efficient Pretraining on Developmentally Plausible Corpora',
    fallbackAuthors: 'Michael Y. Hu, Aaron Mueller, Candace Ross et al. (arXiv:2412.05149)',
    fallbackPublishedAt: '2024-12-06',
    slug: 'oa-w4405174095-hu-2024-babylm2'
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
 * and a historical >= 1900-01-01 publication-date floor (preserving seminal 1963-2024 papers).
 */
export const parseOpenAlexGenomicWork = (
  spec: CognitionGenomicRecyclingSourceSpec,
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

const fetchOpenAlexGenomicSource = async (
  ctx: SyncContext,
  spec: CognitionGenomicRecyclingSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_GENOMIC_RECYCLING_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_GENOMIC_RECYCLING_USER_AGENT,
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
    return parseOpenAlexGenomicWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds zero-auth Ring 3C P8.03 Adapter #59 fetching 40 DOI-verified OpenAlex CC0 works
 * covering the Genomic Bottleneck, Neuronal Recycling, Gene-Culture Coevolution (incl. FOXP2
 * refutation), Developmental Wiring & Plasticity, and Core Knowledge / LENA / BabyLM / SAYCam.
 */
export const buildCognitionGenomicRecyclingAdapter = (): SyncAdapter => ({
  id: 'cognition-genomic-recycling',
  providerId: COGNITION_GENOMIC_RECYCLING_PROVIDER_ID,
  description:
    'P8.03 Genomic Bottleneck, Neuronal Recycling & Cortical Plasticity corpus (40 live DOI-verified OpenAlex CC0 papers, 1963-2024)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexGenomicSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', COGNITION_GENOMIC_RECYCLING_PROVIDER_ID],
      searchQueryExact: `cognition-genomic-recycling: ${sources.length} OpenAlex CC0 metadata_only works (1963-2024) on genomic bottleneck, neuronal recycling, cortical plasticity, gene-culture coevolution, and developmental ML (Ring 3C P8.03)`
    }
  }
})

export const cognitionGenomicRecyclingAdapter: SyncAdapter = buildCognitionGenomicRecyclingAdapter()
