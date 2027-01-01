import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type {
  PrimarySource,
  SaasCacPaybackMethod,
  SaasEvMultipleBasis,
  SaasMarketPanel,
  SaasNdrDisclosureStatus,
  SaasPricingModelType,
  SoftwareEraClass
} from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { FRED_EXUSEU_2018_2026_URL, SAAS_EDGAR_COMPANIES, type SaasCompanyConfig } from './saas-edgar-panel.ts'
import { buildSecHeaders, type CompanyFactsPayload, parseFredExuseuAnnualRates, type XbrlFact } from './sec-edgar.ts'

export const BVP_COMPANIES_LIVE_URL = 'https://cloudindex.bvp.com/companies'

/**
 * Ten live + immutable Wayback `id_` captures of `cloudindex.bvp.com/companies` (`2021-03` .. `2026-12`).
 * Captures both the 2021-2022 ZIRP rate-shock compression and the 2024-2026 AI de-rating trough.
 */
export const BVP_EMCLOUD_CAPTURES: readonly {
  readonly period: string
  readonly periodEndDate: string
  readonly eraClass: SoftwareEraClass
  readonly sourceId: string
  readonly slug: string
  readonly url: string
  readonly waybackUrl: string | null
  readonly title: string
}[] = [
  {
    period: '2021-03',
    periodEndDate: '2021-03-12',
    eraClass: 'pre_ai',
    sourceId: 'src-p1102-bvp-emcloud-2021-03',
    slug: 'p1102-bvp-emcloud-2021-03',
    url: 'https://web.archive.org/web/20210312101857id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20210312101857/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2021-03-12 Wayback)'
  },
  {
    period: '2021-08',
    periodEndDate: '2021-08-01',
    eraClass: 'pre_ai',
    sourceId: 'src-p1102-bvp-emcloud-2021-08',
    slug: 'p1102-bvp-emcloud-2021-08',
    url: 'https://web.archive.org/web/20210801232136id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20210801232136/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2021-08-01 Wayback)'
  },
  {
    period: '2021-12',
    periodEndDate: '2021-12-02',
    eraClass: 'pre_ai',
    sourceId: 'src-p1102-bvp-emcloud-2021-12',
    slug: 'p1102-bvp-emcloud-2021-12',
    url: 'https://web.archive.org/web/20211202161922id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20211202161922/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2021-12-02 Wayback)'
  },
  {
    period: '2022-11',
    periodEndDate: '2022-11-09',
    eraClass: 'pre_ai',
    sourceId: 'src-p1102-bvp-emcloud-2022-11',
    slug: 'p1102-bvp-emcloud-2022-11',
    url: 'https://web.archive.org/web/20221109220932id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20221109220932/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2022-11-09 Wayback)'
  },
  {
    period: '2023-11',
    periodEndDate: '2023-11-30',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2023-11',
    slug: 'p1102-bvp-emcloud-2023-11',
    url: 'https://web.archive.org/web/20231130140522id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20231130140522/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2023-11-30 Wayback)'
  },
  {
    period: '2024-12',
    periodEndDate: '2024-12-13',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2024-12',
    slug: 'p1102-bvp-emcloud-2024-12',
    url: 'https://web.archive.org/web/20241213211705id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20241213211705/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2024-12-13 Wayback)'
  },
  {
    period: '2025-10',
    periodEndDate: '2025-10-06',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2025-10',
    slug: 'p1102-bvp-emcloud-2025-10',
    url: 'https://web.archive.org/web/20251006012006id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20251006012006/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2025-10-06 Wayback)'
  },
  {
    period: '2026-05',
    periodEndDate: '2026-05-04',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2026-05',
    slug: 'p1102-bvp-emcloud-2026-05',
    url: 'https://web.archive.org/web/20260504182036id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20260504182036/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2026-05-04 Wayback)'
  },
  {
    period: '2026-09',
    periodEndDate: '2026-09-04',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2026-09',
    slug: 'p1102-bvp-emcloud-2026-09',
    url: 'https://web.archive.org/web/20260904100529id_/https://cloudindex.bvp.com/companies',
    waybackUrl: 'https://web.archive.org/web/20260904100529/https://cloudindex.bvp.com/companies',
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2026-09-04 Wayback)'
  },
  {
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    sourceId: 'src-p1102-bvp-emcloud-2026-12',
    slug: 'p1102-bvp-emcloud-2026-12',
    url: BVP_COMPANIES_LIVE_URL,
    waybackUrl: null,
    title: 'BVP Nasdaq Emerging Cloud Index Constituent Metrics Snapshot (2026-12-30 Live)'
  }
]

/**
 * Five BVP Atlas benchmark essays anchored in Finding #112.
 */
export const BVP_ATLAS_ESSAYS: readonly {
  readonly sourceId: string
  readonly slug: string
  readonly url: string
  readonly title: string
  readonly publishedAt: string
}[] = [
  {
    sourceId: 'src-p1102-bvp-atlas-rule-of-x',
    slug: 'p1102-bvp-atlas-rule-of-x',
    url: 'https://www.bvp.com/atlas/the-rule-of-x',
    title: 'The Rule of X — Bessemer Venture Partners Cloud Valuation Framework',
    publishedAt: '2023-10-01'
  },
  {
    sourceId: 'src-p1102-bvp-atlas-sotc-2022',
    slug: 'p1102-bvp-atlas-sotc-2022',
    url: 'https://www.bvp.com/atlas/state-of-the-cloud-2022',
    title: 'State of the Cloud 2022 — Bessemer Venture Partners',
    publishedAt: '2022-04-01'
  },
  {
    sourceId: 'src-p1102-bvp-atlas-sotc-2023',
    slug: 'p1102-bvp-atlas-sotc-2023',
    url: 'https://www.bvp.com/atlas/state-of-the-cloud-2023',
    title: 'State of the Cloud 2023 — Bessemer Venture Partners',
    publishedAt: '2023-08-01'
  },
  {
    sourceId: 'src-p1102-bvp-atlas-sotc-2024',
    slug: 'p1102-bvp-atlas-sotc-2024',
    url: 'https://www.bvp.com/atlas/state-of-the-cloud-2024',
    title: 'State of the Cloud 2024 — Bessemer Venture Partners',
    publishedAt: '2024-08-01'
  },
  {
    sourceId: 'src-p1102-bvp-atlas-state-of-ai-2025',
    slug: 'p1102-bvp-atlas-state-of-ai-2025',
    url: 'https://www.bvp.com/atlas/the-state-of-ai-2025',
    title: 'The State of AI 2025 — Bessemer Venture Partners',
    publishedAt: '2025-08-01'
  }
]

/**
 * Six open HTTP-200 private SaaS survey primaries (replaces WAF-403 www.key.com).
 */
export const PRIVATE_SAAS_SURVEY_SOURCES: readonly {
  readonly sourceId: string
  readonly slug: string
  readonly url: string
  readonly title: string
  readonly authorsOrOrg: string
  readonly publishedAt: string
  readonly surveyKind:
    | 'keybanc_14'
    | 'keybanc_15'
    | 'keybanc_16'
    | 'sapphire_blog_2026'
    | 'benchmarkit_2024'
    | 'benchmarkit_2025'
}[] = [
  {
    sourceId: 'src-p1102-kb-sapphire-2023-pr',
    slug: 'p1102-kb-sapphire-2023-pr',
    url: 'https://sapphireventures.com/press/keybanc-capital-markets-and-sapphire-ventures-private-saas-company-survey/',
    title: '14th Annual KeyBanc Capital Markets & Sapphire Ventures Private SaaS Company Survey (2023 Press Release)',
    authorsOrOrg: 'KeyBanc Capital Markets & Sapphire Ventures',
    publishedAt: '2023-12-12',
    surveyKind: 'keybanc_14'
  },
  {
    sourceId: 'src-p1102-kb-sapphire-2024-pr',
    slug: 'p1102-kb-sapphire-2024-pr',
    url: 'https://sapphireventures.com/press/keybanc-capital-markets-and-sapphire-ventures-private-saas-company-survey-reveals-a-continued-focus-on-operational-efficiency-and-profitability/',
    title: '15th Annual KeyBanc Capital Markets & Sapphire Ventures Private SaaS Company Survey (2024 Press Release)',
    authorsOrOrg: 'KeyBanc Capital Markets & Sapphire Ventures',
    publishedAt: '2024-10-29',
    surveyKind: 'keybanc_15'
  },
  {
    sourceId: 'src-p1102-kb-sapphire-2025-pr',
    slug: 'p1102-kb-sapphire-2025-pr',
    url: 'https://sapphireventures.com/press/keybanc-capital-markets-and-sapphire-ventures-private-saas-company-survey-reveals-ai-driven-transformation-and-sustained-operational-excellence/',
    title: '16th Annual KeyBanc Capital Markets & Sapphire Ventures Private SaaS Company Survey (2025 Press Release)',
    authorsOrOrg: 'KeyBanc Capital Markets & Sapphire Ventures',
    publishedAt: '2025-11-18',
    surveyKind: 'keybanc_16'
  },
  {
    sourceId: 'src-p1102-sapphire-ai-inflection-2026',
    slug: 'p1102-sapphire-ai-inflection-2026',
    url: 'https://sapphireventures.com/blog/2026-softwares-ai-inflection-point/',
    title: '2026 Software x AI: Software’s AI Inflection Point — Sapphire Ventures',
    authorsOrOrg: 'Sapphire Ventures',
    publishedAt: '2026-02-20',
    surveyKind: 'sapphire_blog_2026'
  },
  {
    sourceId: 'src-p1102-benchmarkit-2024',
    slug: 'p1102-benchmarkit-2024',
    url: 'https://www.benchmarkit.ai/2024benchmarks',
    title: '2024 B2B SaaS Performance Benchmarks Report — Benchmarkit',
    authorsOrOrg: 'Benchmarkit',
    publishedAt: '2024-03-01',
    surveyKind: 'benchmarkit_2024'
  },
  {
    sourceId: 'src-p1102-benchmarkit-2025',
    slug: 'p1102-benchmarkit-2025',
    url: 'https://www.benchmarkit.ai/2025benchmarks',
    title: '2025 B2B SaaS Performance Benchmarks Report — Benchmarkit',
    authorsOrOrg: 'Benchmarkit',
    publishedAt: '2025-03-01',
    surveyKind: 'benchmarkit_2025'
  }
]

/**
 * Five verified peer-reviewed OpenAlex `CC0-1.0` SaaS economics, pricing & retention papers.
 */
export const OPENALEX_SAAS_PAPERS: readonly {
  readonly sourceId: string
  readonly slug: string
  readonly openAlexId: string
  readonly url: string
  readonly title: string
  readonly authorsOrOrg: string
  readonly publishedAt: string
}[] = [
  {
    sourceId: 'src-p1102-oa-saas-pricing-ops-2022',
    slug: 'p1102-oa-w4226087213',
    openAlexId: 'W4226087213',
    url: 'https://api.openalex.org/works/W4226087213',
    title: 'Managing Software-as-a-Service: Pricing and Operations (POM, DOI 10.1111/poms.13729)',
    authorsOrOrg: 'OpenAlex CC0 Metadata (Production and Operations Management)',
    publishedAt: '2022-06-01'
  },
  {
    sourceId: 'src-p1102-oa-saas-tce-2009',
    slug: 'p1102-oa-w2030485272',
    openAlexId: 'W2030485272',
    url: 'https://api.openalex.org/works/W2030485272',
    title:
      'A Transaction Cost Perspective of the "Software as a Service" Business Model (JMIS, DOI 10.2753/mis0742-1222260209)',
    authorsOrOrg: 'OpenAlex CC0 Metadata (Journal of Management Information Systems)',
    publishedAt: '2009-09-01'
  },
  {
    sourceId: 'src-p1102-oa-saas-qual-continuance-2011',
    slug: 'p1102-oa-w1965436425',
    openAlexId: 'W1965436425',
    url: 'https://api.openalex.org/works/W1965436425',
    title:
      'Service Quality in Software-as-a-Service: Developing the SaaS-Qual Measure and Examining Its Role in Usage Continuance (JMIS, DOI 10.2753/mis0742-1222280303)',
    authorsOrOrg: 'OpenAlex CC0 Metadata (Journal of Management Information Systems)',
    publishedAt: '2011-12-01'
  },
  {
    sourceId: 'src-p1102-oa-cac-retention-val-2011',
    slug: 'p1102-oa-w2328694594',
    openAlexId: 'W2328694594',
    url: 'https://api.openalex.org/works/W2328694594',
    title:
      'Do Customer Acquisition Cost, Retention and Usage Matter to Firm Performance and Valuation? (JBFA, DOI 10.1111/j.1468-5957.2010.02229.x)',
    authorsOrOrg: 'OpenAlex CC0 Metadata (Journal of Business Finance & Accounting)',
    publishedAt: '2011-03-01'
  },
  {
    sourceId: 'src-p1102-oa-sub-upgrades-2022',
    slug: 'p1102-oa-w4295345864',
    openAlexId: 'W4295345864',
    url: 'https://api.openalex.org/works/W4295345864',
    title:
      'Optimal Pricing and Introduction Timing of Technology Upgrades in Subscription-Based Services (Operations Research, DOI 10.1287/opre.2022.2364)',
    authorsOrOrg: 'OpenAlex CC0 Metadata (Operations Research)',
    publishedAt: '2022-09-13'
  }
]

