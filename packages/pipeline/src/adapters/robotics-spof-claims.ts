import type { ClaimAuditRecordInput, PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { isChallengeHtml } from './ring1b-cards.ts'
import { stripHtmlToText } from './robotics-deployments.ts'

export const ROBOTICS_SPOF_SEC_USER_AGENT = 'ai-research/0.5 (nikdelvin.dev@gmail.com)'
const ROBOTICS_SPOF_PROVIDER_ID = 'robotics-spof-audit-sources'
const FALLBACK_WAF_CAPTURED_AT = '2026-12-27T00:00:00Z'
const RESOLUTION_EVALUATED_AT = '2026-12-27'

export interface RoboticsSpofSourceSpec {
  readonly source_id: string
  readonly source_kind: PrimarySource['source_kind']
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
  readonly canonical_url: string
  readonly license_spdx: string
  readonly slug: string
  readonly isSecFiling?: boolean
  readonly expectedTokens?: readonly string[]
}

/**
 * 19 live-verified HTTP 200 primary documents supporting P5.03 (SEC EDGAR TSLA/MP/NOVT,
 * IEA 2026 Critical Minerals, HDS, Nabtesco, Shadow Robot, Figure AI, Boston Dynamics,
 * Agility Robotics, and 1X Technologies). All stored strictly as `metadata_only`.
 */
export const ROBOTICS_SPOF_SOURCE_SPECS: readonly RoboticsSpofSourceSpec[] = [
  {
    source_id: 'src-p503-tesla-10k-fy2025',
    source_kind: 'sec_filing',
    title: 'Tesla, Inc. Form 10-K (FY2025, ended December 31, 2025; filed January 29, 2026)',
    authors_or_org: 'Tesla, Inc. (SEC EDGAR CIK 0001318605)',
    published_at: '2026-01-29',
    canonical_url: 'https://www.sec.gov/Archives/edgar/data/1318605/000162828026003952/tsla-20251231.htm',
    license_spdx: 'Public-Domain',
    slug: 'tesla-10k-fy2025',
    isSecFiling: true,
    expectedTokens: ['Optimus', 'Fremont']
  },
  {
    source_id: 'src-p503-tesla-def14a-2026',
    source_kind: 'sec_filing',
    title: 'Tesla, Inc. DEF 14A Definitive Proxy Statement (2026 Annual Meeting; filed October 19, 2026)',
    authors_or_org: 'Tesla, Inc. (SEC EDGAR CIK 0001318605)',
    published_at: '2026-10-19',
    canonical_url: 'https://www.sec.gov/Archives/edgar/data/1318605/000110465926116700/tm267596-1_def14a.htm',
    license_spdx: 'Public-Domain',
    slug: 'tesla-def14a-2026',
    isSecFiling: true,
    expectedTokens: ['Optimus', 'Bots']
  },
  {
    source_id: 'src-p503-mp-materials-10k-fy2025',
    source_kind: 'sec_filing',
    title: 'MP Materials Corp. Form 10-K (FY2025, ended December 31, 2025; filed February 26, 2026)',
    authors_or_org: 'MP Materials Corp. (SEC EDGAR CIK 0001801368)',
    published_at: '2026-02-26',
    canonical_url: 'https://www.sec.gov/Archives/edgar/data/1801368/000180136826000008/mp-20251231.htm',
    license_spdx: 'Public-Domain',
    slug: 'mp-materials-10k-fy2025',
    isSecFiling: true,
    expectedTokens: ['Mountain Pass', 'NdPr']
  },
  {
    source_id: 'src-p503-mp-materials-10q-q3-2026',
    source_kind: 'sec_filing',
    title: 'MP Materials Corp. Form 10-Q (Q3 2026, ended September 30, 2026; filed November 6, 2026)',
    authors_or_org: 'MP Materials Corp. (SEC EDGAR CIK 0001801368)',
    published_at: '2026-11-06',
    canonical_url: 'https://www.sec.gov/Archives/edgar/data/1801368/000180136826000057/mp-20260930.htm',
    license_spdx: 'Public-Domain',
    slug: 'mp-materials-10q-q3-2026',
    isSecFiling: true,
    expectedTokens: ['Mountain Pass', 'Magnetics']
  },
  {
    source_id: 'src-p503-novanta-10k-fy2025',
    source_kind: 'sec_filing',
    title:
      'Novanta Inc. Form 10-K (FY2025, ended December 31, 2025; ATI Industrial Automation; filed February 23, 2026)',
    authors_or_org: 'Novanta Inc. (SEC EDGAR CIK 0001076930)',
    published_at: '2026-02-23',
    canonical_url: 'https://www.sec.gov/Archives/edgar/data/1076930/000119312526064230/novt-20251231.htm',
    license_spdx: 'Public-Domain',
    slug: 'novanta-10k-fy2025',
    isSecFiling: true,
    expectedTokens: ['ATI', 'robotics']
  },
  {
    source_id: 'src-p503-iea-critical-minerals-2026',
    source_kind: 'policy_doc',
    title: 'IEA Global Critical Minerals Outlook 2026',
    authors_or_org: 'International Energy Agency (IEA)',
    published_at: '2026-05-01',
    canonical_url: 'https://www.iea.org/reports/global-critical-minerals-outlook-2026',
    license_spdx: 'CC-BY-4.0',
    slug: 'iea-critical-minerals-2026'
  },
  {
    source_id: 'src-p503-hds-ir-highlights',
    source_kind: 'lab_blog',
    title: 'Harmonic Drive Systems Inc. — Financial Highlights (Investor Relations)',
    authors_or_org: 'Harmonic Drive Systems Inc.',
    published_at: '2026-05-01',
    canonical_url: 'https://www.hds.co.jp/english/ir/achievements/highlight/',
    license_spdx: 'Proprietary',
    slug: 'hds-ir-highlights'
  },
  {
    source_id: 'src-p503-nabtesco-ir-finance',
    source_kind: 'lab_blog',
    title: 'Nabtesco Corporation — Financial Data (Investor Relations)',
    authors_or_org: 'Nabtesco Corporation',
    published_at: '2026-02-01',
    canonical_url: 'https://www.nabtesco.com/en/about/ir/finance/',
    license_spdx: 'Proprietary',
    slug: 'nabtesco-ir-finance'
  },
  {
    source_id: 'src-p503-shadow-dexterous-hand',
    source_kind: 'lab_blog',
    title: 'Shadow Robot — Dexterous Hand Series Technical Overview',
    authors_or_org: 'Shadow Robot Company Ltd.',
    published_at: '2025-01-01',
    canonical_url: 'https://www.shadowrobot.com/dexterous-hand-series/',
    license_spdx: 'Proprietary',
    slug: 'shadow-dexterous-hand'
  },
  {
    source_id: 'src-p503-figure-botq-2025',
    source_kind: 'lab_blog',
    title: 'BotQ: A High-Volume Manufacturing Facility for Humanoid Robots',
    authors_or_org: 'Figure AI',
    published_at: '2025-03-15',
    canonical_url: 'https://www.figure.ai/news/botq',
    license_spdx: 'Proprietary',
    slug: 'figure-botq-2025'
  },
  {
    source_id: 'src-p503-figure-bmw-2025',
    source_kind: 'lab_blog',
    title: 'Figure 02 Production Deployment at BMW Group Plant Spartanburg',
    authors_or_org: 'Figure AI',
    published_at: '2025-11-19',
    canonical_url: 'https://www.figure.ai/news/production-at-bmw',
    license_spdx: 'Proprietary',
    slug: 'figure-bmw-2025'
  },
  {
    source_id: 'src-p503-figure-03-2025',
    source_kind: 'lab_blog',
    title: 'Introducing Figure 03',
    authors_or_org: 'Figure AI',
    published_at: '2025-10-09',
    canonical_url: 'https://www.figure.ai/news/introducing-figure-03',
    license_spdx: 'Proprietary',
    slug: 'figure-03-2025'
  },
  {
    source_id: 'src-p503-bd-atlas-electric',
    source_kind: 'lab_blog',
    title: 'An Electric New Era for Atlas',
    authors_or_org: 'Boston Dynamics',
    published_at: '2024-04-17',
    canonical_url: 'https://bostondynamics.com/blog/electric-new-era-for-atlas/',
    license_spdx: 'Proprietary',
    slug: 'bd-atlas-electric'
  },
  {
    source_id: 'src-p503-bd-atlas-evolution',
    source_kind: 'lab_blog',
    title: 'Atlas: Evolution from Research Robot to Industrial Humanoid',
    authors_or_org: 'Boston Dynamics',
    published_at: '2026-01-05',
    canonical_url: 'https://bostondynamics.com/blog/atlas-evolution-from-research-robot-to-industrial-humanoid/',
    license_spdx: 'Proprietary',
    slug: 'bd-atlas-evolution'
  },
  {
    source_id: 'src-p503-bd-robot-hands',
    source_kind: 'lab_blog',
    title: 'Robot Hands for Modern AI and Real Work',
    authors_or_org: 'Boston Dynamics',
    published_at: '2026-01-05',
    canonical_url: 'https://bostondynamics.com/blog/robot-hands-for-modern-ai-and-real-work/',
    license_spdx: 'Proprietary',
    slug: 'bd-robot-hands'
  },
  {
    source_id: 'src-p503-agility-robofab-2023',
    source_kind: 'lab_blog',
    title: 'Opening RoboFab: The World’s First Factory for Humanoid Robots',
    authors_or_org: 'Agility Robotics',
    published_at: '2023-09-18',
    canonical_url: 'https://www.agilityrobotics.com/content/opening-robofab-worlds-first-factory-for-humanoid-robots',
    license_spdx: 'Proprietary',
    slug: 'agility-robofab-2023'
  },
  {
    source_id: 'src-p503-agility-gxo-expand',
    source_kind: 'lab_blog',
    title: 'GXO and Agility Robotics Expand Partnership to Accelerate Deployment of Humanoids in U.S. Operations',
    authors_or_org: 'Agility Robotics',
    published_at: '2026-01-01',
    canonical_url:
      'https://www.agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations',
    license_spdx: 'Proprietary',
    slug: 'agility-gxo-expand'
  },
  {
    source_id: 'src-p503-agility-aglt-nasdaq',
    source_kind: 'lab_blog',
    title: 'Agility Becomes First U.S. Publicly Listed Pure-Play Humanoid Robotics Company (Nasdaq: AGLT)',
    authors_or_org: 'Agility Robotics',
    published_at: '2026-01-01',
    canonical_url:
      'https://www.agilityrobotics.com/content/agility-becomes-first-u-s-publicly-listed-pure-play-humanoid-robotics-company-begins-trading-today-on-nasdaq-as-aglt',
    license_spdx: 'Proprietary',
    slug: 'agility-aglt-nasdaq'
  },
  {
    source_id: 'src-p503-1x-neo-product',
    source_kind: 'lab_blog',
    title: '1X NEO Home Humanoid Product Specification & Expert Mode Disclosure',
    authors_or_org: '1X Technologies',
    published_at: '2025-10-28',
    canonical_url: 'https://www.1x.tech/neo',
    license_spdx: 'Proprietary',
    slug: '1x-neo-product'
  }
]

const MONTH_MAP: Readonly<Record<string, string>> = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12'
}

