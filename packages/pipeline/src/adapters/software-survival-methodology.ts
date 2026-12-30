import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import { type CohortSourceSpec, parseOpenAlexHistoryWork } from './software-cohort-desktop.ts'

export const SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID = 'software-survival-methodology-sources'

export type SurvivalMethodologyPillar = 'P1' | 'P2' | 'P3' | 'P4'

export interface SurvivalMethodologyWorkSpec {
  readonly pillar: SurvivalMethodologyPillar
  readonly source_id: string
  readonly openAlexId: string
  readonly url: string
  readonly expectedDoi: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * Four already-canonical OpenAlex URLs excluded from `src-p1009-oa-*`
 * to preserve `dup_urls = 4` exact (prose cross-reference only):
 * - W2112390372 (Bresnahan & Greenstein 1999)
 * - W3125061297 (Farrell & Klemperer 2007)
 * - W2766195476 (Decan et al. 2019)
 * - W3090035558 (Zhou et al. 2020)
 */
export const EXCLUDED_CANONICAL_P1009_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2112390372',
  'https://api.openalex.org/works/W3125061297',
  'https://api.openalex.org/works/W2766195476',
  'https://api.openalex.org/works/W3090035558'
]

/**
 * Five caught DOI traps mechanically banned from `src-p1009-oa-*`:
 * - 10.1007/s10664-019-09686-w (wrong paper: Minku hyperparameter tuning, not Avelino et al.)
 * - 10.2307/4615704 (HTTP 404 on OpenAlex: attempted Aalen & Johansen 1978)
 * - 10.2307/2006592 (HTTP 404 on OpenAlex: attempted Manski 1990)
 * - 10.2307/2118212 (HTTP 404 on OpenAlex: attempted Klepper 1996)
 * - 10.2307/1814809 (HTTP 404 on OpenAlex: attempted Katz & Shapiro 1985)
 */
export const BANNED_P1009_TRAP_DOIS: readonly string[] = [
  '10.1007/s10664-019-09686-w',
  '10.2307/4615704',
  '10.2307/2006592',
  '10.2307/2118212',
  '10.2307/1814809'
]

const HTTP_PROVIDER = 'software-survival-methodology'

/**
 * Forty live-verified DOI-locked OpenAlex CC0-1.0 works (10 each across P1-P4, 1958-2019).
 * Fetched strictly via zero-credit direct `/works/W...` endpoints with `p1009-` cache slugs.
 */
