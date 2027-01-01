import { HudChart } from '@components/HudChart'
import type { GuidePayload } from '@data/builders/guide'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useMemo, useState } from 'react'

export const ProgressDeflationChart = ({ data }: { readonly data: GuidePayload['progressChart'] }) => {
  const option: EChartsOption = useMemo(() => {
    const eciSeries = data.eciFrontier.map((pt) => [pt.date, pt.value, pt.name])
    const allHostSeries = data.quarterlyPrices
      .filter((q) => q.allHostUsdM !== null)
      .map((q) => [q.date, q.allHostUsdM, q.allHostModel ?? ''])
    const majorSeries = data.quarterlyPrices
      .filter((q) => q.majorCloudUsdM !== null)
      .map((q) => [q.date, q.majorCloudUsdM])

    return {
      grid: { left: 52, right: 56, top: 44, bottom: 38 },
      legend: { top: 4, textStyle: { fontSize: 11 } },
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
            if (item.seriesName === 'Frontier ECI Score') {
              const name = Array.isArray(item.value) ? String(item.value[2] ?? '') : ''
              lines.push(
                `${item.marker ?? ''}${item.seriesName}: <b>${Number(v).toFixed(1)}</b> ${name ? `(${name})` : ''}`
              )
            } else {
              lines.push(`${item.marker ?? ''}${item.seriesName}: <b>$${Number(v).toFixed(3)}</b> / 1M tokens`)
            }
          }
          return lines.join('<br/>')
        }
      },
      xAxis: { type: 'time' },
      yAxis: [
        {
          type: 'value',
          name: 'ECI Score',
          min: 115,
          max: 185,
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
        },
        {
          type: 'log',
          name: '$/1M tokens',
          min: 0.02,
          max: 50,
          splitLine: { show: false },
          axisLabel: { formatter: (val: number) => `$${val >= 1 ? val.toFixed(0) : val.toFixed(2)}` }
        }
      ],
      series: [
        {
          name: 'Frontier ECI Score',
          type: 'line',
          yAxisIndex: 0,
          smooth: true,
          symbolSize: 6,
          lineStyle: { color: '#22d3ee', width: 2.5 },
          itemStyle: { color: '#22d3ee' },
          data: eciSeries
        },
        {
          name: 'All-Host Price (ECI ≥ 120)',
          type: 'line',
          yAxisIndex: 1,
          smooth: false,
          symbolSize: 6,
          lineStyle: { color: '#34d399', width: 2.5 },
          itemStyle: { color: '#34d399' },
          data: allHostSeries
        },
        {
          name: 'Major-Cloud Price (ECI ≥ 120)',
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
  }, [data])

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
      title="Smarter Models, Collapsing Cost (2023–2026)"
      subtitle={`Frontier ECI ${data.eciStart.toFixed(1)} → ${data.eciLatest.toFixed(1)} vs. ${data.dropFactorAllHostX}× price drop ($${data.firstUsdM.toFixed(2)} → $${data.latestAllHostUsdM.toFixed(4)}/1M tokens, log scale)`}
      option={option}
      heightPx={370}
      csvRows={csvRows}
      csvFilename="guide-progress-vs-price-deflation.csv"
      ariaLabel="Dual-axis chart showing frontier AI capability rising on Epoch Capabilities Index while constant-quality API prices fall 866x on a log scale"
      sourceBadge="Lenses 01 & 03"
    />
  )
}

