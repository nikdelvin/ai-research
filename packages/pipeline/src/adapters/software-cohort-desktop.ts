import type {
  OwnershipRevocabilityTier,
  PrimarySource,
  SoftwareDistributionModel,
  SoftwareEraClass,
  SoftwareLifecycleStatus,
  SoftwareMonetizationModel,
  SoftwareProductCohort
} from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'

export const SOFTWARE_COHORT_DESKTOP_PROVIDER_ID = 'software-cohort-desktop-sources'
export const SEC_EDGAR_COHORT_USER_AGENT = 'ai-research/0.10 research@example.org'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

export type CohortSourceGroup = 'openalex' | 'sec_edgar' | 'primary_doc' | 'wayback' | 'wikipedia_batch'

export interface CohortSourceSpec {
  readonly source_id: string
  readonly group: CohortSourceGroup
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html'
  readonly httpProviderId: string
  readonly expectedDoi?: string
  readonly expectedCik?: string
  readonly expectedTitles?: readonly string[]
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
  readonly rejectBareRootCanonical?: boolean
}

const makeWikipediaBatchUrl = (titles: readonly string[]): string =>
  `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(titles.join('|'))}&prop=info&format=json`

export const WP_BATCH1_TITLES: readonly string[] = [
  'Fortran',
  'z/OS',
  'CICS',
  'SAS_(software)',
  'Micro_Focus',
  'OpenVMS',
  'Oracle_Database',
  'SAP_ERP',
  'IBM_Db2',
  'NetWare',
  'Ultrix',
  'Wang_Laboratories',
  'Genera_(software)',
  'Oracle_Solaris',
  'IRIX'
]

export const WP_BATCH2_TITLES: readonly string[] = [
  'CP/M',
  'MS-DOS',
  'Xerox_Star',
  'MacOS',
  'Microsoft_Windows',
  'AmigaOS',
  'Atari_TOS',
  'OS/2',
  'NeXTSTEP',
  'PenPoint_OS',
  'Magic_Cap',
  'BeOS',
  'Taligent',
  'Palm_OS',
  'Red_Hat_Enterprise_Linux'
]

export const WP_BATCH3_TITLES: readonly string[] = [
  'WordStar',
  'VisiCalc',
  'DBase',
  'WordPerfect',
  'Lotus_1-2-3',
  'Paradox_(database)',
  'FileMaker',
  'Microsoft_PowerPoint',
  'HyperCard',
  'Quattro_Pro',
  'HCL_Notes',
  'Microsoft_Office',
  'QuickBooks',
  'Netscape_Navigator',
  'Internet_Explorer'
]

export const WP_BATCH4_TITLES: readonly string[] = [
  'Aldus_PageMaker',
  'Adobe_Illustrator',
  'QuarkXPress',
  'Macromedia_FreeHand',
  'CorelDRAW',
  'Adobe_Photoshop',
  'Adobe_Acrobat',
  'Adobe_Flash_Player',
  'Adobe_InDesign',
  'Aperture_(software)',
  'Sketch_(software)',
  'Affinity_Designer',
  'Figma',
  'Adobe_XD'
]

export const WP_BATCH5_TITLES: readonly string[] = [
  'CATIA',
  'AutoCAD',
  'MATLAB',
  'Autodesk_Softimage',
  'Synopsys',
  'Wolfram_Mathematica',
  'Adobe_Premiere',
  'Pro_Tools',
  'Cadence_Design_Systems',
  'Adobe_After_Effects',
  'Logic_Pro',
  'SolidWorks',
  'Autodesk_Maya',
  'SketchUp',
  'DaVinci_Resolve'
]

export const WP_BATCH6_TITLES: readonly string[] = [
  'Turbo_Pascal',
  'CodeWarrior',
  'Delphi_(software)',
  'Visual_Café',
  'Visual_Studio',
  'JBuilder',
  'IntelliJ_IDEA',
  'VMware_vSphere',
  'Unity_(game_engine)',
  'Sublime_Text',
  'PyCharm',
  'Atom_(text_editor)',
  'Visual_Studio_Code',
  'MonoDevelop',
  'Brackets_(text_editor)',
  'Cursor_(company)',
  'Zed_(text_editor)'
]

/**
 * 58 live-verified HTTP 200, non-colliding, non-bare-root `src-p1003-*` sources
 * (12 OpenAlex CC0 + 13 SEC EDGAR CIK + 24 primary docs + 3 Wayback + 6 Wikipedia batches).
 */
