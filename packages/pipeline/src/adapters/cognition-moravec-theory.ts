import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const COGNITION_MORAVEC_THEORY_USER_AGENT = 'ai-research/0.8 (mailto:research@example.org)'
export const COGNITION_MORAVEC_THEORY_PROVIDER_ID = 'cognition-moravec-theory-sources'
export const COGNITION_MORAVEC_THEORY_CACHE_KEY = 'cognition-moravec-theory'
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

export interface CognitionMoravecTheorySourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string | null
  readonly expectedTitleSubstring?: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 32 live-verified OpenAlex CC0 foundational works (1948-2022) backing P8.05:
 * 31 DOI-locked + 1 DOI-less title-locked (Moravec 1998, W2166815360).
 * Avoids duplicate Ring 3C IDs (cisek-2019, lennie-2003, attwell-laughlin-2001, lake-2017)
 * and verified DOI-collision traps (10.2307/j.ctv1pnc1k7 [Verba 1995], 10.2307/1575314
 * [Leonardo book review], 10.48550/arxiv.2409.14496 [Gurevich 2024]).
 */
export const COGNITION_MORAVEC_THEORY_SOURCE_SPECS: readonly CognitionMoravecTheorySourceSpec[] = [
  {
    source_id: 'src-p805-moravec-1980',
    openAlexId: 'W1639227073',
    expectedDoi: '10.1184/r1/6557033',
    fallbackTitle: 'Obstacle avoidance and navigation in the real world by a seeing robot rover',
    fallbackAuthors: 'Hans P. Moravec (KiltHub/CMU)',
    fallbackPublishedAt: '1980-01-01',
    slug: 'oa-w1639227073-moravec-1980'
  },
  {
    source_id: 'src-p805-moravec-1998',
    openAlexId: 'W2166815360',
    expectedDoi: null,
    expectedTitleSubstring: 'computer hardware match the human brain',
    fallbackTitle: 'When will computer hardware match the human brain',
    fallbackAuthors: 'Hans P. Moravec (J. Evol. Technol.)',
    fallbackPublishedAt: '1998-01-01',
    slug: 'oa-w2166815360-moravec-1998'
  },
  {
    source_id: 'src-p805-brooks-1990',
    openAlexId: 'W1966089223',
    expectedDoi: '10.1016/s0921-8890(05)80025-9',
    fallbackTitle: "Elephants don't play chess",
    fallbackAuthors: 'Rodney Allen Brooks (Robotics and Autonomous Systems)',
    fallbackPublishedAt: '1990-06-01',
    slug: 'oa-w1966089223-brooks-1990'
  },
  {
    source_id: 'src-p805-brooks-1991',
    openAlexId: 'W2397253692',
    expectedDoi: '10.1016/0004-3702(91)90053-m',
    fallbackTitle: 'Intelligence without representation',
    fallbackAuthors: 'Rodney Allen Brooks (Artificial Intelligence)',
    fallbackPublishedAt: '1991-01-01',
    slug: 'oa-w2397253692-brooks-1991'
  },
  {
    source_id: 'src-p805-anderson-2003',
    openAlexId: 'W2133196698',
    expectedDoi: '10.1016/s0004-3702(03)00054-7',
    fallbackTitle: 'Embodied Cognition: A field guide',
    fallbackAuthors: 'Michael L. Anderson (Artificial Intelligence)',
    fallbackPublishedAt: '2003-06-02',
    slug: 'oa-w2133196698-anderson-2003'
  },
  {
    source_id: 'src-p805-harnad-1990',
    openAlexId: 'W2107019937',
    expectedDoi: '10.1016/0167-2789(90)90087-6',
    fallbackTitle: 'The symbol grounding problem',
    fallbackAuthors: 'Stevan R. Harnad (Physica D)',
    fallbackPublishedAt: '1990-06-01',
    slug: 'oa-w2107019937-harnad-1990'
  },
  {
    source_id: 'src-p805-fodor-1983',
    openAlexId: 'W2888882506',
    expectedDoi: '10.7551/mitpress/4737.001.0001',
    fallbackTitle: 'The Modularity of Mind',
    fallbackAuthors: 'Jerry A. Fodor (MIT Press)',
    fallbackPublishedAt: '1983-04-06',
    slug: 'oa-w2888882506-fodor-1983'
  },
  {
    source_id: 'src-p805-marr-1982',
    openAlexId: 'W4246233237',
    expectedDoi: '10.7551/mitpress/9780262514620.001.0001',
    fallbackTitle:
      'Vision: A Computational Investigation into the Human Representation and Processing of Visual Information',
    fallbackAuthors: 'David Marr (MIT Press)',
    fallbackPublishedAt: '2010-07-09',
    slug: 'oa-w4246233237-marr-1982'
  },
  {
    source_id: 'src-p805-newell-simon-1976',
    openAlexId: 'W1968079292',
    expectedDoi: '10.1145/360018.360022',
    fallbackTitle: 'Computer science as empirical inquiry: symbols and search',
    fallbackAuthors: 'Allen Newell, Herbert A. Simon (CACM)',
    fallbackPublishedAt: '1976-03-01',
    slug: 'oa-w1968079292-newell-simon-1976'
  },
  {
    source_id: 'src-p805-shannon-1948',
    openAlexId: 'W1995875735',
    expectedDoi: '10.1002/j.1538-7305.1948.tb01338.x',
    fallbackTitle: 'A Mathematical Theory of Communication',
    fallbackAuthors: 'Claude E. Shannon (Bell System Technical Journal)',
    fallbackPublishedAt: '1948-07-01',
    slug: 'oa-w1995875735-shannon-1948'
  },
  {
    source_id: 'src-p805-landauer-1961',
    openAlexId: 'W4233798822',
    expectedDoi: '10.1147/rd.53.0183',
    fallbackTitle: 'Irreversibility and Heat Generation in the Computing Process',
    fallbackAuthors: 'Rolf W. Landauer (IBM J. Res. Dev.)',
    fallbackPublishedAt: '1961-07-01',
    slug: 'oa-w4233798822-landauer-1961'
  },
  {
    source_id: 'src-p805-laughlin-1998',
    openAlexId: 'W2163886718',
    expectedDoi: '10.1038/236',
    fallbackTitle: 'The metabolic cost of neural information',
    fallbackAuthors: 'Simon B. Laughlin, Rob R. de Ruyter van Steveninck, John C. Anderson (Nature Neuroscience)',
    fallbackPublishedAt: '1998-05-01',
    slug: 'oa-w2163886718-laughlin-1998'
  },
  {
    source_id: 'src-p805-laughlin-2001',
    openAlexId: 'W2144588131',
    expectedDoi: '10.1016/s0959-4388(00)00237-3',
    fallbackTitle: 'Energy as a constraint on the coding and processing of sensory information',
    fallbackAuthors: 'Simon B. Laughlin (Curr. Opin. Neurobiol.)',
    fallbackPublishedAt: '2001-08-01',
    slug: 'oa-w2144588131-laughlin-2001'
  },
  {
    source_id: 'src-p805-sterling-laughlin-2015',
    openAlexId: 'W4301042878',
    expectedDoi: '10.7551/mitpress/9780262028707.001.0001',
    fallbackTitle: 'Principles of Neural Design',
    fallbackAuthors: 'Peter Sterling, Simon B. Laughlin (MIT Press)',
    fallbackPublishedAt: '2015-05-22',
    slug: 'oa-w4301042878-sterling-laughlin-2015'
  },
  {
    source_id: 'src-p805-balasubramanian-2021',
    openAlexId: 'W3196841063',
    expectedDoi: '10.1073/pnas.2107022118',
    fallbackTitle: 'Brain power',
    fallbackAuthors: 'Vijay Balasubramanian (PNAS)',
    fallbackPublishedAt: '2021-08-02',
    slug: 'oa-w3196841063-balasubramanian-2021'
  },
  {
    source_id: 'src-p805-levy-calvert-2021',
    openAlexId: 'W3157951688',
    expectedDoi: '10.1073/pnas.2008173118',
    fallbackTitle: 'Communication consumes 35 times more energy than computation in the human cortex',
    fallbackAuthors: 'William B. Levy, Victoria G. Calvert (PNAS)',
    fallbackPublishedAt: '2021-04-27',
    slug: 'oa-w3157951688-levy-calvert-2021'
  },
  {
    source_id: 'src-p805-wolpert-ghahramani-2000',
    openAlexId: 'W1779974355',
    expectedDoi: '10.1038/81497',
    fallbackTitle: 'Computational principles of movement neuroscience',
    fallbackAuthors: 'Daniel M. Wolpert, Zoubin Ghahramani (Nature Neuroscience)',
    fallbackPublishedAt: '2000-11-01',
    slug: 'oa-w1779974355-wolpert-ghahramani-2000'
  },
  {
    source_id: 'src-p805-todorov-2004',
    openAlexId: 'W2029776687',
    expectedDoi: '10.1038/nn1309',
    fallbackTitle: 'Optimality principles in sensorimotor control',
    fallbackAuthors: 'Emanuel V. Todorov (Nature Neuroscience)',
    fallbackPublishedAt: '2004-08-26',
    slug: 'oa-w2029776687-todorov-2004'
  },
  {
    source_id: 'src-p805-franklin-wolpert-2011',
    openAlexId: 'W2120741941',
    expectedDoi: '10.1016/j.neuron.2011.10.006',
    fallbackTitle: 'Computational Mechanisms of Sensorimotor Control',
    fallbackAuthors: 'David W. Franklin, Daniel M. Wolpert (Neuron)',
    fallbackPublishedAt: '2011-11-01',
    slug: 'oa-w2120741941-franklin-wolpert-2011'
  },
  {
    source_id: 'src-p805-evans-stanovich-2013',
    openAlexId: 'W2084335597',
    expectedDoi: '10.1177/1745691612460685',
    fallbackTitle: 'Dual-Process Theories of Higher Cognition: Advancing the Debate',
    fallbackAuthors: 'Jonathan St. B. T. Evans, Keith E. Stanovich (Perspect. Psychol. Sci.)',
    fallbackPublishedAt: '2013-05-07',
    slug: 'oa-w2084335597-evans-stanovich-2013'
  },
  {
    source_id: 'src-p805-chater-christiansen-2010',
    openAlexId: 'W2123487278',
    expectedDoi: '10.1111/j.1551-6709.2009.01049.x',
    fallbackTitle: 'Language Acquisition Meets Language Evolution',
    fallbackAuthors: 'Nick Chater, Morten H. Christiansen (Cognitive Science)',
    fallbackPublishedAt: '2010-07-14',
    slug: 'oa-w2123487278-chater-christiansen-2010'
  },
  {
    source_id: 'src-p805-friston-2010',
    openAlexId: 'W2148764920',
    expectedDoi: '10.1038/nrn2787',
    fallbackTitle: 'The free-energy principle: a unified brain theory?',
    fallbackAuthors: 'Karl J. Friston (Nature Reviews Neuroscience)',
    fallbackPublishedAt: '2010-01-13',
    slug: 'oa-w2148764920-friston-2010'
  },
  {
    source_id: 'src-p805-chollet-2019',
    openAlexId: 'W2984217758',
    expectedDoi: '10.48550/arxiv.1911.01547',
    fallbackTitle: 'On the Measure of Intelligence',
    fallbackAuthors: 'François Chollet (arXiv)',
    fallbackPublishedAt: '2019-11-05',
    slug: 'oa-w2984217758-chollet-2019'
  },
  {
    source_id: 'src-p805-marcus-2018',
    openAlexId: 'W2781474777',
    expectedDoi: '10.48550/arxiv.1801.00631',
    fallbackTitle: 'Deep Learning: A Critical Appraisal',
    fallbackAuthors: 'Gary Marcus (arXiv)',
    fallbackPublishedAt: '2018-01-02',
    slug: 'oa-w2781474777-marcus-2018'
  },
  {
    source_id: 'src-p805-goyal-bengio-2022',
    openAlexId: 'W3108981297',
    expectedDoi: '10.1098/rspa.2021.0068',
    fallbackTitle: 'Inductive biases for deep learning of higher-level cognition',
    fallbackAuthors: 'Anirudh Goyal, Yoshua Bengio (Proc. R. Soc. A)',
    fallbackPublishedAt: '2022-10-12',
    slug: 'oa-w3108981297-goyal-bengio-2022'
  },
  {
    source_id: 'src-p805-hassabis-2017',
    openAlexId: 'W2738724892',
    expectedDoi: '10.1016/j.neuron.2017.06.011',
    fallbackTitle: 'Neuroscience-Inspired Artificial Intelligence',
    fallbackAuthors: 'Demis Hassabis, Dharshan Kumaran, Christopher Summerfield (Neuron)',
    fallbackPublishedAt: '2017-07-01',
    slug: 'oa-w2738724892-hassabis-2017'
  },
  {
    source_id: 'src-p805-yamins-dicarlo-2016',
    openAlexId: 'W2274405424',
    expectedDoi: '10.1038/nn.4244',
    fallbackTitle: 'Using goal-driven deep learning models to understand sensory cortex',
    fallbackAuthors: 'Daniel L. K. Yamins, James J. DiCarlo (Nature Neuroscience)',
    fallbackPublishedAt: '2016-02-23',
    slug: 'oa-w2274405424-yamins-dicarlo-2016'
  },
  {
    source_id: 'src-p805-richards-2019',
    openAlexId: 'W2978368159',
    expectedDoi: '10.1038/s41593-019-0520-2',
    fallbackTitle: 'A deep learning framework for neuroscience',
    fallbackAuthors: 'Blake A. Richards, Timothy P. Lillicrap, Philippe Beaudoin (Nature Neuroscience)',
    fallbackPublishedAt: '2019-10-28',
    slug: 'oa-w2978368159-richards-2019'
  },
  {
    source_id: 'src-p805-marblestone-2016',
    openAlexId: 'W2604020748',
    expectedDoi: '10.3389/fncom.2016.00094',
    fallbackTitle: 'Toward an Integration of Deep Learning and Neuroscience',
    fallbackAuthors: 'Adam Marblestone, Greg Wayne, Konrad P. Kording (Front. Comput. Neurosci.)',
    fallbackPublishedAt: '2016-09-14',
    slug: 'oa-w2604020748-marblestone-2016'
  },
  {
    source_id: 'src-p805-kriegeskorte-douglas-2018',
    openAlexId: 'W2887972576',
    expectedDoi: '10.1038/s41593-018-0210-5',
    fallbackTitle: 'Cognitive computational neuroscience',
    fallbackAuthors: 'Nikolaus Kriegeskorte, Pamela K. Douglas (Nature Neuroscience)',
    fallbackPublishedAt: '2018-08-20',
    slug: 'oa-w2887972576-kriegeskorte-douglas-2018'
  },
  {
    source_id: 'src-p805-geirhos-2020',
    openAlexId: 'W3016970897',
    expectedDoi: '10.1038/s42256-020-00257-z',
    fallbackTitle: 'Shortcut learning in deep neural networks',
    fallbackAuthors: 'Robert Geirhos, Jörn-Henrik Jacobsen, Claudio Michaelis (Nature Machine Intelligence)',
    fallbackPublishedAt: '2020-11-10',
    slug: 'oa-w3016970897-geirhos-2020'
  },
  {
    source_id: 'src-p805-silver-2021-reward',
    openAlexId: 'W3164005523',
    expectedDoi: '10.1016/j.artint.2021.103535',
    fallbackTitle: 'Reward is enough',
    fallbackAuthors: 'David Silver, Satinder Singh, Doina Precup (Artificial Intelligence)',
    fallbackPublishedAt: '2021-05-24',
    slug: 'oa-w3164005523-silver-2021-reward'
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
 * (or mandatory expectedTitleSubstring verification when expectedDoi === null,
 * matching Brown et al. 1992's convention for DOI-less Moravec 1998) and a
 * historical >= 1900-01-01 publication-date floor.
 */
export const parseOpenAlexMoravecWork = (
  spec: CognitionMoravecTheorySourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  const title = (work.title ?? work.display_name ?? spec.fallbackTitle).trim() || spec.fallbackTitle

  if (spec.expectedDoi !== null) {
    if (!work.doi?.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
      throw new Error(
        `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi}", got "${work.doi ?? 'null'}"`
      )
    }
  } else {
    const fragment = (spec.expectedTitleSubstring ?? '').trim().toLowerCase()
    if (!fragment) {
      throw new Error(`OpenAlex spec ${spec.source_id} has expectedDoi=null without expectedTitleSubstring`)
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

const fetchOpenAlexMoravecSource = async (
  ctx: SyncContext,
  spec: CognitionMoravecTheorySourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: COGNITION_MORAVEC_THEORY_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': COGNITION_MORAVEC_THEORY_USER_AGENT,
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
    return parseOpenAlexMoravecWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds zero-auth Ring 3C P8.05 Adapter #61 fetching 32 OpenAlex CC0 foundational works
 * (31 DOI-locked + 1 DOI-less title-locked Moravec 1998) backing the Evolutionary-Recency
 * Inverse-Moravec Law monograph and Paper X Finding #93.
 */
export const buildCognitionMoravecTheoryAdapter = (): SyncAdapter => ({
  id: 'cognition-moravec-theory',
  providerId: COGNITION_MORAVEC_THEORY_PROVIDER_ID,
  description:
    'P8.05 Evolutionary-Recency Inverse-Moravec Theory corpus (32 live OpenAlex CC0 works, 1948-2022; 31 DOI-locked + Moravec 1998 title-locked)',
  ring: '3C',
  paperId: 'paper_8',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of COGNITION_MORAVEC_THEORY_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexMoravecSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', COGNITION_MORAVEC_THEORY_PROVIDER_ID],
      searchQueryExact: `cognition-moravec-theory: ${sources.length} OpenAlex CC0 metadata_only works (1948-2022) on Moravec's paradox, embodiment, symbol grounding, neural energetics, sensorimotor control, free energy, and deep-learning counter-theses (Ring 3C P8.05)`
    }
  }
})

export const cognitionMoravecTheoryAdapter: SyncAdapter = buildCognitionMoravecTheoryAdapter()
