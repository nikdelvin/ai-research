import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import {
  type CohortSourceSpec,
  extractPrimaryDocProof,
  parseOpenAlexHistoryWork,
  parseWikipediaBatchTitles
} from './software-cohort-desktop.ts'
import { parsePdfHeaderProof } from './software-ownership-revocation.ts'

export const SOFTWARE_RELEASE_CYCLES_PROVIDER_ID = 'software-release-cycles-sources'

export type ReleaseCycleSourceGroup = 'openalex' | 'pdf' | 'wayback' | 'mediawiki' | 'primary_doc'

export interface ReleaseCycleSourceSpec {
  readonly source_id: string
  readonly group: ReleaseCycleSourceGroup
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html' | 'pdf'
  readonly httpProviderId: string
  readonly expectedDoi?: string
  readonly expectedTitles?: readonly string[]
  readonly minBytes?: number
}

/**
 * Thirteen already-canonical URLs intentionally excluded from `src-p1008-*`
 * to guarantee zero `canonical_url` collisions (prose cross-reference only).
 */
export const EXCLUDED_CANONICAL_P1008_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2400126264',
  'https://api.openalex.org/works/W3121236930',
  'https://api.openalex.org/works/W7131867455',
  'https://api.openalex.org/works/W4414690271',
  'https://api.openalex.org/works/W4401379837',
  'https://api.openalex.org/works/W3123336377',
  'https://api.openalex.org/works/W1896125358',
  'https://github.blog/news-insights/octoverse/octoverse-2024/',
  'https://dora.dev/research/ai/gen-ai-report/',
  'https://arxiv.org/abs/2302.06590',
  'https://arxiv.org/abs/2410.12944',
  'https://arxiv.org/abs/2211.03622',
  'https://arxiv.org/abs/2108.09293'
]

/**
 * Four caught wrong-paper DOI traps mechanically banned from `src-p1008-*`:
 * - `10.1145/363347.363387` (Ken Thompson regex paper, not Conway 1968)
 * - `10.1109/ms.2016.58` (Three Experts on Big Data, not Adams & McIntosh 2016)
 * - `10.1002/net.3230070108` (book review of Brooks, not Mythical Man-Month)
 * - `10.1109/msr.2015.22` (Will They Like This?, not Rahman & Rigby 2015)
 */
export const BANNED_P1008_WRONG_DOIS: readonly string[] = [
  '10.1145/363347.363387',
  '10.1109/ms.2016.58',
  '10.1002/net.3230070108',
  '10.1109/msr.2015.22'
]

export const P1008_MW_BATCH1_TITLES: readonly string[] = [
  'Waterfall_model',
  'Agile_software_development',
  'Continuous_integration',
  'Continuous_delivery',
  'DevOps',
  'Vibe_coding'
]

export const P1008_MW_BATCH2_TITLES: readonly string[] = [
  'List_of_Microsoft_Windows_versions',
  'Firefox_version_history',
  'Linux_kernel_version_history',
  'Google_Chrome',
  'Adobe_Photoshop',
  'NATO_Software_Engineering_Conferences'
]

const HTTP_PROVIDER = 'software-release-cycles'

/**
 * 90 live-verified HTTP 200, non-colliding, non-bare-root, non-SPA `src-p1008-*` sources:
 * - 52 DOI-locked OpenAlex CC0-1.0 works (1972-12-01 to 2025-10-14)
 * - 2 primary PDFs (Royce 1970 WESCON + FAA AC 20-115D DO-178C)
 * - 2 Wayback id_ captures for Cloudflare-403 gitclear.com (2024/2025)
 * - 2 MediaWiki API CC-BY-SA-4.0 batches (12 full non-redirect articles)
 * - 32 primary engineering, release-cadence, DORA, Stack Overflow & NIST/FDA docs
 */
