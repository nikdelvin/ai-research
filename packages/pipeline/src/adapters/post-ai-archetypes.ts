import type { PostAiProductArchetype, PrimarySource } from '@ai-research/schema'
import { PostAiArchetypeClassSchema, PostAiProductArchetypeSchema } from '@ai-research/schema'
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

export const POST_AI_ARCHETYPES_PROVIDER_ID = 'post-ai-archetypes-sources'

const HTTP_PROVIDER_DOCS = 'post-ai-archetypes'
const HTTP_PROVIDER_SEC = 'post-ai-archetypes-sec'
const HTTP_PROVIDER_OA = 'post-ai-archetypes-oa'

export type PostAiArchetypeSourceGroup = 'sec_edgar' | 'federal_register' | 'primary_doc' | 'openalex'

export interface PostAiArchetypeSourceSpec {
  readonly source_id: string
  readonly group: PostAiArchetypeSourceGroup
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
  readonly expectedDocNumber?: string
  readonly minBytes?: number
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
}

/**
 * Four caught wrong-paper DOI traps mechanically banned from `src-p1106-*`.
 */
export const BANNED_P1106_WRONG_DOIS: readonly string[] = [
  '10.2307/20032125',
  '10.1111/j.1467-6451.2010.00413.x',
  '10.2202/1446-9022.1079',
  '10.1287/isre.1040.0029'
]

/**
 * Banned WAF-403 hosts, 823B geo-redirect stubs, bare-root URLs, SI-rebranded FDA HTML,
 * unrelated Federal Register disaster notices, and 6 dead 404/ENOTFOUND URLs.
 */
export const BANNED_P1106_EXACT_URLS: readonly string[] = [
  'https://www.servicenow.com/platform/now-platform.html',
  'https://www.airbnb.com/aircover',
  'https://investors.adyen.com/',
  'https://www.fda.gov/medical-devices/super-intelligence-enabled-medical-devices/list-super-intelligence-enabled-medical-devices',
  'https://www.federalregister.gov/api/v1/documents/2024-21208.json',
  'https://sierra.ai/blog/outcomes-based-pricing',
  'https://sierra.ai/product/agent-os',
  'https://www.thomsonreuters.com/en/press-releases/2023/august/thomson-reuters-completes-acquisition-of-casetext',
  'https://support.humane.com/hc/en-us/articles/34705202868621-Important-Notice-Changes-to-Your-Ai-Pin-Service',
  'https://www.bvp.com/atlas/roadmap-enterprise-ai',
  'https://stories.strava.com/articles/strava-releases-11th-annual-year-in-sport-trend-report'
]

export const BANNED_P1106_URL_SUBSTRINGS: readonly string[] = [
  'servicenow.com/platform/now-platform.html',
  'airbnb.com/aircover',
  'support.reddithelp.com',
  'palantir.com/platforms/foundry',
  'super-intelligence-enabled-medical-devices',
  'federalregister.gov/api/v1/documents/2024-21208.json',
  'support.humane.com/hc/en-us/articles/34705202868621',
  'bvp.com/atlas/roadmap-enterprise-ai',
  'sierra.ai/blog/outcomes-based-pricing',
  'sierra.ai/product/agent-os',
  'thomson-reuters-completes-acquisition-of-casetext',
  'strava-releases-11th-annual-year-in-sport-trend-report'
]

/**
 * 35 already-canonical URLs excluded from `src-p1106-*` to preserve zero URL collisions (`dup_urls === 4` exact).
 */
export const EXCLUDED_CANONICAL_P1106_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2172169275',
  'https://api.openalex.org/works/W3125061297',
  'https://api.openalex.org/works/W1993428784',
  'https://api.openalex.org/works/W4252733663',
  'https://api.openalex.org/works/W1900470919',
  'https://api.openalex.org/works/W2152359509',
  'https://api.openalex.org/works/W3021774595',
  'https://api.openalex.org/works/W2112390372',
  'https://api.openalex.org/works/W4252846263',
  'https://api.openalex.org/works/W2920166258',
  'https://api.openalex.org/works/W3122377642',
  'https://api.openalex.org/works/W2912526551',
  'https://api.openalex.org/works/W2590072204',
  'https://api.openalex.org/works/W4293229472',
  'https://api.openalex.org/works/W2095561982',
  'https://api.openalex.org/works/W3124269743',
  'https://api.openalex.org/works/W2033912020',
  'https://api.openalex.org/works/W1516051863',
  'https://api.openalex.org/works/W2169544344',
  'https://api.openalex.org/works/W2017732813',
  'https://api.openalex.org/works/W2070639717',
  'https://api.openalex.org/works/W2117455041',
  'https://api.openalex.org/works/W2015930340',
  'https://api.openalex.org/works/W2056621186',
  'https://api.openalex.org/works/W2129261459',
  'https://openhomefoundation.org/about/',
  'https://www.blackmagicdesign.com/products/davinciresolve',
  'https://www.postgresql.org/about/licence/',
  'https://data.sec.gov/submissions/CIK0001713445.json',
  'https://www.gog.com/en/about_gog',
  'https://fin.ai/pricing',
  'https://www.anthropic.com/news/claude-3-5-sonnet',
  'https://www.anthropic.com/news/claude-3-7-sonnet',
  'https://www.veeva.com/products/crm-suite/',
  'https://www.hp.com/us-en/newsroom/press-releases/2025/hp-accelerates-ai-software-investments-to-transform-the-future-of-work.html'
]

/**
 * 67 live-verified HTTP 200, non-bare-root, zero-collision `src-p1106-*` `metadata_only` sources:
 * - 3 SEC EDGAR FY2025 10-K filings (Reddit, Airbnb, Shopify)
 * - 2 Federal Register API JSON regulatory records (Interagency TPRM 2023, BaaS RFI 2024)
 * - 29 primary institutional, regulatory, architecture, pricing & strategy documents
 * - 33 direct OpenAlex CC0-1.0 peer-reviewed works (1961-2023)
 */
