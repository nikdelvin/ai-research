import type { PrimarySource, SociologyIndicator } from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const CF_YIR_2026_DATA_BASE_URL = 'https://radar.cloudflare.com/year-in-review/2026/data'
export const CF_RADAR_V4_BOT_CLASS_URL =
  'https://api.cloudflare.com/client/v4/radar/http/summary/bot_class?dateRange=7d'
export const C2PA_CONFORMING_PRODUCTS_URL =
  'https://raw.githubusercontent.com/c2pa-org/conformance-public/main/conforming-products/conforming-products-list.json'
export const C2PA_TRUST_LIST_PEM_URL =
  'https://raw.githubusercontent.com/c2pa-org/conformance-public/main/trust-list/C2PA-TRUST-LIST.pem'
export const CF_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const round2 = (n: number): number => Math.round(n * 100) / 100

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export interface ImpervaAnnualPoint {
  readonly trafficYear: string
  readonly reportEditionYear: number
  readonly totalAutomatedPct: number
  readonly badBotPct: number
  readonly goodBotPct: number
  readonly humanPct: number
}

/**
 * Verified annual traffic-year statistics published across Imperva (Thales) 2019–2026 Annual Bad Bot Reports.
 * Each row is indexed by measured traffic year (e.g., 2024 traffic published in the 2025 Bad Bot Report).
 */
export const IMPERVA_BAD_BOT_ANNUAL_SERIES: readonly ImpervaAnnualPoint[] = [
  {
    trafficYear: '2018',
    reportEditionYear: 2019,
    totalAutomatedPct: 37.9,
    badBotPct: 20.4,
    goodBotPct: 17.5,
    humanPct: 62.1
  },
  {
    trafficYear: '2019',
    reportEditionYear: 2020,
    totalAutomatedPct: 37.2,
    badBotPct: 24.1,
    goodBotPct: 13.1,
    humanPct: 62.8
  },
  {
    trafficYear: '2020',
    reportEditionYear: 2021,
    totalAutomatedPct: 40.8,
    badBotPct: 25.6,
    goodBotPct: 15.2,
    humanPct: 59.2
  },
  {
    trafficYear: '2021',
    reportEditionYear: 2022,
    totalAutomatedPct: 42.3,
    badBotPct: 27.7,
    goodBotPct: 14.6,
    humanPct: 57.7
  },
  {
    trafficYear: '2022',
    reportEditionYear: 2023,
    totalAutomatedPct: 47.4,
    badBotPct: 30.2,
    goodBotPct: 17.3,
    humanPct: 52.6
  },
  {
    trafficYear: '2023',
    reportEditionYear: 2024,
    totalAutomatedPct: 49.6,
    badBotPct: 32.0,
    goodBotPct: 17.6,
    humanPct: 50.4
  },
  {
    trafficYear: '2024',
    reportEditionYear: 2025,
    totalAutomatedPct: 51.0,
    badBotPct: 37.0,
    goodBotPct: 14.0,
    humanPct: 49.0
  },
  {
    trafficYear: '2025',
    reportEditionYear: 2026,
    totalAutomatedPct: 53.0,
    badBotPct: 40.0,
    goodBotPct: 13.0,
    humanPct: 47.0
  }
]

interface CfBotSharePayload {
  readonly start?: string
  readonly end?: string
  readonly bot?: number
  readonly human?: number
}

interface CfTrafficSeries {
  readonly time?: readonly number[]
  readonly humans?: readonly (number | null)[]
  readonly bots?: readonly (number | null)[]
}

interface CfGrowthSeries {
  readonly humans?: readonly (number | null)[]
  readonly bots?: readonly (number | null)[]
  readonly total?: readonly (number | null)[]
  readonly end?: {
    readonly humans?: number | null
    readonly bots?: number | null
    readonly total?: number | null
  }
}

export interface CfTrafficPayload {
  readonly start_week?: string
  readonly end_week?: string
  readonly requests?: CfTrafficSeries
  readonly growth?: CfGrowthSeries
  readonly requests_html?: CfTrafficSeries
  readonly growth_html?: CfGrowthSeries
}

interface CfBotMonthlyPoint {
  readonly month: string
  readonly 'monthly-share': number
}

interface CfBotCategoryEntry {
  readonly category: string
  readonly rank: number
  readonly 'total-share': number
  readonly months: readonly CfBotMonthlyPoint[]
}