/**
 * Documented seat -> hybrid / usage / outcome AI pricing transitions & seat-defense controls.
 * Strictly zero WAF-403 hosts (`helpx.adobe.com`, `www.servicenow.com`, `www.key.com` banned)
 * and zero collisions with P10.04 (`agentforce-announcement/`, `intercom.com/pricing`, `zendesk.com/pricing/`).
 */
export interface PricingPivotSpec {
  readonly snapshotId: string
  readonly orgId: string
  readonly tickerOrCohort: string
  readonly period: string
  readonly periodEndDate: string
  readonly eraClass: SoftwareEraClass
  readonly segment: 'b2b_web_saas' | 'desktop_creative_os_devtools'
  readonly pricingModelType: SaasPricingModelType
  readonly sourceId: string
  readonly slug: string
  readonly url: string
  readonly title: string
  readonly authorsOrOrg: string
  readonly publishedAt: string
  readonly licenseSpdx: string
  readonly expectedPattern: RegExp
  readonly notes: string
}

export const PRICING_PIVOT_SPECS: readonly PricingPivotSpec[] = [
  {
    snapshotId: 'saas-bench-pivot-salesforce-agentforce-2025-05',
    orgId: 'salesforce',
    tickerOrCohort: 'CRM',
    period: '2025-05',
    periodEndDate: '2025-05-15',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-sf-flex-credits-pr',
    slug: 'p1102-sf-flex-credits-pr',
    url: 'https://www.salesforce.com/news/press-releases/2025/05/15/agentforce-flexible-pricing-news/',
    title: 'Salesforce Introduces New Flexible Agentforce Pricing (Flex Credits & Flex Agreements, May 2025)',
    authorsOrOrg: 'Salesforce, Inc.',
    publishedAt: '2025-05-15',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /flex credits|\$500|\$0\.10|\$2 per conversation/i,
    notes:
      'May 15, 2025 pivot beyond $2/conversation into Flex Credits ($500 per 100,000 credits; 20 credits = $0.10/action) plus Flex Agreements letting enterprises reallocate unused seat licenses toward AI agent consumption.'
  },
  {
    snapshotId: 'saas-bench-pivot-salesforce-agentforce-page-2026-12',
    orgId: 'salesforce',
    tickerOrCohort: 'CRM',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-sf-agentforce-pricing',
    slug: 'p1102-sf-agentforce-pricing',
    url: 'https://www.salesforce.com/agentforce/pricing/',
    title: 'Salesforce Agentforce Current Pricing Tiers & Consumption Structure',
    authorsOrOrg: 'Salesforce, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /flex|credit|conversation|agentforce|pricing/i,
    notes:
      'Current Agentforce commercial packaging layering conversation, Flex Credit action packs, and per-user enterprise add-ons atop core CRM seat contracts.'
  },
  {
    snapshotId: 'saas-bench-pivot-intercom-fin-2026-12',
    orgId: 'intercom',
    tickerOrCohort: 'INTERCOM-FIN',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'outcome_based',
    sourceId: 'src-p1102-intercom-fin-pricing',
    slug: 'p1102-intercom-fin-pricing',
    url: 'https://fin.ai/pricing',
    title: 'Intercom Fin AI Agent Outcome-Based Pricing ($0.99/outcome, $1.99/voice outcome)',
    authorsOrOrg: 'Intercom, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /\$0\.99|outcome|\$1\.99/i,
    notes:
      'Pure outcome-based pricing benchmark: $0.99 per verified resolved support outcome ($1.99 per voice outcome), deployable across third-party helpdesks without forcing seat migration.'
  },
  {
    snapshotId: 'saas-bench-pivot-intercom-fin-outcomes-2025-01',
    orgId: 'intercom',
    tickerOrCohort: 'INTERCOM-FIN',
    period: '2025-01',
    periodEndDate: '2025-01-15',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'outcome_based',
    sourceId: 'src-p1102-intercom-fin-outcomes-doc',
    slug: 'p1102-intercom-fin-outcomes-doc',
    url: 'https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes',
    title: 'Intercom Help Center — Fin AI Agent Outcome Definition & Billing Rules',
    authorsOrOrg: 'Intercom, Inc.',
    publishedAt: '2025-01-15',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /outcome|conversation|\$0\.99/i,
    notes:
      'Documents strict one-outcome-per-conversation billing boundary and measurable resolution criteria governing $0.99 outcome charges.'
  },
  {
    snapshotId: 'saas-bench-pivot-zendesk-obp-2025-06',
    orgId: 'zendesk',
    tickerOrCohort: 'ZENDESK-AI',
    period: '2025-06',
    periodEndDate: '2025-06-15',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'outcome_based',
    sourceId: 'src-p1102-zendesk-obp-blog',
    slug: 'p1102-zendesk-obp-blog',
    url: 'https://www.zendesk.com/blog/ai/agentic-ai/outcome-based-pricing/',
    title: 'Zendesk — Outcome-Based Pricing Definition, Mechanics & Verification Challenges',
    authorsOrOrg: 'Zendesk, Inc.',
    publishedAt: '2025-06-15',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /outcome-based pricing|automated resolution|outcome/i,
    notes:
      'Post-take-private Zendesk outcome-based pricing framework linking AI agent fees to verified Automated Resolutions alongside agent seat subscriptions.'
  },
  {
    snapshotId: 'saas-bench-pivot-zendesk-ai-agents-2026-12',
    orgId: 'zendesk',
    tickerOrCohort: 'ZENDESK-AI',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-zendesk-ai-agents',
    slug: 'p1102-zendesk-ai-agents',
    url: 'https://www.zendesk.com/service/ai/ai-agents/',
    title: 'Zendesk AI Agents for Customer Service — Hybrid Seat & Resolution Packaging',
    authorsOrOrg: 'Zendesk, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /ai agent|resolution|customer service/i,
    notes:
      'Zendesk hybrid agent-seat plus automated-resolution AI agent packaging, reflecting the transition from pure pre-AI seat licensing (taken private Nov 2022) to outcome-linked metering.'
  },
  {
    snapshotId: 'saas-bench-pivot-hubspot-breeze-2026-12',
    orgId: 'hubspot',
    tickerOrCohort: 'HUBS',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-hubspot-catalog',
    slug: 'p1102-hubspot-catalog',
    url: 'https://legal.hubspot.com/hubspot-product-and-services-catalog',
    title: 'HubSpot Products & Services Catalog — Core Seats, Marketing Contacts & AI Credit Metering',
    authorsOrOrg: 'HubSpot, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /seat|credit|hubspot|contact/i,
    notes:
      'Official HubSpot legal Products & Services Catalog (replaces hubspot.com/pricing 17-char JS SPA shell): hybrid CRM pricing combining core seat tiers, marketing-contact volume bands, and Breeze AI credit allowances.'
  },
  {
    snapshotId: 'saas-bench-pivot-freshworks-freddy-2026-12',
    orgId: 'freshworks',
    tickerOrCohort: 'FRSH',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-freshworks-pricing',
    slug: 'p1102-freshworks-pricing',
    url: 'https://www.freshworks.com/freshdesk/pricing/',
    title: 'Freshworks Freshdesk Pricing — Agent Seats & Freddy AI Agent Session Packs',
    authorsOrOrg: 'Freshworks Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /freshdesk|pricing|agent|freddy|outcome/i,
    notes:
      'SMB/mid-market support desk layering session-based Freddy AI Agent packs atop traditional per-agent seat plans to decouple ticket automation from seat count.'
  },
  {
    snapshotId: 'saas-bench-pivot-gitlab-credits-2026-12',
    orgId: 'gitlab',
    tickerOrCohort: 'GTLB',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-gitlab-pricing',
    slug: 'p1102-gitlab-pricing',
    url: 'https://about.gitlab.com/pricing/',
    title: 'GitLab Pricing — DevSecOps Seats & Included GitLab AI Credits',
    authorsOrOrg: 'GitLab Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /credits|gitlab|pricing/i,
    notes:
      'Bundles monthly GitLab Credits ($8/$16 included per user/month on Premium/Ultimate tiers) with overage metering to monetize agentic coding/DevSecOps usage beyond flat seats.'
  },
  {
    snapshotId: 'saas-bench-pivot-asana-ai-studio-2026-12',
    orgId: 'asana',
    tickerOrCohort: 'ASAN',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-asana-ai-studio',
    slug: 'p1102-asana-ai-studio',
    url: 'https://asana.com/product/ai/ai-studio',
    title: 'Asana AI Studio — Credit-Metered Workflow Automation Add-On',
    authorsOrOrg: 'Asana, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /ai studio|workflow|asana/i,
    notes:
      'Work-management seat incumbent pivoting toward credit-metered AI Studio workflows amid sub-100% NRR (96%-97% in FY26 10-K) from enterprise seat rationalization.'
  },
  {
    snapshotId: 'saas-bench-pivot-zoom-bundled-defense-2026-12',
    orgId: 'zoom-video',
    tickerOrCohort: 'ZM',
    period: '2026-12',
    periodEndDate: '2026-12-30',
    eraClass: 'ai_era',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-zoom-ai-defense',
    slug: 'p1102-zoom-ai-defense',
    url: 'https://www.zoom.com/en/products/ai-assistant/',
    title: 'Zoom ZoomMate AI Teammate — Basic Included Tier & Credit-Metered Paid Plan (2,200 AI Credits/User/Mo)',
    authorsOrOrg: 'Zoom Communications, Inc.',
    publishedAt: '2026-12-30',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /zoommate|2,200 (?:ai )?credits|credits \/user per month/i,
    notes:
      'Transition from earlier bundled $0 AI Companion seat-defense posture to rebranded ZoomMate: limited free ZoomMate Basic included with Workplace Basic alongside paid /user/month tier including 2,200 recurring AI credits per user/month.'
  },
  {
    snapshotId: 'saas-bench-pivot-c3ai-consumption-2022-08',
    orgId: 'c3-ai',
    tickerOrCohort: 'AI',
    period: '2022-08',
    periodEndDate: '2022-08-31',
    eraClass: 'pre_ai',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    sourceId: 'src-p1102-c3ai-consumption-fy23',
    slug: 'p1102-c3ai-consumption-fy23',
    url: 'https://c3.ai/c3-ai-announces-fiscal-first-quarter-2023-financial-results/',
    title: 'C3.ai Q1 FY2023 Financial Results — Transition to vCPU/Hour Consumption Pricing',
    authorsOrOrg: 'C3.ai, Inc.',
    publishedAt: '2022-08-31',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /consumption|vcpu|hour/i,
    notes:
      'Consumption-transition cautionary control: shifted from large multi-year enterprise subscriptions to vCPU/hour metering in FY2023, illustrating near-term revenue recognition troughs during pricing-model transitions.'
  },
  {
    snapshotId: 'saas-bench-pivot-adobe-firefly-2025-02',
    orgId: 'adobe',
    tickerOrCohort: 'ADBE',
    period: '2025-02',
    periodEndDate: '2025-02-12',
    eraClass: 'ai_era',
    segment: 'desktop_creative_os_devtools',
    pricingModelType: 'hybrid_seat_usage',
    sourceId: 'src-p1102-adobe-firefly-news',
    slug: 'p1102-adobe-firefly-news',
    url: 'https://news.adobe.com/news/2025/02/firefly-web-app-commercially-safe',
    title: 'Adobe Newsroom — Firefly Web App & Generative-Credit Subscription Tiers (Feb 2025)',
    authorsOrOrg: 'Adobe Inc.',
    publishedAt: '2025-02-12',
    licenseSpdx: 'All-Rights-Reserved',
    expectedPattern: /firefly standard|firefly pro|2,000 video\/audio credits|\$9\.99/i,
    notes:
      'Open newsroom primary (Feb 12, 2025, replacing WAF-403 helpx.adobe.com): tracks Creative Cloud hybrid transition adding standalone Firefly Standard ($9.99/mo, 2,000 video/audio credits) and Firefly Pro ($29.99/mo, 7,000 credits) tiers alongside core seat subscriptions.'
  }
]