export const POST_AI_ARCHETYPE_SOURCES: readonly PostAiArchetypeSourceSpec[] = [
  // 1-3: SEC EDGAR FY2025 10-K Filings (Public-Domain, sequential 350ms/1-concurrent, no Range header)
  {
    source_id: 'src-p1106-sec-reddit-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1713445/000171344526000022/rddt-20251231.htm',
    license_spdx: 'Public-Domain',
    title: 'Reddit, Inc. — FY2025 Form 10-K Annual Report',
    authors_or_org: 'Reddit, Inc. (SEC EDGAR CIK 0001713445)',
    fallbackPublishedAt: '2026-02-06',
    slug: 'p1106-sec-reddit-10k-fy2025',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1106-sec-airbnb-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1559720/000155972026000004/abnb-20251231.htm',
    license_spdx: 'Public-Domain',
    title: 'Airbnb, Inc. — FY2025 Form 10-K Annual Report',
    authors_or_org: 'Airbnb, Inc. (SEC EDGAR CIK 0001559720)',
    fallbackPublishedAt: '2026-02-13',
    slug: 'p1106-sec-airbnb-10k-fy2025',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    minBytes: 50_000
  },
  {
    source_id: 'src-p1106-sec-shopify-10k-fy2025',
    group: 'sec_edgar',
    source_kind: 'sec_filing',
    url: 'https://www.sec.gov/Archives/edgar/data/1594805/000159480526000007/shop-20251231.htm',
    license_spdx: 'Public-Domain',
    title: 'Shopify Inc. — FY2025 Form 10-K Annual Report',
    authors_or_org: 'Shopify Inc. (SEC EDGAR CIK 0001594805)',
    fallbackPublishedAt: '2026-02-11',
    slug: 'p1106-sec-shopify-10k-fy2025',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_SEC,
    minBytes: 50_000
  },

  // 4-34: 31 Primary Institutional, Regulatory, Architecture, Pricing & Strategy Docs
  {
    source_id: 'src-p1106-sierra-about',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://sierra.ai/about',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Sierra — About (Conversational AI Customer Agent Company Overview)',
    authors_or_org: 'Sierra Technologies, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-sierra-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-sierra-customers',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://sierra.ai/customers',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Sierra — Enterprise Customer Case Studies',
    authors_or_org: 'Sierra Technologies, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-sierra-customers',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-harvey-company',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.harvey.ai/company',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Harvey — Company Overview (Vertical Legal & Professional Services AI)',
    authors_or_org: 'Harvey AI',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-harvey-company',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-harvey-security',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.harvey.ai/security',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Harvey — Enterprise Security, Data Isolation & Compliance Posture',
    authors_or_org: 'Harvey AI',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-harvey-security',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-home-assistant-install',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.home-assistant.io/installation/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Home Assistant — Local-First Hardware & Self-Hosted Installation Guide',
    authors_or_org: 'Open Home Foundation / Home Assistant',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-home-assistant-install',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-zed-about',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://zed.dev/about',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Zed Industries — About (High-Performance Open-Source Collaborative Editor)',
    authors_or_org: 'Zed Industries',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-zed-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-syncthing-security',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://syncthing.net/security/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Syncthing — Decentralized Peer-to-Peer Security & Threat Model',
    authors_or_org: 'Syncthing Project',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-syncthing-security',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-snowflake-architecture',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://docs.snowflake.com/en/user-guide/intro-key-concepts',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Snowflake Documentation — Key Concepts & Decoupled Cloud Data Platform Architecture',
    authors_or_org: 'Snowflake Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-snowflake-architecture',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-palantir-foundry',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.palantir.com/docs/foundry/platform-overview',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Palantir Foundry Documentation — Platform Overview & Enterprise Ontology Architecture',
    authors_or_org: 'Palantir Technologies Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-palantir-foundry-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000
  },
  {
    source_id: 'src-p1106-fr-tprm-2023',
    group: 'federal_register',
    source_kind: 'policy_doc',
    url: 'https://www.federalregister.gov/api/v1/documents/2023-12340.json',
    license_spdx: 'Public-Domain',
    title: 'Interagency Guidance on Third-Party Relationships: Risk Management (FR 2023-12340)',
    authors_or_org: 'OCC, Federal Reserve Board & FDIC',
    fallbackPublishedAt: '2023-06-09',
    slug: 'p1106-fr-tprm-2023',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_DOCS,
    expectedDocNumber: '2023-12340'
  },
  {
    source_id: 'src-p1106-fr-baas-rfi-2024',
    group: 'federal_register',
    source_kind: 'policy_doc',
    url: 'https://www.federalregister.gov/api/v1/documents/2024-16838.json',
    license_spdx: 'Public-Domain',
    title:
      'Request for Information on Bank-Fintech Arrangements Involving Banking Products and Services (FR 2024-16838)',
    authors_or_org: 'OCC, Federal Reserve Board & FDIC',
    fallbackPublishedAt: '2024-07-31',
    slug: 'p1106-fr-baas-rfi-2024',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_DOCS,
    expectedDocNumber: '2024-16838'
  },
  {
    source_id: 'src-p1106-ec-ai-act-policy',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
    license_spdx: 'Public-Fact-Metadata',
    title: 'European Commission — AI Act Regulatory Framework Policy Overview',
    authors_or_org: 'European Commission DG CONNECT',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-ec-ai-act-policy',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-fda-samd-pccp',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/marketing-submission-recommendations-predetermined-change-control-plan-artificial-intelligence',
    license_spdx: 'Public-Domain',
    title:
      'FDA Guidance — Predetermined Change Control Plan (PCCP) for Artificial Intelligence-Enabled Device Software Functions',
    authors_or_org: 'U.S. Food and Drug Administration (CDRH)',
    fallbackPublishedAt: '2024-12-04',
    slug: 'p1106-fda-samd-pccp',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000,
    forbiddenSubstrings: ['super-intelligence-enabled-medical-devices']
  },
  {
    source_id: 'src-p1106-pci-ssc-about',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.pcisecuritystandards.org/about_us/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'PCI Security Standards Council — Governance & Payment Data Compliance Mandate',
    authors_or_org: 'PCI Security Standards Council',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-pci-ssc-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-apple-silicon-dev',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://developer.apple.com/documentation/apple-silicon.md',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Apple Developer Documentation — Apple Silicon Architecture & Platform Coupling',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-apple-silicon-dev',
    extension: 'md',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000,
    requiredSubstrings: ['Apple silicon', 'arm64']
  },
  {
    source_id: 'src-p1106-blackmagic-resolve-studio',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.blackmagicdesign.com/products/davinciresolve/studio',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Blackmagic Design — DaVinci Resolve Studio (Perpetual Hardware-Coupled Creative Suite)',
    authors_or_org: 'Blackmagic Design',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-blackmagic-resolve-studio',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-cncf-about',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.cncf.io/about/who-we-are/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Cloud Native Computing Foundation (CNCF) — Neutral Open-Source Protocol Governance',
    authors_or_org: 'Cloud Native Computing Foundation',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-cncf-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-linux-foundation-about',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.linuxfoundation.org/about',
    license_spdx: 'Public-Fact-Metadata',
    title: 'The Linux Foundation — Neutral Consortium Governance & Shared Infrastructure',
    authors_or_org: 'The Linux Foundation',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-linux-foundation-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-mcp-spec-2025',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://modelcontextprotocol.io/specification/2025-03-26',
    license_spdx: 'CC-BY-4.0',
    title: 'Model Context Protocol (MCP) — Specification Revision 2025-03-26',
    authors_or_org: 'Model Context Protocol Contributors',
    fallbackPublishedAt: '2025-03-26',
    slug: 'p1106-mcp-spec-2025',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-reddit-data-api-wiki',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://redditinc.com/policies/data-api-terms',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Reddit, Inc. — Data API Terms (Commercial Access, AI Training & Rate-Limit Governance)',
    authors_or_org: 'Reddit, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-reddit-data-api-terms',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-wikimedia-ai-humans-first',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://wikimediafoundation.org/news/2025/04/30/our-new-ai-strategy-puts-wikipedias-humans-first/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Wikimedia Foundation — Our New AI Strategy Puts Wikipedia’s Humans First (2025-04-30)',
    authors_or_org: 'Wikimedia Foundation',
    fallbackPublishedAt: '2025-04-30',
    slug: 'p1106-wikimedia-ai-humans-first',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-steamworks-pricing',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://partner.steamgames.com/doc/store/pricing',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Steamworks Documentation — Storefront Pricing, Distribution & Regional Terms',
    authors_or_org: 'Valve Corporation',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-steamworks-pricing',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-stripe-connect-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://docs.stripe.com/connect',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Stripe Documentation — Connect Multi-Party Embedded Payments & Marketplace Rails',
    authors_or_org: 'Stripe, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-stripe-connect-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-stripe-billing-usage',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://docs.stripe.com/billing/subscriptions/usage-based',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Stripe Documentation — Usage-Based & Metered Subscription Billing Architecture',
    authors_or_org: 'Stripe, Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-stripe-billing-usage',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-fed-fednow-about',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.federalreserve.gov/paymentsystems/fednow_about.htm',
    license_spdx: 'Public-Domain',
    title: 'Federal Reserve — About the FedNow Instant Payment Service',
    authors_or_org: 'Board of Governors of the Federal Reserve System',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-fed-fednow-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-shopify-payments-docs',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://help.shopify.com/en/manual/payments/shopify-payments',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Shopify Help Center — Shopify Payments Embedded Processing & Eligibility Rules',
    authors_or_org: 'Shopify Inc.',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1106-shopify-payments-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-openai-gpts-intro',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://openai.com/index/introducing-gpts/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'OpenAI — Introducing GPTs (Platform Envelopment of Thin Prompt Wrappers)',
    authors_or_org: 'OpenAI',
    fallbackPublishedAt: '2023-11-06',
    slug: 'p1106-openai-gpts-intro',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-openai-canvas-intro',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://openai.com/index/introducing-canvas/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'OpenAI — Introducing Canvas (In-Model Writing & Coding Workspace Envelopment)',
    authors_or_org: 'OpenAI',
    fallbackPublishedAt: '2024-10-03',
    slug: 'p1106-openai-canvas-intro',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-github-copilot-agent',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.github.com/news-insights/product-news/github-copilot-the-agent-awakens/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub Blog — GitHub Copilot: The Agent Awakens (Incumbent Distribution Envelopment)',
    authors_or_org: 'GitHub / Microsoft',
    fallbackPublishedAt: '2025-02-06',
    slug: 'p1106-github-copilot-agent',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-sequoia-act-two',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://sequoiacap.com/article/generative-ai-act-two',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Sequoia Capital — Generative AI’s Act Two (Retention, Value Capture & Thin-Wrapper Critique)',
    authors_or_org: 'Sequoia Capital',
    fallbackPublishedAt: '2023-09-20',
    slug: 'p1106-sequoia-act-two',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },
  {
    source_id: 'src-p1106-a16z-platform-moats',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://a16z.com/who-owns-the-generative-ai-platform/',
    license_spdx: 'Public-Fact-Metadata',
    title: 'Andreessen Horowitz — Who Owns the Generative AI Platform?',
    authors_or_org: 'Andreessen Horowitz (a16z)',
    fallbackPublishedAt: '2023-01-19',
    slug: 'p1106-a16z-platform-moats',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000
  },

  // 35-67: 33 Direct OpenAlex CC0-1.0 Scholarly Works (1961-2023, paced 250ms/1-concurrent)
  {
    source_id: 'src-p1106-oa-barney-1991',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3124536214',
    license_spdx: 'CC0-1.0',
    title: 'Firm Resources and Sustained Competitive Advantage',
    authors_or_org: 'Jay Barney',
    fallbackPublishedAt: '1991-03-01',
    slug: 'p1106-oa-barney-1991',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1177/014920639101700108'
  },
  {
    source_id: 'src-p1106-oa-teece-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2169667133',
    license_spdx: 'CC0-1.0',
    title: 'Explicating dynamic capabilities: the nature and microfoundations of (sustainable) enterprise performance',
    authors_or_org: 'David J. Teece',
    fallbackPublishedAt: '2007-12-01',
    slug: 'p1106-oa-teece-2007',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1002/smj.640'
  },
  {
    source_id: 'src-p1106-oa-teece-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2140699752',
    license_spdx: 'CC0-1.0',
    title: 'Business Models, Business Strategy and Innovation',
    authors_or_org: 'David J. Teece',
    fallbackPublishedAt: '2010-04-01',
    slug: 'p1106-oa-teece-2010',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.lrp.2009.07.003'
  },
  {
    source_id: 'src-p1106-oa-baldwin-clark-2000',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1540343830',
    license_spdx: 'CC0-1.0',
    title: 'Design Rules: The Power of Modularity',
    authors_or_org: 'Carliss Y. Baldwin, Kim B. Clark',
    fallbackPublishedAt: '2000-03-01',
    slug: 'p1106-oa-baldwin-clark-2000',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.7551/mitpress/2366.001.0001'
  },
  {
    source_id: 'src-p1106-oa-chesbrough-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2132789787',
    license_spdx: 'CC0-1.0',
    title: 'Business Model Innovation: Opportunities and Barriers',
    authors_or_org: 'Henry Chesbrough',
    fallbackPublishedAt: '2010-04-01',
    slug: 'p1106-oa-chesbrough-2010',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.lrp.2009.07.010'
  },
  {
    source_id: 'src-p1106-oa-dierickx-cool-1989',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2101946146',
    license_spdx: 'CC0-1.0',
    title: 'Asset Stock Accumulation and Sustainability of Competitive Advantage',
    authors_or_org: 'Ingemar Dierickx, Karel Cool',
    fallbackPublishedAt: '1989-12-01',
    slug: 'p1106-oa-dierickx-cool-1989',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.35.12.1504'
  },
  {
    source_id: 'src-p1106-oa-jacobides-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3121606624',
    license_spdx: 'CC0-1.0',
    title: 'Benefiting from innovation: Value creation, value appropriation and the role of industry architectures',
    authors_or_org: 'Michael G. Jacobides, Thorbjørn Knudsen, Mie Augier',
    fallbackPublishedAt: '2006-10-01',
    slug: 'p1106-oa-jacobides-2006',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.respol.2006.09.005'
  },
  {
    source_id: 'src-p1106-oa-holmstrom-1979',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1485535210',
    license_spdx: 'CC0-1.0',
    title: 'Moral Hazard and Observability',
    authors_or_org: 'Bengt Hölmstrom',
    fallbackPublishedAt: '1979-04-01',
    slug: 'p1106-oa-holmstrom-1979',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/3003320'
  },
  {
    source_id: 'src-p1106-oa-eisenhardt-1989',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2095299437',
    license_spdx: 'CC0-1.0',
    title: 'Agency Theory: An Assessment and Review',
    authors_or_org: 'Kathleen M. Eisenhardt',
    fallbackPublishedAt: '1989-01-01',
    slug: 'p1106-oa-eisenhardt-1989',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/258191'
  },
  {
    source_id: 'src-p1106-oa-lambrecht-skiera-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2111073395',
    license_spdx: 'CC0-1.0',
    title: 'Paying Too Much and Being Happy About It: Existence, Causes, and Consequences of Tariff-Choice Biases',
    authors_or_org: 'Anja Lambrecht, Bernd Skiera',
    fallbackPublishedAt: '2006-05-01',
    slug: 'p1106-oa-lambrecht-skiera-2006',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1509/jmkr.43.2.212'
  },
  {
    source_id: 'src-p1106-oa-bajari-2019',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2786938815',
    license_spdx: 'CC0-1.0',
    title: 'The Impact of Big Data on Firm Performance: An Empirical Investigation',
    authors_or_org: 'Patrick Bajari, Victor Chernozhukov, Ali Hortaçsu, Junichi Suzuki',
    fallbackPublishedAt: '2019-05-01',
    slug: 'p1106-oa-bajari-2019',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/pandp.20191000'
  },
  {
    source_id: 'src-p1106-oa-tucker-2019',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2913109026',
    license_spdx: 'CC0-1.0',
    title:
      'Digital Data, Platforms and the Usual [Antitrust] Suspects: Network Effects, Switching Costs, Essential Facility',
    authors_or_org: 'Catherine Tucker',
    fallbackPublishedAt: '2019-06-01',
    slug: 'p1106-oa-tucker-2019',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1007/s11151-019-09693-7'
  },
  {
    source_id: 'src-p1106-oa-dranove-jin-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2050999170',
    license_spdx: 'CC0-1.0',
    title: 'Quality Disclosure and Certification: Theory and Practice',
    authors_or_org: 'David Dranove, Ginger Zhe Jin',
    fallbackPublishedAt: '2010-12-01',
    slug: 'p1106-oa-dranove-jin-2010',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/jel.48.4.935'
  },
  {
    source_id: 'src-p1106-oa-aghion-bergeaud-vanreenen-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3126060201',
    license_spdx: 'CC0-1.0',
    title: 'The Impact of Regulation on Innovation',
    authors_or_org: 'Philippe Aghion, Antonin Bergeaud, John Van Reenen',
    fallbackPublishedAt: '2023-11-01',
    slug: 'p1106-oa-aghion-bergeaud-vanreenen-2023',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/aer.20210107'
  },
  {
    source_id: 'src-p1106-oa-goldfarb-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4306253911',
    license_spdx: 'CC0-1.0',
    title:
      'Could machine learning be a general purpose technology? A comparison of emerging technologies using data from online job postings',
    authors_or_org: 'Avi Goldfarb, Bledi Taska, Florenta Teodoridis',
    fallbackPublishedAt: '2023-01-01',
    slug: 'p1106-oa-goldfarb-2023',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.respol.2022.104653'
  },
  {
    source_id: 'src-p1106-oa-economides-1996',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3021750248',
    license_spdx: 'CC0-1.0',
    title: 'The economics of networks',
    authors_or_org: 'Nicholas Economides',
    fallbackPublishedAt: '1996-10-01',
    slug: 'p1106-oa-economides-1996',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/0167-7187(96)01015-6'
  },
  {
    source_id: 'src-p1106-oa-akerlof-1970',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2156109180',
    license_spdx: 'CC0-1.0',
    title: 'The Market for "Lemons": Quality Uncertainty and the Market Mechanism',
    authors_or_org: 'George A. Akerlof',
    fallbackPublishedAt: '1970-08-01',
    slug: 'p1106-oa-akerlof-1970',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/1879431'
  },
  {
    source_id: 'src-p1106-oa-shapiro-1983',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2069630233',
    license_spdx: 'CC0-1.0',
    title: 'Premiums for High Quality Products as Returns to Reputations',
    authors_or_org: 'Carl Shapiro',
    fallbackPublishedAt: '1983-11-01',
    slug: 'p1106-oa-shapiro-1983',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/1881782'
  },
  {
    source_id: 'src-p1106-oa-spence-1973',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2115747715',
    license_spdx: 'CC0-1.0',
    title: 'Job Market Signaling',
    authors_or_org: 'Michael Spence',
    fallbackPublishedAt: '1973-08-01',
    slug: 'p1106-oa-spence-1973',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/1882010'
  },
  {
    source_id: 'src-p1106-oa-resnick-2000',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2337430557',
    license_spdx: 'CC0-1.0',
    title: 'Reputation systems',
    authors_or_org: 'Paul Resnick, Ko Kuwabara, Richard Zeckhauser, Eric Friedman',
    fallbackPublishedAt: '2000-12-01',
    slug: 'p1106-oa-resnick-2000',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/355112.355122'
  },
  {
    source_id: 'src-p1106-oa-tadelis-2016',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2517839752',
    license_spdx: 'CC0-1.0',
    title: 'Reputation and Feedback Systems in Online Platform Markets',
    authors_or_org: 'Steven Tadelis',
    fallbackPublishedAt: '2016-10-01',
    slug: 'p1106-oa-tadelis-2016',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1146/annurev-economics-080315-015325'
  },
  {
    source_id: 'src-p1106-oa-cabral-hortacsu-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2127977814',
    license_spdx: 'CC0-1.0',
    title: 'The Dynamics of Seller Reputation: Evidence from eBay',
    authors_or_org: 'Luís Cabral, Ali Hortaçsu',
    fallbackPublishedAt: '2010-03-01',
    slug: 'p1106-oa-cabral-hortacsu-2010',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1111/j.1467-6451.2010.00405.x'
  },
  {
    source_id: 'src-p1106-oa-luca-2011',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2128383499',
    license_spdx: 'CC0-1.0',
    title: 'Reviews, Reputation, and Revenue: The Case of Yelp.com',
    authors_or_org: 'Michael Luca',
    fallbackPublishedAt: '2011-09-01',
    slug: 'p1106-oa-luca-2011',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2139/ssrn.1928601'
  },
  {
    source_id: 'src-p1106-oa-einav-2016',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2144931085',
    license_spdx: 'CC0-1.0',
    title: 'Peer-to-Peer Markets',
    authors_or_org: 'Liran Einav, Chiara Farronato, Jonathan Levin',
    fallbackPublishedAt: '2016-10-01',
    slug: 'p1106-oa-einav-2016',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1146/annurev-economics-080315-015334'
  },
  {
    source_id: 'src-p1106-oa-rysman-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W1982461819',
    license_spdx: 'CC0-1.0',
    title: 'The Economics of Two-Sided Markets',
    authors_or_org: 'Marc Rysman',
    fallbackPublishedAt: '2009-08-01',
    slug: 'p1106-oa-rysman-2009',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/jep.23.3.125'
  },
  {
    source_id: 'src-p1106-oa-rochet-tirole-2002',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2025987251',
    license_spdx: 'CC0-1.0',
    title: 'Cooperation among Competitors: Some Economics of Payment Card Associations',
    authors_or_org: 'Jean-Charles Rochet, Jean Tirole',
    fallbackPublishedAt: '2002-10-01',
    slug: 'p1106-oa-rochet-tirole-2002',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/3087474'
  },
  {
    source_id: 'src-p1106-oa-varian-2010',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2014906121',
    license_spdx: 'CC0-1.0',
    title: 'Computer Mediated Transactions',
    authors_or_org: 'Hal R. Varian',
    fallbackPublishedAt: '2010-05-01',
    slug: 'p1106-oa-varian-2010',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/aer.100.2.1'
  },
  {
    source_id: 'src-p1106-oa-philippon-2015',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3122610594',
    license_spdx: 'CC0-1.0',
    title:
      'Has the US Finance Industry Become Less Efficient? On the Theory and Measurement of Financial Intermediation',
    authors_or_org: 'Thomas Philippon',
    fallbackPublishedAt: '2015-04-01',
    slug: 'p1106-oa-philippon-2015',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1257/aer.20120578'
  },
  {
    source_id: 'src-p1106-oa-berg-fuster-puri-2022',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4290931391',
    license_spdx: 'CC0-1.0',
    title: 'FinTech Lending',
    authors_or_org: 'Tobias Berg, Andreas Fuster, Manju Puri',
    fallbackPublishedAt: '2022-11-01',
    slug: 'p1106-oa-berg-fuster-puri-2022',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1146/annurev-financial-101521-112042'
  },
  {
    source_id: 'src-p1106-oa-fuster-2019',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2943908192',
    license_spdx: 'CC0-1.0',
    title: 'The Role of Technology in Mortgage Lending',
    authors_or_org: 'Andreas Fuster, Matthew Plosser, Philipp Schnabl, James Vickery',
    fallbackPublishedAt: '2019-05-01',
    slug: 'p1106-oa-fuster-2019',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1093/rfs/hhz018'
  },
  {
    source_id: 'src-p1106-oa-stigler-1961',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2337394005',
    license_spdx: 'CC0-1.0',
    title: 'The Economics of Information',
    authors_or_org: 'George J. Stigler',
    fallbackPublishedAt: '1961-06-01',
    slug: 'p1106-oa-stigler-1961',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1086/258464'
  },
  {
    source_id: 'src-p1106-oa-bakos-1997',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2132159329',
    license_spdx: 'CC0-1.0',
    title: 'Reducing Buyer Search Costs: Implications for Electronic Marketplaces',
    authors_or_org: 'J. Yannis Bakos',
    fallbackPublishedAt: '1997-12-01',
    slug: 'p1106-oa-bakos-1997',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.43.12.1676'
  },
  {
    source_id: 'src-p1106-oa-brynjolfsson-smith-2000',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2154555821',
    license_spdx: 'CC0-1.0',
    title: 'Frictionless Commerce? A Comparison of Internet and Conventional Retailers',
    authors_or_org: 'Erik Brynjolfsson, Michael D. Smith',
    fallbackPublishedAt: '2000-04-01',
    slug: 'p1106-oa-brynjolfsson-smith-2000',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.46.4.563.12061'
  }
]

