import type { PrimarySource, SociologyIndicator } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const DPI_CONSENT_IN_CRISIS_HTML_URL = 'https://arxiv.org/html/2407.14933'
export const DPI_DATA_SUMMARIES_CSV_URL = 'https://www.dataprovenance.org/data_summaries.csv'
export const DPI_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const round2 = (n: number): number => Math.round(n * 100) / 100

const stripHtml = (s: string): string =>
  s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()

const slugifyOrg = (label: string): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export interface ConsentInCrisisParsed {
  readonly conditionalOrgBlocksPct: readonly { readonly org: string; readonly slug: string; readonly pct: number }[]
  readonly headC4CrawlerTokenBlocksPct: readonly { readonly org: string; readonly slug: string; readonly pct: number }[]
  readonly c4FullRobots2023Pct: number
  readonly c4FullRobots2024LowPct: number
  readonly c4FullRobots2024HighPct: number
  readonly headC4Robots2024Pct: number
  readonly c4Tos2024Pct: number
  readonly headNewsRobots2023Pct: number
  readonly headNewsRobots2024Pct: number
}

const requireMatchPct = (text: string, regex: RegExp, label: string, groupIdx = 1): number => {
  const m = text.match(regex)
  const raw = m?.[groupIdx]
  if (!raw) {
    throw new Error(`Failed to parse "${label}" from arXiv:2407.14933 HTML`)
  }
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0 || n > 100) {
    throw new Error(`Out-of-range percentage "${raw}" for "${label}" in arXiv:2407.14933 HTML`)
  }
  return round2(n)
}

/**
 * Deterministically extracts Table 3 (conditional per-organization robots.txt disallow shares) and
 * prose-anchored longitudinal C4 / HEAD-C4 / News robots.txt & Terms-of-Service figures from
 * Longpre et al. (2024) *Consent in Crisis* (`arXiv:2407.14933`) LaTeXML HTML.
 */