/**
 * Three zero-auth Yahoo Finance v8 ETF benchmark controls (`WCLD`, `CLOU`, `IGV`).
 */
export const SAAS_ETF_TICKERS: readonly {
  readonly ticker: string
  readonly sourceId: string
  readonly title: string
}[] = [
  {
    ticker: 'WCLD',
    sourceId: 'src-p1102-yahoo-etf-wcld',
    title: 'Yahoo Finance v8 Monthly Chart — WisdomTree Cloud Computing Fund (WCLD, 2019-2026)'
  },
  {
    ticker: 'CLOU',
    sourceId: 'src-p1102-yahoo-etf-clou',
    title: 'Yahoo Finance v8 Monthly Chart — Global X Cloud Computing ETF (CLOU, 2019-2026)'
  },
  {
    ticker: 'IGV',
    sourceId: 'src-p1102-yahoo-etf-igv',
    title: 'Yahoo Finance v8 Monthly Chart — iShares Expanded Tech-Software Sector ETF (IGV, 2019-2026)'
  }
]

/**
 * Verified SEC EDGAR 10-K NDR extraction rules across exact-disclosing, threshold-capped,
 * qualitative-band, retired, gross-renewal-only, and never-disclosed issuers.
 * Zero NDR fabrication: non-exact statuses ALWAYS keep `net_dollar_retention_pct: null`.
 */
export interface NdrIssuerRule {
  readonly orgId: string
  readonly mode: 'exact_10k' | 'qualitative_or_threshold' | 'retired_from_10k' | 'never_disclosed'
  readonly rationale: string
}

export const SEC_NDR_ISSUER_RULES: readonly NdrIssuerRule[] = [
  // Exact-disclosing SEC 10-K issuers (target >= 15 issuers, >= 45 audited issuer-years)
  {
    orgId: 'snowflake',
    mode: 'exact_10k',
    rationale: 'Discloses exact product revenue net revenue retention rate in 10-K MD&A.'
  },
  {
    orgId: 'cloudflare',
    mode: 'exact_10k',
    rationale: 'Discloses exact Q4 dollar-based net retention rate in 10-K MD&A.'
  },
  {
    orgId: 'twilio',
    mode: 'exact_10k',
    rationale: 'Discloses exact annual Dollar-Based Net Expansion Rate in 10-K MD&A.'
  },
  { orgId: 'elastic-nv', mode: 'exact_10k', rationale: 'Discloses exact Net Expansion Rate in 10-K MD&A.' },
  { orgId: 'okta', mode: 'exact_10k', rationale: 'Discloses exact Dollar-Based Net Retention Rate in 10-K MD&A.' },
  {
    orgId: 'asana',
    mode: 'exact_10k',
    rationale: 'Discloses exact overall / core-customer dollar-based net retention rate in 10-K MD&A.'
  },
  {
    orgId: 'gitlab',
    mode: 'exact_10k',
    rationale: 'Discloses exact Dollar-Based Net Retention Rate below 130% threshold; caps >=130% honestly null.'
  },
  { orgId: 'freshworks', mode: 'exact_10k', rationale: 'Discloses exact Net Dollar Retention Rate in 10-K MD&A.' },
  {
    orgId: 'zoominfo',
    mode: 'exact_10k',
    rationale: 'Discloses exact annual Net Revenue Retention rate in 10-K MD&A.'
  },
  { orgId: 'hubspot', mode: 'exact_10k', rationale: 'Discloses exact annual Net Revenue Retention rate in 10-K MD&A.' },
  {
    orgId: 'confluent',
    mode: 'exact_10k',
    rationale: 'Discloses exact dollar-based net retention rate prior to IBM March 2026 acquisition.'
  },
  { orgId: 'box-inc', mode: 'exact_10k', rationale: 'Discloses exact annual net retention rate in 10-K MD&A.' },
  {
    orgId: 'hashicorp',
    mode: 'exact_10k',
    rationale: 'Discloses exact net dollar retention rate prior to IBM Feb 2025 acquisition.'
  },
  {
    orgId: 'zendesk',
    mode: 'exact_10k',
    rationale: 'Discloses exact dollar-based net expansion rate prior to Nov 2022 take-private.'
  },
  {
    orgId: 'crowdstrike',
    mode: 'exact_10k',
    rationale: 'Discloses exact dollar-based net retention rate in 10-K MD&A.'
  },
  {
    orgId: 'figma',
    mode: 'exact_10k',
    rationale: 'Discloses exact Net Dollar Retention Rate table (FY2023-FY2025) in FY2025 10-K.'
  },
  { orgId: 'mongodb', mode: 'exact_10k', rationale: 'Discloses exact Q4 net ARR expansion rate in FY2026 10-K MD&A.' },
  { orgId: 'zoom-video', mode: 'exact_10k', rationale: 'Discloses Enterprise net dollar expansion rate in 10-K MD&A.' },
  {
    orgId: 'new-relic',
    mode: 'exact_10k',
    rationale: 'Discloses exact dollar-based net expansion rate prior to Nov 2023 take-private.'
  },
  // Qualitative bands / gross-renewal-only (honest null!)
  {
    orgId: 'datadog',
    mode: 'qualitative_or_threshold',
    rationale: 'Reports qualitative bands ("about 120%", "high-110%s") rather than exact integer point values.'
  },
  {
    orgId: 'autodesk',
    mode: 'qualitative_or_threshold',
    rationale: 'Reports NR3 as a band ("within the range of 100% and 110%", "above 100%").'
  },
  {
    orgId: 'servicenow',
    mode: 'qualitative_or_threshold',
    rationale: 'Reports gross renewal rate (~98%), NOT net dollar retention (excludes expansion).'
  },
  // Retired / discontinued exact NDR in latest 10-Ks (honest null!)
  {
    orgId: 'zscaler',
    mode: 'retired_from_10k',
    rationale: 'Reported exact 115%-118% in FY19 10-K, moved to "above 125%" in FY22, omitted in FY26 10-K.'
  },
  {
    orgId: 'docusign',
    mode: 'retired_from_10k',
    rationale: 'Retired net dollar retention disclosure from FY25/FY26 Form 10-K filings.'
  },
  {
    orgId: 'palantir',
    mode: 'retired_from_10k',
    rationale: 'Omits standardized NDR in FY25 Form 10-K despite earlier net dollar retention commentary.'
  },
  {
    orgId: 'unity-technologies',
    mode: 'retired_from_10k',
    rationale: 'Omits standardized NDR in FY24/FY25 Form 10-K filings.'
  }
]

const NDR_RULE_BY_ORG = new Map(SEC_NDR_ISSUER_RULES.map((r) => [r.orgId, r]))

/** Yahoo Finance v8 symbol overrides (ZoomInfo migrated ZI -> GTM; exited controls omitted from live Yahoo). */
export const YAHOO_SYMBOL_OVERRIDES: Readonly<Record<string, string>> = {
  zoominfo: 'GTM'
}

export const SAAS_YAHOO_PERIOD1 = 1546300800 // 2019-01-01T00:00:00Z
export const SAAS_YAHOO_PERIOD2 = 1798761600 // 2027-01-01T00:00:00Z

const round2 = (n: number): number => Math.round(n * 100) / 100
const round4 = (n: number): number => Math.round(n * 10000) / 10000

const median = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  if (s.length % 2 === 1) return s[mid] ?? null
  const lo = s[mid - 1]
  const hi = s[mid]
  return lo !== undefined && hi !== undefined ? (lo + hi) / 2 : null
}

const mean = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}

const stripHtmlText = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;|&#8211;/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

// =============================================================================
// Pure Exported Parsers & Valuation/Unit-Economics Formulas
// =============================================================================

export interface BvpConstituent {
  readonly symbol: string
  readonly name: string
  readonly evForwardRevenue: number | null
  readonly evAnnualizedRevenue: number | null
  readonly efficiency: number | null
  readonly ruleOfX: number | null
  readonly revenueGrowthRate: number | null
  readonly grossMargin: number | null
  readonly ltmFcfMargin: number | null
  readonly salesMarketingRevenue: number | null
  readonly researchAndDevelopmentRevenue: number | null
}

export interface BvpSnapshotSummary {
  readonly count: number
  readonly medianEvForwardRevenue: number | null
  readonly meanEvForwardRevenue: number | null
  readonly medianEvAnnualizedRevenue: number | null
  readonly medianEfficiency: number | null
  readonly medianRuleOfX: number | null
  readonly medianRevenueGrowthRate: number | null
  readonly medianGrossMargin: number | null
  readonly medianLtmFcfMargin: number | null
  readonly medianSmPctRevenue: number | null
  readonly medianRdPctRevenue: number | null
  readonly constituents: readonly BvpConstituent[]
}

const asFiniteNumber = (v: unknown): number | null => {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null
  return v
}

/**
 * Deterministically parses `cloudindex.bvp.com/companies` `<script id="__NEXT_DATA__">` `capIq` payload.
 * Filters extreme non-economic EV/NTM outliers (`<= 0` or `>= 250`) only for cohort aggregates.
 */
