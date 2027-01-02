import { HudChart } from '@components/HudChart'
import type { EconomicsPayload } from '@data/builders/economics'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { formatUsd, type OpennessCode } from './pareto-engine'
import { API_VIEWS, type ApiViewMode, readUrlParam, writeUrlParam } from './url-state'

interface ApiEconomicsPanelProps {
  readonly data: EconomicsPayload
}

const OPENNESS_COLORS: Readonly<Record<OpennessCode, string>> = {
  L0: '#22d3ee',
  L1: '#fbbf24',
  L2: '#34d399',
  L3: '#34d399',
  L4: '#a78bfa'
}

export const ApiEconomicsPanel = ({ data }: ApiEconomicsPanelProps) => {
  const [apiView, setApiView] = useState<ApiViewMode>('eci')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setApiView(readUrlParam(params, 'apiView', API_VIEWS, 'eci'))
  }, [])

  const updateView = (next: ApiViewMode): void => {
    setApiView(next)
    writeUrlParam('apiView', next, 'eci')
  }

  const eciMatched = useMemo(() => data.pricing2026.filter((row) => row[1] !== null && row[2] > 0), [data.pricing2026])

  const topDispersion = useMemo(
    () =>
      [...data.pricing2026]
        .filter((row) => row[7] >= 2)
        .sort((a, b) => b[8] - a[8])
        .slice(0, 20)
        .reverse(),
    [data.pricing2026]
  )

  const option: EChartsOption = useMemo(() => {
    if (apiView === 'eci') {
      const groups: Record<
        'L0' | 'L1' | 'L2' | 'L4',
        Array<{
          value: [number, number]
          name: string
          modelId: string
          hosts: number
          spread: number
          cache: number | null
        }>
      > = {
        L0: [],
        L1: [],
        L2: [],
        L4: []
      }
      for (const [mIdx, eci, minUsd, , , , cacheRatio, hostCount, spreadX] of eciMatched) {
        if (eci === null) continue
        const m = data.dicts.models[mIdx]
        const code: OpennessCode = m ? m[3] : 'L0'
        const bucket = code === 'L3' ? 'L2' : code
        groups[bucket].push({
          value: [eci, minUsd],
          name: m?.[1] ?? 'Unknown',
          modelId: m?.[0] ?? 'unknown',
          hosts: hostCount,
          spread: spreadX,
          cache: cacheRatio
        })
      }
      return {
        grid: { top: 56, right: 18, bottom: 44, left: 52, containLabel: true },
        legend: { top: 2, type: 'scroll', itemWidth: 10, itemHeight: 10 },
        tooltip: {
          trigger: 'item',
          formatter: (params: unknown) => {
            const d = (
              params as {
                data?: {
                  name: string
                  modelId: string
                  value: [number, number]
                  hosts: number
                  spread: number
                  cache: number | null
                }
              }
            ).data
            if (!d) return ''
            const cacheStr = d.cache !== null ? `${((1 - d.cache) * 100).toFixed(0)}% disc.` : '—'
            return [
              `<strong>${d.name}</strong>`,
              `<span style="color:#a1a1aa">${d.modelId}</span>`,
              `ECI: <b>${d.value[0].toFixed(2)}</b>`,
              `Min blended: <b>${formatUsd(d.value[1])}/M</b>`,
              `Hosts: ${d.hosts} (spread ${d.spread.toFixed(2)}×)`,
              `Cache: ${cacheStr}`
            ].join('<br/>')
          }
        },
        xAxis: {
          type: 'value',
          name: 'Epoch ECI',
          nameLocation: 'middle',
          nameGap: 26,
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY },
          min: 105
        },
        yAxis: {
          type: 'log',
          name: 'Min $/M (log)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY },
          axisLabel: { formatter: (v: number) => formatUsd(v) }
        },
        series: (['L0', 'L1', 'L2', 'L4'] as const)
          .filter((k) => groups[k].length > 0)
          .map((k) => ({
            name:
              k === 'L0' ? 'L0 Closed' : k === 'L1' ? 'L1 Restricted' : k === 'L2' ? 'L2 Permissive' : 'L4 Open Sci',
            type: 'scatter' as const,
            symbolSize: 7,
            itemStyle: { color: OPENNESS_COLORS[k], opacity: 0.8 },
            data: groups[k]
          }))
      }
    }

    if (apiView === 'dispersion') {
      const labels = topDispersion.map((r) => {
        const id = data.dicts.models[r[0]]?.[0] ?? 'unknown'
        return id.includes('/') ? (id.split('/')[1] ?? id) : id
      })
      return {
        grid: { top: 26, right: 44, bottom: 32, left: 10, containLabel: true },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (params: unknown) => {
            const p = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number }
            const row = p.dataIndex !== undefined ? topDispersion[p.dataIndex] : undefined
            if (!row) return ''
            const m = data.dicts.models[row[0]]
            return [
              `<strong>${m?.[1] ?? 'Unknown'}</strong>`,
              `Spread: <b>${row[8].toFixed(2)}×</b> across ${row[7]} hosts`,
              `Range: ${formatUsd(row[2])} – ${formatUsd(row[3])}/M`
            ].join('<br/>')
          }
        },
        xAxis: {
          type: 'value',
          name: 'Max / Min Host Price (×)',
          nameLocation: 'middle',
          nameGap: 20,
          nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY }
        },
        yAxis: {
          type: 'category',
          data: labels,
          axisLabel: { fontSize: 9, width: 140, overflow: 'truncate' }
        },
        series: [
          {
            name: 'Host Spread (×)',
            type: 'bar',
            data: topDispersion.map((r) => ({
              value: r[8],
              itemStyle: { color: r[8] >= 8 ? '#fb7185' : r[8] >= 4 ? '#fbbf24' : '#22d3ee' }
            })),
            label: {
              show: true,
              position: 'right',
              color: '#a1a1aa',
              fontFamily: HUD_FONT_FAMILY,
              fontSize: 9,
              formatter: (p: { value: unknown }) => `${Number(p.value).toFixed(1)}×`
            }
          }
        ]
      }
    }

    const anchors = [...data.mlperfAnchors].sort((a, b) => a.ratio - b.ratio)
    return {
      grid: { top: 26, right: 48, bottom: 36, left: 10, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const p = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number }
          const row = p.dataIndex !== undefined ? anchors[p.dataIndex] : undefined
          if (!row) return ''
          return [
            `<strong>${row.label}</strong>`,
            `AI: <b>${row.aiValue.toLocaleString('en-US')} ${row.aiUnit}</b> (${row.modelId})`,
            `Human ref: ${row.humanValue.toLocaleString('en-US')} ${row.humanUnit}`,
            `Ratio (AI/human speed): <b>${row.ratio.toLocaleString('en-US')}×</b>`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'log',
        name: 'Silicon / Human Speed Ratio (×, log)',
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY }
      },
      yAxis: {
        type: 'category',
        data: anchors.map((a) => a.label),
        axisLabel: { fontSize: 9, width: 175, overflow: 'truncate' }
      },
      series: [
        {
          name: 'Silicon / Human Ratio',
          type: 'bar',
          data: anchors.map((a) => ({
            value: a.ratio,
            itemStyle: { color: a.ratio < 1 ? '#fb7185' : a.aiUnit === 'bits_per_sec' ? '#22d3ee' : '#34d399' }
          })),
          label: {
            show: true,
            position: 'right',
            color: '#a1a1aa',
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 9,
            formatter: (p: { value: unknown }) => {
              const v = Number(p.value)
              return v < 1 ? `${v.toFixed(2)}×` : `${Math.round(v).toLocaleString('en-US')}×`
            }
          }
        }
      ]
    }
  }, [apiView, eciMatched, topDispersion, data.dicts.models, data.mlperfAnchors])

  const csvRows: Record<string, CsvPrimitive>[] = useMemo(() => {
    if (apiView === 'eci') {
      return eciMatched.map((r) => ({
        model_id: data.dicts.models[r[0]]?.[0] ?? '',
        eci: r[1],
        min_blended_usd_m: r[2],
        max_blended_usd_m: r[3],
        hosts: r[7],
        spread_x: r[8],
        cache_ratio: r[6]
      }))
    }
    if (apiView === 'dispersion') {
      return topDispersion.map((r) => ({
        model_id: data.dicts.models[r[0]]?.[0] ?? '',
        hosts: r[7],
        min_blended_usd_m: r[2],
        max_blended_usd_m: r[3],
        spread_x: r[8]
      }))
    }
    return data.mlperfAnchors.map((a) => ({
      obs_id: a.obsId,
      label: a.label,
      model_id: a.modelId,
      ai_value: a.aiValue,
      ai_unit: a.aiUnit,
      human_value: a.humanValue,
      human_unit: a.humanUnit,
      silicon_to_human_ratio: a.ratio
    }))
  }, [apiView, eciMatched, topDispersion, data.dicts.models, data.mlperfAnchors])

  const title =
    apiView === 'eci'
      ? `2026-12-24 ECI vs Min $/M`
      : apiView === 'dispersion'
        ? `Top-20 Multi-Host Price Spreads`
        : `MLPerf v6.0 & Prod Speed/TTFT Anchors`

  const subtitle =
    apiView === 'eci'
      ? `n=${eciMatched.length} paid ECI models · ${data.meta.pricingApiZeroRows} $0 excl. · ${((1 - data.meta.cacheMedianRatio2026) * 100).toFixed(0)}% med. cache disc.`
      : apiView === 'dispersion'
        ? `n=${data.meta.multiHostModels2026} multi-host · ${data.meta.multiHostGe2xCount} ≥2× · max ${data.meta.maxHostSpreadX}×`
        : `${data.meta.mlperfAnchorCount} audited speed/TTFT rows (human_ai_bandwidth); <1× = slower than human`

  return (
    <div className="flex flex-col gap-2">
      <div role="alert" className="alert alert-warning alert-soft font-mono-tabular py-1.5 text-[11px]">
        <span>
          <strong>
            {data.meta.pricingTpsPopulated} / {data.meta.pricingApiRows.toLocaleString('en-US')}
          </strong>{' '}
          live <code>pricing_perf</code> tok/s &amp; TTFT disclosed (paywalled upstream — zero synthetic values).
        </span>
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="API economics view"
        >
          {(
            [
              ['eci', `ECI vs $/M (${eciMatched.length})`],
              ['dispersion', `Spread (${data.meta.multiHostModels2026})`],
              ['mlperf', `MLPerf/TTFT (${data.meta.mlperfAnchorCount})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={apiView === key}
              onClick={() => updateView(key)}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${apiView === key ? 'tab-active text-primary' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={380}
        title={title}
        subtitle={subtitle}
        sourceBadge={apiView === 'mlperf' ? 'human_ai_bandwidth' : 'pricing_perf'}
        ariaLabel={`${title} chart`}
        csvRows={csvRows}
        csvFilename={`api-economics-${apiView}.csv`}
      />

      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/65">
          {data.meta.pricingPaidHosts2026}/{data.meta.pricingHosts2026} paid/all hosts · {data.meta.cachePricedRows2026}{' '}
          cached
        </span>
      </div>
    </div>
  )
}