export const BubbleCliometricsChart = ({ data }: { readonly data: GuidePayload['bubbleForensics'] }) => {
  const [view, setView] = useState<'cliometrics' | 'hyperscalers'>('cliometrics')

  const cliometricsOption: EChartsOption = useMemo(() => {
    const historical = data.cycles.filter((c) => !c.isOngoing)
    const ongoing = data.cycles.filter((c) => c.isOngoing)
    return {
      grid: { left: 56, right: 24, top: 44, bottom: 48 },
      legend: { top: 4, data: ['Past Infrastructure Cycles', 'GenAI Buildout (Ongoing)'] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { cycle?: GuidePayload['bubbleForensics']['cycles'][number] } }
          const c = p.data?.cycle
          if (!c) return ''
          const dd = c.equityDrawdownPct !== null ? `−${c.equityDrawdownPct}%` : 'TBD (ongoing)'
          const cape = c.peakShillerCape !== null ? c.peakShillerCape.toFixed(2) : 'n/a'
          const lag = c.productivityLagYears !== null ? `${c.productivityLagYears} yrs` : 'Unresolved'
          return [
            `<strong>${c.shortName}</strong>`,
            `Asset useful life: <b>${c.assetUsefulLifeYears} yrs</b>`,
            `Peak CapEx: <b>${c.capexPctGdpMid.toFixed(2)}% of GDP</b>`,
            `Sector equity drawdown: <b>${dd}</b>`,
            `Peak Shiller CAPE: ${cape} · Macro lag: ${lag}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'value',
        name: 'Asset Useful Life (years)',
        nameLocation: 'middle',
        nameGap: 28,
        min: 0,
        max: 55
      },
      yAxis: {
        type: 'value',
        name: 'CapEx % of GDP',
        min: 0,
        max: 5.8,
        axisLabel: { formatter: '{value}%' }
      },
      series: [
        {
          name: 'Past Infrastructure Cycles',
          type: 'scatter',
          symbolSize: (val: number[]) => Math.max(18, Math.sqrt(val[2] ?? 40) * 3.8),
          itemStyle: { color: '#94a3b8', opacity: 0.8, borderColor: '#f4f4f5', borderWidth: 1 },
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#a1a1aa',
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: historical.map((c) => ({
            name: c.shortName,
            value: [c.assetUsefulLifeYears, c.capexPctGdpMid, c.equityDrawdownPct ?? 50],
            cycle: c
          }))
        },
        {
          name: 'GenAI Buildout (Ongoing)',
          type: 'scatter',
          symbolSize: 34,
          itemStyle: { color: '#fb7185', opacity: 0.92, borderColor: '#fff1f2', borderWidth: 2 },
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            fontWeight: 'bold',
            color: '#fb7185',
            formatter: 'GenAI (4.5 yr life · 2.19% GDP)'
          },
          data: ongoing.map((c) => ({
            name: c.shortName,
            value: [c.assetUsefulLifeYears, c.capexPctGdpMid, 80],
            cycle: c
          }))
        }
      ]
    }
  }, [data.cycles])

  const hyperscalersOption: EChartsOption = useMemo(() => {
    const h = data.hyperscalers
    const categories = [
      'Operating Cash',
      'TTM CapEx',
      'Q-Ann CapEx',
      'TTM FCF',
      'SBC-Adj FCF',
      'Q-Ann FCF',
      'Tier 1 Debt',
      'Tier 2 On-BS',
      'Tier 3 Leases',
      'Tier 4 Nominal'
    ]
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
      grid: { left: 60, right: 20, top: 28, bottom: 64 },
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
      xAxis: { type: 'category', data: categories, axisLabel: { rotate: 28, fontSize: 10 } },
      yAxis: {
        type: 'value',
        name: '$B USD',
        axisLabel: { formatter: (val: number) => `$${val}B` }
      },
      series: [
        {
          name: 'USD Billions',
          type: 'bar',
          barWidth: '58%',
          data: values.map((v, i) => ({
            value: Number(v.toFixed(1)),
            itemStyle: { color: colors[i] ?? '#94a3b8', opacity: 0.88 }
          })),
          label: {
            show: true,
            position: 'top',
            fontSize: 9,
            color: '#a1a1aa',
            formatter: (p: unknown) => {
              const v = Number((p as { value?: number }).value ?? 0)
              return v < 0 ? `-$${Math.abs(v).toFixed(0)}B` : `$${v.toFixed(0)}B`
            }
          }
        }
      ]
    }
  }, [data.hyperscalers])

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[11px] text-base-content/55">
          Switch view to inspect history vs. today&apos;s cash-flow &amp; debt stack:
        </span>
        <div className="join">
          <button
            type="button"
            onClick={() => setView('cliometrics')}
            aria-pressed={view === 'cliometrics'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'cliometrics' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            1840–2026 Bubbles
          </button>
          <button
            type="button"
            onClick={() => setView('hyperscalers')}
            aria-pressed={view === 'hyperscalers'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'hyperscalers' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            5-Hyperscaler Stack
          </button>
        </div>
      </div>

      <HudChart
        title={
          view === 'cliometrics'
            ? 'Historical Tech Bubbles: CapEx Size vs. Asset Lifespan (8 Cycles)'
            : 'Big-5 Hyperscalers: Cash Flow, CapEx & 4-Tier Leverage Ladder ($B)'
        }
        subtitle={
          view === 'cliometrics'
            ? 'Railways lasted 50 years, fiber lasted 25 — AI GPUs depreciate in ~4.5 years (bubble size = historical drawdown %)'
            : `TTM Revenue $${data.hyperscalers.ttmRevenueUsdB.toFixed(0)}B · TTM CapEx/D&A ${data.hyperscalers.ttmCapexToDa}× · NVDA backstops +$${data.hyperscalers.nvdaBackstopsUsdB.toFixed(0)}B separate`
        }
        option={view === 'cliometrics' ? cliometricsOption : hyperscalersOption}
        heightPx={390}
        csvRows={csvRows}
        csvFilename={view === 'cliometrics' ? 'guide-bubble-cliometrics.csv' : 'guide-hyperscaler-cash-leverage.csv'}
        ariaLabel={
          view === 'cliometrics'
            ? 'Scatter chart comparing 8 historical infrastructure buildout bubbles by asset useful life and CapEx as a percentage of GDP'
            : 'Bar chart showing the 5 hyperscalers operating cash flow, capital expenditure, free cash flow, and 4-tier debt and lease ladder in billions'
        }
        sourceBadge="Lens 06 · Capital"
      />
    </div>
  )
}

export const InverseMoravecChart = ({ data }: { readonly data: GuidePayload['brainsRobotics'] }) => {
  const option: EChartsOption = useMemo(() => {
    const physical = data.subsystems.filter((s) => s.isPhysical)
    const symbolic = data.subsystems.filter((s) => !s.isPhysical)
    const formatY = (val: number) => {
      if (val >= 0.5) return 'Human\ndominant'
      if (val <= -0.5) return 'AI\ndominant'
      return 'Mixed'
    }
    const formatYears = (yrs: number) => {
      if (yrs >= 1_000_000) return `${Math.round(yrs / 1_000_000)}M yrs`
      if (yrs >= 1_000) return `${Math.round(yrs / 1_000)}k yrs`
      return `${yrs} yrs`
    }

    return {
      grid: { left: 78, right: 24, top: 44, bottom: 48 },
      legend: { top: 4, data: ['Physical / Embodied Circuits (6)', 'Symbolic / Perceptual Circuits (6)'] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { sub?: GuidePayload['brainsRobotics']['subsystems'][number] } }
          const s = p.data?.sub
          if (!s) return ''
          const parity =
            s.polarity === 'human_dominant'
              ? 'Human dominant'
              : s.polarity === 'silicon_dominant'
                ? 'AI / silicon dominant'
                : 'Mixed / transitional'
          const ratioLine =
            s.maxRatio !== null ? `<br/>Max throughput ratio: <b>${s.maxRatio.toLocaleString('en-US')}×</b>` : ''
          return `<strong>${s.name}</strong><br/>Evolutionary age: <b>${formatYears(s.onsetMidYears)}</b><br/>Status: <b>${parity}</b>${ratioLine}`
        }
      },
      xAxis: {
        type: 'value',
        name: 'Evolutionary Age (log₁₀ years ago)',
        nameLocation: 'middle',
        nameGap: 28,
        min: 3.3,
        max: 9.1,
        axisLabel: {
          formatter: (val: number) => {
            if (val === 4) return '10k yr'
            if (val === 5) return '100k yr'
            if (val === 6) return '1M yr'
            if (val === 7) return '10M yr'
            if (val === 8) return '100M yr'
            if (val === 9) return '1B yr'
            return ''
          }
        }
      },
      yAxis: {
        type: 'value',
        min: -1.45,
        max: 1.45,
        interval: 1,
        axisLabel: { formatter: formatY, fontSize: 10 }
      },
      series: [
        {
          name: 'Physical / Embodied Circuits (6)',
          type: 'scatter',
          symbolSize: 16,
          itemStyle: { color: '#34d399', borderColor: '#ecfdf5', borderWidth: 1 },
          label: {
            show: true,
            position: 'top',
            fontSize: 9.5,
            color: '#a1a1aa',
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: physical.map((s, idx) => ({
            name: s.shortName,
            value: [s.log10Onset, s.polarityScore + (idx % 2 === 0 ? 0.14 : -0.14)],
            sub: s
          }))
        },
        {
          name: 'Symbolic / Perceptual Circuits (6)',
          type: 'scatter',
          symbol: 'diamond',
          symbolSize: 16,
          itemStyle: { color: '#22d3ee', borderColor: '#ecfeff', borderWidth: 1 },
          label: {
            show: true,
            position: 'bottom',
            fontSize: 9.5,
            color: '#a1a1aa',
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: symbolic.map((s, idx) => ({
            name: s.shortName,
            value: [s.log10Onset, s.polarityScore + (idx % 2 === 0 ? 0.12 : -0.12)],
            sub: s
          }))
        }
      ]
    }
  }, [data.subsystems])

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
      title="Inverse-Moravec Law: Why Old Brain Skills Resist AI (12 Subsystems)"
      subtitle={`5.02 orders of magnitude (5k → 520M yrs) · Spearman ρ = +${data.spearmanRho.toFixed(3)} · p = ${data.oneSidedP} · 2-factor R² = ${data.twoFactorR2.toFixed(3)}`}
      option={option}
      heightPx={370}
      csvRows={csvRows}
      csvFilename="guide-inverse-moravec-subsystems.csv"
      ariaLabel="Scatter chart plotting evolutionary age of 12 human brain subsystems against whether humans or AI currently dominate"
      sourceBadge="Lens 10 · Cognition"
    />
  )
}

export const RegimeSimplexChart = ({ data }: { readonly data: GuidePayload['bottlenecksFutures'] }) => {
  const option: EChartsOption = useMemo(() => {
    const labels: Readonly<Record<string, string>> = {
      A: 'A · Fast Takeoff',
      B: 'B · Jagged Tool AI',
      C: 'C · Multi-Wave',
      D: 'D · Physical Limits',
      E: 'E · Bubble Reset'
    }
    const categories = data.regimes2030.map((p) => labels[p.code] ?? `Regime ${p.code}`)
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
      grid: { left: 46, right: 16, top: 40, bottom: 38 },
      legend: { top: 2, data: ['By 2030', 'By 2040'] },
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
            `<strong>Regime ${r30.code} · ${r30.name}</strong>`,
            `2030 odds: <b>${(r30.probability * 100).toFixed(0)}%</b> [${(r30.low * 100).toFixed(0)}–${(r30.high * 100).toFixed(0)}%]`,
            `2040 odds: <b>${(r40.probability * 100).toFixed(0)}%</b> [${(r40.low * 100).toFixed(0)}–${(r40.high * 100).toFixed(0)}%]`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'category', data: categories, axisLabel: { fontSize: 10.5 } },
      yAxis: { type: 'value', max: 48, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'By 2030',
          type: 'bar',
          barWidth: '30%',
          barGap: '14%',
          itemStyle: { color: '#22d3ee', opacity: 0.88 },
          data: d30
        },
        {
          name: 'By 2040',
          type: 'bar',
          barWidth: '30%',
          itemStyle: { color: '#a78bfa', opacity: 0.88 },
          data: d40
        },
        makeWhisker('2030 band', -0.17, data.regimes2030, '#e4e4e7'),
        makeWhisker('2040 band', 0.17, data.regimes2040, '#f4f4f5')
      ]
    }
  }, [data.regimes2030, data.regimes2040])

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
      title="Five Competing AI Futures — Preregistered Odds (2030 vs. 2040)"
      subtitle="Mutually exclusive probabilities sum to 100% · whiskers show uncertainty bands · future Brier-scored priors (E5)"
      option={option}
      heightPx={350}
      csvRows={csvRows}
      csvFilename="guide-regime-probabilities-2030-2040.csv"
      ariaLabel="Grouped bar chart comparing 2030 and 2040 probabilities for five competing AI future regimes A through E"
      sourceBadge="Lenses 07 & 14"
    />
  )
}

export const ArchetypeScorecardChart = ({ data }: { readonly data: GuidePayload['playbook'] }) => {
  const [view, setView] = useState<'tradeoff' | 'pillars'>('tradeoff')

  const tradeoffOption: EChartsOption = useMemo(() => {
    const resilient = data.archetypes.filter((a) => !a.isNegativeControl)
    const control = data.archetypes.filter((a) => a.isNegativeControl)

    return {
      grid: { left: 56, right: 28, top: 44, bottom: 48 },
      legend: { top: 4, data: ['Viable Archetypes (8)', 'Negative Control (Trap)'] },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { arch?: GuidePayload['playbook']['archetypes'][number] } }
          const a = p.data?.arch
          if (!a) return ''
          return [
            `<strong>${a.name}</strong>`,
            `Non-Code Moat: <b>${a.nonCodeMoat}/5</b> · Ownership Resilience: <b>${a.ownershipResilience}/5</b>`,
            `Code Insulation: <b>${a.codeInsulation}/5</b> · Distribution/CAC: <b>${a.distributionCacDefensibility}/5</b>`,
            `Peak horizon: <b>${a.targetHorizonWindow}</b> · Analogs surviving: ${a.activeAnalogs}/${a.totalAnalogs}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'value',
        name: 'User Ownership Sovereignty (1–5)',
        nameLocation: 'middle',
        nameGap: 28,
        min: 0.5,
        max: 5.5,
        interval: 1
      },
      yAxis: {
        type: 'value',
        name: 'Non-Code Moat (1–5)',
        min: 0.5,
        max: 5.5,
        interval: 1
      },
      series: [
        {
          name: 'Viable Archetypes (8)',
          type: 'scatter',
          symbolSize: (val: number[]) => 16 + (val[2] ?? 3) * 4,
          itemStyle: { color: '#34d399', opacity: 0.88, borderColor: '#ecfdf5', borderWidth: 1.5 },
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#e4e4e7',
            formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? ''
          },
          data: resilient.map((a, idx) => ({
            name: a.shortName,
            value: [
              a.ownershipResilience + (idx % 2 === 0 ? -0.1 : 0.1),
              a.nonCodeMoat + (idx % 3 === 0 ? -0.1 : idx % 3 === 1 ? 0.1 : 0),
              a.distributionCacDefensibility
            ],
            arch: a
          }))
        },
        {
          name: 'Negative Control (Trap)',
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
            formatter: 'Thin AI Wrapper [1,1,1,1]'
          },
          data: control.map((a) => ({
            name: a.shortName,
            value: [a.ownershipResilience, a.nonCodeMoat, a.distributionCacDefensibility],
            arch: a
          }))
        }
      ]
    }
  }, [data.archetypes])

  const pillarsOption: EChartsOption = useMemo(() => {
    const names = data.archetypes.map((a) => a.shortName)
    return {
      grid: { left: 132, right: 20, top: 38, bottom: 26 },
      legend: { top: 2, textStyle: { fontSize: 10.5 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'value', min: 0, max: 5, interval: 1 },
      yAxis: { type: 'category', data: names, inverse: true, axisLabel: { fontSize: 10 } },
      series: [
        {
          name: 'Code Insulation',
          type: 'bar',
          itemStyle: { color: '#22d3ee' },
          data: data.archetypes.map((a) => a.codeInsulation)
        },
        {
          name: 'Non-Code Moat',
          type: 'bar',
          itemStyle: { color: '#34d399' },
          data: data.archetypes.map((a) => a.nonCodeMoat)
        },
        {
          name: 'Ownership Resilience',
          type: 'bar',
          itemStyle: { color: '#a78bfa' },
          data: data.archetypes.map((a) => a.ownershipResilience)
        },
        {
          name: 'Distribution / CAC',
          type: 'bar',
          itemStyle: { color: '#fbbf24' },
          data: data.archetypes.map((a) => a.distributionCacDefensibility)
        }
      ]
    }
  }, [data.archetypes])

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[11px] text-base-content/55">
          Zero single pooled score — every pillar stays separate (`pooledArchetypeScore: null`):
        </span>
        <div className="join">
          <button
            type="button"
            onClick={() => setView('tradeoff')}
            aria-pressed={view === 'tradeoff'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'tradeoff' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            Moat vs. Ownership
          </button>
          <button
            type="button"
            onClick={() => setView('pillars')}
            aria-pressed={view === 'pillars'}
            className={`btn btn-xs join-item font-mono-tabular ${view === 'pillars' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
          >
            4-Pillar Bars
          </button>
        </div>
      </div>

      <HudChart
        title={
          view === 'tradeoff'
            ? '9 Post-AI Builder Archetypes: Moat Durability vs. User Ownership'
            : '9 Post-AI Builder Archetypes: 4-Pillar Defensibility Profile (1–5)'
        }
        subtitle={
          view === 'tradeoff'
            ? `Bubble size = distribution/CAC defensibility · ${data.analogSurvivorCount}/${data.analogTotalCount} historical analogs survived · thin wrappers sit alone at [1,1,1,1]`
            : 'No single archetype wins all 4 pillars — choose deliberately between rail/liability moats and user sovereignty'
        }
        option={view === 'tradeoff' ? tradeoffOption : pillarsOption}
        heightPx={view === 'tradeoff' ? 390 : 440}
        csvRows={csvRows}
        csvFilename="guide-post-ai-archetypes.csv"
        ariaLabel={
          view === 'tradeoff'
            ? 'Scatter chart plotting 9 post-AI software business archetypes by user ownership sovereignty and non-code moat durability'
            : 'Horizontal grouped bar chart showing 4 separate 1-to-5 defensibility scores for all 9 post-AI software archetypes'
        }
        sourceBadge="Lens 13 · Archetypes"
      />
    </div>
  )
}
