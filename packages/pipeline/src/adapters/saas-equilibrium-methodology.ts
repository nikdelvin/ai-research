import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import { type CohortSourceSpec, parseOpenAlexHistoryWork } from './software-cohort-desktop.ts'

export const SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID = 'saas-equilibrium-methodology-sources'

export type SaasEquilibriumPillar = 'P1' | 'P2' | 'P3' | 'P4'

export interface SaasEquilibriumWorkSpec {
  readonly pillar: SaasEquilibriumPillar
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
 * Fifteen already-canonical OpenAlex URLs excluded from `src-p1108-oa-*`
 * to preserve `dup_urls = 4` exact (prose cross-reference only):
 * - W2033912020 (Bresnahan & Trajtenberg 1995)
 * - W3122377642 (Sundararajan 2004)
 * - W2169544344 (Armstrong 2006)
 * - W4252733663 (Eisenmann, Parker & Van Alstyne 2011)
 * - W3123695987 (Niculescu & Wu 2014)
 * - W4252846263 (Goldfarb & Tucker 2019)
 * - W1821977771 (Autor 2015)
 * - W2155379226 (Karabarbounis & Neiman 2014)
 * - W2151169308 (Brynjolfsson & Hitt 2000)
 * - W1975680228 (Choudhary 2007)
 * - W3122946301 (Bakos & Brynjolfsson 1999)
 * - W2017732813 (Klemperer 1995)
 * - W2154047954 (Farrell & Shapiro 1988)
 * - W2099749780 (Varian 2000)
 * - W2109390866 (Klemperer 1987)
 */
export const EXCLUDED_CANONICAL_P1108_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2033912020',
  'https://api.openalex.org/works/W3122377642',
  'https://api.openalex.org/works/W2169544344',
  'https://api.openalex.org/works/W4252733663',
  'https://api.openalex.org/works/W3123695987',
  'https://api.openalex.org/works/W4252846263',
  'https://api.openalex.org/works/W1821977771',
  'https://api.openalex.org/works/W2155379226',
  'https://api.openalex.org/works/W2151169308',
  'https://api.openalex.org/works/W1975680228',
  'https://api.openalex.org/works/W3122946301',
  'https://api.openalex.org/works/W2017732813',
  'https://api.openalex.org/works/W2154047954',
  'https://api.openalex.org/works/W2099749780',
  'https://api.openalex.org/works/W2109390866'
]

/**
 * Twelve caught DOI traps mechanically banned from `src-p1108-oa-*`:
 * - 5 wrong-paper DOIs (Management Insights, Duclos tax reforms, Miltenburg U-lines, wrong Jones 2005 DOI on W2100850991, Imbens ATE review)
 * - 7 HTTP-404 DOIs on OpenAlex
 */
export const BANNED_P1108_TRAP_DOIS: readonly string[] = [
  '10.1287/mnsc.1070.0724',
  '10.1111/j.1468-2354.2008.00520.x',
  '10.1016/s0377-2217(97)00169-0',
  '10.1162/0033553053970151',
  '10.1162/003465304323023651',
  '10.2307/2937781',
  '10.2307/1812111',
  '10.2307/1804098',
  '10.1111/j.1756-2171.2012.00171.x',
  '10.1257/aer.20130041',
  '10.7916/d8-g63w-2c68',
  '10.1111/j.1756-2171.2012.00172.x'
]

const HTTP_PROVIDER = 'saas-equilibrium-methodology'

/**
 * Forty live-verified DOI-locked OpenAlex CC0-1.0 works (10 each across P1-P4, 1904-2023).
 * Fetched strictly via zero-credit direct `/works/W...` endpoints with `p1108-` cache slugs.
 */
