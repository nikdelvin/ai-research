import type {
  PrimarySource,
  SaasMarketPanel,
  SaasPanelFilingType,
  SaasPricingModelType,
  SoftwareEraClass,
  SoftwareSegment
} from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import {
  buildSecHeaders,
  type CompanyFactsPayload,
  decumulateYtdFlow,
  durationDays,
  parseFredExuseuAnnualRates,
  SEC_EDGAR_DATA_BASE,
  type XbrlFact
} from './sec-edgar.ts'

export const FRED_EXUSEU_2018_2026_URL =
  'https://fred.stlouisfed.org/graph/fredgraph.csv?id=EXUSEU&cosd=2018-01-01&coed=2026-12-31'

export interface SaasCompanyConfig {
  readonly orgId: string
  readonly name: string
  readonly ticker: string
  readonly cik: string
  readonly stratum:
    | 'core_enterprise_sor'
    | 'cloud_infra_security'
    | 'workflow_collab_edtech'
    | 'desktop_cad_game_eda'
    | 'exited_control'
  readonly segment: SoftwareSegment
  readonly pricingModelType: SaasPricingModelType
  readonly primaryCurrency: 'USD' | 'EUR'
  readonly quarterlyEnabled: boolean
  readonly isExitedControl: boolean
  readonly exitSummary: string | null
  readonly aiPricingShiftNotes: string
}

