import { HudChart } from '@components/HudChart'
import type { LineagePayload } from '@data/builders/lineage'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useMemo } from 'react'
import { formatContextTokens, formatOpennessShort, opennessColorHex } from './diff-engine'
import { ARCH_CHART_MODES, type ArchChartMode, writeLineageParams } from './url-state'

interface MoeSparsityContextChartProps {
  readonly data: LineagePayload
  readonly archChart: ArchChartMode
}

export const MoeSparsityContextChart = ({ data, archChart }: MoeSparsityContextChartProps) => {
  const { option, csvRows } = useMemo<{
    option: EChartsOption
    csvRows: readonly Record<string, CsvPrimitive>[]
  }>(() => {
    if (archChart === 'moe') {
      const pts = data.moeSparsityPoints
      const csv = pts.map(([name, org, era, openCode, totalB, activeB, pct]) => ({
        model: name,
        org,
        era: `E${era}`,
        openness: formatOpennessShort(openCode),
        params_total_b: totalB,
        params_active_b: activeB,
        active_pct: pct
      }))

      const refX = [1, 3000]
      const makeContour = (pct: number) => refX.map((x) => [x, Number(((x * pct) / 100).toFixed(3))])

      const opt: EChartsOption = {
        grid: { left: 54, right: 20, top: 56, bottom: 38 },
        legend: { top: 2, type: 'scroll', data: ['MoE Models (n=150)', '3% active', '10% active', '25% active'] },
        tooltip: {
          trigger: 'item',
          formatter: (param: unknown) => {
            const p = param as { data?: { pt?: (typeof pts)[number] } }
            const pt = p.data?.pt
            if (!pt) return ''
            return [
              `<strong>${pt[0]}</strong>`,
              `${pt[1]} · E${pt[2]} · ${formatOpennessShort(pt[3])}`,
              `Total: ${pt[4]}B · Active: ${pt[5]}B (${pt[6]}%)`
            ].join('<br/>')
          }
        },
        xAxis: {
          type: 'log',
          name: 'Total Params (B)',
          nameLocation: 'middle',
          nameGap: 24,
          min: 0.5,
          max: 5000
        },
        yAxis: {
          type: 'log',
          name: 'Active (B)',
          min: 0.1,
          max: 1000
        },
        series: [
          {
            name: 'MoE Models (n=150)',
            type: 'scatter',
            symbolSize: 7.5,
            data: pts.map((pt) => ({
              value: [pt[4], pt[5]],
              pt,
              itemStyle: { color: opennessColorHex(pt[3]), opacity: 0.88 }
            }))
          },
          {
            name: '3% active',
            type: 'line',
            showSymbol: false,
            silent: true,
            lineStyle: { color: 'rgba(52,211,153,0.45)', width: 1, type: 'dashed' },
            data: makeContour(3)
          },
          {
            name: '10% active',
            type: 'line',
            showSymbol: false,
            silent: true,
            lineStyle: { color: 'rgba(34,211,238,0.45)', width: 1, type: 'dashed' },
            data: makeContour(10)
          },
          {
            name: '25% active',
            type: 'line',
            showSymbol: false,
            silent: true,
            lineStyle: { color: 'rgba(251,191,36,0.45)', width: 1, type: 'dashed' },
            data: makeContour(25)
          }
        ]
      }
      return { option: opt, csvRows: csv }
    }

    const years = data.contextByYear
    const csv = years.map((r) => ({
      year: r.year,
      models_with_ctx: r.nWithCtx,
      max_nominal_tokens: r.maxCtx,
      p90_nominal_tokens: r.p90Ctx,
      median_nominal_tokens: r.medianCtx,
      count_1m_plus: r.count1mPlus
    }))

    const opt: EChartsOption = {
      grid: { left: 56, right: 20, top: 56, bottom: 28 },
      legend: { top: 2, type: 'scroll', data: ['Max Nominal', 'P90 Nominal', 'Median Nominal'] },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const r = years[first?.dataIndex ?? -1]
          if (!r) return ''
          return [
            `<strong>${r.year} Nominal Context (n=${r.nWithCtx})</strong>`,
            `Max: ${formatContextTokens(r.maxCtx)} · P90: ${formatContextTokens(r.p90Ctx)}`,
            `Median: ${formatContextTokens(r.medianCtx)} · ≥1M models: ${r.count1mPlus}`,
            `<span style="color:#fbbf24">eff-ctx95 disclosed: 0/${data.meta.totalModels}</span>`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'category', data: years.map((r) => String(r.year)) },
      yAxis: {
        type: 'log',
        min: 100,
        axisLabel: { formatter: (v: number) => formatContextTokens(v) }
      },
      series: [
        {
          name: 'Max Nominal',
          type: 'line',
          symbolSize: 6,
          lineStyle: { color: '#22d3ee', width: 2 },
          itemStyle: { color: '#22d3ee' },
          data: years.map((r) => r.maxCtx)
        },
        {
          name: 'P90 Nominal',
          type: 'line',
          symbolSize: 5,
          lineStyle: { color: '#a78bfa', width: 1.8 },
          itemStyle: { color: '#a78bfa' },
          data: years.map((r) => r.p90Ctx)
        },
        {
          name: 'Median Nominal',
          type: 'line',
          symbolSize: 5,
          lineStyle: { color: '#34d399', width: 1.8, type: 'dashed' },
          itemStyle: { color: '#34d399' },
          data: years.map((r) => r.medianCtx)
        }
      ]
    }
    return { option: opt, csvRows: csv }
  }, [archChart, data])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="Architecture secondary view"
        >
          {ARCH_CHART_MODES.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={archChart === m}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap text-[10px] uppercase ${archChart === m ? 'tab-active text-primary' : 'text-base-content/60'}`}
              onClick={() => writeLineageParams({ archChart: m })}
            >
              {m === 'moe'
                ? `MoE Sparsity (n=${data.meta.moeDualParamCount})`
                : `Nominal Ctx (n=${data.meta.nominalContextPopulatedCount})`}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        title={archChart === 'moe' ? 'MoE Total vs. Active Parameters' : 'Nominal Context Window Ceiling (2017–2026)'}
        subtitle={
          archChart === 'moe'
            ? `Mean ${data.meta.moeAvgActivePct}% active (${data.meta.moeMinActivePct}%–${data.meta.moeMaxActivePct}% range) across ${data.meta.moeDualParamCount} MoE models`
            : `${data.meta.ctx1mPlusCount} models ≥1M (peak ${formatContextTokens(data.meta.maxNominalContext)}); RULER obs=0, Fiction.LiveBench n=${data.meta.fictionLiveBenchModels}`
        }
        sourceBadge={archChart === 'moe' ? 'params_active_b' : 'context_window_tokens'}
        heightPx={318}
        option={option}
        csvRows={csvRows}
        csvFilename={archChart === 'moe' ? 'moe-sparsity.csv' : 'nominal-context-by-year.csv'}
        ariaLabel={
          archChart === 'moe'
            ? 'Log-log scatter plot of MoE total versus active parameters'
            : 'Log-scale annual nominal context window ceiling, p90, and median from 2017 to 2026'
        }
      />

      {archChart === 'context' && (
        <div className="flex flex-wrap items-center gap-1.5 px-1">
          <span className="badge badge-outline badge-xs font-mono-tabular border-warning/60 text-warning">
            0/{data.meta.totalModels} eff-ctx95 disclosed
          </span>
        </div>
      )}
    </div>
  )
}