interface CfBotOperatorEntry {
  readonly operator: string
  readonly rank: number
  readonly 'total-share': number
  readonly 'q1-avg-share'?: number
  readonly 'q4-avg-share'?: number
  readonly months: readonly CfBotMonthlyPoint[]
}

interface CfAgentReadinessPayload {
  readonly cards?: readonly {
    readonly name: string
    readonly series: readonly {
      readonly industry: string
      readonly data: readonly { readonly time: string; readonly value: number }[]
    }[]
  }[]
}

export interface C2paProductEntry {
  readonly recordId?: string
  readonly applicant?: string
  readonly status?: string
  readonly product?: {
    readonly productType?: string
    readonly assurance?: {
      readonly maxAssuranceLevel?: number
    }
  }
  readonly dates?: {
    readonly creation?: string
    readonly conformance?: string
  }
}

export interface CfTrafficSummary {
  readonly monthlyAllHttpBotSharePct: readonly { readonly month: string; readonly pct: number }[]
  readonly monthlyHtmlBotSharePct: readonly { readonly month: string; readonly pct: number }[]
  readonly growthAllHttpHumansPct: number | null
  readonly growthAllHttpBotsPct: number | null
  readonly growthHtmlHumansPct: number | null
  readonly growthHtmlBotsPct: number | null
}

const lastFinite = (arr: readonly (number | null)[] | undefined): number | null => {
  if (!arr) return null
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    const v = arr[i]
    if (typeof v === 'number' && Number.isFinite(v)) return round2(v)
  }
  return null
}

const computeMonthlyBotShares = (
  series: CfTrafficSeries | undefined
): { readonly month: string; readonly pct: number }[] => {
  if (!series?.time || !series.humans || !series.bots) return []
  const buckets = new Map<string, number[]>()
  const len = Math.min(series.time.length, series.humans.length, series.bots.length)
  for (let i = 0; i < len; i += 1) {
    const ts = series.time[i]
    const h = series.humans[i]
    const b = series.bots[i]
    if (typeof ts !== 'number' || typeof h !== 'number' || typeof b !== 'number') continue
    if (h + b <= 0) continue
    const ym = new Date(ts * 1000).toISOString().slice(0, 7)
    const share = (b / (h + b)) * 100
    const arr = buckets.get(ym) ?? []
    arr.push(share)
    buckets.set(ym, arr)
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, vals]) => ({
      month,
      pct: round2(vals.reduce((s, x) => s + x, 0) / vals.length)
    }))
}

/**
 * Computes monthly average all-HTTP and HTML fixed-cohort bot shares and end-of-year growth rates
 * from Cloudflare Radar 2026 `traffic.WW.json`.
 */
export const aggregateCloudflareTrafficMonthly = (payload: CfTrafficPayload): CfTrafficSummary => ({
  monthlyAllHttpBotSharePct: computeMonthlyBotShares(payload.requests),
  monthlyHtmlBotSharePct: computeMonthlyBotShares(payload.requests_html),
  growthAllHttpHumansPct:
    typeof payload.growth?.end?.humans === 'number'
      ? round2(payload.growth.end.humans)
      : lastFinite(payload.growth?.humans),
  growthAllHttpBotsPct:
    typeof payload.growth?.end?.bots === 'number' ? round2(payload.growth.end.bots) : lastFinite(payload.growth?.bots),
  growthHtmlHumansPct:
    typeof payload.growth_html?.end?.humans === 'number'
      ? round2(payload.growth_html.end.humans)
      : lastFinite(payload.growth_html?.humans),
  growthHtmlBotsPct:
    typeof payload.growth_html?.end?.bots === 'number'
      ? round2(payload.growth_html.end.bots)
      : lastFinite(payload.growth_html?.bots)
})

export interface C2paConformanceSummary {
  readonly totalRecords: number
  readonly activeConformant: number
  readonly revokedOrEol: number
  readonly activeGenerators: number
  readonly activeValidators: number
  readonly activeLevel2HardwareGenerators: number
  readonly level2ShareOfGeneratorsPct: number
  readonly uniqueApplicants: number
  readonly quarterlyNew: readonly { readonly quarter: string; readonly added: number; readonly cumulative: number }[]
}

/**
 * Aggregates live `c2pa-org/conformance-public/conforming-products/conforming-products-list.json`
 * into active/revoked totals, generator/validator counts, Level 2 hardware attestation share, and quarterly growth.
 */
