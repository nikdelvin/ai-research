import { HudChart } from '@components/HudChart'
import type { GuidePayload } from '@data/builders/guide'
import type {
  ArchetypesChartMessages,
  BubbleChartMessages,
  MoravecChartMessages,
  ProgressChartMessages,
  RegimesChartMessages
} from '@i18n/types'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useMemo, useState } from 'react'

interface ChartProps<TData, TMessages> {
  readonly data: TData
  readonly messages: TMessages
}

export const ProgressDeflationChart = ({
  data,
  messages
}: ChartProps<GuidePayload['progressChart'], ProgressChartMessages>) => {
  const option: EChartsOption = useMemo(() => {
    const eciSeries = data.eciFrontier.map((pt) => [pt.date, pt.value, pt.name])
    const allHostSeries = data.quarterlyPrices
      .filter((q) => q.allHostUsdM !== null)
      .map((q) => [q.date, q.allHostUsdM, q.allHostModel ?? ''])
    const majorSeries = data.quarterlyPrices
      .filter((q) => q.majorCloudUsdM !== null)
      .map((q) => [q.date, q.majorCloudUsdM])

    return {
      grid: { left: 54, right: 60, top: 58, bottom: 38 },
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 11 } },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          if (list.length === 0) return ''
          const header = (list[0] as { axisValueLabel?: string })?.axisValueLabel ?? ''
          const lines = [`<strong>${header}</strong>`]
          for (const item of list as readonly { seriesName?: string; value?: unknown; marker?: string }[]) {
            const v = Array.isArray(item.value) ? item.value[1] : item.value
            if (item.seriesName === messages.frontierName) {
              const name = Array.isArray(item.value) ? String(item.value[2] ?? '') : ''
              lines.push(
                `${item.marker ?? ''}${item.seriesName}: <b>${Number(v).toFixed(1)}</b> ${name ? `(${name})` : ''}`
              )
            } else {
              lines.push(
                `${item.marker ?? ''}${item.seriesName}: <b>$${Number(v).toFixed(3)}</b> / ${messages.tokenUnit}`
              )
            }
          }
          return lines.join('<br/>')
        }
      },
      xAxis: { type: 'time' },
      yAxis: [
        {
          type: 'value',
          name: messages.eciAxisName,
          nameGap: 14,
          min: 115,
          max: 185,
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
        },
        {
          type: 'log',
          name: messages.priceAxisName,
          nameGap: 14,
          min: 0.02,
          max: 50,
          splitLine: { show: false },
          axisLabel: { formatter: (val: number) => `$${val >= 1 ? val.toFixed(0) : val.toFixed(2)}` }
        }
      ],
      series: [
        {
          name: messages.frontierName,
          type: 'line',
          yAxisIndex: 0,
          smooth: true,
          symbolSize: 6,
          lineStyle: { color: '#22d3ee', width: 2.5 },
          itemStyle: { color: '#22d3ee' },
          data: eciSeries
        },
        {
          name: messages.allHostName,
          type: 'line',
          yAxisIndex: 1,
          smooth: false,
          symbolSize: 6,
          lineStyle: { color: '#34d399', width: 2.5 },
          itemStyle: { color: '#34d399' },
          data: allHostSeries
        },
        {
          name: messages.majorName,
          type: 'line',
          yAxisIndex: 1,
          smooth: false,
          symbolSize: 5,
          lineStyle: { color: '#fbbf24', width: 2, type: 'dashed' },
          itemStyle: { color: '#fbbf24' },
          data: majorSeries
        }
      ]
    }
  }, [data, messages])

  const csvRows = useMemo(
    () =>
      data.quarterlyPrices.map((q) => ({
        date: q.date,
        all_host_usd_per_m: q.allHostUsdM,
        major_cloud_usd_per_m: q.majorCloudUsdM,
        cheapest_model: q.allHostModel
      })),
    [data.quarterlyPrices]
  )

  return (
    <HudChart
      title={messages.title}
      subtitle={messages.subtitle}
      option={option}
      heightPx={370}
      csvRows={csvRows}
      csvFilename="guide-progress-vs-price-deflation.csv"
      ariaLabel={messages.ariaLabel}
      sourceBadge={messages.sourceBadge}
    />
  )
}