export const parseBvpCompaniesNextData = (html: string): BvpSnapshotSummary => {
  const m = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i)
  if (!m?.[1]) {
    throw new Error('Missing __NEXT_DATA__ script in BVP cloudindex HTML')
  }
  const root = JSON.parse(m[1]) as {
    props?: { pageProps?: { capIq?: Array<Record<string, unknown>> } }
  }
  const rawArr = root.props?.pageProps?.capIq
  if (!Array.isArray(rawArr) || rawArr.length === 0) {
    throw new Error('Missing or empty props.pageProps.capIq array in BVP __NEXT_DATA__')
  }

  const constituents: BvpConstituent[] = []
  for (const item of rawArr) {
    const rawSym = typeof item.symbol === 'string' ? item.symbol : typeof item.ticker === 'string' ? item.ticker : ''
    const symbol = rawSym.replace(/^.*:/, '').trim().toUpperCase()
    const name = typeof item.name === 'string' ? item.name.trim() : symbol
    const evFwdRaw = asFiniteNumber(item.evForwardRevenue)
    const evAnnRaw = asFiniteNumber(item.evAnnualizedRevenue)
    const evFwd = evFwdRaw !== null && evFwdRaw > 0 && evFwdRaw < 250 ? evFwdRaw : null
    const evAnn = evAnnRaw !== null && evAnnRaw > 0 && evAnnRaw < 250 ? evAnnRaw : null
    const g = asFiniteNumber(item.revenueGrowthRate)
    const fcf = asFiniteNumber(item.ltmFcfMargin)
    const effRaw = asFiniteNumber(item.efficiency)
    const eff = effRaw !== null ? effRaw : g !== null && fcf !== null ? g + fcf : null
    const roxRaw = asFiniteNumber(item.ruleOfX)
    const rox = roxRaw !== null ? roxRaw : g !== null && fcf !== null ? 2 * g + fcf : null

    constituents.push({
      symbol,
      name,
      evForwardRevenue: evFwd !== null ? round2(evFwd) : null,
      evAnnualizedRevenue: evAnn !== null ? round2(evAnn) : null,
      efficiency: eff !== null ? round2(eff) : null,
      ruleOfX: rox !== null ? round2(rox) : null,
      revenueGrowthRate: g !== null ? round2(g) : null,
      grossMargin:
        asFiniteNumber(item.grossMargin) !== null ? round2(asFiniteNumber(item.grossMargin) as number) : null,
      ltmFcfMargin: fcf !== null ? round2(fcf) : null,
      salesMarketingRevenue:
        asFiniteNumber(item.salesMarketingRevenue) !== null
          ? round2(asFiniteNumber(item.salesMarketingRevenue) as number)
          : null,
      researchAndDevelopmentRevenue:
        asFiniteNumber(item.researchAndDevelopmentRevenue) !== null
          ? round2(asFiniteNumber(item.researchAndDevelopmentRevenue) as number)
          : null
    })
  }

  const pickNums = (fn: (c: BvpConstituent) => number | null): number[] =>
    constituents.map(fn).filter((v): v is number => v !== null && Number.isFinite(v))

  const evFwdArr = pickNums((c) => c.evForwardRevenue)
  const r2 = (v: number | null): number | null => (v === null ? null : round2(v))

  return {
    count: constituents.length,
    medianEvForwardRevenue: r2(median(evFwdArr)),
    meanEvForwardRevenue: r2(mean(evFwdArr)),
    medianEvAnnualizedRevenue: r2(median(pickNums((c) => c.evAnnualizedRevenue))),
    medianEfficiency: r2(median(pickNums((c) => c.efficiency))),
    medianRuleOfX: r2(median(pickNums((c) => c.ruleOfX))),
    medianRevenueGrowthRate: r2(median(pickNums((c) => c.revenueGrowthRate))),
    medianGrossMargin: r2(median(pickNums((c) => c.grossMargin))),
    medianLtmFcfMargin: r2(median(pickNums((c) => c.ltmFcfMargin))),
    medianSmPctRevenue: r2(median(pickNums((c) => c.salesMarketingRevenue))),
    medianRdPctRevenue: r2(median(pickNums((c) => c.researchAndDevelopmentRevenue))),
    constituents
  }
}

export interface ParsedNdrExtraction {
  readonly valuePct: number | null
  readonly disclosureStatus: SaasNdrDisclosureStatus
  readonly snippet: string | null
  /** Optional multi-year table values ordered [latestYear, latestYear-1, latestYear-2] when disclosed in a single 10-K. */
  readonly seriesPct?: readonly number[]
}

const isPlausibleNdr = (v: number): boolean => Number.isFinite(v) && v >= 50 && v <= 220

/**
 * Extracts exact Net Dollar Retention / Dollar-Based Net Expansion strictly from immutable SEC 10-K HTML.
 * Enforces zero fabrication: qualitative bands, threshold caps (>=130%), gross-renewal-only, and retired
 * disclosures ALWAYS return `valuePct: null`.
 */
export const parseSec10kNdrDisclosures = (html: string, rule: NdrIssuerRule): ParsedNdrExtraction => {
  const text = stripHtmlText(html)
  if (rule.mode === 'qualitative_or_threshold' || rule.mode === 'retired_from_10k' || rule.mode === 'never_disclosed') {
    const snippetMatch = text.match(
      /(?:net (?:dollar |revenue )?retention(?: rate)?|dollar-based net (?:expansion|retention)(?: rate)?|NR3|renewal rate)[^.]{0,160}\./i
    )
    return {
      valuePct: null,
      disclosureStatus: rule.mode,
      snippet: snippetMatch?.[0]?.slice(0, 220) ?? null
    }
  }

  // Issuer-specific deterministic regex patterns verified directly against SEC EDGAR 10-K HTML
  if (rule.orgId === 'figma') {
    const m = text.match(
      /Net Dollar Retention Rate\s+(\d{2,3}(?:\.\d+)?)\s*%\s+(\d{2,3}(?:\.\d+)?)\s*%\s+(\d{2,3}(?:\.\d+)?)\s*%/i
    )
    if (m?.[1] && m[2] && m[3]) {
      const vals = [Number(m[1]), Number(m[2]), Number(m[3])].filter(isPlausibleNdr)
      if (vals.length === 3) {
        return {
          valuePct: vals[0] ?? null,
          seriesPct: vals,
          disclosureStatus: 'exact_disclosed',
          snippet: m[0].slice(0, 220)
        }
      }
    }
  }

  if (rule.orgId === 'gitlab') {
    const m = text.match(
      /Dollar-Based Net Retention Rate was\s+(\d{2,3}(?:\.\d+)?)\s*%(?:\s+and\s+(\d{2,3}(?:\.\d+)?)\s*%)?/i
    )
    if (m?.[1]) {
      const v0 = Number(m[1])
      if (isPlausibleNdr(v0) && v0 < 130) {
        const series = [v0]
        if (m[2] && isPlausibleNdr(Number(m[2])) && Number(m[2]) < 130) series.push(Number(m[2]))
        return {
          valuePct: v0,
          seriesPct: series,
          disclosureStatus: 'exact_disclosed',
          snippet: m[0].slice(0, 220)
        }
      }
    }
    const thresh = text.match(/Dollar-Based Net Retention Rate[^.]{0,120}(?:greater than|exceeded|above|over)\s*130%/i)
    if (thresh) {
      return {
        valuePct: null,
        disclosureStatus: 'qualitative_or_threshold',
        snippet: thresh[0].slice(0, 220)
      }
    }
  }

  // General exact multi-year and single-year patterns (strictly rejects "above", "below", "over", "range")
  const patterns: readonly RegExp[] = [
    /(?:dollar-based net (?:retention|expansion) rates?(?:\s+for\s+enterprise customers)?|net (?:dollar |revenue |annual |arr )?(?:retention|expansion) rates?(?:\s+for\s+enterprise customers)?|net expansion rate|net retention rate)\s*(?:as of [A-Za-z]+ \d{1,2}, \d{4}\s+)?(?:were|was|of|,?\s*which(?:\s+in\s+the\s+fourth\s+quarter)?\s+was)\s+(?:approximately\s+)?(\d{2,3}(?:\.\d+)?)\s*%(?:\s*,?\s*(\d{2,3}(?:\.\d+)?)\s*%)?(?:\s*,?\s*and\s+(\d{2,3}(?:\.\d+)?)\s*%)?/gi,
    /evidenced by our\s+(\d{2,3}(?:\.\d+)?)\s*%\s+dollar-based net retention rate/gi,
    /(?:dollar-based net (?:retention|expansion) rate|net (?:dollar |revenue |annual |arr )?(?:retention|expansion) rate|net expansion rate|net retention rate)\s+declined to\s+(\d{2,3}(?:\.\d+)?)\s*%/gi,
    /(?:dollar-based net (?:retention|expansion) rate|net (?:dollar |revenue |annual |arr )?(?:retention|expansion) rate|net expansion rate|net retention rate)\s+decreased to\s+(\d{2,3}(?:\.\d+)?)\s*%/gi,
    /(?:dollar-based net (?:retention|expansion) rate|net (?:dollar |revenue )?retention rate|net expansion rate|net retention rate)\s+(\d{2,3}(?:\.\d+)?)\s*%\s+(\d{2,3}(?:\.\d+)?)\s*%\s+(\d{2,3}(?:\.\d+)?)\s*%/gi,
    /(?:dollar-based net (?:retention|expansion) rate|net (?:dollar |revenue )?retention rate|net expansion rate|net retention rate)\s+for (?:Core|Large) customers[^.]{0,90}was\s+(\d{2,3}(?:\.\d+)?)\s*%/gi
  ]

  for (const re of patterns) {
    for (const m of text.matchAll(re)) {
      const rawSnippet = m[0]
      // Skip hypothetical definitions ("would be 100%")
      if (/would be 100%/i.test(rawSnippet)) continue
      const candidates = [m[1], m[2], m[3]]
        .filter((x): x is string => x !== undefined)
        .map((x) => Number(x))
        .filter(isPlausibleNdr)
      if (candidates.length > 0 && candidates[0] !== undefined) {
        return {
          valuePct: round2(candidates[0]),
          seriesPct: candidates.map(round2),
          disclosureStatus: 'exact_disclosed',
          snippet: rawSnippet.slice(0, 220)
        }
      }
    }
  }

  return {
    valuePct: null,
    disclosureStatus: 'qualitative_or_threshold',
    snippet: null
  }
}

/**
 * Audited public GAAP implied gross-margin-adjusted blended CAC Payback (months):
 * `(S&M_t / (ΔRev_t × GM_t)) × 12`, where `ΔRev_t / Rev_t = yoy / (1 + yoy)`.
 * Returns `null` on contracting/zero growth, non-positive gross margin, or missing S&M.
 */
export const computeGaapImpliedCacPaybackMonths = (
  smPctRevenue: number | null,
  yoyGrowthPct: number | null,
  grossMarginPct: number | null
): number | null => {
  if (smPctRevenue === null || yoyGrowthPct === null || grossMarginPct === null) return null
  if (smPctRevenue <= 0 || yoyGrowthPct <= 0 || grossMarginPct <= 0) return null
  const g = yoyGrowthPct / 100
  const deltaRevShare = g / (1 + g)
  const gmFrac = grossMarginPct / 100
  const denom = deltaRevShare * gmFrac
  if (denom <= 0) return null
  return round2((smPctRevenue / 100 / denom) * 12)
}

/**
 * Enterprise Value in USD millions from monthly equity price, share count, total debt, and cash & STI.
 */
export const computeYahooSecEnterpriseValue = (
  priceUsd: number | null,
  sharesCount: number | null,
  totalDebtUsdM: number,
  cashAndStiUsdM: number
): number | null => {
  if (priceUsd === null || sharesCount === null || priceUsd <= 0 || sharesCount <= 0) return null
  const marketCapUsdM = (priceUsd * sharesCount) / 1e6
  const evUsdM = marketCapUsdM + totalDebtUsdM - cashAndStiUsdM
  return Number.isFinite(evUsdM) && evUsdM > 0 ? round2(evUsdM) : null
}

/**
 * Parses KeyBanc Capital Markets x Sapphire Ventures official press-release HTML metrics.
 */
export const parseKeybancSapphireSurvey = (
  html: string,
  year: 2023 | 2024 | 2025
): {
  readonly arrGrowthPct: number | null
  readonly nrrPct: number | null
  readonly cacPaybackMonths: number | null
  readonly publicEvNtmMultiple: number | null
  readonly ruleOf40Pct: number | null
} => {
  const t = stripHtmlText(html)
  if (year === 2023) {
    const arrM = t.match(/from\s+(\d{2})%\s+in\s+2022\s+to\s+(\d{2})%\s+in\s+2023/i)
    const nrrM = t.match(/Net Revenue Retention declined from\s+(\d{3})%\s+in\s+2022\s+to\s+(\d{3})%\s+in\s+2023/i)
    const cacM = t.match(/median\s*~?(\d{1,2})-month\s+customer acquisition cost/i)
    const evM = t.match(/~?(\d+(?:\.\d+)?)x\s+Next Twelve month/i)
    return {
      arrGrowthPct: arrM?.[2] ? Number(arrM[2]) : null,
      nrrPct: nrrM?.[2] ? Number(nrrM[2]) : null,
      cacPaybackMonths: cacM?.[1] ? Number(cacM[1]) : null,
      publicEvNtmMultiple: evM?.[1] ? Number(evM[1]) : null,
      ruleOf40Pct: null
    }
  }
  if (year === 2024) {
    const arrM = t.match(/to\s*~?(\d{2})%\s+in\s+2024/i)
    const nrrM = t.match(/net retention[\s\S]{0,80}~?(\d{3})%/i)
    const evM = t.match(/~?(\d+)-(\d+)x\s+next twelve/i)
    return {
      arrGrowthPct: arrM?.[1] ? Number(arrM[1]) : null,
      nrrPct: nrrM?.[1] ? Number(nrrM[1]) : null,
      cacPaybackMonths: null,
      publicEvNtmMultiple: evM?.[1] && evM[2] ? round2((Number(evM[1]) + Number(evM[2])) / 2) : null,
      ruleOf40Pct: null
    }
  }
  const arrM = t.match(/accelerate from\s+(\d{2})%\s+in\s+2024\s+to\s+(\d{2})%\s+in\s+2025/i)
  return {
    arrGrowthPct: arrM?.[2] ? Number(arrM[2]) : null,
    nrrPct: null,
    cacPaybackMonths: null,
    publicEvNtmMultiple: null,
    ruleOf40Pct: null
  }
}

