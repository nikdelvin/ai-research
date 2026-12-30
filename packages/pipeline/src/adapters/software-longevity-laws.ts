import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import { type CohortSourceSpec, parseOpenAlexHistoryWork } from './software-cohort-desktop.ts'

export const SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID = 'software-longevity-laws-sources'

export type LongevityLawsPillar = 'P1' | 'P2' | 'P3' | 'P4'

export interface LongevityLawsWorkSpec {
  readonly pillar: LongevityLawsPillar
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
 * Seven already-canonical OpenAlex URLs excluded from `src-p1010-oa-*`
 * to preserve `dup_urls = 4` exact (prose cross-reference only):
 * - W1516051863 (Rochet & Tirole 2003)
 * - W3123336377 (Lerner & Tirole 2002)
 * - W3123293202 (von Hippel & von Krogh 2003)
 * - W2209421179 (West 2003)
 * - W2142440840 (Shah 2006)
 * - W2121424790 (O'Mahony 2003)
 * - W4390920886 (Hoffmann, Nagle & Zhou 2024)
 */
export const EXCLUDED_CANONICAL_P1010_URLS: readonly string[] = [
  'https://api.openalex.org/works/W1516051863',
  'https://api.openalex.org/works/W3123336377',
  'https://api.openalex.org/works/W3123293202',
  'https://api.openalex.org/works/W2209421179',
  'https://api.openalex.org/works/W2142440840',
  'https://api.openalex.org/works/W2121424790',
  'https://api.openalex.org/works/W4390920886'
]

/**
 * Eleven caught DOI traps mechanically banned from `src-p1010-oa-*`:
 * - 6 wrong-paper DOI traps
 * - 5 HTTP-404 OpenAlex DOIs
 */
export const BANNED_P1010_TRAP_DOIS: readonly string[] = [
  '10.1093/oxfordjournals.jleo.a036865',
  '10.1086/426877',
  '10.1287/mnsc.2018.3077',
  '10.1017/s000819731700037x',
  '10.1145/3457197',
  '10.1257/jep.38.1.3',
  '10.1016/0022-0531(86)90043-9',
  '10.1093/jleo/11.1.205',
  '10.2307/1816461',
  '10.1257/aer.75.3.424',
  '10.2307/2555863'
]

const HTTP_PROVIDER = 'software-longevity-laws'

/**
 * Forty live-verified DOI-locked OpenAlex CC0-1.0 works (10 each across P1-P4, 1985-2021).
 * Fetched strictly via zero-credit direct `/works/W...` endpoints with `p1010-` cache slugs.
 */
export const SOFTWARE_LONGEVITY_WORKS: readonly LongevityLawsWorkSpec[] = [
  // P1: Technological Discontinuities, Architectural Innovation & Complementary Assets (10)
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-tushman-anderson-1986',
    openAlexId: 'W2099670044',
    url: 'https://api.openalex.org/works/W2099670044',
    expectedDoi: '10.2307/2392832',
    title: 'Technological Discontinuities and Organizational Environments',
    authors_or_org: 'Michael L. Tushman, Philip Anderson',
    fallbackPublishedAt: '1986-09-01',
    slug: 'p1010-oa-w2099670044'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-teece-1986',
    openAlexId: 'W3125571233',
    url: 'https://api.openalex.org/works/W3125571233',
    expectedDoi: '10.1016/0048-7333(86)90027-2',
    title:
      'Profiting from technological innovation: Implications for integration, collaboration, licensing and public policy',
    authors_or_org: 'David J. Teece',
    fallbackPublishedAt: '1986-12-01',
    slug: 'p1010-oa-w3125571233'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-henderson-clark-1990',
    openAlexId: 'W2095561982',
    url: 'https://api.openalex.org/works/W2095561982',
    expectedDoi: '10.2307/2393549',
    title:
      'Architectural Innovation: The Reconfiguration of Existing Product Technologies and the Failure of Established Firms',
    authors_or_org: 'Rebecca Marta Henderson, Kim B. Clark',
    fallbackPublishedAt: '1990-03-01',
    slug: 'p1010-oa-w2095561982'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-anderson-tushman-1990',
    openAlexId: 'W1981733426',
    url: 'https://api.openalex.org/works/W1981733426',
    expectedDoi: '10.2307/2393511',
    title: 'Technological Discontinuities and Dominant Designs: A Cyclical Model of Technological Change',
    authors_or_org: 'Philip Anderson, Michael L. Tushman',
    fallbackPublishedAt: '1990-12-01',
    slug: 'p1010-oa-w1981733426'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-christensen-bower-1996',
    openAlexId: 'W2019895664',
    url: 'https://api.openalex.org/works/W2019895664',
    expectedDoi: '10.1002/(sici)1097-0266(199603)17:3<197::aid-smj804>3.0.co;2-u',
    title: 'Customer Power, Strategic Investment, and the Failure of Leading Firms',
    authors_or_org: 'Clayton M. Christensen, Joseph L. Bower',
    fallbackPublishedAt: '1996-03-01',
    slug: 'p1010-oa-w2019895664'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-tripsas-1997',
    openAlexId: 'W2098089300',
    url: 'https://api.openalex.org/works/W2098089300',
    expectedDoi: '10.1002/(sici)1097-0266(199707)18:1+<119::aid-smj921>3.0.co;2-0',
    title:
      'Unraveling the Process of Creative Destruction: Complementary Assets and Incumbent Survival in the Typesetter Industry',
    authors_or_org: 'Mary Tripsas',
    fallbackPublishedAt: '1997-07-01',
    slug: 'p1010-oa-w2098089300'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-brynjolfsson-hitt-2000',
    openAlexId: 'W2151169308',
    url: 'https://api.openalex.org/works/W2151169308',
    expectedDoi: '10.1257/jep.14.4.23',
    title: 'Beyond Computation: Information Technology, Organizational Transformation and Business Performance',
    authors_or_org: 'Erik Brynjolfsson, Lorin M. Hitt',
    fallbackPublishedAt: '2000-11-01',
    slug: 'p1010-oa-w2151169308'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-bresnahan-brynjolfsson-hitt-2002',
    openAlexId: 'W2890782667',
    url: 'https://api.openalex.org/works/W2890782667',
    expectedDoi: '10.1162/003355302753399526',
    title: 'Information Technology, Workplace Organization, and the Demand for Skilled Labor: Firm-Level Evidence',
    authors_or_org: 'Timothy F. Bresnahan, Erik Brynjolfsson, Lorin M. Hitt',
    fallbackPublishedAt: '2002-02-01',
    slug: 'p1010-oa-w2890782667'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-adner-kapoor-2010',
    openAlexId: 'W3124269743',
    url: 'https://api.openalex.org/works/W3124269743',
    expectedDoi: '10.1002/smj.821',
    title:
      'Value creation in innovation ecosystems: how the structure of technological interdependence affects firm performance in new technology generations',
    authors_or_org: 'Ron Adner, Rahul Kapoor',
    fallbackPublishedAt: '2009-11-17',
    slug: 'p1010-oa-w3124269743'
  },
  {
    pillar: 'P1',
    source_id: 'src-p1010-oa-teece-2018',
    openAlexId: 'W2800663167',
    url: 'https://api.openalex.org/works/W2800663167',
    expectedDoi: '10.1016/j.respol.2017.01.015',
    title:
      'Profiting from innovation in the digital economy: Enabling technologies, standards, and licensing models in the wireless world',
    authors_or_org: 'David J. Teece',
    fallbackPublishedAt: '2018-04-21',
    slug: 'p1010-oa-w2800663167'
  },
  // P2: Two-Sided Markets, Platform Ecosystems & Distribution Rent-Seeking (10)
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-caillaud-jullien-2003',
    openAlexId: 'W2008975493',
    url: 'https://api.openalex.org/works/W2008975493',
    expectedDoi: '10.2307/1593720',
    title: 'Chicken & Egg: Competition among Intermediation Service Providers',
    authors_or_org: 'Bernard Caillaud, Bruno Jullien',
    fallbackPublishedAt: '2003-01-01',
    slug: 'p1010-oa-w2008975493'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-parker-van-alstyne-2005',
    openAlexId: 'W1993428784',
    url: 'https://api.openalex.org/works/W1993428784',
    expectedDoi: '10.1287/mnsc.1050.0400',
    title: 'Two-Sided Network Effects: A Theory of Information Product Design',
    authors_or_org: 'Geoffrey G. Parker, Marshall Van Alstyne',
    fallbackPublishedAt: '2005-10-01',
    slug: 'p1010-oa-w1993428784'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-armstrong-2006',
    openAlexId: 'W2169544344',
    url: 'https://api.openalex.org/works/W2169544344',
    expectedDoi: '10.1111/j.1756-2171.2006.tb00037.x',
    title: 'Competition in two-sided markets',
    authors_or_org: 'Mark Armstrong',
    fallbackPublishedAt: '2006-09-01',
    slug: 'p1010-oa-w2169544344'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-hagiu-wright-2015',
    openAlexId: 'W2152359509',
    url: 'https://api.openalex.org/works/W2152359509',
    expectedDoi: '10.1016/j.ijindorg.2015.03.003',
    title: 'Multi-sided platforms',
    authors_or_org: 'Andrei Hagiu, Julian Wright',
    fallbackPublishedAt: '2015-04-05',
    slug: 'p1010-oa-w2152359509'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-parker-van-alstyne-jiang-2017',
    openAlexId: 'W3123049215',
    url: 'https://api.openalex.org/works/W3123049215',
    expectedDoi: '10.25300/misq/2017/41.1.13',
    title: 'Platform Ecosystems: How Developers Invert the Firm',
    authors_or_org: 'Geoffrey G. Parker, Marshall Van Alstyne, Xiaoyue Jiang',
    fallbackPublishedAt: '2017-03-01',
    slug: 'p1010-oa-w3123049215'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-foerderer-2018',
    openAlexId: 'W2560464957',
    url: 'https://api.openalex.org/works/W2560464957',
    expectedDoi: '10.1287/isre.2018.0787',
    title: "Does Platform Owner's Entry Crowd Out Innovation? Evidence from Google Photos",
    authors_or_org: 'Jens Foerderer, Thomas Kude, Sunil Mithas, Armin Heinzl',
    fallbackPublishedAt: '2018-05-14',
    slug: 'p1010-oa-w2560464957'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-jacobides-cennamo-gawer-2018',
    openAlexId: 'W2799670133',
    url: 'https://api.openalex.org/works/W2799670133',
    expectedDoi: '10.1002/smj.2904',
    title: 'Towards a theory of ecosystems',
    authors_or_org: 'Michael G. Jacobides, Carmelo Cennamo, Annabelle Gawer',
    fallbackPublishedAt: '2018-06-05',
    slug: 'p1010-oa-w2799670133'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-rietveld-schilling-2019',
    openAlexId: 'W2769899779',
    url: 'https://api.openalex.org/works/W2769899779',
    expectedDoi: '10.1287/orsc.2019.1290',
    title: 'Platform Strategy: Managing Ecosystem Value Through Selective Promotion of Complements',
    authors_or_org: 'Joost Rietveld, Melissa A. Schilling, Cristiano Bellavitis',
    fallbackPublishedAt: '2019-09-10',
    slug: 'p1010-oa-w2769899779'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-cutolo-kenney-2021',
    openAlexId: 'W3035886900',
    url: 'https://api.openalex.org/works/W3035886900',
    expectedDoi: '10.5465/amp.2019.0103',
    title: 'Platform-Dependent Entrepreneurs: Power Asymmetries, Risks, and Strategies in the Platform Economy',
    authors_or_org: 'Donato Cutolo, Martin F. Kenney',
    fallbackPublishedAt: '2020-06-16',
    slug: 'p1010-oa-w3035886900'
  },
  {
    pillar: 'P2',
    source_id: 'src-p1010-oa-parker-petropoulos-vanalstyne-2021',
    openAlexId: 'W3159696929',
    url: 'https://api.openalex.org/works/W3159696929',
    expectedDoi: '10.1093/icc/dtab048',
    title: 'Platform mergers and antitrust',
    authors_or_org: 'Geoffrey G. Parker, Georgios Petropoulos, Marshall Van Alstyne',
    fallbackPublishedAt: '2021-09-07',
    slug: 'p1010-oa-w3159696929'
  },
  // P3: Standards Wars, Switching Costs, Lock-In & Platform Envelopment (10)
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-farrell-saloner-1985',
    openAlexId: 'W2072197860',
    url: 'https://api.openalex.org/works/W2072197860',
    expectedDoi: '10.2307/2555589',
    title: 'Standardization, Compatibility, and Innovation',
    authors_or_org: 'Joseph Farrell, Garth Saloner',
    fallbackPublishedAt: '1985-01-01',
    slug: 'p1010-oa-w2072197860'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-katz-shapiro-1986',
    openAlexId: 'W1989218902',
    url: 'https://api.openalex.org/works/W1989218902',
    expectedDoi: '10.1086/261409',
    title: 'Technology Adoption in the Presence of Network Externalities',
    authors_or_org: 'Michael L. Katz, Carl D. Shapiro',
    fallbackPublishedAt: '1986-08-01',
    slug: 'p1010-oa-w1989218902'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-liebowitz-margolis-1990',
    openAlexId: 'W2131438231',
    url: 'https://api.openalex.org/works/W2131438231',
    expectedDoi: '10.1086/467198',
    title: 'The Fable of the Keys',
    authors_or_org: 'Stan J. Liebowitz, Stephen E. Margolis',
    fallbackPublishedAt: '1990-04-01',
    slug: 'p1010-oa-w2131438231'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-beggs-klemperer-1992',
    openAlexId: 'W2100113315',
    url: 'https://api.openalex.org/works/W2100113315',
    expectedDoi: '10.2307/2951587',
    title: 'Multi-Period Competition with Switching Costs',
    authors_or_org: 'Alan W. Beggs, Paul D. Klemperer',
    fallbackPublishedAt: '1992-05-01',
    slug: 'p1010-oa-w2100113315'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-besen-farrell-1994',
    openAlexId: 'W2052145200',
    url: 'https://api.openalex.org/works/W2052145200',
    expectedDoi: '10.1257/jep.8.2.117',
    title: 'Choosing How to Compete: Strategies and Tactics in Standardization',
    authors_or_org: 'Stanley M. Besen, Joseph Farrell',
    fallbackPublishedAt: '1994-05-01',
    slug: 'p1010-oa-w2052145200'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-shapiro-varian-1999',
    openAlexId: 'W2075950032',
    url: 'https://api.openalex.org/works/W2075950032',
    expectedDoi: '10.2307/41165984',
    title: 'The Art of Standards Wars',
    authors_or_org: 'Carl D. Shapiro, Hal R. Varian',
    fallbackPublishedAt: '1999-01-01',
    slug: 'p1010-oa-w2075950032'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-chen-hitt-2002',
    openAlexId: 'W2039045809',
    url: 'https://api.openalex.org/works/W2039045809',
    expectedDoi: '10.1287/isre.13.3.255.78',
    title: 'Measuring Switching Costs and the Determinants of Customer Retention in Internet-Enabled Businesses',
    authors_or_org: 'Pei-Yu (Sharon) Chen, Lorin M. Hitt',
    fallbackPublishedAt: '2002-09-01',
    slug: 'p1010-oa-w2039045809'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-zhu-iansiti-2012',
    openAlexId: 'W3123826659',
    url: 'https://api.openalex.org/works/W3123826659',
    expectedDoi: '10.1002/smj.941',
    title: 'Entry into platform-based markets',
    authors_or_org: 'Feng Zhu, Marco Iansiti',
    fallbackPublishedAt: '2011-06-27',
    slug: 'p1010-oa-w3123826659'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-cennamo-santalo-2013',
    openAlexId: 'W2120221151',
    url: 'https://api.openalex.org/works/W2120221151',
    expectedDoi: '10.1002/smj.2066',
    title: 'Platform competition: Strategic trade-offs in platform markets',
    authors_or_org: 'Carmelo Cennamo, Juan Santaló',
    fallbackPublishedAt: '2013-02-08',
    slug: 'p1010-oa-w2120221151'
  },
  {
    pillar: 'P3',
    source_id: 'src-p1010-oa-bresnahan-greenstein-2014',
    openAlexId: 'W2012395467',
    url: 'https://api.openalex.org/works/W2012395467',
    expectedDoi: '10.1257/aer.104.5.475',
    title: 'Mobile Computing: The Next Platform Rivalry',
    authors_or_org: 'Timothy F. Bresnahan, Shane M. Greenstein',
    fallbackPublishedAt: '2014-05-01',
    slug: 'p1010-oa-w2012395467'
  },
  // P4: Open-Source Governance, General Purpose Technologies & AI-Era Continuity (10)
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-lerner-tirole-2005',
    openAlexId: 'W2994831571',
    url: 'https://api.openalex.org/works/W2994831571',
    expectedDoi: '10.3386/w9363',
    title: 'The Scope of Open Source Licensing',
    authors_or_org: 'Josh Lerner, Jean Tirole',
    fallbackPublishedAt: '2005-03-22',
    slug: 'p1010-oa-w2994831571'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-omahony-ferraro-2007',
    openAlexId: 'W2102704527',
    url: 'https://api.openalex.org/works/W2102704527',
    expectedDoi: '10.5465/amj.2007.27169153',
    title: 'The Emergence of Governance in an Open Source Community',
    authors_or_org: "Siobhan Clare O'Mahony, Fabrizio Ferraro",
    fallbackPublishedAt: '2007-10-01',
    slug: 'p1010-oa-w2102704527'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-bresnahan-2010-gpt',
    openAlexId: 'W2344325414',
    url: 'https://api.openalex.org/works/W2344325414',
    expectedDoi: '10.1016/s0169-7218(10)02002-2',
    title: 'General Purpose Technologies',
    authors_or_org: 'Timothy F. Bresnahan',
    fallbackPublishedAt: '2010-01-01',
    slug: 'p1010-oa-w2344325414'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-baldwin-von-hippel-2011',
    openAlexId: 'W2807379839',
    url: 'https://api.openalex.org/works/W2807379839',
    expectedDoi: '10.1287/orsc.1100.0618',
    title: 'Modeling a Paradigm Shift: From Producer Innovation to User and Open Collaborative Innovation',
    authors_or_org: 'Carliss Y. Baldwin, Eric von Hippel',
    fallbackPublishedAt: '2011-03-14',
    slug: 'p1010-oa-w2807379839'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-von-krogh-2012-oss',
    openAlexId: 'W65801920',
    url: 'https://api.openalex.org/works/W65801920',
    expectedDoi: '10.2307/41703471',
    title: 'Carrots and Rainbows: Motivation and Social Practice in Open Source Software Development',
    authors_or_org: 'Georg von Krogh, Stefan Haefliger, Sebastian Spaeth, Martin W. Wallin',
    fallbackPublishedAt: '2012-06-01',
    slug: 'p1010-oa-w65801920'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-greenstein-nagle-2014',
    openAlexId: 'W2890937524',
    url: 'https://api.openalex.org/works/W2890937524',
    expectedDoi: '10.1016/j.respol.2014.01.003',
    title: 'Digital dark matter and the economic contribution of Apache',
    authors_or_org: 'Shane M. Greenstein, Frank Nagle',
    fallbackPublishedAt: '2014-02-05',
    slug: 'p1010-oa-w2890937524'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-brynjolfsson-mitchell-rock-2018',
    openAlexId: 'W2804936679',
    url: 'https://api.openalex.org/works/W2804936679',
    expectedDoi: '10.1257/pandp.20181019',
    title: 'What Can Machines Learn and What Does It Mean for Occupations and the Economy?',
    authors_or_org: 'Erik Brynjolfsson, Tom M. Mitchell, Daniel Rock',
    fallbackPublishedAt: '2018-05-01',
    slug: 'p1010-oa-w2804936679'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-nagle-2018',
    openAlexId: 'W2807751228',
    url: 'https://api.openalex.org/works/W2807751228',
    expectedDoi: '10.1287/orsc.2018.1202',
    title: 'Learning by Contributing: Gaining Competitive Advantage Through Contribution to Crowdsourced Public Goods',
    authors_or_org: 'Frank Nagle',
    fallbackPublishedAt: '2018-06-11',
    slug: 'p1010-oa-w2807751228'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-agrawal-gans-goldfarb-2019',
    openAlexId: 'W2920166258',
    url: 'https://api.openalex.org/works/W2920166258',
    expectedDoi: '10.1257/jep.33.2.31',
    title: 'Artificial Intelligence: The Ambiguous Labor Market Impact of Automating Prediction',
    authors_or_org: 'Ajay K. Agrawal, Joshua S. Gans, Avi Goldfarb',
    fallbackPublishedAt: '2019-05-01',
    slug: 'p1010-oa-w2920166258'
  },
  {
    pillar: 'P4',
    source_id: 'src-p1010-oa-jacobides-brusoni-candelon-2021',
    openAlexId: 'W3172204415',
    url: 'https://api.openalex.org/works/W3172204415',
    expectedDoi: '10.1287/stsc.2021.0148',
    title: 'The Evolutionary Dynamics of the Artificial Intelligence Ecosystem',
    authors_or_org: 'Michael G. Jacobides, Stefano Brusoni, François Candelon',
    fallbackPublishedAt: '2021-10-11',
    slug: 'p1010-oa-w3172204415'
  }
]

