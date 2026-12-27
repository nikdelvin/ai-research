import { EvidenceTierSchema, type OccupationAutomationExposureInput, type PrimarySource } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { parseXlsxWorkbook } from '../xlsx.ts'
import { extractZipEntries } from '../zip.ts'
import { DEFAULT_BLS_WEB_USER_AGENT } from './fred-bls.ts'

export const ADAPTER_ID_ONET_OEWS = 'onet-oews'
export const ONET_VERSION = '31.1'
export const OEWS_PERIOD = '2025-05'

export const ONET_ZIP_URL = 'https://www.onetcenter.org/dl_files/database/db_31_1_csv.zip'
export const OEWS_ZIP_URL = 'https://www.bls.gov/oes/special-requests/oesm25nat.zip'
export const ELOUNDOU_CSV_URL = 'https://raw.githubusercontent.com/openai/GPTs-are-GPTs/main/data/occ_level.csv'
export const FELTEN_XLSX_URL = 'https://raw.githubusercontent.com/AIOE-Data/AIOE/main/AIOE_DataAppendix.xlsx'

export const SRC_ONET_31_1 = 'src-onet-31-1-db'
export const SRC_OEWS_MAY_2025 = 'src-oews-may-2025-nat'
export const SRC_ELOUNDOU_2024 = 'src-eloundou-gpts-2024'
export const SRC_FELTEN_2021 = 'src-felten-aioe-2021'

export const ONET_DEXTERITY_ELEMENTS: readonly string[] = ['1.A.2.a.1', '1.A.2.a.2', '1.A.2.a.3', '1.A.2.b.2']
export const ONET_UNSTRUCTURED_ENV_ELEMENTS: readonly string[] = [
  '4.C.2.a.1.c',
  '4.C.2.b.1.e',
  '4.C.2.d.1.c',
  '4.C.2.d.1.e',
  '4.C.2.d.1.f'
]
export const ONET_PHYSICAL_PROXIMITY_ELEMENT = '4.C.2.a.3'
export const ONET_ROUTINE_MOTION_ELEMENTS: readonly string[] = ['4.C.2.d.1.i', '4.C.3.b.7', '4.C.3.d.3']
export const ONET_HAND_CONTROL_ELEMENT = '4.C.2.d.1.g'
export const ONET_INDOORS_CONTROLLED_ELEMENT = '4.C.2.a.1.a'
export const ONET_PHYSICAL_HANDLING_ELEMENTS: readonly string[] = ['4.A.3.a.1', '4.A.3.a.2']

const TARGET_ABILITY_ELEMENTS = new Set<string>(ONET_DEXTERITY_ELEMENTS)
const TARGET_WORK_CONTEXT_ELEMENTS = new Set<string>([
  ...ONET_UNSTRUCTURED_ENV_ELEMENTS,
  ONET_PHYSICAL_PROXIMITY_ELEMENT,
  ...ONET_ROUTINE_MOTION_ELEMENTS,
  ONET_HAND_CONTROL_ELEMENT,
  ONET_INDOORS_CONTROLLED_ELEMENT
])
const TARGET_WORK_ACTIVITY_ELEMENTS = new Set<string>(ONET_PHYSICAL_HANDLING_ELEMENTS)

export const UNRATED_ONET_ALL_OTHER_RESIDUALS: readonly string[] = ['51-2099.00', '45-2099.00', '37-2019.00']
export const UNRATED_ONET_SURVEY_OMISSIONS: readonly string[] = ['13-2051.00']

export type SectorGroup = OccupationAutomationExposureInput['sector_group']

export interface CuratedSocEntry {
  readonly socCode: string
  readonly sectorGroup: SectorGroup
  readonly onetCodes: readonly string[]
  readonly rationale: string
}

/**
 * Explicit employment-weighted 64-SOC U.S. panel spanning all 9 `RepetitiveSectorGroupSchema` groups.
 * Hybrid OEWS codes (`51-2090`, `51-2028`, `31-1120`) carry verified O*NET-SOC 2019 crosswalks;
 * `53-7065` (Stockers and Order Fillers) is assigned once to `warehousing_logistics` to prevent double-counting.
 */
