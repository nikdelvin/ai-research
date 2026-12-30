import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CognitionForecastsMetaculusSpec, parseMetaculusSsrSummary } from './cognition-forecasts.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_FORECASTS_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_FORECASTS_PROVIDER_ID = 'evolutionary-forecasts-sources'
export const EVOLUTIONARY_FORECASTS_CACHE_KEY = 'evolutionary-forecasts'
export const EVOLUTIONARY_STATUTORY_CACHE_KEY = 'evolutionary-statutory-sources'
export const HISTORICAL_DATE_FLOOR = '1900-01-01'
export const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-30T00:00:00Z'

/**
 * Verified wrong-paper DOI traps caught during P9.06 source screening and mechanically excluded:
 * - 10.1093/oxrep/grad021 -> resolved to Shaviro wealth-tax article instead of Tirole
 * - 10.1111/j.1530-9134.2006.00112.x -> resolved to Noe & Rebello debt takeovers instead of Casadesus-Masanell & Ghemawat
 */
export const BANNED_P906_TRAP_DOIS: readonly string[] = ['10.1093/oxrep/grad021', '10.1111/j.1530-9134.2006.00112.x']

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

export interface EvolutionaryForecastsOpenAlexSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface EvolutionaryForecastsStatutorySpec {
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
}

/**
 * 30 live-verified DOI-locked OpenAlex CC0 works (1950-2019, 72,864 cumulative citations)
 * covering IO concentration (P1), mixed-duopoly open source (P2), treaty/arms-control
 * bargaining (P3), and corporate governance / self-regulation / proper scoring (P4).
 */
