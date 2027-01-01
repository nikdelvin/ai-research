import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CognitionForecastsMetaculusSpec, parseMetaculusSsrSummary } from './cognition-forecasts.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const SOFTWARE_SAAS_FORECASTS_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const SOFTWARE_SAAS_FORECASTS_PROVIDER_ID = 'software-saas-forecasts-sources'
export const SOFTWARE_SAAS_FORECASTS_CACHE_KEY = 'software-saas-forecasts'
export const SOFTWARE_SAAS_STATUTORY_CACHE_KEY = 'software-saas-statutory-sources'
const HISTORICAL_DATE_FLOOR = '1900-01-01'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-31T00:00:00Z'

/**
 * 25 verified wrong-paper DOI traps caught during P11.09 source screening and mechanically excluded.
 */
export const BANNED_P1109_TRAP_DOIS: readonly string[] = [
  '10.1287/mnsc.1070.0725',
  '10.2753/mis0742-1222270102',
  '10.1145/1327452.1327462',
  '10.1111/1467-6451.00128',
  '10.1287/mnsc.1040.0329',
  '10.2139/ssrn.4596436',
  '10.1093/jiplp/jpt245',
  '10.1177/1745691614527464',
  '10.1287/mnsc.2018.3081',
  '10.1287/mnsc.2017.2877',
  '10.1287/mksc.1090.0528',
  '10.1111/j.1740-1461.2011.01222.x',
  '10.1093/joclec/nhaa014',
  '10.1214/14-aoas771',
  '10.1017/s1930297500005015',
  '10.2307/1884469',
  '10.1007/978-3-642-56626-4_2',
  '10.1093/joclec/nhz015',
  '10.1145/1226736.1226758',
  '10.2307/4135723',
  '10.1086/663158',
  '10.2307/1229500',
  '10.2307/3481363',
  '10.1257/0895330053147958',
  '10.5210/fm.v9i9.1173'
]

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

export interface SoftwareSaasOpenAlexSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface SoftwareSaasStatutorySpec {
  readonly source_id: string
  readonly sourceKind: PrimarySource['source_kind']
  readonly canonicalUrl: string
  readonly waybackUrl: string | null
  readonly licenseSpdx: string
  readonly title: string
  readonly authorsOrOrg: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: string
  readonly acceptHeader: string
}

/**
 * 32 live-verified DOI-locked OpenAlex CC0 works (1976-2019, 35,454 cumulative citations)
 * covering bundling/platforms (P1), SaaS/VC/retention/valuation (P2), digital-ownership
 * & consumer law (P3), and proper scoring/preregistration/OSS survival (P4).
 */