export const CURATED_64_SOC_ROSTER: readonly CuratedSocEntry[] = [
  // automotive_assembly (8)
  {
    socCode: '51-2090',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-2092.00'],
    rationale: 'Miscellaneous assemblers and fabricators (OEWS hybrid -> team assemblers 51-2092.00).'
  },
  {
    socCode: '51-2028',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-2022.00', '51-2023.00'],
    rationale: 'Electrical/electronic/electromechanical assemblers (OEWS hybrid -> 51-2022.00 & 51-2023.00).'
  },
  {
    socCode: '51-2041',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-2041.00'],
    rationale: 'Structural metal fabricators and fitters.'
  },
  {
    socCode: '51-4041',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-4041.00'],
    rationale: 'Machinists in precision metal and discrete manufacturing.'
  },
  {
    socCode: '51-4121',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-4121.00'],
    rationale: 'Welders, cutters, solderers, and brazers.'
  },
  {
    socCode: '51-9161',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-9161.00'],
    rationale: 'Computer numerically controlled tool operators.'
  },
  {
    socCode: '51-9061',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-9061.00'],
    rationale: 'Inspectors, testers, sorters, samplers, and weighers.'
  },
  {
    socCode: '51-4031',
    sectorGroup: 'automotive_assembly',
    onetCodes: ['51-4031.00'],
    rationale: 'Cutting, punching, and press machine setters, operators, and tenders.'
  },
  // warehousing_logistics (7)
  {
    socCode: '53-7062',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-7062.00'],
    rationale: 'Laborers and freight, stock, and material movers, hand.'
  },
  {
    socCode: '53-7065',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-7065.00'],
    rationale: 'Stockers and order fillers (SOC-2018 successor to retired 43-5081; assigned once here).'
  },
  {
    socCode: '53-7051',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-7051.00'],
    rationale: 'Industrial truck and tractor operators (forklift and tugger operators).'
  },
  {
    socCode: '53-7064',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-7064.00'],
    rationale: 'Packers and packagers, hand.'
  },
  {
    socCode: '43-5071',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['43-5071.00'],
    rationale: 'Shipping, receiving, and inventory clerks.'
  },
  {
    socCode: '53-3032',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-3032.00'],
    rationale: 'Heavy and tractor-trailer truck drivers.'
  },
  {
    socCode: '53-3033',
    sectorGroup: 'warehousing_logistics',
    onetCodes: ['53-3033.00'],
    rationale: 'Light truck drivers (last-mile parcel and courier).'
  },
  // food_prep_qsr (7)
  {
    socCode: '35-3023',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-3023.00'],
    rationale: 'Fast food and counter workers.'
  },
  {
    socCode: '35-2011',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-2011.00'],
    rationale: 'Cooks, fast food.'
  },
  {
    socCode: '35-2014',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-2014.00'],
    rationale: 'Cooks, restaurant.'
  },
  {
    socCode: '35-2021',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-2021.00'],
    rationale: 'Food preparation workers.'
  },
  {
    socCode: '35-9021',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-9021.00'],
    rationale: 'Dishwashers.'
  },
  {
    socCode: '35-3031',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['35-3031.00'],
    rationale: 'Waiters and waitresses.'
  },
  {
    socCode: '51-3023',
    sectorGroup: 'food_prep_qsr',
    onetCodes: ['51-3023.00'],
    rationale: 'Slaughterers and meat packers.'
  },
  // agriculture_harvesting (6)
  {
    socCode: '45-2092',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['45-2092.00'],
    rationale: 'Farmworkers and laborers, crop, nursery, and greenhouse (OEWS excludes NAICS 111/112 farms).'
  },
  {
    socCode: '45-2091',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['45-2091.00'],
    rationale: 'Agricultural equipment operators.'
  },
  {
    socCode: '45-2093',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['45-2093.00'],
    rationale: 'Farmworkers, farm, ranch, and aquacultural animals.'
  },
  {
    socCode: '45-2041',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['45-2041.00'],
    rationale: 'Graders and sorters, agricultural products.'
  },
  {
    socCode: '45-1011',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['45-1011.00'],
    rationale: 'First-line supervisors of farming, fishing, and forestry workers.'
  },
  {
    socCode: '37-3011',
    sectorGroup: 'agriculture_harvesting',
    onetCodes: ['37-3011.00'],
    rationale: 'Landscaping and groundskeeping workers.'
  },
  // commercial_cleaning (6)
  {
    socCode: '37-2011',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['37-2011.00'],
    rationale: 'Janitors and cleaners, except maids and housekeeping cleaners.'
  },
  {
    socCode: '37-2012',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['37-2012.00'],
    rationale: 'Maids and housekeeping cleaners.'
  },
  {
    socCode: '53-7061',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['53-7061.00'],
    rationale: 'Cleaners of vehicles and equipment.'
  },
  {
    socCode: '37-1011',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['37-1011.00'],
    rationale: 'First-line supervisors of housekeeping and janitorial workers.'
  },
  {
    socCode: '51-6011',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['51-6011.00'],
    rationale: 'Laundry and dry-cleaning workers.'
  },
  {
    socCode: '37-2021',
    sectorGroup: 'commercial_cleaning',
    onetCodes: ['37-2021.00'],
    rationale: 'Pest control workers.'
  },
  // construction_trades (8)
  {
    socCode: '47-2061',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2061.00'],
    rationale: 'Construction laborers.'
  },
  {
    socCode: '47-2031',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2031.00'],
    rationale: 'Carpenters.'
  },
  {
    socCode: '47-2111',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2111.00'],
    rationale: 'Electricians.'
  },
  {
    socCode: '47-2152',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2152.00'],
    rationale: 'Plumbers, pipefitters, and steamfitters.'
  },
  {
    socCode: '47-2141',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2141.00'],
    rationale: 'Painters, construction and maintenance.'
  },
  {
    socCode: '47-2021',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2021.00'],
    rationale: 'Brickmasons and blockmasons.'
  },
  {
    socCode: '47-2181',
    sectorGroup: 'construction_trades',
    onetCodes: ['47-2181.00'],
    rationale: 'Roofers.'
  },
  {
    socCode: '49-9021',
    sectorGroup: 'construction_trades',
    onetCodes: ['49-9021.00'],
    rationale: 'Heating, air conditioning, and refrigeration mechanics and installers.'
  },
  // retail_stocking (5)
  {
    socCode: '41-2011',
    sectorGroup: 'retail_stocking',
    onetCodes: ['41-2011.00'],
    rationale: 'Cashiers.'
  },
  {
    socCode: '41-2031',
    sectorGroup: 'retail_stocking',
    onetCodes: ['41-2031.00'],
    rationale: 'Retail salespersons.'
  },
  {
    socCode: '41-2021',
    sectorGroup: 'retail_stocking',
    onetCodes: ['41-2021.00'],
    rationale: 'Counter and rental clerks.'
  },
  {
    socCode: '41-2022',
    sectorGroup: 'retail_stocking',
    onetCodes: ['41-2022.00'],
    rationale: 'Parts salespersons.'
  },
  {
    socCode: '41-1011',
    sectorGroup: 'retail_stocking',
    onetCodes: ['41-1011.00'],
    rationale: 'First-line supervisors of retail sales workers.'
  },
  // eldercare_support (5)
  {
    socCode: '31-1120',
    sectorGroup: 'eldercare_support',
    onetCodes: ['31-1121.00', '31-1122.00'],
    rationale: 'Home health and personal care aides (OEWS hybrid -> 31-1121.00 & 31-1122.00).'
  },
  {
    socCode: '31-1131',
    sectorGroup: 'eldercare_support',
    onetCodes: ['31-1131.00'],
    rationale: 'Nursing assistants.'
  },
  {
    socCode: '31-9092',
    sectorGroup: 'eldercare_support',
    onetCodes: ['31-9092.00'],
    rationale: 'Medical assistants.'
  },
  {
    socCode: '29-1141',
    sectorGroup: 'eldercare_support',
    onetCodes: ['29-1141.00'],
    rationale: 'Registered nurses.'
  },
  {
    socCode: '31-1132',
    sectorGroup: 'eldercare_support',
    onetCodes: ['31-1132.00'],
    rationale: 'Orderlies.'
  },
  // white_collar_reference (12)
  {
    socCode: '15-1252',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['15-1252.00'],
    rationale: 'Software developers.'
  },
  {
    socCode: '43-4051',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['43-4051.00'],
    rationale: 'Customer service representatives (keyboard-typing artifact test case).'
  },
  {
    socCode: '43-3031',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['43-3031.00'],
    rationale: 'Bookkeeping, accounting, and auditing clerks.'
  },
  {
    socCode: '13-2011',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['13-2011.00'],
    rationale: 'Accountants and auditors.'
  },
  {
    socCode: '23-1011',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['23-1011.00'],
    rationale: 'Lawyers.'
  },
  {
    socCode: '23-2011',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['23-2011.00'],
    rationale: 'Paralegals and legal assistants.'
  },
  {
    socCode: '43-9021',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['43-9021.00'],
    rationale: 'Data entry keyers (primary keyboard-typing artifact guard case).'
  },
  {
    socCode: '13-2052',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['13-2052.00'],
    rationale: 'Personal financial advisors (substitutes 13-2051.00, which carries zero O*NET 31.1 ratings).'
  },
  {
    socCode: '27-3042',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['27-3042.00'],
    rationale: 'Technical writers.'
  },
  {
    socCode: '27-1024',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['27-1024.00'],
    rationale: 'Graphic designers.'
  },
  {
    socCode: '15-2051',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['15-2051.00'],
    rationale: 'Data scientists.'
  },
  {
    socCode: '43-6014',
    sectorGroup: 'white_collar_reference',
    onetCodes: ['43-6014.00'],
    rationale: 'Secretaries and administrative assistants, except legal, medical, and executive.'
  }
]

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const normalizeScale1To5 = (x: number): number => Math.max(0, Math.min(1, (x - 1) / 4))

