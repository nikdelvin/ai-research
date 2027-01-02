import { HudChart } from '@components/HudChart'
import type { CorporaPayload } from '@data/builders/corpora'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  computeLitigationModalityMatrix,
  computeOpacityCliffSummary,
  humanizeToken,
  unpackLitigation,
  unpackUsage
} from './corpora-engine'
import { type CorporaGovView, GOV_VIEWS, readUrlParam, writeUrlParam } from './url-state'

interface UsageLitigationChartProps {
  readonly data: CorporaPayload
}

export const UsageLitigationChart = ({ data }: UsageLitigationChartProps) => {
  const [govView, setGovView] = useState<CorporaGovView>('cliff')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setGovView(readUrlParam(params, 'govView', GOV_VIEWS, 'cliff'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const usage = useMemo(() => unpackUsage(data.usage, data.dicts), [data.usage, data.dicts])
  const litigation = useMemo(() => unpackLitigation(data.litigation, data.dicts), [data.litigation, data.dicts])
  const cliffRows = useMemo(() => computeOpacityCliffSummary(usage), [usage])
  const modalityRows = useMemo(() => computeLitigationModalityMatrix(litigation), [litigation])
  const db = data.dealBuckets

  const option = useMemo<EChartsOption>(() => {
    if (govView === 'moat') {
      const rows = [...modalityRows].reverse()
      return {
        animationDuration: 260,
        legend: { top: 2, right: 10 },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        grid: { left: 112, right: 24, top: 56, bottom: 28 },
        xAxis: {
          type: 'value',
          name: 'Events',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
        },
        yAxis: {
          type: 'category',
          data: rows.map((r) => humanizeToken(r.modality)),
          axisLabel: { fontSize: 10 }
        },
        series: [
          {
            name: 'Constraining',
            type: 'bar',
            stack: 'm',
            itemStyle: { color: '#fb7185' },
            data: rows.map((r) => r.constraining)
          },
          {
            name: 'Mixed',
            type: 'bar',
            stack: 'm',
            itemStyle: { color: '#fbbf24' },
            data: rows.map((r) => r.mixed)
          },
          {
            name: 'Accelerating',
            type: 'bar',
            stack: 'm',
            itemStyle: { color: '#34d399' },
            data: rows.map((r) => r.accelerating)
          }
        ]
      }
    }

    if (govView === 'deals') {
      const cats = [
        `Class Settlement\n(E3 · ${db.settledCount} case, one-time)`,
        `Multi-Year Cumulative\n(E2 · ${db.multiYearCount} deals)`,
        `Annualized Run-Rate\n(E2 · ${db.annualizedCount} deals, $/yr)`
      ]
      const vals = [db.settledUsdM, db.multiYearCumulativeUsdM, db.annualizedUsdM]
      const colors = ['#fb7185', '#fbbf24', '#22d3ee']
      return {
        animationDuration: 260,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const idx = first?.dataIndex ?? 0
            const notes = [
              `Bartz v. Anthropic: $${db.settledUsdM.toLocaleString('en-US')}M settled (booked once, July 20, 2026)`,
              `News Corp ($250M) + Informa/T&F ($75M+) + Wiley ($44M+) = $${db.multiYearCumulativeUsdM}M multi-year`,
              `Meta Reuters (>$100M/yr) + OpenAI–Reddit (~$70M/yr) + Google–Reddit (~$60M/yr) = $${db.annualizedUsdM}M/yr`
            ]
            return `<strong>${cats[idx]?.replace('\n', ' ') ?? ''}</strong><br/>${notes[idx] ?? ''}<br/><span style="color:#fbbf24">Do not sum across horizons</span>`
          }
        },
        grid: { left: 56, right: 24, top: 32, bottom: 52 },
        xAxis: {
          type: 'category',
          data: cats,
          axisLabel: { fontSize: 10, interval: 0 }
        },
        yAxis: {
          type: 'value',
          name: 'USD ($M)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `$${v}M` }
        },
        series: [
          {
            name: 'Unpooled USD ($M)',
            type: 'bar',
            barWidth: '48%',
            data: vals.map((v, i) => ({
              value: v,
              itemStyle: { color: colors[i] ?? '#94a3b8' }
            })),
            label: {
              show: true,
              position: 'top',
              fontFamily: HUD_FONT_FAMILY,
              fontSize: 10,
              color: '#f4f4f5',
              formatter: (params: unknown) => {
                const idx = (params as { dataIndex?: number }).dataIndex ?? 0
                const v = vals[idx] ?? 0
                return idx === 2 ? `$${v}M/yr` : `$${v.toLocaleString('en-US')}M`
              }
            }
          }
        ]
      }
    }

    // Default: 'cliff' — Pre vs Post LLaMA-1 (2023-02-27)
    return {
      animationDuration: 260,
      legend: { top: 2, right: 10 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (raw: unknown) => {
          const arr = Array.isArray(raw) ? raw : [raw]
          const first = arr[0] as { dataIndex?: number } | undefined
          const row = first?.dataIndex !== undefined ? cliffRows[first.dataIndex] : undefined
          if (!row) return ''
          const note =
            row.tier === 'E1'
              ? '<br/><span style="color:#34d399">Post-LLaMA-1 E1 = 11 open-science orgs, 0 closed frontier labs</span>'
              : row.tier === 'E4'
                ? '<br/><span style="color:#fb7185">Quarantined forensic_contested (Duan et al. 2024 MIA bounds)</span>'
                : ''
          return `<strong>${row.tier}</strong><br/>Pre-LLaMA-1 (≤2023-02-27): ${row.preLlama1}<br/>Post-LLaMA-1: ${row.postLlama1}${note}`
        }
      },
      grid: { left: 48, right: 20, top: 56, bottom: 32 },
      xAxis: {
        type: 'category',
        data: cliffRows.map((r) => (r.tier === 'E4' ? 'E4 (Contested)' : r.tier)),
        axisLabel: { interval: 0, fontSize: 10 }
      },
      yAxis: {
        type: 'value',
        name: 'Records',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
      },
      series: [
        {
          name: 'Pre-LLaMA-1 (≤2023-02-27)',
          type: 'bar',
          stack: 'e',
          itemStyle: { color: '#34d399' },
          data: cliffRows.map((r) => r.preLlama1)
        },
        {
          name: 'Post-LLaMA-1 (>2023-02-27)',
          type: 'bar',
          stack: 'e',
          data: cliffRows.map((r) => ({
            value: r.postLlama1,
            itemStyle: {
              color: r.tier === 'E4' ? '#fb7185' : r.tier === 'E3' ? '#fbbf24' : '#22d3ee',
              opacity: r.tier === 'E4' ? 0.78 : 0.9
            }
          }))
        }
      ]
    }
  }, [cliffRows, db, govView, modalityRows])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(() => {
    if (govView === 'moat') {
      return modalityRows.map((r) => ({
        modality: r.modality,
        constraining: r.constraining,
        mixed: r.mixed,
        accelerating: r.accelerating,
        total: r.total,
        settled_usd_m: r.settledUsdM
      }))
    }
    if (govView === 'deals') {
      return [
        { horizon: 'settled_one_time', tier: 'E3', count: db.settledCount, usd_m: db.settledUsdM, unit: 'USD_M' },
        {
          horizon: 'multi_year_cumulative',
          tier: 'E2',
          count: db.multiYearCount,
          usd_m: db.multiYearCumulativeUsdM,
          unit: 'USD_M_multi_yr'
        },
        {
          horizon: 'annualized_run_rate',
          tier: 'E2',
          count: db.annualizedCount,
          usd_m: db.annualizedUsdM,
          unit: 'USD_M_per_yr'
        }
      ]
    }
    return cliffRows.map((r) => ({ tier: r.tier, pre_llama1: r.preLlama1, post_llama1: r.postLlama1 }))
  }, [cliffRows, db, govView, modalityRows])

  const subtitle =
    govView === 'moat'
      ? `${data.meta.litigationCount} events · ${data.meta.litigationJurisdictions} jurisdictions · 0 accelerating in music, legal, news.`
      : govView === 'deals'
        ? `Unpooled horizons: $${db.settledUsdM}M settled · $${db.multiYearCumulativeUsdM}M multi-yr · $${db.annualizedUsdM}M/yr.`
        : `Feb-2023 cliff: ${data.meta.usagePreLlama1E1} pre-LLaMA-1 vs ${data.meta.usagePostLlama1E1} open-only E1 · ${data.meta.usageE4Count} E4 contested.`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join">
          {(
            [
              ['cliff', 'Opacity Cliff'],
              ['moat', 'Copyright Moat'],
              ['deals', 'Unpooled Deals']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${govView === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setGovView(key)
                writeUrlParam('govView', key, 'cliff')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="badge badge-outline badge-xs font-mono-tabular border-error/45 text-error">
          {data.meta.usageE4Count} E4 forensic_contested · zero horizon pooling
        </span>
      </div>

      <HudChart
        option={option}
        heightPx={360}
        title="Training Usage Evidence (E1–E4), Copyright Moats & Licensing"
        subtitle={subtitle}
        sourceBadge={govView === 'moat' ? 'v_copyright_litigation_timeline' : 'v_training_usage_ledger'}
        ariaLabel="Pre vs post LLaMA-1 E1 transparency cliff, 7-modality copyright litigation rulings, and unpooled licensing deal horizons"
        csvRows={csvRows}
        csvFilename={`corpora-governance-${govView}.csv`}
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px] text-base-content/70">
        <span className="badge badge-outline badge-xs border-warning/40 text-warning">
          DPI C4 robots: {data.botSnapshots.dpiHighlights.c4Restricted2023Pct}%→
          {data.botSnapshots.dpiHighlights.c4Restricted2024LowPct}–
          {data.botSnapshots.dpiHighlights.c4Restricted2024HighPct}% (
          {data.botSnapshots.dpiHighlights.c4TosRestrictedPct}% ToS)
        </span>
        <span className="badge badge-outline badge-xs border-error/40 text-error">
          Head News robots: {data.botSnapshots.dpiHighlights.headNews2023Pct}%→
          {data.botSnapshots.dpiHighlights.headNews2024Pct}%
        </span>
        <span className="badge badge-outline badge-xs border-base-content/20">
          Do NOT sum settled + multi-yr + $/yr
        </span>
      </div>
    </div>
  )
}