/**
 * Parses Benchmarkit official B2B SaaS benchmark report HTML metrics.
 */
export const parseBenchmarkitMetrics = (
  html: string,
  year: 2024 | 2025
): {
  readonly medianGrowthPct: number | null
  readonly medianNrrPct: number | null
  readonly medianGrossMarginPct: number | null
  readonly medianRdPct: number | null
  readonly newCacRatioIncreasePct: number | null
  readonly cacPaybackIncreasePct: number | null
} => {
  const t = stripHtmlText(html)
  if (year === 2024) {
    const gM = t.match(/Median growth rate across the population was\s+(\d{2})%/i)
    return {
      medianGrowthPct: gM?.[1] ? Number(gM[1]) : null,
      medianNrrPct: null,
      medianGrossMarginPct: null,
      medianRdPct: null,
      newCacRatioIncreasePct: null,
      cacPaybackIncreasePct: null
    }
  }
  const gM = t.match(/median of\s+(\d{2})%\s+while the top growth quartile/i)
  const nrrM = t.match(/NRR at\s+(\d{3})%/i)
  const gmM = t.match(/median benchmark of\s+(\d{2})%/i)
  const rdM = t.match(/R&D\s*\((\d{2})%\s*median\)/i)
  const newCacM = t.match(/New CAC Ratio increased by\s+(\d{1,2})%\s+in\s+2024/i)
  const cppM = t.match(/CAC Payback Period has increased\s+(\d{1,2}(?:\.\d+)?)\s*%/i)
  return {
    medianGrowthPct: gM?.[1] ? Number(gM[1]) : null,
    medianNrrPct: nrrM?.[1] ? Number(nrrM[1]) : null,
    medianGrossMarginPct: gmM?.[1] ? Number(gmM[1]) : null,
    medianRdPct: rdM?.[1] ? Number(rdM[1]) : null,
    newCacRatioIncreasePct: newCacM?.[1] ? Number(newCacM[1]) : null,
    cacPaybackIncreasePct: cppM?.[1] ? Number(cppM[1]) : null
  }
}

/**
 * Verifies HTTP-200 non-SPA vendor pricing document and confirms expected commercial mechanic pattern.
 */
export const extractPricingPivotMetadata = (
  html: string,
  expectedPattern: RegExp,
  sourceUrl?: string
): { readonly textLength: number; readonly matchedToken: string | null } => {
  const canonMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ??
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)
  const canonHref = canonMatch?.[1]?.trim()
  if (canonHref) {
    let canonPathname: string | null = null
    try {
      canonPathname = new URL(canonHref, sourceUrl ?? 'https://example.invalid').pathname.replace(/\/+$/, '') || '/'
    } catch {
      canonPathname = null
    }
    if (canonPathname === '/') {
      throw new Error(`Pricing pivot page silently redirected to root canonical "${canonHref}"`)
    }
  }
  if (/Newsroom\s*-\s*Homepage/i.test(html)) {
    throw new Error('Pricing pivot page returned Adobe Newsroom homepage stub instead of article')
  }
  const t = stripHtmlText(html)
  if (t.length < 200) {
    throw new Error(`Pricing pivot page too short (${t.length} chars) — possible SPA shell or block`)
  }
  const m = t.match(expectedPattern)
  if (!m) {
    throw new Error(`Pricing pivot page missing expected commercial marker ${String(expectedPattern)}`)
  }
  return {
    textLength: t.length,
    matchedToken: m[0] ?? null
  }
}

interface YahooMonthlyBar {
  readonly ym: string
  readonly close: number
}

const parseYahooMonthlyCloses = (payload: unknown): YahooMonthlyBar[] => {
  const root = payload as {
    chart?: {
      result?: Array<{
        timestamp?: number[]
        indicators?: {
          adjclose?: Array<{ adjclose?: Array<number | null> }>
          quote?: Array<{ close?: Array<number | null> }>
        }
      }>
    }
  }
  const res = root.chart?.result?.[0]
  const ts = res?.timestamp
  const closes = res?.indicators?.quote?.[0]?.close
  if (!Array.isArray(ts) || !Array.isArray(closes)) return []
  const byYm = new Map<string, number>()
  for (let i = 0; i < Math.min(ts.length, closes.length); i += 1) {
    const sec = ts[i]
    const c = closes[i]
    if (typeof sec !== 'number' || typeof c !== 'number' || !Number.isFinite(c) || c <= 0) continue
    const ym = new Date(sec * 1000).toISOString().slice(0, 7)
    byYm.set(ym, round2(c))
  }
  return [...byYm.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([ym, close]) => ({ ym, close }))
}

const pickClosestYearEndPrice = (bars: readonly YahooMonthlyBar[], periodEndDate: string): number | null => {
  if (bars.length === 0) return null
  const targetYm = periodEndDate.slice(0, 7)
  const exact = bars.find((b) => b.ym === targetYm)
  if (exact) return exact.close
  // Prefer nearest bar within ±2 months
  const targetIdx = Number(targetYm.slice(0, 4)) * 12 + Number(targetYm.slice(5, 7))
  let best: YahooMonthlyBar | null = null
  let bestDist = Number.POSITIVE_INFINITY
  for (const b of bars) {
    const idx = Number(b.ym.slice(0, 4)) * 12 + Number(b.ym.slice(5, 7))
    const d = Math.abs(idx - targetIdx)
    if (d <= 2 && d < bestDist) {
      bestDist = d
      best = b
    }
  }
  return best?.close ?? null
}

const getInstantFactAtYear = (
  payload: CompanyFactsPayload,
  taxonomies: readonly { readonly tax: string; readonly tags: readonly string[] }[],
  unit: string,
  periodEndDate: string
): number | null => {
  const targetMs = Date.parse(periodEndDate)
  for (const { tax, tags } of taxonomies) {
    for (const tag of tags) {
      const arr: readonly XbrlFact[] = payload.facts?.[tax]?.[tag]?.units?.[unit] ?? []
      let best: { readonly val: number; readonly dist: number; readonly filed: string } | null = null
      for (const f of arr) {
        if (!f.end || !Number.isFinite(f.val) || f.val < 0) continue
        const ms = Date.parse(f.end)
        if (!Number.isFinite(ms)) continue
        const dist = Math.abs(ms - targetMs)
        if (dist > 45 * 86_400_000) continue
        const filed = f.filed ?? ''
        if (!best || dist < best.dist || (dist === best.dist && filed > best.filed)) {
          best = { val: f.val, dist, filed }
        }
      }
      if (best !== null) return best.val
    }
  }
  return null
}

const extractBalanceSheetForEv = (
  payload: CompanyFactsPayload,
  company: SaasCompanyConfig,
  periodEndDate: string,
  eurPerUsd: number | null
): { readonly shares: number | null; readonly cashAndStiUsdM: number; readonly totalDebtUsdM: number } => {
  const unit = company.primaryCurrency
  const fx = unit === 'EUR' ? (eurPerUsd ?? 1) : 1

  const shareCandidates = [
    {
      tax: 'us-gaap',
      tags: [
        'WeightedAverageNumberOfDilutedSharesOutstanding',
        'WeightedAverageNumberOfSharesOutstandingBasic',
        'CommonStockSharesOutstanding'
      ]
    },
    {
      tax: 'ifrs-full',
      tags: ['WeightedAverageShares', 'AdjustedWeightedAverageShares', 'NumberOfSharesIssued']
    },
    {
      tax: 'dei',
      tags: ['EntityCommonStockSharesOutstanding']
    }
  ]

  let shares: number | null = null
  for (const { tax, tags } of shareCandidates) {
    for (const tag of tags) {
      const arr: readonly XbrlFact[] = payload.facts?.[tax]?.[tag]?.units?.shares ?? []
      const targetMs = Date.parse(periodEndDate)
      let best: { readonly val: number; readonly dist: number } | null = null
      for (const f of arr) {
        if (!f.end || !Number.isFinite(f.val) || f.val <= 0) continue
        const ms = Date.parse(f.end)
        if (!Number.isFinite(ms)) continue
        const dist = Math.abs(ms - targetMs)
        if (dist > 180 * 86_400_000) continue
        if (!best || dist < best.dist) best = { val: f.val, dist }
      }
      if (best !== null) {
        shares = best.val
        break
      }
    }
    if (shares !== null) break
  }

  const cash =
    getInstantFactAtYear(
      payload,
      [
        {
          tax: 'us-gaap',
          tags: [
            'CashAndCashEquivalentsAtCarryingValue',
            'CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents'
          ]
        },
        { tax: 'ifrs-full', tags: ['CashAndCashEquivalents'] }
      ],
      unit,
      periodEndDate
    ) ?? 0

  const sti =
    getInstantFactAtYear(
      payload,
      [
        {
          tax: 'us-gaap',
          tags: [
            'MarketableSecuritiesCurrent',
            'ShortTermInvestments',
            'AvailableForSaleSecuritiesDebtSecuritiesCurrent'
          ]
        },
        { tax: 'ifrs-full', tags: ['OtherCurrentFinancialAssets'] }
      ],
      unit,
      periodEndDate
    ) ?? 0

  const longDebt =
    getInstantFactAtYear(
      payload,
      [
        {
          tax: 'us-gaap',
          tags: [
            'LongTermDebt',
            'LongTermDebtNoncurrent',
            'ConvertibleLongTermNotesPayable',
            'LongTermDebtAndCapitalLeaseObligations'
          ]
        },
        { tax: 'ifrs-full', tags: ['NoncurrentFinancialLiabilities', 'Borrowings'] }
      ],
      unit,
      periodEndDate
    ) ?? 0

  const shortDebt =
    getInstantFactAtYear(
      payload,
      [
        { tax: 'us-gaap', tags: ['ShortTermBorrowings', 'DebtCurrent', 'LongTermDebtCurrent'] },
        { tax: 'ifrs-full', tags: ['CurrentBorrowingsAndCurrentPortionOfNoncurrentBorrowings'] }
      ],
      unit,
      periodEndDate
    ) ?? 0

  return {
    shares,
    cashAndStiUsdM: (cash + sti) / 1e6 / fx,
    totalDebtUsdM: (longDebt + shortDebt) / 1e6 / fx
  }
}

interface CanonicalSecRow {
  readonly snapshot_id: string
  readonly org_id: string
  readonly ticker_or_cohort: string
  readonly period: string
  readonly period_kind: string
  readonly period_end_date: string
  readonly era_class: SoftwareEraClass
  readonly segment: 'b2b_web_saas' | 'desktop_creative_os_devtools'
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly operating_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly rd_pct_revenue: number | null
  readonly sbc_pct_revenue: number | null
  readonly rule_of_40_pct: number | null
  readonly sm_pct_revenue: number | null
  readonly pricing_model_type: SaasPricingModelType
}

const loadCanonicalSaasSecRows = (rootDir: string): CanonicalSecRow[] => {
  const path = join(rootDir, 'data', 'software', 'saas-market-panel.jsonl')
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf-8')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((l) => JSON.parse(l) as CanonicalSecRow)
    .filter(
      (r) => typeof r.snapshot_id === 'string' && r.snapshot_id.startsWith('saas-sec-') && r.period_kind === 'annual'
    )
}

