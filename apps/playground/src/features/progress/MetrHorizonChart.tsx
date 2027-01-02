import { HudChart } from '@components/HudChart'
import type { MetrFitSummary, MetrPoint, ProgressPayload } from '@data/builders/progress'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  decYearToMs,
  formatPValue,
  isoToMs,
  METR_VERSIONS,
  METR_WINDOWS,
  type MetrVersionParam,
  type MetrWindowParam,
  msToDecYear,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface MetrHorizonChartProps {
  readonly data: ProgressPayload
}

const formatMinutes = (val: number): string => {
  if (val >= 60) {
    const hrs = val / 60
    return hrs >= 10 ? `${Math.round(hrs)}h` : `${hrs.toFixed(1)}h`
  }
  if (val >= 1) return val >= 10 ? `${Math.round(val)}m` : `${val.toFixed(1)}m`
  return `${Math.round(val * 60)}s`
}

const buildExpCurve = (fit: MetrFitSummary | undefined, pts: readonly MetrPoint[]): Array<[number, number]> => {
  if (!fit || fit.pooledSlope === null || fit.pooledIntercept === null || pts.length < 2) return []
  const first = pts[0]
  const last = pts[pts.length - 1]
  if (!first || !last) return []
  const startDec = msToDecYear(isoToMs(first.date))
  const endDec = msToDecYear(isoToMs(last.date))
  const out: Array<[number, number]> = []
  const steps = 16
  for (let i = 0; i <= steps; i += 1) {
    const x = startDec + ((endDec - startDec) * i) / steps
    const y = 2 ** (fit.pooledIntercept + fit.pooledSlope * x)
    out.push([decYearToMs(x), Number(y.toFixed(4))])
  }
  return out
}

