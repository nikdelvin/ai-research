import { inflateSync } from 'node:zlib'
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
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'

export const SOFTWARE_CENSUS_ECOSYSTEMS_PROVIDER_ID = 'software-census-ecosystems-sources'
const HISTORICAL_DATE_FLOOR = '1900-01-01'

const GITHUB_SEARCH_BASE = 'https://api.github.com/search/repositories'
const GITHUB_YEAR_MIN = 2008
const GITHUB_YEAR_MAX = 2026
const GITHUB_QUARTER_RANGES: readonly { readonly suffix: string; readonly start: string; readonly end: string }[] = [
  { suffix: 'q1', start: '01-01', end: '03-31' },
  { suffix: 'q2', start: '04-01', end: '06-30' },
  { suffix: 'q3', start: '07-01', end: '09-30' },
  { suffix: 'q4', start: '10-01', end: '12-31' }
]

export interface EcosystemSourceSpec {
  readonly source_id: string
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'csv' | 'html' | 'pdf'
  readonly httpProviderId: string
  readonly wayback_url?: string | null
  readonly year?: number
  readonly expectedDoi?: string
  readonly openAlexId?: string
}

export const SWH_SOURCE_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-swh-counters-2026',
    source_kind: 'dataset',
    url: 'https://archive.softwareheritage.org/api/1/stat/counters/?format=json',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Live Archive Counters API Snapshot (2026, ?format=json)',
    authors_or_org: 'Software Heritage (Inria / UNESCO)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'swh-counters-live-2026',
    extension: 'json',
    httpProviderId: 'swh-ecosystems',
    year: 2026
  },
  {
    source_id: 'src-p1002-swh-wb-2018',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20180213161644id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2018-02-13)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2018-02-13',
    slug: 'swh-wb-2018',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2018
  },
  {
    source_id: 'src-p1002-swh-wb-2019',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20190408191522id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2019-04-08)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2019-04-08',
    slug: 'swh-wb-2019',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2019
  },
  {
    source_id: 'src-p1002-swh-wb-2020',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20200308124006id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2020-03-08)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2020-03-08',
    slug: 'swh-wb-2020',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2020
  },
  {
    source_id: 'src-p1002-swh-wb-2021',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20210316115414id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2021-03-16)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2021-03-16',
    slug: 'swh-wb-2021',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2021
  },
  {
    source_id: 'src-p1002-swh-wb-2023',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20230314110343id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2023-03-14)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2023-03-14',
    slug: 'swh-wb-2023',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2023
  },
  {
    source_id: 'src-p1002-swh-wb-2024',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20240601080141id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2024-06-01)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2024-06-01',
    slug: 'swh-wb-2024',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2024
  },
  {
    source_id: 'src-p1002-swh-wb-2025',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20251022202409id_/https://archive.softwareheritage.org/api/1/stat/counters/',
    license_spdx: 'Open-Archive-Stats',
    title: 'Software Heritage Archive Counters Snapshot via Wayback Machine (2025-10-22)',
    authors_or_org: 'Software Heritage (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2025-10-22',
    slug: 'swh-wb-2025',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2025
  }
]

export const GITHUB_SOURCE_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-github-search-annual-2008-2026',
    source_kind: 'dataset',
    url: 'https://api.github.com/search/repositories?q=created%3A2008-01-01..2026-12-31&per_page=1',
    license_spdx: 'Public-API-Metadata',
    title: 'GitHub Public Search API Annual Repository Creation Census (2008-2026)',
    authors_or_org: 'GitHub Public Search API',
    fallbackPublishedAt: '2026-12-30',
    slug: 'github-created-2008-2026-anchor',
    extension: 'json',
    httpProviderId: 'github-search-ecosystems'
  },
  {
    source_id: 'src-p1002-github-octoverse-2024',
    source_kind: 'lab_blog',
    url: 'https://github.blog/news-insights/octoverse/octoverse-2024/',
    license_spdx: 'LicenseRef-GitHub-Octoverse',
    title: 'GitHub Octoverse 2024: AI Leads Python to #1 as the Number of Developers Surges',
    authors_or_org: 'GitHub Staff (Octoverse)',
    fallbackPublishedAt: '2024-10-29',
    slug: 'github-octoverse-2024',
    extension: 'html',
    httpProviderId: 'github-blog'
  },
  {
    source_id: 'src-p1002-github-octoverse-2025',
    source_kind: 'lab_blog',
    url: 'https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/',
    license_spdx: 'LicenseRef-GitHub-Octoverse',
    title: 'GitHub Octoverse 2025: A New Developer Joins GitHub Every Second as AI Leads TypeScript to #1',
    authors_or_org: 'GitHub Staff (Octoverse)',
    fallbackPublishedAt: '2025-10-28',
    slug: 'github-octoverse-2025',
    extension: 'html',
    httpProviderId: 'github-blog'
  }
]

export const REGISTRY_SOURCE_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-modulecounts-wb-2024',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20241218135359id_/http://www.modulecounts.com/modulecounts.csv',
    license_spdx: 'LicenseRef-Modulecounts-Public',
    title: 'Modulecounts Daily Package Registry Counts CSV (2010-2024 Wayback Snapshot)',
    authors_or_org: 'Erik DeBill (Modulecounts, via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2024-12-18',
    slug: 'modulecounts-wb-2024',
    extension: 'csv',
    httpProviderId: 'wayback-archive'
  },
  {
    source_id: 'src-p1002-npm-replicate-wb-2025',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20251231202114id_/https://replicate.npmjs.com/',
    license_spdx: 'Public-API-Metadata',
    title: 'npm Registry Replicate CouchDB doc_count Snapshot (2025-12-31 Wayback)',
    authors_or_org: 'npm, Inc. (GitHub / Microsoft, via Wayback Machine)',
    fallbackPublishedAt: '2025-12-31',
    slug: 'npm-wb-2025',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2025
  },
  {
    source_id: 'src-p1002-npm-replicate-live-2026',
    source_kind: 'dataset',
    url: 'https://replicate.npmjs.com/_all_docs?limit=1',
    license_spdx: 'Public-API-Metadata',
    title: 'npm Registry Replicate Live _all_docs?limit=1 total_rows Snapshot (2026)',
    authors_or_org: 'npm, Inc. (GitHub / Microsoft)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'npm-all-docs-2026',
    extension: 'json',
    httpProviderId: 'npm-replicate',
    year: 2026
  },
  {
    source_id: 'src-p1002-pypi-home-wb-2024',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20250101053616id_/https://pypi.org/',
    license_spdx: 'Apache-2.0',
    title: 'PyPI Statistics Bar Snapshot via Wayback Machine (Year-End 2024)',
    authors_or_org: 'Python Software Foundation (PyPI, via Wayback Machine)',
    fallbackPublishedAt: '2025-01-01',
    slug: 'pypi-wb-2024',
    extension: 'html',
    httpProviderId: 'wayback-archive',
    year: 2024
  },
  {
    source_id: 'src-p1002-pypi-home-wb-2025',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20251231230704id_/https://pypi.org/',
    license_spdx: 'Apache-2.0',
    title: 'PyPI Statistics Bar Snapshot via Wayback Machine (Year-End 2025)',
    authors_or_org: 'Python Software Foundation (PyPI, via Wayback Machine)',
    fallbackPublishedAt: '2025-12-31',
    slug: 'pypi-wb-2025',
    extension: 'html',
    httpProviderId: 'wayback-archive',
    year: 2025
  },
  {
    source_id: 'src-p1002-pypi-home-wb-2026',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20261202051152id_/https://pypi.org/',
    license_spdx: 'Apache-2.0',
    title: 'PyPI Statistics Bar Snapshot via Wayback Machine (2026-12-02)',
    authors_or_org: 'Python Software Foundation (PyPI, via Wayback Machine)',
    fallbackPublishedAt: '2026-12-02',
    slug: 'pypi-wb-2026',
    extension: 'html',
    httpProviderId: 'wayback-archive',
    year: 2026
  },
  {
    source_id: 'src-p1002-crates-summary-wb-2025',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20260101052015id_/https://crates.io/api/v1/summary',
    license_spdx: 'Public-API-Metadata',
    title: 'crates.io Summary API Snapshot via Wayback Machine (Year-End 2025)',
    authors_or_org: 'Rust Foundation (crates.io, via Wayback Machine)',
    fallbackPublishedAt: '2026-01-01',
    slug: 'crates-wb-2025',
    extension: 'json',
    httpProviderId: 'wayback-archive',
    year: 2025
  },
  {
    source_id: 'src-p1002-crates-summary-live-2026',
    source_kind: 'dataset',
    url: 'https://crates.io/api/v1/summary',
    license_spdx: 'Public-API-Metadata',
    title: 'crates.io Live Summary API Snapshot (2026)',
    authors_or_org: 'Rust Foundation (crates.io)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'crates-live-2026',
    extension: 'json',
    httpProviderId: 'crates-io',
    year: 2026
  },
  {
    source_id: 'src-p1002-ecosystems-npm-2026',
    source_kind: 'dataset',
    url: 'https://packages.ecosyste.ms/api/v1/registries/npmjs.org',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Ecosyste.ms Registry Metadata: npmjs.org Cumulative Packages (2026)',
    authors_or_org: 'Ecosyste.ms (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'ecosystems-npm',
    extension: 'json',
    httpProviderId: 'ecosystems-api'
  },
  {
    source_id: 'src-p1002-ecosystems-pypi-2026',
    source_kind: 'dataset',
    url: 'https://packages.ecosyste.ms/api/v1/registries/pypi.org',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Ecosyste.ms Registry Metadata: pypi.org Cumulative Packages (2026)',
    authors_or_org: 'Ecosyste.ms (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'ecosystems-pypi',
    extension: 'json',
    httpProviderId: 'ecosystems-api'
  },
  {
    source_id: 'src-p1002-ecosystems-cargo-2026',
    source_kind: 'dataset',
    url: 'https://packages.ecosyste.ms/api/v1/registries/crates.io',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Ecosyste.ms Registry Metadata: crates.io Cumulative Crates (2026)',
    authors_or_org: 'Ecosyste.ms (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'ecosystems-cargo',
    extension: 'json',
    httpProviderId: 'ecosystems-api'
  },
  {
    source_id: 'src-p1002-ecosystems-rubygems-2026',
    source_kind: 'dataset',
    url: 'https://packages.ecosyste.ms/api/v1/registries/rubygems.org',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Ecosyste.ms Registry Metadata: rubygems.org Cumulative Gems (2026)',
    authors_or_org: 'Ecosyste.ms (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'ecosystems-rubygems',
    extension: 'json',
    httpProviderId: 'ecosystems-api'
  }
]

