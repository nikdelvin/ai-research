import type { PeoplePayload } from '@data/builders/people'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  ALIGNMENT_META,
  buildCasesCsvRows,
  buildEdgesCsvRows,
  buildFiguresCsvRows,
  buildShiftsCsvRows,
  COHORT_META,
  filterCounterfactualCases,
  filterEdges,
  filterFigures,
  filterStanceShifts,
  POLARITY_META,
  REGIME_META,
  RELATION_LABELS,
  sourceArchiveHref,
  TOPIC_LABELS,
  unpackEdges,
  unpackFigures,
  unpackStanceShifts
} from './people-engine'
import { type PeopleSection, type PeopleTableTab, SECTION_DEFAULT_TABLE, SECTION_TABLE_TABS } from './url-state'

interface PeopleExplorerTableProps {
  readonly data: PeoplePayload
  readonly section: PeopleSection
  readonly onSelectFigure: (id: string) => void
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<PeopleTableTab, string>> = {
  figures: 'Figures (59)',
  edges: 'Edges (117)',
  shifts: 'Stance Shifts (81)',
  cases: 'Cases (8)'
}

export const PeopleExplorerTable = ({ data, section, onSelectFigure }: PeopleExplorerTableProps) => {
  const [tab, setTab] = useState<PeopleTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setTab(SECTION_DEFAULT_TABLE[section])
    setPage(1)
  }, [section])

  const figures = useMemo(() => unpackFigures(data.figures, data.dicts), [data.figures, data.dicts])
  const edges = useMemo(() => unpackEdges(data.edges, data.dicts), [data.edges, data.dicts])
  const shifts = useMemo(() => unpackStanceShifts(data.stanceShifts, data.dicts), [data.stanceShifts, data.dicts])
  const figureMap = useMemo(() => new Map(figures.map((f) => [f.id, f])), [figures])
  const nameMap = useMemo(() => new Map(figures.map((f) => [f.id, f.fullName])), [figures])

  const filteredFigs = useMemo(() => {
    const rows = filterFigures(figures, query)
    return rows
      .slice()
      .sort((a, b) =>
        sortDir === 'desc'
          ? b.betweennessCentrality - a.betweennessCentrality
          : a.betweennessCentrality - b.betweennessCentrality
      )
  }, [figures, query, sortDir])

  const filteredEdges = useMemo(() => {
    const rows = filterEdges(edges, query, 'all', 'all', nameMap)
    return rows
      .slice()
      .sort((a, b) =>
        sortDir === 'desc' ? (b.startYear ?? 0) - (a.startYear ?? 0) : (a.startYear ?? 0) - (b.startYear ?? 0)
      )
  }, [edges, nameMap, query, sortDir])

  const filteredShifts = useMemo(() => {
    const rows = filterStanceShifts(shifts, query, 'all', 'all', 'all', figureMap)
    return rows
      .slice()
      .sort((a, b) =>
        sortDir === 'desc' ? b.laterDate.localeCompare(a.laterDate) : a.laterDate.localeCompare(b.laterDate)
      )
  }, [figureMap, query, shifts, sortDir])

  const filteredCases = useMemo(
    () => filterCounterfactualCases(data.agency.counterfactualCases, query),
    [data.agency.counterfactualCases, query]
  )

  const totalCount =
    tab === 'figures'
      ? filteredFigs.length
      : tab === 'edges'
        ? filteredEdges.length
        : tab === 'shifts'
          ? filteredShifts.length
          : filteredCases.length

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExportCsv = (): void => {
    if (tab === 'figures')
      triggerTextDownload('people-figures.csv', rowsToCsv(buildFiguresCsvRows(filteredFigs)), 'text/csv;charset=utf-8')
    else if (tab === 'edges')
      triggerTextDownload('people-edges.csv', rowsToCsv(buildEdgesCsvRows(filteredEdges)), 'text/csv;charset=utf-8')
    else if (tab === 'shifts')
      triggerTextDownload(
        'people-stance-shifts.csv',
        rowsToCsv(buildShiftsCsvRows(filteredShifts)),
        'text/csv;charset=utf-8'
      )
    else
      triggerTextDownload(
        'people-counterfactual-cases.csv',
        rowsToCsv(buildCasesCsvRows(filteredCases)),
        'text/csv;charset=utf-8'
      )
  }

  return (
    <section className="border border-base-content/10 bg-base-200/75 p-4" aria-label="Ring 3B evidence explorer table">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70">
          {SECTION_TABLE_TABS[section].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`tab font-mono-tabular ${tab === t ? 'tab-active text-primary' : 'text-base-content/65'}`}
              onClick={() => {
                setTab(t)
                setPage(1)
              }}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search active table..."
            className="input input-xs input-bordered font-mono-tabular w-48"
            aria-label="Search evidence table"
          />
          <button
            type="button"
            className="btn btn-xs btn-ghost border border-base-content/15 font-mono-tabular"
            onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
          >
            Sort: {sortDir.toUpperCase()}
          </button>
          <button type="button" className="btn btn-xs btn-outline font-mono-tabular" onClick={handleExportCsv}>
            CSV ({totalCount})
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'figures' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Leader</th>
                <th>Cohort</th>
                <th>Org / Country</th>
                <th>Born</th>
                <th>Deg</th>
                <th>BW</th>
                <th>Shifts (Rev)</th>
                <th>Models Open</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredFigs.slice(start, end).map((f) => (
                <tr key={f.id} className="border-base-content/10 hover:bg-base-300/35">
                  <td>
                    <button
                      type="button"
                      className="link link-hover font-semibold text-primary"
                      onClick={() => onSelectFigure(f.id)}
                    >
                      {f.fullName}
                    </button>
                  </td>
                  <td style={{ color: COHORT_META[f.primaryCohort].color }}>
                    {COHORT_META[f.primaryCohort].shortLabel}
                  </td>
                  <td>
                    {f.primaryOrgName} ({f.primaryOrgCountry ?? '—'})
                  </td>
                  <td>{f.birthYear ?? 'null'}</td>
                  <td>{f.totalDegree}</td>
                  <td>{f.betweennessCentrality.toFixed(1)}</td>
                  <td>
                    {f.shiftTotal} ({f.shiftReversed})
                  </td>
                  <td>
                    {f.orgOpenWeightModels}/{f.orgModelsTotal}
                  </td>
                  <td>
                    {f.primarySourceIds[0] && (
                      <a href={sourceArchiveHref(f.primarySourceIds[0])} className="link link-info" data-astro-prefetch>
                        {f.primarySourceIds[0]}
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'edges' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Source</th>
                <th>Target</th>
                <th>Relation</th>
                <th>Polarity</th>
                <th>Span</th>
                <th>Cross</th>
                <th>SHA</th>
                <th>Archive</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredEdges.slice(start, end).map((e) => (
                <tr key={e.edgeId} className="border-base-content/10 hover:bg-base-300/35">
                  <td>{nameMap.get(e.sourceFigureId) ?? e.sourceFigureId}</td>
                  <td>{nameMap.get(e.targetFigureId) ?? e.targetFigureId}</td>
                  <td>{RELATION_LABELS[e.relationType]}</td>
                  <td style={{ color: POLARITY_META[e.tensionOrAlliance].color }}>
                    {POLARITY_META[e.tensionOrAlliance].label}
                  </td>
                  <td>
                    {e.startYear ?? '—'}–{e.endYear ?? 'open'}
                  </td>
                  <td>{e.isCrossCohort ? 'Yes' : 'No'}</td>
                  <td>{e.hasSha ? '✓' : 'WAF null'}</td>
                  <td>
                    <a href={sourceArchiveHref(e.sourceId)} className="link link-info" data-astro-prefetch>
                      {e.sourceId}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'shifts' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Leader</th>
                <th>Topic</th>
                <th>Window</th>
                <th>Span</th>
                <th>Alignment</th>
                <th>Catalyst</th>
                <th>SHA</th>
                <th>Archive</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredShifts.slice(start, end).map((s) => (
                <tr key={s.shiftId} className="border-base-content/10 hover:bg-base-300/35">
                  <td>
                    <button
                      type="button"
                      className="link link-hover text-primary"
                      onClick={() => onSelectFigure(s.figureId)}
                    >
                      {nameMap.get(s.figureId) ?? s.figureId}
                    </button>
                  </td>
                  <td>{TOPIC_LABELS[s.topic]}</td>
                  <td>
                    {s.earlierDate} → {s.laterDate}
                  </td>
                  <td>{s.shiftSpanYears ?? '—'}y</td>
                  <td>
                    <span className={`badge badge-xs ${ALIGNMENT_META[s.revealedActionAlignment].badgeClass}`}>
                      {ALIGNMENT_META[s.revealedActionAlignment].label}
                    </span>
                  </td>
                  <td className="max-w-[260px] truncate">{s.catalystEvent}</td>
                  <td>
                    {s.verifiedShaCount}/{s.sourceCount}
                  </td>
                  <td>
                    {s.sourceIds[0] && (
                      <a href={sourceArchiveHref(s.sourceIds[0])} className="link link-info" data-astro-prefetch>
                        {s.sourceIds[0]}
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'cases' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Case</th>
                <th>Regime</th>
                <th>Key Figures</th>
                <th>Key Orgs</th>
                <th>Live Metrics</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredCases.slice(start, end).map((c) => (
                <tr key={c.caseId} className="border-base-content/10 hover:bg-base-300/35">
                  <td className="font-semibold text-base-content">{c.title}</td>
                  <td style={{ color: REGIME_META[c.causalRegime].color }}>{REGIME_META[c.causalRegime].shortLabel}</td>
                  <td>{c.keyFigures.join(', ')}</td>
                  <td>{c.keyOrgs.join(', ')}</td>
                  <td className="max-w-[280px] truncate">{c.liveMetrics.join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between font-mono-tabular text-[11px] text-base-content/60">
        <span>
          Page {safePage}/{totalPages} · {totalCount} rows
        </span>
        <div className="join">
          <button
            type="button"
            className="btn btn-xs join-item btn-ghost border border-base-content/15"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-xs join-item btn-ghost border border-base-content/15"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
