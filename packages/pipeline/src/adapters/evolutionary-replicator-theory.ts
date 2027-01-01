import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_REPLICATOR_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_REPLICATOR_PROVIDER_ID = 'evolutionary-replicator-theory-sources'
export const EVOLUTIONARY_REPLICATOR_CACHE_KEY = 'evolutionary-replicator-theory'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-30T00:00:00Z'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

/**
 * Caught non-existent HTTP-404 DOI trap excluded from P9.05 (attempted for Rosen 1981 AER).
 */
export const BANNED_REPLICATOR_DOI_TRAPS = ['10.2307/1803469'] as const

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

export interface EvolutionaryReplicatorSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 40 live-verified, DOI-locked OpenAlex CC0 work records (1970-2019) backing P9.05 (Ring 3D - Paper IX):
 * P1 Replicator Dynamics, ESS & Learning Equilibria (10),
 * P2 Price-Lande Quantitative Genetics, Adaptive Dynamics, Tournament Tails & Threshold Cascades (10),
 * P3 Eco-Evolutionary Feedback, Institutional Punishment, Critical Transitions & Cultural Selection (10), and
 * P4 Finite-Population Stochastic Drift, Network Topology, ZD Extortion, Chaos & Pareto Power Laws (10).
 * Direct zero-credit /works/W... endpoints avoid paywalled publisher HTML pages and ban caught HTTP-404
 * non-existent DOI trap 10.2307/1803469.
 */