export const parseConsentInCrisisHtml = (html: string): ConsentInCrisisParsed => {
  const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/gi)].map((m) => m[0])
  const orgTableHtml = tables.find((t) => /OpenAI/i.test(t) && /Common Crawl/i.test(t) && /Google Search/i.test(t))
  if (!orgTableHtml) {
    throw new Error('Could not locate Table 3 (Organization robots.txt restriction shares) in arXiv:2407.14933 HTML')
  }

  const conditionalOrgBlocksPct: { readonly org: string; readonly slug: string; readonly pct: number }[] = []
  for (const rowMatch of orgTableHtml.matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
    const cells = [...rowMatch[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => stripHtml(c[1] ?? ''))
    if (cells.length < 2) continue
    const org = cells[0] ?? ''
    const pctStr = (cells[1] ?? '').replace(/%/g, '').trim()
    const pct = Number(pctStr)
    if (!org || /organization/i.test(org) || !Number.isFinite(pct) || pct < 0 || pct > 100) continue
    conditionalOrgBlocksPct.push({ org, slug: slugifyOrg(org), pct: round2(pct) })
  }
  if (conditionalOrgBlocksPct.length < 7) {
    throw new Error(
      `Expected >=7 organizations in Table 3 of arXiv:2407.14933 HTML, parsed ${conditionalOrgBlocksPct.length}`
    )
  }

  const clean = stripHtml(html)

  // Full C4 / RefinedWeb / Dolma longitudinal anchors (mid-2023 -> Apr 2024)
  const c4FullRobots2023Pct = requireMatchPct(
    clean,
    /~(\d+(?:\.\d+)?)%\s+of\s+C4,\s*RefinedWeb,\s*and\s+Dolma\s+tokens\s+were\s+restricted\s+in\s+mid\s+2023/i,
    'c4FullRobots2023Pct'
  )
  const c4FullRangeMatch = clean.match(
    /as\s+compared\s+to\s+(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)%\s+of\s+tokens\s+in\s+April\s+2024/i
  )
  if (!c4FullRangeMatch?.[1] || !c4FullRangeMatch?.[2]) {
    throw new Error('Failed to parse 5-7% April 2024 full-corpus robots.txt range from arXiv:2407.14933 HTML')
  }
  const c4FullRobots2024LowPct = round2(Number(c4FullRangeMatch[1]))
  const c4FullRobots2024HighPct = round2(Number(c4FullRangeMatch[2]))

  const headC4Robots2024Pct = requireMatchPct(
    clean,
    /(\d+(?:\.\d+)?)%\+?\s+of\s+the\s+most\s+actively\s+maintained,\s*critical\s+sources\s+in\s+C4/i,
    'headC4Robots2024Pct'
  )
  const c4Tos2024Pct = requireMatchPct(
    clean,
    /Terms\s+of\s+Service\s+crawling\s+restrictions,\s*a\s+full\s+(\d+(?:\.\d+)?)%\s+of\s+C4\s+is\s+now\s+restricted/i,
    'c4Tos2024Pct'
  )
  const headNewsRobots2024Pct = requireMatchPct(
    clean,
    /nearly\s+(\d+(?:\.\d+)?)%\s+of\s+all\s+News\s+website\s+tokens\s+are\s+fully\s+restricted\s+in\s+Head\s+All/i,
    'headNewsRobots2024Pct'
  )
  const headNewsRobots2023Pct = requireMatchPct(
    clean,
    /Head\s+All\s*,\s*as\s+compared\s+to\s+(\d+(?:\.\d+)?)%\s+in\s+2023/i,
    'headNewsRobots2023Pct'
  )

  // Token-weighted HEAD-C4 per-organization crawler restrictions (April 2024)
  const headC4Sentence =
    clean.match(
      /OpenAI\s+crawlers\s+are\s+restricted\s+for\s+[\s\S]{0,360}?Google\s+Search[^.]*?\(\d+(?:\.\d+)?%\)/i
    )?.[0] ?? ''
  if (!headC4Sentence) {
    throw new Error('Failed to locate HEAD-C4 per-crawler restriction sentence in arXiv:2407.14933 HTML')
  }
  const openaiHead = requireMatchPct(
    headC4Sentence,
    /OpenAI\s+crawlers\s+are\s+restricted\s+for\s+(\d+(?:\.\d+)?)%/i,
    'HEAD-C4 OpenAI'
  )
  const anthropicCcHead = requireMatchPct(
    headC4Sentence,
    /Anthropic\s+and\s+Common\s+Crawl\s*\((\d+(?:\.\d+)?)%\)/i,
    'HEAD-C4 Anthropic/Common Crawl'
  )
  const googleExtHead = requireMatchPct(
    headC4Sentence,
    /Google[^()]*AI\s+crawler\s*\((\d+(?:\.\d+)?)%\)/i,
    'HEAD-C4 Google-Extended'
  )
  const cohereHead = requireMatchPct(headC4Sentence, /Cohere\s*\((\d+(?:\.\d+)?)%\)/i, 'HEAD-C4 Cohere')
  const metaHead = requireMatchPct(headC4Sentence, /Meta\s*\((\d+(?:\.\d+)?)%\)/i, 'HEAD-C4 Meta')
  const iaHead = requireMatchPct(
    headC4Sentence,
    /Internet\s+Archive\s*\((\d+(?:\.\d+)?)%\)/i,
    'HEAD-C4 Internet Archive'
  )
  const googleSearchHead = requireMatchPct(
    headC4Sentence,
    /Google\s+Search[^()]*crawler\s*\((\d+(?:\.\d+)?)%\)/i,
    'HEAD-C4 Google Search'
  )

  return {
    conditionalOrgBlocksPct,
    headC4CrawlerTokenBlocksPct: [
      { org: 'OpenAI', slug: 'openai', pct: openaiHead },
      { org: 'Anthropic', slug: 'anthropic', pct: anthropicCcHead },
      { org: 'Common Crawl', slug: 'common-crawl', pct: anthropicCcHead },
      { org: 'Google-Extended', slug: 'google-extended', pct: googleExtHead },
      { org: 'Cohere', slug: 'cohere', pct: cohereHead },
      { org: 'Meta', slug: 'meta', pct: metaHead },
      { org: 'Internet Archive', slug: 'internet-archive', pct: iaHead },
      { org: 'Google Search', slug: 'google-search', pct: googleSearchHead }
    ],
    c4FullRobots2023Pct,
    c4FullRobots2024LowPct,
    c4FullRobots2024HighPct,
    headC4Robots2024Pct,
    c4Tos2024Pct,
    headNewsRobots2023Pct,
    headNewsRobots2024Pct
  }
}

export interface DpiDataSummariesAudit {
  readonly totalDatasets: number
  readonly licenseCounts: Readonly<Record<string, number>>
  readonly modelGeneratedCount: number
  readonly byModality: readonly {
    readonly modality: string
    readonly total: number
    readonly commercialPct: number
    readonly restrictedOrUnspecifiedPct: number
  }[]
  readonly byYear: readonly {
    readonly year: string
    readonly total: number
    readonly restrictedOrUnspecifiedPct: number
    readonly modelGeneratedPct: number
  }[]
}

