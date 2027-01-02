import { HudChart } from '@components/HudChart'
import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY, HUD_PALETTE } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  buildMonetizationFlowLinks,
  buildOwnershipRatchetFlowLinks,
  CURRENT_TIER_ORDER,
  computeAiVsWebMobileComparison,
  computeCohortCompetingRisks,
  computeCohortLeftTruncationAndManski,
  computeEndOfLifeTierSurvival,
  computeExogenousOwnershipSurvival,
  computeLaunchEpochSurvival,
  computePerpetualImmortalTimeSuite,
  computeSegmentSurvival,
  computeSupplyEraDeltas,
  EPOCH_ORDER,
  INIT_REGIME_ORDER,
  type KaplanMeierResult,
  LAYER_LABELS,
  LIFECYCLE_ORDER,
  REGIME_LABELS,
  resolveDefaultSupplyMetric,
  SEGMENT_LABELS,
  SEGMENT_ORDER,
  SUPPLY_LAYER_ORDER,
  TIER_LABELS,
  unpackCohort,
  unpackRevocationEvents,
  unpackSupplySeries,
  unpackSupplySeriesList
} from './software-history-engine'
import {
  dispatchSoftwareSectionChange,
  dispatchSoftwareSupplySelect,
  MON_HERO_MODES,
  type MonHeroMode,
  OWN_HERO_MODES,
  type OwnHeroMode,
  readBoolParam,
  readFreeTextParam,
  readUrlParam,
  SOFTWARE_SECTIONS,
  SOFTWARE_SUPPLY_EVENT,
  type SoftwareSection,
  SUP_HERO_MODES,
  SURV_HERO_MODES,
  type SupHeroMode,
  type SupplySelectDetail,
  type SurvHeroMode,
  writeUrlParam
} from './url-state'

interface SoftwareHistoryHeroDeckProps {
  readonly data: SoftwareHistoryPayload
}

const SECTION_TABS: readonly { readonly id: SoftwareSection; readonly label: string }[] = [
  { id: 'supply', label: 'Supply (1,204)' },
  { id: 'survival', label: 'Survival (296)' },
  { id: 'monetization', label: 'Monetization Flow' },
  { id: 'ownership', label: 'Ownership (31)' }
]

const SUP_LABELS: Readonly<Record<SupHeroMode, string>> = {
  timeline: 'Single-Metric Timeline',
  deltas: 'Era Deltas (21/22→25/26)',
  layers: '4-Layer Inventory',
  truncation: 'Truncation Regimes'
}

const SURV_LABELS: Readonly<Record<SurvHeroMode, string>> = {
  segment: 'By Segment (4)',
  epoch: 'By Launch Epoch (4)',
  ownership: 't=0 Ownership Flip',
  competing: 'Competing Risks (AJ)'
}

const MON_LABELS: Readonly<Record<MonHeroMode, string>> = {
  sankey: 'Monetization Sankey',
  mantel: 'Mantel-Byar Collapse',
  switchage: 'Switch Age Dist.',
  segments: 'Lifecycle by Segment'
}

const OWN_LABELS: Readonly<Record<OwnHeroMode, string>> = {
  ratchet: '3×3 Ratchet Sankey',
  epochshare: 'Cloud Share Ramp',
  policy: 'Decade Policy Overlay',
  asymmetry: 'Cloud Games vs OSS'
}

const RISK_COLORS: Readonly<Record<string, string>> = {
  standard_observed: '#22d3ee',
  pre1990_left_truncated: '#94a3b8',
  drm_saas_opacity_band: '#fb7185',
  platform_purge_regime: '#fbbf24',
  registry_spam_or_takedown_wedge: '#a78bfa',
  ai_era_catalog_divergence: '#34d399',
  curatorial_right_truncated: '#94a3b8',
  snapshot_no_flow: '#64748b'
}

const LIFECYCLE_COLORS: Readonly<Record<string, string>> = {
  active: '#34d399',
  acquired: '#22d3ee',
  zombie: '#fbbf24',
  sunset: '#fb7185',
  failed_bankrupt: '#a78bfa'
}

const kmStepPoints = (km: KaplanMeierResult): [number, number][] => {
  const pts: [number, number][] = [[0, 1]]
  for (const pt of km.curve) {
    pts.push([pt.time, Number(pt.survival.toFixed(4))])
  }
  const lastSurvival = pts[pts.length - 1]?.[1] ?? 1
  if (km.maxObservedT > (pts[pts.length - 1]?.[0] ?? 0)) {
    pts.push([km.maxObservedT, lastSurvival])
  }
  return pts
}