export const SAAS_EDGAR_COMPANIES: readonly SaasCompanyConfig[] = [
  // Stratum 1 — Core Enterprise Systems-of-Record & Platform (9)
  {
    orgId: 'salesforce',
    name: 'Salesforce, Inc.',
    ticker: 'CRM',
    cik: '0001108524',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Seat-anchored enterprise CRM expanding hybrid consumption tiers via Data Cloud and Agentforce conversation/action pricing.'
  },
  {
    orgId: 'servicenow',
    name: 'ServiceNow, Inc.',
    ticker: 'NOW',
    cik: '0001373715',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Core IT/workflow seat subscriptions layered with Pro Plus uplifts and consumption-metered Now Assist agent actions.'
  },
  {
    orgId: 'workday',
    name: 'Workday, Inc.',
    ticker: 'WDAY',
    cik: '0001327811',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Enterprise HCM and financials per-employee seat contracts; companyfacts omits consolidated GrossProfit/COGS so gross_margin_pct remains null.'
  },
  {
    orgId: 'intuit',
    name: 'Intuit Inc.',
    ticker: 'INTU',
    cik: '0000896878',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Tax, QuickBooks Online, Mailchimp, and Credit Karma mix combining subscriptions with transaction/service fees; companyfacts omits consolidated GrossProfit.'
  },
  {
    orgId: 'sap',
    name: 'SAP SE',
    ticker: 'SAP',
    cik: '0001000184',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'EUR',
    quarterlyEnabled: false,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'IFRS 20-F EUR ERP moat control transitioning on-premise maintenance to RISE/GROW cloud suites with Joule AI Business Suite credits; ratios computed in native EUR.'
  },
  {
    orgId: 'hubspot',
    name: 'HubSpot, Inc.',
    ticker: 'HUBS',
    cik: '0001404655',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'CRM platform moved to seat-based pricing in 2024 paired with marketing-contact tiers and Breeze AI usage credits.'
  },
  {
    orgId: 'atlassian',
    name: 'Atlassian Corporation',
    ticker: 'TEAM',
    cik: '0001650372',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Developer/team seat subscriptions completing Server EOL to Cloud/Data Center; XBRL stitched seamlessly from ifrs-full (2019-2020) to us-gaap (2021-2026).'
  },
  {
    orgId: 'veeva',
    name: 'Veeva Systems Inc.',
    ticker: 'VEEV',
    cik: '0001393052',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Regulated life-sciences Vault CRM and R&D compliance subscription moat with Vault-native migration off Salesforce.'
  },
  {
    orgId: 'palantir',
    name: 'Palantir Technologies Inc.',
    ticker: 'PLTR',
    cik: '0001321655',
    stratum: 'core_enterprise_sor',
    segment: 'b2b_web_saas',
    pricingModelType: 'outcome_based',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'AI-platform beneficiary control priced via enterprise/sovereign AIP and Foundry deployment contracts rather than standardized per-seat lists.'
  },

  // Stratum 2 — Cloud Infra, Consumption, Observability & Security (10)
  {
    orgId: 'snowflake',
    name: 'Snowflake Inc.',
    ticker: 'SNOW',
    cik: '0001640147',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Pure compute/storage consumption pricing extended to Cortex AI inference tokens and Iceberg/data-engineering workloads.'
  },
  {
    orgId: 'datadog',
    name: 'Datadog, Inc.',
    ticker: 'DDOG',
    cik: '0001561550',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Usage-metered infrastructure/APM/log observability expanding into LLM observability and AI-agent telemetry volume.'
  },
  {
    orgId: 'cloudflare',
    name: 'Cloudflare, Inc.',
    ticker: 'NET',
    cik: '0001477333',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Edge security/network subscriptions combined with Workers, R2, and Workers AI serverless inference usage.'
  },
  {
    orgId: 'mongodb',
    name: 'MongoDB, Inc.',
    ticker: 'MDB',
    cik: '0001441816',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Atlas cloud database consumption model paired with Enterprise Advanced term licenses and Vector Search/Voyage AI integration.'
  },
  {
    orgId: 'twilio',
    name: 'Twilio Inc.',
    ticker: 'TWLO',
    cik: '0001447669',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Usage-priced messaging/voice communications APIs paired with Segment CDP subscriptions and lower telecom-pass-through gross margins.'
  },
  {
    orgId: 'elastic-nv',
    name: 'Elastic N.V.',
    ticker: 'ESTC',
    cik: '0001707753',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Search, observability, and security platform combining Elastic Cloud consumption pricing with self-managed term subscriptions.'
  },
  {
    orgId: 'okta',
    name: 'Okta, Inc.',
    ticker: 'OKTA',
    cik: '0001660134',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Workforce identity per-user seat subscriptions and Customer Identity MAU tiers expanding into non-human/agent identity security.'
  },
  {
    orgId: 'crowdstrike',
    name: 'CrowdStrike Holdings, Inc.',
    ticker: 'CRWD',
    cik: '0001535527',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Endpoint/cloud security module subscriptions supplemented by Falcon Flex committed-pool licensing; revenue reported under IncludingAssessedTax tag.'
  },
  {
    orgId: 'zscaler',
    name: 'Zscaler, Inc.',
    ticker: 'ZS',
    cik: '0001713683',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Per-user Zero Trust Exchange security subscriptions adding workload and AI data-protection bundle tiers.'
  },
  {
    orgId: 'confluent',
    name: 'Confluent, Inc.',
    ticker: 'CFLT',
    cik: '0001699838',
    stratum: 'cloud_infra_security',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: false,
    isExitedControl: true,
    exitSummary: 'Acquired by IBM on March 17, 2026 (SEC Form 8-K, 25-NSE, and 15-12G deregistration).',
    aiPricingShiftNotes:
      'Managed Kafka data-streaming consumption platform; acquired by IBM on March 17, 2026 (Form 8-K, 25-NSE, 15-12G) so standalone 2026 10-Qs cease.'
  },

  // Stratum 3 — Per-Seat Workflow, Collaboration, Commerce, DevOps & EdTech (13)
  {
    orgId: 'shopify',
    name: 'Shopify Inc.',
    ticker: 'SHOP',
    cik: '0001594805',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Merchant SaaS plans combined with GMV-linked payments/logistics merchant solutions; XBRL revenue tag switched Excluding->Revenues in 2024.'
  },
  {
    orgId: 'zoom-video',
    name: 'Zoom Communications, Inc.',
    ticker: 'ZM',
    cik: '0001585521',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Host/seat video and Phone/Contact Center subscriptions bundling AI Companion at zero extra seat fee to defend retention.'
  },
  {
    orgId: 'docusign',
    name: 'DocuSign, Inc.',
    ticker: 'DOCU',
    cik: '0001261333',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Seat and envelope-volume e-signature subscriptions pivoting into Intelligent Agreement Management (IAM) workflow tiers.'
  },
  {
    orgId: 'asana',
    name: 'Asana, Inc.',
    ticker: 'ASAN',
    cik: '0001477720',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Collaborative work-management seat exposure testing AI Studio credit add-ons amid decelerating enterprise seat expansion.'
  },
  {
    orgId: 'gitlab',
    name: 'GitLab Inc.',
    ticker: 'GTLB',
    cik: '0001653482',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'DevSecOps per-seat tiers layered with CI/CD compute minutes and Duo AI coding/workflow add-on subscriptions.'
  },
  {
    orgId: 'duolingo',
    name: 'Duolingo, Inc.',
    ticker: 'DUOL',
    cik: '0001562088',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Consumer recurring subscription AI beneficiary layering higher-ARPU generative-AI Duolingo Max video-call/roleplay tiers.'
  },
  {
    orgId: 'chegg',
    name: 'Chegg, Inc.',
    ticker: 'CHGG',
    cik: '0001364954',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Direct GenAI substitution case study facing homework-Q&A subscriber contraction; XBRL revenue tag switched Including->Excluding in 2020.'
  },
  {
    orgId: 'dropbox',
    name: 'Dropbox, Inc.',
    ticker: 'DBX',
    cik: '0001467623',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Mature file-sync seat franchise adding Dash AI universal search while harvesting high FCF margins amid flat revenue growth.'
  },
  {
    orgId: 'box-inc',
    name: 'Box, Inc.',
    ticker: 'BOX',
    cik: '0001372612',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Enterprise content-management seat subscriptions introducing Enterprise Advanced tiers with bundled Box AI metadata extraction.'
  },
  {
    orgId: 'freshworks',
    name: 'Freshworks Inc.',
    ticker: 'FRSH',
    cik: '0001544522',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'SMB/mid-market customer-support and ITSM seats introducing session-based Freddy AI Agent pricing alongside agent seats.'
  },
  {
    orgId: 'zoominfo',
    name: 'ZoomInfo Technologies Inc.',
    ticker: 'ZI',
    cik: '0001794515',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'B2B sales-intelligence seat contraction control facing SMB churn and commoditized contact-enrichment alternatives.'
  },
  {
    orgId: 'c3-ai',
    name: 'C3.ai, Inc.',
    ticker: 'AI',
    cik: '0001577526',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Enterprise AI application vendor that pivoted from large multi-year subscriptions to consumption-based pricing in FY2023.'
  },
  {
    orgId: 'figma',
    name: 'Figma, Inc.',
    ticker: 'FIG',
    cik: '0001579878',
    stratum: 'workflow_collab_edtech',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Post-2025-IPO collaborative design SaaS selling tiered seats plus Figma AI credits; FY2023 GAAP FCF (206.7%) includes one-time Adobe abandoned-merger termination fee per FY2025 10-K.'
  },

  // Stratum 4 — Desktop-to-Cloud Creative, CAD, Game Engine & EDA Controls (4)
  {
    orgId: 'adobe',
    name: 'Adobe Inc.',
    ticker: 'ADBE',
    cik: '0000796343',
    stratum: 'desktop_cad_game_eda',
    segment: 'desktop_creative_os_devtools',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Desktop-to-cloud creative control pairing Creative Cloud subscriptions with generative Firefly credit allocations; reports strictly under Revenues tag.'
  },
  {
    orgId: 'autodesk',
    name: 'Autodesk, Inc.',
    ticker: 'ADSK',
    cik: '0000769397',
    stratum: 'desktop_cad_game_eda',
    segment: 'desktop_creative_os_devtools',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Desktop-to-cloud CAD/BIM franchise operating named-user subscriptions plus occasional-use Flex tokens; 52/53-week fiscal end near Jan 31.'
  },
  {
    orgId: 'unity-technologies',
    name: 'Unity Software Inc.',
    ticker: 'U',
    cik: '0001810806',
    stratum: 'desktop_cad_game_eda',
    segment: 'desktop_creative_os_devtools',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'Game-engine seat Create subscriptions plus ad-network Grow segment following the 2023-2024 Runtime Fee cancellation.'
  },
  {
    orgId: 'synopsys',
    name: 'Synopsys, Inc.',
    ticker: 'SNPS',
    cik: '0000883241',
    stratum: 'desktop_cad_game_eda',
    segment: 'desktop_creative_os_devtools',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    isExitedControl: false,
    exitSummary: null,
    aiPricingShiftNotes:
      'EDA simulation/design software and semiconductor IP royalties control; 52/53-week fiscal end near Oct 31.'
  },

  // Stratum 5 — Anti-Survivorship Exited / Acquired / Take-Private Controls (4)
  {
    orgId: 'hashicorp',
    name: 'HashiCorp, Inc.',
    ticker: 'HCP',
    cik: '0001720671',
    stratum: 'exited_control',
    segment: 'b2b_web_saas',
    pricingModelType: 'hybrid_seat_usage',
    primaryCurrency: 'USD',
    quarterlyEnabled: false,
    isExitedControl: true,
    exitSummary: 'Acquired by IBM in February 2025 following August 2023 BSL relicensing.',
    aiPricingShiftNotes:
      'Anti-survivorship exited control (acquired by IBM Feb 2025); cloud-managed Terraform/Vault tiers post-BSL relicensing.'
  },
  {
    orgId: 'splunk',
    name: 'Splunk Inc.',
    ticker: 'SPLK',
    cik: '0001353283',
    stratum: 'exited_control',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: false,
    isExitedControl: true,
    exitSummary: 'Acquired by Cisco Systems in March 2024.',
    aiPricingShiftNotes:
      'Anti-survivorship exited control (acquired by Cisco Mar 2024); ingest/workload-based observability and security cloud pricing.'
  },
  {
    orgId: 'new-relic',
    name: 'New Relic, Inc.',
    ticker: 'NEWR',
    cik: '0001448056',
    stratum: 'exited_control',
    segment: 'b2b_web_saas',
    pricingModelType: 'usage_consumption',
    primaryCurrency: 'USD',
    quarterlyEnabled: false,
    isExitedControl: true,
    exitSummary: 'Taken private by Francisco Partners and TPG in November 2023.',
    aiPricingShiftNotes:
      'Anti-survivorship exited control (taken private Nov 2023); transitioned from host-based pricing to data-ingest + user consumption.'
  },
  {
    orgId: 'zendesk',
    name: 'Zendesk, Inc.',
    ticker: 'ZEN',
    cik: '0001463172',
    stratum: 'exited_control',
    segment: 'b2b_web_saas',
    pricingModelType: 'per_seat',
    primaryCurrency: 'USD',
    quarterlyEnabled: false,
    isExitedControl: true,
    exitSummary: 'Taken private by Hellman & Friedman and Permira in November 2022.',
    aiPricingShiftNotes:
      'Anti-survivorship exited control (taken private Nov 2022) prior to public AI-era seat disruption; pre-AI per-seat support benchmark.'
  }
]

