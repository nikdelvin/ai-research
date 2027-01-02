import { HudChart } from '@components/HudChart'
import type { EciPoint, OpennessBucket, ProgressPayload } from '@data/builders/progress'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  BENCHMARK_SLUGS,
  type BenchmarkSlug,
  CI_TOGGLES,
  type CiToggle,
  formatPValue,
  HERO_VIEWS,
  type HeroView,
  isoToMs,
  OPENNESS_FILTERS,
  type OpennessFilter,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface CapabilityHeroChartProps {
  readonly data: ProgressPayload
}

const OPENNESS_COLORS: Readonly<Record<OpennessBucket, string>> = {
  closed: '#22d3ee',
  open_permissive: '#34d399',
  open_restricted: '#fbbf24'
}

const OPENNESS_LABEL: Readonly<Record<OpennessBucket, string>> = {
  closed: 'Closed API',
  open_permissive: 'Open (OSI)',
  open_restricted: 'Open (Restricted)'
}

const codeToBucket = (code: 'c' | 'p' | 'r'): OpennessBucket => {
  if (code === 'c') return 'closed'
  if (code === 'p') return 'open_permissive'
  return 'open_restricted'
}

const matchesOpenness = (bucket: OpennessBucket, filter: OpennessFilter): boolean => {
  if (filter === 'all') return true
  if (filter === 'closed') return bucket === 'closed'
  return bucket !== 'closed'
}

const formatIsoDate = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