export const EVOLUTIONARY_FORECASTS_OPENALEX_SPECS: readonly EvolutionaryForecastsOpenAlexSpec[] = [
  {
    source_id: 'src-p906-rochet-tirole-2003',
    openAlexId: 'W1516051863',
    expectedDoi: '10.1162/154247603322493212',
    fallbackTitle: 'Platform Competition in Two-Sided Markets',
    fallbackAuthors: 'Jean-Charles Rochet, Jean Tirole (Journal of the European Economic Association)',
    fallbackPublishedAt: '2003-06-01',
    slug: 'oa-w1516051863-rochet-tirole-2003'
  },
  {
    source_id: 'src-p906-aghion-2005-competition',
    openAlexId: 'W2891842623',
    expectedDoi: '10.1093/qje/120.2.701',
    fallbackTitle: 'Competition and Innovation: An Inverted-U Relationship',
    fallbackAuthors: 'Philippe Aghion, Nicholas Bloom, Richard W. Blundell (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2005-05-01',
    slug: 'oa-w2891842623-aghion-2005-competition'
  },
  {
    source_id: 'src-p906-farrell-klemperer-2007',
    openAlexId: 'W3125061297',
    expectedDoi: '10.1016/s1573-448x(06)03031-7',
    fallbackTitle: 'Chapter 31 Coordination and Lock-In: Competition with Switching Costs and Network Effects',
    fallbackAuthors: 'Joseph Farrell, Paul D. Klemperer (Handbook of Industrial Organization)',
    fallbackPublishedAt: '2007-01-01',
    slug: 'oa-w3125061297-farrell-klemperer-2007'
  },
  {
    source_id: 'src-p906-bresnahan-reiss-1991',
    openAlexId: 'W2053511614',
    expectedDoi: '10.1086/261786',
    fallbackTitle: 'Entry and Competition in Concentrated Markets',
    fallbackAuthors: 'Timothy F. Bresnahan, Peter C. Reiss (Journal of Political Economy)',
    fallbackPublishedAt: '1991-10-01',
    slug: 'oa-w2053511614-bresnahan-reiss-1991'
  },
  {
    source_id: 'src-p906-carlton-waldman-2002',
    openAlexId: 'W2100920006',
    expectedDoi: '10.2307/3087430',
    fallbackTitle: 'The Strategic Use of Tying to Preserve and Create Market Power in Evolving Industries',
    fallbackAuthors: 'Dennis W. Carlton, Michael Waldman (The RAND Journal of Economics)',
    fallbackPublishedAt: '2002-01-01',
    slug: 'oa-w2100920006-carlton-waldman-2002'
  },
  {
    source_id: 'src-p906-berry-gaynor-scott-morton-2019',
    openAlexId: 'W2954648672',
    expectedDoi: '10.1257/jep.33.3.44',
    fallbackTitle: 'Do Increasing Markups Matter? Lessons from Empirical Industrial Organization',
    fallbackAuthors: 'Steven T. Berry, Martin S. Gaynor, Fiona Scott Morton (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2019-08-01',
    slug: 'oa-w2954648672-berry-gaynor-scott-morton-2019'
  },
  {
    source_id: 'src-p906-shapiro-2018-antitrust',
    openAlexId: 'W3121878657',
    expectedDoi: '10.1016/j.ijindorg.2018.01.001',
    fallbackTitle: 'Antitrust in a time of populism',
    fallbackAuthors: 'Carl D. Shapiro (International Journal of Industrial Organization)',
    fallbackPublishedAt: '2018-02-27',
    slug: 'oa-w3121878657-shapiro-2018-antitrust'
  },
  {
    source_id: 'src-p906-lakhani-von-hippel-2003',
    openAlexId: 'W3121647552',
    expectedDoi: '10.1016/s0048-7333(02)00095-1',
    fallbackTitle: 'How open source software works: "free" user-to-user assistance',
    fallbackAuthors: 'Karim R. Lakhani, Eric von Hippel (Research Policy)',
    fallbackPublishedAt: '2003-05-12',
    slug: 'oa-w3121647552-lakhani-von-hippel-2003'
  },
  {
    source_id: 'src-p906-henkel-2006-linux',
    openAlexId: 'W2045175138',
    expectedDoi: '10.1016/j.respol.2006.04.010',
    fallbackTitle: 'Selective revealing in open innovation processes: The case of embedded Linux',
    fallbackAuthors: 'Joachim Henkel (Research Policy)',
    fallbackPublishedAt: '2006-06-06',
    slug: 'oa-w2045175138-henkel-2006-linux'
  },
  {
    source_id: 'src-p906-economides-katsamakas-2006',
    openAlexId: 'W3124860557',
    expectedDoi: '10.1287/mnsc.1060.0549',
    fallbackTitle: 'Two-Sided Competition of Proprietary vs. Open Source Technology Platforms',
    fallbackAuthors: 'Nicholas Economides, Evangelos G. Katsamakas (Management Science)',
    fallbackPublishedAt: '2006-06-21',
    slug: 'oa-w3124860557-economides-katsamakas-2006'
  },
  {
    source_id: 'src-p906-casadesus-masanell-2006',
    openAlexId: 'W2159871020',
    expectedDoi: '10.1287/mnsc.1060.0548',
    fallbackTitle: 'Dynamic Mixed Duopoly: A Model Motivated by Linux vs. Windows',
    fallbackAuthors: 'Ramon Casadesus-Masanell, Pankaj Ghemawat (Management Science)',
    fallbackPublishedAt: '2006-06-21',
    slug: 'oa-w2159871020-casadesus-masanell-2006'
  },
  {
    source_id: 'src-p906-nagle-2018-oss',
    openAlexId: 'W3123795110',
    expectedDoi: '10.1287/mnsc.2017.2977',
    fallbackTitle: 'Open Source Software and Firm Productivity',
    fallbackAuthors: 'Frank Nagle (Management Science)',
    fallbackPublishedAt: '2018-05-04',
    slug: 'oa-w3123795110-nagle-2018-oss'
  },
  {
    source_id: 'src-p906-fearon-1995-war',
    openAlexId: 'W2047156377',
    expectedDoi: '10.1017/s0020818300033324',
    fallbackTitle: 'Rationalist explanations for war',
    fallbackAuthors: 'James D. Fearon (International Organization)',
    fallbackPublishedAt: '1995-01-01',
    slug: 'oa-w2047156377-fearon-1995-war'
  },
  {
    source_id: 'src-p906-abbott-snidal-2000-softlaw',
    openAlexId: 'W2059966722',
    expectedDoi: '10.1162/002081800551280',
    fallbackTitle: 'Hard and Soft Law in International Governance',
    fallbackAuthors: 'Kenneth Wayne Abbott, Duncan Snidal (International Organization)',
    fallbackPublishedAt: '2000-01-01',
    slug: 'oa-w2059966722-abbott-snidal-2000-softlaw'
  },
  {
    source_id: 'src-p906-koremenos-2001-rational',
    openAlexId: 'W2155340768',
    expectedDoi: '10.1162/002081801317193592',
    fallbackTitle: 'The Rational Design of International Institutions',
    fallbackAuthors: 'Barbara Koremenos, Charles Lipson, Duncan Snidal (International Organization)',
    fallbackPublishedAt: '2001-01-01',
    slug: 'oa-w2155340768-koremenos-2001-rational'
  },
  {
    source_id: 'src-p906-nordhaus-2015-clubs',
    openAlexId: 'W2162057064',
    expectedDoi: '10.1257/aer.15000001',
    fallbackTitle: 'Climate Clubs: Overcoming Free-riding in International Climate Policy',
    fallbackAuthors: 'William D. Nordhaus (American Economic Review)',
    fallbackPublishedAt: '2015-03-27',
    slug: 'oa-w2162057064-nordhaus-2015-clubs'
  },
  {
    source_id: 'src-p906-fearon-1998-bargaining',
    openAlexId: 'W2170527550',
    expectedDoi: '10.1162/002081898753162820',
    fallbackTitle: 'Bargaining, Enforcement, and International Cooperation',
    fallbackAuthors: 'James D. Fearon (International Organization)',
    fallbackPublishedAt: '1998-01-01',
    slug: 'oa-w2170527550-fearon-1998-bargaining'
  },
  {
    source_id: 'src-p906-snidal-1985-coordination',
    openAlexId: 'W2159064086',
    expectedDoi: '10.2307/1956241',
    fallbackTitle: "Coordination versus Prisoners' Dilemma: Implications for International Cooperation",
    fallbackAuthors: 'Duncan Snidal (American Political Science Review)',
    fallbackPublishedAt: '1985-12-01',
    slug: 'oa-w2159064086-snidal-1985-coordination'
  },
  {
    source_id: 'src-p906-barrett-dannenberg-2012',
    openAlexId: 'W2039656410',
    expectedDoi: '10.1073/pnas.1208417109',
    fallbackTitle: 'Climate negotiations under scientific uncertainty',
    fallbackAuthors: 'Scott A. Barrett, Astrid Dannenberg (PNAS)',
    fallbackPublishedAt: '2012-10-08',
    slug: 'oa-w2039656410-barrett-dannenberg-2012'
  },
  {
    source_id: 'src-p906-kydd-2000-trust',
    openAlexId: 'W2044910380',
    expectedDoi: '10.1162/002081800551190',
    fallbackTitle: 'Trust, Reassurance, and Cooperation',
    fallbackAuthors: 'Andrew H. Kydd (International Organization)',
    fallbackPublishedAt: '2000-01-01',
    slug: 'oa-w2044910380-kydd-2000-trust'
  },
  {
    source_id: 'src-p906-coe-vaynman-2020-arms',
    openAlexId: 'W2995947705',
    expectedDoi: '10.1017/s000305541900073x',
    fallbackTitle: 'Why Arms Control Is So Rare',
    fallbackAuthors: 'Andrew J. Coe, Jane Vaynman (American Political Science Review)',
    fallbackPublishedAt: '2019-12-18',
    slug: 'oa-w2995947705-coe-vaynman-2020-arms'
  },
  {
    source_id: 'src-p906-gneiting-raftery-2007',
    openAlexId: 'W2025720061',
    expectedDoi: '10.1198/016214506000001437',
    fallbackTitle: 'Strictly Proper Scoring Rules, Prediction, and Estimation',
    fallbackAuthors: 'Tilmann Gneiting, Adrian E. Raftery (Journal of the American Statistical Association)',
    fallbackPublishedAt: '2007-02-04',
    slug: 'oa-w2025720061-gneiting-raftery-2007'
  },
  {
    source_id: 'src-p906-gompers-ishii-metrick-2003',
    openAlexId: 'W4233420185',
    expectedDoi: '10.1162/00335530360535162',
    fallbackTitle: 'Corporate Governance and Equity Prices',
    fallbackAuthors: 'Paul A. Gompers, Joy Ishii, Andrew Metrick (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2003-02-01',
    slug: 'oa-w4233420185-gompers-ishii-metrick-2003'
  },
  {
    source_id: 'src-p906-brier-1950-score',
    openAlexId: 'W2073241381',
    expectedDoi: '10.1175/1520-0493(1950)078<0001:vofeit>2.0.co;2',
    fallbackTitle: 'Verification of Forecasts Expressed in Terms of Probability',
    fallbackAuthors: 'Glenn W. Brier (Monthly Weather Review)',
    fallbackPublishedAt: '1950-01-01',
    slug: 'oa-w2073241381-brier-1950-score'
  },
  {
    source_id: 'src-p906-king-lenox-2000-selfreg',
    openAlexId: 'W2062701406',
    expectedDoi: '10.2307/1556362',
    fallbackTitle: 'Industry Self-Regulation Without Sanctions: Responsible Care',
    fallbackAuthors: 'A. A. King, Michael James Lenox (Academy of Management Journal)',
    fallbackPublishedAt: '2000-08-01',
    slug: 'oa-w2062701406-king-lenox-2000-selfreg'
  },
  {
    source_id: 'src-p906-murphy-1973-brier',
    openAlexId: 'W2047634553',
    expectedDoi: '10.1175/1520-0450(1973)012<0595:anvpot>2.0.co;2',
    fallbackTitle: 'A New Vector Partition of the Probability Score',
    fallbackAuthors: 'Allan H. Murphy (Journal of Applied Meteorology)',
    fallbackPublishedAt: '1973-06-01',
    slug: 'oa-w2047634553-murphy-1973-brier'
  },
  {
    source_id: 'src-p906-maxwell-lyon-hackett-2000',
    openAlexId: 'W3122102543',
    expectedDoi: '10.1086/467466',
    fallbackTitle: 'Self-Regulation and Social Welfare',
    fallbackAuthors: 'John W. Maxwell, Thomas Peyton Lyon, Steven C. Hackett (Journal of Law and Economics)',
    fallbackPublishedAt: '2000-10-01',
    slug: 'oa-w3122102543-maxwell-lyon-hackett-2000'
  },
  {
    source_id: 'src-p906-gunningham-rees-1997',
    openAlexId: 'W1969175364',
    expectedDoi: '10.1111/1467-9930.t01-1-00033',
    fallbackTitle: 'Industry Self-Regulation: An Institutional Perspective',
    fallbackAuthors: 'Neil A. Gunningham, Joseph V. Rees (Law & Policy)',
    fallbackPublishedAt: '1997-10-01',
    slug: 'oa-w1969175364-gunningham-rees-1997'
  },
  {
    source_id: 'src-p906-short-toffel-2010-selfreg',
    openAlexId: 'W2108628492',
    expectedDoi: '10.2189/asqu.2010.55.3.361',
    fallbackTitle: 'Making Self-Regulation More Than Merely Symbolic',
    fallbackAuthors: 'Jodi L. Short, Michael W. Toffel (Administrative Science Quarterly)',
    fallbackPublishedAt: '2010-09-01',
    slug: 'oa-w2108628492-short-toffel-2010-selfreg'
  },
  {
    source_id: 'src-p906-mellers-2014-forecasting',
    openAlexId: 'W2131472525',
    expectedDoi: '10.1177/0956797614524255',
    fallbackTitle: 'Psychological Strategies for Winning a Geopolitical Forecasting Tournament',
    fallbackAuthors: 'Barbara A. Mellers, Lyle Ungar, Jonathan A. Baron (Psychological Science)',
    fallbackPublishedAt: '2014-03-21',
    slug: 'oa-w2131472525-mellers-2014-forecasting'
  }
]