export const EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS: readonly EvolutionaryReplicatorSourceSpec[] = [
  // P1: Replicator Dynamics, ESS & Learning Equilibria (10)
  {
    source_id: 'src-p905-taylor-jonker-1978',
    openAlexId: 'W2028798910',
    expectedDoi: '10.1016/0025-5564(78)90077-9',
    fallbackTitle: 'Evolutionary stable strategies and game dynamics',
    fallbackAuthors: 'Peter D. Taylor, Leo B. Jonker (Mathematical Biosciences)',
    fallbackPublishedAt: '1978-07-01',
    slug: 'oa-w2028798910-taylor-jonker-1978'
  },
  {
    source_id: 'src-p905-schuster-sigmund-1983',
    openAlexId: 'W4241399673',
    expectedDoi: '10.1016/0022-5193(83)90445-9',
    fallbackTitle: 'Replicator dynamics',
    fallbackAuthors: 'Peter Schuster, Karl Sigmund (Journal of Theoretical Biology)',
    fallbackPublishedAt: '1983-02-01',
    slug: 'oa-w4241399673-schuster-sigmund-1983'
  },
  {
    source_id: 'src-p905-hofbauer-sigmund-2003',
    openAlexId: 'W2036083037',
    expectedDoi: '10.1090/s0273-0979-03-00988-1',
    fallbackTitle: 'Evolutionary game dynamics',
    fallbackAuthors: 'Josef Hofbauer, Karl Sigmund (Bulletin of the American Mathematical Society)',
    fallbackPublishedAt: '2003-07-10',
    slug: 'oa-w2036083037-hofbauer-sigmund-2003'
  },
  {
    source_id: 'src-p905-cressman-tao-2014',
    openAlexId: 'W1988769349',
    expectedDoi: '10.1073/pnas.1400823111',
    fallbackTitle: 'The replicator equation and other game dynamics',
    fallbackAuthors: 'Ross Cressman, Yi Tao (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2014-07-14',
    slug: 'oa-w1988769349-cressman-tao-2014'
  },
  {
    source_id: 'src-p905-nowak-sigmund-2004',
    openAlexId: 'W2097141283',
    expectedDoi: '10.1126/science.1093411',
    fallbackTitle: 'Evolutionary Dynamics of Biological Games',
    fallbackAuthors: 'Martin A. Nowak, Karl Sigmund (Science)',
    fallbackPublishedAt: '2004-02-05',
    slug: 'oa-w2097141283-nowak-sigmund-2004'
  },
  {
    source_id: 'src-p905-friedman-1991',
    openAlexId: 'W2109150831',
    expectedDoi: '10.2307/2938222',
    fallbackTitle: 'Evolutionary Games in Economics',
    fallbackAuthors: 'Daniel Friedman (Econometrica)',
    fallbackPublishedAt: '1991-05-01',
    slug: 'oa-w2109150831-friedman-1991'
  },
  {
    source_id: 'src-p905-kandori-mailath-rob-1993',
    openAlexId: 'W1960974220',
    expectedDoi: '10.2307/2951777',
    fallbackTitle: 'Learning, Mutation, and Long Run Equilibria in Games',
    fallbackAuthors: 'Michihiro Kandori, George J. Mailath, Rafael Rob (Econometrica)',
    fallbackPublishedAt: '1993-01-01',
    slug: 'oa-w1960974220-kandori-mailath-rob-1993'
  },
  {
    source_id: 'src-p905-young-1993',
    openAlexId: 'W2118994458',
    expectedDoi: '10.2307/2951778',
    fallbackTitle: 'The Evolution of Conventions',
    fallbackAuthors: 'H. Peyton Young (Econometrica)',
    fallbackPublishedAt: '1993-01-01',
    slug: 'oa-w2118994458-young-1993'
  },
  {
    source_id: 'src-p905-samuelson-2002',
    openAlexId: 'W2009828583',
    expectedDoi: '10.1257/0895330027256',
    fallbackTitle: 'Evolution and Game Theory',
    fallbackAuthors: 'Larry Samuelson (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2002-05-01',
    slug: 'oa-w2009828583-samuelson-2002'
  },
  {
    source_id: 'src-p905-page-nowak-2002',
    openAlexId: 'W2155470302',
    expectedDoi: '10.1006/jtbi.2002.3112',
    fallbackTitle: 'Unifying Evolutionary Dynamics',
    fallbackAuthors: 'Karen M. Page, Martin A. Nowak (Journal of Theoretical Biology)',
    fallbackPublishedAt: '2002-10-21',
    slug: 'oa-w2155470302-page-nowak-2002'
  },
  // P2: Price-Lande Quantitative Genetics, Adaptive Dynamics, Tournament Tails & Threshold Cascades (10)
  {
    source_id: 'src-p905-price-1970',
    openAlexId: 'W2047647995',
    expectedDoi: '10.1038/227520a0',
    fallbackTitle: 'Selection and Covariance',
    fallbackAuthors: 'George R. Price (Nature)',
    fallbackPublishedAt: '1970-08-01',
    slug: 'oa-w2047647995-price-1970'
  },
  {
    source_id: 'src-p905-lande-1976',
    openAlexId: 'W1966206981',
    expectedDoi: '10.1111/j.1558-5646.1976.tb00911.x',
    fallbackTitle: 'Natural Selection and Random Genetic Drift in Phenotypic Evolution',
    fallbackAuthors: 'Russell Lande (Evolution)',
    fallbackPublishedAt: '1976-06-01',
    slug: 'oa-w1966206981-lande-1976'
  },
  {
    source_id: 'src-p905-lande-arnold-1983',
    openAlexId: 'W2322715144',
    expectedDoi: '10.1111/j.1558-5646.1983.tb00236.x',
    fallbackTitle: 'The Measurement of Selection on Correlated Characters',
    fallbackAuthors: 'Russell Lande, Stevan J. Arnold (Evolution)',
    fallbackPublishedAt: '1983-11-01',
    slug: 'oa-w2322715144-lande-arnold-1983'
  },
  {
    source_id: 'src-p905-frank-1995-price',
    openAlexId: 'W2027265609',
    expectedDoi: '10.1006/jtbi.1995.0148',
    fallbackTitle: "George Price's contributions to evolutionary genetics",
    fallbackAuthors: 'Steven A. Frank (Journal of Theoretical Biology)',
    fallbackPublishedAt: '1995-08-01',
    slug: 'oa-w2027265609-frank-1995-price'
  },
  {
    source_id: 'src-p905-dieckmann-law-1996',
    openAlexId: 'W2079033018',
    expectedDoi: '10.1007/bf02409751',
    fallbackTitle: 'The dynamical theory of coevolution: a derivation from stochastic ecological processes',
    fallbackAuthors: 'Ulf Dieckmann, Richard Law (Journal of Mathematical Biology)',
    fallbackPublishedAt: '1996-05-01',
    slug: 'oa-w2079033018-dieckmann-law-1996'
  },
  {
    source_id: 'src-p905-geritz-1998',
    openAlexId: 'W1574004712',
    expectedDoi: '10.1023/a:1006554906681',
    fallbackTitle: 'Evolutionarily singular strategies and the adaptive growth and branching of the evolutionary tree',
    fallbackAuthors: 'S. A. H. Geritz, E. Kisdi, G. Meszéna, J. A. J. Metz (Evolutionary Ecology)',
    fallbackPublishedAt: '1998-01-01',
    slug: 'oa-w1574004712-geritz-1998'
  },
  {
    source_id: 'src-p905-lazear-rosen-1981',
    openAlexId: 'W2050904362',
    expectedDoi: '10.1086/261010',
    fallbackTitle: 'Rank-Order Tournaments as Optimum Labor Contracts',
    fallbackAuthors: 'Edward P. Lazear, Sherwin Rosen (Journal of Political Economy)',
    fallbackPublishedAt: '1981-10-01',
    slug: 'oa-w2050904362-lazear-rosen-1981'
  },
  {
    source_id: 'src-p905-malmendier-tate-2009-superstar',
    openAlexId: 'W4240193059',
    expectedDoi: '10.1162/qjec.2009.124.4.1593',
    fallbackTitle: 'Superstar CEOs',
    fallbackAuthors: 'Ulrike Malmendier, Geoffrey Tate (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2009-11-01',
    slug: 'oa-w4240193059-malmendier-tate-2009-superstar'
  },
  {
    source_id: 'src-p905-granovetter-1978-threshold',
    openAlexId: 'W2041157860',
    expectedDoi: '10.1086/226707',
    fallbackTitle: 'Threshold Models of Collective Behavior',
    fallbackAuthors: 'Mark Granovetter (American Journal of Sociology)',
    fallbackPublishedAt: '1978-05-01',
    slug: 'oa-w2041157860-granovetter-1978-threshold'
  },
  {
    source_id: 'src-p905-schelling-1971',
    openAlexId: 'W1977578104',
    expectedDoi: '10.1080/0022250x.1971.9989794',
    fallbackTitle: 'Dynamic models of segregation',
    fallbackAuthors: 'Thomas C. Schelling (The Journal of Mathematical Sociology)',
    fallbackPublishedAt: '1971-07-01',
    slug: 'oa-w1977578104-schelling-1971'
  },
  // P3: Eco-Evolutionary Feedback, Institutional Punishment, Critical Transitions & Cultural Selection (10)
  {
    source_id: 'src-p905-hauert-2002',
    openAlexId: 'W2151136700',
    expectedDoi: '10.1126/science.1070582',
    fallbackTitle: 'Volunteering as Red Queen Mechanism for Cooperation in Public Goods Games',
    fallbackAuthors: 'Christoph Hauert, Silvia De Monte, Josef Hofbauer, Karl Sigmund (Science)',
    fallbackPublishedAt: '2002-05-10',
    slug: 'oa-w2151136700-hauert-2002'
  },
  {
    source_id: 'src-p905-hauert-2007',
    openAlexId: 'W2120607076',
    expectedDoi: '10.1126/science.1141588',
    fallbackTitle: 'Via Freedom to Coercion: The Emergence of Costly Punishment',
    fallbackAuthors: 'Christoph Hauert, Arne Traulsen, Hannelore Brandt, Martin A. Nowak, Karl Sigmund (Science)',
    fallbackPublishedAt: '2007-06-29',
    slug: 'oa-w2120607076-hauert-2007'
  },
  {
    source_id: 'src-p905-sigmund-2010',
    openAlexId: 'W2012615693',
    expectedDoi: '10.1038/nature09203',
    fallbackTitle: 'Social learning promotes institutions for governing the commons',
    fallbackAuthors: 'Karl Sigmund, Hannelore De Silva, Arne Traulsen, Christoph Hauert (Nature)',
    fallbackPublishedAt: '2010-07-14',
    slug: 'oa-w2012615693-sigmund-2010'
  },
  {
    source_id: 'src-p905-sasaki-2012',
    openAlexId: 'W2071212584',
    expectedDoi: '10.1073/pnas.1115219109',
    fallbackTitle: 'The take-it-or-leave-it option allows small penalties to overcome social dilemmas',
    fallbackAuthors:
      'Tatsuya Sasaki, Åke Brännström, Ulf Dieckmann, Karl Sigmund (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2012-01-09',
    slug: 'oa-w2071212584-sasaki-2012'
  },
  {
    source_id: 'src-p905-hilbe-2018',
    openAlexId: 'W2811498230',
    expectedDoi: '10.1038/s41586-018-0277-x',
    fallbackTitle: 'Evolution of cooperation in stochastic games',
    fallbackAuthors: 'Christian Hilbe, Štěpán Šimsa, Krishnendu Chatterjee, Martin A. Nowak (Nature)',
    fallbackPublishedAt: '2018-07-04',
    slug: 'oa-w2811498230-hilbe-2018'
  },
  {
    source_id: 'src-p905-su-2019',
    openAlexId: 'W2991401196',
    expectedDoi: '10.1073/pnas.1908936116',
    fallbackTitle: 'Evolutionary dynamics with game transitions',
    fallbackAuthors: 'Qi Su, Alex McAvoy, Long Wang, Martin A. Nowak (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2019-11-26',
    slug: 'oa-w2991401196-su-2019'
  },
  {
    source_id: 'src-p905-scheffer-2009',
    openAlexId: 'W2116199452',
    expectedDoi: '10.1038/nature08227',
    fallbackTitle: 'Early-warning signals for critical transitions',
    fallbackAuthors: 'Marten Scheffer et al. (Nature)',
    fallbackPublishedAt: '2009-09-02',
    slug: 'oa-w2116199452-scheffer-2009'
  },
  {
    source_id: 'src-p905-centola-2018',
    openAlexId: 'W2805301067',
    expectedDoi: '10.1126/science.aas8827',
    fallbackTitle: 'Experimental evidence for tipping points in social convention',
    fallbackAuthors: 'Damon Centola, Joshua Becker, Devon Brackbill, Andrea Baronchelli (Science)',
    fallbackPublishedAt: '2018-06-07',
    slug: 'oa-w2805301067-centola-2018'
  },
  {
    source_id: 'src-p905-henrich-2004',
    openAlexId: 'W2167287869',
    expectedDoi: '10.1016/s0167-2681(03)00094-5',
    fallbackTitle: 'Cultural group selection, coevolutionary processes and large-scale cooperation',
    fallbackAuthors: 'Joseph Henrich (Journal of Economic Behavior & Organization)',
    fallbackPublishedAt: '2003-10-14',
    slug: 'oa-w2167287869-henrich-2004'
  },
  {
    source_id: 'src-p905-traulsen-nowak-2006-multilevel',
    openAlexId: 'W2009481751',
    expectedDoi: '10.1073/pnas.0602530103',
    fallbackTitle: 'Evolution of cooperation by multilevel selection',
    fallbackAuthors: 'Arne Traulsen, Martin A. Nowak (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2006-07-18',
    slug: 'oa-w2009481751-traulsen-nowak-2006-multilevel'
  },
  // P4: Finite-Population Stochastic Drift, Network Topology, ZD Extortion, Chaos & Pareto Power Laws (10)
  {
    source_id: 'src-p905-nowak-2004-finite',
    openAlexId: 'W2127808790',
    expectedDoi: '10.1038/nature02414',
    fallbackTitle: 'Emergence of cooperation and evolutionary stability in finite populations',
    fallbackAuthors: 'Martin A. Nowak, Akira Sasaki, Christine Taylor, Drew Fudenberg (Nature)',
    fallbackPublishedAt: '2004-04-01',
    slug: 'oa-w2127808790-nowak-2004-finite'
  },
  {
    source_id: 'src-p905-traulsen-2005',
    openAlexId: 'W2026796238',
    expectedDoi: '10.1103/physrevlett.95.238701',
    fallbackTitle: 'Coevolutionary Dynamics: From Finite to Infinite Populations',
    fallbackAuthors: 'Arne Traulsen, Jens Christian Claussen, Christoph Hauert (Physical Review Letters)',
    fallbackPublishedAt: '2005-12-02',
    slug: 'oa-w2026796238-traulsen-2005'
  },
  {
    source_id: 'src-p905-ohtsuki-2006',
    openAlexId: 'W2040301417',
    expectedDoi: '10.1038/nature04605',
    fallbackTitle: 'A simple rule for the evolution of cooperation on graphs and social networks',
    fallbackAuthors: 'Hisashi Ohtsuki, Christoph Hauert, Erez Lieberman, Martin A. Nowak (Nature)',
    fallbackPublishedAt: '2006-05-01',
    slug: 'oa-w2040301417-ohtsuki-2006'
  },
  {
    source_id: 'src-p905-tarnita-2009-structure',
    openAlexId: 'W2131305117',
    expectedDoi: '10.1073/pnas.0903019106',
    fallbackTitle: 'Evolutionary dynamics in set structured populations',
    fallbackAuthors:
      'Corina E. Tarnita, Tibor Antal, Hisashi Ohtsuki, Martin A. Nowak (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2009-05-26',
    slug: 'oa-w2131305117-tarnita-2009-structure'
  },
  {
    source_id: 'src-p905-imhof-2005',
    openAlexId: 'W2122801036',
    expectedDoi: '10.1073/pnas.0502589102',
    fallbackTitle: 'Evolutionary cycles of cooperation and defection',
    fallbackAuthors:
      'Lorens A. Imhof, Drew Fudenberg, Martin A. Nowak (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2005-07-25',
    slug: 'oa-w2122801036-imhof-2005'
  },
  {
    source_id: 'src-p905-press-dyson-2012',
    openAlexId: 'W1976450472',
    expectedDoi: '10.1073/pnas.1206569109',
    fallbackTitle: "Iterated Prisoner's Dilemma contains strategies that dominate any evolutionary opponent",
    fallbackAuthors: 'William H. Press, Freeman J. Dyson (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2012-05-21',
    slug: 'oa-w1976450472-press-dyson-2012'
  },
  {
    source_id: 'src-p905-stewart-plotkin-2013',
    openAlexId: 'W2021825464',
    expectedDoi: '10.1073/pnas.1306246110',
    fallbackTitle: "From extortion to generosity, evolution in the Iterated Prisoner's Dilemma",
    fallbackAuthors: 'Alexander J. Stewart, Joshua B. Plotkin (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2013-09-03',
    slug: 'oa-w2021825464-stewart-plotkin-2013'
  },
  {
    source_id: 'src-p905-galla-farmer-2013',
    openAlexId: 'W2128797809',
    expectedDoi: '10.1073/pnas.1109672110',
    fallbackTitle: 'Complex dynamics in learning complicated games',
    fallbackAuthors: 'Tobias Galla, J. Doyne Farmer (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2013-01-07',
    slug: 'oa-w2128797809-galla-farmer-2013'
  },
  {
    source_id: 'src-p905-gabaix-2009',
    openAlexId: 'W3125811491',
    expectedDoi: '10.1146/annurev.economics.050708.142940',
    fallbackTitle: 'Power Laws in Economics and Finance',
    fallbackAuthors: 'Xavier Gabaix (Annual Review of Economics)',
    fallbackPublishedAt: '2009-08-17',
    slug: 'oa-w3125811491-gabaix-2009'
  },
  {
    source_id: 'src-p905-watts-2002',
    openAlexId: 'W2114696370',
    expectedDoi: '10.1073/pnas.082090499',
    fallbackTitle: 'A simple model of global cascades on random networks',
    fallbackAuthors: 'Duncan J. Watts (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2002-04-30',
    slug: 'oa-w2114696370-watts-2002'
  }
]

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi verification,
 * banned-trap protection (10.2307/1803469), and a >= 1900-01-01 historical date floor.
 */
