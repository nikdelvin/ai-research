import { HudChart } from '@components/HudChart'
import type { EconomicsPayload, ParetoSuitePayload } from '@data/builders/economics'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption, SeriesOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  archCodeToKind,
  computeExactFlopsPerTask,
  computeParetoFrontier,
  filterSuitePoints,
  formatFlops,
  formatTokens,
  formatUsd,
  matchesOpennessFilter,
  type OpennessCode,
  type OpennessFilter,
  type ScaffoldFilter,
  summarizeArc3AdapterPairs
} from './pareto-engine'
import {
  OPENNESS_FILTERS,
  PARETO_AXES,
  type ParetoAxis,
  readUrlParam,
  SCAFFOLD_FILTERS,
  SUITE_SLUGS,
  type SuiteSlug,
  writeUrlParam
} from './url-state'

interface ParetoFrontierHeroProps {
  readonly data: EconomicsPayload
}

const OPENNESS_COLORS: Readonly<Record<OpennessCode, string>> = {
  L0: '#22d3ee',
  L1: '#fbbf24',
  L2: '#34d399',
  L3: '#34d399',
  L4: '#a78bfa'
}

const OPENNESS_LABELS: Readonly<Record<OpennessCode, string>> = {
  L0: 'L0 Closed',
  L1: 'L1 Restricted',
  L2: 'L2 Permissive',
  L3: 'L3 Open Recipe',
  L4: 'L4 Open Science'
}

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

interface PlottedScatterDatum {
  readonly value: [number, number]
  readonly modelId: string
  readonly modelName: string
  readonly openness: OpennessCode
  readonly harness: string
  readonly effort: string
  readonly cost: number | null
  readonly tokens: number | null
  readonly exactFlops: number | null
  readonly version: string
  readonly isRefinement: boolean
}

