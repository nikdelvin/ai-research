import type { DataCenterFacility, PrimarySource } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { extractZipEntries } from '../zip.ts'

export const EPOCH_DATACENTERS_ZIP_URL = 'https://epoch.ai/data/data_centers/data_centers.zip'

type CsvRow = Readonly<Record<string, string>>
type OwnerConfidence = DataCenterFacility['owner_confidence']
type CoolingTech = DataCenterFacility['cooling_technologies'][number]
type PowerSource = DataCenterFacility['power_source_mix'][number]

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const round2 = (v: number): number => Math.round(v * 100) / 100
const round3 = (v: number): number => Math.round(v * 1000) / 1000
const round4 = (v: number): number => Math.round(v * 10000) / 10000

const stripControlChars = (input: string): string => {
  let out = ''
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i)
    const isDisallowedCtrl = code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)
    out += isDisallowedCtrl || code === 0xfffd ? ' ' : (input[i] ?? '')
  }
  return out
}

const normalizeText = (raw: string | undefined): string =>
  stripControlChars(raw ?? '')
    .replace(/[\r\n\t\u00A0]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()

const parseNonNegativeNumber = (raw: string | undefined): number | null => {
  const cleaned = normalizeText(raw).replace(/,/g, '')
  if (cleaned.length === 0) return null
  const n = Number(cleaned)
  return Number.isFinite(n) && n >= 0 ? n : null
}

const COUNTRY_NAME_TO_ISO2: Readonly<Record<string, string>> = {
  australia: 'AU',
  china: 'CN',
  finland: 'FI',
  france: 'FR',
  iceland: 'IS',
  indonesia: 'ID',
  malaysia: 'MY',
  norway: 'NO',
  portugal: 'PT',
  sweden: 'SE',
  'united arab emirates': 'AE',
  'united kingdom': 'GB',
  'united states': 'US'
}

const US_STATE_CODES = new Set([
  'AL',
  'AK',
  'AZ',
  'AR',
  'CA',
  'CO',
  'CT',
  'DE',
  'DC',
  'FL',
  'GA',
  'HI',
  'ID',
  'IL',
  'IN',
  'IA',
  'KS',
  'KY',
  'LA',
  'ME',
  'MD',
  'MA',
  'MI',
  'MN',
  'MS',
  'MO',
  'MT',
  'NE',
  'NV',
  'NH',
  'NJ',
  'NM',
  'NY',
  'NC',
  'ND',
  'OH',
  'OK',
  'OR',
  'PA',
  'RI',
  'SC',
  'SD',
  'TN',
  'TX',
  'UT',
  'VT',
  'VA',
  'WA',
  'WV',
  'WI',
  'WY'
])

const US_STATE_NAMES: readonly (readonly [string, string])[] = [
  ['alabama', 'AL'],
  ['alaska', 'AK'],
  ['arizona', 'AZ'],
  ['arkansas', 'AR'],
  ['california', 'CA'],
  ['colorado', 'CO'],
  ['connecticut', 'CT'],
  ['delaware', 'DE'],
  ['district of columbia', 'DC'],
  ['florida', 'FL'],
  ['georgia', 'GA'],
  ['hawaii', 'HI'],
  ['idaho', 'ID'],
  ['illinois', 'IL'],
  ['indiana', 'IN'],
  ['iowa', 'IA'],
  ['kansas', 'KS'],
  ['kentucky', 'KY'],
  ['louisiana', 'LA'],
  ['maine', 'ME'],
  ['maryland', 'MD'],
  ['massachusetts', 'MA'],
  ['michigan', 'MI'],
  ['minnesota', 'MN'],
  ['mississippi', 'MS'],
  ['missouri', 'MO'],
  ['montana', 'MT'],
  ['nebraska', 'NE'],
  ['nevada', 'NV'],
  ['new hampshire', 'NH'],
  ['new jersey', 'NJ'],
  ['new mexico', 'NM'],
  ['new york', 'NY'],
  ['north carolina', 'NC'],
  ['north dakota', 'ND'],
  ['ohio', 'OH'],
  ['oklahoma', 'OK'],
  ['oregon', 'OR'],
  ['pennsylvania', 'PA'],
  ['rhode island', 'RI'],
  ['south carolina', 'SC'],
  ['south dakota', 'SD'],
  ['tennessee', 'TN'],
  ['texas', 'TX'],
  ['utah', 'UT'],
  ['vermont', 'VT'],
  ['virginia', 'VA'],
  ['washington', 'WA'],
  ['west virginia', 'WV'],
  ['wisconsin', 'WI'],
  ['wyoming', 'WY']
]

/**
 * Verified facility-name region fallbacks strictly for blank-address or non-standard rows
 * cross-checked against Epoch AI Selected Sources (2026-12-26).
 */
const VERIFIED_REGION_FALLBACKS: Readonly<Record<string, string>> = {
  'DayOne Nusajaya': 'Johor',
  'DayOne Kempas': 'Johor',
  'Bridge Data Centres MY06': 'Johor',
  'YTL Johor': 'Johor',
  'OpenAI Stargate UAE': 'Abu Dhabi',
  'Google Waltham Cross': 'Hertfordshire',
  'VNET Bayin Ulanqab': 'Inner Mongolia',
  'Huawei Horinger': 'Inner Mongolia',
  'China Unicom Hohhot': 'Inner Mongolia',
  'Envision Galaxy Ulanqab': 'Inner Mongolia',
  'China Mobile Horinger': 'Inner Mongolia',
  'Huawei Wuhu': 'Anhui',
  'Alibaba Zhangbei': 'Hebei',
  'Oracle Batam': 'Riau Islands',
  'CoreWeave Norway': 'Agder',
  'Microsoft Narvik Norway': 'Nordland',
  'Nebius Mantsala': 'Uusimaa',
  'Southgate Melbourne': 'Victoria',
  'Mistral Bruyères-le-Châtel': 'Île-de-France',
  'Start Campus Sines Data Campus': 'Setúbal',
  'Nscale Keflavik': 'Southern Peninsula',
  'EcoDataCenter 2': 'Dalarna',
  'Google Kansas City East': 'MO',
  'AWS New Albany': 'OH',
  'Google Storey County': 'NV',
  'Stream Phoenix': 'AZ',
  'Anthropic Barber Lake': 'TX',
  'OpenAI Stargate Michigan': 'MI',
  'OpenAI Stargate Milam': 'TX',
  'OpenAI Stargate New Mexico': 'NM',
  'OpenAI Stargate Wisconsin': 'WI'
}

export interface ParsedEpochTag {
  readonly name: string | null
  readonly confidence: OwnerConfidence
}

export const parseEpochOrgTag = (raw: string | undefined): ParsedEpochTag => {
  const cleaned = normalizeText(raw)
  if (cleaned.length === 0) {
    return { name: null, confidence: 'unreported' }
  }
  const tagMatch = cleaned.match(/#(confident|likely|speculative)\b/i)
  const confidence: OwnerConfidence = tagMatch?.[1] ? (tagMatch[1].toLowerCase() as OwnerConfidence) : 'confident'
  const name = cleaned.replace(/#(confident|likely|speculative)\b/gi, '').trim()
  if (name.length === 0) {
    return { name: null, confidence: 'unreported' }
  }
  return { name, confidence }
}

export const parseEpochTagList = (
  raw: string | undefined
): readonly { readonly name: string; readonly confidence: OwnerConfidence }[] => {
  const cleaned = normalizeText(raw)
  if (cleaned.length === 0) return []
  const items: { readonly name: string; readonly confidence: OwnerConfidence }[] = []
  for (const part of cleaned.split(',')) {
    const parsed = parseEpochOrgTag(part)
    if (parsed.name !== null) {
      items.push({ name: parsed.name, confidence: parsed.confidence })
    }
  }
  return items
}

export const extractCountryIso2 = (country: string): string => {
  const key = normalizeText(country).toLowerCase()
  const iso2 = COUNTRY_NAME_TO_ISO2[key]
  if (!iso2) {
    throw new Error(`Unmapped Epoch data center country "${country}"`)
  }
  return iso2
}

export const extractRegionState = (name: string, countryIso2: string, address: string): string => {
  const cleanName = normalizeText(name)
  const cleanAddr = normalizeText(address)

  if (countryIso2 === 'US' && cleanAddr.length > 0) {
    const codeRegex = /(?:,\s*|\s+)([A-Z]{2})(?:,\s*|\s+)(?:\d{5}(?:-\d{4})?)?(?:,?\s*(?:USA|United States))?$/
    const tailMatch = cleanAddr.match(codeRegex)
    if (tailMatch?.[1] && US_STATE_CODES.has(tailMatch[1])) {
      return tailMatch[1]
    }
    const tokens = cleanAddr.replace(/[,.;]+/g, ' ').split(/\s+/)
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const tok = tokens[i] ?? ''
      if (tok.length === 2 && US_STATE_CODES.has(tok) && tok !== 'RD' && tok !== 'LN' && tok !== 'DR') {
        const prev = (tokens[i - 1] ?? '').toLowerCase()
        if (prev !== 'usa' && prev !== 'road' && prev !== 'drive') {
          return tok
        }
      }
    }
    const lowerAddr = cleanAddr.toLowerCase()
    for (const [stateName, code] of US_STATE_NAMES) {
      const re = new RegExp(`\\b${stateName.replace(/\s+/g, '\\s+')}\\b`, 'i')
      if (re.test(lowerAddr)) return code
    }
  }

  const fallback = VERIFIED_REGION_FALLBACKS[cleanName]
  if (fallback) return fallback

  throw new Error(`Unable to resolve region_state for "${cleanName}" (${countryIso2}, addr="${cleanAddr}")`)
}

export const buildFacilitySlug = (name: string): string => sanitizeSlug(`dc-${normalizeText(name)}`, 96)

const COOLING_NOTE_RE =
  /chiller|cooling tower|dry cooling|air[- ]cooled condenser|cooling units?|cooling equipment|cooling install|cooling infra|cooling structure|cooling fan|cooler|liquid cooling|direct[- ]to[- ]chip|immersion cooling/i

export const extractCoolingTechnologies = (
  timelineTexts: readonly string[]
): { readonly technologies: CoolingTech[]; readonly notes: string | null } => {
  const techs = new Set<CoolingTech>()
  const noteSnippets: string[] = []
  const seenSnippets = new Set<string>()

  for (const rawText of timelineTexts) {
    const clean = normalizeText(rawText)
    if (clean.length === 0) continue

    if (/air[- ]cooled chiller/i.test(clean)) techs.add('air_cooled_chiller')
    if (/water[- ]cooled chiller/i.test(clean)) techs.add('water_cooled_chiller')
    if (/cooling tower|evaporat(?:ive|ion)|condensed water vapor|water vapor from cooling/i.test(clean)) {
      techs.add('cooling_tower_evaporative')
    }
    if (/dry cooling|air[- ]cooled condenser/i.test(clean)) techs.add('dry_cooling_condenser')
    if (/direct[- ]to[- ]chip|direct liquid cooling|immersion cooling|\bcdu(?:s)?\b/i.test(clean)) {
      techs.add('liquid_direct_to_chip')
    }

    if (COOLING_NOTE_RE.test(clean)) {
      const sentences = clean.split(/(?<=[.!?])\s+/)
      for (const sentence of sentences) {
        const s = sentence.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim()
        if (s.length > 0 && COOLING_NOTE_RE.test(s) && !seenSnippets.has(s.toLowerCase())) {
          seenSnippets.add(s.toLowerCase())
          noteSnippets.push(s)
        }
      }
    }
  }

  let notes: string | null = null
  if (noteSnippets.length > 0) {
    const joined = noteSnippets.join(' | ')
    notes = joined.length > 280 ? `${joined.slice(0, 277).trimEnd()}...` : joined
  }

  return {
    technologies: Array.from(techs).sort(),
    notes
  }
}

const GRID_UTILITY_RE =
  /\b(?:american electric power|georgia power|we energies|mlgw|dominion energy|idaho power|entergy|tennessee valley authority|portland general electric|shell energy|engie|serena|alliant energy|dte electric|substation|transmission lines)\b/i
const NATURAL_GAS_RE = /\b(?:natural gas|gas turbines?|bloom energy|williams)\b/i
const NUCLEAR_PPA_RE = /\bnuclear(?:-powered|\s+power|\s+ppa|\s+plant)\b/i
const NUCLEAR_SMR_RE = /\b(?:smr|small modular reactor)\b/i
const RENEWABLES_RE =
  /\b(?:solar\s+(?:ppa|array|installation|plant|farm|1|2)|solar panels?|first solar|nextera|avangrid|hydropower|hydroelectric|geothermal|wind\s+(?:ppa|farm|power))\b/i
const CLEARED_SOLAR_FALSE_POS_RE = /clearing away[^.]{0,40}\bsolar\b/i

export const inferPowerSourceMix = (
  energyCompanies: string,
  selectedSources: string,
  timelineTexts: readonly string[]
): PowerSource[] => {
  const mix = new Set<PowerSource>()
  const energyClean = normalizeText(energyCompanies)
  const allSegments = [energyClean, selectedSources, ...timelineTexts]

  if (NUCLEAR_PPA_RE.test(allSegments.join(' '))) mix.add('nuclear_ppa')
  if (NUCLEAR_SMR_RE.test(allSegments.join(' '))) mix.add('nuclear_smr')
  if (NATURAL_GAS_RE.test(allSegments.join(' '))) mix.add('natural_gas')
  if (GRID_UTILITY_RE.test(allSegments.join(' '))) mix.add('grid')

  for (const seg of allSegments) {
    const clean = normalizeText(seg)
    if (clean.length === 0) continue
    if (CLEARED_SOLAR_FALSE_POS_RE.test(clean)) continue
    if (RENEWABLES_RE.test(clean)) {
      mix.add('renewables')
      break
    }
  }

  return Array.from(mix).sort()
}

const ZONING_FRICTION_RE =
  /\b(?:moratorium|lawsuit|sued|community opposition|local opposition|resident opposition|pushback|protests?|permit denied|permit rejected|permit appeal|epa violation|cease and desist)\b/i

export const detectZoningFriction = (combinedText: string): boolean => ZONING_FRICTION_RE.test(combinedText)

export interface CoolingCatalogSummary {
  readonly chillersCount: number
  readonly chillersAirCooled: number
  readonly chillersWaterCooled: number
  readonly chillerKwMin: number | null
  readonly chillerKwMax: number | null
  readonly towersCount: number
  readonly towerKwMin: number | null
  readonly towerKwMax: number | null
}

export const summarizeCoolingCatalog = (
  chillersRows: readonly CsvRow[],
  towersRows: readonly CsvRow[]
): CoolingCatalogSummary => {
  let chillersAirCooled = 0
  let chillersWaterCooled = 0
  let chillerKwMin: number | null = null
  let chillerKwMax: number | null = null

  for (const row of chillersRows) {
    const t = normalizeText(row.Type).toLowerCase()
    if (t.includes('air')) chillersAirCooled += 1
    else if (t.includes('water')) chillersWaterCooled += 1
    const kw = parseNonNegativeNumber(row['Cooling capacity (kW)'])
    if (kw !== null && kw > 0) {
      chillerKwMin = chillerKwMin === null ? kw : Math.min(chillerKwMin, kw)
      chillerKwMax = chillerKwMax === null ? kw : Math.max(chillerKwMax, kw)
    }
  }

  let towerKwMin: number | null = null
  let towerKwMax: number | null = null
  for (const row of towersRows) {
    const kw =
      parseNonNegativeNumber(row['Cooling capacity (central estimate, kW)']) ??
      parseNonNegativeNumber(row['Cooling capacity (stated, kW)'])
    if (kw !== null && kw > 0) {
      towerKwMin = towerKwMin === null ? kw : Math.min(towerKwMin, kw)
      towerKwMax = towerKwMax === null ? kw : Math.max(towerKwMax, kw)
    }
  }

  return {
    chillersCount: chillersRows.length,
    chillersAirCooled,
    chillersWaterCooled,
    chillerKwMin,
    chillerKwMax,
    towersCount: towersRows.length,
    towerKwMin,
    towerKwMax
  }
}

export interface EpochDatacentersUrls {
  readonly zipUrl?: string
}

export const createEpochDatacentersAdapter = (urls: EpochDatacentersUrls = {}): SyncAdapter => {
  const zipUrl = urls.zipUrl ?? EPOCH_DATACENTERS_ZIP_URL

  return {
    id: 'epoch-datacenters',
    providerId: 'epoch-datacenters',
    description:
      'Epoch AI Frontier Data Centers (CC BY 4.0): satellite-verified campuses, IT vs. total facility MW timelines, cooling, water, and CapEx',
    ring: '2',
    paperId: 'paper_3',
    run: async (ctx: SyncContext) => {
      const zipRes = await ctx.http.fetch({
        providerId: 'epoch-datacenters',
        url: zipUrl,
        slug: 'data-centers',
        extension: 'zip',
        signal: ctx.signal
      })

      const entries = extractZipEntries(zipRes.bytes)
      const readCsv = (fileName: string): readonly CsvRow[] => {
        const bytes = entries.get(fileName)
        if (!bytes) {
          throw new Error(`Epoch data_centers.zip missing expected entry "${fileName}"`)
        }
        return parseCsvObjects(Buffer.from(bytes).toString('utf-8'))
      }

      const dcRows = readCsv('data_centers.csv')
      const tlRows = readCsv('data_center_timelines.csv')
      const chipQtyRows = readCsv('data_center_chip_quantities.csv')
      const chillersRows = readCsv('data_center_chillers.csv')
      const towersRows = readCsv('data_center_cooling_towers.csv')
      const coolingSummary = summarizeCoolingCatalog(chillersRows, towersRows)

      const capturedDate = zipRes.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-epoch-data-centers-${capturedDate}`, 100)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Epoch AI Frontier Data Centers Snapshot (${capturedDate})`,
          authors_or_org: 'Epoch AI',
          published_at: capturedDate,
          captured_at: zipRes.fetchedAt,
          canonical_url: zipUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: zipRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const timelinesByDc = new Map<string, CsvRow[]>()
      for (const row of tlRows) {
        const key = normalizeText(row['Data center'])
        if (key.length === 0) continue
        const bucket = timelinesByDc.get(key)
        if (bucket) bucket.push(row)
        else timelinesByDc.set(key, [row])
      }

      const chipsByDc = new Map<string, Set<string>>()
      for (const row of chipQtyRows) {
        const key = normalizeText(row['Data center'])
        const chip = normalizeText(row['Chip type'])
        if (key.length === 0 || chip.length === 0) continue
        let set = chipsByDc.get(key)
        if (!set) {
          set = new Set<string>()
          chipsByDc.set(key, set)
        }
        set.add(chip)
      }

      const facilities: DataCenterFacility[] = []
      const seenFacilityIds = new Set<string>()

      for (const row of dcRows) {
        ctx.prisma.recordIdentified(1)
        const name = normalizeText(row.Name)
        if (name.length === 0) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('missing_name', 1)
          continue
        }

        const facilityId = buildFacilitySlug(name)
        if (seenFacilityIds.has(facilityId)) {
          ctx.prisma.recordDeduplicated(1)
          continue
        }
        seenFacilityIds.add(facilityId)

        const timelineRows = (timelinesByDc.get(name) ?? [])
          .filter((r) => ISO_DATE_RE.test(normalizeText(r.Date)))
          .sort((a, b) => normalizeText(a.Date).localeCompare(normalizeText(b.Date)))

        if (timelineRows.length === 0) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('missing_timeline', 1)
          continue
        }
        ctx.prisma.recordScreened(1)

        const ownerParsed = parseEpochOrgTag(row.Owner)
        let ownerOrgId = 'other-industry'
        let ownerConfidence: OwnerConfidence = ownerParsed.confidence
        if (ownerParsed.name !== null) {
          const hit = ctx.aliases.resolve('org', 'epoch-datacenters', ownerParsed.name)
          ownerOrgId = hit.resolved ? hit.canonicalId : 'other-industry'
        } else {
          ownerConfidence = 'unreported'
        }

        const tenantSet = new Set<string>()
        for (const tenant of parseEpochTagList(row.Users)) {
          const hit = ctx.aliases.resolve('org', 'epoch-datacenters', tenant.name)
          if (hit.resolved) tenantSet.add(hit.canonicalId)
        }
        const tenantOrgIds = Array.from(tenantSet).sort()
        const operatorOrgId = tenantOrgIds.find((id) => id !== ownerOrgId) ?? null

        const projectParsed = parseEpochOrgTag(row.Project)
        const countryIso2 = extractCountryIso2(row.Country ?? '')
        const regionState = extractRegionState(name, countryIso2, row.Address ?? '')

        const currentItPowerMw = round2(parseNonNegativeNumber(row['Current power (MW)']) ?? 0)
        const currentH100 = round2(parseNonNegativeNumber(row['Current H100 equivalents']) ?? 0)
        const currentCapexB = round4(parseNonNegativeNumber(row['Current total capital cost (2025 USD billions)']) ?? 0)

        const status: DataCenterFacility['status'] = currentItPowerMw > 0 ? 'operational' : 'under_construction'

        const pastMatching = timelineRows.filter((r) => {
          const d = normalizeText(r.Date)
          const it = parseNonNegativeNumber(r['IT power (MW)']) ?? 0
          return d <= capturedDate && Math.abs(it - currentItPowerMw) < 0.01
        })
        const matchedRow = pastMatching[pastMatching.length - 1] ?? null

        const currentPowerCapacityMw =
          status === 'under_construction'
            ? 0
            : round2(parseNonNegativeNumber(matchedRow?.['Power (MW)']) ?? currentItPowerMw)

        let plannedItPowerMwRaw = currentItPowerMw
        let peakPowerMwRaw = currentPowerCapacityMw
        let peakH100Raw = currentH100
        let peakCapexRaw = currentCapexB
        let maxWaterMgd = 0
        let firstObservedDate: string | null = null
        let firstOnlineDate: string | null = null
        let peakDate: string | null = null

        const timelineTexts: string[] = []
        for (const tRow of timelineRows) {
          const d = normalizeText(tRow.Date)
          if (firstObservedDate === null || d < firstObservedDate) firstObservedDate = d
          const itMw = parseNonNegativeNumber(tRow['IT power (MW)']) ?? 0
          const facMw = parseNonNegativeNumber(tRow['Power (MW)']) ?? 0
          const h100 = parseNonNegativeNumber(tRow['H100 equivalents']) ?? 0
          const capex = parseNonNegativeNumber(tRow['Total capital cost (2025 USD billions)']) ?? 0
          const water = parseNonNegativeNumber(tRow['Water use (MGD)']) ?? 0

          if (facMw > 0 && (firstOnlineDate === null || d < firstOnlineDate)) firstOnlineDate = d
          if (itMw > plannedItPowerMwRaw) plannedItPowerMwRaw = itMw
          if (facMw > peakPowerMwRaw) {
            peakPowerMwRaw = facMw
            peakDate = d
          }
          if (h100 > peakH100Raw) peakH100Raw = h100
          if (capex > peakCapexRaw) peakCapexRaw = capex
          if (water > maxWaterMgd) maxWaterMgd = water

          const note = normalizeText(tRow['Construction status'])
          if (note.length > 0) timelineTexts.push(note)
        }

        const plannedItPowerMw = plannedItPowerMwRaw > 0 ? round2(plannedItPowerMwRaw) : null
        const powerCapacityMw = peakPowerMwRaw > 0 ? round2(peakPowerMwRaw) : null
        const peakH100 = round2(peakH100Raw)
        const peakCapexB = round4(peakCapexRaw)

        let pueEst: number | null = null
        if (status === 'operational' && currentItPowerMw > 0 && currentPowerCapacityMw > 0) {
          pueEst = round3(currentPowerCapacityMw / currentItPowerMw)
        } else if (plannedItPowerMw !== null && plannedItPowerMw > 0 && powerCapacityMw !== null) {
          pueEst = round3(powerCapacityMw / plannedItPowerMw)
        }

        const chipSet = new Set<string>(chipsByDc.get(name) ?? [])
        for (const col of [row['Current chip types'], row['All chip types']]) {
          for (const part of normalizeText(col).split(',')) {
            const chip = part.trim()
            if (chip.length > 0) chipSet.add(chip)
          }
        }

        const { technologies: coolingTechnologies, notes: coolingNotes } = extractCoolingTechnologies(timelineTexts)
        const energyCompanies = normalizeText(row['Energy companies'])
        const selectedSources = normalizeText(row['Selected Sources'])
        const powerSourceMix = inferPowerSourceMix(energyCompanies, selectedSources, timelineTexts)
        const zoningFrictionFlag = detectZoningFriction([selectedSources, ...timelineTexts].join(' '))

        const actualOnlineDate = status === 'operational' ? firstOnlineDate : null
        let targetOnlineDate: string | null = null
        if (status === 'under_construction') {
          targetOnlineDate = firstOnlineDate
        } else if (powerCapacityMw !== null && powerCapacityMw > currentPowerCapacityMw * 1.01) {
          targetOnlineDate = peakDate
        }

        facilities.push({
          facility_id: facilityId,
          name,
          owner_org_id: ownerOrgId,
          operator_org_id: operatorOrgId,
          owner_confidence: ownerConfidence,
          project_name: projectParsed.name,
          tenant_org_ids: tenantOrgIds,
          country_iso2: countryIso2,
          region_state: regionState,
          status,
          current_it_power_mw: currentItPowerMw,
          planned_it_power_mw: plannedItPowerMw,
          current_power_capacity_mw: currentPowerCapacityMw,
          power_capacity_mw: powerCapacityMw,
          pue_est: pueEst,
          current_h100_equivalents_est: currentH100,
          h100_equivalents_est: peakH100,
          current_capex_usd_b: currentCapexB,
          capex_usd_b: peakCapexB,
          chip_types: Array.from(chipSet).sort(),
          cooling_technologies: coolingTechnologies,
          cooling_notes: coolingNotes,
          power_source_mix: powerSourceMix,
          water_usage_m_gal_yr: maxWaterMgd > 0 ? round2(maxWaterMgd * 365) : null,
          announced_date: null,
          first_observed_construction_date: firstObservedDate,
          target_online_date: targetOnlineDate,
          actual_online_date: actualOnlineDate,
          timeline_milestones_count: timelineRows.length,
          grid_queue_wait_years: null,
          zoning_friction_flag: zoningFrictionFlag,
          snapshot_date: matchedRow ? normalizeText(matchedRow.Date) : capturedDate,
          source_id: sourceId
        })
        ctx.prisma.recordIncluded(1)
      }

      facilities.sort((a, b) => a.facility_id.localeCompare(b.facility_id))

      return {
        databasesQueried: ['epoch-datacenters'],
        searchQueryExact: `GET ${zipUrl} | data_centers=${dcRows.length}, timelines=${tlRows.length}, chip_quantities=${chipQtyRows.length}, chillers=${coolingSummary.chillersCount}, cooling_towers=${coolingSummary.towersCount}`,
        tables: {
          sources,
          data_centers: facilities
        }
      }
    }
  }
}

export const epochDatacentersAdapter: SyncAdapter = createEpochDatacentersAdapter()
