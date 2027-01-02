import { HudChart } from '@components/HudChart'
import type { EconomicsPayload } from '@data/builders/economics'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { DEFLATION_SCOPES, type DeflationScope, readUrlParam, writeUrlParam } from './url-state'

interface CostDeflationChartProps {
  readonly data: EconomicsPayload
}

const BAND_META = [
  { key: 't120', modelKey: 'm120', thr: 120, label: 'ECI ≥ 120', color: '#22d3ee' },
  { key: 't130', modelKey: 'm130', thr: 130, label: 'ECI ≥ 130', color: '#34d399' },
  { key: 't140', modelKey: 'm140', thr: 140, label: 'ECI ≥ 140', color: '#fbbf24' },
  { key: 't150', modelKey: 'm150', thr: 150, label: 'ECI ≥ 150', color: '#a78bfa' },
  { key: 't160', modelKey: 'm160', thr: 160, label: 'ECI ≥ 160', color: '#fb7185' }
] as const

export const CostDeflationChart = ({ data }: CostDeflationChartProps) => {
  const [scope, setScope] = useState<DeflationScope>('all')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setScope(readUrlParam(params, 'scope', DEFLATION_SCOPES, 'all'))
  }, [])

  const updateScope = (next: DeflationScope): void => {
    setScope(next)
    writeUrlParam('scope', next, 'all')
  }

  const quarters = scope === 'all' ? data.deflation.quartersAll : data.deflation.quartersMajor
  const summary = scope === 'all' ? data.deflation.summaryAll : data.deflation.summaryMajor

  const option: EChartsOption = useMemo(() => {
    const dates = quarters.map((q) => q.date)
    const series: SeriesOption[] = BAND_META.map((band) => ({
      name: band.label,
      type: 'line',
      connectNulls: true,
      symbol: 'rect',
      symbolSize: 5,
      lineStyle: { color: band.color, width: 2 },
      itemStyle: { color: band.color },
      data: quarters.map((q) => {
        const val = q[band.key]
        const modelId = q[band.modelKey]
        return val !== null ? { value: val, modelId } : null
      })
    }))

    return {
      grid: { top: 56, right: 18, bottom: 38, left: 52, containLabel: true },
      legend: { top: 2, type: 'scroll', itemWidth: 10, itemHeight: 10 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const items = Array.isArray(params) ? params : []
          if (items.length === 0) return ''
          const header = (items[0] as { axisValueLabel?: string }).axisValueLabel ?? ''
          const lines = items
            .map((it) => {
              const p = it as { seriesName: string; color: string; data: { value?: number; modelId?: string } | null }
              if (!p.data || p.data.value === undefined) return null
              const m = p.data.modelId ? ` <span style="color:#a1a1aa">(${p.data.modelId})</span>` : ''
              return `<span style="color:${p.color}">●</span> ${p.seriesName}: <b>$${p.data.value.toFixed(4)}/M</b>${m}`
            })
            .filter((x): x is string => x !== null)
          return [`<strong>${header}</strong>`, ...lines].join('<br/>')
        }
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: {
          formatter: (val: string) => val.slice(0, 7)
        }
      },
      yAxis: {
        type: 'log',
        name: 'Min Blended $/M (log)',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY },
        axisLabel: {
          formatter: (v: number) => `$${v >= 1 ? v.toFixed(0) : v >= 0.1 ? v.toFixed(1) : v.toFixed(2)}`
        }
      },
      series
    }
  }, [quarters])

  const csvRows: Record<string, CsvPrimitive>[] = useMemo(
    () =>
      quarters.map((q) => ({
        date: q.date,
        scope,
        eci120_usd_per_m: q.t120,
        eci130_usd_per_m: q.t130,
        eci140_usd_per_m: q.t140,
        eci150_usd_per_m: q.t150,
        eci160_usd_per_m: q.t160
      })),
    [quarters, scope]
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="Deflation host scope"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            onClick={() => updateScope('all')}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${scope === 'all' ? 'tab-active text-primary' : ''}`}
          >
            All-Host (incl. OpenRouter)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'major'}
            onClick={() => updateScope('major')}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${scope === 'major' ? 'tab-active text-primary' : ''}`}
          >
            Major-Cloud / 1st-Party
          </button>
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={380}
        title="Cost-for-Constant-Capability Deflation"
        subtitle={`${scope === 'all' ? 'All-host live floor' : 'LiteLLM + models.dev major-cloud'} · 14 dates · 2023-09–2026-12`}
        sourceBadge="pricing_perf"
        ariaLabel="Log-scale blended USD per million tokens deflation across five ECI bands"
        csvRows={csvRows}
        csvFilename={`cost-deflation-${scope}.csv`}
      />

      <div className="flex flex-wrap items-center gap-1.5 px-1">
        {summary.map((row) => (
          <span
            key={row.eciThreshold}
            className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-[10px] text-base-content/75"
            title={`${row.firstModelId} ($${row.firstBlendedUsdPerM}) → ${row.latestModelId} ($${row.latestBlendedUsdPerM})`}
          >
            ≥{row.eciThreshold}: {row.dropFactorX.toFixed(1)}×
            {row.annualizedDropFactorX !== null ? ` (${row.annualizedDropFactorX.toFixed(1)}×/yr)` : ''}
          </span>
        ))}
      </div>
    </div>
  )
}
