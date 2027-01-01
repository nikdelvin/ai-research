import type { ProgressPayload } from '@data/builders/progress'
import { type CsvPrimitive, rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import { EVIDENCE_TABS, type EvidenceTab, formatPValue, readUrlParam, writeUrlParam } from './url-state'

interface ProgressEvidenceTableProps {
  readonly data: ProgressPayload
}

type SortDir = 'asc' | 'desc'

interface OlsDisplayRow {
  readonly model: string
  readonly n: number
  readonly r2: number
  readonly predictor: string
  readonly beta: number
  readonly se: number
  readonly tStat: number
  readonly pValue: number
}

export const ProgressEvidenceTable = ({ data }: ProgressEvidenceTableProps) => {
  const [tab, setTab] = useState<EvidenceTab>('saturation')
  const [query, setQuery] = useState('')
  const [sortCol, setSortCol] = useState<string>('default')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setTab(readUrlParam(params, 'tab', EVIDENCE_TABS, 'saturation'))
  }, [])

  const updateTab = (next: EvidenceTab): void => {
    setTab(next)
    setSortCol('default')
    setSortDir('asc')
    writeUrlParam('tab', next, 'saturation')
  }

  const toggleSort = (col: string): void => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
  }

  const q = query.trim().toLowerCase()

  const satRows = useMemo(() => {
    const filtered = data.saturation.saturated.filter((r) =>
      q === ''
        ? true
        : r.name.toLowerCase().includes(q) ||
          r.domain.toLowerCase().includes(q) ||
          r.firstCrossModelId.toLowerCase().includes(q)
    )
    if (sortCol === 'default') return filtered
    const mult = sortDir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortCol === 'name') return a.name.localeCompare(b.name) * mult
      if (sortCol === 'domain') return a.domain.localeCompare(b.domain) * mult
      if (sortCol === 'introduced') return a.introducedDate.localeCompare(b.introducedDate) * mult
      if (sortCol === 'crossed') return a.firstCrossDate.localeCompare(b.firstCrossDate) * mult
      if (sortCol === 'halfLife') return (a.halfLifeMonths - b.halfLifeMonths) * mult
      return 0
    })
  }, [data.saturation.saturated, q, sortCol, sortDir])

  const holdoutRows = useMemo(() => {
    const filtered = data.saturation.holdouts.filter((r) =>
      q === ''
        ? true
        : r.name.toLowerCase().includes(q) ||
          r.domain.toLowerCase().includes(q) ||
          r.maxModelId.toLowerCase().includes(q)
    )
    if (sortCol === 'default') return filtered
    const mult = sortDir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortCol === 'name') return a.name.localeCompare(b.name) * mult
      if (sortCol === 'domain') return a.domain.localeCompare(b.domain) * mult
      if (sortCol === 'maxScore') return (a.maxScore - b.maxScore) * mult
      if (sortCol === 'human') return ((a.humanBaseline ?? 999) - (b.humanBaseline ?? 999)) * mult
      return 0
    })
  }, [data.saturation.holdouts, q, sortCol, sortDir])

  const olsRows: OlsDisplayRow[] = useMemo(() => {
    const out: OlsDisplayRow[] = []
    const pushModel = (label: string, model: ProgressPayload['fourFactor']['olsModelA']) => {
      if (!model) return
      for (let i = 0; i < model.predictors.length; i += 1) {
        out.push({
          model: label,
          n: model.n,
          r2: model.r2,
          predictor: model.predictors[i] ?? '—',
          beta: model.beta[i] ?? 0,
          se: model.se[i] ?? 0,
          tStat: model.tStats[i] ?? 0,
          pValue: model.pValues[i] ?? 1
        })
      }
    }
    pushModel('Model A (FLOP+Yr+TTC)', data.fourFactor.olsModelA)
    pushModel('Model B (FLOP+Tok+Yr)', data.fourFactor.olsModelB)
    return out.filter((r) =>
      q === '' ? true : r.model.toLowerCase().includes(q) || r.predictor.toLowerCase().includes(q)
    )
  }, [data.fourFactor.olsModelA, data.fourFactor.olsModelB, q])

  const eraRows = useMemo(
    () =>
      data.eras.filter((e) =>
        q === ''
          ? true
          : e.name.toLowerCase().includes(q) ||
            e.definingParadigm.toLowerCase().includes(q) ||
            e.anchorMilestone.toLowerCase().includes(q)
      ),
    [data.eras, q]
  )

  const handleExportCsv = (): void => {
    let rows: Record<string, CsvPrimitive>[] = []
    if (tab === 'saturation') {
      rows = satRows.map((r) => ({
        benchmark: r.name,
        domain: r.domain,
        introduced_date: r.introducedDate,
        first_cross_date: r.firstCrossDate,
        half_life_months: r.halfLifeMonths,
        first_cross_model_id: r.firstCrossModelId
      }))
    } else if (tab === 'holdouts') {
      rows = holdoutRows.map((r) => ({
        benchmark: r.name,
        domain: r.domain,
        max_score_pct: r.maxScore,
        human_baseline_pct: r.humanBaseline,
        max_model_id: r.maxModelId
      }))
    } else if (tab === 'ols') {
      rows = olsRows.map((r) => ({
        model: r.model,
        n: r.n,
        r2: r.r2,
        predictor: r.predictor,
        beta: r.beta,
        se: r.se,
        t_stat: r.tStat,
        p_value: r.pValue
      }))
    } else {
      rows = eraRows.map((e) => ({
        epoch: e.shortLabel,
        span: e.span,
        name: e.name,
        paradigm: e.definingParadigm,
        anchor: e.anchorMilestone
      }))
    }
    if (rows.length === 0) return
    triggerTextDownload(`ring1a-evidence-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  const arrow = (col: string): string => (sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '')

  const activeCount =
    tab === 'saturation'
      ? satRows.length
      : tab === 'holdouts'
        ? holdoutRows.length
        : tab === 'ols'
          ? olsRows.length
          : eraRows.length

  return (
    <section className="relative border border-base-content/10 bg-base-200/75 p-4" aria-label="Ring 1A evidence tables">
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Evidence table selector">
          {(
            [
              ['saturation', `Saturated (${data.saturation.saturated.length})`],
              ['holdouts', `Epoch 4B Holdouts (${data.saturation.holdouts.length})`],
              ['ols', '4-Factor OLS'],
              ['epochs', `Epochs (${data.eras.length})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`tab font-mono-tabular ${tab === key ? 'tab-active text-primary' : ''}`}
              onClick={() => updateTab(key)}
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
            aria-label="Filter evidence table rows"
            className="input input-xs font-mono-tabular w-40 border-base-content/20 bg-base-300"
          />
          <span className="badge badge-ghost badge-xs font-mono-tabular text-base-content/60">{activeCount} rows</span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
          >
            CSV
          </button>
        </div>
      </div>

      {tab === 'epochs' && (
        <div className="font-mono-tabular mb-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          <div className="border border-primary/25 bg-base-300/45 px-3 py-2 text-[11px] text-base-content/80">
            <span className="text-primary font-semibold">SPLIT: </span>
            {data.epoch4Split.a}
          </div>
          <div className="border border-warning/25 bg-base-300/45 px-3 py-2 text-[11px] text-base-content/80">
            <span className="text-warning font-semibold">SPLIT: </span>
            {data.epoch4Split.b}
          </div>
        </div>
      )}

      <div className="max-h-96 overflow-x-auto overflow-y-auto">
        {tab === 'saturation' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('name')}>
                    Benchmark{arrow('name')}
                  </button>
                </th>
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('domain')}>
                    Domain{arrow('domain')}
                  </button>
                </th>
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('introduced')}>
                    Introduced{arrow('introduced')}
                  </button>
                </th>
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('crossed')}>
                    Crossed 90%{arrow('crossed')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('halfLife')}>
                    Half-Life (mo){arrow('halfLife')}
                  </button>
                </th>
                <th>First Model</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {satRows.map((r) => (
                <tr key={r.benchmarkId} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="font-medium text-base-content">{r.name}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{r.domain}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/70">{r.introducedDate}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/70">{r.firstCrossDate}</td>
                  <td
                    className={`font-mono-tabular text-right text-[11px] font-semibold ${r.halfLifeMonths <= 1 ? 'text-warning' : r.halfLifeMonths <= 6 ? 'text-error' : 'text-primary'}`}
                  >
                    {r.halfLifeMonths.toFixed(1)}
                  </td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{r.firstCrossModelId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'holdouts' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('name')}>
                    Benchmark{arrow('name')}
                  </button>
                </th>
                <th>
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('domain')}>
                    Domain{arrow('domain')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('maxScore')}>
                    Peak %{arrow('maxScore')}
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" className="cursor-pointer" onClick={() => toggleSort('human')}>
                    Human %{arrow('human')}
                  </button>
                </th>
                <th>Peak Model</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {holdoutRows.map((r) => (
                <tr key={r.benchmarkId} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="font-medium text-base-content">{r.name}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{r.domain}</td>
                  <td className="font-mono-tabular text-right text-[11px] font-semibold text-error">
                    {r.maxScore.toFixed(2)}%
                  </td>
                  <td className="font-mono-tabular text-right text-[11px] text-base-content/65">
                    {r.humanBaseline !== null ? `${r.humanBaseline.toFixed(1)}%` : '—'}
                  </td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{r.maxModelId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'ols' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Specification</th>
                <th className="text-right">n / R²</th>
                <th>Predictor</th>
                <th className="text-right">β</th>
                <th className="text-right">SE</th>
                <th className="text-right">t</th>
                <th className="text-right">p</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {olsRows.map((r) => (
                <tr key={`${r.model}-${r.predictor}`} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="text-base-content/80">{r.model}</td>
                  <td className="text-right text-base-content/65">
                    {r.n} / {r.r2.toFixed(3)}
                  </td>
                  <td className="text-primary">{r.predictor}</td>
                  <td className="text-right text-base-content">
                    {r.beta >= 0 ? `+${r.beta.toFixed(2)}` : r.beta.toFixed(2)}
                  </td>
                  <td className="text-right text-base-content/65">{r.se.toFixed(2)}</td>
                  <td className="text-right text-base-content/75">{r.tStat.toFixed(2)}</td>
                  <td className={`text-right ${r.pValue < 0.05 ? 'text-accent' : 'text-warning'}`}>
                    {formatPValue(r.pValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'epochs' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Epoch</th>
                <th>Span</th>
                <th>Name</th>
                <th>Defining Paradigm</th>
                <th>Anchor Milestone</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {eraRows.map((e) => (
                <tr key={e.id} className="border-base-content/10 hover:bg-base-300/40">
                  <td className="font-mono-tabular text-primary font-semibold">{e.shortLabel}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{e.span}</td>
                  <td className="font-medium text-base-content">{e.name}</td>
                  <td className="text-base-content/75">{e.definingParadigm}</td>
                  <td className="font-mono-tabular text-[11px] text-base-content/65">{e.anchorMilestone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