export const CapabilityHeroChart = ({ data }: CapabilityHeroChartProps) => {
  const [view, setView] = useState<HeroView>('eci')
  const [openness, setOpenness] = useState<OpennessFilter>('all')
  const [showCi, setShowCi] = useState<CiToggle>('1')
  const [showBreaks, setShowBreaks] = useState(true)
  const [benchSlug, setBenchSlug] = useState<BenchmarkSlug>('gpqa-diamond')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setView(readUrlParam(params, 'view', HERO_VIEWS, 'eci'))
    setOpenness(readUrlParam(params, 'openness', OPENNESS_FILTERS, 'all'))
    setShowCi(readUrlParam(params, 'ci', CI_TOGGLES, '1'))
    setBenchSlug(readUrlParam(params, 'bench', BENCHMARK_SLUGS, 'gpqa-diamond'))
  }, [])

  const updateView = (next: HeroView): void => {
    setView(next)
    writeUrlParam('view', next, 'eci')
  }

  const updateOpenness = (next: OpennessFilter): void => {
    setOpenness(next)
    writeUrlParam('openness', next, 'all')
  }

  const updateCi = (next: CiToggle): void => {
    setShowCi(next)
    writeUrlParam('ci', next, '1')
  }

  const updateBench = (next: BenchmarkSlug): void => {
    setBenchSlug(next)
    writeUrlParam('bench', next, 'gpqa-diamond')
  }

  const selectedCurve = useMemo(
    () => data.benchmarkCurves.find((c) => c.slug === benchSlug) ?? data.benchmarkCurves[0],
    [data.benchmarkCurves, benchSlug]
  )

  const filteredEci = useMemo(
    () => data.eciPoints.filter((pt) => matchesOpenness(pt.openness, openness)),
    [data.eciPoints, openness]
  )

  const eciOption: EChartsOption = useMemo(() => {
    const { o1Chow, markers } = data.breaks
    const makeScatterItem = (pt: EciPoint) => ({
      value: [isoToMs(pt.date), pt.value] as [number, number],
      ...(pt.isAnchor ? {} : { symbolSize: pt.isFrontier ? 7 : 5.5 }),
      pt
    })

    const regularByBucket: Record<OpennessBucket, ReturnType<typeof makeScatterItem>[]> = {
      closed: [],
      open_permissive: [],
      open_restricted: []
    }
    const anchorItems: ReturnType<typeof makeScatterItem>[] = []
    const whiskerData: number[][] = []

    for (const pt of filteredEci) {
      if (pt.isAnchor) {
        anchorItems.push(makeScatterItem(pt))
      } else {
        regularByBucket[pt.openness].push(makeScatterItem(pt))
        if (showCi === '1' && pt.ciLow !== null && pt.ciHigh !== null) {
          const colorIdx = pt.openness === 'closed' ? 0 : pt.openness === 'open_permissive' ? 1 : 2
          whiskerData.push([isoToMs(pt.date), pt.ciLow, pt.ciHigh, colorIdx])
        }
      }
    }

    const frontierLine = data.eciFrontier.map((pt) => [isoToMs(pt.date), pt.value])
    const preO1Start = isoToMs('2023-03-14')
    const preO1End = isoToMs(o1Chow.splitDate)
    const postO1End = isoToMs('2026-12-21')

    const preLine = [
      [preO1Start, Number((o1Chow.preIntercept + o1Chow.preSlope * 2023.1973).toFixed(2))],
      [preO1End, Number((o1Chow.preIntercept + o1Chow.preSlope * o1Chow.splitX).toFixed(2))]
    ]
    const postLine = [
      [preO1End, Number((o1Chow.postIntercept + o1Chow.postSlope * o1Chow.splitX).toFixed(2))],
      [postO1End, Number((o1Chow.postIntercept + o1Chow.postSlope * 2026.9705).toFixed(2))]
    ]

    const series: SeriesOption[] = []

    if (showCi === '1' && whiskerData.length > 0) {
      const wColors = ['rgba(34,211,238,0.32)', 'rgba(52,211,153,0.32)', 'rgba(251,191,36,0.32)']
      series.push({
        name: '95% CI',
        type: 'custom',
        silent: true,
        tooltip: { show: false },
        z: 1,
        renderItem: (_params, api) => {
          const xMs = Number(api.value(0))
          const loVal = Number(api.value(1))
          const hiVal = Number(api.value(2))
          const colorIdx = Number(api.value(3))
          const loPt = api.coord([xMs, loVal])
          const hiPt = api.coord([xMs, hiVal])
          const lx = loPt[0] ?? 0
          const ly = loPt[1] ?? 0
          const hx = hiPt[0] ?? 0
          const hy = hiPt[1] ?? 0
          const stroke = wColors[colorIdx] ?? 'rgba(255,255,255,0.25)'
          return {
            type: 'line',
            shape: { x1: lx, y1: ly, x2: hx, y2: hy },
            style: { stroke, lineWidth: 1 }
          }
        },
        data: whiskerData
      })
    }

    series.push(
      {
        name: 'Closed API',
        type: 'scatter',
        symbolSize: 5.5,
        labelLayout: { hideOverlap: true },
        itemStyle: { color: OPENNESS_COLORS.closed, opacity: 0.78 },
        z: 5,
        data: regularByBucket.closed
      },
      {
        name: 'Open (OSI)',
        type: 'scatter',
        symbolSize: 5.5,
        itemStyle: { color: OPENNESS_COLORS.open_permissive, opacity: 0.8 },
        z: 5,
        data: regularByBucket.open_permissive
      },
      {
        name: 'Open (Restricted)',
        type: 'scatter',
        symbolSize: 5.5,
        itemStyle: { color: OPENNESS_COLORS.open_restricted, opacity: 0.8 },
        z: 5,
        data: regularByBucket.open_restricted
      }
    )

    if (anchorItems.length > 0) {
      series.push({
        name: 'IRT Scale Anchor',
        type: 'scatter',
        symbol: 'diamond',
        symbolSize: 11,
        itemStyle: { color: '#f4f4f5', borderColor: '#22d3ee', borderWidth: 1.5 },
        z: 6,
        data: anchorItems
      })
    }

    if (openness !== 'open') {
      series.push(
        {
          name: 'Closed Frontier (n=25)',
          type: 'line',
          showSymbol: false,
          silent: true,
          tooltip: { show: false },
          step: 'end',
          lineStyle: { color: '#22d3ee', width: 2, opacity: 0.9 },
          z: 2,
          data: frontierLine
        },
        {
          name: `Pre-o1 OLS (+${o1Chow.preSlope.toFixed(2)}/yr)`,
          type: 'line',
          showSymbol: false,
          silent: true,
          tooltip: { show: false },
          lineStyle: { color: '#94a3b8', width: 1.5, type: 'dashed' },
          z: 3,
          data: preLine
        },
        {
          name: `Post-o1 OLS (+${o1Chow.postSlope.toFixed(2)}/yr)`,
          type: 'line',
          showSymbol: false,
          silent: true,
          tooltip: { show: false },
          lineStyle: { color: '#fb7185', width: 1.75, type: 'dashed' },
          z: 3,
          data: postLine
        }
      )
    }

    if (showBreaks && series[1]) {
      series[1] = {
        ...series[1],
        markLine: {
          symbol: 'none',
          silent: true,
          lineStyle: { width: 1, type: 'dotted' },
          label: {
            color: '#e4e4e7',
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 9,
            position: 'insideEndTop',
            distance: 4
          },
          data: markers.map((m) => ({
            xAxis: isoToMs(m.date),
            lineStyle: { color: m.color, width: 1.2, type: 'dashed', opacity: 0.75 },
            label: { formatter: m.shortLabel, color: m.color }
          }))
        }
      }
    }

    return {
      grid: { left: 50, right: 20, top: 58, bottom: 28 },
      legend: {
        top: 2,
        type: 'scroll',
        itemWidth: 12,
        itemHeight: 8
      },
      tooltip: {
        trigger: 'item',
        formatter: (param: unknown) => {
          const item = param as { data?: { pt?: EciPoint }; seriesName?: string; value?: [number, number] }
          const pt = item.data?.pt
          if (!pt) {
            if (Array.isArray(item.value) && item.seriesName) {
              return `<strong>${item.seriesName}</strong><br/>${formatIsoDate(item.value[0])} · ECI ${item.value[1].toFixed(2)}`
            }
            return ''
          }
          const ciLine = pt.isAnchor
            ? '<span style="color:#fbbf24">Pinned IRT scale anchor (no synthetic CI)</span>'
            : pt.ciLow !== null && pt.ciHigh !== null
              ? `95% CI: [${pt.ciLow.toFixed(2)}, ${pt.ciHigh.toFixed(2)}]`
              : '95% CI: unreported'
          return [
            `<strong>${pt.name}</strong>`,
            `ECI: ${pt.value.toFixed(2)}${pt.isFrontier ? ' · Frontier' : ''}`,
            ciLine,
            `${pt.date} · ${OPENNESS_LABEL[pt.openness]}`,
            `<span style="color:#71717a">${pt.id}</span>`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'time',
        min: isoToMs('2022-12-01'),
        max: isoToMs('2027-02-01'),
        axisLabel: {
          formatter: (val: number) => String(new Date(val).getUTCFullYear())
        }
      },
      yAxis: {
        type: 'value',
        name: 'ECI',
        min: 45,
        max: 190
      },
      series
    }
  }, [data.breaks, data.eciFrontier, filteredEci, openness, showBreaks, showCi])

  const evalsOption: EChartsOption = useMemo(() => {
    if (!selectedCurve) return {}
    interface BenchItem {
      readonly id: string
      readonly name: string
      readonly date: string
      readonly bucket: OpennessBucket
      readonly score: number
      readonly isSota: boolean
    }
    const rawItems: Array<Omit<BenchItem, 'isSota'>> = []
    for (const [modelIdx, score] of selectedCurve.points) {
      const tuple = data.benchmarkModels[modelIdx]
      if (!tuple) continue
      const bucket = codeToBucket(tuple[3])
      if (!matchesOpenness(bucket, openness)) continue
      rawItems.push({ id: tuple[0], name: tuple[1], date: tuple[2], bucket, score })
    }
    rawItems.sort((a, b) => a.date.localeCompare(b.date) || b.score - a.score)

    const byBucket: Record<OpennessBucket, Array<{ value: [number, number]; symbolSize: number; item: BenchItem }>> = {
      closed: [],
      open_permissive: [],
      open_restricted: []
    }
    const sotaLine: Array<[number, number]> = []
    let best = Number.NEGATIVE_INFINITY
    for (const raw of rawItems) {
      const ms = isoToMs(raw.date)
      const isSota = raw.score > best
      if (isSota) {
        best = raw.score
        sotaLine.push([ms, raw.score])
      }
      const item: BenchItem = { ...raw, isSota }
      byBucket[raw.bucket].push({ value: [ms, raw.score], symbolSize: isSota ? 7 : 6, item })
    }

    const minDate = rawItems[0]?.date ?? '2023-01-01'
    const series: SeriesOption[] = [
      {
        name: 'Closed API',
        type: 'scatter',
        symbolSize: 6,
        itemStyle: { color: OPENNESS_COLORS.closed, opacity: 0.8 },
        z: 5,
        data: byBucket.closed
      },
      {
        name: 'Open (OSI)',
        type: 'scatter',
        symbolSize: 6,
        itemStyle: { color: OPENNESS_COLORS.open_permissive, opacity: 0.8 },
        z: 5,
        data: byBucket.open_permissive
      },
      {
        name: 'Open (Restricted)',
        type: 'scatter',
        symbolSize: 6,
        itemStyle: { color: OPENNESS_COLORS.open_restricted, opacity: 0.8 },
        z: 5,
        data: byBucket.open_restricted
      },
      {
        name: 'Running SOTA',
        type: 'line',
        step: 'end',
        showSymbol: false,
        silent: true,
        tooltip: { show: false },
        lineStyle: { color: '#f4f4f5', width: 2 },
        z: 2,
        data: sotaLine,
        ...(selectedCurve.humanBaseline !== null
          ? {
              markLine: {
                symbol: 'none',
                silent: true,
                lineStyle: { color: '#fbbf24', width: 1.5, type: 'dashed' },
                label: {
                  color: '#fbbf24',
                  fontFamily: HUD_FONT_FAMILY,
                  fontSize: 10,
                  formatter: `Human ${selectedCurve.humanBaseline}%`
                },
                data: [{ yAxis: selectedCurve.humanBaseline }]
              }
            }
          : {})
      }
    ]

    return {
      grid: { left: 50, right: 20, top: 58, bottom: 28 },
      legend: { top: 2, type: 'scroll', itemWidth: 12, itemHeight: 8 },
      tooltip: {
        trigger: 'item',
        formatter: (param: unknown) => {
          const p = param as { data?: { item?: BenchItem }; seriesName?: string; value?: [number, number] }
          const it = p.data?.item
          if (!it) {
            if (Array.isArray(p.value) && p.seriesName) {
              return `<strong>${p.seriesName}</strong><br/>${formatIsoDate(p.value[0])} · ${p.value[1].toFixed(2)}%`
            }
            return ''
          }
          return [
            `<strong>${it.name}</strong>`,
            `Score: ${it.score.toFixed(2)}%${it.isSota ? ' · SOTA' : ''}`,
            `${it.date} · ${OPENNESS_LABEL[it.bucket]}`,
            `<span style="color:#71717a">${selectedCurve.versionLabel} · independent</span>`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'time',
        min: isoToMs(minDate < '2023-01-01' ? minDate : '2023-01-01'),
        max: isoToMs('2027-02-01'),
        axisLabel: {
          formatter: (val: number) => String(new Date(val).getUTCFullYear())
        }
      },
      yAxis: {
        type: 'value',
        name: '%',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}%' }
      },
      series
    }
  }, [data.benchmarkModels, openness, selectedCurve])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(() => {
    if (view === 'eci') {
      return filteredEci.map((pt) => ({
        model_id: pt.id,
        name: pt.name,
        release_date: pt.date,
        openness: pt.openness,
        eci: pt.value,
        ci_low: pt.ciLow,
        ci_high: pt.ciHigh,
        is_irt_anchor: pt.isAnchor,
        is_closed_frontier: pt.isFrontier
      }))
    }
    if (!selectedCurve) return []
    const rows: Record<string, CsvPrimitive>[] = []
    for (const [modelIdx, score, isSota] of selectedCurve.points) {
      const tuple = data.benchmarkModels[modelIdx]
      if (!tuple) continue
      const bucket = codeToBucket(tuple[3])
      if (!matchesOpenness(bucket, openness)) continue
      rows.push({
        benchmark_id: selectedCurve.benchmarkId,
        version_lock: selectedCurve.versionLabel,
        model_id: tuple[0],
        name: tuple[1],
        release_date: tuple[2],
        openness: bucket,
        score_pct: score,
        is_sota_all: isSota === 1
      })
    }
    return rows
  }, [data.benchmarkModels, filteredEci, openness, selectedCurve, view])

  const { o1Chow, qaPeak, durbinWatson, lateSlope } = data.breaks

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="Capability metric view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'eci'}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${view === 'eci' ? 'tab-active text-primary' : ''}`}
            onClick={() => updateView('eci')}
          >
            ECI (n={data.meta.eciCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'evals'}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${view === 'evals' ? 'tab-active text-primary' : ''}`}
            onClick={() => updateView('evals')}
          >
            8 Independent Evals
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <select
            aria-label="Filter by openness"
            value={openness}
            onChange={(e) => updateOpenness(e.target.value as OpennessFilter)}
            className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
          >
            <option value="all">Openness: All</option>
            <option value="closed">Openness: Closed</option>
            <option value="open">Openness: Open</option>
          </select>

          {view === 'eci' ? (
            <>
              <button
                type="button"
                aria-pressed={showCi === '1'}
                onClick={() => updateCi(showCi === '1' ? '0' : '1')}
                className={`btn btn-xs font-mono-tabular shrink-0 whitespace-nowrap ${showCi === '1' ? 'btn-outline border-primary/50 text-primary' : 'btn-ghost border border-base-content/15 text-base-content/60'}`}
              >
                95% CI
              </button>
              <button
                type="button"
                aria-pressed={showBreaks}
                onClick={() => setShowBreaks((prev) => !prev)}
                className={`btn btn-xs font-mono-tabular shrink-0 whitespace-nowrap ${showBreaks ? 'btn-outline border-error/50 text-error' : 'btn-ghost border border-base-content/15 text-base-content/60'}`}
              >
                Breaks
              </button>
            </>
          ) : (
            <select
              aria-label="Select independent benchmark"
              value={benchSlug}
              onChange={(e) => updateBench(e.target.value as BenchmarkSlug)}
              className="select select-xs select-bordered font-mono-tabular max-w-[15rem] bg-base-300 pr-8 text-xs"
            >
              {data.benchmarkCurves.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.modelCount}m · {c.versionLabel})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        title={
          view === 'eci'
            ? `Epoch Capabilities Index Trajectory (${filteredEci.length}/${data.meta.eciCount} models)`
            : `${selectedCurve?.name ?? 'Benchmark'} · Version-Locked Independent Trajectory`
        }
        subtitle={
          view === 'eci'
            ? `2023–2026 · ${data.meta.eciWithCiCount} w/ 95% CI, 2 pinned IRT anchors (no whiskers)`
            : `source_type=independent · ${selectedCurve?.versionLabel ?? ''} · n=${selectedCurve?.modelCount ?? 0} models (${selectedCurve?.totalObs ?? 0} obs)`
        }
        option={view === 'eci' ? eciOption : evalsOption}
        heightPx={420}
        csvRows={csvRows}
        csvFilename={view === 'eci' ? 'ring1a-epoch-eci.csv' : `ring1a-eval-${benchSlug}.csv`}
        ariaLabel={
          view === 'eci'
            ? 'Scatter and frontier line chart of Epoch Capabilities Index with 95% confidence intervals and structural break markers'
            : `Scatter and running SOTA frontier chart for ${selectedCurve?.name ?? 'benchmark'} independent evaluations`
        }
        sourceBadge={view === 'eci' ? 'epoch_eci' : 'evals (indep)'}
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 px-1 text-[10px]">
        <span className="badge badge-outline badge-xs border-error/40 text-error">
          o1 Chow F={o1Chow.fStat.toFixed(2)} · p={formatPValue(o1Chow.pValue)} · {o1Chow.slopeRatio.toFixed(2)}×
        </span>
        <span className="badge badge-outline badge-xs border-warning/40 text-warning">
          QA supF={qaPeak.fStat.toFixed(2)} ({qaPeak.label.slice(0, 10)})
        </span>
        <span className="badge badge-ghost badge-xs text-base-content/65">
          DW={durbinWatson?.toFixed(3) ?? '—'} · Late +{lateSlope?.toFixed(2) ?? '—'}/yr
        </span>
      </div>
    </div>
  )
}