export const BubbleCliometricsChart = ({
  data,
  messages
}: ChartProps<GuidePayload['bubbleForensics'], BubbleChartMessages>) => {
  const [view, setView] = useState<'cliometrics' | 'hyperscalers'>('cliometrics')

  const cliometricsOption: EChartsOption = useMemo(() => {
    const historical = data.cycles.filter((c) => !c.isOngoing)
    const ongoing = data.cycles.filter((c) => c.isOngoing)
    const labelOf = (id: string, fallback: string) => messages.cycles[id] ?? fallback

    return {
      grid: { left: 58, right: 28, top: 54, bottom: 48 },
      legend: { top: 2, type: 'scroll', data: [messages.pastCyclesLegend, messages.ongoingLegend] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { cycle?: GuidePayload['bubbleForensics']['cycles'][number] } }
          const c = p.data?.cycle
          if (!c) return ''
          const dd = c.equityDrawdownPct !== null ? `−${c.equityDrawdownPct}%` : messages.tbdOngoing
          const cape = c.peakShillerCape !== null ? c.peakShillerCape.toFixed(2) : messages.notAvailable
          const lag =
            c.productivityLagYears !== null ? `${c.productivityLagYears} ${messages.yearsUnit}` : messages.unresolved
          return [
            `<strong>${labelOf(c.id, c.shortName)}</strong>`,
            `${messages.tooltipUsefulLife}: <b>${c.assetUsefulLifeYears} ${messages.yearsUnit}</b>`,
            `${messages.tooltipPeakCapex}: <b>${c.capexPctGdpMid.toFixed(2)}% ${messages.gdpUnit}</b>`,
            `${messages.tooltipDrawdown}: <b>${dd}</b>`,
            `${messages.tooltipCape}: ${cape} · ${messages.tooltipMacroLag}: ${lag}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'value',
        name: messages.xAxisUsefulLife,
        nameLocation: 'middle',
        nameGap: 28,
        min: 0,
        max: 55
      },
      yAxis: {
        type: 'value',
        name: messages.yAxisCapexGdp,
        min: 0,
        max: 5.8,
        axisLabel: { formatter: '{value}%' }
      },
      series: [
        {
          name: messages.pastCyclesLegend,
          type: 'scatter',
          symbol: 'rect',
          symbolSize: (val: number[]) => Math.max(18, Math.sqrt(val[2] ?? 40) * 3.8),
          itemStyle: { color: '#94a3b8', opacity: 0.8, borderColor: '#f4f4f5', borderWidth: 1 },
          labelLayout: { hideOverlap: true },
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#e4e4e7',
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: historical.map((c, idx) => {
            const labelPos: Record<string, 'top' | 'bottom' | 'left' | 'right'> = {
              'radio-rca-1920s': 'top',
              'genomics-biotech-2000': 'right',
              'dotcom-telecom-1995': 'top',
              'cleantech-solar-2008': 'right',
              'av-hype-2015': 'bottom'
            }
            return {
              name: labelOf(c.id, c.shortName),
              value: [c.assetUsefulLifeYears, c.capexPctGdpMid, c.equityDrawdownPct ?? 50],
              label: { position: labelPos[c.id] ?? (idx % 2 === 0 ? 'top' : 'bottom') },
              cycle: c
            }
          })
        },
        {
          name: messages.ongoingLegend,
          type: 'scatter',
          symbol: 'diamond',
          symbolSize: 34,
          itemStyle: { color: '#fb7185', opacity: 0.92, borderColor: '#fff1f2', borderWidth: 2 },
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            fontWeight: 'bold',
            color: '#fb7185',
            formatter: messages.ongoingLabel
          },
          data: ongoing.map((c) => ({
            name: labelOf(c.id, c.shortName),
            value: [c.assetUsefulLifeYears, c.capexPctGdpMid, 80],
            cycle: c
          }))
        }
      ]
    }
  }, [data.cycles, messages])

  const hyperscalersOption: EChartsOption = useMemo(() => {
    const h = data.hyperscalers
    const values = [
      h.ttmOcfUsdB,
      h.ttmCapexUsdB,
      h.latestQAnnCapexUsdB,
      h.ttmFcfUsdB,
      h.ttmSbcAdjFcfUsdB,
      h.latestQAnnFcfUsdB,
      h.tier1DebtUsdB,
      h.tier2OnBsUsdB,
      h.tier3Pv70UsdB,
      h.tier4NominalUsdB
    ]
    const colors = [
      '#34d399',
      '#fbbf24',
      '#fb7185',
      '#34d399',
      '#fb7185',
      '#fb7185',
      '#94a3b8',
      '#38bdf8',
      '#a78bfa',
      '#fb7185'
    ]
    return {
      grid: { left: 60, right: 20, top: 38, bottom: 72 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const item = (Array.isArray(params) ? params[0] : undefined) as { name?: string; value?: number } | undefined
          if (!item) return ''
          const v = Number(item.value ?? 0)
          const sign = v < 0 ? '−' : ''
          return `<strong>${item.name ?? ''}</strong><br/>${sign}$${Math.abs(v).toFixed(1)}B USD`
        }
      },
      xAxis: {
        type: 'category',
        data: [...messages.hyperscalerCategories],
        axisLabel: { interval: 0, rotate: 28, fontSize: 9.5 }
      },
      yAxis: {
        type: 'value',
        name: messages.yAxisBillions,
        axisLabel: { formatter: (val: number) => `$${val}B` }
      },
      series: [
        {
          name: messages.usdBillionsSeries,
          type: 'bar',
          barWidth: '58%',
          data: values.map((v, i) => ({
            value: Number(v.toFixed(1)),
            itemStyle: { color: colors[i] ?? '#94a3b8', opacity: 0.88 }
          })),
          label: {
            show: true,
            position: 'top',
            fontSize: 9.5,
            color: '#e4e4e7',
            formatter: (p: unknown) => {
              const v = Number((p as { value?: number }).value ?? 0)
              return v < 0 ? `-$${Math.abs(v).toFixed(0)}B` : `$${v.toFixed(0)}B`
            }
          }
        }
      ]
    }
  }, [data.hyperscalers, messages])

  const csvRows = useMemo(() => {
    if (view === 'cliometrics') {
      return data.cycles.map((c) => ({
        cycle: c.shortName,
        peak_year: c.peakYear,
        capex_pct_gdp: c.capexPctGdpMid,
        useful_life_years: c.assetUsefulLifeYears,
        equity_drawdown_pct: c.equityDrawdownPct,
        peak_shiller_cape: c.peakShillerCape,
        productivity_lag_years: c.productivityLagYears
      }))
    }
    const h = data.hyperscalers
    return [
      { metric: 'Operating Cash Flow (TTM)', usd_billions: h.ttmOcfUsdB },
      { metric: 'CapEx (TTM)', usd_billions: h.ttmCapexUsdB },
      { metric: 'CapEx (Latest-Q Ann.)', usd_billions: h.latestQAnnCapexUsdB },
      { metric: 'Free Cash Flow (TTM)', usd_billions: h.ttmFcfUsdB },
      { metric: 'SBC-Adj. FCF (TTM)', usd_billions: h.ttmSbcAdjFcfUsdB },
      { metric: 'FCF (Latest-Q Ann.)', usd_billions: h.latestQAnnFcfUsdB },
      { metric: 'Tier 1 Debt', usd_billions: h.tier1DebtUsdB },
      { metric: 'Tier 2 On-BS Obligations', usd_billions: h.tier2OnBsUsdB },
      { metric: 'Tier 3 PV70 Leases+RVG', usd_billions: h.tier3Pv70UsdB },
      { metric: 'Tier 4 Nominal Exposure', usd_billions: h.tier4NominalUsdB }
    ]
  }, [data, view])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 lg:flex-nowrap">
        <span className="font-mono-tabular min-w-0 truncate text-[11px] text-base-content/55">
          {messages.switchHint}
        </span>
        <div className="join shrink-0">
          <button
            type="button"
            onClick={() => setView('cliometrics')}
            aria-pressed={view === 'cliometrics'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'cliometrics' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            {messages.cliometricsTab}
          </button>
          <button
            type="button"
            onClick={() => setView('hyperscalers')}
            aria-pressed={view === 'hyperscalers'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'hyperscalers' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            {messages.hyperscalersTab}
          </button>
        </div>
      </div>

      <HudChart
        title={view === 'cliometrics' ? messages.cliometricsTitle : messages.hyperscalersTitle}
        subtitle={view === 'cliometrics' ? messages.cliometricsSubtitle : messages.hyperscalersSubtitle}
        option={view === 'cliometrics' ? cliometricsOption : hyperscalersOption}
        heightPx={390}
        csvRows={csvRows}
        csvFilename={view === 'cliometrics' ? 'guide-bubble-cliometrics.csv' : 'guide-hyperscaler-cash-leverage.csv'}
        ariaLabel={view === 'cliometrics' ? messages.cliometricsAria : messages.hyperscalersAria}
        sourceBadge={messages.sourceBadge}
      />
    </div>
  )
}

export const InverseMoravecChart = ({
  data,
  messages
}: ChartProps<GuidePayload['brainsRobotics'], MoravecChartMessages>) => {
  const option: EChartsOption = useMemo(() => {
    const physical = data.subsystems.filter((s) => s.isPhysical)
    const symbolic = data.subsystems.filter((s) => !s.isPhysical)
    const formatY = (val: number) => {
      if (val >= 0.5) return messages.yHumanDominant
      if (val <= -0.5) return messages.yAiDominant
      return messages.yMixed
    }
    const formatYears = (yrs: number) => {
      if (yrs >= 1_000_000) return `${Math.round(yrs / 1_000_000)}${messages.millionYearsSuffix}`
      if (yrs >= 1_000) return `${Math.round(yrs / 1_000)}${messages.thousandYearsSuffix}`
      return `${yrs} ${messages.yearsUnit}`
    }
    const labelOf = (id: string, fallback: string) => messages.subsystems[id] ?? fallback

    const moravecLabelLayout: Readonly<
      Record<string, { readonly dy: number; readonly pos: 'top' | 'bottom' | 'left' | 'right' }>
    > = {
      'sub-chemosensory-olfaction-gustation': { dy: 0.34, pos: 'top' },
      'sub-vestibular-balance-gyroscope': { dy: 0.0, pos: 'right' },
      'sub-affective-threat-salience': { dy: -0.34, pos: 'bottom' },
      'sub-hippocampal-spatial-map': { dy: 0.08, pos: 'left' },
      'sub-somatosensory-proprioception-hand': { dy: -0.26, pos: 'left' },
      'sub-auditory-spatial-acoustic': { dy: -0.1, pos: 'right' },
      'sub-vision-ventral-object-face': { dy: 0.14, pos: 'left' },
      'sub-vision-dorsal-intuitive-physics': { dy: 0.34, pos: 'left' },
      'sub-spoken-language-perisylvian': { dy: 0.05, pos: 'top' },
      'sub-inner-speech-articulatory-loop': { dy: 0.18, pos: 'top' },
      'sub-written-text-vwfa-reading': { dy: 0.14, pos: 'right' },
      'sub-symbolic-formal-math-reasoning': { dy: -0.24, pos: 'right' }
    }

    return {
      grid: { left: 96, right: 28, top: 56, bottom: 48 },
      legend: { top: 2, type: 'scroll', data: [messages.physicalLegend, messages.symbolicLegend] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { sub?: GuidePayload['brainsRobotics']['subsystems'][number] } }
          const s = p.data?.sub
          if (!s) return ''
          const parity =
            s.polarity === 'human_dominant'
              ? messages.statusHuman
              : s.polarity === 'silicon_dominant'
                ? messages.statusAi
                : messages.statusMixed
          const ratioLine =
            s.maxRatio !== null ? `<br/>${messages.tooltipRatio}: <b>${s.maxRatio.toLocaleString('en-US')}×</b>` : ''
          return `<strong>${labelOf(s.id, s.shortName)}</strong><br/>${messages.tooltipAge}: <b>${formatYears(s.onsetMidYears)}</b><br/>${messages.tooltipStatus}: <b>${parity}</b>${ratioLine}`
        }
      },
      xAxis: {
        type: 'value',
        name: messages.xAxisAge,
        nameLocation: 'middle',
        nameGap: 28,
        min: 3.1,
        max: 9.8,
        axisLabel: {
          formatter: (val: number) => {
            if (val === 4) return messages.axisTick10k
            if (val === 5) return messages.axisTick100k
            if (val === 6) return messages.axisTick1m
            if (val === 7) return messages.axisTick10m
            if (val === 8) return messages.axisTick100m
            if (val === 9) return messages.axisTick1b
            return ''
          }
        }
      },
      yAxis: {
        type: 'value',
        min: -1.65,
        max: 1.68,
        interval: 1,
        axisLabel: { formatter: formatY, fontSize: 10 }
      },
      series: [
        {
          name: messages.physicalLegend,
          type: 'scatter',
          symbolSize: 14,
          itemStyle: { color: '#34d399', borderColor: '#ecfdf5', borderWidth: 1 },
          label: {
            show: true,
            position: 'top',
            fontSize: 9.5,
            color: '#e4e4e7',
            backgroundColor: 'rgba(10,10,10,0.82)',
            padding: [1, 3],
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: physical.map((s) => {
            const cfg = moravecLabelLayout[s.id] ?? { dy: 0, pos: 'top' as const }
            return {
              name: labelOf(s.id, s.shortName),
              value: [s.log10Onset, s.polarityScore + cfg.dy],
              label: { position: cfg.pos },
              sub: s
            }
          })
        },
        {
          name: messages.symbolicLegend,
          type: 'scatter',
          symbol: 'diamond',
          symbolSize: 14,
          itemStyle: { color: '#22d3ee', borderColor: '#ecfeff', borderWidth: 1 },
          label: {
            show: true,
            position: 'bottom',
            fontSize: 9.5,
            color: '#e4e4e7',
            backgroundColor: 'rgba(10,10,10,0.82)',
            padding: [1, 3],
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: symbolic.map((s) => {
            const cfg = moravecLabelLayout[s.id] ?? { dy: 0, pos: 'bottom' as const }
            return {
              name: labelOf(s.id, s.shortName),
              value: [s.log10Onset, s.polarityScore + cfg.dy],
              label: { position: cfg.pos },
              sub: s
            }
          })
        }
      ]
    }
  }, [data.subsystems, messages])

  const csvRows = useMemo(
    () =>
      data.subsystems.map((s) => ({
        subsystem: s.name,
        onset_years_ago_mid: s.onsetMidYears,
        log10_onset: s.log10Onset,
        polarity: s.polarity,
        physical_actuation: s.isPhysical,
        max_throughput_ratio: s.maxRatio
      })),
    [data.subsystems]
  )

  return (
    <HudChart
      title={messages.title}
      subtitle={messages.subtitle}
      option={option}
      heightPx={370}
      csvRows={csvRows}
      csvFilename="guide-inverse-moravec-subsystems.csv"
      ariaLabel={messages.ariaLabel}
      sourceBadge={messages.sourceBadge}
    />
  )
}

export const RegimeSimplexChart = ({
  data,
  messages
}: ChartProps<GuidePayload['bottlenecksFutures'], RegimesChartMessages>) => {
  const option: EChartsOption = useMemo(() => {
    const categories = data.regimes2030.map((p) => messages.regimeLabels[p.code] ?? `Regime ${p.code}`)
    const d30 = data.regimes2030.map((p) => Number((p.probability * 100).toFixed(1)))
    const d40 = data.regimes2040.map((p) => Number((p.probability * 100).toFixed(1)))

    const makeWhisker = (
      name: string,
      xOffset: number,
      rows: typeof data.regimes2030,
      color: string
    ): SeriesOption => ({
      name,
      type: 'custom',
      silent: true,
      tooltip: { show: false },
      z: 5,
      renderItem: (_params, api) => {
        const xVal = Number(api.value(0))
        const loPt = api.coord([xVal, Number(api.value(1))])
        const hiPt = api.coord([xVal, Number(api.value(2))])
        const lx = loPt[0] ?? 0
        const ly = loPt[1] ?? 0
        const hx = hiPt[0] ?? 0
        const hy = hiPt[1] ?? 0
        return {
          type: 'group',
          children: [
            { type: 'line', shape: { x1: lx, y1: ly, x2: hx, y2: hy }, style: { stroke: color, lineWidth: 1.5 } },
            {
              type: 'line',
              shape: { x1: lx - 4, y1: ly, x2: lx + 4, y2: ly },
              style: { stroke: color, lineWidth: 1.5 }
            },
            {
              type: 'line',
              shape: { x1: hx - 4, y1: hy, x2: hx + 4, y2: hy },
              style: { stroke: color, lineWidth: 1.5 }
            }
          ]
        }
      },
      data: rows.map((p, idx) => [idx + xOffset, Number((p.low * 100).toFixed(1)), Number((p.high * 100).toFixed(1))])
    })

    return {
      grid: { left: 48, right: 18, top: 50, bottom: 40 },
      legend: { top: 2, type: 'scroll', data: [messages.legend2030, messages.legend2040] },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const first = (Array.isArray(params) ? params[0] : undefined) as { dataIndex?: number } | undefined
          const idx = first?.dataIndex ?? 0
          const r30 = data.regimes2030[idx]
          const r40 = data.regimes2040[idx]
          if (!r30 || !r40) return ''
          return [
            `<strong>${messages.regimeLabels[r30.code] ?? `Regime ${r30.code}`}</strong>`,
            `${messages.tooltip2030}: <b>${(r30.probability * 100).toFixed(0)}%</b> [${(r30.low * 100).toFixed(0)}–${(r30.high * 100).toFixed(0)}%]`,
            `${messages.tooltip2040}: <b>${(r40.probability * 100).toFixed(0)}%</b> [${(r40.low * 100).toFixed(0)}–${(r40.high * 100).toFixed(0)}%]`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'category', data: categories, axisLabel: { interval: 0, fontSize: 10 } },
      yAxis: { type: 'value', max: 48, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: messages.legend2030,
          type: 'bar',
          barWidth: '30%',
          barGap: '14%',
          itemStyle: { color: '#22d3ee', opacity: 0.88 },
          data: d30
        },
        {
          name: messages.legend2040,
          type: 'bar',
          barWidth: '30%',
          itemStyle: { color: '#a78bfa', opacity: 0.88 },
          data: d40
        },
        makeWhisker(messages.whisker2030, -0.17, data.regimes2030, '#e4e4e7'),
        makeWhisker(messages.whisker2040, 0.17, data.regimes2040, '#f4f4f5')
      ]
    }
  }, [data.regimes2030, data.regimes2040, messages])

  const csvRows = useMemo(
    () =>
      data.regimes2030.map((p, idx) => {
        const p40 = data.regimes2040[idx]
        return {
          code: p.code,
          name: p.name,
          prob_2030: p.probability,
          low_2030: p.low,
          high_2030: p.high,
          prob_2040: p40?.probability ?? null,
          low_2040: p40?.low ?? null,
          high_2040: p40?.high ?? null
        }
      }),
    [data.regimes2030, data.regimes2040]
  )

  return (
    <HudChart
      title={messages.title}
      subtitle={messages.subtitle}
      option={option}
      heightPx={350}
      csvRows={csvRows}
      csvFilename="guide-regime-probabilities-2030-2040.csv"
      ariaLabel={messages.ariaLabel}
      sourceBadge={messages.sourceBadge}
    />
  )
}

export const ArchetypeScorecardChart = ({
  data,
  messages
}: ChartProps<GuidePayload['playbook'], ArchetypesChartMessages>) => {
  const [view, setView] = useState<'tradeoff' | 'pillars'>('tradeoff')

  const tradeoffOption: EChartsOption = useMemo(() => {
    const resilient = data.archetypes.filter((a) => !a.isNegativeControl)
    const control = data.archetypes.filter((a) => a.isNegativeControl)
    const labelOf = (id: string, fallback: string) => messages.archetypes[id] ?? fallback

    const archLabelLayout: Readonly<
      Record<string, { readonly dx: number; readonly dy: number; readonly pos: 'top' | 'bottom' | 'left' | 'right' }>
    > = {
      'arch-embedded-transaction-rail': { dx: -0.16, dy: 0.12, pos: 'top' },
      'arch-proprietary-data-system-of-record': { dx: 0.08, dy: -0.18, pos: 'bottom' },
      'arch-physical-hardware-coupled': { dx: -0.08, dy: 0.16, pos: 'top' },
      'arch-regulated-liability-verification': { dx: 0.18, dy: -0.16, pos: 'right' },
      'arch-human-trust-curated-network': { dx: 0, dy: 0, pos: 'bottom' },
      'arch-outcome-priced-vertical-agent': { dx: 0, dy: 0, pos: 'bottom' },
      'arch-open-core-protocol-runtime': { dx: 0, dy: 0, pos: 'left' },
      'arch-local-first-sovereign-owned': { dx: 0, dy: 0, pos: 'left' }
    }

    return {
      grid: { left: 58, right: 32, top: 60, bottom: 48 },
      legend: { top: 2, type: 'scroll', data: [messages.viableLegend, messages.controlLegend] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { arch?: GuidePayload['playbook']['archetypes'][number] } }
          const a = p.data?.arch
          if (!a) return ''
          return [
            `<strong>${labelOf(a.id, a.shortName)}</strong>`,
            `${messages.tooltipNonCodeMoat}: <b>${a.nonCodeMoat}/5</b> · ${messages.tooltipOwnership}: <b>${a.ownershipResilience}/5</b>`,
            `${messages.tooltipCodeInsulation}: <b>${a.codeInsulation}/5</b> · ${messages.tooltipDistribution}: <b>${a.distributionCacDefensibility}/5</b>`,
            `${messages.tooltipHorizon}: <b>${a.targetHorizonWindow}</b> · ${messages.tooltipAnalogs}: ${a.activeAnalogs}/${a.totalAnalogs}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'value',
        name: messages.xAxisOwnership,
        nameLocation: 'middle',
        nameGap: 28,
        min: 0.4,
        max: 5.65,
        interval: 1
      },
      yAxis: {
        type: 'value',
        name: messages.yAxisMoat,
        min: 0.5,
        max: 5.7,
        interval: 1
      },
      series: [
        {
          name: messages.viableLegend,
          type: 'scatter',
          symbolSize: (val: number[]) => 16 + (val[2] ?? 3) * 4,
          itemStyle: { color: '#34d399', opacity: 0.88, borderColor: '#ecfdf5', borderWidth: 1.5 },
          label: {
            show: true,
            position: 'top',
            fontSize: 9.5,
            color: '#e4e4e7',
            backgroundColor: 'rgba(10,10,10,0.82)',
            padding: [1, 3],
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: resilient.map((a) => {
            const cfg = archLabelLayout[a.id] ?? { dx: 0, dy: 0, pos: 'top' as const }
            return {
              name: labelOf(a.id, a.shortName),
              value: [a.ownershipResilience + cfg.dx, a.nonCodeMoat + cfg.dy, a.distributionCacDefensibility],
              label: { position: cfg.pos },
              arch: a
            }
          })
        },
        {
          name: messages.controlLegend,
          type: 'scatter',
          symbol: 'rect',
          symbolSize: 22,
          itemStyle: { color: '#fb7185', opacity: 0.95, borderColor: '#fff1f2', borderWidth: 2 },
          label: {
            show: true,
            position: 'right',
            fontSize: 10,
            fontWeight: 'bold',
            color: '#fb7185',
            formatter: messages.controlPointLabel
          },
          data: control.map((a) => ({
            name: labelOf(a.id, a.shortName),
            value: [a.ownershipResilience, a.nonCodeMoat, a.distributionCacDefensibility],
            arch: a
          }))
        }
      ]
    }
  }, [data.archetypes, messages])

  const pillarsOption: EChartsOption = useMemo(() => {
    const names = data.archetypes.map((a) => messages.archetypes[a.id] ?? a.shortName)
    return {
      grid: { left: 12, right: 20, top: 50, bottom: 26, containLabel: true },
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10.5 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'value', min: 0, max: 5, interval: 1 },
      yAxis: {
        type: 'category',
        data: names,
        inverse: true,
        axisLabel: { fontSize: 10, width: 195, overflow: 'break' }
      },
      series: [
        {
          name: messages.seriesCodeInsulation,
          type: 'bar',
          itemStyle: { color: '#22d3ee' },
          data: data.archetypes.map((a) => a.codeInsulation)
        },
        {
          name: messages.seriesNonCodeMoat,
          type: 'bar',
          itemStyle: { color: '#34d399' },
          data: data.archetypes.map((a) => a.nonCodeMoat)
        },
        {
          name: messages.seriesOwnership,
          type: 'bar',
          itemStyle: { color: '#a78bfa' },
          data: data.archetypes.map((a) => a.ownershipResilience)
        },
        {
          name: messages.seriesDistribution,
          type: 'bar',
          itemStyle: { color: '#fbbf24' },
          data: data.archetypes.map((a) => a.distributionCacDefensibility)
        }
      ]
    }
  }, [data.archetypes, messages])

  const csvRows = useMemo(
    () =>
      data.archetypes.map((a) => ({
        archetype: a.name,
        negative_control: a.isNegativeControl,
        code_insulation_1_5: a.codeInsulation,
        non_code_moat_1_5: a.nonCodeMoat,
        ownership_resilience_1_5: a.ownershipResilience,
        distribution_cac_1_5: a.distributionCacDefensibility,
        target_horizon: a.targetHorizonWindow,
        surviving_analogs: `${a.activeAnalogs}/${a.totalAnalogs}`
      })),
    [data.archetypes]
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 lg:flex-nowrap">
        <span className="font-mono-tabular min-w-0 truncate text-[11px] text-base-content/55">
          {messages.switchHint}
        </span>
        <div className="join shrink-0">
          <button
            type="button"
            onClick={() => setView('tradeoff')}
            aria-pressed={view === 'tradeoff'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'tradeoff' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            {messages.tradeoffTab}
          </button>
          <button
            type="button"
            onClick={() => setView('pillars')}
            aria-pressed={view === 'pillars'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'pillars' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            {messages.pillarsTab}
          </button>
        </div>
      </div>

      <HudChart
        title={view === 'tradeoff' ? messages.tradeoffTitle : messages.pillarsTitle}
        subtitle={view === 'tradeoff' ? messages.tradeoffSubtitle : messages.pillarsSubtitle}
        option={view === 'tradeoff' ? tradeoffOption : pillarsOption}
        heightPx={420}
        csvRows={csvRows}
        csvFilename="guide-post-ai-archetypes.csv"
        ariaLabel={view === 'tradeoff' ? messages.tradeoffAria : messages.pillarsAria}
        sourceBadge={messages.sourceBadge}
      />
    </div>
  )
}
