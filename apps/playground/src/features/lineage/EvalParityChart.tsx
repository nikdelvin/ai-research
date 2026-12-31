import { HudChart } from '@components/HudChart'
import type { LineagePayload } from '@data/builders/lineage'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useMemo } from 'react'
import { computeModelEvalDiff, type UnpackedModel } from './diff-engine'
import { EVAL_MATCH_MODES, type EvalMatchMode, type IndepFilter, writeLineageParams } from './url-state'

interface EvalParityChartProps {
  readonly data: LineagePayload
  readonly modelA: UnpackedModel | undefined
  readonly modelB: UnpackedModel | undefined
  readonly match: EvalMatchMode
  readonly indep: IndepFilter
}

const shortBenchLabel = (name: string): string => (name.length > 22 ? `${name.slice(0, 20)}…` : name)

export const EvalParityChart = ({ data, modelA, modelB, match, indep }: EvalParityChartProps) => {
  const independentOnly = indep === '1'
  const diff = useMemo(
    () =>
      computeModelEvalDiff(data, modelA?.idx ?? -1, modelB?.idx ?? -1, {
        match,
        independentOnly
      }),
    [data, modelA?.idx, modelB?.idx, match, independentOnly]
  )

  const topRows = useMemo(() => diff.matched.slice(0, 18).reverse(), [diff.matched])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(
    () =>
      diff.matched.map((r) => ({
        benchmark: r.benchName,
        version: r.version,
        harness: r.harnessName,
        source_type: r.sourceType,
        elicitation_a: r.elicitationA,
        effort_a: r.effortA,
        score_a: r.scoreA,
        elicitation_b: r.elicitationB,
        effort_b: r.effortB,
        score_b: r.scoreB,
        delta_b_minus_a: r.delta,
        effort_mismatch: r.effortMismatch
      })),
    [diff.matched]
  )

  const option: EChartsOption = useMemo(() => {
    if (topRows.length === 0) {
      return {
        graphic: [
          {
            type: 'text',
            left: 'center',
            top: 'middle',
            style: {
              text:
                diff.nonComparableBenchCount > 0
                  ? `0 matched slices (${diff.nonComparableBenchCount} overlapping benchmarks failed parity)`
                  : 'No shared harness-matched evaluations for this pair',
              fill: '#a1a1aa',
              fontFamily: 'JetBrains Mono',
              fontSize: 12
            }
          }
        ]
      }
    }

    const categories = topRows.map((r) => `${shortBenchLabel(r.benchName)}${r.effortMismatch ? ' *' : ''}`)
    return {
      grid: { left: 150, right: 26, top: 36, bottom: 26 },
      legend: { top: 2, data: [modelA?.name ?? 'Model A', modelB?.name ?? 'Model B'] },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const row = topRows[first?.dataIndex ?? -1]
          if (!row) return ''
          const sign = row.delta >= 0 ? '+' : ''
          return [
            `<strong>${row.benchName}</strong> (${row.version || 'default'})`,
            `Harness: ${row.harnessName || 'default'} · ${row.sourceType}`,
            `A (${row.elicitationA || 'std'}${row.effortA ? `/${row.effortA}` : ''}): <b>${row.scoreA}</b>`,
            `B (${row.elicitationB || 'std'}${row.effortB ? `/${row.effortB}` : ''}): <b>${row.scoreB}</b>`,
            `Δ (B − A): <b>${sign}${row.delta.toFixed(2)}</b>${row.effortMismatch ? ' · <span style="color:#fbbf24">Effort mismatch</span>' : ''}`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'value', max: (v) => Math.max(100, Math.ceil(v.max)) },
      yAxis: { type: 'category', data: categories, axisLabel: { fontSize: 10, color: '#a1a1aa' } },
      series: [
        {
          name: modelA?.name ?? 'Model A',
          type: 'bar',
          barMaxWidth: 10,
          itemStyle: { color: '#22d3ee' },
          data: topRows.map((r) => r.scoreA)
        },
        {
          name: modelB?.name ?? 'Model B',
          type: 'bar',
          barMaxWidth: 10,
          itemStyle: { color: '#a78bfa' },
          data: topRows.map((r) => r.scoreB)
        }
      ]
    }
  }, [topRows, diff.nonComparableBenchCount, modelA?.name, modelB?.name])

  const skippedTotal = diff.skippedSelfReportedCount + diff.skippedReproducedCount

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/70 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Harness match protocol">
            {EVAL_MATCH_MODES.map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={match === m}
                className={`tab font-mono-tabular text-[10px] uppercase ${match === m ? 'tab-active text-primary' : 'text-base-content/60'}`}
                onClick={() => writeLineageParams({ match: m })}
              >
                {m === 'strict' ? 'Strict 6-Key' : '4-Key Harness'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn btn-xs font-mono-tabular text-[10px] ${
              independentOnly
                ? 'btn-outline border-accent/50 text-accent'
                : 'btn-outline border-warning/60 text-warning'
            }`}
            onClick={() => writeLineageParams({ indep: independentOnly ? '0' : '1' })}
          >
            {independentOnly ? 'Independent Only' : 'Incl. Self-Reported & Repro'}
          </button>
        </div>

        <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className="badge badge-outline badge-xs border-primary/40 text-primary">
            Matched: {diff.matched.length}
          </span>
          <span className="badge badge-outline badge-xs border-base-content/20 text-base-content/75">
            Non-Comparable: {diff.nonComparableBenchCount}
          </span>
          <span className="badge badge-outline badge-xs border-base-content/20 text-base-content/75">
            Mean Δ: {diff.meanDelta !== null ? `${diff.meanDelta >= 0 ? '+' : ''}${diff.meanDelta.toFixed(2)}` : '—'}
          </span>
          {diff.effortMismatchCount > 0 && (
            <span className="badge badge-outline badge-xs border-warning/50 text-warning">
              Effort Mismatch: {diff.effortMismatchCount}
            </span>
          )}
          {independentOnly && skippedTotal > 0 && (
            <span className="badge badge-ghost badge-xs text-base-content/55">
              Hidden: {diff.skippedSelfReportedCount} self · {diff.skippedReproducedCount} repro
            </span>
          )}
        </div>
      </div>

      <HudChart
        title="Harness-Matched Evaluation Parity"
        subtitle={
          match === 'strict'
            ? `Exact 6-key parity across ${data.meta.strictHarnessCount} shared harnesses (zero fake cross-harness deltas)`
            : '4-key peak scores; * marks TTC elicitation/effort mismatch between A and B'
        }
        sourceBadge="evals"
        heightPx={380}
        option={option}
        csvRows={csvRows}
        csvFilename={`eval-parity-${match}.csv`}
        ariaLabel="Grouped horizontal bar chart comparing harness-matched evaluations between Model A and Model B"
      />

      {diff.matched.length > 0 && (
        <details className="collapse collapse-arrow border border-base-content/10 bg-base-200/70">
          <summary className="collapse-title font-mono-tabular py-2 text-[11px] font-semibold text-base-content/75 uppercase">
            Inspect All {diff.matched.length} Matched Slices &amp; Effort Metadata
          </summary>
          <div className="collapse-content max-h-72 overflow-y-auto px-2 pb-2">
            <table className="table table-xs table-pin-rows">
              <thead>
                <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                  <th>Benchmark</th>
                  <th>Harness / Ver</th>
                  <th>Source</th>
                  <th>Effort A / B</th>
                  <th className="text-right">A</th>
                  <th className="text-right">B</th>
                  <th className="text-right">Δ (B−A)</th>
                </tr>
              </thead>
              <tbody className="font-mono-tabular text-[11px]">
                {diff.matched.map((r) => (
                  <tr
                    key={`${r.benchShortId}-${r.version}-${r.harnessName}-${r.sourceType}-${r.elicitationA}-${r.effortA}-${r.elicitationB}-${r.effortB}`}
                    className="border-base-content/10"
                  >
                    <td className="text-base-content/90">{r.benchName}</td>
                    <td className="text-base-content/60">
                      {r.harnessName || 'default'} {r.version ? `· ${r.version}` : ''}
                    </td>
                    <td>
                      <span
                        className={`badge badge-xs text-[9px] ${
                          r.sourceType === 'self_reported'
                            ? 'badge-outline border-warning/60 text-warning'
                            : r.sourceType === 'reproduced'
                              ? 'badge-outline border-info/50 text-info'
                              : 'badge-ghost text-base-content/60'
                        }`}
                      >
                        {r.sourceType}
                      </span>
                    </td>
                    <td className={r.effortMismatch ? 'text-warning' : 'text-base-content/60'}>
                      {`${r.elicitationA || 'std'}${r.effortA ? `/${r.effortA}` : ''}`}
                      {r.effortMismatch ? ` ≠ ${r.elicitationB || 'std'}${r.effortB ? `/${r.effortB}` : ''}` : ''}
                    </td>
                    <td className="text-right text-primary">{r.scoreA.toFixed(1)}</td>
                    <td className="text-right text-secondary">{r.scoreB.toFixed(1)}</td>
                    <td
                      className={`text-right ${r.delta > 0 ? 'text-accent' : r.delta < 0 ? 'text-error' : 'text-base-content/50'}`}
                    >
                      {r.delta >= 0 ? `+${r.delta.toFixed(2)}` : r.delta.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  )
}