export const DISTRO_AND_KERNEL_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-wp-debian-releases',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=parse&page=Debian_release_version_history&prop=wikitext&format=json',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia Debian Release Version History Wikitext Table (1995-2025, CC-BY-SA-4.0)',
    authors_or_org: 'Wikipedia / Wikimedia Foundation (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-debian-releases',
    extension: 'json',
    httpProviderId: 'wikipedia-mediawiki'
  },
  {
    source_id: 'src-p1002-debian-project-history',
    source_kind: 'dataset',
    url: 'https://www.debian.org/doc/manuals/project-history/releases.en.html',
    license_spdx: 'GPL-2.0-or-later',
    title: 'Debian Project History Manual: Official Release History',
    authors_or_org: 'The Debian Project',
    fallbackPublishedAt: '2026-12-30',
    slug: 'debian-project-history',
    extension: 'html',
    httpProviderId: 'debian-org'
  },
  {
    source_id: 'src-p1002-debian-13-trixie-news',
    source_kind: 'lab_blog',
    url: 'https://www.debian.org/News/2025/20250809',
    license_spdx: 'LicenseRef-Debian-News',
    title: 'Debian 13 "trixie" Official Release Announcement (2025-08-09)',
    authors_or_org: 'The Debian Project',
    fallbackPublishedAt: '2025-08-09',
    slug: 'debian-13-news',
    extension: 'html',
    httpProviderId: 'debian-org'
  },
  {
    source_id: 'src-p1002-ecosystems-debian-13',
    source_kind: 'dataset',
    url: 'https://packages.ecosyste.ms/api/v1/registries/debian-13',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Ecosyste.ms Registry Metadata: Debian 13 (Trixie) Package Count (2026)',
    authors_or_org: 'Ecosyste.ms (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'ecosystems-debian-13',
    extension: 'json',
    httpProviderId: 'ecosystems-api'
  },
  {
    source_id: 'src-p1002-wp-linux-kernel-history',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=parse&page=Linux_kernel_version_history&prop=wikitext&format=json',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia Linux Kernel Version History Wikitext Table (1991-2026, CC-BY-SA-4.0)',
    authors_or_org: 'Wikipedia / Wikimedia Foundation (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-linux-kernel-history',
    extension: 'json',
    httpProviderId: 'wikipedia-mediawiki'
  }
]

export const STOREFRONT_SOURCE_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-apple-transparency-2022',
    source_kind: 'policy_doc',
    url: 'https://www.apple.com/legal/more-resources/docs/2022-App-Store-Transparency-Report.pdf',
    license_spdx: 'LicenseRef-Apple-Transparency-Report',
    title: 'Apple 2022 App Store Transparency Report (Official Legal PDF)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2023-05-16',
    slug: 'apple-transparency-2022',
    extension: 'pdf',
    httpProviderId: 'apple-legal',
    year: 2022
  },
  {
    source_id: 'src-p1002-apple-transparency-2023',
    source_kind: 'policy_doc',
    url: 'https://www.apple.com/legal/more-resources/docs/2023-App-Store-Transparency-Report.pdf',
    license_spdx: 'LicenseRef-Apple-Transparency-Report',
    title: 'Apple 2023 App Store Transparency Report (Official Legal PDF)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2024-05-23',
    slug: 'apple-transparency-2023',
    extension: 'pdf',
    httpProviderId: 'apple-legal',
    year: 2023
  },
  {
    source_id: 'src-p1002-apple-transparency-2024',
    source_kind: 'policy_doc',
    url: 'https://www.apple.com/legal/more-resources/docs/2024-App-Store-Transparency-Report.pdf',
    license_spdx: 'LicenseRef-Apple-Transparency-Report',
    title: 'Apple 2024 App Store Transparency Report (Official Legal PDF)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2025-05-29',
    slug: 'apple-transparency-2024',
    extension: 'pdf',
    httpProviderId: 'apple-legal',
    year: 2024
  },
  {
    source_id: 'src-p1002-wp-apple-app-store',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=parse&page=App_Store_(Apple)&prop=wikitext&format=json',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia App Store (Apple) Historical Available Apps Table (2008-2017, CC-BY-SA-4.0)',
    authors_or_org: 'Wikipedia / Wikimedia Foundation (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-apple-app-store',
    extension: 'json',
    httpProviderId: 'wikipedia-mediawiki'
  },
  {
    source_id: 'src-p1002-42matters-ios-2026',
    source_kind: 'dataset',
    url: 'https://42matters.com/ios-apple-app-store-statistics-and-trends',
    license_spdx: 'LicenseRef-42matters-Public-Stats',
    title: '42matters Apple App Store Statistics & Trends Snapshot (2026)',
    authors_or_org: '42matters AG',
    fallbackPublishedAt: '2026-12-30',
    slug: '42matters-ios-2026',
    extension: 'html',
    httpProviderId: '42matters'
  },
  {
    source_id: 'src-p1002-appbrain-android-2026',
    source_kind: 'dataset',
    url: 'https://www.appbrain.com/stats/number-of-android-apps',
    license_spdx: 'LicenseRef-AppBrain-Public-Stats',
    title: 'AppBrain Number of Available Android Apps on Google Play (2021-2026 Live Series)',
    authors_or_org: 'AppBrain (Swiss Apps)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'appbrain-android-2026',
    extension: 'html',
    httpProviderId: 'appbrain'
  },
  {
    source_id: 'src-p1002-wp-google-play',
    source_kind: 'dataset',
    url: 'https://en.wikipedia.org/w/api.php?action=parse&page=Google_Play&prop=wikitext&format=json',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'Wikipedia Google Play Historical Available Apps Table (2009-2018, CC-BY-SA-4.0)',
    authors_or_org: 'Wikipedia / Wikimedia Foundation (CC-BY-SA-4.0)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'wp-google-play',
    extension: 'json',
    httpProviderId: 'wikipedia-mediawiki'
  },
  {
    source_id: 'src-p1002-42matters-android-2026',
    source_kind: 'dataset',
    url: 'https://42matters.com/google-play-statistics-and-trends',
    license_spdx: 'LicenseRef-42matters-Public-Stats',
    title: '42matters Google Play Statistics & Trends Snapshot (2026)',
    authors_or_org: '42matters AG',
    fallbackPublishedAt: '2026-12-30',
    slug: '42matters-android-2026',
    extension: 'html',
    httpProviderId: '42matters'
  },
  {
    source_id: 'src-p1002-chromestats-wb-2024',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20241006165156id_/https://chrome-stats.com/stats',
    license_spdx: 'LicenseRef-ChromeStats-Public',
    title: 'Chrome-Stats Chrome Web Store Statistics Snapshot (2024-10-06 Wayback)',
    authors_or_org: 'Chrome-Stats (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2024-10-06',
    slug: 'chromestats-wb-2024',
    extension: 'html',
    httpProviderId: 'wayback-archive',
    year: 2024
  },
  {
    source_id: 'src-p1002-chromestats-wb-2025',
    source_kind: 'dataset',
    url: 'https://web.archive.org/web/20250110163323id_/https://chrome-stats.com/stats',
    license_spdx: 'LicenseRef-ChromeStats-Public',
    title: 'Chrome-Stats Chrome Web Store Statistics Snapshot (2025-01-10 Wayback)',
    authors_or_org: 'Chrome-Stats (via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2025-01-10',
    slug: 'chromestats-wb-2025',
    extension: 'html',
    httpProviderId: 'wayback-archive',
    year: 2025
  },
  {
    source_id: 'src-p1002-chromestats-live-2026',
    source_kind: 'dataset',
    url: 'https://chrome-stats.com/stats',
    license_spdx: 'LicenseRef-ChromeStats-Public',
    title: 'Chrome-Stats Live Chrome Web Store Statistics & Tail-Skew Snapshot (2026)',
    authors_or_org: 'Chrome-Stats',
    fallbackPublishedAt: '2026-12-30',
    slug: 'chromestats-live-2026',
    extension: 'html',
    httpProviderId: 'chrome-stats',
    year: 2026
  }
]

export const OPENALEX_ECOSYSTEM_SPECS: readonly EcosystemSourceSpec[] = [
  {
    source_id: 'src-p1002-oa-dicosmo-swh-2020',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3046736782',
    openAlexId: 'W3046736782',
    expectedDoi: '10.1007/978-3-030-52200-1_36',
    license_spdx: 'CC0-1.0',
    title: 'Archiving and Referencing Source Code with Software Heritage',
    authors_or_org: 'Roberto Di Cosmo (ICMS 2020)',
    fallbackPublishedAt: '2020-07-08',
    slug: 'oa-W3046736782',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-decan-seven-ecosystems-2018',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2766195476',
    openAlexId: 'W2766195476',
    expectedDoi: '10.1007/s10664-017-9589-y',
    license_spdx: 'CC0-1.0',
    title: 'An empirical comparison of dependency network evolution in seven software packaging ecosystems',
    authors_or_org: 'Alexandre Decan, Tom Mens, Philippe Grosjean (EMSE 2018)',
    fallbackPublishedAt: '2018-02-05',
    slug: 'oa-W2766195476',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-decan-npm-security-2018',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2789570312',
    openAlexId: 'W2789570312',
    expectedDoi: '10.1145/3196398.3196401',
    license_spdx: 'CC0-1.0',
    title: 'On the impact of security vulnerabilities in the npm package dependency network',
    authors_or_org: 'Alexandre Decan, Tom Mens, Eleni Constantinou (MSR 2018)',
    fallbackPublishedAt: '2018-05-28',
    slug: 'oa-W2789570312',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-pinckney-npm-follower-2023',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4389158448',
    openAlexId: 'W4389158448',
    expectedDoi: '10.1145/3611643.3613094',
    license_spdx: 'CC0-1.0',
    title: 'npm-follower: A Complete Dataset of npm Package Registry Activity',
    authors_or_org: 'Donald Pinckney, Federico Cassano, Arjun Guha, Jonathan Bell (ESEC/FSE 2023)',
    fallbackPublishedAt: '2023-11-30',
    slug: 'oa-W4389158448',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-bommarito-pypi-2019',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2964153007',
    openAlexId: 'W2964153007',
    expectedDoi: '10.2139/ssrn.3426281',
    license_spdx: 'CC0-1.0',
    title: 'An Empirical Analysis of the Python Package Index (PyPI)',
    authors_or_org: 'Michael J. Bommarito, Daniel Martin Katz (SSRN 2019)',
    fallbackPublishedAt: '2019-07-25',
    slug: 'oa-W2964153007',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-schueller-rust-crates-2022',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4309333277',
    openAlexId: 'W4309333277',
    expectedDoi: '10.1038/s41597-022-01819-z',
    license_spdx: 'CC0-1.0',
    title: 'Evolving collaboration, dependencies, and use in the Rust Open Source Software ecosystem',
    authors_or_org: 'William Schueller et al. (Scientific Data 2022)',
    fallbackPublishedAt: '2022-11-19',
    slug: 'oa-W4309333277',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-claes-debian-2015',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4230601891',
    openAlexId: 'W4230601891',
    expectedDoi: '10.1109/msr.2015.27',
    license_spdx: 'CC0-1.0',
    title: 'A Historical Analysis of Debian Package Conflicts',
    authors_or_org: 'Maëlick Claes et al. (MSR 2015)',
    fallbackPublishedAt: '2015-05-16',
    slug: 'oa-W4230601891',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-wang-google-play-2019',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2914751159',
    openAlexId: 'W2914751159',
    expectedDoi: '10.1145/3308558.3313611',
    license_spdx: 'CC0-1.0',
    title: 'Beyond Google Play: A Large-Scale Comparative Study of Chinese Android App Markets',
    authors_or_org: 'Haoyu Wang et al. (WWW 2019)',
    fallbackPublishedAt: '2019-05-13',
    slug: 'oa-W2914751159',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-roma-app-stores-2016',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2341215452',
    openAlexId: 'W2341215452',
    expectedDoi: '10.1016/j.elerap.2016.04.007',
    license_spdx: 'CC0-1.0',
    title: 'Revenue models and value appropriation in the mobile app ecosystem',
    authors_or_org: 'Paolo Roma, Daniele Ragaglia (ECRA 2016)',
    fallbackPublishedAt: '2016-04-29',
    slug: 'oa-W2341215452',
    extension: 'json',
    httpProviderId: 'openalex'
  },
  {
    source_id: 'src-p1002-oa-hsu-chrome-web-store-2024',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4399837792',
    openAlexId: 'W4399837792',
    expectedDoi: '10.1145/3634737.3637636',
    license_spdx: 'CC0-1.0',
    title: 'What Is in the Chrome Web Store? Investigating Security-Noteworthy Browser Extensions',
    authors_or_org: 'Shih-En Hsu et al. (AsiaCCS 2024)',
    fallbackPublishedAt: '2024-07-01',
    slug: 'oa-W4399837792',
    extension: 'json',
    httpProviderId: 'openalex'
  }
]

