import type {
  PrimarySource,
  SoftwareEraClass,
  SoftwareRegistrySource,
  SoftwareSegment,
  SoftwareSupplySeries
} from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const SOFTWARE_CENSUS_PREWEB_PROVIDER_ID = 'software-census-preweb-sources'
export const WIKIMEDIA_USER_AGENT =
  'ai-research-academic-meta-analysis/0.10 (https://github.com/nikdelvin/ai-research; academic-research)'
const HISTORICAL_DATE_FLOOR = '1900-01-01'
const CENSUS_YEAR_MIN = 1948
const CENSUS_YEAR_MAX = 2026
const FALLBACK_CAPTURED_AT = '2026-12-30T00:00:00Z'

/** Strictly banned Wikidata QID: Q21198342 is "manga series", NOT software suite. */
export const BANNED_WIKIDATA_QIDS = new Set(['Q21198342'])

const buildMinYearSparql = (qid: string): string => {
  if (BANNED_WIKIDATA_QIDS.has(qid)) {
    throw new Error(`Banned Wikidata QID "${qid}": not a software class (Q21198342 is manga series)`)
  }
  return `SELECT ?year (COUNT(?item) AS ?count) WHERE { { SELECT ?item (MIN(YEAR(?d)) AS ?year) WHERE { ?item wdt:P31 wd:${qid} . ?item (wdt:P577|wdt:P571) ?d . } GROUP BY ?item } FILTER(?year >= ${CENSUS_YEAR_MIN} && ?year <= ${CENSUS_YEAR_MAX}) } GROUP BY ?year ORDER BY ?year`
}

const buildP1733Sparql = (): string =>
  `SELECT ?year (COUNT(DISTINCT ?item) AS ?count) WHERE { ?item wdt:P1733 ?id . ?item wdt:P577 ?d . BIND(YEAR(?d) AS ?year) FILTER(?year >= 2003 && ?year <= ${CENSUS_YEAR_MAX}) } GROUP BY ?year ORDER BY ?year`

const encodeSparqlUrl = (query: string): string =>
  `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`

export interface WikidataSeriesSpec {
  readonly kind: 'wikidata'
  readonly source_id: string
  readonly qidOrProp: string
  readonly metric_name: string
  readonly metric_short: string
  readonly segment: SoftwareSegment
  readonly title: string
  readonly sparql: string
  readonly slug: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly fallbackPublishedAt: string
}

export interface InternetArchiveSeriesSpec {
  readonly kind: 'internet_archive'
  readonly source_id: string
  readonly query: string
  readonly totalUrl: string
  readonly metric_name: string
  readonly metric_short: string
  readonly segment: SoftwareSegment
  readonly title: string
  readonly slug: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly fallbackPublishedAt: string
}

export interface ChmTimelineSpec {
  readonly kind: 'chm'
  readonly source_id: string
  readonly url: string
  readonly metric_name: string
  readonly metric_short: string
  readonly segment: SoftwareSegment
  readonly title: string
  readonly slug: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly fallbackPublishedAt: string
}

export interface OpenAlexSoftwareSpec {
  readonly kind: 'openalex'
  readonly source_id: string
  readonly openAlexId: string
  readonly expectedDoi: string
  readonly fallbackTitle: string
  readonly fallbackAuthors: string
  readonly fallbackPublishedAt: string
  readonly slug: string
}

export interface SteamSourceSpec {
  readonly kind: 'steam'
  readonly source_id: string
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html'
  readonly httpProviderId: 'gamalytic-steam' | 'valve-steam'
}

export interface IeeeSourceSpec {
  readonly kind: 'ieee'
  readonly source_id: string
  readonly url: string
  readonly title: string
  readonly metric_name: string
  readonly metric_short: string
  readonly segment: SoftwareSegment
  readonly slug: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly fallbackPublishedAt: string
}

export type SoftwareCensusPrewebSourceSpec =
  | WikidataSeriesSpec
  | InternetArchiveSeriesSpec
  | SteamSourceSpec
  | ChmTimelineSpec
  | IeeeSourceSpec
  | OpenAlexSoftwareSpec

