import type { EconomicsPayload } from '@data/builders/economics'
import { type CsvPrimitive, rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import { archCodeToKind, computeExactFlopsPerTask, formatFlops, formatTokens, formatUsd } from './pareto-engine'
import { type EconomicsEvidenceTab, EVIDENCE_TABS, readUrlParam, writeUrlParam } from './url-state'

interface EconomicsEvidenceTableProps {
  readonly data: EconomicsPayload
}

type SortDir = 'asc' | 'desc'

interface ParetoFlatRow {
  readonly suiteName: string
  readonly costUnit: string
  readonly modelId: string
  readonly openness: string
  readonly score: number
  readonly cost: number
  readonly tokens: number | null
  readonly exactFlops: number | null
  readonly harness: string
  readonly effort: string
}

interface DeflationFlatRow {
  readonly scope: string
  readonly eciThreshold: number
  readonly firstDate: string
  readonly firstModelId: string
  readonly firstUsd: number
  readonly latestDate: string
  readonly latestModelId: string
  readonly latestUsd: number
  readonly dropFactorX: number
  readonly annualizedX: number | null
}

export const EconomicsEvidenceTable = ({ data }: EconomicsEvidenceTableProps) => {
  const [tab, setTab] = useState<EconomicsEvidenceTab>('pareto')
  const [query, setQuery] = useState('')
  const [sortCol, setSortCol] = useState('default')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setTab(readUrlParam(params, 'tab', EVIDENCE_TABS, 'pareto'))
  }, [])

  const updateTab = (next: EconomicsEvidenceTab): void => {
    setTab(next)
    setSortCol('default')
    setSortDir(next === 'proliferation' ? 'asc' : 'desc')
    writeUrlParam('tab', next, 'pareto')
  }

  const toggleSort = (col: string): void => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortCol(col)
      setSortDir('desc')
    }
  }

  const q = query.trim().toLowerCase()

  const paretoAll: ParetoFlatRow[] = useMemo(() => {
    const out: ParetoFlatRow[] = []
    for (const suite of data.paretoSuites) {
      for (const [mIdx, score, cost, tokens, hIdx, , eIdx, actB, totB, archCode] of suite.points) {
        const m = data.dicts.models[mIdx]
        out.push({
          suiteName: suite.shortName,
          costUnit: suite.costUnit === 'usd_total_suite' ? '$/suite' : '$/task',
          modelId: m?.[0] ?? 'unknown',
          openness: m?.[3] ?? 'L0',
          score,
          cost,
          tokens,
          exactFlops: computeExactFlopsPerTask(tokens, actB, totB, archCodeToKind(archCode)),
          harness: data.dicts.harnesses[hIdx] ?? 'default',
          effort: data.dicts.efforts[eIdx] ?? 'default'
        })
      }
    }
    return out
  }, [data.paretoSuites, data.dicts])

  const paretoRows = useMemo(() => {
    const filtered = paretoAll.filter((r) =>
      q === ''
        ? true
        : r.suiteName.toLowerCase().includes(q) ||
          r.modelId.toLowerCase().includes(q) ||
          r.harness.toLowerCase().includes(q)
    )
    const mult = sortDir === 'asc' ? 1 : -1
    const sorted =
      sortCol === 'default'
        ? [...filtered].sort((a, b) => b.score - a.score || a.cost - b.cost)
        : [...filtered].sort((a, b) => {
            if (sortCol === 'suite') return a.suiteName.localeCompare(b.suiteName) * mult
            if (sortCol === 'model') return a.modelId.localeCompare(b.modelId) * mult
            if (sortCol === 'score') return (a.score - b.score) * mult
            if (sortCol === 'cost') return (a.cost - b.cost) * mult
            if (sortCol === 'tokens') return ((a.tokens ?? -1) - (b.tokens ?? -1)) * mult
            return 0
          })
    return sorted
  }, [paretoAll, q, sortCol, sortDir])

  const deflationRows: DeflationFlatRow[] = useMemo(() => {
    const push = (scope: string, rows: EconomicsPayload['deflation']['summaryAll']) =>
      rows.map((r) => ({
        scope,
        eciThreshold: r.eciThreshold,
        firstDate: r.firstDate,
        firstModelId: r.firstModelId,
        firstUsd: r.firstBlendedUsdPerM,
        latestDate: r.latestDate,
        latestModelId: r.latestModelId,
        latestUsd: r.latestBlendedUsdPerM,
        dropFactorX: r.dropFactorX,
        annualizedX: r.annualizedDropFactorX
      }))
    const all = [...push('All-Host', data.deflation.summaryAll), ...push('Major-Cloud', data.deflation.summaryMajor)]
    return all.filter((r) =>
      q === ''
        ? true
        : r.scope.toLowerCase().includes(q) ||
          r.firstModelId.toLowerCase().includes(q) ||
          r.latestModelId.toLowerCase().includes(q) ||
          `>=${r.eciThreshold}`.includes(q)
    )
  }, [data.deflation, q])

  const pricingRows = useMemo(() => {
    const mapped = data.pricing2026.map(([mIdx, eci, minUsd, maxUsd, , , cacheRatio, hostCount, spreadX]) => ({
      modelId: data.dicts.models[mIdx]?.[0] ?? 'unknown',
      openness: data.dicts.models[mIdx]?.[3] ?? 'L0',
      eci,
      minUsd,
      maxUsd,
      cacheRatio,
      hostCount,
      spreadX
    }))
    const filtered = mapped.filter((r) =>
      q === '' ? true : r.modelId.toLowerCase().includes(q) || r.openness.toLowerCase().includes(q)
    )
    if (sortCol === 'default') return filtered
    const mult = sortDir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortCol === 'model') return a.modelId.localeCompare(b.modelId) * mult
      if (sortCol === 'eci') return ((a.eci ?? -1) - (b.eci ?? -1)) * mult
      if (sortCol === 'minUsd') return (a.minUsd - b.minUsd) * mult
      if (sortCol === 'hosts') return (a.hostCount - b.hostCount) * mult
      if (sortCol === 'spread') return (a.spreadX - b.spreadX) * mult
      return 0
    })
  }, [data.pricing2026, data.dicts.models, q, sortCol, sortDir])

  const prolifRows = useMemo(() => {
    const filtered = data.proliferation.thresholds.filter((r) =>
      q === ''
        ? true
        : `${r.thresholdEci}`.includes(q) ||
          (r.closedModelId ?? '').toLowerCase().includes(q) ||
          (r.openAnyModelId ?? '').toLowerCase().includes(q) ||
          (r.consumer24GbModelId ?? '').toLowerCase().includes(q)
    )
    if (sortCol === 'default') return filtered
    const mult = sortDir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortCol === 'thr') return (a.thresholdEci - b.thresholdEci) * mult
      if (sortCol === 'lag1') return ((a.lag1AnyMonths ?? 999) - (b.lag1AnyMonths ?? 999)) * mult
      if (sortCol === 'lag24') {
        return ((a.totalClosedToConsumer24GbMonths ?? 999) - (b.totalClosedToConsumer24GbMonths ?? 999)) * mult
      }
      return 0
    })
  }, [data.proliferation.thresholds, q, sortCol, sortDir])

  const handleExportCsv = (): void => {
    let rows: Record<string, CsvPrimitive>[] = []
    if (tab === 'pareto') {
      rows = paretoRows.map((r) => ({
        suite: r.suiteName,
        unit: r.costUnit,
        model_id: r.modelId,
        openness: r.openness,
        score_pct: r.score,
        cost_usd: r.cost,
        tokens_per_task: r.tokens,
        exact_active_flops: r.exactFlops,
        harness: r.harness,
        effort: r.effort
      }))
    } else if (tab === 'deflation') {
      rows = deflationRows.map((r) => ({ ...r }))
    } else if (tab === 'pricing') {
      rows = pricingRows.map((r) => ({
        model_id: r.modelId,
        openness: r.openness,
        eci: r.eci,
        min_blended_usd_m: r.minUsd,
        max_blended_usd_m: r.maxUsd,
        hosts: r.hostCount,
        spread_x: r.spreadX,
        cache_ratio: r.cacheRatio
      }))
    } else {
      rows = prolifRows.map((r) => ({
        eci_threshold: r.thresholdEci,
        closed_model: r.closedModelId,
        open_any_model: r.openAnyModelId,
        lag1_any_mo: r.lag1AnyMonths,
        lag1_osi_mo: r.lag1PermissiveMonths,
        consumer_24gb_model: r.consumer24GbModelId,
        total_24gb_mo: r.totalClosedToConsumer24GbMonths,
        total_128gb_mo: r.totalClosedToProsumer128GbMonths
      }))
    }
    if (rows.length === 0) return
    triggerTextDownload(`economics-evidence-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  const arrow = (col: string): string => (sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '')
  const activeCount =
    tab === 'pareto'
      ? paretoRows.length
      : tab === 'deflation'
        ? deflationRows.length
        : tab === 'pricing'
          ? pricingRows.length
          : prolifRows.length

  const displayPareto = paretoRows.slice(0, 150)

  return (
    <section
      className="relative border border-base-content/10 bg-base-200/75 p-4"
      aria-label="Economics evidence tables"
    >
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Evidence table selector">
          {(
            [
              ['pareto', `Pareto (${data.meta.canonicalParetoRuns.toLocaleString('en-US')})`],
              ['deflation', `Deflation (${deflationRows.length})`],
              ['pricing', `2026 Pricing (${data.meta.pricingModels2026Paid})`],
              ['proliferation', `Lag (${data.proliferation.thresholds.length})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => updateTab(key)}
              className={`tab font-mono-tabular ${tab === key ? 'tab-active text-primary' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter rows…"
            aria-label="Filter economics evidence rows"
            className="input input-xs font-mono-tabular w-40 border-base-content/20 bg-base-300"
          />
          <span className="badge badge-ghost badge-xs font-mono-tabular text-base-content/60">
            {tab === 'pareto' && paretoRows.length > 150 ? `150 / ${activeCount} rows` : `${activeCount} rows`}
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
          >
            CSV
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-x-auto overflow-y-auto">
        {tab === 'pareto' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('suite')}>
                    Suite{arrow('suite')}
                  </button>
                </th>
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('model')}>
                    Model{arrow('model')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('score')}>
                    Score %{arrow('score')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('cost')}>
                    Cost{arrow('cost')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('tokens')}>
                    Tokens{arrow('tokens')}
                  </button>
                </th>
                <th className="text-right">FLOPs</th>
                <th>Harness · Effort</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {displayPareto.map((r) => (
                <tr
                  key={`${r.suiteName}-${r.modelId}-${r.harness}-${r.effort}-${r.score}-${r.cost}-${r.tokens ?? 'na'}`}
                  className="border-base-content/10 hover:bg-base-300/40"
                >
                  <td className="text-base-content/85">
                    {r.suiteName} <span className="text-[9px] text-base-content/45">{r.costUnit}</span>
                  </td>
                  <td className="text-primary">{r.modelId}</td>
                  <td className="text-right font-semibold text-base-content">{r.score.toFixed(2)}%</td>
                  <td className="text-right text-base-content/80">{formatUsd(r.cost)}</td>
                  <td className="text-right text-base-content/65">
                    {r.tokens !== null ? formatTokens(r.tokens) : '—'}
                  </td>
                  <td className="text-right text-base-content/65">
                    {r.exactFlops !== null ? formatFlops(r.exactFlops) : r.tokens !== null ? 'undisclosed' : '—'}
                  </td>
                  <td className="text-base-content/60">
                    {r.harness} · {r.effort}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'deflation' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Scope</th>
                <th>ECI Band</th>
                <th>First Floor</th>
                <th className="text-right">First $/M</th>
                <th>Latest Floor</th>
                <th className="text-right">Latest $/M</th>
                <th className="text-right">Drop (×)</th>
                <th className="text-right">Annual (×/yr)</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {deflationRows.map((r) => (
                <tr key={`${r.scope}-${r.eciThreshold}`} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="text-base-content/85">{r.scope}</td>
                  <td className="text-primary">≥ {r.eciThreshold}</td>
                  <td className="text-base-content/65">
                    {r.firstModelId} ({r.firstDate.slice(0, 7)})
                  </td>
                  <td className="text-right text-base-content/80">{formatUsd(r.firstUsd)}</td>
                  <td className="text-base-content/65">
                    {r.latestModelId} ({r.latestDate.slice(0, 7)})
                  </td>
                  <td className="text-right text-accent">{formatUsd(r.latestUsd)}</td>
                  <td className="text-right font-semibold text-base-content">{r.dropFactorX.toFixed(1)}×</td>
                  <td className="text-right text-base-content/70">
                    {r.annualizedX !== null ? `${r.annualizedX.toFixed(2)}×/yr` : '<0.9 yr'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'pricing' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('model')}>
                    Model{arrow('model')}
                  </button>
                </th>
                <th>Open</th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('eci')}>
                    ECI{arrow('eci')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('minUsd')}>
                    Min $/M{arrow('minUsd')}
                  </button>
                </th>
                <th className="text-right">Max $/M</th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('hosts')}>
                    Hosts{arrow('hosts')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('spread')}>
                    Spread{arrow('spread')}
                  </button>
                </th>
                <th className="text-right">Cache Disc.</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {pricingRows.map((r) => (
                <tr key={r.modelId} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="text-primary">{r.modelId}</td>
                  <td className="text-base-content/65">{r.openness}</td>
                  <td className="text-right text-base-content/80">{r.eci !== null ? r.eci.toFixed(2) : '—'}</td>
                  <td className="text-right text-accent">{formatUsd(r.minUsd)}</td>
                  <td className="text-right text-base-content/75">{formatUsd(r.maxUsd)}</td>
                  <td className="text-right text-base-content/70">{r.hostCount}</td>
                  <td
                    className={`text-right font-semibold ${r.spreadX >= 4 ? 'text-error' : r.spreadX >= 2 ? 'text-warning' : 'text-base-content/70'}`}
                  >
                    {r.spreadX.toFixed(2)}×
                  </td>
                  <td className="text-right text-base-content/65">
                    {r.cacheRatio !== null ? `${((1 - r.cacheRatio) * 100).toFixed(0)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'proliferation' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('thr')}>
                    ECI{arrow('thr')}
                  </button>
                </th>
                <th>Closed First</th>
                <th>Open-Any First</th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('lag1')}>
                    Lag 1 (mo){arrow('lag1')}
                  </button>
                </th>
                <th className="text-right">Lag 1 OSI</th>
                <th>24GB ≤36B Model</th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('lag24')}>
                    Total 24GB{arrow('lag24')}
                  </button>
                </th>
                <th className="text-right">Total 128GB</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {prolifRows.map((r) => (
                <tr key={r.thresholdEci} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="font-semibold text-primary">≥ {r.thresholdEci}</td>
                  <td className="text-base-content/75">{r.closedModelId ?? '—'}</td>
                  <td className="text-base-content/75">{r.openAnyModelId ?? '—'}</td>
                  <td className="text-right text-base-content">
                    {r.lag1AnyMonths !== null ? r.lag1AnyMonths.toFixed(1) : '—'}
                  </td>
                  <td className="text-right text-accent">
                    {r.lag1PermissiveMonths !== null ? r.lag1PermissiveMonths.toFixed(1) : '—'}
                  </td>
                  <td className="text-base-content/65">{r.consumer24GbModelId ?? 'unreached'}</td>
                  <td className="text-right text-warning">
                    {r.totalClosedToConsumer24GbMonths !== null
                      ? `${r.totalClosedToConsumer24GbMonths.toFixed(1)}m`
                      : '—'}
                  </td>
                  <td className="text-right text-secondary">
                    {r.totalClosedToProsumer128GbMonths !== null
                      ? `${r.totalClosedToProsumer128GbMonths.toFixed(1)}m`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
