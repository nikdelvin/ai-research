import type {
  FieldTokenStockObservation,
  OpenAlexFieldStat,
  PrimarySource,
  TrainingDataSource
} from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const OPENALEX_API_BASE_URL = 'https://api.openalex.org'
export const OPENALEX_USER_AGENT = 'ai-research/0.1 (mailto:research@ai-research.org)'

/**
 * Full-length scholarly prose work types included in `field-token-stock.jsonl`.
 * Excludes non-prose/fragment records (`dataset`, `paratext`, `conference-abstract`, `book-review`, `editorial`, `other`).
 */
export const OPENALEX_PROSE_TYPES =
  'article|preprint|review|conference-paper|book-chapter|dissertation|book|report' as const

/** Permissive licenses matching `open_permissive` in `LegalAccessTierSchema`. */
export const OPENALEX_PERMISSIVE_LICENSES = 'cc-by|public-domain|cc0|cc-by-sa|mit' as const

/** Explicit restricted OA licenses (NC, ND, publisher/other OA) within `open_access_restricted`. */
export const OPENALEX_RESTRICTED_LICENSES =
  'cc-by-nc|cc-by-nc-sa|cc-by-nc-nd|cc-by-nd|other-oa|publisher-specific-oa' as const

/** SPEC.md §7.4 calibrated academic full-text paper token priors (low / mid / high). */
export const OPENALEX_TOKENS_PER_DOC_LOW = 5_000
export const OPENALEX_TOKENS_PER_DOC_MID = 8_000
export const OPENALEX_TOKENS_PER_DOC_HIGH = 12_000

export const OPENALEX_DEFAULT_ANNUAL_YEARS: readonly number[] = [
  2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026
]

export const OPENALEX_FIELD_IDS: readonly string[] = [
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '36'
]

/**
 * Complete mapping from OpenAlex 26 numeric field IDs (plus `'unclassified'`) to canonical `data/registries/fields.yaml` IDs.
 */
export const OPENALEX_FIELD_TO_CANONICAL_IDS: Readonly<Record<string, readonly string[]>> = {
  '11': ['field/agricultural-biological-sciences'],
  '12': ['field/arts-humanities'],
  '13': ['field/biochemistry-molecular-biology'],
  '14': ['field/business-management'],
  '15': ['field/chemical-engineering'],
  '16': ['field/chemistry'],
  '17': ['field/computer-science', 'field/software-engineering', 'field/cybersecurity'],
  '18': ['field/decision-sciences'],
  '19': ['field/earth-planetary-sciences'],
  '20': ['field/economics-finance'],
  '21': ['field/energy'],
  '22': ['field/engineering'],
  '23': ['field/environmental-science'],
  '24': ['field/immunology-microbiology'],
  '25': ['field/materials-science'],
  '26': ['field/mathematics'],
  '27': ['field/medicine'],
  '28': ['field/neuroscience'],
  '29': ['field/health-professions'],
  '30': ['field/pharmacology-toxicology'],
  '31': ['field/physics-astronomy'],
  '32': ['field/psychology'],
  '33': ['field/social-sciences', 'field/law-governance'],
  '34': ['field/health-professions'],
  '35': ['field/health-professions'],
  '36': ['field/health-professions'],
  unclassified: ['field/general-multidisciplinary']
}

/** 20 exact 1:1 OpenAlex numeric field IDs -> canonical `field/*` IDs. */
const DIRECT_ONE_TO_ONE_FIELDS: readonly (readonly [string, string])[] = [
  ['11', 'field/agricultural-biological-sciences'],
  ['12', 'field/arts-humanities'],
  ['13', 'field/biochemistry-molecular-biology'],
  ['14', 'field/business-management'],
  ['15', 'field/chemical-engineering'],
  ['16', 'field/chemistry'],
  ['18', 'field/decision-sciences'],
  ['19', 'field/earth-planetary-sciences'],
  ['20', 'field/economics-finance'],
  ['21', 'field/energy'],
  ['22', 'field/engineering'],
  ['23', 'field/environmental-science'],
  ['24', 'field/immunology-microbiology'],
  ['25', 'field/materials-science'],
  ['26', 'field/mathematics'],
  ['27', 'field/medicine'],
  ['28', 'field/neuroscience'],
  ['30', 'field/pharmacology-toxicology'],
  ['31', 'field/physics-astronomy'],
  ['32', 'field/psychology']
]

const HEALTH_ROLLUP_FIELD_IDS: readonly string[] = ['29', '34', '35', '36']

interface OpenAlexFieldMetaEntry {
  readonly id?: string
  readonly display_name?: string
  readonly domain?: {
    readonly id?: string
    readonly display_name?: string
  } | null
}

interface OpenAlexFieldsResponse {
  readonly meta?: { readonly count?: number }
  readonly results?: readonly OpenAlexFieldMetaEntry[]
}

