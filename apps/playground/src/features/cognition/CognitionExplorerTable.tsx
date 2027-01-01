import type { CognitionPayload } from '@data/builders/cognition'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildBandwidthCsvRows,
  buildEcologicalCsvRows,
  buildForecastsCsvRows,
  buildSubsystemsCsvRows,
  DIRECTION_LABELS,
  filterBandwidthRows,
  filterEcologicalRows,
  filterForecasts,
  filterSubsystems,
  formatCompactYears,
  POLARITY_META,
  sourceArchiveHref,
  unpackBandwidth,
  unpackEcologicalCrossRef,
  unpackForecasts,
  unpackSubsystems
} from './cognition-engine'
import { type CognitionSection, type CognitionTableTab, SECTION_DEFAULT_TABLE, SECTION_TABLE_TABS } from './url-state'

interface CognitionExplorerTableProps {
  readonly data: CognitionPayload
  readonly section: CognitionSection
  readonly onSelectSubsystem: (id: string) => void
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<CognitionTableTab, string>> = {
  subsystems: 'Subsystems (12)',
  bandwidth: 'Bandwidth (59)',
  forecasts: 'Forecasts (27)',
  ecological: 'Ecological (24)'
}

export const CognitionExplorerTable = ({ data, section, onSelectSubsystem }: CognitionExplorerTableProps) => {
  const [tab, setTab] = useState<CognitionTableTab>(SECTION_DEFAULT_TABLE[section])
  const [query, setQuery] = useState('')
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setTab(SECTION_DEFAULT_TABLE[section])
    setPage(1)
  }, [section])

  const subsystems = useMemo(() => unpackSubsystems(data.subsystems, data.dicts), [data.subsystems, data.dicts])
  const bandwidth = useMemo(() => unpackBandwidth(data.bandwidth, data.dicts), [data.bandwidth, data.dicts])
  const forecasts = useMemo(() => unpackForecasts(data.forecasts, data.dicts), [data.forecasts, data.dicts])
  const ecoRows = useMemo(
    () => unpackEcologicalCrossRef(data.ecologicalCrossRef, data.dicts),
    [data.ecologicalCrossRef, data.dicts]
  )

  const filteredSubs = useMemo(
    () =>
      filterSubsystems(subsystems, query)
        .slice()
        .sort((a, b) => (sortDir === 'desc' ? b.onsetMid - a.onsetMid : a.onsetMid - b.onsetMid)),
    [subsystems, query, sortDir]
  )

  const filteredBw = useMemo(
    () =>
      filterBandwidthRows(bandwidth, query)
        .slice()
        .sort((a, b) =>
          sortDir === 'desc'
            ? (b.siliconToHumanRatio ?? -Infinity) - (a.siliconToHumanRatio ?? -Infinity)
            : (a.siliconToHumanRatio ?? Infinity) - (b.siliconToHumanRatio ?? Infinity)
        ),
    [bandwidth, query, sortDir]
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

  const filteredEco = useMemo(
    () =>
      filterEcologicalRows(ecoRows, query)
        .slice()
        .sort((a, b) =>
          sortDir === 'desc' ? b.publishedAt.localeCompare(a.publishedAt) : a.publishedAt.localeCompare(b.publishedAt)
        ),
    [ecoRows, query, sortDir]
  )

  const totalCount =
    tab === 'subsystems'
      ? filteredSubs.length
      : tab === 'bandwidth'
        ? filteredBw.length
        : tab === 'forecasts'
          ? filteredFcst.length
          : filteredEco.length

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExportCsv = (): void => {
    if (tab === 'subsystems') {
      triggerTextDownload(
        'cognition-subsystems.csv',
        rowsToCsv(buildSubsystemsCsvRows(filteredSubs)),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'bandwidth') {
      triggerTextDownload(
        'cognition-bandwidth.csv',
        rowsToCsv(buildBandwidthCsvRows(filteredBw)),
        'text/csv;charset=utf-8'
      )
    } else if (tab === 'forecasts') {
      triggerTextDownload(
        'cognition-forecasts.csv',
        rowsToCsv(buildForecastsCsvRows(filteredFcst)),
        'text/csv;charset=utf-8'
      )
    } else {
      triggerTextDownload(
        'cognition-ecological.csv',
        rowsToCsv(buildEcologicalCsvRows(filteredEco)),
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
            aria-label="Search Ring 3C evidence table"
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
        {tab === 'subsystems' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Subsystem</th>
                <th>Class</th>
                <th>Onset (mid)</th>
                <th>Polarity</th>
                <th>Latency</th>
                <th>Bits/s</th>
                <th>Paired / RCT</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredSubs.slice(start, end).map((s) => (
                <tr key={s.id} className="border-base-content/10 hover:bg-base-100/40">
                  <td>
                    <button
                      type="button"
                      className="text-left font-semibold text-primary hover:underline"
                      onClick={() => onSelectSubsystem(s.id)}
                    >
                      {s.name}
                    </button>
                  </td>
                  <td>{s.evolutionaryClass}</td>
                  <td>{formatCompactYears(s.onsetMid)}</td>
                  <td>
                    <span
                      className="badge badge-xs border-0 text-neutral-950"
                      style={{ backgroundColor: POLARITY_META[s.moravecPolarity].color }}
                    >
                      {POLARITY_META[s.moravecPolarity].shortLabel}
                    </span>
                  </td>
                  <td>{s.latencyMidMs !== null ? `${s.latencyMidMs} ms` : 'null'}</td>
                  <td>{s.effectiveBitsPerSec !== null ? s.effectiveBitsPerSec : 'null'}</td>
                  <td>
                    {s.pairedBwCount} · +{s.rctPosCount}/-{s.rctNegCount}
                  </td>
                  <td>
                    {s.sourceIds[0] && (
                      <a
                        href={sourceArchiveHref(s.sourceIds[0])}
                        className="text-accent hover:underline"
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

        {tab === 'bandwidth' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Obs ID</th>
                <th>Category</th>
                <th>Human</th>
                <th>AI</th>
                <th>Ratio</th>
                <th>Direction</th>
                <th>Tier</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredBw.slice(start, end).map((r) => {
                const dir = DIRECTION_LABELS[r.ratioDirection]
                return (
                  <tr key={r.obsId} className="border-base-content/10 hover:bg-base-100/40">
                    <td className="max-w-[210px] truncate text-base-content/90">{r.obsId}</td>
                    <td>{r.channelCategory}</td>
                    <td>
                      {r.humanValue} {r.humanUnit}
                    </td>
                    <td>{r.aiValue !== null ? `${r.aiValue}` : '—'}</td>
                    <td className="font-bold text-primary">
                      {r.siliconToHumanRatio !== null ? `${r.siliconToHumanRatio}×` : '—'}
                    </td>
                    <td>
                      <span className={`badge badge-xs ${dir?.badgeClass ?? 'badge-ghost'}`}>
                        {dir?.label ?? r.ratioDirection}
                      </span>
                    </td>
                    <td>{r.evidenceTier}</td>
                    <td>
                      <a
                        href={sourceArchiveHref(r.sourceId)}
                        className="text-accent hover:underline"
                        data-astro-prefetch
                      >
                        src
                      </a>
                    </td>
                  </tr>
                )
              })}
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
                <th>Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredFcst.slice(start, end).map((f) => (
                <tr key={f.forecastId} className="border-base-content/10 hover:bg-base-100/40">
                  <td className="max-w-[230px] truncate text-base-content/90">{f.forecastId}</td>
                  <td>{f.forecasterType}</td>
                  <td>{f.horizonBucket}</td>
                  <td>{f.resolutionDate}</td>
                  <td className="font-bold text-primary">{(f.probability * 100).toFixed(1)}%</td>
                  <td>{f.outcomeResolved !== null ? f.outcomeResolved : 'open'}</td>
                  <td>{f.brierScore !== null ? f.brierScore.toFixed(4) : 'null'}</td>
                  <td>
                    <a href={sourceArchiveHref(f.sourceId)} className="text-accent hover:underline" data-astro-prefetch>
                      src
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'ecological' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Study ID</th>
                <th>Pillar</th>
                <th>Design</th>
                <th>n</th>
                <th>Measured %</th>
                <th>Gap pp</th>
                <th>Date</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {filteredEco.slice(start, end).map((e) => (
                <tr key={e.studyId} className="border-base-content/10 hover:bg-base-100/40">
                  <td className="max-w-[230px] truncate text-base-content/90">{e.studyId}</td>
                  <td>{e.domainPillar}</td>
                  <td>{e.studyDesign}</td>
                  <td>{e.sampleSizeN ?? 'n/a'}</td>
                  <td>{e.measuredEffectPct !== null ? `${e.measuredEffectPct}%` : 'null'}</td>
                  <td>{e.perceptionRealityGapPp !== null ? `${e.perceptionRealityGapPp} pp` : '—'}</td>
                  <td>{e.publishedAt}</td>
                  <td>
                    <a href={sourceArchiveHref(e.sourceId)} className="text-accent hover:underline" data-astro-prefetch>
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
