import { HudChart } from '@components/HudChart'
import type { OverviewPayload, RegimeProbabilityPoint } from '@data/builders/overview'
import { withBase } from '@lib/base-path'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'

interface OverviewDeckProps {
  readonly overview: OverviewPayload
}

type SeverityFilter = 'all' | '5' | '4' | '3'

const buildWhiskerData = (
  points: readonly RegimeProbabilityPoint[],
  xOffset: number
): readonly (readonly [number, number, number])[] => points.map((p, idx) => [idx + xOffset, p.low, p.high])

const SEVERITY_BADGE_CLASS: Readonly<Record<number, string>> = {
  5: 'badge-error',
  4: 'badge-warning',
  3: 'badge-info',
  2: 'badge-neutral',
  1: 'badge-neutral'
}

export const OverviewDeck = ({ overview }: OverviewDeckProps) => {
  const [sevFilter, setSevFilter] = useState<SeverityFilter>('all')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('sev')
    if (raw === '5' || raw === '4' || raw === '3' || raw === 'all') {
      setSevFilter(raw)
    }
  }, [])

  const updateSevFilter = (next: SeverityFilter): void => {
    setSevFilter(next)
    const url = new URL(window.location.href)
    if (next === 'all') {
      url.searchParams.delete('sev')
    } else {
      url.searchParams.set('sev', next)
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  const regimeOption: EChartsOption = useMemo(() => {
    const categories = overview.regimeSimplex2030.map((p) => `Regime ${p.code}`)
    const data2030 = overview.regimeSimplex2030.map((p) => Number((p.probability * 100).toFixed(1)))
    const data2040 = overview.regimeSimplex2040.map((p) => Number((p.probability * 100).toFixed(1)))
    const whiskers2030 = buildWhiskerData(overview.regimeSimplex2030, -0.17).map(([x, lo, hi]) => [
      x,
      Number((lo * 100).toFixed(1)),
      Number((hi * 100).toFixed(1))
    ])
    const whiskers2040 = buildWhiskerData(overview.regimeSimplex2040, 0.17).map(([x, lo, hi]) => [
      x,
      Number((lo * 100).toFixed(1)),
      Number((hi * 100).toFixed(1))
    ])

    const makeWhiskerSeries = (name: string, color: string, data: readonly number[][]): SeriesOption => ({
      name,
      type: 'custom',
      silent: true,
      tooltip: { show: false },
      z: 5,
      renderItem: (_params, api) => {
        const xVal = Number(api.value(0))
        const loVal = Number(api.value(1))
        const hiVal = Number(api.value(2))
        const loPt = api.coord([xVal, loVal])
        const hiPt = api.coord([xVal, hiVal])
        const lx = loPt[0] ?? 0
        const ly = loPt[1] ?? 0
        const hx = hiPt[0] ?? 0
        const hy = hiPt[1] ?? 0
        const halfCap = 4
        return {
          type: 'group',
          children: [
            {
              type: 'line',
              shape: { x1: lx, y1: ly, x2: hx, y2: hy },
              style: { stroke: color, lineWidth: 1.5, opacity: 0.9 }
            },
            {
              type: 'line',
              shape: { x1: lx - halfCap, y1: ly, x2: lx + halfCap, y2: ly },
              style: { stroke: color, lineWidth: 1.5, opacity: 0.9 }
            },
            {
              type: 'line',
              shape: { x1: hx - halfCap, y1: hy, x2: hx + halfCap, y2: hy },
              style: { stroke: color, lineWidth: 1.5, opacity: 0.9 }
            }
          ]
        }
      },
      data: data.map((row) => [...row])
    })

    return {
      grid: { left: 42, right: 16, top: 38, bottom: 32 },
      legend: {
        top: 2,
        right: 8,
        data: ['2030-12-31', '2040-12-31']
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const idx = first?.dataIndex ?? 0
          const r30 = overview.regimeSimplex2030[idx]
          const r40 = overview.regimeSimplex2040[idx]
          if (!r30 || !r40) return ''
          return [
            `<strong>Regime ${r30.code} · ${r30.name}</strong>`,
            `2030: ${(r30.probability * 100).toFixed(1)}% [${(r30.low * 100).toFixed(0)}–${(r30.high * 100).toFixed(0)}%]`,
            `2040: ${(r40.probability * 100).toFixed(1)}% [${(r40.low * 100).toFixed(0)}–${(r40.high * 100).toFixed(0)}%]`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'category',
        data: categories
      },
      yAxis: {
        type: 'value',
        name: '%',
        max: 50,
        axisLabel: { formatter: '{value}%' }
      },
      series: [
        {
          name: '2030-12-31',
          type: 'bar',
          barWidth: '30%',
          barGap: '14%',
          itemStyle: { color: '#22d3ee', opacity: 0.85 },
          data: data2030
        },
        {
          name: '2040-12-31',
          type: 'bar',
          barWidth: '30%',
          itemStyle: { color: '#a78bfa', opacity: 0.85 },
          data: data2040
        },
        makeWhiskerSeries('2030 CrI', '#e4e4e7', whiskers2030),
        makeWhiskerSeries('2040 CrI', '#f4f4f5', whiskers2040)
      ]
    }
  }, [overview.regimeSimplex2030, overview.regimeSimplex2040])

  const regimeCsvRows = useMemo(
    () =>
      overview.regimeSimplex2030.map((p, idx) => {
        const p40 = overview.regimeSimplex2040[idx]
        return {
          regime_code: p.code,
          regime_name: p.name,
          p_2030: p.probability,
          low_2030: p.low,
          high_2030: p.high,
          p_2040: p40?.probability ?? null,
          low_2040: p40?.low ?? null,
          high_2040: p40?.high ?? null
        }
      }),
    [overview.regimeSimplex2030, overview.regimeSimplex2040]
  )

  const ringOption: EChartsOption = useMemo(() => {
    const sorted = [...overview.ringBreakdown].sort((a, b) => a.rows - b.rows)
    return {
      grid: { left: 10, right: 24, top: 14, bottom: 26, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const item = sorted[first?.dataIndex ?? 0]
          if (!item) return ''
          const share = ((item.rows / overview.totalRows) * 100).toFixed(2)
          return [
            `<strong>${item.label}</strong>`,
            `Rows: ${item.rows.toLocaleString('en-US')} (${share}%)`,
            `Tables: ${item.populatedTables}/${item.totalTables} populated`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'log',
        min: 10,
        axisLabel: {
          formatter: (val: number) => (val >= 1000 ? `${Math.round(val / 1000)}k` : String(val))
        }
      },
      yAxis: {
        type: 'category',
        data: sorted.map((g) => g.shortLabel)
      },
      series: [
        {
          name: 'Canonical rows',
          type: 'bar',
          barWidth: '62%',
          data: sorted.map((g) => ({
            value: g.rows,
            itemStyle: { color: g.accentHex, opacity: 0.85 }
          })),
          label: {
            show: true,
            position: 'right',
            color: '#a1a1aa',
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 10,
            formatter: (param: unknown) => {
              const v = (param as { value?: number }).value ?? 0
              return v.toLocaleString('en-US')
            }
          }
        }
      ]
    }
  }, [overview.ringBreakdown, overview.totalRows])

  const ringCsvRows = useMemo(
    () =>
      overview.ringBreakdown.map((g) => ({
        ring_group: g.id,
        label: g.label,
        rows: g.rows,
        populated_tables: g.populatedTables,
        total_tables: g.totalTables
      })),
    [overview.ringBreakdown]
  )

  const filteredBlockers = useMemo(() => {
    if (sevFilter === 'all') return overview.blockers
    const sevNum = Number(sevFilter)
    return overview.blockers.filter((b) => b.severity === sevNum)
  }, [overview.blockers, sevFilter])

  const sevCounts = useMemo(
    () => ({
      all: overview.blockers.length,
      '5': overview.blockers.filter((b) => b.severity === 5).length,
      '4': overview.blockers.filter((b) => b.severity === 4).length,
      '3': overview.blockers.filter((b) => b.severity === 3).length
    }),
    [overview.blockers]
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <HudChart
          title="Regime A–E Preregistered Simplex (2030 vs. 2040)"
          subtitle="Probability %, [low–high] credible bands · Σ=1.000 · n=10 E5 priors"
          option={regimeOption}
          heightPx={340}
          csvRows={regimeCsvRows}
          csvFilename="regime-simplex-2030-2040.csv"
          ariaLabel="Grouped bar chart comparing 2030 and 2040 preregistered Regime A through E probability simplices with credible intervals"
          sourceBadge="v_forecast_scorecard"
        />

        <HudChart
          title={`Canonical Corpus Volume by Ring (${overview.totalRows.toLocaleString('en-US')} rows)`}
          subtitle={`Log-scale row counts · ${overview.populatedTables}/${overview.registeredTables} populated tables · 12 groups`}
          option={ringOption}
          heightPx={340}
          csvRows={ringCsvRows}
          csvFilename="corpus-volume-by-ring.csv"
          ariaLabel="Horizontal log-scaled bar chart showing canonical database row counts across the 12 observatory ring groups"
          sourceBadge="summary.json"
        />
      </div>

      <section
        className="relative border border-base-content/10 bg-base-200/75 p-4"
        aria-label="13 structural blockers"
      >
        <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
        <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
        <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
        <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
              Structural Bottlenecks Matrix ({overview.blockerCount})
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Severity 1–5 · bidirectional falsification triggers · blockers.yaml
            </p>
          </div>
          <fieldset className="flex flex-wrap items-center gap-1 border-0 p-0" aria-label="Filter blockers by severity">
            {(['all', '5', '4', '3'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => updateSevFilter(key)}
                aria-pressed={sevFilter === key}
                className={`btn btn-xs font-mono-tabular ${sevFilter === key ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
              >
                {key === 'all' ? `All (${sevCounts.all})` : `Sev ${key} (${sevCounts[key]})`}
              </button>
            ))}
          </fieldset>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/50 uppercase">
                <th>Sev</th>
                <th>Ring</th>
                <th>Bottleneck</th>
                <th>Lead Tracking Indicator</th>
                <th className="text-right">Src</th>
                <th className="text-right">Ind</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlockers.map((blk) => (
                <tr key={blk.id} className="border-base-content/10 hover:bg-base-300/40">
                  <td>
                    <span
                      className={`badge badge-outline badge-xs font-mono-tabular ${SEVERITY_BADGE_CLASS[blk.severity] ?? 'badge-neutral'}`}
                    >
                      {blk.severity}/5
                    </span>
                  </td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">R{blk.ring}</td>
                  <td className="max-w-xs text-xs font-medium text-base-content">{blk.name}</td>
                  <td className="font-mono-tabular max-w-md text-[11px] text-base-content/65">{blk.indicatorLead}</td>
                  <td className="font-mono-tabular text-right text-[11px] text-base-content/70">{blk.sourceCount}</td>
                  <td className="font-mono-tabular text-right text-[11px] text-base-content/70">
                    {blk.indicatorCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-2.5" aria-label="Five AI capability epochs">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
            Capability Epochs ({overview.eras.length})
          </h2>
          <span className="font-mono-tabular text-[10px] text-base-content/50">2017–Present · eras.yaml</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {overview.eras.map((era) => (
            <div
              key={era.id}
              className="relative flex flex-col justify-between border border-base-content/10 bg-base-200/75 p-3"
            >
              <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-3 w-3" aria-hidden="true" />
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
                    {era.shortLabel}
                  </span>
                  <span className="font-mono-tabular text-[10px] text-base-content/50">{era.span}</span>
                </div>
                <p className="font-display mt-2 text-xs font-semibold text-base-content">{era.name}</p>
              </div>
              <p className="font-mono-tabular mt-1.5 text-[10px] text-base-content/55">{era.anchor}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2.5" aria-label="15 observatory lenses">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
            15-Lens Observatory Directory
          </h2>
          <span className="font-mono-tabular text-[10px] text-base-content/50">
            {overview.sqlViews} SQL views · {overview.mechanismCount} mechanisms · {overview.findingCount} findings
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {overview.lensCards.map((lens) => (
            <a
              key={lens.slug}
              href={withBase(lens.href)}
              data-astro-prefetch
              className="group relative flex flex-col justify-between gap-3 border border-base-content/10 bg-base-200/75 p-4 no-underline transition-colors hover:border-primary/45 hover:bg-base-300/60"
            >
              <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-3 w-3" aria-hidden="true" />
              <div
                className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-3 w-3"
                aria-hidden="true"
              />

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/75">
                    {lens.ringLabel} · {lens.paper}
                  </span>
                  <span
                    className={`badge badge-xs font-mono-tabular uppercase ${lens.status === 'live' ? 'badge-soft badge-success' : 'badge-ghost text-base-content/50'}`}
                  >
                    {lens.status === 'live' ? 'LIVE' : lens.stepId}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-sm font-semibold text-base-content transition-colors group-hover:text-primary">
                  {lens.shortTitle} · {lens.title}
                </h3>
                <p className="mt-1 text-xs leading-snug text-base-content/65">{lens.hook}</p>
              </div>

              <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 border-t border-base-content/10 pt-2 text-[10px] text-base-content/55">
                <span className="badge badge-ghost badge-xs">{lens.primaryView}</span>
                <span>{lens.primaryViewRows.toLocaleString('en-US')} rows</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
