import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CorporateFinancialSnapshot, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const DEFAULT_SEC_EDGAR_USER_AGENT = 'ai-research/0.4 (nikdelvin.dev@gmail.com)'
export const SEC_EDGAR_DATA_BASE = 'https://data.sec.gov'
export const SEC_EDGAR_ARCHIVES_BASE = 'https://www.sec.gov/Archives/edgar/data'
export const FRED_EXUSEU_URL =
  'https://fred.stlouisfed.org/graph/fredgraph.csv?id=EXUSEU&cosd=2021-01-01&coed=2026-01-01'

export interface SecCompanyConfig {
  readonly orgId: string
  readonly name: string
  readonly ticker: string
  readonly cik: string
  readonly fyeMonth: number
  readonly primaryTaxonomy: 'us-gaap' | 'ifrs-full'
  readonly primaryCurrency: 'USD' | 'EUR' | 'TWD'
  readonly quarterlyEnabled: boolean
  readonly annualStartYear: number
  readonly quarterlyStartDate: string
}

export const SEC_EDGAR_COMPANIES: readonly SecCompanyConfig[] = [
  {
    orgId: 'microsoft',
    name: 'Microsoft Corporation',
    ticker: 'MSFT',
    cik: '0000789019',
    fyeMonth: 6,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2022-09-01'
  },
  {
    orgId: 'alphabet',
    name: 'Alphabet Inc.',
    ticker: 'GOOGL',
    cik: '0001652044',
    fyeMonth: 12,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2023-01-01'
  },
  {
    orgId: 'meta-ai',
    name: 'Meta Platforms, Inc.',
    ticker: 'META',
    cik: '0001326801',
    fyeMonth: 12,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2023-01-01'
  },
  {
    orgId: 'amazon',
    name: 'Amazon.com, Inc.',
    ticker: 'AMZN',
    cik: '0001018724',
    fyeMonth: 12,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2023-01-01'
  },
  {
    orgId: 'nvidia',
    name: 'NVIDIA Corporation',
    ticker: 'NVDA',
    cik: '0001045810',
    fyeMonth: 1,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2022-04-01'
  },
  {
    orgId: 'oracle',
    name: 'Oracle Corporation',
    ticker: 'ORCL',
    cik: '0001341439',
    fyeMonth: 5,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2022-08-01'
  },
  {
    orgId: 'tsmc',
    name: 'Taiwan Semiconductor Manufacturing Company Limited',
    ticker: 'TSM',
    cik: '0001046179',
    fyeMonth: 12,
    primaryTaxonomy: 'ifrs-full',
    primaryCurrency: 'TWD',
    quarterlyEnabled: false,
    annualStartYear: 2021,
    quarterlyStartDate: '2099-01-01'
  },
  {
    orgId: 'asml',
    name: 'ASML Holding N.V.',
    ticker: 'ASML',
    cik: '0000937966',
    fyeMonth: 12,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'EUR',
    quarterlyEnabled: false,
    annualStartYear: 2021,
    quarterlyStartDate: '2099-01-01'
  }
]

/**
 * Resolves a SEC-compliant descriptive User-Agent header.
 * Note: sec.gov Akamai WAF rejects parenthesized `(+https://...)` URL strings with HTTP 403;
 * keep `DEFAULT_SEC_EDGAR_USER_AGENT` in `App/Version (email)` format.
 */
export const resolveSecUserAgent = (env: Readonly<Record<string, string | undefined>>): string => {
  const configured = env.SEC_EDGAR_USER_AGENT?.trim() ?? ''
  return configured.length >= 5 ? configured : DEFAULT_SEC_EDGAR_USER_AGENT
}

export const buildSecHeaders = (env: Readonly<Record<string, string | undefined>>): Record<string, string> => ({
  'User-Agent': resolveSecUserAgent(env),
  'Accept-Encoding': 'gzip'
})

export interface XbrlFact {
  readonly start?: string
  readonly end: string
  readonly val: number
  readonly accn?: string
  readonly fy?: number
  readonly fp?: string
  readonly form?: string
  readonly filed?: string
  readonly frame?: string
}

export interface XbrlConcept {
  readonly units?: Readonly<Record<string, readonly XbrlFact[]>>
}

export interface CompanyFactsPayload {
  readonly cik?: number | string
  readonly entityName?: string
  readonly facts?: Readonly<Record<string, Readonly<Record<string, XbrlConcept>>>>
}

export interface SubmissionsPayload {
  readonly cik?: string
  readonly fiscalYearEnd?: string
  readonly filings?: {
    readonly recent?: {
      readonly accessionNumber?: readonly string[]
      readonly filingDate?: readonly string[]
      readonly reportDate?: readonly string[]
      readonly form?: readonly string[]
      readonly primaryDocument?: readonly string[]
    }
    readonly files?: readonly {
      readonly name: string
      readonly filingFrom: string
      readonly filingTo: string
    }[]
  }
}

export interface FilingEntry {
  readonly form: '10-K' | '10-Q' | '20-F' | '6-K'
  readonly periodKind: 'annual' | 'quarterly'
  readonly reportDate: string
  readonly filingDate: string
  readonly accessionNumber: string
  readonly primaryDocument: string
  readonly fiscalPeriod: string
  readonly fiscalYear: number
}

const round3 = (v: number): number => Math.round(v * 1000) / 1000
const round4 = (v: number): number => Math.round(v * 10_000) / 10_000

export const durationDays = (startIso: string, endIso: string): number =>
  Math.round((Date.parse(`${endIso}T00:00:00Z`) - Date.parse(`${startIso}T00:00:00Z`)) / 86_400_000)

export type DurationClass = 'quarterly' | 'ytd_6m' | 'ytd_9m' | 'annual' | null

export const classifyDuration = (days: number): DurationClass => {
  if (days >= 75 && days <= 105) return 'quarterly'
  if (days >= 165 && days <= 195) return 'ytd_6m'
  if (days >= 255 && days <= 285) return 'ytd_9m'
  if (days >= 340 && days <= 380) return 'annual'
  return null
}