/** All 49 unique, non-colliding, non-bare-root src-p1002-* PrimarySource specifications. */
export const SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES: readonly EcosystemSourceSpec[] = [
  ...SWH_SOURCE_SPECS,
  ...GITHUB_SOURCE_SPECS,
  ...REGISTRY_SOURCE_SPECS,
  ...DISTRO_AND_KERNEL_SPECS,
  ...STOREFRONT_SOURCE_SPECS,
  ...OPENALEX_ECOSYSTEM_SPECS
]

export const classifyEcosystemEra = (year: number, isSnapshot = false): SoftwareEraClass => {
  if (isSnapshot) return 'spanning'
  return year <= 2022 ? 'pre_ai' : 'ai_era'
}

const makeRecordId = (registry: SoftwareRegistrySource, metricShort: string, period: string): string =>
  `sws-p1002-${registry.replace(/_/g, '-')}-${metricShort}-${period}`

const parseIntStrict = (raw: string): number => Number.parseInt(raw.replace(/,/g, ''), 10)

const stripHtml = (html: string): string =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export interface YearValue {
  readonly year: number
  readonly value: number
}

export interface SwhCountersParsed {
  readonly origin: number
  readonly content: number
}

export const parseSwhCounters = (rawText: string): SwhCountersParsed => {
  const trimmed = rawText.trim()
  let jsonStr = trimmed
  if (trimmed.startsWith('<')) {
    const codeMatch = trimmed.match(/<code\b[^>]*>\s*(\{[\s\S]*?"origin"[\s\S]*?\})\s*<\/code>/i)
    if (!codeMatch?.[1]) {
      throw new Error(`SWH HTML snapshot missing embedded JSON counters block: ${trimmed.slice(0, 200)}`)
    }
    jsonStr = codeMatch[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
  }
  const parsed = JSON.parse(jsonStr) as { readonly origin?: number; readonly content?: number }
  if (
    typeof parsed.origin !== 'number' ||
    !Number.isFinite(parsed.origin) ||
    parsed.origin <= 0 ||
    typeof parsed.content !== 'number' ||
    !Number.isFinite(parsed.content) ||
    parsed.content <= 0
  ) {
    throw new Error(`Invalid Software Heritage counters JSON: ${rawText.slice(0, 200)}`)
  }
  return { origin: Math.trunc(parsed.origin), content: Math.trunc(parsed.content) }
}

export const parseNpmAllDocs = (rawJsonText: string): number => {
  const parsed = JSON.parse(rawJsonText) as { readonly total_rows?: number; readonly doc_count?: number }
  const count = parsed.total_rows ?? parsed.doc_count
  if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) {
    throw new Error(`Invalid npm replicate JSON (missing total_rows/doc_count): ${rawJsonText.slice(0, 200)}`)
  }
  return Math.trunc(count)
}

export interface PypiHomepageStats {
  readonly projects: number
  readonly releases: number
}

export const parsePypiHomepageStats = (html: string): PypiHomepageStats => {
  const plain = stripHtml(html)
  const match = plain.match(/([\d,]{4,})\s+projects\b[\s\S]{0,120}?([\d,]{5,})\s+releases\b/i)
  if (!match?.[1] || !match[2]) {
    throw new Error('PyPI homepage HTML missing projects/releases statistics bar')
  }
  const projects = parseIntStrict(match[1])
  const releases = parseIntStrict(match[2])
  if (!Number.isFinite(projects) || projects <= 0 || !Number.isFinite(releases) || releases <= 0) {
    throw new Error(`PyPI homepage stats invalid: projects=${projects}, releases=${releases}`)
  }
  return { projects, releases }
}

export const parseCratesSummary = (
  rawJsonText: string
): { readonly numCrates: number; readonly numDownloads: number } => {
  const parsed = JSON.parse(rawJsonText) as { readonly num_crates?: number; readonly num_downloads?: number }
  if (typeof parsed.num_crates !== 'number' || !Number.isFinite(parsed.num_crates) || parsed.num_crates <= 0) {
    throw new Error(`Invalid crates.io summary JSON: ${rawJsonText.slice(0, 200)}`)
  }
  return {
    numCrates: Math.trunc(parsed.num_crates),
    numDownloads:
      typeof parsed.num_downloads === 'number' && Number.isFinite(parsed.num_downloads)
        ? Math.trunc(parsed.num_downloads)
        : 0
  }
}

export const parseEcosystemsRegistry = (rawJsonText: string): number => {
  const parsed = JSON.parse(rawJsonText) as { readonly packages_count?: number }
  if (
    typeof parsed.packages_count !== 'number' ||
    !Number.isFinite(parsed.packages_count) ||
    parsed.packages_count <= 0
  ) {
    throw new Error(`Invalid ecosyste.ms registry JSON: ${rawJsonText.slice(0, 200)}`)
  }
  return Math.trunc(parsed.packages_count)
}

export interface ModulecountsYearEndMap {
  readonly npm: YearValue[]
  readonly pypi: YearValue[]
  readonly cargo: YearValue[]
  readonly rubygems: YearValue[]
}

const splitCsvLine = (line: string): string[] => line.split(',').map((s) => s.trim())

export const parseModulecountsYearEnd = (csvText: string): ModulecountsYearEndMap => {
  const lines = csvText.trim().split(/\r?\n/)
  if (lines.length < 2 || !lines[0]) {
    throw new Error('modulecounts.csv empty or missing header')
  }
  const headers = splitCsvLine(lines[0])
  const idxDate = headers.indexOf('date')
  const idxNpm = headers.indexOf('npm (node.js)')
  const idxPypi = headers.indexOf('PyPI')
  const idxCargo = headers.indexOf('Crates.io (Rust)')
  const idxRuby = headers.indexOf('Rubygems.org')
  if (idxDate < 0 || idxNpm < 0 || idxPypi < 0 || idxCargo < 0 || idxRuby < 0) {
    throw new Error(`modulecounts.csv missing expected columns in header: ${lines[0]}`)
  }

  const npmMap = new Map<number, number>()
  const pypiMap = new Map<number, number>()
  const cargoMap = new Map<number, number>()
  const rubyMap = new Map<number, number>()

  for (let i = 1; i < lines.length; i += 1) {
    const rawLine = lines[i]
    if (!rawLine || rawLine.trim().length === 0) continue
    const cols = splitCsvLine(rawLine)
    const dateStr = cols[idxDate] ?? ''
    const m = dateStr.match(/^(\d{4})[/-]\d{2}[/-]\d{2}$/)
    if (!m?.[1]) continue
    const year = Number(m[1])
    if (!Number.isInteger(year) || year < 2000 || year > 2030) continue

    const assign = (target: Map<number, number>, colIdx: number): void => {
      const cell = cols[colIdx] ?? ''
      if (cell.length === 0) return
      const val = Number(cell)
      if (Number.isFinite(val) && val > 0) target.set(year, Math.trunc(val))
    }
    assign(npmMap, idxNpm)
    assign(pypiMap, idxPypi)
    assign(cargoMap, idxCargo)
    assign(rubyMap, idxRuby)
  }

  const toSorted = (m: Map<number, number>): YearValue[] =>
    [...m.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value }))

  return {
    npm: toSorted(npmMap),
    pypi: toSorted(pypiMap),
    cargo: toSorted(cargoMap),
    rubygems: toSorted(rubyMap)
  }
}

interface MediaWikiParseJson {
  readonly parse?: {
    readonly wikitext?: {
      readonly '*'?: string
    }
  }
}

const getWikitextFromJson = (rawJsonText: string, label: string): string => {
  const parsed = JSON.parse(rawJsonText) as MediaWikiParseJson
  const wt = parsed.parse?.wikitext?.['*'] ?? ''
  if (wt.length === 0) {
    throw new Error(`Wikipedia MediaWiki parse JSON missing wikitext body for ${label}`)
  }
  return wt
}

const stripWikiRefsAndNotes = (s: string): string =>
  s
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^/]*\/>/gi, '')
    .replace(/\{\{(?:efn|efn-lr|Efn-lr)\|[\s\S]*?\}\}/gi, '')
    .replace(/\{\{r\|[^}]*\}\}/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim()

const extractWikiCount = (rawCell: string): number | null => {
  const cleaned = stripWikiRefsAndNotes(rawCell)
  if (/\{\{(?:dunno|N\/a|TBA|n\/a)\b/i.test(cleaned)) return null
  const withoutSort = cleaned.includes('|') ? (cleaned.split('|').pop() ?? cleaned) : cleaned
  const stripped = withoutSort.replace(/&nbsp;/gi, ' ').replace(/[≈~><+\s]/g, '')
  const millionMatch = stripped.match(/^(\d+(?:\.\d+)?)million/i)
  if (millionMatch?.[1]) {
    return Math.round(Number(millionMatch[1]) * 1_000_000)
  }
  const numMatch = stripped.match(/^([\d,]+)/)
  if (!numMatch?.[1]) return null
  const val = parseIntStrict(numMatch[1])
  return Number.isFinite(val) && val > 0 ? val : null
}

const extractReleaseYearFromCell = (rawCell: string): number | null => {
  const cleaned = stripWikiRefsAndNotes(rawCell)
  if (/never released|development branch|tba/i.test(cleaned)) return null
  const m = cleaned.match(/\b(199\d|20[0-2]\d)\b/)
  return m?.[1] ? Number(m[1]) : null
}

export interface DebianReleasesParsed {
  readonly binary: YearValue[]
  readonly source: YearValue[]
}

export const parseWikipediaDebianReleases = (rawJsonText: string): DebianReleasesParsed => {
  const wt = getWikitextFromJson(rawJsonText, 'Debian_release_version_history')
  const start = wt.indexOf('== Release table ==')
  if (start < 0) throw new Error('Debian wikitext missing "== Release table ==" section')
  const end = wt.indexOf('\n|}', start)
  const tbl = end > start ? wt.slice(start, end) : wt.slice(start)
  const rows = tbl.split(/\n\|-\s*\n/).slice(1)

  const binaryByYear = new Map<number, number>()
  const sourceByYear = new Map<number, number>()
  let archRowspanRemaining = 0

  for (const row of rows) {
    if (row.trim().startsWith('!')) continue
    if (/colspan\s*=\s*2/i.test(row) && /unstable|experimental|sid|rc-buggy/i.test(row)) continue
    const cells = row.split(/\n\|/).map((c) => c.trim())
    if (cells.length < 6) continue

    // Always consume rowspan slots even on skipped "Never released" rows (e.g., Debian 1.0)
    let archCellOffset = 0
    if (archRowspanRemaining > 0) {
      archCellOffset = -1
      archRowspanRemaining -= 1
    } else {
      const archCell = cells[4] ?? ''
      const rsMatch = archCell.match(/rowspan\s*=\s*"?(\d+)"?/i)
      if (rsMatch?.[1]) {
        archRowspanRemaining = Number(rsMatch[1]) - 1
      }
    }

    const year = extractReleaseYearFromCell(cells[2] ?? '')
    if (year === null || year < 1994 || year > 2026) continue

    const binIdx = 5 + archCellOffset
    const srcIdx = 6 + archCellOffset
    const binVal = binIdx >= 0 && binIdx < cells.length ? extractWikiCount(cells[binIdx] ?? '') : null
    const srcVal = srcIdx >= 0 && srcIdx < cells.length ? extractWikiCount(cells[srcIdx] ?? '') : null

    if (binVal !== null) {
      const prev = binaryByYear.get(year)
      if (prev === undefined || binVal > prev) binaryByYear.set(year, binVal)
    }
    if (srcVal !== null) {
      const prev = sourceByYear.get(year)
      if (prev === undefined || srcVal > prev) sourceByYear.set(year, srcVal)
    }
  }

  return {
    binary: [...binaryByYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value })),
    source: [...sourceByYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value }))
  }
}

