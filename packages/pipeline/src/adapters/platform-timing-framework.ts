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
import { parseSecFilingHtmlProof } from './software-monetization-forensics.ts'

export const PLATFORM_TIMING_FRAMEWORK_PROVIDER_ID = 'platform-timing-framework-sources'

const HTTP_PROVIDER_DOCS = 'platform-timing-framework'
const HTTP_PROVIDER_SEC = 'platform-timing-sec'
const HTTP_PROVIDER_OA = 'platform-timing-oa'
const HTTP_PROVIDER_WB = 'platform-timing-wb'

export type PlatformTimingSourceGroup = 'sec_edgar' | 'wayback_casualty' | 'primary_doc' | 'openalex'

export interface PlatformTimingSourceSpec {
  readonly source_id: string
  readonly group: PlatformTimingSourceGroup
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html' | 'md'
  readonly httpProviderId: string
  readonly expectedDoi?: string
  readonly expectedToken?: string
  readonly minBytes?: number
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
}

/**
 * Twelve caught wrong-paper DOI traps mechanically banned from `src-p1107-*`.
 */
export const BANNED_P1107_WRONG_DOIS: readonly string[] = [
  '10.1016/j.jfineco.2017.12.001',
  '10.1002/smj.2786',
  '10.2307/2095614',
  '10.1109/mm.2010.89',
  '10.1145/1666420.1666429',
  '10.1177/1075547095017002003',
  '10.1080/08956308.1999.11671261',
  '10.3386/w25132',
  '10.1016/j.jfineco.2017.10.004',
  '10.1002/smj.2913',
  '10.2307/2095615',
  '10.1111/1467-6451.00143'
]

/**
 * Banned WAF-403 hosts, SI-rebranded NIST pages, EUR-Lex 202/0B, EC 429, soft redirects,
 * rate-limited unauthenticated api.github.com, and 6 dead 404 URLs.
 */
export const BANNED_P1107_URL_SUBSTRINGS: readonly string[] = [
  'fcc.gov/general/national-broadband-plan',
  'iso.org/standard/42001',
  'nist.gov/caisi',
  'nist.gov/caissi',
  'eur-lex.europa.eu/EN/legal-content/summary/artificial-intelligence-act.html',
  'commission.europa.eu',
  'media.ford.com',
  'pytorch.org/blog/pytorch-foundation',
  'salesforce.com/news/press-releases/2010/12/08/salesforce-com-signs-definitive-agreement-to-acquire-heroku',
  'api.github.com',
  'apple.com/newsroom/2009/04/24Apples-App-Store-Downloads-Top-One-Billion/',
  '1210-cruise.html',
  'stripe.com/annual-letter',
  'stripe.com/blog/stripe-launches',
  'linuxfoundation.org/press/press-release/welcoming-pytorch-to-the-linux-foundation',
  'sec.gov/Archives/edgar/data/1080359/000091205701523508/a2053683z8-k.htm'
]

/**
 * 37 already-canonical URLs (29 OpenAlex + 8 primary/SEC) excluded from `src-p1107-*`
 * to preserve zero URL collisions (`dup_urls === 4` exact).
 */
export const EXCLUDED_CANONICAL_P1107_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2006484379',
  'https://api.openalex.org/works/W3121972476',
  'https://api.openalex.org/works/W1981733426',
  'https://api.openalex.org/works/W2099670044',
  'https://api.openalex.org/works/W3124269743',
  'https://api.openalex.org/works/W3125571233',
  'https://api.openalex.org/works/W2033912020',
  'https://api.openalex.org/works/W2897697024',
  'https://api.openalex.org/works/W2400126264',
  'https://api.openalex.org/works/W4252733663',
  'https://api.openalex.org/works/W1900470919',
  'https://api.openalex.org/works/W2098089300',
  'https://api.openalex.org/works/W2095561982',
  'https://api.openalex.org/works/W1535129021',
  'https://api.openalex.org/works/W2112390372',
  'https://api.openalex.org/works/W2114296561',
  'https://api.openalex.org/works/W2019895664',
  'https://api.openalex.org/works/W2129261459',
  'https://api.openalex.org/works/W2032654443',
  'https://api.openalex.org/works/W2035638978',
  'https://api.openalex.org/works/W1516051863',
  'https://api.openalex.org/works/W1993428784',
  'https://api.openalex.org/works/W3125833157',
  'https://api.openalex.org/works/W2012395467',
  'https://api.openalex.org/works/W2072197860',
  'https://api.openalex.org/works/W2027039996',
  'https://api.openalex.org/works/W2052419127',
  'https://api.openalex.org/works/W2890782667',
  'https://api.openalex.org/works/W3021774595',
  'https://aws.amazon.com/blogs/aws/amazon_ec2_beta/',
  'https://www.fedramp.gov/20x/',
  'https://www.sec.gov/Archives/edgar/data/1561550/000156155026000010/ddog-20251231.htm',
  'https://www.sec.gov/Archives/edgar/data/1489933/000148993326000012/twlo-20251231.htm',
  'https://www.sec.gov/Archives/edgar/data/1640147/000164014726000015/snow-20260131.htm',
  'https://www.sec.gov/Archives/edgar/data/1467858/000146785825000027/gm-20241231.htm',
  'https://www.sec.gov/Archives/edgar/data/1660134/000166013426000011/okta-20260131.htm',
  'https://www.sec.gov/Archives/edgar/data/1477333/000147733326000010/cloud-20251231.htm'
]

/**
 * 67 live-verified HTTP 200, non-bare-root, zero-collision `src-p1107-*` `metadata_only` sources:
 * - 3 SEC EDGAR filings (Workday FY2026 10-K, Uber FY2025 10-K, Ford Q3 2022 10-Q Argo AI $2.7B impairment)
 * - 29 primary platform, premature-casualty (incl. 3 Wayback id_), statutory & edge-AI runtime docs
 * - 35 direct OpenAlex CC0-1.0 peer-reviewed works (1957-2018)
 */