export const aggregateC2paProducts = (products: readonly C2paProductEntry[]): C2paConformanceSummary => {
  let activeConformant = 0
  let revokedOrEol = 0
  let activeGenerators = 0
  let activeValidators = 0
  let activeLevel2HardwareGenerators = 0
  const applicants = new Set<string>()
  const qCounts = new Map<string, number>()

  for (const p of products) {
    const isActive = (p.status ?? '').toLowerCase() === 'conformant'
    if (isActive) {
      activeConformant += 1
      if (p.applicant?.trim()) applicants.add(p.applicant.trim())
      const pType = p.product?.productType ?? ''
      if (pType === 'generatorProduct') {
        activeGenerators += 1
        if ((p.product?.assurance?.maxAssuranceLevel ?? 0) >= 2) {
          activeLevel2HardwareGenerators += 1
        }
      } else if (pType === 'validatorProduct') {
        activeValidators += 1
      }
      const dateStr = p.dates?.conformance ?? p.dates?.creation ?? ''
      if (/^\d{4}-\d{2}/.test(dateStr)) {
        const yr = dateStr.slice(0, 4)
        const mo = Number(dateStr.slice(5, 7))
        if (mo >= 1 && mo <= 12) {
          const q = `${yr}-Q${Math.ceil(mo / 3)}`
          qCounts.set(q, (qCounts.get(q) ?? 0) + 1)
        }
      }
    } else {
      revokedOrEol += 1
    }
  }

  let running = 0
  const quarterlyNew = [...qCounts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([quarter, added]) => {
      running += added
      return { quarter, added, cumulative: running }
    })

  return {
    totalRecords: products.length,
    activeConformant,
    revokedOrEol,
    activeGenerators,
    activeValidators,
    activeLevel2HardwareGenerators,
    level2ShareOfGeneratorsPct:
      activeGenerators > 0 ? round2((activeLevel2HardwareGenerators / activeGenerators) * 100) : 0,
    uniqueApplicants: applicants.size,
    quarterlyNew
  }
}

export interface CloudflareRadarAdapterOptions {
  readonly cfDataBaseUrl?: string
  readonly cfV4BotClassUrl?: string
  readonly c2paProductsUrl?: string
  readonly c2paTrustListUrl?: string
  readonly idPrefix?: string
}

