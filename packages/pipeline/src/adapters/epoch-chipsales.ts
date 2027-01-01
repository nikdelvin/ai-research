import type { GlobalComputeSupply, PrimarySource } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { extractZipEntries } from '../zip.ts'

export const EPOCH_CHIPSALES_ZIP_URL = 'https://epoch.ai/data/ai_chip_sales.zip'

type CsvRow = Readonly<Record<string, string>>

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIMESTAMP_NOTE_RE = /Estimates generated on:\s*[0-9-]+\s+[0-9:]+/gi

const round2 = (v: number): number => Math.round(v * 100) / 100
const round6 = (v: number): number => Math.round(v * 1_000_000) / 1_000_000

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

export const parsePositiveOrNull = (raw: string | undefined): number | null => {
  const cleaned = normalizeText(raw).replace(/,/g, '')
  if (cleaned.length === 0) return null
  const n = Number(cleaned)
  return Number.isFinite(n) && n > 0 ? n : null
}

export const parseNonNegativeIntOrNull = (raw: string | undefined): number | null => {
  const cleaned = normalizeText(raw).replace(/,/g, '')
  if (cleaned.length === 0) return null
  const n = Number(cleaned)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null
}

export const dateToPeriodQuarter = (isoDate: string): string => {
  const clean = normalizeText(isoDate)
  if (!ISO_DATE_RE.test(clean)) {
    throw new Error(`Invalid Epoch chip sales quarter end date "${isoDate}"`)
  }
  const year = clean.slice(0, 4)
  const monthDay = clean.slice(5)
  if (monthDay === '03-31') return `${year}-Q1`
  if (monthDay === '06-30') return `${year}-Q2`
  if (monthDay === '09-30') return `${year}-Q3`
  if (monthDay === '12-31') return `${year}-Q4`
  throw new Error(`Non-quarter Epoch chip sales end date "${isoDate}"`)
}

/**
 * Unifies cross-CSV chip naming divergence:
 * - AMD drops "Instinct " in timelines_by_chip.csv ("MI300X" vs "Instinct MI300X").
 * - Nvidia Q4 2026 flips H100/H200 linked chip from "H100" to "H200".
 * - Nvidia Rubin pairs Chip type "Rubin" with linked "R200".
 */
export const normalizeChipGeneration = (chipType: string, chipTypeLinked: string): string => {
  const t = normalizeText(chipType)
  const l = normalizeText(chipTypeLinked)
  if (t === 'H100/H200' || l === 'H100' || l === 'H200') return 'H100/H200'
  if (t === 'Rubin' || l === 'R200') return 'Rubin (R200)'
  return l.length > 0 ? l : t
}

export const buildChipSupplyRecordId = (vendorOrgId: string, chipGeneration: string, periodQuarter: string): string =>
  sanitizeSlug(`cs-epoch-${vendorOrgId}-${chipGeneration}-${periodQuarter.toLowerCase()}`, 96)

export const cleanEpochNotes = (
  rawNotes: readonly (string | undefined)[],
  sourceLink: string | undefined,
  isIncomplete: boolean,
  usedUnofficialTdp: boolean
): string | null => {
  const parts: string[] = []
  const seen = new Set<string>()
  const addPart = (raw: string): void => {
    const cleaned = normalizeText(raw)
      .replace(/^[;\s]+|[;\s]+$/g, '')
      .replace(/\s*;\s*;+/g, ';')
      .trim()
    if (cleaned.length === 0 || cleaned.toLowerCase() === 'see methodology') return
    const key = cleaned.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    parts.push(cleaned)
  }

  for (const note of rawNotes) {
    const stripped = normalizeText(note).replace(TIMESTAMP_NOTE_RE, '').trim()
    if (stripped.length > 0) addPart(stripped)
  }

  const linkClean = normalizeText(sourceLink)
  if (/^https?:\/\//i.test(linkClean) && !parts.some((p) => p.includes(linkClean))) {
    addPart(`Source: ${linkClean}`)
  }

  if (usedUnofficialTdp) {
    addPart('Unofficial estimated TDP used (official TDP undisclosed).')
  }
  if (isIncomplete && !parts.some((p) => /incomplete/i.test(p))) {
    addPart('Incomplete quarter.')
  }

  if (parts.length === 0) return null
  const joined = parts.join(' | ')
  return joined.length > 500 ? `${joined.slice(0, 497).trimEnd()}...` : joined
}

