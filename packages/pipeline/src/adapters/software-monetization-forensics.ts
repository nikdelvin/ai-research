import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import {
  type CohortSourceSpec,
  extractPrimaryDocProof,
  parseOpenAlexHistoryWork,
  SEC_EDGAR_COHORT_USER_AGENT
} from './software-cohort-desktop.ts'

export const SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID = 'software-monetization-forensics-sources'

/**
 * Seven already-canonical OpenAlex work IDs intentionally excluded from `src-p1006-*`
 * to guarantee zero `canonical_url` collisions (prose cross-reference only).
 */
export const EXCLUDED_CANONICAL_P1006_OA_IDS: readonly string[] = [
  'W2168079837',
  'W1975680228',
  'W3125061297',
  'W2114296561',
  'W3123695987',
  'W607774195',
  'W2100920006'
]

/**
 * Eight caught wrong-paper DOI traps mechanically banned from `src-p1006-*`.
 */
export const BANNED_P1006_WRONG_DOIS: readonly string[] = [
  '10.1287/mnsc.1070.0743',
  '10.2307/3117329',
  '10.1287/mnsc.1080.0884',
  '10.1016/j.jss.2009.02.011',
  '10.1287/isre.1120.0446',
  '10.2307/3003344',
  '10.3386/w23140',
  '10.1287/isre.1080.0191'
]

/**
 * 63 live-verified HTTP 200, non-colliding, non-bare-root, non-SPA `src-p1006-*` sources
 * (32 DOI-locked OpenAlex CC0 works + 16 immutable SEC EDGAR 10-K/8-K HTML filings + 15 primary/regulatory/Wayback docs).
 */
