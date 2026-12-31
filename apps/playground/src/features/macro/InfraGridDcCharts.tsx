import { HudChart } from '@components/HudChart'
import type { MacroPayload } from '@data/builders/macro'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { unpackDcLoad, unpackDcs, unpackEiaPrices, unpackGridQueues } from './macro-engine'
import { GRID_VIEWS, type GridView, readUrlParam, writeUrlParam } from './url-state'

interface InfraGridDcChartsProps {
  readonly data: MacroPayload
}

export const InfraGridDcCharts = ({ data }: InfraGridDcChartsProps) => {
  const [gridView, setGridView] = useState<GridView>('dcs')

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      setGridView(readUrlParam(params, 'gridView', GRID_VIEWS, 'dcs'))
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [])

  const dcs = useMemo(() => unpackDcs(data.infra.dcs, data.dicts), [data.infra.dcs, data.dicts])
  const queues = useMemo(() => unpackGridQueues(data.infra.gridQueues, data.dicts), [data.infra.gridQueues, data.dicts])
  const dcLoad = useMemo(() => unpackDcLoad(data.infra.dcLoad), [data.infra.dcLoad])
  const eia = useMemo(() => unpackEiaPrices(data.infra.eiaPrices), [data.infra.eiaPrices])

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (gridView === 'queues') {
      const waits = queues.filter((q) => q.metric === 'grid_interconnection_queue_years').slice(0, 14)
      return {
        title: 'LBNL Grid Queue Wait Times vs. 3–6 yr GPU Lifecycle',
        subtitle: `${waits.length} regional queues (1.83–9.17 yr) · 13% completion rate · 15–2,323 GW active.`,
        sourceBadge: 'v_grid_interconnection_queues',
        csvName: 'macro-grid-queues.csv',
        csvRows: queues.map((q) => ({
          region: q.region,
          country: q.country,
          metric: q.metric,
          period: q.period,
          value: q.value,
          unit: q.unit,
          grid_to_gpu_ratio: q.ratio
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 155, right: 32, top: 24, bottom: 32 },
          xAxis: { type: 'value', name: 'Years', axisLabel: { formatter: (v: number) => `${v}y` } },
          yAxis: {
            type: 'category',
            data: [...waits].reverse().map((q) => `${q.region} (${q.period})`),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              name: 'Wait (yr)',
              type: 'bar',
              data: [...waits].reverse().map((q) => q.value),
              itemStyle: { color: '#fbbf24' },
              markLine: {
                silent: true,
                data: [{ xAxis: 4.5, name: 'GPU 4.5y mid', lineStyle: { color: '#fb7185', type: 'dashed' } }]
              }
            }
          ]
        }
      }
    }

    if (gridView === 'load') {
      const groups = [
        'iea-ai-dc-global-historical',
        'iea-ai-dc-global-base',
        'iea-ai-dc-global-liftoff',
        'iea-ai-dc-global-higheff',
        'iea-ai-dc-global-headwinds'
      ]
      const periods = [...new Set(dcLoad.filter((r) => groups.includes(r.seriesGroup)).map((r) => r.period))].sort()
      const colors = ['#94a3b8', '#22d3ee', '#fb7185', '#34d399', '#fbbf24']
      return {
        title: 'Global Data-Center Electricity Demand Scenarios (TWh)',
        subtitle: `IEA 2020–2035 trajectories · ${data.meta.dcLoadCount} rows incl. LBNL US & CSO IE.`,
        sourceBadge: 'v_electricity_prices_and_dc_load',
        csvName: 'macro-dc-load-scenarios.csv',
        csvRows: dcLoad.map((r) => ({
          series_group: r.seriesGroup,
          period: r.period,
          dc_twh: r.twh,
          dc_share_pct: r.sharePct
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis' },
          grid: { left: 52, right: 24, top: 44, bottom: 32 },
          xAxis: { type: 'category', data: periods, axisLabel: { fontSize: 10 } },
          yAxis: { type: 'value', name: 'TWh' },
          series: groups.map((g, i) => ({
            name: g.replace('iea-ai-dc-global-', ''),
            type: 'line',
            connectNulls: true,
            data: periods.map((p) => dcLoad.find((r) => r.seriesGroup === g && r.period === p)?.twh ?? null),
            lineStyle: { color: colors[i] ?? '#94a3b8', width: i === 0 ? 2.5 : 1.8 },
            itemStyle: { color: colors[i] ?? '#94a3b8' }
          }))
        }
      }
    }

    if (gridView === 'prices') {
      const states = ['US', 'VA', 'TX', 'AZ', 'OH', 'OR', 'IA', 'GA', 'NV']
      const latest = states
        .map((st) => {
          const rows = eia.filter((r) => r.region === st).sort((a, b) => b.period.localeCompare(a.period))
          return rows[0] ?? null
        })
        .filter((r): r is NonNullable<typeof r> => r !== null)
      return {
        title: 'EIA 861M Latest Annual Industrial vs. Residential Electricity (¢/kWh)',
        subtitle: `Top-9 DC states (${data.meta.eiaPriceCount} annual rows) · industrial vs residential rate spread.`,
        sourceBadge: 'eia_861m',
        csvName: 'macro-eia-prices.csv',
        csvRows: eia.map((r) => ({
          region: r.region,
          period: r.period,
          ind_ckwh: r.indCkwh,
          com_ckwh: r.comCkwh,
          res_ckwh: r.resCkwh
        })),
        option: {
          animationDuration: 240,
          legend: { top: 4, right: 12 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 48, right: 24, top: 44, bottom: 36 },
          xAxis: {
            type: 'category',
            data: latest.map((r) => `${r.region} (${r.period})`),
            axisLabel: { fontSize: 10 }
          },
          yAxis: { type: 'value', name: '¢/kWh' },
          series: [
            { name: 'Industrial', type: 'bar', data: latest.map((r) => r.indCkwh), itemStyle: { color: '#22d3ee' } },
            { name: 'Commercial', type: 'bar', data: latest.map((r) => r.comCkwh), itemStyle: { color: '#fbbf24' } },
            { name: 'Residential', type: 'bar', data: latest.map((r) => r.resCkwh), itemStyle: { color: '#fb7185' } }
          ]
        }
      }
    }

    // Default: active vs planned DC GW by country
    const agg = new Map<string, { active: number; planned: number; sites: number }>()
    for (const dc of dcs) {
      const cur = agg.get(dc.country) ?? { active: 0, planned: 0, sites: 0 }
      cur.active += (dc.currentFacilityMw ?? 0) / 1000
      cur.planned += (dc.plannedFacilityMw ?? 0) / 1000
      cur.sites += 1
      agg.set(dc.country, cur)
    }
    const topCountries = [...agg.entries()].sort((a, b) => b[1].planned - a[1].planned).slice(0, 10)
    return {
      title: '101 Data Centers: Active vs. Planned Facility Power (GW)',
      subtitle: `${data.meta.dcActiveFacilityGw.toFixed(1)} GW active / ${data.meta.dcPlannedGw.toFixed(1)} GW planned · TX+SW ${data.meta.txUsSwPlannedGw.toFixed(1)} GW (${data.meta.txUsSwSharePct}%).`,
      sourceBadge: 'v_datacenter_pipeline',
      csvName: 'macro-dc-country-gw.csv',
      csvRows: topCountries.map(([country, v]) => ({
        country,
        sites: v.sites,
        active_gw: Number(v.active.toFixed(2)),
        planned_gw: Number(v.planned.toFixed(2))
      })),
      option: {
        animationDuration: 240,
        legend: { top: 4, right: 12 },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 52, right: 24, top: 44, bottom: 36 },
        xAxis: { type: 'category', data: topCountries.map(([c]) => c), axisLabel: { fontSize: 10 } },
        yAxis: { type: 'value', name: 'GW' },
        series: [
          {
            name: 'Active GW',
            type: 'bar',
            data: topCountries.map(([, v]) => Number(v.active.toFixed(2))),
            itemStyle: { color: '#34d399' }
          },
          {
            name: 'Planned GW',
            type: 'bar',
            data: topCountries.map(([, v]) => Number(v.planned.toFixed(2))),
            itemStyle: { color: '#22d3ee' }
          }
        ]
      }
    }
  }, [data.meta, dcLoad, dcs, eia, gridView, queues])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {(
            [
              ['dcs', `DC Pipeline (${data.meta.dcCount})`],
              ['queues', `Grid Queues (${data.meta.gridQueueCount})`],
              ['load', `DC Load TWh (${data.meta.dcLoadCount})`],
              ['prices', `EIA 861M (${data.meta.eiaPriceCount})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${gridView === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setGridView(key)
                writeUrlParam('gridView', key, 'dcs')
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
          TX+SW arid cluster: {data.meta.txUsSwSites} sites · {data.meta.txUsSwPlannedGw.toFixed(2)} GW (
          {data.meta.txUsSwSharePct}%)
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
    </div>
  )
}
