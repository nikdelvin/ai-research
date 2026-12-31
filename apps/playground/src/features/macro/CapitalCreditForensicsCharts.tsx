import { HudChart } from '@components/HudChart'
import type { MacroPayload } from '@data/builders/macro'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  computeGpuBreakevenSimulation,
  unpackAntitrust,
  unpackDeals,
  unpackDemandScorecard,
  unpackGpuSpot,
  unpackMacroSeries,
  unpackPatienceEvents,
  unpackSbcAnnual
} from './macro-engine'
import { CAP_VIEWS, type CapView, readUrlParam, writeUrlParam } from './url-state'

interface CapitalCreditForensicsChartsProps {
  readonly data: MacroPayload
}

export const CapitalCreditForensicsCharts = ({ data }: CapitalCreditForensicsChartsProps) => {
  const [capView, setCapView] = useState<CapView>('gpu')
  const [baseId, setBaseId] = useState<string>('h5_ttm_capex')
  const [siliconLifeYears, setSiliconLifeYears] = useState<number>(4.5)
  const [waccPct, setWaccPct] = useState<number>(10)
  const [siliconSharePct, setSiliconSharePct] = useState<number>(75)
  const [grossMarginPct, setGrossMarginPct] = useState<number>(60)

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      setCapView(readUrlParam(params, 'capView', CAP_VIEWS, 'gpu'))
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [])

  const gpuSpot = useMemo(() => unpackGpuSpot(data.capital.gpuSpot, data.dicts), [data.capital.gpuSpot, data.dicts])
  const deals = useMemo(() => unpackDeals(data.capital.deals, data.dicts), [data.capital.deals, data.dicts])
  const sbcAnnual = useMemo(
    () => unpackSbcAnnual(data.capital.sbcAnnual, data.dicts),
    [data.capital.sbcAnnual, data.dicts]
  )
  const antitrust = useMemo(
    () => unpackAntitrust(data.capital.antitrust, data.dicts),
    [data.capital.antitrust, data.dicts]
  )
  const patienceEvents = useMemo(
    () => unpackPatienceEvents(data.capital.patience.events, data.dicts),
    [data.capital.patience.events, data.dicts]
  )
  const macroSeries = useMemo(() => unpackMacroSeries(data.capital.macroSeries), [data.capital.macroSeries])
  const demandRows = useMemo(
    () => unpackDemandScorecard(data.capital.demand.scorecard, data.dicts),
    [data.capital.demand.scorecard, data.dicts]
  )

  const selectedBase = useMemo(
    () =>
      data.capital.gpuLifecycle.breakevenBases.find((b) => b.baseId === baseId) ??
      data.capital.gpuLifecycle.breakevenBases[0] ?? {
        baseId: 'h5_ttm_capex',
        baseLabel: '5-Hyperscaler TTM CapEx',
        capitalBaseUsdB: data.capital.fiveHyperscalers.ttmCapexUsdB,
        capitalKind: 'flow_annual'
      },
    [baseId, data.capital.fiveHyperscalers.ttmCapexUsdB, data.capital.gpuLifecycle.breakevenBases]
  )

  const sim = useMemo(
    () =>
      computeGpuBreakevenSimulation({
        capitalBaseUsdB: selectedBase.capitalBaseUsdB,
        siliconSharePct,
        siliconLifeYears,
        waccPct,
        grossMarginPct,
        ttmGaapDaUsdB: data.capital.gpuLifecycle.ttmGaapDaUsdB,
        usGdpUsdB: data.capital.gpuLifecycle.usGdpUsdB,
        usCoeUsdB: data.capital.gpuLifecycle.usCoeUsdB
      }),
    [
      data.capital.gpuLifecycle.ttmGaapDaUsdB,
      data.capital.gpuLifecycle.usCoeUsdB,
      data.capital.gpuLifecycle.usGdpUsdB,
      grossMarginPct,
      selectedBase.capitalBaseUsdB,
      siliconLifeYears,
      siliconSharePct,
      waccPct
    ]
  )

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (capView === 'nvda') {
      const matrix = data.capital.nvidiaStress.stressMatrix.filter((s) => s.basePct === 48)
      const pullbacks = [...new Set(matrix.map((m) => m.pullbackPct))].sort((a, b) => a - b)
      const shifts = [...new Set(matrix.map((m) => m.asicShiftPp))].sort((a, b) => a - b)
      const heatData = matrix.map((m) => [
        pullbacks.indexOf(m.pullbackPct),
        shifts.indexOf(m.asicShiftPp),
        m.ebitdaDeltaPct
      ])
      return {
        title: 'NVIDIA EBITDA Stress Matrix (48% Mega-Buyer Base, Δ% vs $243.3B)',
        subtitle: `Q3 DC ann. $${data.capital.nvidiaStress.q3DcAnnUsdB}B (${data.capital.nvidiaStress.q3DcSharePct}%) · ASIC 3.32× cheaper/H100e.`,
        sourceBadge: 'macro-audit · ASC 280',
        csvName: 'macro-nvda-stress-matrix.csv',
        csvRows: data.capital.nvidiaStress.stressMatrix.map((s) => ({
          mega_buyer_base_pct: s.basePct,
          pullback_pct: s.pullbackPct,
          asic_shift_pp: s.asicShiftPp,
          margin_hit_bps: s.marginHitBps,
          rev_usd_b: s.revUsdB,
          rev_delta_pct: s.revDeltaPct,
          ebitda_usd_b: s.ebitdaUsdB,
          ebitda_delta_pct: s.ebitdaDeltaPct
        })),
        option: {
          animationDuration: 240,
          tooltip: {
            position: 'top',
            formatter: (params: unknown) => {
              const p = params as { value?: readonly [number, number, number] }
              const [px, py, val] = p.value ?? [0, 0, 0]
              return `Buyer pullback: -${pullbacks[px] ?? 0}%<br/>ASIC shift: +${shifts[py] ?? 0}pp<br/>EBITDA Δ: ${val}%`
            }
          },
          grid: { left: 72, right: 64, top: 24, bottom: 48 },
          xAxis: {
            type: 'category',
            name: 'Buyer Pullback',
            nameLocation: 'middle',
            nameGap: 28,
            data: pullbacks.map((p) => `-${p}%`)
          },
          yAxis: { type: 'category', name: 'ASIC Shift', data: shifts.map((s) => `+${s}pp`) },
          visualMap: {
            min: -70,
            max: 0,
            calculable: false,
            orient: 'vertical',
            right: 8,
            top: 'center',
            inRange: { color: ['#fb7185', '#fbbf24', '#16161b'] },
            textStyle: { color: '#a1a1aa', fontSize: 9 }
          },
          series: [
            {
              type: 'heatmap',
              data: heatData,
              label: {
                show: true,
                fontSize: 10,
                color: '#f4f4f5',
                formatter: (p: unknown) =>
                  `${((p as { value?: readonly [number, number, number] }).value?.[2] ?? 0).toFixed(1)}%`
              }
            }
          ]
        }
      }
    }

    if (capView === 'patience') {
      const cohorts = data.capital.patience.summary.cohorts
      return {
        title: 'Quarterly CapEx-Guidance Patience Thermometer (n=22 Events)',
        subtitle: `2026 maintained +10.99% vs raised -5.28% (5d, p=0.0083) · Meta 12/19 (63.16%).`,
        sourceBadge: 'v_investor_patience_thermometer',
        csvName: 'macro-patience-events.csv',
        csvRows: patienceEvents.map((e) => ({
          org: e.org,
          period: e.period,
          fiscal_period: e.fiscalPeriod,
          direction: e.direction,
          reaction_1d_pct: e.r1dPct,
          reaction_5d_pct: e.r5dPct,
          trailing_pe: e.trailingPe
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 52, right: 24, top: 44, bottom: 42 },
          xAxis: {
            type: 'category',
            data: cohorts.map((c) => `${c.label} (n=${c.count})`),
            axisLabel: { fontSize: 10 }
          },
          yAxis: { type: 'value', name: 'Mean Return (%)', axisLabel: { formatter: (v: number) => `${v}%` } },
          series: [
            {
              name: 'Mean 1d (%)',
              type: 'bar',
              data: cohorts.map((c) => c.mean1dPct),
              itemStyle: { color: '#22d3ee' }
            },
            { name: 'Mean 5d (%)', type: 'bar', data: cohorts.map((c) => c.mean5dPct), itemStyle: { color: '#fb7185' } }
          ]
        }
      }
    }

    if (capView === 'credit') {
      const netRows = deals.filter((d) => d.includeInNetPool)
      return {
        title: 'Non-Overlapping Net Contingent Off-BS Pool ($271.10B, 8 Deals)',
        subtitle: `Separate from $${data.meta.grossInsurerChannelUsdB}B insurer & $${data.meta.grossPcDcChannelUsdB}B PC DC channels · 93.75× NAIC/SII.`,
        sourceBadge: 'v_private_credit_contagion',
        csvName: 'macro-net-contingent-pool.csv',
        csvRows: netRows.map((d) => ({
          deal_id: d.dealId,
          sponsor: d.sponsor,
          name: d.name,
          net_off_bs_usd_b: d.netOffBsUsdB,
          principal_usd_b: d.principalUsdB,
          status: d.status
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 190, right: 32, top: 24, bottom: 32 },
          xAxis: { type: 'value', name: 'USD ($B)', axisLabel: { formatter: (v: number) => `$${v}` } },
          yAxis: {
            type: 'category',
            data: [...netRows].reverse().map((d) => `${d.sponsor} · ${d.name.slice(0, 22)}`),
            axisLabel: { fontSize: 9 }
          },
          series: [
            {
              name: 'Net Off-BS ($B)',
              type: 'bar',
              data: [...netRows].reverse().map((d) => d.netOffBsUsdB ?? 0),
              itemStyle: { color: '#fbbf24' }
            }
          ]
        }
      }
    }

    if (capView === 'sbc') {
      const latestByOrg = new Map<string, (typeof sbcAnnual)[number]>()
      for (const row of sbcAnnual) {
        const prev = latestByOrg.get(row.org)
        if (!prev || row.fiscalPeriod.localeCompare(prev.fiscalPeriod) > 0) {
          latestByOrg.set(row.org, row)
        }
      }
      const rows = [...latestByOrg.values()].sort((a, b) => (b.sbcUsdB ?? 0) - (a.sbcUsdB ?? 0))
      return {
        title: 'Annual SBC vs. FCF vs. SBC-Adjusted FCF ($B, Latest FY)',
        subtitle: `43 annual rows · ${data.meta.reverseAcquihireCount} acquihires ($${data.meta.reverseAcquihireUsdB}B) · ${data.meta.secondaryTenderCount} tenders ($${data.meta.secondaryTenderUsdB}B) · ${antitrust.length} rulings.`,
        sourceBadge: 'v_governance_forensics_sbc',
        csvName: 'macro-sbc-annual.csv',
        csvRows: sbcAnnual.map((r) => ({
          org: r.org,
          fiscal_period: r.fiscalPeriod,
          rev_b: r.revUsdB,
          ocf_b: r.ocfUsdB,
          capex_b: r.capexUsdB,
          fcf_b: r.fcfUsdB,
          sbc_b: r.sbcUsdB,
          buybacks_b: r.buybacksUsdB,
          sbc_adj_fcf_b: r.sbcAdjFcfUsdB
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 56, right: 24, top: 44, bottom: 36 },
          xAxis: {
            type: 'category',
            data: rows.map((r) => `${r.org} (${r.fiscalPeriod})`),
            axisLabel: { fontSize: 10 }
          },
          yAxis: { type: 'value', name: 'USD ($B)', axisLabel: { formatter: (v: number) => `$${v}` } },
          series: [
            { name: 'FCF ($B)', type: 'bar', data: rows.map((r) => r.fcfUsdB), itemStyle: { color: '#34d399' } },
            { name: 'SBC ($B)', type: 'bar', data: rows.map((r) => r.sbcUsdB), itemStyle: { color: '#fbbf24' } },
            {
              name: 'SBC-Adj FCF ($B)',
              type: 'bar',
              data: rows.map((r) => r.sbcAdjFcfUsdB),
              itemStyle: { color: '#fb7185' }
            }
          ]
        }
      }
    }

    if (capView === 'demand') {
      return {
        title: 'US BEA ICT Share & Labor-Share (COE/GDP) 1990–2026-Q3',
        subtitle: `ICT 5.382% (+0.92pp vs 2000-Q4) · COE/GDP 49.754% (−78.9 bps/yr = ${data.capital.demand.aiRampVsPre2019CoeGdp}×).`,
        sourceBadge: 'v_macro_capex_and_labor_share',
        csvName: 'macro-bea-labor-share.csv',
        csvRows: macroSeries.map((m) => ({
          period: m.period,
          ict_pct_gdp: m.ictPctGdp,
          computers_plus_dc_pct_gdp: m.compPlusDcPctGdp,
          coe_pct_gdp: m.coePctGdp,
          coe_pct_gdi: m.coePctGdi,
          bls_labor_idx: m.blsLaborIdx
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis' },
          dataZoom: [{ type: 'inside' }, { type: 'slider', height: 18, bottom: 4 }],
          grid: { left: 52, right: 52, top: 40, bottom: 52 },
          xAxis: { type: 'category', data: macroSeries.map((m) => m.period), axisLabel: { fontSize: 10 } },
          yAxis: [
            {
              type: 'value',
              name: 'COE / GDP (%)',
              min: 47,
              max: 59,
              axisLabel: { formatter: (v: number) => `${v}%` }
            },
            { type: 'value', name: 'ICT / GDP (%)', min: 0, max: 6.5, axisLabel: { formatter: (v: number) => `${v}%` } }
          ],
          series: [
            {
              name: 'COE % GDP',
              type: 'line',
              showSymbol: false,
              data: macroSeries.map((m) => m.coePctGdp),
              lineStyle: { color: '#fb7185', width: 2 }
            },
            {
              name: 'ICT % GDP',
              type: 'line',
              yAxisIndex: 1,
              showSymbol: false,
              data: macroSeries.map((m) => m.ictPctGdp),
              lineStyle: { color: '#22d3ee', width: 2 }
            },
            {
              name: 'Computers+DC %',
              type: 'line',
              yAxisIndex: 1,
              showSymbol: false,
              data: macroSeries.map((m) => m.compPlusDcPctGdp),
              lineStyle: { color: '#34d399', width: 1.5, type: 'dashed' }
            }
          ]
        }
      }
    }

    // Default: GPU spot-price salvage decay (on-demand vs spot discounts + $/H100e-hr)
    const cw = data.capital.gpuLifecycle.coreweaveDiscounts
    return {
      title: 'Empirical GPU Spot-Rental Salvage Discounts (CoreWeave & AWS)',
      subtitle: `${gpuSpot.length} rows (284 cloud + 11 secondary) · CoreWeave -63.6% to -71.3% OD→spot.`,
      sourceBadge: 'v_gpu_spot_depreciation',
      csvName: 'macro-gpu-spot-salvage.csv',
      csvRows: gpuSpot.map((g) => ({
        kind: g.kind,
        host: g.host,
        observed_at: g.observedAt,
        generation: g.generation,
        tier: g.tier,
        hourly_usd: g.hourlyUsd,
        secondary_usd: g.secondaryUsd,
        usd_per_h100e_hr: g.usdPerH100eHr
      })),
      option: {
        animationDuration: 240,
        legend: { top: 4, right: 12 },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 52, right: 52, top: 44, bottom: 36 },
        xAxis: { type: 'category', data: cw.map((c) => c.gpuGeneration), axisLabel: { fontSize: 10 } },
        yAxis: [
          { type: 'value', name: '$/GPU-hr', axisLabel: { formatter: (v: number) => `$${v}` } },
          { type: 'value', name: 'Discount (%)', min: -90, max: 0, axisLabel: { formatter: (v: number) => `${v}%` } }
        ],
        series: [
          {
            name: 'On-Demand ($/hr)',
            type: 'bar',
            data: cw.map((c) => c.onDemandUsd),
            itemStyle: { color: '#22d3ee' }
          },
          { name: 'Spot ($/hr)', type: 'bar', data: cw.map((c) => c.spotUsd), itemStyle: { color: '#34d399' } },
          {
            name: 'OD→Spot Disc (%)',
            type: 'line',
            yAxisIndex: 1,
            data: cw.map((c) => c.discountPct),
            lineStyle: { color: '#fb7185', width: 2 },
            itemStyle: { color: '#fb7185' }
          }
        ]
      }
    }
  }, [antitrust.length, capView, data, deals, gpuSpot, macroSeries, patienceEvents, sbcAnnual])

  const acqRows = useMemo(() => deals.filter((d) => d.dealType === 'reverse_acquihire_license_hire'), [deals])

  return (
    <div className="flex flex-col gap-3">
      <div role="alert" className="alert alert-soft alert-warning py-2 text-xs">
        <span className="font-mono-tabular text-[11px]">{data.meta.academicDisclaimer}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {(
            [
              ['gpu', `GPU Salvage (${data.meta.gpuSpotCount})`],
              ['nvda', 'NVDA Stress (ASC 280)'],
              ['patience', `Patience (n=${data.meta.patienceEventCount})`],
              ['credit', 'Private Credit ($271B)'],
              ['sbc', `SBC & M&A (${data.meta.sbcAnnualCount})`],
              ['demand', `Demand (${demandRows.length})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${capView === key ? 'btn-warning' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setCapView(key)
                writeUrlParam('capView', key, 'gpu')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {capView === 'patience' && (
          <span className="badge badge-outline badge-xs font-mono-tabular border-error/50 text-error">
            Confounder: Meta = {data.capital.patience.summary.metaRaisedShare.metaCount}/
            {data.capital.patience.summary.metaRaisedShare.totalRaised} (
            {data.capital.patience.summary.metaRaisedShare.sharePct}%) raised events
          </span>
        )}
      </div>

      <div className={`grid grid-cols-1 gap-4 ${capView === 'gpu' ? 'xl:grid-cols-12' : ''}`}>
        <div className={capView === 'gpu' ? 'xl:col-span-7' : ''}>
          <HudChart
            option={option}
            heightPx={360}
            title={title}
            subtitle={subtitle}
            sourceBadge={sourceBadge}
            ariaLabel={title}
            csvRows={csvRows}
            csvFilename={csvName}
          />
        </div>

        {capView === 'gpu' && (
          <section className="relative flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-5">
            <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
            <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-base-content">3–6 yr GPU Breakeven Simulator</h3>
              <span className="badge badge-outline badge-xs font-mono-tabular border-warning/45 text-warning">
                E5_STRUCTURAL_ESTIMATE
              </span>
            </div>

            <div className="flex flex-col gap-2 text-[11px]">
              <label className="flex flex-col gap-1">
                <span className="font-mono-tabular text-base-content/65">Capital Base</span>
                <select
                  className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
                  value={baseId}
                  onChange={(e) => setBaseId(e.target.value)}
                >
                  {data.capital.gpuLifecycle.breakevenBases.map((b) => (
                    <option key={b.baseId} value={b.baseId}>
                      {b.baseLabel} (${b.capitalBaseUsdB.toFixed(1)}B)
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-0.5">
                <div className="font-mono-tabular flex justify-between text-base-content/70">
                  <span>Silicon Useful Life</span>
                  <span className="text-primary">{siliconLifeYears.toFixed(1)} yr</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={6}
                  step={0.5}
                  value={siliconLifeYears}
                  onChange={(e) => setSiliconLifeYears(Number(e.target.value))}
                  className="range range-xs range-primary"
                />
              </label>

              <label className="flex flex-col gap-0.5">
                <div className="font-mono-tabular flex justify-between text-base-content/70">
                  <span>WACC (CRF Cost of Capital)</span>
                  <span className="text-warning">{waccPct}%</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={14}
                  step={1}
                  value={waccPct}
                  onChange={(e) => setWaccPct(Number(e.target.value))}
                  className="range range-xs range-warning"
                />
              </label>

              <label className="flex flex-col gap-0.5">
                <div className="font-mono-tabular flex justify-between text-base-content/70">
                  <span>Silicon Share (vs 25 yr Shell)</span>
                  <span className="text-accent">{siliconSharePct}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={5}
                  value={siliconSharePct}
                  onChange={(e) => setSiliconSharePct(Number(e.target.value))}
                  className="range range-xs range-accent"
                />
              </label>

              <label className="flex flex-col gap-0.5">
                <div className="font-mono-tabular flex justify-between text-base-content/70">
                  <span>End-User AI Gross Margin</span>
                  <span className="text-secondary">{grossMarginPct}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={70}
                  step={5}
                  value={grossMarginPct}
                  onChange={(e) => setGrossMarginPct(Number(e.target.value))}
                  className="range range-xs range-secondary"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-base-content/10 pt-2.5 font-mono-tabular text-[11px]">
              <div className="border border-base-content/10 bg-base-100/60 p-2">
                <span className="text-[10px] text-base-content/55">Annual CRF Charge</span>
                <p className="text-base font-bold text-primary">${sim.annualCrfChargeUsdB.toFixed(1)}B</p>
                <span className="text-[10px] text-base-content/50">{sim.crfRatioVsTtmDa.toFixed(2)}× TTM D&amp;A</span>
              </div>
              <div className="border border-base-content/10 bg-base-100/60 p-2">
                <span className="text-[10px] text-base-content/55">Req. AI Rev (CRF)</span>
                <p className="text-base font-bold text-warning">${sim.requiredRevCrfUsdB.toFixed(1)}B</p>
                <span className="text-[10px] text-base-content/50">
                  {sim.requiredRevCrfPctGdp.toFixed(2)}% GDP · {sim.requiredRevCrfPctCoe.toFixed(2)}% COE
                </span>
              </div>
              <div className="border border-base-content/10 bg-base-100/60 p-2">
                <span className="text-[10px] text-base-content/55">SL Depreciation</span>
                <p className="text-sm font-semibold text-base-content">${sim.annualDepreciationUsdB.toFixed(1)}B</p>
                <span className="text-[10px] text-base-content/50">{sim.depRatioVsTtmDa.toFixed(2)}× TTM D&amp;A</span>
              </div>
              <div className="border border-base-content/10 bg-base-100/60 p-2">
                <span className="text-[10px] text-base-content/55">AWS June-2025 Cuts</span>
                <p className="text-xs font-semibold text-error">H100 -44% · A100 -33%</p>
                <span className="text-[10px] text-base-content/50">GAAP lives: 5.0–6.0 yr</span>
              </div>
            </div>
          </section>
        )}
      </div>

      {capView === 'credit' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {data.capital.privateCredit.scenarios.map((sc) => (
            <div key={sc.id} className="border border-base-content/10 bg-base-200/70 p-3 text-xs">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-display font-semibold text-base-content">{sc.label}</span>
                <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
                  {sc.estimatedHyOasBandBps}
                </span>
              </div>
              <p className="font-mono-tabular text-[11px] text-base-content/65">{sc.triggerCondition}</p>
              <p className="mt-1 font-mono-tabular text-[10px] text-base-content/50">
                Bank solvency risk: {sc.systemicBankSolvencyRisk}
              </p>
            </div>
          ))}
        </div>
      )}

      {capView === 'sbc' && (
        <div className="font-mono-tabular flex flex-wrap items-center gap-2 text-[10px] text-base-content/70">
          <span className="badge badge-outline badge-xs border-warning/40 text-warning">
            Reverse-acquihires: {acqRows.length} deals · ${data.meta.reverseAcquihireUsdB}B · 8/8 no_unreported HSR
          </span>
          <span className="badge badge-outline badge-xs border-error/40 text-error">
            Insider tenders: {data.meta.secondaryTenderCount} deals · ${data.meta.secondaryTenderUsdB}B
          </span>
          <span className="badge badge-outline badge-xs border-info/40 text-info">
            5-Hyperscaler TTM SBC: ${data.capital.fiveHyperscalers.ttmSbcUsdB}B flips FCF +$
            {data.capital.fiveHyperscalers.ttmFcfUsdB}B → ${data.capital.fiveHyperscalers.ttmSbcAdjustedFcfUsdB}B
          </span>
        </div>
      )}
    </div>
  )
}