const parseNumericSentinel = (raw: string | undefined): number | null => {
  if (!raw) return null
  const trimmed = raw.trim().replace(/,/g, '')
  if (trimmed === '' || trimmed === '#' || trimmed === '*' || trimmed === '**' || trimmed === '.') return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

export const buildOccupationId = (countryIso2: string, socCode: string): string =>
  sanitizeSlug(`${countryIso2.toLowerCase()}-${socCode}`, 64)

/**
 * Extract a CSV entry from a ZIP map using exact basename matching (immune to suffix collisions
 * such as `abilities_to_work_activities.csv` ending in `work_activities.csv`).
 */
export const extractExactZipCsv = (zipEntries: ReadonlyMap<string, Uint8Array>, exactBasename: string): string => {
  const target = exactBasename.toLowerCase()
  for (const [key, bytes] of zipEntries.entries()) {
    const basename = (key.split('/').pop() ?? '').toLowerCase()
    if (basename === target) {
      return new TextDecoder('utf-8').decode(bytes)
    }
  }
  throw new Error(`Exact ZIP entry "${exactBasename}" not found among ${zipEntries.size} archive entries`)
}

/**
 * Pre-filter large O*NET CSV files by target Element ID and Scale ID before RFC-4180 parsing
 * so multi-hundred-thousand-row files like `work_context.csv` parse deterministically in < 1s.
 */
export const parseFilteredOnetRatings = (
  csvText: string,
  targetElements: ReadonlySet<string>,
  targetScaleId: string
): Map<string, Map<string, number>> => {
  const lines = csvText.split(/\r?\n/)
  const header = lines[0]
  if (!header) return new Map()

  const scaleToken = `,${targetScaleId},`
  const filtered: string[] = [header]
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]
    if (!line?.includes(scaleToken)) continue
    let matchesElement = false
    for (const elem of targetElements) {
      if (line.includes(elem)) {
        matchesElement = true
        break
      }
    }
    if (matchesElement) filtered.push(line)
  }

  const objects = parseCsvObjects(filtered.join('\n'))
  const byOnet = new Map<string, Map<string, number>>()
  for (const row of objects) {
    const onetCode = (row['O*NET-SOC Code'] ?? '').trim()
    const elementId = (row['Element ID'] ?? '').trim()
    const scaleId = (row['Scale ID'] ?? '').trim()
    const value = parseNumericSentinel(row['Data Value'])
    if (!onetCode || !elementId || scaleId !== targetScaleId || value === null) continue
    if (!targetElements.has(elementId)) continue

    let elemMap = byOnet.get(onetCode)
    if (!elemMap) {
      elemMap = new Map<string, number>()
      byOnet.set(onetCode, elemMap)
    }
    elemMap.set(elementId, value)
  }
  return byOnet
}