export const SAAS_EQUILIBRIUM_WORKS: readonly SaasEquilibriumWorkSpec[] = [
  // P1: Nonparametric Rank Tests, Clustered SEs & Difference-in-Differences (10)
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-wilcoxon-1945',
    openAlexId: 'W4252684946',
    url: 'https://api.openalex.org/works/W4252684946',
    expectedDoi: '10.2307/3001968',
    title: 'Individual Comparisons by Ranking Methods',
    authors_or_org: 'Frank Wilcoxon',
    fallbackPublishedAt: '1945-12-01',
    slug: 'p1108-oa-w4252684946'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-mann-whitney-1947',
    openAlexId: 'W1972978214',
    url: 'https://api.openalex.org/works/W1972978214',
    expectedDoi: '10.1214/aoms/1177730491',
    title: 'On a Test of Whether one of Two Random Variables is Stochastically Larger than the Other',
    authors_or_org: 'Henry B. Mann, Douglas R. Whitney',
    fallbackPublishedAt: '1947-03-01',
    slug: 'p1108-oa-w1972978214'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-white-1980',
    openAlexId: 'W2108818539',
    url: 'https://api.openalex.org/works/W2108818539',
    expectedDoi: '10.2307/1912934',
    title: 'A Heteroskedasticity-Consistent Covariance Matrix Estimator and a Direct Test for Heteroskedasticity',
    authors_or_org: 'Halbert White',
    fallbackPublishedAt: '1980-05-01',
    slug: 'p1108-oa-w2108818539'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-arellano-1987',
    openAlexId: 'W2118859991',
    url: 'https://api.openalex.org/works/W2118859991',
    expectedDoi: '10.1111/j.1468-0084.1987.mp49004006.x',
    title: 'Computing Robust Standard Errors for Within-Groups Estimators',
    authors_or_org: 'Manuel Arellano',
    fallbackPublishedAt: '1987-11-01',
    slug: 'p1108-oa-w2118859991'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-bertrand-duflo-mullainathan-2004',
    openAlexId: 'W2096684396',
    url: 'https://api.openalex.org/works/W2096684396',
    expectedDoi: '10.1162/003355304772839588',
    title: 'How Much Should We Trust Differences-In-Differences Estimates?',
    authors_or_org: 'Marianne Bertrand, Esther Duflo, Sendhil Mullainathan',
    fallbackPublishedAt: '2004-02-01',
    slug: 'p1108-oa-w2096684396'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-cameron-gelbach-miller-2008',
    openAlexId: 'W3122178585',
    url: 'https://api.openalex.org/works/W3122178585',
    expectedDoi: '10.1162/rest.90.3.414',
    title: 'Bootstrap-Based Improvements for Inference with Clustered Errors',
    authors_or_org: 'A. Colin Cameron, Jonah B. Gelbach, Douglas L. Miller',
    fallbackPublishedAt: '2008-07-22',
    slug: 'p1108-oa-w3122178585'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-petersen-2009',
    openAlexId: 'W3125688476',
    url: 'https://api.openalex.org/works/W3125688476',
    expectedDoi: '10.1093/rfs/hhn053',
    title: 'Estimating Standard Errors in Finance Panel Data Sets: Comparing Approaches',
    authors_or_org: 'Mitchell A. Petersen',
    fallbackPublishedAt: '2008-06-03',
    slug: 'p1108-oa-w3125688476'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-cameron-miller-2015',
    openAlexId: 'W2118836230',
    url: 'https://api.openalex.org/works/W2118836230',
    expectedDoi: '10.3368/jhr.50.2.317',
    title: "A Practitioner's Guide to Cluster-Robust Inference",
    authors_or_org: 'A. Colin Cameron, Douglas L. Miller',
    fallbackPublishedAt: '2015-04-28',
    slug: 'p1108-oa-w2118836230'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-callaway-santanna-2021',
    openAlexId: 'W3113269512',
    url: 'https://api.openalex.org/works/W3113269512',
    expectedDoi: '10.1016/j.jeconom.2020.12.001',
    title: 'Difference-in-Differences with Multiple Time Periods',
    authors_or_org: 'Brantly Callaway, Pedro H. C. SantAnna',
    fallbackPublishedAt: '2020-12-17',
    slug: 'p1108-oa-w3113269512'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1108-oa-roth-santanna-2023',
    openAlexId: 'W4367396771',
    url: 'https://api.openalex.org/works/W4367396771',
    expectedDoi: '10.1016/j.jeconom.2023.03.008',
    title: "What's Trending in Difference-in-Differences? A Synthesis of the Recent Econometrics Literature",
    authors_or_org: 'Jonathan Roth, Pedro H. C. SantAnna, Alyssa M. Bilinski',
    fallbackPublishedAt: '2023-04-29',
    slug: 'p1108-oa-w4367396771'
  },
  // P2: CES Substitution Elasticity, Baumol Cost Disease & Directed Technical Change (10)
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-arrow-chenery-minhas-solow-1961',
    openAlexId: 'W2072312726',
    url: 'https://api.openalex.org/works/W2072312726',
    expectedDoi: '10.2307/1927286',
    title: 'Capital-Labor Substitution and Economic Efficiency',
    authors_or_org: 'Kenneth Joseph Arrow, Hollis Burnley Chenery, B. S. Minhas',
    fallbackPublishedAt: '1961-08-01',
    slug: 'p1108-oa-w2072312726'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-kremer-1993',
    openAlexId: 'W2003214452',
    url: 'https://api.openalex.org/works/W2003214452',
    expectedDoi: '10.2307/2118400',
    title: 'The O-Ring Theory of Economic Development',
    authors_or_org: 'Michael R. Kremer',
    fallbackPublishedAt: '1993-08-01',
    slug: 'p1108-oa-w2003214452'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-acemoglu-2002',
    openAlexId: 'W1989393566',
    url: 'https://api.openalex.org/works/W1989393566',
    expectedDoi: '10.1111/1467-937x.00226',
    title: 'Directed Technical Change',
    authors_or_org: 'Daron Acemoglu',
    fallbackPublishedAt: '2002-10-01',
    slug: 'p1108-oa-w1989393566'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-autor-levy-murnane-2003',
    openAlexId: 'W2892380133',
    url: 'https://api.openalex.org/works/W2892380133',
    expectedDoi: '10.1162/003355303322552801',
    title: 'The Skill Content of Recent Technological Change: An Empirical Exploration',
    authors_or_org: 'David H. Autor, Frank S. Levy, Richard J. Murnane',
    fallbackPublishedAt: '2003-11-01',
    slug: 'p1108-oa-w2892380133'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-klump-mcadam-willman-2007',
    openAlexId: 'W2009692480',
    url: 'https://api.openalex.org/works/W2009692480',
    expectedDoi: '10.1162/rest.89.1.183',
    title: 'Factor Substitution and Factor-Augmenting Technical Progress in the United States',
    authors_or_org: 'Rainer Klump, Peter McAdam, Alpo Willman',
    fallbackPublishedAt: '2007-02-01',
    slug: 'p1108-oa-w2009692480'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-chirinko-2008',
    openAlexId: 'W2150617721',
    url: 'https://api.openalex.org/works/W2150617721',
    expectedDoi: '10.1016/j.jmacro.2007.10.010',
    title: 'sigma: The Long and Short of It',
    authors_or_org: 'Robert S. Chirinko',
    fallbackPublishedAt: '2007-11-26',
    slug: 'p1108-oa-w2150617721'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-nordhaus-2008',
    openAlexId: 'W1587976660',
    url: 'https://api.openalex.org/works/W1587976660',
    expectedDoi: '10.2202/1935-1690.1382',
    title: "Baumol's Diseases: A Macroeconomic Perspective",
    authors_or_org: 'William D. Nordhaus',
    fallbackPublishedAt: '2008-02-27',
    slug: 'p1108-oa-w1587976660'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-leon-ledesma-mcadam-willman-2010',
    openAlexId: 'W2165393354',
    url: 'https://api.openalex.org/works/W2165393354',
    expectedDoi: '10.1257/aer.100.4.1330',
    title: 'Identifying the Elasticity of Substitution with Biased Technical Change',
    authors_or_org: 'Miguel A. Leon-Ledesma, Peter McAdam, Alpo Willman',
    fallbackPublishedAt: '2010-09-01',
    slug: 'p1108-oa-w2165393354'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-acemoglu-restrepo-2018',
    openAlexId: 'W3125498346',
    url: 'https://api.openalex.org/works/W3125498346',
    expectedDoi: '10.1257/aer.20160696',
    title: 'The Race Between Machine and Man: Implications of Technology for Growth, Factor Shares and Employment',
    authors_or_org: 'Daron Acemoglu, Pascual Restrepo',
    fallbackPublishedAt: '2018-06-01',
    slug: 'p1108-oa-w3125498346'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1108-oa-oberfield-raval-2021',
    openAlexId: 'W3124305450',
    url: 'https://api.openalex.org/works/W3124305450',
    expectedDoi: '10.3982/ecta12807',
    title: 'Micro Data and Macro Technology',
    authors_or_org: 'Ezra Oberfield, Devesh R. Raval',
    fallbackPublishedAt: '2021-01-01',
    slug: 'p1108-oa-w3124305450'
  },
  // P3: Free Entry, Monopolistic Competition, Attention Congestion & Platform Pricing (10)
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-hotelling-1929',
    openAlexId: 'W4240491954',
    url: 'https://api.openalex.org/works/W4240491954',
    expectedDoi: '10.2307/2224214',
    title: 'Stability in Competition',
    authors_or_org: 'Harold Hotelling',
    fallbackPublishedAt: '1929-03-01',
    slug: 'p1108-oa-w4240491954'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-spence-1976',
    openAlexId: 'W2149622048',
    url: 'https://api.openalex.org/works/W2149622048',
    expectedDoi: '10.2307/2297319',
    title: 'Product Selection, Fixed Costs, and Monopolistic Competition',
    authors_or_org: 'Michael Spence',
    fallbackPublishedAt: '1976-06-01',
    slug: 'p1108-oa-w2149622048'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-salop-1979',
    openAlexId: 'W207308276',
    url: 'https://api.openalex.org/works/W207308276',
    expectedDoi: '10.2307/3003323',
    title: 'Monopolistic Competition with Outside Goods',
    authors_or_org: 'Steven C. Salop',
    fallbackPublishedAt: '1979-01-01',
    slug: 'p1108-oa-w207308276'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-mankiw-whinston-1986',
    openAlexId: 'W1974876572',
    url: 'https://api.openalex.org/works/W1974876572',
    expectedDoi: '10.2307/2555627',
    title: 'Free Entry and Social Inefficiency',
    authors_or_org: 'N. Gregory Mankiw, Michael D. Whinston',
    fallbackPublishedAt: '1986-01-01',
    slug: 'p1108-oa-w1974876572'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-ellison-2005',
    openAlexId: 'W2100850991',
    url: 'https://api.openalex.org/works/W2100850991',
    expectedDoi: '10.1093/qje/120.2.585',
    title: 'A Model of Add-On Pricing',
    authors_or_org: 'Glenn Ellison',
    fallbackPublishedAt: '2005-05-01',
    slug: 'p1108-oa-w2100850991'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-varian-2007',
    openAlexId: 'W4231144620',
    url: 'https://api.openalex.org/works/W4231144620',
    expectedDoi: '10.1016/j.ijindorg.2006.10.002',
    title: 'Position Auctions',
    authors_or_org: 'Hal R. Varian',
    fallbackPublishedAt: '2006-11-17',
    slug: 'p1108-oa-w4231144620'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-edelman-ostrovsky-schwarz-2007',
    openAlexId: 'W3122305203',
    url: 'https://api.openalex.org/works/W3122305203',
    expectedDoi: '10.1257/000282807780323523',
    title: 'Internet Advertising and the Generalized Second-Price Auction',
    authors_or_org: 'Benjamin L. Edelman, Michael Ostrovsky, Michael H. Schwarz',
    fallbackPublishedAt: '2007-02-01',
    slug: 'p1108-oa-w3122305203'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-falkinger-2008',
    openAlexId: 'W2003333762',
    url: 'https://api.openalex.org/works/W2003333762',
    expectedDoi: '10.1111/j.1468-0297.2008.02182.x',
    title: 'Limited Attention as a Scarce Resource in Information-Rich Economies',
    authors_or_org: 'Josef Falkinger',
    fallbackPublishedAt: '2008-09-20',
    slug: 'p1108-oa-w2003333762'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-ellison-ellison-2009',
    openAlexId: 'W2892331156',
    url: 'https://api.openalex.org/works/W2892331156',
    expectedDoi: '10.3982/ecta5708',
    title: 'Search, Obfuscation, and Price Elasticities on the Internet',
    authors_or_org: 'Glenn Ellison, Sara Fisher Ellison',
    fallbackPublishedAt: '2009-01-01',
    slug: 'p1108-oa-w2892331156'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1108-oa-weyl-2010',
    openAlexId: 'W2116471306',
    url: 'https://api.openalex.org/works/W2116471306',
    expectedDoi: '10.1257/aer.100.4.1642',
    title: 'A Price Theory of Multi-Sided Platforms',
    authors_or_org: 'Eric Glen Weyl',
    fallbackPublishedAt: '2010-09-01',
    slug: 'p1108-oa-w2116471306'
  },
  // P4: MCDA, SMAA Weight Sensitivity, Pareto Frontiers & Rank Correlation (10)
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-spearman-1904',
    openAlexId: 'W2078483536',
    url: 'https://api.openalex.org/works/W2078483536',
    expectedDoi: '10.2307/1412159',
    title: 'The Proof and Measurement of Association between Two Things',
    authors_or_org: 'Charles Edward Spearman',
    fallbackPublishedAt: '1904-01-01',
    slug: 'p1108-oa-w2078483536'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-kendall-1938',
    openAlexId: 'W1985514943',
    url: 'https://api.openalex.org/works/W1985514943',
    expectedDoi: '10.1093/biomet/30.1-2.81',
    title: 'A New Measure of Rank Correlation',
    authors_or_org: 'Maurice G. Kendall',
    fallbackPublishedAt: '1938-06-01',
    slug: 'p1108-oa-w1985514943'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-saaty-1977',
    openAlexId: 'W2020407132',
    url: 'https://api.openalex.org/works/W2020407132',
    expectedDoi: '10.1016/0022-2496(77)90033-5',
    title: 'A Scaling Method for Priorities in Hierarchical Structures',
    authors_or_org: 'Thomas L. Saaty',
    fallbackPublishedAt: '1977-06-01',
    slug: 'p1108-oa-w2020407132'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-brans-vincke-1985',
    openAlexId: 'W1748537427',
    url: 'https://api.openalex.org/works/W1748537427',
    expectedDoi: '10.1287/mnsc.31.6.647',
    title: 'Note: A Preference Ranking Organisation Method',
    authors_or_org: 'Jean Pierre Brans, Philippe Vincke',
    fallbackPublishedAt: '1985-06-01',
    slug: 'p1108-oa-w1748537427'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-young-1988',
    openAlexId: 'W2140897975',
    url: 'https://api.openalex.org/works/W2140897975',
    expectedDoi: '10.2307/1961757',
    title: "Condorcet's Theory of Voting",
    authors_or_org: 'H. Patrick Young',
    fallbackPublishedAt: '1988-12-01',
    slug: 'p1108-oa-w2140897975'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-barron-barrett-1996',
    openAlexId: 'W2013727301',
    url: 'https://api.openalex.org/works/W2013727301',
    expectedDoi: '10.1287/mnsc.42.11.1515',
    title: 'Decision Quality Using Ranked Attribute Weights',
    authors_or_org: 'F. Hutton Barron, Bruce E. Barrett',
    fallbackPublishedAt: '1996-11-01',
    slug: 'p1108-oa-w2013727301'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-triantaphyllou-sanchez-1997',
    openAlexId: 'W2036962258',
    url: 'https://api.openalex.org/works/W2036962258',
    expectedDoi: '10.1111/j.1540-5915.1997.tb01306.x',
    title: 'A Sensitivity Analysis Approach for Some Deterministic Multi-Criteria Decision-Making Methods',
    authors_or_org: 'Evangelos Triantaphyllou, Alfonso Sanchez',
    fallbackPublishedAt: '1997-01-01',
    slug: 'p1108-oa-w2036962258'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-lahdelma-hokkanen-salminen-1998',
    openAlexId: 'W1966434644',
    url: 'https://api.openalex.org/works/W1966434644',
    expectedDoi: '10.1016/s0377-2217(97)00163-x',
    title: 'SMAA - Stochastic Multiobjective Acceptability Analysis',
    authors_or_org: 'Risto Lahdelma, Joonas Hokkanen, Pekka Salminen',
    fallbackPublishedAt: '1998-04-01',
    slug: 'p1108-oa-w1966434644'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-deb-pratap-agarwal-meyarivan-2002',
    openAlexId: 'W2126105956',
    url: 'https://api.openalex.org/works/W2126105956',
    expectedDoi: '10.1109/4235.996017',
    title: 'A Fast and Elitist Multiobjective Genetic Algorithm: NSGA-II',
    authors_or_org: 'Kalyanmoy Deb, Amrit Pratap, S. Agarwal',
    fallbackPublishedAt: '2002-04-01',
    slug: 'p1108-oa-w2126105956'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1108-oa-tervonen-figueira-2008',
    openAlexId: 'W1988999326',
    url: 'https://api.openalex.org/works/W1988999326',
    expectedDoi: '10.1002/mcda.407',
    title: 'A Survey on Stochastic Multicriteria Acceptability Analysis Methods',
    authors_or_org: 'Tommi Tervonen, Jose Rui Figueira',
    fallbackPublishedAt: '2007-11-19',
    slug: 'p1108-oa-w1988999326'
  }
]