const REVENUE_US_GAAP = [
  'RevenueFromContractWithCustomerExcludingAssessedTax',
  'Revenues',
  'RevenueFromContractWithCustomerIncludingAssessedTax',
  'SalesRevenueNet'
] as const
const REVENUE_IFRS = ['Revenue', 'RevenueFromContractsWithCustomers'] as const

const GROSS_PROFIT_US_GAAP = ['GrossProfit'] as const
const COGS_US_GAAP = ['CostOfRevenue', 'CostOfGoodsAndServicesSold', 'CostOfSales'] as const
const GROSS_PROFIT_IFRS = ['GrossProfit'] as const
const COGS_IFRS = ['CostOfSales'] as const

const SM_US_GAAP = ['SellingAndMarketingExpense'] as const
const SM_IFRS = ['SalesAndMarketingExpense', 'DistributionCosts'] as const

const RD_US_GAAP = [
  'ResearchAndDevelopmentExpense',
  'ResearchAndDevelopmentExpenseSoftwareExcludingAcquiredInProcessCost',
  'ResearchAndDevelopmentExpenseExcludingAcquiredInProcessCost'
] as const
const RD_IFRS = ['ResearchAndDevelopmentExpense'] as const

const OP_INC_US_GAAP = ['OperatingIncomeLoss'] as const
const OP_INC_IFRS = ['ProfitLossFromOperatingActivities'] as const

