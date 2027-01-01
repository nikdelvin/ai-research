import type {
  FieldTokenStockObservation,
  PrimarySource,
  SociologyIndicator,
  TrainingDataSource
} from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const STACKEXCHANGE_API_BASE_URL = 'https://api.stackexchange.com/2.3'
export const STACKEXCHANGE_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

/** Pre-ChatGPT reference month for normalizing Stack Overflow monthly human Q&A influx (`2022-10 = 100.0`). */
export const SO_BASELINE_MONTH = '2022-10'
/** Pre-ChatGPT reference year for annual cross-domain Stack Exchange control indices (`2022 = 100.0`). */
export const SE_BASELINE_YEAR = 2022

/** Calibrated Q&A post token priors (question or answer body + code snippets). */
export const SE_TOKENS_PER_POST_LOW = 250
export const SE_TOKENS_PER_POST_MID = 420
export const SE_TOKENS_PER_POST_HIGH = 650

export interface SiblingSiteSpec {
  readonly apiSite: string
  readonly segment: string
}

export const STACKEXCHANGE_SIBLING_SITES: readonly SiblingSiteSpec[] = [
  { apiSite: 'math', segment: 'math.stackexchange' },
  { apiSite: 'physics', segment: 'physics.stackexchange' },
  { apiSite: 'security', segment: 'security.stackexchange' },
  { apiSite: 'cooking', segment: 'cooking.stackexchange' }
]

export interface PeriodWindow {
  readonly label: string
  readonly fromEpoch: number
  readonly toEpoch: number
}

const utcEpoch = (year: number, month1Based: number, day = 1): number =>
  Math.floor(Date.UTC(year, month1Based - 1, day, 0, 0, 0) / 1000)

export const buildMonthlyWindows = (
  startYear: number,
  startMonth: number,
  endYear: number,
  endMonth: number
): PeriodWindow[] => {
  const out: PeriodWindow[] = []
  let y = startYear
  let m = startMonth
  while (y < endYear || (y === endYear && m <= endMonth)) {
    const nextY = m === 12 ? y + 1 : y
    const nextM = m === 12 ? 1 : m + 1
    out.push({
      label: `${y}-${String(m).padStart(2, '0')}`,
      fromEpoch: utcEpoch(y, m, 1),
      toEpoch: utcEpoch(nextY, nextM, 1)
    })
    y = nextY
    m = nextM
  }
  return out
}

export const buildQuarterlyWindows = (startYear: number, endYear: number, endQuarterInLastYear = 3): PeriodWindow[] => {
  const out: PeriodWindow[] = []
  for (let y = startYear; y <= endYear; y += 1) {
    const maxQ = y === endYear ? endQuarterInLastYear : 4
    for (let q = 1; q <= maxQ; q += 1) {
      const startM = (q - 1) * 3 + 1
      const nextY = q === 4 ? y + 1 : y
      const nextM = q === 4 ? 1 : startM + 3
      out.push({
        label: `${y}-Q${q}`,
        fromEpoch: utcEpoch(y, startM, 1),
        toEpoch: utcEpoch(nextY, nextM, 1)
      })
    }
  }
  return out
}

export const buildAnnualWindows = (startYear: number, endYear: number): PeriodWindow[] => {
  const out: PeriodWindow[] = []
  for (let y = startYear; y <= endYear; y += 1) {
    out.push({
      label: String(y),
      fromEpoch: utcEpoch(y, 1, 1),
      toEpoch: utcEpoch(y + 1, 1, 1)
    })
  }
  return out
}

interface StackExchangeTotalResponse {
  readonly total?: number
  readonly backoff?: number
  readonly quota_remaining?: number
}

interface StackExchangeInfoResponse {
  readonly items?: readonly {
    readonly total_questions?: number
    readonly total_answers?: number
    readonly total_users?: number
    readonly total_accepted?: number
    readonly total_unanswered?: number
    readonly total_comments?: number
  }[]
  readonly backoff?: number
}

const round2 = (n: number): number => Math.round(n * 100) / 100
const nonNegInt = (val: unknown): number =>
  typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.round(val) : 0

export interface StackExchangeAdapterOptions {
  readonly apiBaseUrl?: string
  readonly startYear?: number
  readonly endYear?: number
  readonly endCompleteMonth?: number
  readonly siblingSites?: readonly SiblingSiteSpec[]
  readonly includeLate2026MonthlyAnswers?: boolean
  readonly idPrefix?: string
}