export const SOFTWARE_RELEASE_CYCLES_SOURCES: readonly ReleaseCycleSourceSpec[] = [
  // 1-52: DOI-locked OpenAlex CC0-1.0 scholarly works (1972-2025)
  {
    source_id: 'src-p1008-oa-parnas-1972-modules',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2134119432',
    license_spdx: 'CC0-1.0',
    title: 'On the Criteria to Be Used in Decomposing Systems into Modules',
    authors_or_org: 'David Lorge Parnas',
    fallbackPublishedAt: '1972-12-01',
    slug: 'p1008-oa-w2134119432',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/361598.361623'
  },
  {
    source_id: 'src-p1008-oa-lehman-1980-evolution',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2045749853',
    license_spdx: 'CC0-1.0',
    title: 'Programs, Life Cycles, and Laws of Software Evolution',
    authors_or_org: 'Meir Manny Lehman',
    fallbackPublishedAt: '1980-01-01',
    slug: 'p1008-oa-w2045749853',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/proc.1980.11805'
  },
  {
    source_id: 'src-p1008-oa-boehm-1986-spiral',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1690037246',
    license_spdx: 'CC0-1.0',
    title: 'A Spiral Model of Software Development and Enhancement',
    authors_or_org: 'Barry W. Boehm',
    fallbackPublishedAt: '1986-08-01',
    slug: 'p1008-oa-w1690037246',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/12944.12948'
  },
  {
    source_id: 'src-p1008-oa-brooks-1987-silver-bullet',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2154774499',
    license_spdx: 'CC0-1.0',
    title: 'No Silver Bullet — Essence and Accidents of Software Engineering',
    authors_or_org: 'Frederick P. Brooks Jr.',
    fallbackPublishedAt: '1987-04-01',
    slug: 'p1008-oa-w2154774499',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/mc.1987.1663532'
  },
  {
    source_id: 'src-p1008-oa-cunningham-1992-techdebt',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2998678832',
    license_spdx: 'CC0-1.0',
    title: 'The WyCash Portfolio Management System',
    authors_or_org: 'Ward Cunningham',
    fallbackPublishedAt: '1992-12-01',
    slug: 'p1008-oa-w2998678832',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/157710.157715'
  },
  {
    source_id: 'src-p1008-oa-cusumano-selby-1997-msft',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2000688144',
    license_spdx: 'CC0-1.0',
    title: 'How Microsoft Builds Software',
    authors_or_org: 'Michael A. Cusumano, Richard W. Selby',
    fallbackPublishedAt: '1997-06-01',
    slug: 'p1008-oa-w2000688144',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/255656.255698'
  },
  {
    source_id: 'src-p1008-oa-raymond-1998-bazaar',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2041114254',
    license_spdx: 'CC0-1.0',
    title: 'The Cathedral and the Bazaar',
    authors_or_org: 'Eric Steven Raymond',
    fallbackPublishedAt: '1998-03-02',
    slug: 'p1008-oa-w2041114254',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.5210/fm.v3i2.578'
  },
  {
    source_id: 'src-p1008-oa-beck-1999-xp',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2113848838',
    license_spdx: 'CC0-1.0',
    title: 'Embracing Change with Extreme Programming',
    authors_or_org: 'Kent L. Beck',
    fallbackPublishedAt: '1999-01-01',
    slug: 'p1008-oa-w2113848838',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/2.796139'
  },
  {
    source_id: 'src-p1008-oa-highsmith-cockburn-2001-agile',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2143322095',
    license_spdx: 'CC0-1.0',
    title: 'Agile Software Development: The Business of Innovation',
    authors_or_org: 'James A. Highsmith, Alistair Cockburn',
    fallbackPublishedAt: '2001-01-01',
    slug: 'p1008-oa-w2143322095',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/2.947100'
  },
  {
    source_id: 'src-p1008-oa-maccormack-2001-internet-time',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2095581280',
    license_spdx: 'CC0-1.0',
    title: 'Developing Products on Internet Time: The Anatomy of a Flexible Development Process',
    authors_or_org: 'Alan D. MacCormack, Roberto Verganti, Marco Iansiti',
    fallbackPublishedAt: '2001-01-01',
    slug: 'p1008-oa-w2095581280',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1287/mnsc.47.1.133.10663'
  },
  {
    source_id: 'src-p1008-oa-mockus-2002-apache-mozilla',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2107294940',
    license_spdx: 'CC0-1.0',
    title: 'Two Case Studies of Open Source Software Development: Apache and Mozilla',
    authors_or_org: 'Audris Mockus, Roy T. Fielding, James D. Herbsleb',
    fallbackPublishedAt: '2002-07-01',
    slug: 'p1008-oa-w2107294940',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/567793.567795'
  },
  {
    source_id: 'src-p1008-oa-mockus-weiss-2000-change-risk',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2007705030',
    license_spdx: 'CC0-1.0',
    title: 'Predicting Risk of Software Changes',
    authors_or_org: 'Audris Mockus, David M. Weiss',
    fallbackPublishedAt: '2002-08-28',
    slug: 'p1008-oa-w2007705030',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1002/bltj.2229'
  },
  {
    source_id: 'src-p1008-oa-larman-basili-2003-iterative',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2131399871',
    license_spdx: 'CC0-1.0',
    title: 'Iterative and Incremental Developments: A Brief History',
    authors_or_org: 'Craig Larman, Victor Robert Basili',
    fallbackPublishedAt: '2003-06-01',
    slug: 'p1008-oa-w2131399871',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/mc.2003.1204375'
  },
  {
    source_id: 'src-p1008-oa-boehm-turner-2003-balance',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2121394299',
    license_spdx: 'CC0-1.0',
    title: 'Using Risk to Balance Agile and Plan-Driven Methods',
    authors_or_org: 'Barry W. Boehm, Richard Turner',
    fallbackPublishedAt: '2003-06-01',
    slug: 'p1008-oa-w2121394299',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/mc.2003.1204376'
  },
  {
    source_id: 'src-p1008-oa-nagappan-ball-2005-churn',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2100945416',
    license_spdx: 'CC0-1.0',
    title: 'Use of Relative Code Churn Measures to Predict System Defect Density',
    authors_or_org: 'Nachiappan Nagappan, Thomas Ball',
    fallbackPublishedAt: '2005-01-01',
    slug: 'p1008-oa-w2100945416',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/1062455.1062514'
  },
  {
    source_id: 'src-p1008-oa-begel-nagappan-2007-agile',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2119786457',
    license_spdx: 'CC0-1.0',
    title: 'Usage and Perceptions of Agile Software Development in an Industrial Context: An Exploratory Study',
    authors_or_org: 'Andrew Begel, Nachiappan Nagappan',
    fallbackPublishedAt: '2007-09-01',
    slug: 'p1008-oa-w2119786457',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/esem.2007.12'
  },
  {
    source_id: 'src-p1008-oa-dyba-dingsyr-2008-agile-sr',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2168811232',
    license_spdx: 'CC0-1.0',
    title: 'Empirical Studies of Agile Software Development: A Systematic Review',
    authors_or_org: 'Tore Dybå, Torgeir Dingsøyr',
    fallbackPublishedAt: '2008-03-18',
    slug: 'p1008-oa-w2168811232',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1016/j.infsof.2008.01.006'
  },
  {
    source_id: 'src-p1008-oa-petersen-2009-waterfall',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2166394932',
    license_spdx: 'CC0-1.0',
    title: 'The Waterfall Model in Large-Scale Development',
    authors_or_org: 'Kai Petersen, Claes Wohlin, Dejan Baca',
    fallbackPublishedAt: '2009-01-01',
    slug: 'p1008-oa-w2166394932',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1007/978-3-642-02152-7_29'
  },
  {
    source_id: 'src-p1008-oa-khomh-2012-rapid-firefox',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3146101397',
    license_spdx: 'CC0-1.0',
    title: 'Do Faster Releases Improve Software Quality? An Empirical Case Study of Mozilla Firefox',
    authors_or_org: 'Foutse Khomh, Tejinder Dhaliwal, Ying Zou',
    fallbackPublishedAt: '2012-06-01',
    slug: 'p1008-oa-w3146101397',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/msr.2012.6224279'
  },
  {
    source_id: 'src-p1008-oa-kruchten-2012-techdebt',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1965658570',
    license_spdx: 'CC0-1.0',
    title: 'Technical Debt: From Metaphor to Theory and Practice',
    authors_or_org: 'Philippe B. Kruchten, Robert L. Nord, İpek Özkaya',
    fallbackPublishedAt: '2012-10-22',
    slug: 'p1008-oa-w1965658570',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/ms.2012.167'
  },
  {
    source_id: 'src-p1008-oa-bacchelli-bird-2013-review',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4235786747',
    license_spdx: 'CC0-1.0',
    title: 'Expectations, Outcomes, and Challenges of Modern Code Review',
    authors_or_org: 'Alberto Bacchelli, Christian Bird',
    fallbackPublishedAt: '2013-05-01',
    slug: 'p1008-oa-w4235786747',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/icse.2013.6606617'
  },
  {
    source_id: 'src-p1008-oa-rigby-bird-2013-peer-review',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2148854374',
    license_spdx: 'CC0-1.0',
    title: 'Convergent Contemporary Software Peer Review Practices',
    authors_or_org: 'Peter C. Rigby, Christian Bird',
    fallbackPublishedAt: '2013-08-18',
    slug: 'p1008-oa-w2148854374',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2491411.2491444'
  },
  {
    source_id: 'src-p1008-oa-kalliamvakou-2014-gh-perils',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2140952846',
    license_spdx: 'CC0-1.0',
    title: 'The Promises and Perils of Mining GitHub',
    authors_or_org: 'Eirini Kalliamvakou, Georgios Gousios, Kelly Blincoe',
    fallbackPublishedAt: '2014-05-31',
    slug: 'p1008-oa-w2140952846',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2597073.2597074'
  },
  {
    source_id: 'src-p1008-oa-khomh-2014-rapid-emse',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1493296086',
    license_spdx: 'CC0-1.0',
    title: 'Understanding the Impact of Rapid Releases on Software Quality',
    authors_or_org: 'Foutse Khomh, Bram Adams, Tejinder Dhaliwal',
    fallbackPublishedAt: '2014-05-31',
    slug: 'p1008-oa-w1493296086',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1007/s10664-014-9308-x'
  },
  {
    source_id: 'src-p1008-oa-mantyla-2014-rapid-testing',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2026170849',
    license_spdx: 'CC0-1.0',
    title: 'On Rapid Releases and Software Testing: A Case Study and a Semi-Systematic Literature Review',
    authors_or_org: 'Mika V. Mäntylä, Bram Adams, Foutse Khomh',
    fallbackPublishedAt: '2014-10-29',
    slug: 'p1008-oa-w2026170849',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1007/s10664-014-9338-4'
  },
  {
    source_id: 'src-p1008-oa-rahman-rigby-2015-linux-chrome',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2089372337',
    license_spdx: 'CC0-1.0',
    title: 'Release Stabilization on Linux and Chrome',
    authors_or_org: 'Md Tajmilur Rahman, Peter C. Rigby',
    fallbackPublishedAt: '2015-01-12',
    slug: 'p1008-oa-w2089372337',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/ms.2015.31'
  },
  {
    source_id: 'src-p1008-oa-serrador-pinto-2015-agile',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2051526268',
    license_spdx: 'CC0-1.0',
    title: 'Does Agile Work? — A Quantitative Analysis of Agile Project Success',
    authors_or_org: 'Pedro M. Serrador, Jeffrey K. Pinto',
    fallbackPublishedAt: '2015-03-12',
    slug: 'p1008-oa-w2051526268',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1016/j.ijproman.2015.01.006'
  },
  {
    source_id: 'src-p1008-oa-fitzgerald-stol-2015-cse',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W806202468',
    license_spdx: 'CC0-1.0',
    title: 'Continuous Software Engineering: A Roadmap and Agenda',
    authors_or_org: 'Brian F. Fitzgerald, Klaas-Jan Stol',
    fallbackPublishedAt: '2015-07-05',
    slug: 'p1008-oa-w806202468',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1016/j.jss.2015.06.063'
  },
  {
    source_id: 'src-p1008-oa-vasilescu-2015-ci-github',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2040915209',
    license_spdx: 'CC0-1.0',
    title: 'Quality and Productivity Outcomes Relating to Continuous Integration in GitHub',
    authors_or_org: 'Bogdan Vasilescu, Yue Yu, Huaimin Wang',
    fallbackPublishedAt: '2015-08-30',
    slug: 'p1008-oa-w2040915209',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2786805.2786850'
  },
  {
    source_id: 'src-p1008-oa-adams-mcintosh-2016-releng',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2408634597',
    license_spdx: 'CC0-1.0',
    title: 'Modern Release Engineering in a Nutshell — Why Researchers Should Care',
    authors_or_org: 'Bram Adams, Shane McIntosh',
    fallbackPublishedAt: '2016-03-01',
    slug: 'p1008-oa-w2408634597',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/saner.2016.108'
  },
  {
    source_id: 'src-p1008-oa-burns-2016-borg-omega-k8s',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2290712622',
    license_spdx: 'CC0-1.0',
    title: 'Borg, Omega, and Kubernetes',
    authors_or_org: 'Brendan Burns, Brian Grant, David Oppenheimer',
    fallbackPublishedAt: '2016-04-26',
    slug: 'p1008-oa-w2290712622',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2890784'
  },
  {
    source_id: 'src-p1008-oa-savor-2016-fb-oanda-cd',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2406372219',
    license_spdx: 'CC0-1.0',
    title: 'Continuous Deployment at Facebook and OANDA',
    authors_or_org: 'Tony Savor, Mitchell Douglas, Michael Gentili',
    fallbackPublishedAt: '2016-05-14',
    slug: 'p1008-oa-w2406372219',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2889160.2889223'
  },
  {
    source_id: 'src-p1008-oa-potvin-levenberg-2016-monorepo',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2469513535',
    license_spdx: 'CC0-1.0',
    title: 'Why Google Stores Billions of Lines of Code in a Single Repository',
    authors_or_org: 'Rachel Potvin, Josh Levenberg',
    fallbackPublishedAt: '2016-06-24',
    slug: 'p1008-oa-w2469513535',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2854146'
  },
  {
    source_id: 'src-p1008-oa-hilton-2016-ci-oss',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2347053969',
    license_spdx: 'CC0-1.0',
    title: 'Usage, Costs, and Benefits of Continuous Integration in Open-Source Projects',
    authors_or_org: 'Michael L. Hilton, Timothy Tunnell, Kai Huang',
    fallbackPublishedAt: '2016-08-25',
    slug: 'p1008-oa-w2347053969',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/2970276.2970358'
  },
  {
    source_id: 'src-p1008-oa-shahin-2017-cicd-sr',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2603119212',
    license_spdx: 'CC0-1.0',
    title:
      'Continuous Integration, Delivery and Deployment: A Systematic Review on Approaches, Tools, Challenges and Practices',
    authors_or_org: 'Mojtaba Shahin, Muhammad Ali Babar, Liming Zhu',
    fallbackPublishedAt: '2017-01-01',
    slug: 'p1008-oa-w2603119212',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/access.2017.2685629'
  },
  {
    source_id: 'src-p1008-oa-munaiah-2017-curating-gh',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2559885217',
    license_spdx: 'CC0-1.0',
    title: 'Curating GitHub for Engineered Software Projects',
    authors_or_org: 'Nuthan Munaiah, Steven Kroh, Craig Cabrey',
    fallbackPublishedAt: '2017-04-18',
    slug: 'p1008-oa-w2559885217',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1007/s10664-017-9512-6'
  },
  {
    source_id: 'src-p1008-oa-dacosta-2017-rapid-delay',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2765995407',
    license_spdx: 'CC0-1.0',
    title: 'On the Impact of Rapid Release Cycles on the Integration Delay of Addressed Issues',
    authors_or_org: 'Daniel Alencar da Costa, Shane McIntosh, Christoph Treude',
    fallbackPublishedAt: '2017-11-04',
    slug: 'p1008-oa-w2765995407',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1007/s10664-017-9548-7'
  },
  {
    source_id: 'src-p1008-oa-sadowski-2018-google-review',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2808429234',
    license_spdx: 'CC0-1.0',
    title: 'Modern Code Review: A Case Study at Google',
    authors_or_org: 'Caitlin Sadowski, Emma Söderberg, Luke Church',
    fallbackPublishedAt: '2018-05-27',
    slug: 'p1008-oa-w2808429234',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3183519.3183525'
  },
  {
    source_id: 'src-p1008-oa-leite-2019-devops-survey',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2986642681',
    license_spdx: 'CC0-1.0',
    title: 'A Survey of DevOps Concepts and Challenges',
    authors_or_org: 'Leonardo Alexandre Ferreira Leite, Carla Rocha, Fábio Kon',
    fallbackPublishedAt: '2019-11-14',
    slug: 'p1008-oa-w2986642681',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3359981'
  },
  {
    source_id: 'src-p1008-oa-forsgren-2021-space',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3135708166',
    license_spdx: 'CC0-1.0',
    title: 'The SPACE of Developer Productivity',
    authors_or_org: 'Nicole Forsgren, Margaret-Anne D. Storey, Chandra Maddila',
    fallbackPublishedAt: '2021-02-28',
    slug: 'p1008-oa-w3135708166',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3454122.3454124'
  },
  {
    source_id: 'src-p1008-oa-vaithilingam-2022-copilot',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4225108562',
    license_spdx: 'CC0-1.0',
    title:
      'Expectation vs. Experience: Evaluating the Usability of Code Generation Tools Powered by Large Language Models',
    authors_or_org: 'Priyan Vaithilingam, Tianyi Zhang, Elena Leah Glassman',
    fallbackPublishedAt: '2022-04-27',
    slug: 'p1008-oa-w4225108562',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3491101.3519665'
  },
  {
    source_id: 'src-p1008-oa-wermke-2022-oss-trust',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4288057810',
    license_spdx: 'CC0-1.0',
    title: 'Committed to Trust: A Qualitative Study on Security & Trust in Open Source Software Projects',
    authors_or_org: 'Dominik Wermke, Noah Wöhler, Jan H. Klemmer',
    fallbackPublishedAt: '2022-05-01',
    slug: 'p1008-oa-w4288057810',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1109/sp46214.2022.9833686'
  },
  {
    source_id: 'src-p1008-oa-bird-2022-taking-flight',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4318159335',
    license_spdx: 'CC0-1.0',
    title: 'Taking Flight with Copilot',
    authors_or_org: 'Christian Bird, Denae Ford, Thomas Zimmermann',
    fallbackPublishedAt: '2022-12-31',
    slug: 'p1008-oa-w4318159335',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3582083'
  },
  {
    source_id: 'src-p1008-oa-barke-2023-grounded-copilot',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4362659486',
    license_spdx: 'CC0-1.0',
    title: 'Grounded Copilot: How Programmers Interact with Code-Generating Models',
    authors_or_org: 'Shraddha Barke, Michael B. James, Nadia Polikarpova',
    fallbackPublishedAt: '2023-04-06',
    slug: 'p1008-oa-w4362659486',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3586030'
  },
  {
    source_id: 'src-p1008-oa-yetistiren-2023-code-quality',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4366851162',
    license_spdx: 'CC0-1.0',
    title: 'Evaluating the Code Quality of AI-Assisted Code Generation Tools: An Empirical Study',
    authors_or_org: 'Burak Yetiştiren, Isik Ozsoy, Miray Ayerdem',
    fallbackPublishedAt: '2023-04-21',
    slug: 'p1008-oa-w4366851162',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.48550/arxiv.2304.10778'
  },
  {
    source_id: 'src-p1008-oa-dakhel-2023-asset-liability',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4367672983',
    license_spdx: 'CC0-1.0',
    title: 'GitHub Copilot AI Pair Programmer: Asset or Liability?',
    authors_or_org: 'Arghavan Moradi Dakhel, Vahid Majdinasab, Amin Nikanjam',
    fallbackPublishedAt: '2023-05-02',
    slug: 'p1008-oa-w4367672983',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1016/j.jss.2023.111734'
  },
  {
    source_id: 'src-p1008-oa-sandoval-2023-lost-at-c',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4292956935',
    license_spdx: 'CC0-1.0',
    title: 'Lost at C: A User Study on the Security Implications of Large Language Model Code Assistants',
    authors_or_org: 'Gustavo Sandoval, Hammond A. Pearce, Teo Nys',
    fallbackPublishedAt: '2023-08-09',
    slug: 'p1008-oa-w4292956935',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.48550/arxiv.2208.09727'
  },
  {
    source_id: 'src-p1008-oa-liang-2024-ai-usability',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4391558520',
    license_spdx: 'CC0-1.0',
    title: 'A Large-Scale Survey on the Usability of AI Programming Assistants: Successes and Challenges',
    authors_or_org: 'Jenny T. Liang, Chenyang Yang, Brad A. Myers',
    fallbackPublishedAt: '2024-02-06',
    slug: 'p1008-oa-w4391558520',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3597503.3608128'
  },
  {
    source_id: 'src-p1008-oa-ziegler-2024-copilot-cacm',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4392023437',
    license_spdx: 'CC0-1.0',
    title: 'Measuring GitHub Copilot’s Impact on Productivity',
    authors_or_org: 'Albert Ziegler, Eirini Kalliamvakou, X. Alice Li',
    fallbackPublishedAt: '2024-02-22',
    slug: 'p1008-oa-w4392023437',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1145/3633453'
  },
  {
    source_id: 'src-p1008-oa-jimenez-2024-swebench',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4387561453',
    license_spdx: 'CC0-1.0',
    title: 'SWE-bench: Can Language Models Resolve Real-World GitHub Issues?',
    authors_or_org: 'Carlos E. Jimenez, John Yang, Alexander Wettig',
    fallbackPublishedAt: '2024-05-31',
    slug: 'p1008-oa-w4387561453',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.48550/arxiv.2310.06770'
  },
  {
    source_id: 'src-p1008-oa-del-rio-chanona-2024-so',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4402462263',
    license_spdx: 'CC0-1.0',
    title: 'Are Large Language Models a Threat to Digital Public Goods? Evidence from Activity on Stack Overflow',
    authors_or_org: 'R. Maria del Rio-Chanona, Nadzeya Laurentsyeva, Johannes Wachs',
    fallbackPublishedAt: '2024-09-02',
    slug: 'p1008-oa-w4402462263',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.1093/pnasnexus/pgae400'
  },
  {
    source_id: 'src-p1008-oa-ge-2025-vibe-survey',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4415270339',
    license_spdx: 'CC0-1.0',
    title: 'A Survey of Vibe Coding with Large Language Models',
    authors_or_org: 'Yuyao Ge, Lingrui Mei, Zenghao Duan',
    fallbackPublishedAt: '2025-10-14',
    slug: 'p1008-oa-w4415270339',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedDoi: '10.48550/arxiv.2510.12399'
  },

  // 53-90: Primary engineering, PDF, Wayback id_, regulatory & MediaWiki sources
  {
    source_id: 'src-p1008-doc-chm-1968-software-crisis',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.computerhistory.org/timeline/1968/',
    license_spdx: 'LicenseRef-CHM-Docs',
    title: 'Timeline of Computer History — 1968 (Dijkstra GO TO, CICS, Apollo AGC, Floppy & NLS Demo)',
    authors_or_org: 'Computer History Museum',
    fallbackPublishedAt: '1968-10-07',
    slug: 'p1008-doc-chm-1968-software-crisis',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-conway-1968-committees',
    group: 'primary_doc',
    source_kind: 'paper',
    url: 'https://www.melconway.com/Home/Committees_Paper.html',
    license_spdx: 'LicenseRef-MelConway-Archive',
    title: 'How Do Committees Invent? (Conway’s Law, Datamation 1968)',
    authors_or_org: 'Melvin E. Conway',
    fallbackPublishedAt: '1968-04-01',
    slug: 'p1008-doc-conway-1968-committees',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-pdf-royce-1970-waterfall',
    group: 'pdf',
    source_kind: 'paper',
    url: 'https://www.praxisframework.org/files/royce1970.pdf',
    license_spdx: 'LicenseRef-Praxis-Royce1970',
    title: 'Managing the Development of Large Software Systems (IEEE WESCON 1970 PDF)',
    authors_or_org: 'Winston W. Royce',
    fallbackPublishedAt: '1970-08-01',
    slug: 'p1008-pdf-royce-1970-waterfall',
    extension: 'pdf',
    httpProviderId: HTTP_PROVIDER,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1008-doc-agile-manifesto-principles',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://agilemanifesto.org/principles.html',
    license_spdx: 'LicenseRef-AgileManifesto',
    title: 'Principles Behind the Agile Manifesto',
    authors_or_org: 'Agile Manifesto Authors',
    fallbackPublishedAt: '2001-02-13',
    slug: 'p1008-doc-agile-manifesto-principles',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-agile-manifesto-history',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://agilemanifesto.org/history.html',
    license_spdx: 'LicenseRef-AgileManifesto',
    title: 'History: The Agile Manifesto',
    authors_or_org: 'Jim Highsmith / Agile Manifesto Authors',
    fallbackPublishedAt: '2001-02-13',
    slug: 'p1008-doc-agile-manifesto-history',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-fowler-continuous-integration',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://martinfowler.com/articles/continuousIntegration.html',
    license_spdx: 'LicenseRef-MartinFowler',
    title: 'Continuous Integration',
    authors_or_org: 'Martin Fowler',
    fallbackPublishedAt: '2006-05-01',
    slug: 'p1008-doc-fowler-continuous-integration',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-fowler-continuous-delivery',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://martinfowler.com/bliki/ContinuousDelivery.html',
    license_spdx: 'LicenseRef-MartinFowler',
    title: 'Continuous Delivery',
    authors_or_org: 'Martin Fowler',
    fallbackPublishedAt: '2013-05-30',
    slug: 'p1008-doc-fowler-continuous-delivery',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-fowler-technical-debt',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://martinfowler.com/bliki/TechnicalDebt.html',
    license_spdx: 'LicenseRef-MartinFowler',
    title: 'Technical Debt',
    authors_or_org: 'Martin Fowler',
    fallbackPublishedAt: '2019-05-21',
    slug: 'p1008-doc-fowler-technical-debt',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-git-short-history',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git',
    license_spdx: 'CC-BY-NC-SA-3.0',
    title: 'Pro Git — Getting Started: A Short History of Git',
    authors_or_org: 'Scott Chacon & Ben Straub',
    fallbackPublishedAt: '2014-11-01',
    slug: 'p1008-doc-git-short-history',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-linux-kernel-process',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.kernel.org/doc/html/latest/process/2.Process.html',
    license_spdx: 'GPL-2.0-only',
    title: 'How the Development Process Works — Linux Kernel Documentation',
    authors_or_org: 'Linux Kernel Community',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1008-doc-linux-kernel-process',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-debian-releases-index',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.debian.org/releases/index.en.html',
    license_spdx: 'LicenseRef-Debian-Web',
    title: 'Debian Releases',
    authors_or_org: 'The Debian Project',
    fallbackPublishedAt: '2025-08-09',
    slug: 'p1008-doc-debian-releases-index',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-ubuntu-release-cycle',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://ubuntu.com/about/release-cycle',
    license_spdx: 'LicenseRef-Canonical-Docs',
    title: 'Ubuntu Release Cycle',
    authors_or_org: 'Canonical Ltd.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1008-doc-ubuntu-release-cycle',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-aws-ec2-beta-2006',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://aws.amazon.com/blogs/aws/amazon_ec2_beta/',
    license_spdx: 'LicenseRef-AWS-Blog',
    title: 'Amazon EC2 Beta',
    authors_or_org: 'Jeff Barr / Amazon Web Services',
    fallbackPublishedAt: '2006-08-25',
    slug: 'p1008-doc-aws-ec2-beta-2006',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-chrome-6week-2010',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.chromium.org/2010/07/release-early-release-often.html',
    license_spdx: 'CC-BY-2.5',
    title: 'Release Early, Release Often (Chrome 6-Week Release Cycle)',
    authors_or_org: 'Anthony Laforge / Chromium Blog',
    fallbackPublishedAt: '2010-07-22',
    slug: 'p1008-doc-chrome-6week-2010',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-chrome-4week-2021',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.chromium.org/2021/03/speeding-up-release-cycle.html',
    license_spdx: 'CC-BY-2.5',
    title: 'Speeding Up Chrome’s Release Cycle (4-Week Cadence)',
    authors_or_org: 'Alex Mineer / Chromium Blog',
    fallbackPublishedAt: '2021-03-04',
    slug: 'p1008-doc-chrome-4week-2021',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-mozilla-rapid-2011',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.mozilla.org/en/mozilla/new-channels-for-firefox-rapid-releases/',
    license_spdx: 'CC-BY-SA-3.0',
    title: 'New Channels for Firefox Rapid Releases',
    authors_or_org: 'Mozilla Corporation',
    fallbackPublishedAt: '2011-04-13',
    slug: 'p1008-doc-mozilla-rapid-2011',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-mozilla-4week-2019',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://hacks.mozilla.org/2019/09/moving-firefox-to-a-faster-4-week-release-cycle/',
    license_spdx: 'CC-BY-SA-3.0',
    title: 'Moving Firefox to a Faster 4-Week Release Cycle',
    authors_or_org: 'Mozilla Hacks',
    fallbackPublishedAt: '2019-09-17',
    slug: 'p1008-doc-mozilla-4week-2019',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-mozilla-release-process',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://wiki.mozilla.org/Release_Management/Release_Process',
    license_spdx: 'CC-BY-SA-3.0',
    title: 'Mozilla Release Management — Release Process',
    authors_or_org: 'Mozilla Wiki',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1008-doc-mozilla-release-process',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-docker-0-1-0-2013',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://github.com/moby/moby/releases/tag/v0.1.0',
    license_spdx: 'Apache-2.0',
    title: 'Docker / Moby v0.1.0 Initial Public Release Tag (GitHub)',
    authors_or_org: 'Docker Inc. / Moby Project',
    fallbackPublishedAt: '2013-03-20',
    slug: 'p1008-doc-docker-0-1-0-2013',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-k8s-releases-cadence',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://kubernetes.io/releases/',
    license_spdx: 'CC-BY-4.0',
    title: 'Kubernetes Releases and Release Cadence',
    authors_or_org: 'Cloud Native Computing Foundation / Kubernetes',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1008-doc-k8s-releases-cadence',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-msft-waas-overview',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://learn.microsoft.com/en-us/windows/deployment/update/waas-overview',
    license_spdx: 'CC-BY-4.0',
    title: 'Overview of Windows as a Service',
    authors_or_org: 'Microsoft Learn',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1008-doc-msft-waas-overview',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-google-sre-releng',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://sre.google/sre-book/release-engineering/',
    license_spdx: 'CC-BY-NC-ND-4.0',
    title: 'Site Reliability Engineering — Chapter 8: Release Engineering',
    authors_or_org: 'Dinah McNutt / Google SRE',
    fallbackPublishedAt: '2016-03-23',
    slug: 'p1008-doc-google-sre-releng',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-github-actions-overview',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://docs.github.com/en/actions/about-github-actions/understanding-github-actions',
    license_spdx: 'CC-BY-4.0',
    title: 'Understanding GitHub Actions',
    authors_or_org: 'GitHub Docs',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1008-doc-github-actions-overview',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-dora-four-keys',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://dora.dev/guides/dora-metrics-four-keys/',
    license_spdx: 'CC-BY-4.0',
    title: 'DORA’s Software Delivery Metrics: The Four Keys',
    authors_or_org: 'Google Cloud / DORA',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1008-doc-dora-four-keys',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-dora-2024-report',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://dora.dev/research/2024/dora-report/',
    license_spdx: 'CC-BY-4.0',
    title: '2024 Accelerate State of DevOps Report',
    authors_or_org: 'Google Cloud / DORA',
    fallbackPublishedAt: '2024-10-23',
    slug: 'p1008-doc-dora-2024-report',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-dora-2025-report',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://dora.dev/research/2025/dora-report/',
    license_spdx: 'CC-BY-4.0',
    title: '2025 State of AI-Assisted Software Development Report',
    authors_or_org: 'Google Cloud / DORA',
    fallbackPublishedAt: '2025-09-23',
    slug: 'p1008-doc-dora-2025-report',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-dora-ai-hub',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://dora.dev/research/ai/',
    license_spdx: 'CC-BY-4.0',
    title: 'DORA Artificial Intelligence Research Overview',
    authors_or_org: 'Google Cloud / DORA',
    fallbackPublishedAt: '2025-09-23',
    slug: 'p1008-doc-dora-ai-hub',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-wb-gitclear-2024-churn',
    group: 'wayback',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20240601000000id_/https://www.gitclear.com/coding_on_copilot_data_shows_ais_downward_pressure_on_code_quality',
    license_spdx: 'LicenseRef-GitClear-Archive',
    title: 'Coding on Copilot: 2023 Data Suggests Downward Pressure on Code Quality (Wayback Snapshot)',
    authors_or_org: 'GitClear (via Internet Archive Wayback)',
    fallbackPublishedAt: '2024-01-25',
    slug: 'p1008-wb-gitclear-2024-churn',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-wb-gitclear-2025-clones',
    group: 'wayback',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20250301000000id_/https://www.gitclear.com/ai_assistant_code_quality_2025_research',
    license_spdx: 'LicenseRef-GitClear-Archive',
    title: 'AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones (Wayback Snapshot)',
    authors_or_org: 'GitClear (via Internet Archive Wayback)',
    fallbackPublishedAt: '2025-01-28',
    slug: 'p1008-wb-gitclear-2025-clones',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-willison-2025-vibe-coding',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://simonwillison.net/2025/Mar/19/vibe-coding/',
    license_spdx: 'LicenseRef-SimonWillison',
    title: 'Not All AI-Assisted Programming Is Vibe Coding (But Vibe Coding Rocks)',
    authors_or_org: 'Simon Willison',
    fallbackPublishedAt: '2025-03-19',
    slug: 'p1008-doc-willison-2025-vibe-coding',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-so-survey-2024-ai',
    group: 'primary_doc',
    source_kind: 'dataset',
    url: 'https://survey.stackoverflow.co/2024/ai',
    license_spdx: 'ODbL-1.0',
    title: '2024 Stack Overflow Developer Survey — AI',
    authors_or_org: 'Stack Overflow',
    fallbackPublishedAt: '2024-07-24',
    slug: 'p1008-doc-so-survey-2024-ai',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-so-survey-2025-ai',
    group: 'primary_doc',
    source_kind: 'dataset',
    url: 'https://survey.stackoverflow.co/2025/ai',
    license_spdx: 'ODbL-1.0',
    title: '2025 Stack Overflow Developer Survey — AI',
    authors_or_org: 'Stack Overflow',
    fallbackPublishedAt: '2025-07-29',
    slug: 'p1008-doc-so-survey-2025-ai',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-nist-ssdf-sp800-218',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://csrc.nist.gov/pubs/sp/800/218/final',
    license_spdx: 'Public-Domain',
    title: 'NIST SP 800-218: Secure Software Development Framework (SSDF) Version 1.1',
    authors_or_org: 'National Institute of Standards and Technology',
    fallbackPublishedAt: '2022-02-03',
    slug: 'p1008-doc-nist-ssdf-sp800-218',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-nist-ssdf-ai-218a',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://csrc.nist.gov/pubs/sp/800/218/a/final',
    license_spdx: 'Public-Domain',
    title: 'NIST SP 800-218A: Secure Software Development Practices for Generative AI and Dual-Use Foundation Models',
    authors_or_org: 'National Institute of Standards and Technology',
    fallbackPublishedAt: '2024-07-26',
    slug: 'p1008-doc-nist-ssdf-ai-218a',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-doc-fda-samd-ai-devices',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.fda.gov/medical-devices/software-medical-device-samd/artificial-intelligence-enabled-medical-devices',
    license_spdx: 'Public-Domain',
    title: 'Artificial Intelligence-Enabled Medical Devices (SaMD Lifecycle Regulation)',
    authors_or_org: 'U.S. Food and Drug Administration',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1008-doc-fda-samd-ai-devices',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER
  },
  {
    source_id: 'src-p1008-pdf-faa-ac20-115d-do178c',
    group: 'pdf',
    source_kind: 'policy_doc',
    url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_20-115D.pdf',
    license_spdx: 'Public-Domain',
    title: 'FAA Advisory Circular AC 20-115D: Airborne Software Development Assurance (DO-178C PDF)',
    authors_or_org: 'Federal Aviation Administration',
    fallbackPublishedAt: '2017-07-21',
    slug: 'p1008-pdf-faa-ac20-115d-do178c',
    extension: 'pdf',
    httpProviderId: HTTP_PROVIDER,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1008-mw-release-methodology-batch',
    group: 'mediawiki',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=timestamp|size&titles=Waterfall_model|Agile_software_development|Continuous_integration|Continuous_delivery|DevOps|Vibe_coding&format=json&formatversion=2',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia Release Methodology Batch (6 Full Non-Redirect Articles)',
    authors_or_org: 'Wikimedia Foundation / Wikipedia Contributors',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1008-mw-release-methodology-batch',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedTitles: P1008_MW_BATCH1_TITLES
  },
  {
    source_id: 'src-p1008-mw-version-history-batch',
    group: 'mediawiki',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=timestamp|size&titles=List_of_Microsoft_Windows_versions|Firefox_version_history|Linux_kernel_version_history|Google_Chrome|Adobe_Photoshop|NATO_Software_Engineering_Conferences&format=json&formatversion=2',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia Software Version History & NATO Batch (6 Full Non-Redirect Articles)',
    authors_or_org: 'Wikimedia Foundation / Wikipedia Contributors',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1008-mw-version-history-batch',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER,
    expectedTitles: P1008_MW_BATCH2_TITLES
  }
]

