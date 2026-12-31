import type { TrajectoriesPayload } from '@data/builders/trajectories'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildBlockersCsvRows,
  buildClaimsCsvRows,
  buildForecastsCsvRows,
  buildRctsCsvRows,
  buildSecurityCsvRows,
  filterBlockers,
  filterClaimAudits,
  filterForecasts,
  filterRctStudies,
  filterSecurityAudits,
  humanizeToken,
  SECURITY_PILLARS,
  sourceArchiveHref,
  unpackBlockers,
  unpackClaimAudits,
  unpackForecasts,
  unpackRctStudies,
  unpackSecurityAudits
} from './trajectories-engine'
import {
  readFreeTextParam,
  readUrlParam,
  SECTION_DEFAULT_TABLE,
  SECTION_TABLE_TABS,
  SORT_DIRS,
  TRAJ_TABLE_TABS,
  type TrajSection,
  type TrajSortDir,
  type TrajTableTab,
  writeUrlParam
} from './url-state'

interface TrajectoriesExplorerTableProps {
  readonly data: TrajectoriesPayload
  readonly section: TrajSection
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<TrajTableTab, string>> = {
  blockers: '13 Blockers',
  security: '181 Security Audits',
  claims: '48 Claim Audits',
  rcts: '71 Ecological Studies',
  forecasts: '174 Forecasts'
}

export const TrajectoriesExplorerTable = ({ data, section }: TrajectoriesExplorerTableProps) => {
  const allowedTabs = SECTION_TABLE_TABS[section]
  const defaultTab = SECTION_DEFAULT_TABLE[section]

  const [tab, setTab] = useState<TrajTableTab>(defaultTab)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortDir, setSortDir] = useState<TrajSortDir>('desc')
  const [onlyIncidents, setOnlyIncidents] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      const urlTab = readUrlParam(params, 'tab', TRAJ_TABLE_TABS, defaultTab)
      setTab(allowedTabs.includes(urlTab) ? urlTab : defaultTab)
      setQuery(readFreeTextParam(params, 'q', ''))
      setFilter(readFreeTextParam(params, 'filter', 'all'))
      setSortDir(readUrlParam(params, 'sort', SORT_DIRS, 'desc'))
      setPage(1)
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [allowedTabs, defaultTab])

  const blockers = useMemo(
    () => unpackBlockers(data.blockersRegimes.blockers, data.dicts),
    [data.blockersRegimes.blockers, data.dicts]
  )
  const security = useMemo(() => unpackSecurityAudits(data.security.rows, data.dicts), [data.security.rows, data.dicts])
  const claims = useMemo(
    () => unpackClaimAudits(data.audits.claimRows, data.dicts),
    [data.audits.claimRows, data.dicts]
  )
  const rcts = useMemo(() => unpackRctStudies(data.audits.rctRows, data.dicts), [data.audits.rctRows, data.dicts])
  const forecasts = useMemo(() => unpackForecasts(data.forecasts.rows, data.dicts), [data.forecasts.rows, data.dicts])

  const fBlockers = useMemo(() => {
    const list = filterBlockers(blockers, query, filter)
    return [...list].sort((a, b) =>
      sortDir === 'desc' ? b.severity - a.severity || a.order - b.order : a.order - b.order
    )
  }, [blockers, query, filter, sortDir])

  const fSecurity = useMemo(() => {
    const list = filterSecurityAudits(security, query, filter, onlyIncidents)
    return [...list].sort((a, b) =>
      sortDir === 'desc' ? b.evaluatedAt.localeCompare(a.evaluatedAt) : a.evaluatedAt.localeCompare(b.evaluatedAt)
    )
  }, [security, query, filter, onlyIncidents, sortDir])

  const fClaims = useMemo(() => {
    const list = filterClaimAudits(claims, query, filter === 'frontier39' || filter === 'robotics9' ? filter : 'all')
    return [...list].sort((a, b) =>
      sortDir === 'desc' ? b.publishedAt.localeCompare(a.publishedAt) : a.publishedAt.localeCompare(b.publishedAt)
    )
  }, [claims, query, filter, sortDir])

  const fRcts = useMemo(() => {
    const list = filterRctStudies(rcts, query, filter)
    return [...list].sort((a, b) =>
      sortDir === 'desc' ? b.publishedAt.localeCompare(a.publishedAt) : a.publishedAt.localeCompare(b.publishedAt)
    )
  }, [rcts, query, filter, sortDir])

  const fForecasts = useMemo(() => {
    const mode = filter === 'resolved' || filter === 'prospective' || filter === 'preregistered' ? filter : 'all'
    const dom = mode === 'all' ? filter : 'all'
    const list = filterForecasts(forecasts, query, dom, mode)
    return [...list].sort((a, b) =>
      sortDir === 'desc' ? b.probability - a.probability : a.probability - b.probability
    )
  }, [forecasts, query, filter, sortDir])

  const activeCount =
    tab === 'blockers'
      ? fBlockers.length
      : tab === 'security'
        ? fSecurity.length
        : tab === 'claims'
          ? fClaims.length
          : tab === 'rcts'
            ? fRcts.length
            : fForecasts.length

  const totalPages = Math.max(1, Math.ceil(activeCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const sliceStart = (safePage - 1) * PAGE_SIZE
  const sliceEnd = sliceStart + PAGE_SIZE

  const handleExportCsv = (): void => {
    const rows =
      tab === 'blockers'
        ? buildBlockersCsvRows(fBlockers)
        : tab === 'security'
          ? buildSecurityCsvRows(fSecurity)
          : tab === 'claims'
            ? buildClaimsCsvRows(fClaims)
            : tab === 'rcts'
              ? buildRctsCsvRows(fRcts)
              : buildForecastsCsvRows(fForecasts)
    triggerTextDownload(`trajectories-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  const filterOptions = useMemo(() => {
    if (tab === 'blockers') return ['all', ...new Set(blockers.map((b) => b.ring))]
    if (tab === 'security') return ['all', ...SECURITY_PILLARS.map((p) => p.pillarId)]
    if (tab === 'claims') return ['all', 'frontier39', 'robotics9']
    if (tab === 'rcts') return ['all', ...new Set(rcts.map((r) => r.domainPillar))]
    return ['all', 'resolved', 'prospective', 'preregistered', ...data.forecasts.byDomain.map((d) => d.forecastDomain)]
  }, [tab, blockers, rcts, data.forecasts.byDomain])

  return (
    <section
      className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4"
      aria-label="Ring 4 evidence explorer table"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {allowedTabs.length > 1 ? (
            <div className="join">
              {allowedTabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`join-item btn btn-xs font-mono-tabular ${tab === t ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setTab(t)
                    setFilter('all')
                    setPage(1)
                    writeUrlParam('tab', t, defaultTab)
                  }}
                >
                  {TAB_LABELS[t]}
                </button>
              ))}
            </div>
          ) : (
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              {TAB_LABELS[tab]}
            </h2>
          )}
          <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/60">
            {activeCount} rows · p{safePage}/{totalPages}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Filter ID, org, metric…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
              writeUrlParam('q', e.target.value, '')
            }}
            className="input input-xs input-bordered font-mono-tabular w-44 bg-base-300/60"
          />
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value)
              setPage(1)
              writeUrlParam('filter', e.target.value, 'all')
            }}
            className="select select-xs select-bordered font-mono-tabular bg-base-300/60"
          >
            {filterOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'all' ? 'All filters' : humanizeToken(opt)}
              </option>
            ))}
          </select>
          {tab === 'security' && (
            <button
              type="button"
              className={`btn btn-xs font-mono-tabular ${onlyIncidents ? 'btn-error' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setOnlyIncidents((v) => !v)
                setPage(1)
              }}
            >
              Incidents Only
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
            onClick={() => {
              const next = sortDir === 'desc' ? 'asc' : 'desc'
              setSortDir(next)
              writeUrlParam('sort', next, 'desc')
            }}
          >
            Sort {sortDir === 'desc' ? '↓' : '↑'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
            onClick={handleExportCsv}
          >
            CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'blockers' && (
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>#</th>
                <th>Blocker</th>
                <th>Ring</th>
                <th>Sev</th>
                <th>Bull Falsification</th>
                <th>Bear Confirmation</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {fBlockers.slice(sliceStart, sliceEnd).map((b) => (
                <tr key={b.id} className="border-base-content/10">
                  <td>{b.order}</td>
                  <td className="font-semibold text-base-content">{b.name}</td>
                  <td>R{b.ring}</td>
                  <td className={b.severity === 5 ? 'text-error' : 'text-warning'}>{b.severity}/5</td>
                  <td className="max-w-xs text-base-content/75">{b.bullTrigger}</td>
                  <td className="max-w-xs text-base-content/75">{b.bearTrigger}</td>
                  <td>
                    {b.sourceIds[0] && (
                      <a href={sourceArchiveHref(b.sourceIds[0])} data-astro-prefetch className="link link-primary">
                        ↗
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'security' && (
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>Audit ID</th>
                <th>Domain</th>
                <th>Target</th>
                <th>Metric</th>
                <th>Maturity</th>
                <th>Inc.</th>
                <th>SHA</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {fSecurity.slice(sliceStart, sliceEnd).map((s) => (
                <tr key={s.auditId} className="border-base-content/10">
                  <td className="text-base-content/85">{s.auditId}</td>
                  <td className="text-base-content/60">{humanizeToken(s.domain).slice(0, 20)}</td>
                  <td className="max-w-[160px] truncate text-base-content/75">{s.targetSystem}</td>
                  <td className="text-primary">
                    {s.metricValue !== null ? `${s.metricValue} ${s.metricUnit}` : s.metricName}
                  </td>
                  <td className={s.maturity === 'unsolved_architectural' ? 'text-error' : 'text-base-content/70'}>
                    {humanizeToken(s.maturity)}
                  </td>
                  <td>{s.incidentConfirmed ? <span className="badge badge-error badge-xs">Yes</span> : 'No'}</td>
                  <td>{s.shaVerified ? '✓' : <span className="text-warning">null</span>}</td>
                  <td>
                    <a href={sourceArchiveHref(s.sourceId)} data-astro-prefetch className="link link-primary">
                      ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'claims' && (
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>Claim ID</th>
                <th>Org</th>
                <th>Cohort</th>
                <th>Status</th>
                <th>Self / Ind.</th>
                <th>Δ</th>
                <th>Date</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {fClaims.slice(sliceStart, sliceEnd).map((c) => (
                <tr key={c.claimId} className="border-base-content/10">
                  <td className="text-base-content/85">{c.claimId}</td>
                  <td className="font-semibold text-base-content">{c.issuerOrgId}</td>
                  <td>{c.isFrontier39 ? 'F39' : 'OEM9'}</td>
                  <td
                    className={
                      c.verificationStatus === 'falsified'
                        ? 'text-error'
                        : c.verificationStatus === 'verified'
                          ? 'text-success'
                          : 'text-warning'
                    }
                  >
                    {humanizeToken(c.verificationStatus)}
                  </td>
                  <td>
                    {c.selfValue ?? '—'} / {c.independentValue ?? '—'}
                  </td>
                  <td className="text-info">{c.hypeDelta !== null ? `${c.hypeDelta} ${c.metricUnit}` : '—'}</td>
                  <td>{c.publishedAt}</td>
                  <td>
                    <a href={sourceArchiveHref(c.sourceId)} data-astro-prefetch className="link link-primary">
                      ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'rcts' && (
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>Study</th>
                <th>Pillar</th>
                <th>Design</th>
                <th>n</th>
                <th>Measured %</th>
                <th>Gap pp</th>
                <th>Date</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {fRcts.slice(sliceStart, sliceEnd).map((r) => (
                <tr key={r.studyId} className="border-base-content/10">
                  <td className="max-w-xs truncate text-base-content/85">{r.title}</td>
                  <td className="text-base-content/60">{humanizeToken(r.domainPillar).slice(0, 20)}</td>
                  <td>{humanizeToken(r.studyDesign).slice(0, 18)}</td>
                  <td>{r.sampleSizeN ?? '—'}</td>
                  <td
                    className={
                      r.measuredEffectPct === null
                        ? 'text-base-content/45'
                        : r.measuredEffectPct < 0
                          ? 'text-error'
                          : 'text-success'
                    }
                  >
                    {r.measuredEffectPct !== null ? `${r.measuredEffectPct}%` : '—'}
                  </td>
                  <td className="text-warning">
                    {r.perceptionRealityGapPp !== null ? `${r.perceptionRealityGapPp}pp` : '—'}
                  </td>
                  <td>{r.publishedAt}</td>
                  <td>
                    <a href={sourceArchiveHref(r.sourceId)} data-astro-prefetch className="link link-primary">
                      ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'forecasts' && (
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>Forecast ID</th>
                <th>Type</th>
                <th>Domain</th>
                <th>Res. Date</th>
                <th>p</th>
                <th>y</th>
                <th>Brier</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {fForecasts.slice(sliceStart, sliceEnd).map((f) => (
                <tr key={f.forecastId} className="border-base-content/10">
                  <td className="text-base-content/85">{f.forecastId}</td>
                  <td className="text-base-content/60">{humanizeToken(f.forecasterType).slice(0, 16)}</td>
                  <td className="text-base-content/60">{humanizeToken(f.forecastDomain).slice(0, 18)}</td>
                  <td>{f.resolutionDate}</td>
                  <td className="text-primary">{f.probability.toFixed(2)}</td>
                  <td>{f.outcomeResolved !== null ? f.outcomeResolved : '—'}</td>
                  <td
                    className={
                      f.brierScore === null
                        ? 'text-base-content/40'
                        : f.brierScore < 0.15
                          ? 'text-success'
                          : 'text-warning'
                    }
                  >
                    {f.brierScore !== null ? f.brierScore.toFixed(4) : 'null'}
                  </td>
                  <td>
                    {f.sourceId ? (
                      <a href={sourceArchiveHref(f.sourceId)} data-astro-prefetch className="link link-primary">
                        ↗
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 border-t border-base-content/10 pt-2">
          <button
            type="button"
            className="btn btn-xs btn-ghost font-mono-tabular border border-base-content/15"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Prev
          </button>
          <span className="font-mono-tabular text-[10px] text-base-content/60">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-xs btn-ghost font-mono-tabular border border-base-content/15"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}
    </section>
  )
}