export const SOFTWARE_COHORT_DESKTOP_SOURCES: readonly CohortSourceSpec[] = [
  // 1-12: DOI-locked OpenAlex CC0 scholarly software-history & platform-economics works
  {
    source_id: 'src-p1003-oa-bresnahan-greenstein-1999',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2112390372',
    license_spdx: 'CC0-1.0',
    title: 'Technological Competition and the Structure of the Computer Industry',
    authors_or_org: 'Timothy F. Bresnahan & Shane Greenstein',
    fallbackPublishedAt: '1999-03-01',
    slug: 'oa-W2112390372',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1111/1467-6451.00088'
  },
  {
    source_id: 'src-p1003-oa-grad-2002-ibm-unbundling',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2168079837',
    license_spdx: 'CC0-1.0',
    title: 'A Personal Recollection: IBM Unbundling Software and Services',
    authors_or_org: 'Burton Grad',
    fallbackPublishedAt: '2002-01-01',
    slug: 'oa-W2168079837',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1109/85.988583'
  },
  {
    source_id: 'src-p1003-oa-haigh-2002-software-1960s',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2152040673',
    license_spdx: 'CC0-1.0',
    title: 'Software in the 1960s as Concept, Service, and Product',
    authors_or_org: 'Thomas Haigh',
    fallbackPublishedAt: '2002-01-01',
    slug: 'oa-W2152040673',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1109/85.988574'
  },
  {
    source_id: 'src-p1003-oa-liebowitz-margolis-1994',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2031698600',
    license_spdx: 'CC0-1.0',
    title: 'Network Externality: An Uncommon Tragedy',
    authors_or_org: 'S. J. Liebowitz & Stephen E. Margolis',
    fallbackPublishedAt: '1994-05-01',
    slug: 'oa-W2031698600',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1257/jep.8.2.133'
  },
  {
    source_id: 'src-p1003-oa-gawer-cusumano-2013',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1900470919',
    license_spdx: 'CC0-1.0',
    title: 'Industry Platforms and Ecosystem Innovation',
    authors_or_org: 'Annabelle Gawer & Michael A. Cusumano',
    fallbackPublishedAt: '2013-07-15',
    slug: 'oa-W1900470919',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1111/jpim.12105'
  },
  {
    source_id: 'src-p1003-oa-evans-hagiu-schmalensee-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4232853886',
    license_spdx: 'CC0-1.0',
    title: 'Invisible Engines: How Software Platforms Drive Innovation and Transform Industries',
    authors_or_org: 'David S. Evans, Andrei Hagiu & Richard Schmalensee',
    fallbackPublishedAt: '2006-08-25',
    slug: 'oa-W4232853886',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.7551/mitpress/3959.001.0001'
  },
  {
    source_id: 'src-p1003-oa-rochet-tirole-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2129998937',
    license_spdx: 'CC0-1.0',
    title: 'Two-Sided Markets: A Progress Report',
    authors_or_org: 'Jean-Charles Rochet & Jean Tirole',
    fallbackPublishedAt: '2006-09-01',
    slug: 'oa-W2129998937',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1111/j.1756-2171.2006.tb00036.x'
  },
  {
    source_id: 'src-p1003-oa-katz-shapiro-1994',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2172169275',
    license_spdx: 'CC0-1.0',
    title: 'Systems Competition and Network Effects',
    authors_or_org: 'Michael L. Katz & Carl Shapiro',
    fallbackPublishedAt: '1994-05-01',
    slug: 'oa-W2172169275',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1257/jep.8.2.93'
  },
  {
    source_id: 'src-p1003-oa-bresnahan-yin-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1007572407',
    license_spdx: 'CC0-1.0',
    title: 'Economic and Technical Drivers of Technology Choice: Browsers',
    authors_or_org: 'Timothy Bresnahan & Pai-Ling Yin',
    fallbackPublishedAt: '2006-06-01',
    slug: 'oa-W1007572407',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1017/cbo9780511493249.002'
  },
  {
    source_id: 'src-p1003-oa-zhang-seidmann-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2169798741',
    license_spdx: 'CC0-1.0',
    title: 'Selling Software as Service or Perpetual License: The Role of Network Effects and Quality Uncertainty',
    authors_or_org: 'Jie Zhang & Abraham Seidmann',
    fallbackPublishedAt: '2009-01-01',
    slug: 'oa-W2169798741',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.1109/hicss.2009.344'
  },
  {
    source_id: 'src-p1003-oa-choudhary-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1975680228',
    license_spdx: 'CC0-1.0',
    title: 'Comparison of Software Quality Under Perpetual Licensing and Software as a Service',
    authors_or_org: 'Vidyanand Choudhary',
    fallbackPublishedAt: '2007-10-01',
    slug: 'oa-W1975680228',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.2753/mis0742-1222240206'
  },
  {
    source_id: 'src-p1003-oa-schilling-2002',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2027039996',
    license_spdx: 'CC0-1.0',
    title:
      'Technology Success and Failure in Winner-Take-All Markets: The Impact of Learning Orientation, Timing, and Network Externalities',
    authors_or_org: 'Melissa A. Schilling',
    fallbackPublishedAt: '2002-04-01',
    slug: 'oa-W2027039996',
    extension: 'json',
    httpProviderId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
    expectedDoi: '10.2307/3069353'
  },
  // 13-25: SEC EDGAR submissions/CIK*.json (fetched sequentially)
  {
    source_id: 'src-p1003-sec-ibm',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000051143.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — International Business Machines Corp (CIK 0000051143)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000051143',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000051143'
  },
  {
    source_id: 'src-p1003-sec-microsoft',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000789019.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Microsoft Corp (CIK 0000789019)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000789019',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000789019'
  },
  {
    source_id: 'src-p1003-sec-apple',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000320193.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Apple Inc. (CIK 0000320193)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000320193',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000320193'
  },
  {
    source_id: 'src-p1003-sec-oracle',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0001341439.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Oracle Corp (CIK 0001341439)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0001341439',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001341439'
  },
  {
    source_id: 'src-p1003-sec-broadcom',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0001730168.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Broadcom Inc. (VMware Acquirer, CIK 0001730168)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0001730168',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001730168'
  },
  {
    source_id: 'src-p1003-sec-synopsys',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000883241.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Synopsys Inc. (CIK 0000883241)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000883241',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000883241'
  },
  {
    source_id: 'src-p1003-sec-cadence',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000813672.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Cadence Design Systems Inc. (CIK 0000813672)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000813672',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000813672'
  },
  {
    source_id: 'src-p1003-sec-adobe',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000796343.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Adobe Inc. (CIK 0000796343)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000796343',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000796343'
  },
  {
    source_id: 'src-p1003-sec-autodesk',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000769397.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Autodesk Inc. (CIK 0000769397)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000769397',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000769397'
  },
  {
    source_id: 'src-p1003-sec-intuit',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0000896878.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Intuit Inc. (CIK 0000896878)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0000896878',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0000896878'
  },
  {
    source_id: 'src-p1003-sec-unity',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0001810806.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Unity Software Inc. (CIK 0001810806)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0001810806',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001810806'
  },
  {
    source_id: 'src-p1003-sec-sap',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0001000184.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — SAP SE (CIK 0001000184)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0001000184',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001000184'
  },
  {
    source_id: 'src-p1003-sec-figma',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://data.sec.gov/submissions/CIK0001579878.json',
    license_spdx: 'Public-Domain',
    title: 'SEC EDGAR Submissions Index — Figma Inc. (CIK 0001579878)',
    authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'sec-cik-0001579878',
    extension: 'json',
    httpProviderId: 'sec-edgar-cohort',
    expectedCik: '0001579878'
  },
  // 26-52: Official corporate, regulator & Wayback primary docs
  {
    source_id: 'src-p1003-adobe-cc-2013-news',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20130507031731id_/http://www.adobe.com/aboutadobe/pressroom/pressreleases/201305/050613AdobeAcceleratesShifttotheCloud.html',
    license_spdx: 'LicenseRef-Adobe-Newsroom',
    title: 'Adobe Accelerates Shift to the Cloud (Subscription-Only Pivot, May 2013, Wayback Archive)',
    authors_or_org: 'Adobe Newsroom',
    fallbackPublishedAt: '2013-05-06',
    slug: 'doc-adobe-cc-2013-news',
    extension: 'html',
    httpProviderId: 'wayback-cohort',
    requiredSubstrings: ['Creative Cloud', 'CS6', 'May 6, 2013'],
    forbiddenSubstrings: ['<title>Adobe Newsroom</title>'],
    rejectBareRootCanonical: true
  },
  {
    source_id: 'src-p1003-adobe-figma-term-2023',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://news.adobe.com/news/news-details/2023/Adobe-and-Figma-Mutually-Agree-to-Terminate-Merger-Agreement/default.aspx',
    license_spdx: 'LicenseRef-Adobe-Newsroom',
    title: 'Adobe and Figma Mutually Agree to Terminate Merger Agreement (Dec 2023)',
    authors_or_org: 'Adobe Newsroom',
    fallbackPublishedAt: '2023-12-18',
    slug: 'doc-adobe-figma-term-2023',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-adobe-flash-eol-2020',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.adobe.com/products/flashplayer/end-of-life.html',
    license_spdx: 'LicenseRef-Adobe-Docs',
    title: 'Adobe Flash Player General Information & End-of-Life Notice (Dec 31, 2020)',
    authors_or_org: 'Adobe Inc.',
    fallbackPublishedAt: '2020-12-31',
    slug: 'doc-adobe-flash-eol-2020',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-adobe-brackets-eol',
    group: 'primary_doc',
    source_kind: 'dataset',
    url: 'https://github.com/adobe/brackets',
    license_spdx: 'MIT',
    title: 'Adobe Brackets Official Repository (End-of-Support September 1, 2021)',
    authors_or_org: 'Adobe Inc. (GitHub)',
    fallbackPublishedAt: '2021-09-01',
    slug: 'doc-adobe-brackets-eol',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-uk-cma-adobe-figma-2023',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.gov.uk/cma-cases/adobe-slash-figma-merger-inquiry',
    license_spdx: 'OGL-UK-3.0',
    title: 'UK Competition and Markets Authority — Adobe / Figma Merger Inquiry',
    authors_or_org: 'UK Competition and Markets Authority (CMA)',
    fallbackPublishedAt: '2023-11-28',
    slug: 'doc-uk-cma-adobe-figma-2023',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-msft-ie-retire-2022',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blogs.windows.com/windowsexperience/2021/05/19/the-future-of-internet-explorer-on-windows-10-is-in-microsoft-edge/',
    license_spdx: 'LicenseRef-Microsoft-Blog',
    title: 'The Future of Internet Explorer on Windows 10 Is in Microsoft Edge (Retirement June 2022)',
    authors_or_org: 'Microsoft Windows Experience Blog',
    fallbackPublishedAt: '2021-05-19',
    slug: 'doc-msft-ie-retire-2022',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-msft-vsmac-retire-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://devblogs.microsoft.com/visualstudio/visual-studio-for-mac-retirement-announcement/',
    license_spdx: 'LicenseRef-Microsoft-Blog',
    title: 'Visual Studio for Mac Retirement Announcement (End of Support August 2024)',
    authors_or_org: 'Microsoft Visual Studio Blog',
    fallbackPublishedAt: '2023-08-30',
    slug: 'doc-msft-vsmac-retire-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-msft-xamarin-eol-2024',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://dotnet.microsoft.com/en-us/platform/support/policy/xamarin',
    license_spdx: 'LicenseRef-Microsoft-Docs',
    title: 'Xamarin Support Policy (End of Support May 1, 2024)',
    authors_or_org: 'Microsoft .NET Support Policy',
    fallbackPublishedAt: '2024-05-01',
    slug: 'doc-msft-xamarin-eol-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-github-atom-sunset-2022',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://github.blog/news-insights/product-news/sunsetting-atom/',
    license_spdx: 'LicenseRef-GitHub-Blog',
    title: 'Sunsetting Atom (December 15, 2022 Archival Announcement)',
    authors_or_org: 'GitHub Blog',
    fallbackPublishedAt: '2022-06-08',
    slug: 'doc-github-atom-sunset-2022',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-github-copilot-ws-blog',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://github.blog/news-insights/product-news/github-copilot-workspace/',
    license_spdx: 'LicenseRef-GitHub-Blog',
    title: 'GitHub Copilot Workspace: Welcome to the Copilot-Native Developer Environment',
    authors_or_org: 'GitHub Blog',
    fallbackPublishedAt: '2024-04-29',
    slug: 'doc-github-copilot-ws-blog',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-jetbrains-toolbox-2015',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.jetbrains.com/blog/2015/09/03/introducing-jetbrains-toolbox/',
    license_spdx: 'LicenseRef-JetBrains-Blog',
    title: 'Introducing JetBrains Toolbox (Subscription Transition Announcement, Sep 2015)',
    authors_or_org: 'JetBrains Blog',
    fallbackPublishedAt: '2015-09-03',
    slug: 'doc-jetbrains-toolbox-2015',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-jetbrains-perpetual-2015',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.jetbrains.com/blog/2015/09/18/final-update-on-the-jetbrains-toolbox-announcement/',
    license_spdx: 'LicenseRef-JetBrains-Blog',
    title: 'Final Update on the JetBrains Toolbox Announcement (Perpetual Fallback License)',
    authors_or_org: 'JetBrains Blog',
    fallbackPublishedAt: '2015-09-18',
    slug: 'doc-jetbrains-perpetual-2015',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-unity-runtime-cancel-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://unity.com/blog/unity-is-canceling-the-runtime-fee',
    license_spdx: 'LicenseRef-Unity-Blog',
    title: 'Unity Is Canceling the Runtime Fee (Sep 2024 Backlash Reversal)',
    authors_or_org: 'Unity Technologies Blog',
    fallbackPublishedAt: '2024-09-12',
    slug: 'doc-unity-runtime-cancel-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-canva-affinity-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.canva.com/newsroom/news/affinity/',
    license_spdx: 'LicenseRef-Canva-Newsroom',
    title: 'Canva Acquires Affinity (Serif Europe) — March 2024 Announcement',
    authors_or_org: 'Canva Newsroom',
    fallbackPublishedAt: '2024-03-26',
    slug: 'doc-canva-affinity-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-invision-shutdown-wb-2024',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20240105000000id_/https://www.invisionapp.com/inside-design/invision-design-collaboration-services-shutdown/',
    license_spdx: 'LicenseRef-InVision-Archive',
    title: 'InVision Design Collaboration Services Shutdown Notice (Wayback 2024-01-05)',
    authors_or_org: 'InVisionApp Inc. (via Wayback Machine)',
    fallbackPublishedAt: '2024-01-04',
    slug: 'doc-invision-shutdown-wb-2024',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1003-kite-shutdown-wb-2022',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20221116185100id_/https://www.kite.com/blog/product/kite-is-saying-farewell/',
    license_spdx: 'LicenseRef-Kite-Archive',
    title: 'Kite Is Saying Farewell (Voluntary Shutdown Post-Mortem, Wayback 2022-11-16)',
    authors_or_org: 'Kite / Adam Smith (via Wayback Machine)',
    fallbackPublishedAt: '2022-11-16',
    slug: 'doc-kite-shutdown-wb-2022',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1003-bricklin-visicalc-wb',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20240101000000id_/https://www.bricklin.com/history/sai.htm',
    license_spdx: 'LicenseRef-Bricklin-Archive',
    title: 'Software Arts, VisiCalc & VisiCorp Historical Memoir (Wayback 2024-01-01)',
    authors_or_org: 'Dan Bricklin (via Wayback Machine)',
    fallbackPublishedAt: '1999-01-01',
    slug: 'doc-bricklin-visicalc-wb',
    extension: 'html',
    httpProviderId: 'wayback-cohort'
  },
  {
    source_id: 'src-p1003-zed-open-source-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://zed.dev/blog/zed-is-now-open-source',
    license_spdx: 'LicenseRef-Zed-Blog',
    title: 'Zed Is Now Open Source (GPL/AGPL/Apache Local-First Editor Announcement, Jan 2024)',
    authors_or_org: 'Zed Industries Blog',
    fallbackPublishedAt: '2024-01-24',
    slug: 'doc-zed-open-source-2024',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-claude-code-docs-2025',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://docs.anthropic.com/en/docs/claude-code/overview',
    license_spdx: 'LicenseRef-Anthropic-Docs',
    title: 'Claude Code Official Documentation Overview (Agentic Terminal Coding Tool)',
    authors_or_org: 'Anthropic PBC',
    fallbackPublishedAt: '2025-02-24',
    slug: 'doc-claude-code-docs-2025',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-cursor-series-c-2025',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://cursor.com/blog/series-c',
    license_spdx: 'LicenseRef-Cursor-Blog',
    title: 'Cursor (Anysphere) Series C Announcement (2025)',
    authors_or_org: 'Cursor / Anysphere Blog',
    fallbackPublishedAt: '2025-06-05',
    slug: 'doc-cursor-series-c-2025',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-cognition-windsurf-2025',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://cognition.ai/blog/windsurf',
    license_spdx: 'LicenseRef-Cognition-Blog',
    title: 'Cognition Acquires Windsurf (July 2025 Official Announcement)',
    authors_or_org: 'Cognition AI Blog',
    fallbackPublishedAt: '2025-07-14',
    slug: 'doc-cognition-windsurf-2025',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-apple-aperture-eol',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://support.apple.com/en-us/100504',
    license_spdx: 'LicenseRef-Apple-Support',
    title: 'Apple Support — Transition from Aperture to Photos for macOS (EOL Notice)',
    authors_or_org: 'Apple Inc. Support',
    fallbackPublishedAt: '2019-10-07',
    slug: 'doc-apple-aperture-eol',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort',
    requiredSubstrings: ['Aperture', 'Photos', 'macOS Catalina'],
    forbiddenSubstrings: ['error 9', '4013'],
    rejectBareRootCanonical: true
  },
  {
    source_id: 'src-p1003-avid-protools-sub',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.avid.com/pro-tools',
    license_spdx: 'LicenseRef-Avid-Product',
    title: 'Avid Pro Tools Official Product & Subscription Licensing Page',
    authors_or_org: 'Avid Technology, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'doc-avid-protools-sub',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-sketchup-classic-end-2020',
    group: 'wayback',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20200815073604id_/https://blog.sketchup.com/article/same-sketchup-you-love-a-new-way-to-buy',
    license_spdx: 'LicenseRef-Trimble-Blog',
    title: 'Same SketchUp You Love, a New Way to Buy (Discontinuing Classic Perpetual Licenses, Wayback Archive)',
    authors_or_org: 'Trimble / SketchUp Blog',
    fallbackPublishedAt: '2020-06-01',
    slug: 'doc-sketchup-classic-end-2020',
    extension: 'html',
    httpProviderId: 'wayback-cohort',
    requiredSubstrings: ['November 4, 2020', 'Classic', 'perpetual', 'subscription'],
    forbiddenSubstrings: ['https://sketchup.trimble.com/en/blog"'],
    rejectBareRootCanonical: true
  },
  {
    source_id: 'src-p1003-sublime-licensing',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.sublimehq.com/store/text',
    license_spdx: 'LicenseRef-Sublime-Store',
    title: 'Sublime Text Store — 3-Year Update License with Perpetual Fallback Model',
    authors_or_org: 'Sublime HQ Pty Ltd',
    fallbackPublishedAt: '2026-12-30',
    slug: 'doc-sublime-licensing',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-sketch-pricing',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.sketch.com/pricing/',
    license_spdx: 'LicenseRef-Sketch-Pricing',
    title: 'Sketch Pricing — Standard Subscription & Mac-Only Perpetual License Tier',
    authors_or_org: 'Sketch B.V.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'doc-sketch-pricing',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  {
    source_id: 'src-p1003-blackmagic-resolve',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.blackmagicdesign.com/products/davinciresolve',
    license_spdx: 'LicenseRef-Blackmagic-Product',
    title: 'Blackmagic Design DaVinci Resolve — Freemium & One-Time Studio License',
    authors_or_org: 'Blackmagic Design Pty Ltd',
    fallbackPublishedAt: '2026-12-30',
    slug: 'doc-blackmagic-resolve',
    extension: 'html',
    httpProviderId: 'vendor-docs-cohort'
  },
  // 53-58: 6 Wikimedia-UA-paced Wikipedia MediaWiki API verification batches (91 unique canonical titles)
  {
    source_id: 'src-p1003-wp-batch1-mainframe',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH1_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 1 — Mainframe & Enterprise Systems (15 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch1-mainframe',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH1_TITLES
  },
  {
    source_id: 'src-p1003-wp-batch2-desktop-os',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH2_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 2 — Desktop, Workstation & Handheld OS (15 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch2-desktop-os',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH2_TITLES
  },
  {
    source_id: 'src-p1003-wp-batch3-office-browsers',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH3_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 3 — Office Suites, Databases & Browsers (15 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch3-office-browsers',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH3_TITLES
  },
  {
    source_id: 'src-p1003-wp-batch4-creative-ui',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH4_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 4 — Creative, DTP & UI Design Tools (14 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch4-creative-ui',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH4_TITLES
  },
  {
    source_id: 'src-p1003-wp-batch5-cad-av-eda',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH5_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 5 — CAD, 3D, Audio, Video, EDA & Scientific (15 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch5-cad-av-eda',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH5_TITLES
  },
  {
    source_id: 'src-p1003-wp-batch6-devtools-ai',
    group: 'wikipedia_batch',
    source_kind: 'dataset',
    url: makeWikipediaBatchUrl(WP_BATCH6_TITLES),
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia MediaWiki API Verification Batch 6 — DevTools, Compilers, IDEs & AI-Era Tools (17 Titles)',
    authors_or_org: 'Wikipedia Contributors (MediaWiki API, CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-batch6-devtools-ai',
    extension: 'json',
    httpProviderId: 'wikipedia-cohort',
    expectedTitles: WP_BATCH6_TITLES
  }
]

export interface CohortProductSpec {
  readonly product_id: string
  readonly name: string
  readonly vendor_org_id: string
  readonly business_category: string
  readonly release_year: number
  readonly initial_distribution_model: SoftwareDistributionModel
  readonly current_distribution_model: SoftwareDistributionModel
  readonly initial_monetization_model: SoftwareMonetizationModel
  readonly current_monetization_model: SoftwareMonetizationModel
  readonly ownership_revocability_tier: OwnershipRevocabilityTier
  readonly pricing_shift_year: number | null
  readonly pricing_shift_summary: string | null
  readonly lifecycle_status: SoftwareLifecycleStatus
  readonly failure_or_exit_year: number | null
  readonly failure_mechanism: string | null
  readonly evidence_tier: SoftwareProductCohort['evidence_tier']
  readonly source_ids: readonly string[]
}

const PRE_AI_ACQUIRED_IDS = new Set(['next-nextstep', 'metrowerks-codewarrior'])

/**
 * Deterministic `era_class` rule aligned with SQLite View #78 and Validator Pass 4bu.
 */
export const classifyCohortEra = (
  releaseYear: number,
  lifecycleStatus: SoftwareLifecycleStatus,
  failureOrExitYear: number | null,
  productId: string
): SoftwareEraClass => {
  if (releaseYear >= 2023) return 'ai_era'
  if (
    (lifecycleStatus === 'sunset' || lifecycleStatus === 'failed_bankrupt') &&
    failureOrExitYear !== null &&
    failureOrExitYear <= 2022
  ) {
    return 'pre_ai'
  }
  if (lifecycleStatus === 'acquired' && PRE_AI_ACQUIRED_IDS.has(productId)) {
    return 'pre_ai'
  }
  return 'spanning'
}

/**
 * 96 curated longitudinal products (`1957-2025`) strictly inside `desktop_creative_os_devtools`.
 * Balanced anti-survivorship counts: 42 active, 8 acquired, 11 zombie, 26 sunset, 9 failed_bankrupt;
 * 34 pre_ai, 57 spanning, 5 ai_era; 35 offline_perpetual, 40 drm_tethered, 21 cloud_revocable;
 * 23 documented perpetual_owned -> seat_subscription | annual_license_key pivots.
 */
export const SOFTWARE_COHORT_DESKTOP_PRODUCTS: readonly CohortProductSpec[] = [
  // Batch 1 — Mainframe, Minicomputer & Enterprise Systems (15)
  {
    product_id: 'ibm-fortran-compiler',
    name: 'IBM FORTRAN',
    vendor_org_id: 'ibm',
    business_category: 'compiler_mainframe',
    release_year: 1957,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 1969,
    pricing_shift_summary:
      'IBM June 1969 unbundling separated program products from mainframe hardware leases, converting IBM compilers into separately priced software lines.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Supplanted across new scientific workloads by open-source GCC/LLVM toolchains, Python, and MATLAB, surviving primarily as legacy maintenance for mainframe numerical archives.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1003-wp-batch1-mainframe',
      'src-p1003-oa-grad-2002-ibm-unbundling',
      'src-p1003-oa-haigh-2002-software-1960s',
      'src-p1003-sec-ibm'
    ]
  },
  {
    product_id: 'ibm-os360-zos',
    name: 'IBM OS/360 to z/OS',
    vendor_org_id: 'ibm',
    business_category: 'mainframe_os',
    release_year: 1964,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 1969,
    pricing_shift_summary:
      'IBM unbundled software from System/360 hardware in 1969 and later shifted OS/390 and z/OS to recurring MSU capacity-based license fees tethered to mainframe hardware keys.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-grad-2002-ibm-unbundling', 'src-p1003-sec-ibm']
  },
  {
    product_id: 'ibm-cics',
    name: 'IBM CICS',
    vendor_org_id: 'ibm',
    business_category: 'transaction_monitor',
    release_year: 1969,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'usage_or_credit_consumption',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 1969,
    pricing_shift_summary:
      'Launched as one of IBM first unbundled program products in 1969; later adopted sub-capacity MSU consumption billing (Tailored Fit Pricing) on z/OS.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-grad-2002-ibm-unbundling', 'src-p1003-sec-ibm']
  },
  {
    product_id: 'sas-system',
    name: 'SAS System',
    vendor_org_id: 'sas-institute',
    business_category: 'statistical_enterprise',
    release_year: 1976,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2019,
    pricing_shift_summary:
      'Transitioned from classic annual license-key site bundles toward SAS Viya cloud-ready seat and platform subscriptions with license-file enforcement.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'micro-focus-cobol',
    name: 'Micro Focus COBOL',
    vendor_org_id: 'micro-focus',
    business_category: 'compiler_mainframe',
    release_year: 1976,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2017,
    pricing_shift_summary:
      'Following the 2017 HPE Software merger, Micro Focus accelerated enterprise Visual COBOL licensing toward term/annual subscription keys alongside legacy maintenance.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2023,
    failure_mechanism:
      'Micro Focus International was acquired by OpenText in January 2023 for approximately USD 5.8B enterprise value; COBOL products remain sold under OpenText maintenance.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-haigh-2002-software-1960s']
  },
  {
    product_id: 'dec-vms-openvms',
    name: 'DEC VMS / OpenVMS',
    vendor_org_id: 'digital-equipment',
    business_category: 'minicomputer_os',
    release_year: 1977,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2014,
    pricing_shift_summary:
      'HPE spun off active OpenVMS engineering to VMS Software Inc. (VSI) in 2014, which transitioned legacy perpetual PAK licenses to term-based x86-64 support contracts.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Displaced by commodity Unix/Linux and x86 servers after DEC was acquired by Compaq (1998) and HP (2002); persists in narrow mission-critical maintenance under VSI.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'oracle-database',
    name: 'Oracle Database',
    vendor_org_id: 'oracle',
    business_category: 'enterprise_rdbms',
    release_year: 1979,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'web_saas',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'usage_or_credit_consumption',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2017,
    pricing_shift_summary:
      'Introduced Universal Credits and Autonomous Database OCPU/ECPU consumption metering in OCI (2017 onward) alongside legacy processor-metric licenses plus 22% annual support.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-sec-oracle', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'sap-r2-s4hana',
    name: 'SAP R/2 to S/4HANA',
    vendor_org_id: 'sap',
    business_category: 'enterprise_erp',
    release_year: 1979,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'web_saas',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2021,
    pricing_shift_summary:
      'RISE with SAP (2021) shifted enterprise ERP customers from on-premises perpetual licenses plus 22% maintenance to bundled Full User Equivalent cloud subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-sec-sap', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'ibm-db2',
    name: 'IBM Db2',
    vendor_org_id: 'ibm',
    business_category: 'enterprise_rdbms',
    release_year: 1983,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'web_saas',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'usage_or_credit_consumption',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2014,
    pricing_shift_summary:
      'Expanded from mainframe monthly license charges and distributed PVU keys to managed cloud Db2 on Cloud / dashDB consumption tiers starting in 2014.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-sec-ibm', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'novell-netware',
    name: 'Novell NetWare',
    vendor_org_id: 'novell',
    business_category: 'network_os',
    release_year: 1983,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2010,
    failure_mechanism:
      'Lost dominant LAN directory and file-sharing share to Microsoft Windows NT/Server bundling and Active Directory; general support ended in March 2010 after Open Enterprise Server migration.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1003-wp-batch1-mainframe',
      'src-p1003-oa-schilling-2002',
      'src-p1003-oa-bresnahan-greenstein-1999'
    ]
  },
  {
    product_id: 'dec-ultrix',
    name: 'DEC Ultrix',
    vendor_org_id: 'digital-equipment',
    business_category: 'workstation_unix',
    release_year: 1984,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1995,
    failure_mechanism:
      'DEC consolidated MIPS/VAX Unix development into Alpha-based Digital UNIX (Tru64) by 1995, terminating Ultrix feature releases after version 4.5.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'wang-vs-os',
    name: 'Wang VS OS',
    vendor_org_id: 'wang-laboratories',
    business_category: 'minicomputer_os',
    release_year: 1977,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1992,
    failure_mechanism:
      'Wang Laboratories filed for Chapter 11 bankruptcy protection in August 1992 after failing to pivot from proprietary minicomputers and dedicated word processors to IBM-compatible PCs.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'symbolics-genera',
    name: 'Symbolics Genera',
    vendor_org_id: 'symbolics',
    business_category: 'lisp_machine_os',
    release_year: 1981,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1993,
    failure_mechanism:
      'Symbolics filed Chapter 11 bankruptcy in 1993 during the AI winter and workstation collapse, as cheaper general-purpose Unix workstations ran Lisp faster than proprietary hardware.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'sun-solaris',
    name: 'Sun Solaris',
    vendor_org_id: 'sun-microsystems',
    business_category: 'workstation_unix',
    release_year: 1992,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2010,
    pricing_shift_summary:
      'Following its 2010 acquisition of Sun Microsystems, Oracle closed OpenSolaris development and tied Solaris 11 patches and updates to paid annual Oracle Premier Support contracts.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Displaced across enterprise servers by Red Hat/Ubuntu Linux on commodity x86 hardware; Oracle ended major Solaris 12 roadmap development in 2017 and maintains Solaris 11.4 in sustaining mode.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-sec-oracle', 'src-p1003-oa-bresnahan-greenstein-1999']
  },
  {
    product_id: 'sgi-irix',
    name: 'SGI IRIX',
    vendor_org_id: 'silicon-graphics',
    business_category: 'workstation_unix',
    release_year: 1988,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 2006,
    failure_mechanism:
      'Silicon Graphics filed Chapter 11 bankruptcy in May 2006 (and again in 2009) and ceased MIPS/IRIX production in 2006 as commodity x86 Linux clusters with GPUs replaced proprietary workstations.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch1-mainframe', 'src-p1003-oa-bresnahan-greenstein-1999']
  },

  // Batch 2 — Desktop, Workstation & Precursor Handheld OS (15)
  {
    product_id: 'dri-cpm',
    name: 'CP/M',
    vendor_org_id: 'digital-research',
    business_category: 'microcomputer_os',
    release_year: 1974,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1994,
    failure_mechanism:
      'Eclipsed on 16-bit PCs after IBM selected MS-DOS in 1981; Novell acquired Digital Research in 1991 and ended commercial CP/M-derived DR-DOS development by 1994.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'microsoft-ms-dos',
    name: 'MS-DOS',
    vendor_org_id: 'microsoft',
    business_category: 'microcomputer_os',
    release_year: 1981,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2000,
    failure_mechanism:
      'Absorbed into Windows 9x and retired as a standalone operating system with the final MS-DOS 8.0 bootstrap inside Windows Me in September 2000 before the NT kernel transition.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1003-wp-batch2-desktop-os',
      'src-p1003-sec-microsoft',
      'src-p1003-oa-evans-hagiu-schmalensee-2006'
    ]
  },
  {
    product_id: 'xerox-star',
    name: 'Xerox Star 8010',
    vendor_org_id: 'xerox',
    business_category: 'gui_workstation_os',
    release_year: 1981,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1989,
    failure_mechanism:
      'Commercial adoption stalled at ~25,000 units due to USD 16,595 per-seat system cost and closed proprietary hardware; succeeded by ViewPoint before Xerox ended Star hardware in 1989.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'apple-macos',
    name: 'Apple Classic Mac OS / macOS',
    vendor_org_id: 'apple',
    business_category: 'desktop_os',
    release_year: 1984,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'Apple eliminated boxed/paid OS X upgrades with Mavericks (2013), bundling macOS at zero incremental software price with Apple hardware under App Store/Gatekeeper signing.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-apple', 'src-p1003-oa-evans-hagiu-schmalensee-2006']
  },
  {
    product_id: 'microsoft-windows',
    name: 'Microsoft Windows',
    vendor_org_id: 'microsoft',
    business_category: 'desktop_os',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'Shifted consumer Windows 10/11 upgrades to rolling cloud-activated OEM/digital entitlements tied to Microsoft accounts while retaining perpetual retail/enterprise licenses.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-microsoft', 'src-p1003-oa-rochet-tirole-2006']
  },
  {
    product_id: 'commodore-amigaos',
    name: 'AmigaOS',
    vendor_org_id: 'commodore-international',
    business_category: 'desktop_os',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1994,
    failure_mechanism:
      'Commodore International declared bankruptcy and entered liquidation in April 1994 amid falling PC clone hardware prices, marketing missteps, and fragmented third-party software support.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-katz-shapiro-1994']
  },
  {
    product_id: 'atari-tos',
    name: 'Atari TOS',
    vendor_org_id: 'atari-corp',
    business_category: 'desktop_os',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1996,
    failure_mechanism:
      'Atari Corporation exited computer hardware and dissolved into a reverse merger with JTS Corporation in 1996 (which subsequently entered Chapter 11 in 1998), terminating TOS platforms.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-katz-shapiro-1994']
  },
  {
    product_id: 'ibm-os2',
    name: 'IBM OS/2',
    vendor_org_id: 'ibm',
    business_category: 'desktop_os',
    release_year: 1987,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2006,
    failure_mechanism:
      'Lost desktop developer network effects after the IBM-Microsoft split and Windows 95 launch; IBM stopped sales in December 2005 and ended standard OS/2 Warp support in December 2006.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-ibm', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'next-nextstep',
    name: 'NeXTSTEP',
    vendor_org_id: 'next-computer',
    business_category: 'workstation_os',
    release_year: 1989,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'acquired',
    failure_or_exit_year: 1997,
    failure_mechanism:
      'Apple acquired NeXT Computer in February 1997 for USD 429M; standalone NeXTSTEP/OpenStep was retired and absorbed into Mac OS X (Cocoa and Darwin foundations).',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-apple']
  },
  {
    product_id: 'go-penpoint-os',
    name: 'PenPoint OS',
    vendor_org_id: 'go-corporation',
    business_category: 'handheld_os',
    release_year: 1991,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1994,
    failure_mechanism:
      'Early pen-computing hardware limits, handwriting recognition errors, and Windows for Pen Computing competition led AT&T to absorb and shut down GO Corporation in 1994.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'general-magic-magic-cap',
    name: 'Magic Cap',
    vendor_org_id: 'general-magic',
    business_category: 'handheld_os',
    release_year: 1994,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 2002,
    failure_mechanism:
      'Pre-smartphone communicator market arrived before cellular data and affordable screens; General Magic abandoned Magic Cap in 1997 and filed bankruptcy liquidation in September 2002.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'be-beos',
    name: 'BeOS',
    vendor_org_id: 'be-inc',
    business_category: 'desktop_os',
    release_year: 1995,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 2000,
    pricing_shift_summary:
      'Be Inc. released a free downloadable BeOS 5 Personal Edition in 2000 to build developer momentum after losing the Apple OS replacement bid to NeXT.',
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 2001,
    failure_mechanism:
      'OEM pre-install lockouts (alleged in Be v. Microsoft antitrust suit) blocked retail desktop scale; Be Inc. liquidated its intellectual property to Palm for USD 11M in August 2001.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-evans-hagiu-schmalensee-2006']
  },
  {
    product_id: 'taligent-commonpoint',
    name: 'Taligent CommonPoint',
    vendor_org_id: 'taligent',
    business_category: 'desktop_os',
    release_year: 1994,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1998,
    failure_mechanism:
      'Apple-IBM-HP joint venture missed desktop OS shipping windows due to over-engineered object frameworks; IBM absorbed Taligent in 1995 and dissolved it in January 1998.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-ibm', 'src-p1003-sec-apple']
  },
  {
    product_id: 'palm-os',
    name: 'Palm OS',
    vendor_org_id: 'palm',
    business_category: 'handheld_os',
    release_year: 1996,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'mainframe_bundled',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2009,
    failure_mechanism:
      'Corporate splits (PalmSource/ACCESS), stalled Cobalt rewrite, and smartphone disruption by iPhone and Android ended Palm OS device launches with Palm transition to webOS in 2009.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-oa-gawer-cusumano-2013']
  },
  {
    product_id: 'red-hat-enterprise-linux',
    name: 'Red Hat Enterprise Linux',
    vendor_org_id: 'red-hat',
    business_category: 'enterprise_linux_os',
    release_year: 2002,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2003,
    pricing_shift_summary:
      'Replaced retail boxed Red Hat Linux with annual per-socket RHEL support, certified updates, and indemnity subscriptions anchored to Red Hat Network entitlements.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2019,
    failure_mechanism:
      'IBM closed its USD 34B acquisition of Red Hat in July 2019; RHEL remains actively developed and shipped as IBM core hybrid-cloud Linux subscription platform.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch2-desktop-os', 'src-p1003-sec-ibm']
  },

  // Batch 3 — Office, Spreadsheets, Word Processors, Desktop DBs & Browsers (15)
  {
    product_id: 'micropro-wordstar',
    name: 'WordStar',
    vendor_org_id: 'micropro',
    business_category: 'word_processor',
    release_year: 1978,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1999,
    failure_mechanism:
      'Delayed MS-DOS rewrite (WordStar 2000) broke keyboard muscle memory and file compatibility, ceding the market to WordPerfect and Microsoft Word before final discontinuation in 1999.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'visicorp-visicalc',
    name: 'VisiCalc',
    vendor_org_id: 'visicorp',
    business_category: 'spreadsheet',
    release_year: 1979,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'failed_bankrupt',
    failure_or_exit_year: 1985,
    failure_mechanism:
      'Outflanked on IBM PC by Lotus 1-2-3 while crippled by the VisiCorp vs. Software Arts copyright lawsuit; VisiCorp collapsed and sold assets to Paladin Software in 1984-1985.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-bricklin-visicalc-wb']
  },
  {
    product_id: 'ashton-tate-dbase',
    name: 'dBASE',
    vendor_org_id: 'ashton-tate',
    business_category: 'desktop_database',
    release_year: 1980,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Buggy dBASE IV release (1988), xBase clone wars (FoxPro/Clipper), and Borland acquisition (1991) eroded share to Microsoft Access/SQL; niche Windows editions remain maintained by dBase LLC.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'wordperfect',
    name: 'WordPerfect',
    vendor_org_id: 'wordperfect-corp',
    business_category: 'word_processor',
    release_year: 1980,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 1996,
    pricing_shift_summary:
      'Sold to Novell (1994) and Corel (1996), transitioning into Corel WordPerfect Office perpetual retail packages with serial-key product activation.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Late GUI port to Windows 3.1/95 allowed Microsoft Office suite bundling to capture enterprise word processing; persists as a niche legal/government maintenance suite under Corel/Alludo.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'lotus-123',
    name: 'Lotus 1-2-3',
    vendor_org_id: 'lotus-development',
    business_category: 'spreadsheet',
    release_year: 1983,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2013,
    failure_mechanism:
      'Delayed Windows transition ceded the spreadsheet category to Microsoft Excel and Office suite bundling; IBM discontinued Lotus 1-2-3 and SmartSuite sales in June 2013.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994', 'src-p1003-sec-ibm']
  },
  {
    product_id: 'borland-paradox',
    name: 'Paradox',
    vendor_org_id: 'borland',
    business_category: 'desktop_database',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Displaced by Microsoft Access bundled in Office Professional after Borland sold Paradox to Corel in 1996; continues only as a legacy database inside WordPerfect Office.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'claris-filemaker',
    name: 'FileMaker',
    vendor_org_id: 'claris',
    business_category: 'desktop_database',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2014,
    pricing_shift_summary:
      'Apple subsidiary Claris introduced FileMaker annual volume licensing and Team subscriptions starting around 2014-2018 alongside higher-priced perpetual single-user seats.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-apple']
  },
  {
    product_id: 'microsoft-powerpoint',
    name: 'Microsoft PowerPoint',
    vendor_org_id: 'microsoft',
    business_category: 'presentation',
    release_year: 1987,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2011,
    pricing_shift_summary:
      'Folded into Office 365 / Microsoft 365 recurring per-seat cloud subscriptions launched June 2011 while maintaining slower-cadence LTSC/Home perpetual SKUs.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-microsoft']
  },
  {
    product_id: 'apple-hypercard',
    name: 'HyperCard',
    vendor_org_id: 'apple',
    business_category: 'hypermedia_authoring',
    release_year: 1987,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2004,
    failure_mechanism:
      'Overtaken by the open World Wide Web and never ported natively to Mac OS X; Apple officially discontinued HyperCard sales in March 2004 after years without major updates.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-apple']
  },
  {
    product_id: 'borland-quattro-pro',
    name: 'Quattro Pro',
    vendor_org_id: 'borland',
    business_category: 'spreadsheet',
    release_year: 1989,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 1996,
    pricing_shift_summary:
      'Acquired from Borland by Novell (1994) and Corel (1996), repackaged inside activated Corel WordPerfect Office perpetual bundles after aggressive USD 49 launch price wars.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Unable to overcome Microsoft Excel network effects and Office bundling despite multi-sheet innovation; remains in minimal legacy compatibility maintenance inside WordPerfect Office.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-liebowitz-margolis-1994']
  },
  {
    product_id: 'lotus-notes',
    name: 'Lotus Notes / HCL Notes',
    vendor_org_id: 'lotus-development',
    business_category: 'enterprise_groupware',
    release_year: 1989,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2019,
    pricing_shift_summary:
      'After HCL completed its acquisition of IBM Notes/Domino in July 2019, licensing shifted toward HCL Complete Collaboration Bundle (CCB) annual per-user term entitlements.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2019,
    failure_mechanism:
      'IBM divested Lotus Notes/Domino to HCL Technologies as part of a USD 1.8B software sale closed July 2019; HCL actively ships Notes/Domino v12-v14 to legacy enterprises.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-ibm']
  },
  {
    product_id: 'microsoft-office-365',
    name: 'Microsoft Office / Microsoft 365',
    vendor_org_id: 'microsoft',
    business_category: 'office_suite',
    release_year: 1990,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2011,
    pricing_shift_summary:
      'Launched Office 365 in June 2011 (rebranded Microsoft 365 in 2020), pivoting flagship desktop productivity from boxed perpetual licenses to recurring cloud-authenticated per-seat subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-microsoft', 'src-p1003-oa-zhang-seidmann-2009']
  },
  {
    product_id: 'intuit-quickbooks-desktop',
    name: 'Intuit QuickBooks Desktop',
    vendor_org_id: 'intuit',
    business_category: 'accounting_desktop',
    release_year: 1992,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2021,
    pricing_shift_summary:
      'Intuit transitioned QuickBooks Desktop Pro/Premier to annual subscription-only licensing beginning with the 2022 release (2021 launch) and halted new US sales of non-Enterprise tiers in 2024.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-sec-intuit', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'netscape-navigator',
    name: 'Netscape Navigator',
    vendor_org_id: 'netscape',
    business_category: 'web_browser',
    release_year: 1994,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 1998,
    pricing_shift_summary:
      'Responded to free Windows-bundled Internet Explorer by making Navigator free and open-sourcing Communicator code as Mozilla in early 1998 before AOL acquisition.',
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2008,
    failure_mechanism:
      'Lost >80% browser share during the First Browser War against OS-bundled Internet Explorer; AOL ended official Netscape browser support on March 1, 2008.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch3-office-browsers', 'src-p1003-oa-bresnahan-yin-2006']
  },
  {
    product_id: 'microsoft-internet-explorer',
    name: 'Internet Explorer',
    vendor_org_id: 'microsoft',
    business_category: 'web_browser',
    release_year: 1995,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'free_oss_commons',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2022,
    failure_mechanism:
      'Ceded web-standards leadership and developer share to Google Chrome and Chromium; Microsoft officially retired the IE 11 desktop application on June 15, 2022 in favor of Edge.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch3-office-browsers',
      'src-p1003-msft-ie-retire-2022',
      'src-p1003-oa-bresnahan-yin-2006'
    ]
  },

  // Batch 4 — Creative, DTP, Photo & UI Design (15)
  {
    product_id: 'aldus-pagemaker',
    name: 'Aldus PageMaker',
    vendor_org_id: 'aldus',
    business_category: 'desktop_publishing',
    release_year: 1985,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2004,
    failure_mechanism:
      'Acquired by Adobe in its 1994 merger with Aldus; superseded by modern Adobe InDesign architecture and officially discontinued after PageMaker 7.0 in 2004.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'adobe-illustrator',
    name: 'Adobe Illustrator',
    vendor_org_id: 'adobe',
    business_category: 'vector_graphics',
    release_year: 1987,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'In May 2013 Adobe ended future Creative Suite (CS6) perpetual upgrades and transitioned Illustrator exclusively into Creative Cloud monthly/annual seat subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch4-creative-ui',
      'src-p1003-adobe-cc-2013-news',
      'src-p1003-sec-adobe',
      'src-p1003-oa-zhang-seidmann-2009'
    ]
  },
  {
    product_id: 'quarkxpress',
    name: 'QuarkXPress',
    vendor_org_id: 'quark',
    business_category: 'desktop_publishing',
    release_year: 1987,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2018,
    pricing_shift_summary:
      'Following Quark 2017 private-equity buyout, introduced QuarkXPress Advantage annual subscription/maintenance plans alongside costly perpetual licenses.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Delayed Mac OS X release and aggressive Adobe InDesign/Creative Suite bundling stripped dominant publishing share; persists as a niche print-layout tool under PE ownership.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'macromedia-freehand',
    name: 'FreeHand',
    vendor_org_id: 'macromedia',
    business_category: 'vector_graphics',
    release_year: 1988,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2007,
    failure_mechanism:
      'Following Adobe USD 3.4B acquisition of Macromedia in 2005, Adobe halted FreeHand development in May 2007 to eliminate overlap with Adobe Illustrator.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'coreldraw',
    name: 'CorelDRAW',
    vendor_org_id: 'corel',
    business_category: 'vector_graphics',
    release_year: 1989,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2019,
    pricing_shift_summary:
      'Introduced recurring CorelDRAW Graphics Suite annual subscriptions alongside higher upfront one-time perpetual purchases following KKR acquisition of Corel (Alludo) in 2019.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-oa-zhang-seidmann-2009']
  },
  {
    product_id: 'adobe-photoshop',
    name: 'Adobe Photoshop',
    vendor_org_id: 'adobe',
    business_category: 'raster_graphics',
    release_year: 1990,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'Moved from USD 699-999 boxed/CS6 perpetual licenses to Creative Cloud Photography/All-Apps subscriptions requiring recurring cloud entitlement verification from May 2013.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-adobe-cc-2013-news', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'adobe-acrobat',
    name: 'Adobe Acrobat',
    vendor_org_id: 'adobe',
    business_category: 'document_pdf',
    release_year: 1993,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'Acrobat DC (April 2015) shifted enterprise PDF creation and signing onto cloud Document Cloud subscriptions while retaining capped desktop perpetual releases until Acrobat 2020 EOL.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-sec-adobe', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'adobe-flash-player',
    name: 'Adobe Flash Player',
    vendor_org_id: 'adobe',
    business_category: 'multimedia_runtime',
    release_year: 1996,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2020,
    failure_mechanism:
      'Excluded from Apple iOS (2010), superseded by open HTML5/WebGL/WebAssembly standards, and plagued by security CVEs; Adobe ended Flash Player support and blocked playback after Dec 31, 2020.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-adobe-flash-eol-2020', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'adobe-indesign',
    name: 'Adobe InDesign',
    vendor_org_id: 'adobe',
    business_category: 'desktop_publishing',
    release_year: 1999,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'Shifted exclusively to Adobe Creative Cloud subscription licensing in May 2013 after CS6, halting standalone perpetual major-version releases.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-adobe-cc-2013-news', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'apple-aperture',
    name: 'Apple Aperture',
    vendor_org_id: 'apple',
    business_category: 'photo_management',
    release_year: 2005,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2015,
    failure_mechanism:
      'Apple discontinued Aperture development in June 2014 and removed it from the Mac App Store in April 2015, redirecting photographers to Apple Photos or Adobe Lightroom.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-apple-aperture-eol', 'src-p1003-sec-apple']
  },
  {
    product_id: 'sketch-app',
    name: 'Sketch',
    vendor_org_id: 'sketch-bv',
    business_category: 'ui_design',
    release_year: 2010,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2021,
    pricing_shift_summary:
      'Shifted from USD 99 one-year-update desktop keys toward Workspace seat subscriptions in 2021 while preserving a higher-priced standalone Mac-only perpetual fallback license.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-sketch-pricing']
  },
  {
    product_id: 'serif-affinity-designer',
    name: 'Affinity Designer',
    vendor_org_id: 'serif-europe',
    business_category: 'vector_graphics',
    release_year: 2014,
    initial_distribution_model: 'mobile_app_store',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2024,
    pricing_shift_summary:
      'Following Canva acquisition in March 2024, Canva pledged perpetual licensing continuity plus free educational/nonprofit seats and later unified Affinity distribution inside Canva accounts.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2024,
    failure_mechanism:
      'Serif (Europe) Ltd. was acquired by Canva in March 2024; Affinity remains shipped as Adobe-alternative vector/creative tooling backed by Canva.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch4-creative-ui', 'src-p1003-canva-affinity-2024']
  },
  {
    product_id: 'figma-design',
    name: 'Figma',
    vendor_org_id: 'figma',
    business_category: 'ui_design',
    release_year: 2016,
    initial_distribution_model: 'web_saas',
    current_distribution_model: 'web_saas',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2017,
    pricing_shift_summary:
      'Exited free beta in 2017 with collaborative browser-native freemium-to-seat subscriptions; remained independent after Adobe terminated its USD 20B merger in December 2023.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch4-creative-ui',
      'src-p1003-sec-figma',
      'src-p1003-adobe-figma-term-2023',
      'src-p1003-uk-cma-adobe-figma-2023'
    ]
  },
  {
    product_id: 'adobe-xd',
    name: 'Adobe XD',
    vendor_org_id: 'adobe',
    business_category: 'ui_design',
    release_year: 2017,
    initial_distribution_model: 'desktop_subscription',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2023,
    pricing_shift_summary:
      'Removed standalone purchase option in 2023 during the pending Figma acquisition, leaving Adobe XD available strictly in maintenance mode inside Creative Cloud All Apps subscriptions.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Lost multiplayer browser-native UI collaboration to Figma and was placed into maintenance mode in 2023 ahead of Adobe terminated USD 20B Figma merger inquiry.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch4-creative-ui',
      'src-p1003-adobe-figma-term-2023',
      'src-p1003-uk-cma-adobe-figma-2023',
      'src-p1003-sec-adobe'
    ]
  },
  {
    product_id: 'invision-studio',
    name: 'InVision Studio',
    vendor_org_id: 'invision',
    business_category: 'ui_design',
    release_year: 2018,
    initial_distribution_model: 'web_saas',
    current_distribution_model: 'web_saas',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2024,
    failure_mechanism:
      'Displaced by Figma unified browser design-plus-prototyping workflow; InVision formally announced and executed shutdown of its design collaboration services at year-end 2024.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-invision-shutdown-wb-2024', 'src-p1003-oa-gawer-cusumano-2013']
  },

  // Batch 5 — CAD, 3D, Audio, Video, EDA & Scientific (15)
  {
    product_id: 'dassault-catia',
    name: 'CATIA',
    vendor_org_id: 'dassault-systemes',
    business_category: 'cad_plm',
    release_year: 1977,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2014,
    pricing_shift_summary:
      'Dassault Systèmes launched 3DEXPERIENCE (2014) to migrate CATIA aerospace/automotive accounts from legacy perpetual seats plus annual maintenance to named-user cloud/PLM subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'autodesk-autocad',
    name: 'AutoCAD',
    vendor_org_id: 'autodesk',
    business_category: 'cad_design',
    release_year: 1982,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2016,
    pricing_shift_summary:
      'Ended new standalone perpetual AutoCAD licenses on January 31, 2016, converting global CAD users to named-user annual/monthly Autodesk subscriptions with online validation.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-autodesk', 'src-p1003-oa-zhang-seidmann-2009']
  },
  {
    product_id: 'mathworks-matlab',
    name: 'MATLAB',
    vendor_org_id: 'mathworks',
    business_category: 'scientific_computing',
    release_year: 1984,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2016,
    pricing_shift_summary:
      'Added annual term-license options alongside campus-wide Total Academic Headcount and MathWorks Software Maintenance renewals tethered to FlexNet license servers.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'softimage-3d',
    name: 'Softimage 3D / XSI',
    vendor_org_id: 'autodesk',
    business_category: '3d_animation',
    release_year: 1986,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2014,
    failure_mechanism:
      'Passed through Microsoft (1994) and Avid (1998) before Autodesk acquired Softimage in 2008; Autodesk discontinued XSI after version 2015 in March 2014 to consolidate on Maya and 3ds Max.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-autodesk']
  },
  {
    product_id: 'synopsys-design-compiler',
    name: 'Synopsys Design Compiler',
    vendor_org_id: 'synopsys',
    business_category: 'eda_chip_design',
    release_year: 1987,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-synopsys']
  },
  {
    product_id: 'wolfram-mathematica',
    name: 'Wolfram Mathematica',
    vendor_org_id: 'wolfram-research',
    business_category: 'scientific_computing',
    release_year: 1988,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2017,
    pricing_shift_summary:
      'Expanded annual desktop-plus-cloud subscriptions alongside Premier Service renewals and activation keys, later phasing out most standard perpetual individual upgrades.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'cadence-virtuoso',
    name: 'Cadence Virtuoso',
    vendor_org_id: 'cadence',
    business_category: 'eda_chip_design',
    release_year: 1990,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'annual_license_key',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-cadence']
  },
  {
    product_id: 'avid-pro-tools',
    name: 'Pro Tools',
    vendor_org_id: 'avid-technology',
    business_category: 'digital_audio_workstation',
    release_year: 1991,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'Introduced Pro Tools subscriptions tethered to iLok licensing in 2015, paused new perpetual sales in 2022, then restored higher-priced perpetual options alongside subscriptions in 2023.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-avid-protools-sub']
  },
  {
    product_id: 'adobe-premiere-pro',
    name: 'Adobe Premiere Pro',
    vendor_org_id: 'adobe',
    business_category: 'video_editing',
    release_year: 1991,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'Ended perpetual desktop major releases after CS6 in May 2013, migrating professional nonlinear video editors onto recurring Creative Cloud subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-adobe-cc-2013-news', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'adobe-after-effects',
    name: 'Adobe After Effects',
    vendor_org_id: 'adobe',
    business_category: 'motion_graphics',
    release_year: 1993,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2013,
    pricing_shift_summary:
      'Transitioned exclusively from CS6 boxed perpetual licenses to Creative Cloud monthly/annual seat subscriptions starting May 2013.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-adobe-cc-2013-news', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'apple-logic-pro',
    name: 'Logic Pro',
    vendor_org_id: 'apple',
    business_category: 'digital_audio_workstation',
    release_year: 1993,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'mobile_app_store',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2011,
    pricing_shift_summary:
      'Shifted from USD 499 boxed Logic Studio media to a USD 199 Mac App Store one-time purchase in December 2011 (later paired with optional USD 4.99/mo iPad subscription).',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-apple']
  },
  {
    product_id: 'dassault-solidworks',
    name: 'SolidWorks',
    vendor_org_id: 'dassault-systemes',
    business_category: 'cad_design',
    release_year: 1995,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2023,
    pricing_shift_summary:
      'Effective July 2023 Dassault mandated two years of cloud/subscription services on all new SolidWorks desktop perpetual licenses and raised recurring maintenance pricing.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-oa-choudhary-2007']
  },
  {
    product_id: 'autodesk-maya',
    name: 'Autodesk Maya',
    vendor_org_id: 'autodesk',
    business_category: '3d_animation',
    release_year: 1998,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2016,
    pricing_shift_summary:
      'Autodesk discontinued new perpetual Maya licenses in 2016 (following Alias acquisition in 2006), shifting animation studios onto named-user cloud-checked subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sec-autodesk']
  },
  {
    product_id: 'trimble-sketchup',
    name: 'SketchUp',
    vendor_org_id: 'trimble',
    business_category: 'cad_3d_modeling',
    release_year: 2000,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2020,
    pricing_shift_summary:
      'Trimble discontinued Classic perpetual SketchUp Pro licenses and maintenance plans on November 4, 2020, shifting commercial users strictly to annual SketchUp subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-sketchup-classic-end-2020']
  },
  {
    product_id: 'blackmagic-davinci-resolve',
    name: 'DaVinci Resolve',
    vendor_org_id: 'blackmagic-design',
    business_category: 'video_editing',
    release_year: 2004,
    initial_distribution_model: 'mainframe_bundled',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 2011,
    pricing_shift_summary:
      'After acquiring da Vinci Systems in 2009, Blackmagic unbundled Resolve from USD 100k+ hardware grading consoles, shipping a free version and USD 295-995 one-time Studio license.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch5-cad-av-eda', 'src-p1003-blackmagic-resolve']
  },

  // Batch 6 — DevTools, Compilers, IDEs, Virtualization, Game Engines & AI-Era IDEs (21)
  {
    product_id: 'borland-turbo-pascal',
    name: 'Turbo Pascal',
    vendor_org_id: 'borland',
    business_category: 'compiler_ide',
    release_year: 1983,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 1995,
    failure_mechanism:
      'Replaced by Borland Windows RAD successor Delphi in February 1995 as DOS software development migrated to Win16/Win32 GUIs.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-oa-evans-hagiu-schmalensee-2006']
  },
  {
    product_id: 'metrowerks-codewarrior',
    name: 'CodeWarrior',
    vendor_org_id: 'metrowerks',
    business_category: 'compiler_ide',
    release_year: 1993,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'acquired',
    failure_or_exit_year: 1999,
    failure_mechanism:
      'Motorola acquired Metrowerks in 1999 (later Freescale/NXP); Apple replaced CodeWarrior on macOS with free Xcode, confining CodeWarrior to embedded microcontroller lines.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-apple']
  },
  {
    product_id: 'borland-delphi',
    name: 'Borland / Embarcadero Delphi',
    vendor_org_id: 'borland',
    business_category: 'compiler_ide',
    release_year: 1995,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2016,
    pricing_shift_summary:
      'Following Idera acquisition of Embarcadero (late 2015), Delphi shifted primary developer seats to annual term/subscription licenses with mandatory update maintenance.',
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Lost mainstream application-development share to Microsoft .NET/Visual Studio, Java, and web stacks after creator Anders Hejlsberg left Borland (1996); maintained under Embarcadero/Idera.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-microsoft']
  },
  {
    product_id: 'symantec-visual-cafe',
    name: 'Symantec Visual Café',
    vendor_org_id: 'symantec',
    business_category: 'java_ide',
    release_year: 1996,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'physical_media_floppy_cd',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_owned',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2002,
    failure_mechanism:
      'Symantec spun Visual Café off to WebGain in 1999; eclipsed by free Eclipse, NetBeans, and IntelliJ IDEA, it was discontinued when WebGain collapsed in 2002.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'microsoft-visual-studio',
    name: 'Microsoft Visual Studio',
    vendor_org_id: 'microsoft',
    business_category: 'compiler_ide',
    release_year: 1997,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'Introduced free Visual Studio Community Edition alongside cloud-linked MSDN/Visual Studio monthly and annual Enterprise subscriptions in 2014-2015.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-microsoft']
  },
  {
    product_id: 'borland-jbuilder',
    name: 'JBuilder',
    vendor_org_id: 'borland',
    business_category: 'java_ide',
    release_year: 1997,
    initial_distribution_model: 'physical_media_floppy_cd',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'perpetual_plus_maintenance',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'zombie',
    failure_or_exit_year: null,
    failure_mechanism:
      'Displaced rapidly by free open-source Eclipse (IBM 2001) and JetBrains IntelliJ IDEA; rebased on Eclipse in 2006 and left in legacy maintenance under Embarcadero.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-oa-rochet-tirole-2006']
  },
  {
    product_id: 'vmware-vsphere',
    name: 'VMware vSphere / ESX',
    vendor_org_id: 'vmware',
    business_category: 'virtualization_infra',
    release_year: 1999,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_plus_maintenance',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2023,
    pricing_shift_summary:
      'Immediately after closing its USD 69B acquisition in November 2023, Broadcom terminated perpetual vSphere licenses and consolidated SKUs into bundled core-based subscriptions.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2023,
    failure_mechanism:
      'Broadcom completed its acquisition of VMware on November 22, 2023; vSphere/VCF remain shipped under steep subscription-only bundling and reduced SKU counts.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-broadcom']
  },
  {
    product_id: 'jetbrains-intellij-idea',
    name: 'JetBrains IntelliJ IDEA',
    vendor_org_id: 'jetbrains',
    business_category: 'compiler_ide',
    release_year: 2001,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'JetBrains announced Toolbox subscription-only licensing on Sep 3, 2015; after developer backlash, added a perpetual fallback license granting offline ownership of the version paid for after 12 months (Sep 18, 2015).',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch6-devtools-ai',
      'src-p1003-jetbrains-toolbox-2015',
      'src-p1003-jetbrains-perpetual-2015'
    ]
  },
  {
    product_id: 'unity-engine',
    name: 'Unity Engine',
    vendor_org_id: 'unity-technologies',
    business_category: 'game_engine',
    release_year: 2005,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2023,
    pricing_shift_summary:
      'After shifting to seat subscriptions in 2016, Unity announced a retroactive per-install Runtime Fee in Sep 2023; severe studio backlash forced full cancellation of the Runtime Fee on Sep 12, 2024.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-unity', 'src-p1003-unity-runtime-cancel-2024']
  },
  {
    product_id: 'sublime-text',
    name: 'Sublime Text',
    vendor_org_id: 'sublime-hq',
    business_category: 'code_editor',
    release_year: 2008,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'annual_license_key',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 2021,
    pricing_shift_summary:
      'With Sublime Text 4 (May 2021), shifted from major-version one-time keys to USD 99 licenses including 3 years of rolling updates plus permanent offline fallback ownership.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sublime-licensing']
  },
  {
    product_id: 'jetbrains-pycharm',
    name: 'JetBrains PyCharm',
    vendor_org_id: 'jetbrains',
    business_category: 'compiler_ide',
    release_year: 2010,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'desktop_subscription',
    initial_monetization_model: 'perpetual_owned',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: 2015,
    pricing_shift_summary:
      'Adopted JetBrains Toolbox subscriptions with perpetual fallback rights in September 2015 alongside free Apache-2.0 Community Edition (later unified into freemium PyCharm).',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch6-devtools-ai',
      'src-p1003-jetbrains-toolbox-2015',
      'src-p1003-jetbrains-perpetual-2015'
    ]
  },
  {
    product_id: 'adobe-brackets',
    name: 'Adobe Brackets',
    vendor_org_id: 'adobe',
    business_category: 'code_editor',
    release_year: 2014,
    initial_distribution_model: 'open_source_package',
    current_distribution_model: 'open_source_package',
    initial_monetization_model: 'free_oss_commons',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2021,
    failure_mechanism:
      'Superseded by Microsoft Visual Studio Code extension ecosystem and TypeScript performance; Adobe officially ended Brackets maintenance and support on September 1, 2021.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-adobe-brackets-eol', 'src-p1003-sec-adobe']
  },
  {
    product_id: 'github-atom',
    name: 'Atom',
    vendor_org_id: 'github',
    business_category: 'code_editor',
    release_year: 2014,
    initial_distribution_model: 'open_source_package',
    current_distribution_model: 'open_source_package',
    initial_monetization_model: 'free_oss_commons',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2022,
    failure_mechanism:
      'Electron-based rival Visual Studio Code (under same post-2018 Microsoft umbrella) captured community share and Codespaces velocity; GitHub archived Atom on December 15, 2022.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-github-atom-sunset-2022', 'src-p1003-sec-microsoft']
  },
  {
    product_id: 'microsoft-vs-code',
    name: 'Visual Studio Code',
    vendor_org_id: 'microsoft',
    business_category: 'code_editor',
    release_year: 2015,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'free_oss_commons',
    current_monetization_model: 'free_oss_commons',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-sec-microsoft', 'src-p1003-oa-gawer-cusumano-2013']
  },
  {
    product_id: 'microsoft-vs-for-mac',
    name: 'Visual Studio for Mac',
    vendor_org_id: 'microsoft',
    business_category: 'compiler_ide',
    release_year: 2017,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'drm_tethered',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2024,
    failure_mechanism:
      'Rebranded MonoDevelop/Xamarin Studio struggled with feature parity against Windows Visual Studio and Rider; Microsoft ended support on August 31, 2024 alongside Xamarin EOL.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: [
      'src-p1003-wp-batch6-devtools-ai',
      'src-p1003-msft-vsmac-retire-2024',
      'src-p1003-msft-xamarin-eol-2024'
    ]
  },
  {
    product_id: 'kite-ai-autocomplete',
    name: 'Kite',
    vendor_org_id: 'kite-inc',
    business_category: 'ai_coding_assistant',
    release_year: 2019,
    initial_distribution_model: 'digital_download_perpetual',
    current_distribution_model: 'digital_download_perpetual',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2022,
    failure_mechanism:
      'Pre-LLM deep-learning autocomplete could not convert individual developers to paid tiers before GitHub Copilot arrived; Kite voluntarily shut down in November 2022 (not court bankruptcy).',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-kite-shutdown-wb-2022', 'src-p1003-oa-schilling-2002']
  },
  {
    product_id: 'cursor-ide',
    name: 'Cursor',
    vendor_org_id: 'cursor',
    business_category: 'ai_native_ide',
    release_year: 2023,
    initial_distribution_model: 'ai_native_agent',
    current_distribution_model: 'ai_native_agent',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2025,
    pricing_shift_summary:
      'Evolved from flat fast-request Pro quotas (2023) to tiered usage-pool seat subscriptions (Pro/Pro+/Ultra) in 2025 as frontier agentic inference costs scaled.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-cursor-series-c-2025']
  },
  {
    product_id: 'zed-editor',
    name: 'Zed',
    vendor_org_id: 'zed-industries',
    business_category: 'ai_native_ide',
    release_year: 2024,
    initial_distribution_model: 'local_first_sovereign',
    current_distribution_model: 'local_first_sovereign',
    initial_monetization_model: 'free_oss_commons',
    current_monetization_model: 'freemium_or_open_core',
    ownership_revocability_tier: 'offline_perpetual',
    pricing_shift_year: 2024,
    pricing_shift_summary:
      'Open-sourced core Rust editor in January 2024 (GPL/AGPL/Apache) with local-first editing and optional hosted Zed AI / collaboration subscriptions.',
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-wp-batch6-devtools-ai', 'src-p1003-zed-open-source-2024']
  },
  {
    product_id: 'github-copilot-workspace',
    name: 'GitHub Copilot Workspace',
    vendor_org_id: 'github',
    business_category: 'ai_native_ide',
    release_year: 2024,
    initial_distribution_model: 'ai_native_agent',
    current_distribution_model: 'ai_native_agent',
    initial_monetization_model: 'seat_subscription',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'sunset',
    failure_or_exit_year: 2025,
    failure_mechanism:
      'Launched as technical preview in April 2024; sunset as a standalone environment in May 2025 as GitHub folded multi-file agent workflows into VS Code Agent Mode and Copilot coding agent.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-github-copilot-ws-blog', 'src-p1003-sec-microsoft']
  },
  {
    product_id: 'windsurf-ide',
    name: 'Windsurf',
    vendor_org_id: 'windsurf',
    business_category: 'ai_native_ide',
    release_year: 2024,
    initial_distribution_model: 'ai_native_agent',
    current_distribution_model: 'ai_native_agent',
    initial_monetization_model: 'freemium_or_open_core',
    current_monetization_model: 'seat_subscription',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: 2025,
    pricing_shift_summary:
      'Transitioned from Codeium free autocomplete plugin to Windsurf Pro credit-based seat subscriptions in 2024-2025 ahead of its July 2025 ownership split.',
    lifecycle_status: 'acquired',
    failure_or_exit_year: 2025,
    failure_mechanism:
      'Following a terminated OpenAI bid and Google licensing/talent agreement, Cognition AI acquired Windsurf remaining IP, brand, and product in July 2025.',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-cognition-windsurf-2025', 'src-p1003-cursor-series-c-2025']
  },
  {
    product_id: 'anthropic-claude-code',
    name: 'Claude Code',
    vendor_org_id: 'anthropic',
    business_category: 'ai_coding_agent',
    release_year: 2025,
    initial_distribution_model: 'ai_native_agent',
    current_distribution_model: 'ai_native_agent',
    initial_monetization_model: 'usage_or_credit_consumption',
    current_monetization_model: 'usage_or_credit_consumption',
    ownership_revocability_tier: 'cloud_revocable',
    pricing_shift_year: null,
    pricing_shift_summary: null,
    lifecycle_status: 'active',
    failure_or_exit_year: null,
    failure_mechanism: null,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    source_ids: ['src-p1003-claude-code-docs-2025', 'src-p1003-oa-rochet-tirole-2006']
  }
]