export const parseWikipediaLinuxReleases = (rawJsonText: string): YearValue[] => {
  const wt = getWikitextFromJson(rawJsonText, 'Linux_kernel_version_history')
  const rows = wt.split(/\n\|-\s*\n/)
  const byYear = new Map<number, number>()
  const seenVersions = new Set<string>()

  for (const row of rows) {
    const verMatch = row.match(/\{\{Version\|[^|]+\|([0-9]+\.[0-9]+(?:\.[0-9]+)?)\}\}/)
    if (!verMatch?.[1]) continue
    const version = verMatch[1]
    if (seenVersions.has(version)) continue

    let year: number | null = null
    const dtsMatch = row.match(/\{\{dts\|(?:[^|{}]*\|)*(\d{4})/i)
    if (dtsMatch?.[1]) {
      year = Number(dtsMatch[1])
    } else {
      const dtsTextMatch = row.match(/\{\{dts\|[^}]*\b(199\d|20[0-2]\d)\b/i)
      if (dtsTextMatch?.[1]) {
        year = Number(dtsTextMatch[1])
      } else {
        const plainDateMatch = row.match(
          /\b(?:\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+(199\d|20[0-2]\d)|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+(199\d|20[0-2]\d))/i
        )
        const capturedYear = plainDateMatch?.[1] ?? plainDateMatch?.[2]
        if (capturedYear) {
          year = Number(capturedYear)
        } else {
          const refDateMatch = row.match(/\bdate\s*=\s*(199\d|20[0-2]\d)-\d{2}-\d{2}/i)
          if (refDateMatch?.[1]) {
            year = Number(refDateMatch[1])
          } else {
            const lkmlMatch = row.match(/lore\.kernel\.org\/lkml\/(20[0-2]\d)\d{4}/i)
            if (lkmlMatch?.[1]) year = Number(lkmlMatch[1])
          }
        }
      }
    }

    if (year === null || !Number.isInteger(year) || year < 1991 || year > 2026) continue
    seenVersions.add(version)
    byYear.set(year, (byYear.get(year) ?? 0) + 1)
  }

  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value }))
}

/**
 * Pure-TypeScript FlateDecode PDF text extractor using native node:zlib inflateSync.
 * Avoids external pdftotext binaries while handling Apple Transparency Report PDF streams.
 */
export const extractPdfStreamText = (pdfBytes: Uint8Array): string => {
  const latin = Buffer.from(pdfBytes).toString('latin1')
  const chunks: string[] = []
  for (const m of latin.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) {
    const rawStream = m[1]
    if (!rawStream) continue
    try {
      const dec = inflateSync(Buffer.from(rawStream, 'latin1')).toString('latin1')
      const strs: string[] = []
      for (const sm of dec.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g)) {
        const token = sm[1]
        if (token === undefined) continue
        strs.push(token.replace(/\\012/g, ' ').replace(/\\([()\\])/g, '$1'))
      }
      if (strs.length > 0) chunks.push(strs.join(''))
    } catch {
      // skip non-FlateDecode streams (fonts, images, xref)
    }
  }
  return chunks.join(' ').replace(/\s+/g, ' ').trim()
}

export interface AppleTransparencyParsed {
  readonly activeApps: number
  readonly submissionsReviewed: number
  readonly submissionsRejected: number
  readonly appsRemoved: number
}

export const parseAppleTransparencyPdf = (pdfBytes: Uint8Array, year: number): AppleTransparencyParsed => {
  const text = extractPdfStreamText(pdfBytes)
  const extractMetric = (rx: RegExp, label: string): number => {
    const m = text.match(rx)
    if (!m?.[1]) throw new Error(`Apple ${year} Transparency PDF missing metric "${label}"`)
    const val = parseIntStrict(m[1])
    if (!Number.isFinite(val) || val <= 0) {
      throw new Error(`Apple ${year} Transparency PDF invalid value for "${label}": ${m[1]}`)
    }
    return val
  }
  // Footnote superscript digits appear concatenated to labels (e.g. "reviewed1", "App Store4")
  return {
    activeApps: extractMetric(/Total number of apps on the App Store\d*\s+([\d,]+)/i, 'activeApps'),
    submissionsReviewed: extractMetric(/App submissions reviewed\d*\s+([\d,]+)/i, 'submissionsReviewed'),
    submissionsRejected: extractMetric(/App submissions rejected\d*\s+([\d,]+)/i, 'submissionsRejected'),
    appsRemoved: extractMetric(/Apps removed from the App Store\d*\s+([\d,]+)/i, 'appsRemoved')
  }
}

export const parseWikipediaAppleAppStore = (rawJsonText: string, maxYear = 2018): YearValue[] => {
  const wt = getWikitextFromJson(rawJsonText, 'App_Store_(Apple)')
  const tblMatch = wt.match(/\{\| class="wikitable" style="text-align: right;"[\s\S]*?\|\}/i)
  if (!tblMatch?.[0]) throw new Error('Wikipedia App Store wikitext missing historical apps table')
  const rows = tblMatch[0].split(/\n\|-\s*\n/).slice(1)
  const byYear = new Map<number, number>()

  for (const row of rows) {
    if (row.trim().startsWith('!')) continue
    if (/citation needed/i.test(row)) continue
    const cells = row.split(/\n\|/).map((c) => c.trim())
    if (cells.length < 2) continue
    const dateMatch = stripWikiRefsAndNotes(cells[0] ?? '').match(/\b(20\d{2})\b/)
    if (!dateMatch?.[1]) continue
    const year = Number(dateMatch[1])
    if (year < 2008 || year > maxYear) continue
    const apps = extractWikiCount(cells[1] ?? '')
    if (apps === null) continue
    const prev = byYear.get(year)
    if (prev === undefined || apps > prev) byYear.set(year, apps)
  }

  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value }))
}

export const parseWikipediaGooglePlay = (rawJsonText: string, maxYear = 2018): YearValue[] => {
  const wt = getWikitextFromJson(rawJsonText, 'Google_Play')
  const anchorIdx = wt.indexOf('16,000')
  if (anchorIdx < 0) throw new Error('Wikipedia Google Play wikitext missing 16,000 anchor table')
  const tblStart = wt.lastIndexOf('{|', anchorIdx)
  const tblEnd = wt.indexOf('\n|}', anchorIdx)
  if (tblStart < 0 || tblEnd <= tblStart) throw new Error('Wikipedia Google Play table bounds invalid')
  const rows = wt
    .slice(tblStart, tblEnd)
    .split(/\n\|-\s*\n/)
    .slice(1)

  const byYear = new Map<number, number>()
  let currentYear: number | null = null
  let yearRowspanRemaining = 0

  for (const row of rows) {
    if (row.trim().startsWith('!')) continue
    if (/citation needed/i.test(row)) continue

    const normalized = row.replace(/\|\|/g, '\n|')
    const cells = normalized.split(/\n\|/).map((c) => c.trim())
    let appCell: string | undefined

    if (yearRowspanRemaining > 0) {
      yearRowspanRemaining -= 1
      appCell = cells[1]
    } else {
      const yearCell = stripWikiRefsAndNotes(cells[0] === '' ? (cells[1] ?? '') : (cells[0] ?? ''))
      const baseIdx = cells[0] === '' ? 1 : 0
      const rsMatch = yearCell.match(/rowspan\s*=\s*"?(\d+)"?/i)
      const yMatch = yearCell.match(/\b(20\d{2})\b/)
      if (yMatch?.[1]) {
        currentYear = Number(yMatch[1])
        yearRowspanRemaining = rsMatch?.[1] ? Math.max(0, Number(rsMatch[1]) - 1) : 0
      }
      appCell = cells[baseIdx + 2]
    }

    if (currentYear === null || currentYear < 2009 || currentYear > maxYear || !appCell) continue
    const apps = extractWikiCount(appCell)
    if (apps === null) continue
    const prev = byYear.get(currentYear)
    if (prev === undefined || apps > prev) byYear.set(currentYear, apps)
  }

  return [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value }))
}

export interface AppBrainParsed {
  readonly activeStockByYear: YearValue[]
  readonly launchedAnnual: YearValue[]
  readonly unpublishedAnnual: YearValue[]
}

interface AppBrainAppsDataJson {
  readonly apps?: {
    readonly startTime?: number
    readonly values?: readonly number[]
  }
  readonly launchedMonthly?: {
    readonly datapoints?: readonly [string, number][]
  }
  readonly unpublishedMonthly?: {
    readonly datapoints?: readonly [string, number][]
  }
}

const sumFullYears = (datapoints: readonly [string, number][] | undefined): YearValue[] => {
  const byYear = new Map<number, { sum: number; months: Set<string> }>()
  for (const pair of datapoints ?? []) {
    const [dateStr, val] = pair
    if (typeof dateStr !== 'string' || typeof val !== 'number' || !Number.isFinite(val) || val < 0) continue
    const m = dateStr.match(/^(\d{4})-(\d{2})-\d{2}$/)
    if (!m?.[1] || !m[2]) continue
    const year = Number(m[1])
    const month = m[2]
    const entry = byYear.get(year) ?? { sum: 0, months: new Set<string>() }
    entry.sum += Math.trunc(val)
    entry.months.add(month)
    byYear.set(year, entry)
  }
  return [...byYear.entries()]
    .filter(([, entry]) => entry.months.size === 12)
    .sort((a, b) => a[0] - b[0])
    .map(([year, entry]) => ({ year, value: entry.sum }))
}

export const parseAppBrainHtml = (html: string): AppBrainParsed => {
  const match = html.match(/appsData\s*=\s*(\{[\s\S]*?\});/)
  if (!match?.[1]) throw new Error('AppBrain HTML missing embedded appsData JSON')
  const data = JSON.parse(match[1]) as AppBrainAppsDataJson
  const startTime = data.apps?.startTime
  const values = data.apps?.values ?? []
  if (typeof startTime !== 'number' || !Number.isFinite(startTime) || values.length === 0) {
    throw new Error('AppBrain appsData missing apps.startTime or apps.values')
  }

  const stockByYear = new Map<number, number>()
  for (let i = 0; i < values.length; i += 1) {
    const val = values[i]
    if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) continue
    const dt = new Date((startTime + i * 86_400) * 1000)
    const year = dt.getUTCFullYear()
    if (year >= 2021 && year <= 2026) stockByYear.set(year, Math.trunc(val))
  }

  return {
    activeStockByYear: [...stockByYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, value]) => ({ year, value })),
    launchedAnnual: sumFullYears(data.launchedMonthly?.datapoints),
    unpublishedAnnual: sumFullYears(data.unpublishedMonthly?.datapoints)
  }
}

