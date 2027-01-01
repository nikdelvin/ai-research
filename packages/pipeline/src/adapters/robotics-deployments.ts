import type {
  PrimarySource,
  RoboticsDeploymentSeriesInput,
  RoboticsObservationKind,
  TrackerMethodology
} from '@ai-research/schema'
import { CacheMissError, HttpFetchError, sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const ROBOTICS_SEC_USER_AGENT = 'ai-research/0.4 (nikdelvin.dev@gmail.com)'
const ROBOTICS_ADAPTER_PROVIDER_ID = 'robotics-deployments'
const FALLBACK_WAF_CAPTURED_AT = '2026-12-27T00:00:00Z'

const HTML_ENTITY_MAP: Readonly<Record<string, string>> = {
  nbsp: ' ',
  amp: '&',
  mdash: '-',
  ndash: '-',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  quot: '"',
  apos: "'"
}

/** Strip HTML tags, scripts, styles, and decode common entities into normalized single-space text. */
export const stripHtmlToText = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_m, code: string) => {
      const n = Number.parseInt(code, 10)
      return n === 160 ? ' ' : Number.isFinite(n) && n >= 32 && n < 0x110000 ? String.fromCodePoint(n) : ' '
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const n = Number.parseInt(hex, 16)
      return n === 0xa0 ? ' ' : Number.isFinite(n) && n >= 32 && n < 0x110000 ? String.fromCodePoint(n) : ' '
    })
    .replace(/&([a-z]+);/gi, (m, name: string) => HTML_ENTITY_MAP[name.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()

/** Extract Amazon Item 1 global employee count from Form 10-K HTML (handles nbsp / &#160; entities). */
export const parseAmazon10kEmployeeCount = (html: string): number => {
  const text = stripHtmlToText(html)
  const match = text.match(/employed\s+approximately\s+([\d,]+)\s+full-time\s+and\s+part-time\s+employees/i)
  if (!match?.[1]) {
    throw new Error('Could not locate Item 1 "employed approximately X full-time and part-time employees" in 10-K HTML')
  }
  const parsed = Number.parseInt(match[1].replace(/,/g, ''), 10)
  if (!Number.isFinite(parsed) || parsed < 100_000 || parsed > 10_000_000) {
    throw new Error(`Parsed implausible Amazon 10-K employee count: ${match[1]}`)
  }
  return parsed
}

/** Verify expected IFR numeric/text anchors exist inside a live HTML press release to catch upstream drift. */
export const parseIfrHeadlineMetrics = (
  html: string,
  expectedTokens: readonly string[]
): { readonly matched: boolean; readonly missing: readonly string[] } => {
  const normalized = stripHtmlToText(html).toLowerCase()
  const missing = expectedTokens.filter((token) => !normalized.includes(token.toLowerCase()))
  return { matched: missing.length === 0, missing }
}

export interface ParsedCounterpointMetrics {
  readonly headlineUnits: number | null
  readonly cumulativeUnits: number | null
  readonly topFiveSharePct: number | null
  readonly vendorSharesPct: Readonly<Record<string, number>>
}

/** Extract headline volume, cumulative total, and top-vendor shares from Counterpoint Research insight HTML. */
export const parseCounterpointHumanoidMetrics = (html: string): ParsedCounterpointMetrics => {
  const text = stripHtmlToText(html)
  const headlineMatch =
    text.match(/(?:jumped by|exceeded|topped|reach)\s+([\d,]+)\s+units/i) ??
    text.match(/Installations\s+Reach\s+([\d,]+)\s+Units/i)
  const cumulMatch = text.match(/cumulative\s+2026\s+shipments\s+past\s+([\d,]+)\s+units/i)
  const top5Match = text.match(/top\s+five\s+(?:vendors|enterprises|players)[^.]{0,60}?(\d+(?:\.\d+)?)%/i)

  const vendorSharesPct: Record<string, number> = {}
  const vendorPatterns: readonly [string, RegExp][] = [
    ['agibot', /AGIBOT[^.]{0,90}?(\d+(?:\.\d+)?)%\s*(?:shipment\s+)?share/i],
    ['unitree-robotics', /Unitree[^.]{0,90}?(\d+(?:\.\d+)?)%\s*(?:market\s+)?share/i],
    [
      'ubtech-robotics',
      /UBTECH[^.]{0,90}?(?:third with a|fourth[^.]{0,30}?accounting for|share[^.]{0,30}?)\s*(\d+(?:\.\d+)?)%/i
    ],
    ['booster-robotics', /Booster Robotics[^.]{0,60}?(\d+(?:\.\d+)?)%\s*share/i],
    ['galbot', /Galbot[^.]{0,90}?(\d+(?:\.\d+)?)%\s*(?:market\s+)?share/i],
    ['leju-robotics', /Leju(?:\s+Robotics)?[^.]{0,90}?(\d+(?:\.\d+)?)%\s*(?:market\s+)?share/i],
    ['tesla', /Tesla[^.]{0,60}?(\d+(?:\.\d+)?)%\s*share/i]
  ]
  for (const [orgId, re] of vendorPatterns) {
    const m = text.match(re)
    if (m?.[1]) {
      const val = Number.parseFloat(m[1])
      if (Number.isFinite(val) && val > 0 && val <= 100) vendorSharesPct[orgId] = val
    }
  }

  return {
    headlineUnits: headlineMatch?.[1] ? Number.parseInt(headlineMatch[1].replace(/,/g, ''), 10) : null,
    cumulativeUnits: cumulMatch?.[1] ? Number.parseInt(cumulMatch[1].replace(/,/g, ''), 10) : null,
    topFiveSharePct: top5Match?.[1] ? Number.parseFloat(top5Match[1]) : null,
    vendorSharesPct
  }
}

const METHODOLOGY_SHORT: Readonly<Record<TrackerMethodology, string>> = {
  ifr_industrial_final: 'ifr-ind',
  ifr_industrial_preliminary: 'ifr-pre',
  ifr_industrial_forecast: 'ifr-fcst',
  ifr_service_professional: 'ifr-svc',
  ifr_humanoid_commercial_gt140cm: 'ifr-hum',
  counterpoint_humanoid_all: 'cp-hum',
  omdia_humanoid_all: 'omd-hum',
  oem_self_disclosed_amr: 'oem-amr',
  oem_self_disclosed_humanoid: 'oem-hum'
}

export const buildRoboticsRecordId = (
  methodology: TrackerMethodology,
  countryIso2: string,
  sector: string,
  period: string,
  linkedOrgId: string | null = null
): string => {
  const parts = ['rob', METHODOLOGY_SHORT[methodology], countryIso2.toLowerCase(), sector, period.toLowerCase()]
  if (linkedOrgId) parts.push(linkedOrgId)
  return sanitizeSlug(parts.join('-'), 96)
}

interface SourceSpec {
  readonly source_id: string
  readonly source_kind: PrimarySource['source_kind']
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
  readonly canonical_url: string
  readonly license_spdx: string
  readonly slug: string
  readonly headers?: Readonly<Record<string, string>>
  readonly expectedTokens?: readonly string[]
  readonly allowWafFallback?: boolean
}

const IFR_AND_TRACKER_SOURCES: readonly SourceSpec[] = [
  {
    source_id: 'src-rob-ifr-wr2026-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026: Five Million Robots now Operate in Factories Globally',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-24',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2026-global',
    expectedTokens: ['354,000', '36,219', '30,000', '655,000', '806,000']
  },
  {
    source_id: 'src-rob-ifr-wr2026-usa-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026 Press Release — United States (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-24',
    canonical_url: 'https://ifr.org/downloads/press_docs/EN-2026-SEP-24-IFR_Press_Release_WR-USA.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2026-usa-pdf'
  },
  {
    source_id: 'src-rob-ifr-wr2026-china-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026 Press Release — China (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-24',
    canonical_url: 'https://ifr.org/downloads/press_docs/EN-2026-SEP-24-IFR_Press_Release_WR-CHINA.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2026-china-pdf'
  },
  {
    source_id: 'src-rob-ifr-wr2026-eu27-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026 Press Release — European Union EU-27 (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-24',
    canonical_url: 'https://ifr.org/downloads/press_docs/EN-2026-SEP-14-IFR_Press_Release_WR-EU-27.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2026-eu27-pdf'
  },
  {
    source_id: 'src-rob-ifr-wr2026-pres-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026 Press Conference Market Presentation (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-24',
    canonical_url: 'https://ifr.org/downloads/press_docs/Market_Presentation_WR_Press_Conference_2026.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2026-pres-pdf'
  },
  {
    source_id: 'src-rob-ifr-density-2026',
    source_kind: 'policy_doc',
    title: 'IFR Robot Density 2025: Highest in South Korea, Singapore and Germany',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-11-12',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/robot-density-highest-in-south-korea-singapore-and-germany',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-density-2026',
    expectedTokens: ['1,066', '873', '469', '452', '323', '242', '193', '152', '64']
  },
  {
    source_id: 'src-rob-ifr-service-2026',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2026 Service Robots: Global Sales Surge 24%',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-09-30',
    canonical_url:
      'https://ifr.org/ifr-press-releases/news/global-sales-of-professional-service-robots-surge-24-percent',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-service-2026',
    expectedTokens: ['250,000', '117,500', '7,000', '47%']
  },
  {
    source_id: 'src-rob-ifr-us-prelim-2026',
    source_kind: 'policy_doc',
    title: 'IFR Preliminary 2025 US Results & Post-Census Robot Density (June 2026)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2026-06-18',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/us-robot-industry-returns-to-double-digit-growth',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-us-prelim-2026',
    expectedTokens: ['38,000', '307', '1,220', '449', '446', '166']
  },
  {
    source_id: 'src-rob-ifr-wr2025-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2025: Global Robot Demand in Factories Doubles Over 10 Years',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2025-09-25',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2025-global',
    expectedTokens: ['542,000', '4,664,000', '295,000', '44,500', '34,200']
  },
  {
    source_id: 'src-rob-ifr-wr2025-exec-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2025 Industrial Robots Executive Summary (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2025-09-25',
    canonical_url: 'https://ifr.org/img/worldrobotics/Executive_Summary_WR_2025_Industrial_Robots.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2025-exec-pdf'
  },
  {
    source_id: 'src-rob-ifr-wr2024-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2024: Record of 4 Million Robots Working in Factories Worldwide',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2024-09-24',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/record-of-4-million-robots-working-in-factories-worldwide',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2024-global',
    expectedTokens: ['4,281,585', '541,302', '552,946', '276,288', '46,106', '37,587']
  },
  {
    source_id: 'src-rob-ifr-density-2024',
    source_kind: 'policy_doc',
    title: 'IFR Robot Density 2023 (Pre-China NBS Census Revision): Doubled in Seven Years',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2024-11-20',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/global-robot-density-in-factories-doubled-in-seven-years',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-density-2024',
    expectedTokens: ['162', '1,012', '770', '470', '429', '419', '295']
  },
  {
    source_id: 'src-rob-ifr-wr2023-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2023: Asia Ahead of Europe and the Americas',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2023-09-26',
    canonical_url:
      'https://ifr.org/ifr-press-releases/news/world-robotics-2023-report-asia-ahead-of-europe-and-the-americas',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2023-global',
    expectedTokens: ['553,052', '290,258', '50,413', '31,716', '25,636']
  },
  {
    source_id: 'src-rob-ifr-wr2022-exec-pdf',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2022 Industrial Robots Executive Summary (PDF)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2022-10-13',
    canonical_url: 'https://ifr.org/img/worldrobotics/Executive_Summary_WR_Industrial_Robots_2022.pdf',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2022-exec-pdf'
  },
  {
    source_id: 'src-rob-ifr-wr2021-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2021: Robot Sales Rise Again (2020 Global Data)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2021-10-28',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/robot-sales-rise-again',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2021-global',
    expectedTokens: ['384,000', '3 million']
  },
  {
    source_id: 'src-rob-ifr-wr2020-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2020: Record 2.7 Million Robots Work in Factories Around the Globe',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2020-09-24',
    canonical_url:
      'https://ifr.org/ifr-press-releases/news/record-2.7-million-robots-work-in-factories-around-the-globe',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2020-global',
    expectedTokens: ['373,000', '2.7 million']
  },
  {
    source_id: 'src-rob-ifr-wr2018-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics 2018: Global Industrial Robot Sales Doubled Over Five Years',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2018-10-18',
    canonical_url:
      'https://ifr.org/ifr-press-releases/news/global-industrial-robot-sales-doubled-over-the-past-five-years',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2018-global',
    expectedTokens: ['381,000']
  },
  {
    source_id: 'src-rob-ifr-wr2016-global',
    source_kind: 'policy_doc',
    title: 'IFR World Robotics Report 2016 (2015 Baseline & 2019 Forecast)',
    authors_or_org: 'International Federation of Robotics (IFR)',
    published_at: '2016-09-29',
    canonical_url: 'https://ifr.org/ifr-press-releases/news/world-robotics-report-2016',
    license_spdx: 'Report-Attribution',
    slug: 'ifr-wr2016-global',
    expectedTokens: ['2.6 million']
  },
  {
    source_id: 'src-rob-reliamag-wr2026-summary',
    source_kind: 'media_interview',
    title: 'ReliaMag Industrial Robot ROI Guide (Corroborating IFR WR 2026 Exact Totals)',
    authors_or_org: 'ReliaMag',
    published_at: '2026-11-07',
    canonical_url: 'https://reliamag.com/topics/guides/industrial-robot-roi-payback-integration-costs',
    license_spdx: 'All-Rights-Reserved',
    slug: 'reliamag-wr2026-summary',
    expectedTokens: ['603,307', '5,079,078']
  },
  {
    source_id: 'src-rob-amzn-520k-2022',
    source_kind: 'lab_blog',
    title: 'About Amazon: 10 Years of Amazon Robotics (520,000 Robotic Drive Units)',
    authors_or_org: 'Amazon.com, Inc.',
    published_at: '2022-06-21',
    canonical_url:
      'https://www.aboutamazon.com/news/operations/10-years-of-amazon-robotics-how-robots-help-sort-packages-move-product-and-improve-safety',
    license_spdx: 'All-Rights-Reserved',
    slug: 'amzn-520k-2022',
    expectedTokens: ['520,000']
  },
  {
    source_id: 'src-rob-amzn-750k-2023',
    source_kind: 'lab_blog',
    title: 'About Amazon: New Robotics Solutions (Over 750,000 Robots)',
    authors_or_org: 'Amazon.com, Inc.',
    published_at: '2023-10-18',
    canonical_url: 'https://www.aboutamazon.com/news/operations/amazon-introduces-new-robotics-solutions',
    license_spdx: 'All-Rights-Reserved',
    slug: 'amzn-750k-2023',
    expectedTokens: ['750,000']
  },
  {
    source_id: 'src-rob-amzn-vulcan-2025',
    source_kind: 'lab_blog',
    title: 'About Amazon: Introducing Vulcan — First Robot with a Sense of Touch',
    authors_or_org: 'Amazon.com, Inc.',
    published_at: '2025-05-07',
    canonical_url: 'https://www.aboutamazon.com/news/operations/amazon-vulcan-robot-pick-stow-touch',
    license_spdx: 'All-Rights-Reserved',
    slug: 'amzn-vulcan-2025',
    expectedTokens: ['Vulcan']
  },
  {
    source_id: 'src-rob-amzn-1m-2025',
    source_kind: 'lab_blog',
    title: 'About Amazon: 1 Million Robots Deployed and DeepFleet AI Foundation Model',
    authors_or_org: 'Amazon.com, Inc.',
    published_at: '2025-06-30',
    canonical_url: 'https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model',
    license_spdx: 'All-Rights-Reserved',
    slug: 'amzn-1m-2025',
    expectedTokens: ['1 million', 'DeepFleet', '300']
  },
  {
    source_id: 'src-rob-cp-humanoid-2025',
    source_kind: 'policy_doc',
    title: 'Counterpoint Research: Global Humanoid Robot Installations Reach 16,000 Units in 2025',
    authors_or_org: 'Counterpoint Research',
    published_at: '2026-01-13',
    canonical_url:
      'https://counterpointresearch.com/en/insights/Global-Humanoid-Robot-Installations-Reach-16,000-Units-in-2025-as-Mass-Production-Picks-Pace',
    license_spdx: 'All-Rights-Reserved',
    slug: 'cp-humanoid-2025',
    expectedTokens: ['16,000', '73%', '32%', '27%']
  },
  {
    source_id: 'src-rob-cp-humanoid-h1-2026',
    source_kind: 'policy_doc',
    title: 'Counterpoint Research: Global Humanoid Robot Shipments Soar Nearly 300% YoY in H1 2026',
    authors_or_org: 'Counterpoint Research',
    published_at: '2026-08-19',
    canonical_url:
      'https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026',
    license_spdx: 'All-Rights-Reserved',
    slug: 'cp-humanoid-h1-2026',
    expectedTokens: ['22,000', '9,700', '86%', '13%', '5%']
  },
  {
    source_id: 'src-rob-cp-humanoid-q3-2026',
    source_kind: 'policy_doc',
    title: 'Counterpoint Research: Global Humanoid Robot Shipments Top 16,000 Units in Q3 2026',
    authors_or_org: 'Counterpoint Research',
    published_at: '2026-12-03',
    canonical_url:
      'https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-top-16000-units-in-q3-2026-as-service',
    license_spdx: 'All-Rights-Reserved',
    slug: 'cp-humanoid-q3-2026',
    expectedTokens: ['16,000', '38,000', '28.8%', '26.1%', '19.8%', '5.3%', '5.0%']
  },
  {
    source_id: 'src-rob-agibot-omdia-2025',
    source_kind: 'lab_blog',
    title: 'AgiBot Newsroom: Omdia Ranks AGIBOT No.1 Worldwide in Humanoid Robot Shipments in 2025',
    authors_or_org: 'AgiBot (citing Omdia General-Purpose Embodied Intelligent Robot 2026)',
    published_at: '2026-01-08',
    canonical_url: 'https://www.agibot.com/news/newsroom/omdia-ranks-agibot-no-1-worldwide-in-hum-33',
    license_spdx: 'All-Rights-Reserved',
    slug: 'agibot-omdia-2025',
    expectedTokens: ['5,168', '39%', '13,000']
  },
  {
    source_id: 'src-rob-scmp-omdia-2025',
    source_kind: 'media_interview',
    title: 'SCMP: Chinese Firms Outpace US Rivals in 2025 Humanoid Robot Shipments (Omdia Data)',
    authors_or_org: 'South China Morning Post (citing Omdia)',
    published_at: '2026-01-09',
    canonical_url:
      'https://www.scmp.com/tech/tech-trends/article/3339346/chinese-firms-outpace-us-rivals-2025-humanoid-robot-shipments-agibot-takes-lead',
    license_spdx: 'All-Rights-Reserved',
    slug: 'scmp-omdia-2025',
    allowWafFallback: true,
    expectedTokens: ['5,168', '4,200']
  }
]

interface Amazon10kSpec {
  readonly fiscalYear: string
  readonly source_id: string | null // null = reuse existing canonical src-amazon-10k-fy2025
  readonly canonical_source_id: string
  readonly published_at: string
  readonly url: string
  readonly slug: string
}

const AMAZON_10K_SPECS: readonly Amazon10kSpec[] = [
  {
    fiscalYear: '2020',
    source_id: 'src-rob-amzn-10k-fy2020',
    canonical_source_id: 'src-rob-amzn-10k-fy2020',
    published_at: '2021-02-03',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872421000004/amzn-20201231.htm',
    slug: 'amzn-10k-fy2020'
  },
  {
    fiscalYear: '2021',
    source_id: 'src-rob-amzn-10k-fy2021',
    canonical_source_id: 'src-rob-amzn-10k-fy2021',
    published_at: '2022-02-04',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872422000005/amzn-20211231.htm',
    slug: 'amzn-10k-fy2021'
  },
  {
    fiscalYear: '2022',
    source_id: 'src-rob-amzn-10k-fy2022',
    canonical_source_id: 'src-rob-amzn-10k-fy2022',
    published_at: '2023-02-03',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872423000004/amzn-20221231.htm',
    slug: 'amzn-10k-fy2022'
  },
  {
    fiscalYear: '2023',
    source_id: 'src-rob-amzn-10k-fy2023',
    canonical_source_id: 'src-rob-amzn-10k-fy2023',
    published_at: '2024-02-02',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872424000008/amzn-20231231.htm',
    slug: 'amzn-10k-fy2023'
  },
  {
    fiscalYear: '2024',
    source_id: 'src-rob-amzn-10k-fy2024',
    canonical_source_id: 'src-rob-amzn-10k-fy2024',
    published_at: '2025-02-07',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872425000004/amzn-20241231.htm',
    slug: 'amzn-10k-fy2024'
  },
  {
    fiscalYear: '2025',
    source_id: null,
    canonical_source_id: 'src-amazon-10k-fy2025',
    published_at: '2026-02-06',
    url: 'https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm',
    slug: 'amzn-10k-fy2025'
  }
]

const AMAZON_AMR_MILESTONES: Readonly<
  Record<string, { readonly fleet: number; readonly source_id: string; readonly note: string }>
> = {
  '2022': {
    fleet: 520_000,
    source_id: 'src-rob-amzn-520k-2022',
    note: 'About Amazon (2022-06-21): >520,000 robotic drive units globally; paired with FY2022 SEC 10-K Item 1 global headcount (src-rob-amzn-10k-fy2022; includes AWS/corporate staff, diluting pure fulfillment worker denominator).'
  },
  '2023': {
    fleet: 750_000,
    source_id: 'src-rob-amzn-750k-2023',
    note: 'About Amazon (2023-10-18): >750,000 mobile robots globally; paired with FY2023 SEC 10-K Item 1 global headcount (src-rob-amzn-10k-fy2023; includes AWS/corporate staff).'
  },
  '2025': {
    fleet: 1_000_000,
    source_id: 'src-rob-amzn-1m-2025',
    note: 'About Amazon (2025-06-30): 1,000,000th robot deployed across >300 facilities + DeepFleet AI model (+10% fleet travel efficiency); paired with FY2025 SEC 10-K Item 1 global headcount (src-amazon-10k-fy2025; includes AWS/corporate staff).'
  }
}

const round1 = (val: number): number => Math.round(val * 10) / 10

interface RowInput {
  readonly country_iso2: string
  readonly sector: RoboticsDeploymentSeriesInput['sector']
  readonly robot_category: RoboticsDeploymentSeriesInput['robot_category']
  readonly period: string
  readonly tracker_methodology: TrackerMethodology
  readonly observation_kind: RoboticsObservationKind
  readonly annual_installations_units?: number | null
  readonly operational_stock_units?: number | null
  readonly robot_density_per_10k_workers?: number | null
  readonly market_share_pct?: number | null
  readonly linked_headcount_units?: number | null
  readonly methodology_break_flag?: boolean
  readonly linked_org_id?: string | null
  readonly notes: string
  readonly source_id: string
}

const makeRow = (r: RowInput): RoboticsDeploymentSeriesInput => ({
  record_id: buildRoboticsRecordId(r.tracker_methodology, r.country_iso2, r.sector, r.period, r.linked_org_id ?? null),
  country_iso2: r.country_iso2,
  sector: r.sector,
  robot_category: r.robot_category,
  period: r.period,
  tracker_methodology: r.tracker_methodology,
  observation_kind: r.observation_kind,
  annual_installations_units: r.annual_installations_units ?? null,
  operational_stock_units: r.operational_stock_units ?? null,
  robot_density_per_10k_workers: r.robot_density_per_10k_workers ?? null,
  market_share_pct: r.market_share_pct ?? null,
  linked_headcount_units: r.linked_headcount_units ?? null,
  methodology_break_flag: r.methodology_break_flag ?? false,
  linked_org_id: r.linked_org_id ?? null,
  notes: r.notes,
  source_id: r.source_id
})

const buildStaticIfrAndTrackerRows = (
  cp2025: ParsedCounterpointMetrics,
  cpH12026: ParsedCounterpointMetrics,
  cpQ32026: ParsedCounterpointMetrics
): RoboticsDeploymentSeriesInput[] => [
  // Stream 1A — Global industrial installations & operational stock (2015–2025 + 2026/2029 official forecast)
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2015',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 254_000,
    notes: 'IFR WR 2016 baseline (~254,000 units per IFR WR 2020 Executive Summary).',
    source_id: 'src-rob-ifr-wr2016-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2017',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 381_000,
    notes: 'IFR WR 2018 press release: 381,000 global installations in 2017 (+30% YoY; $16.2B hardware value).',
    source_id: 'src-rob-ifr-wr2018-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2019',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 373_000,
    operational_stock_units: 2_700_000,
    notes: 'IFR WR 2020 press release: 373,000 installations (-12% vs 2018) and 2.7M operational stock (+12% YoY).',
    source_id: 'src-rob-ifr-wr2020-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2020',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 384_000,
    operational_stock_units: 3_000_000,
    notes:
      'IFR WR 2021 press release: 384,000 installations (+0.5% during pandemic) and 3.0M operational stock (+10% YoY).',
    source_id: 'src-rob-ifr-wr2021-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2021',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 517_385,
    operational_stock_units: 3_500_000,
    notes: 'IFR WR 2022 Executive Summary: first year >500k installs (517,385, +31% YoY); ~3.5M operational stock.',
    source_id: 'src-rob-ifr-wr2022-exec-pdf'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2022',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 552_946,
    notes: 'IFR WR 2024 restated final for 2022 (552,946 units; WR 2023 prelim was 553,052).',
    source_id: 'src-rob-ifr-wr2024-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 541_302,
    operational_stock_units: 4_281_585,
    robot_density_per_10k_workers: 162,
    methodology_break_flag: true,
    notes:
      'IFR WR 2024: 541,302 installs and 4,281,585 stock. Density 162 is pre-China NBS census revision (EU 219, North America 197, Asia 182; see 2025 density 152 break).',
    source_id: 'src-rob-ifr-wr2024-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 542_076,
    operational_stock_units: 4_664_000,
    notes:
      'IFR WR 2025 Executive Summary & press release: 542,076 exact installations and 4,664,000 operational stock (+9% YoY).',
    source_id: 'src-rob-ifr-wr2025-exec-pdf'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 603_307,
    operational_stock_units: 5_079_078,
    robot_density_per_10k_workers: 152,
    methodology_break_flag: true,
    notes:
      'IFR WR 2026: first year >600k installs (603,307, +11% YoY, $18.6B per ReliaMag summary) & 5,079,078 operational stock (+9% YoY). Density 152 reflects China NBS 5th Economic Census denominator revision (regional: EU-27 240, North America 214, Asia 144).',
    source_id: 'src-rob-reliamag-wr2026-summary'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2026',
    tracker_methodology: 'ifr_industrial_forecast',
    observation_kind: 'official_forecast',
    annual_installations_units: 655_000,
    notes: 'IFR WR 2026 official projection: +9% YoY to 655,000 installations in 2026.',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2029',
    tracker_methodology: 'ifr_industrial_forecast',
    observation_kind: 'official_forecast',
    annual_installations_units: 806_000,
    notes: 'IFR WR 2026 official medium-term forecast: 806,000 global industrial installations in 2029.',
    source_id: 'src-rob-ifr-wr2026-global'
  }),

  // Stream 1B — Major country installations, stock & robot densities (2022–2025)
  makeRow({
    country_iso2: 'CN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2022',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 290_144,
    robot_density_per_10k_workers: 402,
    methodology_break_flag: true,
    notes:
      'IFR WR 2024 restated China 2022 installs (290,144; WR 2023 prelim was 290,258). Pre-NBS census density 402.',
    source_id: 'src-rob-ifr-wr2023-global'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 276_288,
    operational_stock_units: 1_755_132,
    robot_density_per_10k_workers: 470,
    market_share_pct: 51,
    methodology_break_flag: true,
    notes:
      'IFR WR 2024: 276,288 installs (51% global share), stock ~1.8M (note: exact WR 2024 text "just shy of 1.8M"; pre-census density 470 per 10k above-scale workers — DO NOT splice against NBS census-revised 166/193 without break flag).',
    source_id: 'src-rob-ifr-density-2024'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 295_000,
    operational_stock_units: 2_000_000,
    market_share_pct: 54,
    notes: 'IFR WR 2025: 295,000 installs (54% global share; domestic Chinese OEM share 57%), stock exceeded 2M units.',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    robot_density_per_10k_workers: 166,
    methodology_break_flag: true,
    notes:
      'IFR 2026-06-18 release (NBS 5th National Economic Census denominator break): China manufacturing robot density revised to 166 per 10k employees (down from pre-revision 470 due to broader census employment denominator, NOT de-automation).',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 354_000,
    robot_density_per_10k_workers: 193,
    market_share_pct: 59,
    methodology_break_flag: true,
    notes:
      'IFR WR 2026: 354,000 installs (+20% YoY, 59% global share; domestic OEMs 195,000 = 55% share). Census-revised density 193 (rank #19 globally, +147% over 2020-2025 harmonized series; DO NOT compare raw to pre-revision 2023=470).',
    source_id: 'src-rob-ifr-density-2026'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'electronics',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 96_400,
    market_share_pct: 27,
    notes:
      'IFR WR 2026 China PDF: electrical & electronics industry installed 96,400 robots (+16% YoY, 27% of China total).',
    source_id: 'src-rob-ifr-wr2026-china-pdf'
  }),
  makeRow({
    country_iso2: 'CN',
    sector: 'automotive',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 78_900,
    notes: 'IFR WR 2026 China PDF: automotive industry reached peak 78,900 installations (+38% YoY).',
    source_id: 'src-rob-ifr-wr2026-china-pdf'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 37_587,
    robot_density_per_10k_workers: 295,
    notes: 'IFR WR 2024: 37,587 installations (-5% YoY, 68% of Americas); density 295 (rank #10 globally).',
    source_id: 'src-rob-ifr-wr2024-global'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 34_200,
    notes: 'IFR WR 2025: 34,200 installations (-9% YoY, 68% of Americas).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    robot_density_per_10k_workers: 307,
    notes: 'IFR 2026-06-18 preliminary release: US manufacturing density 307 (rank #8 globally).',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    annual_installations_units: 38_000,
    notes: 'IFR 2026-06-18 preliminary US count (38,000, +11% YoY); finalized at 38,400 in WR 2026 USA PDF.',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 38_400,
    robot_density_per_10k_workers: 323,
    notes:
      'IFR WR 2026 USA PDF: 38,400 installations (+12% YoY), overtaking Japan (36,219) as #2 global market. Density 323 (rank #8 globally, 2026-11-12 release).',
    source_id: 'src-rob-ifr-wr2026-usa-pdf'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'automotive',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 13_000,
    notes: 'IFR WR 2026 USA PDF: US automotive industry installed 13,000 robots (-1% YoY).',
    source_id: 'src-rob-ifr-wr2026-usa-pdf'
  }),
  makeRow({
    country_iso2: 'US',
    sector: 'food_beverage',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 2_900,
    notes: 'IFR WR 2026 USA PDF: US food & beverage surged +30% YoY to 2,900 installations.',
    source_id: 'src-rob-ifr-wr2026-usa-pdf'
  }),
  makeRow({
    country_iso2: 'JP',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2022',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 50_435,
    notes: 'IFR WR 2024 restated Japan 2022 installs (50,435; WR 2023 prelim was 50,413).',
    source_id: 'src-rob-ifr-wr2024-global'
  }),
  makeRow({
    country_iso2: 'JP',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 46_106,
    robot_density_per_10k_workers: 419,
    notes: 'IFR WR 2024: 46,106 installs (-9% YoY); density 419 (rank #5 globally).',
    source_id: 'src-rob-ifr-wr2024-global'
  }),
  makeRow({
    country_iso2: 'JP',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 44_500,
    operational_stock_units: 450_530,
    notes:
      'IFR WR 2025: 44,500 installs (-4% YoY); Executive Summary exact operational stock 450,530 (10% of global stock).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'JP',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    robot_density_per_10k_workers: 446,
    notes: 'IFR 2026-06-18 release: Japan preliminary manufacturing density 446.',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'JP',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 36_219,
    robot_density_per_10k_workers: 452,
    notes:
      'IFR WR 2026: 36,219 installs (-19% YoY), falling to #3 behind China and US; density 452 (rank #4 globally).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'KR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    robot_density_per_10k_workers: 1_012,
    notes: 'IFR 2024 density release: South Korea #1 globally at 1,012 robots per 10,000 manufacturing employees.',
    source_id: 'src-rob-ifr-density-2024'
  }),
  makeRow({
    country_iso2: 'KR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 30_600,
    notes: 'IFR WR 2025: 30,600 installs (-3% YoY, #4 globally).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'KR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    robot_density_per_10k_workers: 1_220,
    notes: 'IFR 2026-06-18 release: South Korea preliminary manufacturing density 1,220.',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'KR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 30_000,
    robot_density_per_10k_workers: 1_066,
    notes: 'IFR WR 2026: 30,000 installs (-1% YoY, #4 globally); #1 density at 1,066 per 10k manufacturing workers.',
    source_id: 'src-rob-ifr-density-2026'
  }),
  makeRow({
    country_iso2: 'SG',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    robot_density_per_10k_workers: 770,
    notes: 'IFR 2024 density release: Singapore #2 globally at 770 robots per 10k manufacturing employees.',
    source_id: 'src-rob-ifr-density-2024'
  }),
  makeRow({
    country_iso2: 'SG',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    robot_density_per_10k_workers: 873,
    notes: 'IFR 2026-11-12 density release: Singapore #2 globally at 873 robots per 10k manufacturing employees.',
    source_id: 'src-rob-ifr-density-2026'
  }),
  makeRow({
    country_iso2: 'DE',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2023',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    robot_density_per_10k_workers: 429,
    notes:
      'IFR 2024 density release: Germany #4 globally (pre-CN revision) at 429 robots per 10k manufacturing employees.',
    source_id: 'src-rob-ifr-density-2024'
  }),
  makeRow({
    country_iso2: 'DE',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 26_982,
    notes: 'IFR WR 2025: Germany exact 26,982 installs (-5% YoY, 32% of Europe, #5 globally).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'DE',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_preliminary',
    observation_kind: 'actual_preliminary',
    robot_density_per_10k_workers: 449,
    notes: 'IFR 2026-06-18 release: Germany preliminary manufacturing density 449.',
    source_id: 'src-rob-ifr-us-prelim-2026'
  }),
  makeRow({
    country_iso2: 'DE',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 25_000,
    robot_density_per_10k_workers: 469,
    market_share_pct: 41,
    notes:
      'IFR WR 2026: "fewer than 25,000" installs (upper-bound rounded figure; -8% YoY, 41% of EU-27 share; EU-27 total stock 712,000 per EU-27 PDF); density 469 (#3 globally).',
    source_id: 'src-rob-ifr-wr2026-eu27-pdf'
  }),
  makeRow({
    country_iso2: 'IN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 9_100,
    notes: 'IFR WR 2025: India 9,100 installs (+7% YoY, #6 globally; 45% automotive).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'IN',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 10_500,
    notes: 'IFR WR 2026: "almost 10,500" installs (+15% YoY, #6 globally; 27% CAGR 2020-2025).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'IT',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2024',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 8_783,
    notes: 'IFR WR 2025: Italy exact 8,783 installs (-16% YoY, #2 in Europe).',
    source_id: 'src-rob-ifr-wr2025-global'
  }),
  makeRow({
    country_iso2: 'IT',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 7_800,
    notes: 'IFR WR 2026: "about 7,800" installs (-11% YoY, #2 in Europe).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'FR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 4_500,
    notes: 'IFR WR 2026: "almost 4,500" installs (-8% YoY, #3 in Europe).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'ES',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 4_300,
    notes: 'IFR WR 2026: "about 4,300" installs (-15% YoY, #4 in Europe).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'MX',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 5_200,
    robot_density_per_10k_workers: 64,
    notes: 'IFR WR 2026: "fewer than 5,200" installs (-7% YoY); manufacturing density 64 per 10k employees.',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'CA',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 4_000,
    robot_density_per_10k_workers: 242,
    notes: 'IFR WR 2026: "almost 4,000" installs (+5% YoY, +9% CAGR 2020-2025); density 242 per 10k employees.',
    source_id: 'src-rob-ifr-wr2026-global'
  }),
  makeRow({
    country_iso2: 'BR',
    sector: 'all_industries',
    robot_category: 'industrial_all',
    period: '2025',
    tracker_methodology: 'ifr_industrial_final',
    observation_kind: 'actual_final',
    annual_installations_units: 4_300,
    notes:
      'IFR WR 2026: "almost 4,300" installs (+38% YoY; automotive +212% to ~2,100 driven by Chinese EV OEM plants).',
    source_id: 'src-rob-ifr-wr2026-global'
  }),

  // Stream 3A — IFR Professional Service Robots & Commercial Full-Size (>140 cm) Humanoids (2025)
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'service_professional',
    period: '2025',
    tracker_methodology: 'ifr_service_professional',
    observation_kind: 'actual_final',
    annual_installations_units: 250_000,
    notes:
      'IFR WR 2026 Service Robots (2026-09-30): ~250,000 professional service robots (+24% YoY); separately 8,400 surgical (+57%) and 34.2M consumer (+37%).',
    source_id: 'src-rob-ifr-service-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'warehousing_logistics',
    robot_category: 'service_professional',
    period: '2025',
    tracker_methodology: 'ifr_service_professional',
    observation_kind: 'actual_final',
    annual_installations_units: 117_500,
    market_share_pct: 47,
    notes:
      'IFR WR 2026 Service Robots: 117,500 transportation & logistics robots (+21% YoY, 47% of professional service robot sales).',
    source_id: 'src-rob-ifr-service-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'commercial_service',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'ifr_humanoid_commercial_gt140cm',
    observation_kind: 'actual_final',
    annual_installations_units: 7_000,
    notes:
      'IFR WR 2026 Service Robots (strictest scope): ~7,000 full-size humanoids (>140 cm) for commercial/professional use EXCLUDING R&D and entertainment. Only 1.16% of 603,307 industrial robot installs.',
    source_id: 'src-rob-ifr-service-2026'
  }),

  // Stream 3B — Counterpoint Research Humanoid Trackers (2025, H1 2026, Q3 2026, 9M 2026; non-pooled!)
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: cp2025.headlineUnits ?? 16_000,
    notes:
      'Counterpoint Research (broad scope incl. R&D, education, data collection & entertainment): ~16,000 global installations in 2025 (China >80%; top 5 vendors = 73%). Do NOT pool with IFR >140 cm commercial-only (~7,000).',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cp2025.vendorSharesPct.agibot ?? 32,
    linked_org_id: 'agibot',
    notes:
      'Counterpoint 2025: AgiBot ranked #1 with nearly 32% share (>5,000 rolled out from Shanghai factory). Unit count omitted on vendor row because Counterpoint reports share % rather than exact calendar-year integer.',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cp2025.vendorSharesPct['unitree-robotics'] ?? 27,
    linked_org_id: 'unitree-robotics',
    notes: 'Counterpoint 2025: Unitree ranked #2 with 27% share.',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: 5,
    linked_org_id: 'ubtech-robotics',
    notes: 'Counterpoint 2025: UBTECH ranked #3 ("marginally over 5%" share).',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: 5,
    linked_org_id: 'leju-robotics',
    notes: 'Counterpoint 2025: Leju Robotics captured 5% share.',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: 5,
    linked_org_id: 'tesla',
    notes:
      'Counterpoint 2025: Tesla ranked #5 ("nearly 5%" share, Optimus Gen 2/2.5 ramp; ~800 implied at 5% of 16,000, consistent with platforms.yaml ~1,000 verified internal/pilot baseline).',
    source_id: 'src-rob-cp-humanoid-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: cpH12026.headlineUnits ?? 22_000,
    notes:
      'Counterpoint H1 2026: >22,000 shipments (+~300% YoY; top 5 = 86%). Applications: >60% entertainment/performance & data production/R&D, ~19% service/guidance, 13% intelligent manufacturing, 5% warehousing/logistics.',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 9_700,
    market_share_pct: 43,
    linked_org_id: 'agibot',
    notes: 'Counterpoint H1 2026: AgiBot #1 with ~9,700 units (>43% share).',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 7_000,
    market_share_pct: 31,
    linked_org_id: 'unitree-robotics',
    notes: 'Counterpoint H1 2026: Unitree #2 with >7,000 units (31% share, primarily G1 R&D/education).',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 1_100,
    market_share_pct: 5,
    linked_org_id: 'galbot',
    notes: 'Counterpoint H1 2026: Galbot #3 with >1,100 units (~5% share).',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 1_000,
    market_share_pct: 4.4,
    linked_org_id: 'ubtech-robotics',
    notes: 'Counterpoint H1 2026: UBTECH #4 ("thousand-unit level", 4.4% share).',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-H1',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 650,
    market_share_pct: 2.9,
    linked_org_id: 'leju-robotics',
    notes: 'Counterpoint H1 2026: Leju Robotics #5 with 650 units (2.9% share).',
    source_id: 'src-rob-cp-humanoid-h1-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: cpQ32026.headlineUnits ?? 16_000,
    notes:
      'Counterpoint Q3 2026: >16,000 quarterly shipments (top 5 = 85%). Service/guidance scenarios supplied most incremental volume.',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cpQ32026.vendorSharesPct.agibot ?? 28.8,
    linked_org_id: 'agibot',
    notes: 'Counterpoint Q3 2026: AgiBot #1 with 28.8% share.',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cpQ32026.vendorSharesPct['unitree-robotics'] ?? 26.1,
    linked_org_id: 'unitree-robotics',
    notes: 'Counterpoint Q3 2026: Unitree #2 with 26.1% share (skewed toward R&D, education, and entertainment).',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cpQ32026.vendorSharesPct['ubtech-robotics'] ?? 19.8,
    linked_org_id: 'ubtech-robotics',
    notes: 'Counterpoint Q3 2026: UBTECH #3 with 19.8% share (Walker S + U1 bionic service lineup).',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cpQ32026.vendorSharesPct['booster-robotics'] ?? 5.3,
    linked_org_id: 'booster-robotics',
    notes: 'Counterpoint Q3 2026: Booster Robotics #4 with 5.3% share (developer/education/competitions).',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-Q3',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    market_share_pct: cpQ32026.vendorSharesPct.galbot ?? 5.0,
    linked_org_id: 'galbot',
    notes: 'Counterpoint Q3 2026: Galbot #5 with 5.0% share (unmanned retail Galaxy Space Capsule & Meituan pharmacy).',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2026-9M',
    tracker_methodology: 'counterpoint_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: cpQ32026.cumulativeUnits ?? 38_000,
    notes:
      'Counterpoint 9M 2026 cumulative shipments: >38,000 units (~6.3% of 2025 IFR industrial flow, <0.75% of 5.079M industrial stock).',
    source_id: 'src-rob-cp-humanoid-q3-2026'
  }),

  // Stream 3C — Omdia 2025 Humanoid Cross-Check (strictly isolated tracker_methodology!)
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'omdia_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 13_317,
    notes:
      'Omdia General-Purpose Embodied Intelligent Robot 2026 (cross-checked via AgiBot 2026-01-08 release "~13,000" & SCMP 2026-01-09; rounded as 13,317-13,318 across trade summaries). Strictly isolated from IFR (~7,000) and Counterpoint (~16,000).',
    source_id: 'src-rob-agibot-omdia-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'omdia_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 5_168,
    market_share_pct: 39,
    linked_org_id: 'agibot',
    notes:
      'Omdia 2025 (verified on AgiBot 2026-01-08 release & SCMP 2026-01-09): AgiBot #1 with 5,168 shipments (~38-39% share).',
    source_id: 'src-rob-agibot-omdia-2025'
  }),
  makeRow({
    country_iso2: 'GLOBAL',
    sector: 'all_industries',
    robot_category: 'humanoid_fullsize',
    period: '2025',
    tracker_methodology: 'omdia_humanoid_all',
    observation_kind: 'tracker_estimate',
    annual_installations_units: 4_200,
    market_share_pct: 32,
    linked_org_id: 'unitree-robotics',
    notes: 'Omdia 2025 (verified on SCMP 2026-01-09): Unitree #2 with 4,200 shipments (32% share).',
    source_id: 'src-rob-scmp-omdia-2025'
  })
]