export const ParetoFrontierHero = ({ data }: ParetoFrontierHeroProps) => {
  const [suiteSlug, setSuiteSlug] = useState<SuiteSlug>('arc-agi-1')
  const [axis, setAxis] = useState<ParetoAxis>('cost')
  const [openness, setOpenness] = useState<OpennessFilter>('all')
  const [scaffold, setScaffold] = useState<ScaffoldFilter>('all')
  const [poolTbAllVersions, setPoolTbAllVersions] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setSuiteSlug(readUrlParam(params, 'suite', SUITE_SLUGS, 'arc-agi-1'))
    setAxis(readUrlParam(params, 'axis', PARETO_AXES, 'cost'))
    setOpenness(readUrlParam(params, 'openness', OPENNESS_FILTERS, 'all'))
    setScaffold(readUrlParam(params, 'scaffold', SCAFFOLD_FILTERS, 'all'))
  }, [])

  const suite: ParetoSuitePayload = useMemo(() => {
    const matched = data.paretoSuites.find((s) => s.slug === suiteSlug) ?? data.paretoSuites[0]
    if (matched) return matched
    return {
      slug: 'arc-agi-1',
      benchmarkId: 'bench/arc-agi-1',
      version: 'semi-private-v1',
      name: 'ARC-AGI-1',
      shortName: 'ARC-AGI-1',
      costUnit: 'usd_per_task',
      totalRows: 0,
      positiveRows: 0,
      zeroCostRows: 0,
      humanBaselineScore: null,
      humanCostUsd: null,
      points: []
    }
  }, [data.paretoSuites, suiteSlug])

  const isTerminalBench = suite.benchmarkId === 'bench/terminal-bench'
  const isArc3 = suite.slug === 'arc-agi-3'
  const effectiveAxis: ParetoAxis = !isTerminalBench && axis !== 'cost' ? 'cost' : axis

  const updateSuite = (next: SuiteSlug): void => {
    setSuiteSlug(next)
    writeUrlParam('suite', next, 'arc-agi-1')
    const nextSuite = data.paretoSuites.find((s) => s.slug === next)
    if (nextSuite && nextSuite.benchmarkId !== 'bench/terminal-bench' && axis !== 'cost') {
      setAxis('cost')
      writeUrlParam('axis', 'cost', 'cost')
    }
    if (next !== 'arc-agi-3' && scaffold !== 'all') {
      setScaffold('all')
      writeUrlParam('scaffold', 'all', 'all')
    }
  }

  const updateAxis = (next: ParetoAxis): void => {
    setAxis(next)
    writeUrlParam('axis', next, 'cost')
  }

  const updateOpenness = (next: OpennessFilter): void => {
    setOpenness(next)
    writeUrlParam('openness', next, 'all')
  }

  const updateScaffold = (next: ScaffoldFilter): void => {
    setScaffold(next)
    writeUrlParam('scaffold', next, 'all')
  }

  const arc3Summary = useMemo(() => {
    const arc3 = data.paretoSuites.find((s) => s.slug === 'arc-agi-3')
    if (!arc3) return null
    return summarizeArc3AdapterPairs(arc3.points, data.dicts.harnesses, data.dicts.efforts)
  }, [data.paretoSuites, data.dicts.harnesses, data.dicts.efforts])

  const viewState = useMemo(() => {
    if (isTerminalBench && effectiveAxis !== 'cost' && poolTbAllVersions) {
      const items: PlottedScatterDatum[] = []
      let quarantined = 0
      for (const [
        version,
        modelIdx,
        score,
        costUsd,
        tokens,
        activeB,
        totalB,
        archCode,
        effortIdx
      ] of data.tbTokenSeries) {
        const model = data.dicts.models[modelIdx]
        const openCode: OpennessCode = model ? model[3] : 'L0'
        if (!matchesOpennessFilter(openCode, openness)) continue
        const flops = computeExactFlopsPerTask(tokens, activeB, totalB, archCodeToKind(archCode))
        if (effectiveAxis === 'flops' && flops === null) {
          quarantined += 1
          continue
        }
        const xVal = effectiveAxis === 'tokens' ? tokens : (flops ?? 0)
        if (xVal <= 0) continue
        items.push({
          value: [xVal, score],
          modelId: model?.[0] ?? 'unknown',
          modelName: model?.[1] ?? 'Unknown',
          openness: openCode,
          harness: `terminal-bench ${version}`,
          effort: data.dicts.efforts[effortIdx] ?? 'default',
          cost: costUsd,
          tokens,
          exactFlops: flops,
          version,
          isRefinement: false
        })
      }
      const frontier = computeParetoFrontier(items.map((it) => ({ ...it, x: it.value[0], y: it.value[1] })))
      return {
        items,
        frontier,
        zeroCostExcluded: 0,
        quarantinedFlops: quarantined,
        isPooledTb: true
      }
    }

    const filtered = filterSuitePoints(suite.costUnit, suite.points, data.dicts.models, data.dicts.harnesses, {
      axis: effectiveAxis,
      openness,
      scaffold,
      isArc3
    })

    let quarantined = 0
    if (effectiveAxis === 'flops') {
      for (const pt of suite.points) {
        const mInfo = data.dicts.models[pt[0]]
        if (!matchesOpennessFilter(mInfo ? mInfo[3] : 'L0', openness)) continue
        const flops = computeExactFlopsPerTask(pt[3], pt[7], pt[8], archCodeToKind(pt[9]))
        if (flops === null) quarantined += 1
      }
    }

    const toDatum = (pt: (typeof filtered.plotted)[number]): PlottedScatterDatum => {
      const mInfo = data.dicts.models[pt.modelIdx]
      const xVal =
        effectiveAxis === 'cost' ? pt.cost : effectiveAxis === 'tokens' ? (pt.tokens ?? 0) : (pt.exactFlops ?? 0)
      return {
        value: [xVal, pt.score],
        modelId: mInfo?.[0] ?? 'unknown',
        modelName: mInfo?.[1] ?? 'Unknown',
        openness: pt.openness,
        harness: pt.harnessName,
        effort: data.dicts.efforts[pt.effortIdx] ?? 'default',
        cost: pt.cost,
        tokens: pt.tokens,
        exactFlops: pt.exactFlops,
        version: suite.version,
        isRefinement: pt.isRefinementScaffold
      }
    }

    return {
      items: filtered.plotted.map(toDatum),
      frontier: filtered.frontier.map(toDatum),
      zeroCostExcluded: filtered.zeroCostExcluded,
      quarantinedFlops: quarantined,
      isPooledTb: false
    }
  }, [data, suite, isTerminalBench, isArc3, effectiveAxis, openness, scaffold, poolTbAllVersions])

  const unitLabel = useMemo(() => {
    if (effectiveAxis === 'tokens') return 'Tokens / task (log)'
    if (effectiveAxis === 'flops') return 'Exact active FLOPs / task = 2·N_act·T (log)'
    return suite.costUnit === 'usd_total_suite'
      ? 'Total suite cost USD (log · isolated)'
      : 'Inference cost USD / task (log)'
  }, [effectiveAxis, suite.costUnit])

  const option: EChartsOption = useMemo(() => {
    const byBucket: Record<'L0' | 'L1' | 'L2' | 'L4', PlottedScatterDatum[]> = {
      L0: [],
      L1: [],
      L2: [],
      L4: []
    }
    const refinementItems: PlottedScatterDatum[] = []

    for (const item of viewState.items) {
      if (item.isRefinement) {
        refinementItems.push(item)
        continue
      }
      if (item.openness === 'L3') byBucket.L2.push(item)
      else byBucket[item.openness].push(item)
    }

    const frontierLineData = viewState.frontier.map((d) => d.value as [number, number])

    const series: SeriesOption[] = [
      {
        name: 'Pareto Frontier',
        type: 'line',
        data: frontierLineData,
        step: 'end',
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: '#22d3ee', width: 2 },
        itemStyle: { color: '#22d3ee', borderColor: '#09090b', borderWidth: 1 },
        z: 5
      }
    ]

    const bucketOrder: readonly ('L0' | 'L1' | 'L2' | 'L4')[] = ['L0', 'L1', 'L2', 'L4']
    for (const key of bucketOrder) {
      if (byBucket[key].length === 0) continue
      series.push({
        name: OPENNESS_LABELS[key],
        type: 'scatter',
        data: byBucket[key],
        symbolSize: 7,
        itemStyle: { color: OPENNESS_COLORS[key], opacity: 0.78 },
        z: 3
      })
    }

    if (refinementItems.length > 0) {
      series.push({
        name: 'Refinement Scaffold',
        type: 'scatter',
        data: refinementItems,
        symbol: 'diamond',
        symbolSize: 11,
        itemStyle: { color: '#fbbf24', borderColor: '#09090b', borderWidth: 1.5 },
        z: 6
      })
    }

    if (suite.slug === 'terminal-bench-4.1' && effectiveAxis === 'cost' && data.tb41SaturationDeltas.length > 0) {
      const satLines: Array<[{ coord: [number, number] }, { coord: [number, number] }]> = []
      for (const delta of data.tb41SaturationDeltas.slice(0, 6)) {
        if (delta.bestPreMaxCostUsd && delta.maxCostUsd && delta.bestPreMaxCostUsd > 0 && delta.maxCostUsd > 0) {
          satLines.push([
            { coord: [delta.bestPreMaxCostUsd, delta.bestPreMaxScore] },
            { coord: [delta.maxCostUsd, delta.maxScore] }
          ])
        }
      }
      if (satLines.length > 0) {
        series.push({
          name: 'xhigh→max Saturation',
          type: 'line',
          data: [],
          markLine: {
            silent: true,
            symbol: ['none', 'arrow'],
            symbolSize: 7,
            lineStyle: { color: '#fb7185', type: 'dashed', width: 1.2 },
            label: { show: false },
            data: satLines
          }
        })
      }
    }

    if (effectiveAxis === 'cost' && (suite.humanCostUsd !== null || suite.humanBaselineScore !== null)) {
      const lineData: Array<Record<string, unknown>> = []
      if (suite.humanCostUsd !== null) {
        lineData.push({
          xAxis: suite.humanCostUsd,
          lineStyle: { color: '#fb7185', type: 'dashed', width: 1.5 },
          label: {
            formatter: `Human panel $${suite.humanCostUsd}/task`,
            color: '#fb7185',
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            position: 'insideEndTop'
          }
        })
      }
      if (suite.humanBaselineScore !== null) {
        lineData.push({
          yAxis: suite.humanBaselineScore,
          lineStyle: { color: '#94a3b8', type: 'dotted', width: 1.2 },
          label: {
            formatter: `Human ${suite.humanBaselineScore}%`,
            color: '#94a3b8',
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            position: 'insideStartTop'
          }
        })
      }
      series[0] = {
        ...series[0],
        markLine: {
          silent: true,
          symbol: 'none',
          data: lineData as never
        }
      } as SeriesOption
    }

    return {
      grid: { top: 44, right: 26, bottom: 52, left: 56, containLabel: true },
      legend: { top: 4, itemWidth: 10, itemHeight: 10 },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: PlottedScatterDatum | [number, number] }
          if (!p.data || Array.isArray(p.data)) return ''
          const d = p.data
          const costStr =
            d.cost !== null
              ? `${formatUsd(d.cost)}${suite.costUnit === 'usd_total_suite' ? ' / suite' : ' / task'}`
              : '—'
          const tokStr = d.tokens !== null ? formatTokens(d.tokens) : '—'
          const flopStr =
            d.exactFlops !== null ? `${formatFlops(d.exactFlops)} FLOPs` : 'Quarantined (undisclosed active)'
          return [
            `<strong>${escapeHtml(d.modelName)}</strong>`,
            `<span style="color:#a1a1aa">${escapeHtml(d.modelId)} · ${escapeHtml(d.openness)}</span>`,
            `Score: <b>${d.value[1].toFixed(2)}%</b>`,
            `Cost: ${costStr}`,
            `Tokens/task: ${tokStr}`,
            `Active FLOPs: ${flopStr}`,
            `Harness: ${escapeHtml(d.harness)} · effort=${escapeHtml(d.effort)}`
          ].join('<br/>')
        }
      },
      xAxis: {
        type: 'log',
        name: unitLabel,
        nameLocation: 'middle',
        nameGap: 32,
        nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: 'JetBrains Mono' },
        axisLabel: {
          formatter: (val: number) =>
            effectiveAxis === 'tokens'
              ? formatTokens(val)
              : effectiveAxis === 'flops'
                ? formatFlops(val)
                : formatUsd(val)
        }
      },
      yAxis: {
        type: 'value',
        name: 'Score (%)',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: 'JetBrains Mono' },
        min: 0,
        max: 105
      },
      series
    }
  }, [viewState, suite, effectiveAxis, unitLabel, data.tb41SaturationDeltas])

  const csvRows: Record<string, CsvPrimitive>[] = useMemo(
    () =>
      viewState.items.map((it) => ({
        suite: viewState.isPooledTb ? `terminal-bench-${it.version}` : suite.slug,
        cost_unit: suite.costUnit,
        model_id: it.modelId,
        openness: it.openness,
        score_pct: it.value[1],
        cost_usd: it.cost,
        tokens_per_task: it.tokens,
        exact_active_flops: it.exactFlops,
        harness: it.harness,
        effort: it.effort
      })),
    [viewState, suite.slug, suite.costUnit]
  )

  const subtitle = viewState.isPooledTb
    ? `Pooled TB 2.1–4.1 · ${viewState.items.length} plotted · ${viewState.frontier.length} frontier pts`
    : `${suite.costUnit === 'usd_total_suite' ? 'Suite-total USD axis (isolated)' : 'Per-task USD axis'} · ${viewState.items.length} plotted · ${viewState.frontier.length} frontier pts`

  const perTaskSuites = data.paretoSuites.filter((s) => s.costUnit === 'usd_per_task')
  const totalSuites = data.paretoSuites.filter((s) => s.costUnit === 'usd_total_suite')

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/70 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-mono-tabular flex items-center gap-1.5 text-[10px] text-base-content/60 uppercase">
            Suite
            <select
              className="select select-xs font-mono-tabular border-base-content/20 bg-base-300 text-xs text-base-content"
              value={suiteSlug}
              onChange={(e) => updateSuite(e.target.value as SuiteSlug)}
              aria-label="Select Pareto benchmark suite"
            >
              <optgroup label="Per-Task Cost ($/task · 8 suites)">
                {perTaskSuites.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.shortName} (n={s.totalRows})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Total Suite Cost ($/suite · 2 isolated)">
                {totalSuites.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.shortName} (n={s.totalRows} · $/suite)
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="X-axis metric">
            {(
              [
                ['cost', suite.costUnit === 'usd_total_suite' ? '$/suite' : '$/task'],
                ['tokens', 'Tokens/task'],
                ['flops', 'FLOPs/task']
              ] as const
            ).map(([key, label]) => {
              const disabled = key !== 'cost' && !isTerminalBench
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  disabled={disabled}
                  aria-selected={effectiveAxis === key}
                  onClick={() => !disabled && updateAxis(key)}
                  className={`tab font-mono-tabular ${effectiveAxis === key ? 'tab-active text-primary' : ''} ${disabled ? 'opacity-35' : ''}`}
                  title={disabled ? 'Tokens and exact active FLOPs available on Terminal-Bench suites' : undefined}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {isTerminalBench && effectiveAxis !== 'cost' && (
            <button
              type="button"
              onClick={() => setPoolTbAllVersions((v) => !v)}
              className={`btn btn-xs font-mono-tabular ${poolTbAllVersions ? 'btn-soft btn-primary' : 'btn-ghost border border-base-content/15'}`}
            >
              {poolTbAllVersions ? 'TB 2.1–4.1 Pooled' : `Only ${suite.shortName}`}
            </button>
          )}

          {isArc3 && (
            <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="ARC-AGI-3 scaffold">
              {(
                [
                  ['all', 'All'],
                  ['standard', 'Standard'],
                  ['adapter', 'Adapter']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={scaffold === key}
                  onClick={() => updateScaffold(key)}
                  className={`tab font-mono-tabular ${scaffold === key ? 'tab-active text-accent' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Openness filter">
            {(
              [
                ['all', 'All'],
                ['L0', 'L0'],
                ['L1', 'L1'],
                ['L2', 'L2'],
                ['L4', 'L4']
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={openness === key}
                onClick={() => updateOpenness(key)}
                className={`tab font-mono-tabular ${openness === key ? 'tab-active text-primary' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>

          {viewState.zeroCostExcluded > 0 && (
            <span className="badge badge-outline badge-xs badge-warning font-mono-tabular">
              {viewState.zeroCostExcluded} $0 excl.
            </span>
          )}
          {effectiveAxis === 'flops' && (
            <span className="badge badge-outline badge-xs badge-warning font-mono-tabular">
              {viewState.quarantinedFlops} quarantined
            </span>
          )}
          {isArc3 && arc3Summary && (
            <span className="badge badge-soft badge-xs badge-accent font-mono-tabular">
              {arc3Summary.adapterWins}/{arc3Summary.pairedCount} Adapter · +{arc3Summary.medianDeltaPp}pp ·{' '}
              {arc3Summary.medianCostRatio}× cost
            </span>
          )}
        </div>
      </div>

      {effectiveAxis === 'flops' && (
        <div role="alert" className="alert alert-warning alert-soft font-mono-tabular py-1.5 text-[11px]">
          <span>
            Strict <code className="font-semibold">2×N_active×T_tokens</code>: {data.meta.tbExactFlopsRuns} exact
            active-param MoE runs ({data.meta.tbExactFlopsModels} models); {data.meta.tbQuarantinedFlopsRuns}{' '}
            undisclosed-active runs quarantined incl. {data.meta.tbGrok47QuarantinedRuns} xai/grok-4.7 (2,100B total,
            null arch/active).
          </span>
        </div>
      )}

      <HudChart
        option={option}
        heightPx={440}
        title={`Pareto Frontier · ${viewState.isPooledTb ? 'Terminal-Bench 2.1–4.1' : suite.name}`}
        subtitle={subtitle}
        sourceBadge={suite.costUnit === 'usd_total_suite' ? '$/suite' : '$/task'}
        ariaLabel={`Score versus ${unitLabel} Pareto frontier scatter plot for ${suite.name}`}
        csvRows={csvRows}
        csvFilename={`pareto-${suite.slug}-${effectiveAxis}.csv`}
      />
    </div>
  )
}
