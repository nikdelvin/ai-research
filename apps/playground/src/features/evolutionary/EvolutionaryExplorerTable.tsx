import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildCasesCsvRows,
  buildCircuitsCsvRows,
  buildForecastsCsvRows,
  buildMilestonesCsvRows,
  DOMAIN_SCALE_LABELS,
  filterCases,
  filterForecasts,
  filterLoops,
  filterMilestones,
  POLARITY_META,
  sourceArchiveHref,
  unpackCases,
  unpackForecasts,
  unpackLoops,
  unpackMilestones
} from './evolutionary-engine'
import {
  type EvolutionarySection,
  type EvolutionaryTableTab,
  SECTION_DEFAULT_TABLE,
  SECTION_TABLE_TABS
} from './url-state'

interface EvolutionaryExplorerTableProps {
  readonly data: EvolutionaryPayload
  readonly section: EvolutionarySection
  readonly onSelectCase: (caseId: string) => void
  readonly onSelectCircuit: (circuitId: string) => void
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<EvolutionaryTableTab, string>> = {
  cases: 'Cases (21)',
  circuits: 'Circuits (10)',
  forecasts: 'Forecasts (28)',
  milestones: 'Milestones (16)'
}

export const EvolutionaryExplorerTable = ({
  data,
  section,
  onSelectCase,
  onSelectCircuit
}: EvolutionaryExplorerTableProps) => {
  const [tab, setTab] = useState<EvolutionaryTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setTab(SECTION_DEFAULT_TABLE[section])
    setPage(1)
  }, [section])

  const cases = useMemo(() => unpackCases(data.cases, data.dicts), [data.cases, data.dicts])
  const circuits = useMemo(() => unpackLoops(data.loops, data.dicts), [data.loops, data.dicts])
  const forecasts = useMemo(() => unpackForecasts(data.forecasts, data.dicts), [data.forecasts, data.dicts])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data.milestones, data.dicts])

  const filteredCases = useMemo(
    () =>
      filterCases(cases, query)
        .slice()
        .sort((a, b) =>
          sortDir === 'desc' ? b.sourceIds.length - a.sourceIds.length : a.sourceIds.length - b.sourceIds.length
        ),
    [cases, query, sortDir]
  )

  const filteredCircuits = useMemo(
    () =>
      filterLoops(circuits, query)
        .slice()
        .sort((a, b) =>
          sortDir === 'desc' ? b.sourceIds.length - a.sourceIds.length : a.sourceIds.length - b.sourceIds.length
        ),
    [circuits, query, sortDir]
  )

  const filteredFcst = useMemo(
    () =>
      filterForecasts(forecasts, query)
        .slice()
        .sort((a, b) =>
          sortDir === 'desc'
            ? b.resolutionDate.localeCompare(a.resolutionDate)
            : a.resolutionDate.localeCompare(b.resolutionDate)
        ),
    [forecasts, query, sortDir]
  )

  const filteredMilestones = useMemo(
    () =>
      filterMilestones(milestones, query)
        .slice()
        .sort((a, b) => (sortDir === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))),
    [milestones, query, sortDir]
  )

  const totalCount =
    tab === 'cases'
      ? filteredCases.length
      : tab === 'circuits'
        ? filteredCircuits.length
        : tab === 'forecasts'
          ? filteredFcst.length
          : filteredMilestones.length

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExportCsv = (): void => {
    if (tab === 'cases') {
      triggerTextDownload(
        'evolutionary-cases.csv',
        rowsToCsv(buildCasesCsvRows(filteredCases)),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'circuits') {
      triggerTextDownload(
        'evolutionary-circuits.csv',
        rowsToCsv(buildCircuitsCsvRows(filteredCircuits)),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'forecasts') {
      triggerTextDownload(
        'evolutionary-forecasts.csv',
        rowsToCsv(buildForecastsCsvRows(filteredFcst)),
        'text/csv;charset=utf-8'
      )
    } else {
      triggerTextDownload(
        'evolutionary-milestones.csv',
        rowsToCsv(buildMilestonesCsvRows(filteredMilestones)),
        'text/csv;charset=utf-8'
      )
    }
  }

  return (
    <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-100/60">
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

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search active table…"
            className="input input-xs input-bordered font-mono-tabular w-48"
            aria-label="Search Ring 3D evidence table"
          />
          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
            onClick={() => setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          >
            Sort: {sortDir.toUpperCase()}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-xs font-mono-tabular border-base-content/20"
            onClick={handleExportCsv}
          >
            CSV ({totalCount})
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'cases' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Case</th>
                <th>Scale</th>
                <th>Polarity</th>
                <th>L-M</th>
                <th>Gamma</th>
                <th>Flags</th>
                <th>Orgs</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredCases.slice(start, end).map((c) => (
                <tr key={c.caseId} className="border-base-content/10 hover:bg-base-100/40">
                  <td className="max-w-[230px] truncate">
                    <button
                      type="button"
                      className="text-left font-semibold text-primary hover:underline"
                      onClick={() => onSelectCase(c.caseId)}
                    >
                      {c.title}
                    </button>
                  </td>
                  <td>{DOMAIN_SCALE_LABELS[c.domainScale] ?? c.domainScale}</td>
                  <td>
                    <span className={`badge badge-xs ${POLARITY_META[c.polarity].badgeClass}`}>
                      {POLARITY_META[c.polarity].shortLabel}
                    </span>
                  </td>
                  <td>{c.lmLockInDegree}</td>
                  <td>{c.gammaTimescaleBucket}</td>
                  <td>
                    {c.statutoryFlag ? 'stat ' : ''}
                    {c.oscillatoryFlag ? 'osc' : !c.statutoryFlag ? '—' : ''}
                  </td>
                  <td>{c.linkedOrgIds.length}</td>
                  <td>
                    {c.sourceIds[0] && (
                      <a
                        href={sourceArchiveHref(c.sourceIds[0])}
                        className="text-accent hover:underline"
                        data-astro-prefetch
                      >
                        {c.sourceIds.length}
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'circuits' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Circuit</th>
                <th>Class</th>
                <th>Conservation</th>
                <th>Myth chars</th>
                <th>Counter chars</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredCircuits.slice(start, end).map((l) => (
                <tr key={l.id} className="border-base-content/10 hover:bg-base-100/40">
                  <td>
                    <button
                      type="button"
                      className="text-left font-semibold text-primary hover:underline"
                      onClick={() => onSelectCircuit(l.id)}
                    >
                      {l.systemName}
                    </button>
                  </td>
                  <td>{l.primaryClass}</td>
                  <td>{l.conservationLevel}</td>
                  <td>{l.popularMythCorrected.length}</td>
                  <td>{l.prosocialCounterMechanism.length}</td>
                  <td>
                    {l.sourceIds[0] && (
                      <a
                        href={sourceArchiveHref(l.sourceIds[0])}
                        className="text-accent hover:underline"
                        data-astro-prefetch
                      >
                        {l.sourceIds.length}
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'forecasts' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Forecast ID</th>
                <th>Type</th>
                <th>Horizon</th>
                <th>Resolve</th>
                <th>Prob</th>
                <th>Outcome</th>
                <th>Brier</th>
                <th>SHA</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredFcst.slice(start, end).map((f) => (
                <tr key={f.forecastId} className="border-base-content/10 hover:bg-base-100/40">
                  <td className="max-w-[230px] truncate">{f.forecastId}</td>
                  <td>{f.forecasterType}</td>
                  <td>{f.horizonBucket}</td>
                  <td>{f.resolutionDate}</td>
                  <td className="font-bold text-primary">{(f.probability * 100).toFixed(1)}%</td>
                  <td>{f.outcomeResolved !== null ? f.outcomeResolved : 'open'}</td>
                  <td>{f.brierScore !== null ? f.brierScore.toFixed(4) : 'null'}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(f.sourceId)}
                      className={f.shaVerified ? 'text-accent hover:underline' : 'text-warning hover:underline'}
                      data-astro-prefetch
                    >
                      {f.shaVerified ? 'sha✓' : 'WAF-null'}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'milestones' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Date</th>
                <th>Category</th>
                <th>Title</th>
                <th>Epoch</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredMilestones.slice(start, end).map((ms) => (
                <tr key={ms.eventId} className="border-base-content/10 hover:bg-base-100/40">
                  <td>{ms.date}</td>
                  <td>{ms.category}</td>
                  <td className="max-w-[320px] truncate">{ms.title}</td>
                  <td>{ms.epochId}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(ms.sourceId)}
                      className="text-accent hover:underline"
                      data-astro-prefetch
                    >
                      src
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono-tabular text-base-content/55">
            Page {safePage} / {totalPages} ({totalCount} rows)
          </span>
          <div className="join">
            <button
              type="button"
              className="btn join-item btn-xs font-mono-tabular"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn join-item btn-xs font-mono-tabular"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