const OCF_US_GAAP = [
  'NetCashProvidedByUsedInOperatingActivities',
  'NetCashProvidedByUsedInOperatingActivitiesContinuingOperations'
] as const
const OCF_IFRS = ['CashFlowsFromUsedInOperatingActivities'] as const

const CAPEX_US_GAAP = ['PaymentsToAcquirePropertyPlantAndEquipment', 'PaymentsToAcquireProductiveAssets'] as const
const CAPEX_IFRS = [
  'PurchaseOfPropertyPlantAndEquipmentIntangibleAssetsOtherThanGoodwillInvestmentPropertyAndOtherNoncurrentAssets',
  'PurchaseOfPropertyPlantAndEquipmentClassifiedAsInvestingActivities'
] as const

const SBC_US_GAAP = ['ShareBasedCompensation', 'AllocatedShareBasedCompensationExpense'] as const
const SBC_IFRS = ['AdjustmentsForSharebasedPayments', 'ExpenseFromSharebasedPaymentTransactionsWithEmployees'] as const

const ANNUAL_FORMS = new Set(['10-K', '20-F', '40-F', '10-K/A', '20-F/A', '40-F/A'])
const QUARTERLY_FORMS = new Set(['10-Q', '10-Q/A'])

const round2 = (v: number): number => Math.round(v * 100) / 100