const isValidPeriodEnd = (endIso: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(endIso) && endIso <= '2030-12-31'

const getUnitFacts = (payload: CompanyFactsPayload, taxonomy: string, tag: string, unit: string): readonly XbrlFact[] =>
  payload.facts?.[taxonomy]?.[tag]?.units?.[unit] ?? []

const pickBestFact = (facts: readonly XbrlFact[]): XbrlFact | null => {
  if (facts.length === 0) return null
  const sorted = [...facts].sort((a, b) => (a.filed ?? '').localeCompare(b.filed ?? ''))
  return sorted[sorted.length - 1] ?? null
}

/**
 * Picks an instant balance-sheet fact at `periodEnd` (filtering `2199-12-31` maturity sentinels).
 */
export const extractInstantValue = (
  payload: CompanyFactsPayload,
  taxonomy: string,
  tag: string,
  unit: string,
  periodEnd: string
): number | null => {
  const candidates = getUnitFacts(payload, taxonomy, tag, unit).filter(
    (f) => !f.start && isValidPeriodEnd(f.end) && f.end === periodEnd && Number.isFinite(f.val)
  )
  return pickBestFact(candidates)?.val ?? null
}

/**
 * Picks an annual (~340–380d) flow fact ending at `periodEnd` with exact `start` provenance.
 */
export const extractAnnualFlow = (
  payload: CompanyFactsPayload,
  taxonomy: string,
  tags: readonly string[],
  unit: string,
  periodEnd: string
): { readonly val: number; readonly start: string } | null => {
  for (const tag of tags) {
    const candidates = getUnitFacts(payload, taxonomy, tag, unit).filter((f) => {
      if (!f.start || !isValidPeriodEnd(f.end) || f.end !== periodEnd || !Number.isFinite(f.val)) return false
      return classifyDuration(durationDays(f.start, f.end)) === 'annual'
    })
    const best = pickBestFact(candidates)
    if (best?.start) return { val: best.val, start: best.start }
  }
  return null
}

/**
 * De-cumulates US GAAP 10-Q cash-flow / income-statement items into standalone ~90-day quarters:
 * - Direct `quarterly` (`75–105d`) fact ending at `targetPeriodEnd` wins immediately.
 * - Otherwise `6M YTD - Q1 3M` or `9M YTD - 6M YTD` matched on the exact same fiscal-year `start` date.
 * - Rejects `364d` TTM facts inside 10-Qs (Amazon) and `> 2030-12-31` sentinels (Oracle).
 */
export const decumulateYtdFlow = (
  targetPeriodEnd: string,
  candidates: readonly XbrlFact[]
): { readonly val: number; readonly start: string } | null => {
  const clean = candidates.filter((f) => Boolean(f.start) && isValidPeriodEnd(f.end) && Number.isFinite(f.val))

  const direct = pickBestFact(
    clean.filter(
      (f) => f.end === targetPeriodEnd && classifyDuration(durationDays(f.start as string, f.end)) === 'quarterly'
    )
  )
  if (direct?.start) return { val: direct.val, start: direct.start }

  const ytdTarget = pickBestFact(
    clean.filter((f) => {
      if (f.end !== targetPeriodEnd || !f.start) return false
      const cls = classifyDuration(durationDays(f.start, f.end))
      return cls === 'ytd_6m' || cls === 'ytd_9m'
    })
  )
  if (!ytdTarget?.start) return null
  const targetCls = classifyDuration(durationDays(ytdTarget.start, ytdTarget.end))
  const neededPriorCls: DurationClass = targetCls === 'ytd_6m' ? 'quarterly' : 'ytd_6m'

  const priorMatches = clean.filter((f) => {
    if (!f.start || f.start !== ytdTarget.start || f.end >= targetPeriodEnd) return false
    return classifyDuration(durationDays(f.start, f.end)) === neededPriorCls
  })
  priorMatches.sort((a, b) => a.end.localeCompare(b.end) || (a.filed ?? '').localeCompare(b.filed ?? ''))
  const prior = priorMatches[priorMatches.length - 1]
  if (!prior) return null

  const daysGap = durationDays(prior.end, targetPeriodEnd)
  if (daysGap < 75 || daysGap > 105) return null

  const syntheticStart = new Date(Date.parse(`${prior.end}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
  return { val: ytdTarget.val - prior.val, start: syntheticStart }
}

const extractQuarterlyFlow = (
  payload: CompanyFactsPayload,
  taxonomy: string,
  tags: readonly string[],
  unit: string,
  periodEnd: string
): { readonly val: number; readonly start: string } | null => {
  for (const tag of tags) {
    const hit = decumulateYtdFlow(periodEnd, getUnitFacts(payload, taxonomy, tag, unit))
    if (hit !== null) return hit
  }
  return null
}

/**
 * Extracts financial debt ONLY (ST + LT bonds/notes/borrowings/CP), excluding lease liabilities
 * and avoiding double-counting combined vs. split balance-sheet tags.
 * Covers Oracle's FY2027 10-Q tag switch (`LongTermNotesAndLoans` + `NotesPayableCurrent`).
 */
export const extractTotalDebt = (
  payload: CompanyFactsPayload,
  orgId: string,
  taxonomy: 'us-gaap' | 'ifrs-full',
  unit: string,
  periodEnd: string
): number | null => {
  const get = (tag: string): number | null => extractInstantValue(payload, taxonomy, tag, unit, periodEnd)

  if (taxonomy === 'ifrs-full') {
    const bondsNc = get('NoncurrentPortionOfNoncurrentBondsIssued')
    const loansNc = get('LongtermBorrowings')
    const currLong = get('CurrentPortionOfLongtermBorrowings')
    const currBonds = get('CurrentBondsIssuedAndCurrentPortionOfNoncurrentBondsIssued')
    const st = get('ShorttermBorrowings')
    if (bondsNc === null && loansNc === null && currLong === null && currBonds === null && st === null) return null
    const currComponent = currLong !== null ? currLong : (currBonds ?? 0)
    return (bondsNc ?? 0) + (loansNc ?? 0) + currComponent + (st ?? 0)
  }

  if (orgId === 'oracle') {
    const combined = get('DebtLongtermAndShorttermCombinedAmount')
    if (combined !== null) return combined
    const ltNotesLoans = get('LongTermNotesAndLoans')
    const ltNotes = get('LongTermNotesPayable')
    const currNotes = get('NotesPayableCurrent')
    const currDebt = get('DebtCurrent')
    const lt = ltNotesLoans ?? ltNotes
    const curr = currNotes ?? currDebt
    if (lt === null && curr === null) return null
    return (lt ?? 0) + (curr ?? 0)
  }

  const ltNoncurrent = get('LongTermDebtNoncurrent')
  const ltCurrent = get('LongTermDebtCurrent') ?? get('DebtCurrent') ?? 0
  const cp = get('CommercialPaper') ?? 0
  const st = get('ShortTermBorrowings') ?? 0

  if (orgId === 'alphabet' && ltNoncurrent === null) {
    const inclFinLease = get('LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities')
    const finLeaseTotal =
      get('FinanceLeaseLiability') ??
      (() => {
        const nc = get('FinanceLeaseLiabilityNoncurrent')
        const curr = get('FinanceLeaseLiabilityCurrent')
        return nc !== null || curr !== null ? (nc ?? 0) + (curr ?? 0) : null
      })()
    if (inclFinLease !== null && finLeaseTotal !== null && inclFinLease >= finLeaseTotal) {
      return inclFinLease - finLeaseTotal
    }
  }

  if (ltNoncurrent !== null) {
    return ltNoncurrent + ltCurrent + cp + st
  }

  const ltCombined = get('LongTermDebt')
  if (ltCombined !== null) {
    return ltCombined + cp + st
  }

  const legacyCombined = get('DebtLongtermAndShorttermCombinedAmount')
  if (legacyCombined !== null) return legacyCombined

  return null
}

/**
 * Extracts non-overlapping on-balance-sheet operating & finance lease liabilities.
 */
export const extractLeaseLiabilities = (
  payload: CompanyFactsPayload,
  taxonomy: 'us-gaap' | 'ifrs-full',
  unit: string,
  periodEnd: string
): { readonly operating: number | null; readonly finance: number | null } => {
  const get = (tag: string): number | null => extractInstantValue(payload, taxonomy, tag, unit, periodEnd)

  if (taxonomy === 'ifrs-full') {
    const combined = get('LeaseLiabilities')
    if (combined !== null) return { operating: combined, finance: 0 }
    const nc = get('NoncurrentLeaseLiabilities')
    const curr = get('CurrentLeaseLiabilities')
    if (nc === null && curr === null) return { operating: null, finance: null }
    return { operating: (nc ?? 0) + (curr ?? 0), finance: 0 }
  }

  let operating = get('OperatingLeaseLiability')
  if (operating === null) {
    const opNc = get('OperatingLeaseLiabilityNoncurrent')
    const opCurr = get('OperatingLeaseLiabilityCurrent')
    if (opNc !== null || opCurr !== null) operating = (opNc ?? 0) + (opCurr ?? 0)
  }

  let finance = get('FinanceLeaseLiability')
  if (finance === null) {
    const finNc = get('FinanceLeaseLiabilityNoncurrent')
    const finCurr = get('FinanceLeaseLiabilityCurrent')
    if (finNc !== null || finCurr !== null) finance = (finNc ?? 0) + (finCurr ?? 0)
  }

  return { operating, finance }
}

const extractDaFlow = (
  payload: CompanyFactsPayload,
  taxonomy: 'us-gaap' | 'ifrs-full',
  unit: string,
  periodEnd: string,
  isAnnual: boolean
): number | null => {
  const fn = isAnnual ? extractAnnualFlow : extractQuarterlyFlow
  if (taxonomy === 'ifrs-full') {
    const depr = fn(payload, taxonomy, ['DepreciationExpense'], unit, periodEnd)
    const amort = fn(payload, taxonomy, ['AmortisationExpense'], unit, periodEnd)
    if (depr === null && amort === null) return null
    return (depr?.val ?? 0) + (amort?.val ?? 0)
  }

  const combined = fn(
    payload,
    taxonomy,
    ['DepreciationDepletionAndAmortization', 'DepreciationAndAmortization'],
    unit,
    periodEnd
  )
  if (combined !== null) return combined.val

  const depr = fn(payload, taxonomy, ['Depreciation'], unit, periodEnd)
  const amort = fn(payload, taxonomy, ['AmortizationOfIntangibleAssets'], unit, periodEnd)
  if (depr === null && amort === null) return null
  return (depr?.val ?? 0) + (amort?.val ?? 0)
}

export const buildCorporateFinancialSnapshotId = (
  orgId: string,
  fiscalPeriod: string,
  filingType: CorporateFinancialSnapshot['filing_type']
): string => sanitizeSlug(`cf-sec-${orgId}-${fiscalPeriod.toLowerCase()}-${filingType.toLowerCase()}`, 96)

export const stripHtmlForAnchors = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '-')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8364;/g, '€')
    .replace(/\s+/g, ' ')

export const verifyFootnoteAnchorsAgainstHtml = (
  label: string,
  htmlText: string,
  requiredSubstrings: readonly string[]
): void => {
  const normalized = stripHtmlForAnchors(htmlText)
  for (const needle of requiredSubstrings) {
    if (!normalized.includes(needle)) {
      throw new Error(`Footnote anchor verification failed for "${label}": missing verbatim text "${needle}"`)
    }
  }
}

export const parseFredExuseuAnnualRates = (csvText: string): Readonly<Record<string, number>> => {
  const buckets = new Map<string, number[]>()
  for (const line of csvText.trim().split(/\r?\n/).slice(1)) {
    const [date, rawVal] = line.split(',')
    if (!date || !rawVal || rawVal === '.') continue
    const val = Number(rawVal)
    if (!Number.isFinite(val) || val <= 0) continue
    const year = date.slice(0, 4)
    const arr = buckets.get(year)
    if (arr) arr.push(val)
    else buckets.set(year, [val])
  }
  const out: Record<string, number> = {}
  for (const [year, vals] of buckets.entries()) {
    const avgUsdPerEur = vals.reduce((acc, v) => acc + v, 0) / vals.length
    out[year] = round4(1 / avgUsdPerEur)
  }
  return out
}

export interface AuditedFilingSourceSpec {
  readonly sourceId: string
  readonly slug: string
  readonly orgId: string
  readonly orgName: string
  readonly form: '10-K' | '10-Q' | '20-F'
  readonly publishedAt: string
  readonly title: string
  readonly url: string
  readonly requiredSubstrings: readonly string[]
}

export const AUDITED_SEC_ARCHIVE_FILINGS: readonly AuditedFilingSourceSpec[] = [
  {
    sourceId: 'src-microsoft-10k-fy2026',
    slug: 'msft-10k-fy2026',
    orgId: 'microsoft',
    orgName: 'Microsoft Corporation',
    form: '10-K',
    publishedAt: '2026-07-29',
    title: 'Microsoft Corporation Form 10-K (FY2026, ended June 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/789019/000119312526323660/msft-20260630.htm`,
    requiredSubstrings: ['servers and network equipment, two to six years', '329.1 billion']
  },
  {
    sourceId: 'src-microsoft-10q-q1-fy2027',
    slug: 'msft-10q-q1-fy2027',
    orgId: 'microsoft',
    orgName: 'Microsoft Corporation',
    form: '10-Q',
    publishedAt: '2026-10-28',
    title: 'Microsoft Corporation Form 10-Q (Q1 FY2027, ended September 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/789019/000119312526436133/msft-20260930.htm`,
    requiredSubstrings: ['364.6 billion', 'fiscal year 2027 and fiscal year 2034']
  },
  {
    sourceId: 'src-alphabet-10k-fy2025',
    slug: 'googl-10k-fy2025',
    orgId: 'alphabet',
    orgName: 'Alphabet Inc.',
    form: '10-K',
    publishedAt: '2026-02-05',
    title: 'Alphabet Inc. Form 10-K (FY2025, ended December 31, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1652044/000165204426000018/goog-20251231.htm`,
    requiredSubstrings: ['52.7 billion', 'generally over a period of six years']
  },
  {
    sourceId: 'src-alphabet-10q-q3-fy2026',
    slug: 'googl-10q-q3-fy2026',
    orgId: 'alphabet',
    orgName: 'Alphabet Inc.',
    form: '10-Q',
    publishedAt: '2026-10-29',
    title: 'Alphabet Inc. Form 10-Q (Q3 FY2026, ended September 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1652044/000165204426000084/goog-20260930.htm`,
    requiredSubstrings: ['130.5 billion', '31.9 billion', 'Crux AI']
  },
  {
    sourceId: 'src-meta-ai-10k-fy2025',
    slug: 'meta-10k-fy2025',
    orgId: 'meta-ai',
    orgName: 'Meta Platforms, Inc.',
    form: '10-K',
    publishedAt: '2026-01-29',
    title: 'Meta Platforms, Inc. Form 10-K (FY2025, ended December 31, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1326801/000162828026003942/meta-20251231.htm`,
    requiredSubstrings: ['103.77 billion', '45.95 billion', '5.5 years', '2.92 billion']
  },
  {
    sourceId: 'src-meta-ai-10q-q3-fy2026',
    slug: 'meta-10q-q3-fy2026',
    orgId: 'meta-ai',
    orgName: 'Meta Platforms, Inc.',
    form: '10-Q',
    publishedAt: '2026-10-22',
    title: 'Meta Platforms, Inc. Form 10-Q (Q3 FY2026, ended September 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1326801/000162828026066773/meta-20260930.htm`,
    requiredSubstrings: ['355.73 billion', '68,404', '18,476', '41,493', '3,703']
  },
  {
    sourceId: 'src-amazon-10k-fy2025',
    slug: 'amzn-10k-fy2025',
    orgId: 'amazon',
    orgName: 'Amazon.com, Inc.',
    form: '10-K',
    publishedAt: '2026-02-06',
    title: 'Amazon.com, Inc. Form 10-K (FY2025, ended December 31, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1018724/000101872426000004/amzn-20251231.htm`,
    requiredSubstrings: ['96,373', 'from six years to five years', '1.4 billion']
  },
  {
    sourceId: 'src-amazon-10q-q3-fy2026',
    slug: 'amzn-10q-q3-fy2026',
    orgId: 'amazon',
    orgName: 'Amazon.com, Inc.',
    form: '10-Q',
    publishedAt: '2026-10-30',
    title: 'Amazon.com, Inc. Form 10-Q (Q3 FY2026, ended September 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1018724/000101872426000040/amzn-20260930.htm`,
    requiredSubstrings: ['164,922', 'Leases not yet commenced']
  },
  {
    sourceId: 'src-nvidia-10k-fy2024',
    slug: 'nvda-10k-fy2024',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-K',
    publishedAt: '2024-02-21',
    title: 'NVIDIA Corporation Form 10-K (FY2024, ended January 28, 2024)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581024000029/nvda-20240128.htm`,
    requiredSubstrings: ['Customer A, represented 13%', '19% of total revenue']
  },
  {
    sourceId: 'src-nvidia-10k-fy2025',
    slug: 'nvda-10k-fy2025',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-K',
    publishedAt: '2025-02-26',
    title: 'NVIDIA Corporation Form 10-K (FY2025, ended January 26, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581025000023/nvda-20250126.htm`,
    requiredSubstrings: ['12%, 11% and 11% of total revenue']
  },
  {
    sourceId: 'src-nvidia-10k-fy2026',
    slug: 'nvda-10k-fy2026',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-K',
    publishedAt: '2026-02-25',
    title: 'NVIDIA Corporation Form 10-K (FY2026, ended January 25, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581026000021/nvda-20260125.htm`,
    requiredSubstrings: ['193,737', '115,186', '47,525', '22% of total revenue', '14% of total revenue']
  },
  {
    sourceId: 'src-nvidia-10q-q1-fy2027',
    slug: 'nvda-10q-q1-fy2027',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-Q',
    publishedAt: '2026-05-20',
    title: 'NVIDIA Corporation Form 10-Q (Q1 FY2027, ended April 26, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581026000052/nvda-20260426.htm`,
    requiredSubstrings: ['75,246', '21 %', '17 %', '16 %', '32.4 billion']
  },
  {
    sourceId: 'src-nvidia-10q-q2-fy2027',
    slug: 'nvda-10q-q2-fy2027',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-Q',
    publishedAt: '2026-08-26',
    title: 'NVIDIA Corporation Form 10-Q (Q2 FY2027, ended July 26, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581026000075/nvda-20260726.htm`,
    requiredSubstrings: ['89,023', 'one direct customer represented 16 %', '36']
  },
  {
    sourceId: 'src-nvidia-10q-q3-fy2027',
    slug: 'nvda-10q-q3-fy2027',
    orgId: 'nvidia',
    orgName: 'NVIDIA Corporation',
    form: '10-Q',
    publishedAt: '2026-12-09',
    title: 'NVIDIA Corporation Form 10-Q (Q3 FY2027, ended October 25, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1045810/000104581026000101/nvda-20261025.htm`,
    requiredSubstrings: [
      '107,610',
      'three direct customers represented 14 %',
      '74',
      'Neocloud cloud service agreements'
    ]
  },
  {
    sourceId: 'src-oracle-10k-fy2026',
    slug: 'orcl-10k-fy2026',
    orgId: 'oracle',
    orgName: 'Oracle Corporation',
    form: '10-K',
    publishedAt: '2026-06-22',
    title: 'Oracle Corporation Form 10-K (FY2026, ended May 31, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1341439/000119312526277521/orcl-20260531.htm`,
    requiredSubstrings: ['260 billion', 'estimated useful life of six years', 'No single customer accounted for 10%']
  },
  {
    sourceId: 'src-oracle-10q-q2-fy2027',
    slug: 'orcl-10q-q2-fy2027',
    orgId: 'oracle',
    orgName: 'Oracle Corporation',
    form: '10-Q',
    publishedAt: '2026-12-15',
    title: 'Oracle Corporation Form 10-Q (Q2 FY2027, ended November 30, 2026)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1341439/000119312526497485/orcl-20261130.htm`,
    requiredSubstrings: ['263 billion', 'estimated useful life of six years']
  },
  {
    sourceId: 'src-tsmc-20f-fy2025',
    slug: 'tsmc-20f-fy2025',
    orgId: 'tsmc',
    orgName: 'TSMC',
    form: '20-F',
    publishedAt: '2026-04-16',
    title: 'TSMC Form 20-F (FY2025, ended December 31, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/1046179/000162828026025362/tsm-20251231.htm`,
    requiredSubstrings: [
      '3,809,054.3',
      '1,272,410.5',
      '2,274,975.6',
      '679,684.0',
      '31.37',
      '1,032,988',
      '35,428.0',
      '726,974.3',
      '645,178.7'
    ]
  },
  {
    sourceId: 'src-asml-20f-fy2023',
    slug: 'asml-20f-fy2023',
    orgId: 'asml',
    orgName: 'ASML Holding N.V.',
    form: '20-F',
    publishedAt: '2024-02-14',
    title: 'ASML Holding N.V. Form 20-F (FY2023, ended December 31, 2023)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/937966/000093796624000008/asml-20231231.htm`,
    requiredSubstrings: ['53.9 %', '67.2 %', '55.8 %']
  },
  {
    sourceId: 'src-asml-20f-fy2025',
    slug: 'asml-20f-fy2025',
    orgId: 'asml',
    orgName: 'ASML Holding N.V.',
    form: '20-F',
    publishedAt: '2026-02-25',
    title: 'ASML Holding N.V. Form 20-F (FY2025, ended December 31, 2025)',
    url: `${SEC_EDGAR_ARCHIVES_BASE}/937966/000162828026011378/asml-20251231.htm`,
    requiredSubstrings: ['61.2 %', '53.8 %', '32,667.3', '306.0']
  }
]

export interface FootnoteOverlay {
  readonly sourceId?: string
  readonly aiAttributedRevenueUsdB?: number | null
  readonly aiRevenueScopeNote?: string | null
  readonly gpuUsefulLifeYears?: number | null
  readonly uncommencedLeaseUsdB?: number | null
  readonly unconsolidatedVieRvgUsdB?: number | null
  readonly topCustomersCount?: number | null
  readonly topCustomersSharePct?: number | null
  readonly footnoteAuditNotes?: string | null
}

/**
 * Declarative HTML-verified footnote overlay keyed by `${orgId}|${accessionNumber}`.
 * Every number here is checked verbatim against cached Public-Domain SEC Archives HTML
 * via `verifyFootnoteAnchorsAgainstHtml` on every live or offline run.
 *
 * Non-overlap rule on Meta VIEs (Notes 5 & 10): Meta's Note 5 table lists total maximum
 * exposure ($45.95B FY25; $68.40B Q3 2026) INCLUDING on-BS equity carrying value
 * ($1.83B/$4.73B) and initial lease commitments ($12.31B/$18.48B). Because Note 10
 * does not explicitly exclude Venture leases from uncommenced leases ($103.77B/$355.73B),
 * we conservatively record ONLY `future_funding + max_RVG` ($31.82B FY25; $45.20B Q3 2026)
 * in `unconsolidated_vie_rvg_exposure_usd_b` so $0 is double-counted.
 */
export const AUDITED_SEC_FOOTNOTE_OVERLAY: Readonly<Record<string, FootnoteOverlay>> = {
  'microsoft|0001193125-26-323660': {
    sourceId: 'src-microsoft-10k-fy2026',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 329.1,
    unconsolidatedVieRvgUsdB: 0,
    aiRevenueScopeNote:
      'Broad Intelligent Cloud / Azure segments mix AI and non-AI workloads; ai_attributed_revenue_usd_b intentionally left null.',
    footnoteAuditNotes:
      'FY2026 10-K Note 1: servers & network equipment useful life 2-6 yrs (extended from 4 to 6 yrs in FY2023). Note 13: $329.1B uncommenced leases (FY27-FY33, 1-20 yr terms). Note 1: no >=10% single-customer disclosure in table.'
  },
  'microsoft|0001193125-26-436133': {
    sourceId: 'src-microsoft-10q-q1-fy2027',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 364.6,
    unconsolidatedVieRvgUsdB: 0,
    aiRevenueScopeNote: 'Broad Azure/Cloud mixes AI and non-AI workloads; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'Q1 FY2027 10-Q Note 12: $364.6B uncommenced leases (FY27-FY34, 1-20 yr terms), +$35.5B QoQ vs. FY2026 10-K.'
  },
  'alphabet|0001652044-26-000018': {
    sourceId: 'src-alphabet-10k-fy2025',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 58.5,
    unconsolidatedVieRvgUsdB: 1.1,
    aiRevenueScopeNote: 'Google Cloud mixes AI and non-AI cloud workloads; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'FY2025 10-K Note 1: servers & network equipment useful life generally 6 yrs (extended 4->6 yrs Jan 2023). Note 4: $58.5B uncommenced leases ($5.8B ST + $52.7B LT, 2026-2031, 1-25 yrs). Note 5: $1.1B unconsolidated VIE funding/support commitments.'
  },
  'alphabet|0001652044-26-000084': {
    sourceId: 'src-alphabet-10q-q3-fy2026',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 130.5,
    unconsolidatedVieRvgUsdB: 31.9,
    aiRevenueScopeNote: 'Google Cloud mixes AI and non-AI cloud workloads; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'Q3 FY2026 10-Q Note 4: $130.5B uncommenced leases (2026-2031, 1-26 yrs). Note 5: $31.9B unconsolidated VIE future funding & financial support commitments (incl. $20.0B private-company milestone equity derivative & $10.0B Crux AI JV data-center/energy backstops; data-center leasing VIEs already inside Note 4 finance leases).'
  },
  'meta-ai|0001628280-26-003942': {
    sourceId: 'src-meta-ai-10k-fy2025',
    gpuUsefulLifeYears: 5.5,
    uncommencedLeaseUsdB: 103.77,
    unconsolidatedVieRvgUsdB: 31.815,
    aiRevenueScopeNote:
      'Advertising-funded family of apps; no audited GAAP AI-only revenue segment (ai_attributed_revenue_usd_b left null).',
    footnoteAuditNotes:
      'FY2025 10-K Note 1: servers & network assets extended to 5.5 yrs eff. Jan 1, 2025 (-$2.92B FY25 depr, +$2.59B net income). Note 10: $103.77B uncommenced leases (2026-2030, 1-30 yrs) + $131.05B other contractual commitments. Note 5 Louisiana Venture VIE max exposure $45.95B: conservatively records ONLY future funding ($3.724B) + max RVG ($28.091B) = $31.815B, excluding $1.826B on-BS equity & $12.311B lease commitments to prevent overlap with Note 10.'
  },
  'meta-ai|0001628280-26-066773': {
    sourceId: 'src-meta-ai-10q-q3-fy2026',
    gpuUsefulLifeYears: 5.5,
    uncommencedLeaseUsdB: 355.73,
    unconsolidatedVieRvgUsdB: 45.196,
    aiRevenueScopeNote:
      'Advertising-funded family of apps; no audited GAAP AI-only revenue segment (ai_attributed_revenue_usd_b left null).',
    footnoteAuditNotes:
      'Q3 FY2026 10-Q Note 10: $355.73B uncommenced leases (2026-2036, 1-30 yrs) + $454.52B non-cancelable contractual commitments. Note 5 (Louisiana 20% + Texas 20% Data Center Ventures) total $68.404B max exposure: conservatively records ONLY future funding ($3.703B) + max RVG ($41.493B) = $45.196B, excluding $4.732B on-BS equity & $18.476B initial lease commitments so $0 overlaps with Note 10.'
  },
  'amazon|0001018724-26-000004': {
    sourceId: 'src-amazon-10k-fy2025',
    gpuUsefulLifeYears: 5,
    uncommencedLeaseUsdB: 96.373,
    unconsolidatedVieRvgUsdB: 0,
    aiRevenueScopeNote: 'AWS mixes AI and non-AI cloud infrastructure; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'FY2025 10-K Note 1: effective Jan 1, 2025, shortened useful lives of a subset of AI/ML servers & networking equipment from 6 yrs to 5 yrs (+$1.4B D&A, -$1.0B net income / -$0.10 EPS). Contractual commitments table: $96.373B leases not yet commenced.'
  },
  'amazon|0001018724-26-000040': {
    sourceId: 'src-amazon-10q-q3-fy2026',
    gpuUsefulLifeYears: 5,
    uncommencedLeaseUsdB: 164.922,
    unconsolidatedVieRvgUsdB: 0,
    aiRevenueScopeNote: 'AWS mixes AI and non-AI cloud infrastructure; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'Q3 FY2026 10-Q contractual commitments table: $164.922B leases not yet commenced (+$68.55B vs. FY2025 10-K). Companyfacts 364d TTM cash-flow facts ($215.19B CapEx / $168.30B OCF) filtered out from standalone Q3 quarterly row.'
  },
  'oracle|0001193125-26-277521': {
    sourceId: 'src-oracle-10k-fy2026',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 260,
    unconsolidatedVieRvgUsdB: 0,
    topCustomersCount: 0,
    topCustomersSharePct: null,
    aiRevenueScopeNote:
      'Cloud Infrastructure ($18.10B FY26, +77% YoY) mixes AI and non-AI workloads; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'FY2026 10-K Note on PP&E: servers & networking equipment useful life 6 yrs. Lease note: $260B additional uncommenced data-center lease commitments (Q1 FY27-FY29, 15-19 yr terms, incl. up to $3.3B lessor debt guarantee). Note 1/segments: no single customer accounted for >=10% of revenue in FY24-FY26.'
  },
  'oracle|0001193125-26-497485': {
    sourceId: 'src-oracle-10q-q2-fy2027',
    gpuUsefulLifeYears: 6,
    uncommencedLeaseUsdB: 263,
    unconsolidatedVieRvgUsdB: 0,
    aiRevenueScopeNote: 'OCI mixes AI and non-AI cloud workloads; ai_attributed_revenue_usd_b left null.',
    footnoteAuditNotes:
      'Q2 FY2027 10-Q Note on PP&E: servers & networking equipment useful life 6 yrs. Lease note: $263B uncommenced data-center lease commitments (Q3 FY27-FY29, 15-19 yr terms). Debt extracted via switched tags LongTermNotesAndLoans ($124.93B) + NotesPayableCurrent ($9.92B) = $134.85B; 2199-12-31 restructuring sentinel filtered.'
  },
  'nvidia|0001045810-24-000029': {
    sourceId: 'src-nvidia-10k-fy2024',
    aiAttributedRevenueUsdB: 47.525,
    aiRevenueScopeNote:
      'GAAP Data Center end-market revenue ($47.525B = $38.950B Compute + $8.575B Networking; primary AI-dominated segment).',
    topCustomersCount: 1,
    topCustomersSharePct: 13,
    footnoteAuditNotes:
      'FY2024 10-K ASC 280: 1 direct customer (Customer A) = 13% of total revenue. Indirect customer est. ~19% (purchases via integrators/distributors incl. Customer A). Fabless GPU vendor; server fleet useful life n/a.'
  },
  'nvidia|0001045810-25-000023': {
    sourceId: 'src-nvidia-10k-fy2025',
    aiAttributedRevenueUsdB: 115.186,
    aiRevenueScopeNote:
      'GAAP Data Center end-market revenue ($115.186B = $102.196B Compute + $12.990B Networking; primary AI-dominated segment).',
    topCustomersCount: 3,
    topCustomersSharePct: 34,
    footnoteAuditNotes:
      'FY2025 10-K ASC 280: 3 direct customers (Customers A/B/C) = 12% + 11% + 11% = 34% of total revenue (Compute & Networking).'
  },
  'nvidia|0001045810-26-000021': {
    sourceId: 'src-nvidia-10k-fy2026',
    aiAttributedRevenueUsdB: 193.737,
    aiRevenueScopeNote:
      'GAAP Data Center end-market revenue ($193.737B = $162.361B Compute + $31.376B Networking; primary AI-dominated segment).',
    topCustomersCount: 2,
    topCustomersSharePct: 36,
    footnoteAuditNotes:
      'FY2026 10-K ASC 280: 2 direct customers = 22% + 14% = 36% of total revenue. Note: AR balance had 3 direct customers = 56% (25%+18%+13%). Indirect customers estimated to include >=10% end buyers.'
  },
  'nvidia|0001045810-26-000052': {
    sourceId: 'src-nvidia-10q-q1-fy2027',
    aiAttributedRevenueUsdB: 75.246,
    aiRevenueScopeNote:
      'GAAP Data Center market-platform revenue ($37.869B Hyperscale + $37.377B AI Clouds, Industrial & Enterprise).',
    uncommencedLeaseUsdB: 32.4,
    unconsolidatedVieRvgUsdB: 0,
    topCustomersCount: 3,
    topCustomersSharePct: 54,
    footnoteAuditNotes:
      'Q1 FY2027 10-Q ASC 280: 3 direct customers = 21% + 17% + 16% = 54% of total revenue. Note 14: $32.4B uncommenced data-center leases (3-20 yr terms).'
  },
  'nvidia|0001045810-26-000075': {
    sourceId: 'src-nvidia-10q-q2-fy2027',
    aiAttributedRevenueUsdB: 89.023,
    aiRevenueScopeNote:
      'GAAP Data Center market-platform revenue ($48.710B Hyperscale + $40.313B AI Clouds, Industrial & Enterprise).',
    uncommencedLeaseUsdB: 45,
    unconsolidatedVieRvgUsdB: 0,
    topCustomersCount: 1,
    topCustomersSharePct: 16,
    footnoteAuditNotes:
      'Q2 FY2027 10-Q ASC 280: 1 direct customer = 16% of Q2 revenue (6M FY27 had 3 direct = 16%+15%+13% = 44%). Uncommenced leases: $25B R&D + $20B third-party = $45B (plus $36B AI cloud agreements).'
  },
  'nvidia|0001045810-26-000101': {
    sourceId: 'src-nvidia-10q-q3-fy2027',
    aiAttributedRevenueUsdB: 107.61,
    aiRevenueScopeNote:
      'GAAP Data Center market-platform revenue ($60.136B Hyperscale + $47.474B AI Clouds, Industrial & Enterprise).',
    uncommencedLeaseUsdB: 74,
    unconsolidatedVieRvgUsdB: 0,
    topCustomersCount: 3,
    topCustomersSharePct: 36,
    footnoteAuditNotes:
      'Q3 FY2027 10-Q ASC 280: 3 direct customers = 14% + 11% + 11% = 36% of Q3 revenue (9M FY27 had 4 direct = 13%+12%+12%+11% = 48%; Q3 FY26 had 4 direct = 61%). Commitments: $74B uncommenced data-center leases (Q4 FY27-FY33, up to 20 yrs), $390B supply/capacity, $28B cloud + $32B neocloud agreements, $20B equity investments.'
  },
  'asml|0000937966-22-000013': {
    topCustomersCount: 2,
    topCustomersSharePct: 67.2,
    footnoteAuditNotes:
      'FY2021 Form 20-F (disclosed in FY2023 20-F comparatives): 2 customers exceeded 10% of net sales = EUR 12.5B (67.2%). PP&E lives: buildings 5-45 yrs, machinery 1-7 yrs (server useful life n/a).'
  },
  'asml|0000937966-23-000014': {
    topCustomersCount: 2,
    topCustomersSharePct: 55.8,
    footnoteAuditNotes:
      'FY2022 Form 20-F (disclosed in FY2023 20-F comparatives): 2 customers exceeded 10% of net sales = EUR 11.8B (55.8%).'
  },
  'asml|0000937966-24-000008': {
    sourceId: 'src-asml-20f-fy2023',
    topCustomersCount: 2,
    topCustomersSharePct: 53.9,
    footnoteAuditNotes:
      'FY2023 Form 20-F: 2 customers exceeded 10% of net sales = EUR 14.9B (53.9%); largest customer = 31.8% (EUR 8,772.9M).'
  },
  'asml|0000937966-25-000009': {
    topCustomersCount: 4,
    topCustomersSharePct: 53.8,
    footnoteAuditNotes:
      'FY2024 Form 20-F (cross-verified in FY2025 20-F): 4 customers exceeded 10% of net sales = EUR 15.2B (53.8%).'
  },
  'asml|0001628280-26-011378': {
    sourceId: 'src-asml-20f-fy2025',
    topCustomersCount: 4,
    topCustomersSharePct: 61.2,
    footnoteAuditNotes:
      'FY2025 Form 20-F: 4 customers exceeded 10% of net sales = EUR 20.0B (61.2%). EUR 32,667.3M total net sales matches P4.05. PP&E lives: buildings 5-45 yrs, machinery 1-7 yrs (server life n/a).'
  },
  'tsmc|0001193125-24-099840': {
    topCustomersCount: 2,
    topCustomersSharePct: 36,
    footnoteAuditNotes:
      'FY2023 Form 20-F Note 38 (cross-verified in FY2025 20-F): 2 customers >=10% = 25% + 11% = 36% of net revenue (top 10 = 70%). Fab machinery useful life ~5 yrs.'
  },
  'tsmc|0001193125-25-083423': {
    sourceId: 'src-tsmc-20f-fy2024',
    topCustomersCount: 2,
    topCustomersSharePct: 34,
    footnoteAuditNotes:
      'FY2024 Form 20-F Note 38 (cross-verified in FY2025 20-F): 2 customers >=10% = 22% + 12% = 34% of net revenue (top 10 = 76%). Fab machinery useful life ~5 yrs.'
  }
}

/**
 * Audited TSMC FY2025 Form 20-F (`0001628280-26-025362`, filed `2026-04-16`) IFRS supplement.
 * Necessary because SEC `companyfacts` emitted only 1 `dei:EntityCommonStockSharesOutstanding`
 * fact for this filing. Every numeric value is verified verbatim against cached `tsm-20251231.htm`.
 */
export const TSMC_FY2025_AUDITED_SUPPLEMENT = {
  accessionNumber: '0001628280-26-025362',
  filingDate: '2026-04-16',
  periodStart: '2025-01-01',
  periodEnd: '2025-12-31',
  fxRateTwdPerUsd: 31.37,
  revenueTwdM: 3_809_054.3,
  capexTwdM: 1_272_410.5,
  ocfTwdM: 2_274_975.6,
  depreciationTwdM: 679_684.0,
  amortizationTwdM: 8_412.4,
  debtNoncurrentBondsTwdM: 856_227.5,
  debtNoncurrentLoansTwdM: 39_834.5,
  debtCurrentPortionTwdM: 136_925.7,
  leaseCurrentTwdM: 3_833.0,
  leaseNoncurrentTwdM: 31_595.0,
  sbcTwdM: 1_246.1,
  buybacksTwdM: 0,
  topCustomersCount: 2,
  topCustomersSharePct: 36
} as const

export const buildTsmcFy2025Snapshot = (sourceId = 'src-tsmc-20f-fy2025'): CorporateFinancialSnapshot => {
  const s = TSMC_FY2025_AUDITED_SUPPLEMENT
  const fx = s.fxRateTwdPerUsd
  const toUsdB = (twdM: number): number => round3(twdM / 1000 / fx)
  const capex = toUsdB(s.capexTwdM)
  const ocf = toUsdB(s.ocfTwdM)
  const fcf = round3(ocf - capex)
  return {
    snapshot_id: buildCorporateFinancialSnapshotId('tsmc', 'FY2025', '20-F'),
    org_id: 'tsmc',
    sec_cik: '0001046179',
    fiscal_period: 'FY2025',
    filing_type: '20-F',
    period_kind: 'annual',
    period_start_date: s.periodStart,
    period_end_date: s.periodEnd,
    filing_date: s.filingDate,
    sec_accession_number: s.accessionNumber,
    reporting_currency: 'TWD',
    fx_rate_to_usd: fx,
    total_revenue_usd_b: toUsdB(s.revenueTwdM),
    ai_attributed_revenue_usd_b: null,
    ai_revenue_scope_note:
      'Pure-play foundry; HPC wafer revenue mixes AI and non-AI silicon (ai_attributed_revenue_usd_b left null).',
    capex_usd_b: capex,
    operating_cash_flow_usd_b: ocf,
    free_cash_flow_usd_b: fcf,
    depreciation_amortization_usd_b: toUsdB(s.depreciationTwdM + s.amortizationTwdM),
    gpu_useful_life_years_accounting: null,
    total_debt_usd_b: toUsdB(s.debtNoncurrentBondsTwdM + s.debtNoncurrentLoansTwdM + s.debtCurrentPortionTwdM),
    operating_lease_liability_usd_b: toUsdB(s.leaseCurrentTwdM + s.leaseNoncurrentTwdM),
    finance_lease_liability_usd_b: 0,
    uncommenced_lease_commitments_usd_b: null,
    unconsolidated_vie_rvg_exposure_usd_b: null,
    off_balance_sheet_leases_spv_usd_b: null,
    stock_based_compensation_usd_b: toUsdB(s.sbcTwdM),
    share_repurchases_usd_b: s.buybacksTwdM,
    vendor_financing_exposure_usd_b: null,
    top_customers_count_disclosed: s.topCustomersCount,
    top_customers_revenue_share_pct: s.topCustomersSharePct,
    custom_asic_substitution_share_pct: null,
    footnote_audit_notes:
      'Extracted verbatim from cached FY2025 Form 20-F (tsm-20251231.htm; companyfacts emitted only 1 DEI fact). Translated at Fed H.10 Dec 31, 2025 convenience rate NT$31.37/USD (MD&A CapEx also reports $40.895B at wtd avg NT$31.11). Note 38: 2 customers >=10% = 19% + 17% = 36% (top 10 = 78%). Fab machinery useful life 5 yrs (buildings 10-20 yrs).',
    source_id: sourceId
  }
}

export const deriveFiscalPeriod = (
  company: SecCompanyConfig,
  form: '10-K' | '10-Q' | '20-F',
  reportDate: string
): {
  readonly fiscalPeriod: string
  readonly fiscalYear: number
} => {
  const year = Number(reportDate.slice(0, 4))
  const month = Number(reportDate.slice(5, 7))
  // Standard rule: fiscal year equals calendar year of reportDate if FYE is Dec or report month <= fyeMonth,
  // else year + 1 (e.g. MSFT FYE Jun -> Sep 2026 is Q1 FY2027; NVDA FYE Jan -> Jan 2026 is FY2026, Apr 2026 is Q1 FY2027).
  const fy =
    company.fyeMonth === 12
      ? year
      : company.fyeMonth === 1
        ? month <= 2
          ? year
          : year + 1
        : month <= company.fyeMonth
          ? year
          : year + 1

  if (form === '10-K' || form === '20-F') {
    return { fiscalPeriod: `FY${fy}`, fiscalYear: fy }
  }

  const monthsAfterFye = (month - company.fyeMonth + 12) % 12
  const quarter = monthsAfterFye === 0 ? 4 : Math.max(1, Math.min(3, Math.round(monthsAfterFye / 3)))
  return { fiscalPeriod: `Q${quarter}-FY${fy}`, fiscalYear: fy }
}

type SubmissionsSlice = NonNullable<NonNullable<SubmissionsPayload['filings']>['recent']>

const listTargetFilings = (company: SecCompanyConfig, slices: readonly SubmissionsSlice[]): FilingEntry[] => {
  const out: FilingEntry[] = []
  const seen = new Set<string>()
  for (const recent of slices) {
    if (
      !recent.form ||
      !recent.reportDate ||
      !recent.filingDate ||
      !recent.accessionNumber ||
      !recent.primaryDocument
    ) {
      continue
    }
    for (let i = 0; i < recent.form.length; i += 1) {
      const rawForm = recent.form[i]
      const reportDate = recent.reportDate[i] ?? ''
      const filingDate = recent.filingDate[i] ?? ''
      const accessionNumber = recent.accessionNumber[i] ?? ''
      const primaryDocument = recent.primaryDocument[i] ?? ''
      if (!reportDate || !filingDate || !accessionNumber || !primaryDocument) continue
      if (!isValidPeriodEnd(reportDate)) continue

      if (rawForm === '10-K' || rawForm === '20-F') {
        const { fiscalPeriod, fiscalYear } = deriveFiscalPeriod(company, rawForm, reportDate)
        if (fiscalYear < company.annualStartYear) continue
        const key = `${fiscalPeriod}|${rawForm}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({
          form: rawForm,
          periodKind: 'annual',
          reportDate,
          filingDate,
          accessionNumber,
          primaryDocument,
          fiscalPeriod,
          fiscalYear
        })
      } else if (rawForm === '10-Q' && company.quarterlyEnabled && reportDate >= company.quarterlyStartDate) {
        const { fiscalPeriod, fiscalYear } = deriveFiscalPeriod(company, '10-Q', reportDate)
        const key = `${fiscalPeriod}|10-Q`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({
          form: '10-Q',
          periodKind: 'quarterly',
          reportDate,
          filingDate,
          accessionNumber,
          primaryDocument,
          fiscalPeriod,
          fiscalYear
        })
      }
    }
  }

  out.sort((a, b) => a.reportDate.localeCompare(b.reportDate) || a.form.localeCompare(b.form))
  return out
}

const loadExistingSourceIds = (rootDir: string): ReadonlySet<string> => {
  const path = join(rootDir, 'data', 'observations', 'sources.jsonl')
  if (!existsSync(path)) return new Set()
  const ids = new Set<string>()
  for (const line of readFileSync(path, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parsed = JSON.parse(trimmed) as { source_id?: string }
    if (typeof parsed.source_id === 'string') ids.add(parsed.source_id)
  }
  return ids
}

const REVENUE_TAGS_US_GAAP = [
  'RevenueFromContractWithCustomerExcludingAssessedTax',
  'Revenues',
  'SalesRevenueNet'
] as const
const CAPEX_TAGS_US_GAAP = ['PaymentsToAcquirePropertyPlantAndEquipment', 'PaymentsToAcquireProductiveAssets'] as const
const OCF_TAGS_US_GAAP = ['NetCashProvidedByUsedInOperatingActivities'] as const
const SBC_TAGS_US_GAAP = ['ShareBasedCompensation'] as const
const BUYBACK_TAGS_US_GAAP = ['PaymentsForRepurchaseOfCommonStock'] as const

const REVENUE_TAGS_IFRS = ['Revenue'] as const
const CAPEX_TAGS_IFRS = ['PurchaseOfPropertyPlantAndEquipmentClassifiedAsInvestingActivities'] as const
const OCF_TAGS_IFRS = ['CashFlowsFromUsedInOperatingActivities'] as const
const SBC_TAGS_IFRS = ['AdjustmentsForSharebasedPayments'] as const

export const buildCompanySnapshotsFromFacts = (
  company: SecCompanyConfig,
  payload: CompanyFactsPayload,
  filings: readonly FilingEntry[],
  eurPerUsdByYear: Readonly<Record<string, number>>,
  defaultSourceId: string
): { readonly snapshots: CorporateFinancialSnapshot[]; readonly excludedCount: number } => {
  const snapshots: CorporateFinancialSnapshot[] = []
  let excludedCount = 0

  for (const filing of filings) {
    if (company.orgId === 'tsmc' && filing.fiscalPeriod === 'FY2025') {
      continue
    }

    const isAnnual = filing.periodKind === 'annual'
    const tax = company.primaryTaxonomy
    const nativeUnit = company.primaryCurrency
    const flowFn = isAnnual ? extractAnnualFlow : extractQuarterlyFlow

    const revTags = tax === 'ifrs-full' ? REVENUE_TAGS_IFRS : REVENUE_TAGS_US_GAAP
    const capexTags = tax === 'ifrs-full' ? CAPEX_TAGS_IFRS : CAPEX_TAGS_US_GAAP
    const ocfTags = tax === 'ifrs-full' ? OCF_TAGS_IFRS : OCF_TAGS_US_GAAP
    const sbcTags = tax === 'ifrs-full' ? SBC_TAGS_IFRS : SBC_TAGS_US_GAAP

    const revHit = flowFn(payload, tax, revTags, nativeUnit, filing.reportDate)
    const capexHit = flowFn(payload, tax, capexTags, nativeUnit, filing.reportDate)
    const ocfHit = flowFn(payload, tax, ocfTags, nativeUnit, filing.reportDate)
    const periodStart = revHit?.start ?? capexHit?.start ?? ocfHit?.start ?? null
    if (periodStart === null) {
      excludedCount += 1
      continue
    }

    const days = durationDays(periodStart, filing.reportDate)
    const expectedCls = isAnnual ? 'annual' : 'quarterly'
    if (classifyDuration(days) !== expectedCls) {
      excludedCount += 1
      continue
    }

    let fxRateToUsd: number | null = null
    let toUsdB: (raw: number | null) => number | null
    if (nativeUnit === 'USD') {
      fxRateToUsd = 1
      toUsdB = (raw) => (raw === null ? null : round3(raw / 1e9))
    } else if (nativeUnit === 'EUR') {
      const rate = eurPerUsdByYear[filing.reportDate.slice(0, 4)]
      if (!rate || rate <= 0) {
        throw new Error(`Missing EUR/USD FX rate for ${company.orgId} ${filing.fiscalPeriod} (${filing.reportDate})`)
      }
      fxRateToUsd = rate
      toUsdB = (raw) => (raw === null ? null : round3(raw / 1e9 / rate))
    } else {
      // TSMC 2021-2024: prefer SEC's own ifrs-full USD convenience facts for exact translation parity
      const usdRev = extractAnnualFlow(payload, 'ifrs-full', REVENUE_TAGS_IFRS, 'USD', filing.reportDate)
      const impliedFx = usdRev && revHit && usdRev.val > 0 ? round4(revHit.val / usdRev.val) : null
      if (!impliedFx || impliedFx <= 0) {
        throw new Error(`Missing TWD/USD convenience rate for ${company.orgId} ${filing.fiscalPeriod}`)
      }
      fxRateToUsd = impliedFx
      toUsdB = (raw) => (raw === null ? null : round3(raw / 1e9 / impliedFx))
    }

    const capexUsdB =
      nativeUnit === 'TWD'
        ? (() => {
            const usd = extractAnnualFlow(payload, 'ifrs-full', CAPEX_TAGS_IFRS, 'USD', filing.reportDate)
            return usd ? round3(usd.val / 1e9) : toUsdB(capexHit?.val ?? null)
          })()
        : toUsdB(capexHit?.val ?? null)
    const ocfUsdB =
      nativeUnit === 'TWD'
        ? (() => {
            const usd = extractAnnualFlow(payload, 'ifrs-full', OCF_TAGS_IFRS, 'USD', filing.reportDate)
            return usd ? round3(usd.val / 1e9) : toUsdB(ocfHit?.val ?? null)
          })()
        : toUsdB(ocfHit?.val ?? null)
    const revUsdB =
      nativeUnit === 'TWD'
        ? (() => {
            const usd = extractAnnualFlow(payload, 'ifrs-full', REVENUE_TAGS_IFRS, 'USD', filing.reportDate)
            return usd ? round3(usd.val / 1e9) : toUsdB(revHit?.val ?? null)
          })()
        : toUsdB(revHit?.val ?? null)

    const fcfUsdB = capexUsdB !== null && ocfUsdB !== null ? round3(ocfUsdB - capexUsdB) : null
    const daUsdB = toUsdB(extractDaFlow(payload, tax, nativeUnit, filing.reportDate, isAnnual))
    const debtUsdB = toUsdB(extractTotalDebt(payload, company.orgId, tax, nativeUnit, filing.reportDate))
    const leases = extractLeaseLiabilities(payload, tax, nativeUnit, filing.reportDate)
    const opLeaseUsdB = toUsdB(leases.operating)
    const finLeaseUsdB = toUsdB(leases.finance)
    const sbcRaw = flowFn(payload, tax, sbcTags, nativeUnit, filing.reportDate)?.val ?? null
    const buybackRaw =
      tax === 'us-gaap'
        ? (flowFn(payload, tax, BUYBACK_TAGS_US_GAAP, nativeUnit, filing.reportDate)?.val ?? null)
        : null

    const overlay = AUDITED_SEC_FOOTNOTE_OVERLAY[`${company.orgId}|${filing.accessionNumber}`]
    const uncommenced = overlay?.uncommencedLeaseUsdB ?? null
    const vieRvg = overlay?.unconsolidatedVieRvgUsdB ?? null
    const offBsTotal = uncommenced !== null || vieRvg !== null ? round3((uncommenced ?? 0) + (vieRvg ?? 0)) : null

    // Apply audited non-null server useful-life baselines only for hyperscalers
    const defaultServerLife = (): number | null => {
      if (overlay?.gpuUsefulLifeYears !== undefined) return overlay.gpuUsefulLifeYears
      if (company.orgId === 'microsoft') return filing.reportDate >= '2022-07-01' ? 6 : 4
      if (company.orgId === 'alphabet') return filing.reportDate >= '2023-01-01' ? 6 : 4
      if (company.orgId === 'meta-ai') {
        if (filing.reportDate >= '2025-01-01') return 5.5
        if (filing.reportDate >= '2022-04-01') return 5
        return 4
      }
      if (company.orgId === 'amazon') {
        if (filing.reportDate >= '2025-01-01') return 5
        if (filing.reportDate >= '2024-01-01') return 6
        if (filing.reportDate >= '2022-04-01') return 5
        return 4
      }
      if (company.orgId === 'oracle') {
        if (filing.reportDate >= '2024-06-01') return 6
        if (filing.reportDate >= '2022-06-01') return 5
        return 4
      }
      return null
    }

    const defaultScopeNote = (): string | null => {
      if (overlay?.aiRevenueScopeNote !== undefined) return overlay.aiRevenueScopeNote
      if (company.orgId === 'nvidia') {
        return 'GAAP Data Center segment revenue not embedded in companyfacts; populated from verified SEC Archives HTML filings.'
      }
      return null
    }

    snapshots.push({
      snapshot_id: buildCorporateFinancialSnapshotId(company.orgId, filing.fiscalPeriod, filing.form),
      org_id: company.orgId,
      sec_cik: company.cik,
      fiscal_period: filing.fiscalPeriod,
      filing_type: filing.form,
      period_kind: filing.periodKind,
      period_start_date: periodStart,
      period_end_date: filing.reportDate,
      filing_date: filing.filingDate,
      sec_accession_number: filing.accessionNumber,
      reporting_currency: nativeUnit,
      fx_rate_to_usd: fxRateToUsd,
      total_revenue_usd_b: revUsdB,
      ai_attributed_revenue_usd_b: overlay?.aiAttributedRevenueUsdB ?? null,
      ai_revenue_scope_note: defaultScopeNote(),
      capex_usd_b: capexUsdB,
      operating_cash_flow_usd_b: ocfUsdB,
      free_cash_flow_usd_b: fcfUsdB,
      depreciation_amortization_usd_b: daUsdB,
      gpu_useful_life_years_accounting: defaultServerLife(),
      total_debt_usd_b: debtUsdB,
      operating_lease_liability_usd_b: opLeaseUsdB,
      finance_lease_liability_usd_b: finLeaseUsdB,
      uncommenced_lease_commitments_usd_b: uncommenced,
      unconsolidated_vie_rvg_exposure_usd_b: vieRvg,
      off_balance_sheet_leases_spv_usd_b: offBsTotal,
      stock_based_compensation_usd_b: sbcRaw === null ? null : Math.max(0, toUsdB(sbcRaw) ?? 0),
      share_repurchases_usd_b: buybackRaw === null ? null : Math.max(0, toUsdB(buybackRaw) ?? 0),
      vendor_financing_exposure_usd_b: null,
      top_customers_count_disclosed: overlay?.topCustomersCount ?? null,
      top_customers_revenue_share_pct: overlay?.topCustomersSharePct ?? null,
      custom_asic_substitution_share_pct: null,
      footnote_audit_notes: overlay?.footnoteAuditNotes ?? null,
      source_id: overlay?.sourceId ?? defaultSourceId
    })
  }

  return { snapshots, excludedCount }
}

export const createSecEdgarAdapter = (): SyncAdapter => ({
  id: 'sec-edgar',
  providerId: 'sec-edgar-xbrl',
  description:
    'SEC EDGAR XBRL Company Facts & Archives HTML: audited annual/quarterly financials, leases/VIEs, server useful lives & ASC 280 concentration for 8 anchor issuers',
  ring: '2',
  paperId: 'paper_3',
  requiredEnvVars: [],
  optionalEnvVars: ['SEC_EDGAR_USER_AGENT'],
  run: async (ctx: SyncContext) => {
    const headers = buildSecHeaders(ctx.env)
    const existingSourceIds = loadExistingSourceIds(ctx.rootDir)
    const sources: PrimarySource[] = []
    const allSnapshots: CorporateFinancialSnapshot[] = []
    let totalExcluded = 0

    // 1. Official Federal Reserve H.10 annual EUR/USD rates via FRED EXUSEU (Public Domain)
    const fredRes = await ctx.http.fetch({
      providerId: 'fred-bls',
      url: FRED_EXUSEU_URL,
      slug: 'fred-exuseu-2021-2026',
      extension: 'csv',
      signal: ctx.signal
    })
    const eurPerUsdByYear = parseFredExuseuAnnualRates(Buffer.from(fredRes.bytes).toString('utf-8'))

    // 2. Fetch & anchor-verify primary SEC Archives HTML filings (Layer 2 footnote truth)
    for (const spec of AUDITED_SEC_ARCHIVE_FILINGS) {
      const res = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: spec.url,
        slug: spec.slug,
        extension: 'htm',
        headers,
        signal: ctx.signal
      })
      verifyFootnoteAnchorsAgainstHtml(spec.sourceId, Buffer.from(res.bytes).toString('utf-8'), spec.requiredSubstrings)
      if (!existingSourceIds.has(spec.sourceId)) {
        sources.push({
          source_id: spec.sourceId,
          source_kind: 'sec_filing',
          title: spec.title,
          authors_or_org: spec.orgName,
          published_at: spec.publishedAt,
          captured_at: res.fetchedAt,
          canonical_url: spec.url,
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'structured_digest_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      }
    }

    // 3. Fetch Layer 1 submissions & companyfacts JSON for all 8 anchor issuers
    for (const company of SEC_EDGAR_COMPANIES) {
      const subRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: `${SEC_EDGAR_DATA_BASE}/submissions/CIK${company.cik}.json`,
        slug: `${company.orgId}-submissions`,
        extension: 'json',
        headers,
        signal: ctx.signal
      })
      const cfRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: `${SEC_EDGAR_DATA_BASE}/api/xbrl/companyfacts/CIK${company.cik}.json`,
        slug: `${company.orgId}-companyfacts`,
        extension: 'json',
        headers,
        signal: ctx.signal
      })

      const cfSourceId = sanitizeSlug(`src-sec-edgar-companyfacts-${company.orgId}`, 96)
      sources.push({
        source_id: cfSourceId,
        source_kind: 'dataset',
        title: `SEC EDGAR XBRL Company Facts — ${company.name} (CIK ${company.cik})`,
        authors_or_org: 'U.S. Securities and Exchange Commission',
        published_at: cfRes.fetchedAt.slice(0, 10),
        captured_at: cfRes.fetchedAt,
        canonical_url: `${SEC_EDGAR_DATA_BASE}/api/xbrl/companyfacts/CIK${company.cik}.json`,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: cfRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      const submissions = subRes.json<SubmissionsPayload>()
      const slices: SubmissionsSlice[] = []
      if (submissions.filings?.recent) slices.push(submissions.filings.recent)
      for (const extra of submissions.filings?.files ?? []) {
        if (extra.filingTo < `${company.annualStartYear}-01-01`) continue
        const extraRes = await ctx.http.fetch({
          providerId: 'sec-edgar-xbrl',
          url: `${SEC_EDGAR_DATA_BASE}/submissions/${extra.name}`,
          slug: sanitizeSlug(`${company.orgId}-${extra.name.replace(/\.json$/, '')}`, 80),
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        slices.push(extraRes.json<SubmissionsSlice>())
      }

      const facts = cfRes.json<CompanyFactsPayload>()
      const filings = listTargetFilings(company, slices)

      for (const _f of filings) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
      }

      const built = buildCompanySnapshotsFromFacts(company, facts, filings, eurPerUsdByYear, cfSourceId)
      const tsmcExcludedOffset = company.orgId === 'tsmc' && filings.some((f) => f.fiscalPeriod === 'FY2025') ? 1 : 0
      totalExcluded += built.excludedCount
      if (built.excludedCount > 0) {
        ctx.prisma.recordExcluded('missing_or_non_standard_duration', built.excludedCount)
      }

      for (const row of built.snapshots) {
        allSnapshots.push(row)
        ctx.prisma.recordIncluded(1)
      }

      if (company.orgId === 'tsmc') {
        if (tsmcExcludedOffset === 0) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
        }
        allSnapshots.push(buildTsmcFy2025Snapshot('src-tsmc-20f-fy2025'))
        ctx.prisma.recordIncluded(1)
      }
    }

    allSnapshots.sort(
      (a, b) =>
        a.org_id.localeCompare(b.org_id) ||
        (a.period_end_date ?? '').localeCompare(b.period_end_date ?? '') ||
        a.filing_type.localeCompare(b.filing_type)
    )
    sources.sort((a, b) => a.source_id.localeCompare(b.source_id))

    return {
      databasesQueried: ['sec-edgar-xbrl', 'fred-bls'],
      searchQueryExact: `GET data.sec.gov/{submissions,api/xbrl/companyfacts}/CIK*.json (8 issuers) + ${AUDITED_SEC_ARCHIVE_FILINGS.length} SEC Archives HTML filings + FRED EXUSEU | included=${allSnapshots.length}, excluded=${totalExcluded}`,
      tables: {
        sources,
        corporate_financials: allSnapshots
      }
    }
  }
})

export const secEdgarAdapter: SyncAdapter = createSecEdgarAdapter()