const loadCachedCompanyFacts = (rootDir: string, orgId: string): CompanyFactsPayload | null => {
  const baseDir = join(rootDir, '.cache', 'raw', 'sec-edgar-xbrl')
  if (!existsSync(baseDir)) return null
  const dateDirs = readdirSync(baseDir)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort((a, b) => b.localeCompare(a))
  const prefix = `p1101-${orgId}-companyfacts-`
  for (const d of dateDirs) {
    const dir = join(baseDir, d)
    const file = readdirSync(dir).find((f) => f.startsWith(prefix) && f.endsWith('.json') && !f.endsWith('.meta.json'))
    if (file) {
      return JSON.parse(readFileSync(join(dir, file), 'utf-8')) as CompanyFactsPayload
    }
  }
  return null
}

const loadExistingSourceUrls = (rootDir: string): Set<string> => {
  const p = join(rootDir, 'data', 'observations', 'sources.jsonl')
  if (!existsSync(p)) return new Set()
  const urls = new Set<string>()
  for (const line of readFileSync(p, 'utf-8').split(/\r?\n/)) {
    if (!line.trim()) continue
    const row = JSON.parse(line) as { canonical_url?: string; source_id?: string }
    if (row.source_id && !row.source_id.startsWith('src-p1102-') && row.canonical_url) {
      urls.add(row.canonical_url)
    }
  }
  return urls
}

interface SecSubmissionEntry {
  readonly reportDate: string
  readonly filingDate: string
  readonly url: string
}

const extractNonDup10kFilings = (
  submissions: unknown,
  cik: string,
  existingUrls: ReadonlySet<string>
): SecSubmissionEntry[] => {
  const root = submissions as {
    filings?: {
      recent?: {
        form?: string[]
        reportDate?: string[]
        filingDate?: string[]
        accessionNumber?: string[]
        primaryDocument?: string[]
      }
    }
  }
  const rec = root.filings?.recent
  if (!rec?.form || !rec.reportDate || !rec.accessionNumber || !rec.primaryDocument) return []
  const out: SecSubmissionEntry[] = []
  for (let i = 0; i < rec.form.length; i += 1) {
    const form = rec.form[i]
    const rd = rec.reportDate[i] ?? ''
    const fd = rec.filingDate?.[i] ?? rd
    const acc = (rec.accessionNumber[i] ?? '').replace(/-/g, '')
    const doc = rec.primaryDocument[i] ?? ''
    if ((form === '10-K' || form === '20-F') && rd >= '2019-01-01' && acc && doc) {
      const url = `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${acc}/${doc}`
      if (!existingUrls.has(url)) {
        out.push({ reportDate: rd, filingDate: fd, url })
      }
    }
  }
  return out.sort((a, b) => b.reportDate.localeCompare(a.reportDate))
}

const BVP_SYMBOL_MAP_TO_ORG = new Map<string, string>([
  ['ADBE', 'adobe'],
  ['ASAN', 'asana'],
  ['TEAM', 'atlassian'],
  ['BOX', 'box-inc'],
  ['NET', 'cloudflare'],
  ['CFLT', 'confluent'],
  ['CRWD', 'crowdstrike'],
  ['DDOG', 'datadog'],
  ['DOCU', 'docusign'],
  ['DBX', 'dropbox'],
  ['ESTC', 'elastic-nv'],
  ['FIG', 'figma'],
  ['FRSH', 'freshworks'],
  ['GTLB', 'gitlab'],
  ['HCP', 'hashicorp'],
  ['HUBS', 'hubspot'],
  ['INTU', 'intuit'],
  ['MDB', 'mongodb'],
  ['NEWR', 'new-relic'],
  ['OKTA', 'okta'],
  ['PLTR', 'palantir'],
  ['CRM', 'salesforce'],
  ['SAP', 'sap'],
  ['NOW', 'servicenow'],
  ['SHOP', 'shopify'],
  ['SNOW', 'snowflake'],
  ['SPLK', 'splunk'],
  ['TWLO', 'twilio'],
  ['U', 'unity-technologies'],
  ['VEEV', 'veeva'],
  ['WDAY', 'workday'],
  ['ZEN', 'zendesk'],
  ['ZM', 'zoom-video'],
  ['ZI', 'zoominfo'],
  ['GTM', 'zoominfo'],
  ['ADSK', 'autodesk']
])

const WEB_UA = 'Mozilla/5.0 (compatible; ai-research/0.1; +https://github.com/nikdelvin/ai-research)'