export const WIKIDATA_SPECS: readonly WikidataSeriesSpec[] = [
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q7397-software',
    qidOrProp: 'Q7397',
    metric_name: 'wikidata_q7397_software_releases',
    metric_short: 'q7397-sw',
    segment: 'desktop_creative_os_devtools',
    title: 'Wikidata SPARQL Annual First-Release Census: Software (wd:Q7397, 1948-2026)',
    sparql: buildMinYearSparql('Q7397'),
    slug: 'wd-q7397-software',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q7397 (software) assigned to MIN(YEAR(P577|P571)) publication or inception year; excludes Q21198342 (manga series). Unit: encyclopedic Wikidata items.',
    left_truncation_caveat:
      'Severe bilateral distortion: pre-1990 commercial/internal software is heavily left-truncated by missing Wikipedia notability, while 2025-2026 spikes reflect self-entered AI-SaaS listings and right-side cataloging lag.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q9135-os',
    qidOrProp: 'Q9135',
    metric_name: 'wikidata_q9135_operating_system_releases',
    metric_short: 'q9135-os',
    segment: 'desktop_creative_os_devtools',
    title: 'Wikidata SPARQL Annual First-Release Census: Operating Systems (wd:Q9135, 1948-2026)',
    sparql: buildMinYearSparql('Q9135'),
    slug: 'wd-q9135-os',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q9135 (operating system) assigned to MIN(YEAR(P577|P571)) earliest publication or inception date. Unit: distinct encyclopedic OS entries, not active install counts.',
    left_truncation_caveat:
      'Left-truncated for 1950s-1970s proprietary mainframe and minicomputer monitors lacking surviving public documentation; right-truncated in 2024-2026 due to editorial review and delayed Wikipedia page creation.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q9143-lang',
    qidOrProp: 'Q9143',
    metric_name: 'wikidata_q9143_programming_language_releases',
    metric_short: 'q9143-lang',
    segment: 'desktop_creative_os_devtools',
    title: 'Wikidata SPARQL Annual First-Release Census: Programming Languages (wd:Q9143, 1948-2026)',
    sparql: buildMinYearSparql('Q9143'),
    slug: 'wd-q9143-lang',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q9143 (programming language) assigned to MIN(YEAR(P577|P571)) initial release or design year. Unit: distinct encyclopedic language items.',
    left_truncation_caveat:
      'Left-truncated for early 1950s-1970s internal aerospace, defense, and academic assemblers/DSLs; right-truncated in 2023-2026 because new languages rarely achieve encyclopedic notability immediately.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q166142-app',
    qidOrProp: 'Q166142',
    metric_name: 'wikidata_q166142_application_software_releases',
    metric_short: 'q166142-app',
    segment: 'desktop_creative_os_devtools',
    title: 'Wikidata SPARQL Annual First-Release Census: Application Software (wd:Q166142, 1948-2026)',
    sparql: buildMinYearSparql('Q166142'),
    slug: 'wd-q166142-app',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q166142 (application software) assigned to MIN(YEAR(P577|P571)) earliest release/inception year. Subset taxonomy may overlap P31=Q7397; never sum across Wikidata classes.',
    left_truncation_caveat:
      'Heavily left-truncated for pre-1990 shrink-wrapped desktop utilities and enterprise tools with poor historical coverage; right-side 2024-2026 counts mix notable releases with promotional AI-app additions and lag.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q341-free-sw',
    qidOrProp: 'Q341',
    metric_name: 'wikidata_q341_free_software_releases',
    metric_short: 'q341-oss',
    segment: 'oss_local_first',
    title: 'Wikidata SPARQL Annual First-Release Census: Free Software (wd:Q341, 1948-2026)',
    sparql: buildMinYearSparql('Q341'),
    slug: 'wd-q341-free-sw',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q341 (free software) assigned to MIN(YEAR(P577|P571)) earliest release/inception year. Unit: encyclopedic free-software items; overlaps Q7397/Q166142 and omits millions of GitHub repos.',
    left_truncation_caveat:
      'Left-truncated prior to the 1983-1991 GNU/Linux institutionalization of free-software licensing; severely right-truncated post-2020 relative to Software Heritage/GitHub package volumes due to strict notability thresholds.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-q7889-video-game',
    qidOrProp: 'Q7889',
    metric_name: 'wikidata_q7889_video_game_releases',
    metric_short: 'q7889-game',
    segment: 'games_drm_storefronts',
    title: 'Wikidata SPARQL Annual First-Release Census: Video Games (wd:Q7889, 1948-2026)',
    sparql: buildMinYearSparql('Q7889'),
    slug: 'wd-q7889-video-game',
    sampling_frame_notes:
      'Wikidata CC0 items typed P31=Q7889 (video game) assigned to MIN(YEAR(P577|P571)) first publication/inception year. Unit: distinct encyclopedic video-game items, heavily influenced by bot imports from MobyGames/IGDB.',
    left_truncation_caveat:
      'Left-truncated for 1950s-1980s mainframe, BASIC type-in, and regional microcomputer titles; sharp right-truncation in 2024-2026 because community/bot cataloging lags actual digital storefront releases by 12-36 months.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'wikidata',
    source_id: 'src-p1001-wd-p1733-steam-appid',
    qidOrProp: 'P1733',
    metric_name: 'wikidata_p1733_steam_linked_items',
    metric_short: 'p1733-steam',
    segment: 'games_drm_storefronts',
    title: 'Wikidata SPARQL Annual Steam-Linked Items Census (wdt:P1733, 2003-2026)',
    sparql: buildP1733Sparql(),
    slug: 'wd-p1733-steam-appid',
    sampling_frame_notes:
      'Wikidata CC0 items carrying property P1733 (Steam App ID) grouped via COUNT(DISTINCT ?item) per YEAR(P577). Fast query avoids MIN(YEAR) timeout; ~4.3% multi-year port/early-access overlap across years.',
    left_truncation_caveat:
      'Early 2003-2010 counts reflect small curated Steam catalogs; extreme 2025-2026 right-truncation (~84%-85% cataloging lag vs. Gamalytic live Steam totals) must never be misread as declining game supply.',
    fallbackPublishedAt: '2026-12-30'
  }
]

export const INTERNET_ARCHIVE_SPECS: readonly InternetArchiveSeriesSpec[] = [
  {
    kind: 'internet_archive',
    source_id: 'src-p1001-ia-mediatype-software',
    query: 'mediatype:software',
    totalUrl: 'https://archive.org/advancedsearch.php?q=mediatype%3Asoftware&rows=0&output=json',
    metric_name: 'ia_mediatype_software_items_by_year',
    metric_short: 'ia-sw',
    segment: 'desktop_creative_os_devtools',
    title: 'Internet Archive Exact Solr Annual Software Items Census (mediatype:software, 1948-2026)',
    slug: 'ia-mediatype-software',
    sampling_frame_notes:
      'Exact Solr numFound (rows=0, zero ES bucket error) for query "mediatype:software AND year:YYYY" on archive.org/advancedsearch.php. Unit: uploaded archival items (includes ROMs, ISOs, patches, magazines, duplicates).',
    left_truncation_caveat:
      'Pre-1990 left-truncation reflects lost physical media; 2005-2015 trough reflects DRM/cloud/SaaS archival opacity rather than output collapse; post-2022 counts reflect upload-lag, copyright takedowns, and software-deposit bias.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'internet_archive',
    source_id: 'src-p1001-ia-softwarelibrary',
    query: 'collection:softwarelibrary',
    totalUrl:
      'https://archive.org/advancedsearch.php?q=collection%3Asoftwarelibrary+AND+year%3A%5B1948+TO+2026%5D&rows=0&output=json',
    metric_name: 'ia_softwarelibrary_items_by_year',
    metric_short: 'ia-lib',
    segment: 'desktop_creative_os_devtools',
    title: 'Internet Archive Exact Solr Software Library Collection Census (collection:softwarelibrary, 1948-2026)',
    slug: 'ia-softwarelibrary',
    sampling_frame_notes:
      'Exact Solr numFound (rows=0) for curated "collection:softwarelibrary AND year:YYYY" on archive.org/advancedsearch.php. Subset of mediatype:software focused on emulated historical releases; never sum with mediatype:software.',
    left_truncation_caveat:
      'Severe left-truncation for unemulatable pre-1980 mainframe hardware; sharp 2000-2026 right-truncation driven by DRM, copyright clearance limits, and modern browser/cloud software being unarchivable as standalone binaries.',
    fallbackPublishedAt: '2026-12-30'
  }
]

