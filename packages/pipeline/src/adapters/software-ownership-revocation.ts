import type { PolicySocialEvent, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import {
  type CohortSourceSpec,
  extractPrimaryDocProof,
  parseOpenAlexHistoryWork,
  parseWikipediaBatchTitles
} from './software-cohort-desktop.ts'
import { parseEcPresscornerDocument } from './software-monetization-forensics.ts'

export const SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID = 'software-ownership-revocation-sources'

export type RevocationSourceGroup =
  | 'openalex'
  | 'cellar_xhtml'
  | 'eci_register'
  | 'ec_presscorner'
  | 'pdf'
  | 'federal_register'
  | 'uk_petition'
  | 'zenodo'
  | 'mediawiki'
  | 'primary_doc'
  | 'wayback'

export interface RevocationSourceSpec {
  readonly source_id: string
  readonly group: RevocationSourceGroup
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html' | 'xhtml' | 'pdf'
  readonly httpProviderId: string
  readonly expectedDoi?: string
  readonly expectedRef?: string
  readonly expectedTitles?: readonly string[]
  readonly minBytes?: number
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
}

/**
 * Two caught wrong-paper DOI traps mechanically banned from `src-p1007-*`:
 * - `10.2139/ssrn.3264556` (*Regulating Cryptographic Consensus Technology*, not Sganga 2018)
 * - `10.2139/ssrn.2809826` (redirects in OpenAlex to `W2496690939`, not Perzanowski & Hoofnagle 2016/2017)
 */
export const BANNED_P1007_WRONG_DOIS: readonly string[] = ['10.2139/ssrn.3264556', '10.2139/ssrn.2809826']

/**
 * Eight already-canonical P10.05 URLs intentionally excluded from `src-p1007-*`
 * to guarantee zero `canonical_url` collisions (prose cross-reference only).
 */
export const EXCLUDED_CANONICAL_P1007_URLS: readonly string[] = [
  'https://store.steampowered.com/subscriber_agreement/',
  'https://web.archive.org/web/20231215000000id_/https://www.ubisoft.com/en-us/game/the-crew/the-crew/news-updates/mOR3tviszkxfeQCUKxhOV/an-update-on-the-crew',
  'https://news.xbox.com/en-us/2023/08/17/xbox-360-store-will-close-july-2024/',
  'https://blog.playstation.com/2024/09/03/an-important-update-on-concord/',
  'https://blog.google/products/stadia/message-on-stadia-streaming-strategy/',
  'https://www.gog.com/en/gog-preservation-program',
  'https://en-americas-support.nintendo.com/app/answers/detail/a_id/57847',
  'https://api.openalex.org/works/W2399599430'
]

/**
 * 79 live-verified HTTP 200, non-colliding, non-bare-root, non-SPA `src-p1007-*` sources:
 * - 30 DOI-locked OpenAlex CC0-1.0 works (1982-12-01 to 2024-05-06)
 * - 21 official statutory, judicial, regulatory & ECI primary documents
 * - 28 platform EULAs, account-ban FAQs, delisting/shutdown notices, VGHF Zenodo, SKG FAQ & FR MediaWiki API anchor
 */
export const SOFTWARE_OWNERSHIP_REVOCATION_SOURCES: readonly RevocationSourceSpec[] = [
  // 1-30: DOI-locked OpenAlex CC0-1.0 scholarly legal, empirical & steelman counter-evidence works
  {
    source_id: 'src-p1007-oa-perzanowski-hoofnagle-2016',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2405547358',
    license_spdx: 'CC0-1.0',
    title: 'What We Buy When We Buy Now',
    authors_or_org: 'Aaron Perzanowski & Chris Jay Hoofnagle',
    fallbackPublishedAt: '2016-07-28',
    slug: 'p1007-oa-w2405547358',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.31228/osf.io/kw7sx'
  },
  {
    source_id: 'src-p1007-oa-perzanowski-schultz-2014',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2219941039',
    license_spdx: 'CC0-1.0',
    title: 'Reconciling Intellectual and Personal Property',
    authors_or_org: 'Aaron Perzanowski & Jason Schultz',
    fallbackPublishedAt: '2014-01-01',
    slug: 'p1007-oa-w2219941039',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.15779/z383k3r'
  },
  {
    source_id: 'src-p1007-oa-reese-2003-first-sale',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121758885',
    license_spdx: 'CC0-1.0',
    title: 'The First Sale Doctrine in the Era of Digital Networks',
    authors_or_org: 'R. Anthony Reese',
    fallbackPublishedAt: '2003-01-01',
    slug: 'p1007-oa-w3121758885',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.2139/ssrn.463620'
  },
  {
    source_id: 'src-p1007-oa-carver-2010-license',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124969997',
    license_spdx: 'CC0-1.0',
    title: 'Why License Agreements Do Not Control Copy Ownership: First Sales and Essential Copies',
    authors_or_org: 'Brian W. Carver',
    fallbackPublishedAt: '2010-01-01',
    slug: 'p1007-oa-w3124969997',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.15779/z38wt3b'
  },
  {
    source_id: 'src-p1007-oa-mezei-2018-exhaustion',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4251208562',
    license_spdx: 'CC0-1.0',
    title: 'Copyright Exhaustion: Law and Policy in the United States and the European Union',
    authors_or_org: 'Péter Mezei',
    fallbackPublishedAt: '2018-02-01',
    slug: 'p1007-oa-w4251208562',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1017/9781108135290'
  },
  {
    source_id: 'src-p1007-oa-chapdelaine-2017-rights',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4232934961',
    license_spdx: 'CC0-1.0',
    title: 'Copyright User Rights: Contracts and the Erosion of Property',
    authors_or_org: 'Pascale Chapdelaine',
    fallbackPublishedAt: '2017-11-22',
    slug: 'p1007-oa-w4232934961',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1093/oso/9780198754794.001.0001'
  },
  {
    source_id: 'src-p1007-oa-radin-2012-boilerplate',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W653433213',
    license_spdx: 'CC0-1.0',
    title: 'Boilerplate: The Fine Print, Vanishing Rights, and the Rule of Law',
    authors_or_org: 'Margaret Jane Radin',
    fallbackPublishedAt: '2012-11-25',
    slug: 'p1007-oa-w653433213',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.23943/princeton/9780691155333.001.0001'
  },
  {
    source_id: 'src-p1007-oa-bakos-marotta-2014',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121736041',
    license_spdx: 'CC0-1.0',
    title: 'Does Anyone Read the Fine Print? Consumer Attention to Standard-Form Contracts',
    authors_or_org: 'Yannis Bakos, Florencia Marotta-Wurgler & David R. Trossen',
    fallbackPublishedAt: '2014-01-01',
    slug: 'p1007-oa-w3121736041',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1086/674424'
  },
  {
    source_id: 'src-p1007-oa-marotta-wurgler-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2126036252',
    license_spdx: 'CC0-1.0',
    title: 'What Is in a Standard Form Contract? An Empirical Analysis of Software License Agreements',
    authors_or_org: 'Florencia Marotta-Wurgler',
    fallbackPublishedAt: '2007-12-10',
    slug: 'p1007-oa-w2126036252',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1111/j.1740-1461.2007.00104.x'
  },
  {
    source_id: 'src-p1007-oa-marotta-wurgler-2008',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2152897075',
    license_spdx: 'CC0-1.0',
    title: 'Competition and the Quality of Standard Form Contracts: The Case of Software License Agreements',
    authors_or_org: 'Florencia Marotta-Wurgler',
    fallbackPublishedAt: '2008-09-05',
    slug: 'p1007-oa-w2152897075',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1111/j.1740-1461.2008.00130.x'
  },
  {
    source_id: 'src-p1007-oa-lemley-2006-tou',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W7134259130',
    license_spdx: 'CC0-1.0',
    title: 'Terms of Use',
    authors_or_org: 'Mark A. Lemley',
    fallbackPublishedAt: '2006-01-01',
    slug: 'p1007-oa-w7134259130',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.24926/265535.1524'
  },
  {
    source_id: 'src-p1007-oa-ben-shahar-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3123797065',
    license_spdx: 'CC0-1.0',
    title: 'The Myth of the Opportunity to Read in Contract Law',
    authors_or_org: 'Omri Ben-Shahar',
    fallbackPublishedAt: '2009-01-01',
    slug: 'p1007-oa-w3123797065',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1515/ercl.2009.1'
  },
  {
    source_id: 'src-p1007-oa-ben-shahar-bargill-2013',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124978938',
    license_spdx: 'CC0-1.0',
    title: 'Regulatory Techniques in Consumer Protection: A Critique of European Consumer Contract Law',
    authors_or_org: 'Oren Bar-Gill & Omri Ben-Shahar',
    fallbackPublishedAt: '2013-03-01',
    slug: 'p1007-oa-w3124978938',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.54648/cola2013039'
  },
  {
    source_id: 'src-p1007-oa-sein-spindler-2019-p1',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2971202654',
    license_spdx: 'CC0-1.0',
    title:
      'The New Directive on Contracts for the Supply of Digital Content and Digital Services — Scope of Application and Trader Obligations',
    authors_or_org: 'Karin Sein & Gerald Spindler',
    fallbackPublishedAt: '2019-08-21',
    slug: 'p1007-oa-w2971202654',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1515/ercl-2019-0016'
  },
  {
    source_id: 'src-p1007-oa-sein-spindler-2019-p2',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2988185946',
    license_spdx: 'CC0-1.0',
    title:
      'The New Directive on Contracts for the Supply of Digital Content and Digital Services — Conformity Criteria, Remedies and Modification',
    authors_or_org: 'Karin Sein & Gerald Spindler',
    fallbackPublishedAt: '2019-11-08',
    slug: 'p1007-oa-w2988185946',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1515/ercl-2019-0022'
  },
  {
    source_id: 'src-p1007-oa-staudenmayer-2020-dcd',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4285675654',
    license_spdx: 'CC0-1.0',
    title: 'The Directives on Digital Contracts: Context, Scope and Remedies',
    authors_or_org: 'Dirk Staudenmayer',
    fallbackPublishedAt: '2020-05-01',
    slug: 'p1007-oa-w4285675654',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.54648/erpl2020012'
  },
  {
    source_id: 'src-p1007-oa-helberger-2012-digital',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124048251',
    license_spdx: 'CC0-1.0',
    title: 'Digital Content Contracts for Consumers',
    authors_or_org: 'Natali Helberger, Marco B. M. Loos, Lucie Guibault, Chantal Mak & Lodewijk Pessers',
    fallbackPublishedAt: '2012-07-07',
    slug: 'p1007-oa-w3124048251',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1007/s10603-012-9201-1'
  },
  {
    source_id: 'src-p1007-oa-balkin-2017-governance',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2756120017',
    license_spdx: 'CC0-1.0',
    title: 'Free Speech in the Algorithmic Society: Big Data, Private Governance, and New School Speech Regulation',
    authors_or_org: 'Jack M. Balkin',
    fallbackPublishedAt: '2017-01-01',
    slug: 'p1007-oa-w2756120017',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.2139/ssrn.3038939'
  },
  {
    source_id: 'src-p1007-oa-samuelson-2003-drm',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1980769559',
    license_spdx: 'CC0-1.0',
    title: 'DRM {and, or, vs.} the Law',
    authors_or_org: 'Pamela Samuelson',
    fallbackPublishedAt: '2003-04-01',
    slug: 'p1007-oa-w1980769559',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1145/641205.641229'
  },
  {
    source_id: 'src-p1007-oa-mulligan-2003-drm',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1968499249',
    license_spdx: 'CC0-1.0',
    title: 'How DRM-Based Content Delivery Systems Disrupt Expectations of "Personal Use"',
    authors_or_org: 'Deirdre K. Mulligan, John Han & Aaron J. Burstein',
    fallbackPublishedAt: '2003-10-27',
    slug: 'p1007-oa-w1968499249',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1145/947380.947391'
  },
  {
    source_id: 'src-p1007-oa-newman-2012-best-before',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4249290515',
    license_spdx: 'CC0-1.0',
    title: 'Best Before: Videogames, Supersession and Obsolescence',
    authors_or_org: 'James Newman',
    fallbackPublishedAt: '2012-08-21',
    slug: 'p1007-oa-w4249290515',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.4324/9780203144268'
  },
  {
    source_id: 'src-p1007-oa-sinha-2010-drm-free',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2126046076',
    license_spdx: 'CC0-1.0',
    title: "Don't Think Twice, It's All Right: Music Piracy and Pricing in a DRM-Free Environment",
    authors_or_org: 'Rajiv K. Sinha, Fernando S. Machado & Collin Sellman',
    fallbackPublishedAt: '2010-02-05',
    slug: 'p1007-oa-w2126046076',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1509/jm.74.2.40'
  },
  {
    source_id: 'src-p1007-oa-danaher-2014-hadopi',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124159965',
    license_spdx: 'CC0-1.0',
    title: 'The Effect of Graduated Response Anti-Piracy Laws on Music Sales: Evidence from an Event Study in France',
    authors_or_org: 'Brett Danaher, Michael D. Smith, Rahul Telang & Siwen Chen',
    fallbackPublishedAt: '2014-09-01',
    slug: 'p1007-oa-w3124159965',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1111/joie.12056'
  },
  {
    source_id: 'src-p1007-oa-ishihara-ching-2019',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124204156',
    license_spdx: 'CC0-1.0',
    title:
      'Dynamic Demand for New and Used Durable Goods Without Physical Depreciation: The Case of Japanese Video Games',
    authors_or_org: 'Masakazu Ishihara & Andrew T. Ching',
    fallbackPublishedAt: '2019-05-01',
    slug: 'p1007-oa-w3124204156',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1287/mksc.2018.1142'
  },
  {
    source_id: 'src-p1007-oa-shiller-2013-resale',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2142979762',
    license_spdx: 'CC0-1.0',
    title: 'First-Degree Price Discrimination Using Big Data / Digital Secondary Markets',
    authors_or_org: 'Benjamin Reed Shiller',
    fallbackPublishedAt: '2013-09-24',
    slug: 'p1007-oa-w2142979762',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1007/s11129-013-9139-x'
  },
  {
    source_id: 'src-p1007-oa-givon-1995-piracy',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2052937415',
    license_spdx: 'CC0-1.0',
    title: 'Software Piracy: Estimation of Lost Sales and the Impact on Software Diffusion',
    authors_or_org: 'Moshe Givon, Vijay Mahajan & Eitan Muller',
    fallbackPublishedAt: '1995-01-01',
    slug: 'p1007-oa-w2052937415',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1177/002224299505900103'
  },
  {
    source_id: 'src-p1007-oa-blackburn-2014-cheating',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2036131226',
    license_spdx: 'CC0-1.0',
    title: 'Cheating in Online Games: A Social Network Perspective',
    authors_or_org: 'Jeremy Blackburn, Nicolas Kourtellis, John Skvoretz, Matea Ripeanu & Adriana Iamnitchi',
    fallbackPublishedAt: '2014-05-01',
    slug: 'p1007-oa-w2036131226',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1145/2602570'
  },
  {
    source_id: 'src-p1007-oa-peukert-windisch-2024',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4396700954',
    license_spdx: 'CC0-1.0',
    title: 'The Economics of Copyright in the Digital Age',
    authors_or_org: 'Christian Peukert & Margaritha Windisch',
    fallbackPublishedAt: '2024-05-06',
    slug: 'p1007-oa-w4396700954',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1111/joes.12632'
  },
  {
    source_id: 'src-p1007-oa-danaher-2017-enforcement',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2583092043',
    license_spdx: 'CC0-1.0',
    title: 'Copyright Enforcement in the Digital Age: Empirical Evidence and Conclusions',
    authors_or_org: 'Brett Danaher, Michael D. Smith & Rahul Telang',
    fallbackPublishedAt: '2017-01-23',
    slug: 'p1007-oa-w2583092043',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.1145/2979673'
  },
  {
    source_id: 'src-p1007-oa-gordon-1982-fair-use',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W8279381',
    license_spdx: 'CC0-1.0',
    title: 'Fair Use as Market Failure: A Structural and Economic Analysis of the Betamax Case and Its Predecessors',
    authors_or_org: 'Wendy J. Gordon',
    fallbackPublishedAt: '1982-12-01',
    slug: 'p1007-oa-w8279381',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedDoi: '10.2307/1122296'
  },

  // 31-51: Official statutory, judicial, regulatory & ECI primary documents (21 sources)
  {
    source_id: 'src-p1007-ca-ab2426-statute',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20240928115214id_/https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202320240AB2426',
    license_spdx: 'Public-Domain',
    title: 'California Assembly Bill No. 2426 (Chapter 513, Cal. Bus. & Prof. Code §17500.6, Wayback)',
    authors_or_org: 'California State Legislature',
    fallbackPublishedAt: '2024-09-24',
    slug: 'p1007-ca-ab2426-statute-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-eu-dcd-2019-770-cellar',
    group: 'cellar_xhtml',
    source_kind: 'policy_doc',
    url: 'https://publications.europa.eu/resource/celex/32019L0770',
    license_spdx: 'CC-BY-4.0',
    title: 'Directive (EU) 2019/770 on Contracts for the Supply of Digital Content and Digital Services (CELLAR OJ)',
    authors_or_org: 'European Parliament and Council',
    fallbackPublishedAt: '2019-05-20',
    slug: 'p1007-eu-dcd-2019-770',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-eu-software-2009-24-cellar',
    group: 'cellar_xhtml',
    source_kind: 'policy_doc',
    url: 'https://publications.europa.eu/resource/celex/32009L0024',
    license_spdx: 'CC-BY-4.0',
    title: 'Directive 2009/24/EC on the Legal Protection of Computer Programs (CELLAR OJ)',
    authors_or_org: 'European Parliament and Council',
    fallbackPublishedAt: '2009-04-23',
    slug: 'p1007-eu-software-2009-24',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-eu-uctd-1993-13-cellar',
    group: 'cellar_xhtml',
    source_kind: 'policy_doc',
    url: 'https://publications.europa.eu/resource/celex/31993L0013',
    license_spdx: 'CC-BY-4.0',
    title: 'Council Directive 93/13/EEC on Unfair Terms in Consumer Contracts (CELLAR OJ)',
    authors_or_org: 'Council of the European Communities',
    fallbackPublishedAt: '1993-04-05',
    slug: 'p1007-eu-uctd-1993-13',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-eu-dsa-2022-2065-cellar',
    group: 'cellar_xhtml',
    source_kind: 'policy_doc',
    url: 'https://publications.europa.eu/resource/celex/32022R2065',
    license_spdx: 'CC-BY-4.0',
    title: 'Regulation (EU) 2022/2065 Digital Services Act — Arts. 17–21 Statement of Reasons & Redress (CELLAR OJ)',
    authors_or_org: 'European Parliament and Council',
    fallbackPublishedAt: '2022-10-19',
    slug: 'p1007-eu-dsa-2022-2065',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-eu-skg-decision-2024-1824',
    group: 'cellar_xhtml',
    source_kind: 'policy_doc',
    url: 'https://publications.europa.eu/resource/celex/32024D1824',
    license_spdx: 'CC-BY-4.0',
    title: 'Commission Implementing Decision (EU) 2024/1824 Registering ECI "Stop Destroying Videogames" (CELLAR OJ)',
    authors_or_org: 'European Commission',
    fallbackPublishedAt: '2024-06-19',
    slug: 'p1007-eu-skg-dec-2024-1824',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    requiredSubstrings: ['Stop Destroying Videogames', '2024/1824'],
    forbiddenSubstrings: ['Committee of the Regions']
  },
  {
    source_id: 'src-p1007-ec-eci-skg-register-api',
    group: 'eci_register',
    source_kind: 'policy_doc',
    url: 'https://register.eci.ec.europa.eu/core/api/register/details/2024/000007',
    license_spdx: 'CC-BY-4.0',
    title: 'European Citizens Initiative Register API — ECI(2024)000007 "Stop Destroying Videogames"',
    authors_or_org: 'European Commission',
    fallbackPublishedAt: '2026-06-16',
    slug: 'p1007-ec-eci-2024-000007',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-ec-skg-ip-26-1369-api',
    group: 'ec_presscorner',
    source_kind: 'policy_doc',
    url: 'https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/26/1369&language=en',
    license_spdx: 'CC-BY-4.0',
    title: 'European Commission Presscorner API — IP/26/1369 Formal Response to Stop Destroying Videogames',
    authors_or_org: 'European Commission',
    fallbackPublishedAt: '2026-06-16',
    slug: 'p1007-ec-ip-26-1369',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    expectedRef: 'IP/26/1369'
  },
  {
    source_id: 'src-p1007-ec-skg-c2026-4110-pdf',
    group: 'pdf',
    source_kind: 'policy_doc',
    url: 'https://citizens-initiative.europa.eu/document/download/75d642bc-6ff5-4713-b1cf-14f4aaf15869_en?filename=C_2026_4110_EN.pdf',
    license_spdx: 'CC-BY-4.0',
    title: 'Commission Communication C(2026) 4110 — Response to ECI(2024)000007 "Stop Destroying Videogames" (PDF)',
    authors_or_org: 'European Commission',
    fallbackPublishedAt: '2026-06-16',
    slug: 'p1007-ec-c2026-4110',
    extension: 'pdf',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1007-cjeu-usedsoft-c128-11',
    group: 'cellar_xhtml',
    source_kind: 'court_docket',
    url: 'https://publications.europa.eu/resource/celex/62011CJ0128',
    license_spdx: 'CC-BY-4.0',
    title: 'CJEU Grand Chamber Judgment in UsedSoft GmbH v. Oracle International Corp., Case C-128/11 (CELLAR)',
    authors_or_org: 'Court of Justice of the European Union',
    fallbackPublishedAt: '2012-07-03',
    slug: 'p1007-cjeu-usedsoft-c128',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-cjeu-tomkabinet-c263-18',
    group: 'cellar_xhtml',
    source_kind: 'court_docket',
    url: 'https://publications.europa.eu/resource/celex/62018CJ0263',
    license_spdx: 'CC-BY-4.0',
    title: 'CJEU Grand Chamber Judgment in NUV & GAU v. Tom Kabinet Internet BV, Case C-263/18 (CELLAR)',
    authors_or_org: 'Court of Justice of the European Union',
    fallbackPublishedAt: '2019-12-19',
    slug: 'p1007-cjeu-tomkabinet-c263',
    extension: 'xhtml',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-ca9-vernor-autodesk-2010',
    group: 'pdf',
    source_kind: 'court_docket',
    url: 'https://cdn.ca9.uscourts.gov/datastore/opinions/2010/09/10/09-35969.pdf',
    license_spdx: 'Public-Domain',
    title: 'Vernor v. Autodesk, Inc., 621 F.3d 1102 (9th Cir. 2010) — Official Slip Opinion PDF',
    authors_or_org: 'U.S. Court of Appeals for the Ninth Circuit',
    fallbackPublishedAt: '2010-09-10',
    slug: 'p1007-ca9-vernor-2010',
    extension: 'pdf',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1007-ca2-redigi-2018-wb',
    group: 'wayback',
    source_kind: 'court_docket',
    url: 'https://web.archive.org/web/20230501000000id_/https://law.justia.com/cases/federal/appellate-courts/ca2/16-2321/16-2321-2018-12-12.html',
    license_spdx: 'Public-Domain',
    title: 'Capitol Records, LLC v. ReDigi Inc., 910 F.3d 649 (2d Cir. 2018) — Wayback Justia Archive',
    authors_or_org: 'U.S. Court of Appeals for the Second Circuit',
    fallbackPublishedAt: '2018-12-12',
    slug: 'p1007-ca2-redigi-2018-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-uscode-17-109-cornell',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.law.cornell.edu/uscode/text/17/109',
    license_spdx: 'Public-Domain',
    title: '17 U.S.C. § 109 — Limitations on Exclusive Rights: Effect of Transfer of Particular Copy or Phonorecord',
    authors_or_org: 'U.S. Congress (Cornell LII)',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-uscode-17-109',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-fr-dmca1201-2015',
    group: 'federal_register',
    source_kind: 'policy_doc',
    url: 'https://www.federalregister.gov/api/v1/documents/2015-27212.json',
    license_spdx: 'Public-Domain',
    title: 'DMCA §1201 Sixth Triennial Rulemaking — 80 FR 65944 (Abandoned Video Game Museum/Preservation Exemption)',
    authors_or_org: 'U.S. Copyright Office / Library of Congress',
    fallbackPublishedAt: '2015-10-28',
    slug: 'p1007-fr-dmca1201-2015',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-fr-dmca1201-2018',
    group: 'federal_register',
    source_kind: 'policy_doc',
    url: 'https://www.federalregister.gov/api/v1/documents/2018-23241.json',
    license_spdx: 'Public-Domain',
    title: 'DMCA §1201 Seventh Triennial Rulemaking — 83 FR 54010 (Expanded Video Game Preservation Exemption)',
    authors_or_org: 'U.S. Copyright Office / Library of Congress',
    fallbackPublishedAt: '2018-10-26',
    slug: 'p1007-fr-dmca1201-2018',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-fr-dmca1201-2024',
    group: 'federal_register',
    source_kind: 'policy_doc',
    url: 'https://www.federalregister.gov/api/v1/documents/2024-24563.json',
    license_spdx: 'Public-Domain',
    title: 'DMCA §1201 Ninth Triennial Rulemaking — 89 FR 85437 (Remote Video Game Library Lending Rejected)',
    authors_or_org: 'U.S. Copyright Office / Library of Congress',
    fallbackPublishedAt: '2024-10-28',
    slug: 'p1007-fr-dmca1201-2024',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-uk-petition-702074-json',
    group: 'uk_petition',
    source_kind: 'policy_doc',
    url: 'https://petition.parliament.uk/petitions/702074.json',
    license_spdx: 'OGL-UK-3.0',
    title:
      'UK Parliament Petition 702074 API — "Prohibit publishers from irrevocably disabling video games they have already sold"',
    authors_or_org: 'UK Parliament & Government Digital Service',
    fallbackPublishedAt: '2025-11-04',
    slug: 'p1007-uk-petition-702074',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-uk-dmcc-act-2024',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.legislation.gov.uk/ukpga/2024/13/contents/enacted',
    license_spdx: 'OGL-UK-3.0',
    title: 'UK Digital Markets, Competition and Consumers Act 2024 (c. 13) — Enacted Contents',
    authors_or_org: 'UK Parliament (legislation.gov.uk)',
    fallbackPublishedAt: '2024-05-24',
    slug: 'p1007-uk-dmcc-act-2024',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-uk-cra-2015',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/3/enacted',
    license_spdx: 'OGL-UK-3.0',
    title: 'UK Consumer Rights Act 2015 (c. 15), Part 1 Chapter 3 — Digital Content',
    authors_or_org: 'UK Parliament (legislation.gov.uk)',
    fallbackPublishedAt: '2015-03-26',
    slug: 'p1007-uk-cra-2015',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-accc-valve-2016-wb',
    group: 'wayback',
    source_kind: 'court_docket',
    url: 'https://web.archive.org/web/20240101000000id_/https://www.accc.gov.au/media-release/federal-court-finds-valve-made-misleading-representations-about-consumer-guarantees',
    license_spdx: 'CC-BY-4.0',
    title: 'ACCC v. Valve Corporation [2016] FCA 196 — Federal Court Consumer Guarantee Release (Wayback)',
    authors_or_org: 'Australian Competition and Consumer Commission',
    fallbackPublishedAt: '2016-03-29',
    slug: 'p1007-accc-valve-2016-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },

  // 52-79: Platform EULAs, account-ban FAQs, delisting/shutdown notices, VGHF Zenodo, SKG FAQ & FR MediaWiki (28 sources)
  {
    source_id: 'src-p1007-steam-ssa-oct2024-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20241015000000id_/https://store.steampowered.com/subscriber_agreement/',
    license_spdx: 'LicenseRef-Valve-Docs',
    title: 'Steam Subscriber Agreement (October 2024 License Disclosure Snapshot, Wayback)',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2024-10-15',
    slug: 'p1007-steam-ssa-oct2024-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-steam-refunds',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://store.steampowered.com/steam_refunds/',
    license_spdx: 'LicenseRef-Valve-Docs',
    title: 'Steam Refunds Policy',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-steam-refunds',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-steam-vac-faq',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://help.steampowered.com/en/faqs/view/571A-97DA-70E9-FF74',
    license_spdx: 'LicenseRef-Valve-Docs',
    title: 'Steam Support FAQ — I have been VAC banned',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-steam-vac-faq',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-steam-restricted-account',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://help.steampowered.com/en/faqs/view/4F62-35F9-F395-5C23',
    license_spdx: 'LicenseRef-Valve-Docs',
    title: 'Steam Support FAQ — Account is Restricted / Suspended',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-steam-restricted-acct',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-steam-families-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://store.steampowered.com/news/app/593110/view/4149575031735702628',
    license_spdx: 'LicenseRef-Valve-Docs',
    title: 'Introducing Steam Families (Family Sharing & Parental Controls)',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2024-03-18',
    slug: 'p1007-steam-families-2024',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-msft-services-agreement',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.microsoft.com/en-us/servicesagreement/',
    license_spdx: 'LicenseRef-Microsoft-Docs',
    title: 'Microsoft Services Agreement (Digital Goods & Account Termination Terms)',
    authors_or_org: 'Microsoft Corporation',
    fallbackPublishedAt: '2024-09-30',
    slug: 'p1007-msft-services-agmt',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-xbox-strike-system-2023',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://news.xbox.com/en-us/2023/08/15/xbox-enforcement-strike-system/',
    license_spdx: 'LicenseRef-Microsoft-News',
    title: 'Xbox Announces New Enforcement Strike System to Give Players More Clarity',
    authors_or_org: 'Microsoft / Xbox Wire',
    fallbackPublishedAt: '2023-08-15',
    slug: 'p1007-xbox-strike-2023',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-xbox-community-standards',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.xbox.com/en-US/legal/community-standards',
    license_spdx: 'LicenseRef-Microsoft-Docs',
    title: 'Xbox Community Standards',
    authors_or_org: 'Microsoft Corporation',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-xbox-comm-standards',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-msft-ebooks-eol-2019-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20190601000000id_/https://support.microsoft.com/en-us/help/4497396/books-in-microsoft-store-faq',
    license_spdx: 'LicenseRef-Microsoft-Docs',
    title: 'Books in Microsoft Store FAQ — July 2019 DRM Shutdown & Refund Notice (Wayback)',
    authors_or_org: 'Microsoft Corporation',
    fallbackPublishedAt: '2019-06-01',
    slug: 'p1007-msft-ebooks-2019-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-psn-terms-of-service',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.playstation.com/en-us/legal/psn-terms-of-service/',
    license_spdx: 'LicenseRef-Sony-Legal',
    title: 'PlayStation Network Terms of Service and User Agreement (US)',
    authors_or_org: 'Sony Interactive Entertainment',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-psn-tos-us',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-ps3-vita-reversal-2021',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.playstation.com/2021/04/19/playstation-store-on-ps3-and-ps-vita-will-continue-operations/',
    license_spdx: 'LicenseRef-Sony-Blog',
    title: 'PlayStation Store on PS3 and PS Vita Will Continue Operations',
    authors_or_org: 'Sony Interactive Entertainment',
    fallbackPublishedAt: '2021-04-19',
    slug: 'p1007-ps3-vita-reversal-21',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-ps-video-discovery-2023-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20231202000000id_/https://www.playstation.com/en-us/legal/psvideocontent/',
    license_spdx: 'LicenseRef-Sony-Legal',
    title: 'PlayStation Video Content — December 2023 Discovery Removal Notice (Wayback)',
    authors_or_org: 'Sony Interactive Entertainment',
    fallbackPublishedAt: '2023-12-02',
    slug: 'p1007-ps-discovery-2023-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-ubisoft-terms-of-use',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://legal.ubi.com/termsofuse/en-US',
    license_spdx: 'LicenseRef-Ubisoft-Legal',
    title: 'Ubisoft Terms of Use (US)',
    authors_or_org: 'Ubisoft Entertainment',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-ubisoft-tou',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-adobe-terms-2024-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20240620000000id_/https://www.adobe.com/legal/terms.html',
    license_spdx: 'LicenseRef-Adobe-Legal',
    title: 'Adobe General Terms of Use — June 2024 Snapshot (Wayback)',
    authors_or_org: 'Adobe Inc.',
    fallbackPublishedAt: '2024-06-20',
    slug: 'p1007-adobe-terms-2024-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-adobe-tou-blog-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.adobe.com/en/publish/2024/06/10/updating-adobes-terms-of-use',
    license_spdx: 'LicenseRef-Adobe-Blog',
    title: "A Clarification on Adobe's Terms of Use",
    authors_or_org: 'Adobe Inc.',
    fallbackPublishedAt: '2024-06-10',
    slug: 'p1007-adobe-tou-blog-2024',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-adobe-legacy-eol-2019-wb',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20190515000000id_/https://theblog.adobe.com/changes-to-creative-cloud-download-availability/',
    license_spdx: 'LicenseRef-Adobe-Blog',
    title: 'Changes to Creative Cloud Download Availability — May 2019 Legacy Version Cutoff (Wayback)',
    authors_or_org: 'Adobe Inc.',
    fallbackPublishedAt: '2019-05-15',
    slug: 'p1007-adobe-legacy-19-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-adobe-type1-eol-2023',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://helpx.adobe.com/fonts/kb/postscript-type-1-fonts-end-of-support.html',
    license_spdx: 'LicenseRef-Adobe-Docs',
    title: 'PostScript Type 1 Fonts End of Support (January 2023)',
    authors_or_org: 'Adobe Inc.',
    fallbackPublishedAt: '2023-01-01',
    slug: 'p1007-adobe-type1-eol-2023',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-amazon-kindle-terms-2024-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20241101000000id_/https://www.amazon.com/gp/help/customer/display.html?nodeId=201014950',
    license_spdx: 'LicenseRef-Amazon-Legal',
    title: 'Amazon Kindle Store Terms of Use — November 2024 Snapshot (Wayback)',
    authors_or_org: 'Amazon.com, Inc.',
    fallbackPublishedAt: '2024-11-01',
    slug: 'p1007-amzn-kindle-24-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-kindle-1984-nyt-2009-wb',
    group: 'wayback',
    source_kind: 'media_interview',
    url: 'https://web.archive.org/web/20230501000000id_/https://www.nytimes.com/2009/07/18/technology/companies/18amazon.html',
    license_spdx: 'LicenseRef-NYT-Archive',
    title: 'Amazon Erases Orwell Books From Kindle (July 18, 2009 NYT Archive, Wayback)',
    authors_or_org: 'Brad Stone / The New York Times',
    fallbackPublishedAt: '2009-07-18',
    slug: 'p1007-kindle-1984-nyt-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-apple-media-terms',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.apple.com/legal/internet-services/itunes/us/terms.html',
    license_spdx: 'LicenseRef-Apple-Legal',
    title: 'Apple Media Services Terms and Conditions (US)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2024-09-16',
    slug: 'p1007-apple-media-terms',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-ea-user-agreement',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://tos.ea.com/legalapp/WEBTERMS/US/en/PC/',
    license_spdx: 'LicenseRef-EA-Legal',
    title: 'Electronic Arts User Agreement (PC, US)',
    authors_or_org: 'Electronic Arts Inc.',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-ea-user-agreement',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-nintendo-3ds-wiiu-online',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://en-americas-support.nintendo.com/app/answers/detail/a_id/63227',
    license_spdx: 'LicenseRef-Nintendo-Docs',
    title: 'Nintendo 3DS and Wii U Online Services Discontinuation Notice (April 8, 2024)',
    authors_or_org: 'Nintendo Co., Ltd.',
    fallbackPublishedAt: '2024-04-08',
    slug: 'p1007-nintendo-3ds-wiiu',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-gog-user-agreement',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://support.gog.com/hc/en-us/articles/212632089-GOG-User-Agreement',
    license_spdx: 'LicenseRef-GOG-Legal',
    title: 'GOG User Agreement (DRM-Free Offline Installer Counter-EULA)',
    authors_or_org: 'GOG sp. z o.o.',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1007-gog-user-agreement',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-google-stadia-faq-wb',
    group: 'wayback',
    source_kind: 'policy_doc',
    url: 'https://web.archive.org/web/20230118000000id_/https://support.google.com/stadia/answer/12790109?hl=en',
    license_spdx: 'LicenseRef-Google-Docs',
    title: 'Google Stadia Shutdown & Full Refund FAQ (January 2023 Snapshot, Wayback)',
    authors_or_org: 'Google LLC',
    fallbackPublishedAt: '2023-01-18',
    slug: 'p1007-google-stadia-faq-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1007-vghf-reissue-zenodo-2023',
    group: 'zenodo',
    source_kind: 'dataset',
    url: 'https://zenodo.org/api/records/8161056',
    license_spdx: 'CC-BY-4.0',
    title: 'Survey of the Video Game Reissue Market in the United States (VGHF / SPN, Zenodo 8161056)',
    authors_or_org: 'Video Game History Foundation & Software Preservation Network',
    fallbackPublishedAt: '2023-07-10',
    slug: 'p1007-vghf-zenodo-8161056',
    extension: 'json',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-vghf-dmca-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://gamehistory.org/dmca-2024/',
    license_spdx: 'LicenseRef-VGHF-Docs',
    title: 'Statement on 2024 DMCA §1201 Triennial Rulemaking Decision on Remote Game Access',
    authors_or_org: 'Video Game History Foundation',
    fallbackPublishedAt: '2024-10-25',
    slug: 'p1007-vghf-dmca-2024',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-skg-faq',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.stopkillinggames.com/faq',
    license_spdx: 'LicenseRef-SKG-Docs',
    title: 'Stop Killing Games — Frequently Asked Questions',
    authors_or_org: 'Stop Killing Games Campaign',
    fallbackPublishedAt: '2024-07-31',
    slug: 'p1007-skg-faq',
    extension: 'html',
    httpProviderId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID
  },
  {
    source_id: 'src-p1007-wp-fr-valve-cass-2024',
    group: 'mediawiki',
    source_kind: 'dataset',
    url: 'https://fr.wikipedia.org/w/api.php?action=query&titles=Steam%7CUFC-Que_Choisir&prop=info&format=json',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'French Wikipedia MediaWiki API Anchor — Steam & UFC-Que Choisir (Cour de cassation 23-13.738)',
    authors_or_org: 'Wikimedia Foundation (French Wikipedia)',
    fallbackPublishedAt: '2024-10-23',
    slug: 'p1007-wp-fr-valve-cass',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: ['Steam', 'UFC-Que Choisir']
  }
]

/**
 * 31 balanced, non-duplicate `digital_ownership_consumer_law` events (1993-2026):
 * - 13 `digital_ownership_eula_revocation` events across Steam, Xbox/MSFT, PlayStation/Sony, Ubisoft, Adobe & controls
 * - 18 `digital_ownership_statutory_law` events across US, EU, UK, AU & FR (incl. adverse appellate rulings & June 2026 EC answer)
 */
export const SOFTWARE_OWNERSHIP_POLICY_EVENTS: readonly PolicySocialEvent[] = [
  // 1-13: Platform EULAs, account-ban frameworks, delistings & server shutdowns
  {
    event_id: 'pse-p1007-amazon-kindle-1984-2009',
    date: '2009-07-17',
    country_iso2: 'US',
    jurisdiction: 'United States (Amazon Kindle Store)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Amazon-Kindle-1984-Remote-Deletion-2009',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['amazon'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    summary:
      "Amazon remotely deleted purchased Kindle copies of George Orwell's 1984 and Animal Farm from user devices with automatic refunds after a third-party rights-clearance dispute, demonstrating live remote revocation capability.",
    linked_facility_ids: [],
    source_id: 'src-p1007-kindle-1984-nyt-2009-wb'
  },
  {
    event_id: 'pse-p1007-adobe-legacy-eol-2019',
    date: '2019-05-15',
    country_iso2: 'US',
    jurisdiction: 'Global (Adobe Creative Cloud)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Adobe-CC-Legacy-Versions-EOL-2019',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['adobe'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Adobe removed installer access to older Creative Cloud versions and notified users that unauthorized continued use of superseded releases could risk third-party infringement claims amid ongoing Dolby licensing litigation.',
    linked_facility_ids: [],
    source_id: 'src-p1007-adobe-legacy-eol-2019-wb'
  },
  {
    event_id: 'pse-p1007-msft-ebooks-shutdown-2019',
    date: '2019-07-01',
    country_iso2: 'US',
    jurisdiction: 'Global (Microsoft Store)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Microsoft-Store-eBooks-DRM-Shutdown-2019',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['microsoft'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Microsoft shut down its Microsoft Store eBooks storefront and decommissioned DRM license servers, rendering purchased ebooks unreadable despite issuing full customer refunds.',
    linked_facility_ids: [],
    source_id: 'src-p1007-msft-ebooks-eol-2019-wb'
  },
  {
    event_id: 'pse-p1007-sony-ps3-vita-reversal-2021',
    date: '2021-04-19',
    country_iso2: 'JP',
    jurisdiction: 'Global (Sony PlayStation Store)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'SIE-PS3-PSVita-Store-Closure-Reversal-2021',
    legal_posture: 'commercial_agreement_or_mou',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['sony-interactive'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Sony Interactive Entertainment reversed its announced closure of the PS3 and PS Vita PlayStation Stores following customer backlash, keeping legacy digital purchases active while still proceeding with PSP store purchase retirement.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ps3-vita-reversal-2021'
  },
  {
    event_id: 'pse-p1007-adobe-type1-fonts-eol-2023',
    date: '2023-01-31',
    country_iso2: 'US',
    jurisdiction: 'Global (Adobe Creative Cloud)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Adobe-PostScript-Type1-EOL-2023',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['adobe'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Adobe ended support for legacy PostScript Type 1 fonts inside Creative Cloud applications, creating backward-compatibility and archive-reproducibility breaks for historical design files.',
    linked_facility_ids: [],
    source_id: 'src-p1007-adobe-type1-eol-2023'
  },
  {
    event_id: 'pse-p1007-google-stadia-refunds-2023',
    date: '2023-01-18',
    country_iso2: 'US',
    jurisdiction: 'Global (Google Stadia)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'Google-Stadia-Shutdown-Full-Refunds-2023',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['alphabet'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Google permanently terminated its Stadia cloud-gaming platform (all cloud-tethered game entitlements ceased functioning), while setting a voluntary industry mitigation benchmark by refunding all Stadia hardware and store software purchases.',
    linked_facility_ids: [],
    source_id: 'src-p1007-google-stadia-faq-wb'
  },
  {
    event_id: 'pse-p1007-xbox-enforcement-strikes-2023',
    date: '2023-08-15',
    country_iso2: 'US',
    jurisdiction: 'Global (Microsoft Xbox)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'Microsoft-Xbox-8-Strike-Enforcement-2023',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['microsoft'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Microsoft introduced an 8-strike Xbox enforcement system improving transparency over account suspensions (6-month rolling strikes), while reserving severe permanent-ban authority under the Microsoft Services Agreement that can lock out digital libraries.',
    linked_facility_ids: [],
    source_id: 'src-p1007-xbox-strike-system-2023'
  },
  {
    event_id: 'pse-p1007-sony-psn-discovery-2023',
    date: '2023-12-01',
    country_iso2: 'JP',
    jurisdiction: 'Global (Sony PlayStation Store)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'SIE-PSN-Discovery-Removal-Notice-2023',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['sony-interactive', 'warner-bros-games'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Sony posted a PlayStation Store legal notice that purchased Discovery video content would be removed on December 31, 2023 due to licensing expiry, highlighting third-party license fragility before a last-minute renewal extended access for at least 30 months.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ps-video-discovery-2023-wb'
  },
  {
    event_id: 'pse-p1007-nintendo-3ds-wiiu-online-2024',
    date: '2024-04-08',
    country_iso2: 'JP',
    jurisdiction: 'Global (Nintendo 3DS & Wii U)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Nintendo-3DS-WiiU-Online-Shutdown-2024',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['nintendo'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Nintendo discontinued online play and network features for Nintendo 3DS and Wii U software while keeping redownloads of previously purchased software and updates operational for the foreseeable future.',
    linked_facility_ids: [],
    source_id: 'src-p1007-nintendo-3ds-wiiu-online'
  },
  {
    event_id: 'pse-p1007-adobe-tou-clarification-2024',
    date: '2024-06-10',
    country_iso2: 'US',
    jurisdiction: 'Global (Adobe Creative Cloud)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'Adobe-General-TOU-Update-2024-06',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['adobe'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Following widespread creator backlash over updated Terms of Use language regarding automated/manual access to user content, Adobe published a clarification stating it does not train generative AI on local or cloud customer content.',
    linked_facility_ids: [],
    source_id: 'src-p1007-adobe-tou-blog-2024'
  },
  {
    event_id: 'pse-p1007-ubisoft-tou-revocation-2024',
    date: '2024-04-12',
    country_iso2: 'FR',
    jurisdiction: 'Global (Ubisoft Connect / The Crew)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Ubisoft-TOU-The-Crew-License-Revocation-2024',
    legal_posture: 'enforcement_or_moratorium',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['ubisoft'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      "Ubisoft's Terms of Use reserve unilateral rights to modify, discontinue, or terminate revocable game licenses upon notice; operationalized when The Crew servers shut down and user licenses were deactivated, catalyzing Stop Killing Games.",
    linked_facility_ids: [],
    source_id: 'src-p1007-ubisoft-terms-of-use'
  },
  {
    event_id: 'pse-p1007-steam-ssa-license-notice-2024',
    date: '2024-10-15',
    country_iso2: 'US',
    jurisdiction: 'Global / United States (Valve Steam)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'Valve-Steam-SSA-License-Disclosure-2024',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['valve'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Ahead of California AB 2426 taking effect in January 2025, Valve updated Steam checkout disclosures and maintained the Steam Subscriber Agreement granting non-transferable, revocable subscription licenses rather than title ownership.',
    linked_facility_ids: [],
    source_id: 'src-p1007-steam-ssa-oct2024-wb'
  },
  {
    event_id: 'pse-p1007-apple-ea-revocable-terms-2024',
    date: '2024-09-16',
    country_iso2: 'US',
    jurisdiction: 'United States (Apple Media Services & EA)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Apple-Media-Services-TOS-Revocability-2024',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['apple', 'electronic-arts'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_eula_revocation',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    summary:
      'Representative storefront and publisher terms (Apple Media Services US terms and Electronic Arts User Agreement) condition ongoing digital-media access on active accounts, regional availability, and non-revoked third-party content licenses.',
    linked_facility_ids: [],
    source_id: 'src-p1007-apple-media-terms'
  },

  // 14-31: Statutory, judicial & regulatory counter-movements (incl. adverse appellate rulings & June 2026 EC answer)
  {
    event_id: 'pse-p1007-eu-uctd-1993',
    date: '1993-04-05',
    country_iso2: 'EU',
    jurisdiction: 'European Union',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'Directive-93-13-EEC',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Council Directive 93/13/EEC on Unfair Terms in Consumer Contracts bars non-negotiated standard-form clauses creating significant imbalances to consumers detriment — the foundational EU doctrine invoked against unilateral digital revocation clauses.',
    linked_facility_ids: [],
    source_id: 'src-p1007-eu-uctd-1993-13-cellar'
  },
  {
    event_id: 'pse-p1007-eu-software-dir-2009',
    date: '2009-04-23',
    country_iso2: 'EU',
    jurisdiction: 'European Union',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'Directive-2009-24-EC',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Directive 2009/24/EC (Software Directive, lex specialis) codified EU distribution-right exhaustion upon first sale of a copy of a computer program in Article 4(2), later interpreted by the CJEU in UsedSoft to encompass perpetual downloads.',
    linked_facility_ids: [],
    source_id: 'src-p1007-eu-software-2009-24-cellar'
  },
  {
    event_id: 'pse-p1007-us-vernor-v-autodesk-2010',
    date: '2010-09-10',
    country_iso2: 'US',
    jurisdiction: 'United States (9th Circuit)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: '621-F3d-1102-Vernor-v-Autodesk',
    legal_posture: 'appellate_ruling',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['autodesk', 'us-courts-ca9'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'In Vernor v. Autodesk (621 F.3d 1102), the Ninth Circuit held software users are licensees rather than owners under 17 U.S.C. §109 whenever the vendor specifies a license, restricts transfer, and imposes notable use restrictions, blocking resale.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ca9-vernor-autodesk-2010'
  },
  {
    event_id: 'pse-p1007-eu-cjeu-usedsoft-2012',
    date: '2012-07-03',
    country_iso2: 'EU',
    jurisdiction: 'European Union (CJEU)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'CJEU-C-128-11-UsedSoft',
    legal_posture: 'appellate_ruling',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['oracle', 'cjeu'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'The CJEU Grand Chamber ruled in UsedSoft v. Oracle (C-128/11) that a perpetual downloaded software license sold for a one-time fee equivalent to economic value triggers Article 4(2) exhaustion under Directive 2009/24/EC, permitting resale if deactivated.',
    linked_facility_ids: [],
    source_id: 'src-p1007-cjeu-usedsoft-c128-11'
  },
  {
    event_id: 'pse-p1007-uk-cra-2015',
    date: '2015-03-26',
    country_iso2: 'GB',
    jurisdiction: 'United Kingdom',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'UK-Consumer-Rights-Act-2015',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['uk-parliament'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Part 1 Chapter 3 of the UK Consumer Rights Act 2015 created statutory satisfactory-quality, fitness-for-purpose, and as-described rights specifically for paid digital content, plus remedies when defective digital content is withdrawn.',
    linked_facility_ids: [],
    source_id: 'src-p1007-uk-cra-2015'
  },
  {
    event_id: 'pse-p1007-us-dmca-1201-2015',
    date: '2015-10-28',
    country_iso2: 'US',
    jurisdiction: 'United States (Copyright Office)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: '80-FR-65944-DMCA-1201-2015',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['us-congress', 'us-copyright-office'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'The Sixth Triennial DMCA §1201 Rulemaking (80 FR 65944) granted narrow anti-circumvention exemptions enabling museums, libraries, and archives to restore abandoned video games requiring defunct authentication servers for on-premises preservation.',
    linked_facility_ids: [],
    source_id: 'src-p1007-fr-dmca1201-2015'
  },
  {
    event_id: 'pse-p1007-au-accc-v-valve-2016',
    date: '2016-03-29',
    country_iso2: 'AU',
    jurisdiction: 'Australia (Federal Court)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: '2016-FCA-196-ACCC-v-Valve',
    legal_posture: 'trial_verdict',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['valve', 'accc'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'In ACCC v. Valve ([2016] FCA 196), the Federal Court of Australia ruled Valve made misleading representations by claiming no refunds under Steam terms despite statutory Australian Consumer Law guarantees applying to digital games supplied in Australia.',
    linked_facility_ids: [],
    source_id: 'src-p1007-accc-valve-2016-wb'
  },
  {
    event_id: 'pse-p1007-us-capitol-v-redigi-2018',
    date: '2018-12-12',
    country_iso2: 'US',
    jurisdiction: 'United States (2nd Circuit)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: '910-F3d-649-Capitol-v-ReDigi',
    legal_posture: 'appellate_ruling',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['us-courts-ca2'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'In Capitol Records v. ReDigi (910 F.3d 649), the Second Circuit held that digital file transfers create a new fixation/reproduction outside the 17 U.S.C. §109 first-sale defense, foreclosing US secondary digital goods marketplaces without statutory reform.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ca2-redigi-2018-wb'
  },
  {
    event_id: 'pse-p1007-eu-dcd-2019-770',
    date: '2019-05-20',
    country_iso2: 'EU',
    jurisdiction: 'European Union',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'Directive-EU-2019-770',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Directive (EU) 2019/770 (Digital Content Directive) mandates objective conformity, security updates for a reasonable expected period, and modification safeguards (Art. 19) for digital content/services, while leaving indefinite post-EOL server playability unresolved.',
    linked_facility_ids: [],
    source_id: 'src-p1007-eu-dcd-2019-770-cellar'
  },
  {
    event_id: 'pse-p1007-eu-cjeu-tomkabinet-2019',
    date: '2019-12-19',
    country_iso2: 'EU',
    jurisdiction: 'European Union (CJEU)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'CJEU-C-263-18-Tom-Kabinet',
    legal_posture: 'appellate_ruling',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission', 'cjeu'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'The CJEU Grand Chamber in Tom Kabinet (C-263/18) walled off UsedSoft from general digital media: supplying e-books for permanent use is a communication to the public under InfoSoc 2001/29/EC, not distribution subject to exhaustion.',
    linked_facility_ids: [],
    source_id: 'src-p1007-cjeu-tomkabinet-c263-18'
  },
  {
    event_id: 'pse-p1007-eu-dsa-2022-2065',
    date: '2022-10-19',
    country_iso2: 'EU',
    jurisdiction: 'European Union',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'Regulation-EU-2022-2065-Arts-17-21',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'EU Digital Services Act Arts. 17–21 require covered online platforms to supply statements of reasons, internal complaint-handling, and out-of-court dispute settlement for account suspensions/terminations — procedural redress without substantive ownership title.',
    linked_facility_ids: [],
    source_id: 'src-p1007-eu-dsa-2022-2065-cellar'
  },
  {
    event_id: 'pse-p1007-uk-dmcc-act-2024',
    date: '2024-05-24',
    country_iso2: 'GB',
    jurisdiction: 'United Kingdom',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'UK-DMCC-Act-2024-c13',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['uk-parliament'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'The UK Digital Markets, Competition and Consumers Act 2024 (c. 13) enacted direct CMA turnover-based fining powers for consumer-law breaches alongside subscription-contract cooling-off, renewal reminder, and frictionless-exit duties.',
    linked_facility_ids: [],
    source_id: 'src-p1007-uk-dmcc-act-2024'
  },
  {
    event_id: 'pse-p1007-eu-skg-eci-registered-2024',
    date: '2024-06-19',
    country_iso2: 'EU',
    jurisdiction: 'European Union',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'accelerating',
    docket_or_statute_id: 'Decision-EU-2024-1824-ECI-2024-000007',
    legal_posture: 'agency_inquiry_or_clearance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Commission Implementing Decision (EU) 2024/1824 formally registered European Citizens Initiative ECI(2024)000007 ("Stop Destroying Videogames"), opening the 1-year signature window to require publishers to leave games in a functional state post-support.',
    linked_facility_ids: [],
    source_id: 'src-p1007-eu-skg-decision-2024-1824'
  },
  {
    event_id: 'pse-p1007-ca-ab2426-enacted-2024',
    date: '2024-09-24',
    country_iso2: 'US',
    jurisdiction: 'California, United States',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'CA-AB-2426-Bus-Prof-17500-6',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['california-legislature'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'California enacted AB 2426 (effective Jan 1, 2025), prohibiting misleading "buy"/"purchase" labels for revocable digital goods unless storefronts clearly disclose license limitations — exemplar of the disclosure-without-ownership statutory ceiling.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ca-ab2426-statute'
  },
  {
    event_id: 'pse-p1007-fr-cass-valve-2024',
    date: '2024-10-23',
    country_iso2: 'FR',
    jurisdiction: 'France (Cour de cassation)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: 'Cass-Civ1-23-13738-UFC-v-Valve',
    legal_posture: 'appellate_ruling',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['valve', 'french-cour-de-cassation'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'France Cour de cassation (1st Civil Chamber, No. 23-13.738) held that video games constitute complex works governed by InfoSoc Directive 2001/29/EC rather than pure software under 2009/24/EC, declining UsedSoft resale exhaustion for Steam game libraries.',
    linked_facility_ids: [],
    source_id: 'src-p1007-wp-fr-valve-cass-2024'
  },
  {
    event_id: 'pse-p1007-us-dmca-1201-2024',
    date: '2024-10-28',
    country_iso2: 'US',
    jurisdiction: 'United States (Copyright Office)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'constraining',
    docket_or_statute_id: '89-FR-85437-DMCA-1201-2024',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['us-congress', 'us-copyright-office'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'In the Ninth Triennial DMCA §1201 Rulemaking (89 FR 85437), the U.S. Copyright Office rejected remote preservation-library lending access to out-of-print video games despite VGHF evidence that 87% of classic pre-2010 US titles remain unavailable.',
    linked_facility_ids: [],
    source_id: 'src-p1007-fr-dmca1201-2024'
  },
  {
    event_id: 'pse-p1007-uk-petition-702074-debate-2025',
    date: '2025-11-04',
    country_iso2: 'GB',
    jurisdiction: 'United Kingdom (Parliament)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'UK-Parliament-Petition-702074',
    legal_posture: 'agency_inquiry_or_clearance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['uk-parliament'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'UK Petition 702074 gathered 189,886 signatures demanding publishers not irrevocably disable sold games; following the Feb 3, 2025 DCMS written response citing CRA 2015, Commons held a Nov 4, 2025 debate without committing to new playability legislation.',
    linked_facility_ids: [],
    source_id: 'src-p1007-uk-petition-702074-json'
  },
  {
    event_id: 'pse-p1007-ec-skg-answer-ip26-1369',
    date: '2026-06-16',
    country_iso2: 'EU',
    jurisdiction: 'European Union (European Commission)',
    category: 'digital_ownership_consumer_law',
    hazard_class: null,
    impact_direction: 'mixed',
    docket_or_statute_id: 'C-2026-4110-IP-26-1369',
    legal_posture: 'statutory_rule_or_guidance',
    content_modality: 'infrastructure_non_ip',
    linked_org_ids: ['european-commission'],
    bilateral_theater: null,
    target_country_iso2s: [],
    linked_chokepoint_ids: [],
    monetary_impact_usd_m: null,
    capacity_mw: null,
    power_source_type: null,
    friction_domain: 'digital_ownership_statutory_law',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    summary:
      'Answering ECI(2024)000007 (1,294,188 verified signatures across 27 Member States, submitted 2026-01-26), the European Commission issued Communication C(2026) 4110 / IP/26/1369 declining a binding perpetual-playability mandate in favor of a voluntary industry code of conduct and EU DCD 2019/770 review.',
    linked_facility_ids: [],
    source_id: 'src-p1007-ec-skg-ip-26-1369-api'
  }
]

const CELLAR_STUB_RE = /access denied|aws waf|challenge|error\s+404|not found|just a moment/i

export interface CellarContentGuard {
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
}

/**
 * Validates an EU Publications Office CELLAR Official Journal XHTML response (>= 5,000 bytes, non-error)
 * with optional content-authenticity checks preventing wrong-act CELEX mis-citations.
 */
export const parseCellarXhtmlProof = (
  rawXhtml: string,
  minBytes = 5_000,
  guard?: CellarContentGuard
): { readonly bytes: number } => {
  const bytes = Buffer.byteLength(rawXhtml, 'utf-8')
  if (bytes < minBytes) {
    throw new Error(`EU CELLAR XHTML too small: ${bytes} bytes (min ${minBytes})`)
  }
  const head = rawXhtml.slice(0, 2000)
  if (!/<(?:html|\?xml|!doctype)/i.test(head)) {
    throw new Error('EU CELLAR response does not appear to be XHTML/HTML')
  }
  const titleMatch = rawXhtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = (titleMatch?.[1] ?? '').replace(/<[^>]+>/g, '').trim()
  if (CELLAR_STUB_RE.test(title)) {
    throw new Error(`EU CELLAR response appears to be an error/WAF stub: "${title}"`)
  }
  if (guard?.requiredSubstrings?.length || guard?.forbiddenSubstrings?.length) {
    const lower = rawXhtml.toLowerCase()
    for (const req of guard.requiredSubstrings ?? []) {
      if (!lower.includes(req.toLowerCase())) {
        throw new Error(`EU CELLAR XHTML missing required content marker "${req}"`)
      }
    }
    for (const forbid of guard.forbiddenSubstrings ?? []) {
      if (lower.includes(forbid.toLowerCase())) {
        throw new Error(`EU CELLAR XHTML matched forbidden wrong-act marker "${forbid}"`)
      }
    }
  }
  return { bytes }
}

/**
 * Validates European Commission ECI Register JSON for `ECI(2024)000007` ("Stop Destroying Videogames").
 */
export const parseEciRegisterJson = (
  rawJsonText: string
): { readonly comRegNum: string; readonly totalSignatures: number; readonly status: string } => {
  const payload = JSON.parse(rawJsonText) as {
    readonly comRegNum?: unknown
    readonly status?: unknown
    readonly submission?: { readonly totalSignatures?: unknown }
  }
  const comRegNum = typeof payload.comRegNum === 'string' ? payload.comRegNum : ''
  const status = typeof payload.status === 'string' ? payload.status : ''
  const totalSignatures =
    typeof payload.submission?.totalSignatures === 'number' ? payload.submission.totalSignatures : -1
  if (comRegNum !== 'ECI(2024)000007') {
    throw new Error(`ECI Register comRegNum mismatch: expected "ECI(2024)000007", got "${comRegNum}"`)
  }
  if (totalSignatures !== 1_294_188) {
    throw new Error(`ECI Register totalSignatures mismatch: expected 1294188, got ${totalSignatures}`)
  }
  if (status !== 'ANSWERED') {
    throw new Error(`ECI Register status mismatch: expected "ANSWERED", got "${status}"`)
  }
  return { comRegNum, totalSignatures, status }
}

/**
 * Validates UK Parliament Petition JSON for petition `702074` (`signature_count >= 189,000`).
 */
export const parseUkPetitionJson = (
  rawJsonText: string
): { readonly id: number; readonly signatureCount: number; readonly action: string } => {
  const payload = JSON.parse(rawJsonText) as {
    readonly data?: {
      readonly id?: unknown
      readonly attributes?: { readonly signature_count?: unknown; readonly action?: unknown }
    }
  }
  const id = typeof payload.data?.id === 'number' ? payload.data.id : -1
  const signatureCount =
    typeof payload.data?.attributes?.signature_count === 'number' ? payload.data.attributes.signature_count : -1
  const action = typeof payload.data?.attributes?.action === 'string' ? payload.data.attributes.action : ''
  if (id !== 702074) {
    throw new Error(`UK Petition ID mismatch: expected 702074, got ${id}`)
  }
  if (signatureCount < 189_000) {
    throw new Error(`UK Petition signature_count below expected floor 189000: got ${signatureCount}`)
  }
  return { id, signatureCount, action }
}

/**
 * Validates a U.S. Federal Register v1 document JSON response.
 */
export const parseFederalRegisterDocJson = (
  rawJsonText: string
): { readonly documentNumber: string; readonly title: string } => {
  const payload = JSON.parse(rawJsonText) as { readonly document_number?: unknown; readonly title?: unknown }
  const documentNumber = typeof payload.document_number === 'string' ? payload.document_number.trim() : ''
  const title = typeof payload.title === 'string' ? payload.title.trim() : ''
  if (documentNumber.length === 0 || title.length === 0) {
    throw new Error('Federal Register JSON missing non-empty document_number or title')
  }
  return { documentNumber, title }
}

/**
 * Validates the VGHF / SPN Zenodo record JSON (`id: 8161056`, DOI `10.5281/zenodo.8161056`).
 */
export const parseZenodoRecordJson = (rawJsonText: string): { readonly id: number; readonly doi: string } => {
  const payload = JSON.parse(rawJsonText) as { readonly id?: unknown; readonly doi?: unknown }
  const id = typeof payload.id === 'number' ? payload.id : -1
  const doi = typeof payload.doi === 'string' ? payload.doi : ''
  if (id !== 8161056) {
    throw new Error(`Zenodo record id mismatch: expected 8161056, got ${id}`)
  }
  if (doi !== '10.5281/zenodo.8161056') {
    throw new Error(`Zenodo record doi mismatch: expected "10.5281/zenodo.8161056", got "${doi}"`)
  }
  return { id, doi }
}

/**
 * Validates a binary PDF payload (`%PDF-` magic header and minimum byte length).
 */
export const parsePdfHeaderProof = (bytes: Uint8Array, minBytes = 50_000): { readonly bytes: number } => {
  if (bytes.byteLength < minBytes) {
    throw new Error(`PDF payload too small: ${bytes.byteLength} bytes (min ${minBytes})`)
  }
  const magic = String.fromCharCode(bytes[0] ?? 0, bytes[1] ?? 0, bytes[2] ?? 0, bytes[3] ?? 0, bytes[4] ?? 0)
  if (magic !== '%PDF-') {
    throw new Error(`Invalid PDF magic header: expected "%PDF-", got "${magic}"`)
  }
  return { bytes: bytes.byteLength }
}

const buildMetadataSource = (spec: RevocationSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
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

const buildHeadersForSpec = (spec: RevocationSourceSpec): Readonly<Record<string, string>> => {
  if (spec.group === 'cellar_xhtml') {
    return {
      'User-Agent': WIKIMEDIA_USER_AGENT,
      Accept: 'application/xhtml+xml, text/html;q=0.9',
      'Accept-Language': 'eng'
    }
  }
  if (spec.group === 'pdf') {
    return {
      'User-Agent': WIKIMEDIA_USER_AGENT,
      Accept: 'application/pdf,*/*'
    }
  }
  const accept = spec.extension === 'json' ? 'application/json' : 'text/html,application/xhtml+xml,*/*'
  return {
    'User-Agent': WIKIMEDIA_USER_AGENT,
    Accept: accept
  }
}

const fetchRevocationSourceStrict = async (ctx: SyncContext, spec: RevocationSourceSpec) => {
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: buildHeadersForSpec(spec),
      timeoutMs: spec.group === 'pdf' || spec.group === 'cellar_xhtml' ? 45_000 : 35_000,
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

const toCohortOpenAlexSpec = (spec: RevocationSourceSpec): CohortSourceSpec => ({
  source_id: spec.source_id,
  group: 'openalex',
  source_kind: spec.source_kind,
  url: spec.url,
  license_spdx: spec.license_spdx,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  fallbackPublishedAt: spec.fallbackPublishedAt,
  slug: spec.slug,
  extension: 'json',
  httpProviderId: spec.httpProviderId,
  expectedDoi: spec.expectedDoi
})

/**
 * Builds zero-auth Adapter #77 (`software-ownership-revocation`, Ring 2C — Paper X, P10.07).
 * Emits 79 isolated HTTP 200 non-bare-root non-SPA `src-p1007-*` `metadata_only` sources and
 * 31 balanced `digital_ownership_consumer_law` `policy_social_events` (13 EULA/shutdown + 18 statutory/judicial).
 */
export const buildSoftwareOwnershipRevocationAdapter = (): SyncAdapter => ({
  id: 'software-ownership-revocation',
  providerId: SOFTWARE_OWNERSHIP_REVOCATION_PROVIDER_ID,
  description:
    'Ring 2C P10.07 digital ownership revocation, account bans & statutory counter-movements: 79 verified src-p1007-* metadata_only sources + 31 balanced policy_social_events (13 EULA/shutdown + 18 statutory/judicial).',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let statutoryPrimaryCount = 0
    let platformOrAnchorCount = 0

    for (const spec of SOFTWARE_OWNERSHIP_REVOCATION_SOURCES) {
      const res = await fetchRevocationSourceStrict(ctx, spec)
      switch (spec.group) {
        case 'openalex': {
          const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
          openAlexCiteSum += src.citation_count ?? 0
          sources.push(src)
          break
        }
        case 'cellar_xhtml': {
          parseCellarXhtmlProof(res.text(), spec.minBytes ?? 5_000, {
            requiredSubstrings: spec.requiredSubstrings,
            forbiddenSubstrings: spec.forbiddenSubstrings
          })
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'eci_register': {
          parseEciRegisterJson(res.text())
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'ec_presscorner': {
          parseEcPresscornerDocument(res.text(), spec.expectedRef ?? 'IP/26/1369')
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'pdf': {
          parsePdfHeaderProof(res.bytes, spec.minBytes ?? 50_000)
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'federal_register': {
          parseFederalRegisterDocJson(res.text())
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'uk_petition': {
          parseUkPetitionJson(res.text())
          statutoryPrimaryCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'zenodo': {
          parseZenodoRecordJson(res.text())
          platformOrAnchorCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'mediawiki': {
          if (!spec.expectedTitles) {
            throw new Error(`Missing expectedTitles for ${spec.source_id}`)
          }
          parseWikipediaBatchTitles(res.text(), spec.expectedTitles)
          platformOrAnchorCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'primary_doc':
        case 'wayback': {
          extractPrimaryDocProof(res.text(), spec.minBytes ?? 200)
          if (
            spec.source_kind === 'court_docket' ||
            spec.url.includes('leginfo.legislature.ca.gov') ||
            spec.url.includes('law.cornell.edu') ||
            spec.url.includes('legislation.gov.uk')
          ) {
            statutoryPrimaryCount += 1
          } else {
            platformOrAnchorCount += 1
          }
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
      }
    }

    const policySocialEvents: PolicySocialEvent[] = SOFTWARE_OWNERSHIP_POLICY_EVENTS.map((ev) => ({
      ...ev,
      linked_org_ids: [...ev.linked_org_ids],
      target_country_iso2s: [...ev.target_country_iso2s],
      linked_chokepoint_ids: [...ev.linked_chokepoint_ids],
      linked_facility_ids: [...ev.linked_facility_ids]
    }))

    const total = sources.length + policySocialEvents.length
    ctx.prisma.recordIdentified(total)
    ctx.prisma.recordScreened(total)
    ctx.prisma.recordIncluded(total)

    return {
      tables: {
        sources,
        policy_social_events: policySocialEvents
      },
      databasesQueried: [
        'openalex',
        'eu-publications-office-cellar',
        'ec-eci-register-api',
        'ec-presscorner-api',
        'federal-register-api',
        'uk-parliament-petitions-api',
        'zenodo-api',
        'wikimedia-fr-api',
        'platform-official-docs',
        'wayback-archive'
      ],
      searchQueryExact: `software-ownership-revocation: ${sources.length} unique non-bare-root non-SPA src-p1007-* metadata_only sources (30 OpenAlex CC0 cites=${openAlexCiteSum}, ${statutoryPrimaryCount} statutory/judicial/ECI primaries, ${platformOrAnchorCount} platform/preservation/MediaWiki anchors) + ${policySocialEvents.length} policy_social_events (13 EULA/shutdown + 18 statutory/judicial; zero WAF/SPA bypass)`
    }
  }
})

export const softwareOwnershipRevocationAdapter: SyncAdapter = buildSoftwareOwnershipRevocationAdapter()
