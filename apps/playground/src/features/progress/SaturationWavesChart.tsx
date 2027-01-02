import { HudChart } from '@components/HudChart'
import type { ProgressPayload, ProgressSaturation } from '@data/builders/progress'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useMemo } from 'react'
import { isoToMs } from './url-state'

interface SaturationWavesChartProps {
  readonly data: ProgressPayload
}

type SatRow = ProgressSaturation['saturated'][number]

const eraBucket = (introducedDate: string): '2018-2022' | '2023-2024' | '2025-2026' => {
  const yr = Number(introducedDate.slice(0, 4))
  if (yr <= 2022) return '2018-2022'
  if (yr <= 2024) return '2023-2024'
  return '2025-2026'
}

export const SaturationWavesChart = ({ data }: SaturationWavesChartProps) => {
  const { saturated, eraMedians, alreadySaturatedAtLaunchCount, medianAll, medianPostLaunch, nPopulatedBenchmarks } =
    data.saturation

  const option: EChartsOption = useMemo(() => {
    const byEra: Record<'2018-2022' | '2023-2024' | '2025-2026', Array<{ value: [number, number]; row: SatRow }>> = {
      '2018-2022': [],
      '2023-2024': [],
      '2025-2026': []
    }
    const atLaunch: Array<{ value: [number, number]; row: SatRow }> = []

    for (const row of saturated) {
      const point = { value: [isoToMs(row.introducedDate), row.halfLifeMonths] as [number, number], row }
      if (row.halfLifeMonths <= 1.0) {
        atLaunch.push(point)
      } else {
        byEra[eraBucket(row.introducedDate)].push(point)
      }
    }

    const eraColors = {
      '2018-2022': '#94a3b8',
      '2023-2024': '#22d3ee',
      '2025-2026': '#fb7185'
    } as const

    const medianLines = eraMedians.flatMap((em) => {
      if (em.medianPostLaunchMonths === null) return []
      const [startY, endY] = em.eraWindow.split('-')
      if (!startY || !endY) return []
      const color = eraColors[em.eraWindow as keyof typeof eraColors] ?? '#e4e4e7'
      const segment: [
        {
          coord: [number, number]
          lineStyle: { color: string; width: number; type: 'dashed' }
          label: {
            show: boolean
            position: 'middle'
            color: string
            fontFamily: string
            fontSize: number
            formatter: string
          }
        },
        { coord: [number, number] }
      ] = [
        {
          coord: [isoToMs(`${startY}-01-01`), em.medianPostLaunchMonths],
          lineStyle: { color, width: 2, type: 'dashed' },
          label: {
            show: true,
            position: 'middle',
            color,
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 9,
            formatter: `med ${em.medianPostLaunchMonths.toFixed(1)}m`
          }
        },
        { coord: [isoToMs(`${endY}-12-31`), em.medianPostLaunchMonths] }
      ]
      return [segment]
    })

    const series: SeriesOption[] = [
      {
        name: '2018–2022',
        type: 'scatter',
        symbolSize: 8,
        itemStyle: { color: eraColors['2018-2022'], opacity: 0.9 },
        data: byEra['2018-2022']
      },
      {
        name: '2023–2024',
        type: 'scatter',
        symbolSize: 8,
        itemStyle: { color: eraColors['2023-2024'], opacity: 0.9 },
        data: byEra['2023-2024']
      },
      {
        name: '2025–2026',
        type: 'scatter',
        symbolSize: 8.5,
        labelLayout: { hideOverlap: true },
        itemStyle: { color: eraColors['2025-2026'], opacity: 0.9 },
        data: byEra['2025-2026'],
        markLine: {
          symbol: 'none',
          silent: true,
          data: medianLines
        }
      },
      {
        name: `Launch-sat (≤1m, n=${alreadySaturatedAtLaunchCount})`,
        type: 'scatter',
        symbol: 'triangle',
        symbolSize: 9,
        itemStyle: { color: '#fbbf24', opacity: 0.95 },
        data: atLaunch
      }
    ]

    return {
      grid: { left: 48, right: 16, top: 56, bottom: 28 },
      legend: { top: 2, type: 'scroll', itemWidth: 10, itemHeight: 8 },
      tooltip: {
        trigger: 'item',
        formatter: (param: unknown) => {
          const item = param as { data?: { row?: SatRow } }
          const r = item.data?.row
          if (!r) return ''
          return [
            `<strong>${r.name}</strong>`,
            `Half-life to 90%: ${r.halfLifeMonths.toFixed(1)} mo`,
            `Launched: ${r.introducedDate} → Crossed: ${r.firstCrossDate}`,
            `Score: ${r.firstCrossScore.toFixed(1)} / ${r.threshold90.toFixed(1)} (target ${r.targetScore})`,
            `<span style="color:#71717a">${r.firstCrossModelId}</span>`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'time',
        min: isoToMs('2018-01-01'),
        max: isoToMs('2027-02-01'),
        axisLabel: { formatter: (val: number) => String(new Date(val).getUTCFullYear()) }
      },
      yAxis: {
        type: 'value',
        name: 'Months to 90%',
        min: 0
      },
      series
    }
  }, [alreadySaturatedAtLaunchCount, eraMedians, saturated])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(
    () =>
      saturated.map((r) => ({
        benchmark_id: r.benchmarkId,
        name: r.name,
        domain: r.domain,
        introduced_date: r.introducedDate,
        first_cross_date: r.firstCrossDate,
        first_cross_model_id: r.firstCrossModelId,
        first_cross_score: r.firstCrossScore,
        target_score: r.targetScore,
        half_life_months: r.halfLifeMonths
      })),
    [saturated]
  )

  const e0 = eraMedians[0]?.medianPostLaunchMonths
  const e2 = eraMedians[2]?.medianPostLaunchMonths
  const compression = e0 && e2 && e2 > 0 ? (e0 / e2).toFixed(1) : '—'

  return (
    <HudChart
      title={`Benchmark Saturation Compression (${saturated.length}/${nPopulatedBenchmarks} reached ≥90%)`}
      subtitle={`Post-launch medians: ${e0?.toFixed(1) ?? '—'}→${eraMedians[1]?.medianPostLaunchMonths?.toFixed(1) ?? '—'}→${e2?.toFixed(1) ?? '—'} mo (${compression}×) · all med ${medianAll?.toFixed(1) ?? '—'}m, post ${medianPostLaunch?.toFixed(1) ?? '—'}m`}
      option={option}
      heightPx={360}
      csvRows={csvRows}
      csvFilename="ring1a-saturation-waves.csv"
      ariaLabel="Scatter plot of benchmark launch dates versus months to reach 90 percent of target score with era-stratified median lines"
      sourceBadge="benchmarks × evals"
    />
  )
}