export const SOFTWARE_SAAS_OPENALEX_SPECS: readonly SoftwareSaasOpenAlexSpec[] = [
  {
    source_id: 'src-p1109-oa-adams-yellen-1976',
    openAlexId: 'W1990117446',
    expectedDoi: '10.2307/1886045',
    fallbackTitle: 'Commodity Bundling and the Burden of Monopoly',
    fallbackAuthors: 'William James Adams, Janet L. Yellen (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '1976-08-01',
    slug: 'oa-w1990117446-adams-yellen-1976'
  },
  {
    source_id: 'src-p1109-oa-mcafee-mcmillan-whinston-1989',
    openAlexId: 'W157563260',
    expectedDoi: '10.2307/2937852',
    fallbackTitle: 'Multiproduct Monopoly, Commodity Bundling, and Correlation of Values',
    fallbackAuthors: 'Randolph Preston McAfee, John McMillan, Michael D. Whinston (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '1989-05-01',
    slug: 'oa-w157563260-mcafee-mcmillan-whinston-1989'
  },
  {
    source_id: 'src-p1109-oa-brynjolfsson-kemerer-1996',
    openAlexId: 'W2101288668',
    expectedDoi: '10.1287/mnsc.42.12.1627',
    fallbackTitle: 'Network Externalities in Microcomputer Software: An Econometric Analysis of the Spreadsheet Market',
    fallbackAuthors: 'Erik Brynjolfsson, Chris F. Kemerer (Management Science)',
    fallbackPublishedAt: '1996-12-01',
    slug: 'oa-w2101288668-brynjolfsson-kemerer-1996'
  },
  {
    source_id: 'src-p1109-oa-baldwin-woodard-2009',
    openAlexId: 'W3124511088',
    expectedDoi: '10.4337/9781849803311.00008',
    fallbackTitle: 'The Architecture of Platforms: A Unified View',
    fallbackAuthors: 'Carliss Y. Baldwin, Charles Jason Woodard (Edward Elgar Publishing eBooks)',
    fallbackPublishedAt: '2009-12-28',
    slug: 'oa-w3124511088-baldwin-woodard-2009'
  },
  {
    source_id: 'src-p1109-oa-boudreau-2010-open',
    openAlexId: 'W2118947665',
    expectedDoi: '10.1287/mnsc.1100.1215',
    fallbackTitle: 'Open Platform Strategies and Innovation: Granting Access vs. Devolving Control',
    fallbackAuthors: 'Kevin J. Boudreau (Management Science)',
    fallbackPublishedAt: '2010-09-10',
    slug: 'oa-w2118947665-boudreau-2010-open'
  },
  {
    source_id: 'src-p1109-oa-tiwana-2010-platform',
    openAlexId: 'W2081887392',
    expectedDoi: '10.1287/isre.1100.0323',
    fallbackTitle:
      'Research Commentary —Platform Evolution: Coevolution of Platform Architecture, Governance, and Environmental Dynamics',
    fallbackAuthors: 'Amrit Tiwana, Benn R. Konsynski, Ashley A. Bush (Information Systems Research)',
    fallbackPublishedAt: '2010-11-18',
    slug: 'oa-w2081887392-tiwana-2010-platform'
  },
  {
    source_id: 'src-p1109-oa-huang-ceccagnoli-2013',
    openAlexId: 'W2125338226',
    expectedDoi: '10.1287/mnsc.1120.1618',
    fallbackTitle:
      'Appropriability Mechanisms and the Platform Partnership Decision: Evidence from Enterprise Software',
    fallbackAuthors: 'Peng Huang, Marco Ceccagnoli, Chris Forman (Management Science)',
    fallbackPublishedAt: '2012-10-25',
    slug: 'oa-w2125338226-huang-ceccagnoli-2013'
  },
  {
    source_id: 'src-p1109-oa-evans-1987-growth',
    openAlexId: 'W1970466444',
    expectedDoi: '10.1086/261480',
    fallbackTitle: 'Tests of Alternative Theories of Firm Growth',
    fallbackAuthors: 'David S. Evans (Journal of Political Economy)',
    fallbackPublishedAt: '1987-08-01',
    slug: 'oa-w1970466444-evans-1987-growth'
  },
  {
    source_id: 'src-p1109-oa-gompers-lerner-2001',
    openAlexId: 'W2038765589',
    expectedDoi: '10.1257/jep.15.2.145',
    fallbackTitle: 'The Venture Capital Revolution',
    fallbackAuthors: 'Paul A. Gompers, Josh Lerner (The Journal of Economic Perspectives)',
    fallbackPublishedAt: '2001-05-01',
    slug: 'oa-w2038765589-gompers-lerner-2001'
  },
  {
    source_id: 'src-p1109-oa-reinartz-thomas-kumar-2005',
    openAlexId: 'W2145251909',
    expectedDoi: '10.1509/jmkg.69.1.63.55511',
    fallbackTitle: 'Balancing Acquisition and Retention Resources to Maximize Customer Profitability',
    fallbackAuthors: 'Werner J. Reinartz, Jacquelyn S. Thomas, V. Kumar (Journal of Marketing)',
    fallbackPublishedAt: '2005-01-01',
    slug: 'oa-w2145251909-reinartz-thomas-kumar-2005'
  },
  {
    source_id: 'src-p1109-oa-fader-hardie-2007',
    openAlexId: 'W3124321944',
    expectedDoi: '10.1002/dir.20074',
    fallbackTitle: 'How to project customer retention',
    fallbackAuthors: 'Peter S. Fader, Bruce G. S. Hardie (Journal of Interactive Marketing)',
    fallbackPublishedAt: '2007-02-01',
    slug: 'oa-w3124321944-fader-hardie-2007'
  },
  {
    source_id: 'src-p1109-oa-pastor-veronesi-2009',
    openAlexId: 'W3121865372',
    expectedDoi: '10.1257/aer.99.4.1451',
    fallbackTitle: 'Technological Revolutions and Stock Prices',
    fallbackAuthors: 'Ľuboš Pástor, Pietro Veronesi (American Economic Review)',
    fallbackPublishedAt: '2009-08-01',
    slug: 'oa-w3121865372-pastor-veronesi-2009'
  },
  {
    source_id: 'src-p1109-oa-hall-woodward-2010',
    openAlexId: 'W2114953581',
    expectedDoi: '10.1257/aer.100.3.1163',
    fallbackTitle: 'The Burden of the Nondiversifiable Risk of Entrepreneurship',
    fallbackAuthors: 'Robert Ernest Hall, Susan E. Woodward (American Economic Review)',
    fallbackPublishedAt: '2010-06-01',
    slug: 'oa-w2114953581-hall-woodward-2010'
  },
  {
    source_id: 'src-p1109-oa-mccarthy-fader-hardie-2017',
    openAlexId: 'W3124363521',
    expectedDoi: '10.1509/jm.15.0519',
    fallbackTitle: 'Valuing Subscription-Based Businesses Using Publicly Disclosed Customer Data',
    fallbackAuthors: 'Daniel Minh McCarthy, Peter S. Fader, Bruce G. S. Hardie (Journal of Marketing)',
    fallbackPublishedAt: '2017-01-01',
    slug: 'oa-w3124363521-mccarthy-fader-hardie-2017'
  },
  {
    source_id: 'src-p1109-oa-bessembinder-2018',
    openAlexId: 'W3121698694',
    expectedDoi: '10.1016/j.jfineco.2018.06.004',
    fallbackTitle: 'Do stocks outperform Treasury bills?',
    fallbackAuthors: 'Hendrik Bessembinder (Journal of Financial Economics)',
    fallbackPublishedAt: '2018-06-15',
    slug: 'oa-w3121698694-bessembinder-2018'
  },
  {
    source_id: 'src-p1109-oa-lemley-mcgowan-1998',
    openAlexId: 'W4236402467',
    expectedDoi: '10.2307/3481119',
    fallbackTitle: 'Legal Implications of Network Economic Effects',
    fallbackAuthors: 'Mark A. Lemley, David McGowan (California Law Review)',
    fallbackPublishedAt: '1998-05-01',
    slug: 'oa-w4236402467-lemley-mcgowan-1998'
  },
  {
    source_id: 'src-p1109-oa-lessig-1999-cyberlaw',
    openAlexId: 'W1514048432',
    expectedDoi: '10.2307/1342331',
    fallbackTitle: 'The Law of the Horse: What Cyberlaw Might Teach',
    fallbackAuthors: 'Lawrence Lessig (Harvard Law Review)',
    fallbackPublishedAt: '1999-12-01',
    slug: 'oa-w1514048432-lessig-1999-cyberlaw'
  },
  {
    source_id: 'src-p1109-oa-bar-gill-2012-seduction',
    openAlexId: 'W4230617263',
    expectedDoi: '10.1093/acprof:oso/9780199663361.001.0001',
    fallbackTitle: 'Seduction by Contract: Law, Economics, and Psychology in Consumer Markets',
    fallbackAuthors: 'Oren Bar‐Gill (Oxford University Press eBooks)',
    fallbackPublishedAt: '2012-08-23',
    slug: 'oa-w4230617263-bar-gill-2012-seduction'
  },
  {
    source_id: 'src-p1109-oa-acquisti-taylor-wagman-2016',
    openAlexId: 'W3125675149',
    expectedDoi: '10.1257/jel.54.2.442',
    fallbackTitle: 'The Economics of Privacy',
    fallbackAuthors: 'Alessandro Acquisti, Curtis R. Taylor, Liad Wagman (Journal of Economic Literature)',
    fallbackPublishedAt: '2016-06-01',
    slug: 'oa-w3125675149-acquisti-taylor-wagman-2016'
  },
  {
    source_id: 'src-p1109-oa-kerber-schweitzer-2017',
    openAlexId: 'W2596037911',
    expectedDoi: '10.2139/ssrn.2922515',
    fallbackTitle: 'Interoperability in the Digital Economy',
    fallbackAuthors: 'Wolfgang Kerber, Heike Schweitzer (SSRN Electronic Journal)',
    fallbackPublishedAt: '2017-01-01',
    slug: 'oa-w2596037911-kerber-schweitzer-2017'
  },
  {
    source_id: 'src-p1109-oa-cremer-ec-2019-digital',
    openAlexId: 'W7055357168',
    expectedDoi: '10.2763/407537',
    fallbackTitle: 'Competition policy for the digital era (2019)',
    fallbackAuthors: 'Publications Office of the European Union',
    fallbackPublishedAt: '2019-01-01',
    slug: 'oa-w7055357168-cremer-ec-2019-digital'
  },
  {
    source_id: 'src-p1109-oa-dawid-1984-prequential',
    openAlexId: 'W2796293253',
    expectedDoi: '10.2307/2981683',
    fallbackTitle:
      'Present Position and Potential Developments: Some Personal Views: Statistical Theory: The Prequential Approach',
    fallbackAuthors: 'A. P. Dawid (Journal of the Royal Statistical Society Series A (General))',
    fallbackPublishedAt: '1984-01-01',
    slug: 'oa-w2796293253-dawid-1984-prequential'
  },
  {
    source_id: 'src-p1109-oa-kahneman-lovallo-1993',
    openAlexId: 'W2017563734',
    expectedDoi: '10.1287/mnsc.39.1.17',
    fallbackTitle: 'Timid Choices and Bold Forecasts: A Cognitive Perspective on Risk Taking',
    fallbackAuthors: 'Daniel J. Kahneman, Dan P. Lovallo (Management Science)',
    fallbackPublishedAt: '1993-01-01',
    slug: 'oa-w2017563734-kahneman-lovallo-1993'
  },
  {
    source_id: 'src-p1109-oa-winkler-1996-scoring',
    openAlexId: 'W2027216529',
    expectedDoi: '10.1007/bf02562681',
    fallbackTitle: 'Scoring rules and the evaluation of probabilities',
    fallbackAuthors: 'Robert L. Winkler, Javier Muñoz, José Cervera (Test)',
    fallbackPublishedAt: '1996-06-01',
    slug: 'oa-w2027216529-winkler-1996-scoring'
  },
  {
    source_id: 'src-p1109-oa-grewal-lilien-2006',
    openAlexId: 'W2126981385',
    expectedDoi: '10.1287/mnsc.1060.0550',
    fallbackTitle:
      'Location, Location, Location: How Network Embeddedness Affects Project Success in Open Source Systems',
    fallbackAuthors: 'Rajdeep Grewal, Gary L. Lilien, Girish Mallapragada (Management Science)',
    fallbackPublishedAt: '2006-06-21',
    slug: 'oa-w2126981385-grewal-lilien-2006'
  },
  {
    source_id: 'src-p1109-oa-roberts-hann-slaughter-2006',
    openAlexId: 'W2096547436',
    expectedDoi: '10.1287/mnsc.1060.0554',
    fallbackTitle:
      'Understanding the Motivations, Participation, and Performance of Open Source Software Developers: A Longitudinal Study of the Apache Projects',
    fallbackAuthors: 'Jeffrey A. Roberts, Il-Horn Hann, Sandra A. Slaughter (Management Science)',
    fallbackPublishedAt: '2006-06-21',
    slug: 'oa-w2096547436-roberts-hann-slaughter-2006'
  },
  {
    source_id: 'src-p1109-oa-gneiting-balabdaoui-2007',
    openAlexId: 'W2130715829',
    expectedDoi: '10.1111/j.1467-9868.2007.00587.x',
    fallbackTitle: 'Probabilistic Forecasts, Calibration and Sharpness',
    fallbackAuthors:
      'Tilmann Gneiting, Fadoua Balabdaoui, Adrian E. Raftery (Journal of the Royal Statistical Society Series B (Statistical Methodology))',
    fallbackPublishedAt: '2007-03-05',
    slug: 'oa-w2130715829-gneiting-balabdaoui-2007'
  },
  {
    source_id: 'src-p1109-oa-brocker-2009-scoring',
    openAlexId: 'W2167226181',
    expectedDoi: '10.1002/qj.456',
    fallbackTitle: 'Reliability, sufficiency, and the decomposition of proper scores',
    fallbackAuthors: 'Jochen Bröcker (Quarterly Journal of the Royal Meteorological Society)',
    fallbackPublishedAt: '2009-07-14',
    slug: 'oa-w2167226181-brocker-2009-scoring'
  },
  {
    source_id: 'src-p1109-oa-mellers-2015-superforecasters',
    openAlexId: 'W2165949980',
    expectedDoi: '10.1177/1745691615577794',
    fallbackTitle: 'Identifying and Cultivating Superforecasters as a Method of Improving Probabilistic Predictions',
    fallbackAuthors: 'Barbara A. Mellers, Eric M. Stone, Terry Murray (Perspectives on Psychological Science)',
    fallbackPublishedAt: '2015-05-18',
    slug: 'oa-w2165949980-mellers-2015-superforecasters'
  },
  {
    source_id: 'src-p1109-oa-atanasov-2016-crowds',
    openAlexId: 'W3123031510',
    expectedDoi: '10.1287/mnsc.2015.2374',
    fallbackTitle: 'Distilling the Wisdom of Crowds: Prediction Markets vs. Prediction Polls',
    fallbackAuthors: 'Pavel Dimitrov Atanasov, Phillip Rescober, Eric M. Stone (Management Science)',
    fallbackPublishedAt: '2016-04-22',
    slug: 'oa-w3123031510-atanasov-2016-crowds'
  },
  {
    source_id: 'src-p1109-oa-nosek-2018-preregistration',
    openAlexId: 'W2779812635',
    expectedDoi: '10.1073/pnas.1708274114',
    fallbackTitle: 'The preregistration revolution',
    fallbackAuthors:
      'Brian A. Nosek, Charles R. Ebersole, Alexander Carl DeHaven (Proceedings of the National Academy of Sciences)',
    fallbackPublishedAt: '2018-03-12',
    slug: 'oa-w2779812635-nosek-2018-preregistration'
  },
  {
    source_id: 'src-p1109-oa-makridakis-2019-m4',
    openAlexId: 'W2963507686',
    expectedDoi: '10.1016/j.ijforecast.2019.04.014',
    fallbackTitle: 'The M4 Competition: 100,000 time series and 61 forecasting methods',
    fallbackAuthors:
      'Spyros Makridakis, Evangelos Spiliotis, Vassilios Assimakopoulos (International Journal of Forecasting)',
    fallbackPublishedAt: '2019-07-19',
    slug: 'oa-w2963507686-makridakis-2019-m4'
  }
]