export const SOFTWARE_MONETIZATION_FORENSICS_SOURCES: readonly CohortSourceSpec[] = [
  // 1-32: DOI-locked OpenAlex CC0 scholarly monetization, durability, tying, switching, dark-pattern & steelman works
  {
    source_id: 'src-p1006-oa-humphrey-2002-unbundling',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2098363400',
    license_spdx: 'CC0-1.0',
    title: 'Software Unbundling: A Personal Perspective',
    authors_or_org: 'Watts S. Humphrey',
    fallbackPublishedAt: '2002-01-01',
    slug: 'p1006-oa-W2098363400',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1109/85.988582'
  },
  {
    source_id: 'src-p1006-oa-cortada-2018-ibm',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2791840355',
    license_spdx: 'CC0-1.0',
    title: "Change and Continuity at IBM: Key Themes in Histories of IBM's Information Technology Business",
    authors_or_org: 'James W. Cortada',
    fallbackPublishedAt: '2018-03-26',
    slug: 'p1006-oa-W2791840355',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1017/s0007680518000041'
  },
  {
    source_id: 'src-p1006-oa-coase-1972-durability',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2063515507',
    license_spdx: 'CC0-1.0',
    title: 'Durability and Monopoly',
    authors_or_org: 'R. H. Coase',
    fallbackPublishedAt: '1972-04-01',
    slug: 'p1006-oa-W2063515507',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1086/466731'
  },
  {
    source_id: 'src-p1006-oa-bulow-1982-durable',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2060762444',
    license_spdx: 'CC0-1.0',
    title: 'Durable-Goods Monopolists',
    authors_or_org: 'Jeremy I. Bulow',
    fallbackPublishedAt: '1982-04-01',
    slug: 'p1006-oa-W2060762444',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1086/261058'
  },
  {
    source_id: 'src-p1006-oa-gul-sonnenschein-1986',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2141481859',
    license_spdx: 'CC0-1.0',
    title: 'Foundations of Dynamic Monopoly and the Coase Conjecture',
    authors_or_org: 'Faruk Gul, Hugo Sonnenschein & Robert Wilson',
    fallbackPublishedAt: '1986-06-01',
    slug: 'p1006-oa-W2141481859',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1016/0022-0531(86)90024-4'
  },
  {
    source_id: 'src-p1006-oa-waldman-2003-durable',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2040670567',
    license_spdx: 'CC0-1.0',
    title: 'Durable Goods Theory for Real World Markets',
    authors_or_org: 'Michael Waldman',
    fallbackPublishedAt: '2003-02-01',
    slug: 'p1006-oa-W2040670567',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1257/089533003321164985'
  },
  {
    source_id: 'src-p1006-oa-board-pycia-2014-coase',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2099091634',
    license_spdx: 'CC0-1.0',
    title: 'Outside Options and the Failure of the Coase Conjecture',
    authors_or_org: 'Simon Board & Marek Pycia',
    fallbackPublishedAt: '2014-02-01',
    slug: 'p1006-oa-W2099091634',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1257/aer.104.2.656'
  },
  {
    source_id: 'src-p1006-oa-fudenberg-tirole-1998',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2052349846',
    license_spdx: 'CC0-1.0',
    title: 'Upgrades, Tradeins, and Buybacks',
    authors_or_org: 'Drew Fudenberg & Jean Tirole',
    fallbackPublishedAt: '1998-01-01',
    slug: 'p1006-oa-W2052349846',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.2307/2555887'
  },
  {
    source_id: 'src-p1006-oa-ellison-fudenberg-2000',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2163758950',
    license_spdx: 'CC0-1.0',
    title: 'The Neo-Luddite Approach to Upgrading',
    authors_or_org: 'Glenn Ellison & Drew Fudenberg',
    fallbackPublishedAt: '2000-01-01',
    slug: 'p1006-oa-W2163758950',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.2307/2601040'
  },
  {
    source_id: 'src-p1006-oa-whinston-1989-tying',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2135412540',
    license_spdx: 'CC0-1.0',
    title: 'Tying, Foreclosure, and Exclusion',
    authors_or_org: 'Michael D. Whinston',
    fallbackPublishedAt: '1989-06-01',
    slug: 'p1006-oa-W2135412540',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.3386/w2995'
  },
  {
    source_id: 'src-p1006-oa-bakos-brynjolfsson-1999',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3122946301',
    license_spdx: 'CC0-1.0',
    title: 'Bundling Information Goods: Pricing, Profits, and Efficiency',
    authors_or_org: 'Yannis Bakos & Erik Brynjolfsson',
    fallbackPublishedAt: '1999-12-01',
    slug: 'p1006-oa-W3122946301',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1287/mnsc.45.12.1613'
  },
  {
    source_id: 'src-p1006-oa-nalebuff-2004-bundling',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2050659050',
    license_spdx: 'CC0-1.0',
    title: 'Bundling as an Entry Barrier',
    authors_or_org: 'Barry Nalebuff',
    fallbackPublishedAt: '2004-02-01',
    slug: 'p1006-oa-W2050659050',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1162/003355304772839551'
  },
  {
    source_id: 'src-p1006-oa-deneckere-mcafee-1996',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4255563701',
    license_spdx: 'CC0-1.0',
    title: 'Damaged Goods',
    authors_or_org: 'Raymond J. Deneckere & R. Preston McAfee',
    fallbackPublishedAt: '1996-06-01',
    slug: 'p1006-oa-W4255563701',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1111/j.1430-9134.1996.00149.x'
  },
  {
    source_id: 'src-p1006-oa-klemperer-1995-switching',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2017732813',
    license_spdx: 'CC0-1.0',
    title:
      'Competition When Consumers Have Switching Costs: An Overview with Applications to Industrial Organization, Macroeconomics, and International Trade',
    authors_or_org: 'Paul Klemperer',
    fallbackPublishedAt: '1995-10-01',
    slug: 'p1006-oa-W2017732813',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.2307/2298075'
  },
  {
    source_id: 'src-p1006-oa-varian-2000-renting',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2099749780',
    license_spdx: 'CC0-1.0',
    title: 'Buying, Sharing and Renting Information Goods',
    authors_or_org: 'Hal R. Varian',
    fallbackPublishedAt: '2000-12-01',
    slug: 'p1006-oa-W2099749780',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1111/1467-6451.00133'
  },
  {
    source_id: 'src-p1006-oa-varian-2005-copying',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2147509925',
    license_spdx: 'CC0-1.0',
    title: 'Copying and Copyright',
    authors_or_org: 'Hal R. Varian',
    fallbackPublishedAt: '2005-04-01',
    slug: 'p1006-oa-W2147509925',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1257/0895330054048768'
  },
  {
    source_id: 'src-p1006-oa-cusumano-2008-software',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2123270021',
    license_spdx: 'CC0-1.0',
    title: 'The Changing Software Business: Moving from Products to Services',
    authors_or_org: 'Michael A. Cusumano',
    fallbackPublishedAt: '2008-01-01',
    slug: 'p1006-oa-W2123270021',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1109/mc.2008.29'
  },
  {
    source_id: 'src-p1006-oa-gabaix-laibson-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3122035289',
    license_spdx: 'CC0-1.0',
    title: 'Shrouded Attributes, Consumer Myopia, and Information Suppression in Competitive Markets',
    authors_or_org: 'Xavier Gabaix & David Laibson',
    fallbackPublishedAt: '2006-05-01',
    slug: 'p1006-oa-W3122035289',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1162/qjec.2006.121.2.505'
  },
  {
    source_id: 'src-p1006-oa-dellavigna-malmendier-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2026559010',
    license_spdx: 'CC0-1.0',
    title: 'Paying Not to Go to the Gym',
    authors_or_org: 'Stefano DellaVigna & Ulrike Malmendier',
    fallbackPublishedAt: '2006-05-01',
    slug: 'p1006-oa-W2026559010',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1257/aer.96.3.694'
  },
  {
    source_id: 'src-p1006-oa-einav-klopack-2023-subs',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4385799721',
    license_spdx: 'CC0-1.0',
    title: 'Selling Subscriptions',
    authors_or_org: 'Liran Einav, Benjamin Klopack & Neale Mahoney',
    fallbackPublishedAt: '2023-08-01',
    slug: 'p1006-oa-W4385799721',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.3386/w31547'
  },
  {
    source_id: 'src-p1006-oa-mathur-2019-dark-patterns',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4288086176',
    license_spdx: 'CC0-1.0',
    title: 'Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites',
    authors_or_org: 'Arunesh Mathur et al.',
    fallbackPublishedAt: '2019-11-07',
    slug: 'p1006-oa-W4288086176',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1145/3359183'
  },
  {
    source_id: 'src-p1006-oa-luguri-strahilevitz-2021',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3137759237',
    license_spdx: 'CC0-1.0',
    title: 'Shining a Light on Dark Patterns',
    authors_or_org: 'Jamie Luguri & Lior Jacob Strahilevitz',
    fallbackPublishedAt: '2021-01-01',
    slug: 'p1006-oa-W3137759237',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1093/jla/laaa006'
  },
  {
    source_id: 'src-p1006-oa-birch-muniesa-2020-assetization',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4248739107',
    license_spdx: 'CC0-1.0',
    title: 'Assetization: Turning Things into Assets in Technoscientific Capitalism',
    authors_or_org: 'Kean Birch & Fabian Muniesa',
    fallbackPublishedAt: '2020-07-14',
    slug: 'p1006-oa-W4248739107',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.7551/mitpress/12075.001.0001'
  },
  {
    source_id: 'src-p1006-oa-august-tunca-2006-patching',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2125639892',
    license_spdx: 'CC0-1.0',
    title: 'Network Software Security and User Incentives',
    authors_or_org: 'Terrence August & Tunay I. Tunca',
    fallbackPublishedAt: '2006-10-31',
    slug: 'p1006-oa-W2125639892',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1287/mnsc.1060.0568'
  },
  {
    source_id: 'src-p1006-oa-arora-krishnan-2009-patching',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2120197657',
    license_spdx: 'CC0-1.0',
    title: 'An Empirical Analysis of Software Vendors’ Patch Release Behavior: Impact of Vulnerability Disclosure',
    authors_or_org: 'Ashish Arora, Ramayya Krishnan, Rahul Telang & Yubao Yang',
    fallbackPublishedAt: '2009-06-12',
    slug: 'p1006-oa-W2120197657',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1287/isre.1080.0226'
  },
  {
    source_id: 'src-p1006-oa-august-niculescu-2014-cloud-sec',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3125265168',
    license_spdx: 'CC0-1.0',
    title: 'Cloud Implications on Software Network Structure and Security Risks',
    authors_or_org: 'Terrence August, Marius Florin Niculescu & Hyoduk Shin',
    fallbackPublishedAt: '2014-07-21',
    slug: 'p1006-oa-W3125265168',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1287/isre.2014.0527'
  },
  {
    source_id: 'src-p1006-oa-brynjolfsson-2010-cloud-elec',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2086220924',
    license_spdx: 'CC0-1.0',
    title: 'Cloud Computing and Electricity: Beyond the Utility Model',
    authors_or_org: 'Erik Brynjolfsson, Paul Hofmann & John Jordan',
    fallbackPublishedAt: '2010-05-01',
    slug: 'p1006-oa-W2086220924',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1145/1735223.1735234'
  },
  {
    source_id: 'src-p1006-oa-jin-mcelheran-2024-cloud',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4405640029',
    license_spdx: 'CC0-1.0',
    title: 'Economies Before Scale: Learning, Survival, and Performance of Young Plants in the Age of Cloud Computing',
    authors_or_org: 'Wang Jin & Kristina McElheran',
    fallbackPublishedAt: '2024-12-20',
    slug: 'p1006-oa-W4405640029',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1287/mnsc.2019.03116'
  },
  {
    source_id: 'src-p1006-oa-destefano-2025-cloud-growth',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121692461',
    license_spdx: 'CC0-1.0',
    title: 'Cloud Computing and Firm Growth',
    authors_or_org: 'Timothy DeStefano, Richard Kneller & Jonathan Timmis',
    fallbackPublishedAt: '2025-11-25',
    slug: 'p1006-oa-W3121692461',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1162/rest_a_01393'
  },
  {
    source_id: 'src-p1006-oa-seethamraju-2014-sme-saas',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2010062879',
    license_spdx: 'CC0-1.0',
    title:
      'Adoption of Software as a Service (SaaS) Enterprise Resource Planning (ERP) Systems in Small and Medium Sized Enterprises (SMEs)',
    authors_or_org: 'Ravi Seethamraju',
    fallbackPublishedAt: '2014-05-27',
    slug: 'p1006-oa-W2010062879',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1007/s10796-014-9506-5'
  },
  {
    source_id: 'src-p1006-oa-ellis-gibbs-1989-groupware',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4236824789',
    license_spdx: 'CC0-1.0',
    title: 'Concurrency Control in Groupware Systems',
    authors_or_org: 'C. A. Ellis & S. J. Gibbs',
    fallbackPublishedAt: '1989-01-01',
    slug: 'p1006-oa-W4236824789',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1145/67544.66963'
  },
  {
    source_id: 'src-p1006-oa-shapiro-2011-crdt',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1516319412',
    license_spdx: 'CC0-1.0',
    title: 'Conflict-Free Replicated Data Types',
    authors_or_org: 'Marc Shapiro, Nuno Preguiça, Carlos Baquero & Marek Zawirski',
    fallbackPublishedAt: '2011-01-01',
    slug: 'p1006-oa-W1516319412',
    extension: 'json',
    httpProviderId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
    expectedDoi: '10.1007/978-3-642-24550-3_29'
  },

  // 33-48: 16 immutable historical SEC EDGAR 10-K / 8-K HTML filings (`companyfacts` reserved for P11.01)
  {
    source_id: 'src-p1006-sec-adobe-10k-fy2013',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/796343/000079634314000004/adbe10kfy13.htm',
    license_spdx: 'Public-Domain',
    title: 'Adobe Systems Incorporated Form 10-K (FY2013)',
    authors_or_org: 'Adobe Systems Incorporated / U.S. SEC EDGAR',
    fallbackPublishedAt: '2014-01-21',
    slug: 'p1006-sec-adobe-10k-fy2013',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000796343'
  },
  {
    source_id: 'src-p1006-sec-adobe-10k-fy2016',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/796343/000079634317000031/adbe10kfy16.htm',
    license_spdx: 'Public-Domain',
    title: 'Adobe Systems Incorporated Form 10-K (FY2016)',
    authors_or_org: 'Adobe Systems Incorporated / U.S. SEC EDGAR',
    fallbackPublishedAt: '2017-01-20',
    slug: 'p1006-sec-adobe-10k-fy2016',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000796343'
  },
  {
    source_id: 'src-p1006-sec-adobe-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/796343/000079634326000003/adbe-20251128.htm',
    license_spdx: 'Public-Domain',
    title: 'Adobe Inc. Form 10-K (FY2025)',
    authors_or_org: 'Adobe Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2026-01-15',
    slug: 'p1006-sec-adobe-10k-fy2025',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000796343'
  },
  {
    source_id: 'src-p1006-sec-autodesk-10k-fy2016',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/769397/000076939716000067/adsk-0131201610xk.htm',
    license_spdx: 'Public-Domain',
    title: 'Autodesk, Inc. Form 10-K (FY2016)',
    authors_or_org: 'Autodesk, Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2016-03-23',
    slug: 'p1006-sec-autodesk-10k-fy2016',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000769397'
  },
  {
    source_id: 'src-p1006-sec-autodesk-10k-fy2018',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/769397/000076939718000011/adsk-0131201810xk.htm',
    license_spdx: 'Public-Domain',
    title: 'Autodesk, Inc. Form 10-K (FY2018)',
    authors_or_org: 'Autodesk, Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2018-03-22',
    slug: 'p1006-sec-autodesk-10k-fy2018',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000769397'
  },
  {
    source_id: 'src-p1006-sec-autodesk-10k-fy2026',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/769397/000076939726000015/adsk-20260131.htm',
    license_spdx: 'Public-Domain',
    title: 'Autodesk, Inc. Form 10-K (FY2026)',
    authors_or_org: 'Autodesk, Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2026-03-03',
    slug: 'p1006-sec-autodesk-10k-fy2026',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000769397'
  },
  {
    source_id: 'src-p1006-sec-msft-10k-fy2012',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/789019/000119312512316848/d347676d10k.htm',
    license_spdx: 'Public-Domain',
    title: 'Microsoft Corporation Form 10-K (FY2012)',
    authors_or_org: 'Microsoft Corporation / U.S. SEC EDGAR',
    fallbackPublishedAt: '2012-07-26',
    slug: 'p1006-sec-msft-10k-fy2012',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000789019'
  },
  {
    source_id: 'src-p1006-sec-msft-10k-fy2016',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/789019/000119312516662209/d187868d10k.htm',
    license_spdx: 'Public-Domain',
    title: 'Microsoft Corporation Form 10-K (FY2016)',
    authors_or_org: 'Microsoft Corporation / U.S. SEC EDGAR',
    fallbackPublishedAt: '2016-07-28',
    slug: 'p1006-sec-msft-10k-fy2016',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000789019'
  },
  {
    source_id: 'src-p1006-sec-broadcom-10k-fy2024',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1730168/000173016824000139/avgo-20241103.htm',
    license_spdx: 'Public-Domain',
    title: 'Broadcom Inc. Form 10-K (FY2024)',
    authors_or_org: 'Broadcom Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2024-12-20',
    slug: 'p1006-sec-broadcom-10k-fy2024',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001730168'
  },
  {
    source_id: 'src-p1006-sec-broadcom-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1730168/000173016825000121/avgo-20251102.htm',
    license_spdx: 'Public-Domain',
    title: 'Broadcom Inc. Form 10-K (FY2025)',
    authors_or_org: 'Broadcom Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2025-12-18',
    slug: 'p1006-sec-broadcom-10k-fy2025',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001730168'
  },
  {
    source_id: 'src-p1006-sec-unity-8k-oct2023',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1810806/000119312523253118/d551719d8k.htm',
    license_spdx: 'Public-Domain',
    title: 'Unity Software Inc. Form 8-K (CEO Transition, Oct 10, 2023)',
    authors_or_org: 'Unity Software Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2023-10-10',
    slug: 'p1006-sec-unity-8k-oct2023',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001810806'
  },
  {
    source_id: 'src-p1006-sec-unity-10k-fy2023',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1810806/000181080624000053/unity-20231231.htm',
    license_spdx: 'Public-Domain',
    title: 'Unity Software Inc. Form 10-K (FY2023)',
    authors_or_org: 'Unity Software Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2024-02-29',
    slug: 'p1006-sec-unity-10k-fy2023',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001810806'
  },
  {
    source_id: 'src-p1006-sec-unity-10k-fy2024',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1810806/000181080625000026/unity-20241231.htm',
    license_spdx: 'Public-Domain',
    title: 'Unity Software Inc. Form 10-K (FY2024)',
    authors_or_org: 'Unity Software Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2025-02-21',
    slug: 'p1006-sec-unity-10k-fy2024',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001810806'
  },
  {
    source_id: 'src-p1006-sec-atlassian-10k-fy2024',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1650372/000165037224000036/team-20240630.htm',
    license_spdx: 'Public-Domain',
    title: 'Atlassian Corporation Form 10-K (FY2024)',
    authors_or_org: 'Atlassian Corporation / U.S. SEC EDGAR',
    fallbackPublishedAt: '2024-08-16',
    slug: 'p1006-sec-atlassian-10k-fy2024',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001650372'
  },
  {
    source_id: 'src-p1006-sec-intuit-10k-fy2024',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/896878/000089687824000039/intu-20240731.htm',
    license_spdx: 'Public-Domain',
    title: 'Intuit Inc. Form 10-K (FY2024)',
    authors_or_org: 'Intuit Inc. / U.S. SEC EDGAR',
    fallbackPublishedAt: '2024-09-04',
    slug: 'p1006-sec-intuit-10k-fy2024',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000896878'
  },
  {
    source_id: 'src-p1006-sec-ibm-10k-fy2024',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/51143/000005114325000015/ibm-20241231.htm',
    license_spdx: 'Public-Domain',
    title: 'International Business Machines Corporation Form 10-K (FY2024)',
    authors_or_org: 'IBM Corporation / U.S. SEC EDGAR',
    fallbackPublishedAt: '2025-02-25',
    slug: 'p1006-sec-ibm-10k-fy2024',
    extension: 'html',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000051143'
  },

  // 49-63: 15 non-SPA-shell official, regulatory, EC API & Wayback id_ primary documents
  {
    source_id: 'src-p1006-chm-ibm-1969',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.computerhistory.org/timeline/1969/',
    license_spdx: 'LicenseRef-CHM-Docs',
    title: 'Computer History Museum Timeline — 1969: IBM Unbundles Software and Services',
    authors_or_org: 'Computer History Museum',
    fallbackPublishedAt: '1969-06-23',
    slug: 'p1006-doc-chm-ibm-1969',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-doj-antitrust-history',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.justice.gov/atr/history-antitrust-division',
    license_spdx: 'Public-Domain',
    title: 'History of the Antitrust Division',
    authors_or_org: 'U.S. Department of Justice Antitrust Division',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1006-doc-doj-antitrust-history',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-msft-o365-launch-2011',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://news.microsoft.com/2011/06/28/microsoft-launches-office-365-globally/',
    license_spdx: 'LicenseRef-Microsoft-News',
    title: 'Microsoft Launches Office 365 Globally',
    authors_or_org: 'Microsoft Corporation',
    fallbackPublishedAt: '2011-06-28',
    slug: 'p1006-doc-msft-o365-launch-2011',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-msft-office-ltsc-2024',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://learn.microsoft.com/en-us/office/ltsc/2024/overview',
    license_spdx: 'CC-BY-4.0',
    title: 'Overview of Office LTSC 2024',
    authors_or_org: 'Microsoft Learn',
    fallbackPublishedAt: '2024-09-16',
    slug: 'p1006-doc-msft-office-ltsc-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-ftc-adobe-rosca-2024-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20240620000000id_/https://www.ftc.gov/news-events/news/press-releases/2024/06/ftc-takes-action-against-adobe-executives-hiding-fees-preventing-consumers-easily-cancelling',
    license_spdx: 'Public-Domain',
    title:
      'FTC Takes Action Against Adobe and Executives for Hiding Fees, Preventing Consumers from Easily Cancelling Software Subscriptions (Wayback Snapshot)',
    authors_or_org: 'U.S. Federal Trade Commission (via Internet Archive Wayback)',
    fallbackPublishedAt: '2024-06-17',
    slug: 'p1006-doc-ftc-adobe-rosca-2024-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1006-ftc-click-to-cancel-2024-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20241020000000id_/https://www.ftc.gov/news-events/news/press-releases/2024/10/federal-trade-commission-announces-final-click-cancel-rule-making-it-easier-consumers-end-recurring',
    license_spdx: 'Public-Domain',
    title: 'Federal Trade Commission Announces Final Click-to-Cancel Rule (Wayback Snapshot)',
    authors_or_org: 'U.S. Federal Trade Commission (via Internet Archive Wayback)',
    fallbackPublishedAt: '2024-10-16',
    slug: 'p1006-doc-ftc-click-to-cancel-2024-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1006-ec-broadcom-vmware-api',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/23/3777&language=en',
    license_spdx: 'CC-BY-4.0',
    title:
      'European Commission IP/23/3777: Mergers — Commission Clears Acquisition of VMware by Broadcom, Subject to Conditions',
    authors_or_org: 'European Commission (Presscorner JSON API)',
    fallbackPublishedAt: '2023-07-12',
    slug: 'p1006-doc-ec-broadcom-vmware-api',
    extension: 'json',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-cma-broadcom-vmware-2023',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.gov.uk/cma-cases/broadcom-slash-vmware-merger-inquiry',
    license_spdx: 'OGL-UK-3.0',
    title: 'Broadcom / VMware Merger Inquiry — Final Report & Clearance',
    authors_or_org: 'UK Competition and Markets Authority (CMA)',
    fallbackPublishedAt: '2023-08-21',
    slug: 'p1006-doc-cma-broadcom-vmware-2023',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-unity-runtime-sep12-2023-wb',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20230913000000id_/https://blog.unity.com/news/plan-pricing-and-packaging-updates',
    license_spdx: 'LicenseRef-Unity-Archive',
    title: 'Unity Plan Pricing and Packaging Updates — Initial Runtime Fee Announcement (Wayback Snapshot)',
    authors_or_org: 'Unity Technologies (via Internet Archive Wayback)',
    fallbackPublishedAt: '2023-09-12',
    slug: 'p1006-doc-unity-runtime-sep12-2023-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1006-unity-runtime-sep22-2023-wb',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20230923000000id_/https://blog.unity.com/news/open-letter-on-runtime-fee',
    license_spdx: 'LicenseRef-Unity-Archive',
    title: 'An Open Letter to Our Community on the Unity Runtime Fee (Wayback Snapshot)',
    authors_or_org: 'Marc Whitten / Unity Technologies (via Internet Archive Wayback)',
    fallbackPublishedAt: '2023-09-22',
    slug: 'p1006-doc-unity-runtime-sep22-2023-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1006-jetbrains-fallback-docs',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://sales.jetbrains.com/hc/en-gb/articles/207240845-What-is-a-perpetual-fallback-license',
    license_spdx: 'LicenseRef-JetBrains-Docs',
    title: 'What Is a Perpetual Fallback License?',
    authors_or_org: 'JetBrains s.r.o.',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1006-doc-jetbrains-fallback-docs',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-atlassian-cloud-journey-2020',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.atlassian.com/blog/announcements/journey-to-cloud',
    license_spdx: 'LicenseRef-Atlassian-Blog',
    title: 'A New Journey to Cloud: Ending New Server License Sales and Server Support',
    authors_or_org: 'Atlassian Corporation',
    fallbackPublishedAt: '2020-10-16',
    slug: 'p1006-doc-atlassian-cloud-journey-2020',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-37signals-once-blog-2023',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20230906181723id_/https://once.com/',
    license_spdx: 'LicenseRef-37signals-Blog',
    title: 'ONCE — Introducing ONCE (37signals Pay-Once Manifesto, Sep 2023, Wayback Archive)',
    authors_or_org: 'Jason Fried / 37signals',
    fallbackPublishedAt: '2023-09-06',
    slug: 'p1006-doc-37signals-once-blog-2023',
    extension: 'html',
    httpProviderId: 'wayback-cohort',
    requiredSubstrings: ['ONCE', '37signals', 'Jason Fried', 'subscription'],
    forbiddenSubstrings: ['https://www.hey.com/world/'],
    rejectBareRootCanonical: false
  },
  {
    source_id: 'src-p1006-once-campfire-2024',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://once.com/campfire',
    license_spdx: 'LicenseRef-37signals-Docs',
    title: 'ONCE — Campfire (Pay Once, Self-Hosted Group Chat)',
    authors_or_org: '37signals / ONCE',
    fallbackPublishedAt: '2024-01-30',
    slug: 'p1006-doc-once-campfire-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1006-canva-affinity-pledge-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://affinity.serif.com/en-us/press/newsroom/affinity-and-canva-pledge/',
    license_spdx: 'LicenseRef-Canva-Affinity',
    title: 'The Affinity and Canva Pledge: Perpetual Licenses and Fair Pricing',
    authors_or_org: 'Serif / Affinity & Canva',
    fallbackPublishedAt: '2024-03-27',
    slug: 'p1006-doc-canva-affinity-pledge-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  }
]

const SEC_ERROR_STUB_RE =
  /request rate threshold|undeclared automated tool|access denied|attention required!\s*\|\s*cloudflare|just a moment|404\s*-\s*page not found|no such key/i

/**
 * Validates an European Commission Presscorner JSON API payload (avoiding Angular SPA shell HTML).
 */
export const parseEcPresscornerDocument = (
  rawJsonText: string,
  expectedRef = 'IP/23/3777'
): { readonly reference: string; readonly bytes: number } => {
  const bytes = Buffer.byteLength(rawJsonText, 'utf-8')
  if (bytes < 500) {
    throw new Error(`EC Presscorner JSON payload too small: ${bytes} bytes`)
  }
  const parsed = JSON.parse(rawJsonText) as unknown
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('EC Presscorner JSON payload must be a non-null object')
  }
  if (!rawJsonText.includes(expectedRef)) {
    throw new Error(`EC Presscorner JSON payload missing expected reference "${expectedRef}"`)
  }
  return { reference: expectedRef, bytes }
}