export interface OewsRow {
  readonly socCode: string
  readonly title: string
  readonly totalEmp: number
  readonly medianAnnualWageUsd: number | null
  readonly medianHourlyWageUsd: number | null
  readonly annualWageP10Usd: number | null
  readonly annualWageP90Usd: number | null
}

export interface ParsedOewsNational {
  readonly totalAllOccEmp: number | null
  readonly rows: Map<string, OewsRow>
}

export const parseOewsNationalXlsx = (xlsxBytes: Uint8Array): ParsedOewsNational => {
  const wb = parseXlsxWorkbook(xlsxBytes)
  const sheetRows = wb.get('national_M2025_dl') ?? wb.values().next().value
  if (!sheetRows || sheetRows.length === 0) {
    throw new Error('BLS OEWS national workbook contains no worksheet rows')
  }

  let totalAllOccEmp: number | null = null
  const rows = new Map<string, OewsRow>()

  for (const row of sheetRows) {
    const occCode = (row.OCC_CODE ?? '').trim()
    const oGroup = (row.O_GROUP ?? '').trim().toLowerCase()
    const totEmp = parseNumericSentinel(row.TOT_EMP)

    if (occCode === '00-0000' && oGroup === 'total' && totEmp !== null) {
      totalAllOccEmp = totEmp
      continue
    }
    if (oGroup !== 'detailed' || !occCode || totEmp === null) continue

    rows.set(occCode, {
      socCode: occCode,
      title: (row.OCC_TITLE ?? '').trim(),
      totalEmp: totEmp,
      medianAnnualWageUsd: parseNumericSentinel(row.A_MEDIAN),
      medianHourlyWageUsd: parseNumericSentinel(row.H_MEDIAN),
      annualWageP10Usd: parseNumericSentinel(row.A_PCT10),
      annualWageP90Usd: parseNumericSentinel(row.A_PCT90)
    })
  }

  return { totalAllOccEmp, rows }
}

export interface EloundouRow {
  readonly humanBeta: number
  readonly dvBeta: number | null
  readonly humanAlpha: number | null
}

export const parseEloundouCsv = (csvText: string): Map<string, EloundouRow> => {
  const objects = parseCsvObjects(csvText)
  const out = new Map<string, EloundouRow>()
  for (const row of objects) {
    const onetCode = (row['O*NET-SOC Code'] ?? '').trim()
    const humanBeta = parseNumericSentinel(row.human_rating_beta)
    if (!onetCode || humanBeta === null) continue
    out.set(onetCode, {
      humanBeta,
      dvBeta: parseNumericSentinel(row.dv_rating_beta),
      humanAlpha: parseNumericSentinel(row.human_rating_alpha)
    })
  }
  return out
}

export const parseFeltenAioeXlsx = (xlsxBytes: Uint8Array): Map<string, number> => {
  const wb = parseXlsxWorkbook(xlsxBytes)
  const appendix = wb.get('Appendix A')
  if (!appendix || appendix.length === 0) {
    throw new Error('Felten AIOE workbook missing "Appendix A" sheet')
  }
  const out = new Map<string, number>()
  for (const row of appendix) {
    const socCode = (row['SOC Code'] ?? '').trim()
    const aioe = parseNumericSentinel(row.AIOE)
    if (!socCode || aioe === null) continue
    out.set(socCode, aioe)
  }
  return out
}

/**
 * Physical repetitive exposure gated by general physical activity & object handling (`4.A.3.a.1`/`4.A.3.a.2`),
 * deliberately excluding `4.A.3.a.3` (machine/computer control) so keyboard-typing jobs never inflate.
 */
export const computePhysicalRepetitiveExposure = (params: {
  readonly physicalHandlingIm: number
  readonly routineMotionCx: number
  readonly handControlCx: number
}): number => {
  const handling = normalizeScale1To5(params.physicalHandlingIm)
  const routine = normalizeScale1To5(params.routineMotionCx)
  const hands = normalizeScale1To5(params.handControlCx)
  return roundTo(handling * (0.65 * routine + 0.35 * hands), 4)
}