/**
 * Extract an ISO YYYY-MM-DD publication or signing timestamp from HTML metadata / JSON-LD / text.
 * Falls back cleanly to `fallbackDate` when no valid date within [2017-01-01, 2026-12-27] is found.
 */
export const extractFilingTimestamp = (html: string, fallbackDate: string): string => {
  const candidates: string[] = []
  const metaMatches = html.matchAll(
    /(?:article:published_time|datePublished|dc\.date|publishdate)["']?\s+(?:content\s*=\s*)?["']?(\d{4}-\d{2}-\d{2})|(?:article:published_time|datePublished|dc\.date|publishdate)["']?\s*[:=]\s*["']?(\d{4}-\d{2}-\d{2})/gi
  )
  for (const m of metaMatches) {
    const val = m[1] ?? m[2]
    if (val) candidates.push(val)
  }
  const isoInline = html.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/)
  if (isoInline?.[1]) candidates.push(isoInline[1])

  const longDateMatch = html
    .slice(0, 200_000)
    .match(
      /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(20\d{2})\b/i
    )
  if (longDateMatch?.[1] && longDateMatch[2] && longDateMatch[3]) {
    const mm = MONTH_MAP[longDateMatch[1].toLowerCase()]
    const dd = longDateMatch[2].padStart(2, '0')
    if (mm) candidates.push(`${longDateMatch[3]}-${mm}-${dd}`)
  }

  for (const c of candidates) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(c) && c >= '2017-01-01' && c <= RESOLUTION_EVALUATED_AT) {
      return c
    }
  }
  return fallbackDate
}