export const createStackExchangeAdapter = (options: StackExchangeAdapterOptions = {}): SyncAdapter => {
  const apiBaseUrl = (options.apiBaseUrl ?? STACKEXCHANGE_API_BASE_URL).replace(/\/+$/, '')
  const startYear = options.startYear ?? 2015
  const endYear = options.endYear ?? 2026
  const endCompleteMonth = options.endCompleteMonth ?? 11
  const siblingSites = options.siblingSites ?? STACKEXCHANGE_SIBLING_SITES
  const includeLate2026MonthlyAnswers = options.includeLate2026MonthlyAnswers ?? true
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'stack-exchange',
    providerId: 'stack-exchange-de',
    description:
      'Stack Exchange REST API v2.3 Human Q&A Influx Collapse Harvester (monthly Stack Overflow questions 2015–2026, quarterly SO answers, and 4 sibling domain controls)',
    ring: '1B',
    paperId: 'paper_2',
    optionalEnvVars: ['STACK_EXCHANGE_API_KEY'],
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': STACKEXCHANGE_USER_AGENT }
      const apiKey = ctx.env.STACK_EXCHANGE_API_KEY?.trim()

      const fetchSeJson = async <T extends { readonly backoff?: number }>(
        path: string,
        params: Record<string, string>,
        slug: string
      ): Promise<{ readonly data: T; readonly fetchedAt: string; readonly sha256: string }> => {
        const qs = new URLSearchParams(params)
        if (apiKey) qs.set('key', apiKey)
        const url = `${apiBaseUrl}/${path}?${qs.toString()}`
        const res = await ctx.http.fetch({
          providerId: 'stack-exchange-de',
          url,
          slug,
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        const data = res.json<T>()
        if (!res.cacheHit && typeof data.backoff === 'number' && data.backoff > 0) {
          // Stack Exchange API v2.3 enforces backoff server-side with second-boundary rounding; pad +2s to avoid HTTP 400/502.
          ctx.rateLimiter.penalize('stack-exchange-de', (data.backoff + 2) * 1000)
        }
        return { data, fetchedAt: res.fetchedAt, sha256: res.sha256 }
      }

      // 1. Fetch Stack Overflow /info snapshot (1 req; avoids SE's aggressive per-method /info backoff on sibling sites)
      const soInfoRes = await fetchSeJson<StackExchangeInfoResponse>(
        'info',
        { site: 'stackoverflow' },
        'se-info-stackoverflow'
      )
      const capturedAt = soInfoRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const soInfo = soInfoRes.data.items?.[0]
      const soTotalQuestions = nonNegInt(soInfo?.total_questions)
      const soTotalAnswers = nonNegInt(soInfo?.total_answers)
      const soTotalPosts = soTotalQuestions + soTotalAnswers

      // 2. Fetch complete monthly Stack Overflow questions (2015-01 .. 2026-11 = 143 reqs) + partial Dec 2026 for annual sum (1 req)
      const soMonthlyWindows = buildMonthlyWindows(startYear, 1, endYear, endCompleteMonth)
      const soMonthlyCounts: { readonly period: string; readonly count: number }[] = []
      for (const win of soMonthlyWindows) {
        const res = await fetchSeJson<StackExchangeTotalResponse>(
          'questions',
          {
            site: 'stackoverflow',
            fromdate: String(win.fromEpoch),
            todate: String(win.toEpoch),
            filter: 'total'
          },
          `se-so-q-${win.label}`
        )
        soMonthlyCounts.push({ period: win.label, count: nonNegInt(res.data.total) })
      }

      let soDecEndYearCount = 0
      if (endCompleteMonth < 12) {
        const decFrom = utcEpoch(endYear, endCompleteMonth + 1, 1)
        const decTo = utcEpoch(endYear + 1, 1, 1)
        const decRes = await fetchSeJson<StackExchangeTotalResponse>(
          'questions',
          {
            site: 'stackoverflow',
            fromdate: String(decFrom),
            todate: String(decTo),
            filter: 'total'
          },
          `se-so-q-${endYear}-ytd-tail`
        )
        soDecEndYearCount = nonNegInt(decRes.data.total)
      }

      // 3. Fetch quarterly Stack Overflow answers (2015-Q1 .. 2026-Q3 = 47 reqs) + 2026-10 & 2026-11 (2 reqs)
      const soQuarterlyAnswerWindows = buildQuarterlyWindows(
        startYear,
        endYear,
        Math.min(4, Math.floor(endCompleteMonth / 3))
      )
      const soAnswerCounts: { readonly period: string; readonly count: number; readonly unit: string }[] = []
      for (const win of soQuarterlyAnswerWindows) {
        const res = await fetchSeJson<StackExchangeTotalResponse>(
          'answers',
          {
            site: 'stackoverflow',
            fromdate: String(win.fromEpoch),
            todate: String(win.toEpoch),
            filter: 'total'
          },
          `se-so-a-${win.label.toLowerCase()}`
        )
        soAnswerCounts.push({ period: win.label, count: nonNegInt(res.data.total), unit: 'answers_per_quarter' })
      }
      if (includeLate2026MonthlyAnswers && endCompleteMonth >= 11) {
        for (const lateMonth of [10, 11]) {
          const from = utcEpoch(endYear, lateMonth, 1)
          const to = utcEpoch(endYear, lateMonth + 1, 1)
          const label = `${endYear}-${String(lateMonth).padStart(2, '0')}`
          const res = await fetchSeJson<StackExchangeTotalResponse>(
            'answers',
            {
              site: 'stackoverflow',
              fromdate: String(from),
              todate: String(to),
              filter: 'total'
            },
            `se-so-a-${label}`
          )
          soAnswerCounts.push({ period: label, count: nonNegInt(res.data.total), unit: 'answers_per_month' })
        }
      }

      // 4. Fetch annual cross-domain sibling site questions (4 sites x 12 years = 48 reqs)
      const annualWindows = buildAnnualWindows(startYear, endYear)
      const siblingAnnualBySite = new Map<string, { readonly period: string; readonly count: number }[]>()
      for (const site of siblingSites) {
        const series: { readonly period: string; readonly count: number }[] = []
        for (const win of annualWindows) {
          const res = await fetchSeJson<StackExchangeTotalResponse>(
            'questions',
            {
              site: site.apiSite,
              fromdate: String(win.fromEpoch),
              todate: String(win.toEpoch),
              filter: 'total'
            },
            `se-${site.apiSite}-q-${win.label}`
          )
          series.push({ period: win.label, count: nonNegInt(res.data.total) })
        }
        siblingAnnualBySite.set(site.apiSite, series)
      }

      // 5. Build canonical `sociology_indicators` rows
      const sourceId = `${idPrefix}src-stack-exchange-qa-collapse-${observedAt.slice(0, 4)}`
      const sociologyRows: SociologyIndicator[] = []

      // Monthly Stack Overflow raw questions + 2022-10=100 index
      const soBaselineMonthly =
        soMonthlyCounts.find((r) => r.period === SO_BASELINE_MONTH)?.count ?? soMonthlyCounts[0]?.count ?? 1
      const soBaselineSafe = Math.max(1, soBaselineMonthly)

      for (const r of soMonthlyCounts) {
        sociologyRows.push(
          {
            record_id: `${idPrefix}soc-se-so-q-count-${r.period}`,
            country_iso2: 'GLOBAL',
            period: r.period,
            segment: 'stackoverflow',
            metric_name: 'human_qa_questions_count',
            value: r.count,
            unit: 'questions_per_month',
            source_id: sourceId
          },
          {
            record_id: `${idPrefix}soc-se-so-q-index-${r.period}`,
            country_iso2: 'GLOBAL',
            period: r.period,
            segment: 'stackoverflow',
            metric_name: 'human_qa_influx_index',
            value: round2((r.count / soBaselineSafe) * 100),
            unit: 'index_2022_10_eq_100',
            source_id: sourceId
          }
        )
      }

      // Annual Stack Overflow derived cleanly from summed monthly queries (zero extra API calls)
      const soAnnualByYr = new Map<number, number>()
      for (const r of soMonthlyCounts) {
        const yr = Number(r.period.slice(0, 4))
        soAnnualByYr.set(yr, (soAnnualByYr.get(yr) ?? 0) + r.count)
      }
      if (soDecEndYearCount > 0) {
        soAnnualByYr.set(endYear, (soAnnualByYr.get(endYear) ?? 0) + soDecEndYearCount)
      }
      const soAnnualBaseline = Math.max(1, soAnnualByYr.get(SE_BASELINE_YEAR) ?? soAnnualByYr.get(startYear) ?? 1)
      for (const win of annualWindows) {
        const yr = Number(win.label)
        const cnt = soAnnualByYr.get(yr) ?? 0
        sociologyRows.push(
          {
            record_id: `${idPrefix}soc-se-so-q-annual-count-${win.label}`,
            country_iso2: 'GLOBAL',
            period: win.label,
            segment: 'stackoverflow',
            metric_name: 'human_qa_questions_count',
            value: cnt,
            unit: 'questions_per_year',
            source_id: sourceId
          },
          {
            record_id: `${idPrefix}soc-se-so-q-annual-index-${win.label}`,
            country_iso2: 'GLOBAL',
            period: win.label,
            segment: 'stackoverflow',
            metric_name: 'human_qa_influx_index',
            value: round2((cnt / soAnnualBaseline) * 100),
            unit: 'index_2022_eq_100',
            source_id: sourceId
          }
        )
      }

      // Quarterly + late-2026 Stack Overflow answers
      for (const r of soAnswerCounts) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-se-so-a-count-${r.period.toLowerCase()}`,
          country_iso2: 'GLOBAL',
          period: r.period,
          segment: 'stackoverflow',
          metric_name: 'human_qa_answers_count',
          value: r.count,
          unit: r.unit,
          source_id: sourceId
        })
      }

      // Annual sibling Stack Exchange cross-domain control series (raw + 2022=100 index)
      for (const site of siblingSites) {
        const series = siblingAnnualBySite.get(site.apiSite) ?? []
        const baseVal = Math.max(
          1,
          series.find((r) => r.period === String(SE_BASELINE_YEAR))?.count ?? series[0]?.count ?? 1
        )
        for (const r of series) {
          sociologyRows.push(
            {
              record_id: `${idPrefix}soc-se-${site.apiSite}-q-count-${r.period}`,
              country_iso2: 'GLOBAL',
              period: r.period,
              segment: site.segment,
              metric_name: 'human_qa_questions_count',
              value: r.count,
              unit: 'questions_per_year',
              source_id: sourceId
            },
            {
              record_id: `${idPrefix}soc-se-${site.apiSite}-q-index-${r.period}`,
              country_iso2: 'GLOBAL',
              period: r.period,
              segment: site.segment,
              metric_name: 'human_qa_influx_index',
              value: round2((r.count / baseVal) * 100),
              unit: 'index_2022_eq_100',
              source_id: sourceId
            }
          )
        }
      }

      // 6. Emit Stack Exchange `field_token_stock` row + refresh `src/stack-exchange`
      const seTokLow = soTotalPosts * SE_TOKENS_PER_POST_LOW
      const seTokMid = soTotalPosts * SE_TOKENS_PER_POST_MID
      const seTokHigh = soTotalPosts * SE_TOKENS_PER_POST_HIGH

      const tokenStockRows: FieldTokenStockObservation[] = [
        {
          obs_id: `${idPrefix}fts-stack-exchange-software-engineering-open-access-restricted-raw-${observedAt}`,
          field_id: 'field/software-engineering',
          source_id: 'src/stack-exchange',
          observed_at: observedAt,
          access_bucket: 'open_access_restricted',
          dedup_state: 'raw',
          doc_count: soTotalPosts,
          avg_tokens_per_doc_prior: SE_TOKENS_PER_POST_MID,
          tokens_low: seTokLow,
          tokens_mid: seTokMid,
          tokens_high: seTokHigh,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'high',
          source_id_citation: sourceId
        }
      ]

      const updatedTrainingSources: TrainingDataSource[] = []
      const existingSe = loadCanonicalTable(ctx.rootDir, 'training_sources').find(
        (r) => r.id === 'src/stack-exchange'
      ) as TrainingDataSource | undefined
      if (existingSe) {
        updatedTrainingSources.push({
          ...existingSe,
          doc_count_est: soTotalPosts,
          tokens_low: seTokLow,
          tokens_mid: seTokMid,
          tokens_high: seTokHigh
        })
      }

      // 7. Emit canonical PrimarySource
      const primarySource: PrimarySource = {
        source_id: sourceId,
        source_kind: 'dataset',
        title: `Stack Exchange REST API v2.3 Human Q&A Volume & Collapse Series (${startYear}–${endYear}, Stack Overflow + 4 Sibling Communities)`,
        authors_or_org: 'Stack Exchange Network (CC BY-SA 4.0)',
        published_at: observedAt,
        captured_at: capturedAt,
        canonical_url: `${STACKEXCHANGE_API_BASE_URL}/info?site=stackoverflow`,
        wayback_url: null,
        license_spdx: 'CC-BY-SA-4.0',
        storage_mode: 'metadata_only',
        content_sha256: sha256Hex(
          `se::${observedAt}::so=${soTotalQuestions}/${soTotalAnswers}::sib=${siblingSites.map((s) => s.apiSite).join(',')}::n=${sociologyRows.length}`
        ),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }

      const totalIncluded = sociologyRows.length + tokenStockRows.length
      ctx.prisma.recordIdentified(totalIncluded)
      ctx.prisma.recordScreened(totalIncluded)
      ctx.prisma.recordIncluded(totalIncluded)

      return {
        tables: {
          sources: [primarySource],
          sociology_indicators: sociologyRows,
          field_token_stock: tokenStockRows,
          ...(updatedTrainingSources.length > 0 ? { training_sources: updatedTrainingSources } : {})
        },
        databasesQueried: ['stack-exchange-de'],
        searchQueryExact: `api.stackexchange.com/2.3/{info,questions,answers}?filter=total (stackoverflow monthly ${startYear}-01..${endYear}-${String(endCompleteMonth).padStart(2, '0')} + quarterly answers + ${siblingSites.map((s) => s.apiSite).join(',')} annual ${startYear}-${endYear})`
      }
    }
  }
}

export const stackExchangeAdapter: SyncAdapter = createStackExchangeAdapter()