const isModelGenerated = (raw: string | undefined): boolean => {
  if (!raw) return false
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed === '[]' || trimmed.toLowerCase() === 'none' || trimmed.toLowerCase() === 'no') {
    return false
  }
  return true
}

const normalizeLicenseUse = (
  raw: string | undefined
): 'commercial' | 'non-commercial' | 'academic-only' | 'unspecified' => {
  const v = (raw ?? '').trim().toLowerCase()
  if (v === 'commercial') return 'commercial'
  if (v === 'non-commercial') return 'non-commercial'
  if (v === 'academic-only') return 'academic-only'
  return 'unspecified'
}

/**
 * Aggregates live `dataprovenance.org/data_summaries.csv` (~3,917 audited datasets) into
 * license-use, modality, and release-year synthetic/restriction cohort distributions.
 */
export const aggregateDpiDataSummaries = (csvText: string, minYearCohortCount = 20): DpiDataSummariesAudit => {
  const rows = parseCsvObjects(csvText)
  if (rows.length === 0) {
    throw new Error('DPI data_summaries.csv parsed 0 rows')
  }

  const licenseCounts: Record<string, number> = {
    commercial: 0,
    'non-commercial': 0,
    'academic-only': 0,
    unspecified: 0
  }
  let modelGeneratedCount = 0

  const modBuckets = new Map<string, { total: number; commercial: number; restricted: number }>()
  const yrBuckets = new Map<string, { total: number; restricted: number; synthetic: number }>()

  for (const r of rows) {
    const lic = normalizeLicenseUse(r['License Use (DataProvenance)'])
    licenseCounts[lic] = (licenseCounts[lic] ?? 0) + 1
    const isRestricted = lic !== 'commercial'
    const isSynth = isModelGenerated(r['Model Generated'])
    if (isSynth) modelGeneratedCount += 1

    const modRaw = (r.Modality ?? '').trim() || 'Unknown'
    const mb = modBuckets.get(modRaw) ?? { total: 0, commercial: 0, restricted: 0 }
    mb.total += 1
    if (lic === 'commercial') mb.commercial += 1
    else mb.restricted += 1
    modBuckets.set(modRaw, mb)

    const yrRaw = (r['Year Released'] ?? '').trim()
    if (/^(201[89]|202[0-6])$/.test(yrRaw)) {
      const yb = yrBuckets.get(yrRaw) ?? { total: 0, restricted: 0, synthetic: 0 }
      yb.total += 1
      if (isRestricted) yb.restricted += 1
      if (isSynth) yb.synthetic += 1
      yrBuckets.set(yrRaw, yb)
    }
  }

  const byModality = [...modBuckets.entries()]
    .filter(([, b]) => b.total > 0)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([modality, b]) => ({
      modality,
      total: b.total,
      commercialPct: round2((b.commercial / b.total) * 100),
      restrictedOrUnspecifiedPct: round2((b.restricted / b.total) * 100)
    }))

  const byYear = [...yrBuckets.entries()]
    .filter(([, b]) => b.total >= minYearCohortCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, b]) => ({
      year,
      total: b.total,
      restrictedOrUnspecifiedPct: round2((b.restricted / b.total) * 100),
      modelGeneratedPct: round2((b.synthetic / b.total) * 100)
    }))

  return {
    totalDatasets: rows.length,
    licenseCounts,
    modelGeneratedCount,
    byModality,
    byYear
  }
}

export interface DataProvenanceAdapterOptions {
  readonly consentPaperHtmlUrl?: string
  readonly dataSummariesCsvUrl?: string
  readonly minYearCohortCount?: number
  readonly idPrefix?: string
}