const toCohortOpenAlexSpec = (spec: ReleaseCycleSourceSpec): CohortSourceSpec => ({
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

const buildMetadataSource = (spec: ReleaseCycleSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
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

const buildHeadersForSpec = (spec: ReleaseCycleSourceSpec): Readonly<Record<string, string>> => {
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

const fetchReleaseCycleSourceStrict = async (ctx: SyncContext, spec: ReleaseCycleSourceSpec) => {
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: buildHeadersForSpec(spec),
      timeoutMs: spec.group === 'pdf' ? 45_000 : 35_000,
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
 * Builds zero-auth Adapter #78 (`software-release-cycles`, Ring 2C — Paper X, P10.08).
 * Emits 90 isolated HTTP 200 non-bare-root non-SPA `src-p1008-*` `metadata_only` sources:
 * 52 DOI-locked OpenAlex CC0-1.0 works, 2 primary PDFs, 2 Wayback id_ GitClear captures,
 * 2 MediaWiki API CC-BY-SA-4.0 batches (12 titles), and 32 primary engineering/regulatory docs.
 */
export const buildSoftwareReleaseCyclesAdapter = (): SyncAdapter => ({
  id: 'software-release-cycles',
  providerId: SOFTWARE_RELEASE_CYCLES_PROVIDER_ID,
  description:
    'Ring 2C P10.08 55-year software development, deployment & release-cycle compression: 90 verified src-p1008-* metadata_only sources (52 OpenAlex CC0, 2 PDFs, 2 Wayback id_ GitClear, 2 MediaWiki batches, 32 primary docs).',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let pdfCount = 0
    let waybackCount = 0
    let mediaWikiCount = 0
    let primaryDocCount = 0

    for (const spec of SOFTWARE_RELEASE_CYCLES_SOURCES) {
      const res = await fetchReleaseCycleSourceStrict(ctx, spec)
      switch (spec.group) {
        case 'openalex': {
          const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
          openAlexCiteSum += src.citation_count ?? 0
          sources.push(src)
          break
        }
        case 'pdf': {
          parsePdfHeaderProof(res.bytes, spec.minBytes ?? 50_000)
          pdfCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'wayback': {
          extractPrimaryDocProof(res.text(), spec.minBytes ?? 200)
          waybackCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'mediawiki': {
          if (!spec.expectedTitles) {
            throw new Error(`Missing expectedTitles for ${spec.source_id}`)
          }
          parseWikipediaBatchTitles(res.text(), spec.expectedTitles)
          mediaWikiCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'primary_doc': {
          extractPrimaryDocProof(res.text(), spec.minBytes ?? 200)
          primaryDocCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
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
        'praxis-and-faa-pdf-archives',
        'wayback-archive',
        'wikimedia-en-api',
        'engineering-and-regulatory-primary-docs'
      ],
      searchQueryExact: `software-release-cycles: ${sources.length} unique non-bare-root non-SPA src-p1008-* metadata_only sources (52 OpenAlex CC0 cites=${openAlexCiteSum}, ${pdfCount} PDFs, ${waybackCount} Wayback id_ GitClear, ${mediaWikiCount} MediaWiki batches [12 titles], ${primaryDocCount} primary docs; companyfacts reserved for P11.01; zero WAF/SPA bypass)`
    }
  }
})

export const softwareReleaseCyclesAdapter: SyncAdapter = buildSoftwareReleaseCyclesAdapter()
