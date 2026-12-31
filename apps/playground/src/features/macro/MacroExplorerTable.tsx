import type { MacroPayload } from '@data/builders/macro'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildDcCsvRows,
  buildDealCsvRows,
  buildSovereignCsvRows,
  filterChinaSpofs,
  filterDcs,
  filterDeals,
  filterDemand,
  filterGeoDisasters,
  filterSbcAnnual,
  filterSovereigns,
  filterSpofs,
  filterZoning,
  humanizeToken,
  sourceArchiveHref,
  unpackAntitrust,
  unpackChinaSpofs,
  unpackDcs,
  unpackDeals,
  unpackDemandScorecard,
  unpackGeoDisasters,
  unpackLongDureeEntities,
  unpackSbcAnnual,
  unpackSpofNodes,
  unpackZoning
} from './macro-engine'
import {
  MACRO_TABLE_TABS,
  type MacroSection,
  type MacroSortDir,
  type MacroTableTab,
  readFreeTextParam,
  readUrlParam,
  SECTION_DEFAULT_TABLE,
  SECTION_TABLE_TABS,
  SORT_DIRS,
  writeUrlParam
} from './url-state'

interface MacroExplorerTableProps {
  readonly data: MacroPayload
  readonly section: MacroSection
}

const PAGE_SIZE = 30

const TAB_LABEL: Readonly<Record<MacroTableTab, string>> = {
  dcs: 'Data Centers',
  spofs: '19 SPOFs',
  zoning: 'Zoning / Grid',
  geo_disasters: 'Export & Disasters',
  deals: 'SPV / Deals',
  issuers: '8 Issuers',
  sbc_antitrust: 'SBC & Antitrust',
  demand: 'Demand Signals',
  sovereigns: '26 Sovereigns',
  china_spofs: 'China 19 SPOFs',
  export_controls: 'Export Controls'
}