export const createDataProvenanceAdapter = (options: DataProvenanceAdapterOptions = {}): SyncAdapter => {
  const consentPaperHtmlUrl = options.consentPaperHtmlUrl ?? DPI_CONSENT_IN_CRISIS_HTML_URL
  const dataSummariesCsvUrl = options.dataSummariesCsvUrl ?? DPI_DATA_SUMMARIES_CSV_URL
  const minYearCohortCount = options.minYearCohortCount ?? 20
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'data-provenance',
    providerId: 'data-provenance',
    description:
      'Data Provenance Initiative Consent-in-Crisis (arXiv:2407.14933) robots.txt & ToS Attrition + Live Audited Dataset Registry (dataprovenance.org/data_summaries.csv)',
    ring: '1B',
    paperId: 'paper_2',
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': DPI_USER_AGENT }

      const [paperRes, csvRes] = await Promise.all([
        ctx.http.fetch({
          providerId: 'data-provenance',
          url: consentPaperHtmlUrl,
          slug: 'dpi-consent-in-crisis-2407-14933',
          extension: 'html',
          headers,
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'data-provenance',
          url: dataSummariesCsvUrl,
          slug: 'dpi-data-summaries',
          extension: 'csv',
          headers,
          signal: ctx.signal
        })
      ])

      const capturedAt = csvRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const paperSourceId = `${idPrefix}src-dpi-consent-in-crisis-2024`
      const csvSourceId = `${idPrefix}src-dpi-data-summaries-${observedAt.slice(0, 4)}`

      const paper = parseConsentInCrisisHtml(paperRes.text())
      const audit = aggregateDpiDataSummaries(csvRes.text(), minYearCohortCount)

      const sociologyRows: SociologyIndicator[] = []

      // 1. Longitudinal C4 / HEAD-C4 / News robots.txt & ToS attrition anchors (arXiv:2407.14933)
      sociologyRows.push(
        {
          record_id: `${idPrefix}soc-dpi-robots-c4-full-2023-04`,
          country_iso2: 'GLOBAL',
          period: '2023-04',
          segment: 'dpi-c4-full-corpus',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.c4FullRobots2023Pct,
          unit: 'pct_tokens_fully_restricted',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-robots-c4-full-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: 'dpi-c4-full-corpus',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.c4FullRobots2024LowPct,
          unit: 'pct_tokens_fully_restricted_lower_bound',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-robots-c4-full-upper-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: 'dpi-c4-full-corpus-upper',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.c4FullRobots2024HighPct,
          unit: 'pct_tokens_fully_restricted_upper_bound',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-robots-head-c4-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: 'dpi-head-c4-critical',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.headC4Robots2024Pct,
          unit: 'pct_tokens_fully_restricted',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-robots-head-news-2023-04`,
          country_iso2: 'GLOBAL',
          period: '2023-04',
          segment: 'dpi-head-news',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.headNewsRobots2023Pct,
          unit: 'pct_tokens_fully_restricted',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-robots-head-news-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: 'dpi-head-news',
          metric_name: 'robots_txt_restricted_pct',
          value: paper.headNewsRobots2024Pct,
          unit: 'pct_tokens_fully_restricted',
          source_id: paperSourceId
        },
        {
          record_id: `${idPrefix}soc-dpi-tos-c4-full-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: 'dpi-c4-full-corpus',
          metric_name: 'tos_restricted_pct',
          value: paper.c4Tos2024Pct,
          unit: 'pct_tokens_tos_restricted',
          source_id: paperSourceId
        }
      )

      // 2. Per-organization HEAD-C4 token-weighted robots.txt restrictions (2024-04)
      for (const item of paper.headC4CrawlerTokenBlocksPct) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-dpi-robots-head-c4-org-${item.slug}-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: `dpi-head-c4-crawler-${item.slug}`,
          metric_name: 'robots_txt_restricted_pct',
          value: item.pct,
          unit: 'pct_head_c4_tokens_blocked',
          source_id: paperSourceId
        })
      }

      // 3. Conditional Table 3 organization disallow share among restricted domains (2024-04)
      for (const item of paper.conditionalOrgBlocksPct) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-dpi-robots-cond-org-${item.slug}-2024-04`,
          country_iso2: 'GLOBAL',
          period: '2024-04',
          segment: `dpi-conditional-blocked-${item.slug}`,
          metric_name: 'robots_txt_restricted_pct',
          value: item.pct,
          unit: 'pct_of_restricting_domains_blocking_org',
          source_id: paperSourceId
        })
      }

      // 4. Live audited DPI dataset registry license-use, modality, and release-year synthetic cohorts
      const total = audit.totalDatasets
      const commercialCnt = audit.licenseCounts.commercial ?? 0
      const nonCommCnt = audit.licenseCounts['non-commercial'] ?? 0
      const acadCnt = audit.licenseCounts['academic-only'] ?? 0
      const unspecCnt = audit.licenseCounts.unspecified ?? 0
      const restrictedTotal = nonCommCnt + acadCnt + unspecCnt

      const overallStats: readonly { readonly slug: string; readonly pct: number; readonly unit: string }[] = [
        { slug: 'commercial', pct: round2((commercialCnt / total) * 100), unit: 'pct_audited_datasets' },
        { slug: 'non-commercial', pct: round2((nonCommCnt / total) * 100), unit: 'pct_audited_datasets' },
        { slug: 'academic-only', pct: round2((acadCnt / total) * 100), unit: 'pct_audited_datasets' },
        { slug: 'unspecified', pct: round2((unspecCnt / total) * 100), unit: 'pct_audited_datasets' },
        {
          slug: 'restricted-or-unspecified',
          pct: round2((restrictedTotal / total) * 100),
          unit: 'pct_audited_datasets'
        },
        {
          slug: 'model-generated-synthetic',
          pct: round2((audit.modelGeneratedCount / total) * 100),
          unit: 'pct_audited_datasets_synthetic'
        }
      ]
      for (const s of overallStats) {
        sociologyRows.push({
          record_id: `${idPrefix}soc-dpi-datasets-all-${s.slug}`,
          country_iso2: 'GLOBAL',
          period: 'all_time',
          segment: `dpi-datasets-all-${s.slug}`,
          metric_name: 'dpi_dataset_license_share_pct',
          value: s.pct,
          unit: s.unit,
          source_id: csvSourceId
        })
      }

      for (const m of audit.byModality) {
        const modSlug = slugifyOrg(m.modality)
        sociologyRows.push(
          {
            record_id: `${idPrefix}soc-dpi-datasets-mod-${modSlug}-commercial`,
            country_iso2: 'GLOBAL',
            period: 'all_time',
            segment: `dpi-datasets-${modSlug}-commercial`,
            metric_name: 'dpi_dataset_license_share_pct',
            value: m.commercialPct,
            unit: 'pct_modality_datasets',
            source_id: csvSourceId
          },
          {
            record_id: `${idPrefix}soc-dpi-datasets-mod-${modSlug}-restricted`,
            country_iso2: 'GLOBAL',
            period: 'all_time',
            segment: `dpi-datasets-${modSlug}-restricted-or-unspecified`,
            metric_name: 'dpi_dataset_license_share_pct',
            value: m.restrictedOrUnspecifiedPct,
            unit: 'pct_modality_datasets',
            source_id: csvSourceId
          }
        )
      }

      for (const y of audit.byYear) {
        sociologyRows.push(
          {
            record_id: `${idPrefix}soc-dpi-datasets-yr-${y.year}-restricted`,
            country_iso2: 'GLOBAL',
            period: y.year,
            segment: 'dpi-datasets-annual-restricted-or-unspecified',
            metric_name: 'dpi_dataset_license_share_pct',
            value: y.restrictedOrUnspecifiedPct,
            unit: 'pct_cohort_datasets',
            source_id: csvSourceId
          },
          {
            record_id: `${idPrefix}soc-dpi-datasets-yr-${y.year}-synthetic`,
            country_iso2: 'GLOBAL',
            period: y.year,
            segment: 'dpi-datasets-annual-model-generated',
            metric_name: 'dpi_dataset_license_share_pct',
            value: y.modelGeneratedPct,
            unit: 'pct_cohort_datasets_synthetic',
            source_id: csvSourceId
          }
        )
      }

      const sources: PrimarySource[] = [
        {
          source_id: paperSourceId,
          source_kind: 'paper',
          title: 'Consent in Crisis: The Rapid Decline of the AI Data Commons (arXiv:2407.14933)',
          authors_or_org:
            'Shayne Longpre, Robert Mahari, Ariel Lee, Campbell Lund et al. (Data Provenance Initiative / MIT)',
          published_at: '2024-07-20',
          captured_at: paperRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2407.14933',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'metadata_only',
          content_sha256: paperRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: csvSourceId,
          source_kind: 'dataset',
          title: `Data Provenance Initiative Audited Dataset Registry (${total.toLocaleString('en-US')} Datasets, ${observedAt})`,
          authors_or_org: 'Data Provenance Initiative (MIT / Cohere / Open-Science Collective)',
          published_at: observedAt,
          captured_at: capturedAt,
          canonical_url: dataSummariesCsvUrl,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(
            `dpi-csv::${csvRes.sha256}::n=${total}::comm=${commercialCnt}:noncomm=${nonCommCnt}:acad=${acadCnt}:unspec=${unspecCnt}:synth=${audit.modelGeneratedCount}`
          ),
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
        databasesQueried: ['data-provenance'],
        searchQueryExact: `arxiv.org/html/2407.14933 (Consent in Crisis Table 3 + robots.txt/ToS attrition) + dataprovenance.org/data_summaries.csv (${total} audited datasets)`
      }
    }
  }
}

export const dataProvenanceAdapter: SyncAdapter = createDataProvenanceAdapter()