interface OpenAlexWorkJson {
  readonly doi?: string | null
  readonly title?: string | null
  readonly display_name?: string | null
  readonly publication_date?: string | null
  readonly cited_by_count?: number | null
  readonly authorships?: readonly {
    readonly author?: { readonly display_name?: string | null } | null
  }[]
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[]
}

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  if (names.length <= 4) return names.join(', ')
  return `${names.slice(0, 3).join(', ')} et al.`
}

/**
 * Parses a DOI-locked OpenAlex CC0 work JSON into a `metadata_only` `PrimarySource`.
 */
export const parseOpenAlexHistoryWork = (
  spec: CohortSourceSpec,
  rawJsonText: string,
  fetchedAt: string,
  sha256: string
): PrimarySource => {
  const work = JSON.parse(rawJsonText) as OpenAlexWorkJson
  if (!spec.expectedDoi || !work.doi?.toLowerCase().includes(spec.expectedDoi.toLowerCase())) {
    throw new Error(
      `OpenAlex DOI mismatch for ${spec.source_id}: expected "${spec.expectedDoi ?? 'none'}", got "${work.doi ?? 'null'}"`
    )
  }
  const rawDate =
    typeof work.publication_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(work.publication_date)
      ? work.publication_date
      : spec.fallbackPublishedAt
  const publishedAt =
    rawDate >= HISTORICAL_DATE_FLOOR && rawDate <= fetchedAt.slice(0, 10) ? rawDate : spec.fallbackPublishedAt
  const title = (work.title ?? work.display_name ?? spec.title).trim() || spec.title
  const citationCount =
    typeof work.cited_by_count === 'number' && Number.isInteger(work.cited_by_count) && work.cited_by_count >= 0
      ? work.cited_by_count
      : null
  return {
    source_id: spec.source_id,
    source_kind: 'paper',
    title,
    authors_or_org: formatAuthorsFromOpenAlex(work, spec.authors_or_org),
    published_at: publishedAt,
    captured_at: fetchedAt,
    canonical_url: spec.url,
    wayback_url: null,
    license_spdx: 'CC0-1.0',
    storage_mode: 'metadata_only',
    content_sha256: sha256,
    local_path: null,
    citation_count: citationCount,
    citation_velocity_per_yr: computeVelocityFromOpenAlex(work)
  }
}