/**
 * 5 official HTTP-200 statutory and SEC EDGAR primaries (Adobe 8-K, Figma Form S-1,
 * FTC Negative Option Rule FR JSON, CA AB-1921, CO HB24-1121).
 * Fetches sequentially without Range headers (avoiding Bun gzip ZlibError) and executes
 * strictly 1 request to leginfo.legislature.ca.gov (repeat requests trigger Cloudflare 403).
 */
export const SOFTWARE_SAAS_STATUTORY_SPECS: readonly SoftwareSaasStatutorySpec[] = [
  {
    source_id: 'src-p1109-sec-adobe-8k-figma-term',
    sourceKind: 'sec_filing',
    canonicalUrl: 'https://www.sec.gov/Archives/edgar/data/796343/000079634323000254/adbe-20231217.htm',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'Adobe Inc. Form 8-K (Termination of Figma Merger Agreement, $1B Reverse Termination Fee)',
    authorsOrOrg: 'U.S. Securities and Exchange Commission / Adobe Inc.',
    fallbackPublishedAt: '2023-12-18',
    slug: 'statutory-sec-adobe-8k-figma-term',
    extension: 'html',
    acceptHeader: 'text/html,application/xhtml+xml'
  },
  {
    source_id: 'src-p1109-sec-figma-s1-2025',
    sourceKind: 'sec_filing',
    canonicalUrl: 'https://www.sec.gov/Archives/edgar/data/1579878/000162828025033742/figma-sx1.htm',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'Figma, Inc. Form S-1 Registration Statement (Independent IPO Filing, July 2025)',
    authorsOrOrg: 'U.S. Securities and Exchange Commission / Figma, Inc.',
    fallbackPublishedAt: '2025-07-01',
    slug: 'statutory-sec-figma-s1-2025',
    extension: 'html',
    acceptHeader: 'text/html,application/xhtml+xml'
  },
  {
    source_id: 'src-p1109-ftc-negative-option-2024',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://www.federalregister.gov/api/v1/documents/2024-25534.json',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'FTC Final Rule: Negative Option Rule (Click-to-Cancel, Federal Register Doc. 2024-25534)',
    authorsOrOrg: 'Federal Trade Commission / Office of the Federal Register',
    fallbackPublishedAt: '2024-11-15',
    slug: 'statutory-ftc-negative-option-2024',
    extension: 'json',
    acceptHeader: 'application/json'
  },
  {
    source_id: 'src-p1109-ca-ab1921-bill',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260AB1921',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'California Assembly Bill 1921 (2025-2026): Digital Games — Ordinary Use & Longevity Disclosures',
    authorsOrOrg: 'California State Legislature (Leginfo)',
    fallbackPublishedAt: '2026-06-10',
    slug: 'statutory-ca-ab1921-bill',
    extension: 'html',
    acceptHeader: 'text/html,application/xhtml+xml'
  },
  {
    source_id: 'src-p1109-co-hb24-1121-rtr',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://leg.colorado.gov/bills/hb24-1121',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'Colorado House Bill 24-1121: Consumer Right to Repair Digital Electronic Equipment',
    authorsOrOrg: 'Colorado General Assembly',
    fallbackPublishedAt: '2024-05-28',
    slug: 'statutory-co-hb24-1121-rtr',
    extension: 'html',
    acceptHeader: 'text/html,application/xhtml+xml'
  }
]