export const SOFTWARE_SURVIVAL_WORKS: readonly SurvivalMethodologyWorkSpec[] = [
  // P1: Core Survival Estimation, Competing Risks & RMST (10)
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-kaplan-meier-1958',
    openAlexId: 'W3041047318',
    url: 'https://api.openalex.org/works/W3041047318',
    expectedDoi: '10.1080/01621459.1958.10501452',
    title: 'Nonparametric Estimation from Incomplete Observations',
    authors_or_org: 'Edward L. Kaplan, Paul Meier',
    fallbackPublishedAt: '1958-06-01',
    slug: 'p1009-oa-w3041047318'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-cox-1972',
    openAlexId: 'W3147894994',
    url: 'https://api.openalex.org/works/W3147894994',
    expectedDoi: '10.1111/j.2517-6161.1972.tb00899.x',
    title: 'Regression Models and Life-Tables',
    authors_or_org: 'David Roxbee Cox',
    fallbackPublishedAt: '1972-01-01',
    slug: 'p1009-oa-w3147894994'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-peto-peto-1972',
    openAlexId: 'W2187668060',
    url: 'https://api.openalex.org/works/W2187668060',
    expectedDoi: '10.2307/2344317',
    title: 'Asymptotically Efficient Rank Invariant Test Procedures',
    authors_or_org: 'Richard Peto, Julian Peto',
    fallbackPublishedAt: '1972-01-01',
    slug: 'p1009-oa-w2187668060'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-nelson-1972',
    openAlexId: 'W4233019352',
    url: 'https://api.openalex.org/works/W4233019352',
    expectedDoi: '10.1080/00401706.1972.10488991',
    title: 'Theory and Applications of Hazard Plotting for Censored Failure Data',
    authors_or_org: 'Wayne B. Nelson',
    fallbackPublishedAt: '1972-11-01',
    slug: 'p1009-oa-w4233019352'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-breslow-1974',
    openAlexId: 'W2171720857',
    url: 'https://api.openalex.org/works/W2171720857',
    expectedDoi: '10.2307/2529620',
    title: 'Covariance Analysis of Censored Survival Data',
    authors_or_org: 'N. E. Breslow',
    fallbackPublishedAt: '1974-03-01',
    slug: 'p1009-oa-w2171720857'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-efron-1977',
    openAlexId: 'W1979816698',
    url: 'https://api.openalex.org/works/W1979816698',
    expectedDoi: '10.1080/01621459.1977.10480613',
    title: "The Efficiency of Cox's Likelihood Function for Censored Data",
    authors_or_org: 'Bradley Efron',
    fallbackPublishedAt: '1977-09-01',
    slug: 'p1009-oa-w1979816698'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-aalen-1978',
    openAlexId: 'W2085107973',
    url: 'https://api.openalex.org/works/W2085107973',
    expectedDoi: '10.1214/aos/1176344247',
    title: 'Nonparametric Inference for a Family of Counting Processes',
    authors_or_org: 'Odd Olai Aalen',
    fallbackPublishedAt: '1978-07-01',
    slug: 'p1009-oa-w2085107973'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-fine-gray-1999',
    openAlexId: 'W2038981426',
    url: 'https://api.openalex.org/works/W2038981426',
    expectedDoi: '10.1080/01621459.1999.10474144',
    title: 'A Proportional Hazards Model for the Subdistribution of a Competing Risk',
    authors_or_org: 'Jason P. Fine, Robert J. Gray',
    fallbackPublishedAt: '1999-06-01',
    slug: 'p1009-oa-w2038981426'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-putter-fiocco-geskus-2007',
    openAlexId: 'W2057847137',
    url: 'https://api.openalex.org/works/W2057847137',
    expectedDoi: '10.1002/sim.2712',
    title: 'Tutorial in biostatistics: competing risks and multi-state models',
    authors_or_org: 'Hein Putter, Marta F. Fiocco, Ronald Bertus Geskus',
    fallbackPublishedAt: '2006-10-10',
    slug: 'p1009-oa-w2057847137'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1009-oa-royston-parmar-2013',
    openAlexId: 'W2072013249',
    url: 'https://api.openalex.org/works/W2072013249',
    expectedDoi: '10.1186/1471-2288-13-152',
    title: 'Restricted mean survival time: an alternative to the hazard ratio',
    authors_or_org: 'Patrick J Royston, Mahesh Parmar',
    fallbackPublishedAt: '2013-12-07',
    slug: 'p1009-oa-w2072013249'
  },
  // P2: Immortal-Time Bias, Left Truncation, Selection & Partial Identification Bounds (10)
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-mantel-byar-1974',
    openAlexId: 'W2003664440',
    url: 'https://api.openalex.org/works/W2003664440',
    expectedDoi: '10.1080/01621459.1974.10480131',
    title: 'Evaluation of Response-Time Data Involving Transient States',
    authors_or_org: 'Nathan Mantel, David P. Byar',
    fallbackPublishedAt: '1974-03-01',
    slug: 'p1009-oa-w2003664440'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-turnbull-1976',
    openAlexId: 'W2121493622',
    url: 'https://api.openalex.org/works/W2121493622',
    expectedDoi: '10.1111/j.2517-6161.1976.tb01597.x',
    title: 'The Empirical Distribution Function with Arbitrarily Grouped, Censored and Truncated Data',
    authors_or_org: 'Bruce W. Turnbull',
    fallbackPublishedAt: '1976-07-01',
    slug: 'p1009-oa-w2121493622'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-heckman-1979',
    openAlexId: 'W2139122730',
    url: 'https://api.openalex.org/works/W2139122730',
    expectedDoi: '10.2307/1912352',
    title: 'Sample Selection Bias as a Specification Error',
    authors_or_org: 'James J. Heckman',
    fallbackPublishedAt: '1979-01-01',
    slug: 'p1009-oa-w2139122730'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-brookmeyer-crowley-1982',
    openAlexId: 'W2330814896',
    url: 'https://api.openalex.org/works/W2330814896',
    expectedDoi: '10.2307/2530286',
    title: 'A Confidence Interval for the Median Survival Time',
    authors_or_org: 'Ron Brookmeyer, John J. Crowley',
    fallbackPublishedAt: '1982-03-01',
    slug: 'p1009-oa-w2330814896'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-anderson-cain-gelber-1983',
    openAlexId: 'W4239330499',
    url: 'https://api.openalex.org/works/W4239330499',
    expectedDoi: '10.1200/jco.1983.1.11.710',
    title: 'Analysis of survival by tumor response',
    authors_or_org: 'J R Anderson, Kevin C. Cain, Richard D. Gelber',
    fallbackPublishedAt: '1983-11-01',
    slug: 'p1009-oa-w4239330499'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-simon-makuch-1984',
    openAlexId: 'W2110608811',
    url: 'https://api.openalex.org/works/W2110608811',
    expectedDoi: '10.1002/sim.4780030106',
    title: 'A non-parametric graphical representation of survival and occurrence of an event',
    authors_or_org: 'Richard M Simon, Robert W. Makuch',
    fallbackPublishedAt: '1984-01-01',
    slug: 'p1009-oa-w2110608811'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-woodroofe-1985',
    openAlexId: 'W2017906473',
    url: 'https://api.openalex.org/works/W2017906473',
    expectedDoi: '10.1214/aos/1176346584',
    title: 'Estimating a Distribution Function with Truncated Data',
    authors_or_org: 'Michael B. Woodroofe',
    fallbackPublishedAt: '1985-03-01',
    slug: 'p1009-oa-w2017906473'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-grambsch-therneau-1994',
    openAlexId: 'W1966714873',
    url: 'https://api.openalex.org/works/W1966714873',
    expectedDoi: '10.1093/biomet/81.3.515',
    title: 'Proportional hazards tests and diagnostics based on weighted residuals',
    authors_or_org: 'Patricia M. Grambsch, Terry M. Therneau',
    fallbackPublishedAt: '1994-08-01',
    slug: 'p1009-oa-w1966714873'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-manski-1997',
    openAlexId: 'W1967638208',
    url: 'https://api.openalex.org/works/W1967638208',
    expectedDoi: '10.2307/2171738',
    title: 'Monotone Treatment Response',
    authors_or_org: 'Charles F. Manski',
    fallbackPublishedAt: '1997-11-01',
    slug: 'p1009-oa-w1967638208'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1009-oa-suissa-2008',
    openAlexId: 'W2111714917',
    url: 'https://api.openalex.org/works/W2111714917',
    expectedDoi: '10.1093/aje/kwm324',
    title: 'Immortal Time Bias in Pharmacoepidemiology',
    authors_or_org: 'Samy Suissa',
    fallbackPublishedAt: '2008-01-07',
    slug: 'p1009-oa-w2111714917'
  },
  // P3: Industry Shakeouts, Firm Entry/Exit Dynamics & Liability of Newness (10)
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-gort-klepper-1982',
    openAlexId: 'W2006484379',
    url: 'https://api.openalex.org/works/W2006484379',
    expectedDoi: '10.2307/2232554',
    title: 'Time Paths in the Diffusion of Product Innovations',
    authors_or_org: 'Michael Gort, Steven Klepper',
    fallbackPublishedAt: '1982-09-01',
    slug: 'p1009-oa-w2006484379'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-jovanovic-1982',
    openAlexId: 'W2013915050',
    url: 'https://api.openalex.org/works/W2013915050',
    expectedDoi: '10.2307/1912606',
    title: 'Selection and the Evolution of Industry',
    authors_or_org: 'Boyan Jovanovic',
    fallbackPublishedAt: '1982-05-01',
    slug: 'p1009-oa-w2013915050'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-freeman-carroll-hannan-1983',
    openAlexId: 'W2045194912',
    url: 'https://api.openalex.org/works/W2045194912',
    expectedDoi: '10.2307/2094928',
    title: 'The Liability of Newness: Age Dependence in Organizational Death Rates',
    authors_or_org: 'John Freeman, Glenn Robert Carroll, Michael T. Hannan',
    fallbackPublishedAt: '1983-10-01',
    slug: 'p1009-oa-w2045194912'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-dunne-roberts-samuelson-1988',
    openAlexId: 'W1998891651',
    url: 'https://api.openalex.org/works/W1998891651',
    expectedDoi: '10.2307/2555454',
    title: 'Patterns of Firm Entry and Exit in U.S. Manufacturing Industries',
    authors_or_org: 'Timothy Dunne, Mark J. Roberts, Larry Samuelson',
    fallbackPublishedAt: '1988-01-01',
    slug: 'p1009-oa-w1998891651'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-klepper-graddy-1990',
    openAlexId: 'W2008371481',
    url: 'https://api.openalex.org/works/W2008371481',
    expectedDoi: '10.2307/2555491',
    title: 'The Evolution of New Industries and the Determinants of Market Structure',
    authors_or_org: 'Steven Klepper, Elizabeth A. Graddy',
    fallbackPublishedAt: '1990-01-01',
    slug: 'p1009-oa-w2008371481'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-hopenhayn-1992',
    openAlexId: 'W2017299421',
    url: 'https://api.openalex.org/works/W2017299421',
    expectedDoi: '10.2307/2951541',
    title: 'Entry, Exit, and Firm Dynamics in Long Run Equilibrium',
    authors_or_org: 'Hugo A. Hopenhayn',
    fallbackPublishedAt: '1992-09-01',
    slug: 'p1009-oa-w2017299421'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-suarez-utterback-1995',
    openAlexId: 'W3121972476',
    url: 'https://api.openalex.org/works/W3121972476',
    expectedDoi: '10.1002/smj.4250160602',
    title: 'Dominant designs and the survival of firms',
    authors_or_org: 'Fernando F. Suárez, James M. Utterback',
    fallbackPublishedAt: '1995-01-01',
    slug: 'p1009-oa-w3121972476'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-agarwal-gort-1996',
    openAlexId: 'W2035638978',
    url: 'https://api.openalex.org/works/W2035638978',
    expectedDoi: '10.2307/2109796',
    title: 'The Evolution of Markets and Entry, Exit and Survival of Firms',
    authors_or_org: 'Rajshree Agarwal, Michael Gort',
    fallbackPublishedAt: '1996-08-01',
    slug: 'p1009-oa-w2035638978'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-christensen-suarez-utterback-1998',
    openAlexId: 'W2162063374',
    url: 'https://api.openalex.org/works/W2162063374',
    expectedDoi: '10.1287/mnsc.44.12.s207',
    title: 'Strategies for Survival in Fast-Changing Industries',
    authors_or_org: 'Clayton M. Christensen, Fernando F. Suárez, James M. Utterback',
    fallbackPublishedAt: '1998-12-01',
    slug: 'p1009-oa-w2162063374'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1009-oa-klepper-2002',
    openAlexId: 'W2006833526',
    url: 'https://api.openalex.org/works/W2006833526',
    expectedDoi: '10.2307/2696374',
    title: 'Firm Survival and the Evolution of Oligopoly',
    authors_or_org: 'Steven Klepper',
    fallbackPublishedAt: '2002-01-01',
    slug: 'p1009-oa-w2006833526'
  },
  // P4: Software Platforms, Services Transition & Open-Source Longevity/Abandonment (10)
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-greenstein-1993',
    openAlexId: 'W2073039539',
    url: 'https://api.openalex.org/works/W2073039539',
    expectedDoi: '10.2307/2555951',
    title: 'Did Installed Base Give an Incumbent Any (Measurable) Advantages in Federal Computer Procurement?',
    authors_or_org: 'Shane M. Greenstein',
    fallbackPublishedAt: '1993-01-01',
    slug: 'p1009-oa-w2073039539'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-comino-manenti-parisi-2007',
    openAlexId: 'W1968900889',
    url: 'https://api.openalex.org/works/W1968900889',
    expectedDoi: '10.1016/j.respol.2007.08.003',
    title: 'From planning to mature: On the success of open source projects',
    authors_or_org: 'Stefano Comino, Fabio M. Manenti, Maria Laura Parisi',
    fallbackPublishedAt: '2007-11-19',
    slug: 'p1009-oa-w1968900889'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-boudreau-2012',
    openAlexId: 'W3125833157',
    url: 'https://api.openalex.org/works/W3125833157',
    expectedDoi: '10.1287/orsc.1110.0678',
    title: 'Let a Thousand Flowers Bloom? An Early Look at Large Numbers of Software App Developers',
    authors_or_org: 'Kevin J. Boudreau',
    fallbackPublishedAt: '2011-09-28',
    slug: 'p1009-oa-w3125833157'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-ceccagnoli-2012',
    openAlexId: 'W3124204492',
    url: 'https://api.openalex.org/works/W3124204492',
    expectedDoi: '10.2307/41410417',
    title: 'Cocreation of Value in a Platform Ecosystem: The Case of Enterprise Software',
    authors_or_org: 'Marco Ceccagnoli, Chris Forman, Peng Huang',
    fallbackPublishedAt: '2012-03-01',
    slug: 'p1009-oa-w3124204492'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-cusumano-kahl-suarez-2014',
    openAlexId: 'W2110767697',
    url: 'https://api.openalex.org/works/W2110767697',
    expectedDoi: '10.1002/smj.2235',
    title: 'Services, industry evolution, and the competitive strategies of product firms',
    authors_or_org: 'Michael A. Cusumano, Steven J. Kahl, Fernando F. Suárez',
    fallbackPublishedAt: '2014-03-03',
    slug: 'p1009-oa-w2110767697'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-tiwana-2015',
    openAlexId: 'W1993005225',
    url: 'https://api.openalex.org/works/W1993005225',
    expectedDoi: '10.1287/isre.2015.0573',
    title: 'Evolutionary Competition in Platform Ecosystems',
    authors_or_org: 'Amrit Tiwana',
    fallbackPublishedAt: '2015-04-24',
    slug: 'p1009-oa-w1993005225'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-coelho-valente-2017',
    openAlexId: 'W2735173242',
    url: 'https://api.openalex.org/works/W2735173242',
    expectedDoi: '10.1145/3106237.3106246',
    title: 'Why modern open source projects fail',
    authors_or_org: 'Jailton Junior de Sousa Coelho, Marco Tulio Valente',
    fallbackPublishedAt: '2017-08-21',
    slug: 'p1009-oa-w2735173242'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-valiev-vasilescu-herbsleb-2018',
    openAlexId: 'W2899036005',
    url: 'https://api.openalex.org/works/W2899036005',
    expectedDoi: '10.1145/3236024.3236062',
    title: 'Ecosystem-level determinants of sustained activity in open-source projects (PyPI)',
    authors_or_org: 'Marat Valiev, Bogdan Vasilescu, James D. Herbsleb',
    fallbackPublishedAt: '2018-10-26',
    slug: 'p1009-oa-w2899036005'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-zhu-liu-2018',
    openAlexId: 'W3021774595',
    url: 'https://api.openalex.org/works/W3021774595',
    expectedDoi: '10.1002/smj.2932',
    title: 'Competing with complementors: An empirical look at Amazon.com',
    authors_or_org: 'Feng Zhu, Qihong Liu',
    fallbackPublishedAt: '2018-08-28',
    slug: 'p1009-oa-w3021774595'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1009-oa-avelino-2019-abandonment',
    openAlexId: 'W2981180236',
    url: 'https://api.openalex.org/works/W2981180236',
    expectedDoi: '10.1109/esem.2019.8870181',
    title: 'On the abandonment and survival of open source projects',
    authors_or_org: 'Guilherme Amaral Avelino, Eleni Constantinou, Marco Túlio Valente',
    fallbackPublishedAt: '2019-09-01',
    slug: 'p1009-oa-w2981180236'
  }
]