/**
 * Nine calibrated 2026-2031 post-AI digital product, distribution, and business-model archetypes
 * (1:1 bijection with `PostAiArchetypeClassSchema`, including `thin_ai_wrapper_crud_control` negative control).
 * Score tuple order: [code_commoditization_exposure_1_5, non_code_moat_strength_1_5, ownership_backlash_resilience_1_5, distribution_cac_defensibility_1_5].
 * Polarity note: `code_commoditization_exposure_1_5` is inverted (5 = worst exposure); View #84 surfaces `code_insulation_1_5 = 6 - exposure`.
 * Zero pooled composite scalar grand mean (`pooledArchetypeScore: null`). Strictly academic research; never investment advice.
 */
export const POST_AI_ARCHETYPE_SPECS: readonly PostAiProductArchetype[] = [
  {
    id: 'arch-outcome-priced-vertical-agent',
    name: 'Outcome-Priced Vertical Agent',
    archetype_class: 'outcome_priced_vertical_agent',
    is_negative_control: false,
    distribution_channel:
      'Enterprise founder-led and domain-partner sales embedding directly into existing CRM, ticketing, legal, or RCM workflows with outcome-verified pilot proof.',
    monetization_and_ownership_model:
      'Per-resolution, per-case, or hybrid base-plus-outcome fee replacing seat licenses; cloud-revocable execution layer requiring live inference and audit logging.',
    code_commoditization_exposure_1_5: 3,
    non_code_moat_strength_1_5: 3,
    ownership_backlash_resilience_1_5: 2,
    distribution_cac_defensibility_1_5: 3,
    target_horizon_window: '2026_2028',
    linked_rings: ['1A', '2D', '3C', '4'],
    linked_blocker_ids: [
      'blk/compounding-step-decay',
      'blk/verification-gap',
      'blk/adversarial-agentic-security',
      'blk/liability-insurability-trust'
    ],
    empirical_analog_product_ids: [
      'sierra-cx-agent',
      'intercom-fin',
      'harvey-legal-ai',
      'olive-ai-healthcare',
      'bench-accounting',
      'c3-ai-suite'
    ],
    steelmanned_failure_mode:
      'Attribution disputes over what qualifies as a resolved outcome, human-in-the-loop fallback labor hidden inside gross margins, and incumbent CRM/helpdesk suites bundling native agents at near-zero marginal distribution cost can collapse net margins to services-firm levels (as seen in Olive AI and Bench).',
    bull_confirmation_trigger:
      'By 2028-Q4, >= 3 audited public or Form S-1 vertical-agent vendors sustain >= 65% GAAP gross margin and >= 110% NDR with >= 50% of revenue billed strictly per verified outcome rather than seats or token passthrough.',
    bear_falsification_trigger:
      'By 2028-Q4, median vertical-agent GAAP gross margin falls below 50% under inference and QA labor costs, or > 60% of enterprise buyers revert to incumbent-bundled agents within 24 months of pilot.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-sierra-about',
      'src-p1106-sierra-customers',
      'src-p1106-harvey-company',
      'src-p1106-harvey-security',
      'src-p1106-stripe-billing-usage',
      'src-p1106-openai-canvas-intro',
      'src-p1106-github-copilot-agent',
      'src-p1106-sequoia-act-two',
      'src-p1106-oa-holmstrom-1979',
      'src-p1106-oa-eisenhardt-1989',
      'src-p1106-oa-lambrecht-skiera-2006',
      'src-p1106-oa-teece-2010'
    ]
  },
  {
    id: 'arch-local-first-sovereign-owned',
    name: 'Local-First Sovereign Owned Software',
    archetype_class: 'local_first_sovereign_owned',
    is_negative_control: false,
    distribution_channel:
      'Developer and power-user word-of-mouth, open-format community ecosystems, self-hosted repositories, and privacy-sensitive SMB/prosumer direct downloads.',
    monetization_and_ownership_model:
      'One-time perpetual binary license, BYO-key local inference, or optional end-to-end encrypted sync add-on with offline-readable files surviving vendor exit.',
    code_commoditization_exposure_1_5: 3,
    non_code_moat_strength_1_5: 3,
    ownership_backlash_resilience_1_5: 5,
    distribution_cac_defensibility_1_5: 4,
    target_horizon_window: '2028_2031',
    linked_rings: ['1A', '2C', '2D', '3C'],
    linked_blocker_ids: [
      'blk/liability-insurability-trust',
      'blk/wave3-privacy-telemetry',
      'blk/ood-algorithmic-novelty'
    ],
    empirical_analog_product_ids: [
      'obsidian-notes',
      'ollama-local-llm',
      'sqlite-db',
      'zed-editor',
      'skiff-privacy-suite',
      'serif-affinity-designer'
    ],
    steelmanned_failure_mode:
      'One-time licensing starves recurring R&D and cloud AI inference COGS, enterprise buyers demand centralized RBAC/SOC2/e-discovery beyond pure client-side CRDTs, and acquisition exits can reverse ownership terms overnight (Skiff sunset; Serif Affinity absorbed into Canva).',
    bull_confirmation_trigger:
      'By 2030-Q4, >= 25% of surveyed SMB/prosumer knowledge-tool spend accrues to local-first, BYO-key, or perpetual-fallback products and >= 1 OSI-permissive <= 128 GB local model narrows the frontier ECI gap to <= 5 points.',
    bear_falsification_trigger:
      'By 2030-Q4, frontier cloud ECI gap remains >= 15 points and >= 75% of leading local-first/local-AI vendors derive > 80% of revenue from metered cloud tiers while cloud-to-offline reversals stay < 5%.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-home-assistant-install',
      'src-p1106-zed-about',
      'src-p1106-syncthing-security',
      'src-p1106-oa-baldwin-clark-2000',
      'src-p1106-oa-chesbrough-2010',
      'src-p1106-oa-dierickx-cool-1989',
      'src-p1106-oa-tucker-2019'
    ]
  },
  {
    id: 'arch-proprietary-data-system-of-record',
    name: 'Proprietary Data System of Record',
    archetype_class: 'proprietary_data_system_of_record',
    is_negative_control: false,
    distribution_channel:
      'Top-down enterprise CIO/CFO procurement, global systems-integrator implementation channels, and multi-year cross-department suite expansion agreements.',
    monetization_and_ownership_model:
      'Annual multi-year enterprise platform commits mixing capacity, seats, and data-egress governance; high switching costs anchored in historical state and schema gravity.',
    code_commoditization_exposure_1_5: 2,
    non_code_moat_strength_1_5: 5,
    ownership_backlash_resilience_1_5: 2,
    distribution_cac_defensibility_1_5: 4,
    target_horizon_window: '2026_2028',
    linked_rings: ['1B', '2D', '3D', '4'],
    linked_blocker_ids: [
      'blk/static-data-exhaustion',
      'blk/wave3-privacy-telemetry',
      'blk/liability-insurability-trust'
    ],
    empirical_analog_product_ids: [
      'salesforce-crm',
      'servicenow-platform',
      'workday-hcm',
      'sap-r2-s4hana',
      'ashton-tate-dbase',
      'evernote-notes'
    ],
    steelmanned_failure_mode:
      'If autonomous agents decouple UI and workflow state onto open lakehouse/ontology layers, incumbent SoRs suffer seat deflation, headcount-linked ARR compression, and pricing backlash; legacy database/note incumbents also decay when portability or architectural transitions stall (dBase, Evernote).',
    bull_confirmation_trigger:
      'Through 2028-Q4, core public ERP/CRM/ITSM incumbents preserve median NDR >= 105% and <= 3% net logo attrition to bespoke internal AI rebuilds while capturing metered agent/data-cloud add-on growth.',
    bear_falsification_trigger:
      'By 2028-Q4, >= 20% of Fortune 1000 enterprises complete full production migration off a core ERP/CRM/HCM system of record onto AI-generated internal software or thin open-table stacks without third-party SoR replacement.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-snowflake-architecture',
      'src-p1106-palantir-foundry',
      'src-p1106-oa-barney-1991',
      'src-p1106-oa-teece-2007',
      'src-p1106-oa-dierickx-cool-1989',
      'src-p1106-oa-bajari-2019',
      'src-p1106-oa-tucker-2019',
      'src-p1106-oa-goldfarb-2023'
    ]
  },
  {
    id: 'arch-regulated-liability-verification',
    name: 'Regulated Liability & Verification Infrastructure',
    archetype_class: 'regulated_liability_verification',
    is_negative_control: false,
    distribution_channel:
      'Board-mandated compliance, audit, CISO, and general-counsel procurement gated by FedRAMP, PCI DSS, FDA PCCP, OCC/FDIC TPRM, and EU AI Act certification pipelines.',
    monetization_and_ownership_model:
      'Annual audited-assurance, transaction-verification, and enterprise indemnification contracts; vendor carries contractual liability, attestations, and regulator-ready audit trails.',
    code_commoditization_exposure_1_5: 1,
    non_code_moat_strength_1_5: 5,
    ownership_backlash_resilience_1_5: 3,
    distribution_cac_defensibility_1_5: 4,
    target_horizon_window: '2028_2031',
    linked_rings: ['2D', '3', '3D', '4'],
    linked_blocker_ids: [
      'blk/liability-insurability-trust',
      'blk/verification-gap',
      'blk/adversarial-agentic-security'
    ],
    empirical_analog_product_ids: [
      'okta-identity',
      'docusign-esignature',
      'cadence-virtuoso',
      'splunk-enterprise',
      'synapse-baas',
      'forward-carepods'
    ],
    steelmanned_failure_mode:
      'Regulatory moats cut both ways: compliance failures, ledger-reconciliation breakdowns, or uninsurable clinical/financial tail events trigger catastrophic license revocation and bankruptcy (Synapse BaaS, Forward CarePods), while deregulatory repeal or automated certification lowers entry barriers.',
    bull_confirmation_trigger:
      'Through 2030-Q4, FedRAMP/DORA/EU AI Act/FDA-regulated software cohorts maintain >= 15 pp higher gross-retention stability and <= 1/3 the AI-native churn hazard of unregulated horizontal SMB SaaS.',
    bear_falsification_trigger:
      'By 2030-Q4, automated AI compliance harnesses cut full FedRAMP/SOC2/FDA software certification timelines and total cost by >= 70%, driving a >= 3x surge in newly authorized direct competitors and >= 25% incumbent pricing compression.',
    evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
    source_ids: [
      'src-p1106-fr-tprm-2023',
      'src-p1106-fr-baas-rfi-2024',
      'src-p1106-ec-ai-act-policy',
      'src-p1106-fda-samd-pccp',
      'src-p1106-pci-ssc-about',
      'src-p1106-oa-dranove-jin-2010',
      'src-p1106-oa-aghion-bergeaud-vanreenen-2023',
      'src-p1106-oa-fuster-2019',
      'src-p1106-oa-berg-fuster-puri-2022'
    ]
  },
  {
    id: 'arch-physical-hardware-coupled',
    name: 'Physical Hardware-Coupled Software & Systems',
    archetype_class: 'physical_hardware_coupled',
    is_negative_control: false,
    distribution_channel:
      'Integrated hardware-OEM retail, industrial/broadcast integrator networks, embedded device pre-installation, and physical supply-chain channel partnerships.',
    monetization_and_ownership_model:
      'Upfront hardware margin subsidizing perpetual or long-cycle bundled software, optional pro studio keys, and maintenance/fleet service contracts; shielded from pure-code cloning by atoms.',
    code_commoditization_exposure_1_5: 1,
    non_code_moat_strength_1_5: 5,
    ownership_backlash_resilience_1_5: 3,
    distribution_cac_defensibility_1_5: 4,
    target_horizon_window: '2030_2035',
    linked_rings: ['2', '2B', '2D', '3', '3C'],
    linked_blocker_ids: [
      'blk/physical-wetlab-latency',
      'blk/geopolitical-chokepoint-shock',
      'blk/energy-grid-zoning-ceilings',
      'blk/capex-depreciation-patience'
    ],
    empirical_analog_product_ids: [
      'blackmagic-davinci-resolve',
      'home-assistant-os',
      'apple-macos',
      'humane-ai-pin',
      'rabbit-r1-os',
      'bird-micromobility'
    ],
    steelmanned_failure_mode:
      'Inventory financing, BOM cost shocks, geopolitical component chokepoints, unit-economics depreciation, and consumer refusal to carry single-purpose AI gadgets destroy hardware-coupled ventures far faster than SaaS (Humane AI Pin, Rabbit r1, Bird micromobility).',
    bull_confirmation_trigger:
      'Through 2033-Q4, profitable integrated hardware-software platforms with local silicon or industrial actuation sustain >= 40% blended gross margins and low churn while pure-play AI software rivals suffer margin compression below 55%.',
    bear_falsification_trigger:
      'By 2033-Q4, commoditized white-label hardware plus open-weight OS stacks collapse incumbent integrated hardware-software gross margins below 25%, or supply-chain/tariff shocks stall fleet deployment growth below IFR baseline.',
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    source_ids: [
      'src-p1106-apple-silicon-dev',
      'src-p1106-blackmagic-resolve-studio',
      'src-p1106-oa-jacobides-2006',
      'src-p1106-oa-baldwin-clark-2000',
      'src-p1106-oa-teece-2007'
    ]
  },
  {
    id: 'arch-open-core-protocol-runtime',
    name: 'Open-Core Protocol & Neutral Runtime',
    archetype_class: 'open_core_protocol_runtime',
    is_negative_control: false,
    distribution_channel:
      'Bottom-up developer adoption via OSI/neutral-foundation repositories, package registries, wire-protocol standards (MCP/CNCF), and cloud-marketplace one-click deployments.',
    monetization_and_ownership_model:
      'Free OSI-licensed core runtime guaranteeing anti-lock-in exit rights, paired with commercial enterprise governance, RBAC, SLA, and managed-control-plane hosting tiers.',
    code_commoditization_exposure_1_5: 2,
    non_code_moat_strength_1_5: 4,
    ownership_backlash_resilience_1_5: 5,
    distribution_cac_defensibility_1_5: 4,
    target_horizon_window: '2026_2028',
    linked_rings: ['1A', '2C', '2D', '3', '3D'],
    linked_blocker_ids: ['blk/capex-depreciation-patience', 'blk/adversarial-agentic-security', 'blk/verification-gap'],
    empirical_analog_product_ids: [
      'gitlab-devops',
      'mongodb-atlas',
      'llama-cpp-runtime',
      'valkey-db',
      'rethinkdb-db',
      'centos-linux'
    ],
    steelmanned_failure_mode:
      'Hyperscalers fork permissive cores and absorb managed hosting revenue without contributing proportionally, while relicensing to SSPL/BSL/FSL fractures developer trust and triggers retaliatory foundation forks (Valkey, CentOS Stream), or commercialization fails outright (RethinkDB).',
    bull_confirmation_trigger:
      'By 2028-Q4, neutral-foundation or open-core protocol runtimes power >= 40% of new production enterprise AI agent/tool integrations and >= 2 independent vendors exceed $1B ARR with OSI-permissive cores intact.',
    bear_falsification_trigger:
      'By 2028-Q4, >= 60% of venture-backed open-core AI runtimes retreat from OSI licenses to source-available/proprietary cloud gates or fail to exceed 10% paid enterprise conversion on top of free self-hosted deployments.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-cncf-about',
      'src-p1106-linux-foundation-about',
      'src-p1106-mcp-spec-2025',
      'src-p1106-oa-baldwin-clark-2000',
      'src-p1106-oa-economides-1996',
      'src-p1106-oa-chesbrough-2010',
      'src-p1106-oa-jacobides-2006'
    ]
  },
  {
    id: 'arch-human-trust-curated-network',
    name: 'Human-Trust & Curated Network Marketplace',
    archetype_class: 'human_trust_curated_network',
    is_negative_control: false,
    distribution_channel:
      'Direct habit-forming community participation, verified human-authored reputation graphs, identity-anchored peer reviews, and two-sided liquidity flywheel avoiding paid-search auctions.',
    monetization_and_ownership_model:
      'Two-sided marketplace take rate, native community advertising, and commercial API/data-licensing revenue; platform owns identity graph and curation rules, creating moderate lock-in tension.',
    code_commoditization_exposure_1_5: 2,
    non_code_moat_strength_1_5: 4,
    ownership_backlash_resilience_1_5: 3,
    distribution_cac_defensibility_1_5: 5,
    target_horizon_window: '2028_2031',
    linked_rings: ['1B', '2C', '2D', '3C', '3D'],
    linked_blocker_ids: ['blk/static-data-exhaustion', 'blk/adversarial-agentic-security', 'blk/verification-gap'],
    empirical_analog_product_ids: [
      'reddit-platform',
      'strava-fitness',
      'airbnb-platform',
      'valve-steam',
      'chegg-study',
      'clubhouse-audio'
    ],
    steelmanned_failure_mode:
      'Synthetic AI slop and automated sybil reviews erode trust-graph signal quality while AI search answers intercept informational demand before users reach the community (Chegg collapse), and transient synchronous-audio fads lose retention rapidly (Clubhouse); API gating can trigger moderator revolts.',
    bull_confirmation_trigger:
      'Through 2030-Q4, verified human-curated networks sustain >= 60% direct/app-originating traffic (independent of search referral) and grow high-margin commercial human-data licensing or transaction take revenue >= 15% YoY.',
    bear_falsification_trigger:
      'By 2030-Q4, bot/synthetic content exceeds >= 30% of perceived active contributions without effective proof-of-humanity controls, driving >= 25% YoY declines in verified DAU and commercial API licensing renewals.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-sec-reddit-10k-fy2025',
      'src-p1106-sec-airbnb-10k-fy2025',
      'src-p1106-reddit-data-api-wiki',
      'src-p1106-wikimedia-ai-humans-first',
      'src-p1106-steamworks-pricing',
      'src-p1106-oa-akerlof-1970',
      'src-p1106-oa-shapiro-1983',
      'src-p1106-oa-spence-1973',
      'src-p1106-oa-resnick-2000',
      'src-p1106-oa-tadelis-2016',
      'src-p1106-oa-cabral-hortacsu-2010',
      'src-p1106-oa-luca-2011',
      'src-p1106-oa-einav-2016'
    ]
  },
  {
    id: 'arch-embedded-transaction-rail',
    name: 'Embedded Transaction & Payment Rail',
    archetype_class: 'embedded_transaction_rail',
    is_negative_control: false,
    distribution_channel:
      'Developer-first SDK/API defaults embedded inside merchant, SaaS, and platform checkouts, compounding through cross-border acquiring, sponsor-bank networks, and instant-rail certification.',
    monetization_and_ownership_model:
      'Percentage-of-GMV/TPV take rate plus FX, fraud/underwriting, and instant-payout spread; operationally tethered cloud/regulated ledger with high switching friction and merchant lock-in risk.',
    code_commoditization_exposure_1_5: 1,
    non_code_moat_strength_1_5: 5,
    ownership_backlash_resilience_1_5: 2,
    distribution_cac_defensibility_1_5: 5,
    target_horizon_window: '2026_2028',
    linked_rings: ['2', '2D', '3D', '4'],
    linked_blocker_ids: [
      'blk/liability-insurability-trust',
      'blk/macro-demand-fiscal-shock',
      'blk/adversarial-agentic-security'
    ],
    empirical_analog_product_ids: [
      'stripe-payments',
      'shopify-commerce',
      'uber-mobility',
      'fast-checkout',
      'convoy-freight',
      'groupon-deals'
    ],
    steelmanned_failure_mode:
      'Subsidized checkout/freight unit economics with weak fraud/chargeback discipline burn cash rapidly (Fast, Convoy), merchant-discounting deals collapse once acquisition subsidies end (Groupon), and sovereign instant-payment rails (FedNow/PIX/UPI) or agentic checkout routing can compress card-interchange spreads.',
    bull_confirmation_trigger:
      'Through 2028-Q4, leading embedded payment-rail platforms sustain positive operating leverage and net take-rate variance within <= 15 bps while capturing >= 20% of autonomous agent-to-merchant metered transaction volume.',
    bear_falsification_trigger:
      'By 2028-Q4, account-to-account instant rails and AI checkout routers compress net merchant-acquiring take rates by >= 30% across mature e-commerce cohorts, erasing software-subsidy margins.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-sec-shopify-10k-fy2025',
      'src-p1106-stripe-connect-docs',
      'src-p1106-stripe-billing-usage',
      'src-p1106-fed-fednow-about',
      'src-p1106-shopify-payments-docs',
      'src-p1106-oa-rysman-2009',
      'src-p1106-oa-rochet-tirole-2002',
      'src-p1106-oa-varian-2010',
      'src-p1106-oa-philippon-2015',
      'src-p1106-oa-berg-fuster-puri-2022',
      'src-p1106-oa-fuster-2019',
      'src-p1106-oa-economides-1996'
    ]
  },
  {
    id: 'arch-thin-ai-wrapper-crud-control',
    name: 'Thin AI Wrapper & Commodity CRUD SaaS (Negative Control)',
    archetype_class: 'thin_ai_wrapper_crud_control',
    is_negative_control: true,
    distribution_channel:
      'SEO content blogs, paid-search/social arbitrage, Product Hunt launch spikes, and viral demo clips lacking proprietary data, compliance barriers, or owned habit-forming channels.',
    monetization_and_ownership_model:
      'Low-ACV (<$50/mo) cloud-revocable seat or prompt-credit subscription passing through third-party foundation-model API tokens with zero local-file portability or durable switching costs.',
    code_commoditization_exposure_1_5: 5,
    non_code_moat_strength_1_5: 1,
    ownership_backlash_resilience_1_5: 1,
    distribution_cac_defensibility_1_5: 1,
    target_horizon_window: '2026_2028',
    linked_rings: ['1A', '1B', '2C', '2D'],
    linked_blocker_ids: ['blk/static-data-exhaustion', 'blk/compounding-step-decay', 'blk/capex-depreciation-patience'],
    empirical_analog_product_ids: [
      'jasper-ai',
      'copy-ai',
      'tome-ai-decks',
      'builder-ai-studio',
      'kite-ai-autocomplete',
      'stackblitz-bolt-new'
    ],
    steelmanned_failure_mode:
      'Upstream foundation labs envelop wrapper features natively (GPTs, Canvas, Copilot Agent), zero-click AI search collapses SEO funnels (-34.5% to -58.0% Pos-1 CTR), low-ACV cohorts suffer severe GRR/NRR churn (23%/32% below $50/mo), and token COGS compress gross margins toward zero.',
    bull_confirmation_trigger:
      'Control falsified only if >= 25% of standalone <$50/mo prompt-wrapper SaaS entrants without proprietary data, compliance, or hardware moats achieve >= 75% 24-month GRR and >= 100% NRR through 2028-Q4.',
    bear_falsification_trigger:
      'Negative control confirmed through 2028-Q4 if standalone thin wrappers keep < 35% GRR below $50/mo, > 20% 2-to-3-year hard-dead/sunset attrition, and suffer continued native feature envelopment by frontier model labs.',
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    source_ids: [
      'src-p1106-openai-gpts-intro',
      'src-p1106-openai-canvas-intro',
      'src-p1106-github-copilot-agent',
      'src-p1106-sequoia-act-two',
      'src-p1106-a16z-platform-moats',
      'src-p1106-oa-stigler-1961',
      'src-p1106-oa-bakos-1997',
      'src-p1106-oa-brynjolfsson-smith-2000',
      'src-p1106-oa-barney-1991',
      'src-p1106-oa-goldfarb-2023'
    ]
  }
]