export const PLATFORM_TIMING_SOURCES: readonly PlatformTimingSourceSpec[] = [
  // 1-3: SEC EDGAR Filings (Public-Domain, sequential 350ms/1-concurrent, NO Range header)
  {
    source_id: 'src-p1107-sec-workday-10k-fy2026',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1327811/000132781126000014/wday-20260131.htm',
    license_spdx: 'Public-Domain',
    title: 'Workday, Inc. — FY2026 Form 10-K Annual Report',
    authors_or_org: 'Workday, Inc. (SEC EDGAR CIK 0001327811)',
    fallbackPublishedAt: '2026-03-09',
    slug: 'p1107-sec-workday-10k-fy2026',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    expectedToken: 'Workday',
    minBytes: 50_000
  },
  {
    source_id: 'src-p1107-sec-uber-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1543151/000154315126000015/uber-20251231.htm',
    license_spdx: 'Public-Domain',
    title: 'Uber Technologies, Inc. — FY2025 Form 10-K Annual Report',
    authors_or_org: 'Uber Technologies, Inc. (SEC EDGAR CIK 0001543151)',
    fallbackPublishedAt: '2026-02-13',
    slug: 'p1107-sec-uber-10k-fy2025',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    expectedToken: 'Uber',
    minBytes: 50_000
  },
  {
    source_id: 'src-p1107-sec-ford-10q-q3-2022',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/37996/000003799622000073/f-20220930.htm',
    license_spdx: 'Public-Domain',
    title: 'Ford Motor Company — Q3 2022 Form 10-Q (Argo AI $2.7B Impairment)',
    authors_or_org: 'Ford Motor Company (SEC EDGAR CIK 0000037996)',
    fallbackPublishedAt: '2022-10-26',
    slug: 'p1107-sec-ford-10q-q3-2022',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    expectedToken: 'Argo AI',
    minBytes: 50_000
  },

  // 4-32: 29 Primary Platform, Premature-Casualty (incl. 3 Wayback id_), Statutory & Edge-AI Runtime Docs
  {
    source_id: 'src-p1107-aws-s3-launch-2006',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://aws.amazon.com/blogs/aws/amazon_s3/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Amazon S3 — Simple Storage Service Launch Announcement (March 2006)',
    authors_or_org: 'Amazon Web Services (Jeff Barr)',
    fallbackPublishedAt: '2006-03-14',
    slug: 'p1107-aws-s3-launch-2006',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-nist-sp800-145-cloud',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://csrc.nist.gov/pubs/sp/800/145/final',
    license_spdx: 'Public-Domain',
    title: 'NIST SP 800-145: The NIST Definition of Cloud Computing',
    authors_or_org: 'National Institute of Standards and Technology (CSRC)',
    fallbackPublishedAt: '2011-09-28',
    slug: 'p1107-nist-sp800-145-cloud',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-docker-company',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.docker.com/company/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Docker Company Overview and Container Ecosystem History',
    authors_or_org: 'Docker, Inc.',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-docker-company',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-aws-lambda-launch-2014',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://aws.amazon.com/blogs/aws/run-code-cloud/',
    license_spdx: 'All-Rights-Reserved',
    title: 'AWS Lambda — Run Code in the Cloud Launch Announcement (November 2014)',
    authors_or_org: 'Amazon Web Services (Jeff Barr)',
    fallbackPublishedAt: '2014-11-13',
    slug: 'p1107-aws-lambda-launch-2014',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-k8s-10-years-2024',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/',
    license_spdx: 'CC-BY-4.0',
    title: '10 Years of Kubernetes — Cloud-Native Orchestration Decade Retrospective',
    authors_or_org: 'Kubernetes Authors / CNCF',
    fallbackPublishedAt: '2024-06-06',
    slug: 'p1107-k8s-10-years-2024',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-apple-iphone-2007',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Apple Reinvents the Phone with iPhone (January 2007 Newsroom)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2007-01-09',
    slug: 'p1107-apple-iphone-2007',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-android-oha-2007',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.openhandsetalliance.com/press_110507.html',
    license_spdx: 'All-Rights-Reserved',
    title: 'Industry Leaders Announce Open Platform for Mobile Devices (Open Handset Alliance / Android)',
    authors_or_org: 'Open Handset Alliance',
    fallbackPublishedAt: '2007-11-05',
    slug: 'p1107-android-oha-2007',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-apple-appstore-2008',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.apple.com/newsroom/2008/07/10iPhone-3G-on-Sale-Tomorrow/',
    license_spdx: 'All-Rights-Reserved',
    title: 'iPhone 3G on Sale Tomorrow — App Store Launch Announcement (July 2008)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2008-07-10',
    slug: 'p1107-apple-appstore-2008',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-3gpp-lte-rel8',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.3gpp.org/specifications-technologies/releases/release-8',
    license_spdx: 'All-Rights-Reserved',
    title: '3GPP Release 8 — LTE Radio and Evolved Packet Core Specification',
    authors_or_org: '3GPP (3rd Generation Partnership Project)',
    fallbackPublishedAt: '2008-12-11',
    slug: 'p1107-3gpp-lte-rel8',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-a16z-software-eating-world-2011',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://a16z.com/why-software-is-eating-the-world/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Why Software Is Eating the World (August 2011)',
    authors_or_org: 'Marc Andreessen (Andreessen Horowitz)',
    fallbackPublishedAt: '2011-08-20',
    slug: 'p1107-a16z-software-eating-world-2011',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-tensorflow-oss-2015',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://research.google/blog/tensorflow-googles-latest-machine-learning-system-open-sourced-for-everyone/',
    license_spdx: 'All-Rights-Reserved',
    title: "TensorFlow — Google's Latest Machine Learning System, Open Sourced for Everyone",
    authors_or_org: 'Google Research',
    fallbackPublishedAt: '2015-11-09',
    slug: 'p1107-tensorflow-oss-2015',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-hf-transformers-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://huggingface.co/docs/transformers/index',
    license_spdx: 'Apache-2.0',
    title: 'Hugging Face Transformers Library Documentation',
    authors_or_org: 'Hugging Face',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-hf-transformers-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-github-copilot-preview-2021',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.github.com/news-insights/product-news/introducing-github-copilot-ai-pair-programmer/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Introducing GitHub Copilot: Your AI Pair Programmer (Technical Preview, June 2021)',
    authors_or_org: 'GitHub',
    fallbackPublishedAt: '2021-06-29',
    slug: 'p1107-github-copilot-preview-2021',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-github-copilot-ga-2022',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.github.com/news-insights/product-news/github-copilot-is-generally-available-to-all-developers/',
    license_spdx: 'All-Rights-Reserved',
    title: 'GitHub Copilot Is Generally Available to All Developers (June 2022)',
    authors_or_org: 'GitHub',
    fallbackPublishedAt: '2022-06-21',
    slug: 'p1107-github-copilot-ga-2022',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-google-wave-shutdown-2010',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://googleblog.blogspot.com/2010/08/update-on-google-wave.html',
    license_spdx: 'All-Rights-Reserved',
    title: 'Update on Google Wave — Official Development Discontinuation Notice (August 2010)',
    authors_or_org: 'Google Official Blog (Urs Hoelzle)',
    fallbackPublishedAt: '2010-08-04',
    slug: 'p1107-google-wave-shutdown-2010',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-google-glass-explorer-2015-wb',
    group: 'wayback_casualty',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20150116025155id_/https://plus.google.com/+GoogleGlass/posts/9uiwXY42tvc',
    license_spdx: 'All-Rights-Reserved',
    title: 'Google Glass Explorer Program Graduation / Discontinuation Announcement (Wayback id_ 2015-01-16)',
    authors_or_org: 'Google Glass (archived via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2015-01-15',
    slug: 'p1107-google-glass-explorer-2015-wb',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_WB,
    minBytes: 500
  },
  {
    source_id: 'src-p1107-onlive-shutdown-2015-wb',
    group: 'wayback_casualty',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20150403134339id_/https://games.onlive.com/farewell/games',
    license_spdx: 'All-Rights-Reserved',
    title: 'OnLive Cloud Gaming Farewell / Service Shutdown Notice (Wayback id_ 2015-04-03)',
    authors_or_org: 'OnLive (archived via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2015-04-02',
    slug: 'p1107-onlive-shutdown-2015-wb',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_WB,
    minBytes: 500
  },
  {
    source_id: 'src-p1107-ibm-watson-health-divest-2022',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://newsroom.ibm.com/2022-01-21-Francisco-Partners-to-Acquire-IBMs-Healthcare-Data-and-Analytics-Assets',
    license_spdx: 'All-Rights-Reserved',
    title: "Francisco Partners to Acquire IBM's Healthcare Data and Analytics Assets (Watson Health Divestiture)",
    authors_or_org: 'IBM Newsroom',
    fallbackPublishedAt: '2022-01-21',
    slug: 'p1107-ibm-watson-health-divest-2022',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-kite-shutdown-2022-wb',
    group: 'wayback_casualty',
    source_kind: 'lab_blog',
    url: 'https://web.archive.org/web/20221117093651id_/https://www.kite.com/blog/product/kite-is-saying-farewell/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Kite Is Saying Farewell — AI Code Completion Shutdown Notice (Wayback id_ 2022-11-17)',
    authors_or_org: 'Kite / Adam Smith (archived via Internet Archive Wayback Machine)',
    fallbackPublishedAt: '2022-11-16',
    slug: 'p1107-kite-shutdown-2022-wb',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_WB,
    minBytes: 500
  },
  {
    source_id: 'src-p1107-eu-ai-act-timeline',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://artificialintelligenceact.eu/implementation-timeline/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'EU AI Act Implementation Timeline (2024-2027 Statutory Milestones)',
    authors_or_org: 'Future of Life Institute (EU AI Act Explorer)',
    fallbackPublishedAt: '2024-08-01',
    slug: 'p1107-eu-ai-act-timeline',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-ec-cra-policy',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act',
    license_spdx: 'CC-BY-4.0',
    title: 'European Commission — Cyber Resilience Act (Regulation (EU) 2024/2847) Policy Overview',
    authors_or_org: 'European Commission (DG CONNECT)',
    fallbackPublishedAt: '2024-12-10',
    slug: 'p1107-ec-cra-policy',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-owasp-agentic-ai',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/',
    license_spdx: 'CC-BY-SA-4.0',
    title: 'OWASP GenAI Security Project — Agentic AI Threats and Mitigations',
    authors_or_org: 'OWASP Foundation',
    fallbackPublishedAt: '2025-02-15',
    slug: 'p1107-owasp-agentic-ai',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-us-copyright-1201',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.copyright.gov/1201/',
    license_spdx: 'Public-Domain',
    title: 'U.S. Copyright Office — Section 1201 Triennial Rulemaking Cycle',
    authors_or_org: 'U.S. Copyright Office',
    fallbackPublishedAt: '2024-10-28',
    slug: 'p1107-us-copyright-1201',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-mlperf-inference-edge',
    group: 'primary_doc',
    source_kind: 'dataset',
    url: 'https://mlcommons.org/benchmarks/inference-edge/',
    license_spdx: 'All-Rights-Reserved',
    title: 'MLCommons — MLPerf Inference Edge Benchmark Suite Overview',
    authors_or_org: 'MLCommons Association',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-mlperf-inference-edge',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-w3c-webgpu',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.w3.org/TR/webgpu/',
    license_spdx: 'All-Rights-Reserved',
    title: 'W3C WebGPU Working Draft Specification',
    authors_or_org: 'World Wide Web Consortium (W3C)',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-w3c-webgpu',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-w3c-webnn',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.w3.org/TR/webnn/',
    license_spdx: 'All-Rights-Reserved',
    title: 'W3C Web Neural Network API (WebNN) Specification',
    authors_or_org: 'World Wide Web Consortium (W3C)',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-w3c-webnn',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-apple-coreml-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://developer.apple.com/documentation/coreml.md',
    license_spdx: 'All-Rights-Reserved',
    title: 'Apple Developer Documentation — Core ML On-Device Framework',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-apple-coreml-docs',
    extension: 'md',
    httpProviderId: HTTP_PROVIDER_DOCS,
    requiredSubstrings: ['Core ML', 'machine learning models']
  },
  {
    source_id: 'src-p1107-onnxruntime-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://onnxruntime.ai/docs/',
    license_spdx: 'MIT',
    title: 'ONNX Runtime — Cross-Platform Inference & Edge Acceleration Docs',
    authors_or_org: 'Microsoft / ONNX Runtime Authors',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-onnxruntime-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },
  {
    source_id: 'src-p1107-yc-rfs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.ycombinator.com/rfs',
    license_spdx: 'All-Rights-Reserved',
    title: 'Y Combinator — Requests for Startups (RFS)',
    authors_or_org: 'Y Combinator',
    fallbackPublishedAt: '2025-01-01',
    slug: 'p1107-yc-rfs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS
  },

  // 33-67: 35 direct OpenAlex CC0-1.0 scholarly works (1957-2018, paced 250ms/1-concurrent)
  {
    source_id: 'src-p1107-oa-golder-tellis-1993',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3123704062',
    license_spdx: 'CC0-1.0',
    title: 'Pioneer Advantage: Marketing Logic or Marketing Legend?',
    authors_or_org: 'Peter N. Golder, Gerard J. Tellis',
    fallbackPublishedAt: '1993-05-01',
    slug: 'p1107-oa-w3123704062',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1177/002224379303000203'
  },
  {
    source_id: 'src-p1107-oa-lieberman-montgomery-1988',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1966144537',
    license_spdx: 'CC0-1.0',
    title: 'First-Mover Advantages',
    authors_or_org: 'Marvin B. Lieberman, David B. Montgomery',
    fallbackPublishedAt: '1988-06-01',
    slug: 'p1107-oa-w1966144537',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.4250090706'
  },
  {
    source_id: 'src-p1107-oa-lieberman-montgomery-1998',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2171160038',
    license_spdx: 'CC0-1.0',
    title: 'First-Mover (Dis)Advantages: Retrospective and Link with the Resource-Based View',
    authors_or_org: 'Marvin B. Lieberman, David B. Montgomery',
    fallbackPublishedAt: '1998-12-01',
    slug: 'p1107-oa-w2171160038',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/(sici)1097-0266(1998120)19:12<1111::aid-smj21>3.0.co;2-w'
  },
  {
    source_id: 'src-p1107-oa-suarez-lanzolla-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2114469794',
    license_spdx: 'CC0-1.0',
    title: 'The Role of Environmental Dynamics in Building a First Mover Advantage Theory',
    authors_or_org: 'Fernando F. Suarez, Gianvito Lanzolla',
    fallbackPublishedAt: '2007-04-01',
    slug: 'p1107-oa-w2114469794',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.5465/amr.2007.24349587'
  },
  {
    source_id: 'src-p1107-oa-agarwal-bayus-2002',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1979757676',
    license_spdx: 'CC0-1.0',
    title: 'The Market Evolution and Sales Takeoff of Product Innovations',
    authors_or_org: 'Rajshree Agarwal, Barry L. Bayus',
    fallbackPublishedAt: '2002-08-01',
    slug: 'p1107-oa-w1979757676',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.48.8.1024.167'
  },
  {
    source_id: 'src-p1107-oa-klepper-1997',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2045567746',
    license_spdx: 'CC0-1.0',
    title: 'Industry Life Cycles',
    authors_or_org: 'Steven Klepper',
    fallbackPublishedAt: '1997-01-01',
    slug: 'p1107-oa-w2045567746',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1093/icc/6.1.145'
  },
  {
    source_id: 'src-p1107-oa-adner-kapoor-2016',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1851730431',
    license_spdx: 'CC0-1.0',
    title: 'Innovation Ecosystems and the Pace of Substitution: Re-Examining Technology S-Curves',
    authors_or_org: 'Ron Adner, Rahul Kapoor',
    fallbackPublishedAt: '2016-04-01',
    slug: 'p1107-oa-w1851730431',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.2363'
  },
  {
    source_id: 'src-p1107-oa-bass-1969',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4253543067',
    license_spdx: 'CC0-1.0',
    title: 'A New Product Growth for Model Consumer Durables',
    authors_or_org: 'Frank M. Bass',
    fallbackPublishedAt: '1969-01-01',
    slug: 'p1107-oa-w4253543067',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.15.5.215'
  },
  {
    source_id: 'src-p1107-oa-mcdonald-siegel-1986',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2033739349',
    license_spdx: 'CC0-1.0',
    title: 'The Value of Waiting to Invest',
    authors_or_org: 'Robert McDonald, Daniel R. Siegel',
    fallbackPublishedAt: '1986-11-01',
    slug: 'p1107-oa-w2033739349',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.3386/w1019'
  },
  {
    source_id: 'src-p1107-oa-nanda-rhodes-kropf-2013',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121210451',
    license_spdx: 'CC0-1.0',
    title: 'Investment Cycles and Startup Innovation',
    authors_or_org: 'Ramana Nanda, Matthew Rhodes-Kropf',
    fallbackPublishedAt: '2013-11-01',
    slug: 'p1107-oa-w3121210451',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.jfineco.2013.07.001'
  },
  {
    source_id: 'src-p1107-oa-gompers-kovner-lerner-scharfstein-2008',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2014099293',
    license_spdx: 'CC0-1.0',
    title: 'Venture Capital Investment Cycles: The Impact of Public Markets',
    authors_or_org: 'Paul Gompers, Anna Kovner, Josh Lerner, David Scharfstein',
    fallbackPublishedAt: '2008-01-01',
    slug: 'p1107-oa-w2014099293',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.jfineco.2006.12.002'
  },
  {
    source_id: 'src-p1107-oa-utterback-abernathy-1975',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1979505044',
    license_spdx: 'CC0-1.0',
    title: 'A Dynamic Model of Process and Product Innovation',
    authors_or_org: 'James M. Utterback, William J. Abernathy',
    fallbackPublishedAt: '1975-12-01',
    slug: 'p1107-oa-w1979505044',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/0305-0483(75)90068-7'
  },
  {
    source_id: 'src-p1107-oa-christensen-1992',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1966572897',
    license_spdx: 'CC0-1.0',
    title: 'Exploring the Limits of the Technology S-Curve. Part I: Component Technologies',
    authors_or_org: 'Clayton M. Christensen',
    fallbackPublishedAt: '1992-09-01',
    slug: 'p1107-oa-w1966572897',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1111/j.1937-5956.1992.tb00001.x'
  },
  {
    source_id: 'src-p1107-oa-jovanovic-rousseau-2005',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2166881616',
    license_spdx: 'CC0-1.0',
    title: 'General Purpose Technologies',
    authors_or_org: 'Boyan Jovanovic, Peter L. Rousseau',
    fallbackPublishedAt: '2005-01-01',
    slug: 'p1107-oa-w2166881616',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/s1574-0684(05)01018-x'
  },
  {
    source_id: 'src-p1107-oa-gans-stern-2003',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121284204',
    license_spdx: 'CC0-1.0',
    title: 'The Product Market and the Market for "Ideas": Commercialization Strategies for Technology Entrepreneurs',
    authors_or_org: 'Joshua S. Gans, Scott Stern',
    fallbackPublishedAt: '2003-02-01',
    slug: 'p1107-oa-w3121284204',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/s0048-7333(02)00103-8'
  },
  {
    source_id: 'src-p1107-oa-cohen-levinthal-1990',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2108795964',
    license_spdx: 'CC0-1.0',
    title: 'Absorptive Capacity: A New Perspective on Learning and Innovation',
    authors_or_org: 'Wesley M. Cohen, Daniel A. Levinthal',
    fallbackPublishedAt: '1990-03-01',
    slug: 'p1107-oa-w2108795964',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/2393553'
  },
  {
    source_id: 'src-p1107-oa-min-kalwani-robinson-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2097128304',
    license_spdx: 'CC0-1.0',
    title:
      'Market Pioneer and Early Follower Survival Risks: A Contingency Analysis of Really New Versus Incrementally New Product-Markets',
    authors_or_org: 'Sungwook Min, Manohar U. Kalwani, William T. Robinson',
    fallbackPublishedAt: '2006-01-01',
    slug: 'p1107-oa-w2097128304',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1509/jmkg.70.1.015.qxd'
  },
  {
    source_id: 'src-p1107-oa-griliches-1957',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1987319415',
    license_spdx: 'CC0-1.0',
    title: 'Hybrid Corn: An Exploration in the Economics of Technological Change',
    authors_or_org: 'Zvi Griliches',
    fallbackPublishedAt: '1957-10-01',
    slug: 'p1107-oa-w1987319415',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/1905380'
  },
  {
    source_id: 'src-p1107-oa-mansfield-1961',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1984697813',
    license_spdx: 'CC0-1.0',
    title: 'Technical Change and the Rate of Imitation',
    authors_or_org: 'Edwin Mansfield',
    fallbackPublishedAt: '1961-10-01',
    slug: 'p1107-oa-w1984697813',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/1911817'
  },
  {
    source_id: 'src-p1107-oa-comin-hobijn-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3125206205',
    license_spdx: 'CC0-1.0',
    title: 'An Exploration of Technology Diffusion',
    authors_or_org: 'Diego Comin, Bart Hobijn',
    fallbackPublishedAt: '2010-12-01',
    slug: 'p1107-oa-w3125206205',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/aer.100.5.2031'
  },
  {
    source_id: 'src-p1107-oa-adner-2017',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2551675031',
    license_spdx: 'CC0-1.0',
    title: 'Ecosystem as Structure: An Actionable Construct for Strategy',
    authors_or_org: 'Ron Adner',
    fallbackPublishedAt: '2017-01-01',
    slug: 'p1107-oa-w2551675031',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1177/0149206316678451'
  },
  {
    source_id: 'src-p1107-oa-kapoor-lee-2013',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2098927478',
    license_spdx: 'CC0-1.0',
    title: 'Coordinating and Competing in Ecosystems: How Organizational Forms Shape New Technology Investments',
    authors_or_org: 'Rahul Kapoor, Joon Mahn Lee',
    fallbackPublishedAt: '2013-03-01',
    slug: 'p1107-oa-w2098927478',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.2010'
  },
  {
    source_id: 'src-p1107-oa-klepper-simons-2000',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2147308456',
    license_spdx: 'CC0-1.0',
    title:
      'Dominance by Birthright: Entry of Prior Radio Producers and Competitive Ramifications in the U.S. Television Receiver Industry',
    authors_or_org: 'Steven Klepper, Kenneth L. Simons',
    fallbackPublishedAt: '2000-10-01',
    slug: 'p1107-oa-w2147308456',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/1097-0266(200010/11)21:10/11<997::aid-smj134>3.0.co;2-o'
  },
  {
    source_id: 'src-p1107-oa-golder-tellis-1997',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2165487227',
    license_spdx: 'CC0-1.0',
    title: 'Will It Ever Fly? Modeling the Takeoff of Really New Consumer Durables',
    authors_or_org: 'Peter N. Golder, Gerard J. Tellis',
    fallbackPublishedAt: '1997-08-01',
    slug: 'p1107-oa-w2165487227',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mksc.16.3.256'
  },
  {
    source_id: 'src-p1107-oa-tellis-stremersch-yin-2003',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2135439653',
    license_spdx: 'CC0-1.0',
    title: 'The International Takeoff of New Products: The Role of Economics, Culture, and Country Innovativeness',
    authors_or_org: 'Gerard J. Tellis, Stefan Stremersch, Eden Yin',
    fallbackPublishedAt: '2003-05-01',
    slug: 'p1107-oa-w2135439653',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mksc.22.2.188.16041'
  },
  {
    source_id: 'src-p1107-oa-hall-khan-2003',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1497689540',
    license_spdx: 'CC0-1.0',
    title: 'Adoption of New Technology',
    authors_or_org: 'Bronwyn H. Hall, Beethika Khan',
    fallbackPublishedAt: '2003-05-01',
    slug: 'p1107-oa-w1497689540',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.3386/w9730'
  },
  {
    source_id: 'src-p1107-oa-rothaermel-2001',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2036233224',
    license_spdx: 'CC0-1.0',
    title: 'Incumbent Advantage Through Exploiting Complementary Assets via Interfirm Cooperation',
    authors_or_org: 'Frank T. Rothaermel',
    fallbackPublishedAt: '2001-06-01',
    slug: 'p1107-oa-w2036233224',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.180'
  },
  {
    source_id: 'src-p1107-oa-dixit-1989',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2087076079',
    license_spdx: 'CC0-1.0',
    title: 'Entry and Exit Decisions under Uncertainty',
    authors_or_org: 'Avinash Dixit',
    fallbackPublishedAt: '1989-06-01',
    slug: 'p1107-oa-w2087076079',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1086/261619'
  },
  {
    source_id: 'src-p1107-oa-hannan-freeman-1984',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1551653989',
    license_spdx: 'CC0-1.0',
    title: 'Structural Inertia and Organizational Change',
    authors_or_org: 'Michael T. Hannan, John Freeman',
    fallbackPublishedAt: '1984-04-01',
    slug: 'p1107-oa-w1551653989',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/2095567'
  },
  {
    source_id: 'src-p1107-oa-schilling-1998',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2104884246',
    license_spdx: 'CC0-1.0',
    title:
      'Technological Lockout: An Integrative Model of the Economic and Strategic Factors Driving Technology Success and Failure',
    authors_or_org: 'Melissa A. Schilling',
    fallbackPublishedAt: '1998-04-01',
    slug: 'p1107-oa-w2104884246',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/259374'
  },
  {
    source_id: 'src-p1107-oa-bayus-agarwal-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2120236204',
    license_spdx: 'CC0-1.0',
    title:
      'The Role of Pre-Entry Experience, Entry Timing, and Product Technology Strategies in Explaining Firm Survival',
    authors_or_org: 'Barry L. Bayus, Rajshree Agarwal',
    fallbackPublishedAt: '2007-12-01',
    slug: 'p1107-oa-w2120236204',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.1070.0737'
  },
  {
    source_id: 'src-p1107-oa-ewens-nanda-rhodes-kropf-2018',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124795358',
    license_spdx: 'CC0-1.0',
    title: 'Cost of Experimentation and the Evolution of Venture Capital',
    authors_or_org: 'Michael Ewens, Ramana Nanda, Matthew Rhodes-Kropf',
    fallbackPublishedAt: '2018-04-01',
    slug: 'p1107-oa-w3124795358',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.3386/w24523'
  },
  {
    source_id: 'src-p1107-oa-adner-2002',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2104968576',
    license_spdx: 'CC0-1.0',
    title: 'When Are Technologies Disruptive? A Demand-Based View of the Emergence of Competition',
    authors_or_org: 'Ron Adner',
    fallbackPublishedAt: '2002-08-01',
    slug: 'p1107-oa-w2104968576',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.246'
  },
  {
    source_id: 'src-p1107-oa-pindyck-1991',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1842741107',
    license_spdx: 'CC0-1.0',
    title: 'Irreversibility, Uncertainty, and Investment',
    authors_or_org: 'Robert S. Pindyck',
    fallbackPublishedAt: '1991-03-01',
    slug: 'p1107-oa-w1842741107',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.3386/w3307'
  },
  {
    source_id: 'src-p1107-oa-mitchell-1991',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2044453045',
    license_spdx: 'CC0-1.0',
    title:
      'Dual Clocks: Entry Order Influences on Incumbent and Newcomer Market Share and Survival When Specialized Assets Retain Their Value',
    authors_or_org: 'Will Mitchell',
    fallbackPublishedAt: '1991-02-01',
    slug: 'p1107-oa-w2044453045',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.4250120202'
  }
]