export interface SecSubmissionsSummary {
  readonly cik: string
  readonly name: string
  readonly tickers: readonly string[]
  readonly recentFormsCount: number
}

/**
 * Validates SEC EDGAR `submissions/CIK*.json` payload against expected 10-digit CIK.
 */
export const parseSecSubmissionsJson = (rawJsonText: string, expectedCik: string): SecSubmissionsSummary => {
  const payload = JSON.parse(rawJsonText) as {
    readonly cik?: string | number
    readonly name?: string
    readonly tickers?: readonly string[]
    readonly filings?: { readonly recent?: { readonly form?: readonly string[] } }
  }
  const actualCik = String(payload.cik ?? '').padStart(10, '0')
  if (actualCik !== expectedCik) {
    throw new Error(`SEC CIK mismatch: expected "${expectedCik}", got "${actualCik}"`)
  }
  const name = (payload.name ?? '').trim()
  if (name.length === 0) {
    throw new Error(`SEC submissions JSON missing entity name for CIK ${expectedCik}`)
  }
  const forms = payload.filings?.recent?.form ?? []
  if (forms.length === 0) {
    throw new Error(`SEC submissions JSON has zero recent filings for CIK ${expectedCik}`)
  }
  return {
    cik: actualCik,
    name,
    tickers: (payload.tickers ?? []).filter((t): t is string => typeof t === 'string'),
    recentFormsCount: forms.length
  }
}