export const computeMoravecBarrier = (params: {
  readonly dexterityIm: number
  readonly unstructuredEnvCx: number
  readonly physicalProximityCx: number
  readonly indoorsControlledCx: number
}): { readonly raw: number; readonly score: 1 | 2 | 3 | 4 | 5 } => {
  const dex = normalizeScale1To5(params.dexterityIm)
  const unstr = normalizeScale1To5(params.unstructuredEnvCx)
  const prox = normalizeScale1To5(params.physicalProximityCx)
  const outdoors = 1 - normalizeScale1To5(params.indoorsControlledCx)
  const raw = 0.45 * dex + 0.35 * unstr + 0.2 * Math.max(prox, outdoors)

  let score: 1 | 2 | 3 | 4 | 5 = 5
  if (raw < 0.22) score = 1
  else if (raw < 0.36) score = 2
  else if (raw < 0.5) score = 3
  else if (raw < 0.64) score = 4

  return { raw: roundTo(raw, 4), score }
}

/**
 * Auditable BLS SOC-2018 -> SOC-2010 predecessor crosswalk recovering Felten et al. (SMJ 2021)
 * AIOE scores for 9 renumbered/merged U.S. occupations. Multi-code merges use unweighted means
 * identically to `entry.onetCodes`. `15-2051` (Data Scientists) is absent from SOC-2010 and stays null.
 */
export const FELTEN_SOC2018_TO_SOC2010_CROSSWALK: Readonly<Record<string, readonly string[]>> = {
  '51-2090': ['51-2092'],
  '51-2028': ['51-2022', '51-2023'],
  '51-9161': ['51-4011'],
  '53-7065': ['43-5081'],
  '31-1131': ['31-1014'],
  '31-1132': ['31-1015'],
  '35-3023': ['35-3021', '35-3022'],
  '31-1120': ['31-1011', '39-9021'],
  '15-1252': ['15-1132', '15-1133']
}

export interface FeltenAioeResolution {
  readonly score: number | null
  readonly crosswalkCodes: readonly string[] | null
}

/**
 * Resolve a Felten AIOE score by exact SOC-2018 lookup first, falling back to the explicit
 * BLS SOC-2010 predecessor crosswalk (unweighted mean for multi-code merges).
 */
export const resolveFeltenAioeScore = (socCode: string, felten: ReadonlyMap<string, number>): FeltenAioeResolution => {
  const direct = felten.get(socCode)
  if (direct !== undefined) return { score: direct, crosswalkCodes: null }
  const predecessors = FELTEN_SOC2018_TO_SOC2010_CROSSWALK[socCode]
  if (!predecessors) return { score: null, crosswalkCodes: null }
  const vals: number[] = []
  const matchedCodes: string[] = []
  for (const code of predecessors) {
    const val = felten.get(code)
    if (val === undefined) continue
    vals.push(val)
    matchedCodes.push(code)
  }
  const avg = meanOf(vals)
  return avg !== null ? { score: avg, crosswalkCodes: matchedCodes } : { score: null, crosswalkCodes: null }
}

const meanOf = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sum = values.reduce((acc, v) => acc + v, 0)
  return sum / values.length
}

const collectChildElementMean = (
  onetCodes: readonly string[],
  ratingsMap: ReadonlyMap<string, ReadonlyMap<string, number>>,
  elementIds: readonly string[]
): number | null => {
  const perChildMeans: number[] = []
  for (const code of onetCodes) {
    const elemMap = ratingsMap.get(code)
    if (!elemMap) continue
    const vals: number[] = []
    for (const elemId of elementIds) {
      const v = elemMap.get(elemId)
      if (v !== undefined) vals.push(v)
    }
    const childMean = meanOf(vals)
    if (childMean !== null) perChildMeans.push(childMean)
  }
  return meanOf(perChildMeans)
}

const nullableNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

const nullableString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim().length > 0 ? value : null

const nullableEvidenceTier = (value: unknown): OccupationAutomationExposureInput['tco_model_evidence_tier'] => {
  const parsed = EvidenceTierSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

const stringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.length > 0) : []

export interface BuildExposureParams {
  readonly oews: ParsedOewsNational
  readonly abilities: ReadonlyMap<string, ReadonlyMap<string, number>>
  readonly workContext: ReadonlyMap<string, ReadonlyMap<string, number>>
  readonly workActivities: ReadonlyMap<string, ReadonlyMap<string, number>>
  readonly eloundou: ReadonlyMap<string, EloundouRow>
  readonly felten: ReadonlyMap<string, number>
  readonly existingByOccId: ReadonlyMap<string, Readonly<Record<string, unknown>>>
  readonly roster?: readonly CuratedSocEntry[]
}