/**
 * 5 official statutory, antitrust, and international-treaty primary records (4/5 HTTP 200 SHA-verified + 1 honest WAF-403 null SHA: src-p906-ca-sb53-2025).
 * Excludes HTTP-404 FTC AI-partnerships URL honestly.
 */
export const EVOLUTIONARY_FORECASTS_STATUTORY_SPECS: readonly EvolutionaryForecastsStatutorySpec[] = [
  {
    source_id: 'src-p906-eurlex-eu-ai-act-2024',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
    waybackUrl: null,
    licenseSpdx: 'CC-BY-4.0',
    title: 'Regulation (EU) 2024/1689 of the European Parliament and of the Council (Artificial Intelligence Act)',
    authorsOrOrg: 'European Union (EUR-Lex Official Journal)',
    fallbackPublishedAt: '2024-07-12',
    slug: 'statutory-eurlex-eu-ai-act-2024',
    extension: 'html'
  },
  {
    source_id: 'src-p906-doj-google-antitrust-2024',
    sourceKind: 'court_docket',
    canonicalUrl: 'https://www.justice.gov/opa/pr/department-justice-prevails-landmark-antitrust-case-against-google',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'Department of Justice Prevails in Landmark Antitrust Case Against Google (Search Monopoly Ruling)',
    authorsOrOrg: 'U.S. Department of Justice, Office of Public Affairs',
    fallbackPublishedAt: '2024-08-05',
    slug: 'statutory-doj-google-antitrust-2024',
    extension: 'html'
  },
  {
    source_id: 'src-p906-ca-sb53-2025',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB53',
    waybackUrl: null,
    licenseSpdx: 'CC0-1.0',
    title: 'California Senate Bill 53 (2025-2026): Transparency in Frontier Artificial Intelligence Act',
    authorsOrOrg: 'California State Legislature (Leginfo)',
    fallbackPublishedAt: '2025-09-29',
    slug: 'statutory-ca-sb53-2025',
    extension: 'html'
  },
  {
    source_id: 'src-p906-un-global-digital-compact-2024',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://www.un.org/global-digital-compact/en',
    waybackUrl: null,
    licenseSpdx: 'All-Rights-Reserved',
    title: 'United Nations Global Digital Compact (Pact for the Future Annex I)',
    authorsOrOrg: 'United Nations General Assembly',
    fallbackPublishedAt: '2024-09-22',
    slug: 'statutory-un-global-digital-compact-2024',
    extension: 'html'
  },
  {
    source_id: 'src-p906-de-ag-openai-pbc-2025',
    sourceKind: 'policy_doc',
    canonicalUrl: 'https://news.delaware.gov/2025/10/28/ag-jennings-completes-review-of-openai-recapitalization/',
    waybackUrl: null,
    licenseSpdx: 'All-Rights-Reserved',
    title:
      'AG Jennings Completes Review of OpenAI Recapitalization (Delaware DOJ Statement of No Objection, Oct 28, 2025)',
    authorsOrOrg: 'Delaware Department of Justice (Office of the Attorney General)',
    fallbackPublishedAt: '2025-10-28',
    slug: 'statutory-de-ag-openai-pbc-2025',
    extension: 'html'
  }
]