export const createSaasBenchmarksPivotsAdapter = (): SyncAdapter => ({
  id: 'saas-benchmarks-pivots',
  providerId: 'saas-benchmarks-pivots-sources',
  description:
    'Ring 2D P11.02 SaaS Benchmarks & Pricing Pivots: BVP EMCLOUD live+Wayback consensus EV/NTM, Yahoo v8+SEC EV bridge, audited SEC 10-K NDR & selective retirement audit, KeyBanc/Sapphire & Benchmarkit private surveys, AI pricing pivots & OpenAlex CC0 papers',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  optionalEnvVars: ['SEC_EDGAR_USER_AGENT'],
  run: async (ctx: SyncContext) => {
    const secHeaders = buildSecHeaders(ctx.env)
    const webHeaders = { 'User-Agent': WEB_UA }
    const sources: PrimarySource[] = []
    const panelRows: SaasMarketPanel[] = []

    const existingUrls = loadExistingSourceUrls(ctx.rootDir)
    const secAnnualRows = loadCanonicalSaasSecRows(ctx.rootDir)
    const secByOrgYear = new Map<string, CanonicalSecRow>()
    for (const r of secAnnualRows) secByOrgYear.set(`${r.org_id}|${r.period}`, r)

    // Load cached P11.01 FRED EXUSEU offline (zero duplicate source emission)
    const fredRes = await ctx.http.fetch({
      providerId: 'fred-bls',
      url: FRED_EXUSEU_2018_2026_URL,
      slug: 'p1101-fred-exuseu-2018-2026',
      extension: 'csv',
      mode: 'offline',
      signal: ctx.signal
    })
    const eurPerUsdByYear = parseFredExuseuAnnualRates(Buffer.from(fredRes.bytes).toString('utf-8'))

    // 1. BVP EMCLOUD Live + 9 Immutable Wayback id_ Captures
    const bvpConstituentByOrgYear = new Map<
      string,
      { readonly c: BvpConstituent; readonly sourceId: string; readonly captureDate: string }
    >()
    for (const cap of BVP_EMCLOUD_CAPTURES) {
      const res = await ctx.http.fetch({
        providerId: 'bvp-cloud-index',
        url: cap.url,
        slug: cap.slug,
        extension: 'html',
        headers: webHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      })
      const parsed = parseBvpCompaniesNextData(res.text())
      sources.push({
        source_id: cap.sourceId,
        source_kind: 'dataset',
        title: cap.title,
        authors_or_org: 'Bessemer Venture Partners / S&P Capital IQ (BVP EMCLOUD)',
        published_at: cap.periodEndDate,
        captured_at: res.fetchedAt,
        canonical_url: cap.url,
        wayback_url: cap.waybackUrl,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      panelRows.push({
        snapshot_id: sanitizeSlug(`saas-bench-bvp-emcloud-${cap.period}`, 96),
        org_id: null,
        ticker_or_cohort: 'BVP-EMCLOUD',
        period: cap.period,
        period_kind: 'benchmark_cohort',
        filing_type: 'earnings_or_benchmark',
        period_end_date: cap.periodEndDate,
        era_class: cap.eraClass,
        segment: 'b2b_web_saas',
        revenue_usd_m: null,
        yoy_growth_pct: parsed.medianRevenueGrowthRate,
        gross_margin_pct: parsed.medianGrossMargin,
        operating_margin_pct: null,
        fcf_margin_pct: parsed.medianLtmFcfMargin,
        rd_pct_revenue: parsed.medianRdPctRevenue,
        sbc_pct_revenue: null,
        net_dollar_retention_pct: null,
        ndr_disclosure_status: null,
        rule_of_40_pct: parsed.medianEfficiency,
        sm_pct_revenue: parsed.medianSmPctRevenue,
        cac_payback_months: null,
        cac_payback_method: null,
        ev_ntm_revenue_multiple: parsed.medianEvForwardRevenue,
        ev_multiple_basis: 'bvp_consensus_ntm',
        pricing_model_type: 'hybrid_seat_usage',
        ai_pricing_shift_notes: `BVP EMCLOUD cohort median (n=${parsed.count}, mean EV/NTM=${parsed.meanEvForwardRevenue ?? 'n/a'}x, median EV/Ann=${parsed.medianEvAnnualizedRevenue ?? 'n/a'}x, median Rule-of-X=${parsed.medianRuleOfX ?? 'n/a'}%).`,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: cap.sourceId
      })
      ctx.prisma.recordIdentified(1)
      ctx.prisma.recordScreened(1)
      ctx.prisma.recordIncluded(1)

      const yr = cap.period.slice(0, 4)
      for (const c of parsed.constituents) {
        const orgId = BVP_SYMBOL_MAP_TO_ORG.get(c.symbol)
        if (!orgId) continue
        const key = `${orgId}|${yr}`
        // Prefer latest capture in a given calendar year (e.g., 2021-12 over 2021-03, 2026-12 over 2026-05)
        const prev = bvpConstituentByOrgYear.get(key)
        if (!prev || cap.periodEndDate >= prev.captureDate) {
          bvpConstituentByOrgYear.set(key, { c, sourceId: cap.sourceId, captureDate: cap.periodEndDate })
        }
      }
    }

    // 2. Five BVP Atlas essays (metadata sources anchored in Finding #112)
    for (const essay of BVP_ATLAS_ESSAYS) {
      const res = await ctx.http.fetch({
        providerId: 'bvp-cloud-index',
        url: essay.url,
        slug: essay.slug,
        extension: 'html',
        headers: webHeaders,
        signal: ctx.signal
      })
      sources.push({
        source_id: essay.sourceId,
        source_kind: 'lab_blog',
        title: essay.title,
        authors_or_org: 'Bessemer Venture Partners',
        published_at: essay.publishedAt,
        captured_at: res.fetchedAt,
        canonical_url: essay.url,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
    }

    // 3. Private SaaS Survey Primaries (KeyBanc x Sapphire Ventures + Benchmarkit; zero WAF-403 www.key.com)
    for (const s of PRIVATE_SAAS_SURVEY_SOURCES) {
      const res = await ctx.http.fetch({
        providerId: 'saas-benchmarks-web',
        url: s.url,
        slug: s.slug,
        extension: 'html',
        headers: webHeaders,
        signal: ctx.signal
      })
      const html = res.text()
      sources.push({
        source_id: s.sourceId,
        source_kind: s.surveyKind === 'sapphire_blog_2026' ? 'lab_blog' : 'policy_doc',
        title: s.title,
        authors_or_org: s.authorsOrOrg,
        published_at: s.publishedAt,
        captured_at: res.fetchedAt,
        canonical_url: s.url,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      if (s.surveyKind === 'keybanc_14') {
        const m = parseKeybancSapphireSurvey(html, 2023)
        panelRows.push({
          snapshot_id: 'saas-bench-keybanc-sapphire-2023',
          org_id: null,
          ticker_or_cohort: 'KEYBANC-SAPPHIRE-PRIVATE-SAAS',
          period: '2023',
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: '2023-12-12',
          era_class: 'ai_era',
          segment: 'b2b_web_saas',
          revenue_usd_m: null,
          yoy_growth_pct: m.arrGrowthPct ?? 26,
          gross_margin_pct: null,
          operating_margin_pct: null,
          fcf_margin_pct: null,
          rd_pct_revenue: null,
          sbc_pct_revenue: null,
          net_dollar_retention_pct: m.nrrPct ?? 104,
          ndr_disclosure_status: 'cohort_survey_median',
          rule_of_40_pct: null,
          sm_pct_revenue: null,
          cac_payback_months: m.cacPaybackMonths ?? 23,
          cac_payback_method: 'survey_new_arr_median',
          ev_ntm_revenue_multiple: m.publicEvNtmMultiple ?? 6,
          ev_multiple_basis: 'cohort_survey_median',
          pricing_model_type: 'per_seat',
          ai_pricing_shift_notes:
            '14th Annual KeyBanc x Sapphire survey (>100 private SaaS cos, median 2022 ARR $25.5M): ARR growth fell 35%->26%, NRR 108%->104%, 2022 median New-ARR CAC payback ~23 mo, 15% passed Rule of 40, public comp ~6x NTM.',
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          source_id: s.sourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      } else if (s.surveyKind === 'keybanc_15') {
        const m = parseKeybancSapphireSurvey(html, 2024)
        panelRows.push({
          snapshot_id: 'saas-bench-keybanc-sapphire-2024',
          org_id: null,
          ticker_or_cohort: 'KEYBANC-SAPPHIRE-PRIVATE-SAAS',
          period: '2024',
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: '2024-10-29',
          era_class: 'ai_era',
          segment: 'b2b_web_saas',
          revenue_usd_m: null,
          yoy_growth_pct: m.arrGrowthPct ?? 19,
          gross_margin_pct: null,
          operating_margin_pct: null,
          fcf_margin_pct: null,
          rd_pct_revenue: null,
          sbc_pct_revenue: null,
          net_dollar_retention_pct: m.nrrPct ?? 101,
          ndr_disclosure_status: 'cohort_survey_median',
          rule_of_40_pct: null,
          sm_pct_revenue: null,
          cac_payback_months: null,
          cac_payback_method: null,
          ev_ntm_revenue_multiple: m.publicEvNtmMultiple ?? 5.5,
          ev_multiple_basis: 'cohort_survey_median',
          pricing_model_type: 'hybrid_seat_usage',
          ai_pricing_shift_notes:
            '15th Annual KeyBanc x Sapphire survey (>100 private SaaS cos, median 2023 ARR ~$26M): ARR growth ~19% (vs ~11% public median), GRR ~90%, NRR ~101%, public multiples ~5-6x NTM revenue.',
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          source_id: s.sourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      } else if (s.surveyKind === 'keybanc_16') {
        const m = parseKeybancSapphireSurvey(html, 2025)
        panelRows.push({
          snapshot_id: 'saas-bench-keybanc-sapphire-2025',
          org_id: null,
          ticker_or_cohort: 'KEYBANC-SAPPHIRE-PRIVATE-SAAS',
          period: '2025',
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: '2025-11-18',
          era_class: 'ai_era',
          segment: 'b2b_web_saas',
          revenue_usd_m: null,
          yoy_growth_pct: m.arrGrowthPct ?? 20,
          gross_margin_pct: null,
          operating_margin_pct: null,
          fcf_margin_pct: null,
          rd_pct_revenue: null,
          sbc_pct_revenue: null,
          net_dollar_retention_pct: null,
          ndr_disclosure_status: 'qualitative_or_threshold',
          rule_of_40_pct: null,
          sm_pct_revenue: null,
          cac_payback_months: null,
          cac_payback_method: null,
          ev_ntm_revenue_multiple: null,
          ev_multiple_basis: null,
          pricing_model_type: 'hybrid_seat_usage',
          ai_pricing_shift_notes:
            '16th Annual KeyBanc x Sapphire survey: projected ARR growth rebounded 15% (2024)->20% (2025); GRR approaching 90% after 86% trough in 2023; net retention stayed qualitatively above 100% (exact point value omitted -> null).',
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          source_id: s.sourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      } else if (s.surveyKind === 'benchmarkit_2024') {
        const m = parseBenchmarkitMetrics(html, 2024)
        panelRows.push({
          snapshot_id: 'saas-bench-benchmarkit-2024',
          org_id: null,
          ticker_or_cohort: 'BENCHMARKIT-PRIVATE-SAAS',
          period: '2024',
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: '2024-03-01',
          era_class: 'ai_era',
          segment: 'b2b_web_saas',
          revenue_usd_m: null,
          yoy_growth_pct: m.medianGrowthPct ?? 27,
          gross_margin_pct: null,
          operating_margin_pct: null,
          fcf_margin_pct: null,
          rd_pct_revenue: null,
          sbc_pct_revenue: null,
          net_dollar_retention_pct: null,
          ndr_disclosure_status: 'qualitative_or_threshold',
          rule_of_40_pct: null,
          sm_pct_revenue: null,
          cac_payback_months: null,
          cac_payback_method: null,
          ev_ntm_revenue_multiple: null,
          ev_multiple_basis: null,
          pricing_model_type: 'per_seat',
          ai_pricing_shift_notes:
            'Benchmarkit 2024 B2B SaaS report (FY2023 actuals): median growth 27% (top quartile 60%); private NRR declined ~120% (2022) to ~110% (2023) qualitatively; New CAC ratio rose sharply above $50K ACV.',
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          source_id: s.sourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      } else if (s.surveyKind === 'benchmarkit_2025') {
        const m = parseBenchmarkitMetrics(html, 2025)
        panelRows.push({
          snapshot_id: 'saas-bench-benchmarkit-2025',
          org_id: null,
          ticker_or_cohort: 'BENCHMARKIT-PRIVATE-SAAS',
          period: '2025',
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: '2025-03-01',
          era_class: 'ai_era',
          segment: 'b2b_web_saas',
          revenue_usd_m: null,
          yoy_growth_pct: m.medianGrowthPct ?? 26,
          gross_margin_pct: m.medianGrossMarginPct ?? 77,
          operating_margin_pct: null,
          fcf_margin_pct: null,
          rd_pct_revenue: m.medianRdPct ?? 34,
          sbc_pct_revenue: null,
          net_dollar_retention_pct: m.medianNrrPct ?? 101,
          ndr_disclosure_status: 'cohort_survey_median',
          rule_of_40_pct: null,
          sm_pct_revenue: null,
          cac_payback_months: null,
          cac_payback_method: null,
          ev_ntm_revenue_multiple: null,
          ev_multiple_basis: null,
          pricing_model_type: 'hybrid_seat_usage',
          ai_pricing_shift_notes: `Benchmarkit 2025 B2B SaaS report (FY2024 actuals): median growth ${m.medianGrowthPct ?? 26}%, NRR ${m.medianNrrPct ?? 101}%, gross margin ${m.medianGrossMarginPct ?? 77}%, R&D ${m.medianRdPct ?? 34}%, New CAC ratio +${m.newCacRatioIncreasePct ?? 14}% YoY ($2.00 per $1 New ARR; 4th quartile $2.82), CAC payback +${m.cacPaybackIncreasePct ?? 12.5}% since 2022 (raw month chart image not parsed -> null).`,
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          source_id: s.sourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      }
    }

    // 4. Five verified peer-reviewed OpenAlex CC0-1.0 SaaS economics papers
    for (const oa of OPENALEX_SAAS_PAPERS) {
      const res = await ctx.http.fetch({
        providerId: 'openalex',
        url: oa.url,
        slug: oa.slug,
        extension: 'json',
        headers: { 'User-Agent': 'ai-research/0.1 (mailto:research@ai-research.example)' },
        signal: ctx.signal
      })
      const json = res.json<{ publication_date?: string; cited_by_count?: number }>()
      const pubDate = json.publication_date ?? oa.publishedAt
      const cites = typeof json.cited_by_count === 'number' ? json.cited_by_count : null
      const ageYrs = Math.max(1, (Date.parse('2026-12-30') - Date.parse(pubDate)) / (365.25 * 86_400_000))
      sources.push({
        source_id: oa.sourceId,
        source_kind: 'paper',
        title: oa.title,
        authors_or_org: oa.authorsOrOrg,
        published_at: pubDate,
        captured_at: res.fetchedAt,
        canonical_url: oa.url,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: cites,
        citation_velocity_per_yr: cites !== null ? round2(cites / ageYrs) : null
      })
    }

    // 5. Documented AI Pricing-Pivot Cases & Seat-Defense Controls (13 rows)
    for (const spec of PRICING_PIVOT_SPECS) {
      const res = await ctx.http.fetch({
        providerId: 'saas-benchmarks-web',
        url: spec.url,
        slug: spec.slug,
        extension: 'html',
        headers: webHeaders,
        timeoutMs: 35_000,
        signal: ctx.signal
      })
      const meta = extractPricingPivotMetadata(res.text(), spec.expectedPattern, spec.url)
      sources.push({
        source_id: spec.sourceId,
        source_kind: 'policy_doc',
        title: spec.title,
        authors_or_org: spec.authorsOrOrg,
        published_at: spec.publishedAt,
        captured_at: res.fetchedAt,
        canonical_url: spec.url,
        wayback_url: null,
        license_spdx: spec.licenseSpdx,
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      panelRows.push({
        snapshot_id: spec.snapshotId,
        org_id: spec.orgId,
        ticker_or_cohort: spec.tickerOrCohort,
        period: spec.period,
        period_kind: 'benchmark_cohort',
        filing_type: 'earnings_or_benchmark',
        period_end_date: spec.periodEndDate,
        era_class: spec.eraClass,
        segment: spec.segment,
        revenue_usd_m: null,
        yoy_growth_pct: null,
        gross_margin_pct: null,
        operating_margin_pct: null,
        fcf_margin_pct: null,
        rd_pct_revenue: null,
        sbc_pct_revenue: null,
        net_dollar_retention_pct: null,
        ndr_disclosure_status: null,
        rule_of_40_pct: null,
        sm_pct_revenue: null,
        cac_payback_months: null,
        cac_payback_method: null,
        ev_ntm_revenue_multiple: null,
        ev_multiple_basis: null,
        pricing_model_type: spec.pricingModelType,
        ai_pricing_shift_notes: `${spec.notes} [Verified HTTP-200 token=${meta.matchedToken ?? 'present'}, textLen=${meta.textLength}]`,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: spec.sourceId
      })
      ctx.prisma.recordIdentified(1)
      ctx.prisma.recordScreened(1)
      ctx.prisma.recordIncluded(1)
    }

    // 6. Yahoo Finance v8 Monthly Chart Controls (3 ETFs + 35 Active Panel Issuers incl. ZI -> GTM)
    const yahooBarsByOrg = new Map<string, YahooMonthlyBar[]>()
    for (const etf of SAAS_ETF_TICKERS) {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${etf.ticker}?period1=${SAAS_YAHOO_PERIOD1}&period2=${SAAS_YAHOO_PERIOD2}&interval=1mo`
      const res = await ctx.http.fetch({
        providerId: 'yahoo-finance-saas',
        url,
        slug: `p1102-yahoo-etf-${etf.ticker.toLowerCase()}`,
        extension: 'json',
        headers: webHeaders,
        signal: ctx.signal
      })
      const bars = parseYahooMonthlyCloses(res.json())
      sources.push({
        source_id: etf.sourceId,
        source_kind: 'dataset',
        title: etf.title,
        authors_or_org: 'Yahoo Finance (v8/finance/chart)',
        published_at: bars[bars.length - 1] ? `${bars[bars.length - 1]?.ym}-01` : '2026-12-01',
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
    }

    const yahooSourceByOrg = new Map<string, string>()
    for (const company of SAAS_EDGAR_COMPANIES) {
      if (company.isExitedControl) continue
      const ySymbol = YAHOO_SYMBOL_OVERRIDES[company.orgId] ?? company.ticker
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ySymbol}?period1=${SAAS_YAHOO_PERIOD1}&period2=${SAAS_YAHOO_PERIOD2}&interval=1mo`
      const res = await ctx.http.fetch({
        providerId: 'yahoo-finance-saas',
        url,
        slug: `p1102-yahoo-${company.orgId}`,
        extension: 'json',
        headers: webHeaders,
        signal: ctx.signal
      })
      const bars = parseYahooMonthlyCloses(res.json())
      yahooBarsByOrg.set(company.orgId, bars)
      const sid = sanitizeSlug(`src-p1102-yahoo-${company.orgId}`, 96)
      yahooSourceByOrg.set(company.orgId, sid)
      sources.push({
        source_id: sid,
        source_kind: 'dataset',
        title: `Yahoo Finance v8 Monthly Chart — ${company.name} (${ySymbol}, 2019-2026)`,
        authors_or_org: 'Yahoo Finance (v8/finance/chart)',
        published_at: bars[bars.length - 1] ? `${bars[bars.length - 1]?.ym}-01` : '2026-12-01',
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
    }

    // 7. Sequential SEC EDGAR 10-K HTML NDR Extraction (non-colliding URLs only; zero Range headers)
    // Stores verified `(orgId|YYYY) -> { valuePct, disclosureStatus, sourceId, snippet }`
    const ndrByOrgYear = new Map<
      string,
      {
        readonly valuePct: number | null
        readonly disclosureStatus: SaasNdrDisclosureStatus
        readonly sourceId: string
        readonly snippet: string | null
      }
    >()
    const latestNdrSourceByOrg = new Map<string, string>()

    for (const rule of SEC_NDR_ISSUER_RULES) {
      const company = SAAS_EDGAR_COMPANIES.find((c) => c.orgId === rule.orgId)
      if (!company) continue
      const subUrl = `https://data.sec.gov/submissions/CIK${company.cik}.json`
      const subRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: subUrl,
        slug: `p1102-sub-${company.orgId}`,
        extension: 'json',
        headers: secHeaders,
        signal: ctx.signal
      })
      const filings = extractNonDup10kFilings(subRes.json(), company.cik, existingUrls)
      // Fetch up to 4 non-colliding filings for exact-disclosing issuers (spanning pre_ai + ai_era)
      // and latest 1 filing for qualitative/retired audit controls.
      const limit = rule.mode === 'exact_10k' ? (rule.orgId === 'figma' ? 1 : 4) : 1
      const picked = filings.slice(0, limit)
      for (const f of picked) {
        const yr = f.reportDate.slice(0, 4)
        const srcId = sanitizeSlug(`src-p1102-sec-10k-${company.orgId}-${yr}`, 96)
        const htmlRes = await ctx.http.fetch({
          providerId: 'sec-edgar-xbrl',
          url: f.url,
          slug: `p1102-10k-${company.orgId}-${yr}`,
          extension: 'html',
          headers: secHeaders,
          timeoutMs: 60_000,
          signal: ctx.signal
        })
        const extracted = parseSec10kNdrDisclosures(htmlRes.text(), rule)
        sources.push({
          source_id: srcId,
          source_kind: 'sec_filing',
          title: `SEC EDGAR Form 10-K — ${company.name} (${company.ticker}, FY period ended ${f.reportDate})`,
          authors_or_org: 'U.S. Securities and Exchange Commission',
          published_at: f.filingDate,
          captured_at: htmlRes.fetchedAt,
          canonical_url: f.url,
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: htmlRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
        if (!latestNdrSourceByOrg.has(company.orgId)) latestNdrSourceByOrg.set(company.orgId, srcId)

        if (rule.orgId === 'figma' && extracted.seriesPct && extracted.seriesPct.length === 3) {
          // Figma FY2025 10-K table reports FY2023, FY2024, FY2025 (left to right)
          const figYears = ['2023', '2024', '2025']
          for (let idx = 0; idx < 3; idx += 1) {
            const fy = figYears[idx]
            const val = extracted.seriesPct[idx]
            if (fy && val !== undefined) {
              ndrByOrgYear.set(`${company.orgId}|${fy}`, {
                valuePct: val,
                disclosureStatus: 'exact_disclosed',
                sourceId: srcId,
                snippet: extracted.snippet
              })
            }
          }
        } else {
          ndrByOrgYear.set(`${company.orgId}|${yr}`, {
            valuePct: extracted.valuePct,
            disclosureStatus: extracted.disclosureStatus,
            sourceId: srcId,
            snippet: extracted.snippet
          })
        }
      }
    }

    // 8. Per-Issuer Annual Benchmark Overlays (2019-2026) — strict period_kind='benchmark_cohort'
    for (const company of SAAS_EDGAR_COMPANIES) {
      const cf = loadCachedCompanyFacts(ctx.rootDir, company.orgId)
      const bars = yahooBarsByOrg.get(company.orgId) ?? []
      const ndrRule = NDR_RULE_BY_ORG.get(company.orgId)
      const companySecYears = secAnnualRows
        .filter((r) => r.org_id === company.orgId)
        .sort((a, b) => a.period.localeCompare(b.period))

      for (const secRow of companySecYears) {
        const yr = secRow.period
        const yrNum = Number(yr)
        const nextRow = secByOrgYear.get(`${company.orgId}|${String(yrNum + 1)}`)
        const ndrHit = ndrByOrgYear.get(`${company.orgId}|${yr}`)
        const bvpHit = bvpConstituentByOrgYear.get(`${company.orgId}|${yr}`)

        // Method-tagged CAC payback (public GAAP implied GM-adjusted blended payback)
        const cacMonths = computeGaapImpliedCacPaybackMonths(
          secRow.sm_pct_revenue,
          secRow.yoy_growth_pct,
          secRow.gross_margin_pct
        )
        const cacMethod: SaasCacPaybackMethod | null = cacMonths !== null ? 'gaap_implied_gm_adjusted' : null

        // Two-layer valuation multiple: BVP consensus NTM first, else Yahoo v8 + cached SEC companyfacts
        let evMult: number | null = null
        let evBasis: SaasEvMultipleBasis | null = null
        let chosenSourceId: string | null = null

        if (bvpHit && bvpHit.c.evForwardRevenue !== null) {
          evMult = bvpHit.c.evForwardRevenue
          evBasis = 'bvp_consensus_ntm'
          chosenSourceId = bvpHit.sourceId
        } else if (!company.isExitedControl && cf) {
          const price = pickClosestYearEndPrice(bars, secRow.period_end_date)
          const eurPerUsd = eurPerUsdByYear[yr] ?? null
          const bs = extractBalanceSheetForEv(cf, company, secRow.period_end_date, eurPerUsd)
          const evUsdM = computeYahooSecEnterpriseValue(price, bs.shares, bs.totalDebtUsdM, bs.cashAndStiUsdM)
          if (evUsdM !== null) {
            if (yrNum <= 2025 && nextRow && nextRow.revenue_usd_m !== null && nextRow.revenue_usd_m > 0) {
              const m = evUsdM / nextRow.revenue_usd_m
              if (m > 0 && m < 250) {
                evMult = round2(m)
                evBasis = 'realized_forward_ntm'
                chosenSourceId = yahooSourceByOrg.get(company.orgId) ?? null
              }
            } else if (yrNum === 2026 && secRow.revenue_usd_m !== null && secRow.revenue_usd_m > 0) {
              const m = evUsdM / secRow.revenue_usd_m
              if (m > 0 && m < 250) {
                evMult = round2(m)
                evBasis = 'trailing_ltm'
                chosenSourceId = yahooSourceByOrg.get(company.orgId) ?? null
              }
            }
          }
        }

        // NDR disclosure discipline: exact only when verified from 10-K HTML; else honest null + status
        const ndrVal = ndrHit?.valuePct ?? null
        const ndrStatus: SaasNdrDisclosureStatus | null = ndrHit
          ? ndrHit.disclosureStatus
          : ndrRule
            ? ndrRule.mode === 'exact_10k'
              ? null
              : ndrRule.mode
            : 'never_disclosed'

        // Bind row to primary src-p1102-* source (prioritize exact NDR filing, else BVP capture, else Yahoo chart)
        const primarySourceId =
          ndrHit?.valuePct !== null && ndrHit?.sourceId
            ? ndrHit.sourceId
            : (chosenSourceId ??
              ndrHit?.sourceId ??
              latestNdrSourceByOrg.get(company.orgId) ??
              yahooSourceByOrg.get(company.orgId) ??
              null)

        if (!primarySourceId) continue
        // Skip rows with zero new benchmark signals beyond P11.01
        if (evMult === null && cacMonths === null && ndrVal === null && !ndrHit) continue

        const ruleOfXNote =
          secRow.yoy_growth_pct !== null && secRow.fcf_margin_pct !== null
            ? `RuleOfX=${round2(2 * secRow.yoy_growth_pct + secRow.fcf_margin_pct)}%`
            : 'RuleOfX=n/a'
        const evRatioNote =
          evMult !== null && secRow.rule_of_40_pct !== null && secRow.rule_of_40_pct > 0
            ? `EV/R40=${round4(evMult / secRow.rule_of_40_pct)}`
            : 'EV/R40=n/a'

        panelRows.push({
          snapshot_id: sanitizeSlug(`saas-bench-issuer-${company.orgId}-${yr}`, 96),
          org_id: company.orgId,
          ticker_or_cohort: YAHOO_SYMBOL_OVERRIDES[company.orgId] ?? company.ticker,
          period: yr,
          period_kind: 'benchmark_cohort',
          filing_type: 'earnings_or_benchmark',
          period_end_date: secRow.period_end_date,
          era_class: secRow.era_class,
          segment: secRow.segment,
          revenue_usd_m: secRow.revenue_usd_m,
          yoy_growth_pct: secRow.yoy_growth_pct,
          gross_margin_pct: secRow.gross_margin_pct,
          operating_margin_pct: secRow.operating_margin_pct,
          fcf_margin_pct: secRow.fcf_margin_pct,
          rd_pct_revenue: secRow.rd_pct_revenue,
          sbc_pct_revenue: secRow.sbc_pct_revenue,
          net_dollar_retention_pct: ndrVal,
          ndr_disclosure_status: ndrStatus,
          rule_of_40_pct: secRow.rule_of_40_pct,
          sm_pct_revenue: secRow.sm_pct_revenue,
          cac_payback_months: cacMonths,
          cac_payback_method: cacMethod,
          ev_ntm_revenue_multiple: evMult,
          ev_multiple_basis: evBasis,
          pricing_model_type: secRow.pricing_model_type,
          ai_pricing_shift_notes: `Overlay FY${yr} (${evBasis ?? 'no_ev'} | ${cacMethod ?? 'no_cac'} | ndr=${ndrStatus ?? 'unassessed'} | ${ruleOfXNote} | ${evRatioNote})${ndrHit?.snippet ? ` — 10-K: "${ndrHit.snippet.slice(0, 110)}"` : ''}`,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          source_id: primarySourceId
        })
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        ctx.prisma.recordIncluded(1)
      }
    }

    // Deduplicate sources deterministically and ensure 0 collisions with P1-P11.01
    const srcById = new Map<string, PrimarySource>()
    const seenUrls = new Set<string>(existingUrls)
    for (const s of sources) {
      if (srcById.has(s.source_id)) continue
      if (seenUrls.has(s.canonical_url)) {
        throw new Error(`P11.02 duplicate canonical_url guard tripped: ${s.canonical_url} (${s.source_id})`)
      }
      seenUrls.add(s.canonical_url)
      srcById.set(s.source_id, s)
    }

    const sortedSources = [...srcById.values()].sort((a, b) => a.source_id.localeCompare(b.source_id))
    const sortedPanel = [...panelRows].sort(
      (a, b) =>
        (a.org_id ?? '').localeCompare(b.org_id ?? '') ||
        a.ticker_or_cohort.localeCompare(b.ticker_or_cohort) ||
        a.period.localeCompare(b.period)
    )

    const exactNdrCount = sortedPanel.filter(
      (r) => r.ndr_disclosure_status === 'exact_disclosed' && r.net_dollar_retention_pct !== null
    ).length
    const exactNdrOrgs = new Set(
      sortedPanel
        .filter((r) => r.ndr_disclosure_status === 'exact_disclosed' && r.net_dollar_retention_pct !== null)
        .map((r) => r.org_id)
    ).size
    const pivotCount = sortedPanel.filter((r) => r.snapshot_id.startsWith('saas-bench-pivot-')).length

    return {
      databasesQueried: ['bvp-cloud-index', 'sec-edgar-xbrl', 'yahoo-finance-saas', 'saas-benchmarks-web', 'openalex'],
      searchQueryExact: `BVP EMCLOUD (10 live+Wayback) + Yahoo v8 (35 active + 3 ETF) + SEC 10-K NDR HTML + KeyBanc/Sapphire/Benchmarkit + Pricing Pivots (${pivotCount}) + OpenAlex CC0 (5) | exactNdr=${exactNdrCount} (${exactNdrOrgs} orgs), rows=${sortedPanel.length}, sources=${sortedSources.length}`,
      tables: {
        sources: sortedSources,
        saas_market_panel: sortedPanel
      }
    }
  }
})

export const saasBenchmarksPivotsAdapter: SyncAdapter = createSaasBenchmarksPivotsAdapter()
