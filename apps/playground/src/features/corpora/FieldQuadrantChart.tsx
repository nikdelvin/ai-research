import { HudChart } from '@components/HudChart'
import type { CorporaPayload } from '@data/builders/corpora'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { formatCompactTokens, unpackFields } from './corpora-engine'
import {
  type CorporaQuadXMode,
  type CorporaQuadYMode,
  QUAD_X_MODES,
  QUAD_Y_MODES,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface FieldQuadrantChartProps {
  readonly data: CorporaPayload
}

const GROUP_COLORS: readonly string[] = ['#22d3ee', '#34d399', '#fbbf24', '#a78bfa', '#fb7185', '#94a3b8']

const median = (vals: readonly number[]): number => {
  if (vals.length === 0) return 0
  const sorted = [...vals].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
}

export const FieldQuadrantChart = ({ data }: FieldQuadrantChartProps) => {
  const [quadX, setQuadX] = useState<CorporaQuadXMode>('dcri')
  const [quadY, setQuadY] = useState<CorporaQuadYMode>('evals')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setQuadX(readUrlParam(params, 'quadX', QUAD_X_MODES, 'dcri'))
      setQuadY(readUrlParam(params, 'quadY', QUAD_Y_MODES, 'evals'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const fields = useMemo(() => unpackFields(data.fields, data.dicts), [data.fields, data.dicts])
  const groupColorMap = useMemo(() => {
    const m = new Map<string, string>()
    data.dicts.fieldGroups.forEach((g, idx) => {
      m.set(g, GROUP_COLORS[idx % GROUP_COLORS.length] ?? '#94a3b8')
    })
    return m
  }, [data.dicts.fieldGroups])

  const pvEval = data.fieldStats.pv.find((p) => p.outcome === 'log10_eval_rows')
  const pvBench = data.fieldStats.pv.find((p) => p.outcome === 'linked_benchmarks')
  const pvSat = data.fieldStats.pv.find((p) => p.outcome === 'saturated_benchmarks')
  const corrDcri = data.fieldStats.corrs.find((c) => c.predictor === 'dcri_score')
  const corrW1 = data.fieldStats.corrs.find((c) => c.predictor === 'log10_wave1_tokens_mid')
  const corrW1Rlvr = data.fieldStats.corrs.find((c) => c.predictor === 'log10_wave1_plus_rlvr_mid')

  const points = useMemo(() => {
    return fields.map((f) => {
      const x =
        quadX === 'wave1'
          ? Math.max(0.5, f.wave1TotalMidB)
          : quadX === 'wave1_rlvr'
            ? Math.max(0.5, f.wave1TotalMidB + f.wave2RlvrMidB)
            : f.dcriScore
      const y =
        quadY === 'evals'
          ? f.evalRows
          : quadY === 'benchmarks'
            ? f.linkedBenchmarks
            : quadY === 'saturated'
              ? f.saturatedBenchmarks
              : (f.frontierMaxNormPct ?? 0)
      return { f, x, y }
    })
  }, [fields, quadX, quadY])

  const option = useMemo<EChartsOption>(() => {
    const medX = median(points.map((p) => p.x))
    const medY = median(points.map((p) => p.y))
    const isLogX = quadX !== 'dcri'

    const seriesByGroup = data.dicts.fieldGroups.map((group) => {
      const groupPts = points.filter((p) => p.f.parentGroup === group)
      return {
        name: group,
        type: 'scatter' as const,
        symbolSize: (val: unknown) => {
          const arr = Array.isArray(val) ? val : []
          const w2 = typeof arr[2] === 'number' ? arr[2] : 0
          return w2 > 0 ? Math.min(28, 12 + Math.log10(1 + w2) * 4) : 10
        },
        data: groupPts.map((p) => ({
          value: [p.x, p.y, p.f.wave2RlvrMidB],
          name: p.f.fieldName,
          fieldId: p.f.fieldId,
          itemStyle: {
            color: groupColorMap.get(group) ?? '#94a3b8',
            opacity: p.f.linkedBenchmarks === 0 ? 0.55 : 0.88,
            borderColor: p.f.isTop5 ? '#f4f4f5' : 'rgba(255,255,255,0.2)',
            borderWidth: p.f.isTop5 ? 2 : 1
          }
        }))
      }
    })

    const xName =
      quadX === 'wave1' ? 'Wave 1 Tokens (B, log)' : quadX === 'wave1_rlvr' ? 'Wave 1 + RLVR (B, log)' : 'DCRI Score'
    const yName =
      quadY === 'evals'
        ? 'Eval Rows'
        : quadY === 'benchmarks'
          ? 'Benchmarks'
          : quadY === 'saturated'
            ? 'Saturated'
            : 'Max Norm %'

    return {
      animationDuration: 260,
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
      tooltip: {
        trigger: 'item',
        formatter: (raw: unknown) => {
          const p = raw as { data?: { fieldId?: string } }
          const hit = points.find((pt) => pt.f.fieldId === p.data?.fieldId)
          if (!hit) return ''
          const f = hit.f
          return [
            `<strong>${f.fieldName}</strong>${f.isTop5 ? ' · [Top-5]' : ''}`,
            `Group: ${f.parentGroup}`,
            `F=${f.formalization} · R=${f.rlvrVerifiability} · W=${f.wetLabDependency} · DCRI=${f.dcriScore.toFixed(2)}`,
            `Wave 1: ${formatCompactTokens(f.wave1TotalMidB)} (${f.wave1OpenSharePct?.toFixed(1) ?? '—'}% open) · W2 RLVR: ${formatCompactTokens(f.wave2RlvrMidB)}`,
            `Evals: ${f.evalRows.toLocaleString('en-US')} · Bench: ${f.linkedBenchmarks} (${f.saturatedBenchmarks} sat) · Max: ${f.frontierMaxNormPct !== null ? `${f.frontierMaxNormPct.toFixed(1)}%` : '—'}`
          ].join('<br/>')
        }
      },
      grid: { left: 48, right: 20, top: 44, bottom: 38 },
      xAxis: isLogX
        ? {
            type: 'log',
            name: xName,
            nameLocation: 'middle',
            nameGap: 24,
            nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
            axisLabel: {
              formatter: (v: number) => formatCompactTokens(v)
            }
          }
        : {
            type: 'value',
            name: xName,
            nameLocation: 'middle',
            nameGap: 24,
            nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
            axisLabel: {
              formatter: (v: number) => v.toFixed(1)
            }
          },
      yAxis: {
        type: 'value',
        name: yName,
        nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
      },
      series: [
        ...seriesByGroup,
        {
          name: 'Quadrants',
          type: 'scatter',
          silent: true,
          symbolSize: 0,
          data: [],
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: 'rgba(255,255,255,0.18)', type: 'dashed', width: 1 },
            label: { show: false },
            data: [{ xAxis: medX }, { yAxis: medY }]
          }
        }
      ]
    }
  }, [data.dicts.fieldGroups, groupColorMap, points, quadX, quadY])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(
    () =>
      fields.map((f) => ({
        field_id: f.fieldId,
        field_name: f.fieldName,
        parent_group: f.parentGroup,
        is_top5: f.isTop5,
        formalization: f.formalization,
        rlvr: f.rlvrVerifiability,
        wet_lab: f.wetLabDependency,
        dcri: f.dcriScore,
        wave1_mid_b: f.wave1TotalMidB,
        wave2_rlvr_b: f.wave2RlvrMidB,
        eval_rows: f.evalRows,
        benchmarks: f.linkedBenchmarks,
        saturated: f.saturatedBenchmarks,
        max_norm_pct: f.frontierMaxNormPct
      })),
    [fields]
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join">
          {(
            [
              ['dcri', 'X: DCRI'],
              ['wave1', 'X: W1 Tokens'],
              ['wave1_rlvr', 'X: W1+RLVR']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${quadX === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setQuadX(key)
                writeUrlParam('quadX', key, 'dcri')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="join">
          {(
            [
              ['evals', 'Evals'],
              ['benchmarks', 'Bench'],
              ['saturated', 'Sat'],
              ['frontier', 'Max%']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${quadY === key ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setQuadY(key)
                writeUrlParam('quadY', key, 'evals')
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={380}
        title="28-Field Token × Formalization × RLVR Quadrant Atlas"
        subtitle="White ring = Top-5 domain; bubble size = Wave 2 RLVR · dashed = median."
        sourceBadge="v_field_token_budgets"
        ariaLabel="28 scientific fields plotted by token stock or DCRI against evaluation rows, benchmarks, saturation, or frontier score"
        csvRows={csvRows}
        csvFilename="corpora-28-fields.csv"
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px] text-base-content/70">
        <span className="badge badge-outline badge-xs border-primary/40 text-primary">
          Full OLS R²: {((pvEval?.fullR2 ?? 0) * 100).toFixed(1)}% eval · {((pvBench?.fullR2 ?? 0) * 100).toFixed(1)}%
          bench · {((pvSat?.fullR2 ?? 0) * 100).toFixed(1)}% sat
        </span>
        <span className="badge badge-outline badge-xs border-base-content/20">
          W1 only R²: {((pvEval?.r2TokensOnly ?? 0) * 100).toFixed(1)}–{((pvSat?.r2TokensOnly ?? 0) * 100).toFixed(1)}%
          (ρ=
          {corrW1?.spearman.rho.toFixed(3) ?? '—'} n.s.)
        </span>
        <span className="badge badge-outline badge-xs border-accent/40 text-accent">
          W1+RLVR ρ={corrW1Rlvr?.spearman.rho.toFixed(3) ?? '—'} (p={corrW1Rlvr?.spearman.pValue.toFixed(3) ?? '—'})
        </span>
        <span className="badge badge-outline badge-xs border-warning/40 text-warning">
          DCRI ρ={corrDcri?.spearman.rho.toFixed(3) ?? '—'} · {data.meta.zeroBenchmarkFieldCount} zero-bench fields
        </span>
      </div>
    </div>
  )
}