export interface WikipediaBatchVerification {
  readonly verifiedTitles: readonly string[]
  readonly pageIds: Readonly<Record<string, number>>
}

const normalizeWikiTitle = (raw: string): string => raw.replace(/_/g, ' ').trim().toLowerCase()

/**
 * Validates MediaWiki API `action=query&prop=info` response, rejecting missing pages,
 * unexpected redirects, and disambiguation pages.
 */
export const parseWikipediaBatchTitles = (
  rawJsonText: string,
  expectedTitles: readonly string[]
): WikipediaBatchVerification => {
  const payload = JSON.parse(rawJsonText) as {
    readonly query?: {
      readonly redirects?: readonly { readonly from?: string; readonly to?: string }[]
      readonly pages?: Record<
        string,
        {
          readonly pageid?: number
          readonly title?: string
          readonly missing?: string | boolean
          readonly pageprops?: { readonly disambiguation?: string }
        }
      >
    }
  }
  const redirects = payload.query?.redirects ?? []
  if (redirects.length > 0) {
    throw new Error(
      `Wikipedia batch contains redirect(s): ${redirects.map((r) => `${r.from ?? '?'} -> ${r.to ?? '?'}`).join(', ')}`
    )
  }
  const pages = Object.values(payload.query?.pages ?? {})
  const byTitle = new Map<string, { pageid: number; title: string }>()
  for (const p of pages) {
    if (p.missing !== undefined) {
      throw new Error(`Wikipedia batch contains missing title: "${p.title ?? 'unknown'}"`)
    }
    if (p.pageprops?.disambiguation !== undefined) {
      throw new Error(`Wikipedia batch contains disambiguation page: "${p.title ?? 'unknown'}"`)
    }
    if (typeof p.pageid !== 'number' || p.pageid <= 0 || typeof p.title !== 'string') {
      throw new Error(`Wikipedia batch contains malformed page entry: ${JSON.stringify(p)}`)
    }
    const titleLower = normalizeWikiTitle(p.title)
    if (titleLower === 'invision') {
      throw new Error(`Wikipedia batch includes banned disambiguation title "${p.title}"`)
    }
    byTitle.set(titleLower, { pageid: p.pageid, title: p.title })
  }
  const verifiedTitles: string[] = []
  const pageIds: Record<string, number> = {}
  for (const expected of expectedTitles) {
    const key = normalizeWikiTitle(expected)
    const found = byTitle.get(key)
    if (!found) {
      throw new Error(`Wikipedia batch missing expected title "${expected}"`)
    }
    verifiedTitles.push(found.title)
    pageIds[found.title] = found.pageid
  }
  return { verifiedTitles, pageIds }
}