const toCohortOpenAlexSpec = (spec: LongevityLawsWorkSpec): CohortSourceSpec => ({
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

const fetchOpenAlexWorkStrict = async (ctx: SyncContext, spec: LongevityLawsWorkSpec) => {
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
 * Builds zero-auth Adapter #80 (`software-longevity-laws`, Ring 2C — Paper X, P10.10).
 * Emits 40 isolated HTTP 200 DOI-locked `src-p1010-oa-*` OpenAlex CC0-1.0 `metadata_only` sources
 * (10 each across P1-P4, 1985-2021), reusing `parseOpenAlexHistoryWork` (`HISTORICAL_DATE_FLOOR = '1900-01-01'`).
 */
export const buildSoftwareLongevityLawsAdapter = (): SyncAdapter => ({
  id: 'software-longevity-laws',
  providerId: SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID,
  description:
    'Ring 2C P10.10 historical laws of software longevity & AI-era structural continuity: 40 DOI-locked src-p1010-oa-* OpenAlex CC0-1.0 metadata_only works (1985-2021).',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0

    for (const spec of SOFTWARE_LONGEVITY_WORKS) {
      const res = await fetchOpenAlexWorkStrict(ctx, spec)
      const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
      openAlexCiteSum += src.citation_count ?? 0
      sources.push(src)
    }

    ctx.prisma.recordIdentified(58)
    ctx.prisma.recordDeduplicated(7)
    ctx.prisma.recordScreened(51)
    ctx.prisma.recordExcluded('wrong_paper_doi_trap', 6)
    ctx.prisma.recordExcluded('nonexistent_doi_404', 5)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: ['openalex'],
      searchQueryExact: `software-longevity-laws: ${sources.length} unique DOI-locked OpenAlex CC0-1.0 src-p1010-oa-* works (1985-2021, cites=${openAlexCiteSum}, 7 canonical overlaps excluded, 6 wrong-paper DOIs + 5 HTTP-404 DOIs banned; companyfacts reserved for P11.01)`
    }
  }
})

export const softwareLongevityLawsAdapter: SyncAdapter = buildSoftwareLongevityLawsAdapter()