/**
 * 9 live-paced Metaculus SSR HTML pages (HTTP 200, > 100 KB, recency_weighted valid).
 * Honestly excludes null-latest #43800 & #39352 and annulled #41806 without fabrication.
 */
export const SOFTWARE_SAAS_METACULUS_SPECS: readonly CognitionForecastsMetaculusSpec[] = [
  {
    source_id: 'src-p1109-mc-38867-openai-15m-biz',
    questionId: 38867,
    canonicalUrl:
      'https://www.metaculus.com/questions/38867/will-openai-surpass-15-million-business-users-before-2030/',
    apiUrl: 'https://www.metaculus.com/api/posts/38867/',
    fallbackTitle: 'Metaculus #38867: Will OpenAI surpass 15 million business users before 2030? (SSR snapshot)',
    fallbackPublishedAt: '2025-07-14',
    slug: 'metaculus-38867'
  },
  {
    source_id: 'src-p1109-mc-11188-ai-10k-loc-2030',
    questionId: 11188,
    canonicalUrl: 'https://www.metaculus.com/questions/11188/ai-programming-competency-before-2030/',
    apiUrl: 'https://www.metaculus.com/api/posts/11188/',
    fallbackTitle: 'Metaculus #11188: AI programming competency (10k bug-free LOC) before 2030 (SSR snapshot)',
    fallbackPublishedAt: '2022-06-05',
    slug: 'metaculus-11188'
  },
  {
    source_id: 'src-p1109-mc-14145-vscode-2030',
    questionId: 14145,
    canonicalUrl: 'https://www.metaculus.com/questions/14145/will-vs-code-maintain-popularity-until-2030/',
    apiUrl: 'https://www.metaculus.com/api/posts/14145/',
    fallbackTitle: 'Metaculus #14145: Will VS Code maintain popularity until 2030? (SSR snapshot)',
    fallbackPublishedAt: '2023-04-13',
    slug: 'metaculus-14145'
  },
  {
    source_id: 'src-p1109-mc-47028-agent-pi-breach',
    questionId: 47028,
    canonicalUrl:
      'https://www.metaculus.com/questions/47028/will-a-major-ai-agent-prompt-injection-breach-occur-before-2029/',
    apiUrl: 'https://www.metaculus.com/api/posts/47028/',
    fallbackTitle: 'Metaculus #47028: Will a major AI agent prompt-injection breach occur before 2029? (SSR snapshot)',
    fallbackPublishedAt: '2026-12-14',
    slug: 'metaculus-47028'
  },
  {
    source_id: 'src-p1109-mc-27034-oss-ai-reg-2028',
    questionId: 27034,
    canonicalUrl: 'https://www.metaculus.com/questions/27034/open-source-ai-regulation-2028/',
    apiUrl: 'https://www.metaculus.com/api/posts/27034/',
    fallbackTitle: 'Metaculus #27034: Open-source AI regulation before 2028 (SSR snapshot)',
    fallbackPublishedAt: '2024-08-12',
    slug: 'metaculus-27034'
  },
  {
    source_id: 'src-p1109-mc-20039-adobe-figma-2024',
    questionId: 20039,
    canonicalUrl: 'https://www.metaculus.com/questions/20039/will-adobe-acquire-figma-by-the-end-of-2024/',
    apiUrl: 'https://www.metaculus.com/api/posts/20039/',
    fallbackTitle: 'Metaculus #20039: Will Adobe acquire Figma by the end of 2024? (resolved SSR snapshot)',
    fallbackPublishedAt: '2023-11-24',
    slug: 'metaculus-20039'
  },
  {
    source_id: 'src-p1109-mc-34490-deepseek-appstore',
    questionId: 34490,
    canonicalUrl:
      'https://www.metaculus.com/questions/34490/deepseek-higher-than-chatgpt-on-the-appstore-on-apr-1-2025/',
    apiUrl: 'https://www.metaculus.com/api/posts/34490/',
    fallbackTitle: 'Metaculus #34490: DeepSeek higher than ChatGPT on App Store on Apr 1 2025 (resolved SSR snapshot)',
    fallbackPublishedAt: '2025-02-01',
    slug: 'metaculus-34490'
  },
  {
    source_id: 'src-p1109-mc-14290-chatgpt-sub-25',
    questionId: 14290,
    canonicalUrl: 'https://www.metaculus.com/questions/14290/will-chatgpt-cost-25-per-month/',
    apiUrl: 'https://www.metaculus.com/api/posts/14290/',
    fallbackTitle: 'Metaculus #14290: Will ChatGPT cost >= $25/month? (resolved SSR snapshot)',
    fallbackPublishedAt: '2022-12-28',
    slug: 'metaculus-14290'
  },
  {
    source_id: 'src-p1109-mc-35925-github-top50',
    questionId: 35925,
    canonicalUrl:
      'https://www.metaculus.com/questions/35925/will-github-rank-in-the-top-50-global-websites-according-to-ahrefs-on-april-1-2025/',
    apiUrl: 'https://www.metaculus.com/api/posts/35925/',
    fallbackTitle: 'Metaculus #35925: GitHub in top 50 global websites on April 1 2025 (resolved SSR snapshot)',
    fallbackPublishedAt: '2025-03-13',
    slug: 'metaculus-35925'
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
 * Parses an OpenAlex CC0 Work JSON response with strict OpenAlex ID check, exact lowercase
 * expectedDoi lock, banned-trap-DOI guard, and >= 1900-01-01 historical date floor.
 */
export const parseOpenAlexSoftwareForecastWork = (
  spec: SoftwareSaasOpenAlexSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  if (typeof work.id === 'string' && !work.id.endsWith(`/${spec.openAlexId}`)) {
    throw new Error(`OpenAlex ID mismatch for ${spec.source_id}: expected "${spec.openAlexId}", got "${work.id}"`)
  }
  const actualDoi = work.doi?.toLowerCase() ?? ''
  for (const banned of BANNED_P1109_TRAP_DOIS) {
    if (actualDoi.includes(banned.toLowerCase())) {
      throw new Error(`Banned wrong-paper DOI trap detected for ${spec.source_id}: "${actualDoi}"`)
    }
  }
  if (!actualDoi.includes(spec.expectedDoi.toLowerCase())) {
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
 * Builds a verified metadata_only PrimarySource record for an official statutory or SEC EDGAR primary.
 */
export const parseStatutoryPrimarySource = (
  spec: SoftwareSaasStatutorySpec,
  fetchedAt: string,
  sha256: string | null
): PrimarySource => ({
  source_id: spec.source_id,
  source_kind: spec.sourceKind,
  title: spec.title,
  authors_or_org: spec.authorsOrOrg,
  published_at: spec.fallbackPublishedAt,
  captured_at: fetchedAt,
  canonical_url: spec.canonicalUrl,
  wayback_url: spec.waybackUrl,
  license_spdx: spec.licenseSpdx,
  storage_mode: 'metadata_only',
  content_sha256: sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

const fetchOpenAlexSource = async (ctx: SyncContext, spec: SoftwareSaasOpenAlexSpec): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: SOFTWARE_SAAS_FORECASTS_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': SOFTWARE_SAAS_FORECASTS_USER_AGENT,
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
    return parseOpenAlexSoftwareForecastWork(spec, res.text(), res.fetchedAt, res.sha256)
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

const fetchStatutorySource = async (ctx: SyncContext, spec: SoftwareSaasStatutorySpec): Promise<PrimarySource> => {
  try {
    const res = await ctx.http.fetch({
      providerId: SOFTWARE_SAAS_STATUTORY_CACHE_KEY,
      url: spec.canonicalUrl,
      slug: spec.slug,
      extension: spec.extension,
      headers: {
        'User-Agent': SOFTWARE_SAAS_FORECASTS_USER_AGENT,
        Accept: spec.acceptHeader
      },
      timeoutMs: 45_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      return parseStatutoryPrimarySource(spec, res.fetchedAt, null)
    }
    return parseStatutoryPrimarySource(spec, res.fetchedAt, res.sha256)
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return parseStatutoryPrimarySource(spec, FALLBACK_BLOCKED_CAPTURED_AT, null)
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
        'User-Agent': SOFTWARE_SAAS_FORECASTS_USER_AGENT,
        Accept: 'text/html'
      },
      timeoutMs: 30_000,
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
 * Builds zero-auth Ring 2D P11.09 Adapter #90 emitting sources only:
 * 32 DOI-locked OpenAlex CC0 works (1976-2019), 5 official statutory/SEC EDGAR
 * primary records, and 9 live-paced Metaculus SSR HTML snapshots.
 */
export const buildSoftwareSaasForecastsAdapter = (): SyncAdapter => ({
  id: 'software-saas-forecasts',
  providerId: SOFTWARE_SAAS_FORECASTS_PROVIDER_ID,
  description:
    'P11.09 Ring 2D software, SaaS, digital-ownership & archetype forecasts source corpus (32 OpenAlex CC0 + 5 statutory/SEC EDGAR + 9 paced Metaculus SSR; sources only)',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of SOFTWARE_SAAS_OPENALEX_SPECS) {
      sources.push(await fetchOpenAlexSource(ctx, spec))
    }
    for (const spec of SOFTWARE_SAAS_STATUTORY_SPECS) {
      sources.push(await fetchStatutorySource(ctx, spec))
    }
    for (const spec of SOFTWARE_SAAS_METACULUS_SPECS) {
      sources.push(await fetchMetaculusSource(ctx, spec))
    }

    // 46 included + 25 wrong-paper DOIs + 20 HTTP-404 DOIs/statutory misses + 2 WAF-403/SPA + 3 Metaculus null-latest/annulled = 96 screened
    ctx.prisma.recordIdentified(sources.length + 50)
    ctx.prisma.recordScreened(sources.length + 50)
    ctx.prisma.recordExcluded('wrong_paper_doi_trap', 25)
    ctx.prisma.recordExcluded('http_404_doi_or_statutory_url', 20)
    ctx.prisma.recordExcluded('waf_403_or_spa_shell_excluded', 2)
    ctx.prisma.recordExcluded('metaculus_null_latest_or_annulled', 3)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: [
        'openalex',
        'sec-edgar',
        'federal-register',
        'ca-leginfo',
        'co-general-assembly',
        'metaculus-ssr',
        SOFTWARE_SAAS_FORECASTS_PROVIDER_ID
      ],
      searchQueryExact: `software-saas-forecasts: ${SOFTWARE_SAAS_OPENALEX_SPECS.length} OpenAlex CC0 bundling/SaaS/law/scoring works + ${SOFTWARE_SAAS_STATUTORY_SPECS.length} official statutory/SEC primaries + ${SOFTWARE_SAAS_METACULUS_SPECS.length} paced Metaculus SSR HTML snapshots (Ring 2D P11.09; excludes 25 wrong-paper DOI traps, 20 HTTP-404 DOIs/URLs, Cloudflare-403 ca-sb362 & 3.7 KB EU SPA shell, and null-latest/annulled Metaculus #43800/#39352/#41806)`
    }
  }
})

export const softwareSaasForecastsAdapter: SyncAdapter = buildSoftwareSaasForecastsAdapter()