/**
 * Validates an immutable SEC EDGAR 10-K/8-K archive HTML filing (non-stub, non-rate-limit, >= minBytes).
 */
export const parseSecFilingHtmlProof = (
  rawHtml: string,
  minBytes = 10_000
): { readonly bytes: number; readonly title: string } => {
  const bytes = Buffer.byteLength(rawHtml, 'utf-8')
  if (bytes < minBytes) {
    throw new Error(`SEC filing HTML too small: ${bytes} bytes (min ${minBytes})`)
  }
  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = (titleMatch?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const headProbe = `${title} ${rawHtml.slice(0, 4000)}`
  if (SEC_ERROR_STUB_RE.test(headProbe)) {
    throw new Error(`SEC filing HTML appears to be an error/rate-limit stub: "${title || headProbe.slice(0, 120)}"`)
  }
  return { bytes, title }
}

const buildForensicsMetadataSource = (spec: CohortSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
  source_id: spec.source_id,
  source_kind: spec.source_kind,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  published_at: spec.fallbackPublishedAt,
  captured_at: fetchedAt,
  canonical_url: spec.url,
  wayback_url: null,
  license_spdx: spec.license_spdx,
  storage_mode: 'metadata_only',
  content_sha256: sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

const fetchForensicsSourceStrict = async (ctx: SyncContext, spec: CohortSourceSpec) => {
  const userAgent = spec.group === 'sec_edgar' ? SEC_EDGAR_COHORT_USER_AGENT : WIKIMEDIA_USER_AGENT
  const accept = spec.extension === 'json' ? 'application/json' : 'text/html,application/xhtml+xml,*/*'
  const timeoutMs = spec.group === 'sec_edgar' ? 60_000 : 35_000
  try {
    // Full GET without Range headers — Bun fetch throws ZlibError on gzipped ranged EDGAR responses.
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: {
        'User-Agent': userAgent,
        Accept: accept
      },
      timeoutMs,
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
 * Builds zero-auth Adapter #76 (`software-monetization-forensics`, Ring 2C — Paper X, P10.06).
 * Emits 63 isolated HTTP 200 non-bare-root non-SPA `src-p1006-*` `metadata_only` sources
 * (32 DOI-locked OpenAlex CC0 + 16 immutable SEC EDGAR 10-K/8-K + 15 official/regulatory/Wayback docs).
 */
export const buildSoftwareMonetizationForensicsAdapter = (): SyncAdapter => ({
  id: 'software-monetization-forensics',
  providerId: SOFTWARE_MONETIZATION_FORENSICS_PROVIDER_ID,
  description:
    'Ring 2C P10.06 software monetization & perpetual-to-subscription switch forensics: 63 verified src-p1006-* metadata_only sources (32 OpenAlex CC0, 16 SEC 10-K/8-K, 15 primary/regulatory/Wayback docs).',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let secCount = 0
    let docCount = 0

    for (const spec of SOFTWARE_MONETIZATION_FORENSICS_SOURCES) {
      const res = await fetchForensicsSourceStrict(ctx, spec)
      const body = res.text()
      if (spec.group === 'openalex') {
        const src = parseOpenAlexHistoryWork(spec, body, res.fetchedAt, res.sha256)
        openAlexCiteSum += src.citation_count ?? 0
        sources.push(src)
      } else if (spec.group === 'sec_edgar') {
        parseSecFilingHtmlProof(body, 10_000)
        secCount += 1
        sources.push(buildForensicsMetadataSource(spec, res.fetchedAt, res.sha256))
      } else if (spec.source_id === 'src-p1006-ec-broadcom-vmware-api') {
        parseEcPresscornerDocument(body)
        docCount += 1
        sources.push(buildForensicsMetadataSource(spec, res.fetchedAt, res.sha256))
      } else {
        extractPrimaryDocProof(body, 200, {
          sourceUrl: spec.url,
          requiredSubstrings: spec.requiredSubstrings,
          forbiddenSubstrings: spec.forbiddenSubstrings,
          rejectBareRootCanonical: spec.rejectBareRootCanonical
        })
        docCount += 1
        sources.push(buildForensicsMetadataSource(spec, res.fetchedAt, res.sha256))
      }
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: [
        'openalex',
        'sec-edgar-archives',
        'vendor-official-docs',
        'ec-presscorner-api',
        'wayback-archive'
      ],
      searchQueryExact: `software-monetization-forensics: ${sources.length} unique non-bare-root non-SPA src-p1006-* metadata_only sources (32 OpenAlex CC0 cites=${openAlexCiteSum}, ${secCount} immutable SEC 10-K/8-K filings, ${docCount} official/regulatory/Wayback docs; companyfacts reserved for P11.01; zero WAF/SPA bypass)`
    }
  }
})

export const softwareMonetizationForensicsAdapter: SyncAdapter = buildSoftwareMonetizationForensicsAdapter()
