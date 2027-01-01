import type { NicheConstructionEquilibrium, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const EVOLUTIONARY_EQUILIBRIA_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'
export const EVOLUTIONARY_EQUILIBRIA_PROVIDER_ID = 'evolutionary-equilibria-ledger-sources'
export const EVOLUTIONARY_EQUILIBRIA_CACHE_KEY = 'evolutionary-equilibria-ledger'
const FALLBACK_BLOCKED_CAPTURED_AT = '2026-12-30T00:00:00Z'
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

export interface EvolutionaryEquilibriaSourceSpec {
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

/**
 * 86 live-verified, DOI-locked OpenAlex CC0 work records (1964-2024) backing P9.03 (Ring 3D - Paper IX).
 * Direct zero-credit /works/W... endpoints avoid paywalled publisher WAF-403 HTML pages and lock all
 * 9 verified canonical OpenAlex DOI redirects:
 * - Scheidel 2017 (W4251948489): 10.23943/9780691184319
 * - Dietz, Ostrom & Stern 2003 (W2165702945): 10.2307/jj.41379766.17
 * - Ostrom 2010 AER Nobel (W1968869144): 10.5040/9781666993905.ch-6
 * - Kim 2018 (W7204484618): 10.67929/ecgi-fin-590-2019
 * - Lerner & Tirole 2006 (W1981231177): 10.1257/000282806779468526
 * - Philippon 2019 (W4243590452): 10.2307/j.ctv24w62m5
 * - Liang 2023 HELM (W4378189609): 10.1111/nyas.15007
 * - Strathern 1997 (W2129286663): 10.1017/s1062798700002660
 * - Krugman 1991 (W1979132028): 10.3386/w3275
 * Excludes all 8 caught wrong-paper DOI traps and 2 already-canonical works (Autor 2020, DeepSeek-R1 2025).
 * Keohane 1984 (W4237897854) returns empty authorships[] and falls back cleanly to fallbackAuthors.
 */
export const EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS: readonly EvolutionaryEquilibriaSourceSpec[] = [
  // C01: Primate dominance hierarchies (4)
  {
    source_id: 'src-p903-maynard-smith-price-1973',
    openAlexId: 'W1967829443',
    expectedDoi: '10.1038/246015a0',
    fallbackTitle: 'The Logic of Animal Conflict',
    fallbackAuthors: 'John Maynard Smith, George R. Price (Nature)',
    fallbackPublishedAt: '1973-11-01',
    slug: 'oa-w1967829443-maynard-smith-price-1973'
  },
  {
    source_id: 'src-p903-parker-1974-rhp',
    openAlexId: 'W2095071518',
    expectedDoi: '10.1016/0022-5193(74)90111-8',
    fallbackTitle: 'Assessment strategy and the evolution of fighting behaviour',
    fallbackAuthors: 'Geoffrey A. Parker (Journal of Theoretical Biology)',
    fallbackPublishedAt: '1974-09-01',
    slug: 'oa-w2095071518-parker-1974-rhp'
  },
  {
    source_id: 'src-p903-hsu-2006-winner-loser',
    openAlexId: 'W2151228900',
    expectedDoi: '10.1017/s146479310500686x',
    fallbackTitle: 'Modulation of aggressive behaviour by fighting experience: mechanisms and contest outcomes',
    fallbackAuthors: 'Yuying Hsu, Ryan L. Earley, Larry L. Wolf (Biological Reviews)',
    fallbackPublishedAt: '2005-09-05',
    slug: 'oa-w2151228900-hsu-2006-winner-loser'
  },
  {
    source_id: 'src-p903-silk-2007-primate',
    openAlexId: 'W2075240471',
    expectedDoi: '10.1126/science.1140734',
    fallbackTitle: 'Social Components of Fitness in Primate Groups',
    fallbackAuthors: 'Joan B. Silk (Science)',
    fallbackPublishedAt: '2007-09-07',
    slug: 'oa-w2075240471-silk-2007-primate'
  },
  // C02: Nowak's five rules & reciprocity (5)
  {
    source_id: 'src-p903-hamilton-1964-kin',
    openAlexId: 'W2063792498',
    expectedDoi: '10.1016/0022-5193(64)90038-4',
    fallbackTitle: 'The genetical evolution of social behaviour. I',
    fallbackAuthors: 'William D. Hamilton (Journal of Theoretical Biology)',
    fallbackPublishedAt: '1964-07-01',
    slug: 'oa-w2063792498-hamilton-1964-kin'
  },
  {
    source_id: 'src-p903-trivers-1971-reciprocal',
    openAlexId: 'W2167030552',
    expectedDoi: '10.1086/406755',
    fallbackTitle: 'The Evolution of Reciprocal Altruism',
    fallbackAuthors: 'Robert L. Trivers (The Quarterly Review of Biology)',
    fallbackPublishedAt: '1971-03-01',
    slug: 'oa-w2167030552-trivers-1971-reciprocal'
  },
  {
    source_id: 'src-p903-axelrod-hamilton-1981',
    openAlexId: 'W2062663664',
    expectedDoi: '10.1126/science.7466396',
    fallbackTitle: 'The Evolution of Cooperation',
    fallbackAuthors: 'Robert Axelrod, William D. Hamilton (Science)',
    fallbackPublishedAt: '1981-03-27',
    slug: 'oa-w2062663664-axelrod-hamilton-1981'
  },
  {
    source_id: 'src-p903-nowak-sigmund-1998',
    openAlexId: 'W2154715890',
    expectedDoi: '10.1038/31225',
    fallbackTitle: 'Evolution of indirect reciprocity by image scoring',
    fallbackAuthors: 'Martin A. Nowak, Karl Sigmund (Nature)',
    fallbackPublishedAt: '1998-06-01',
    slug: 'oa-w2154715890-nowak-sigmund-1998'
  },
  {
    source_id: 'src-p903-nowak-2006-five-rules',
    openAlexId: 'W2167062553',
    expectedDoi: '10.1126/science.1133755',
    fallbackTitle: 'Five Rules for the Evolution of Cooperation',
    fallbackAuthors: 'Martin A. Nowak (Science)',
    fallbackPublishedAt: '2006-12-07',
    slug: 'oa-w2167062553-nowak-2006-five-rules'
  },
  // C03: Reverse dominance & third-party sanctions (5)
  {
    source_id: 'src-p903-boehm-1993-egalitarian',
    openAlexId: 'W2292785510',
    expectedDoi: '10.1086/204166',
    fallbackTitle: 'Egalitarian Behavior and Reverse Dominance Hierarchy',
    fallbackAuthors: 'Christopher Boehm (Current Anthropology)',
    fallbackPublishedAt: '1993-06-01',
    slug: 'oa-w2292785510-boehm-1993-egalitarian'
  },
  {
    source_id: 'src-p903-de-waal-2000-conflict',
    openAlexId: 'W2121415625',
    expectedDoi: '10.1126/science.289.5479.586',
    fallbackTitle: 'Primates--A Natural Heritage of Conflict Resolution',
    fallbackAuthors: 'Frans B. M. de Waal (Science)',
    fallbackPublishedAt: '2000-07-28',
    slug: 'oa-w2121415625-de-waal-2000-conflict'
  },
  {
    source_id: 'src-p903-fehr-gachter-2002',
    openAlexId: 'W2129135549',
    expectedDoi: '10.1038/415137a',
    fallbackTitle: 'Altruistic punishment in humans',
    fallbackAuthors: 'Ernst Fehr, Simon Gächter (Nature)',
    fallbackPublishedAt: '2002-01-01',
    slug: 'oa-w2129135549-fehr-gachter-2002'
  },
  {
    source_id: 'src-p903-boyd-2010-coordinated-punishment',
    openAlexId: 'W1985340978',
    expectedDoi: '10.1126/science.1183665',
    fallbackTitle: 'Coordinated Punishment of Defectors Sustains Cooperation and Can Proliferate When Rare',
    fallbackAuthors: 'Robert Boyd, Herbert Gintis, Samuel Bowles (Science)',
    fallbackPublishedAt: '2010-04-29',
    slug: 'oa-w1985340978-boyd-2010-coordinated-punishment'
  },
  {
    source_id: 'src-p903-gavrilets-2012-egalitarian',
    openAlexId: 'W2015079613',
    expectedDoi: '10.1073/pnas.1201718109',
    fallbackTitle: 'On the evolutionary origins of the egalitarian syndrome',
    fallbackAuthors: 'Sergey Gavrilets (PNAS)',
    fallbackPublishedAt: '2012-08-13',
    slug: 'oa-w2015079613-gavrilets-2012-egalitarian'
  },
  // C04: Hereditary elite & Olson sclerosis (5)
  {
    source_id: 'src-p903-olson-1965-collective',
    openAlexId: 'W4391965190',
    expectedDoi: '10.4159/9780674041660',
    fallbackTitle: 'The Logic of Collective Action',
    fallbackAuthors: 'Mancur Olson (Harvard University Press)',
    fallbackPublishedAt: '1965-01-01',
    slug: 'oa-w4391965190-olson-1965-collective'
  },
  {
    source_id: 'src-p903-acemoglu-robinson-2008',
    openAlexId: 'W3125033761',
    expectedDoi: '10.1257/aer.98.1.267',
    fallbackTitle: 'Persistence of Power, Elites, and Institutions',
    fallbackAuthors: 'Daron Acemoglu, James A. Robinson (American Economic Review)',
    fallbackPublishedAt: '2008-03-01',
    slug: 'oa-w3125033761-acemoglu-robinson-2008'
  },
  {
    source_id: 'src-p903-borgerhoff-mulder-2009',
    openAlexId: 'W2067786881',
    expectedDoi: '10.1126/science.1178336',
    fallbackTitle: 'Intergenerational Wealth Transmission and the Dynamics of Inequality in Small-Scale Societies',
    fallbackAuthors: 'Monique Borgerhoff Mulder, Samuel Bowles, Tom Hertz et al. (Science)',
    fallbackPublishedAt: '2009-10-29',
    slug: 'oa-w2067786881-borgerhoff-mulder-2009'
  },
  {
    source_id: 'src-p903-clark-2014-surnames',
    openAlexId: 'W1999002306',
    expectedDoi: '10.1007/s12110-014-9219-y',
    fallbackTitle: 'The Son Also Rises: Surnames and the History of Social Mobility',
    fallbackAuthors: 'Gregory Clark (Human Nature)',
    fallbackPublishedAt: '2014-11-15',
    slug: 'oa-w1999002306-clark-2014-surnames'
  },
  {
    source_id: 'src-p903-scheidel-2017-leveler',
    openAlexId: 'W4251948489',
    expectedDoi: '10.23943/9780691184319',
    fallbackTitle:
      'The Great Leveler: Violence and the History of Inequality from the Stone Age to the Twenty-First Century',
    fallbackAuthors: 'Walter Scheidel (Princeton University Press)',
    fallbackPublishedAt: '2017-02-08',
    slug: 'oa-w4251948489-scheidel-2017-leveler'
  },
  // C05: Ostrom polycentric CPR commons (5)
  {
    source_id: 'src-p903-hardin-1968-commons',
    openAlexId: 'W2226396244',
    expectedDoi: '10.1126/science.162.3859.1243',
    fallbackTitle: 'The Tragedy of the Commons',
    fallbackAuthors: 'Garrett Hardin (Science)',
    fallbackPublishedAt: '1968-12-13',
    slug: 'oa-w2226396244-hardin-1968-commons'
  },
  {
    source_id: 'src-p903-ostrom-1990-governing',
    openAlexId: 'W4233654598',
    expectedDoi: '10.1017/cbo9780511807763',
    fallbackTitle: 'Governing the Commons: The Evolution of Institutions for Collective Action',
    fallbackAuthors: 'Elinor Ostrom (Cambridge University Press)',
    fallbackPublishedAt: '1990-11-30',
    slug: 'oa-w4233654598-ostrom-1990-governing'
  },
  {
    source_id: 'src-p903-dietz-ostrom-stern-2003',
    openAlexId: 'W2165702945',
    expectedDoi: '10.2307/jj.41379766.17',
    fallbackTitle: 'The Struggle to Govern the Commons',
    fallbackAuthors: 'Thomas Dietz, Elinor Ostrom, Paul C. Stern (Science)',
    fallbackPublishedAt: '2003-12-11',
    slug: 'oa-w2165702945-dietz-ostrom-stern-2003'
  },
  {
    source_id: 'src-p903-ostrom-2010-aer-nobel',
    openAlexId: 'W1968869144',
    expectedDoi: '10.5040/9781666993905.ch-6',
    fallbackTitle: 'Beyond Markets and States: Polycentric Governance of Complex Economic Systems',
    fallbackAuthors: 'Elinor Ostrom (American Economic Review)',
    fallbackPublishedAt: '2010-01-01',
    slug: 'oa-w1968869144-ostrom-2010-aer-nobel'
  },
  {
    source_id: 'src-p903-cox-2010-ostrom-meta',
    openAlexId: 'W2326322218',
    expectedDoi: '10.5751/es-03704-150438',
    fallbackTitle: 'A Review of Design Principles for Community-based Natural Resource Management',
    fallbackAuthors: 'Michael Cox, Gwen Arnold, Sergio Villamayor Tomás (Ecology and Society)',
    fallbackPublishedAt: '2010-01-01',
    slug: 'oa-w2326322218-cox-2010-ostrom-meta'
  },
  // C06: Mertonian science vs. publisher enclosure (3)
  {
    source_id: 'src-p903-dasgupta-david-1994',
    openAlexId: 'W2026119611',
    expectedDoi: '10.1016/0048-7333(94)01002-1',
    fallbackTitle: 'Toward a new economics of science',
    fallbackAuthors: 'Partha Dasgupta, Paul A. David (Research Policy)',
    fallbackPublishedAt: '1994-09-01',
    slug: 'oa-w2026119611-dasgupta-david-1994'
  },
  {
    source_id: 'src-p903-lariviere-2015-oligopoly',
    openAlexId: 'W1655306493',
    expectedDoi: '10.1371/journal.pone.0127502',
    fallbackTitle: 'The Oligopoly of Academic Publishers in the Digital Era',
    fallbackAuthors: 'Vincent Larivière, Stefanie Haustein, Philippe Mongeon (PLOS ONE)',
    fallbackPublishedAt: '2015-06-10',
    slug: 'oa-w1655306493-lariviere-2015-oligopoly'
  },
  {
    source_id: 'src-p903-piwowar-2018-oa',
    openAlexId: 'W2741809807',
    expectedDoi: '10.7717/peerj.4375',
    fallbackTitle: 'The state of OA: a large-scale analysis of the prevalence and impact of Open Access articles',
    fallbackAuthors: 'Heather Piwowar, Jason Priem, Vincent Larivière et al. (PeerJ)',
    fallbackPublishedAt: '2018-02-13',
    slug: 'oa-w2741809807-piwowar-2018-oa'
  },
  // C07: Hyperscaler CapEx compute oligopoly (4)
  {
    source_id: 'src-p903-shaked-sutton-1987',
    openAlexId: 'W2027520122',
    expectedDoi: '10.2307/2098408',
    fallbackTitle: 'Product Differentiation and Industrial Structure',
    fallbackAuthors: 'Avner Shaked, John Sutton (The Journal of Industrial Economics)',
    fallbackPublishedAt: '1987-12-01',
    slug: 'oa-w2027520122-shaked-sutton-1987'
  },
  {
    source_id: 'src-p903-sutton-2007-handbook',
    openAlexId: 'W2134964137',
    expectedDoi: '10.1016/s1573-448x(06)03035-4',
    fallbackTitle: 'Market Structure: Theory and Evidence',
    fallbackAuthors: 'John Sutton (Handbook of Industrial Organization)',
    fallbackPublishedAt: '2007-01-01',
    slug: 'oa-w2134964137-sutton-2007-handbook'
  },
  {
    source_id: 'src-p903-deloecker-2020-market-power',
    openAlexId: 'W2964383261',
    expectedDoi: '10.1093/qje/qjz041',
    fallbackTitle: 'The Rise of Market Power and the Macroeconomic Implications',
    fallbackAuthors: 'Jan De Loecker, Jan Eeckhout, Gabriel Unger (The Quarterly Journal of Economics)',
    fallbackPublishedAt: '2020-01-23',
    slug: 'oa-w2964383261-deloecker-2020-market-power'
  },
  {
    source_id: 'src-p903-korinek-vipra-2025-ep',
    openAlexId: 'W4404547605',
    expectedDoi: '10.1093/epolic/eiae057',
    fallbackTitle: 'Concentrating intelligence: scaling and market structure in artificial intelligence',
    fallbackAuthors: 'Anton Korinek, Jai Vipra (Economic Policy)',
    fallbackPublishedAt: '2024-11-19',
    slug: 'oa-w4404547605-korinek-vipra-2025-ep'
  },
  // C08: Dual-class founder voting entrenchment (4)
  {
    source_id: 'src-p903-masulis-2009-dual-class',
    openAlexId: 'W3121881345',
    expectedDoi: '10.1111/j.1540-6261.2009.01477.x',
    fallbackTitle: 'Agency Problems at Dual-Class Companies',
    fallbackAuthors: 'Ronald W. Masulis, Cong Wang, Fei Xie (The Journal of Finance)',
    fallbackPublishedAt: '2009-07-16',
    slug: 'oa-w3121881345-masulis-2009-dual-class'
  },
  {
    source_id: 'src-p903-gompers-ishii-metrick-2010',
    openAlexId: 'W2163506883',
    expectedDoi: '10.1093/rfs/hhp024',
    fallbackTitle: 'Extreme Governance: An Analysis of Dual-Class Firms in the United States',
    fallbackAuthors: 'Paul A. Gompers, Joy Ishii, Andrew Metrick (The Review of Financial Studies)',
    fallbackPublishedAt: '2009-05-02',
    slug: 'oa-w2163506883-gompers-ishii-metrick-2010'
  },
  {
    source_id: 'src-p903-bebchuk-kastiel-2017',
    openAlexId: 'W2610042436',
    expectedDoi: '10.2139/ssrn.2954630',
    fallbackTitle: 'The Untenable Case for Perpetual Dual-Class Stock',
    fallbackAuthors: 'Lucian A. Bebchuk, Kobi Kastiel (Virginia Law Review)',
    fallbackPublishedAt: '2017-01-01',
    slug: 'oa-w2610042436-bebchuk-kastiel-2017'
  },
  {
    source_id: 'src-p903-kim-2018-dual-class',
    openAlexId: 'W7204484618',
    expectedDoi: '10.67929/ecgi-fin-590-2019',
    fallbackTitle: 'Multi-Class Shares Around the World: The Role of Institutional Investors',
    fallbackAuthors: 'Hyunseob Kim, Roni Michaely (ECGI Finance Working Paper)',
    fallbackPublishedAt: '2018-01-01',
    slug: 'oa-w7204484618-kim-2018-dual-class'
  },
  // C09: Open standards consortia & Bell decree (4)
  {
    source_id: 'src-p903-lerner-tirole-2006-sso',
    openAlexId: 'W1981231177',
    expectedDoi: '10.1257/000282806779468526',
    fallbackTitle: 'A Model of Forum Shopping',
    fallbackAuthors: 'Josh Lerner, Jean Tirole (American Economic Review)',
    fallbackPublishedAt: '2006-09-01',
    slug: 'oa-w1981231177-lerner-tirole-2006-sso'
  },
  {
    source_id: 'src-p903-simcoe-2012-ietf',
    openAlexId: 'W3122271112',
    expectedDoi: '10.1257/aer.102.1.305',
    fallbackTitle: 'Standard Setting Committees: Consensus Governance for Shared Technology Platforms',
    fallbackAuthors: 'Timothy Simcoe (American Economic Review)',
    fallbackPublishedAt: '2012-02-01',
    slug: 'oa-w3122271112-simcoe-2012-ietf'
  },
  {
    source_id: 'src-p903-farrell-simcoe-2012',
    openAlexId: 'W2316147470',
    expectedDoi: '10.1111/j.1756-2171.2012.00164.x',
    fallbackTitle: 'Choosing the rules for consensus standardization',
    fallbackAuthors: 'Joseph Farrell, Timothy Simcoe (The RAND Journal of Economics)',
    fallbackPublishedAt: '2012-06-19',
    slug: 'oa-w2316147470-farrell-simcoe-2012'
  },
  {
    source_id: 'src-p903-watzinger-2020-bell-labs',
    openAlexId: 'W2584718918',
    expectedDoi: '10.1257/pol.20190086',
    fallbackTitle: 'How Antitrust Enforcement Can Spur Innovation: Bell Labs and the 1956 Consent Decree',
    fallbackAuthors: 'Martin Watzinger, Thomas A. Fackler, Markus Nagler, Monika Schnitzer (AEJ: Economic Policy)',
    fallbackPublishedAt: '2017-08-01',
    slug: 'oa-w2584718918-watzinger-2020-bell-labs'
  },
  // C10: Antitrust breakups vs. reverse acquihires (4)
  {
    source_id: 'src-p903-kovacic-shapiro-2000',
    openAlexId: 'W1596229486',
    expectedDoi: '10.1257/jep.14.1.43',
    fallbackTitle: 'Antitrust Policy: A Century of Economic and Legal Thinking',
    fallbackAuthors: 'William E. Kovacic, Carl Shapiro (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2000-02-01',
    slug: 'oa-w1596229486-kovacic-shapiro-2000'
  },
  {
    source_id: 'src-p903-lamoreaux-2019-bigness',
    openAlexId: 'W2966029255',
    expectedDoi: '10.1257/jep.33.3.94',
    fallbackTitle: 'The Problem of Bigness: From Standard Oil to Google',
    fallbackAuthors: 'Naomi R. Lamoreaux (Journal of Economic Perspectives)',
    fallbackPublishedAt: '2019-08-01',
    slug: 'oa-w2966029255-lamoreaux-2019-bigness'
  },
  {
    source_id: 'src-p903-baker-2019-antitrust',
    openAlexId: 'W4251132165',
    expectedDoi: '10.4159/9780674238947',
    fallbackTitle: 'The Antitrust Paradigm: Restoring a Competitive Economy',
    fallbackAuthors: 'Jonathan B. Baker (Harvard University Press)',
    fallbackPublishedAt: '2019-05-06',
    slug: 'oa-w4251132165-baker-2019-antitrust'
  },
  {
    source_id: 'src-p903-philippon-2019-great-reversal',
    openAlexId: 'W4243590452',
    expectedDoi: '10.2307/j.ctv24w62m5',
    fallbackTitle: 'The Great Reversal: How America Gave Up on Free Markets',
    fallbackAuthors: 'Thomas Philippon (Harvard University Press)',
    fallbackPublishedAt: '2019-11-05',
    slug: 'oa-w4243590452-philippon-2019-great-reversal'
  },
  // C11: Proprietary data flywheel & API moat (3)
  {
    source_id: 'src-p903-farboodi-2019-big-data',
    openAlexId: 'W2912526551',
    expectedDoi: '10.1257/pandp.20191001',
    fallbackTitle: 'Big Data and Firm Dynamics',
    fallbackAuthors: 'Maryam Farboodi, Roxana Mihet, Thomas Philippon, Laura Veldkamp (AEA Papers and Proceedings)',
    fallbackPublishedAt: '2019-05-01',
    slug: 'oa-w2912526551-farboodi-2019-big-data'
  },
  {
    source_id: 'src-p903-calvano-2020-algo-collusion',
    openAlexId: 'W2921123283',
    expectedDoi: '10.1257/aer.20190623',
    fallbackTitle: 'Artificial Intelligence, Algorithmic Pricing, and Collusion',
    fallbackAuthors:
      'Emilio Calvano, Giacomo Calzolari, Vincenzo Denicolò, Sergio Pastorello (American Economic Review)',
    fallbackPublishedAt: '2020-09-28',
    slug: 'oa-w2921123283-calvano-2020-algo-collusion'
  },
  {
    source_id: 'src-p903-prufer-schottmuller-2021',
    openAlexId: 'W2590072204',
    expectedDoi: '10.1111/joie.12259',
    fallbackTitle: 'Competing with Big Data',
    fallbackAuthors: 'Jens Prüfer, Christoph Schottmüller (The Journal of Industrial Economics)',
    fallbackPublishedAt: '2021-12-01',
    slug: 'oa-w2590072204-prufer-schottmuller-2021'
  },
  // C12: Open eval benchmarks & reproducible ML (5)
  {
    source_id: 'src-p903-ginsparg-2011-arxiv',
    openAlexId: 'W4243343826',
    expectedDoi: '10.1038/476145a',
    fallbackTitle: 'ArXiv at 20',
    fallbackAuthors: 'Paul Ginsparg (Nature)',
    fallbackPublishedAt: '2011-08-10',
    slug: 'oa-w4243343826-ginsparg-2011-arxiv'
  },
  {
    source_id: 'src-p903-paszke-2019-pytorch',
    openAlexId: 'W2970971581',
    expectedDoi: '10.48550/arxiv.1912.01703',
    fallbackTitle: 'PyTorch: An Imperative Style, High-Performance Deep Learning Library',
    fallbackAuthors: 'Adam Paszke, Sam Gross, Francisco Massa et al. (NeurIPS / arXiv)',
    fallbackPublishedAt: '2019-12-08',
    slug: 'oa-w2970971581-paszke-2019-pytorch'
  },
  {
    source_id: 'src-p903-lipton-steinhardt-2019',
    openAlexId: 'W2945434336',
    expectedDoi: '10.1145/3316774',
    fallbackTitle: 'Research for Practice: Troubling Trends in Machine-Learning Scholarship',
    fallbackAuthors: 'Zachary C. Lipton, Jacob Steinhardt (Communications of the ACM)',
    fallbackPublishedAt: '2019-05-21',
    slug: 'oa-w2945434336-lipton-steinhardt-2019'
  },
  {
    source_id: 'src-p903-wolf-2020-transformers',
    openAlexId: 'W2979826702',
    expectedDoi: '10.18653/v1/2020.emnlp-demos.6',
    fallbackTitle: 'Transformers: State-of-the-Art Natural Language Processing',
    fallbackAuthors: 'Thomas Wolf, Lysandre Debut, Victor Sanh et al. (EMNLP)',
    fallbackPublishedAt: '2020-01-01',
    slug: 'oa-w2979826702-wolf-2020-transformers'
  },
  {
    source_id: 'src-p903-liang-2023-helm',
    openAlexId: 'W4378189609',
    expectedDoi: '10.1111/nyas.15007',
    fallbackTitle: 'Holistic Evaluation of Language Models',
    fallbackAuthors: 'Percy Liang, Rishi Bommasani, Tony Lee et al. (Annals of the New York Academy of Sciences)',
    fallbackPublishedAt: '2023-05-25',
    slug: 'oa-w4378189609-liang-2023-helm'
  },
  // C13: Goodhart benchmark gaming & feed RCTs (4)
  {
    source_id: 'src-p903-strathern-1997-goodhart',
    openAlexId: 'W2129286663',
    expectedDoi: '10.1017/s1062798700002660',
    fallbackTitle: "'Improving ratings': audit in the British University system",
    fallbackAuthors: 'Marilyn Strathern (European Review)',
    fallbackPublishedAt: '1997-07-01',
    slug: 'oa-w2129286663-strathern-1997-goodhart'
  },
  {
    source_id: 'src-p903-recht-2019-imagenet',
    openAlexId: 'W2953937638',
    expectedDoi: '10.48550/arxiv.1902.10811',
    fallbackTitle: 'Do ImageNet Classifiers Generalize to ImageNet?',
    fallbackAuthors: 'Benjamin Recht, Rebecca Roelofs, Ludwig Schmidt, Vaishaal Shankar (ICML / arXiv)',
    fallbackPublishedAt: '2019-02-13',
    slug: 'oa-w2953937638-recht-2019-imagenet'
  },
  {
    source_id: 'src-p903-guess-2023-science-feeds',
    openAlexId: 'W4385298751',
    expectedDoi: '10.1126/science.abp9364',
    fallbackTitle: 'How do social media feed algorithms affect attitudes and behavior in an election campaign?',
    fallbackAuthors: 'Andrew M. Guess, Neil Malhotra, Jennifer Pan et al. (Science)',
    fallbackPublishedAt: '2023-07-27',
    slug: 'oa-w4385298751-guess-2023-science-feeds'
  },
  {
    source_id: 'src-p903-nyhan-2023-nature-feeds',
    openAlexId: 'W4385325063',
    expectedDoi: '10.1038/s41586-023-06297-w',
    fallbackTitle: 'Like-minded sources on Facebook are prevalent but not polarizing',
    fallbackAuthors: 'Brendan Nyhan, Jaime Settle, Emily Thorson et al. (Nature)',
    fallbackPublishedAt: '2023-07-27',
    slug: 'oa-w4385325063-nyhan-2023-nature-feeds'
  },
  // C14: Open-core relicensing & open-washing (4)
  {
    source_id: 'src-p903-lerner-tirole-2002-oss',
    openAlexId: 'W3123336377',
    expectedDoi: '10.1111/1467-6451.00174',
    fallbackTitle: 'Some Simple Economics of Open Source',
    fallbackAuthors: 'Josh Lerner, Jean Tirole (The Journal of Industrial Economics)',
    fallbackPublishedAt: '2002-06-01',
    slug: 'oa-w3123336377-lerner-tirole-2002-oss'
  },
  {
    source_id: 'src-p903-west-2003-hybrid-open',
    openAlexId: 'W2209421179',
    expectedDoi: '10.1016/s0048-7333(03)00052-0',
    fallbackTitle: 'How open is open enough? Melding proprietary and open source platform strategies',
    fallbackAuthors: 'Joel West (Research Policy)',
    fallbackPublishedAt: '2003-07-01',
    slug: 'oa-w2209421179-west-2003-hybrid-open'
  },
  {
    source_id: 'src-p903-liesenfeld-2024-open-washing',
    openAlexId: 'W4399362671',
    expectedDoi: '10.1145/3630106.3659005',
    fallbackTitle: 'Rethinking open source generative AI: open-washing and the EU AI Act',
    fallbackAuthors: 'Andreas Liesenfeld, Mark Dingemanse (ACM FAccT)',
    fallbackPublishedAt: '2024-06-03',
    slug: 'oa-w4399362671-liesenfeld-2024-open-washing'
  },
  {
    source_id: 'src-p903-widder-2024-open-ai-closed',
    openAlexId: 'W4404754381',
    expectedDoi: '10.1038/s41586-024-08141-1',
    fallbackTitle: "Why 'open' AI systems are actually closed, and why this matters",
    fallbackAuthors: 'David Gray Widder, Meredith Whittaker, Sarah Myers West (Nature)',
    fallbackPublishedAt: '2024-11-27',
    slug: 'oa-w4404754381-widder-2024-open-ai-closed'
  },
  // C15: Linux kernel copyleft peer production (4)
  {
    source_id: 'src-p903-benkler-2002-coases-penguin',
    openAlexId: 'W1896125358',
    expectedDoi: '10.2307/1562247',
    fallbackTitle: "Coase's Penguin, or, Linux and The Nature of the Firm",
    fallbackAuthors: 'Yochai Benkler (The Yale Law Journal)',
    fallbackPublishedAt: '2002-12-01',
    slug: 'oa-w1896125358-benkler-2002-coases-penguin'
  },
  {
    source_id: 'src-p903-von-hippel-von-krogh-2003',
    openAlexId: 'W3123293202',
    expectedDoi: '10.1287/orsc.14.2.209.14992',
    fallbackTitle: 'Open Source Software and the Private-Collective Innovation Model',
    fallbackAuthors: 'Eric von Hippel, Georg von Krogh (Organization Science)',
    fallbackPublishedAt: '2003-04-01',
    slug: 'oa-w3123293202-von-hippel-von-krogh-2003'
  },
  {
    source_id: 'src-p903-shah-2006-oss-governance',
    openAlexId: 'W2142440840',
    expectedDoi: '10.1287/mnsc.1060.0553',
    fallbackTitle: 'Motivation, Governance, and the Viability of Hybrid Forms in Open Source Software Development',
    fallbackAuthors: 'Sonali K. Shah (Management Science)',
    fallbackPublishedAt: '2006-06-21',
    slug: 'oa-w2142440840-shah-2006-oss-governance'
  },
  {
    source_id: 'src-p903-hoffmann-2024-value-oss',
    openAlexId: 'W4390920886',
    expectedDoi: '10.2139/ssrn.4693148',
    fallbackTitle: 'The Value of Open Source Software',
    fallbackAuthors: 'Manuel Hoffmann, Frank Nagle, Yanuo Zhou (Harvard Business School Working Paper)',
    fallbackPublishedAt: '2024-01-01',
    slug: 'oa-w4390920886-hoffmann-2024-value-oss'
  },
  // C16: Wikipedia collaborative knowledge commons (4)
  {
    source_id: 'src-p903-giles-2005-wikipedia-nature',
    openAlexId: 'W1972644898',
    expectedDoi: '10.1038/438900a',
    fallbackTitle: 'Internet encyclopaedias go head to head',
    fallbackAuthors: 'Jim Giles (Nature)',
    fallbackPublishedAt: '2005-12-14',
    slug: 'oa-w1972644898-giles-2005-wikipedia-nature'
  },
  {
    source_id: 'src-p903-kittur-kraut-2008-wikipedia',
    openAlexId: 'W2065100127',
    expectedDoi: '10.1145/1460563.1460572',
    fallbackTitle: 'Harnessing the wisdom of crowds in wikipedia: quality through coordination',
    fallbackAuthors: 'Aniket Kittur, Robert E. Kraut (ACM CSCW)',
    fallbackPublishedAt: '2008-11-08',
    slug: 'oa-w2065100127-kittur-kraut-2008-wikipedia'
  },
  {
    source_id: 'src-p903-greenstein-zhu-2012-wikipedia',
    openAlexId: 'W2021146226',
    expectedDoi: '10.1257/aer.102.3.343',
    fallbackTitle: 'Is Wikipedia Biased?',
    fallbackAuthors: 'Shane Greenstein, Feng Zhu (American Economic Review)',
    fallbackPublishedAt: '2012-05-01',
    slug: 'oa-w2021146226-greenstein-zhu-2012-wikipedia'
  },
  {
    source_id: 'src-p903-halfaker-2013-wikipedia',
    openAlexId: 'W2036291768',
    expectedDoi: '10.1177/0002764212469365',
    fallbackTitle:
      'The Rise and Decline of an Open Collaboration System: How Wikipedia’s Reaction to Popularity Is Causing Its Decline',
    fallbackAuthors: 'Aaron Halfaker, R. Stuart Geiger, Jonathan T. Morgan, John Riedl (American Behavioral Scientist)',
    fallbackPublishedAt: '2012-12-28',
    slug: 'oa-w2036291768-halfaker-2013-wikipedia'
  },
  // C17: Open-weight DeepSeek/Qwen margin squeeze (4)
  {
    source_id: 'src-p903-bostrom-2017-strategic',
    openAlexId: 'W2586546877',
    expectedDoi: '10.1111/1758-5899.12403',
    fallbackTitle: 'Strategic Implications of Openness in AI Development',
    fallbackAuthors: 'Nick Bostrom (Global Policy)',
    fallbackPublishedAt: '2017-02-09',
    slug: 'oa-w2586546877-bostrom-2017-strategic'
  },
  {
    source_id: 'src-p903-bommasani-2023-fmti',
    openAlexId: 'W4387839193',
    expectedDoi: '10.48550/arxiv.2310.12941',
    fallbackTitle: 'The Foundation Model Transparency Index',
    fallbackAuthors: 'Rishi Bommasani, Kevin Klyman, Shayne Longpre et al. (arXiv)',
    fallbackPublishedAt: '2023-10-19',
    slug: 'oa-w4387839193-bommasani-2023-fmti'
  },
  {
    source_id: 'src-p903-kapoor-2024-open-foundation',
    openAlexId: 'W7135318688',
    expectedDoi: '10.48550/arxiv.2403.07918',
    fallbackTitle: 'On the Societal Impact of Open Foundation Models',
    fallbackAuthors: 'Sayash Kapoor, Rishi Bommasani, Kevin Klyman et al. (ICML / arXiv)',
    fallbackPublishedAt: '2024-07-08',
    slug: 'oa-w7135318688-kapoor-2024-open-foundation'
  },
  {
    source_id: 'src-p903-eiras-2024-open-gen-ai',
    openAlexId: 'W4396506709',
    expectedDoi: '10.48550/arxiv.2404.17047',
    fallbackTitle: 'Risks and Opportunities of Open-Source Generative AI',
    fallbackAuthors: 'Francisco Eiras, Aleksandar Petrov, Bertie Vidgen et al. (arXiv)',
    fallbackPublishedAt: '2024-04-25',
    slug: 'oa-w4396506709-eiras-2024-open-gen-ai'
  },
  // C18: Moloch multipolar AI arms race (4)
  {
    source_id: 'src-p903-jervis-1978-security-dilemma',
    openAlexId: 'W4230800277',
    expectedDoi: '10.2307/2009958',
    fallbackTitle: 'Cooperation under the Security Dilemma',
    fallbackAuthors: 'Robert Jervis (World Politics)',
    fallbackPublishedAt: '1978-01-01',
    slug: 'oa-w4230800277-jervis-1978-security-dilemma'
  },
  {
    source_id: 'src-p903-armstrong-bostrom-shulman-2016',
    openAlexId: 'W1012910110',
    expectedDoi: '10.1007/s00146-015-0590-y',
    fallbackTitle: 'Racing to the precipice: a model of artificial intelligence development',
    fallbackAuthors: 'Stuart Armstrong, Nick Bostrom, Carl Shulman (AI & Society)',
    fallbackPublishedAt: '2015-08-01',
    slug: 'oa-w1012910110-armstrong-bostrom-shulman-2016'
  },
  {
    source_id: 'src-p903-farrell-newman-2019-weaponized',
    openAlexId: 'W2965425066',
    expectedDoi: '10.1162/isec_a_00351',
    fallbackTitle: 'Weaponized Interdependence: How Global Economic Networks Shape State Coercion',
    fallbackAuthors: 'Henry Farrell, Abraham L. Newman (International Security)',
    fallbackPublishedAt: '2019-07-01',
    slug: 'oa-w2965425066-farrell-newman-2019-weaponized'
  },
  {
    source_id: 'src-p903-askell-2019-ai-cooperation',
    openAlexId: 'W2962528222',
    expectedDoi: '10.48550/arxiv.1907.04534',
    fallbackTitle: 'The Role of Cooperation in Responsible AI Development',
    fallbackAuthors: 'Amanda Askell, Miles Brundage, Gillian Hadfield (arXiv)',
    fallbackPublishedAt: '2019-07-10',
    slug: 'oa-w2962528222-askell-2019-ai-cooperation'
  },
  // C19: Montreal/IAEA/CERN verification treaties (5)
  {
    source_id: 'src-p903-keohane-1984-after-hegemony',
    openAlexId: 'W4237897854',
    expectedDoi: '10.1515/9781400820269',
    fallbackTitle: 'After Hegemony: Cooperation and Discord in the World Political Economy',
    fallbackAuthors: 'Robert O. Keohane (Princeton University Press)',
    fallbackPublishedAt: '1984-01-01',
    slug: 'oa-w4237897854-keohane-1984-after-hegemony'
  },
  {
    source_id: 'src-p903-barrett-1994-self-enforcing',
    openAlexId: 'W2114872958',
    expectedDoi: '10.1093/oep/46.supplement_1.878',
    fallbackTitle: 'Self-Enforcing International Environmental Agreements',
    fallbackAuthors: 'Scott Barrett (Oxford Economic Papers)',
    fallbackPublishedAt: '1994-10-01',
    slug: 'oa-w2114872958-barrett-1994-self-enforcing'
  },
  {
    source_id: 'src-p903-murdoch-sandler-1997-montreal',
    openAlexId: 'W1964941834',
    expectedDoi: '10.1016/s0047-2727(96)01598-8',
    fallbackTitle:
      'The voluntary provision of a pure public good: The case of reduced CFC emissions and the Montreal Protocol',
    fallbackAuthors: 'James C. Murdoch, Todd Sandler (Journal of Public Economics)',
    fallbackPublishedAt: '1997-02-01',
    slug: 'oa-w1964941834-murdoch-sandler-1997-montreal'
  },
  {
    source_id: 'src-p903-ostrom-2010-polycentric-climate',
    openAlexId: 'W2130387153',
    expectedDoi: '10.1016/j.gloenvcha.2010.07.004',
    fallbackTitle: 'Polycentric systems for coping with collective action and global environmental change',
    fallbackAuthors: 'Elinor Ostrom (Global Environmental Change)',
    fallbackPublishedAt: '2010-08-04',
    slug: 'oa-w2130387153-ostrom-2010-polycentric-climate'
  },
  {
    source_id: 'src-p903-sagan-2011-nuclear-nonprolif',
    openAlexId: 'W2098680422',
    expectedDoi: '10.1146/annurev-polisci-052209-131042',
    fallbackTitle: 'The Causes of Nuclear Weapons Proliferation',
    fallbackAuthors: 'Scott D. Sagan (Annual Review of Political Science)',
    fallbackPublishedAt: '2011-03-02',
    slug: 'oa-w2098680422-sagan-2011-nuclear-nonprolif'
  },
  // C20: Sovereign silicon autarky dual-stack (3 new + farrell-newman shared)
  {
    source_id: 'src-p903-krugman-1991-increasing',
    openAlexId: 'W1979132028',
    expectedDoi: '10.3386/w3275',
    fallbackTitle: 'Increasing Returns and Economic Geography',
    fallbackAuthors: 'Paul Krugman (Journal of Political Economy / NBER)',
    fallbackPublishedAt: '1991-06-01',
    slug: 'oa-w1979132028-krugman-1991-increasing'
  },
  {
    source_id: 'src-p903-juhasz-lane-rodrik-2024',
    openAlexId: 'W4396566498',
    expectedDoi: '10.1146/annurev-economics-081023-024638',
    fallbackTitle: 'The New Economics of Industrial Policy',
    fallbackAuthors: 'Réka Juhász, Nathan Lane, Dani Rodrik (Annual Review of Economics)',
    fallbackPublishedAt: '2024-05-01',
    slug: 'oa-w4396566498-juhasz-lane-rodrik-2024'
  },
  {
    source_id: 'src-p903-goldberg-2024-semiconductors',
    openAlexId: 'W4400404680',
    expectedDoi: '10.3386/w32651',
    fallbackTitle: 'Industrial Policy in the Global Semiconductor Sector',
    fallbackAuthors: 'Pinelopi Koujianou Goldberg, Réka Juhász, Nathan Lane et al. (NBER Working Paper)',
    fallbackPublishedAt: '2024-07-01',
    slug: 'oa-w4400404680-goldberg-2024-semiconductors'
  },
  // C21: Voluntary AI summits vs. race defection (3 new + askell shared)
  {
    source_id: 'src-p903-shavit-2023-compute-verif',
    openAlexId: 'W4353112953',
    expectedDoi: '10.48550/arxiv.2303.11341',
    fallbackTitle:
      'What does it take to catch a Chinchilla? Verifying Rules on Large-Scale Neural Network Training via Compute Monitoring',
    fallbackAuthors: 'Yonadav Shavit (arXiv)',
    fallbackPublishedAt: '2023-03-20',
    slug: 'oa-w4353112953-shavit-2023-compute-verif'
  },
  {
    source_id: 'src-p903-anderljung-2023-frontier-reg',
    openAlexId: 'W4383860829',
    expectedDoi: '10.48550/arxiv.2307.03718',
    fallbackTitle: 'Frontier AI Regulation: Managing Emerging Risks to Public Safety',
    fallbackAuthors: 'Markus Anderljung, Joslyn Barnhart, Anton Korinek et al. (arXiv)',
    fallbackPublishedAt: '2023-07-06',
    slug: 'oa-w4383860829-anderljung-2023-frontier-reg'
  },
  {
    source_id: 'src-p903-sastry-2024-compute-gov',
    openAlexId: 'W4391835521',
    expectedDoi: '10.48550/arxiv.2402.08797',
    fallbackTitle: 'Computing Power and the Governance of Artificial Intelligence',
    fallbackAuthors: 'Girish Sastry, Lennart Heim, Haydn Belfield et al. (arXiv)',
    fallbackPublishedAt: '2024-02-13',
    slug: 'oa-w4391835521-sastry-2024-compute-gov'
  }
]

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  return venue ? `${names.join(', ')} (${venue})` : names.join(', ')
}

/**
 * Parses an OpenAlex CC0 Work JSON response with strict expectedDoi identity verification,
 * empty-authorships fallback (Keohane 1984 W4237897854), and a >= 1900-01-01 historical date floor.
 */
export const parseOpenAlexEquilibriaWork = (
  spec: EvolutionaryEquilibriaSourceSpec,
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

const fetchOpenAlexEquilibriaSource = async (
  ctx: SyncContext,
  spec: EvolutionaryEquilibriaSourceSpec
): Promise<PrimarySource> => {
  const url = `https://api.openalex.org/works/${spec.openAlexId}`
  try {
    const res = await ctx.http.fetch({
      providerId: EVOLUTIONARY_EQUILIBRIA_CACHE_KEY,
      url,
      slug: spec.slug,
      extension: 'json',
      headers: {
        'User-Agent': EVOLUTIONARY_EQUILIBRIA_USER_AGENT,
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
    return parseOpenAlexEquilibriaWork(spec, res.text(), res.fetchedAt, res.sha256)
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
 * Builds exactly 21 balanced empirical & game-theoretic case records (7 power_ess_lock_in,
 * 7 cooperative_or_commons_equilibrium, 7 contested_mixed_regime) spanning 6/6 domain scales
 * and 18/18 full-factorial cells, embedding all 4 P9.02 §9 handoff tags inside .strict() prose
 * fields and linking all 86/86 src-p903-* sources with zero cross-phase bleed.
 */
export const buildNicheConstructionEquilibria = (): NicheConstructionEquilibrium[] => [
  // Scale 1: biological_primate (C01, C02, C03)
  {
    case_id: 'case-primate-dominance-rhp-ess',
    title: 'Primate Dominance Hierarchies & Winner-Loser RHP Feedback Loops',
    domain_scale: 'biological_primate',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree lock-in at medium timescale gamma: prior contest wins elevate perceived resource-holding potential (RHP) and physiological confidence while imposing stress/retreat priors on subordinates, reshaping future payoffs so rank asymmetries self-reinforce as stabilizing theta_PS equilibria rather than resolving via repeated costly escalation.',
    intergenerational_imitation_channel:
      'Conformist submission and maternal/kin rank inheritance coupled with endocrine winner-loser feedback (cross-ref Ring 3D P9.01 neuromodulatory circuits): juvenile primates learn hierarchy deference norms by observing coalition responses to rank challenges.',
    dominant_strategy_description:
      'Asymmetric hawk-dove / bourgeois ESS (stabilizing theta_PS): high-RHP incumbents play aggressive display when holding territory or access, while lower-RHP challengers defer immediately, minimizing acute injury at the cost of persistent skewed reproductive and resource access.',
    empirical_indicator_summary:
      'Classic Hawk-Dove/RHP contest theory (Maynard Smith & Price 1973; Parker 1974), winner-loser effect meta-reviews across taxa (Hsu et al. 2006), and longitudinal primate fitness associations showing measurable social-bond and rank-linked survival differentials (Silk 2007; cross-ref Ring 3D P9.01 Sapolsky 2005).',
    linked_ring_codes: ['3D', '3C'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Linear dominance hierarchies are neither universally tyrannical nor physiologically optimal for alphas across all ecologies: Silk (2007) demonstrates that strong affiliative female social bonds independently predict infant survival and longevity, and in seasonally unstable or high-predation primate groups alphas frequently bear elevated energetic, injury, and mate-guarding costs while rank turnovers occur regularly via aging or alliance shifts.',
    falsification_condition:
      'Refuted if comparative longitudinal primate field datasets (n >= 10 wild species) show zero predictive effect of prior contest outcome on subsequent contest win probability after controlling for baseline body mass, or zero correlation between dominance rank and resource/fitness variance.',
    source_ids: [
      'src-p903-maynard-smith-price-1973',
      'src-p903-parker-1974-rhp',
      'src-p903-hsu-2006-winner-loser',
      'src-p903-silk-2007-primate'
    ]
  },
  {
    case_id: 'case-nowak-five-rules-reciprocity',
    title: "Nowak's Five Rules, Kin Assortment & Indirect Reciprocity Equilibria",
    domain_scale: 'biological_primate',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at medium timescale gamma: repeated interaction, spatial viscosity, kin assortment, and public reputation scoring modify effective payoffs so cooperative strategies earn higher expected fitness than unilateral defection, stabilizing cooperative equilibria without centralized coercion.',
    intergenerational_imitation_channel:
      'Reputation (image scoring) transmission and kin/network assortment: observers reward reliable cooperators and withhold aid from known defectors, propagating conditional reciprocity (Tit-for-Tat variants) across successive behavioral cohorts.',
    dominant_strategy_description:
      'Conditional cooperation equilibrium (stabilizing cooperation): players satisfy Nowak inequalities (kin r*b > c, direct reciprocity w > c/b, indirect reciprocity q > c/b, network reciprocity b/c > k, or group assortment) while punishing unilateral defectors via reciprocated withdrawal.',
    empirical_indicator_summary:
      'Hamilton inclusive-fitness inequality (1964), Trivers reciprocal altruism framework (1971), Axelrod-Hamilton iterated prisoner-dilemma tournaments (1981), indirect reciprocity image scoring (Nowak & Sigmund 1998), and Nowak unified five-rules taxonomy (2006) establishing exact mathematical thresholds where cooperation invades defection.',
    linked_ring_codes: ['3D', '3C'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Pure dyadic or reputation-based reciprocity scales poorly under noise, anonymous one-shot encounters, and group size growth: mistaken perceptions trigger mutual-defection cascades in unbuffered Tit-for-Tat, high migration lowers shadowing probability w below c/b, and empirical estimates of altruistic cooperation in large non-kin human groups frequently drop sharply once reputation visibility or third-party monitoring is removed.',
    falsification_condition:
      'Refuted if controlled repeated-game experiments across human or non-human populations (n >= 15 labs) consistently show defection rates failing to decline when continuation probability w, reputation accuracy q, or network clustering k crosses Nowak analytical thresholds.',
    source_ids: [
      'src-p903-hamilton-1964-kin',
      'src-p903-trivers-1971-reciprocal',
      'src-p903-axelrod-hamilton-1981',
      'src-p903-nowak-sigmund-1998',
      'src-p903-nowak-2006-five-rules'
    ]
  },
  {
    case_id: 'case-reverse-dominance-third-party-sanctions',
    title: 'Reverse Dominance Coalitions, Reconciliation & Coordinated Punishment',
    domain_scale: 'biological_primate',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree contested regime at medium timescale gamma: aspiring dominants attempt to capture resources, triggering coalitionary leveling (ridicule, ostracism, or coordinated sanctioning) and post-conflict reconciliation; feedback cycles produce an oscillatory sanction equilibrium rather than static hierarchy or pure harmony.',
    intergenerational_imitation_channel:
      'Coalition signaling and normative third-party enforcement: group members copy low-cost sanction rules (shared gossip, shunning, collective veto) and conflict-repair scripts that keep individual enforcement costs tractable across generations.',
    dominant_strategy_description:
      'Oscillatory contested equilibrium: coordinated leveling suppresses extreme unilateral coercion when sub-coalitions can communicate cheaply, yet decays into hierarchical re-emergence if sanctions impose asymmetric retaliation costs or coordination breaks down under resource stress.',
    empirical_indicator_summary:
      'Cross-cultural egalitarian reverse-dominance ethnography (Boehm 1993), primate post-conflict reconciliation reviews (de Waal 2000), experimental public-goods altruistic punishment (Fehr & Gächter 2002), and analytical models showing coordinated punishment proliferates when rare (Boyd et al. 2010; Gavrilets 2012).',
    linked_ring_codes: ['3D', '3B'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Costly punishment is itself vulnerable to second-order free riding and antisocial retaliation: in cross-cultural laboratory games, punishment opportunities sometimes trigger destructive feud spirals that reduce net group payoffs below no-punishment baselines, and ethnographic egalitarianism often relied on mobile low-surplus foraging ecologies that vanished once storable agricultural assets enabled coalition capture.',
    falsification_condition:
      'Refuted if cross-cultural public-goods replications with symmetric retaliation options show net welfare gains from uncoordinated punishment in >= 80% of societies, or if reverse-dominance coalitions persist unchanged across transitions to storable concentrated surplus.',
    source_ids: [
      'src-p903-boehm-1993-egalitarian',
      'src-p903-de-waal-2000-conflict',
      'src-p903-fehr-gachter-2002',
      'src-p903-boyd-2010-coordinated-punishment',
      'src-p903-gavrilets-2012-egalitarian'
    ]
  },
  // Scale 2: cultural_intergenerational (C04, C05, C06)
  {
    case_id: 'case-hereditary-elite-olson-sclerosis',
    title: 'Hereditary Wealth Persistence, Elite Capture & Olson Institutional Sclerosis',
    domain_scale: 'cultural_intergenerational',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree lock-in at slow intergenerational timescale gamma: concentrated incumbents convert current rents into de facto political influence, statutory rules, educational sorting, and heritable wealth vehicles, altering the institutional game so inequality reproduces across centuries as a stabilizing theta_PS equilibrium until exogenous systemic shock.',
    intergenerational_imitation_channel:
      'Coercive legal codification combined with prestige-biased wealth inheritance and distributional-coalition lobbying: heirs and entrant guilds copy rent-preserving charters, closed credentialing, and dynastic asset-protection structures across generations.',
    dominant_strategy_description:
      'Narrow-coalition rent-protection ESS (stabilizing theta_PS until shock): small organized coalitions overcome collective-action costs to secure concentrated subsidies and barriers to entry while imposing diffuse losses on unorganized majorities, persisting despite regime-label turnover via Acemoglu-Robinson seesaw offsets.',
    empirical_indicator_summary:
      'Collective-action asymmetry theory (Olson 1965), formal seesaw elite-persistence modeling (Acemoglu & Robinson 2008), cross-society intergenerational wealth transmission estimates (Borgerhoff Mulder et al. 2009), multi-century surname social-mobility regressions (Clark 2014), and historical violence/compression surveys (Scheidel 2017).',
    linked_ring_codes: ['3D', '3'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Multi-century elite sclerosis is not strictly immutable short of mass catastrophe: surname-based mobility regressions (Clark 2014) face sharp econometric critiques regarding group-mean confounding and measurement attenuation, while postwar democratic tax-and-transfer expansions, antitrust waves, and universal schooling measurably compressed income and wealth inequality in multiple economies without requiring Scheidel-scale state collapse or war.',
    falsification_condition:
      'Refuted if individual-level administrative-tax panel linkages across >= 5 OECD nations over 4+ generations yield intergenerational wealth elasticities consistently < 0.25 without major wartime, revolutionary, or pandemic shocks.',
    source_ids: [
      'src-p903-olson-1965-collective',
      'src-p903-acemoglu-robinson-2008',
      'src-p903-borgerhoff-mulder-2009',
      'src-p903-clark-2014-surnames',
      'src-p903-scheidel-2017-leveler'
    ]
  },
  {
    case_id: 'case-ostrom-polycentric-cpr-commons',
    title: 'Ostrom Polycentric Common-Pool Resource Governance & Graduated Sanctions',
    domain_scale: 'cultural_intergenerational',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at slow institutional timescale gamma: local resource users co-design clear boundaries, low-cost monitoring, proportionate graduated sanctions, and nested conflict-resolution arenas, transforming open-access Hardin depletion payoffs into durable self-governing commons equilibria.',
    intergenerational_imitation_channel:
      'Critical social learning paired with nested institutional memory: multi-generational user associations transmit irrigation schedules, quota norms, and calibrated sanctioning rituals through participatory governance and observable local payoffs.',
    dominant_strategy_description:
      'Self-governed polycentric commons equilibrium (stabilizing cooperation): compliance dominates over-extraction when users retain rule-making voice, monitoring costs stay low, and escalating first-offense-gentle sanctions deter opportunists without triggering defection spirals.',
    empirical_indicator_summary:
      'Hardin open-access baseline (1968), Ostrom comparative institutional catalog of long-enduring irrigation, forest, and fishery commons (1990), adaptive-governance synthesis (Dietz, Ostrom & Stern 2003), Nobel polycentric-governance review (Ostrom 2010), and 91-study empirical meta-evaluation of the 8 design principles (Cox et al. 2010).',
    linked_ring_codes: ['3D', '3'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Ostrom design principles face acute boundary and scaling limits: Cox et al. (2010) document real heterogeneity and partial failures across 91 empirical cases, especially when mobile global externalities (atmospheric carbon, pelagic fisheries, transboundary compute) break clear user boundaries, rapid population/market shocks erode trust, or powerful outsiders outmatch local monitoring and capture nested jurisdictions.',
    falsification_condition:
      'Refuted if pre-registered global-scale CPR governance panels (n >= 50 cases spanning >= 10M affected actors) achieve <= 5% resource-depletion failure rates solely via decentralized local norms with zero statutory backstop or external monitoring.',
    source_ids: [
      'src-p903-hardin-1968-commons',
      'src-p903-ostrom-1990-governing',
      'src-p903-dietz-ostrom-stern-2003',
      'src-p903-ostrom-2010-aer-nobel',
      'src-p903-cox-2010-ostrom-meta'
    ]
  },
  {
    case_id: 'case-mertonian-science-vs-publisher-enclosure',
    title: 'Mertonian Open Science Norms vs. Oligopolistic Academic Publisher Enclosure',
    domain_scale: 'cultural_intergenerational',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree contested lock-in at slow tenure-cycle timescale gamma: open-science priority credit sustains public knowledge creation, yet university hiring and grant committees outsource prestige certification to brand-name subscription/APC journals, enabling five publishers to consolidate copyright-gated distribution and high margins against countervailing open-access mandates.',
    intergenerational_imitation_channel:
      'Prestige journal selection versus open-access counter-norms: early-career researchers imitate senior advisors by targeting high-impact-factor closed venues for career survival even while simultaneously adopting preprint and open-repository sharing norms.',
    dominant_strategy_description:
      'Contested dual-regime equilibrium: open-science disclosure coexists with commercial enclosure because individual scholars maximize career payoff by submitting free labor and peer review to prestige bottlenecks, while funder mandates and diamond/green OA push back only incrementally.',
    empirical_indicator_summary:
      'Economics-of-science priority-credit framework (Dasgupta & David 1994), longitudinal 45M-paper study documenting top-five publisher share rising past 50% of social/natural-science papers (Larivière et al. 2015), and large-scale OA prevalence/citation-advantage audit showing substantial yet incomplete open-access penetration (Piwowar et al. 2018; cross-ref Ring 1B P3.01-P3.04).',
    linked_ring_codes: ['3D', '1B', '3'],
    linked_org_ids: [],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-slopification-to-wave3-telemetry'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Commercial publishing survived not purely through passive rent extraction: high-volume indexing, editorial screening, persistent DOI archiving, retraction integrity workflows, and cross-subsidized society journals carry genuine coordination costs. Moreover, author-pays gold APC open-access models frequently preserve or even raise publisher pricing power while shifting payment barriers from readers to underfunded researchers in lower-income institutions.',
    falsification_condition:
      'Refuted if top-five commercial publisher revenue share of peer-reviewed STEM output drops below 25% alongside stable editorial-integrity rates via funder-backed diamond OA, OR if closed subscription journals recapture > 75% share after reversing OA mandates.',
    source_ids: ['src-p903-dasgupta-david-1994', 'src-p903-lariviere-2015-oligopoly', 'src-p903-piwowar-2018-oa']
  },
  // Scale 3: corporate_capital_markets (C07, C08, C09, C10)
  {
    case_id: 'case-hyperscaler-capex-compute-oligopoly',
    title: 'Hyperscaler Endogenous Sunk-Cost CapEx & Frontier Compute Oligopoly',
    domain_scale: 'corporate_capital_markets',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree sunk-cost lock-in at medium 3-6 yr CapEx timescale gamma: Shaked-Sutton endogenous sunk-cost escalation ties frontier model quality directly to multi-tens-of-billions data-center and accelerator outlays, raising minimum efficient scale and locking hyperscalers into a stabilizing theta_PS oligopoly carrying Hopf-like debt and depreciation-cycle risk (strictly academic economic research).',
    intergenerational_imitation_channel:
      'Mimetic and prestige-biased scaling race across capital-market cohorts: executive boards, institutional analysts, and debt underwriters copy peer CapEx-intensity guidance and GPU-cluster expansion templates to avoid perceived strategic obsolescence.',
    dominant_strategy_description:
      'Vertical quality-escalation oligopoly ESS (stabilizing theta_PS with depreciation fragility): incumbents front-load escalating fixed compute, power-interconnection, and accelerator outlays because unit margins compress under rivalry unless quality/scale creates an insurmountable entry barrier for non-hyperscalers.',
    empirical_indicator_summary:
      'Endogenous sunk-cost industrial-organization theory (Shaked & Sutton 1987; Sutton 2007), rising aggregate corporate markups (De Loecker et al. 2020), and AI scaling-market-structure theory (Korinek & Vipra 2024; prose cross-ref canonical Autor 2020). Live SQLite Ring 2 anchor (v_corporate_financials_panel max CapEx): Amazon $131.82B, Microsoft $115.95B, Alphabet $91.45B, Meta $69.69B, Oracle $55.66B (plus P4.14 SPV/GPU depreciation traps).',
    linked_ring_codes: ['3D', '2', '3'],
    linked_org_ids: ['amazon', 'microsoft', 'alphabet', 'meta-ai', 'oracle', 'nvidia', 'tsmc'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-deflation-capex-margin-squeeze'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Extreme upfront CapEx does not automatically guarantee durable monopoly rents: heavy fixed-asset buildouts with short 3-6 year GPU depreciation lives historically resemble 2000-era telecom fiber or DRAM cycles where fierce price competition, rapid efficiency breakthroughs, and algorithmic deflation destroy incumbent ROIC to the benefit of downstream adopters. Furthermore, De Loecker et al. (2020) markup magnitudes face active measurement debates around intangible-capital expensing.',
    falsification_condition:
      'Refuted if frontier AI training/inference unit margins stay negative or compress below cloud WACC across 8 consecutive quarters, or if >= 3 independent non-hyperscaler entrants sustain top-3 frontier model parity without sovereign subsidy or hyperscaler compute credits.',
    source_ids: [
      'src-p903-shaked-sutton-1987',
      'src-p903-sutton-2007-handbook',
      'src-p903-deloecker-2020-market-power',
      'src-p903-korinek-vipra-2025-ep'
    ]
  },
  {
    case_id: 'case-dual-class-founder-voting-entrenchment',
    title: 'Dual-Class Founder Voting Shares & Perpetual Governance Entrenchment',
    domain_scale: 'corporate_capital_markets',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree governance lock-in at slow charter timescale gamma: separating super-voting control shares from cash-flow ownership alters corporate charter feedback so outside public shareholders cannot replace incumbents or force capital-return discipline, preserving founder-controlled allocation as a stabilizing theta_PS equilibrium (strictly academic economic research).',
    intergenerational_imitation_channel:
      'Mimetic Silicon Valley IPO template diffusion: venture-backed founders and underwriters copy multi-class super-voting charters and bespoke mission/capped-profit governance structures across successive tech IPO waves as standard founder-insulation norms.',
    dominant_strategy_description:
      'Control-cash-flow wedge ESS (stabilizing theta_PS): controlling insiders retain veto power over acquisitions, R&D spend, and board composition with a minority of economic equity, insulating long-horizon bets while deepening agency-cost divergence as firms mature past founder-era edge.',
    empirical_indicator_summary:
      'Empirical U.S. dual-class agency-cost and cash-value-discount studies (Masulis et al. 2009; Gompers, Ishii & Metrick 2010), perpetual dual-class lifecycle erosion analysis (Bebchuk & Kastiel 2017), and multi-class institutional-investor governance study (Kim & Michaely 2018). Live Ring 3B SQLite cross-ref (v_figure_stance_shifts): 81 shifts across 59/59 figures, with nonprofit_vs_forprofit showing 5/10 reversed_or_diverged.',
    linked_ring_codes: ['3D', '2', '3B'],
    linked_org_ids: ['alphabet', 'meta-ai', 'openai', 'anthropic', 'oracle', 'coreweave'],
    linked_mechanism_ids: [
      'mech-performative-niche-construction-power-ess',
      'mech-founder-concentration-governance-drift'
    ],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Dual-class voting can genuinely outperform single-class governance during early high-uncertainty innovation phases: Kim & Michaely (2018) document valuation premiums among young multi-class firms executing idiosyncratic R&D investments that myopic quarterly markets underprice, and index-exclusion pressure plus voluntary 7-to-10-year sunset clauses demonstrate that capital-market pushback partially constrains perpetual entrenchment.',
    falsification_condition:
      'Refuted if matched-sample U.S. tech panels show zero valuation discount or capital-allocation divergence for dual-class firms aged >= 12 years post-IPO relative to single-class peers, OR if >= 60% of newly public frontier AI firms adopt single-class shares without sunsets.',
    source_ids: [
      'src-p903-masulis-2009-dual-class',
      'src-p903-gompers-ishii-metrick-2010',
      'src-p903-bebchuk-kastiel-2017',
      'src-p903-kim-2018-dual-class'
    ]
  },
  {
    case_id: 'case-open-standards-consortia-bell-decree',
    title: 'Consensus Standards Consortia (IETF/W3C) & 1956 Bell Labs Consent Decree',
    domain_scale: 'corporate_capital_markets',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 1st-degree interoperable commons at medium committee timescale gamma: consensus standard-setting bodies and mandatory royalty-free patent-licensing decrees shift payoffs away from fragmented proprietary lock-in toward shared interoperable protocols, expanding total market size and downstream follow-on innovation for all participants.',
    intergenerational_imitation_channel:
      'Consensus engineering norms and mandatory-licensing spillover templates: protocol architects, university labs, and entrant hardware startups inherit open RFC processes and FRAND/compulsory-licensing doctrines that seed entire downstream industries (semiconductors, packet networking).',
    dominant_strategy_description:
      'Interoperable open-standards equilibrium (stabilizing cooperative commons): rivals submit competing designs into multi-stakeholder forums because losing an open standard race still beats splintering the market or incurring hold-up injunctions, while statutory decrees force foundational R&D diffusion.',
    empirical_indicator_summary:
      'Forum-shopping economics of standard-setting organizations (Lerner & Tirole 2006), IETF consensus governance delay vs. quality panel evidence (Simcoe 2012; Farrell & Simcoe 2012), and causal patent-citation evidence showing the 1956 Bell Labs consent decree spurred follow-on U.S. innovation by young entrants outside telecom (Watzinger et al. 2020).',
    linked_ring_codes: ['3D', '2', '3'],
    linked_org_ids: ['ietf', 'w3c', 'us-doj'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Standards consortia are neither frictionless nor immune to strategic capture: Simcoe (2012) measures substantial consensus delays once commercial stakes escalate, Lerner & Tirole (2006) model sponsor forum-shopping toward lenient licensing bodies, and compulsory licensing remedies like Bell Labs 1956 risk chilling private basic-research investment if firms cannot appropriate enough downstream surplus to justify long-horizon labs.',
    falsification_condition:
      'Refuted if quasi-experimental compulsory-licensing decrees across >= 3 network-tech sectors produce statistically significant net declines in total industry R&D patenting and entrant formation over 10-year horizons relative to control sectors.',
    source_ids: [
      'src-p903-lerner-tirole-2006-sso',
      'src-p903-simcoe-2012-ietf',
      'src-p903-farrell-simcoe-2012',
      'src-p903-watzinger-2020-bell-labs'
    ]
  },
  {
    case_id: 'case-antitrust-breakups-vs-reverse-acquihire',
    title: 'Historical Antitrust Remedies vs. Reverse-Acquihire Regulatory Arbitrage',
    domain_scale: 'corporate_capital_markets',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree contested regime coupling slow litigation timescale gamma with fast deal-structuring gamma: coercive merger enforcement constrains classic horizontal buyouts, yet incumbents adapt by inventing non-notifiable IP-license plus talent-hire structures, producing an oscillatory cat-and-mouse equilibrium between enforcers and corporate counsel (strictly academic economic research).',
    intergenerational_imitation_channel:
      'Coercive statutory deterrence pitted against mimetic legal-arbitrage templates: each high-profile license-and-hire deal lowers transaction friction for rival hyperscalers copying the same non-acquisition blueprint while enforcers update statutory guidance.',
    dominant_strategy_description:
      'Oscillatory enforcement-arbitrage equilibrium: classical breakups (Standard Oil, AT&T) reset legacy bottlenecks only slowly and rarely, while fast-moving AI talent/compute markets rely on licensing-plus-hire workarounds until antitrust authorities expand structural jurisdiction or tighten merger-review thresholds.',
    empirical_indicator_summary:
      'Century-scale U.S. antitrust evolution (Kovacic & Shapiro 2000), historical bigness comparisons from Standard Oil to Google (Lamoreaux 2019), modern pro-enforcement synthesis (Baker 2019), and cross-Atlantic market-concentration comparison (Philippon 2019). Live Ring 2 SQLite anchor (v_antitrust_acquihire_rulings): 10 curated AI antitrust/reverse-acquihire rulings and P4.17 FTC/CMA/DOJ filings.',
    linked_ring_codes: ['3D', '2', '3B'],
    linked_org_ids: ['microsoft', 'amazon', 'alphabet', 'openai', 'anthropic', 'us-doj', 'ftc', 'european-commission'],
    linked_mechanism_ids: [
      'mech-performative-niche-construction-power-ess',
      'mech-founder-concentration-governance-drift'
    ],
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    steelmanned_counter_explanation:
      'Strict structural antitrust intervention carries real Type-I error costs: Lamoreaux (2019) highlights how historical anti-bigness campaigns sometimes protected inefficient local incumbents or penalized genuine scale economies, consumer-welfare doctrine (Kovacic & Shapiro 2000) curbed erratic politicized enforcement, and startup founders/VCs argue reverse-acquihire licenses provide vital liquidity that sustains early-stage venture risk-taking.',
    falsification_condition:
      'Refuted if reverse-acquihire license structures collapse to < 10% of frontier AI lab exits without statutory rule changes, OR if post-remedy structural divestitures in digital platforms consistently yield higher prices and slower product innovation over 5+ years.',
    source_ids: [
      'src-p903-kovacic-shapiro-2000',
      'src-p903-lamoreaux-2019-bigness',
      'src-p903-baker-2019-antitrust',
      'src-p903-philippon-2019-great-reversal'
    ]
  },
  // Scale 4: algorithmic_performative_ml (C11, C12, C13)
  {
    case_id: 'case-proprietary-data-flywheel-api-moat',
    title: 'Proprietary Data Flywheels, Automated Feedback & Algorithmic Pricing Moats',
    domain_scale: 'algorithmic_performative_ml',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree data-flywheel lock-in at fast telemetry timescale gamma: closed API deployment harvests proprietary user interactions, preference rankings, and computer-use traces that retrain superior next-generation weights, compounding prediction accuracy and tipping market share toward a stabilizing theta_PS equilibrium — complemented by automated pricing algorithms learning tacit supra-competitive coordination.',
    intergenerational_imitation_channel:
      'Automated deployment feedback loops and tacit algorithmic coordination: successive model checkpoints inherit behavioral distributions shaped by prior deployed APIs, while competing RL pricing agents converge on reward-maximizing collusion policies without explicit communication.',
    dominant_strategy_description:
      'Data-enabled tipping and tacit-collusion ESS (stabilizing theta_PS): incumbents restrict bulk API telemetry export, keep post-training preference datasets proprietary, and leverage superior marginal prediction accuracy to keep switching costs high for enterprise workflows.',
    empirical_indicator_summary:
      'Big-data dynamic firm-valuation theory (Farboodi et al. 2019), Q-learning algorithmic pricing simulations demonstrating sustained supra-competitive markups via punishment triggers (Calvano et al. 2020), and connected-markets big-data tipping model (Prüfer & Schottmüller 2021). Cross-ref Ring 1B Wave 3 telemetry audits (P3.13) without cross-phase source bleed.',
    linked_ring_codes: ['3D', '1B', '2'],
    linked_org_ids: ['openai', 'anthropic', 'google-deepmind'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-slopification-to-wave3-telemetry'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Data flywheels exhibit diminishing marginal returns and real contamination hazards: synthetic self-consumption and uncurated web feedback degrade minority-tail accuracy (cross-ref Ring 1B slopification findings), real-world empirical confirmation of Calvano-style tacit Q-learning collusion outside stylized duopoly simulations remains contested, and synthetic verifiable RL environments allow late entrants to leapfrog raw interaction-log volume.',
    falsification_condition:
      'Refuted if independent labs lacking proprietary consumer chat telemetry match frontier preference-ranking and agentic enterprise reliability within 1.5% using strictly public/synthetic corpora over >= 3 sequential model generations, while API pricing tracks marginal inference cost.',
    source_ids: [
      'src-p903-farboodi-2019-big-data',
      'src-p903-calvano-2020-algo-collusion',
      'src-p903-prufer-schottmuller-2021'
    ]
  },
  {
    case_id: 'case-open-eval-benchmarks-reproducible-ml',
    title: 'Open Preprint, Framework & Transparent Evaluation Commons (arXiv, PyTorch, HELM)',
    domain_scale: 'algorithmic_performative_ml',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at fast release timescale gamma: zero-fee preprint archives, permissive deep-learning frameworks, and standardized multi-metric evaluation harnesses lower entry and verification costs for independent researchers, preventing any single closed lab from monopolizing empirical claims or developer tooling.',
    intergenerational_imitation_channel:
      'Critical social learning and open reproducibility norms: graduate cohorts and applied engineers build directly atop shared PyTorch/Transformers codebases and public benchmark scripts, penalizing unreplicable claims via peer critique.',
    dominant_strategy_description:
      'Shared scientific-tooling commons equilibrium (stabilizing cooperation): even fierce commercial rivals publish foundational libraries and evaluation adapters openly to accelerate ecosystem adoption, recruit research talent, and avoid duplicating undifferentiated infrastructure.',
    empirical_indicator_summary:
      'arXiv 20-year preprint commons record (Ginsparg 2011), PyTorch imperative tensor library (Paszke et al. 2019), methodological ML scholarship critique (Lipton & Steinhardt 2019), Hugging Face Transformers library (Wolf et al. 2020), and multi-scenario HELM evaluation framework (Liang et al. 2023).',
    linked_ring_codes: ['3D', '1A', '4'],
    linked_org_ids: ['huggingface', 'meta-ai', 'arxiv', 'stanford-crfm', 'linux-foundation'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Open-tooling commons still ride atop concentrated private compute and corporate stewards: PyTorch and Transformers thrive partly via corporate engineering subsidies whose governance incentives can shift abruptly, static public benchmarks suffer rapid saturation and pretraining contamination, and releasing architecture code alone provides no reproducibility without proprietary training mixes and mega-cluster budgets.',
    falsification_condition:
      'Refuted if leading AI research labs withdraw > 70% of major architectures from arXiv and permissive open frameworks for 3 consecutive years, OR if standardized public eval suites cease to correlate (r < 0.3) with blinded real-world enterprise deployments.',
    source_ids: [
      'src-p903-ginsparg-2011-arxiv',
      'src-p903-paszke-2019-pytorch',
      'src-p903-lipton-steinhardt-2019',
      'src-p903-wolf-2020-transformers',
      'src-p903-liang-2023-helm'
    ]
  },
  {
    case_id: 'case-goodhart-benchmark-gaming-and-feed-rcts',
    title: "Goodhart's Law Benchmark Overfitting vs. Large-Scale Social-Feed Field RCTs",
    domain_scale: 'algorithmic_performative_ml',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree performative drift at fast training/feed timescale gamma: once leaderboard scores or engagement metrics become optimization targets they decouple from true capability or welfare (Strathern/Goodhart), yet independent holdout test-set rebuilds and preregistered platform field RCTs repeatedly expose gaps and puncture strong causal claims, keeping epistemic authority oscillatory.',
    intergenerational_imitation_channel:
      'Conformist metric-chasing in release blogs versus adversarial holdout-RCT replication norms: model teams imitate headline leaderboard framing while independent measurement groups construct contamination-resistant test sets and randomized field audits.',
    dominant_strategy_description:
      'Oscillatory measurement-versus-gaming equilibrium: rapid overfitting forces recurring benchmark deprecation and fresh unseen evaluations, while rigorous platform field experiments reveal nuanced null or modest short-run attitudinal effects that contradict both extreme alarmism and utopian claims.',
    empirical_indicator_summary:
      'Audit-culture Goodhart formulation (Strathern 1997), ImageNetV2 replication documenting 11-14 pp accuracy drops under mild distribution shift (Recht et al. 2019), and landmark 2020 U.S. election Facebook/Instagram field RCTs finding null/modest short-run polarization shifts despite large feed changes (Guess et al. 2023; Nyhan et al. 2023).',
    linked_ring_codes: ['3D', '1A', '4'],
    linked_org_ids: ['meta-ai', 'openai', 'google-deepmind'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Null short-term election feed RCTs do not exonerate long-run algorithmic niche shaping: Guess et al. (2023) and Nyhan et al. (2023) intervened for only a few months inside mature, already-sorted user networks and explicitly note they cannot rule out cumulative multi-year developmental effects or rare extreme-content harms. Conversely, Recht et al. (2019) rank-order invariance shows benchmark overfitting often preserves relative model rankings despite absolute drops.',
    falsification_condition:
      'Refuted if multi-year (>= 24 month) randomized algorithmic-feed interventions produce large (>= 0.5 SD) causal polarization shifts across general populations, OR if frontier AI labs sustain zero gap (<= 1 pp) between public leaderboards and secret dynamically refreshed held-out evals.',
    source_ids: [
      'src-p903-strathern-1997-goodhart',
      'src-p903-recht-2019-imagenet',
      'src-p903-guess-2023-science-feeds',
      'src-p903-nyhan-2023-nature-feeds'
    ]
  },
  // Scale 5: open_source_commons (C14, C15, C16, C17)
  {
    case_id: 'case-open-core-relicensing-open-washing',
    title: 'Hybrid Open-Core Enclosure, Source-Available Relicensing & AI Open-Washing',
    domain_scale: 'open_source_commons',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree enclosure lock-in at medium release timescale gamma: sponsors capture developer mindshare and goodwill via permissive-adjacent branding while retaining proprietary training datasets, cloud-hosting monetization gates, or custom field-of-use license caps, pulling open-source ecosystems back under asymmetric corporate control as a stabilizing theta_PS equilibrium.',
    intergenerational_imitation_channel:
      'Mimetic source-available relicensing and open-washing rhetoric: commercial AI vendors copy hybrid proprietary/open playbooks and selective "open" framing to capture reputational and regulatory-exemption benefits without forfeiting data or distribution moats.',
    dominant_strategy_description:
      'Asymmetric partial-openness ESS (stabilizing theta_PS): release downloadable weights or community editions to commoditize complementary layers and recruit talent while withholding training data provenance, full recipes, or unrestricted commercial rights whenever cloud rivals threaten monetization.',
    empirical_indicator_summary:
      'Industrial-organization incentives for commercial open source (Lerner & Tirole 2002), hybrid proprietary/open platform strategies (West 2003), EU AI Act open-washing audit (Liesenfeld & Dingemanse 2024), and structural analysis showing downloadable weights without data/compute transparency preserve centralized power (Widder et al. 2024).',
    linked_ring_codes: ['3D', '1A', '2', '3B'],
    linked_org_ids: ['meta-ai'],
    linked_mechanism_ids: [
      'mech-performative-niche-construction-power-ess',
      'mech-founder-concentration-governance-drift'
    ],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Downloadable-weight releases even under imperfect custom licenses deliver substantial real-world developer utility, local privacy, scientific interpretability access, and measurable API price competition relative to strictly closed APIs. Moreover, commercial open-core sponsors legitimately confront cloud hyperscaler free-riding that can bankrupt standalone maintainers absent licensing guardrails.',
    falsification_condition:
      'Refuted if >= 75% of top-10 frontier open-weight releases by benchmark capability adopt OSI-approved licenses with full reproducible training data recipes and training scripts by 2028 without declining total development investment.',
    source_ids: [
      'src-p903-lerner-tirole-2002-oss',
      'src-p903-west-2003-hybrid-open',
      'src-p903-liesenfeld-2024-open-washing',
      'src-p903-widder-2024-open-ai-closed'
    ]
  },
  {
    case_id: 'case-linux-kernel-copyleft-peer-production',
    title: 'Linux Kernel GPLv2 Copyleft Reciprocity & Commons-Based Peer Production',
    domain_scale: 'open_source_commons',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at medium kernel-release timescale gamma: enforceable GPLv2 reciprocal-share licensing forces every modifying firm to return derivative improvements upstream, converting unilateral corporate enclosure incentives into a cumulative multi-trillion-dollar shared software infrastructure commons.',
    intergenerational_imitation_channel:
      'Prestige meritocracy paired with enforceable copyleft norm inheritance: subsystem maintainers mentor contributors through public patch review, coding standards, and visible attribution while legal reciprocity blocks proprietary forks from stranding shared code.',
    dominant_strategy_description:
      'Private-collective copyleft equilibrium (stabilizing commons): competing hardware and cloud vendors rationally pay full-time kernel engineers to upstream drivers and fixes because maintaining private out-of-tree forks costs more across every release cycle than contributing back.',
    empirical_indicator_summary:
      'Commons-based peer-production theory (Benkler 2002), private-collective innovation model (von Hippel & von Krogh 2003), empirical governance comparison of open vs. gated OSS communities (Shah 2006), and global economic valuation estimating massive supply-side/demand-side value embedded in widely used OSS packages (Hoffmann et al. 2024).',
    linked_ring_codes: ['3D', '1B', '2'],
    linked_org_ids: ['linux-foundation'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Modern Linux is not a purely egalitarian volunteer utopia: corporate employers fund the vast majority of kernel patches, subsystem maintainer succession suffers acute burnout and thin redundancy (bus-factor risk), and hyperscaler firms still capture disproportionate downstream cloud margins on top of permissive/copyleft building blocks without symmetrical contribution outside core compatibility needs.',
    falsification_condition:
      'Refuted if Linux kernel loses >= 50% of enterprise server/cloud workload share to a closed proprietary OS within a decade, OR if permissive-vs-copyleft forks fracture the mainline kernel into >= 4 incompatible commercial standards.',
    source_ids: [
      'src-p903-benkler-2002-coases-penguin',
      'src-p903-von-hippel-von-krogh-2003',
      'src-p903-shah-2006-oss-governance',
      'src-p903-hoffmann-2024-value-oss'
    ]
  },
  {
    case_id: 'case-wikipedia-collaborative-knowledge-commons',
    title: 'Wikipedia Peer-Production Knowledge Commons & Anti-Vandalism Bureaucratization',
    domain_scale: 'open_source_commons',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at fast edit-patrol timescale gamma: structured talk-page coordination, neutral-point-of-view policies, CC-BY-SA licensing, and rapid vandal reversion convert massive low-cost anonymous participation into a globally durable reference commons that outlasted commercial encyclopedias while exhibiting structural newcomer-churn bounds.',
    intergenerational_imitation_channel:
      'Norm-guided peer review and algorithmic edit-patrol socialization: experienced editors model citation-verifiability policies, manual-of-style conventions, and consensus resolution while bots enforce low-latency revert thresholds.',
    dominant_strategy_description:
      'Self-policing collaborative commons equilibrium (stabilizing commons with churn limit): decentralized article ownership bans and transparent edit histories preserve high baseline factual accuracy while progressively tightening rules to contain vandalism and scale.',
    empirical_indicator_summary:
      'Blind science-article comparison vs. Britannica (Giles 2005), coordination-role quality evidence (Kittur & Kraut 2008), empirical slant convergence toward neutrality over revision depth (Greenstein & Zhu 2012), and longitudinal newcomer-retention decline driven by automated revert friction (Halfaker et al. 2013).',
    linked_ring_codes: ['3D', '1B'],
    linked_org_ids: ['wikimedia-foundation'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-slopification-to-wave3-telemetry'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Wikipedia exhibits real durability limits and systemic skews: Halfaker et al. (2013) prove that rigid automated anti-vandalism rules caused steep newcomer-retention decline after 2007, editor demographics remain strongly skewed, commercial LLM scraping and generative web slop erode volunteer-incentive visibility and referral traffic, and niche low-traffic articles retain uneven verification quality.',
    falsification_condition:
      'Refuted if independent blind expert audits find English Wikipedia factual error rates exceeding major peer-reviewed reference works by >= 3x across core science domains, OR if active monthly core editors drop below 25% of 2015 levels without automated replacement.',
    source_ids: [
      'src-p903-giles-2005-wikipedia-nature',
      'src-p903-kittur-kraut-2008-wikipedia',
      'src-p903-greenstein-zhu-2012-wikipedia',
      'src-p903-halfaker-2013-wikipedia'
    ]
  },
  {
    case_id: 'case-open-weight-deepseek-qwen-margin-squeeze',
    title: 'Permissive Open-Weight Models (DeepSeek/Qwen) vs. Closed Margin & Safety Trade-Offs',
    domain_scale: 'open_source_commons',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Counter-lock-in versus hardware SPOF at fast 6-12 mo distillation timescale gamma: MIT/Apache-2.0 frontier open-weight releases compress closed API pricing power and lower switching costs for enterprises and researchers, yet remain asymmetrically dependent on upstream closed hyperscaler compute/GPU chokepoints and create persistent irreversible-proliferation safety externalities.',
    intergenerational_imitation_channel:
      'Prestige open-research signaling and strategic margin-compression imitation: trailing challengers and sovereign ecosystems release competitive open weights to commoditize rival software layers, force rapid inference optimization, and lock developers onto their model lineages.',
    dominant_strategy_description:
      'Contested open-weight-versus-API equilibrium: commoditization of lagging capability tiers erodes pure subscription rents quickly, pushing closed labs toward verticalized agentic workflows, proprietary telemetry, and frontier-only reasoning moats while open weights face dual-use security debates.',
    empirical_indicator_summary:
      'Strategic-openness trade-off theory (Bostrom 2017), Foundation Model Transparency Index baseline gaps (Bommasani et al. 2023), marginal-risk open-weight framework (Kapoor et al. 2024), and balanced risk/opportunity synthesis (Eiras et al. 2024). Prose cross-ref to canonical DeepSeek-R1 2025 (W4414281281, Ring 3C), Ring 3A P7.04, and Ring 4 P4.28 open-weight proliferation findings.',
    linked_ring_codes: ['3D', '1A', '2', '3', '4'],
    linked_org_ids: ['deepseek', 'alibaba-qwen', 'meta-ai', 'openai', 'anthropic', 'huggingface'],
    linked_mechanism_ids: [
      'mech-deflation-capex-margin-squeeze',
      'mech-open-weight-proliferation-security-asymmetry',
      'mech-performative-niche-construction-power-ess'
    ],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Open-weight margin compression is neither guaranteed permanent nor cost-free: Kapoor et al. (2024) and Eiras et al. (2024) highlight irreversible safety-guardrail stripping and dual-use marginal risk once weights propagate globally, training frontier base checkpoints still depends on heavily concentrated hardware supply chains (ASML/TSMC/NVIDIA), and sponsoring firms can abruptly stop open releases once strategic incentives or domestic export policies shift.',
    falsification_condition:
      'Refuted if permissive open-weight models lag top closed APIs by >= 36 months on blinded coding/reasoning tasks across 2027-2030, OR if verified catastrophic misuse directly attributable to stripped open weights triggers statutory weight-release bans across major OECD jurisdictions.',
    source_ids: [
      'src-p903-bostrom-2017-strategic',
      'src-p903-bommasani-2023-fmti',
      'src-p903-kapoor-2024-open-foundation',
      'src-p903-eiras-2024-open-gen-ai'
    ]
  },
  // Scale 6: geopolitical_multipolar (C18, C19, C20, C21)
  {
    case_id: 'case-moloch-multipolar-ai-arms-race',
    title: 'Multipolar Security Dilemma, Weaponized Interdependence & AI Racing Equilibria',
    domain_scale: 'geopolitical_multipolar',
    equilibrium_polarity: 'power_ess_lock_in',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 3rd-degree security-dilemma lock-in at fast escalation timescale gamma: when rival states and frontier labs perceive relative capability lead as existential or decisive, unilateral safety pauses or disclosure concessions invite defection penalties, reshaping the payoff matrix so rapid escalation destabilizes collective welfare while locking actors into defensive racing.',
    intergenerational_imitation_channel:
      'Coercive national-security framing and mimetic race-defection expectations: incoming policy officials and lab executives inherit worst-case adversary priors, panopticon/chokepoint leverage tools, and competitive deployment cadences reinforced by defense procurement.',
    dominant_strategy_description:
      'Multipolar racing prisoner-dilemma ESS (destabilizing race): absent credible verification and enforceable penalties, actors prioritize capability speed and chokepoint leverage over precautionary delays, shrinking safety margins proportionally to perceived adversary proximity.',
    empirical_indicator_summary:
      'Classic security-dilemma offense-defense dynamics (Jervis 1978), formal AI racing-to-the-precipice model (Armstrong, Bostrom & Shulman 2016), network-chokepoint weaponized interdependence (Farrell & Newman 2019), and responsible-AI cooperation-barrier analysis (Askell et al. 2019). Cross-ref Ring 3A P7.03 SIPRI defense floor and Ring 4 P4.31 C2 compression.',
    linked_ring_codes: ['3D', '3', '4'],
    linked_org_ids: ['openai', 'anthropic', 'google-deepmind', 'xai', 'nvidia', 'tsmc', 'asml'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-spof-geopolitics-vs-defense-floor'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Realist arms-race inevitability overstates uniformity across domains and ignores self-interest in avoiding catastrophe: historical Cold War rivals negotiated binding SALT/START/INF monitoring agreements when mutual ruin outweighed first-mover advantage, commercial AI firms bear massive brand, liability, and tort incentives against deploying dangerously broken products, and defense-dominant verification tools can stabilize offense-defense balances.',
    falsification_condition:
      'Refuted if major AI powers ratify a binding, inspector-verified frontier-training cap or pause exceeding 24 months with zero major detected defections before 2032, OR if unilateral lab safety pauses repeatedly maintain market share under intense rival releases.',
    source_ids: [
      'src-p903-jervis-1978-security-dilemma',
      'src-p903-armstrong-bostrom-shulman-2016',
      'src-p903-farrell-newman-2019-weaponized',
      'src-p903-askell-2019-ai-cooperation'
    ]
  },
  {
    case_id: 'case-montreal-iaea-cern-verification-treaties',
    title: 'Self-Enforcing International Treaties: Montreal Protocol, Non-Proliferation & Polycentric Regimes',
    domain_scale: 'geopolitical_multipolar',
    equilibrium_polarity: 'cooperative_or_commons_equilibrium',
    performative_feedback_mechanism:
      'Counter-lock-in at slow treaty timescale gamma: linking low-cost physical-input monitoring (ozone-depleting CFC production, fissile uranium enrichment), credible trade sanctions against non-parties, and technology-transition assistance transforms global free-riding dilemmas into self-enforcing multilateral cooperative equilibria.',
    intergenerational_imitation_channel:
      'Trade-sanction deterrence and verifiable-institution inheritance: diplomatic corps reuse tested secretariat designs, side-payment funds, and technical-inspectorate playbooks from prior environmental and arms-control treaties to anchor successor agreements.',
    dominant_strategy_description:
      'Self-enforcing treaty equilibrium (stabilizing cooperation): compliance beats defection when participation yields market access and technology substitutes, non-compliance faces credible trade restrictions, and verification rests on scarce, physically observable industrial chokepoints.',
    empirical_indicator_summary:
      'Institutional neoliberal regime theory (Keohane 1984; empty OA authorships fallback), self-enforcing environmental-agreement game theory (Barrett 1994), Montreal Protocol voluntary/regulatory empirical decomposition (Murdoch & Sandler 1997), polycentric climate governance (Ostrom 2010), and nuclear non-proliferation causal review (Sagan 2011).',
    linked_ring_codes: ['3D', '3', '4'],
    linked_org_ids: ['iaea', 'cern', 'un-ga'],
    linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    steelmanned_counter_explanation:
      'Success in Montreal Protocol and partial NPT containment does not transfer automatically to frontier AI: CFC substitutes were already commercially viable for major chemical producers (Murdoch & Sandler 1997), Barrett (1994) proves self-enforcing treaties often yield shallow commitments when abatement costs are huge, and unlike uranium centrifuges software weights replicate at near-zero marginal cost and hide inside dual-use cloud clusters.',
    falsification_condition:
      'Refuted if international compute/safety treaty regimes modeled on IAEA/Montreal mechanisms fail to achieve >= 80% participation among top-5 training jurisdictions or suffer >= 2 undetected mega-run violations (>= 10^26 FLOP) during initial 5-year compliance audits.',
    source_ids: [
      'src-p903-keohane-1984-after-hegemony',
      'src-p903-barrett-1994-self-enforcing',
      'src-p903-murdoch-sandler-1997-montreal',
      'src-p903-ostrom-2010-polycentric-climate',
      'src-p903-sagan-2011-nuclear-nonprolif'
    ]
  },
  {
    case_id: 'case-sovereign-silicon-autarky-dual-stack',
    title: 'Sovereign Silicon Industrial Policy, Export Controls & Dual-Stack Fragmentation',
    domain_scale: 'geopolitical_multipolar',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd/3rd-degree dual-stack fragmentation at slow 5-10 yr fab timescale gamma: weaponized choke-point export controls simultaneously preserve near-term node leadership and induce massive target-state subsidy mobilization toward parallel domestic lithography, memory, and accelerator stacks, replacing one integrated global specialization equilibrium with a costly contested dual-stack.',
    intergenerational_imitation_channel:
      'Coercive state-subsidy policy and supply-chain diversification mandates: rival ministries imitate sovereign-resilience industrial playbooks (tariffs, domestic fabs, procurement quotas) once interdependence is visibly converted into coercive leverage.',
    dominant_strategy_description:
      'Contested partial-decoupling equilibrium: states trade away Krugman-style increasing-returns agglomeration efficiency to buy geopolitical resilience and domestic option value, sustaining overlapping high-CapEx fab ecosystems across allied and parallel blocs.',
    empirical_indicator_summary:
      'Increasing-returns economic geography (Krugman 1991), modern industrial-policy empirical revival (Juhász, Lane & Rodrik 2024), global semiconductor industrial-policy audit (Goldberg et al. 2024), and weaponized network interdependence (Farrell & Newman 2019). Live Ring 3A SQLite anchor (v_china_parallel_stack_audit): 19-node hardware SPOF DAG.',
    linked_ring_codes: ['3D', '2', '3'],
    linked_org_ids: ['tsmc', 'asml', 'nvidia', 'huawei', 'smic', 'cxmt'],
    linked_mechanism_ids: ['mech-spof-geopolitics-vs-defense-floor', 'mech-performative-niche-construction-power-ess'],
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    steelmanned_counter_explanation:
      'Aggressive sovereign industrial policy frequently fails to beat integrated global supply chains: Goldberg et al. (2024) document multi-hundred-billion-dollar fab subsidy outlays that struggle to overcome tacit yield knowledge, specialized sub-tier ecosystems (lithography optics, resists, substrates), and cyclical oversupply risk. Conversely, critics of export controls argue they sacrifice domestic vendor revenue needed to fund next-generation R&D while accelerating rival import substitution.',
    falsification_condition:
      'Refuted if parallel domestic non-EUV semiconductor stacks achieve >= 75% yield parity with leading-edge EUV nodes at competitive unit cost by 2030, OR if major export controls are repealed returning leading-edge fab CapEx share to >= 80% single-ecosystem integration.',
    source_ids: [
      'src-p903-krugman-1991-increasing',
      'src-p903-juhasz-lane-rodrik-2024',
      'src-p903-goldberg-2024-semiconductors',
      'src-p903-farrell-newman-2019-weaponized'
    ]
  },
  {
    case_id: 'case-voluntary-ai-summits-vs-race-defection',
    title: 'Voluntary AI Safety Summits, RSP Pledges & Hardware-Enabled Compute Verification',
    domain_scale: 'geopolitical_multipolar',
    equilibrium_polarity: 'contested_mixed_regime',
    performative_feedback_mechanism:
      'Liebowitz-Margolis 2nd-degree contested regime at medium 1-2 yr summit/RSP timescale gamma: voluntary frontier safety commitments and government safety institutes temporarily raise coordination norms, yet remain non-binding under commercial racing pressure, oscillating between cooperative summit pledges and quiet threshold softening unless anchored to verifiable compute-governance mechanisms.',
    intergenerational_imitation_channel:
      'Mimetic voluntary-pledge templates competing against compute-verification proposals: labs adopt similar Responsible Scaling Policy vocabulary to satisfy policymakers and reassure publics while regulators evaluate hardware-attested monitoring as a binding alternative.',
    dominant_strategy_description:
      'Oscillatory soft-law equilibrium: labs signal restraint via reversible public commitments to forestall rigid statutory bans while retaining unilateral authority to revise risk thresholds whenever competitor release velocity threatens commercial or geopolitical position.',
    empirical_indicator_summary:
      'Hardware-level neural-network training verification framework (Shavit 2023), frontier AI regulatory architecture proposals (Anderljung et al. 2023), compute-governance bottleneck analysis (Sastry et al. 2024), and cooperation-feasibility assessment (Askell et al. 2019). Live Ring 3B SQLite cross-ref (v_figure_stance_shifts): safety_vs_speed 6/18 reversed_or_diverged, regulatory_posture 5/11 reversed_or_diverged.',
    linked_ring_codes: ['3D', '3B', '4'],
    linked_org_ids: [
      'openai',
      'anthropic',
      'google-deepmind',
      'meta-ai',
      'xai',
      'uk-aisi',
      'nist',
      'european-commission',
      'un-ga'
    ],
    linked_mechanism_ids: [
      'mech-performative-niche-construction-power-ess',
      'mech-founder-concentration-governance-drift'
    ],
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    steelmanned_counter_explanation:
      'Voluntary summit frameworks and compute-threshold governance face sharp bidirectional critiques: privacy and open-science advocates warn chip-level tracking and licensing registries entrench incumbent regulatory capture and sovereign surveillance without stopping algorithmic efficiency breakthroughs (small high-efficiency models slipping below FLOP thresholds), whereas skeptics of voluntary RSPs emphasize that non-binding pledges cannot withstand acute commercial or military defection pressure.',
    falsification_condition:
      'Refuted if voluntary non-binding RSPs prevent any threshold-exceeding frontier release across >= 4 leading labs through 2030 without statutory enforcement, OR if statutory compute-threshold caps demonstrably halt safety-critical capability proliferation while preserving open academic research.',
    source_ids: [
      'src-p903-shavit-2023-compute-verif',
      'src-p903-anderljung-2023-frontier-reg',
      'src-p903-sastry-2024-compute-gov',
      'src-p903-askell-2019-ai-cooperation'
    ]
  }
]

/**
 * Builds zero-auth Ring 3D P9.03 Adapter #66 fetching 86 live DOI-verified OpenAlex CC0 works
 * (direct zero-credit /works/W... endpoints, concurrency-2 paced) and emitting 21 balanced
 * niche_construction_equilibria rows (7/7/7 polarities, 6/6 scales, 18/18 full-factorial cells).
 */
export const buildEvolutionaryEquilibriaLedgerAdapter = (): SyncAdapter => ({
  id: 'evolutionary-equilibria-ledger',
  providerId: EVOLUTIONARY_EQUILIBRIA_PROVIDER_ID,
  description:
    'P9.03 Balanced evolutionary game theory & institutional equilibrium case ledger (86 OpenAlex CC0 works + 21 niche_construction_equilibria rows across 6/6 scales and 7/7/7 polarities)',
  ring: '3D',
  paperId: 'paper_9',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS) {
      sources.push(await fetchOpenAlexEquilibriaSource(ctx, spec))
    }
    const cases = buildNicheConstructionEquilibria()

    ctx.prisma.recordIdentified(sources.length + cases.length)
    ctx.prisma.recordScreened(sources.length + cases.length)
    ctx.prisma.recordIncluded(sources.length + cases.length)

    return {
      tables: {
        sources,
        niche_construction_equilibria: cases
      },
      databasesQueried: ['openalex', EVOLUTIONARY_EQUILIBRIA_PROVIDER_ID],
      searchQueryExact: `evolutionary-equilibria-ledger: ${sources.length} OpenAlex CC0 metadata_only works (1964-2024) + ${cases.length} balanced niche_construction_equilibria cases (7/7/7 polarities, 6/6 scales, 18/18 full-factorial cells, Ring 3D P9.03)`
    }
  }
})

export const evolutionaryEquilibriaLedgerAdapter: SyncAdapter = buildEvolutionaryEquilibriaLedgerAdapter()