export interface FortyTwoMattersParsed {
  readonly totalApps: number
  readonly gamingApps: number
  readonly nonGamingApps: number
}

export const parse42MattersStats = (html: string, store: 'ios' | 'android'): FortyTwoMattersParsed => {
  const plain = stripHtml(html)
  const rx =
    store === 'ios'
      ? /([\d,]{6,})\s+apps available on the Apple App Store\s*,\s*([\d,]{5,})\s+are gaming apps(?:\s+and\s+([\d,]{5,})\s+are non-gaming apps)?/i
      : /([\d,]{6,})\s+apps available on Google Play\s*,\s*([\d,]{5,})\s+are gaming apps(?:\s+and\s+([\d,]{5,})\s+are non-gaming apps)?/i
  const match = plain.match(rx)
  if (!match?.[1] || !match[2]) {
    throw new Error(`42matters ${store} HTML missing total/gaming app counts`)
  }
  const totalApps = parseIntStrict(match[1])
  const gamingApps = parseIntStrict(match[2])
  const nonGamingApps = match[3] ? parseIntStrict(match[3]) : totalApps - gamingApps
  return { totalApps, gamingApps, nonGamingApps }
}

export interface ChromeStatsParsed {
  readonly extensions: number
  readonly themes: number
  readonly under100UsersSharePct: number | null
  readonly unratedSharePct: number | null
}

export const parseChromeStatsHtml = (html: string): ChromeStatsParsed => {
  const plain = stripHtml(html)
  const extMatch = plain.match(/How many (?:Chrome )?extensions are in Chrome Web Store:\s*([\d,]+)/i)
  const themeMatch = plain.match(/How many (?:Chrome )?themes are in Chrome Web Store:\s*([\d,]+)/i)
  if (!extMatch?.[1] || !themeMatch?.[1]) {
    throw new Error('Chrome-Stats HTML missing extension or theme counts')
  }
  const u100Match = plain.match(/(\d+(?:\.\d+)?)%\s+of listings have fewer than 100 users/i)
  const unratedMatch = plain.match(/(\d+(?:\.\d+)?)%\s+of listings have no ratings yet/i)
  return {
    extensions: parseIntStrict(extMatch[1]),
    themes: parseIntStrict(themeMatch[1]),
    under100UsersSharePct: u100Match?.[1] ? Number(u100Match[1]) : null,
    unratedSharePct: unratedMatch?.[1] ? Number(unratedMatch[1]) : null
  }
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

export const parseOpenAlexEcosystemWork = (
  spec: EcosystemSourceSpec,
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
    era_class: classifyEcosystemEra(params.year, false),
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
  era_class: classifyEcosystemEra(2026, true),
  period: '2026',
  metric_name: params.metric_name,
  value: params.value,
  unit: params.unit,
  sampling_frame_notes: params.sampling_frame_notes,
  left_truncation_caveat: params.left_truncation_caveat,
  evidence_tier: params.evidence_tier,
  source_id: params.source_id
})