const stripHtmlText = (rawHtml: string): string =>
  rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

const SI_REBRAND_RE = /super\s+intelligence\s*\(\s*si\s*,\s*formerly\s+known\s+as\s+artificial\s+intelligence/i
const WAF_BODY_STUB_RE =
  /access denied[\s\S]{0,120}(?:reference #|you don't have permission)|attention required!\s*\|\s*cloudflare|just a moment\.\.\./i

export interface TimingSecFilingSignalSummary {
  readonly bytes: number
  readonly title: string
  readonly expectedTokenMatched: boolean
  readonly mentionsImpairment: boolean
  readonly mentionsArgo27B: boolean
}

/**
 * Validates an SEC EDGAR 10-K/10-Q HTML filing for P11.07 and verifies entity/impairment signal markers.
 */
export const parseTimingSecFilingSignals = (
  rawHtml: string,
  expectedToken: string,
  minBytes = 20_000
): TimingSecFilingSignalSummary => {
  const proof = parseSecFilingHtmlProof(rawHtml, minBytes)
  const text = stripHtmlText(rawHtml)
  const tokenMatched = text.toLowerCase().includes(expectedToken.toLowerCase())
  if (!tokenMatched) {
    throw new Error(`SEC filing HTML missing expected entity token "${expectedToken}"`)
  }
  const mentionsImpairment = /\bimpairment\b/i.test(text)
  const mentionsArgo27B = /argo\s+ai[\s\S]{0,400}?(?:\$\s*2\.7\s*billion|2,7\d{2}\s*million)/i.test(text)
  return {
    bytes: proof.bytes,
    title: proof.title,
    expectedTokenMatched: tokenMatched,
    mentionsImpairment,
    mentionsArgo27B
  }
}

/**
 * Validates a primary platform/statutory/edge-AI HTML document, rejecting WAF-403 Access Denied,
 * Cloudflare challenges, empty 202 stubs, and SI-rebranded NIST Super Intelligence pages.
 */
export const parseTimingPrimaryDocProof = (
  rawHtml: string,
  spec: Pick<PlatformTimingSourceSpec, 'url' | 'minBytes' | 'requiredSubstrings' | 'forbiddenSubstrings'>
): { readonly bytes: number; readonly title: string } => {
  const minBytes = spec.minBytes ?? 200
  const proof = extractPrimaryDocProof(rawHtml, minBytes, {
    sourceUrl: spec.url,
    requiredSubstrings: spec.requiredSubstrings,
    forbiddenSubstrings: spec.forbiddenSubstrings
  })
  const head = `${proof.title} ${rawHtml.slice(0, 6000)}`
  if (WAF_BODY_STUB_RE.test(head)) {
    throw new Error(`Primary document returned WAF/challenge stub for ${spec.url}: "${proof.title}"`)
  }
  if (/nist\.gov\/(?:caisi|caissi)/i.test(spec.url) || SI_REBRAND_RE.test(rawHtml.slice(0, 12_000))) {
    throw new Error(`Primary document appears to be an SI-rebranded stub for ${spec.url}`)
  }
  if (/This page requires JavaScript|Please turn on JavaScript in your browser/i.test(rawHtml)) {
    throw new Error(`Primary document returned JS-only shell for ${spec.url}`)
  }
  const visibleText = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (visibleText.length < 400) {
    throw new Error(`Primary document visible text too short (${visibleText.length} chars < 400) for ${spec.url}`)
  }
  return proof
}

export interface WaybackCasualtySnapshotSummary {
  readonly sourceId: string
  readonly bytes: number
  readonly title: string
  readonly mentionsShutdownSignal: boolean
}

/**
 * Validates a verbatim Wayback Machine `id_` capture for premature platform casualties
 * (`Kite`, `OnLive`, `Google Glass`) without bypassing archived markup quirks.
 */
export const parseWaybackCasualtySnapshot = (
  rawHtml: string,
  spec: Pick<PlatformTimingSourceSpec, 'source_id' | 'url' | 'minBytes' | 'requiredSubstrings'>
): WaybackCasualtySnapshotSummary => {
  if (!/\/web\/\d{14}id_\//.test(spec.url)) {
    throw new Error(`Wayback casualty URL must use verbatim id_ modifier: ${spec.url}`)
  }
  const minBytes = spec.minBytes ?? 500
  const bytes = Buffer.byteLength(rawHtml, 'utf-8')
  if (bytes < minBytes) {
    throw new Error(`Wayback casualty snapshot too small for ${spec.source_id}: ${bytes} bytes (min ${minBytes})`)
  }
  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = (titleMatch?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (WAF_BODY_STUB_RE.test(`${title} ${rawHtml.slice(0, 4000)}`)) {
    throw new Error(`Wayback snapshot appears to be an anti-bot stub for ${spec.source_id}: "${title}"`)
  }
  const text = stripHtmlText(rawHtml)
  for (const req of spec.requiredSubstrings ?? []) {
    if (!text.toLowerCase().includes(req.toLowerCase())) {
      throw new Error(`Wayback snapshot missing required marker "${req}" for ${spec.source_id}`)
    }
  }
  const mentionsShutdownSignal =
    /farewell|saying goodbye|graduat|explorer program|shut(?:ting)?\s+down|discontinu|close|end(?:ing)?\s+of|stop/i.test(
      `${title} ${text}`
    )
  return {
    sourceId: spec.source_id,
    bytes,
    title,
    mentionsShutdownSignal
  }
}

export type TimingGateClassification =
  'ready_now_2026_2028' | 'build_now_for_2028_2031' | 'long_horizon_2030_2035' | 'premature_quarantine'

export interface BottleneckGateInput {
  readonly unlockProbByHorizon: number
  readonly runwaySurvivesDigestion: boolean
  readonly timeCompressionMoatMonths: number
  readonly isPhysicalHardwareHorizon?: boolean
  readonly isNegativeControl?: boolean
}

export interface BottleneckGateResult {
  readonly classification: TimingGateClassification
  readonly gate1Pass: boolean
  readonly gate2Pass: boolean
  readonly gate3Pass: boolean
  readonly pooledPlatformTimingScore: null
}

/**
 * Pure non-pooled 3-Gate Real-Options Ecosystem-Bottleneck Readiness Rule
 * (Adner & Kapoor 2016 x McDonald & Siegel 1986 x Dixit 1989 x Golder & Tellis 1993 x Ewens et al. 2018).
 * Never emits a scalar composite grand mean (`pooledPlatformTimingScore: null`).
 */
export const evaluateBottleneckReadinessGates = (input: BottleneckGateInput): BottleneckGateResult => {
  const gate1Pass = input.unlockProbByHorizon >= 0.5
  const gate2Pass = input.runwaySurvivesDigestion
  const gate3Pass = input.timeCompressionMoatMonths >= 24

  if (input.isNegativeControl || !gate2Pass || !gate3Pass) {
    return {
      classification: 'premature_quarantine',
      gate1Pass,
      gate2Pass,
      gate3Pass,
      pooledPlatformTimingScore: null
    }
  }

  if (input.isPhysicalHardwareHorizon) {
    return {
      classification: 'long_horizon_2030_2035',
      gate1Pass,
      gate2Pass,
      gate3Pass,
      pooledPlatformTimingScore: null
    }
  }

  if (gate1Pass) {
    return {
      classification: 'ready_now_2026_2028',
      gate1Pass,
      gate2Pass,
      gate3Pass,
      pooledPlatformTimingScore: null
    }
  }

  if (input.unlockProbByHorizon >= 0.35 && input.timeCompressionMoatMonths >= 36) {
    return {
      classification: 'build_now_for_2028_2031',
      gate1Pass,
      gate2Pass,
      gate3Pass,
      pooledPlatformTimingScore: null
    }
  }

  return {
    classification: 'premature_quarantine',
    gate1Pass,
    gate2Pass,
    gate3Pass,
    pooledPlatformTimingScore: null
  }
}

const toCohortOpenAlexSpec = (spec: PlatformTimingSourceSpec): CohortSourceSpec => ({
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

const buildMetadataSource = (spec: PlatformTimingSourceSpec, fetchedAt: string, sha256: string): PrimarySource => ({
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

const buildHeadersForSpec = (spec: PlatformTimingSourceSpec): Readonly<Record<string, string>> => {
  if (spec.group === 'sec_edgar') {
    return {
      'User-Agent': SEC_EDGAR_COHORT_USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,*/*'
    }
  }
  const accept =
    spec.extension === 'json'
      ? 'application/json'
      : spec.extension === 'md'
        ? 'text/markdown,text/plain,*/*'
        : 'text/html,application/xhtml+xml,*/*'
  return {
    'User-Agent': WIKIMEDIA_USER_AGENT,
    Accept: accept
  }
}

const fetchTimingSourceStrict = async (ctx: SyncContext, spec: PlatformTimingSourceSpec) => {
  try {
    // Full GET without Range headers — Bun fetch throws ZlibError on gzipped ranged EDGAR responses.
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: buildHeadersForSpec(spec),
      timeoutMs: spec.group === 'sec_edgar' ? 60_000 : spec.group === 'wayback_casualty' ? 45_000 : 35_000,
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
 * Builds zero-auth Adapter #88 (`platform-timing-framework`, Ring 2D — Paper XI, P11.07).
 * Emits 67 unique HTTP-200 SHA-256-verified non-bare-root zero-collision `src-p1107-*` `metadata_only` sources:
 * 3 SEC EDGAR filings, 29 primary platform/casualty/statutory/edge-AI docs (incl. 3 Wayback id_), and 35 OpenAlex CC0-1.0 works.
 */
export const createPlatformTimingFrameworkAdapter = (): SyncAdapter => ({
  id: 'platform-timing-framework',
  providerId: PLATFORM_TIMING_FRAMEWORK_PROVIDER_ID,
  description:
    'Ring 2D P11.07 Build-Now-for-2030 4-5 year platform-timing framework: 67 verified src-p1107-* metadata_only sources (3 SEC EDGAR, 29 primary/Wayback id_ docs, 35 OpenAlex CC0-1.0).',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  optionalEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let secCount = 0
    let waybackCount = 0
    let primaryDocCount = 0

    for (const spec of PLATFORM_TIMING_SOURCES) {
      const res = await fetchTimingSourceStrict(ctx, spec)
      switch (spec.group) {
        case 'sec_edgar': {
          parseTimingSecFilingSignals(res.text(), spec.expectedToken ?? '', spec.minBytes ?? 50_000)
          secCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'wayback_casualty': {
          parseWaybackCasualtySnapshot(res.text(), spec)
          waybackCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'primary_doc': {
          parseTimingPrimaryDocProof(res.text(), spec)
          primaryDocCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'openalex': {
          const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
          openAlexCiteSum += src.citation_count ?? 0
          sources.push(src)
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
        'sec-edgar-archives',
        'wayback-machine-id-captures',
        'platform-statutory-and-edge-ai-docs',
        'openalex'
      ],
      searchQueryExact: `platform-timing-framework: ${sources.length} unique non-bare-root zero-collision src-p1107-* metadata_only sources (${secCount} SEC EDGAR, ${primaryDocCount} primary docs, ${waybackCount} Wayback id_ casualties, 35 OpenAlex CC0 cites=${openAlexCiteSum}; pooledPlatformTimingScore=null; zero WAF/auth bypass; strictly academic research)`
    }
  }
})

export const platformTimingFrameworkAdapter: SyncAdapter = createPlatformTimingFrameworkAdapter()