interface PanelDraft {
  readonly key: string
  readonly vendorRaw: string
  readonly vendorOrgId: string
  readonly chipGeneration: string
  readonly chipTypeLinked: string | null
  readonly periodQuarter: string
  readonly isChinaMarket: boolean
  readonly isIncompleteQuarter: boolean
  readonly flowRow: CsvRow | undefined
  readonly cumRow: CsvRow | undefined
  readonly shippedUnitsEst: number
  readonly shippedUnitsP05: number | null
  readonly shippedUnitsP95: number | null
  readonly cumulativeUnitsEst: number
  readonly quarterlyH100EqMillions: number
  readonly cumulativeH100EqMillions: number | null
  readonly cumulativeH100EqP05Millions: number | null
  readonly cumulativeH100EqP95Millions: number | null
  readonly quarterlyPowerGw: number | null
  readonly estimatedPowerGw: number | null
  readonly chipTdpWatts: number | null
  readonly unitH100e: number | null
  readonly rawUnitCostUsd: number | null
  readonly rawCostEstimateUsd: number | null
  readonly notes: string | null
}

export interface EpochChipsalesUrls {
  readonly zipUrl?: string
}

export const createEpochChipsalesAdapter = (urls: EpochChipsalesUrls = {}): SyncAdapter => {
  const zipUrl = urls.zipUrl ?? EPOCH_CHIPSALES_ZIP_URL

  return {
    id: 'epoch-chipsales',
    providerId: 'epoch-chipsales',
    description:
      'Epoch AI Chip Sales (CC BY 4.0): quarterly accelerator shipments, cumulative H100e stock, TDP power, and priced hardware CapEx',
    ring: '2',
    paperId: 'paper_3',
    run: async (ctx: SyncContext) => {
      const zipRes = await ctx.http.fetch({
        providerId: 'epoch-chipsales',
        url: zipUrl,
        slug: 'ai-chip-sales',
        extension: 'zip',
        signal: ctx.signal
      })

      const entries = extractZipEntries(zipRes.bytes)
      const readCsv = (fileName: string): readonly CsvRow[] => {
        const bytes = entries.get(fileName)
        if (!bytes) {
          throw new Error(`Epoch ai_chip_sales.zip missing expected entry "${fileName}"`)
        }
        return parseCsvObjects(Buffer.from(bytes).toString('utf-8'))
      }

      const chipTypesRows = readCsv('chip_types.csv')
      const flowRows = readCsv('timelines_by_chip.csv')
      const cumRows = readCsv('cumulative_timelines.csv')

      const capturedDate = zipRes.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-epoch-ai-chip-sales-${capturedDate}`, 100)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Epoch AI — AI Chip Sales Snapshot (${capturedDate})`,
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

      const chipTypesByName = new Map<string, CsvRow>()
      for (const row of chipTypesRows) {
        const name = normalizeText(row.Name)
        if (name.length > 0) chipTypesByName.set(name, row)
      }

      const buildKey = (row: CsvRow): { key: string; vendorRaw: string; chipGen: string; periodQuarter: string } => {
        const vendorRaw = normalizeText(row['Chip manufacturer'])
        const chipGen = normalizeChipGeneration(row['Chip type'] ?? '', row['Chip type (linked)'] ?? '')
        const periodQuarter = dateToPeriodQuarter(row['End date'] ?? '')
        if (vendorRaw.length === 0 || chipGen.length === 0) {
          throw new Error(`Epoch chip sales row missing vendor or chip name: "${row.Name ?? ''}"`)
        }
        return { key: `${vendorRaw}|${chipGen}|${periodQuarter}`, vendorRaw, chipGen, periodQuarter }
      }

      const flowMap = new Map<string, { row: CsvRow; vendorRaw: string; chipGen: string; periodQuarter: string }>()
      for (const row of flowRows) {
        const parsed = buildKey(row)
        if (flowMap.has(parsed.key)) {
          throw new Error(`Duplicate key in timelines_by_chip.csv: "${parsed.key}"`)
        }
        flowMap.set(parsed.key, { row, ...parsed })
      }

      const cumMap = new Map<string, { row: CsvRow; vendorRaw: string; chipGen: string; periodQuarter: string }>()
      for (const row of cumRows) {
        const parsed = buildKey(row)
        if (cumMap.has(parsed.key)) {
          throw new Error(`Duplicate key in cumulative_timelines.csv: "${parsed.key}"`)
        }
        cumMap.set(parsed.key, { row, ...parsed })
      }

      const allKeys = Array.from(new Set([...flowMap.keys(), ...cumMap.keys()])).sort()
      const draftsByLine = new Map<string, PanelDraft[]>()
      let synthesizedInitialRows = 0

      for (const key of allKeys) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)

        const fEntry = flowMap.get(key)
        const cEntry = cumMap.get(key)
        const meta = fEntry ?? cEntry
        if (!meta) continue

        if (fEntry && !cEntry) {
          synthesizedInitialRows += 1
        }

        const flowRow = fEntry?.row
        const cumRow = cEntry?.row

        const aliasHit = ctx.aliases.resolve('org', 'epoch-chipsales', meta.vendorRaw)
        if (!aliasHit.resolved) {
          throw new Error(`Unresolved Epoch chip sales vendor org alias "${meta.vendorRaw}"`)
        }
        const vendorOrgId = aliasHit.canonicalId

        const flowLinked = normalizeText(flowRow?.['Chip type (linked)'])
        const cumLinked = normalizeText(cumRow?.['Chip type (linked)'])
        const chipTypeLinked = flowLinked.length > 0 ? flowLinked : cumLinked.length > 0 ? cumLinked : null
        const chipSpec = chipTypeLinked !== null ? chipTypesByName.get(chipTypeLinked) : undefined

        const isChinaMarket = normalizeText(chipSpec?.['Primarily for Chinese market']).toLowerCase() === 'true'
        const isIncompleteQuarter =
          normalizeText(flowRow?.Incomplete).toLowerCase() === 'true' ||
          normalizeText(cumRow?.Incomplete).toLowerCase() === 'true'

        const rawFlowUnits = flowRow ? (parseNonNegativeIntOrNull(flowRow['Number of Units']) ?? 0) : 0
        const hasActiveFlow = flowRow !== undefined && rawFlowUnits > 0

        const shippedUnitsEst = hasActiveFlow ? rawFlowUnits : 0
        const shippedUnitsP05 = hasActiveFlow
          ? parseNonNegativeIntOrNull(flowRow['Number of Units (5th percentile)'])
          : 0
        const shippedUnitsP95 = hasActiveFlow
          ? parseNonNegativeIntOrNull(flowRow['Number of Units (95th percentile)'])
          : 0

        const flowH100e = hasActiveFlow ? parsePositiveOrNull(flowRow['Compute estimate in H100e (median)']) : null
        const quarterlyH100EqMillions = hasActiveFlow ? (flowH100e !== null ? round6(flowH100e / 1_000_000) : 0) : 0

        const cumulativeUnitsEst = cumRow
          ? (parseNonNegativeIntOrNull(cumRow['Number of units (median)']) ?? shippedUnitsEst)
          : shippedUnitsEst

        const cumH100e = cumRow ? parsePositiveOrNull(cumRow['H100e compute power (median)']) : flowH100e
        const cumH100eP05 = cumRow
          ? parsePositiveOrNull(cumRow['H100e compute power (5th percentile)'])
          : parsePositiveOrNull(flowRow?.['H100e (5th percentile)'])
        const cumH100eP95 = cumRow
          ? parsePositiveOrNull(cumRow['H100e compute power (95th percentile)'])
          : parsePositiveOrNull(flowRow?.['H100e (95th percentile)'])

        const cumulativeH100EqMillions = cumH100e !== null ? round6(cumH100e / 1_000_000) : null
        const cumulativeH100EqP05Millions = cumH100eP05 !== null ? round6(cumH100eP05 / 1_000_000) : null
        const cumulativeH100EqP95Millions = cumH100eP95 !== null ? round6(cumH100eP95 / 1_000_000) : null

        const unitH100eRaw =
          cumulativeUnitsEst > 0 && cumH100e !== null
            ? cumH100e / cumulativeUnitsEst
            : (parsePositiveOrNull(cumRow?.['Chip H100e']) ?? parsePositiveOrNull(chipSpec?.H100e))
        const unitH100e = unitH100eRaw !== null ? round6(unitH100eRaw) : null

        const officialTdp =
          parsePositiveOrNull(flowRow?.['Chip TDP (W)']) ??
          parsePositiveOrNull(cumRow?.['Chip TDP (W)']) ??
          parsePositiveOrNull(chipSpec?.['TDP (W) (from ML Hardware (linked))'])
        const unofficialTdp =
          parsePositiveOrNull(cumRow?.['Unofficial estimated TDP (W)']) ??
          parsePositiveOrNull(chipSpec?.['Unofficial estimated TDP (W)'])
        const usedUnofficialTdp = officialTdp === null && unofficialTdp !== null
        const chipTdpWattsRaw = officialTdp ?? unofficialTdp
        const chipTdpWatts = chipTdpWattsRaw !== null ? round2(chipTdpWattsRaw) : null

        let quarterlyPowerGw: number | null = null
        let estimatedPowerGw: number | null = null
        if (chipTdpWatts !== null) {
          const flowWatts = hasActiveFlow ? parsePositiveOrNull(flowRow['Total TDP (W)']) : null
          const cumWatts = cumRow ? parsePositiveOrNull(cumRow['Total TDP (W) (median)']) : flowWatts
          quarterlyPowerGw = hasActiveFlow ? (flowWatts !== null ? round6(flowWatts / 1_000_000_000) : null) : 0
          estimatedPowerGw = cumWatts !== null ? round6(cumWatts / 1_000_000_000) : null
        }

        const rawUnitCostUsd = hasActiveFlow ? parsePositiveOrNull(flowRow['Chip Cost (USD)']) : null
        const rawCostEstimateUsd = hasActiveFlow ? parsePositiveOrNull(flowRow['Cost Estimate (USD)']) : null

        const notes = cleanEpochNotes(
          [flowRow?.Notes, cumRow?.Notes],
          flowRow?.['Source / Link'],
          isIncompleteQuarter,
          usedUnofficialTdp
        )

        const draft: PanelDraft = {
          key,
          vendorRaw: meta.vendorRaw,
          vendorOrgId,
          chipGeneration: meta.chipGen,
          chipTypeLinked,
          periodQuarter: meta.periodQuarter,
          isChinaMarket,
          isIncompleteQuarter,
          flowRow,
          cumRow,
          shippedUnitsEst,
          shippedUnitsP05,
          shippedUnitsP95,
          cumulativeUnitsEst,
          quarterlyH100EqMillions,
          cumulativeH100EqMillions,
          cumulativeH100EqP05Millions,
          cumulativeH100EqP95Millions,
          quarterlyPowerGw,
          estimatedPowerGw,
          chipTdpWatts,
          unitH100e,
          rawUnitCostUsd,
          rawCostEstimateUsd,
          notes
        }

        const lineKey = `${vendorOrgId}|${meta.chipGen}`
        const bucket = draftsByLine.get(lineKey)
        if (bucket) bucket.push(draft)
        else draftsByLine.set(lineKey, [draft])
      }

      const records: GlobalComputeSupply[] = []
      for (const lineDrafts of draftsByLine.values()) {
        lineDrafts.sort((a, b) => a.periodQuarter.localeCompare(b.periodQuarter))
        const lineHasPricing = lineDrafts.some((d) => d.rawUnitCostUsd !== null && d.rawCostEstimateUsd !== null)
        let runningCapexUsd = 0
        let lastKnownUnitCost: number | null = null

        for (const d of lineDrafts) {
          let chipCostUsd: number | null = null
          let impliedHardwareCapexUsdB: number | null = null
          let cumulativeHardwareCapexUsdB: number | null = null

          if (d.shippedUnitsEst > 0) {
            if (d.rawUnitCostUsd !== null && d.rawCostEstimateUsd !== null) {
              chipCostUsd = round2(d.rawUnitCostUsd)
              lastKnownUnitCost = chipCostUsd
              impliedHardwareCapexUsdB = round6(d.rawCostEstimateUsd / 1_000_000_000)
              runningCapexUsd += d.rawCostEstimateUsd
              cumulativeHardwareCapexUsdB = round6(runningCapexUsd / 1_000_000_000)
            }
          } else if (lineHasPricing && lastKnownUnitCost !== null) {
            chipCostUsd = lastKnownUnitCost
            impliedHardwareCapexUsdB = 0
            cumulativeHardwareCapexUsdB = round6(runningCapexUsd / 1_000_000_000)
          }

          records.push({
            record_id: buildChipSupplyRecordId(d.vendorOrgId, d.chipGeneration, d.periodQuarter),
            period_quarter: d.periodQuarter,
            vendor_org_id: d.vendorOrgId,
            chip_generation: d.chipGeneration,
            chip_type_linked: d.chipTypeLinked,
            is_china_market: d.isChinaMarket,
            is_incomplete_quarter: d.isIncompleteQuarter,
            shipped_units_est: d.shippedUnitsEst,
            shipped_units_p05: d.shippedUnitsP05,
            shipped_units_p95: d.shippedUnitsP95,
            cumulative_units_est: d.cumulativeUnitsEst,
            quarterly_h100_eq_millions: d.quarterlyH100EqMillions,
            cumulative_h100_eq_millions: d.cumulativeH100EqMillions,
            cumulative_h100_eq_p05_millions: d.cumulativeH100EqP05Millions,
            cumulative_h100_eq_p95_millions: d.cumulativeH100EqP95Millions,
            quarterly_power_gw: d.quarterlyPowerGw,
            estimated_power_gw: d.estimatedPowerGw,
            chip_tdp_watts: d.chipTdpWatts,
            unit_h100e: d.unitH100e,
            chip_cost_usd: chipCostUsd,
            implied_hardware_capex_usd_b: impliedHardwareCapexUsdB,
            cumulative_hardware_capex_usd_b: cumulativeHardwareCapexUsdB,
            foundry_bottleneck_notes: d.notes,
            snapshot_date: capturedDate,
            source_id: sourceId
          })
          ctx.prisma.recordIncluded(1)
        }
      }

      records.sort(
        (a, b) =>
          a.period_quarter.localeCompare(b.period_quarter) ||
          a.vendor_org_id.localeCompare(b.vendor_org_id) ||
          a.chip_generation.localeCompare(b.chip_generation)
      )

      return {
        databasesQueried: ['epoch-chipsales'],
        searchQueryExact: `GET ${zipUrl} | chip_types=${chipTypesRows.length}, timelines_by_chip=${flowRows.length}, cumulative_timelines=${cumRows.length}, synthesized_initial=${synthesizedInitialRows}, excluded=cumulative_timelines_by_designer.csv(stale)`,
        tables: {
          sources,
          chip_supply: records
        }
      }
    }
  }
}

export const epochChipsalesAdapter: SyncAdapter = createEpochChipsalesAdapter()