export interface FederalRegisterDocProof {
  readonly documentNumber: string
  readonly title: string
  readonly publicationDate: string
  readonly agencies: readonly string[]
}

/**
 * Pure parser verifying Federal Register JSON document authenticity and rejecting
 * unrelated disaster-declaration trap notices such as `2024-21208`.
 */
export const parseFederalRegisterDocument = (
  rawJsonText: string,
  expectedDocumentNumber?: string
): FederalRegisterDocProof => {
  const payload = JSON.parse(rawJsonText) as {
    readonly document_number?: string
    readonly title?: string
    readonly publication_date?: string
    readonly agencies?: readonly { readonly name?: string }[]
  }
  const documentNumber = (payload.document_number ?? '').trim()
  const title = (payload.title ?? '').trim()
  const publicationDate = (payload.publication_date ?? '').trim()
  const agencies = (payload.agencies ?? [])
    .map((a) => (typeof a?.name === 'string' ? a.name.trim() : ''))
    .filter((n) => n.length > 0)

  if (!documentNumber || !title || !/^\d{4}-\d{2}-\d{2}$/.test(publicationDate) || agencies.length === 0) {
    throw new Error(`Invalid Federal Register JSON payload: doc="${documentNumber}", date="${publicationDate}"`)
  }
  if (documentNumber === '2024-21208' || /disaster\s+declaration|major\s+disaster/i.test(title)) {
    throw new Error(`Rejected unrelated Federal Register disaster-declaration trap: "${documentNumber}" (${title})`)
  }
  if (expectedDocumentNumber && documentNumber !== expectedDocumentNumber) {
    throw new Error(`Federal Register document mismatch: expected "${expectedDocumentNumber}", got "${documentNumber}"`)
  }
  return { documentNumber, title, publicationDate, agencies }
}

