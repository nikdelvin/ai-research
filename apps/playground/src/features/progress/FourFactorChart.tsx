import { HudChart } from '@components/HudChart'
import type { MatchedComputePoint, ProgressPayload } from '@data/builders/progress'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { formatPValue, GROWTH_MODES, type GrowthMode, readUrlParam, writeUrlParam } from './url-state'

interface FourFactorChartProps {
  readonly data: ProgressPayload
}

export const FourFactorChart = ({ data }: FourFactorChartProps) => {
  const [mode, setMode] = useState<GrowthMode>('scatter')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setMode(readUrlParam(params, 'growthMode', GROWTH_MODES, 'scatter'))
  }, [])

  const updateMode = (next: GrowthMode): void => {
    setMode(next)
    writeUrlParam('growthMode', next, 'scatter')
  }

  const { matchedPoints, computeByYear, flopsOomPerYear, disclosureByOpenness, olsModelA, ttcDeltas } = data.fourFactor

  const option: EChartsOption = useMemo(() => {
    if (mode === 'scatter') {
      const closed = matchedPoints.filter((p) => p.openness === 'closed')
      const open = matchedPoints.filter((p) => p.openness !== 'closed')

      const beta0 = olsModelA?.beta[0] ?? 104.44
      const betaFlop = olsModelA?.beta[1] ?? 7.86
      const betaYr = olsModelA?.beta[2] ?? 14.31
      const betaTtc = olsModelA?.beta[3] ?? 0.22
      const refLine: Array<[number, number]> = [
        [21.5, Number((beta0 + betaFlop * (21.5 - 25) + betaYr * 2 + betaTtc).toFixed(2))],
        [26.5, Number((beta0 + betaFlop * (26.5 - 25) + betaYr * 2 + betaTtc).toFixed(2))]
      ]

      return {
        grid: { left: 48, right: 18, top: 56, bottom: 38 },
        legend: { top: 2, type: 'scroll', data: ['Closed API', 'Open Weights', 'OLS @ 2025 (TTC=1)'] },
        tooltip: {
          trigger: 'item',
          formatter: (param: unknown) => {
            const item = param as { data?: { pt?: MatchedComputePoint }; seriesName?: string }
            const pt = item.data?.pt
            if (!pt) return item.seriesName ?? ''
            return [
              `<strong>${pt.name}</strong>`,
              `log₁₀(FLOPs): ${pt.log10Flops.toFixed(2)} · ECI: ${pt.eci.toFixed(2)}`,
              `Tokens: ${pt.tokensT !== null ? `${pt.tokensT.toFixed(2)}T` : '—'} · TTC: ${pt.isTtc ? 'yes' : 'no'}`,
              `${pt.date} · ${pt.openness === 'closed' ? 'Closed' : 'Open'}`
            ].join('<br/>')
          }
        },
        xAxis: { type: 'value', name: 'log₁₀(FLOPs)', nameLocation: 'middle', nameGap: 22, min: 21, max: 27 },
        yAxis: { type: 'value', name: 'ECI', min: 50, max: 185 },
        series: [
          {
            name: 'Closed API',
            type: 'scatter',
            symbolSize: 8,
            itemStyle: { color: '#22d3ee', opacity: 0.9 },
            data: closed.map((pt) => ({ value: [pt.log10Flops, pt.eci], pt }))
          },
          {
            name: 'Open Weights',
            type: 'scatter',
            symbolSize: 7.5,
            itemStyle: { color: '#34d399', opacity: 0.85 },
            data: open.map((pt) => ({ value: [pt.log10Flops, pt.eci], pt }))
          },
          {
            name: 'OLS @ 2025 (TTC=1)',
            type: 'line',
            showSymbol: false,
            silent: true,
            lineStyle: { color: '#fbbf24', width: 1.5, type: 'dashed' },
            data: refLine
          }
        ]
      }
    }

    if (mode === 'flops') {
      const years = computeByYear.map((r) => String(r.year))
      const logFlops = computeByYear.map((r) =>
        r.maxFlops && r.maxFlops > 0 ? Number(Math.log10(r.maxFlops).toFixed(2)) : null
      )
      const discPct = computeByYear.map((r) => r.flopDisclosureRatePct)
      return {
        grid: { left: 48, right: 50, top: 56, bottom: 28 },
        legend: { top: 2, type: 'scroll', data: ['Frontier log₁₀(FLOPs)', 'FLOP Disclosure %'] },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        xAxis: { type: 'category', data: years },
        yAxis: [
          { type: 'value', name: 'log₁₀', min: 20, max: 27 },
          { type: 'value', name: '%', min: 0, max: 100, axisLabel: { formatter: '{value}%' } }
        ],
        series: [
          {
            name: 'Frontier log₁₀(FLOPs)',
            type: 'bar',
            barWidth: '52%',
            itemStyle: { color: '#22d3ee', opacity: 0.78 },
            data: logFlops
          },
          {
            name: 'FLOP Disclosure %',
            type: 'line',
            yAxisIndex: 1,
            symbolSize: 6,
            lineStyle: { color: '#fb7185', width: 2 },
            itemStyle: { color: '#fb7185' },
            data: discPct
          }
        ]
      }
    }

    const categories = [
      `FrontierMath (n=${ttcDeltas.frontierMathPairs})`,
      `GPQA Diamond (n=${ttcDeltas.gpqaPairs})`,
      ...ttcDeltas.terminalBench41.map((t) => `${t.modelId.split('/')[1] ?? t.modelId} (${t.bestPreMaxEffort}→max)`)
    ]
    const medVals = [
      ttcDeltas.frontierMathMedianPp ?? 0,
      ttcDeltas.gpqaMedianPp ?? 0,
      ...ttcDeltas.terminalBench41.map((t) => t.deltaPp)
    ]
    const maxVals: Array<number | null> = [
      ttcDeltas.frontierMathMaxPp ?? 0,
      ttcDeltas.gpqaMaxPp ?? 0,
      ...ttcDeltas.terminalBench41.map(() => null)
    ]

    return {
      grid: { left: 10, right: 30, top: 56, bottom: 32, containLabel: true },
      legend: { top: 2, type: 'scroll', data: ['Median / Observed Δpp', 'Max Pair Δpp'] },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const idx = first?.dataIndex ?? 0
          const tb = idx >= 2 ? ttcDeltas.terminalBench41[idx - 2] : undefined
          if (tb) {
            return [
              `<strong>${tb.modelId}</strong>`,
              `${tb.bestPreMaxEffort}: ${tb.bestPreMaxScore.toFixed(2)}% → max: ${tb.maxScore.toFixed(2)}%`,
              `Δ: ${tb.deltaPp >= 0 ? '+' : ''}${tb.deltaPp.toFixed(2)} pp · Cost: ${tb.costRatio?.toFixed(2) ?? '—'}×`
            ].join('<br/>')
          }
          const med = medVals[idx] ?? 0
          const mx = maxVals[idx]
          return [
            `<strong>${categories[idx] ?? ''}</strong>`,
            `Median high vs low: +${med.toFixed(2)} pp`,
            mx !== null && mx !== undefined ? `Max pair: +${mx.toFixed(2)} pp` : ''
          ]
            .filter(Boolean)
            .join('<br/>')
        }
      },
      xAxis: { type: 'value', name: 'Δ pp', axisLabel: { formatter: '{value}' } },
      yAxis: { type: 'category', data: categories, inverse: true },
      series: [
        {
          name: 'Median / Observed Δpp',
          type: 'bar',
          barWidth: '38%',
          data: medVals.map((v) => ({
            value: v,
            itemStyle: { color: v >= 0 ? '#34d399' : '#fb7185', opacity: 0.88 }
          }))
        },
        {
          name: 'Max Pair Δpp',
          type: 'bar',
          barWidth: '38%',
          itemStyle: { color: '#a78bfa', opacity: 0.78 },
          data: maxVals
        }
      ]
    }
  }, [computeByYear, matchedPoints, mode, olsModelA, ttcDeltas])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(() => {
    if (mode === 'scatter') {
      return matchedPoints.map((pt) => ({
        model_id: pt.id,
        name: pt.name,
        release_date: pt.date,
        openness: pt.openness,
        log10_flops: pt.log10Flops,
        tokens_t: pt.tokensT,
        eci: pt.eci,
        is_ttc: pt.isTtc
      }))
    }
    if (mode === 'flops') {
      return computeByYear.map((r) => ({
        year: r.year,
        n_models: r.nModels,
        n_with_flops: r.nWithFlops,
        flop_disclosure_pct: r.flopDisclosureRatePct,
        max_flops: r.maxFlops,
        max_tokens_t: r.maxTokensT,
        max_power_mw: r.maxPowerMw
      }))
    }
    return [
      {
        benchmark: 'FrontierMath',
        comparison: `high vs low (n=${ttcDeltas.frontierMathPairs})`,
        delta_pp: ttcDeltas.frontierMathMedianPp,
        max_pp: ttcDeltas.frontierMathMaxPp,
        cost_ratio: null
      },
      {
        benchmark: 'GPQA Diamond',
        comparison: `high vs low (n=${ttcDeltas.gpqaPairs})`,
        delta_pp: ttcDeltas.gpqaMedianPp,
        max_pp: ttcDeltas.gpqaMaxPp,
        cost_ratio: null
      },
      ...ttcDeltas.terminalBench41.map((t) => ({
        benchmark: 'Terminal-Bench 4.1',
        comparison: `${t.modelId} (${t.bestPreMaxEffort}->max)`,
        delta_pp: t.deltaPp,
        max_pp: null,
        cost_ratio: t.costRatio
      }))
    ]
  }, [computeByYear, matchedPoints, mode, ttcDeltas])

  const subtitle =
    mode === 'scatter'
      ? `n=${matchedPoints.length} · R²=${olsModelA?.r2.toFixed(3) ?? '—'} · β_FLOP=+${olsModelA?.beta[1]?.toFixed(2) ?? '—'}/OOM · β_yr=+${olsModelA?.beta[2]?.toFixed(2) ?? '—'}`
      : mode === 'flops'
        ? `2017–2026 · +${flopsOomPerYear?.slope.toFixed(3) ?? '—'} OOM/yr (R²=${flopsOomPerYear?.r2.toFixed(3) ?? '—'}, p=${formatPValue(flopsOomPerYear?.pSlope ?? null)})`
        : 'Within-model low→high vs Terminal-Bench 4.1 high/xhigh→max saturation'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="4-factor growth mode"
        >
          {(
            [
              ['scatter', 'Compute×ECI'],
              ['flops', 'FLOPs & Disc.'],
              ['ttc', 'TTC Deltas']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${mode === key ? 'tab-active text-primary' : ''}`}
              onClick={() => updateMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        title="4-Factor Growth Accounting & Disclosure Gap"
        subtitle={subtitle}
        option={option}
        heightPx={360}
        csvRows={csvRows}
        csvFilename={`ring1a-four-factor-${mode}.csv`}
        ariaLabel={`Interactive 4-factor growth accounting chart in ${mode} mode`}
        sourceBadge="compute × epoch_eci"
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 px-1 text-[10px]">
        <span className="badge badge-outline badge-xs border-warning/40 text-warning">
          Closed disc: {disclosureByOpenness.closedPct.toFixed(1)}% vs Open {disclosureByOpenness.openPct.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}