export const STEAM_SPECS: readonly SteamSourceSpec[] = [
  {
    kind: 'steam',
    source_id: 'src-p1001-gamalytic-steam-stats',
    source_kind: 'dataset',
    url: 'https://api.gamalytic.com/steam-games/stats',
    license_spdx: 'LicenseRef-Gamalytic-Public-API',
    title: 'Gamalytic Public Steam Games Stats API (2003-2026 Releases & Lifetime Revenue Distribution)',
    authors_or_org: 'Gamalytic',
    fallbackPublishedAt: '2026-12-30',
    slug: 'gamalytic-steam-stats',
    extension: 'json',
    httpProviderId: 'gamalytic-steam'
  },
  {
    kind: 'steam',
    source_id: 'src-p1001-steam-store-search-games',
    source_kind: 'dataset',
    url: 'https://store.steampowered.com/search/results/?query=&start=0&count=1&category1=998&infinite=1',
    license_spdx: 'LicenseRef-Valve-Steam-Store',
    title: 'Valve Steam Store Search API: Cumulative Listed Games (category1=998)',
    authors_or_org: 'Valve Corporation (Steam)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'steam-search-games',
    extension: 'json',
    httpProviderId: 'valve-steam'
  },
  {
    kind: 'steam',
    source_id: 'src-p1001-steam-store-search-software',
    source_kind: 'dataset',
    url: 'https://store.steampowered.com/search/results/?query=&start=0&count=1&category1=994&infinite=1',
    license_spdx: 'LicenseRef-Valve-Steam-Store',
    title: 'Valve Steam Store Search API: Cumulative Listed Software Apps (category1=994)',
    authors_or_org: 'Valve Corporation (Steam)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'steam-search-software',
    extension: 'json',
    httpProviderId: 'valve-steam'
  },
  {
    kind: 'steam',
    source_id: 'src-p1001-steamworks-yir-2024',
    source_kind: 'lab_blog',
    url: 'https://store.steampowered.com/news/group/4145017/view/751641001553035271',
    license_spdx: 'LicenseRef-Valve-Steamworks',
    title: 'Steam Year In Review 2024 (Valve Steamworks Official Partner Event)',
    authors_or_org: 'Valve Corporation (Steamworks)',
    fallbackPublishedAt: '2025-03-13',
    slug: 'steamworks-yir-2024',
    extension: 'html',
    httpProviderId: 'valve-steam'
  },
  {
    kind: 'steam',
    source_id: 'src-p1001-steamworks-yir-2025',
    source_kind: 'lab_blog',
    url: 'https://store.steampowered.com/news/group/4145017/view/528746884222682052',
    license_spdx: 'LicenseRef-Valve-Steamworks',
    title: 'Steam Year In Review 2025 (Valve Steamworks Official Partner Event)',
    authors_or_org: 'Valve Corporation (Steamworks)',
    fallbackPublishedAt: '2026-03-06',
    slug: 'steamworks-yir-2025',
    extension: 'html',
    httpProviderId: 'valve-steam'
  }
]

export const CHM_SPECS: readonly ChmTimelineSpec[] = [
  {
    kind: 'chm',
    source_id: 'src-p1001-chm-software-languages',
    url: 'https://www.computerhistory.org/timeline/software-languages/',
    metric_name: 'chm_software_languages_milestones',
    metric_short: 'chm-lang',
    segment: 'desktop_creative_os_devtools',
    title: 'Computer History Museum Timeline: Software & Languages (1948-2014)',
    slug: 'chm-software-languages',
    sampling_frame_notes:
      'Computer History Museum curated editorial timeline entries parsed from static HTML anchor cards (1948-2026 window). Unit: museum-selected landmark software/language milestones, not population launch counts.',
    left_truncation_caveat:
      'Curatorial selection bias excludes routine commercial releases across all eras; hard right-truncation stops at 2014 with zero coverage of modern cloud-native or 2023-2026 AI-era software releases.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'chm',
    source_id: 'src-p1001-chm-graphics-games',
    url: 'https://www.computerhistory.org/timeline/graphics-games/',
    metric_name: 'chm_graphics_games_milestones',
    metric_short: 'chm-games',
    segment: 'games_drm_storefronts',
    title: 'Computer History Museum Timeline: Graphics & Games (1951-2013)',
    slug: 'chm-graphics-games',
    sampling_frame_notes:
      'Computer History Museum curated editorial timeline entries parsed from static HTML anchor cards (1948-2026 window). Unit: museum-selected computer graphics and video game milestones, never pool with Steam counts.',
    left_truncation_caveat:
      'Curatorial museum spotlight favors US/Japanese hardware and flagship titles (left-truncating early global hobbyist works); hard right-truncation terminates at 2013, omitting digital-storefront explosion.',
    fallbackPublishedAt: '2026-12-30'
  },
  {
    kind: 'chm',
    source_id: 'src-p1001-chm-networking-web',
    url: 'https://www.computerhistory.org/timeline/networking-the-web/',
    metric_name: 'chm_networking_web_milestones',
    metric_short: 'chm-net',
    segment: 'b2b_web_saas',
    title: 'Computer History Museum Timeline: Networking & The Web (1949-2009)',
    slug: 'chm-networking-web',
    sampling_frame_notes:
      'CHM curated pre-web networking, timesharing, ARPANET, and early WWW infrastructure milestones providing foundational Ring 2C SaaS lineage (NOT modern B2B SaaS company launches; see P10.02/P10.04 for SaaS supply).',
    left_truncation_caveat:
      'Focuses on landmark packet/protocol breakthroughs rather than commercial B2B products; hard curatorial right-truncation terminates at 2009, completely omitting mobile-cloud and 2023-2026 AI SaaS waves.',
    fallbackPublishedAt: '2026-12-30'
  }
]

export const IEEE_SPEC: IeeeSourceSpec = {
  kind: 'ieee',
  source_id: 'src-p1001-wp-ieee-milestones',
  url: 'https://en.wikipedia.org/w/api.php?action=parse&page=List_of_IEEE_Milestones&prop=wikitext&format=json',
  title: 'Wikipedia List of IEEE Milestones (CC-BY-SA-4.0, Computing & Software Filtered Subset)',
  metric_name: 'ieee_computing_software_milestones',
  metric_short: 'ieee-sw',
  segment: 'desktop_creative_os_devtools',
  slug: 'wp-ieee-milestones',
  sampling_frame_notes:
    'Wikipedia MediaWiki API wikitext (CC-BY-SA-4.0) substitute for Akamai-gated ieee.org and Cloudflare-403 ethw.org; strictly filtered to computing, software, compiler, OS, and networking milestones (excludes power/medical/radar).',
  left_truncation_caveat:
    'IEEE Milestones require a statutory 25-year maturity window prior to plaque dedication, creating severe right-truncation (latest computing entries end ~1996-2000); honors landmark engineering rather than software launch volume.',
  fallbackPublishedAt: '2026-12-30'
}