export interface Sec10kGovernanceSignals {
  readonly bytes: number
  readonly title: string
  readonly hasForm10kMarker: boolean
  readonly hasFy2025Marker: boolean
  readonly mentionsDataLicensingOrApi: boolean
  readonly mentionsMarketplaceOrTakeRate: boolean
  readonly mentionsAiRiskFactor: boolean
}

/**
 * Pure parser extracting entity/period/monetization governance signals from SEC FY2025 10-K HTML.
 */
export const parseSec10kGovernanceSignals = (rawHtml: string, minBytes = 50_000): Sec10kGovernanceSignals => {
  const proof = parseSecFilingHtmlProof(rawHtml, minBytes)
  const lower = rawHtml.toLowerCase()
  const hasForm10kMarker = /form\s+10-k|annual\s+report\s+pursuant\s+to\s+section\s+13/i.test(rawHtml)
  if (!hasForm10kMarker) {
    throw new Error(`SEC filing HTML missing Form 10-K marker: "${proof.title}"`)
  }
  return {
    bytes: proof.bytes,
    title: proof.title,
    hasForm10kMarker,
    hasFy2025Marker: /december\s+31,\s*2025|20251231|fiscal\s+year\s+(?:ended|2025)/i.test(rawHtml),
    mentionsDataLicensingOrApi: lower.includes('data licensing') || lower.includes('content licensing'),
    mentionsMarketplaceOrTakeRate:
      lower.includes('take rate') || lower.includes('merchant solutions') || lower.includes('service fee'),
    mentionsAiRiskFactor:
      lower.includes('artificial intelligence') || lower.includes('generative ai') || lower.includes('machine learning')
  }
}

