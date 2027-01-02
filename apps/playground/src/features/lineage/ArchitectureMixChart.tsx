import { HudChart } from '@components/HudChart'
import type { LineagePayload } from '@data/builders/lineage'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useMemo } from 'react'

interface ArchitectureMixChartProps {
  readonly data: LineagePayload
}

export const ArchitectureMixChart = ({ data }: ArchitectureMixChartProps) => {
  const { option, csvRows } = useMemo<{
    option: EChartsOption
    csvRows: readonly Record<string, CsvPrimitive>[]
  }>(() => {
    const rollups = data.eraArchRollups
    const labels = rollups.map((r) => `${r.shortLabel} (n=${r.n})`)
    const discPct = rollups.map((r) => Number(((r.hasParams / Math.max(1, r.n)) * 100).toFixed(1)))

    const csv = rollups.map((r, i) => ({
      epoch: r.shortLabel,
      total_models: r.n,
      dense: r.dense,
      moe: r.moe,
      other_disclosed: r.otherDisclosed,
      undisclosed: r.undisclosed,
      has_params: r.hasParams,
      param_disclosure_pct: discPct[i] ?? 0
    }))

    const opt: EChartsOption = {
      grid: { left: 50, right: 56, top: 56, bottom: 34 },
      legend: { top: 2, type: 'scroll', data: ['Dense', 'MoE', 'Other Disclosed', 'Undisclosed', 'Param Disc %'] },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const r = rollups[first?.dataIndex ?? -1]
          if (!r) return ''
          const pct = ((r.hasParams / Math.max(1, r.n)) * 100).toFixed(1)
          const undPct = ((r.undisclosed / Math.max(1, r.n)) * 100).toFixed(1)
          return [
            `<strong>${r.shortLabel} · n=${r.n} models</strong>`,
            `Dense: ${r.dense} · MoE: ${r.moe} · Other: ${r.otherDisclosed}`,
            `Undisclosed arch: ${r.undisclosed} (${undPct}%)`,
            `Param disclosure: ${r.hasParams}/${r.n} (${pct}%)`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'category', data: labels, axisLabel: { interval: 0, fontSize: 10 } },
      yAxis: [
        { type: 'value', name: 'Models', nameTextStyle: { color: '#71717a', fontSize: 10 } },
        {
          type: 'value',
          name: 'Disc %',
          min: 0,
          max: 100,
          nameTextStyle: { color: '#fbbf24', fontSize: 10 },
          axisLabel: { formatter: '{value}%', color: '#fbbf24' },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: 'Dense',
          type: 'bar',
          stack: 'arch',
          itemStyle: { color: '#22d3ee' },
          data: rollups.map((r) => r.dense)
        },
        { name: 'MoE', type: 'bar', stack: 'arch', itemStyle: { color: '#34d399' }, data: rollups.map((r) => r.moe) },
        {
          name: 'Other Disclosed',
          type: 'bar',
          stack: 'arch',
          itemStyle: { color: '#a78bfa' },
          data: rollups.map((r) => r.otherDisclosed)
        },
        {
          name: 'Undisclosed',
          type: 'bar',
          stack: 'arch',
          itemStyle: { color: '#475569' },
          data: rollups.map((r) => r.undisclosed)
        },
        {
          name: 'Param Disc %',
          type: 'line',
          yAxisIndex: 1,
          symbolSize: 7,
          lineStyle: { color: '#fbbf24', width: 2 },
          itemStyle: { color: '#fbbf24' },
          data: discPct
        }
      ]
    }
    return { option: opt, csvRows: csv }
  }, [data.eraArchRollups])

  const e4 = data.eraArchRollups[4]
  const ratio = e4 && e4.dense > 0 ? (e4.moe / e4.dense).toFixed(2) : '—'

  return (
    <HudChart
      title="Architecture Mix & Parameter Disclosure (E0–E4)"
      subtitle={`Epoch 4 flipped ${ratio}× MoE (${e4?.moe ?? 0} vs ${e4?.dense ?? 0}); ${(((e4?.undisclosed ?? 0) / Math.max(1, e4?.n ?? 1)) * 100).toFixed(1)}% arch undisclosed`}
      sourceBadge="models + models_tier2"
      heightPx={360}
      option={option}
      csvRows={csvRows}
      csvFilename="era-architecture-mix.csv"
      ariaLabel="Stacked bar chart of model architecture mix and parameter disclosure rate from Epoch 0 to Epoch 4"
    />
  )
}