const toCohortOpenAlexSpec = (spec: SurvivalMethodologyWorkSpec): CohortSourceSpec => ({
  source_id: spec.source_id,
  group: 'openalex',
  source_kind: 'paper',
  url: spec.url,
  license_spdx: 'CC0-1.0',
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  fallbackPublishedAt: spec.fallbackPublishedAt,
  slug: spec.slug,
  extension: 'json',
  httpProviderId: HTTP_PROVIDER,
  expectedDoi: spec.expectedDoi
})

const fetchOpenAlexWorkStrict = async (ctx: SyncContext, spec: SurvivalMethodologyWorkSpec) => {
  try {
    const res = await ctx.http.fetch({
      providerId: HTTP_PROVIDER,
      url: spec.url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': WIKIMEDIA_USER_AGENT,
        Accept: 'application/json'
      },
      timeoutMs: 35_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      throw new Error(`HTTP ${res.status} for ${spec.source_id} (${spec.url})`)
    }
    return res
  } catch (err) {
    if (err instanceof HttpFetchError || err instanceof CacheMissError) {
      throw new Error(`Required fetch failed for ${spec.source_id} (${spec.url}): ${err.message}`)
    }
    throw err
  }
}

/**
 * Builds zero-auth Adapter #79 (`software-survival-methodology`, Ring 2C — Paper X, P10.09).
 * Emits 40 isolated HTTP 200 DOI-locked `src-p1009-oa-*` OpenAlex CC0-1.0 `metadata_only` sources
 * (10 each across P1-P4, 1958-2019), reusing `parseOpenAlexHistoryWork` (`HISTORICAL_DATE_FLOOR = '1900-01-01'`).
 */