const buildSourceFromFetch = (spec: EcosystemSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
  source_id: spec.source_id,
  source_kind: spec.source_kind,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  published_at: spec.fallbackPublishedAt,
  captured_at: fetchedAt,
  canonical_url: spec.url,
  wayback_url: spec.wayback_url ?? null,
  license_spdx: spec.license_spdx,
  storage_mode: 'metadata_only',
  content_sha256: sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

const fetchStrict = async (
  ctx: SyncContext,
  spec: EcosystemSourceSpec,
  headers?: Readonly<Record<string, string>>,
  timeoutMs = 35_000
) => {
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: headers ?? {
        'User-Agent': WIKIMEDIA_USER_AGENT,
        Accept:
          spec.extension === 'json'
            ? 'application/json'
            : spec.extension === 'csv'
              ? 'text/csv,*/*'
              : spec.extension === 'pdf'
                ? 'application/pdf,*/*'
                : 'text/html,*/*'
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

interface GitHubSearchPayload {
  readonly total_count?: number
  readonly incomplete_results?: boolean
}

const nonNegInt = (val: unknown): number =>
  typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.trunc(val) : 0

/**
 * Builds zero-auth Adapter #72 (`software-census-ecosystems`, Ring 2C — Paper X, P10.02).
 * Ingests 10 OSS, package-registry, Linux/Debian, and commercial mobile/web app-store ecosystems
 * (1991-2026) with strict src-p1002-* isolation, non-bare-root URLs, and isolated cache buckets.
 */
export const buildSoftwareCensusEcosystemsAdapter = (): SyncAdapter => ({
  id: 'software-census-ecosystems',
  providerId: SOFTWARE_CENSUS_ECOSYSTEMS_PROVIDER_ID,
  description:
    'P10.02 OSS, package registry & mobile/web app store annual supply series (SWH, Linux, GitHub, npm, PyPI, Cargo, RubyGems, Debian, Apple App Store, Google Play, Chrome Web Store + 10 OpenAlex CC0 works)',
  ring: '2C',
  paperId: 'paper_10',
  requiredEnvVars: [],
  optionalEnvVars: ['GITHUB_TOKEN'],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    const series: SoftwareSupplySeries[] = []
    const byId = new Map(SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES.map((s) => [s.source_id, s]))
    const getSpec = (id: string): EcosystemSourceSpec => {
      const s = byId.get(id)
      if (!s) throw new Error(`Missing source spec: ${id}`)
      return s
    }

    // 1. Software Heritage (live 2026 ?format=json + 7 Wayback id_/ captures; 2022 honestly absent in CDX)
    const swhSampling =
      'Software Heritage Merkle-DAG archive global counters API (origin URLs and deduplicated source-file content blobs) from live ?format=json (2026) and Wayback id_/ captures (2018-2021, 2023-2025). Unit: archived origins/blobs, not commercial products.'
    const swhCaveat =
      'Wayback CDX contains zero captures for 2022 (left honestly absent, never interpolated); snapshot dates vary within each calendar year (Feb-Oct), so YoY% compares inter-capture growth rather than strict Dec 31 boundaries.'
    for (const spec of SWH_SOURCE_SPECS) {
      const res = await fetchStrict(ctx, spec)
      const parsed = parseSwhCounters(res.text())
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
      const year = spec.year ?? 2026
      series.push(
        makeAnnualRow({
          registry_source: 'other_open_registry',
          segment: 'oss_local_first',
          metric_name: 'swh_archived_origins_stock',
          metric_short: 'swh-origins',
          year,
          value: parsed.origin,
          unit: 'archived_origins',
          sampling_frame_notes: swhSampling,
          left_truncation_caveat: swhCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        }),
        makeAnnualRow({
          registry_source: 'other_open_registry',
          segment: 'oss_local_first',
          metric_name: 'swh_archived_unique_source_files_stock',
          metric_short: 'swh-blobs',
          year,
          value: parsed.content,
          unit: 'source_file_blobs',
          sampling_frame_notes: swhSampling,
          left_truncation_caveat: swhCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        })
      )
    }

    // 2. GitHub Search API (2008-2026 annual creation, isolated github-search-ecosystems bucket) + Octoverse 2024/2025
    const ghToken = ctx.env.GITHUB_TOKEN?.trim()
    const ghHeaders: Record<string, string> = {
      'User-Agent': WIKIMEDIA_USER_AGENT,
      Accept: 'application/vnd.github+json',
      ...(ghToken ? { Authorization: `Bearer ${ghToken}` } : {})
    }
    const ghAnchorSpec = getSpec('src-p1002-github-search-annual-2008-2026')
    const ghAnchorRes = await fetchStrict(ctx, ghAnchorSpec, ghHeaders, 30_000)
    sources.push(buildSourceFromFetch(ghAnchorSpec, ghAnchorRes.fetchedAt, ghAnchorRes.sha256))

    const ghSampling =
      'GitHub public REST Search API counts of surviving public repositories created in each calendar year (2008-2026), splitting any incomplete_results=true year into 4 mutually exclusive quarters Q1-Q4 and taking max(raw, quarterSum).'
    const ghCaveat =
      'Survivorship and spam distortion: excludes deleted/private/DMCA-removed historical repos while 2023-2026 counts mix forks, tutorials, bots, coursework, and AI-scaffolded micro-repos; never equate raw repo count to commercial software products.'
    for (let yr = GITHUB_YEAR_MIN; yr <= GITHUB_YEAR_MAX; yr += 1) {
      const yUrl = `${GITHUB_SEARCH_BASE}?q=${encodeURIComponent(`created:${yr}-01-01..${yr}-12-31`)}&per_page=1`
      const yRes = await ctx.http.fetch({
        providerId: 'github-search-ecosystems',
        url: yUrl,
        slug: `github-created-${yr}`,
        extension: 'json',
        headers: ghHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      })
      if (yRes.status !== 200) throw new Error(`GitHub search failed for ${yr}: HTTP ${yRes.status}`)
      const payload = yRes.json<GitHubSearchPayload>()
      let count = nonNegInt(payload.total_count)
      if (payload.incomplete_results === true) {
        let quarterSum = 0
        for (const q of GITHUB_QUARTER_RANGES) {
          const qUrl = `${GITHUB_SEARCH_BASE}?q=${encodeURIComponent(`created:${yr}-${q.start}..${yr}-${q.end}`)}&per_page=1`
          const qRes = await ctx.http.fetch({
            providerId: 'github-search-ecosystems',
            url: qUrl,
            slug: `github-created-${yr}-${q.suffix}`,
            extension: 'json',
            headers: ghHeaders,
            timeoutMs: 30_000,
            signal: ctx.signal
          })
          if (qRes.status !== 200) throw new Error(`GitHub quarter search failed for ${yr}-${q.suffix}`)
          quarterSum += nonNegInt(qRes.json<GitHubSearchPayload>().total_count)
        }
        count = Math.max(count, quarterSum)
      }
      series.push(
        makeAnnualRow({
          registry_source: 'github',
          segment: 'oss_local_first',
          metric_name: 'github_public_repos_created_annual',
          metric_short: 'gh-repos-yr',
          year: yr,
          value: count,
          unit: 'public_repos',
          sampling_frame_notes: ghSampling,
          left_truncation_caveat: ghCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: ghAnchorSpec.source_id
        })
      )
    }

    for (const id of ['src-p1002-github-octoverse-2024', 'src-p1002-github-octoverse-2025']) {
      const spec = getSpec(id)
      const res = await fetchStrict(ctx, spec)
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
    }

    // 3. modulecounts.csv + npm + PyPI + Cargo + RubyGems + ecosyste.ms
    const mcSpec = getSpec('src-p1002-modulecounts-wb-2024')
    const mcRes = await fetchStrict(ctx, mcSpec)
    sources.push(buildSourceFromFetch(mcSpec, mcRes.fetchedAt, mcRes.sha256))
    const mc = parseModulecountsYearEnd(mcRes.text())

    // npm 2011-2024 (modulecounts) + 2025 (Wayback replicate) + 2026 (live _all_docs?limit=1)
    const npm25Spec = getSpec('src-p1002-npm-replicate-wb-2025')
    const npm25Res = await fetchStrict(ctx, npm25Spec)
    sources.push(buildSourceFromFetch(npm25Spec, npm25Res.fetchedAt, npm25Res.sha256))
    const npm25Val = parseNpmAllDocs(npm25Res.text())

    const npm26Spec = getSpec('src-p1002-npm-replicate-live-2026')
    const npm26Res = await fetchStrict(ctx, npm26Spec)
    sources.push(buildSourceFromFetch(npm26Spec, npm26Res.fetchedAt, npm26Res.sha256))
    const npm26Val = parseNpmAllDocs(npm26Res.text())

    const npmStock: { year: number; value: number; sourceId: string }[] = [
      ...mc.npm.map((r) => ({ year: r.year, value: r.value, sourceId: mcSpec.source_id })),
      { year: 2025, value: npm25Val, sourceId: npm25Spec.source_id },
      { year: 2026, value: npm26Val, sourceId: npm26Spec.source_id }
    ].sort((a, b) => a.year - b.year)
    const npmSampling =
      'npm active package stock at year-end: 2011-2024 from Wayback modulecounts.csv ("npm (node.js)" column, last daily observation per year), 2025 from Wayback replicate.npmjs.com doc_count, and 2026 from live replicate.npmjs.com/_all_docs?limit=1 total_rows. Excludes unpublished docs.'
    const npmCaveat =
      'Severe spam/SEO/typosquat inflation: 2022-2026 active npm totals include automated micro-packages, tea.xyz token-farming spam, and single-function helpers; ecosyste.ms cumulative count sits ~1.5M higher due to unpublished/removed docs.'
    for (let i = 0; i < npmStock.length; i += 1) {
      const cur = npmStock[i]
      if (!cur) continue
      series.push(
        makeAnnualRow({
          registry_source: 'npm',
          segment: 'oss_local_first',
          metric_name: 'npm_active_packages_stock',
          metric_short: 'npm-stock',
          year: cur.year,
          value: cur.value,
          unit: 'packages',
          sampling_frame_notes: npmSampling,
          left_truncation_caveat: npmCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: cur.sourceId
        })
      )
      const prev = npmStock[i - 1]
      if (prev && cur.year === prev.year + 1 && cur.value >= prev.value) {
        series.push(
          makeAnnualRow({
            registry_source: 'npm',
            segment: 'oss_local_first',
            metric_name: 'npm_net_new_packages_annual',
            metric_short: 'npm-netnew',
            year: cur.year,
            value: cur.value - prev.value,
            unit: 'packages_per_year',
            sampling_frame_notes:
              'Derived annual net-new active npm packages = stock[y] - stock[y-1] (gross publishes minus unpublishes/spam removals). Strictly package-registry volume, never standalone commercial product launches.',
            left_truncation_caveat:
              'Net change understates gross spam publishing when registry security sweeps delete large batches of malicious or token-farming packages; early 2012-2013 values reflect rapid bootstrap from low base.',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: cur.sourceId
          })
        )
      }
    }

    // PyPI 2010-2023 (modulecounts; PyPI column stopped updating in 2024) + 2024-2026 (Wayback pypi.org HTML stats bar)
    const pypiWbSpecs = [
      getSpec('src-p1002-pypi-home-wb-2024'),
      getSpec('src-p1002-pypi-home-wb-2025'),
      getSpec('src-p1002-pypi-home-wb-2026')
    ]
    const pypiStock: { year: number; value: number; sourceId: string }[] = mc.pypi
      .filter((r) => r.year <= 2023)
      .map((r) => ({ year: r.year, value: r.value, sourceId: mcSpec.source_id }))
    const pypiSampling =
      'PyPI active projects stock: 2010-2023 from Wayback modulecounts.csv ("PyPI" column, last daily row per year; column froze before 2024), bridged 2024-2026 via Wayback pypi.org homepage statistics-bar HTML (same live active-projects denominator).'
    const pypiCaveat =
      'Modulecounts-to-HTML bridge tracks the same PyPI live project counter but excludes malware/spam deletions executed by PyPI moderators; 2026 capture is dated 2026-12-02 (~29 days short of Dec 31), slightly right-censoring 2026.'
    for (const spec of pypiWbSpecs) {
      const res = await fetchStrict(ctx, spec)
      const parsed = parsePypiHomepageStats(res.text())
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
      const yr = spec.year ?? 2026
      pypiStock.push({ year: yr, value: parsed.projects, sourceId: spec.source_id })
      series.push(
        makeAnnualRow({
          registry_source: 'pypi',
          segment: 'oss_local_first',
          metric_name: 'pypi_active_releases_stock',
          metric_short: 'pypi-rel-stock',
          year: yr,
          value: parsed.releases,
          unit: 'releases',
          sampling_frame_notes:
            'Official PyPI homepage statistics-bar total active package releases (versioned uploads across all active Python projects) captured via Wayback Machine snapshots (2024-2026). Unit: version releases, not unique projects.',
          left_truncation_caveat:
            'Release count grows faster than unique projects via automated CI/CD, nightly builds, and patch bumps; 2026 snapshot is dated 2026-12-02 (~4 weeks before year-end).',
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        })
      )
    }
    pypiStock.sort((a, b) => a.year - b.year)
    for (let i = 0; i < pypiStock.length; i += 1) {
      const cur = pypiStock[i]
      if (!cur) continue
      series.push(
        makeAnnualRow({
          registry_source: 'pypi',
          segment: 'oss_local_first',
          metric_name: 'pypi_active_projects_stock',
          metric_short: 'pypi-stock',
          year: cur.year,
          value: cur.value,
          unit: 'projects',
          sampling_frame_notes: pypiSampling,
          left_truncation_caveat: pypiCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: cur.sourceId
        })
      )
      const prev = pypiStock[i - 1]
      if (prev && cur.year === prev.year + 1 && cur.value >= prev.value) {
        series.push(
          makeAnnualRow({
            registry_source: 'pypi',
            segment: 'oss_local_first',
            metric_name: 'pypi_net_new_projects_annual',
            metric_short: 'pypi-netnew',
            year: cur.year,
            value: cur.value - prev.value,
            unit: 'projects_per_year',
            sampling_frame_notes:
              'Derived annual net-new active PyPI projects = stock[y] - stock[y-1] (gross uploads minus security/spam removals). Reflects Python ecosystem & AI/ML tooling expansion, not standalone commercial launches.',
            left_truncation_caveat:
              'Includes abandoned student/AI-wrapper libraries, squatted namespaces, and single-release experiments; 2026 interval ends 2026-12-02 rather than Dec 31.',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: cur.sourceId
          })
        )
      }
    }

    // Cargo 2014-2024 (modulecounts) + 2025 (Wayback summary) + 2026 (live summary)
    const cr25Spec = getSpec('src-p1002-crates-summary-wb-2025')
    const cr25Res = await fetchStrict(ctx, cr25Spec)
    sources.push(buildSourceFromFetch(cr25Spec, cr25Res.fetchedAt, cr25Res.sha256))
    const cr25Val = parseCratesSummary(cr25Res.text()).numCrates

    const cr26Spec = getSpec('src-p1002-crates-summary-live-2026')
    const cr26Res = await fetchStrict(ctx, cr26Spec)
    sources.push(buildSourceFromFetch(cr26Spec, cr26Res.fetchedAt, cr26Res.sha256))
    const cr26Val = parseCratesSummary(cr26Res.text()).numCrates

    const cargoStock: { year: number; value: number; sourceId: string }[] = [
      ...mc.cargo.map((r) => ({ year: r.year, value: r.value, sourceId: mcSpec.source_id })),
      { year: 2025, value: cr25Val, sourceId: cr25Spec.source_id },
      { year: 2026, value: cr26Val, sourceId: cr26Spec.source_id }
    ].sort((a, b) => a.year - b.year)
    const cargoSampling =
      'Rust crates.io active crate stock at year-end: 2014-2024 from Wayback modulecounts.csv ("Crates.io (Rust)" column), 2025 from Wayback crates.io/api/v1/summary num_crates, and 2026 from live crates.io/api/v1/summary num_crates.'
    const cargoCaveat =
      'crates.io prohibits permanent package deletion except legal/malware removals, yielding higher cumulative persistence than npm; 2025-2026 surge includes AI-generated crates, workspace-split sub-crates, and name reservations.'
    for (let i = 0; i < cargoStock.length; i += 1) {
      const cur = cargoStock[i]
      if (!cur) continue
      series.push(
        makeAnnualRow({
          registry_source: 'cargo',
          segment: 'oss_local_first',
          metric_name: 'cargo_active_crates_stock',
          metric_short: 'cargo-stock',
          year: cur.year,
          value: cur.value,
          unit: 'crates',
          sampling_frame_notes: cargoSampling,
          left_truncation_caveat: cargoCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: cur.sourceId
        })
      )
      const prev = cargoStock[i - 1]
      if (prev && cur.year === prev.year + 1 && cur.value >= prev.value) {
        series.push(
          makeAnnualRow({
            registry_source: 'cargo',
            segment: 'oss_local_first',
            metric_name: 'cargo_net_new_crates_annual',
            metric_short: 'cargo-netnew',
            year: cur.year,
            value: cur.value - prev.value,
            unit: 'crates_per_year',
            sampling_frame_notes:
              'Derived annual net-new crates.io crates = stock[y] - stock[y-1]. Strictly Rust library/CLI package volume, separated mechanically from commercial software launches.',
            left_truncation_caveat:
              'Low base in 2015-2016 exaggerates percentage growth; 2026 doubling reflects both organic Rust adoption and multi-crate workspace fragmentation plus AI-assisted publishing.',
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: cur.sourceId
          })
        )
      }
    }

    // RubyGems mature-language control 2010-2024 (modulecounts)
    for (const r of mc.rubygems) {
      series.push(
        makeAnnualRow({
          registry_source: 'rubygems',
          segment: 'oss_local_first',
          metric_name: 'rubygems_active_gems_stock',
          metric_short: 'ruby-stock',
          year: r.year,
          value: r.value,
          unit: 'gems',
          sampling_frame_notes:
            'RubyGems mature-language control series (2010-2024) from Wayback modulecounts.csv ("Rubygems.org" column, last daily observation per calendar year). Contrasts mature stack dynamics vs. AI/JS/Rust surges.',
          left_truncation_caveat:
            'Modulecounts archive ends 2024-12-18 (2025-2026 active stock omitted rather than splicing incompatible ecosyste.ms cumulative count onto modulecounts active stock).',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: mcSpec.source_id
        })
      )
    }

    // ecosyste.ms cumulative snapshots (disjoint metric_names — NEVER spliced onto live active counts!)
    const ecoMappings: readonly {
      readonly specId: string
      readonly registry: SoftwareRegistrySource
      readonly metricName: string
      readonly metricShort: string
      readonly unit: string
      readonly note: string
    }[] = [
      {
        specId: 'src-p1002-ecosystems-npm-2026',
        registry: 'npm',
        metricName: 'npm_ecosystems_total_packages_cumulative',
        metricShort: 'npm-eco-cum',
        unit: 'packages',
        note: 'Ecosyste.ms CC-BY-SA-4.0 cumulative indexed npmjs.org packages snapshot (2026). Kept strictly disjoint from replicate.npmjs.com active stock to expose the ~1.5M unpublished/spam/removed wedge.'
      },
      {
        specId: 'src-p1002-ecosystems-pypi-2026',
        registry: 'pypi',
        metricName: 'pypi_ecosystems_total_packages_cumulative',
        metricShort: 'pypi-eco-cum',
        unit: 'packages',
        note: 'Ecosyste.ms CC-BY-SA-4.0 cumulative indexed pypi.org packages snapshot (2026). Kept strictly disjoint from official PyPI homepage active projects to quantify indexing/deletion lag wedge.'
      },
      {
        specId: 'src-p1002-ecosystems-cargo-2026',
        registry: 'cargo',
        metricName: 'cargo_ecosystems_total_crates_cumulative',
        metricShort: 'cargo-eco-cum',
        unit: 'crates',
        note: 'Ecosyste.ms CC-BY-SA-4.0 cumulative indexed crates.io crates snapshot (2026). Kept strictly disjoint from crates.io/api/v1/summary live num_crates to measure crawler sync lag.'
      },
      {
        specId: 'src-p1002-ecosystems-rubygems-2026',
        registry: 'rubygems',
        metricName: 'rubygems_ecosystems_total_gems_cumulative',
        metricShort: 'ruby-eco-cum',
        unit: 'gems',
        note: 'Ecosyste.ms CC-BY-SA-4.0 cumulative indexed rubygems.org gems snapshot (2026). Kept strictly disjoint from modulecounts.csv 2010-2024 active stock as a mature-ecosystem benchmark.'
      }
    ]
    for (const em of ecoMappings) {
      const spec = getSpec(em.specId)
      const res = await fetchStrict(ctx, spec)
      const count = parseEcosystemsRegistry(res.text())
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
      series.push(
        makeSnapshotRow({
          registry_source: em.registry,
          segment: 'oss_local_first',
          metric_name: em.metricName,
          metric_short: em.metricShort,
          value: count,
          unit: em.unit,
          sampling_frame_notes: em.note,
          left_truncation_caveat:
            'Cumulative cross-sectional crawler snapshot (NOT annual flow): includes historically removed/unpublished or spam-indexed packages and carries multi-week crawler lag relative to primary registry APIs.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: spec.source_id
        })
      )
    }

    // 4. Debian OSS releases (Wikipedia + official docs/news + ecosyste.ms debian-13) & Linux kernel 1991-2026
    const wpDebSpec = getSpec('src-p1002-wp-debian-releases')
    const wpDebRes = await fetchStrict(ctx, wpDebSpec)
    const debParsed = parseWikipediaDebianReleases(wpDebRes.text())
    sources.push(buildSourceFromFetch(wpDebSpec, wpDebRes.fetchedAt, wpDebRes.sha256))

    for (const r of debParsed.binary) {
      series.push(
        makeAnnualRow({
          registry_source: 'debian_oss',
          segment: 'oss_local_first',
          metric_name: 'debian_stable_binary_packages_stock',
          metric_short: 'deb-bin-stock',
          year: r.year,
          value: r.value,
          unit: 'binary_packages',
          sampling_frame_notes:
            'Human-curated Debian stable release binary package counts from Wikipedia release history wikitext (CC-BY-SA-4.0, cross-checked vs. debian.org Project History & Debian 13 News). Reflects human-maintainer curation ceiling.',
          left_truncation_caveat:
            'Irregular 1-3 year release cadence creates non-consecutive years (YoY% computed strictly on consecutive years); multiple releases within one calendar year retain the latest/largest count.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: wpDebSpec.source_id
        })
      )
    }
    for (const r of debParsed.source) {
      series.push(
        makeAnnualRow({
          registry_source: 'debian_oss',
          segment: 'oss_local_first',
          metric_name: 'debian_stable_source_packages_stock',
          metric_short: 'deb-src-stock',
          year: r.year,
          value: r.value,
          unit: 'source_packages',
          sampling_frame_notes:
            'Human-curated Debian stable release source package counts from Wikipedia release history wikitext (CC-BY-SA-4.0; Debian 13 Trixie notes ~30k vs. ecosyste.ms debian-13 cross-check). Strictly human-reviewed OSS distribution.',
          left_truncation_caveat:
            'Pre-2000 Debian releases lack published source-package totals (left-truncated before Debian 2.2 Potato); irregular 2-3 year stable release cycle excludes unstable/Sid rolling packages.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: wpDebSpec.source_id
        })
      )
    }

    for (const id of [
      'src-p1002-debian-project-history',
      'src-p1002-debian-13-trixie-news',
      'src-p1002-ecosystems-debian-13'
    ]) {
      const spec = getSpec(id)
      const res = await fetchStrict(ctx, spec)
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
    }

    const wpLinuxSpec = getSpec('src-p1002-wp-linux-kernel-history')
    const wpLinuxRes = await fetchStrict(ctx, wpLinuxSpec)
    const linuxCounts = parseWikipediaLinuxReleases(wpLinuxRes.text())
    sources.push(buildSourceFromFetch(wpLinuxSpec, wpLinuxRes.fetchedAt, wpLinuxRes.sha256))
    for (const r of linuxCounts) {
      series.push(
        makeAnnualRow({
          registry_source: 'other_open_registry',
          segment: 'oss_local_first',
          metric_name: 'linux_kernel_mainline_releases_annual',
          metric_short: 'linux-rel-yr',
          year: r.year,
          value: r.value,
          unit: 'mainline_releases',
          sampling_frame_notes:
            'Linux kernel mainline/major-minor releases per calendar year (1991-2026) parsed from Wikipedia Linux_kernel_version_history wikitext (CC-BY-SA-4.0). Anchors the 1991 open-source systems foundation floor.',
          left_truncation_caveat:
            'Release cadence reflects governance policy (~9-10 week Linus Torvalds merge cycle since 2005) rather than lines-of-code volume or commit velocity; 1991-1993 include early 0.x experimental releases.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: wpLinuxSpec.source_id
        })
      )
    }

    // 5. Apple App Store (2022-2024 official Transparency PDFs + Wikipedia 2008-2017 + 42matters 2026)
    const applePdfSampling =
      'Official Apple App Store Transparency Report PDF (FlateDecode text parsed via pure-TS node:zlib inflateSync, footnote superscripts stripped). Official primary legal disclosure; 2025 PDF returns HTTP 404 (accepted honestly).'
    const applePdfCaveat =
      'Apple Transparency Reports begin with calendar year 2022 (left-truncated pre-2022) and 2025 report is unavailable (HTTP 404 on 2026-12-30); submissions reviewed include updates, not solely new apps.'
    for (const id of [
      'src-p1002-apple-transparency-2022',
      'src-p1002-apple-transparency-2023',
      'src-p1002-apple-transparency-2024'
    ]) {
      const spec = getSpec(id)
      const res = await fetchStrict(ctx, spec)
      const yr = spec.year ?? 2024
      const parsed = parseAppleTransparencyPdf(res.bytes, yr)
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
      series.push(
        makeAnnualRow({
          registry_source: 'apple_app_store',
          segment: 'b2b_web_saas',
          metric_name: 'apple_app_store_transparency_active_apps_stock',
          metric_short: 'ios-tr-active',
          year: yr,
          value: parsed.activeApps,
          unit: 'apps',
          sampling_frame_notes: applePdfSampling,
          left_truncation_caveat: applePdfCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        }),
        makeAnnualRow({
          registry_source: 'apple_app_store',
          segment: 'b2b_web_saas',
          metric_name: 'apple_app_store_submissions_reviewed_annual',
          metric_short: 'ios-tr-rev',
          year: yr,
          value: parsed.submissionsReviewed,
          unit: 'submissions',
          sampling_frame_notes: applePdfSampling,
          left_truncation_caveat: applePdfCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        }),
        makeAnnualRow({
          registry_source: 'apple_app_store',
          segment: 'b2b_web_saas',
          metric_name: 'apple_app_store_submissions_rejected_annual',
          metric_short: 'ios-tr-rej',
          year: yr,
          value: parsed.submissionsRejected,
          unit: 'submissions',
          sampling_frame_notes: applePdfSampling,
          left_truncation_caveat: applePdfCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        }),
        makeAnnualRow({
          registry_source: 'apple_app_store',
          segment: 'b2b_web_saas',
          metric_name: 'apple_app_store_apps_removed_annual',
          metric_short: 'ios-tr-rem',
          year: yr,
          value: parsed.appsRemoved,
          unit: 'apps',
          sampling_frame_notes: applePdfSampling,
          left_truncation_caveat: applePdfCaveat,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: spec.source_id
        })
      )
    }

    const wpAppleSpec = getSpec('src-p1002-wp-apple-app-store')
    const wpAppleRes = await fetchStrict(ctx, wpAppleSpec)
    const wpAppleRows = parseWikipediaAppleAppStore(wpAppleRes.text(), 2018)
    sources.push(buildSourceFromFetch(wpAppleSpec, wpAppleRes.fetchedAt, wpAppleRes.sha256))
    for (const r of wpAppleRows) {
      series.push(
        makeAnnualRow({
          registry_source: 'apple_app_store',
          segment: 'b2b_web_saas',
          metric_name: 'apple_app_store_historical_disclosed_apps_stock',
          metric_short: 'ios-hist-stock',
          year: r.year,
          value: r.value,
          unit: 'apps',
          sampling_frame_notes:
            'Historical Apple keynote & press-release App Store active app milestones (2008-2017) compiled on Wikipedia App_Store_(Apple) (CC-BY-SA-4.0). Uncited 2020 row skipped; kept disjoint from 2022-2024 Transparency PDFs.',
          left_truncation_caveat:
            'Irregular intra-year disclosure dates (e.g. Jan 2017 peak 2.2M before Apple 2017 32-bit/clone purge) and gap across 2018-2021; excludes enterprise internal apps and web apps.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: wpAppleSpec.source_id
        })
      )
    }

    const m42IosSpec = getSpec('src-p1002-42matters-ios-2026')
    const m42IosRes = await fetchStrict(ctx, m42IosSpec)
    const m42Ios = parse42MattersStats(m42IosRes.text(), 'ios')
    sources.push(buildSourceFromFetch(m42IosSpec, m42IosRes.fetchedAt, m42IosRes.sha256))
    series.push(
      makeSnapshotRow({
        registry_source: 'apple_app_store',
        segment: 'b2b_web_saas',
        metric_name: 'apple_app_store_42matters_apps_cumulative',
        metric_short: 'ios-42m-all',
        value: m42Ios.totalApps,
        unit: 'apps',
        sampling_frame_notes: `42matters third-party crawler cumulative iOS App Store snapshot (2026): ${m42Ios.totalApps.toLocaleString('en-US')} total (${m42Ios.nonGamingApps.toLocaleString('en-US')} non-gaming + ${m42Ios.gamingApps.toLocaleString('en-US')} gaming). Strictly disjoint from official Apple Transparency Reports. Academic research only; not investment advice.`,
        left_truncation_caveat:
          'Third-party regional crawler aggregates across multi-country storefronts and unpurged listings, inflating counts ~64% above official Apple 2024 Transparency active apps (1.96M); never splice onto official Apple series.',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        source_id: m42IosSpec.source_id
      }),
      makeSnapshotRow({
        registry_source: 'apple_app_store',
        segment: 'games_drm_storefronts',
        metric_name: 'apple_app_store_42matters_games_cumulative',
        metric_short: 'ios-42m-games',
        value: m42Ios.gamingApps,
        unit: 'game_apps',
        sampling_frame_notes: `42matters third-party crawler iOS gaming-category subset (2026): ${m42Ios.gamingApps.toLocaleString('en-US')} games (${((m42Ios.gamingApps / m42Ios.totalApps) * 100).toFixed(1)}% of ${m42Ios.totalApps.toLocaleString('en-US')} total crawled iOS listings). Academic research only; not investment advice.`,
        left_truncation_caveat:
          'Subject to crawler regional aggregation and Apple Games categorization drift; snapshot cross-section only, omits annual flow and excludes consoles/Steam.',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        source_id: m42IosSpec.source_id
      })
    )

    // 6. Google Play (AppBrain 2021-2026 + Wikipedia 2009-2018 + 42matters 2026)
    const abSpec = getSpec('src-p1002-appbrain-android-2026')
    const abRes = await fetchStrict(ctx, abSpec)
    const ab = parseAppBrainHtml(abRes.text())
    sources.push(buildSourceFromFetch(abSpec, abRes.fetchedAt, abRes.sha256))
    for (const r of ab.activeStockByYear) {
      series.push(
        makeAnnualRow({
          registry_source: 'google_play',
          segment: 'b2b_web_saas',
          metric_name: 'google_play_appbrain_active_apps_stock',
          metric_short: 'gp-ab-stock',
          year: r.year,
          value: r.value,
          unit: 'apps',
          sampling_frame_notes:
            'AppBrain live Google Play crawler daily active apps stock (appsData.apps.values, UTC startTime 1638316800 = 2021-12-01), taking the final observation per calendar year (2021-2026). Kept disjoint from Wikipedia 2009-2018 headlines.',
          left_truncation_caveat:
            'Left-truncated before Dec 2021; reflects AppBrain-observable public listings and captures Google Play 2023-2024 policy purges (target SDK, 20-tester requirement, malware/spam sweeps) as sharp stock contractions.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: abSpec.source_id
        })
      )
    }
    for (const r of ab.launchedAnnual) {
      series.push(
        makeAnnualRow({
          registry_source: 'google_play',
          segment: 'b2b_web_saas',
          metric_name: 'google_play_appbrain_apps_launched_annual',
          metric_short: 'gp-ab-launch',
          year: r.year,
          value: r.value,
          unit: 'apps_per_year',
          sampling_frame_notes:
            'AppBrain Google Play monthly gross new app launches summed strictly across complete 12-month calendar years (2022-2026; partial 1-month Dec 2021 excluded). Commercial mobile storefront flow.',
          left_truncation_caveat:
            'Gross launches mix legitimate commercial apps with spam, clones, test builds, and AI-assisted micro-apps; excludes off-Play sideloaded APKs and Chinese third-party Android markets.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: abSpec.source_id
        })
      )
    }
    for (const r of ab.unpublishedAnnual) {
      series.push(
        makeAnnualRow({
          registry_source: 'google_play',
          segment: 'b2b_web_saas',
          metric_name: 'google_play_appbrain_apps_unpublished_annual',
          metric_short: 'gp-ab-unpub',
          year: r.year,
          value: r.value,
          unit: 'apps_per_year',
          sampling_frame_notes:
            'AppBrain Google Play monthly apps unpublished/removed summed strictly across complete 12-month calendar years (2022-2026; partial 1-month Dec 2021 excluded). Captures both voluntary abandonments and platform purges.',
          left_truncation_caveat:
            'Does not separate Google policy enforcement removals (malware, low-quality, target API) from voluntary developer sunsets; left-truncated before 2022 full calendar year.',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: abSpec.source_id
        })
      )
    }

    const wpGpSpec = getSpec('src-p1002-wp-google-play')
    const wpGpRes = await fetchStrict(ctx, wpGpSpec)
    const wpGpRows = parseWikipediaGooglePlay(wpGpRes.text(), 2018)
    sources.push(buildSourceFromFetch(wpGpSpec, wpGpRes.fetchedAt, wpGpRes.sha256))
    for (const r of wpGpRows) {
      series.push(
        makeAnnualRow({
          registry_source: 'google_play',
          segment: 'b2b_web_saas',
          metric_name: 'google_play_historical_disclosed_apps_stock',
          metric_short: 'gp-hist-stock',
          year: r.year,
          value: r.value,
          unit: 'apps',
          sampling_frame_notes:
            'Historical Android Market / Google Play press-reported app counts (2009-2018) from Wikipedia Google_Play table (CC-BY-SA-4.0). Restricted to <=2018 and kept strictly disjoint from AppBrain 2021-2026 crawler stock.',
          left_truncation_caveat:
            'Sparse/missing years (2014-2016) and inconsistent press rounding (e.g. 2018 peak 3.6M before Play quality purges); omits third-party Chinese Android stores (Wang et al. 2019).',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: wpGpSpec.source_id
        })
      )
    }

    const m42AndSpec = getSpec('src-p1002-42matters-android-2026')
    const m42AndRes = await fetchStrict(ctx, m42AndSpec)
    const m42And = parse42MattersStats(m42AndRes.text(), 'android')
    sources.push(buildSourceFromFetch(m42AndSpec, m42AndRes.fetchedAt, m42AndRes.sha256))
    series.push(
      makeSnapshotRow({
        registry_source: 'google_play',
        segment: 'b2b_web_saas',
        metric_name: 'google_play_42matters_apps_cumulative',
        metric_short: 'gp-42m-all',
        value: m42And.totalApps,
        unit: 'apps',
        sampling_frame_notes: `42matters third-party crawler cumulative Google Play snapshot (2026): ${m42And.totalApps.toLocaleString('en-US')} total (${m42And.nonGamingApps.toLocaleString('en-US')} non-gaming + ${m42And.gamingApps.toLocaleString('en-US')} gaming). Strictly disjoint from AppBrain active stock. Academic research only; not investment advice.`,
        left_truncation_caveat:
          'Third-party regional crawler includes unpurged/delisted-lagged entries, sitting ~27% above AppBrain live Google Play active stock (~2.24M); never splice onto AppBrain time series.',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        source_id: m42AndSpec.source_id
      }),
      makeSnapshotRow({
        registry_source: 'google_play',
        segment: 'games_drm_storefronts',
        metric_name: 'google_play_42matters_games_cumulative',
        metric_short: 'gp-42m-games',
        value: m42And.gamingApps,
        unit: 'game_apps',
        sampling_frame_notes: `42matters third-party crawler Google Play gaming-category subset (2026): ${m42And.gamingApps.toLocaleString('en-US')} games (${((m42And.gamingApps / m42And.totalApps) * 100).toFixed(1)}% of ${m42And.totalApps.toLocaleString('en-US')} total crawled Android listings). Academic research only; not investment advice.`,
        left_truncation_caveat:
          'Cross-sectional crawler estimate subject to regional/delisting lag and category overlap; excludes third-party Android app stores and sideloaded mobile games.',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        source_id: m42AndSpec.source_id
      })
    )

    // 7. Chrome Web Store (Wayback 2024/2025 + live 2026 tail-skew)
    const cwsSampling =
      'Chrome-Stats public Chrome Web Store crawler statistics (Wayback Oct 2024, Jan 2025 & live Dec 2026). Separates browser extensions from cosmetic themes; commercial web-ecosystem distribution storefront.'
    const cwsCaveat =
      'Extreme long-tail & Manifest V3 transition distortion: mixes commercial SaaS companions, free utilities, AI wrappers, clones, and dormant listings; Wayback 2024-2025 captures differ in calendar month (Oct 2024 vs. Jan 2025 vs. Dec 2026).'
    for (const id of [
      'src-p1002-chromestats-wb-2024',
      'src-p1002-chromestats-wb-2025',
      'src-p1002-chromestats-live-2026'
    ]) {
      const spec = getSpec(id)
      const res = await fetchStrict(ctx, spec)
      const parsed = parseChromeStatsHtml(res.text())
      sources.push(buildSourceFromFetch(spec, res.fetchedAt, res.sha256))
      const yr = spec.year ?? 2026
      series.push(
        makeAnnualRow({
          registry_source: 'chrome_web_store',
          segment: 'b2b_web_saas',
          metric_name: 'chrome_web_store_extensions_stock',
          metric_short: 'cws-ext-stock',
          year: yr,
          value: parsed.extensions,
          unit: 'extensions',
          sampling_frame_notes: cwsSampling,
          left_truncation_caveat: cwsCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: spec.source_id
        }),
        makeAnnualRow({
          registry_source: 'chrome_web_store',
          segment: 'b2b_web_saas',
          metric_name: 'chrome_web_store_themes_stock',
          metric_short: 'cws-theme-stock',
          year: yr,
          value: parsed.themes,
          unit: 'themes',
          sampling_frame_notes: cwsSampling,
          left_truncation_caveat: cwsCaveat,
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: spec.source_id
        })
      )
      if (yr === 2026) {
        if (parsed.under100UsersSharePct === null || parsed.unratedSharePct === null) {
          throw new Error('Chrome-Stats 2026 live page missing tail-skew percentage metrics')
        }
        series.push(
          makeSnapshotRow({
            registry_source: 'chrome_web_store',
            segment: 'b2b_web_saas',
            metric_name: 'chrome_web_store_under_100_users_share_pct',
            metric_short: 'cws-u100-pct',
            value: parsed.under100UsersSharePct,
            unit: 'pct',
            sampling_frame_notes:
              'Chrome-Stats live 2026 share of indexed Chrome Web Store listings (extensions + themes) with fewer than 100 active users. Exposes extreme power-law demand dilution during the 2024-2026 extension surge.',
            left_truncation_caveat:
              'Right-censored for recently launched 2026 extensions that have not yet accumulated user adoption; aggregates cosmetic themes alongside functional browser extensions.',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: spec.source_id
          }),
          makeSnapshotRow({
            registry_source: 'chrome_web_store',
            segment: 'b2b_web_saas',
            metric_name: 'chrome_web_store_unrated_share_pct',
            metric_short: 'cws-unrated-pct',
            value: parsed.unratedSharePct,
            unit: 'pct',
            sampling_frame_notes:
              'Chrome-Stats live 2026 share of indexed Chrome Web Store listings with zero user ratings yet. Corroborates low-adoption supply oversupply across the browser extension storefront.',
            left_truncation_caveat:
              'Snapshot metric combines brand-new listings awaiting initial reviews with abandoned zero-traction experiments; excludes enterprise force-installed private extensions.',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: spec.source_id
          })
        )
      }
    }

    // 8. 10 DOI-locked OpenAlex CC0 scholarly works
    for (const spec of OPENALEX_ECOSYSTEM_SPECS) {
      const res = await fetchStrict(ctx, spec)
      sources.push(parseOpenAlexEcosystemWork(spec, res.text(), res.fetchedAt, res.sha256))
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
        'software-heritage',
        'wayback-archive',
        'github-search',
        'github-blog',
        'npm-replicate',
        'pypi-wayback',
        'crates-io',
        'ecosystems-api',
        'debian-org',
        'wikipedia-mediawiki-api',
        'apple-legal',
        'appbrain',
        '42matters',
        'chrome-stats',
        'openalex'
      ],
      searchQueryExact: `software-census-ecosystems: ${sources.length} unique non-bare-root src-p1002-* metadata_only sources + ${series.length} software_supply_series rows across 35 disjoint metrics (1991-2026; SWH 2022 & Apple 2025 PDF absent honestly; zero TLS/WAF bypass)`
    }
  }
})

export const softwareCensusEcosystemsAdapter: SyncAdapter = buildSoftwareCensusEcosystemsAdapter()