export const OPENALEX_SPECS: readonly OpenAlexSoftwareSpec[] = [
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-mahoney-2008',
    openAlexId: 'W1984165546',
    expectedDoi: '10.1109/mahc.2008.55',
    fallbackTitle: 'What Makes the History of Software Hard',
    fallbackAuthors: 'Michael S. Mahoney (IEEE Annals of the History of Computing)',
    fallbackPublishedAt: '2008-07-01',
    slug: 'oa-w1984165546-mahoney-2008'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-visicalc-2007',
    openAlexId: 'W4234894079',
    expectedDoi: '10.1109/mahc.2007.4338439',
    fallbackTitle: 'The Creation and the Demise of VisiCalc',
    fallbackAuthors: 'Burt Grad (IEEE Annals of the History of Computing)',
    fallbackPublishedAt: '2007-07-01',
    slug: 'oa-w4234894079-visicalc-2007'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-mowery-1996',
    openAlexId: 'W4388148345',
    expectedDoi: '10.1093/oso/9780195094107.003.0002',
    fallbackTitle: 'The U.S. Software Industry: An Analysis and Interpretive History',
    fallbackAuthors: 'David C. Mowery (Oxford University Press)',
    fallbackPublishedAt: '1996-02-29',
    slug: 'oa-w4388148345-mowery-1996'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-buxmann-2012',
    openAlexId: 'W2484718575',
    expectedDoi: '10.1007/978-3-642-31510-7',
    fallbackTitle: 'The Software Industry: Economic Principles, Strategies, Perspectives',
    fallbackAuthors: 'Peter Buxmann, Heiner Diefenbach, Thomas Hess (Springer)',
    fallbackPublishedAt: '2012-09-12',
    slug: 'oa-w2484718575-buxmann-2012'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-ceruzzi-2021',
    openAlexId: 'W3199076051',
    expectedDoi: '10.7551/mitpress/11436.001.0001',
    fallbackTitle: 'A New History of Modern Computing',
    fallbackAuthors: 'Paul E. Ceruzzi (MIT Press)',
    fallbackPublishedAt: '2021-09-14',
    slug: 'oa-w3199076051-ceruzzi-2021'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-rietveld-schilling-2020',
    openAlexId: 'W3094470929',
    expectedDoi: '10.1177/0149206320969791',
    fallbackTitle: 'Platform Competition: A Systematic and Interdisciplinary Review of the Literature',
    fallbackAuthors: 'Joost Rietveld, Melissa A. Schilling (Journal of Management)',
    fallbackPublishedAt: '2020-11-27',
    slug: 'oa-w3094470929-rietveld-schilling-2020'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-meyerson-spn-2017',
    openAlexId: 'W2613987520',
    expectedDoi: '10.1045/may2017-meyerson',
    fallbackTitle:
      'The Software Preservation Network (SPN): A Community Effort to Ensure Long Term Access to Digital Cultural Heritage',
    fallbackAuthors: 'Jessica Meyerson et al. (D-Lib Magazine)',
    fallbackPublishedAt: '2017-05-01',
    slug: 'oa-w2613987520-meyerson-spn-2017'
  },
  {
    kind: 'openalex',
    source_id: 'src-p1001-oa-backus-1978',
    openAlexId: 'W2172307690',
    expectedDoi: '10.1145/359576.359579',
    fallbackTitle:
      'Can programming be liberated from the von Neumann style? A functional style and its algebra of programs',
    fallbackAuthors: 'John Backus (Communications of the ACM)',
    fallbackPublishedAt: '1978-08-01',
    slug: 'oa-w2172307690-backus-1978'
  }
]

/** All 26 unique, non-colliding src-p1001-* PrimarySource specifications. */
export const SOFTWARE_CENSUS_PREWEB_SOURCES: readonly SoftwareCensusPrewebSourceSpec[] = [
  ...WIKIDATA_SPECS,
  ...INTERNET_ARCHIVE_SPECS,
  ...STEAM_SPECS,
  ...CHM_SPECS,
  IEEE_SPEC,
  ...OPENALEX_SPECS
]

export const classifyEra = (year: number, isSnapshot = false): SoftwareEraClass => {
  if (isSnapshot) return 'spanning'
  return year <= 2022 ? 'pre_ai' : 'ai_era'
}

const makeRecordId = (registry: SoftwareRegistrySource, metricShort: string, period: string): string =>
  `sws-${registry.replace(/_/g, '-')}-${metricShort}-${period}`

const round2 = (n: number): number => Math.round(n * 100) / 100

export interface YearCount {
  readonly year: number
  readonly count: number
}

interface WikidataSparqlJson {
  readonly results?: {
    readonly bindings?: readonly {
      readonly year?: { readonly value?: string }
      readonly count?: { readonly value?: string }
    }[]
  }
}

export const parseWikidataYearCounts = (
  rawJsonText: string,
  minYear = CENSUS_YEAR_MIN,
  maxYear = CENSUS_YEAR_MAX
): YearCount[] => {
  const parsed = JSON.parse(rawJsonText) as WikidataSparqlJson
  const bindings = parsed.results?.bindings ?? []
  const byYear = new Map<number, number>()
  for (const row of bindings) {
    const yearRaw = Number(row.year?.value)
    const countRaw = Number(row.count?.value)
    if (!Number.isInteger(yearRaw) || !Number.isFinite(countRaw) || countRaw < 0) continue
    if (yearRaw < minYear || yearRaw > maxYear) continue
    byYear.set(yearRaw, (byYear.get(yearRaw) ?? 0) + countRaw)
  }
  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }))
}

interface InternetArchiveSolrJson {
  readonly response?: {
    readonly numFound?: number
  }
}

export const parseInternetArchiveNumFound = (rawJsonText: string): number => {
  const parsed = JSON.parse(rawJsonText) as InternetArchiveSolrJson
  const numFound = parsed.response?.numFound
  if (typeof numFound !== 'number' || !Number.isFinite(numFound) || numFound < 0) {
    throw new Error(`Invalid Internet Archive Solr numFound payload: ${rawJsonText.slice(0, 200)}`)
  }
  return Math.trunc(numFound)
}

interface GamalyticStatsJson {
  readonly numberOfGames?: number
  readonly revenueDistribution?: Readonly<Record<string, number>>
  readonly salesDistribution?: Readonly<Record<string, number>>
  readonly timeDistribution?: Readonly<Record<string, number>>
  readonly revenueQuartals?: Readonly<Record<string, number>>
}

export interface GamalyticParsed {
  readonly numberOfGames: number
  readonly annualReleases: YearCount[]
  readonly medianLifetimeRevenueUsd: number
  readonly under1kUsdSharePct: number
  readonly under100CopiesSharePct: number
}