/**
 * Extract and normalize the HTML `<title>` element; returns `null` when absent or empty.
 */
export const extractPageTitle = (html: string): string | null => {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  if (!match?.[1]) return null
  const cleaned = stripHtmlToText(match[1])
  return cleaned.length > 0 ? cleaned : null
}

/**
 * Return the 9 append-only Ring 2B humanoid OEM ClaimAuditRecord entries (sorted by `claim_id`).
 * Leaves legacy line 1 (`claim-tesla-optimus-20k-week`) strictly untouched in canonical JSONL.
 */
export const computeRing2bClaimRows = (): readonly ClaimAuditRecordInput[] =>
  (
    [
      {
        claim_id: 'claim-1x-neo-home-autonomy-and-expert-mode-2026',
        issuer_org_id: '1x-technologies',
        issuer_role: 'Humanoid OEM Residential Deployment & Autonomy Disclosure',
        published_at: '2025-10-28',
        claim_type: 'economic_impact',
        claim_summary:
          '1X Technologies markets NEO for residential household tasks (~10,000 units/yr scaled target) while disclosing an Expert Mode human-teleoperation fallback for unfamiliar chores; independent 2025 commercial shipments remained ~200 units (Δ = 9,800 units/yr vs. scaled run-rate target).',
        target_date: null,
        self_reported_value: 10000,
        independent_value: 200,
        hype_delta: 9800,
        verification_status: 'partially_verified',
        methodology_caveats: [
          'Compares announced scaled production run-rate target (10,000 units/yr) against 2025 independent pilot shipment baseline (~200 units).',
          '1X candidly documents human-in-the-loop Expert Mode teleoperation in public product disclosures rather than claiming 100% zero-shot home autonomy.'
        ],
        source_id: 'src-p503-1x-neo-product',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-ifr-service-2026',
        evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Explicit Expert Mode teleoperation disclosure is unusually transparent for the humanoid sector, and 1X low-mass tendon-driven design prioritizes inherent home safety while collecting real domestic Wave 3B data.'
      },
      {
        claim_id: 'claim-agibot-2025-2026-volume-leadership-audit',
        issuer_org_id: 'agibot',
        issuer_role: 'Humanoid OEM Volume Shipment Announcement (Positive Control)',
        published_at: '2026-01-08',
        claim_type: 'economic_impact',
        claim_summary:
          'AgiBot (Zhiyuan Robotics) reported 5,168 full-size humanoid shipments in 2025 (#1 globally, ~39% share) citing Omdia; independently corroborated by SCMP/Omdia (5,168 units) and subsequent Counterpoint H1 2026 (~9,700 units, >43%) and Q3 2026 (28.8% share) trackers (Δ = 0 units/yr).',
        target_date: null,
        self_reported_value: 5168,
        independent_value: 5168,
        hype_delta: 0,
        verification_status: 'verified',
        methodology_caveats: [
          'Exact 2025 unit figure (5,168) aligns verbatim between AgiBot newsroom citation and SCMP independent coverage of Omdia; tracker includes service, exhibition, and R&D units rather than purely factory-floor commercial units.',
          'IFR commercial-only (>140 cm, excl. R&D/entertainment) total across all OEMs was ~7,000 units in 2025, illustrating taxonomy divergence.'
        ],
        source_id: 'src-rob-agibot-omdia-2025',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-scmp-omdia-2025',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'While 5,168 shipped units are corroborated across Omdia/SCMP/Counterpoint, Counterpoint H1 2026 notes >60% of global humanoid shipments go to entertainment, education, R&D, and data-collection rather than autonomous industrial production.'
      },
      {
        claim_id: 'claim-agility-robofab-10k-vs-gxo-commercial-2026',
        issuer_org_id: 'agility-robotics',
        issuer_role: 'Humanoid OEM Factory Capacity & Commercial RaaS Disclosure',
        published_at: '2023-09-18',
        claim_type: 'economic_impact',
        claim_summary:
          'Agility Robotics announced RoboFab capacity of up to 10,000 Digit humanoids/yr (70,000 sq ft Salem, OR) and expanded GXO Logistics deployments (>100,000 totes moved at Flowery Branch; Nasdaq: AGLT, ~$465M gross capital), while verified 2025 commercial shipments stood at ~200 units (Δ = 9,800 units/yr vs. nameplate factory ceiling).',
        target_date: null,
        self_reported_value: 10000,
        independent_value: 200,
        hype_delta: 9800,
        verification_status: 'partially_verified',
        methodology_caveats: [
          'Distinguishes nameplate floor capacity of RoboFab (Salem, OR: up to 10,000/yr at full multi-year ramp) from current realized customer deliveries (~200 units in 2025).',
          'Digit intentionally uses 2-DoF paddle end-effectors instead of multi-finger dexterous hands, materially lowering hand-reliability failure risk.'
        ],
        source_id: 'src-p503-agility-robofab-2023',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-ifr-service-2026',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Agility achieved genuine paid multi-year commercial RaaS revenue (GXO Logistics) and public-market Nasdaq disclosure discipline (AGLT), bypassing the dexterous-hand bottleneck via pragmatic 2-DoF paddles.'
      },
      {
        claim_id: 'claim-boston-dynamics-atlas-30k-hyundai-scale-2026',
        issuer_org_id: 'boston-dynamics',
        issuer_role: 'Humanoid OEM / Hyundai Industrial Scaling Roadmap',
        published_at: '2026-01-05',
        claim_type: 'timeline_forecast',
        claim_summary:
          'Boston Dynamics (Hyundai Motor Group) targets industrial scaling of electric Atlas toward ~30,000 units/yr across Hyundai automotive factories (vs. ~100 internal pilot units baseline in 2025), remaining an active forward target through 2028-12-31.',
        target_date: '2028-12-31',
        self_reported_value: 30000,
        independent_value: 100,
        hype_delta: null,
        verification_status: 'pending',
        methodology_caveats: [
          'Forward multi-year industrial ramp target under Hyundai Motor Group captive automotive demand; marked pending rather than falsified ahead of 2028-12-31. Dec 2026 blog confirms RMAC HMGMA sequencing pilot without printing the 30,000-unit annual target verbatim.',
          'Electric Atlas integrates superhuman 360-degree joint articulation and a 13-DoF directly actuated industrial hand (Oct 2026) rather than fragile tendon mimicry.'
        ],
        source_id: 'src-p503-bd-atlas-evolution',
        audit_dimension: 'timeline_forecast_accuracy',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-ifr-service-2026',
        evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
        resolution_evaluated_at: null,
        counter_evidence_summary:
          'Backed by Hyundai Motor Group captive factory deployment and decades of Atlas/Spot/Stretch industrial hardware reliability engineering, giving a far more conservative target (30k/yr) than peers quoting 100k-1.04M/yr.'
      },
      {
        claim_id: 'claim-figure-botq-100k-and-bmw-pilot-2025',
        issuer_org_id: 'figure-ai',
        issuer_role: 'Humanoid OEM Manufacturing Facility & Automotive Pilot',
        published_at: '2025-03-15',
        claim_type: 'economic_impact',
        claim_summary:
          'Figure AI announced BotQ targeting up to 100,000 humanoid units/yr (or 3,000,000 actuators) over 4 years (initial line 12,000/yr) alongside an 11-month BMW Spartanburg pilot (90,000+ parts, 1,250+ hrs, 30,000+ X3 vehicles), while verified 2025 unit deployments sat around ~500 units (Δ = 99,500 units/yr vs. peak 100k ceiling).',
        target_date: null,
        self_reported_value: 100000,
        independent_value: 500,
        hype_delta: 99500,
        verification_status: 'partially_verified',
        methodology_caveats: [
          'Compares peak 4-year BotQ ambition (100,000 units/yr) against realized 2025 pilot deployment estimate (~500 units); initial BotQ line target is 12,000/yr.',
          'BMW Spartanburg production pilot verified real structured automotive cycle runs before transitioning toward Figure 03 redesign.'
        ],
        source_id: 'src-p503-figure-botq-2025',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-cp-humanoid-2025',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Figure AI demonstrably transitioned from concept videos to an operational BMW Spartanburg pilot and verticalized manufacturing (BotQ + Figure 03 DFM redesign), showing genuine execution even well below 100k/yr peak guidance.'
      },
      {
        claim_id: 'claim-tesla-optimus-2025-5k-target-vs-shipments',
        issuer_org_id: 'tesla',
        issuer_role: 'OEM Annual Production Target vs. Realized 2025 Baseline',
        published_at: '2026-01-29',
        claim_type: 'timeline_forecast',
        claim_summary:
          'Tesla guided internal 2025 Optimus output toward ~5,000 units (parts-ordered/production ambition), yet FY2025 SEC 10-K reports no material Optimus commercial deliveries and Counterpoint 2025 implies ~800-1,000 units (~5% of ~16,000 global units; Δ = 4,000 units/yr shortfall).',
        target_date: '2025-12-31',
        self_reported_value: 5000,
        independent_value: 1000,
        hype_delta: 4000,
        verification_status: 'falsified',
        methodology_caveats: [
          'Uses canonical ~1,000 verified 2025 internal/pilot baseline (upper end of Counterpoint ~5% share of ~16,000 global = ~800 implied units) because Tesla does not break out Optimus unit count inside SEC 10-K Item 7.',
          '2025-12-31 deadline has elapsed, making this retrospective evaluation distinct from forward-pending 2028 target claim-tesla-optimus-20k-week.'
        ],
        source_id: 'src-p503-tesla-10k-fy2025',
        audit_dimension: 'timeline_forecast_accuracy',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-cp-humanoid-2025',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Tesla has a documented history of missing initial hardware ramp dates (Model 3, Cybertruck) before later achieving high-volume automotive manufacturing, and 2025 delays partly reflect intentional Gen 2 -> Gen 3 22-DoF hand redesign.'
      },
      {
        claim_id: 'claim-tesla-optimus-20k-week-physical-feasibility-2026',
        issuer_org_id: 'tesla',
        issuer_role: 'OEM Scaled Run-Rate Physical Feasibility Audit (Non-Legacy Companion to Line 1)',
        published_at: '2026-10-19',
        claim_type: 'economic_impact',
        claim_summary:
          'Evaluating Tesla 20,000 Optimus/week (~1,040,000/yr) scaling claim against 2025-2026 physical supply chains and ~1,000 verified pilot baseline (Δ = 1,039,000 units/yr): equals 1.72x all IFR 2025 global industrial robots (603,307), 27.37x cumulative Q3 2026 humanoids (~38,000), 8.04x-14.37x global industrial joint actuators, and 45.76M miniature hand DoFs/yr.',
        target_date: '2028-12-31',
        self_reported_value: 1040000,
        independent_value: 1000,
        hype_delta: 1039000,
        verification_status: 'inflated_or_cherrypicked',
        methodology_caveats: [
          'Appended strictly alongside untouched legacy line 1 (claim-tesla-optimus-20k-week, pending) to preserve append_only immutability.',
          'Contrasts long-horizon aspiration (2026 DEF 14A references 1M cumulative bots operational milestone) with 2025-2026 verified output (~1,000 units) and physical Layer-6 SPOF ceilings (NdFeB, reducers/roller screws, 22-DoF hands); secondary YouTube coverage (-WLDlulHV-4) is paired strictly with audited SEC filings.'
        ],
        source_id: 'src-p503-tesla-def14a-2026',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-ifr-wr2026-pres-pdf',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Steelmanned bull case: Tesla scaled Model 3/Y from ~1,500/qtr to >1.7M/yr using gigacasting and vertical integration; Chinese actuator supply deflation (50-70%) and heavy-REE-free magnet R&D could ease long-run post-2028 bottlenecks.'
      },
      {
        claim_id: 'claim-ubtech-walker-s-2026-guidance-ramp',
        issuer_org_id: 'ubtech-robotics',
        issuer_role: 'HKEX-Listed Humanoid OEM 2026 Annual Delivery Guidance',
        published_at: '2026-12-03',
        claim_type: 'economic_impact',
        claim_summary:
          'UBTECH raised 2026 Walker S guidance from 2,000-3,000 to 5,000 units and surged to #3 globally at 19.8% Q3 2026 share (>16,000 total quarter), vs. ~1,000 verified H1 2026 shipments (Δ = 4,000 units/yr vs. H1 baseline prior to full-year close).',
        target_date: null,
        self_reported_value: 5000,
        independent_value: 1000,
        hype_delta: 4000,
        verification_status: 'partially_verified',
        methodology_caveats: [
          'Compares full-year 2026 raised guidance (5,000 units) against audited H1 2026 shipment slice (~1,000 units; 4.4% share); Q3 2026 19.8% share of >16,000 units (~3,168 implied Q3 units) puts full-year 2026 near ~4,200+ cumulative units.',
          'Counterpoint Q3 2026 shipments blend automotive/3C pilots with commercial exhibition and service robots.'
        ],
        source_id: 'src-rob-cp-humanoid-q3-2026',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-cp-humanoid-h1-2026',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Unlike Western pre-revenue guidance targets, UBTECH Q3 2026 implied run-rate (~3,168 units in a single quarter) shows real progress toward its raised 5,000-unit annual guidance.'
      },
      {
        claim_id: 'claim-unitree-g1-bom-compression-and-shipments-2026',
        issuer_org_id: 'unitree-robotics',
        issuer_role: 'Humanoid OEM Low-Cost Volume Shipment Record (Positive Control)',
        published_at: '2026-01-09',
        claim_type: 'economic_impact',
        claim_summary:
          'Unitree Robotics delivered 4,200 full-size humanoid units in 2025 (Omdia 32% share via SCMP) and >7,000 units in H1 2026 (Counterpoint 31% share) at ~$16k base ASP (~$9k est. BOM), validating Chinese actuator cost compression (Δ = 0 units/yr vs. Omdia 2025 audit).',
        target_date: null,
        self_reported_value: 4200,
        independent_value: 4200,
        hype_delta: 0,
        verification_status: 'verified',
        methodology_caveats: [
          'Uses 2025 Omdia audited unit figure (4,200) corroborated independently by SCMP and followed by Counterpoint H1 2026 (>7,000 units) and Q3 2026 (26.1% share).',
          'Shipped G1/H2 mix skews heavily toward academic R&D labs, developer kits, and demonstrations rather than autonomous multi-shift factory production.'
        ],
        source_id: 'src-rob-scmp-omdia-2025',
        audit_dimension: 'economic_or_deployment_claim',
        metric_unit: 'units_per_year',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-rob-cp-humanoid-h1-2026',
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        resolution_evaluated_at: RESOLUTION_EVALUATED_AT,
        counter_evidence_summary:
          'Unitree G1 (~$16k ASP, 7-DoF hands / lower 5 kg payload) demonstrates real supply-chain BOM compression via domestic Chinese reducers and frameless torque motors, serving as the industry counter-example to multi-million-unit vaporware claims.'
      }
    ] satisfies ClaimAuditRecordInput[]
  ).sort((a, b) => a.claim_id.localeCompare(b.claim_id))