interface OpenAlexGroupEntry {
  readonly key?: string
  readonly key_display_name?: string | null
  readonly count?: number
}

interface OpenAlexGroupByResponse {
  readonly meta?: { readonly count?: number }
  readonly group_by?: readonly OpenAlexGroupEntry[]
}

export interface ParsedFieldCounts {
  readonly total: number
  readonly byFieldId: ReadonlyMap<string, number>
  readonly unclassified: number
  readonly fetchedAt: string
  readonly sha256: string
}

export interface FieldCatalogEntry {
  readonly fieldId: string
  readonly uri: string | null
  readonly name: string
  readonly domainName: string
}

export const extractOpenAlexFieldId = (rawKey: string): string | null => {
  const m = rawKey.match(/(?:^|\/)(\d{2})$/)
  return m?.[1] ?? null
}

export const parseGroupByFieldCounts = (
  payload: OpenAlexGroupByResponse,
  fetchedAt: string,
  sha256: string
): ParsedFieldCounts => {
  const byFieldId = new Map<string, number>()
  let groupedSum = 0
  for (const row of payload.group_by ?? []) {
    const id = typeof row.key === 'string' ? extractOpenAlexFieldId(row.key) : null
    const count =
      typeof row.count === 'number' && Number.isFinite(row.count) && row.count >= 0 ? Math.round(row.count) : 0
    if (!id) continue
    byFieldId.set(id, (byFieldId.get(id) ?? 0) + count)
    groupedSum += count
  }
  const metaCount =
    typeof payload.meta?.count === 'number' && Number.isFinite(payload.meta.count) && payload.meta.count >= 0
      ? Math.round(payload.meta.count)
      : groupedSum
  const total = Math.max(metaCount, groupedSum)
  const unclassified = Math.max(0, total - groupedSum)
  return { total, byFieldId, unclassified, fetchedAt, sha256 }
}

const getCount = (counts: ParsedFieldCounts, key: string): number => {
  if (key === 'unclassified') return counts.unclassified
  return counts.byFieldId.get(key) ?? 0
}

const round2 = (n: number): number => Math.round(n * 100) / 100

const computeOaSharePct = (oa: number, total: number): number => {
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, round2((oa / total) * 100)))
}

interface ProseTriplet {
  readonly permissive: number
  readonly restrictedOa: number
  readonly closed: number
}

const addTriplets = (a: ProseTriplet, b: ProseTriplet): ProseTriplet => ({
  permissive: a.permissive + b.permissive,
  restrictedOa: a.restrictedOa + b.restrictedOa,
  closed: a.closed + b.closed
})

const subtractTriplet = (base: ProseTriplet, sub: ProseTriplet): ProseTriplet => ({
  permissive: Math.max(0, base.permissive - sub.permissive),
  restrictedOa: Math.max(0, base.restrictedOa - sub.restrictedOa),
  closed: Math.max(0, base.closed - sub.closed)
})

const mapWithConcurrency = async <T, R>(
  items: readonly T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> => {
  const results = new Array<R>(items.length)
  let nextIdx = 0
  const runners = Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx
      nextIdx += 1
      const item = items[idx]
      if (item === undefined) break
      results[idx] = await worker(item, idx)
    }
  })
  await Promise.all(runners)
  return results
}

export interface OpenAlexAdapterOptions {
  readonly apiBaseUrl?: string
  readonly annualYears?: readonly number[]
  readonly concurrency?: number
  readonly idPrefix?: string
}