export const parseGamalyticSteamStats = (rawJsonText: string): GamalyticParsed => {
  const parsed = JSON.parse(rawJsonText) as GamalyticStatsJson
  const numberOfGames = parsed.numberOfGames
  if (typeof numberOfGames !== 'number' || !Number.isFinite(numberOfGames) || numberOfGames <= 0) {
    throw new Error('Gamalytic stats payload missing positive numberOfGames')
  }
  const timeDist = parsed.timeDistribution ?? {}
  const byYear = new Map<number, number>()
  for (const [dateLabel, count] of Object.entries(timeDist)) {
    const m = dateLabel.match(/\b(19\d{2}|20\d{2})\b/)
    if (!m?.[1] || typeof count !== 'number' || !Number.isFinite(count) || count < 0) continue
    const year = Number(m[1])
    if (year < 2003 || year > CENSUS_YEAR_MAX) continue
    byYear.set(year, (byYear.get(year) ?? 0) + Math.trunc(count))
  }
  const annualReleases = [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }))
  const medianRaw = parsed.revenueQuartals?.['50%']
  if (typeof medianRaw !== 'number' || !Number.isFinite(medianRaw) || medianRaw < 0) {
    throw new Error('Gamalytic stats payload missing revenueQuartals["50%"]')
  }
  const under1kRaw = parsed.revenueDistribution?.['<$1k']
  const under100CopiesRaw = parsed.salesDistribution?.['<100']
  if (typeof under1kRaw !== 'number' || under1kRaw < 0) {
    throw new Error('Gamalytic stats payload missing revenueDistribution["<$1k"]')
  }
  if (typeof under100CopiesRaw !== 'number' || under100CopiesRaw < 0) {
    throw new Error('Gamalytic stats payload missing salesDistribution["<100"]')
  }
  return {
    numberOfGames: Math.trunc(numberOfGames),
    annualReleases,
    medianLifetimeRevenueUsd: round2(medianRaw),
    under1kUsdSharePct: round2((under1kRaw / numberOfGames) * 100),
    under100CopiesSharePct: round2((under100CopiesRaw / numberOfGames) * 100)
  }
}

interface ValveSearchJson {
  readonly success?: number
  readonly total_count?: number
}

export const parseValveStoreSearchCount = (rawJsonText: string): number => {
  const parsed = JSON.parse(rawJsonText) as ValveSearchJson
  if (parsed.success !== 1 || typeof parsed.total_count !== 'number' || !Number.isFinite(parsed.total_count)) {
    throw new Error(`Invalid Valve Steam Store Search JSON: ${rawJsonText.slice(0, 200)}`)
  }
  if (parsed.total_count < 0) {
    throw new Error(`Negative Valve Steam Store Search total_count: ${parsed.total_count}`)
  }
  return Math.trunc(parsed.total_count)
}

export const parseChmTimelineMilestones = (
  html: string,
  minYear = CENSUS_YEAR_MIN,
  maxYear = CENSUS_YEAR_MAX
): YearCount[] => {
  const rx = /<a\s+class="link"\s+href="\/timeline\/(\d{4})\/#([a-f0-9]+)">\s*<h2\s+class="title">([\s\S]*?)<\/h2>/gi
  const seenIds = new Set<string>()
  const byYear = new Map<number, number>()
  for (const match of html.matchAll(rx)) {
    const yearStr = match[1]
    const anchorId = match[2]
    if (!yearStr || !anchorId || seenIds.has(anchorId)) continue
    seenIds.add(anchorId)
    const year = Number(yearStr)
    if (!Number.isInteger(year) || year < minYear || year > maxYear) continue
    byYear.set(year, (byYear.get(year) ?? 0) + 1)
  }
  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }))
}

const IEEE_COMPUTING_INCLUDE_RE =
  /\b(computer|computing|compiler|automatic programming|ramac|virtual memory|object-oriented|ascii|basic\b|computer graphics|interactive video game|shakey|dialog online|xerox alto|ethernet|packet network|packet radio|aloha|cp\/m|operating system|transmission control protocol|tcp\b|speech coding|lempel|data compression|risc|ieee 802|renderman|tron\b|floating-point|sparc|wavelan|wi-fi|pagerank|google|qr code|geographic information system|barcode|adsl|broadband internet|usb|universal serial bus|microcomputer|digital signal processor|dadda multiplier|mobile intelligent robot|online systems|watson research|apollo guidance)\b/i

const IEEE_COMPUTING_EXCLUDE_RE =
  /\b(pacemaker|tomography|mri\b|nuclear magnetic resonance|cyclotron|proton beam|superconduct|hydropower|hydroelectric|transmission system|hvdc|surge arrester|converter station|reactor|lunar laser|rocket|spacecraft|mercury|telescope|radiotelescope|radar|microwave|satellite|submarine|tat-1|tat-8|tpc-1|solar|photovoltaic|prius|hybrid vehicle|air conditioner|shinkansen|bullet train|watch|wristwatch|vhs|videotape|compact disc|photomultiplier|camera|television|hdtv|broadcast|fax|facsimile|optical fiber|fiber optic|fibre bragg|laser|lcd|tft|mlcc|capacitor|hemt|thyristor|rectifier|eeprom|silicon valley|planar process|transistor|integrated circuit|photolithography|clock|parametron|calculator|submersible|gravitational|fluorescen|brain signals|human rescue|heat-tracing|emergency warning|antenna|cdma|display system|ceramic|shannon scheme|fingerprint)\b/i

interface MediaWikiParseJson {
  readonly parse?: {
    readonly wikitext?: {
      readonly '*'?: string
    }
  }
}

const stripWikitext = (raw: string): string =>
  raw
    .replace(/\{\{efn\|.*?\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/''/g, '')
    .trim()

export const parseWikipediaIeeeComputingMilestones = (
  rawJsonText: string,
  minYear = CENSUS_YEAR_MIN,
  maxYear = CENSUS_YEAR_MAX
): { readonly counts: YearCount[]; readonly matchedTitles: string[] } => {
  const parsed = JSON.parse(rawJsonText) as MediaWikiParseJson
  const wikitext = parsed.parse?.wikitext?.['*'] ?? ''
  if (wikitext.length === 0) {
    throw new Error('Wikipedia MediaWiki parse JSON missing wikitext body')
  }
  const byYear = new Map<number, number>()
  const matchedTitles: string[] = []
  for (const rawLine of wikitext.split('\n')) {
    const trimmed = rawLine.trim()
    const match = trimmed.match(/^\*\s*(\d{4})\b/)
    if (!match?.[1]) continue
    const year = Number(match[1])
    if (year < minYear || year > maxYear) continue
    const clean = stripWikitext(trimmed.replace(/^\*\s*/, ''))
    if (!IEEE_COMPUTING_INCLUDE_RE.test(clean) || IEEE_COMPUTING_EXCLUDE_RE.test(clean)) continue
    matchedTitles.push(clean)
    byYear.set(year, (byYear.get(year) ?? 0) + 1)
  }
  const counts = [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }))
  return { counts, matchedTitles }
}

interface OpenAlexWorkJson {
  readonly doi?: string | null
  readonly title?: string | null
  readonly display_name?: string | null
  readonly publication_date?: string | null
  readonly cited_by_count?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
  readonly authorships?: readonly {
    readonly author?: { readonly display_name?: string | null }
  }[]
  readonly primary_location?: {
    readonly source?: { readonly display_name?: string | null } | null
  } | null
}