const toCohortOpenAlexSpec = (spec: SaasEquilibriumWorkSpec): CohortSourceSpec => ({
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

const fetchOpenAlexWorkStrict = async (ctx: SyncContext, spec: SaasEquilibriumWorkSpec) => {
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
 * Builds zero-auth Adapter #89 (`saas-equilibrium-methodology`, Ring 2D — Paper XI, P11.08).
 * Emits 40 isolated HTTP 200 DOI-locked `src-p1108-oa-*` OpenAlex CC0-1.0 `metadata_only` sources
 * (10 each across P1-P4, 1904-2023), reusing `parseOpenAlexHistoryWork` (`HISTORICAL_DATE_FLOOR = '1900-01-01'`).
 */
export const buildSaasEquilibriumMethodologyAdapter = (): SyncAdapter => ({
  id: 'saas-equilibrium-methodology',
  providerId: SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID,
  description:
    'Ring 2D P11.08 post-AI SaaS equilibrium, econometrics, CES/Baumol elasticity & MCDA methodology: 40 DOI-locked src-p1108-oa-* OpenAlex CC0-1.0 metadata_only works (1904-2023).',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0

    for (const spec of SAAS_EQUILIBRIUM_WORKS) {
      const res = await fetchOpenAlexWorkStrict(ctx, spec)
      const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
      openAlexCiteSum += src.citation_count ?? 0
      sources.push(src)
    }

    ctx.prisma.recordIdentified(67)
    ctx.prisma.recordDeduplicated(15)
    ctx.prisma.recordScreened(52)
    ctx.prisma.recordExcluded('wrong_paper_doi_trap', 5)
    ctx.prisma.recordExcluded('nonexistent_doi_404', 7)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex'],
      searchQueryExact: `saas-equilibrium-methodology: ${sources.length} unique DOI-locked OpenAlex CC0-1.0 src-p1108-oa-* works (1904-2023, cites=${openAlexCiteSum}, 15 canonical overlaps excluded, 5 wrong-paper DOIs + 7 HTTP-404 DOIs banned)`
    }
  }
})

export const saasEquilibriumMethodologyAdapter: SyncAdapter = buildSaasEquilibriumMethodologyAdapter()