export const createOpenAlexAdapter = (options: OpenAlexAdapterOptions = {}): SyncAdapter => {
  const apiBaseUrl = (options.apiBaseUrl ?? OPENALEX_API_BASE_URL).replace(/\/+$/, '')
  const annualYears = options.annualYears ?? OPENALEX_DEFAULT_ANNUAL_YEARS
  const concurrency = Math.max(1, Math.min(4, options.concurrency ?? 4))
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'openalex',
    providerId: 'openalex',
    description:
      'OpenAlex CC0 26-Field Global Scholarly Supply Harvester (all-time, pre-2022 cleanroom, 2010–2026 annual curves, OA/license/status breakdowns, and zero-double-counting field token stock)',
    ring: '1B',
    paperId: 'paper_2',
    optionalEnvVars: ['OPENALEX_API_KEY'],
    run: async (ctx: SyncContext) => {
      const apiKey = ctx.env.OPENALEX_API_KEY?.trim()
      const headers: Record<string, string> = {
        'User-Agent': OPENALEX_USER_AGENT,
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
      }

      const fetchFieldGroup = async (slug: string, filter?: string): Promise<ParsedFieldCounts> => {
        const params = new URLSearchParams()
        if (filter) params.set('filter', filter)
        params.set('group_by', 'primary_topic.field.id')
        params.set('per-page', '50')
        const url = `${apiBaseUrl}/works?${params.toString()}`
        const res = await ctx.http.fetch({
          providerId: 'openalex',
          url,
          slug,
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        return parseGroupByFieldCounts(res.json<OpenAlexGroupByResponse>(), res.fetchedAt, res.sha256)
      }

      const fetchSubfieldProseTriplet = async (subfieldId: string, label: string): Promise<ProseTriplet> => {
        const oaUrl = `${apiBaseUrl}/works?filter=${encodeURIComponent(`type:${OPENALEX_PROSE_TYPES},primary_topic.subfield.id:${subfieldId}`)}&group_by=is_oa&per-page=10`
        const permUrl = `${apiBaseUrl}/works?filter=${encodeURIComponent(`type:${OPENALEX_PROSE_TYPES},primary_topic.subfield.id:${subfieldId},is_oa:true,best_oa_location.license:${OPENALEX_PERMISSIVE_LICENSES}`)}&per-page=1`
        const [oaRes, permRes] = await Promise.all([
          ctx.http.fetch({
            providerId: 'openalex',
            url: oaUrl,
            slug: `subfield-${subfieldId}-${label}-prose-oa`,
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'openalex',
            url: permUrl,
            slug: `subfield-${subfieldId}-${label}-prose-permissive`,
            extension: 'json',
            headers,
            signal: ctx.signal
          })
        ])
        const oaPayload = oaRes.json<OpenAlexGroupByResponse>()
        const permPayload = permRes.json<OpenAlexGroupByResponse>()
        let oaCount = 0
        let closedCount = 0
        for (const g of oaPayload.group_by ?? []) {
          const count = typeof g.count === 'number' && g.count >= 0 ? Math.round(g.count) : 0
          if (g.key === 'true') oaCount = count
          else if (g.key === 'false') closedCount = count
        }
        const rawPerm =
          typeof permPayload.meta?.count === 'number' && permPayload.meta.count >= 0
            ? Math.round(permPayload.meta.count)
            : 0
        const permissive = Math.min(rawPerm, oaCount)
        const restrictedOa = oaCount - permissive
        return { permissive, restrictedOa, closed: closedCount }
      }

      // 1. Fetch canonical 26-field metadata catalog
      const fieldsRes = await ctx.http.fetch({
        providerId: 'openalex',
        url: `${apiBaseUrl}/fields?per-page=50`,
        slug: 'fields-catalog',
        extension: 'json',
        headers,
        signal: ctx.signal
      })
      const capturedAt = fieldsRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const sourceId = `${idPrefix}src-openalex-field-supply-${observedAt.slice(0, 4)}`

      const catalogById = new Map<string, FieldCatalogEntry>()
      for (const entry of fieldsRes.json<OpenAlexFieldsResponse>().results ?? []) {
        const id = typeof entry.id === 'string' ? extractOpenAlexFieldId(entry.id) : null
        if (!id || !entry.display_name) continue
        catalogById.set(id, {
          fieldId: id,
          uri: entry.id ?? `https://openalex.org/fields/${id}`,
          name: entry.display_name,
          domainName: entry.domain?.display_name ?? 'Multidisciplinary'
        })
      }
      const orderedKeys: readonly string[] = [...OPENALEX_FIELD_IDS, 'unclassified']

      // 2. Fetch all_time matrix (22 queries) + pre_2022_cleanroom matrix (6 queries)
      interface GroupQuerySpec {
        readonly key: string
        readonly slug: string
        readonly filter?: string
      }

      const staticQueries: readonly GroupQuerySpec[] = [
        // all_time core
        { key: 'all_total', slug: 'all-time-total' },
        { key: 'all_oa', slug: 'all-time-oa', filter: 'is_oa:true' },
        { key: 'all_ft', slug: 'all-time-has-fulltext', filter: 'has_fulltext:true' },
        { key: 'all_prose_total', slug: 'all-time-prose-total', filter: `type:${OPENALEX_PROSE_TYPES}` },
        { key: 'all_prose_oa', slug: 'all-time-prose-oa', filter: `type:${OPENALEX_PROSE_TYPES},is_oa:true` },
        {
          key: 'all_prose_perm',
          slug: 'all-time-prose-permissive',
          filter: `type:${OPENALEX_PROSE_TYPES},is_oa:true,best_oa_location.license:${OPENALEX_PERMISSIVE_LICENSES}`
        },
        {
          key: 'all_prose_restr_lic',
          slug: 'all-time-prose-restricted-license',
          filter: `type:${OPENALEX_PROSE_TYPES},is_oa:true,best_oa_location.license:${OPENALEX_RESTRICTED_LICENSES}`
        },
        // all_time license breakdown (all works)
        {
          key: 'all_lic_perm',
          slug: 'all-time-lic-permissive',
          filter: `is_oa:true,best_oa_location.license:${OPENALEX_PERMISSIVE_LICENSES}`
        },
        {
          key: 'all_lic_restr',
          slug: 'all-time-lic-restricted',
          filter: `is_oa:true,best_oa_location.license:${OPENALEX_RESTRICTED_LICENSES}`
        },
        { key: 'lic_cc_by', slug: 'all-time-lic-cc-by', filter: 'is_oa:true,best_oa_location.license:cc-by' },
        {
          key: 'lic_pd',
          slug: 'all-time-lic-public-domain',
          filter: 'is_oa:true,best_oa_location.license:public-domain|cc0'
        },
        { key: 'lic_cc_by_sa', slug: 'all-time-lic-cc-by-sa', filter: 'is_oa:true,best_oa_location.license:cc-by-sa' },
        { key: 'lic_cc_by_nc', slug: 'all-time-lic-cc-by-nc', filter: 'is_oa:true,best_oa_location.license:cc-by-nc' },
        {
          key: 'lic_cc_by_nc_sa',
          slug: 'all-time-lic-cc-by-nc-sa',
          filter: 'is_oa:true,best_oa_location.license:cc-by-nc-sa'
        },
        {
          key: 'lic_cc_by_nc_nd',
          slug: 'all-time-lic-cc-by-nc-nd',
          filter: 'is_oa:true,best_oa_location.license:cc-by-nc-nd'
        },
        { key: 'lic_cc_by_nd', slug: 'all-time-lic-cc-by-nd', filter: 'is_oa:true,best_oa_location.license:cc-by-nd' },
        {
          key: 'lic_other_oa',
          slug: 'all-time-lic-other-oa',
          filter: 'is_oa:true,best_oa_location.license:other-oa|publisher-specific-oa'
        },
        // all_time oa_status breakdown (all works)
        { key: 'oa_gold', slug: 'all-time-oa-status-gold', filter: 'open_access.oa_status:gold' },
        { key: 'oa_diamond', slug: 'all-time-oa-status-diamond', filter: 'open_access.oa_status:diamond' },
        { key: 'oa_green', slug: 'all-time-oa-status-green', filter: 'open_access.oa_status:green' },
        { key: 'oa_hybrid', slug: 'all-time-oa-status-hybrid', filter: 'open_access.oa_status:hybrid' },
        { key: 'oa_bronze', slug: 'all-time-oa-status-bronze', filter: 'open_access.oa_status:bronze' },
        // pre_2022_cleanroom (<2023 Low-Background baseline)
        { key: 'pre22_total', slug: 'pre2022-total', filter: 'publication_year:<2023' },
        { key: 'pre22_oa', slug: 'pre2022-oa', filter: 'publication_year:<2023,is_oa:true' },
        { key: 'pre22_ft', slug: 'pre2022-has-fulltext', filter: 'publication_year:<2023,has_fulltext:true' },
        {
          key: 'pre22_prose_total',
          slug: 'pre2022-prose-total',
          filter: `publication_year:<2023,type:${OPENALEX_PROSE_TYPES}`
        },
        {
          key: 'pre22_prose_oa',
          slug: 'pre2022-prose-oa',
          filter: `publication_year:<2023,type:${OPENALEX_PROSE_TYPES},is_oa:true`
        },
        {
          key: 'pre22_prose_perm',
          slug: 'pre2022-prose-permissive',
          filter: `publication_year:<2023,type:${OPENALEX_PROSE_TYPES},is_oa:true,best_oa_location.license:${OPENALEX_PERMISSIVE_LICENSES}`
        }
      ]

      const annualQueries: GroupQuerySpec[] = []
      for (const yr of annualYears) {
        annualQueries.push(
          { key: `y${yr}_total`, slug: `annual-${yr}-total`, filter: `publication_year:${yr}` },
          { key: `y${yr}_oa`, slug: `annual-${yr}-oa`, filter: `publication_year:${yr},is_oa:true` },
          {
            key: `y${yr}_prose_total`,
            slug: `annual-${yr}-prose-total`,
            filter: `publication_year:${yr},type:${OPENALEX_PROSE_TYPES}`
          },
          {
            key: `y${yr}_prose_oa`,
            slug: `annual-${yr}-prose-oa`,
            filter: `publication_year:${yr},type:${OPENALEX_PROSE_TYPES},is_oa:true`
          },
          {
            key: `y${yr}_prose_perm`,
            slug: `annual-${yr}-prose-permissive`,
            filter: `publication_year:${yr},type:${OPENALEX_PROSE_TYPES},is_oa:true,best_oa_location.license:${OPENALEX_PERMISSIVE_LICENSES}`
          }
        )
      }

      const allQuerySpecs = [...staticQueries, ...annualQueries]
      const fetchedList = await mapWithConcurrency(allQuerySpecs, concurrency, async (spec) => ({
        key: spec.key,
        data: await fetchFieldGroup(spec.slug, spec.filter)
      }))
      const resultsByKey = new Map<string, ParsedFieldCounts>()
      for (const item of fetchedList) {
        resultsByKey.set(item.key, item.data)
      }

      const requireCounts = (key: string): ParsedFieldCounts => {
        const hit = resultsByKey.get(key)
        if (!hit) throw new Error(`Missing OpenAlex query result for key "${key}"`)
        return hit
      }

      // 3. Fetch disjoint subfield splits for Law (3308 inside 33) and Software (1712 inside 17)
      const [lawTriplet, softwareTriplet] = await Promise.all([
        fetchSubfieldProseTriplet('3308', 'law'),
        fetchSubfieldProseTriplet('1712', 'software')
      ])

      const resolveMeta = (fieldKey: string): FieldCatalogEntry => {
        if (fieldKey === 'unclassified') {
          return {
            fieldId: 'unclassified',
            uri: null,
            name: 'Unclassified / No Primary Topic',
            domainName: 'Multidisciplinary'
          }
        }
        return (
          catalogById.get(fieldKey) ?? {
            fieldId: fieldKey,
            uri: `https://openalex.org/fields/${fieldKey}`,
            name: `OpenAlex Field ${fieldKey}`,
            domainName: 'Multidisciplinary'
          }
        )
      }

      const statsRows: OpenAlexFieldStat[] = []
      const allTimeProseByFieldKey = new Map<string, ProseTriplet>()

      // 4a. Emit `all_time` rows (27)
      const qAllTotal = requireCounts('all_total')
      const qAllOa = requireCounts('all_oa')
      const qAllFt = requireCounts('all_ft')
      const qAllProseTotal = requireCounts('all_prose_total')
      const qAllProseOa = requireCounts('all_prose_oa')
      const qAllProsePerm = requireCounts('all_prose_perm')
      const qAllProseRestrLic = requireCounts('all_prose_restr_lic')
      const qAllLicPerm = requireCounts('all_lic_perm')
      const qAllLicRestr = requireCounts('all_lic_restr')
      const qLicCcBy = requireCounts('lic_cc_by')
      const qLicPd = requireCounts('lic_pd')
      const qLicCcBySa = requireCounts('lic_cc_by_sa')
      const qLicCcByNc = requireCounts('lic_cc_by_nc')
      const qLicCcByNcSa = requireCounts('lic_cc_by_nc_sa')
      const qLicCcByNcNd = requireCounts('lic_cc_by_nc_nd')
      const qLicCcByNd = requireCounts('lic_cc_by_nd')
      const qLicOtherOa = requireCounts('lic_other_oa')
      const qOaGold = requireCounts('oa_gold')
      const qOaDiamond = requireCounts('oa_diamond')
      const qOaGreen = requireCounts('oa_green')
      const qOaHybrid = requireCounts('oa_hybrid')
      const qOaBronze = requireCounts('oa_bronze')

      for (const fk of orderedKeys) {
        const meta = resolveMeta(fk)
        const canonicalFieldIds = [...(OPENALEX_FIELD_TO_CANONICAL_IDS[fk] ?? ['field/general-multidisciplinary'])]
        const worksTotal = getCount(qAllTotal, fk)
        const worksOa = Math.min(getCount(qAllOa, fk), worksTotal)
        const worksClosed = worksTotal - worksOa
        const worksHasFulltext = Math.min(getCount(qAllFt, fk), worksTotal)
        const worksProseTotal = Math.min(getCount(qAllProseTotal, fk), worksTotal)
        const worksProseOa = Math.min(getCount(qAllProseOa, fk), worksProseTotal)
        const worksProseClosed = worksProseTotal - worksProseOa
        const worksProsePermissive = Math.min(getCount(qAllProsePerm, fk), worksProseOa)
        const worksProseRestrictedOa = worksProseOa - worksProsePermissive
        const worksProseRestrictedLicense = Math.min(getCount(qAllProseRestrLic, fk), worksProseRestrictedOa)
        const worksProseOaUnspecified = worksProseRestrictedOa - worksProseRestrictedLicense

        const allLicPerm = Math.min(getCount(qAllLicPerm, fk), worksOa)
        const allLicRestr = Math.min(getCount(qAllLicRestr, fk), worksOa - allLicPerm)
        const worksLicenseOaUnspecified = Math.max(0, worksOa - allLicPerm - allLicRestr)

        allTimeProseByFieldKey.set(fk, {
          permissive: worksProsePermissive,
          restrictedOa: worksProseRestrictedOa,
          closed: worksProseClosed
        })

        statsRows.push({
          record_id: `${idPrefix}openalex-field-${fk}-all-time`,
          openalex_field_id: fk,
          openalex_field_uri: meta.uri,
          field_name: meta.name,
          domain_name: meta.domainName,
          canonical_field_ids: canonicalFieldIds,
          period_kind: 'all_time',
          publication_year: null,
          works_total: worksTotal,
          works_oa: worksOa,
          works_closed: worksClosed,
          oa_share_pct: computeOaSharePct(worksOa, worksTotal),
          works_has_fulltext: worksHasFulltext,
          works_prose_total: worksProseTotal,
          works_prose_oa: worksProseOa,
          works_prose_closed: worksProseClosed,
          works_prose_permissive: worksProsePermissive,
          works_prose_restricted_oa: worksProseRestrictedOa,
          works_prose_restricted_license: worksProseRestrictedLicense,
          works_prose_oa_unspecified: worksProseOaUnspecified,
          works_license_cc_by: getCount(qLicCcBy, fk),
          works_license_public_domain: getCount(qLicPd, fk),
          works_license_cc_by_sa: getCount(qLicCcBySa, fk),
          works_license_cc_by_nc: getCount(qLicCcByNc, fk),
          works_license_cc_by_nc_sa: getCount(qLicCcByNcSa, fk),
          works_license_cc_by_nc_nd: getCount(qLicCcByNcNd, fk),
          works_license_cc_by_nd: getCount(qLicCcByNd, fk),
          works_license_other_oa: getCount(qLicOtherOa, fk),
          works_license_oa_unspecified: worksLicenseOaUnspecified,
          works_oa_gold: getCount(qOaGold, fk),
          works_oa_diamond: getCount(qOaDiamond, fk),
          works_oa_green: getCount(qOaGreen, fk),
          works_oa_hybrid: getCount(qOaHybrid, fk),
          works_oa_bronze: getCount(qOaBronze, fk),
          source_id: sourceId,
          captured_at: capturedAt
        })
      }

      // 4b. Emit `pre_2022_cleanroom` rows (27)
      const qPreTotal = requireCounts('pre22_total')
      const qPreOa = requireCounts('pre22_oa')
      const qPreFt = requireCounts('pre22_ft')
      const qPreProseTotal = requireCounts('pre22_prose_total')
      const qPreProseOa = requireCounts('pre22_prose_oa')
      const qPreProsePerm = requireCounts('pre22_prose_perm')

      for (const fk of orderedKeys) {
        const meta = resolveMeta(fk)
        const canonicalFieldIds = [...(OPENALEX_FIELD_TO_CANONICAL_IDS[fk] ?? ['field/general-multidisciplinary'])]
        const worksTotal = getCount(qPreTotal, fk)
        const worksOa = Math.min(getCount(qPreOa, fk), worksTotal)
        const worksClosed = worksTotal - worksOa
        const worksHasFulltext = Math.min(getCount(qPreFt, fk), worksTotal)
        const worksProseTotal = Math.min(getCount(qPreProseTotal, fk), worksTotal)
        const worksProseOa = Math.min(getCount(qPreProseOa, fk), worksProseTotal)
        const worksProseClosed = worksProseTotal - worksProseOa
        const worksProsePermissive = Math.min(getCount(qPreProsePerm, fk), worksProseOa)
        const worksProseRestrictedOa = worksProseOa - worksProsePermissive

        statsRows.push({
          record_id: `${idPrefix}openalex-field-${fk}-pre-2022`,
          openalex_field_id: fk,
          openalex_field_uri: meta.uri,
          field_name: meta.name,
          domain_name: meta.domainName,
          canonical_field_ids: canonicalFieldIds,
          period_kind: 'pre_2022_cleanroom',
          publication_year: null,
          works_total: worksTotal,
          works_oa: worksOa,
          works_closed: worksClosed,
          oa_share_pct: computeOaSharePct(worksOa, worksTotal),
          works_has_fulltext: worksHasFulltext,
          works_prose_total: worksProseTotal,
          works_prose_oa: worksProseOa,
          works_prose_closed: worksProseClosed,
          works_prose_permissive: worksProsePermissive,
          works_prose_restricted_oa: worksProseRestrictedOa,
          works_prose_restricted_license: null,
          works_prose_oa_unspecified: null,
          works_license_cc_by: null,
          works_license_public_domain: null,
          works_license_cc_by_sa: null,
          works_license_cc_by_nc: null,
          works_license_cc_by_nc_sa: null,
          works_license_cc_by_nc_nd: null,
          works_license_cc_by_nd: null,
          works_license_other_oa: null,
          works_license_oa_unspecified: null,
          works_oa_gold: null,
          works_oa_diamond: null,
          works_oa_green: null,
          works_oa_hybrid: null,
          works_oa_bronze: null,
          source_id: sourceId,
          captured_at: capturedAt
        })
      }

      // 4c. Emit `annual` rows (17 years x 27 = 459 rows)
      for (const yr of annualYears) {
        const qYrTotal = requireCounts(`y${yr}_total`)
        const qYrOa = requireCounts(`y${yr}_oa`)
        const qYrProseTotal = requireCounts(`y${yr}_prose_total`)
        const qYrProseOa = requireCounts(`y${yr}_prose_oa`)
        const qYrProsePerm = requireCounts(`y${yr}_prose_perm`)

        for (const fk of orderedKeys) {
          const meta = resolveMeta(fk)
          const canonicalFieldIds = [...(OPENALEX_FIELD_TO_CANONICAL_IDS[fk] ?? ['field/general-multidisciplinary'])]
          const worksTotal = getCount(qYrTotal, fk)
          const worksOa = Math.min(getCount(qYrOa, fk), worksTotal)
          const worksClosed = worksTotal - worksOa
          const worksProseTotal = Math.min(getCount(qYrProseTotal, fk), worksTotal)
          const worksProseOa = Math.min(getCount(qYrProseOa, fk), worksProseTotal)
          const worksProseClosed = worksProseTotal - worksProseOa
          const worksProsePermissive = Math.min(getCount(qYrProsePerm, fk), worksProseOa)
          const worksProseRestrictedOa = worksProseOa - worksProsePermissive

          statsRows.push({
            record_id: `${idPrefix}openalex-field-${fk}-y${yr}`,
            openalex_field_id: fk,
            openalex_field_uri: meta.uri,
            field_name: meta.name,
            domain_name: meta.domainName,
            canonical_field_ids: canonicalFieldIds,
            period_kind: 'annual',
            publication_year: yr,
            works_total: worksTotal,
            works_oa: worksOa,
            works_closed: worksClosed,
            oa_share_pct: computeOaSharePct(worksOa, worksTotal),
            works_has_fulltext: null,
            works_prose_total: worksProseTotal,
            works_prose_oa: worksProseOa,
            works_prose_closed: worksProseClosed,
            works_prose_permissive: worksProsePermissive,
            works_prose_restricted_oa: worksProseRestrictedOa,
            works_prose_restricted_license: null,
            works_prose_oa_unspecified: null,
            works_license_cc_by: null,
            works_license_public_domain: null,
            works_license_cc_by_sa: null,
            works_license_cc_by_nc: null,
            works_license_cc_by_nc_sa: null,
            works_license_cc_by_nc_nd: null,
            works_license_cc_by_nd: null,
            works_license_other_oa: null,
            works_license_oa_unspecified: null,
            works_oa_gold: null,
            works_oa_diamond: null,
            works_oa_green: null,
            works_oa_hybrid: null,
            works_oa_bronze: null,
            source_id: sourceId,
            captured_at: capturedAt
          })
        }
      }

      // 5. Build exact 100% disjoint `field_token_stock` rows (26 canonical fields x 3 access buckets = 78 rows)
      const zeroTriplet: ProseTriplet = { permissive: 0, restrictedOa: 0, closed: 0 }
      const getProseTriplet = (fk: string): ProseTriplet => allTimeProseByFieldKey.get(fk) ?? zeroTriplet

      const canonicalTriplets = new Map<string, ProseTriplet>()
      for (const [oaId, canonicalFieldId] of DIRECT_ONE_TO_ONE_FIELDS) {
        canonicalTriplets.set(canonicalFieldId, getProseTriplet(oaId))
      }

      let healthSum = zeroTriplet
      for (const hid of HEALTH_ROLLUP_FIELD_IDS) {
        healthSum = addTriplets(healthSum, getProseTriplet(hid))
      }
      canonicalTriplets.set('field/health-professions', healthSum)

      // Disjoint split: Field 33 -> Law (3308) + Social Sciences (33 \ 3308)
      const f33 = getProseTriplet('33')
      const clampedLaw: ProseTriplet = {
        permissive: Math.min(lawTriplet.permissive, f33.permissive),
        restrictedOa: Math.min(lawTriplet.restrictedOa, f33.restrictedOa),
        closed: Math.min(lawTriplet.closed, f33.closed)
      }
      canonicalTriplets.set('field/law-governance', clampedLaw)
      canonicalTriplets.set('field/social-sciences', subtractTriplet(f33, clampedLaw))

      // Disjoint split: Field 17 -> Software Engineering (1712) + Computer Science (17 \ 1712)
      const f17 = getProseTriplet('17')
      const clampedSw: ProseTriplet = {
        permissive: Math.min(softwareTriplet.permissive, f17.permissive),
        restrictedOa: Math.min(softwareTriplet.restrictedOa, f17.restrictedOa),
        closed: Math.min(softwareTriplet.closed, f17.closed)
      }
      canonicalTriplets.set('field/software-engineering', clampedSw)
      canonicalTriplets.set('field/computer-science', subtractTriplet(f17, clampedSw))

      // Unclassified primary_topic:null -> field/general-multidisciplinary
      canonicalTriplets.set('field/general-multidisciplinary', getProseTriplet('unclassified'))

      const tokenStockRows: FieldTokenStockObservation[] = []
      const sortedCanonicalFields = [...canonicalTriplets.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      const buckets: readonly (readonly [FieldTokenStockObservation['access_bucket'], keyof ProseTriplet])[] = [
        ['open_permissive', 'permissive'],
        ['open_access_restricted', 'restrictedOa'],
        ['commercial_licensed', 'closed']
      ]

      for (const [fieldId, triplet] of sortedCanonicalFields) {
        const fieldSlug = fieldId.replace(/^field\//, '')
        for (const [accessBucket, prop] of buckets) {
          const docCount = triplet[prop]
          const bucketSlug = accessBucket.replace(/_/g, '-')
          tokenStockRows.push({
            obs_id: `${idPrefix}fts-openalex-${fieldSlug}-${bucketSlug}-raw-${observedAt}`,
            field_id: fieldId,
            source_id: 'src/openalex',
            observed_at: observedAt,
            access_bucket: accessBucket,
            dedup_state: 'raw',
            doc_count: docCount,
            avg_tokens_per_doc_prior: OPENALEX_TOKENS_PER_DOC_MID,
            tokens_low: docCount * OPENALEX_TOKENS_PER_DOC_LOW,
            tokens_mid: docCount * OPENALEX_TOKENS_PER_DOC_MID,
            tokens_high: docCount * OPENALEX_TOKENS_PER_DOC_HIGH,
            effective_epoch_multiplier: 1,
            estimation_method: 'doc_count_x_avg_tokens',
            confidence: 'medium',
            source_id_citation: sourceId
          })
        }
      }

      // 6. Emit canonical PrimarySource snapshot (CC0-1.0)
      const allTimeDigest = statsRows
        .filter((r) => r.period_kind === 'all_time')
        .map((r) => `${r.openalex_field_id}:${r.works_total}:${r.works_oa}:${r.works_prose_total}`)
        .join('|')

      const primarySource: PrimarySource = {
        source_id: sourceId,
        source_kind: 'dataset',
        title: `OpenAlex CC0 Global Scholarly Supply Snapshot (${observedAt}, 26 Fields + 2010–2026 Annual Curves)`,
        authors_or_org: 'OurResearch (OpenAlex)',
        published_at: observedAt,
        captured_at: capturedAt,
        canonical_url: 'https://api.openalex.org/works?group_by=primary_topic.field.id',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: sha256Hex(`openalex-field-supply::${observedAt}::${allTimeDigest}`),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }

      // 7. Refresh `src/openalex` counts & prose-ceiling token bounds in `data/corpora/sources.yaml`
      const updatedTrainingSources: TrainingDataSource[] = []
      const existingTrainingSources = loadCanonicalTable(ctx.rootDir, 'training_sources')
      const existingOpenAlex = existingTrainingSources.find((r) => r.id === 'src/openalex') as
        | TrainingDataSource
        | undefined
      if (existingOpenAlex) {
        const globalWorksTotal = qAllTotal.total
        const globalProseTotal = qAllProseTotal.total
        updatedTrainingSources.push({
          ...existingOpenAlex,
          doc_count_est: globalWorksTotal,
          tokens_low: globalProseTotal * OPENALEX_TOKENS_PER_DOC_LOW,
          tokens_mid: globalProseTotal * OPENALEX_TOKENS_PER_DOC_MID,
          tokens_high: globalProseTotal * OPENALEX_TOKENS_PER_DOC_HIGH
        })
      }

      // 8. Record exact PRISMA accounting (zero-warning invariant)
      const totalIncluded = statsRows.length + tokenStockRows.length
      ctx.prisma.recordIdentified(totalIncluded)
      ctx.prisma.recordScreened(totalIncluded)
      ctx.prisma.recordIncluded(totalIncluded)

      return {
        tables: {
          sources: [primarySource],
          openalex_field_stats: statsRows,
          field_token_stock: tokenStockRows,
          ...(updatedTrainingSources.length > 0 ? { training_sources: updatedTrainingSources } : {})
        },
        databasesQueried: ['openalex'],
        searchQueryExact: `api.openalex.org/works?group_by=primary_topic.field.id (all_time, <2023, annual ${annualYears[0] ?? 2010}-${annualYears[annualYears.length - 1] ?? 2026}, prose types, best_oa_location.license, oa_status, subfields 3308 & 1712)`
      }
    }
  }
}

export const openAlexAdapter: SyncAdapter = createOpenAlexAdapter()