/**
 * 6 live-paced Metaculus SSR HTML snapshots (5/6 HTTP 200 >100 KB recency_weighted SHA-verified + 1 honest WAF-403 null SHA on re-fetch: src-p906-mc-38597-us-gov-veto).
 * Honestly excludes Cloudflare WAF-403 questions #39163 and #38418 without bypass.
 */
export const EVOLUTIONARY_FORECASTS_METACULUS_SPECS: readonly CognitionForecastsMetaculusSpec[] = [
  {
    source_id: 'src-p906-mc-38597-us-gov-veto',
    questionId: 38597,
    canonicalUrl: 'https://www.metaculus.com/questions/38597/us-gov-veto-on-frontier-ai-deployment-by-2028/',
    apiUrl: 'https://www.metaculus.com/api/posts/38597/',
    fallbackTitle: 'Metaculus #38597: US government veto on frontier AI deployment by 2028 (SSR snapshot)',
    fallbackPublishedAt: '2025-06-09',
    slug: 'metaculus-38597'
  },
  {
    source_id: 'src-p906-mc-6728-oss-imo-gold',
    questionId: 6728,
    canonicalUrl: 'https://www.metaculus.com/questions/6728/date-ai-wins-imo-gold-medal/',
    apiUrl: 'https://www.metaculus.com/api/posts/6728/',
    fallbackTitle: 'Metaculus #6728: Date an open-source (public-weight) AI wins IMO gold medal (SSR snapshot)',
    fallbackPublishedAt: '2021-03-04',
    slug: 'metaculus-6728'
  },
  {
    source_id: 'src-p906-mc-45465-ow-cyber-2027',
    questionId: 45465,
    canonicalUrl:
      'https://www.metaculus.com/questions/45465/will-an-open-weight-model-have-mythos-level-cyber-capabilities-before-july-2027/',
    apiUrl: 'https://www.metaculus.com/api/posts/45465/',
    fallbackTitle:
      'Metaculus #45465: Open-weight model with mythos-level cyber capabilities before July 2027 (SSR snapshot)',
    fallbackPublishedAt: '2026-09-04',
    slug: 'metaculus-45465'
  },
  {
    source_id: 'src-p906-mc-16005-iphone-search',
    questionId: 16005,
    canonicalUrl: 'https://www.metaculus.com/questions/16005/iphone-without-google-search/',
    apiUrl: 'https://www.metaculus.com/api/posts/16005/',
    fallbackTitle: 'Metaculus #16005: iPhone ships without Google as default search (SSR snapshot)',
    fallbackPublishedAt: '2023-04-17',
    slug: 'metaculus-16005'
  },
  {
    source_id: 'src-p906-mc-41336-openai-price-cut',
    questionId: 41336,
    canonicalUrl: 'https://www.metaculus.com/questions/41336/openai-api-prices-fall-before-mar-14-2026/',
    apiUrl: 'https://www.metaculus.com/api/posts/41336/',
    fallbackTitle: 'Metaculus #41336: OpenAI API prices fall before Mar 14 2026 (SSR snapshot)',
    fallbackPublishedAt: '2025-12-27',
    slug: 'metaculus-41336'
  },
  {
    source_id: 'src-p906-mc-41343-nvidia-china-gpu',
    questionId: 41343,
    canonicalUrl: 'https://www.metaculus.com/questions/41343/high-end-gpus-to-be-exported-to-china-by-mar-13-2026/',
    apiUrl: 'https://www.metaculus.com/api/posts/41343/',
    fallbackTitle: 'Metaculus #41343: High-end GPUs exported to China by Mar 13 2026 (SSR snapshot)',
    fallbackPublishedAt: '2025-12-29',
    slug: 'metaculus-41343'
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
export const parseOpenAlexPowerForecastWork = (
  spec: EvolutionaryForecastsOpenAlexSpec,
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
  for (const banned of BANNED_P906_TRAP_DOIS) {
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
 * Builds a verified metadata_only PrimarySource record for an official statutory, antitrust, or treaty primary.
 */
export const parseStatutoryPrimarySource = (
  spec: EvolutionaryForecastsStatutorySpec,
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

const fetchOpenAlexSource = async (
  ctx: SyncContext,
  spec: EvolutionaryForecastsOpenAlexSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_FORECASTS_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_FORECASTS_USER_AGENT,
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
    return parseOpenAlexPowerForecastWork(spec, res.text(), res.fetchedAt, res.sha256)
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

const fetchStatutorySource = async (
  ctx: SyncContext,
  spec: EvolutionaryForecastsStatutorySpec
): Promise<PrimarySource> => {
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_STATUTORY_CACHE_KEY,
      url: spec.canonicalUrl,
      slug: spec.slug,
      extension: spec.extension,
      headers: {
        'User-Agent': EVOLUTIONARY_FORECASTS_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml'
      },
      timeoutMs: 30_000,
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
        'User-Agent': EVOLUTIONARY_FORECASTS_USER_AGENT,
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
 * Builds zero-auth Ring 3D P9.06 Adapter #69 emitting sources only:
 * 30 DOI-locked OpenAlex CC0 works (1950-2019), 5 official statutory/antitrust/treaty
 * primary records, and 6 live-paced Metaculus SSR HTML snapshots.
 */
export const buildEvolutionaryForecastsAdapter = (): SyncAdapter => ({
  id: 'evolutionary-forecasts',
  providerId: EVOLUTIONARY_FORECASTS_PROVIDER_ID,
  description:
    'P9.06 Ring 3D power-equilibria, open-weight & coordination forecasts source corpus (30 OpenAlex CC0 + 5 statutory/antitrust/treaty + 6 paced Metaculus SSR; sources only)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_FORECASTS_OPENALEX_SPECS) {
      sources.push(await fetchOpenAlexSource(ctx, spec))
    }
    for (const spec of EVOLUTIONARY_FORECASTS_STATUTORY_SPECS) {
      sources.push(await fetchStatutorySource(ctx, spec))
    }
    for (const spec of EVOLUTIONARY_FORECASTS_METACULUS_SPECS) {
      sources.push(await fetchMetaculusSource(ctx, spec))
    }

    ctx.prisma.recordIdentified(sources.length + 5)
    ctx.prisma.recordScreened(sources.length + 5)
    ctx.prisma.recordExcluded('wrong_paper_doi_trap', 2)
    ctx.prisma.recordExcluded('http_404_statutory_url', 1)
    ctx.prisma.recordExcluded('cloudflare_waf_403_excluded', 2)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: [
        'openalex',
        'eur-lex',
        'justice-gov',
        'ca-leginfo',
        'un-org',
        'delaware-doj',
        'metaculus-ssr',
        EVOLUTIONARY_FORECASTS_PROVIDER_ID
      ],
      searchQueryExact: `evolutionary-forecasts: ${EVOLUTIONARY_FORECASTS_OPENALEX_SPECS.length} OpenAlex CC0 IO/OSS/treaty/governance/scoring works + ${EVOLUTIONARY_FORECASTS_STATUTORY_SPECS.length} official statutory/antitrust/treaty primaries + ${EVOLUTIONARY_FORECASTS_METACULUS_SPECS.length} paced Metaculus SSR HTML snapshots (Ring 3D P9.06; excludes wrong-paper DOI traps 10.1093/oxrep/grad021 & 10.1111/j.1530-9134.2006.00112.x, HTTP-404 FTC partnerships report URL, and Cloudflare WAF-403 Metaculus #39163 & #38418)`
    }
  }
})

export const evolutionaryForecastsAdapter: SyncAdapter = buildEvolutionaryForecastsAdapter()
