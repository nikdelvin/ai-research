import type { RoboticsPayload } from '@data/builders/robotics'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildCausalStudiesCsvRows,
  buildClaimsCsvRows,
  buildComparativeLaborCsvRows,
  buildDeploymentsCsvRows,
  buildOccupationsCsvRows,
  buildPlatformsCsvRows,
  buildRoboticsForecastsCsvRows,
  buildVlaModelsCsvRows,
  filterCausalStudies,
  filterClaims,
  filterComparativeLabor,
  filterDeployments,
  filterOccupations,
  filterPlatforms,
  filterRoboticsForecasts,
  filterVlaModels,
  humanizeToken,
  SECTOR_LABELS,
  sourceArchiveHref,
  TRACKER_LABELS,
  unpackCausalStudies,
  unpackClaims,
  unpackComparativeLabor,
  unpackDeployments,
  unpackOccupations,
  unpackPlatforms,
  unpackRoboticsForecasts,
  unpackVlaModels
} from './robotics-engine'
import { type RoboticsSection, type RoboticsTableTab, SECTION_DEFAULT_TABLE, SECTION_TABLE_TABS } from './url-state'

interface RoboticsExplorerTableProps {
  readonly data: RoboticsPayload
  readonly section: RoboticsSection
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<RoboticsTableTab, string>> = {
  platforms: 'Platforms (15)',
  deployments: 'Deployments (107)',
  claims: 'Claims (10)',
  models: 'VLA Models (27)',
  occupations: 'Occupations (64)',
  labor: 'Macro Labor (72)',
  studies: 'Causal Studies (24)',
  forecasts: 'Forecasts (33)'
}

export const RoboticsExplorerTable = ({ data, section }: RoboticsExplorerTableProps) => {
  const allowedTabs = SECTION_TABLE_TABS[section]
  const [tab, setTab] = useState<RoboticsTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [subFilter, setSubFilter] = useState('all')
  const [flagOnly, setFlagOnly] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    setTab(SECTION_DEFAULT_TABLE[section])
    setSubFilter('all')
    setFlagOnly(false)
    setPage(1)
  }, [section])

  const platforms = useMemo(
    () => unpackPlatforms(data.scaling.platforms, data.dicts),
    [data.scaling.platforms, data.dicts]
  )
  const deployments = useMemo(
    () => unpackDeployments(data.scaling.deployments, data.dicts),
    [data.scaling.deployments, data.dicts]
  )
  const claims = useMemo(() => unpackClaims(data.scaling.claims, data.dicts), [data.scaling.claims, data.dicts])
  const models = useMemo(() => unpackVlaModels(data.vla.models, data.dicts), [data.vla.models, data.dicts])
  const occupations = useMemo(
    () => unpackOccupations(data.tco.occupations, data.dicts),
    [data.tco.occupations, data.dicts]
  )
  const laborRows = useMemo(
    () => unpackComparativeLabor(data.dualFront.comparativeLabor),
    [data.dualFront.comparativeLabor]
  )
  const studies = useMemo(
    () => unpackCausalStudies(data.dualFront.causalStudies, data.dicts),
    [data.dualFront.causalStudies, data.dicts]
  )
  const forecasts = useMemo(
    () => unpackRoboticsForecasts(data.forecasts.rows, data.dicts),
    [data.forecasts.rows, data.dicts]
  )

  const filteredCount = useMemo(() => {
    if (tab === 'platforms') return filterPlatforms(platforms, query, subFilter).length
    if (tab === 'deployments') return filterDeployments(deployments, query, subFilter, flagOnly).length
    if (tab === 'claims') return filterClaims(claims, query, subFilter).length
    if (tab === 'models') return filterVlaModels(models, query, subFilter, 'all').length
    if (tab === 'occupations') return filterOccupations(occupations, query, subFilter, flagOnly).length
    if (tab === 'labor') return filterComparativeLabor(laborRows, query, subFilter).length
    if (tab === 'studies') return filterCausalStudies(studies, query, subFilter).length
    return filterRoboticsForecasts(forecasts, query, subFilter, flagOnly ? 'resolved' : 'all').length
  }, [
    tab,
    query,
    subFilter,
    flagOnly,
    platforms,
    deployments,
    claims,
    models,
    occupations,
    laborRows,
    studies,
    forecasts
  ])

  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExport = (): void => {
    if (tab === 'platforms') {
      triggerTextDownload(
        'robotics-platforms.csv',
        rowsToCsv(buildPlatformsCsvRows(filterPlatforms(platforms, query, subFilter))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'deployments') {
      triggerTextDownload(
        'robotics-deployments.csv',
        rowsToCsv(buildDeploymentsCsvRows(filterDeployments(deployments, query, subFilter, flagOnly))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'claims') {
      triggerTextDownload(
        'robotics-claims.csv',
        rowsToCsv(buildClaimsCsvRows(filterClaims(claims, query, subFilter))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'models') {
      triggerTextDownload(
        'robotics-vla-models.csv',
        rowsToCsv(buildVlaModelsCsvRows(filterVlaModels(models, query, subFilter, 'all'))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'occupations') {
      triggerTextDownload(
        'robotics-occupations.csv',
        rowsToCsv(buildOccupationsCsvRows(filterOccupations(occupations, query, subFilter, flagOnly))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'labor') {
      triggerTextDownload(
        'robotics-comparative-labor.csv',
        rowsToCsv(buildComparativeLaborCsvRows(filterComparativeLabor(laborRows, query, subFilter))),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'studies') {
      triggerTextDownload(
        'robotics-causal-studies.csv',
        rowsToCsv(buildCausalStudiesCsvRows(filterCausalStudies(studies, query, subFilter))),
        'text/csv;charset=utf-8'
      )
    } else {
      triggerTextDownload(
        'robotics-forecasts.csv',
        rowsToCsv(
          buildRoboticsForecastsCsvRows(
            filterRoboticsForecasts(forecasts, query, subFilter, flagOnly ? 'resolved' : 'all')
          )
        ),
        'text/csv;charset=utf-8'
      )
    }
  }

  return (
    <section className="border border-base-content/10 bg-base-200/75 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {allowedTabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t)
                setSubFilter('all')
                setFlagOnly(false)
                setPage(1)
              }}
              className={`btn btn-xs font-mono-tabular ${tab === t ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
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
            placeholder="Filter rows..."
            className="input input-xs input-bordered font-mono-tabular w-44 bg-base-300/60"
          />

          {tab === 'deployments' && (
            <>
              <select
                value={subFilter}
                onChange={(e) => {
                  setSubFilter(e.target.value)
                  setPage(1)
                }}
                className="select select-xs select-bordered font-mono-tabular bg-base-300/60"
              >
                <option value="all">All trackers</option>
                {data.dicts.meths.map((m) => (
                  <option key={m} value={m}>
                    {TRACKER_LABELS[m] ?? m}
                  </option>
                ))}
              </select>
              <label className="flex cursor-pointer items-center gap-1 font-mono-tabular text-[10px]">
                <input
                  type="checkbox"
                  checked={flagOnly}
                  onChange={(e) => {
                    setFlagOnly(e.target.checked)
                    setPage(1)
                  }}
                  className="checkbox checkbox-xs checkbox-error"
                />
                Breaks only
              </label>
            </>
          )}

          {tab === 'occupations' && (
            <>
              <select
                value={subFilter}
                onChange={(e) => {
                  setSubFilter(e.target.value)
                  setPage(1)
                }}
                className="select select-xs select-bordered font-mono-tabular bg-base-300/60"
              >
                <option value="all">All sectors</option>
                {data.tco.sectors.map((s) => (
                  <option key={s.sector_group} value={s.sector_group}>
                    {SECTOR_LABELS[s.sector_group] ?? s.sector_group}
                  </option>
                ))}
              </select>
              <label className="flex cursor-pointer items-center gap-1 font-mono-tabular text-[10px]">
                <input
                  type="checkbox"
                  checked={flagOnly}
                  onChange={(e) => {
                    setFlagOnly(e.target.checked)
                    setPage(1)
                  }}
                  className="checkbox checkbox-xs checkbox-error"
                />
                Dual-exposed
              </label>
            </>
          )}

          {tab === 'models' && (
            <select
              value={subFilter}
              onChange={(e) => {
                setSubFilter(e.target.value)
                setPage(1)
              }}
              className="select select-xs select-bordered font-mono-tabular bg-base-300/60"
            >
              <option value="all">All archs</option>
              {Object.keys(data.vla.byArchitecture).map((a) => (
                <option key={a} value={a}>
                  {humanizeToken(a)}
                </option>
              ))}
            </select>
          )}

          {tab === 'forecasts' && (
            <label className="flex cursor-pointer items-center gap-1 font-mono-tabular text-[10px]">
              <input
                type="checkbox"
                checked={flagOnly}
                onChange={(e) => {
                  setFlagOnly(e.target.checked)
                  setPage(1)
                }}
                className="checkbox checkbox-xs checkbox-warning"
              />
              Resolved only
            </label>
          )}

          <button
            type="button"
            onClick={handleExport}
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
          >
            CSV ({filteredCount})
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'platforms' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Platform</th>
                <th>Org / Ctry</th>
                <th>Form</th>
                <th>Claimed/yr</th>
                <th>Verified/yr</th>
                <th>Ratio</th>
                <th>Hand DoF</th>
              </tr>
            </thead>
            <tbody>
              {filterPlatforms(platforms, query, subFilter)
                .slice(start, end)
                .map((p) => (
                  <tr key={p.id} className="border-base-content/10">
                    <td className="font-semibold text-base-content">{p.name}</td>
                    <td>
                      {p.orgName} ({p.country})
                    </td>
                    <td>{humanizeToken(p.formFactor)}</td>
                    <td>{p.claimedAnnual?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td>{p.verifiedAnnual?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td className={(p.ratio ?? 0) >= 100 ? 'text-error font-bold' : 'text-primary'}>
                      {p.ratio !== null ? `${p.ratio.toLocaleString('en-US')}×` : 'n/a'}
                    </td>
                    <td>{p.handDofPerHand ?? 'n/a'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'deployments' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Period</th>
                <th>Country</th>
                <th>Tracker</th>
                <th>Installs</th>
                <th>Stock</th>
                <th>Density/10k</th>
                <th>Break</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterDeployments(deployments, query, subFilter, flagOnly)
                .slice(start, end)
                .map((d) => (
                  <tr key={d.recordId} className="border-base-content/10">
                    <td>{d.period}</td>
                    <td>{d.countryIso2}</td>
                    <td>{TRACKER_LABELS[d.methodology] ?? d.methodology}</td>
                    <td>{d.annualInstalls?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td>{d.operationalStock?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td>{d.densityPer10k ?? 'n/a'}</td>
                    <td>{d.breakFlag ? <span className="badge badge-error badge-xs">BREAK</span> : '—'}</td>
                    <td>
                      {d.sourceId && (
                        <a
                          href={sourceArchiveHref(d.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'claims' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Claim ID</th>
                <th>Org</th>
                <th>Self</th>
                <th>Indep.</th>
                <th>Δ_hype</th>
                <th>Status</th>
                <th>SHA</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterClaims(claims, query, subFilter)
                .slice(start, end)
                .map((c) => (
                  <tr key={c.claimId} className="border-base-content/10">
                    <td className="max-w-[200px] truncate">{c.claimId}</td>
                    <td>{c.orgName}</td>
                    <td>{c.selfValue?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td>{c.indValue?.toLocaleString('en-US') ?? 'n/a'}</td>
                    <td>{c.hypeDelta?.toLocaleString('en-US') ?? 'null'}</td>
                    <td>{humanizeToken(c.status)}</td>
                    <td>{c.hasPrimarySha ? '✓' : <span className="text-warning">null</span>}</td>
                    <td>
                      {c.sourceId && (
                        <a
                          href={sourceArchiveHref(c.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'models' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Model</th>
                <th>Org</th>
                <th>Arch</th>
                <th>Open</th>
                <th>Hz (S2/S1)</th>
                <th>Teleop h</th>
                <th>Sim h</th>
                <th>Interv %</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterVlaModels(models, query, subFilter, 'all')
                .slice(start, end)
                .map((m) => (
                  <tr key={m.id} className="border-base-content/10">
                    <td className="font-semibold text-base-content">{m.name}</td>
                    <td>{m.orgName}</td>
                    <td>{humanizeToken(m.architectureType)}</td>
                    <td>{m.opennessLevel.slice(0, 2).toUpperCase()}</td>
                    <td>
                      {m.semanticHz ?? '—'} / {m.controlHz ?? '—'}
                    </td>
                    <td>{m.realWorldTeleopHr?.toLocaleString('en-US') ?? 'null'}</td>
                    <td>{m.simHoursEst?.toLocaleString('en-US') ?? 'null'}</td>
                    <td className="text-warning">null</td>
                    <td>
                      {m.sourceId && (
                        <a
                          href={sourceArchiveHref(m.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'occupations' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>SOC</th>
                <th>Title</th>
                <th>Sector</th>
                <th>Emp (k)</th>
                <th>Loaded $</th>
                <th>TCO/W</th>
                <th>Felten</th>
                <th>2035 Mid</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterOccupations(occupations, query, subFilter, flagOnly)
                .slice(start, end)
                .map((o) => (
                  <tr key={o.occId} className={`border-base-content/10 ${o.dualExposed ? 'bg-error/10' : ''}`}>
                    <td>{o.socCode}</td>
                    <td className="max-w-[210px] truncate">{o.title}</td>
                    <td>{SECTOR_LABELS[o.sectorGroup] ?? o.sectorGroup}</td>
                    <td>{o.empK.toFixed(1)}</td>
                    <td>${Math.round(o.loadedWageUsd).toLocaleString('en-US')}</td>
                    <td className={o.tcoWageRatio2030 <= 1 ? 'text-success' : 'text-error'}>
                      {o.tcoWageRatio2030.toFixed(3)}×
                    </td>
                    <td>
                      {o.feltenAioe !== null ? o.feltenAioe.toFixed(2) : <span className="text-warning">null</span>}
                    </td>
                    <td>{o.r35Mid.toFixed(2)}%</td>
                    <td>
                      {o.sourceId && (
                        <a
                          href={sourceArchiveHref(o.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'labor' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Country</th>
                <th>Period</th>
                <th>U-3 Nat</th>
                <th>U-3 ILO</th>
                <th>Slack</th>
                <th>EPOP 25-54</th>
                <th>IFR /10k</th>
                <th>Break</th>
              </tr>
            </thead>
            <tbody>
              {filterComparativeLabor(laborRows, query, subFilter)
                .slice(start, end)
                .map((r) => (
                  <tr key={`${r.countryIso2}-${r.period}`} className="border-base-content/10">
                    <td>{r.countryIso2}</td>
                    <td>{r.period}</td>
                    <td>{r.u3Nat ?? '—'}</td>
                    <td>{r.u3Ilo ?? '—'}</td>
                    <td>{r.slack ?? r.lu2 ?? '—'}</td>
                    <td>{r.epop2554 ?? r.cnEpop25p ?? '—'}</td>
                    <td>{r.ifrDensity10k ?? '—'}</td>
                    <td>{r.ifrBreakFlag ? <span className="badge badge-error badge-xs">BRK</span> : '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'studies' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Study</th>
                <th>Regime</th>
                <th>Unit</th>
                <th>Direction</th>
                <th>Effect %</th>
                <th>SHA</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterCausalStudies(studies, query, subFilter)
                .slice(start, end)
                .map((s) => (
                  <tr key={s.studyId} className="border-base-content/10">
                    <td className="max-w-[240px] truncate">{s.title}</td>
                    <td>{humanizeToken(s.regime)}</td>
                    <td>{humanizeToken(s.unitLevel)}</td>
                    <td>{humanizeToken(s.direction)}</td>
                    <td>{s.effectPct !== null ? `${s.effectPct}%` : '—'}</td>
                    <td>{s.hasSha ? '✓' : 'null'}</td>
                    <td>
                      {s.sourceId && (
                        <a
                          href={sourceArchiveHref(s.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'forecasts' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>ID</th>
                <th>Domain</th>
                <th>Type</th>
                <th>Date</th>
                <th>p</th>
                <th>Out</th>
                <th>Brier</th>
                <th>SHA</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody>
              {filterRoboticsForecasts(forecasts, query, subFilter, flagOnly ? 'resolved' : 'all')
                .slice(start, end)
                .map((f) => (
                  <tr key={f.forecastId} className="border-base-content/10">
                    <td className="max-w-[200px] truncate">{f.forecastId}</td>
                    <td>{humanizeToken(f.domain)}</td>
                    <td>{humanizeToken(f.forecasterType)}</td>
                    <td>{f.resolutionDate}</td>
                    <td>{f.probability.toFixed(2)}</td>
                    <td>{f.outcome ?? '—'}</td>
                    <td>{f.brierScore !== null ? f.brierScore.toFixed(3) : 'null'}</td>
                    <td>{f.hasSha ? '✓' : <span className="text-warning">null</span>}</td>
                    <td>
                      {f.sourceId && (
                        <a
                          href={sourceArchiveHref(f.sourceId)}
                          className="link link-primary text-[10px]"
                          data-astro-prefetch
                        >
                          src
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between font-mono-tabular text-[11px] text-base-content/60">
          <span>
            Page {safePage} / {totalPages} · {filteredCount} rows
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn btn-xs btn-ghost border border-base-content/15"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn btn-xs btn-ghost border border-base-content/15"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
