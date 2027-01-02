import { HudChart } from '@components/HudChart'
import type { EconomicsPayload } from '@data/builders/economics'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { LAG_VIEWS, type LagViewMode, readUrlParam, writeUrlParam } from './url-state'

interface ProliferationLagChartProps {
  readonly data: EconomicsPayload
}

export const ProliferationLagChart = ({ data }: ProliferationLagChartProps) => {
  const [lagView, setLagView] = useState<LagViewMode>('stages')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setLagView(readUrlParam(params, 'lagView', LAG_VIEWS, 'stages'))
  }, [])

  const updateView = (next: LagViewMode): void => {
    setLagView(next)
    writeUrlParam('lagView', next, 'stages')
  }

  const { thresholds, quarterlyGaps, hfLicenseByYear } = data.proliferation

  const option: EChartsOption = useMemo(() => {
    if (lagView === 'stages') {
      const labels = thresholds.map((t) => `ECI ${t.thresholdEci}`)
      return {
        grid: { top: 44, right: 20, bottom: 38, left: 48, containLabel: true },
        legend: { top: 4, itemWidth: 10, itemHeight: 10 },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (params: unknown) => {
            const items = Array.isArray(params) ? params : []
            if (items.length === 0) return ''
            const idx = (items[0] as { dataIndex?: number }).dataIndex ?? 0
            const row = thresholds[idx]
            if (!row) return ''
            return [
              `<strong>ECI ≥ ${row.thresholdEci}</strong>`,
              `Closed: ${row.closedModelId ?? '—'} (${row.closedDate ?? '—'})`,
              `Lag 1 Any: <b>${row.lag1AnyMonths !== null ? `${row.lag1AnyMonths.toFixed(1)} mo` : '—'}</b> (${row.openAnyModelId ?? '—'})`,
              `Lag 1 OSI: <b>${row.lag1PermissiveMonths !== null ? `${row.lag1PermissiveMonths.toFixed(1)} mo` : '—'}</b> (${row.openPermissiveModelId ?? '—'})`,
              `Total 24GB (≤36B): <b>${row.totalClosedToConsumer24GbMonths !== null ? `${row.totalClosedToConsumer24GbMonths.toFixed(1)} mo` : 'unreached'}</b>`,
              `Total 128GB (≤125B): <b>${row.totalClosedToProsumer128GbMonths !== null ? `${row.totalClosedToProsumer128GbMonths.toFixed(1)} mo` : 'unreached'}</b>`
            ].join('<br/>')
          }
        },
        xAxis: { type: 'category', data: labels },
        yAxis: {
          type: 'value',
          name: 'Months from Closed',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY }
        },
        series: [
          {
            name: 'Lag 1 · Open-Any',
            type: 'bar',
            itemStyle: { color: '#22d3ee' },
            data: thresholds.map((t) => t.lag1AnyMonths)
          },
          {
            name: 'Lag 1 · OSI Permissive',
            type: 'bar',
            itemStyle: { color: '#34d399' },
            data: thresholds.map((t) => t.lag1PermissiveMonths)
          },
          {
            name: 'Total · Prosumer 128GB (≤125B)',
            type: 'line',
            symbol: 'rect',
            symbolSize: 6,
            lineStyle: { color: '#a78bfa', width: 2 },
            itemStyle: { color: '#a78bfa' },
            data: thresholds.map((t) => t.totalClosedToProsumer128GbMonths)
          },
          {
            name: 'Total · Consumer 24GB (≤36B)',
            type: 'line',
            symbol: 'diamond',
            symbolSize: 7,
            lineStyle: { color: '#fbbf24', width: 2 },
            itemStyle: { color: '#fbbf24' },
            data: thresholds.map((t) => t.totalClosedToConsumer24GbMonths)
          }
        ]
      }
    }

    if (lagView === 'gap') {
      const qLabels = quarterlyGaps.map((q) => q.quarter)
      return {
        grid: { top: 44, right: 20, bottom: 40, left: 50, containLabel: true },
        legend: { top: 4, itemWidth: 10, itemHeight: 10 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: qLabels },
        yAxis: {
          type: 'value',
          name: 'Open − Closed (ECI pts)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY }
        },
        series: [
          {
            name: 'Open-Any − Closed',
            type: 'line',
            symbol: 'rect',
            symbolSize: 6,
            lineStyle: { color: '#22d3ee', width: 2.2 },
            itemStyle: { color: '#22d3ee' },
            data: quarterlyGaps.map((q) => q.gapAnyEci),
            markPoint: {
              symbolSize: 38,
              label: { fontSize: 9, fontFamily: HUD_FONT_FAMILY, color: '#0a0a0a' },
              data: [
                { name: '2025-Q3 trough', coord: ['2025-Q3', -5.56], value: '-5.6', itemStyle: { color: '#34d399' } },
                { name: '2026-Q4 gap', coord: ['2026-Q4', -16.17], value: '-16.2', itemStyle: { color: '#fb7185' } }
              ]
            },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: 'rgba(255,255,255,0.2)', type: 'dashed' },
              data: [{ yAxis: 0 }]
            }
          },
          {
            name: 'OSI Permissive − Closed',
            type: 'line',
            symbol: 'diamond',
            symbolSize: 6,
            lineStyle: { color: '#fbbf24', width: 2, type: 'dashed' },
            itemStyle: { color: '#fbbf24' },
            data: quarterlyGaps.map((q) => q.gapPermissiveEci)
          }
        ]
      }
    }

    return {
      grid: { top: 44, right: 48, bottom: 38, left: 48, containLabel: true },
      legend: { top: 4, itemWidth: 10, itemHeight: 10 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'category', data: hfLicenseByYear.map((y) => y.year) },
      yAxis: [
        {
          type: 'value',
          name: 'Flagship Repos',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY }
        },
        {
          type: 'value',
          name: 'OSI %',
          min: 0,
          max: 100,
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY },
          axisLabel: { formatter: (v: number) => `${v}%` },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: 'OSI Permissive',
          type: 'bar',
          stack: 'repos',
          itemStyle: { color: '#34d399' },
          data: hfLicenseByYear.map((y) => y.osi)
        },
        {
          name: 'Restricted / Custom',
          type: 'bar',
          stack: 'repos',
          itemStyle: { color: '#fb7185' },
          data: hfLicenseByYear.map((y) => y.restricted)
        },
        {
          name: 'OSI Share (%)',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'rect',
          symbolSize: 6,
          lineStyle: { color: '#22d3ee', width: 2.2 },
          itemStyle: { color: '#22d3ee' },
          data: hfLicenseByYear.map((y) => y.osiPct)
        }
      ]
    }
  }, [lagView, thresholds, quarterlyGaps, hfLicenseByYear])

  const csvRows: Record<string, CsvPrimitive>[] = useMemo(() => {
    if (lagView === 'stages') {
      return thresholds.map((t) => ({
        eci_threshold: t.thresholdEci,
        closed_model: t.closedModelId,
        closed_date: t.closedDate,
        open_any_model: t.openAnyModelId,
        lag1_any_months: t.lag1AnyMonths,
        lag1_osi_months: t.lag1PermissiveMonths,
        consumer_24gb_model: t.consumer24GbModelId,
        total_24gb_months: t.totalClosedToConsumer24GbMonths,
        prosumer_128gb_model: t.prosumer128GbModelId,
        total_128gb_months: t.totalClosedToProsumer128GbMonths
      }))
    }
    if (lagView === 'gap') {
      return quarterlyGaps.map((q) => ({
        quarter: q.quarter,
        closed_max_eci: q.closedMaxEci,
        open_any_max_eci: q.openAnyMaxEci,
        open_osi_max_eci: q.openPermissiveMaxEci,
        gap_any_eci: q.gapAnyEci,
        gap_osi_eci: q.gapPermissiveEci
      }))
    }
    return hfLicenseByYear.map((y) => ({
      year: y.year,
      total_repos: y.total,
      osi_permissive: y.osi,
      restricted_custom: y.restricted,
      osi_pct: y.osiPct
    }))
  }, [lagView, thresholds, quarterlyGaps, hfLicenseByYear])

  const title =
    lagView === 'stages'
      ? '3-Stage Proliferation Lag (Closed → Open → Consumer HW)'
      : lagView === 'gap'
        ? 'Quarterly Open-Weight ECI Gap (2023–2026 U-Curve)'
        : 'Hugging Face Official License Cycle (W-Curve)'

  const subtitle =
    lagView === 'stages'
      ? 'Total-param 4-bit VRAM gates: ≤36B (24GB GPU) · ≤125B (128GB workstation)'
      : lagView === 'gap'
        ? 'Closed peak vs Open-Any & OSI permissive: -5.56 trough (2025-Q3) → -16.17 / -18.50 (2026-Q4)'
        : `N=${data.meta.hfTotalRepos} official HF cards · ${data.meta.hfOsiRepos} OSI (${data.meta.hfOsiPct}%)`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="Proliferation view"
        >
          {(
            [
              ['stages', `3-Stage Lag (${thresholds.length})`],
              ['gap', `Quarterly Gap (${quarterlyGaps.length})`],
              ['licenses', `HF Licenses (N=${data.meta.hfTotalRepos})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={lagView === key}
              onClick={() => updateView(key)}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${lagView === key ? 'tab-active text-primary' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={380}
        title={title}
        subtitle={subtitle}
        sourceBadge={lagView === 'licenses' ? 'sources (src-hf-card-*)' : 'analyze:ring1a'}
        ariaLabel={`${title} visualization`}
        csvRows={csvRows}
        csvFilename={`proliferation-${lagView}.csv`}
      />

      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/65">
          Sparse MoEs ≥400B excluded from ≤36B/≤125B VRAM gates
        </span>
      </div>
    </div>
  )
}