const formatAuthorsFromOpenAlex = (work: OpenAlexWorkJson, fallback: string): string => {
  const names = (work.authorships ?? []).map((a) => a.author?.display_name?.trim() ?? '').filter((n) => n.length > 0)
  if (names.length === 0) return fallback
  const venue = work.primary_location?.source?.display_name?.trim()
  const authorList = names.length > 4 ? `${names.slice(0, 3).join(', ')} et al.` : names.join(', ')
  return venue ? `${authorList} (${venue})` : authorList
}

export const parseOpenAlexSoftwareWork = (
  spec: OpenAlexSoftwareSpec,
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
  const citationCount =
    typeof work.cited_by_count === 'number' && Number.isInteger(work.cited_by_count) && work.cited_by_count >= 0
      ? work.cited_by_count
      : null
  return {
    source_id: spec.source_id,
    source_kind: 'paper',
    title,
    authors_or_org: formatAuthorsFromOpenAlex(work, spec.fallbackAuthors),
    published_at: publishedAt,
    captured_at: fetchedAt,
    canonical_url: url,
    wayback_url: null,
    license_spdx: 'CC0-1.0',
    storage_mode: 'metadata_only',
    content_sha256: sha256,
    local_path: null,
    citation_count: citationCount,
    citation_velocity_per_yr: computeVelocityFromOpenAlex(work)
  }
}

const fetchWithSafeFallback = async (
  ctx: SyncContext,
  opts: {
    readonly providerId: string
    readonly url: string
    readonly slug: string
    readonly extension: 'json' | 'html'
    readonly headers: Readonly<Record<string, string>>
    readonly timeoutMs: number
  }
) => {
  try {
    return await ctx.http.fetch({
      providerId: opts.providerId,
      url: opts.url,
      slug: opts.slug,
      extension: opts.extension,
      headers: opts.headers,
      timeoutMs: opts.timeoutMs,
      signal: ctx.signal
    })
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return null
    }
    throw err
  }
}

const makeAnnualRow = (params: {
  readonly registry_source: SoftwareRegistrySource
  readonly segment: SoftwareSegment
  readonly metric_name: string
  readonly metric_short: string
  readonly year: number
  readonly value: number
  readonly unit: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly evidence_tier: SoftwareSupplySeries['evidence_tier']
  readonly source_id: string
}): SoftwareSupplySeries => {
  const period = String(params.year)
  return {
    record_id: makeRecordId(params.registry_source, params.metric_short, period),
    registry_source: params.registry_source,
    segment: params.segment,
    era_class: classifyEra(params.year, false),
    period,
    metric_name: params.metric_name,
    value: params.value,
    unit: params.unit,
    sampling_frame_notes: params.sampling_frame_notes,
    left_truncation_caveat: params.left_truncation_caveat,
    evidence_tier: params.evidence_tier,
    source_id: params.source_id
  }
}

const makeSnapshotRow = (params: {
  readonly registry_source: SoftwareRegistrySource
  readonly segment: SoftwareSegment
  readonly metric_name: string
  readonly metric_short: string
  readonly value: number
  readonly unit: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly evidence_tier: SoftwareSupplySeries['evidence_tier']
  readonly source_id: string
}): SoftwareSupplySeries => ({
  record_id: makeRecordId(params.registry_source, params.metric_short, '2026'),
  registry_source: params.registry_source,
  segment: params.segment,
  era_class: classifyEra(2026, true),
  period: '2026',
  metric_name: params.metric_name,
  value: params.value,
  unit: params.unit,
  sampling_frame_notes: params.sampling_frame_notes,
  left_truncation_caveat: params.left_truncation_caveat,
  evidence_tier: params.evidence_tier,
  source_id: params.source_id
})

const runBounded = async <T, R>(
  items: readonly T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> => {
  const results = new Array<R>(items.length)
  let nextIndex = 0
  const workerCount = Math.max(1, Math.min(concurrency, items.length))
  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < items.length) {
      const idx = nextIndex
      nextIndex += 1
      const item = items[idx]
      if (item === undefined) continue
      results[idx] = await fn(item)
    }
  })
  await Promise.all(workers)
  return results
}

/**
 * Builds zero-auth Adapter #71 (`software-census-preweb`, Ring 2C — Paper X, P10.01).
 * Queries 4 open non-WAF census families + 8 DOI-locked OpenAlex CC0 software-history works
 * (26 unique non-colliding src-p1001-* metadata_only sources; zero synthetic SHAs; zero WAF bypass).
 */