export const SoftwareHistoryHeroDeck = ({ data }: SoftwareHistoryHeroDeckProps) => {
  const supplyRows = useMemo(() => unpackSupplySeries(data.supplySeries, data.dicts), [data])
  const seriesList = useMemo(() => unpackSupplySeriesList(data.supplySeries, data.dicts), [data])
  const cohortRows = useMemo(() => unpackCohort(data.cohort, data.dicts), [data])
  const revEvents = useMemo(() => unpackRevocationEvents(data.revocations, data.dicts), [data])

  const defaultMetric = useMemo(() => resolveDefaultSupplyMetric(seriesList), [seriesList])

  const [section, setSection] = useState<SoftwareSection>('supply')
  const [supHero, setSupHero] = useState<SupHeroMode>('timeline')
  const [survHero, setSurvHero] = useState<SurvHeroMode>('segment')
  const [monHero, setMonHero] = useState<MonHeroMode>('sankey')
  const [ownHero, setOwnHero] = useState<OwnHeroMode>('ratchet')
  const [selectedMetric, setSelectedMetric] = useState<string>(defaultMetric)
  const [eolBias, setEolBias] = useState<boolean>(false)
  const [showManski, setShowManski] = useState<boolean>(false)

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', SOFTWARE_SECTIONS, 'supply'))
      setSupHero(readUrlParam(params, 'supHero', SUP_HERO_MODES, 'timeline'))
      setSurvHero(readUrlParam(params, 'survHero', SURV_HERO_MODES, 'segment'))
      setMonHero(readUrlParam(params, 'monHero', MON_HERO_MODES, 'sankey'))
      setOwnHero(readUrlParam(params, 'ownHero', OWN_HERO_MODES, 'ratchet'))
      const m = readFreeTextParam(params, 'metric', defaultMetric)
      if (m && seriesList.some((s) => s.metric_name === m)) setSelectedMetric(m)
      setEolBias(readBoolParam(params, 'eolBias', false))
      setShowManski(readBoolParam(params, 'manski', false))
    }
    const onSupplySelect = (event: Event): void => {
      const detail = (event as CustomEvent<SupplySelectDetail>).detail
      if (detail?.metric && seriesList.some((s) => s.metric_name === detail.metric)) {
        setSelectedMetric(detail.metric)
        setSupHero('timeline')
        writeUrlParam('supHero', 'timeline', 'timeline')
      }
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(SOFTWARE_SUPPLY_EVENT, onSupplySelect)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(SOFTWARE_SUPPLY_EVENT, onSupplySelect)
    }
  }, [defaultMetric, seriesList])

  const segKm = useMemo(() => computeSegmentSurvival(cohortRows), [cohortRows])
  const epochKm = useMemo(() => computeLaunchEpochSurvival(cohortRows), [cohortRows])
  const exoOwnKm = useMemo(() => computeExogenousOwnershipSurvival(cohortRows), [cohortRows])
  const eolOwnKm = useMemo(() => computeEndOfLifeTierSurvival(cohortRows), [cohortRows])
  const aiComp = useMemo(() => computeAiVsWebMobileComparison(cohortRows), [cohortRows])
  const compRisks = useMemo(() => computeCohortCompetingRisks(cohortRows), [cohortRows])
  const immortal = useMemo(() => computePerpetualImmortalTimeSuite(cohortRows), [cohortRows])
  const truncManski = useMemo(() => computeCohortLeftTruncationAndManski(cohortRows), [cohortRows])
  const eraDeltas = useMemo(() => computeSupplyEraDeltas(supplyRows), [supplyRows])
  const monSankey = useMemo(() => buildMonetizationFlowLinks(cohortRows), [cohortRows])
  const ownSankey = useMemo(() => buildOwnershipRatchetFlowLinks(cohortRows), [cohortRows])

  const handleSection = (next: SoftwareSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'supply')
    dispatchSoftwareSectionChange(next)
  }

  const handleMetricChange = (metricName: string): void => {
    setSelectedMetric(metricName)
    writeUrlParam('metric', metricName, defaultMetric)
    const found = seriesList.find((s) => s.metric_name === metricName)
    dispatchSoftwareSupplySelect({
      metric: metricName,
      layer: found?.supply_layer,
      registry: found?.registry_source
    })
  }

  const chartConfig = useMemo((): {
    title: string
    subtitle: string
    sourceBadge: string
    option: EChartsOption
    csvRows: Record<string, CsvPrimitive>[]
    csvFilename: string
  } => {
    if (section === 'supply') {
      if (supHero === 'timeline') {
        const meta = seriesList.find((s) => s.metric_name === selectedMetric) ?? seriesList[0]
        const pts = supplyRows
          .filter(
            (r) =>
              r.metric_name === meta?.metric_name &&
              r.registry_source === meta?.registry_source &&
              r.supply_layer === meta?.supply_layer
          )
          .sort((a, b) => a.period.localeCompare(b.period))
        const isSnapshot = pts.length <= 1
        const useBar = meta?.series_kind === 'annual_flow' || isSnapshot
        const spanLabel =
          pts.length > 1
            ? `${meta?.minPeriod ?? ''}–${meta?.maxPeriod ?? ''}, ${pts.length} pts`
            : `single-period snapshot (${meta?.minPeriod ?? ''})`
        return {
          title: `${meta?.registry_source ?? 'supply'} · ${meta?.metric_name ?? ''}`,
          subtitle: `Isolated ${meta?.series_kind ?? ''} (${spanLabel}) in ${LAYER_LABELS[meta?.supply_layer ?? ''] ?? ''} (never pooled across layers).`,
          sourceBadge: 'v_software_supply_series',
          csvFilename: `lens12-supply-${meta?.metric_name ?? 'series'}.csv`,
          csvRows: pts.map((p) => ({
            period: p.period,
            value: p.value,
            unit: p.unit,
            yoy_pct_change: p.yoy_pct_change,
            truncation_risk_class: p.truncation_risk_class,
            source_id: p.source_id
          })),
          option: {
            tooltip: {
              trigger: 'axis',
              formatter: (params: unknown) => {
                const arr = Array.isArray(params) ? params : [params]
                const first = arr[0] as { dataIndex?: number } | undefined
                const pt = pts[first?.dataIndex ?? -1]
                if (!pt) return ''
                const yoy =
                  pt.yoy_pct_change !== null ? ` (${pt.yoy_pct_change > 0 ? '+' : ''}${pt.yoy_pct_change}%)` : ''
                return `${pt.period}<br/>${pt.value.toLocaleString('en-US')} ${pt.unit}${yoy}<br/>Risk: ${pt.truncation_risk_class}<br/>Source: ${pt.source_id}`
              }
            },
            grid: { left: 56, right: 24, top: 36, bottom: 48 },
            xAxis: { type: 'category', data: pts.map((p) => p.period) },
            yAxis: { type: 'value', name: meta?.unit ?? '', nameTextStyle: { fontSize: 10, color: '#a1a1aa' } },
            series: [
              {
                name: meta?.metric_name ?? 'value',
                type: useBar ? 'bar' : 'line',
                barMaxWidth: isSnapshot ? 72 : undefined,
                data: pts.map((p) => ({
                  value: p.value,
                  itemStyle: { color: RISK_COLORS[p.truncation_risk_class] ?? '#22d3ee' }
                })),
                lineStyle: { color: '#22d3ee', width: 2 },
                itemStyle: { color: '#22d3ee' },
                areaStyle: useBar ? undefined : { color: 'rgba(34,211,238,0.12)' },
                symbolSize: 6
              }
            ]
          }
        }
      }

      if (supHero === 'deltas') {
        const ranked = [...eraDeltas]
          .filter((d) => d.ratio !== null && Number.isFinite(d.ratio))
          .sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0))
          .slice(0, 18)
          .reverse()
        return {
          title: '2021/2022 → 2025/2026 Supply Era Multiples (Top 18)',
          subtitle: 'Ratio latest/baseline within each isolated series; amber bars mark negative controls.',
          sourceBadge: 'analyze:software-history',
          csvFilename: 'lens12-supply-era-deltas.csv',
          csvRows: eraDeltas.map((d) => ({
            supply_layer: d.supplyLayer,
            registry_source: d.registrySource,
            metric_name: d.metricName,
            baseline: `${d.baselinePeriod}:${d.baselineValue}`,
            latest: `${d.latestPeriod}:${d.latestValue}`,
            ratio: d.ratio,
            pct_change: d.pctChange,
            negative_control: d.isNegativeControl
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 215, right: 32, top: 24, bottom: 32 },
            xAxis: { type: 'value', name: 'Multiple (×)', nameTextStyle: { fontSize: 10, color: '#a1a1aa' } },
            yAxis: {
              type: 'category',
              data: ranked.map((d) => `${d.registrySource}: ${d.metricName.replace(/_/g, ' ').slice(0, 26)}`),
              axisLabel: { fontSize: 9 }
            },
            series: [
              {
                name: 'Multiple',
                type: 'bar',
                data: ranked.map((d) => ({
                  value: d.ratio,
                  itemStyle: {
                    color: d.isNegativeControl ? '#fbbf24' : (d.ratio ?? 0) < 1 ? '#fb7185' : '#22d3ee'
                  }
                })),
                markLine: {
                  symbol: 'none',
                  lineStyle: { color: '#a1a1aa', type: 'dashed' },
                  data: [{ xAxis: 1 }]
                }
              }
            ]
          }
        }
      }

      if (supHero === 'layers') {
        const layerStats = SUPPLY_LAYER_ORDER.map((layer) => {
          const rows = supplyRows.filter((r) => r.supply_layer === layer)
          const metrics = new Set(rows.map((r) => r.metric_name)).size
          return { layer, label: LAYER_LABELS[layer] ?? layer, rows: rows.length, metrics }
        })
        return {
          title: 'Multi-Registry Census by Disjoint Supply Layer',
          subtitle: '1,004 Ring 2C rows across 3 layers plus 200 Ring 2D P11.03 funnel rows.',
          sourceBadge: 'v_software_supply_series',
          csvFilename: 'lens12-supply-layers.csv',
          csvRows: layerStats.map((s) => ({ supply_layer: s.layer, rows: s.rows, distinct_metrics: s.metrics })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4 },
            grid: { left: 56, right: 56, top: 38, bottom: 52 },
            xAxis: { type: 'category', data: layerStats.map((s) => s.label), axisLabel: { interval: 0, fontSize: 9 } },
            yAxis: [
              { type: 'value', name: 'Rows' },
              { type: 'value', name: 'Metrics' }
            ],
            series: [
              { name: 'Rows', type: 'bar', data: layerStats.map((s) => s.rows), itemStyle: { color: '#22d3ee' } },
              {
                name: 'Distinct Metrics',
                type: 'bar',
                yAxisIndex: 1,
                data: layerStats.map((s) => s.metrics),
                itemStyle: { color: '#fbbf24' }
              }
            ]
          }
        }
      }

      // truncation
      const riskCounts = new Map<string, Record<string, number>>()
      const allRisks = new Set<string>()
      for (const r of supplyRows) {
        allRisks.add(r.truncation_risk_class)
        const bucket = riskCounts.get(r.supply_layer) ?? {}
        bucket[r.truncation_risk_class] = (bucket[r.truncation_risk_class] ?? 0) + 1
        riskCounts.set(r.supply_layer, bucket)
      }
      const riskList = [...allRisks].sort()
      return {
        title: 'Truncation & Opacity Risk Regimes Across 1,204 Rows',
        subtitle: 'Classifies bilateral truncation, DRM opacity, purges, and spam wedges per row.',
        sourceBadge: 'v_software_supply_series',
        csvFilename: 'lens12-truncation-regimes.csv',
        csvRows: riskList.map((risk) => {
          const row: Record<string, CsvPrimitive> = { risk_class: risk }
          for (const layer of SUPPLY_LAYER_ORDER) {
            row[layer] = riskCounts.get(layer)?.[risk] ?? 0
          }
          return row
        }),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 9 } },
          grid: { left: 56, right: 24, top: 48, bottom: 52 },
          xAxis: {
            type: 'category',
            data: SUPPLY_LAYER_ORDER.map((l) => LAYER_LABELS[l] ?? l),
            axisLabel: { interval: 0, fontSize: 9 }
          },
          yAxis: { type: 'value', name: 'Rows' },
          series: riskList.map((risk) => ({
            name: risk,
            type: 'bar',
            stack: 'risk',
            itemStyle: { color: RISK_COLORS[risk] ?? '#94a3b8' },
            data: SUPPLY_LAYER_ORDER.map((l) => riskCounts.get(l)?.[risk] ?? 0)
          }))
        }
      }
    }

    if (section === 'survival') {
      if (survHero === 'segment') {
        const manskiAll = truncManski.manskiZombieBounds.find((b) => b.stratum === 'all_cohort')
        const extraSeries =
          showManski && manskiAll
            ? [
                {
                  name: 'All-cohort Manski Worst (zombies dead)',
                  type: 'line' as const,
                  step: 'end' as const,
                  showSymbol: true,
                  symbolSize: 6,
                  lineStyle: { color: '#fbbf24', type: 'dashed' as const, width: 1.5 },
                  itemStyle: { color: '#fbbf24' },
                  data: manskiAll.horizons
                    .filter((h) => h.worstCaseSurvival !== null)
                    .map((h) => [h.horizon, h.worstCaseSurvival as number])
                }
              ]
            : []
        return {
          title: 'Kaplan-Meier Survival by Cohort Segment (n=296)',
          subtitle: 'Step-function KM terminating at each maxObservedT (endpoint: sunset | failed_bankrupt).',
          sourceBadge: 'v_software_survival_panel',
          csvFilename: 'lens12-km-segments.csv',
          csvRows: SEGMENT_ORDER.flatMap((seg) =>
            (segKm[seg]?.horizons ?? []).map((h) => ({
              segment: seg,
              horizon_yr: h.horizon,
              survival: h.survival,
              ci_low: h.ciLow,
              ci_high: h.ciHigh,
              at_risk: h.atRisk
            }))
          ),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 52, right: 24, top: 44, bottom: 42 },
            xAxis: { type: 'value', name: 'Years since launch', nameLocation: 'middle', nameGap: 26, min: 0, max: 70 },
            yAxis: { type: 'value', name: 'S(t)', min: 0, max: 1 },
            series: [
              ...SEGMENT_ORDER.map((seg, i) => ({
                name: `${SEGMENT_LABELS[seg] ?? seg} (n=${segKm[seg]?.n ?? 0})`,
                type: 'line' as const,
                step: 'end' as const,
                showSymbol: false,
                lineStyle: { width: 2.2, color: HUD_PALETTE[i % HUD_PALETTE.length] },
                itemStyle: { color: HUD_PALETTE[i % HUD_PALETTE.length] },
                data: segKm[seg] ? kmStepPoints(segKm[seg]) : []
              })),
              ...extraSeries
            ]
          }
        }
      }

      if (survHero === 'epoch') {
        return {
          title: 'KM Survival by Exogenous Launch Epoch (Never era_class)',
          subtitle: 'Strictly release_year stratified; 2022-2026 stops at maxT=4 yr (zero extrapolation).',
          sourceBadge: 'v_software_survival_panel',
          csvFilename: 'lens12-km-epochs.csv',
          csvRows: EPOCH_ORDER.flatMap((ep) =>
            (epochKm[ep]?.horizons ?? []).map((h) => ({
              launch_epoch: ep,
              horizon_yr: h.horizon,
              survival: h.survival,
              ci_low: h.ciLow,
              ci_high: h.ciHigh,
              at_risk: h.atRisk
            }))
          ),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 52, right: 24, top: 44, bottom: 42 },
            xAxis: { type: 'value', name: 'Years since launch', nameLocation: 'middle', nameGap: 26, min: 0, max: 70 },
            yAxis: { type: 'value', name: 'S(t)', min: 0, max: 1 },
            series: EPOCH_ORDER.map((ep, i) => ({
              name: `${ep} (n=${epochKm[ep]?.n ?? 0}, maxT=${epochKm[ep]?.maxObservedT ?? 0})`,
              type: 'line',
              step: 'end',
              showSymbol: false,
              lineStyle: { width: 2.2, color: HUD_PALETTE[i % HUD_PALETTE.length] },
              itemStyle: { color: HUD_PALETTE[i % HUD_PALETTE.length] },
              data: epochKm[ep] ? kmStepPoints(epochKm[ep]) : []
            }))
          }
        }
      }

      if (survHero === 'ownership') {
        const useBias = eolBias
        const keys = useBias ? CURRENT_TIER_ORDER : INIT_REGIME_ORDER
        const map = useBias ? eolOwnKm : exoOwnKm
        const labels = useBias ? TIER_LABELS : REGIME_LABELS
        return {
          title: useBias
            ? 'BIASED End-of-Life Tier KM (Survivor-Migration Artifact)'
            : 'Exogenous t=0 Ownership Regime KM (Causal Baseline)',
          subtitle: useBias
            ? 'Misleadingly ranks DRM above offline because 64/132 offline launches migrated rightward.'
            : 'True t=0 ranking: Offline/OSS (0.6733) > Bundled/DRM (0.5618) > Cloud/AI (0.4832).',
          sourceBadge: useBias ? 'survivor-migration artifact' : 'v_software_survival_panel',
          csvFilename: `lens12-km-ownership-${useBias ? 'eol-biased' : 'exogenous'}.csv`,
          csvRows: keys.flatMap((k) =>
            (map[k]?.horizons ?? []).map((h) => ({
              regime: k,
              stratification: useBias ? 'current_tier_biased' : 'initial_t0_exogenous',
              horizon_yr: h.horizon,
              survival: h.survival,
              at_risk: h.atRisk
            }))
          ),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 52, right: 24, top: 44, bottom: 42 },
            xAxis: { type: 'value', name: 'Years since launch', nameLocation: 'middle', nameGap: 26, min: 0, max: 70 },
            yAxis: { type: 'value', name: 'S(t)', min: 0, max: 1 },
            series: keys.map((k, i) => ({
              name: `${labels[k] ?? k} (n=${map[k]?.n ?? 0})`,
              type: 'line',
              step: 'end',
              showSymbol: false,
              lineStyle: {
                width: 2.4,
                type: useBias ? 'dashed' : 'solid',
                color: HUD_PALETTE[i % HUD_PALETTE.length]
              },
              itemStyle: { color: HUD_PALETTE[i % HUD_PALETTE.length] },
              data: map[k] ? kmStepPoints(map[k]) : []
            }))
          }
        }
      }

      // competing risks Aalen-Johansen at t=20
      const segLabels = SEGMENT_ORDER.map((s) => SEGMENT_LABELS[s] ?? s)
      const h20Rows = SEGMENT_ORDER.map((seg) => {
        const h = compRisks.bySegment[seg]?.horizons.find((pt) => pt.horizon === 20)
        return {
          segment: seg,
          sFree: h?.sFree ?? 0,
          cifDeath: h?.cifDeath ?? 0,
          cifAcquired: h?.cifAcquired ?? 0,
          identityGap: h?.identityGap ?? 0
        }
      })
      return {
        title: 'Aalen-Johansen Competing Risks at t = 20 yr (Exact Identity)',
        subtitle: 'S_free + CIF(death) + CIF(acquired) = 1.0000 (gap = 0 across segments).',
        sourceBadge: 'analyze:software-history',
        csvFilename: 'lens12-competing-risks-t20.csv',
        csvRows: h20Rows,
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4 },
          grid: { left: 52, right: 24, top: 42, bottom: 42 },
          xAxis: { type: 'category', data: segLabels },
          yAxis: { type: 'value', name: 'Probability', min: 0, max: 1 },
          series: [
            {
              name: 'Event-Free S(20)',
              type: 'bar',
              stack: 'aj',
              itemStyle: { color: '#34d399' },
              data: h20Rows.map((r) => r.sFree)
            },
            {
              name: 'CIF Terminal Death',
              type: 'bar',
              stack: 'aj',
              itemStyle: { color: '#fb7185' },
              data: h20Rows.map((r) => r.cifDeath)
            },
            {
              name: 'CIF Acquired (M&A)',
              type: 'bar',
              stack: 'aj',
              itemStyle: { color: '#22d3ee' },
              data: h20Rows.map((r) => r.cifAcquired)
            }
          ]
        }
      }
    }

    if (section === 'monetization') {
      if (monHero === 'sankey') {
        return {
          title: 'Initial → Current Monetization Transition Flow (n=296)',
          subtitle: 'Strictly bipartite graph; 38 broad / 26 narrow perpetual→recurring switchers.',
          sourceBadge: 'v_software_product_cohort',
          csvFilename: 'lens12-monetization-sankey.csv',
          csvRows: monSankey.links.map((l) => ({
            initial_model: l.fromKey,
            current_model: l.toKey,
            product_count: l.value
          })),
          option: {
            tooltip: { trigger: 'item', triggerOn: 'mousemove' },
            series: [
              {
                type: 'sankey',
                left: 16,
                right: 170,
                top: 20,
                bottom: 20,
                emphasis: { focus: 'adjacency' },
                lineStyle: { color: 'gradient', curveness: 0.45, opacity: 0.45 },
                label: { color: '#e4e4e7', fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
                nodeGap: 10,
                data: monSankey.nodes.map((n, i) => ({
                  name: n.name,
                  depth: n.depth,
                  itemStyle: { color: HUD_PALETTE[i % HUD_PALETTE.length] }
                })),
                links: monSankey.links.map((l) => ({
                  source: l.source,
                  target: l.target,
                  value: l.value
                }))
              }
            ]
          }
        }
      }

      if (monHero === 'mantel') {
        const mb98 = immortal.mantelByarDated98
        const mb100 = immortal.mantelByarMidpoint100
        return {
          title: 'Immortal-Time Collapse: Naive Fixed-Group vs. Mantel-Byar χ²',
          subtitle: 'Switchers survived median 24 yr before pivoting; time-varying risk sets erase 91%–99%.',
          sourceBadge: 'analyze:software-history',
          csvFilename: 'lens12-mantel-byar-collapse.csv',
          csvRows: [
            {
              cohort: 'n=98 dated',
              naive_chi2: mb98.naiveFixedGroupLogRank.chi2,
              mantel_byar_chi2: mb98.chi2,
              collapse_pct: mb98.chi2CollapsePct,
              p_value: mb98.pValue
            },
            {
              cohort: 'n=100 midpoint',
              naive_chi2: mb100.naiveFixedGroupLogRank.chi2,
              mantel_byar_chi2: mb100.chi2,
              collapse_pct: mb100.chi2CollapsePct,
              p_value: mb100.pValue
            }
          ],
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4 },
            grid: { left: 56, right: 24, top: 42, bottom: 42 },
            xAxis: { type: 'category', data: ['n=98 Dated Cohort', 'n=100 Midpoint Sens.'] },
            yAxis: { type: 'value', name: 'Log-rank / MB χ² (1 df)' },
            series: [
              {
                name: 'Naive Fixed-Group χ²',
                type: 'bar',
                itemStyle: { color: '#fb7185' },
                label: { show: true, position: 'top', color: '#fb7185', fontSize: 10 },
                data: [mb98.naiveFixedGroupLogRank.chi2, mb100.naiveFixedGroupLogRank.chi2]
              },
              {
                name: 'Mantel-Byar Adjusted χ²',
                type: 'bar',
                itemStyle: { color: '#34d399' },
                label: { show: true, position: 'top', color: '#34d399', fontSize: 10 },
                data: [mb98.chi2, mb100.chi2]
              }
            ]
          }
        }
      }

      if (monHero === 'switchage') {
        const bins = ['0-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-44']
        const counts = [0, 0, 0, 0, 0, 0, 0]
        for (const age of immortal.switchAges) {
          if (age < 10) counts[0] = (counts[0] ?? 0) + 1
          else if (age < 15) counts[1] = (counts[1] ?? 0) + 1
          else if (age < 20) counts[2] = (counts[2] ?? 0) + 1
          else if (age < 25) counts[3] = (counts[3] ?? 0) + 1
          else if (age < 30) counts[4] = (counts[4] ?? 0) + 1
          else if (age < 35) counts[5] = (counts[5] ?? 0) + 1
          else counts[6] = (counts[6] ?? 0) + 1
        }
        return {
          title: `Perpetual→Recurring Switch Age Distribution (n=${immortal.switchAges.length} dated)`,
          subtitle: `Min ${immortal.switchAgeMin} yr · Median ${immortal.switchAgeMedian} yr · Mean ${immortal.switchAgeMean} yr · Max ${immortal.switchAgeMax} yr.`,
          sourceBadge: 'v_software_survival_panel',
          csvFilename: 'lens12-switch-ages.csv',
          csvRows: bins.map((b, i) => ({ age_bin_yr: b, count: counts[i] ?? 0 })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 52, right: 24, top: 34, bottom: 42 },
            xAxis: { type: 'category', data: bins.map((b) => `${b} yr`) },
            yAxis: { type: 'value', name: 'Products' },
            series: [
              {
                name: 'Switchers',
                type: 'bar',
                data: counts,
                itemStyle: { color: '#fbbf24' },
                label: { show: true, position: 'top', color: '#e4e4e7', fontSize: 10 }
              }
            ]
          }
        }
      }

      // segments lifecycle stacked bar
      return {
        title: 'Cohort Lifecycle Status Breakdown by Segment (n=296)',
        subtitle: 'Balanced surviving & failed cohorts; 105 terminal deaths, 25 M&A, 32 zombies.',
        sourceBadge: 'v_software_product_cohort',
        csvFilename: 'lens12-lifecycle-by-segment.csv',
        csvRows: SEGMENT_ORDER.map((seg) => {
          const row: Record<string, CsvPrimitive> = { segment: seg }
          for (const lf of LIFECYCLE_ORDER) {
            row[lf] = cohortRows.filter((c) => c.segment === seg && c.lifecycle_status === lf).length
          }
          return row
        }),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4 },
          grid: { left: 52, right: 24, top: 42, bottom: 42 },
          xAxis: { type: 'category', data: SEGMENT_ORDER.map((s) => SEGMENT_LABELS[s] ?? s) },
          yAxis: { type: 'value', name: 'Products' },
          series: LIFECYCLE_ORDER.map((lf) => ({
            name: lf,
            type: 'bar',
            stack: 'life',
            itemStyle: { color: LIFECYCLE_COLORS[lf] ?? '#94a3b8' },
            data: SEGMENT_ORDER.map(
              (seg) => cohortRows.filter((c) => c.segment === seg && c.lifecycle_status === lf).length
            )
          }))
        }
      }
    }

    // ownership section
    if (ownHero === 'ratchet') {
      return {
        title: 'One-Way 3×3 Ownership-Revocability Ratchet (n=296)',
        subtitle: '64/132 (48.5%) offline launches eroded rightward vs 0/126 cloud→offline reversals.',
        sourceBadge: 'v_software_survival_panel',
        csvFilename: 'lens12-ownership-ratchet-3x3.csv',
        csvRows: ownSankey.links.map((l) => ({
          initial_t0_regime: l.fromKey,
          current_tier: l.toKey,
          count: l.value
        })),
        option: {
          tooltip: { trigger: 'item', triggerOn: 'mousemove' },
          series: [
            {
              type: 'sankey',
              left: 16,
              right: 170,
              top: 20,
              bottom: 20,
              emphasis: { focus: 'adjacency' },
              lineStyle: { color: 'gradient', curveness: 0.45, opacity: 0.5 },
              label: { color: '#e4e4e7', fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
              data: ownSankey.nodes.map((n, i) => ({
                name: n.name,
                depth: n.depth,
                itemStyle: { color: HUD_PALETTE[i % HUD_PALETTE.length] }
              })),
              links: ownSankey.links.map((l) => ({ source: l.source, target: l.target, value: l.value }))
            }
          ]
        }
      }
    }

    if (ownHero === 'epochshare') {
      const eps = data.analysis.ownershipRatchetTransitions.epochCloudRatchet
      return {
        title: 'Cloud-Revocable Share Across Exogenous Launch Epochs',
        subtitle: 'Monotonic +77.38 pp ramp (8.33% → 85.71%, 10.29×) across 78 years.',
        sourceBadge: 'analyze:software-history',
        csvFilename: 'lens12-epoch-cloud-share.csv',
        csvRows: eps.map((e) => ({
          launch_epoch: e.launchEpoch,
          n: e.n,
          cloud_revocable_pct: e.cloudRevocablePct,
          cloud_count: e.cloudRevocableCount,
          drm_count: e.drmTetheredCount,
          offline_count: e.offlinePerpetualCount
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4 },
          grid: { left: 52, right: 52, top: 42, bottom: 42 },
          xAxis: { type: 'category', data: eps.map((e) => `${e.launchEpoch} (n=${e.n})`) },
          yAxis: [
            { type: 'value', name: 'Products' },
            { type: 'value', name: 'Cloud %', min: 0, max: 100 }
          ],
          series: [
            {
              name: 'Cloud Revocable',
              type: 'bar',
              stack: 'cnt',
              itemStyle: { color: '#fb7185' },
              data: eps.map((e) => e.cloudRevocableCount)
            },
            {
              name: 'DRM Tethered',
              type: 'bar',
              stack: 'cnt',
              itemStyle: { color: '#fbbf24' },
              data: eps.map((e) => e.drmTetheredCount)
            },
            {
              name: 'Offline Perpetual',
              type: 'bar',
              stack: 'cnt',
              itemStyle: { color: '#34d399' },
              data: eps.map((e) => e.offlinePerpetualCount)
            },
            {
              name: 'Cloud Share %',
              type: 'line',
              yAxisIndex: 1,
              lineStyle: { color: '#22d3ee', width: 2.5 },
              itemStyle: { color: '#22d3ee' },
              symbolSize: 8,
              data: eps.map((e) => e.cloudRevocablePct)
            }
          ]
        }
      }
    }

    if (ownHero === 'policy') {
      const decs = data.analysis.policyRevocationOverlay.byDecade
      return {
        title: 'Digital-Ownership Revocation & Statutory Responses by Decade',
        subtitle: '31 SHA-verified milestones (1993–2026): 13 EULA/shutdown vs 18 statutory/judicial.',
        sourceBadge: 'v_digital_ownership_revocation_events',
        csvFilename: 'lens12-policy-by-decade.csv',
        csvRows: revEvents.map((e) => ({
          event_id: e.event_id,
          date: e.date,
          country_iso2: e.country_iso2,
          event_regime: e.event_regime,
          legal_posture: e.legal_posture,
          docket: e.docket_or_statute_id
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4 },
          grid: { left: 52, right: 24, top: 42, bottom: 42 },
          xAxis: { type: 'category', data: decs.map((d) => `${d.decade}s`) },
          yAxis: { type: 'value', name: 'Events' },
          series: [
            {
              name: 'EULA Lockout / Shutdown (13)',
              type: 'bar',
              itemStyle: { color: '#fb7185' },
              data: decs.map((d) => d.eulaLockouts)
            },
            {
              name: 'Statutory / Judicial (18)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: decs.map((d) => d.statutoryResponses)
            }
          ]
        }
      }
    }

    // asymmetry
    const asym = data.analysis.ownershipRatchetTransitions.userUtilityVsVendorEntity
    return {
      title: 'User-Utility Survival: Terminal Cloud Games vs. Terminal OSS',
      subtitle: '0/10 natively playable cloud games vs 10/11 continued OSS lineages (caveat: landmark OSS).',
      sourceBadge: 'analyze:software-history',
      csvFilename: 'lens12-user-utility-asymmetry.csv',
      csvRows: [
        {
          category: 'Terminal cloud_revocable games',
          total: asym.terminalCloudGamesCount,
          preserved_count: 0,
          pct_preserved: 0
        },
        {
          category: 'Terminal oss_local_first lineages',
          total: asym.terminalOssCount,
          preserved_count: asym.terminalOssWithForkOrSuccessorCount,
          pct_preserved: Number(((asym.terminalOssWithForkOrSuccessorCount / asym.terminalOssCount) * 100).toFixed(2))
        }
      ],
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 4 },
        grid: { left: 52, right: 24, top: 42, bottom: 42 },
        xAxis: { type: 'category', data: ['Terminal Cloud Games (n=10)', 'Terminal OSS Lineages (n=11)'] },
        yAxis: { type: 'value', name: 'Products' },
        series: [
          {
            name: 'Natively Usable / Continued via Fork',
            type: 'bar',
            stack: 'u',
            itemStyle: { color: '#34d399' },
            data: [0, asym.terminalOssWithForkOrSuccessorCount]
          },
          {
            name: 'Lost / Liquidated Post-Shutdown',
            type: 'bar',
            stack: 'u',
            itemStyle: { color: '#fb7185' },
            data: [asym.terminalCloudGamesCount, asym.terminalOssCount - asym.terminalOssWithForkOrSuccessorCount]
          }
        ]
      }
    }
  }, [
    section,
    supHero,
    survHero,
    monHero,
    ownHero,
    selectedMetric,
    eolBias,
    showManski,
    seriesList,
    supplyRows,
    eraDeltas,
    segKm,
    epochKm,
    exoOwnKm,
    eolOwnKm,
    compRisks,
    immortal,
    truncManski,
    monSankey,
    ownSankey,
    cohortRows,
    revEvents,
    data
  ])

  const ring2cMulti = useMemo(() => seriesList.filter((s) => !s.is_ring2d_funnel && s.pointCount > 1), [seriesList])
  const ring2cSnapshots = useMemo(
    () => seriesList.filter((s) => !s.is_ring2d_funnel && s.pointCount <= 1),
    [seriesList]
  )
  const ring2dMulti = useMemo(() => seriesList.filter((s) => s.is_ring2d_funnel && s.pointCount > 1), [seriesList])
  const ring2dSnapshots = useMemo(() => seriesList.filter((s) => s.is_ring2d_funnel && s.pointCount <= 1), [seriesList])

  const formatSeriesOption = (s: (typeof seriesList)[number]): string =>
    `${s.registry_source} · ${s.metric_name} (${
      s.pointCount > 1 ? `${s.minPeriod}–${s.maxPeriod}, ${s.pointCount} pts` : `${s.minPeriod} snapshot`
    })`

  return (
    <section className="flex flex-col gap-3" aria-label="Lens 12 hero observatory">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          role="tablist"
          aria-label="Software history sections"
        >
          {SECTION_TABS.map((tab) => {
            const active = section === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${active ? 'tab-active text-primary' : 'text-base-content/65'}`}
                onClick={() => handleSection(tab.id)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'supply' && (
            <select
              aria-label="Select supply chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={supHero}
              onChange={(e) => {
                const next = e.target.value as SupHeroMode
                setSupHero(next)
                writeUrlParam('supHero', next, 'timeline')
              }}
            >
              {SUP_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {SUP_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'survival' && (
            <select
              aria-label="Select survival chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={survHero}
              onChange={(e) => {
                const next = e.target.value as SurvHeroMode
                setSurvHero(next)
                writeUrlParam('survHero', next, 'segment')
              }}
            >
              {SURV_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {SURV_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'monetization' && (
            <select
              aria-label="Select monetization chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={monHero}
              onChange={(e) => {
                const next = e.target.value as MonHeroMode
                setMonHero(next)
                writeUrlParam('monHero', next, 'sankey')
              }}
            >
              {MON_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {MON_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'ownership' && (
            <select
              aria-label="Select ownership chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={ownHero}
              onChange={(e) => {
                const next = e.target.value as OwnHeroMode
                setOwnHero(next)
                writeUrlParam('ownHero', next, 'ratchet')
              }}
            >
              {OWN_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {OWN_LABELS[m]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        title={chartConfig.title}
        subtitle={chartConfig.subtitle}
        sourceBadge={chartConfig.sourceBadge}
        option={chartConfig.option}
        heightPx={420}
        ariaLabel={chartConfig.title}
        csvRows={chartConfig.csvRows}
        csvFilename={chartConfig.csvFilename}
      />

      {section === 'supply' && supHero === 'timeline' && (
        <div className="flex flex-wrap items-center gap-2 border border-base-content/10 bg-base-200/40 px-3 py-2 text-xs">
          <span className="font-mono-tabular text-[10px] uppercase text-base-content/60">Isolated Series:</span>
          <select
            aria-label="Select supply series metric"
            className="select select-xs select-bordered font-mono-tabular w-full max-w-lg min-w-0 truncate bg-base-300 pr-8 text-xs sm:w-auto"
            value={selectedMetric}
            onChange={(e) => handleMetricChange(e.target.value)}
          >
            <optgroup label={`Ring 2C Time Series (${ring2cMulti.length})`}>
              {ring2cMulti.map((s) => (
                <option key={s.key} value={s.metric_name}>
                  {formatSeriesOption(s)}
                </option>
              ))}
            </optgroup>
            <optgroup label={`Ring 2C Single-Period Snapshots (${ring2cSnapshots.length})`}>
              {ring2cSnapshots.map((s) => (
                <option key={s.key} value={s.metric_name}>
                  {formatSeriesOption(s)}
                </option>
              ))}
            </optgroup>
            <optgroup label={`Ring 2D Funnel Time Series (${ring2dMulti.length})`}>
              {ring2dMulti.map((s) => (
                <option key={s.key} value={s.metric_name}>
                  {formatSeriesOption(s)}
                </option>
              ))}
            </optgroup>
            <optgroup label={`Ring 2D Funnel Snapshots (${ring2dSnapshots.length})`}>
              {ring2dSnapshots.map((s) => (
                <option key={s.key} value={s.metric_name}>
                  {formatSeriesOption(s)}
                </option>
              ))}
            </optgroup>
          </select>
          <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
            No cross-layer pooling
          </span>
        </div>
      )}

      {section === 'survival' && (survHero === 'ownership' || survHero === 'segment') && (
        <div className="flex flex-wrap items-center gap-3 border border-base-content/10 bg-base-200/40 px-3 py-2 text-xs">
          {survHero === 'ownership' && (
            <label className="flex cursor-pointer items-center gap-2 font-mono-tabular text-[11px]">
              <input
                type="checkbox"
                className="toggle toggle-xs toggle-warning"
                checked={eolBias}
                onChange={(e) => {
                  setEolBias(e.target.checked)
                  writeUrlParam('eolBias', e.target.checked ? '1' : '0', '0')
                }}
              />
              <span>
                Compare BIASED end-of-life tier{' '}
                <span className="text-warning">(drm 0.8373 vs offline 0.4611 artifact)</span>
              </span>
            </label>
          )}
          {survHero === 'segment' && (
            <label className="flex cursor-pointer items-center gap-2 font-mono-tabular text-[11px]">
              <input
                type="checkbox"
                className="toggle toggle-xs toggle-warning"
                checked={showManski}
                onChange={(e) => {
                  setShowManski(e.target.checked)
                  writeUrlParam('manski', e.target.checked ? '1' : '0', '0')
                }}
              />
              <span>Overlay Manski worst-case zombie bound (n=32 undated zombies)</span>
            </label>
          )}
          <span className="badge badge-outline badge-xs font-mono-tabular border-error/40 text-error">
            era_class='pre_ai' banned · maxT={aiComp.aiNative2022Plus.maxObservedT} yr AI-native
          </span>
        </div>
      )}
    </section>
  )
}