export const MetrHorizonChart = ({ data }: MetrHorizonChartProps) => {
  const [metrVer, setMetrVer] = useState<MetrVersionParam>('v1.1')
  const [metrWin, setMetrWin] = useState<MetrWindowParam>('full')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setMetrVer(readUrlParam(params, 'metrVer', METR_VERSIONS, 'v1.1'))
    setMetrWin(readUrlParam(params, 'metrWin', METR_WINDOWS, 'full'))
  }, [])

  const updateVer = (next: MetrVersionParam): void => {
    setMetrVer(next)
    writeUrlParam('metrVer', next, 'v1.1')
  }

  const updateWin = (next: MetrWindowParam): void => {
    setMetrWin(next)
    writeUrlParam('metrWin', next, 'full')
  }

  const fits = metrWin === 'full' ? data.metr.fitsFull : data.metr.fitsPost2022
  const fit50 = fits.find((f) => f.index === 'p50' && f.version === metrVer)
  const fit80 = fits.find((f) => f.index === 'p80' && f.version === metrVer)

  const filteredPoints = useMemo(
    () =>
      data.metr.points.filter((p) => p.version === metrVer && (metrWin === 'full' ? p.minutes > 0 : p.minutes >= 0.5)),
    [data.metr.points, metrVer, metrWin]
  )

  const option: EChartsOption = useMemo(() => {
    const p50 = filteredPoints.filter((p) => p.index === 'p50')
    const p80 = filteredPoints.filter((p) => p.index === 'p80')

    const sota50 = p50.filter((p) => (metrWin === 'full' ? p.isSotaFull : p.isSotaPost2022))
    const sota80 = p80.filter((p) => (metrWin === 'full' ? p.isSotaFull : p.isSotaPost2022))

    const whiskerData: number[][] = []
    for (const p of filteredPoints) {
      if (p.ciLow !== null && p.ciHigh !== null && p.ciLow > 0 && p.ciHigh > 0) {
        whiskerData.push([isoToMs(p.date), p.ciLow, p.ciHigh, p.index === 'p50' ? 0 : 1])
      }
    }

    const series: SeriesOption[] = [
      {
        name: '95% CI',
        type: 'custom',
        silent: true,
        tooltip: { show: false },
        z: 1,
        renderItem: (_params, api) => {
          const xMs = Number(api.value(0))
          const loVal = Number(api.value(1))
          const hiVal = Number(api.value(2))
          const isP50 = Number(api.value(3)) === 0
          const loPt = api.coord([xMs, loVal])
          const hiPt = api.coord([xMs, hiVal])
          return {
            type: 'line',
            shape: { x1: loPt[0] ?? 0, y1: loPt[1] ?? 0, x2: hiPt[0] ?? 0, y2: hiPt[1] ?? 0 },
            style: {
              stroke: isP50 ? 'rgba(34,211,238,0.38)' : 'rgba(251,113,133,0.38)',
              lineWidth: 1.2
            }
          }
        },
        data: whiskerData
      },
      {
        name: 'p50 Horizon',
        type: 'scatter',
        symbolSize: 6,
        itemStyle: { color: '#22d3ee', opacity: 0.9 },
        z: 3,
        data: p50.map((p) => ({ value: [isoToMs(p.date), p.minutes], p }))
      },
      {
        name: 'p80 Horizon',
        type: 'scatter',
        symbolSize: 6,
        itemStyle: { color: '#fb7185', opacity: 0.9 },
        z: 3,
        data: p80.map((p) => ({ value: [isoToMs(p.date), p.minutes], p }))
      },
      {
        name: 'p50 Fit',
        type: 'line',
        showSymbol: false,
        silent: true,
        lineStyle: { color: '#22d3ee', width: 1.7, type: 'dashed' },
        z: 2,
        data: buildExpCurve(fit50, sota50)
      },
      {
        name: 'p80 Fit',
        type: 'line',
        showSymbol: false,
        silent: true,
        lineStyle: { color: '#fb7185', width: 1.7, type: 'dashed' },
        z: 2,
        data: buildExpCurve(fit80, sota80),
        markLine: {
          symbol: 'none',
          silent: true,
          lineStyle: { color: '#fbbf24', width: 1, type: 'dotted' },
          label: {
            color: '#fbbf24',
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 9,
            formatter: 'o1'
          },
          data: [{ xAxis: isoToMs('2024-09-12') }]
        }
      }
    ]

    return {
      grid: { left: 48, right: 16, top: 52, bottom: 28 },
      legend: {
        top: 2,
        type: 'scroll',
        data: ['p50 Horizon', 'p80 Horizon', 'p50 Fit', 'p80 Fit']
      },
      tooltip: {
        trigger: 'item',
        formatter: (param: unknown) => {
          const item = param as { data?: { p?: MetrPoint } }
          const p = item.data?.p
          if (!p) return ''
          const ci =
            p.ciLow !== null && p.ciHigh !== null
              ? `[${formatMinutes(p.ciLow)}, ${formatMinutes(p.ciHigh)}]`
              : 'unreported'
          return [
            `<strong>${p.name}</strong>`,
            `${p.index.toUpperCase()} (${p.version}): ${formatMinutes(p.minutes)} (${p.minutes.toFixed(2)}m)`,
            `95% CI: ${ci}`,
            `Anchor: ${p.date}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'time',
        min: isoToMs(metrWin === 'full' ? '2019-01-01' : '2022-01-01'),
        max: isoToMs('2027-02-01'),
        axisLabel: {
          formatter: (val: number) => String(new Date(val).getUTCFullYear())
        }
      },
      yAxis: {
        type: 'log',
        min: metrWin === 'full' ? 0.01 : 0.3,
        max: 2000,
        axisLabel: {
          formatter: (val: number) => formatMinutes(val)
        }
      },
      series
    }
  }, [filteredPoints, fit50, fit80, metrWin])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(
    () =>
      filteredPoints.map((p) => ({
        index: p.index,
        version: p.version,
        model_id: p.modelId,
        name: p.name,
        observed_at: p.date,
        minutes: p.minutes,
        ci_low: p.ciLow,
        ci_high: p.ciHigh,
        is_sota: metrWin === 'full' ? p.isSotaFull : p.isSotaPost2022
      })),
    [filteredPoints, metrWin]
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/75 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <fieldset className="flex items-center gap-1 border-0 p-0" aria-label="METR suite version">
            {(['v1.1', 'v1.0'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={metrVer === v}
                onClick={() => updateVer(v)}
                className={`btn btn-xs font-mono-tabular ${metrVer === v ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
              >
                {v}
              </button>
            ))}
          </fieldset>
          <fieldset className="flex items-center gap-1 border-0 p-0" aria-label="METR date window">
            <button
              type="button"
              aria-pressed={metrWin === 'full'}
              onClick={() => updateWin('full')}
              className={`btn btn-xs font-mono-tabular ${metrWin === 'full' ? 'btn-outline border-primary/50 text-primary' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
            >
              2019–2026
            </button>
            <button
              type="button"
              aria-pressed={metrWin === 'post2022'}
              onClick={() => updateWin('post2022')}
              className={`btn btn-xs font-mono-tabular ${metrWin === 'post2022' ? 'btn-outline border-warning/50 text-warning' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
            >
              2022+ (≥0.5m)
            </button>
          </fieldset>
        </div>

        <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className="badge badge-outline badge-xs border-primary/40 text-primary">
            p50: {fit50?.doublingDays?.toFixed(1) ?? '—'}d · R²={fit50?.r2?.toFixed(3) ?? '—'}
          </span>
          <span
            className={`badge badge-outline badge-xs ${(fit50?.chowP ?? 1) > 0.05 ? 'border-warning/40 text-warning' : 'border-error/40 text-error'}`}
          >
            Chow p={formatPValue(fit50?.chowP ?? null)}
            {(fit50?.chowP ?? 1) > 0.05 ? ' (n.s.)' : ''}
          </span>
        </div>
      </div>

      <HudChart
        title={`METR 50% vs. 80% Autonomous Time Horizons (${metrVer})`}
        subtitle={`Log minutes, 95% CIs, n=${filteredPoints.length} · pre→post o1: ${fit50?.preO1DoublingDays?.toFixed(1) ?? '—'}→${fit50?.postO1DoublingDays?.toFixed(1) ?? '—'}d`}
        option={option}
        heightPx={360}
        csvRows={csvRows}
        csvFilename={`ring1a-metr-${metrVer}-${metrWin}.csv`}
        ariaLabel={`Log-scale scatter chart of METR ${metrVer} 50 percent and 80 percent autonomous task time horizons with confidence intervals`}
        sourceBadge="metr_horizon"
      />
    </div>
  )
}