export const buildSoftwareCensusPrewebAdapter = (): SyncAdapter => ({
  id: 'software-census-preweb',
  providerId: SOFTWARE_CENSUS_PREWEB_PROVIDER_ID,
  description:
    'P10.01 Pre-web, desktop & video game annual software release census (Wikidata Q7397/Q9135/Q9143/Q166142/Q341/Q7889/P1733, IA exact Solr, Gamalytic/Valve Steam, CHM/IEEE milestones + 8 OpenAlex CC0 works)',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    const series: SoftwareSupplySeries[] = []

    // 1. Wikidata SPARQL (7 sequential single-class queries; Q21198342 strictly banned)
    for (const spec of WIKIDATA_SPECS) {
      const url = encodeSparqlUrl(spec.sparql)
      const res = await fetchWithSafeFallback(ctx, {
        providerId: 'wikidata-sparql',
        url,
        slug: spec.slug,
        extension: 'json',
        headers: {
          'User-Agent': WIKIMEDIA_USER_AGENT,
          Accept: 'application/sparql-results+json'
        },
        timeoutMs: 45_000
      })
      if (res?.status !== 200) {
        throw new Error(`Wikidata SPARQL query failed for ${spec.source_id} (status=${res?.status ?? 'blocked'})`)
      }
      const counts = parseWikidataYearCounts(res.text(), spec.qidOrProp === 'P1733' ? 2003 : CENSUS_YEAR_MIN)
      sources.push({
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: spec.title,
        authors_or_org: 'Wikidata (Wikimedia Foundation)',
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      for (const row of counts) {
        series.push(
          makeAnnualRow({
            registry_source: 'wikidata',
            segment: spec.segment,
            metric_name: spec.metric_name,
            metric_short: spec.metric_short,
            year: row.year,
            value: row.count,
            unit: 'wikidata_items',
            sampling_frame_notes: spec.sampling_frame_notes,
            left_truncation_caveat: spec.left_truncation_caveat,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: spec.source_id
          })
        )
      }
    }

    // 2. Internet Archive Exact Solr (2 total anchors + 79 x 2 annual rows=0 queries, bounded concurrency <= 4)
    const years = Array.from({ length: CENSUS_YEAR_MAX - CENSUS_YEAR_MIN + 1 }, (_, i) => CENSUS_YEAR_MIN + i)
    for (const spec of INTERNET_ARCHIVE_SPECS) {
      const totalRes = await fetchWithSafeFallback(ctx, {
        providerId: 'internet-archive-solr',
        url: spec.totalUrl,
        slug: `ia-total-${spec.slug}`,
        extension: 'json',
        headers: { 'User-Agent': WIKIMEDIA_USER_AGENT, Accept: 'application/json' },
        timeoutMs: 25_000
      })
      if (totalRes?.status !== 200) {
        throw new Error(`Internet Archive Solr total failed for ${spec.source_id}`)
      }
      parseInternetArchiveNumFound(totalRes.text())
      sources.push({
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: spec.title,
        authors_or_org: 'Internet Archive',
        published_at: spec.fallbackPublishedAt,
        captured_at: totalRes.fetchedAt,
        canonical_url: spec.totalUrl,
        wayback_url: null,
        license_spdx: 'LicenseRef-Internet-Archive-Metadata',
        storage_mode: 'metadata_only',
        content_sha256: totalRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      const annualCounts = await runBounded(years, 4, async (year) => {
        const yearQuery = encodeURIComponent(`${spec.query} AND year:${year}`)
        const url = `https://archive.org/advancedsearch.php?q=${yearQuery}&rows=0&output=json`
        const res = await fetchWithSafeFallback(ctx, {
          providerId: 'internet-archive-solr',
          url,
          slug: `${spec.slug}-${year}`,
          extension: 'json',
          headers: { 'User-Agent': WIKIMEDIA_USER_AGENT, Accept: 'application/json' },
          timeoutMs: 25_000
        })
        if (res?.status !== 200) {
          throw new Error(`Internet Archive Solr query failed for ${spec.slug} year=${year}`)
        }
        return { year, count: parseInternetArchiveNumFound(res.text()) }
      })
      for (const row of annualCounts) {
        series.push(
          makeAnnualRow({
            registry_source: 'internet_archive',
            segment: spec.segment,
            metric_name: spec.metric_name,
            metric_short: spec.metric_short,
            year: row.year,
            value: row.count,
            unit: 'archive_items',
            sampling_frame_notes: spec.sampling_frame_notes,
            left_truncation_caveat: spec.left_truncation_caveat,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: spec.source_id
          })
        )
      }
    }

    // 3. Steam (Gamalytic public API + Valve official Store Search + Steamworks Year-in-Review 2024/2025)
    for (const spec of STEAM_SPECS) {
      const res = await fetchWithSafeFallback(ctx, {
        providerId: spec.httpProviderId,
        url: spec.url,
        slug: spec.slug,
        extension: spec.extension,
        headers: {
          'User-Agent': WIKIMEDIA_USER_AGENT,
          Accept: spec.extension === 'json' ? 'application/json' : 'text/html'
        },
        timeoutMs: 25_000
      })
      if (res?.status !== 200) {
        throw new Error(`Steam fetch failed for ${spec.source_id} (status=${res?.status ?? 'blocked'})`)
      }
      sources.push({
        source_id: spec.source_id,
        source_kind: spec.source_kind,
        title: spec.title,
        authors_or_org: spec.authors_or_org,
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: spec.url,
        wayback_url: null,
        license_spdx: spec.license_spdx,
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      if (spec.source_id === 'src-p1001-gamalytic-steam-stats') {
        const g = parseGamalyticSteamStats(res.text())
        for (const row of g.annualReleases) {
          series.push(
            makeAnnualRow({
              registry_source: 'steam',
              segment: 'games_drm_storefronts',
              metric_name: 'steam_gamalytic_games_released_annual',
              metric_short: 'gamalytic-rel',
              year: row.year,
              value: row.count,
              unit: 'steam_apps',
              sampling_frame_notes:
                'Gamalytic public API timeDistribution for indexed Steam game releases (2003-2026); unit is Gamalytic-indexed Steam apps (sum omits 9-10 undated/pre-2003 items vs numberOfGames). Substitute for Cloudflare-403 steamdb.info.',
              left_truncation_caveat:
                'Steam launched in 2003 so pre-2003 PC games are excluded; excludes non-Steam console/mobile titles, delisted titles prior to indexing, and free mods. Academic economic research only; never financial or investment advice.',
              evidence_tier: 'E4_EMPIRICAL_FORENSIC',
              source_id: spec.source_id
            })
          )
        }
        series.push(
          makeSnapshotRow({
            registry_source: 'steam',
            segment: 'games_drm_storefronts',
            metric_name: 'steam_gamalytic_median_lifetime_revenue_usd',
            metric_short: 'gamalytic-med-rev',
            value: g.medianLifetimeRevenueUsd,
            unit: 'usd',
            sampling_frame_notes:
              'Gamalytic revenueQuartals["50%"] estimated median lifetime gross revenue per indexed Steam game across all release years (2003-2026 snapshot). Academic economic research only; not investment advice.',
            left_truncation_caveat:
              'Right-censored for recent 2025-2026 releases that have not yet accrued full lifetime sales; Boxleiter-style review-multiplier estimation introduces tail uncertainty on free-to-play and DLC-monetized titles.',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: spec.source_id
          }),
          makeSnapshotRow({
            registry_source: 'steam',
            segment: 'games_drm_storefronts',
            metric_name: 'steam_gamalytic_games_under_1k_usd_share_pct',
            metric_short: 'gamalytic-u1k-pct',
            value: g.under1kUsdSharePct,
            unit: 'pct',
            sampling_frame_notes:
              'Share of Gamalytic-indexed Steam games in revenueDistribution["<$1k"] divided by numberOfGames (2003-2026 cumulative snapshot). Academic economic research only; not investment advice.',
            left_truncation_caveat:
              'Includes intentionally free games and newly launched 2026 titles with immature revenue tails; mixes Steam-only lifetime estimates while omitting console, mobile, and Epic/Itch off-platform revenue.',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: spec.source_id
          }),
          makeSnapshotRow({
            registry_source: 'steam',
            segment: 'games_drm_storefronts',
            metric_name: 'steam_gamalytic_games_under_100_copies_share_pct',
            metric_short: 'gamalytic-u100-pct',
            value: g.under100CopiesSharePct,
            unit: 'pct',
            sampling_frame_notes:
              'Share of Gamalytic-indexed Steam games in salesDistribution["<100"] divided by numberOfGames (2003-2026 cumulative snapshot). Academic economic research only; not investment advice.',
            left_truncation_caveat:
              'Review-derived sales proxies exhibit wide error bars below 100 units; right-censored for 2026 launches and excludes delisted titles removed before the 2026-12-30 snapshot capture.',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: spec.source_id
          })
        )
      } else if (spec.source_id === 'src-p1001-steam-store-search-games') {
        const total = parseValveStoreSearchCount(res.text())
        series.push(
          makeSnapshotRow({
            registry_source: 'steam',
            segment: 'games_drm_storefronts',
            metric_name: 'steam_store_listed_games_cumulative',
            metric_short: 'valve-games-cum',
            value: total,
            unit: 'steam_store_listings',
            sampling_frame_notes:
              'Valve official store.steampowered.com search JSON total_count for category1=998 (games) as of 2026-12-30. Cumulative live storefront catalog including released, unreleased/coming-soon, and regional listings.',
            left_truncation_caveat:
              'Cumulative storefront stock (NOT annual flow) omits delisted historical games removed by publishers or Valve; exceeds Gamalytic indexed count because it includes unreleased/region-restricted store pages.',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: spec.source_id
          })
        )
      } else if (spec.source_id === 'src-p1001-steam-store-search-software') {
        const total = parseValveStoreSearchCount(res.text())
        series.push(
          makeSnapshotRow({
            registry_source: 'steam',
            segment: 'desktop_creative_os_devtools',
            metric_name: 'steam_store_listed_software_cumulative',
            metric_short: 'valve-sw-cum',
            value: total,
            unit: 'steam_store_listings',
            sampling_frame_notes:
              'Valve official store.steampowered.com search JSON total_count for category1=994 (non-game software utilities/creative apps) as of 2026-12-30. Cumulative live storefront catalog.',
            left_truncation_caveat:
              'Cumulative storefront stock (NOT annual flow) reflects only non-game tools choosing Steam distribution since 2012, omitting mainstream desktop apps distributed directly or via OS app stores.',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: spec.source_id
          })
        )
      }
    }

    // 4. CHM static HTML timelines (3 timelines) & Wikipedia MediaWiki IEEE Milestones (computing subset)
    for (const spec of CHM_SPECS) {
      const res = await fetchWithSafeFallback(ctx, {
        providerId: 'chm-timeline',
        url: spec.url,
        slug: spec.slug,
        extension: 'html',
        headers: { 'User-Agent': WIKIMEDIA_USER_AGENT, Accept: 'text/html' },
        timeoutMs: 25_000
      })
      if (res?.status !== 200) {
        throw new Error(`CHM timeline fetch failed for ${spec.source_id}`)
      }
      const counts = parseChmTimelineMilestones(res.text())
      sources.push({
        source_id: spec.source_id,
        source_kind: 'dataset',
        title: spec.title,
        authors_or_org: 'Computer History Museum',
        published_at: spec.fallbackPublishedAt,
        captured_at: res.fetchedAt,
        canonical_url: spec.url,
        wayback_url: null,
        license_spdx: 'LicenseRef-CHM-Timeline',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      for (const row of counts) {
        series.push(
          makeAnnualRow({
            registry_source: 'other_open_registry',
            segment: spec.segment,
            metric_name: spec.metric_name,
            metric_short: spec.metric_short,
            year: row.year,
            value: row.count,
            unit: 'curated_milestones',
            sampling_frame_notes: spec.sampling_frame_notes,
            left_truncation_caveat: spec.left_truncation_caveat,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: spec.source_id
          })
        )
      }
    }

    const ieeeRes = await fetchWithSafeFallback(ctx, {
      providerId: 'wikipedia-mediawiki',
      url: IEEE_SPEC.url,
      slug: IEEE_SPEC.slug,
      extension: 'json',
      headers: { 'User-Agent': WIKIMEDIA_USER_AGENT, Accept: 'application/json' },
      timeoutMs: 25_000
    })
    if (ieeeRes?.status !== 200) {
      throw new Error(`Wikipedia IEEE Milestones fetch failed for ${IEEE_SPEC.source_id}`)
    }
    const ieeeParsed = parseWikipediaIeeeComputingMilestones(ieeeRes.text())
    sources.push({
      source_id: IEEE_SPEC.source_id,
      source_kind: 'dataset',
      title: IEEE_SPEC.title,
      authors_or_org: 'Wikipedia / IEEE Milestones (CC-BY-SA-4.0)',
      published_at: IEEE_SPEC.fallbackPublishedAt,
      captured_at: ieeeRes.fetchedAt,
      canonical_url: IEEE_SPEC.url,
      wayback_url: null,
      license_spdx: 'CC-BY-SA-4.0',
      storage_mode: 'metadata_only',
      content_sha256: ieeeRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })
    for (const row of ieeeParsed.counts) {
      series.push(
        makeAnnualRow({
          registry_source: 'other_open_registry',
          segment: IEEE_SPEC.segment,
          metric_name: IEEE_SPEC.metric_name,
          metric_short: IEEE_SPEC.metric_short,
          year: row.year,
          value: row.count,
          unit: 'curated_milestones',
          sampling_frame_notes: IEEE_SPEC.sampling_frame_notes,
          left_truncation_caveat: IEEE_SPEC.left_truncation_caveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: IEEE_SPEC.source_id
        })
      )
    }

    // 5. 8 live-verified OpenAlex CC0 software-history & platform-economics works
    for (const spec of OPENALEX_SPECS) {
      const url = `https://api.openalex.org/works/${spec.openAlexId}`
      const res = await fetchWithSafeFallback(ctx, {
        providerId: 'openalex',
        url,
        slug: spec.slug,
        extension: 'json',
        headers: { 'User-Agent': WIKIMEDIA_USER_AGENT, Accept: 'application/json' },
        timeoutMs: 25_000
      })
      if (res?.status !== 200) {
        sources.push({
          source_id: spec.source_id,
          source_kind: 'paper',
          title: spec.fallbackTitle,
          authors_or_org: spec.fallbackAuthors,
          published_at: spec.fallbackPublishedAt,
          captured_at: res?.fetchedAt ?? FALLBACK_CAPTURED_AT,
          canonical_url: url,
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'metadata_only',
          content_sha256: null,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
        continue
      }
      sources.push(parseOpenAlexSoftwareWork(spec, res.text(), res.fetchedAt, res.sha256))
    }

    const total = sources.length + series.length
    ctx.prisma.recordIdentified(total)
    ctx.prisma.recordScreened(total)
    ctx.prisma.recordIncluded(total)

    return {
      tables: {
        sources,
        software_supply_series: series
      },
      databasesQueried: [
        'wikidata-sparql',
        'internet-archive-solr',
        'gamalytic-steam',
        'valve-steam',
        'chm-timeline',
        'wikipedia-mediawiki',
        'openalex'
      ],
      searchQueryExact: `software-census-preweb: ${sources.length} unique src-p1001-* metadata_only sources + ${series.length} software_supply_series rows across 19 metrics (1948-2026; Q21198342 banned; zero WAF bypass)`
    }
  }
})

export const softwareCensusPrewebAdapter: SyncAdapter = buildSoftwareCensusPrewebAdapter()
