import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildCohortCsvRows,
  buildMilestonesCsvRows,
  buildRevocationsCsvRows,
  buildSupplyCsvRows,
  EPOCH_ORDER,
  filterCohort,
  filterMilestones,
  filterRevocations,
  filterSupplyRows,
  LIFECYCLE_ORDER,
  SEGMENT_LABELS,
  SEGMENT_ORDER,
  sourceArchiveHref,
  TIER_LABELS,
  unpackCohort,
  unpackMilestones,
  unpackRevocationEvents,
  unpackSupplySeries
} from './software-history-engine'
import {
  readFreeTextParam,
  readUrlParam,
  SECTION_DEFAULT_TABLE,
  SECTION_TABLE_TABS,
  SOFTWARE_TABLE_TABS,
  type SoftwareSection,
  type SoftwareTableTab,
  writeUrlParam
} from './url-state'

interface SoftwareHistoryExplorerTableProps {
  readonly data: SoftwareHistoryPayload
  readonly section: SoftwareSection
  readonly pricingPreset: 'all' | 'dated' | 'narrow' | 'broad' | 'seatToUsage'
  readonly selectedLayer: string
  readonly selectedRegistry: string
  readonly jurisdictionFilter: string
  readonly regimeFilter: string
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<SoftwareTableTab, string>> = {
  cohort: 'Cohort (296)',
  supply: 'Supply (1,204)',
  revocations: 'Revocations (31)',
  milestones: 'Milestones (16)'
}

export const SoftwareHistoryExplorerTable = ({
  data,
  section,
  pricingPreset,
  selectedLayer,
  selectedRegistry,
  jurisdictionFilter,
  regimeFilter
}: SoftwareHistoryExplorerTableProps) => {
  const [tab, setTab] = useState<SoftwareTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [segFilter, setSegFilter] = useState('all')
  const [epochFilter, setEpochFilter] = useState('all')
  const [lifeFilter, setLifeFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const prevSectionRef = useRef(section)

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      const urlProductId = readFreeTextParam(params, 'productId', '').trim()
      const urlQuery = readFreeTextParam(params, 'q', '')
      const urlTabRaw = params.get('tab')
      if (urlProductId.length > 0) {
        setTab('cohort')
        setExpandedId(urlProductId)
        setQuery(urlQuery.length > 0 ? urlQuery : urlProductId)
        setPage(0)
        return
      }
      if (urlTabRaw !== null && (SOFTWARE_TABLE_TABS as readonly string[]).includes(urlTabRaw)) {
        setTab(readUrlParam(params, 'tab', SOFTWARE_TABLE_TABS, SECTION_DEFAULT_TABLE[section]))
      }
      setQuery(urlQuery)
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [section])

  useEffect(() => {
    if (prevSectionRef.current === section) return
    prevSectionRef.current = section
    const params = new URLSearchParams(window.location.search)
    const urlProductId = readFreeTextParam(params, 'productId', '').trim()
    if (urlProductId.length > 0) {
      setTab('cohort')
      setExpandedId(urlProductId)
      setPage(0)
      return
    }
    const urlTabRaw = params.get('tab')
    const allowed = SECTION_TABLE_TABS[section]
    if (urlTabRaw !== null && (allowed as readonly string[]).includes(urlTabRaw)) {
      setTab(readUrlParam(params, 'tab', allowed, SECTION_DEFAULT_TABLE[section]))
    } else {
      setTab(SECTION_DEFAULT_TABLE[section])
    }
    setPage(0)
    setExpandedId(null)
  }, [section])

  useEffect(() => {
    if (pricingPreset !== 'all') {
      setTab('cohort')
      setPage(0)
    }
  }, [pricingPreset])

  const cohortRows = useMemo(() => unpackCohort(data.cohort, data.dicts), [data])
  const supplyRows = useMemo(() => unpackSupplySeries(data.supplySeries, data.dicts), [data])
  const revEvents = useMemo(() => unpackRevocationEvents(data.revocations, data.dicts), [data])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data])

  const filteredCohort = useMemo(
    () =>
      filterCohort(cohortRows, {
        query,
        segment: segFilter,
        epoch: epochFilter,
        lifecycle: lifeFilter,
        datedShiftsOnly: pricingPreset === 'dated',
        narrowSwitchOnly: pricingPreset === 'narrow',
        broadSwitchOnly: pricingPreset === 'broad',
        seatToUsageOnly: pricingPreset === 'seatToUsage'
      }),
    [cohortRows, query, segFilter, epochFilter, lifeFilter, pricingPreset]
  )

  const filteredSupply = useMemo(
    () =>
      filterSupplyRows(supplyRows, {
        query,
        layer: selectedLayer,
        registry: selectedRegistry
      }),
    [supplyRows, query, selectedLayer, selectedRegistry]
  )

  const filteredRev = useMemo(
    () =>
      filterRevocations(revEvents, {
        query,
        jurisdiction: jurisdictionFilter,
        regime: regimeFilter
      }),
    [revEvents, query, jurisdictionFilter, regimeFilter]
  )

  const filteredMile = useMemo(() => filterMilestones(milestones, query), [milestones, query])

  const totalCount =
    tab === 'cohort'
      ? filteredCohort.length
      : tab === 'supply'
        ? filteredSupply.length
        : tab === 'revocations'
          ? filteredRev.length
          : filteredMile.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const start = safePage * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExportCsv = (): void => {
    const csvRows =
      tab === 'cohort'
        ? buildCohortCsvRows(filteredCohort)
        : tab === 'supply'
          ? buildSupplyCsvRows(filteredSupply)
          : tab === 'revocations'
            ? buildRevocationsCsvRows(filteredRev)
            : buildMilestonesCsvRows(filteredMile)
    triggerTextDownload(`lens12-${tab}.csv`, rowsToCsv(csvRows), 'text/csv;charset=utf-8')
  }

  return (
    <section className="border border-base-content/10 bg-base-200/75 p-4" aria-label="Lens 12 evidence explorer">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Evidence table tabs">
          {SECTION_TABLE_TABS[section].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`btn btn-xs font-mono-tabular ${tab === t ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setTab(t)
                setPage(0)
                setExpandedId(null)
                writeUrlParam('productId', '', '')
                writeUrlParam('tab', t, SECTION_DEFAULT_TABLE[section])
              }}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="Search evidence table"
            placeholder="Search ID, name, metric..."
            className="input input-xs input-bordered font-mono-tabular w-48 bg-base-300 text-xs"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
              writeUrlParam('productId', '', '')
              writeUrlParam('q', e.target.value, '')
            }}
          />
          <button type="button" className="btn btn-outline btn-xs font-mono-tabular" onClick={handleExportCsv}>
            Export CSV
          </button>
        </div>
      </div>

      {tab === 'cohort' && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="Filter cohort segment"
            className="select select-xs select-bordered font-mono-tabular bg-base-300"
            value={segFilter}
            onChange={(e) => {
              setSegFilter(e.target.value)
              setPage(0)
            }}
          >
            <option value="all">All Segments</option>
            {SEGMENT_ORDER.map((s) => (
              <option key={s} value={s}>
                {SEGMENT_LABELS[s]}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter cohort epoch"
            className="select select-xs select-bordered font-mono-tabular bg-base-300"
            value={epochFilter}
            onChange={(e) => {
              setEpochFilter(e.target.value)
              setPage(0)
            }}
          >
            <option value="all">All Epochs</option>
            {EPOCH_ORDER.map((ep) => (
              <option key={ep} value={ep}>
                {ep}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter cohort lifecycle"
            className="select select-xs select-bordered font-mono-tabular bg-base-300"
            value={lifeFilter}
            onChange={(e) => {
              setLifeFilter(e.target.value)
              setPage(0)
            }}
          >
            <option value="all">All Lifecycles</option>
            {LIFECYCLE_ORDER.map((lf) => (
              <option key={lf} value={lf}>
                {lf}
              </option>
            ))}
          </select>
          {pricingPreset !== 'all' && (
            <span className="badge badge-secondary badge-xs font-mono-tabular">Preset: {pricingPreset}</span>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        {tab === 'cohort' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Product</th>
                <th>Vendor</th>
                <th>Segment</th>
                <th className="text-right">Year</th>
                <th className="text-right">Age</th>
                <th>Status</th>
                <th>Revocability</th>
                <th>Monetization</th>
                <th>Shift</th>
              </tr>
            </thead>
            <tbody>
              {filteredCohort.slice(start, end).map((r) => {
                const isOpen = expandedId === r.product_id
                return (
                  <Fragment key={r.product_id}>
                    <tr
                      className="cursor-pointer border-base-content/10 hover:bg-base-300/40"
                      onClick={() => setExpandedId(isOpen ? null : r.product_id)}
                    >
                      <td className="font-semibold text-primary">{r.name}</td>
                      <td className="max-w-[140px] truncate">{r.vendor_name}</td>
                      <td className="text-[10px]">{SEGMENT_LABELS[r.segment] ?? r.segment}</td>
                      <td className="text-right">{r.release_year}</td>
                      <td className="text-right">{r.observed_lifespan_years}y</td>
                      <td>
                        <span className="badge badge-outline badge-xs">{r.lifecycle_status}</span>
                      </td>
                      <td className="text-[10px]">
                        {TIER_LABELS[r.ownership_revocability_tier] ?? r.ownership_revocability_tier}
                      </td>
                      <td className="max-w-[180px] truncate text-[10px]">
                        {r.initial_monetization_model} → {r.current_monetization_model}
                      </td>
                      <td className="text-right">{r.pricing_shift_year ?? '—'}</td>
                    </tr>
                    {isOpen && (
                      <tr key={`${r.product_id}-detail`} className="bg-base-300/40">
                        <td colSpan={9} className="p-3 font-sans text-xs">
                          <div className="grid gap-2 md:grid-cols-2">
                            <div>
                              <div className="font-mono-tabular text-[10px] uppercase text-base-content/55">
                                Pricing Shift Summary
                              </div>
                              <p className="mt-0.5 text-base-content/85">
                                {r.pricing_shift_summary ?? 'No recorded pricing shift.'}
                              </p>
                            </div>
                            <div>
                              <div className="font-mono-tabular text-[10px] uppercase text-base-content/55">
                                Failure / Continuation Mechanism
                              </div>
                              <p className="mt-0.5 text-base-content/85">
                                {r.failure_mechanism ?? 'Active or censored; no terminal exit note.'}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5 font-mono-tabular text-[10px]">
                            <span className="text-base-content/55">Ratchet: {r.revocability_ratchet_direction}</span>
                            {r.source_ids.map((sid) => (
                              <a
                                key={sid}
                                href={sourceArchiveHref(sid)}
                                data-astro-prefetch
                                className="link link-primary"
                              >
                                {sid} ↗
                              </a>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        )}

        {tab === 'supply' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Registry</th>
                <th>Metric</th>
                <th>Layer</th>
                <th>Period</th>
                <th className="text-right">Value</th>
                <th>Unit</th>
                <th className="text-right">YoY %</th>
                <th>Risk Class</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredSupply.slice(start, end).map((r) => (
                <tr key={`${r.registry_source}|${r.metric_name}|${r.period}`} className="border-base-content/10">
                  <td className="text-primary">{r.registry_source}</td>
                  <td className="max-w-[210px] truncate">{r.metric_name}</td>
                  <td className="text-[10px] text-base-content/60">
                    {r.is_ring2d_funnel ? '2D funnel' : r.series_kind}
                  </td>
                  <td>{r.period}</td>
                  <td className="text-right">{r.value.toLocaleString('en-US')}</td>
                  <td className="text-[10px] text-base-content/60">{r.unit}</td>
                  <td className="text-right">{r.yoy_pct_change !== null ? `${r.yoy_pct_change}%` : '—'}</td>
                  <td className="text-[10px]">{r.truncation_risk_class}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(r.source_id)}
                      data-astro-prefetch
                      className="link link-primary text-[10px]"
                    >
                      {r.source_id}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'revocations' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Date</th>
                <th>ISO</th>
                <th>Regime</th>
                <th>Posture</th>
                <th>Docket</th>
                <th>Summary</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredRev.slice(start, end).map((e) => (
                <tr key={e.event_id} className="border-base-content/10">
                  <td className="whitespace-nowrap text-primary">{e.date}</td>
                  <td>{e.country_iso2}</td>
                  <td className="text-[10px]">{e.event_regime === 'eula_lockout_or_shutdown' ? 'EULA' : 'Law'}</td>
                  <td className="text-[10px]">{e.legal_posture}</td>
                  <td className="max-w-[140px] truncate text-[10px]">{e.docket_or_statute_id ?? '—'}</td>
                  <td className="max-w-[340px] truncate font-sans text-xs">{e.summary}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(e.source_id)}
                      data-astro-prefetch
                      className="link link-primary text-[10px]"
                    >
                      {e.source_id}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'milestones' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Date</th>
                <th>Epoch</th>
                <th>Title</th>
                <th>Summary</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredMile.slice(start, end).map((m) => (
                <tr key={m.event_id} className="border-base-content/10">
                  <td className="whitespace-nowrap text-primary">{m.date}</td>
                  <td className="text-[10px]">{m.epoch_id}</td>
                  <td className="font-sans text-xs font-semibold">{m.title}</td>
                  <td className="max-w-[360px] truncate font-sans text-xs">{m.summary}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(m.source_id)}
                      data-astro-prefetch
                      className="link link-primary text-[10px]"
                    >
                      {m.source_id}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px] text-base-content/65">
        <span>
          Showing {totalCount === 0 ? 0 : start + 1}–{Math.min(end, totalCount)} of {totalCount.toLocaleString('en-US')}{' '}
          row(s)
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-xs border border-base-content/15"
            disabled={safePage === 0}
            onClick={() => setPage(Math.max(0, safePage - 1))}
          >
            Prev
          </button>
          <span className="px-2">
            {safePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-xs border border-base-content/15"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage(Math.min(totalPages - 1, safePage + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