export interface PrimaryDocProof {
  readonly bytes: number
  readonly title: string
}

export interface PrimaryDocProofOptions {
  readonly sourceUrl?: string
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
  readonly rejectBareRootCanonical?: boolean
}

const BLOCK_STUB_RE = /just a moment|attention required!\s*\|\s*cloudflare|access denied|enable javascript and cookies/i
const GENERIC_INDEX_CANONICAL_PATHS = new Set(['/', '/blog', '/en/blog', '/world', '/news', '/cash-flow'])

/**
 * Verifies an HTTP 200 corporate/regulatory/Wayback HTML document is non-empty, not an anti-bot challenge page,
 * and (when options are supplied) free of silent homepage/blog-index redirects and wrong-article payloads.
 */
export const extractPrimaryDocProof = (
  rawHtml: string,
  minBytes = 200,
  opts?: PrimaryDocProofOptions
): PrimaryDocProof => {
  const bytes = Buffer.byteLength(rawHtml, 'utf-8')
  if (bytes < minBytes) {
    throw new Error(`Primary document too small: ${bytes} bytes (min ${minBytes})`)
  }
  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = (titleMatch?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (BLOCK_STUB_RE.test(title)) {
    throw new Error(`Primary document appears to be an anti-bot/block stub: "${title}"`)
  }
  if (opts?.rejectBareRootCanonical) {
    const canonMatch =
      rawHtml.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ??
      rawHtml.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)
    const canonHref = canonMatch?.[1]?.trim()
    if (canonHref) {
      try {
        const canonUrl = new URL(canonHref, opts.sourceUrl)
        const normPath = canonUrl.pathname.replace(/\/+$/, '').toLowerCase() || '/'
        if (GENERIC_INDEX_CANONICAL_PATHS.has(normPath)) {
          throw new Error(`Primary document silently redirected to homepage/index canonical "${canonHref}"`)
        }
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('Primary document silently redirected')) {
          throw err
        }
      }
    }
  }
  if (opts?.requiredSubstrings?.length || opts?.forbiddenSubstrings?.length) {
    const lower = rawHtml.toLowerCase()
    for (const req of opts.requiredSubstrings ?? []) {
      if (!lower.includes(req.toLowerCase())) {
        throw new Error(`Primary document missing required authenticity substring "${req}"`)
      }
    }
    for (const forbid of opts.forbiddenSubstrings ?? []) {
      if (lower.includes(forbid.toLowerCase())) {
        throw new Error(`Primary document matched forbidden wrong-article/redirect marker "${forbid}"`)
      }
    }
  }
  return { bytes, title }
}