const isValidEndDate = (endIso: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(endIso) && endIso <= '2026-12-31'

const getFacts = (payload: CompanyFactsPayload, taxonomy: string, tag: string, unit: string): readonly XbrlFact[] =>
  payload.facts?.[taxonomy]?.[tag]?.units?.[unit] ?? []

const pickLatestFiled = (facts: readonly XbrlFact[]): XbrlFact | null => {
  if (facts.length === 0) return null
  const sorted = [...facts].sort(
    (a, b) => (a.filed ?? '').localeCompare(b.filed ?? '') || (a.accn ?? '').localeCompare(b.accn ?? '')
  )
  return sorted[sorted.length - 1] ?? null
}

const normalizeAnnualFilingType = (rawForm: string | undefined, currency: 'USD' | 'EUR'): SaasPanelFilingType => {
  if (rawForm?.startsWith('20-F')) return '20-F'
  if (rawForm?.startsWith('40-F')) return '40-F'
  if (rawForm?.startsWith('10-K')) return '10-K'
  return currency === 'EUR' ? '20-F' : '10-K'
}

/**
 * Audited fiscal-window era classification relative to `2023-01-01` (ChatGPT inflection).
 * Prevents non-December FY2023 years (e.g. Feb 2022–Jan 2023) from polluting `ai_era`.
 */
export const classifySaasEra = (periodStart: string, periodEnd: string): SoftwareEraClass => {
  if (periodEnd < '2023-01-01') return 'pre_ai'
  if (periodStart >= '2023-01-01') return 'ai_era'
  return 'spanning'
}

/**
 * Maps an ISO period end date to its calendar quarter (`YYYY-Q1..Q4`).
 */
export const deriveCalendarQuarter = (periodEnd: string): string => {
  const year = periodEnd.slice(0, 4)
  const month = Number(periodEnd.slice(5, 7))
  if (month >= 1 && month <= 3) return `${year}-Q1`
  if (month >= 4 && month <= 6) return `${year}-Q2`
  if (month >= 7 && month <= 9) return `${year}-Q3`
  return `${year}-Q4`
}

/**
 * Finds the prior-year period end date within `[350, 380]` days (`±14` days around 365d)
 * to tolerate 52/53-week fiscal calendars and leap years.
 */
export const matchPriorYearEnd = (targetEnd: string, candidates: readonly string[]): string | null => {
  let best: string | null = null
  let bestDist = Number.POSITIVE_INFINITY
  for (const c of candidates) {
    if (c >= targetEnd) continue
    const gap = durationDays(c, targetEnd)
    if (gap < 350 || gap > 380) continue
    const dist = Math.abs(gap - 365)
    if (dist < bestDist) {
      bestDist = dist
      best = c
    }
  }
  return best
}

export const buildSaasSnapshotId = (orgId: string, period: string): string =>
  sanitizeSlug(`saas-sec-${orgId}-${period.toLowerCase()}`, 96)

const isAnnualCandidate = (f: XbrlFact, endDate?: string): boolean => {
  if (!f.start || !isValidEndDate(f.end) || !Number.isFinite(f.val)) return false
  if (endDate !== undefined && f.end !== endDate) return false
  if (f.form !== undefined && !ANNUAL_FORMS.has(f.form)) return false
  const days = durationDays(f.start, f.end)
  return days >= 340 && days <= 385
}

/**
 * Extracts an annual flow fact at `endDate` checking `us-gaap` tags first, then `ifrs-full` tags.
 */
export const extractAnnualConcept = (
  payload: CompanyFactsPayload,
  endDate: string,
  unit: string,
  gaapTags: readonly string[],
  ifrsTags: readonly string[]
): {
  readonly val: number
  readonly start: string
  readonly form?: string
  readonly taxonomy: string
  readonly tag: string
} | null => {
  const searches: readonly { readonly taxonomy: string; readonly tags: readonly string[] }[] = [
    { taxonomy: 'us-gaap', tags: gaapTags },
    { taxonomy: 'ifrs-full', tags: ifrsTags }
  ]
  for (const { taxonomy, tags } of searches) {
    for (const tag of tags) {
      const hit = pickLatestFiled(getFacts(payload, taxonomy, tag, unit).filter((f) => isAnnualCandidate(f, endDate)))
      if (hit?.start) {
        return { val: hit.val, start: hit.start, form: hit.form, taxonomy, tag }
      }
    }
  }
  return null
}

/**
 * Extracts a standalone quarterly (~90d) flow fact at `endDate` from `us-gaap` `10-Q`/`10-Q/A` filings,
 * reusing `decumulateYtdFlow` from `sec-edgar.ts` to separate YTD cash-flow and income items.
 */
export const extractQuarterlyConcept = (
  payload: CompanyFactsPayload,
  endDate: string,
  unit: string,
  gaapTags: readonly string[]
): { readonly val: number; readonly start: string; readonly tag: string } | null => {
  for (const tag of gaapTags) {
    const facts = getFacts(payload, 'us-gaap', tag, unit).filter(
      (f) => f.form === undefined || QUARTERLY_FORMS.has(f.form)
    )
    const hit = decumulateYtdFlow(endDate, facts)
    if (hit !== null) {
      return { val: hit.val, start: hit.start, tag }
    }
  }
  return null
}

interface AnnualPeriodInfo {
  readonly endDate: string
  readonly startDate: string
  readonly revVal: number
  readonly filingType: SaasPanelFilingType
  readonly yearStr: string
}

const discoverAnnualRevenueEnds = (
  payload: CompanyFactsPayload,
  currency: 'USD' | 'EUR'
): { readonly byEnd: Map<string, AnnualPeriodInfo>; readonly excludedCount: number } => {
  const byEnd = new Map<string, AnnualPeriodInfo>()
  let excludedCount = 0

  const allEnds = new Set<string>()
  const searches: readonly { readonly taxonomy: string; readonly tags: readonly string[] }[] = [
    { taxonomy: 'us-gaap', tags: REVENUE_US_GAAP },
    { taxonomy: 'ifrs-full', tags: REVENUE_IFRS }
  ]
  for (const { taxonomy, tags } of searches) {
    for (const tag of tags) {
      for (const f of getFacts(payload, taxonomy, tag, currency)) {
        if (!f.start || !isValidEndDate(f.end) || !Number.isFinite(f.val)) {
          continue
        }
        if (f.form !== undefined && !ANNUAL_FORMS.has(f.form)) continue
        const days = durationDays(f.start, f.end)
        if (days < 340 || days > 385) {
          if (f.end >= '2018-01-01') excludedCount += 1
          continue
        }
        if (f.end < '2017-12-01' || f.val <= 0) continue
        allEnds.add(f.end)
      }
    }
  }

  for (const endDate of [...allEnds].sort()) {
    const rev = extractAnnualConcept(payload, endDate, currency, REVENUE_US_GAAP, REVENUE_IFRS)
    if (!rev || rev.val <= 0) continue
    byEnd.set(endDate, {
      endDate,
      startDate: rev.start,
      revVal: rev.val,
      filingType: normalizeAnnualFilingType(rev.form, currency),
      yearStr: endDate.slice(0, 4)
    })
  }

  return { byEnd, excludedCount }
}

const discoverQuarterlyRevenueEnds = (
  payload: CompanyFactsPayload,
  currency: 'USD' | 'EUR'
): Map<string, { readonly endDate: string; readonly startDate: string; readonly revVal: number }> => {
  const rawEnds = new Set<string>()
  for (const tag of REVENUE_US_GAAP) {
    for (const f of getFacts(payload, 'us-gaap', tag, currency)) {
      if (!f.start || !isValidEndDate(f.end) || !Number.isFinite(f.val)) continue
      if (f.form !== undefined && !QUARTERLY_FORMS.has(f.form)) continue
      if (f.end < '2025-01-01' || f.end > '2026-12-31' || f.val <= 0) continue
      const days = durationDays(f.start, f.end)
      if (days >= 75 && days <= 105) rawEnds.add(f.end)
    }
  }

  const out = new Map<string, { readonly endDate: string; readonly startDate: string; readonly revVal: number }>()
  for (const endDate of [...rawEnds].sort()) {
    const rev = extractQuarterlyConcept(payload, endDate, currency, REVENUE_US_GAAP)
    if (!rev || rev.val <= 0) continue
    out.set(endDate, { endDate, startDate: rev.start, revVal: rev.val })
  }
  return out
}

const computeMargin = (numerator: number | null, rev: number): number | null =>
  numerator === null || rev <= 0 ? null : round2((numerator / rev) * 100)

/**
 * Pure deterministic extractor converting a single issuer's SEC EDGAR `companyfacts` JSON
 * into audited annual (`2019–2026`) and standalone `2026` quarterly `SaasMarketPanel` rows.
 */
export const buildSaasCompanySnapshotsFromFacts = (
  company: SaasCompanyConfig,
  payload: CompanyFactsPayload,
  eurPerUsdByYear: Readonly<Record<string, number>>,
  sourceId: string
): {
  readonly snapshots: SaasMarketPanel[]
  readonly identifiedCount: number
  readonly excludedCount: number
} => {
  const snapshots: SaasMarketPanel[] = []
  const annualDiscovery = discoverAnnualRevenueEnds(payload, company.primaryCurrency)
  let identifiedCount = 0
  let excludedCount = annualDiscovery.excludedCount

  const allAnnualEnds = [...annualDiscovery.byEnd.keys()].sort()

  // Deduplicate rare multiple annual ends inside the same calendar year (keep latest end date)
  const selectedAnnualByYear = new Map<string, AnnualPeriodInfo>()
  for (const endDate of allAnnualEnds) {
    const info = annualDiscovery.byEnd.get(endDate)
    if (!info) continue
    const yearNum = Number(info.yearStr)
    if (yearNum < 2019 || yearNum > 2026) {
      if (yearNum < 2019) excludedCount += 1
      continue
    }
    const existing = selectedAnnualByYear.get(info.yearStr)
    if (existing) excludedCount += 1
    selectedAnnualByYear.set(info.yearStr, info)
  }

  for (const info of [...selectedAnnualByYear.values()].sort((a, b) => a.endDate.localeCompare(b.endDate))) {
    identifiedCount += 1
    const unit = company.primaryCurrency
    const prevEnd = matchPriorYearEnd(info.endDate, allAnnualEnds)
    const prevInfo = prevEnd ? annualDiscovery.byEnd.get(prevEnd) : undefined

    // Compute ALL ratios in native currency BEFORE USD translation
    const rev = info.revVal
    const yoyGrowthPct =
      prevInfo && prevInfo.revVal > 0 ? round2(((rev - prevInfo.revVal) / prevInfo.revVal) * 100) : null

    const gpHit = extractAnnualConcept(payload, info.endDate, unit, GROSS_PROFIT_US_GAAP, GROSS_PROFIT_IFRS)
    const cogsHit = extractAnnualConcept(payload, info.endDate, unit, COGS_US_GAAP, COGS_IFRS)
    const grossProfitNative = gpHit !== null ? gpHit.val : cogsHit !== null ? rev - cogsHit.val : null

    const smHit = extractAnnualConcept(payload, info.endDate, unit, SM_US_GAAP, SM_IFRS)
    const rdHit = extractAnnualConcept(payload, info.endDate, unit, RD_US_GAAP, RD_IFRS)
    const opHit = extractAnnualConcept(payload, info.endDate, unit, OP_INC_US_GAAP, OP_INC_IFRS)
    const ocfHit = extractAnnualConcept(payload, info.endDate, unit, OCF_US_GAAP, OCF_IFRS)
    const capexHit = extractAnnualConcept(payload, info.endDate, unit, CAPEX_US_GAAP, CAPEX_IFRS)
    const sbcHit = extractAnnualConcept(payload, info.endDate, unit, SBC_US_GAAP, SBC_IFRS)

    // Cash outflow CapEx tags are positive in US-GAAP; Math.abs guarantees outflow sign under IFRS variants too.
    const fcfNative = ocfHit !== null && capexHit !== null ? ocfHit.val - Math.abs(capexHit.val) : null
    const fcfMarginPct = computeMargin(fcfNative, rev)
    const ruleOf40Pct = yoyGrowthPct !== null && fcfMarginPct !== null ? round2(yoyGrowthPct + fcfMarginPct) : null

    let revenueUsdM: number
    if (unit === 'USD') {
      revenueUsdM = round2(rev / 1e6)
    } else {
      const eurPerUsd = eurPerUsdByYear[info.yearStr]
      if (!eurPerUsd || eurPerUsd <= 0) {
        throw new Error(`Missing FRED EXUSEU annual rate for ${company.orgId} ${info.yearStr} (${info.endDate})`)
      }
      // parseFredExuseuAnnualRates returns EUR per 1 USD (1 / avgUsdPerEur), so divide EUR by eurPerUsd
      revenueUsdM = round2(rev / 1e6 / eurPerUsd)
    }

    snapshots.push({
      snapshot_id: buildSaasSnapshotId(company.orgId, info.yearStr),
      org_id: company.orgId,
      ticker_or_cohort: company.ticker,
      period: info.yearStr,
      period_kind: 'annual',
      filing_type: info.filingType,
      period_end_date: info.endDate,
      era_class: classifySaasEra(info.startDate, info.endDate),
      segment: company.segment,
      revenue_usd_m: revenueUsdM,
      yoy_growth_pct: yoyGrowthPct,
      gross_margin_pct: computeMargin(grossProfitNative, rev),
      operating_margin_pct: computeMargin(opHit?.val ?? null, rev),
      fcf_margin_pct: fcfMarginPct,
      rd_pct_revenue: computeMargin(rdHit?.val ?? null, rev),
      sbc_pct_revenue: computeMargin(sbcHit?.val ?? null, rev),
      net_dollar_retention_pct: null,
      ndr_disclosure_status: null,
      rule_of_40_pct: ruleOf40Pct,
      sm_pct_revenue: computeMargin(smHit?.val ?? null, rev),
      cac_payback_months: null,
      cac_payback_method: null,
      ev_ntm_revenue_multiple: null,
      ev_multiple_basis: null,
      pricing_model_type: company.pricingModelType,
      ai_pricing_shift_notes: company.aiPricingShiftNotes,
      evidence_tier: 'E1_DISCLOSED_EXACT',
      source_id: sourceId
    })
  }

  // Standalone 2026 quarterly 10-Q bridge for active US-GAAP filers
  if (company.quarterlyEnabled && company.primaryCurrency === 'USD') {
    const qMap = discoverQuarterlyRevenueEnds(payload, 'USD')
    const allQEnds = [...qMap.keys()].sort()
    const selected2026ByPeriod = new Map<
      string,
      { readonly endDate: string; readonly startDate: string; readonly revVal: number }
    >()
    for (const endDate of allQEnds) {
      if (endDate < '2026-01-01' || endDate > '2026-12-31') continue
      const qInfo = qMap.get(endDate)
      if (!qInfo) continue
      const qPeriod = deriveCalendarQuarter(endDate)
      const existing = selected2026ByPeriod.get(qPeriod)
      if (existing) excludedCount += 1
      selected2026ByPeriod.set(qPeriod, qInfo)
    }

    for (const [qPeriod, qInfo] of [...selected2026ByPeriod.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      identifiedCount += 1
      const prevQEnd = matchPriorYearEnd(qInfo.endDate, allQEnds)
      const prevQ = prevQEnd ? qMap.get(prevQEnd) : undefined
      const rev = qInfo.revVal
      const yoyGrowthPct = prevQ && prevQ.revVal > 0 ? round2(((rev - prevQ.revVal) / prevQ.revVal) * 100) : null

      const gpHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', GROSS_PROFIT_US_GAAP)
      const cogsHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', COGS_US_GAAP)
      const grossProfitNative = gpHit !== null ? gpHit.val : cogsHit !== null ? rev - cogsHit.val : null

      const smHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', SM_US_GAAP)
      const rdHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', RD_US_GAAP)
      const opHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', OP_INC_US_GAAP)
      const ocfHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', OCF_US_GAAP)
      const capexHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', CAPEX_US_GAAP)
      const sbcHit = extractQuarterlyConcept(payload, qInfo.endDate, 'USD', SBC_US_GAAP)

      const fcfNative = ocfHit !== null && capexHit !== null ? ocfHit.val - Math.abs(capexHit.val) : null
      const fcfMarginPct = computeMargin(fcfNative, rev)
      const ruleOf40Pct = yoyGrowthPct !== null && fcfMarginPct !== null ? round2(yoyGrowthPct + fcfMarginPct) : null

      snapshots.push({
        snapshot_id: buildSaasSnapshotId(company.orgId, qPeriod),
        org_id: company.orgId,
        ticker_or_cohort: company.ticker,
        period: qPeriod,
        period_kind: 'quarterly',
        filing_type: '10-Q',
        period_end_date: qInfo.endDate,
        era_class: classifySaasEra(qInfo.startDate, qInfo.endDate),
        segment: company.segment,
        revenue_usd_m: round2(rev / 1e6),
        yoy_growth_pct: yoyGrowthPct,
        gross_margin_pct: computeMargin(grossProfitNative, rev),
        operating_margin_pct: computeMargin(opHit?.val ?? null, rev),
        fcf_margin_pct: fcfMarginPct,
        rd_pct_revenue: computeMargin(rdHit?.val ?? null, rev),
        sbc_pct_revenue: computeMargin(sbcHit?.val ?? null, rev),
        net_dollar_retention_pct: null,
        ndr_disclosure_status: null,
        rule_of_40_pct: ruleOf40Pct,
        sm_pct_revenue: computeMargin(smHit?.val ?? null, rev),
        cac_payback_months: null,
        cac_payback_method: null,
        ev_ntm_revenue_multiple: null,
        ev_multiple_basis: null,
        pricing_model_type: company.pricingModelType,
        ai_pricing_shift_notes: company.aiPricingShiftNotes,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: sourceId
      })
    }
  }

  return { snapshots, identifiedCount, excludedCount }
}

export const createSaasEdgarPanelAdapter = (): SyncAdapter => ({
  id: 'saas-edgar-panel',
  providerId: 'saas-edgar-panel-sources',
  description:
    'SEC EDGAR XBRL Company Facts & FRED EXUSEU: audited 2019-2026 annual 10-K/20-F and 2026 standalone 10-Q panel across 40 stratified public software/SaaS issuers (academic research only)',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  optionalEnvVars: ['SEC_EDGAR_USER_AGENT'],
  run: async (ctx: SyncContext) => {
    const headers = buildSecHeaders(ctx.env)
    const sources: PrimarySource[] = []
    const allSnapshots: SaasMarketPanel[] = []
    let totalExcluded = 0

    // 1. Official Federal Reserve H.10 annual EUR/USD rates via FRED EXUSEU (2018-2026, Public-Domain)
    const fredRes = await ctx.http.fetch({
      providerId: 'fred-bls',
      url: FRED_EXUSEU_2018_2026_URL,
      slug: 'p1101-fred-exuseu-2018-2026',
      extension: 'csv',
      signal: ctx.signal
    })
    const eurPerUsdByYear = parseFredExuseuAnnualRates(Buffer.from(fredRes.bytes).toString('utf-8'))

    sources.push({
      source_id: 'src-p1101-fred-exuseu-2018-2026',
      source_kind: 'dataset',
      title: 'FRED H.10 U.S. Dollars to One Euro Spot Exchange Rate (EXUSEU, 2018-2026)',
      authors_or_org: 'Board of Governors of the Federal Reserve System (via FRED)',
      published_at: fredRes.fetchedAt.slice(0, 10),
      captured_at: fredRes.fetchedAt,
      canonical_url: FRED_EXUSEU_2018_2026_URL,
      wayback_url: null,
      license_spdx: 'Public-Domain',
      storage_mode: 'metadata_only',
      content_sha256: fredRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 2. Fetch SEC EDGAR XBRL companyfacts for all 40 stratified public software/SaaS issuers
    for (const company of SAAS_EDGAR_COMPANIES) {
      const cfUrl = `${SEC_EDGAR_DATA_BASE}/api/xbrl/companyfacts/CIK${company.cik}.json`
      const cfRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: cfUrl,
        slug: `p1101-${company.orgId}-companyfacts`,
        extension: 'json',
        headers,
        signal: ctx.signal
      })

      const sourceId = sanitizeSlug(`src-p1101-sec-cf-${company.orgId}`, 96)
      sources.push({
        source_id: sourceId,
        source_kind: 'dataset',
        title: `SEC EDGAR XBRL Company Facts — ${company.name} (${company.ticker}, CIK ${company.cik})`,
        authors_or_org: 'U.S. Securities and Exchange Commission',
        published_at: cfRes.fetchedAt.slice(0, 10),
        captured_at: cfRes.fetchedAt,
        canonical_url: cfUrl,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: cfRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      const facts = cfRes.json<CompanyFactsPayload>()
      const built = buildSaasCompanySnapshotsFromFacts(company, facts, eurPerUsdByYear, sourceId)
      totalExcluded += built.excludedCount
      const totalScreened = built.identifiedCount + built.excludedCount
      if (totalScreened > 0) {
        ctx.prisma.recordIdentified(totalScreened)
        ctx.prisma.recordScreened(totalScreened)
      }
      if (built.excludedCount > 0) {
        ctx.prisma.recordExcluded('pre_2019_non_standard_or_duplicate_period', built.excludedCount)
      }
      for (const row of built.snapshots) {
        allSnapshots.push(row)
        ctx.prisma.recordIncluded(1)
      }
    }

    allSnapshots.sort(
      (a, b) =>
        (a.org_id ?? '').localeCompare(b.org_id ?? '') ||
        (a.period_kind ?? '').localeCompare(b.period_kind ?? '') ||
        a.period.localeCompare(b.period)
    )
    sources.sort((a, b) => a.source_id.localeCompare(b.source_id))

    const annualCount = allSnapshots.filter((r) => r.period_kind === 'annual').length
    const quarterlyCount = allSnapshots.filter((r) => r.period_kind === 'quarterly').length

    return {
      databasesQueried: ['sec-edgar-xbrl', 'fred-bls'],
      searchQueryExact: `GET data.sec.gov/api/xbrl/companyfacts/CIK*.json (${SAAS_EDGAR_COMPANIES.length} public SaaS/software issuers) + FRED EXUSEU (2018-2026) | annual=${annualCount}, quarterly2026=${quarterlyCount}, excluded=${totalExcluded}`,
      tables: {
        sources,
        saas_market_panel: allSnapshots
      }
    }
  }
})

export const saasEdgarPanelAdapter: SyncAdapter = createSaasEdgarPanelAdapter()
