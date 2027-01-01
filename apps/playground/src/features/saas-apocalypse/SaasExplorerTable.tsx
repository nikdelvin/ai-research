import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  buildForecastCsvRows,
  buildPanelCsvRows,
  buildPivotCsvRows,
  buildSaturationCsvRows,
  filterForecastRows,
  filterPanelRows,
  filterPivotRows,
  filterSaturationRows,
  sourceArchiveHref,
  unpackAnnualPanel,
  unpackCohortIndexes,
  unpackForecasts,
  unpackIssuers,
  unpackPricingPivots,
  unpackQuarterlyPanel,
  unpackSaturationSeries
} from './saas-apocalypse-engine'
import {
  type SaasCohortFilter,
  type SaasEraFilter,
  type SaasSection,
  type SaasSegmentFilter,
  type SaasTableTab,
  SECTION_DEFAULT_TABLE,
  SECTION_TABLE_TABS
} from './url-state'

interface SaasExplorerTableProps {
  readonly data: SaasApocalypsePayload
  readonly section: SaasSection
  readonly cohort: SaasCohortFilter
  readonly era: SaasEraFilter
  readonly segment: SaasSegmentFilter
  readonly exPltr: boolean
  readonly dim: string
  readonly selectedIssuerId?: string
  readonly onClearIssuer?: () => void
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<SaasTableTab, string>> = {
  panel: 'Panel (283+101)',
  pivots: 'Pivots & Idx (28)',
  saturation: 'Saturation (456)',
  forecasts: 'Forecasts (31)'
}

export const SaasExplorerTable = ({
  data,
  section,
  cohort,
  era,
  segment,
  exPltr,
  dim,
  selectedIssuerId = '',
  onClearIssuer
}: SaasExplorerTableProps) => {
  const [tab, setTab] = useState<SaasTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    setTab(SECTION_DEFAULT_TABLE[section])
    setPage(0)
    setExpandedId(null)
  }, [section])

  useEffect(() => {
    if (selectedIssuerId.trim().length > 0) {
      setTab('panel')
      setPage(0)
    }
  }, [selectedIssuerId])

  const issuers = useMemo(() => unpackIssuers(data.issuers, data.dicts), [data])
  const annual = useMemo(() => unpackAnnualPanel(data.annualPanel, issuers, data.dicts), [data, issuers])
  const quarterly = useMemo(() => unpackQuarterlyPanel(data.quarterlyPanel, issuers, data.dicts), [data, issuers])
  const indexes = useMemo(() => unpackCohortIndexes(data.cohortIndexes, data.dicts), [data])
  const pivots = useMemo(() => unpackPricingPivots(data.pricingPivots, data.dicts), [data])
  const satRows = useMemo(() => unpackSaturationSeries(data.saturationSeries, data.dicts), [data])
  const forecasts = useMemo(() => unpackForecasts(data.forecasts, data.dicts), [data])

  const filteredPanel = useMemo(
    () => filterPanelRows(annual, { issuerId: selectedIssuerId, cohort, era, segment, exPltr, query }),
    [annual, selectedIssuerId, cohort, era, segment, exPltr, query]
  )
  const filteredPivots = useMemo(() => filterPivotRows(pivots, query), [pivots, query])
  const filteredSat = useMemo(
    () => filterSaturationRows(satRows, { dim: dim === 'all' ? 'all' : dim, query }),
    [satRows, dim, query]
  )
  const filteredForecasts = useMemo(() => filterForecastRows(forecasts, query), [forecasts, query])

  const totalItems =
    tab === 'panel'
      ? filteredPanel.length
      : tab === 'pivots'
        ? filteredPivots.length + indexes.length
        : tab === 'saturation'
          ? filteredSat.length
          : filteredForecasts.length
  const pageCount = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const start = safePage * PAGE_SIZE

  const handleExportCsv = (): void => {
    if (tab === 'panel') {
      triggerTextDownload('lens13-panel.csv', rowsToCsv(buildPanelCsvRows(filteredPanel)), 'text/csv;charset=utf-8')
    } else if (tab === 'pivots') {
      triggerTextDownload(
        'lens13-pivots-indexes.csv',
        rowsToCsv(buildPivotCsvRows(filteredPivots, indexes)),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'saturation') {
      triggerTextDownload(
        'lens13-saturation.csv',
        rowsToCsv(buildSaturationCsvRows(filteredSat)),
        'text/csv;charset=utf-8'
      )
    } else {
      triggerTextDownload(
        'lens13-forecasts.csv',
        rowsToCsv(buildForecastCsvRows(filteredForecasts)),
        'text/csv;charset=utf-8'
      )
    }
  }

  return (
    <section className="border border-base-content/10 bg-base-200/75 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Explorer data tabs">
          {SECTION_TABLE_TABS[section].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t)
                setPage(0)
                setExpandedId(null)
              }}
              className={`btn btn-xs font-mono-tabular ${tab === t ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIssuerId.trim().length > 0 && (
            <button
              type="button"
              onClick={onClearIssuer}
              className="btn btn-xs btn-accent btn-soft font-mono-tabular border border-accent/40"
              aria-label={`Clear issuer filter ${selectedIssuerId}`}
            >
              Issuer: {selectedIssuerId} ×
            </button>
          )}
          <input
            type="search"
            placeholder="Search rows…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            className="input input-xs font-mono-tabular border-base-content/20 bg-base-300"
          />
          <button type="button" onClick={handleExportCsv} className="btn btn-outline btn-xs font-mono-tabular">
            CSV ({totalItems})
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === 'panel' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Ticker</th>
                <th>Period</th>
                <th>Cohort</th>
                <th>EV/NTM</th>
                <th>NDR</th>
                <th>CAC (mo)</th>
                <th>R40 %</th>
                <th>R-of-X</th>
                <th>S&M/R&D</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredPanel.slice(start, start + PAGE_SIZE).map((r) => (
                <tr key={r.snapshot_id} className="border-base-content/10">
                  <td className="font-semibold">
                    {r.ticker_or_cohort}
                    {r.benchmark_ticker && r.benchmark_ticker !== r.ticker_or_cohort ? `→${r.benchmark_ticker}` : ''}
                  </td>
                  <td>{r.period}</td>
                  <td>{r.pricing_model_type}</td>
                  <td>{r.ev_multiple_forward_ntm?.toFixed(2) ?? '—'}</td>
                  <td className={(r.ndr_exact_disclosed_pct ?? 100) < 100 ? 'text-error font-bold' : ''}>
                    {r.ndr_exact_disclosed_pct !== null
                      ? `${r.ndr_exact_disclosed_pct.toFixed(1)}%`
                      : (r.ndr_disclosure_status ?? '—')}
                  </td>
                  <td>{r.cac_payback_gaap_implied_mo?.toFixed(1) ?? '—'}</td>
                  <td>{r.rule_of_40_pct?.toFixed(1) ?? '—'}</td>
                  <td>{r.rule_of_x_2x?.toFixed(1) ?? '—'}</td>
                  <td>{r.sm_to_rd_ratio?.toFixed(2) ?? '—'}</td>
                  <td>
                    <a href={sourceArchiveHref(r.source_id)} className="link link-primary" data-astro-prefetch>
                      Archive
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'panel' && (
          <p className="font-mono-tabular mt-2 text-[10px] text-base-content/50">
            Showing annual SEC 10-K/20-F rows ({filteredPanel.length}/283); 2026 10-Q bridge carries {quarterly.length}{' '}
            quarterly rows in Pivots sub-tab.
          </p>
        )}

        {tab === 'pivots' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Kind</th>
                <th>Ticker / Cohort</th>
                <th>Period</th>
                <th>EV/NTM</th>
                <th>Summary</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {[
                ...filteredPivots.map((p) => ({
                  id: p.snapshot_id,
                  kind: 'pivot',
                  ticker: p.ticker_or_cohort,
                  period: p.period,
                  ev: '—',
                  note: (p.ai_pricing_shift_notes ?? '').slice(0, 72),
                  src: p.source_id
                })),
                ...indexes.map((i) => ({
                  id: i.snapshot_id,
                  kind: 'index',
                  ticker: i.ticker_or_cohort,
                  period: i.period,
                  ev: i.ev_ntm_revenue_multiple?.toFixed(2) ?? '—',
                  note: (i.ai_pricing_shift_notes ?? '').slice(0, 72),
                  src: i.source_id
                }))
              ]
                .slice(start, start + PAGE_SIZE)
                .map((row) => (
                  <tr key={row.id} className="border-base-content/10">
                    <td>
                      <span
                        className={`badge badge-xs ${row.kind === 'pivot' ? 'badge-primary badge-soft' : 'badge-warning badge-soft'}`}
                      >
                        {row.kind}
                      </span>
                    </td>
                    <td className="font-semibold">{row.ticker}</td>
                    <td>{row.period}</td>
                    <td>{row.ev}</td>
                    <td className="text-base-content/75">{row.note}</td>
                    <td>
                      <a href={sourceArchiveHref(row.src)} className="link link-primary" data-astro-prefetch>
                        Archive
                      </a>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'saturation' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Dimension</th>
                <th>Regime</th>
                <th>Metric</th>
                <th>Period</th>
                <th>Raw</th>
                <th>Signed</th>
                <th>Unit</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredSat.slice(start, start + PAGE_SIZE).map((r) => (
                <tr
                  key={`${r.panel_dimension}-${r.source_regime}-${r.metric_name}-${r.period}`}
                  className="border-base-content/10"
                >
                  <td>{r.panel_dimension}</td>
                  <td className="text-base-content/65">{r.source_regime}</td>
                  <td className="font-semibold">{r.metric_name}</td>
                  <td>{r.period}</td>
                  <td>{r.value}</td>
                  <td className={r.signed_value < 0 ? 'text-error font-semibold' : ''}>{r.signed_value}</td>
                  <td className="text-base-content/55">{r.unit}</td>
                  <td>
                    <a href={sourceArchiveHref(r.source_id)} className="link link-primary" data-astro-prefetch>
                      Archive
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'forecasts' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>ID</th>
                <th>Horizon</th>
                <th>Type</th>
                <th>Prob</th>
                <th>Brier</th>
                <th>SHA</th>
                <th>Question</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {filteredForecasts.slice(start, start + PAGE_SIZE).map((f) => (
                <Fragment key={f.forecast_id}>
                  <tr
                    className="cursor-pointer border-base-content/10 hover:bg-base-300/40"
                    onClick={() => setExpandedId(expandedId === f.forecast_id ? null : f.forecast_id)}
                  >
                    <td className="font-semibold">{f.forecast_id.slice(0, 22)}</td>
                    <td>{f.horizon_bucket}</td>
                    <td>{f.forecaster_type}</td>
                    <td>{(f.probability_0_to_1 * 100).toFixed(0)}%</td>
                    <td>{f.computed_brier_score?.toFixed(4) ?? '—'}</td>
                    <td className={f.has_sha ? 'text-success' : 'text-warning'}>{f.has_sha ? 'OK' : 'NULL'}</td>
                    <td className="text-base-content/80">{f.question_text.slice(0, 54)}</td>
                    <td>
                      <a
                        href={sourceArchiveHref(f.source_id)}
                        data-astro-prefetch
                        className="link link-primary"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Archive
                      </a>
                    </td>
                  </tr>
                  {expandedId === f.forecast_id && (
                    <tr className="bg-base-300/35">
                      <td colSpan={8} className="p-3 text-[11px] leading-relaxed">
                        <p>
                          <strong>Question:</strong> {f.question_text}
                        </p>
                        <p className="mt-1">
                          <strong>Threshold:</strong> {f.resolution_threshold} · <strong>Date:</strong>{' '}
                          {f.resolution_date}
                        </p>
                        {f.counter_evidence_summary && (
                          <p className="mt-1 text-warning">
                            <strong>Counter-evidence:</strong> {f.counter_evidence_summary}
                          </p>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between font-mono-tabular text-[11px] text-base-content/60">
        <span>
          Page {safePage + 1} / {pageCount} ({totalItems} rows)
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-xs btn-ghost border border-base-content/15"
            disabled={safePage === 0}
            onClick={() => setPage(Math.max(0, safePage - 1))}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-xs btn-ghost border border-base-content/15"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