export const buildOccupationExposureRows = (params: BuildExposureParams): OccupationAutomationExposureInput[] => {
  const roster = params.roster ?? CURATED_64_SOC_ROSTER
  const results: OccupationAutomationExposureInput[] = []

  for (const entry of roster) {
    const oewsRow = params.oews.rows.get(entry.socCode)
    if (!oewsRow) {
      throw new Error(`Curated SOC "${entry.socCode}" missing from BLS OEWS May 2025 detailed rows`)
    }

    const dexterityIm = collectChildElementMean(entry.onetCodes, params.abilities, ONET_DEXTERITY_ELEMENTS)
    const unstructuredEnvCx = collectChildElementMean(
      entry.onetCodes,
      params.workContext,
      ONET_UNSTRUCTURED_ENV_ELEMENTS
    )
    const physicalProximityCx = collectChildElementMean(entry.onetCodes, params.workContext, [
      ONET_PHYSICAL_PROXIMITY_ELEMENT
    ])
    const routineMotionCx = collectChildElementMean(entry.onetCodes, params.workContext, ONET_ROUTINE_MOTION_ELEMENTS)
    const handControlCx = collectChildElementMean(entry.onetCodes, params.workContext, [ONET_HAND_CONTROL_ELEMENT])
    const indoorsControlledCx = collectChildElementMean(entry.onetCodes, params.workContext, [
      ONET_INDOORS_CONTROLLED_ELEMENT
    ])
    const physicalHandlingIm = collectChildElementMean(
      entry.onetCodes,
      params.workActivities,
      ONET_PHYSICAL_HANDLING_ELEMENTS
    )

    if (
      dexterityIm === null ||
      unstructuredEnvCx === null ||
      physicalProximityCx === null ||
      routineMotionCx === null ||
      handControlCx === null ||
      indoorsControlledCx === null ||
      physicalHandlingIm === null
    ) {
      throw new Error(
        `Curated SOC "${entry.socCode}" (${entry.onetCodes.join(', ')}) missing required O*NET ${ONET_VERSION} ratings`
      )
    }

    const elHumanVals: number[] = []
    const elDvVals: number[] = []
    for (const code of entry.onetCodes) {
      const el = params.eloundou.get(code)
      if (!el) continue
      elHumanVals.push(el.humanBeta)
      if (el.dvBeta !== null) elDvVals.push(el.dvBeta)
    }
    const elHumanMean = meanOf(elHumanVals)
    if (elHumanMean === null) {
      throw new Error(
        `Curated SOC "${entry.socCode}" (${entry.onetCodes.join(', ')}) missing Eloundou Science 2024 human_rating_beta`
      )
    }
    const elDvMean = meanOf(elDvVals)
    const feltenResolved = resolveFeltenAioeScore(entry.socCode, params.felten)
    const feltenScore = feltenResolved.score

    const physicalExposure = computePhysicalRepetitiveExposure({
      physicalHandlingIm,
      routineMotionCx,
      handControlCx
    })
    const moravec = computeMoravecBarrier({
      dexterityIm,
      unstructuredEnvCx,
      physicalProximityCx,
      indoorsControlledCx
    })

    const occId = buildOccupationId('US', entry.socCode)
    const existing = params.existingByOccId.get(occId)
    const preservedBreakeven = existing ? nullableNumber(existing.robot_fte_breakeven_capex_usd) : null
    const preserved2030Low = existing ? nullableNumber(existing.replacement_rate_2030_low_pct) : null
    const preserved2030Mid = existing ? nullableNumber(existing.replacement_rate_2030_mid_pct) : null
    const preserved2030High = existing ? nullableNumber(existing.replacement_rate_2030_high_pct) : null
    const preserved2035Low = existing ? nullableNumber(existing.replacement_rate_2035_low_pct) : null
    const preserved2035Mid = existing ? nullableNumber(existing.replacement_rate_2035_mid_pct) : null
    const preserved2035High = existing ? nullableNumber(existing.replacement_rate_2035_high_pct) : null
    const preserved2040Low = existing ? nullableNumber(existing.replacement_rate_2040_low_pct) : null
    const preserved2040Mid = existing ? nullableNumber(existing.replacement_rate_2040_mid_pct) : null
    const preserved2040High = existing ? nullableNumber(existing.replacement_rate_2040_high_pct) : null
    const preservedBenefitMult = existing ? nullableNumber(existing.employer_benefit_multiplier) : null
    const preservedLoadedWage = existing ? nullableNumber(existing.fully_loaded_annual_wage_usd) : null
    const preservedRobotTco = existing ? nullableNumber(existing.robot_fte_annual_tco_mid_usd) : null
    const preservedTcoWageRatio = existing ? nullableNumber(existing.tco_wage_ratio_2030_mid) : null
    const preservedTcoTier = existing ? nullableEvidenceTier(existing.tco_model_evidence_tier) : null
    const preservedTcoSourceIds = existing ? stringArray(existing.tco_model_source_ids) : []
    const preservedTcoNotes = existing ? nullableString(existing.tco_model_notes) : null

    const secondarySources: string[] = [SRC_OEWS_MAY_2025, SRC_ELOUNDOU_2024]
    if (feltenScore !== null) secondarySources.push(SRC_FELTEN_2021)

    const crosswalkTag =
      entry.onetCodes.length === 1 && entry.onetCodes[0] === `${entry.socCode}.00`
        ? 'direct O*NET-SOC 2019 match'
        : `hybrid crosswalk -> ${entry.onetCodes.join(', ')}`
    const feltenTag =
      feltenScore !== null
        ? feltenResolved.crosswalkCodes
          ? `Felten AIOE ${roundTo(feltenScore, 4)} (BLS SOC-2010 crosswalk: ${feltenResolved.crosswalkCodes.join(', ')})`
          : `Felten AIOE ${roundTo(feltenScore, 4)}`
        : 'Felten AIOE unavailable (SOC-2010 vintage)'
    const moravecNote =
      entry.sectorGroup === 'white_collar_reference'
        ? `Low Moravec score reflects non-physical desk work, not robotic replaceability.`
        : `Moravec barrier raw=${moravec.raw} -> ${moravec.score}/5.`

    results.push({
      occ_id: occId,
      soc_or_isco_code: entry.socCode,
      title: oewsRow.title,
      sector_group: entry.sectorGroup,
      country_iso2: 'US',
      employment_thousands: roundTo(oewsRow.totalEmp / 1000, 3),
      median_annual_wage_usd: oewsRow.medianAnnualWageUsd,
      median_hourly_wage_usd: oewsRow.medianHourlyWageUsd,
      annual_wage_p10_usd: oewsRow.annualWageP10Usd,
      annual_wage_p90_usd: oewsRow.annualWageP90Usd,
      cognitive_automation_exposure_0_1: roundTo(elHumanMean, 4),
      physical_repetitive_exposure_0_1: physicalExposure,
      moravec_dexterity_barrier_1_5: moravec.score,
      robot_fte_breakeven_capex_usd: preservedBreakeven,
      replacement_rate_2030_low_pct: preserved2030Low,
      replacement_rate_2030_mid_pct: preserved2030Mid,
      replacement_rate_2030_high_pct: preserved2030High,
      replacement_rate_2035_low_pct: preserved2035Low,
      replacement_rate_2035_mid_pct: preserved2035Mid,
      replacement_rate_2035_high_pct: preserved2035High,
      replacement_rate_2040_low_pct: preserved2040Low,
      replacement_rate_2040_mid_pct: preserved2040Mid,
      replacement_rate_2040_high_pct: preserved2040High,
      employer_benefit_multiplier: preservedBenefitMult,
      fully_loaded_annual_wage_usd: preservedLoadedWage,
      robot_fte_annual_tco_mid_usd: preservedRobotTco,
      tco_wage_ratio_2030_mid: preservedTcoWageRatio,
      tco_model_evidence_tier: preservedTcoTier,
      tco_model_source_ids: preservedTcoSourceIds,
      tco_model_notes: preservedTcoNotes,
      onet_soc_codes: [...entry.onetCodes],
      onet_version: ONET_VERSION,
      oews_period: OEWS_PERIOD,
      onet_dexterity_im_1_5: roundTo(dexterityIm, 4),
      onet_unstructured_env_cx_1_5: roundTo(unstructuredEnvCx, 4),
      onet_physical_proximity_cx_1_5: roundTo(physicalProximityCx, 4),
      onet_routine_motion_cx_1_5: roundTo(routineMotionCx, 4),
      onet_physical_handling_im_1_5: roundTo(physicalHandlingIm, 4),
      onet_indoors_controlled_cx_1_5: roundTo(indoorsControlledCx, 4),
      eloundou_gpt4_beta_0_1: elDvMean !== null ? roundTo(elDvMean, 4) : null,
      felten_aioe_score: feltenScore !== null ? roundTo(feltenScore, 4) : null,
      notes: `${entry.rationale} O*NET ${ONET_VERSION} (${crosswalkTag}); OEWS ${OEWS_PERIOD}; Eloundou human=${roundTo(elHumanMean, 4)}${elDvMean !== null ? ` / GPT-4=${roundTo(elDvMean, 4)}` : ''}; ${feltenTag}. ${moravecNote} Pre-P5.07 empirical baseline.`,
      source_id: SRC_ONET_31_1,
      secondary_source_ids: secondarySources
    })
  }

  return results
}