/**
 * Wraps `extractPrimaryDocProof` with P11.06 WAF-403, geo-redirect stub, and FDA SI-rebrand guards.
 */
export const parseArchetypePrimaryDocProof = (
  rawHtml: string,
  spec: Pick<PostAiArchetypeSourceSpec, 'source_id' | 'url' | 'minBytes' | 'requiredSubstrings' | 'forbiddenSubstrings'>
) => {
  const lowerUrl = spec.url.toLowerCase()
  for (const bad of BANNED_P1106_URL_SUBSTRINGS) {
    if (lowerUrl.includes(bad.toLowerCase())) {
      throw new Error(`Banned P11.06 URL rejected for ${spec.source_id}: ${spec.url}`)
    }
  }
  if (new URL(spec.url).pathname === '/') {
    throw new Error(`Bare-root URL rejected for ${spec.source_id}: ${spec.url}`)
  }
  if (/super-intelligence-enabled-medical-devices/i.test(rawHtml)) {
    throw new Error(`Rejected SI-rebranded FDA HTML payload for ${spec.source_id}`)
  }
  const bytes = Buffer.byteLength(rawHtml, 'utf-8')
  if (bytes < 1_000 && /airbnb\.ae|window\.location|http-equiv=["']refresh/i.test(rawHtml)) {
    throw new Error(`Rejected geo-redirect or meta-refresh stub (${bytes}B) for ${spec.source_id}`)
  }
  const proof = extractPrimaryDocProof(rawHtml, Math.max(spec.minBytes ?? 1_000, 1_000), {
    sourceUrl: spec.url,
    requiredSubstrings: spec.requiredSubstrings,
    forbiddenSubstrings: spec.forbiddenSubstrings
  })
  if (/\baccess\s+denied\b|\berrors\.edgesuite\.net\b/i.test(proof.title)) {
    throw new Error(`Rejected WAF-403 Access Denied stub for ${spec.source_id}: "${proof.title}"`)
  }
  if (/This page requires JavaScript|Please turn on JavaScript in your browser/i.test(rawHtml)) {
    throw new Error(`Rejected JS-only shell for ${spec.source_id}: "${spec.url}"`)
  }
  const visibleText = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (visibleText.length < 400) {
    throw new Error(
      `Rejected low-content shell (${visibleText.length} visible chars < 400) for ${spec.source_id}: "${spec.url}"`
    )
  }
  return proof
}

/**
 * Inverts `code_commoditization_exposure_1_5` polarity (5 = worst exposure -> 1 = lowest insulation;
 * 1 = lowest exposure -> 5 = highest insulation). Throws outside integer range 1..5.
 */
export const computeCodeInsulationScore = (exposure1To5: number): number => {
  if (!Number.isInteger(exposure1To5) || exposure1To5 < 1 || exposure1To5 > 5) {
    throw new Error(`Invalid code_commoditization_exposure_1_5: expected integer 1..5, got ${String(exposure1To5)}`)
  }
  return 6 - exposure1To5
}

const NON_SURVIVOR_STATUSES = new Set(['failed_bankrupt', 'sunset', 'zombie'])

/**
 * Verifies P11.06 structural invariants: exact 9 rows covering 9/9 PostAiArchetypeClassSchema,
 * exact 1 strictly dominated negative control ([5,1,1,1]), 3/3 horizons, >=6 unique analogs
 * per row with 0 cross-row duplicates (54 unique), and >=1 non-survivor per row when cohort map supplied.
 */
export const validateArchetypeMatrixInvariants = (
  archetypes: readonly PostAiProductArchetype[],
  cohortStatusById?: ReadonlyMap<string, string>
): void => {
  if (archetypes.length !== 9) {
    throw new Error(`Expected exactly 9 post_ai_archetypes rows, got ${archetypes.length}`)
  }
  const expectedClasses = new Set<string>(PostAiArchetypeClassSchema.options)
  const seenClasses = new Set<string>()
  const seenHorizons = new Set<string>()
  const seenAnalogs = new Set<string>()
  let negativeControls = 0

  for (const row of archetypes) {
    const parsed = PostAiProductArchetypeSchema.safeParse(row)
    if (!parsed.success) {
      throw new Error(`Schema validation failed for "${row.id}": ${parsed.error.message}`)
    }
    if (seenClasses.has(row.archetype_class)) {
      throw new Error(`Duplicate archetype_class "${row.archetype_class}"`)
    }
    seenClasses.add(row.archetype_class)
    seenHorizons.add(row.target_horizon_window)

    if (row.is_negative_control) {
      negativeControls += 1
      if (row.archetype_class !== 'thin_ai_wrapper_crud_control') {
        throw new Error(`Unexpected negative control class "${row.archetype_class}"`)
      }
      if (
        row.code_commoditization_exposure_1_5 !== 5 ||
        row.non_code_moat_strength_1_5 !== 1 ||
        row.ownership_backlash_resilience_1_5 !== 1 ||
        row.distribution_cac_defensibility_1_5 !== 1
      ) {
        throw new Error(`Negative control "${row.id}" must carry strictly dominated [5,1,1,1] score tuple`)
      }
    }

    const localAnalogs = new Set(row.empirical_analog_product_ids)
    if (localAnalogs.size < 6 || localAnalogs.size !== row.empirical_analog_product_ids.length) {
      throw new Error(`Archetype "${row.id}" must cite >= 6 unique empirical_analog_product_ids`)
    }
    let nonSurvivors = 0
    for (const pid of localAnalogs) {
      if (seenAnalogs.has(pid)) {
        throw new Error(`Duplicate analog product_id "${pid}" reused across multiple archetypes`)
      }
      seenAnalogs.add(pid)
      if (cohortStatusById) {
        const status = cohortStatusById.get(pid)
        if (!status) {
          throw new Error(`Archetype "${row.id}" analog "${pid}" missing from software_product_cohort`)
        }
        if (NON_SURVIVOR_STATUSES.has(status)) {
          nonSurvivors += 1
        }
      }
    }
    if (cohortStatusById && nonSurvivors < 1) {
      throw new Error(`Anti-survivorship violation: archetype "${row.id}" has 0 non-survivor analogs`)
    }
  }

  if (seenClasses.size !== expectedClasses.size) {
    throw new Error(`Expected ${expectedClasses.size} unique archetype classes, got ${seenClasses.size}`)
  }
  if (negativeControls !== 1) {
    throw new Error(`Expected exactly 1 negative control archetype, got ${negativeControls}`)
  }
  if (seenHorizons.size !== 3) {
    throw new Error(`Expected all 3 target_horizon_window values, got ${seenHorizons.size}`)
  }
}

const buildMetadataSource = (
  spec: PostAiArchetypeSourceSpec,
  fetchedAt: string,
  sha256: string,
  publishedAtOverride?: string
): PrimarySource => ({
  source_id: spec.source_id,
  source_kind: spec.source_kind,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  published_at: publishedAtOverride ?? spec.fallbackPublishedAt,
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

const toCohortOpenAlexSpec = (spec: PostAiArchetypeSourceSpec): CohortSourceSpec => ({
  source_id: spec.source_id,
  group: 'openalex',
  source_kind: spec.source_kind,
  url: spec.url,
  license_spdx: 'CC0-1.0',
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  fallbackPublishedAt: spec.fallbackPublishedAt,
  slug: spec.slug,
  extension: 'json',
  httpProviderId: spec.httpProviderId,
  expectedDoi: spec.expectedDoi
})

const buildHeadersForSpec = (spec: PostAiArchetypeSourceSpec): Readonly<Record<string, string>> => {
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

const fetchArchetypeSourceStrict = async (ctx: SyncContext, spec: PostAiArchetypeSourceSpec) => {
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: buildHeadersForSpec(spec),
      timeoutMs: spec.group === 'sec_edgar' ? 60_000 : 35_000,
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
 * Builds zero-auth Adapter #87 (`post-ai-archetypes`, Ring 2D — Paper XI, P11.06).
 * Emits 9 calibrated `post_ai_archetypes` rows (`1:1` across `PostAiArchetypeClassSchema`, incl.
 * `thin_ai_wrapper_crud_control` negative control; `pooledArchetypeScore: null`) and 67 unique
 * HTTP-200 SHA-256-verified non-bare-root zero-collision `src-p1106-*` `metadata_only` sources.
 */
export const createPostAiArchetypesAdapter = (): SyncAdapter => ({
  id: 'post-ai-archetypes',
  providerId: POST_AI_ARCHETYPES_PROVIDER_ID,
  description:
    'Ring 2D P11.06 2026-2031 post-AI digital product archetype matrix: 9 scored archetypes (pooledArchetypeScore: null; 54 balanced cohort analogs) + 67 verified src-p1106-* metadata_only sources (3 SEC FY2025 10-Ks, 2 Federal Register JSONs, 29 primary docs, 33 OpenAlex CC0-1.0 works).',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  optionalEnvVars: [],
  run: async (ctx: SyncContext) => {
    validateArchetypeMatrixInvariants(POST_AI_ARCHETYPE_SPECS)

    const sources: PrimarySource[] = []
    let openAlexCiteSum = 0
    let secCount = 0
    let frCount = 0
    let primaryDocCount = 0

    for (const spec of POST_AI_ARCHETYPE_SOURCES) {
      const res = await fetchArchetypeSourceStrict(ctx, spec)
      switch (spec.group) {
        case 'sec_edgar': {
          parseSec10kGovernanceSignals(res.text(), spec.minBytes ?? 50_000)
          secCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
        case 'federal_register': {
          const proof = parseFederalRegisterDocument(res.text(), spec.expectedDocNumber)
          frCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256, proof.publicationDate))
          break
        }
        case 'openalex': {
          const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
          openAlexCiteSum += src.citation_count ?? 0
          sources.push(src)
          break
        }
        case 'primary_doc': {
          parseArchetypePrimaryDocProof(res.text(), spec)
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
        post_ai_archetypes: [...POST_AI_ARCHETYPE_SPECS],
        sources
      },
      databasesQueried: [
        'sec-edgar-archives',
        'federal-register-api',
        'institutional-regulatory-architecture-and-strategy-docs',
        'openalex'
      ],
      searchQueryExact: `post-ai-archetypes: 9 archetypes (1 negative control, 54 unique analogs, pooledArchetypeScore=null) + ${sources.length} unique non-bare-root zero-collision src-p1106-* metadata_only sources (${secCount} SEC FY2025 10-Ks, ${frCount} Federal Register JSONs, ${primaryDocCount} primary docs, 33 OpenAlex CC0 cites=${openAlexCiteSum}; zero WAF/auth bypass; strictly academic research)`
    }
  }
})

export const postAiArchetypesAdapter: SyncAdapter = createPostAiArchetypesAdapter()