const buildMetadataSource = (spec: CohortSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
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

const fetchCohortSourceStrict = async (ctx: SyncContext, spec: CohortSourceSpec) => {
  const userAgent = spec.group === 'sec_edgar' ? SEC_EDGAR_COHORT_USER_AGENT : WIKIMEDIA_USER_AGENT
  const accept = spec.extension === 'json' ? 'application/json' : 'text/html,application/xhtml+xml,*/*'
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: {
        'User-Agent': userAgent,
        Accept: accept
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
 * Builds zero-auth Adapter #73 (`software-cohort-desktop`, Ring 2C — Paper X, P10.03).
 * Populates Cohort 1 (96 desktop/mainframe/creative/DevTools products, 1957-2025) backed by
 * 58 isolated HTTP 200 non-bare-root `src-p1003-*` `metadata_only` sources.
 */
export const buildSoftwareCohortDesktopAdapter = (): SyncAdapter => ({
  id: 'software-cohort-desktop',
  providerId: SOFTWARE_COHORT_DESKTOP_PROVIDER_ID,
  description:
    'Ring 2C Cohort 1: 96 mainframe, desktop OS, creative, CAD/EDA & DevTools products (1957-2025) backed by 58 verified src-p1003-* sources.',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let verifiedWikiTitles = 0

    for (const spec of SOFTWARE_COHORT_DESKTOP_SOURCES) {
      const res = await fetchCohortSourceStrict(ctx, spec)
      const body = res.text()
      if (spec.group === 'openalex') {
        const src = parseOpenAlexHistoryWork(spec, body, res.fetchedAt, res.sha256)
        openAlexCiteSum += src.citation_count ?? 0
        sources.push(src)
      } else if (spec.group === 'sec_edgar') {
        if (!spec.expectedCik) {
          throw new Error(`Missing expectedCik for ${spec.source_id}`)
        }
        parseSecSubmissionsJson(body, spec.expectedCik)
        sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
      } else if (spec.group === 'wikipedia_batch') {
        if (!spec.expectedTitles) {
          throw new Error(`Missing expectedTitles for ${spec.source_id}`)
        }
        const wiki = parseWikipediaBatchTitles(body, spec.expectedTitles)
        verifiedWikiTitles += wiki.verifiedTitles.length
        sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
      } else {
        extractPrimaryDocProof(body, 200, {
          sourceUrl: spec.url,
          requiredSubstrings: spec.requiredSubstrings,
          forbiddenSubstrings: spec.forbiddenSubstrings,
          rejectBareRootCanonical: spec.rejectBareRootCanonical
        })
        sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
      }
    }

    const softwareProductCohort: SoftwareProductCohort[] = SOFTWARE_COHORT_DESKTOP_PRODUCTS.map((p) => ({
      product_id: p.product_id,
      name: p.name,
      vendor_org_id: p.vendor_org_id,
      segment: 'desktop_creative_os_devtools',
      business_category: p.business_category,
      release_year: p.release_year,
      era_class: classifyCohortEra(p.release_year, p.lifecycle_status, p.failure_or_exit_year, p.product_id),
      initial_distribution_model: p.initial_distribution_model,
      current_distribution_model: p.current_distribution_model,
      initial_monetization_model: p.initial_monetization_model,
      current_monetization_model: p.current_monetization_model,
      ownership_revocability_tier: p.ownership_revocability_tier,
      pricing_shift_year: p.pricing_shift_year,
      pricing_shift_summary: p.pricing_shift_summary,
      lifecycle_status: p.lifecycle_status,
      failure_or_exit_year: p.failure_or_exit_year,
      failure_mechanism: p.failure_mechanism,
      evidence_tier: p.evidence_tier,
      source_ids: [...p.source_ids]
    }))

    const total = sources.length + softwareProductCohort.length
    ctx.prisma.recordIdentified(total)
    ctx.prisma.recordScreened(total)
    ctx.prisma.recordIncluded(total)

    return {
      tables: {
        sources,
        software_product_cohort: softwareProductCohort
      },
      databasesQueried: [
        'openalex',
        'sec-edgar-submissions',
        'vendor-official-docs',
        'wayback-archive',
        'wikipedia-mediawiki-api'
      ],
      searchQueryExact: `software-cohort-desktop: ${softwareProductCohort.length} desktop_creative_os_devtools products (1957-2025) + ${sources.length} unique non-bare-root src-p1003-* metadata_only sources (OpenAlex cites=${openAlexCiteSum}, Wikipedia titles=${verifiedWikiTitles}; zero TLS/WAF bypass)`
    }
  }
})

export const softwareCohortDesktopAdapter: SyncAdapter = buildSoftwareCohortDesktopAdapter()