export const createCloudflareRadarAdapter = (options: CloudflareRadarAdapterOptions = {}): SyncAdapter => {
  const cfDataBaseUrl = (options.cfDataBaseUrl ?? CF_YIR_2026_DATA_BASE_URL).replace(/\/+$/, '')
  const cfV4BotClassUrl = options.cfV4BotClassUrl ?? CF_RADAR_V4_BOT_CLASS_URL
  const c2paProductsUrl = options.c2paProductsUrl ?? C2PA_CONFORMING_PRODUCTS_URL
  const c2paTrustListUrl = options.c2paTrustListUrl ?? C2PA_TRUST_LIST_PEM_URL
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'cloudflare-radar',
    providerId: 'cloudflare-radar',
    description:
      'Cloudflare Radar 2026 Year in Review (CC-BY-4.0 JSONs: HTML bots, AI crawlers/agents, Content-Signals/MCP) + Imperva Bad Bot (2018–2025) + Official C2PA Conformance & Trust List',
    ring: '1B',
    paperId: 'paper_2',
    optionalEnvVars: ['CLOUDFLARE_RADAR_TOKEN'],
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': CF_USER_AGENT }

      // 1. Fetch all 8 zero-auth live Cloudflare Radar 2026 & C2PA artifacts in parallel
      const [botShareRes, trafficRes, catsRes, agentsRes, provsRes, readinessRes, c2paProdRes, c2paTrustRes] =
        await Promise.all([
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/bot-share.json`,
            slug: 'cf-yir-2026-bot-share',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/traffic.WW.json`,
            slug: 'cf-yir-2026-traffic-ww',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/bots-categories-monthly-evolution.json`,
            slug: 'cf-yir-2026-bots-categories',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/bots-agents-monthly-evolution.json`,
            slug: 'cf-yir-2026-bots-agents',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/bots-providers-monthly-evolution.json`,
            slug: 'cf-yir-2026-bots-providers',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'cloudflare-radar',
            url: `${cfDataBaseUrl}/agent-readiness-by-industry.json`,
            slug: 'cf-yir-2026-agent-readiness',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'c2pa-conformance',
            url: c2paProductsUrl,
            slug: 'c2pa-conforming-products-list',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'c2pa-conformance',
            url: c2paTrustListUrl,
            slug: 'c2pa-trust-list-pem',
            extension: 'pem',
            headers,
            signal: ctx.signal
          })
        ])

      const capturedAt = botShareRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const cfSourceId = `${idPrefix}src-cloudflare-radar-yir-2026`
      const c2paSourceId = `${idPrefix}src-c2pa-conformance-list-${observedAt.slice(0, 4)}`
      const impervaSourceId = `${idPrefix}src-imperva-bad-bot-reports-2019-2026`

      const sociologyRows: SociologyIndicator[] = []

      // 2. Cloudflare Radar 2026 HTML bot share + optional live v4 API rolling 7d enrichment
      const botShare = botShareRes.json<CfBotSharePayload>()
      if (typeof botShare.bot === 'number' && Number.isFinite(botShare.bot)) {
        const periodYm = (botShare.end ?? '2026-12-10').slice(0, 7)
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-html-bot-share-${periodYm}`,
          country_iso2: 'GLOBAL',
          period: periodYm,
          segment: 'cloudflare-radar-html-global',
          metric_name: 'bot_traffic_share_pct',
          value: round2(botShare.bot),
          unit: 'pct_html_requests',
          source_id: cfSourceId
        })
      }

      const cfToken = ctx.env.CLOUDFLARE_RADAR_TOKEN?.trim()
      if (cfToken) {
        const liveRes = await ctx.http.fetch({
          providerId: 'cloudflare-radar',
          url: cfV4BotClassUrl,
          slug: 'cf-radar-v4-bot-class-7d',
          extension: 'json',
          headers: { ...headers, Authorization: `Bearer ${cfToken}` },
          signal: ctx.signal
        })
        const liveJson = liveRes.json<{
          readonly result?: { readonly summary_0?: { readonly bot?: string | number } }
        }>()
        const liveBotVal = Number(liveJson.result?.summary_0?.bot)
        if (Number.isFinite(liveBotVal) && liveBotVal >= 0 && liveBotVal <= 100) {
          sociologyRows.push({
            record_id: `${idPrefix}soc-cf-live-v4-bot-share-${observedAt}`,
            country_iso2: 'GLOBAL',
            period: observedAt,
            segment: 'cloudflare-radar-v4-live-7d',
            metric_name: 'bot_traffic_share_pct',
            value: round2(liveBotVal),
            unit: 'pct_http_requests_7d',
            source_id: cfSourceId
          })
        }
      }

      // 3. Cloudflare Radar 2026 fixed-cohort daily traffic -> monthly all-HTTP & HTML shares + YoY growth
      const trafficSummary = aggregateCloudflareTrafficMonthly(trafficRes.json<CfTrafficPayload>())
      for (const m of trafficSummary.monthlyAllHttpBotSharePct) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-all-http-bot-share-${m.month}`,
          country_iso2: 'GLOBAL',
          period: m.month,
          segment: 'cloudflare-radar-all-http-fixed-cohort',
          metric_name: 'bot_traffic_share_pct',
          value: m.pct,
          unit: 'pct_all_http_requests_cohort',
          source_id: cfSourceId
        })
      }
      for (const m of trafficSummary.monthlyHtmlBotSharePct) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-html-cohort-bot-share-${m.month}`,
          country_iso2: 'GLOBAL',
          period: m.month,
          segment: 'cloudflare-radar-html-fixed-cohort',
          metric_name: 'bot_traffic_share_pct',
          value: m.pct,
          unit: 'pct_html_requests_cohort',
          source_id: cfSourceId
        })
      }

      const growthItems: readonly {
        readonly slug: string
        readonly segment: string
        readonly val: number | null
        readonly unit: string
      }[] = [
        {
          slug: 'all-http-humans',
          segment: 'cloudflare-radar-all-http-humans',
          val: trafficSummary.growthAllHttpHumansPct,
          unit: 'pct_change_jan_to_nov_2026'
        },
        {
          slug: 'all-http-bots',
          segment: 'cloudflare-radar-all-http-bots',
          val: trafficSummary.growthAllHttpBotsPct,
          unit: 'pct_change_jan_to_nov_2026'
        },
        {
          slug: 'html-humans',
          segment: 'cloudflare-radar-html-humans',
          val: trafficSummary.growthHtmlHumansPct,
          unit: 'pct_change_jan_to_nov_2026'
        },
        {
          slug: 'html-bots',
          segment: 'cloudflare-radar-html-bots',
          val: trafficSummary.growthHtmlBotsPct,
          unit: 'pct_change_jan_to_nov_2026'
        }
      ]
      for (const g of growthItems) {
        if (g.val !== null) {
          sociologyRows.push({
            record_id: `${idPrefix}soc-cf-growth-${g.slug}-2026`,
            country_iso2: 'GLOBAL',
            period: '2026',
            segment: g.segment,
            metric_name: 'traffic_yoy_growth_pct',
            value: g.val,
            unit: g.unit,
            source_id: cfSourceId
          })
        }
      }

      // 4. Cloudflare Radar 2026 verified bot categories (Training, Search, Googlebot, Agent — full monthly evolution)
      const trackedCategories = new Set(['Training', 'Search', 'Googlebot', 'Agent'])
      for (const cat of catsRes.json<CfBotCategoryEntry[]>()) {
        if (!trackedCategories.has(cat.category)) continue
        const catSlug = slugify(cat.category)
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-bot-cat-${catSlug}-2026`,
          country_iso2: 'GLOBAL',
          period: '2026',
          segment: `cloudflare-verified-bots-category-${catSlug}`,
          metric_name: 'ai_crawler_share_pct',
          value: round2(cat['total-share']),
          unit: 'pct_verified_bot_requests',
          source_id: cfSourceId
        })
        for (const pt of cat.months) {
          sociologyRows.push({
            record_id: `${idPrefix}soc-cf-bot-cat-${catSlug}-${pt.month}`,
            country_iso2: 'GLOBAL',
            period: pt.month,
            segment: `cloudflare-verified-bots-category-${catSlug}`,
            metric_name: 'ai_crawler_share_pct',
            value: round2(pt['monthly-share']),
            unit: 'pct_verified_bot_requests',
            source_id: cfSourceId
          })
        }
      }

      // 5. Cloudflare Radar 2026 AI agents & top bot providers (full-year + Jan vs Nov shift)
      const trackedAgents = new Set(['Claude', 'ChatGPT', 'TikTok Spider', 'Google-Agent', 'Cloudsurf'])
      for (const ag of agentsRes.json<CfBotOperatorEntry[]>()) {
        if (!trackedAgents.has(ag.operator)) continue
        const agSlug = slugify(ag.operator)
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-ai-agent-${agSlug}-2026`,
          country_iso2: 'GLOBAL',
          period: '2026',
          segment: `cloudflare-ai-agent-${agSlug}`,
          metric_name: 'ai_crawler_share_pct',
          value: round2(ag['total-share']),
          unit: 'pct_ai_agent_requests',
          source_id: cfSourceId
        })
        const firstM = ag.months[0]
        const lastM = ag.months[ag.months.length - 1]
        for (const pt of [firstM, lastM]) {
          if (!pt) continue
          sociologyRows.push({
            record_id: `${idPrefix}soc-cf-ai-agent-${agSlug}-${pt.month}`,
            country_iso2: 'GLOBAL',
            period: pt.month,
            segment: `cloudflare-ai-agent-${agSlug}`,
            metric_name: 'ai_crawler_share_pct',
            value: round2(pt['monthly-share']),
            unit: 'pct_ai_agent_requests',
            source_id: cfSourceId
          })
        }
      }

      const trackedProviders = new Set(['Google', 'Meta', 'Anthropic', 'OpenAI', 'Microsoft', 'Baidu', 'Apple'])
      for (const pr of provsRes.json<CfBotOperatorEntry[]>()) {
        if (!trackedProviders.has(pr.operator)) continue
        const prSlug = slugify(pr.operator)
        sociologyRows.push({
          record_id: `${idPrefix}soc-cf-bot-provider-${prSlug}-2026`,
          country_iso2: 'GLOBAL',
          period: '2026',
          segment: `cloudflare-verified-bot-provider-${prSlug}`,
          metric_name: 'ai_crawler_share_pct',
          value: round2(pr['total-share']),
          unit: 'pct_verified_bot_requests',
          source_id: cfSourceId
        })
        const firstM = pr.months[0]
        const lastM = pr.months[pr.months.length - 1]
        for (const pt of [firstM, lastM]) {
          if (!pt) continue
          sociologyRows.push({
            record_id: `${idPrefix}soc-cf-bot-provider-${prSlug}-${pt.month}`,
            country_iso2: 'GLOBAL',
            period: pt.month,
            segment: `cloudflare-verified-bot-provider-${prSlug}`,
            metric_name: 'ai_crawler_share_pct',
            value: round2(pt['monthly-share']),
            unit: 'pct_verified_bot_requests',
            source_id: cfSourceId
          })
        }
      }

      // 6. Cloudflare Agent-Readiness web protocol adoption (All sites & News & Media, start vs end of 2026)
      const readinessCards = readinessRes.json<CfAgentReadinessPayload>().cards ?? []
      const trackedProtocols = new Set([
        'robots.txt',
        'Content signals',
        'API catalog',
        'MCP server card',
        'Agent skills'
      ])
      const trackedIndustries = new Set(['All sites', 'News & Media'])
      for (const card of readinessCards) {
        if (!trackedProtocols.has(card.name)) continue
        const protoSlug = slugify(card.name)
        for (const ser of card.series) {
          if (!trackedIndustries.has(ser.industry)) continue
          const indSlug = slugify(ser.industry)
          const firstPt = ser.data[0]
          const lastPt = ser.data[ser.data.length - 1]
          const pts = firstPt && lastPt && firstPt.time !== lastPt.time ? [firstPt, lastPt] : lastPt ? [lastPt] : []
          for (const pt of pts) {
            const ym = pt.time.slice(0, 7)
            sociologyRows.push({
              record_id: `${idPrefix}soc-cf-proto-${protoSlug}-${indSlug}-${ym}`,
              country_iso2: 'GLOBAL',
              period: ym,
              segment: `cloudflare-protocol-${protoSlug}-${indSlug}`,
              metric_name: 'web_protocol_adoption_pct',
              value: round2(pt.value),
              unit: 'pct_sampled_domains',
              source_id: cfSourceId
            })
          }
        }
      }

      // 7. Imperva (Thales) Longitudinal Annual Bad Bot Reports (2018-2025 traffic years)
      for (const row of IMPERVA_BAD_BOT_ANNUAL_SERIES) {
        sociologyRows.push(
          {
            record_id: `${idPrefix}soc-imperva-automated-share-${row.trafficYear}`,
            country_iso2: 'GLOBAL',
            period: row.trafficYear,
            segment: 'imperva-all-automated-traffic',
            metric_name: 'bot_traffic_share_pct',
            value: row.totalAutomatedPct,
            unit: 'pct_web_traffic',
            source_id: impervaSourceId
          },
          {
            record_id: `${idPrefix}soc-imperva-bad-bot-share-${row.trafficYear}`,
            country_iso2: 'GLOBAL',
            period: row.trafficYear,
            segment: 'imperva-malicious-bad-bots',
            metric_name: 'bad_bot_traffic_share_pct',
            value: row.badBotPct,
            unit: 'pct_web_traffic',
            source_id: impervaSourceId
          }
        )
      }

      // 8. Official C2PA Conforming Products & Trust List CAs
      const c2paProducts = c2paProdRes.json<C2paProductEntry[]>()
      const c2paSummary = aggregateC2paProducts(c2paProducts)
      const c2paTrustCaCount = (c2paTrustRes.text().match(/-----BEGIN CERTIFICATE-----/g) ?? []).length

      for (const q of c2paSummary.quarterlyNew) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-c2pa-cumulative-products-${q.quarter.toLowerCase()}`,
          country_iso2: 'GLOBAL',
          period: q.quarter,
          segment: 'c2pa-cumulative-conformant-products',
          metric_name: 'c2pa_conformant_products_count',
          value: q.cumulative,
          unit: 'conformant_products',
          source_id: c2paSourceId
        })
      }
      const c2paSnapshotPeriod = observedAt.slice(0, 7)
      sociologyRows.push(
        {
          record_id: `${idPrefix}soc-c2pa-active-generators-${c2paSnapshotPeriod}`,
          country_iso2: 'GLOBAL',
          period: c2paSnapshotPeriod,
          segment: 'c2pa-active-generator-products',
          metric_name: 'c2pa_conformant_products_count',
          value: c2paSummary.activeGenerators,
          unit: 'conformant_products',
          source_id: c2paSourceId
        },
        {
          record_id: `${idPrefix}soc-c2pa-active-validators-${c2paSnapshotPeriod}`,
          country_iso2: 'GLOBAL',
          period: c2paSnapshotPeriod,
          segment: 'c2pa-active-validator-products',
          metric_name: 'c2pa_conformant_products_count',
          value: c2paSummary.activeValidators,
          unit: 'conformant_products',
          source_id: c2paSourceId
        },
        {
          record_id: `${idPrefix}soc-c2pa-level2-hardware-generators-${c2paSnapshotPeriod}`,
          country_iso2: 'GLOBAL',
          period: c2paSnapshotPeriod,
          segment: 'c2pa-level2-hardware-attested-generators',
          metric_name: 'c2pa_conformant_products_count',
          value: c2paSummary.activeLevel2HardwareGenerators,
          unit: 'conformant_products',
          source_id: c2paSourceId
        },
        {
          record_id: `${idPrefix}soc-c2pa-level2-share-${c2paSnapshotPeriod}`,
          country_iso2: 'GLOBAL',
          period: c2paSnapshotPeriod,
          segment: 'c2pa-level2-hardware-share-of-generators',
          metric_name: 'web_protocol_adoption_pct',
          value: c2paSummary.level2ShareOfGeneratorsPct,
          unit: 'pct_conformant_generators',
          source_id: c2paSourceId
        },
        {
          record_id: `${idPrefix}soc-c2pa-trust-list-cas-${c2paSnapshotPeriod}`,
          country_iso2: 'GLOBAL',
          period: c2paSnapshotPeriod,
          segment: 'c2pa-trust-list-root-cas',
          metric_name: 'c2pa_conformant_products_count',
          value: c2paTrustCaCount,
          unit: 'root_ca_certificates',
          source_id: c2paSourceId
        }
      )

      const sources: PrimarySource[] = [
        {
          source_id: cfSourceId,
          source_kind: 'dataset',
          title:
            'Cloudflare Radar 2026 Year in Review — Bot Traffic, AI Crawlers, AI Agents & Agent-Readiness Datasets',
          authors_or_org: 'Cloudflare Radar',
          published_at: '2026-12-16',
          captured_at: capturedAt,
          canonical_url: 'https://radar.cloudflare.com/year-in-review/2026',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(
            `cf-yir-2026::${botShareRes.sha256}::${trafficRes.sha256}::${catsRes.sha256}::${agentsRes.sha256}::${provsRes.sha256}::${readinessRes.sha256}`
          ),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: c2paSourceId,
          source_kind: 'dataset',
          title: `C2PA Official Conforming Products List (${c2paSummary.activeConformant} Active Products) & Trust List (${c2paTrustCaCount} Root CAs, ${observedAt})`,
          authors_or_org: 'Coalition for Content Provenance and Authenticity (C2PA / Joint Development Foundation)',
          published_at: observedAt,
          captured_at: c2paProdRes.fetchedAt,
          canonical_url: 'https://github.com/c2pa-org/conformance-public',
          wayback_url: null,
          license_spdx: 'Open-Spec-Registry',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(`c2pa::${c2paProdRes.sha256}::${c2paTrustRes.sha256}`),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: impervaSourceId,
          source_kind: 'dataset',
          title:
            'Imperva (Thales) Annual Bad Bot Reports (2019–2026 Editions Covering 2018–2025 Global Automated & Malicious Bot Traffic)',
          authors_or_org: 'Imperva / Thales Cybersecurity Research',
          published_at: '2026-04-15',
          captured_at: capturedAt,
          canonical_url: 'https://www.imperva.com/resources/resource-library/reports/bad-bot-report/',
          wayback_url: null,
          license_spdx: 'Report-Attribution',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      ctx.prisma.recordIdentified(sociologyRows.length)
      ctx.prisma.recordScreened(sociologyRows.length)
      ctx.prisma.recordIncluded(sociologyRows.length)

      return {
        tables: {
          sources,
          sociology_indicators: sociologyRows
        },
        databasesQueried: ['cloudflare-radar', 'imperva-bad-bot', 'c2pa-conformance'],
        searchQueryExact: `radar.cloudflare.com/year-in-review/2026/data/{bot-share,traffic.WW,bots-*,agent-readiness}.json + c2pa-org/conformance-public ({conforming-products-list.json,C2PA-TRUST-LIST.pem}) + Imperva Bad Bot Reports 2019-2026`
      }
    }
  }
}

export const cloudflareRadarAdapter: SyncAdapter = createCloudflareRadarAdapter()
