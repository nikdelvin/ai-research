import { HudChart } from '@components/HudChart'
import type { MacroPayload } from '@data/builders/macro'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { unpackDefHistory, unpackDemoProj, unpackMetaSeries, unpackSovHistory } from './macro-engine'
import { GEO_VIEWS, type GeoView, readUrlParam, writeUrlParam } from './url-state'

interface GeopoliticsLongDureeChartsProps {
  readonly data: MacroPayload
}

const LINE_COLORS = ['#22d3ee', '#fb7185', '#fbbf24', '#34d399', '#a78bfa', '#94a3b8']

export const GeopoliticsLongDureeCharts = ({ data }: GeopoliticsLongDureeChartsProps) => {
  const [geoView, setGeoView] = useState<GeoView>('debt')

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      setGeoView(readUrlParam(params, 'geoView', GEO_VIEWS, 'debt'))
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [])

  const sovHistory = useMemo(
    () => unpackSovHistory(data.geopolitics.sovHistory, data.dicts),
    [data.geopolitics.sovHistory, data.dicts]
  )
  const demoProj = useMemo(
    () => unpackDemoProj(data.geopolitics.demoProj, data.dicts),
    [data.geopolitics.demoProj, data.dicts]
  )
  const defHistory = useMemo(
    () => unpackDefHistory(data.geopolitics.defHistory, data.dicts),
    [data.geopolitics.defHistory, data.dicts]
  )
  const metaSeries = useMemo(
    () => unpackMetaSeries(data.geopolitics.metaSeries, data.dicts),
    [data.geopolitics.metaSeries, data.dicts]
  )

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (geoView === 'defense') {
      const focus = ['US', 'CN', 'DE', 'JP', 'KR', 'GB']
      const years = [...new Set(defHistory.filter((r) => focus.includes(r.country)).map((r) => r.year))].sort(
        (a, b) => a - b
      )
      return {
        title: 'SIPRI Headline Defense ($B, 1995–2025) vs. Dedicated AI Floor',
        subtitle: `Headline US $954B / CN $336B separated from US AI $17.7B (2.61%) & CN $3.2B/yr (0.47%).`,
        sourceBadge: 'v_sovereign_defense_floor',
        csvName: 'macro-defense-floor.csv',
        csvRows: defHistory.map((r) => ({
          country: r.country,
          year: r.year,
          mil_spend_usd_b: r.milUsdB,
          mil_pct_gdp: r.milPctGdp,
          dedicated_ai_usd_b: r.sovAiUsdB
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis' },
          grid: { left: 56, right: 24, top: 44, bottom: 32 },
          xAxis: { type: 'category', data: years, axisLabel: { fontSize: 10 } },
          yAxis: { type: 'value', name: 'USD ($B)', axisLabel: { formatter: (v: number) => `$${v}` } },
          series: focus.map((c, i) => ({
            name: c,
            type: 'line',
            showSymbol: false,
            connectNulls: true,
            data: years.map((y) => defHistory.find((r) => r.country === c && r.year === y)?.milUsdB ?? null),
            lineStyle: { color: LINE_COLORS[i] ?? '#94a3b8', width: i < 2 ? 2.4 : 1.5 }
          }))
        }
      }
    }

    if (geoView === 'china') {
      const cp = data.geopolitics.china.chipPanel
      const eci = data.geopolitics.china.eciUCurve
      return {
        title: 'China Domestic H100e Surge (25.99×) & Frontier ECI Gap U-Curve',
        subtitle: `2024-Q1→2026-Q2 complete panel · 4/4 Western CN SKUs zero-flow · L1 5/8 restricted (ECI 155+).`,
        sourceBadge: 'analyze:china-stack',
        csvName: 'macro-china-stack-trajectory.csv',
        csvRows: cp.map((c) => ({
          quarter: c.quarter,
          global_cum_h100e_m: c.globalCumH100eM,
          cn_market_cum_h100e_m: c.cnMarketCumH100eM,
          cn_domestic_cum_h100e_m: c.cnDomCumH100eM,
          cn_domestic_global_pct: c.cnDomGlobalPct,
          cn_domestic_china_pct: c.cnDomChinaPct
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis' },
          grid: [
            { left: 52, right: '54%', top: 48, bottom: 38 },
            { left: '54%', right: 24, top: 48, bottom: 38 }
          ],
          xAxis: [
            { type: 'category', gridIndex: 0, data: cp.map((c) => c.quarter), axisLabel: { fontSize: 9, rotate: 22 } },
            { type: 'category', gridIndex: 1, data: eci.map((e) => e.quarter), axisLabel: { fontSize: 9, rotate: 22 } }
          ],
          yAxis: [
            { type: 'value', gridIndex: 0, name: 'CN Dom. H100e (M)' },
            { type: 'value', gridIndex: 1, name: 'CN Open − West Closed (ECI)' }
          ],
          series: [
            {
              name: 'CN Domestic (M H100e)',
              type: 'bar',
              xAxisIndex: 0,
              yAxisIndex: 0,
              data: cp.map((c) => c.cnDomCumH100eM),
              itemStyle: { color: '#fb7185' }
            },
            {
              name: 'ECI Gap (CN Open − West Closed)',
              type: 'line',
              xAxisIndex: 1,
              yAxisIndex: 1,
              data: eci.map((e) => e.cnMinusWestClosed),
              lineStyle: { color: '#fbbf24', width: 2 },
              itemStyle: { color: '#fbbf24' }
            }
          ]
        }
      }
    }

    if (geoView === 'meta') {
      const us = metaSeries.filter((r) => r.country === 'US' && r.blsTfpIdx !== null)
      const globalAi = metaSeries.filter((r) => r.country === 'GLOBAL' && r.acadAiPct !== null)
      const years = [...new Set([...us.map((r) => r.year), ...globalAi.map((r) => r.year)])].sort((a, b) => a - b)
      return {
        title: 'Metascience TFP (BLS), FDA NME & Academic Frontier AI Share',
        subtitle: `US TFP +1.10%/yr (101.9→108.9) · Academic AI 34.55%→0.0% · 0/13 Tier-4 autonomous.`,
        sourceBadge: 'v_metascience_tfp_and_minerals',
        csvName: 'macro-metascience-tfp.csv',
        csvRows: metaSeries.map((r) => ({
          country: r.country,
          year: r.year,
          tfp_index: r.tfpIdx,
          us_bls_tfp_2017_100: r.blsTfpIdx,
          fda_nme_approvals: r.fdaNme,
          global_acad_ai_share_pct: r.acadAiPct
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis' },
          grid: { left: 52, right: 52, top: 44, bottom: 32 },
          xAxis: { type: 'category', data: years, axisLabel: { fontSize: 10 } },
          yAxis: [
            { type: 'value', name: 'US BLS TFP (2017=100)', min: 85, max: 115 },
            {
              type: 'value',
              name: 'Acad. Share (%)',
              min: 0,
              max: 50,
              axisLabel: { formatter: (v: number) => `${v}%` }
            }
          ],
          series: [
            {
              name: 'US BLS TFP',
              type: 'line',
              connectNulls: true,
              data: years.map((y) => us.find((r) => r.year === y)?.blsTfpIdx ?? null),
              lineStyle: { color: '#34d399', width: 2 },
              itemStyle: { color: '#34d399' }
            },
            {
              name: 'Academic AI Share (%)',
              type: 'bar',
              yAxisIndex: 1,
              data: years.map((y) => globalAi.find((r) => r.year === y)?.acadAiPct ?? null),
              itemStyle: { color: '#fb7185', opacity: 0.75 }
            }
          ]
        }
      }
    }

    // Default: Sovereign Debt/GDP (1870–2026) + UN 2050 WA-pop trajectory
    const focus = ['US', 'CN', 'JP', 'DE', 'KR']
    const years = [...new Set(sovHistory.filter((r) => focus.includes(r.country)).map((r) => r.year))].sort(
      (a, b) => a - b
    )
    return {
      title: '1870–2026 Sovereign Debt/GDP Trajectories (5 Core Powers)',
      subtitle: `${data.meta.sovHistoryCount} JST/IMF rows · JP 199%, US 127%, CN 104%, DE 65%, KR 47% (2026).`,
      sourceBadge: 'v_sovereign_macro_headroom',
      csvName: 'macro-sovereign-debt-history.csv',
      csvRows: sovHistory.map((r) => ({
        country: r.country,
        year: r.year,
        debt_pct_gdp: r.debtPctGdp,
        r_minus_g_pct: r.rMinusGPct,
        crisis_flag: r.crisis
      })),
      option: {
        animationDuration: 240,
        legend: { top: 4, right: 12 },
        tooltip: { trigger: 'axis' },
        dataZoom: [{ type: 'inside' }, { type: 'slider', height: 18, bottom: 4 }],
        grid: { left: 52, right: 24, top: 44, bottom: 52 },
        xAxis: { type: 'category', data: years, axisLabel: { fontSize: 10 } },
        yAxis: { type: 'value', name: '% GDP', axisLabel: { formatter: (v: number) => `${v}%` } },
        series: focus.map((c, i) => ({
          name: c,
          type: 'line',
          showSymbol: false,
          connectNulls: true,
          data: years.map((y) => sovHistory.find((r) => r.country === c && r.year === y)?.debtPctGdp ?? null),
          lineStyle: { color: LINE_COLORS[i] ?? '#94a3b8', width: 2 }
        }))
      }
    }
  }, [data, defHistory, geoView, metaSeries, sovHistory])

  const app = data.geopolitics.apprenticeship
  const meta = data.geopolitics.metascience

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {(
            [
              ['debt', 'Debt & Demographics'],
              ['defense', 'SIPRI vs. AI Floor'],
              ['china', 'China Stack (25.99×)'],
              ['meta', 'Apprenticeship & TFP']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${geoView === key ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setGeoView(key)
                writeUrlParam('geoView', key, 'debt')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="badge badge-outline badge-xs font-mono-tabular border-info/40 text-info">
          pooledLongDureeStressScore: null · pooledGrandMean: null
        </span>
      </div>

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

      {geoView === 'debt' && (
        <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px] sm:grid-cols-4">
          {['KR', 'JP', 'CN', 'DE', 'US', 'SSA'].map((c) => {
            const p2050 = demoProj.find((r) => r.country === c && r.year === 2050)
            return (
              <div key={c} className="border border-base-content/10 bg-base-200/65 p-2">
                <span className="text-[10px] text-base-content/55">{c} 2050 WA-Pop (2025=100)</span>
                <p className="text-sm font-bold text-primary">{p2050?.waPopIdx?.toFixed(1) ?? '—'}</p>
                <span className="text-[10px] text-base-content/50">OADR: {p2050?.oadr?.toFixed(1) ?? '—'}</span>
              </div>
            )
          })}
        </div>
      )}

      {geoView === 'meta' && (
        <div className="grid grid-cols-1 gap-2 font-mono-tabular text-[11px] md:grid-cols-3">
          <div className="border border-base-content/10 bg-base-200/70 p-2.5">
            <span className="text-[10px] text-base-content/55">Hiring Flow (Apprenticeship)</span>
            <p className="text-sm font-bold text-error">Indeed SW {app.flow.indeedSwPeakToLatestPct}%</p>
            <span className="text-[10px] text-base-content/55">
              NY Fed recent grad {app.flow.nyFedRecentGrad2026_09}% · CS {app.flow.nyFedMajor2024CsUnempPct}% · CE{' '}
              {app.flow.nyFedMajor2024CeUnempPct}%
            </span>
          </div>
          <div className="border border-base-content/10 bg-base-200/70 p-2.5">
            <span className="text-[10px] text-base-content/55">Incumbent Stock &amp; Wages</span>
            <p className="text-sm font-bold text-accent">
              BLS CPS +{app.stockAndWages.blsCps11bAge20_24SwDevDeltaPp}pp
            </p>
            <span className="text-[10px] text-base-content/55">
              Age 20–24 SW {app.stockAndWages.blsCps11bAge20_24SwDev2020Pct}%→
              {app.stockAndWages.blsCps11bAge20_24SwDev2025Pct}% · Real wage +
              {app.stockAndWages.realProfBizWageDeltaPct}%
            </span>
          </div>
          <div className="border border-base-content/10 bg-base-200/70 p-2.5">
            <span className="text-[10px] text-base-content/55">USGS Mineral SPOFs ({meta.usgsAuditedSpofCount})</span>
            <p className="text-sm font-bold text-warning">CN Ga/Ge 99.01% refined</p>
            <span className="text-[10px] text-base-content/55">
              Si 86.96% · NdFeB mine 69.23% · Cu ref 48.28% · FDA NME {meta.usFdaNme2025}→{meta.usFdaNme2026}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