export const onetOewsAdapter: SyncAdapter = {
  id: ADAPTER_ID_ONET_OEWS,
  providerId: 'onet-database',
  description:
    'Ingest O*NET 31.1 physical dexterity/routine scores, BLS OEWS May 2025 wages/employment, Eloundou Science 2024 betas, and Felten SMJ 2021 AIOE across 64 US SOCs in 9 sectors.',
  ring: '2B',
  paperId: 'paper_6',
  run: async (ctx: SyncContext) => {
    const [onetRes, oewsRes, eloundouRes, feltenRes] = await Promise.all([
      ctx.http.fetch({
        providerId: ADAPTER_ID_ONET_OEWS,
        url: ONET_ZIP_URL,
        slug: 'onet-db-31-1-csv',
        extension: 'zip',
        timeoutMs: 120_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: ADAPTER_ID_ONET_OEWS,
        url: OEWS_ZIP_URL,
        slug: 'bls-oews-may-2025-nat',
        extension: 'zip',
        headers: { 'User-Agent': DEFAULT_BLS_WEB_USER_AGENT },
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: ADAPTER_ID_ONET_OEWS,
        url: ELOUNDOU_CSV_URL,
        slug: 'eloundou-gpts-occ-level',
        extension: 'csv',
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: ADAPTER_ID_ONET_OEWS,
        url: FELTEN_XLSX_URL,
        slug: 'felten-aioe-appendix',
        extension: 'xlsx',
        signal: ctx.signal
      })
    ])

    const onetEntries = extractZipEntries(onetRes.bytes)
    const abilitiesCsv = extractExactZipCsv(onetEntries, 'abilities.csv')
    const workContextCsv = extractExactZipCsv(onetEntries, 'work_context.csv')
    const workActivitiesCsv = extractExactZipCsv(onetEntries, 'work_activities.csv')

    const abilities = parseFilteredOnetRatings(abilitiesCsv, TARGET_ABILITY_ELEMENTS, 'IM')
    const workContext = parseFilteredOnetRatings(workContextCsv, TARGET_WORK_CONTEXT_ELEMENTS, 'CX')
    const workActivities = parseFilteredOnetRatings(workActivitiesCsv, TARGET_WORK_ACTIVITY_ELEMENTS, 'IM')

    const oewsEntries = extractZipEntries(oewsRes.bytes)
    const oewsXlsxKey = [...oewsEntries.keys()].find((k) => k.toLowerCase().endsWith('.xlsx'))
    if (!oewsXlsxKey) {
      throw new Error('BLS OEWS archive missing .xlsx workbook')
    }
    const oewsXlsxBytes = oewsEntries.get(oewsXlsxKey)
    if (!oewsXlsxBytes) {
      throw new Error(`BLS OEWS archive entry "${oewsXlsxKey}" empty`)
    }
    const oews = parseOewsNationalXlsx(oewsXlsxBytes)
    const eloundou = parseEloundouCsv(eloundouRes.text())
    const felten = parseFeltenAioeXlsx(feltenRes.bytes)

    const existingByOccId = new Map<string, Readonly<Record<string, unknown>>>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'occupation_exposure')) {
      if (typeof row.occ_id === 'string') existingByOccId.set(row.occ_id, row)
    }

    const occupationExposureRows = buildOccupationExposureRows({
      oews,
      abilities,
      workContext,
      workActivities,
      eloundou,
      felten,
      existingByOccId
    })

    const sources: PrimarySource[] = [
      {
        source_id: SRC_ONET_31_1,
        source_kind: 'dataset',
        title: 'O*NET 31.1 Database (CSV Release, December 2026)',
        authors_or_org: 'U.S. Department of Labor / Employment and Training Administration (O*NET Resource Center)',
        published_at: '2026-12-01',
        captured_at: onetRes.fetchedAt,
        canonical_url: ONET_ZIP_URL,
        wayback_url: null,
        license_spdx: 'CC-BY-4.0',
        storage_mode: 'metadata_only',
        content_sha256: onetRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_OEWS_MAY_2025,
        source_kind: 'dataset',
        title: 'BLS Occupational Employment and Wage Statistics (OEWS) — May 2025 National Estimates (USDL-26-0725)',
        authors_or_org: 'U.S. Bureau of Labor Statistics',
        published_at: '2026-05-15',
        captured_at: oewsRes.fetchedAt,
        canonical_url: OEWS_ZIP_URL,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: oewsRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_ELOUNDOU_2024,
        source_kind: 'dataset',
        title: 'GPTs are GPTs: Occupation-Level LLM Exposure Ratings (Science 2024, occ_level.csv)',
        authors_or_org: 'Eloundou, Manning, Mishkin & Rock (OpenAI / UPenn)',
        published_at: '2024-06-21',
        captured_at: eloundouRes.fetchedAt,
        canonical_url: ELOUNDOU_CSV_URL,
        wayback_url: null,
        license_spdx: 'MIT',
        storage_mode: 'metadata_only',
        content_sha256: eloundouRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_FELTEN_2021,
        source_kind: 'dataset',
        title: 'AI Occupational Exposure (AIOE) Index Data Appendix (SMJ 2021, Appendix A)',
        authors_or_org: 'Felten, Raj & Seamans (Strategic Management Journal)',
        published_at: '2021-10-01',
        captured_at: feltenRes.fetchedAt,
        canonical_url: FELTEN_XLSX_URL,
        wayback_url: null,
        license_spdx: 'Report-Attribution',
        storage_mode: 'metadata_only',
        content_sha256: feltenRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    ]

    const identifiedCount = oews.rows.size + UNRATED_ONET_ALL_OTHER_RESIDUALS.length
    const screenedCount = identifiedCount
    const includedCount = occupationExposureRows.length
    const excludedUnrated = UNRATED_ONET_ALL_OTHER_RESIDUALS.length + UNRATED_ONET_SURVEY_OMISSIONS.length
    const excludedOutsidePanel = screenedCount - includedCount - excludedUnrated

    ctx.prisma.recordIdentified(identifiedCount)
    ctx.prisma.recordScreened(screenedCount)
    ctx.prisma.recordExcluded('unrated_onet_all_other_or_omitted', excludedUnrated)
    ctx.prisma.recordExcluded('outside_curated_nine_sector_panel', excludedOutsidePanel)
    ctx.prisma.recordIncluded(includedCount)

    return {
      tables: {
        occupation_exposure: occupationExposureRows,
        sources
      },
      databasesQueried: ['onet-database', 'bls-oews', 'eloundou-science-2024', 'felten-aioe-2021'],
      searchQueryExact: `onet:${ONET_VERSION} x bls-oews:${OEWS_PERIOD} x eloundou-2024 x felten-2021 (64 curated US SOCs, 9 sectors)`
    }
  }
}