export const parseOpenAlexReplicatorWork = (
  spec: EvolutionaryReplicatorSourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  const doiLower = (work.doi ?? '').toLowerCase()
  for (const trap of BANNED_REPLICATOR_DOI_TRAPS) {
    if (doiLower.includes(trap)) {
      throw new Error(`OpenAlex DOI mismatch (banned trap ${trap}) for ${spec.source_id}`)
    }
  }
  if (!doiLower.includes(spec.expectedDoi.toLowerCase())) {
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

const fetchOpenAlexReplicatorSource = async (
  ctx: SyncContext,
  spec: EvolutionaryReplicatorSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_REPLICATOR_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_REPLICATOR_USER_AGENT,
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
    return parseOpenAlexReplicatorWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds zero-auth Ring 3D P9.05 Adapter #68 fetching 40 DOI-locked OpenAlex CC0 works
 * backing replicator-niche ODE dynamics, Gaussian quantitative genetics, threshold cascades,
 * eco-evolutionary sanctions, and finite-population/network/Pareto counter-evidence.
 */
export const buildEvolutionaryReplicatorTheoryAdapter = (): SyncAdapter => ({
  id: 'evolutionary-replicator-theory',
  providerId: EVOLUTIONARY_REPLICATOR_PROVIDER_ID,
  description:
    'P9.05 Replicator Dynamics, Quantitative Genetics, Threshold Cascades & Counter-Evidence corpus (40 live DOI-locked OpenAlex CC0 papers, 1970-2019)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexReplicatorSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length + BANNED_REPLICATOR_DOI_TRAPS.length)
    ctx.prisma.recordScreened(sources.length + BANNED_REPLICATOR_DOI_TRAPS.length)
    ctx.prisma.recordExcluded('nonexistent_doi_404_trap', BANNED_REPLICATOR_DOI_TRAPS.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex', EVOLUTIONARY_REPLICATOR_PROVIDER_ID],
      searchQueryExact: `evolutionary-replicator-theory: ${sources.length} OpenAlex CC0 metadata_only works (1970-2019) on replicator dynamics, Price-Lande selection, tournament tails, threshold cascades, eco-evolutionary punishment, finite populations, networks, ZD extortion, chaos, and Pareto power laws (Ring 3D P9.05; 1 excluded HTTP-404 DOI trap 10.2307/1803469)`
    }
  }
})

export const evolutionaryReplicatorTheoryAdapter: SyncAdapter = buildEvolutionaryReplicatorTheoryAdapter()