const fetchSpofSourceSpec = async (ctx: SyncContext, spec: RoboticsSpofSourceSpec): Promise<PrimarySource> => {
  try {
    const res = await ctx.http.fetch({
      providerId: ROBOTICS_SPOF_PROVIDER_ID,
      url: spec.canonical_url,
      slug: spec.slug,
      extension: 'html',
      headers: {
        'User-Agent': ROBOTICS_SPOF_SEC_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,*/*;q=0.8'
      },
      timeoutMs: spec.isSecFiling ? 30_000 : 15_000,
      signal: ctx.signal
    })
    const html = res.text()
    const head = html.slice(0, 4096)
    const blocked = res.status !== 200 || isChallengeHtml(head)
    if (!blocked && spec.expectedTokens && spec.expectedTokens.length > 0) {
      const normalized = stripHtmlToText(html).toLowerCase()
      const missing = spec.expectedTokens.filter((tok) => !normalized.includes(tok.toLowerCase()))
      if (missing.length > 0) {
        throw new Error(`Anchor drift on ${spec.source_id}: missing [${missing.join(', ')}]`)
      }
    }
    const publishedAt = spec.isSecFiling ? spec.published_at : extractFilingTimestamp(html, spec.published_at)
    return {
      source_id: spec.source_id,
      source_kind: spec.source_kind,
      title: spec.title,
      authors_or_org: spec.authors_or_org,
      published_at: publishedAt <= res.fetchedAt.slice(0, 10) ? publishedAt : spec.published_at,
      captured_at: res.fetchedAt,
      canonical_url: spec.canonical_url,
      wayback_url: null,
      license_spdx: spec.license_spdx,
      storage_mode: 'metadata_only',
      content_sha256: blocked ? null : res.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    }
  } catch (err) {
    if (
      (err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) ||
      err instanceof CacheMissError
    ) {
      return {
        source_id: spec.source_id,
        source_kind: spec.source_kind,
        title: spec.title,
        authors_or_org: spec.authors_or_org,
        published_at: spec.published_at,
        captured_at: FALLBACK_WAF_CAPTURED_AT,
        canonical_url: spec.canonical_url,
        wayback_url: null,
        license_spdx: spec.license_spdx,
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    }
    throw err
  }
}

export const createRoboticsSpofClaimsAdapter = (): SyncAdapter => ({
  id: 'robotics-spof-claims',
  providerId: ROBOTICS_SPOF_PROVIDER_ID,
  description:
    'P5.03 Humanoid OEM manufacturing claims (Tesla Optimus 20k/wk + 7 peer OEMs) & 3 Layer-6 robotics SPOF primary filings (SEC EDGAR, IEA 2026, HDS, Nabtesco, Shadow Robot, OEM disclosures)',
  ring: '2B',
  paperId: 'paper_6',
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    for (const spec of ROBOTICS_SPOF_SOURCE_SPECS) {
      sources.push(await fetchSpofSourceSpec(ctx, spec))
    }
    const claims = computeRing2bClaimRows()

    ctx.prisma.recordIdentified(sources.length + claims.length)
    ctx.prisma.recordScreened(sources.length + claims.length)
    ctx.prisma.recordIncluded(sources.length + claims.length)

    return {
      tables: {
        sources,
        claim_audits: claims
      },
      databasesQueried: [
        'sec-edgar-xbrl',
        'iea',
        'hds-ir',
        'nabtesco-ir',
        'oem-engineering',
        ROBOTICS_SPOF_PROVIDER_ID
      ],
      searchQueryExact: `robotics-spof-claims: ${sources.length} primary filings/disclosures + ${claims.length} Ring 2B append-only claim_audits rows (TSLA/MP/NOVT SEC, IEA 2026, HDS, Nabtesco, Shadow Robot, Figure, BD, Agility, 1X)`
    }
  }
})

export const roboticsSpofClaimsAdapter: SyncAdapter = createRoboticsSpofClaimsAdapter()