export const buildSoftwareSurvivalMethodologyAdapter = (): SyncAdapter => ({
  id: 'software-survival-methodology',
  providerId: SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID,
  description:
    'Ring 2C P10.09 75-year software survival, competing-risks & ownership-regime methodology: 40 DOI-locked src-p1009-oa-* OpenAlex CC0-1.0 metadata_only works (1958-2019).',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0

    for (const spec of SOFTWARE_SURVIVAL_WORKS) {
      const res = await fetchOpenAlexWorkStrict(ctx, spec)
      const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
      openAlexCiteSum += src.citation_count ?? 0
      sources.push(src)
    }

    ctx.prisma.recordIdentified(49)
    ctx.prisma.recordDeduplicated(4)
    ctx.prisma.recordScreened(45)
    ctx.prisma.recordExcluded('wrong_paper_doi_trap', 1)
    ctx.prisma.recordExcluded('nonexistent_jstor_doi_404', 4)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex'],
      searchQueryExact: `software-survival-methodology: ${sources.length} unique DOI-locked OpenAlex CC0-1.0 src-p1009-oa-* works (1958-2019, cites=${openAlexCiteSum}, 4 canonical overlaps excluded, 1 wrong-paper DOI + 4 HTTP-404 JSTOR DOIs banned; companyfacts reserved for P11.01)`
    }
  }
})

export const softwareSurvivalMethodologyAdapter: SyncAdapter = buildSoftwareSurvivalMethodologyAdapter()