export const MacroExplorerTable = ({ data, section }: MacroExplorerTableProps) => {
  const allowedTabs = SECTION_TABLE_TABS[section]
  const defaultTab = SECTION_DEFAULT_TABLE[section]

  const [tab, setTab] = useState<MacroTableTab>(defaultTab)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortDir, setSortDir] = useState<MacroSortDir>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      const urlTab = readUrlParam(params, 'tab', MACRO_TABLE_TABS, defaultTab)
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

  const dcs = useMemo(() => unpackDcs(data.infra.dcs, data.dicts), [data.infra.dcs, data.dicts])
  const spofs = useMemo(() => unpackSpofNodes(data.infra.spofNodes, data.dicts), [data.infra.spofNodes, data.dicts])
  const zoning = useMemo(() => unpackZoning(data.infra.zoning, data.dicts), [data.infra.zoning, data.dicts])
  const geoDis = useMemo(
    () => unpackGeoDisasters(data.infra.geoDisasters, data.dicts),
    [data.infra.geoDisasters, data.dicts]
  )
  const deals = useMemo(() => unpackDeals(data.capital.deals, data.dicts), [data.capital.deals, data.dicts])
  const sbcAnnual = useMemo(
    () => unpackSbcAnnual(data.capital.sbcAnnual, data.dicts),
    [data.capital.sbcAnnual, data.dicts]
  )
  const antitrust = useMemo(
    () => unpackAntitrust(data.capital.antitrust, data.dicts),
    [data.capital.antitrust, data.dicts]
  )
  const demand = useMemo(
    () => unpackDemandScorecard(data.capital.demand.scorecard, data.dicts),
    [data.capital.demand.scorecard, data.dicts]
  )
  const sovereigns = useMemo(
    () => unpackLongDureeEntities(data.geopolitics.panel, data.dicts),
    [data.geopolitics.panel, data.dicts]
  )
  const chinaSpofs = useMemo(
    () => unpackChinaSpofs(data.geopolitics.china.spofs, data.dicts),
    [data.geopolitics.china.spofs, data.dicts]
  )

  const fDcs = useMemo(() => {
    const rows = filterDcs(dcs, query, filter)
    return [...rows].sort((a, b) =>
      sortDir === 'desc'
        ? (b.plannedFacilityMw ?? 0) - (a.plannedFacilityMw ?? 0)
        : (a.plannedFacilityMw ?? 0) - (b.plannedFacilityMw ?? 0)
    )
  }, [dcs, filter, query, sortDir])

  const fSpofs = useMemo(() => {
    const rows = filterSpofs(spofs, query, filter)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? b.transDesc - a.transDesc : a.transDesc - b.transDesc))
  }, [filter, query, sortDir, spofs])

  const fZoning = useMemo(() => {
    const rows = filterZoning(zoning, query, filter)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  }, [filter, query, sortDir, zoning])

  const fGeoDis = useMemo(() => {
    const rows = filterGeoDisasters(geoDis, query, tab === 'export_controls' ? 'export_control' : filter)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  }, [filter, geoDis, query, sortDir, tab])

  const fDeals = useMemo(() => {
    const rows = filterDeals(deals, query, filter)
    return [...rows].sort((a, b) =>
      sortDir === 'desc'
        ? (b.principalUsdB ?? 0) - (a.principalUsdB ?? 0)
        : (a.principalUsdB ?? 0) - (b.principalUsdB ?? 0)
    )
  }, [deals, filter, query, sortDir])

  const fIssuers = useMemo(
    () =>
      [...data.capital.issuers]
        .filter(
          (i) =>
            i.orgName.toLowerCase().includes(query.trim().toLowerCase()) || i.orgId.includes(query.trim().toLowerCase())
        )
        .sort((a, b) =>
          sortDir === 'desc'
            ? (b.tier4NominalToEbitda ?? -1) - (a.tier4NominalToEbitda ?? -1)
            : (a.tier4NominalToEbitda ?? 9999) - (b.tier4NominalToEbitda ?? 9999)
        ),
    [data.capital.issuers, query, sortDir]
  )

  const fSbc = useMemo(() => filterSbcAnnual(sbcAnnual, query), [query, sbcAnnual])
  const fDemand = useMemo(() => filterDemand(demand, query, filter), [demand, filter, query])
  const fSov = useMemo(() => {
    const rows = filterSovereigns(sovereigns, query, filter)
    return [...rows].sort((a, b) =>
      sortDir === 'desc' ? (b.debt2026 ?? -1) - (a.debt2026 ?? -1) : (a.debt2026 ?? 9999) - (b.debt2026 ?? 9999)
    )
  }, [filter, query, sortDir, sovereigns])
  const fChinaSpofs = useMemo(() => filterChinaSpofs(chinaSpofs, query, filter), [chinaSpofs, filter, query])

  const totalItems =
    tab === 'dcs'
      ? fDcs.length
      : tab === 'spofs'
        ? fSpofs.length
        : tab === 'zoning'
          ? fZoning.length
          : tab === 'geo_disasters' || tab === 'export_controls'
            ? fGeoDis.length
            : tab === 'deals'
              ? fDeals.length
              : tab === 'issuers'
                ? fIssuers.length
                : tab === 'sbc_antitrust'
                  ? fSbc.length + antitrust.length
                  : tab === 'demand'
                    ? fDemand.length
                    : tab === 'sovereigns'
                      ? fSov.length
                      : fChinaSpofs.length

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExport = (): void => {
    const rows =
      tab === 'dcs'
        ? buildDcCsvRows(fDcs)
        : tab === 'deals'
          ? buildDealCsvRows(fDeals)
          : tab === 'sovereigns'
            ? buildSovereignCsvRows(fSov)
            : []
    if (rows.length === 0) return
    triggerTextDownload(`macro-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  return (
    <section className="relative flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4">
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {allowedTabs.map((key) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${tab === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setTab(key)
                setFilter('all')
                setPage(1)
                writeUrlParam('tab', key, defaultTab)
                writeUrlParam('filter', 'all', 'all')
              }}
            >
              {TAB_LABEL[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {['dcs', 'deals', 'sovereigns'].includes(tab) && (
            <button
              type="button"
              className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 uppercase"
              onClick={handleExport}
            >
              CSV
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-y border-base-content/10 py-2">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
            writeUrlParam('q', e.target.value, '')
          }}
          placeholder={`Filter ${TAB_LABEL[tab]}…`}
          className="input input-xs font-mono-tabular w-full max-w-xs border-base-content/15 bg-base-100/80"
        />

        {tab === 'deals' && (
          <select
            className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value)
              setPage(1)
              writeUrlParam('filter', e.target.value, 'all')
            }}
          >
            <option value="all">All deals ({data.meta.dealCount})</option>
            <option value="net_pool">Net Contingent Pool (8 · $271.1B)</option>
            <option value="circular_equity_compute_loop">Circular Loops (8)</option>
            <option value="off_balance_sheet_spv">Off-BS SPVs (6)</option>
            <option value="reverse_acquihire_license_hire">Reverse-Acquihires (8)</option>
            <option value="secondary_tender_or_insider_liquidity">Insider Tenders (9)</option>
          </select>
        )}

        <button
          type="button"
          className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
          onClick={() => {
            const next: MacroSortDir = sortDir === 'desc' ? 'asc' : 'desc'
            setSortDir(next)
            writeUrlParam('sort', next, 'desc')
          }}
        >
          Sort {sortDir === 'desc' ? '↓' : '↑'}
        </button>

        <span className="font-mono-tabular ml-auto text-[11px] text-base-content/60">
          {totalItems === 0 ? 0 : start + 1}–{Math.min(end, totalItems)} / {totalItems}
        </span>
        <div className="join">
          <button
            type="button"
            className="join-item btn btn-ghost btn-xs border border-base-content/15"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span className="join-item btn btn-ghost btn-xs pointer-events-none border border-base-content/15">
            {safePage}/{totalPages}
          </span>
          <button
            type="button"
            className="join-item btn btn-ghost btn-xs border border-base-content/15"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'dcs' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Facility</th>
                <th>Owner</th>
                <th>Loc</th>
                <th className="text-right">Active MW</th>
                <th className="text-right">Planned MW</th>
                <th className="text-right">CapEx ($B)</th>
                <th>Status</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fDcs.slice(start, end).map((r) => (
                <tr key={r.facilityId} className="border-base-content/10">
                  <td className="max-w-56 truncate font-display text-base-content">{r.name}</td>
                  <td>{r.owner}</td>
                  <td>
                    {r.country} {r.region}
                  </td>
                  <td className="text-right text-accent">{r.currentFacilityMw?.toLocaleString('en-US') ?? '—'}</td>
                  <td className="text-right text-primary">{r.plannedFacilityMw?.toLocaleString('en-US') ?? '—'}</td>
                  <td className="text-right">{r.capexUsdB?.toFixed(2) ?? '—'}</td>
                  <td className={r.zoningFriction ? 'text-error' : 'text-base-content/65'}>
                    {humanizeToken(r.status)}
                    {r.zoningFriction ? ' ⚑' : ''}
                  </td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.sourceId)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      ref
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'spofs' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Node</th>
                <th>Depth</th>
                <th>Top Geo (%)</th>
                <th className="text-right">Desc</th>
                <th className="text-right">Halt (mo)</th>
                <th>Risk</th>
                <th className="text-right">Events</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fSpofs.slice(start, end).map((r) => (
                <tr key={r.id} className="border-base-content/10">
                  <td className="font-display text-base-content">{r.name}</td>
                  <td>{r.dagDepth}</td>
                  <td>
                    {r.dominantGeo} ({r.concPct ?? '—'}%)
                  </td>
                  <td className="text-right text-primary">{r.transDesc}</td>
                  <td className="text-right text-warning">{r.haltMid ?? '—'}</td>
                  <td>{r.kineticRisk}</td>
                  <td className="text-right">{r.geoEvents + r.disasterEvents}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'zoning' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Date</th>
                <th>Jur</th>
                <th>Domain</th>
                <th>Dir</th>
                <th className="text-right">MW</th>
                <th>Summary</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fZoning.slice(start, end).map((r) => (
                <tr key={r.eventId} className="border-base-content/10">
                  <td>{r.date}</td>
                  <td>{r.country}</td>
                  <td>{humanizeToken(r.domain)}</td>
                  <td>{r.direction}</td>
                  <td className="text-right">{r.capacityMw?.toLocaleString('en-US') ?? '—'}</td>
                  <td className="max-w-72 truncate text-base-content/75">{r.summary}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.sourceId)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      ref
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {(tab === 'geo_disasters' || tab === 'export_controls') && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Date</th>
                <th>Type</th>
                <th>Jur</th>
                <th>Class</th>
                <th className="text-right">SPOFs</th>
                <th>Summary</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fGeoDis.slice(start, end).map((r) => (
                <tr key={r.eventId} className="border-base-content/10">
                  <td>{r.date}</td>
                  <td>{r.kind === 'export_control' ? 'Export' : 'Disaster'}</td>
                  <td>{r.country}</td>
                  <td>{humanizeToken(r.category)}</td>
                  <td className="text-right">{r.chokepointCount}</td>
                  <td className="max-w-72 truncate text-base-content/75">{r.summary}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.sourceId)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      ref
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'deals' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Date</th>
                <th>Deal</th>
                <th>Sponsor</th>
                <th>Type</th>
                <th className="text-right">Principal ($B)</th>
                <th className="text-right">Net Pool ($B)</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fDeals.slice(start, end).map((r) => (
                <tr key={r.dealId} className="border-base-content/10">
                  <td className="whitespace-nowrap">{r.announcedDate}</td>
                  <td className="max-w-60 truncate font-display text-base-content">{r.name}</td>
                  <td>{r.sponsor}</td>
                  <td className="text-base-content/70">{humanizeToken(r.dealType)}</td>
                  <td className="text-right">{r.principalUsdB?.toFixed(2) ?? '—'}</td>
                  <td
                    className={`text-right ${r.includeInNetPool ? 'font-semibold text-warning' : 'text-base-content/45'}`}
                  >
                    {r.includeInNetPool ? (r.netOffBsUsdB?.toFixed(3) ?? '—') : 'excl.'}
                  </td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.sourceId)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      ref
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'issuers' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Issuer</th>
                <th>Period</th>
                <th className="text-right">TTM Rev</th>
                <th className="text-right">CapEx</th>
                <th className="text-right">SBC-FCF</th>
                <th className="text-right">T4 Nominal</th>
                <th className="text-right">T4/EBITDA</th>
                <th className="text-right">GPU Life</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fIssuers.slice(start, end).map((r) => (
                <tr key={r.orgId} className="border-base-content/10">
                  <td className="font-display text-base-content">{r.orgName}</td>
                  <td>{r.latestFiscalPeriod}</td>
                  <td className="text-right">{r.ttmRevenueUsdB !== null ? `$${r.ttmRevenueUsdB.toFixed(1)}B` : '—'}</td>
                  <td className="text-right">{r.ttmCapexUsdB !== null ? `$${r.ttmCapexUsdB.toFixed(1)}B` : '—'}</td>
                  <td className={`text-right ${(r.ttmSbcAdjustedFcfUsdB ?? 0) < 0 ? 'text-error' : 'text-accent'}`}>
                    {r.ttmSbcAdjustedFcfUsdB !== null ? `$${r.ttmSbcAdjustedFcfUsdB.toFixed(1)}B` : '—'}
                  </td>
                  <td className="text-right text-warning">
                    {r.tier4NominalUsdB !== null ? `$${r.tier4NominalUsdB.toFixed(1)}B` : '—'}
                  </td>
                  <td className="text-right font-semibold">
                    {r.tier4NominalToEbitda !== null ? `${r.tier4NominalToEbitda.toFixed(2)}×` : '—'}
                  </td>
                  <td className="text-right">{r.gpuUsefulLifeYears ? `${r.gpuUsefulLifeYears}y` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'sbc_antitrust' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Entity / Date</th>
                <th>Period / Jur</th>
                <th>Detail</th>
                <th className="text-right">SBC / $M</th>
                <th className="text-right">SBC-Adj FCF</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {[
                ...fSbc.map((s) => ({
                  key: `${s.org}-${s.fiscalPeriod}`,
                  col1: s.org,
                  col2: s.fiscalPeriod,
                  col3: `Rev $${s.revUsdB ?? '—'}B · CapEx $${s.capexUsdB ?? '—'}B`,
                  col4: s.sbcUsdB !== null ? `$${s.sbcUsdB.toFixed(1)}B` : '—',
                  col5: s.sbcAdjFcfUsdB !== null ? `$${s.sbcAdjFcfUsdB.toFixed(1)}B` : '—',
                  src: s.sourceId
                })),
                ...antitrust.map((a) => ({
                  key: a.eventId,
                  col1: a.date,
                  col2: a.country,
                  col3: a.summary,
                  col4: a.usdM !== null ? `$${a.usdM}M` : '—',
                  col5: humanizeToken(a.posture),
                  src: a.sourceId
                }))
              ]
                .slice(start, end)
                .map((row) => (
                  <tr key={row.key} className="border-base-content/10">
                    <td className="font-display text-base-content">{row.col1}</td>
                    <td>{row.col2}</td>
                    <td className="max-w-72 truncate text-base-content/75">{row.col3}</td>
                    <td className="text-right">{row.col4}</td>
                    <td className="text-right">{row.col5}</td>
                    <td>
                      <a href={sourceArchiveHref(row.src)} data-astro-prefetch className="link link-hover text-primary">
                        ref
                      </a>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'demand' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Indicator</th>
                <th>Dim</th>
                <th>Baseline</th>
                <th>Latest</th>
                <th className="text-right">Delta</th>
                <th>Alignment</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fDemand.slice(start, end).map((r) => (
                <tr key={r.id} className="border-base-content/10">
                  <td className="font-display text-base-content">{r.name}</td>
                  <td>{r.dimension}</td>
                  <td>
                    {r.baseValue ?? '—'} ({r.basePeriod})
                  </td>
                  <td>
                    {r.latestValue ?? '—'} ({r.latestPeriod})
                  </td>
                  <td className="text-right text-warning">{r.deltaValue ?? '—'}</td>
                  <td>{humanizeToken(r.alignment)}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.sourceId)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      ref
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'sovereigns' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Entity</th>
                <th>Bloc</th>
                <th className="text-right">Debt 1999→2026</th>
                <th className="text-right">2050 WA</th>
                <th className="text-right">2050 OADR</th>
                <th className="text-right">Tax+VAT</th>
                <th className="text-right">SIPRI 25 ($B)</th>
                <th className="text-right">AI Floor ($B)</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fSov.slice(start, end).map((r) => (
                <tr key={r.country} className="border-base-content/10">
                  <td className="font-display font-semibold text-primary">{r.country}</td>
                  <td className="text-base-content/65">{r.bloc}</td>
                  <td className="text-right">
                    {r.debt1999 ?? '—'}→{r.debt2026 ?? '—'}%
                  </td>
                  <td className="text-right">{r.wa2050 ?? '—'}</td>
                  <td className="text-right text-warning">{r.oadr2050 ?? '—'}</td>
                  <td className="text-right">{r.oecdPlusVat2024 ? `${r.oecdPlusVat2024}%` : '—'}</td>
                  <td className="text-right">{r.mil2025UsdB?.toFixed(1) ?? '—'}</td>
                  <td className="text-right text-accent">{r.sovAiUsdB?.toFixed(2) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'china_spofs' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>SPOF Node</th>
                <th>Status</th>
                <th className="text-right">Gap (yr)</th>
                <th>Domestic Champions</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {fChinaSpofs.slice(start, end).map((r) => (
                <tr key={r.id} className="border-base-content/10">
                  <td className="font-display text-base-content">{r.name}</td>
                  <td>{humanizeToken(r.status)}</td>
                  <td className="text-right text-warning">
                    {r.gapLow !== null && r.gapHigh !== null ? `${r.gapLow}–${r.gapHigh}` : '—'}
                  </td>
                  <td className="max-w-56 truncate text-base-content/75">{r.champions || '—'}</td>
                  <td>{r.riskLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