const fetchSourceSpec = async (
  ctx: SyncContext,
  spec: SourceSpec
): Promise<{ readonly source: PrimarySource; readonly html: string | null }> => {
  try {
    const res = await ctx.http.fetch({
      providerId: ROBOTICS_ADAPTER_PROVIDER_ID,
      url: spec.canonical_url,
      slug: spec.slug,
      headers: spec.headers,
      signal: ctx.signal
    })
    const isHtml = (res.contentType ?? '').includes('html') || spec.canonical_url.endsWith('.htm')
    const html = isHtml ? res.text() : null
    if (html && spec.expectedTokens && spec.expectedTokens.length > 0) {
      const check = parseIfrHeadlineMetrics(html, spec.expectedTokens)
      if (!check.matched) {
        throw new Error(
          `Upstream anchor drift in ${spec.source_id} (${spec.canonical_url}); missing: ${check.missing.join(', ')}`
        )
      }
    }
    return {
      source: {
        source_id: spec.source_id,
        source_kind: spec.source_kind,
        title: spec.title,
        authors_or_org: spec.authors_or_org,
        published_at: spec.published_at,
        captured_at: res.fetchedAt,
        canonical_url: spec.canonical_url,
        wayback_url: null,
        license_spdx: spec.license_spdx,
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      html
    }
  } catch (err) {
    if (
      spec.allowWafFallback &&
      ((err instanceof HttpFetchError && (err.status === 403 || err.status === 429)) || err instanceof CacheMissError)
    ) {
      return {
        source: {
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
        },
        html: null
      }
    }
    throw err
  }
}

export const roboticsDeploymentsAdapter: SyncAdapter = {
  id: 'robotics-deployments',
  providerId: 'ifr-world-robotics',
  description:
    'Zero-auth 3-stream Ring 2B robotics adapter: IFR World Robotics industrial/density/service-robots, Amazon Robotics AMR + SEC 10-K headcount, and isolated humanoid shipment trackers (IFR/Omdia/Counterpoint).',
  ring: '2B',
  paperId: 'paper_6',
  run: async (ctx) => {
    const sources: PrimarySource[] = []
    const htmlBySourceId = new Map<string, string>()

    ctx.prisma.addDatabase('ifr-world-robotics')
    ctx.prisma.addDatabase('aboutamazon-robotics')
    ctx.prisma.addDatabase('sec-edgar-10k-html')
    ctx.prisma.addDatabase('humanoid-shipment-trackers')

    for (const spec of IFR_AND_TRACKER_SOURCES) {
      const { source, html } = await fetchSourceSpec(ctx, spec)
      sources.push(source)
      if (html !== null) htmlBySourceId.set(spec.source_id, html)
    }

    const amazonRows: RoboticsDeploymentSeriesInput[] = []
    for (const fy of AMAZON_10K_SPECS) {
      const res = await ctx.http.fetch({
        providerId: ROBOTICS_ADAPTER_PROVIDER_ID,
        url: fy.url,
        slug: fy.slug,
        extension: 'htm',
        headers: { 'User-Agent': ROBOTICS_SEC_USER_AGENT },
        signal: ctx.signal
      })
      const employees = parseAmazon10kEmployeeCount(res.text())

      if (fy.source_id !== null) {
        sources.push({
          source_id: fy.source_id,
          source_kind: 'sec_filing',
          title: `Amazon.com, Inc. Form 10-K (FY${fy.fiscalYear}, ended December 31, ${fy.fiscalYear})`,
          authors_or_org: 'Amazon.com, Inc. (SEC EDGAR CIK 0001018724)',
          published_at: fy.published_at,
          captured_at: res.fetchedAt,
          canonical_url: fy.url,
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      }

      const milestone = AMAZON_AMR_MILESTONES[fy.fiscalYear]
      if (milestone) {
        amazonRows.push(
          makeRow({
            country_iso2: 'GLOBAL',
            sector: 'warehousing_logistics',
            robot_category: 'warehouse_amr',
            period: fy.fiscalYear,
            tracker_methodology: 'oem_self_disclosed_amr',
            observation_kind: 'oem_disclosed',
            operational_stock_units: milestone.fleet,
            linked_headcount_units: employees,
            robot_density_per_10k_workers: round1((milestone.fleet / employees) * 10_000),
            linked_org_id: 'amazon',
            notes: milestone.note,
            source_id: milestone.source_id
          })
        )
      } else {
        amazonRows.push(
          makeRow({
            country_iso2: 'GLOBAL',
            sector: 'warehousing_logistics',
            robot_category: 'warehouse_amr',
            period: fy.fiscalYear,
            tracker_methodology: 'oem_self_disclosed_amr',
            observation_kind: 'oem_disclosed',
            linked_headcount_units: employees,
            linked_org_id: 'amazon',
            notes: `Amazon SEC FY${fy.fiscalYear} Form 10-K Item 1 global full-time & part-time employees (${employees.toLocaleString('en-US')}); no distinct warehouse AMR milestone disclosed in this calendar year. Note: corporate-wide headcount includes AWS/corporate staff.`,
            source_id: fy.canonical_source_id
          })
        )
      }
    }

    const cp2025Parsed = parseCounterpointHumanoidMetrics(htmlBySourceId.get('src-rob-cp-humanoid-2025') ?? '')
    const cpH1Parsed = parseCounterpointHumanoidMetrics(htmlBySourceId.get('src-rob-cp-humanoid-h1-2026') ?? '')
    const cpQ3Parsed = parseCounterpointHumanoidMetrics(htmlBySourceId.get('src-rob-cp-humanoid-q3-2026') ?? '')

    const deployments = [...buildStaticIfrAndTrackerRows(cp2025Parsed, cpH1Parsed, cpQ3Parsed), ...amazonRows].sort(
      (a, b) => a.record_id.localeCompare(b.record_id)
    )
    const sortedSources = [...sources].sort((a, b) => a.source_id.localeCompare(b.source_id))

    ctx.prisma.recordIdentified(sortedSources.length + deployments.length)
    ctx.prisma.recordScreened(sortedSources.length + deployments.length)
    ctx.prisma.recordIncluded(sortedSources.length + deployments.length)

    return {
      searchQueryExact:
        'IFR World Robotics 2016-2026 HTML/PDF + Amazon Robotics AboutAmazon/SEC 10-K FY2020-FY2025 + Counterpoint 2025/H1-2026/Q3-2026 + Omdia 2025 cross-check',
      tables: {
        sources: sortedSources,
        robotics_deployments: deployments
      }
    }
  }
}
