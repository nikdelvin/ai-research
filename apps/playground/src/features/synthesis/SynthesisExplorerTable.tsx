import type { SynthesisFindingShardPayload, SynthesisPayload } from '@data/builders/synthesis'
import { withBase } from '@lib/base-path'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  blockerTrajectoryHref,
  buildBlockerCsvRows,
  buildFindingCsvRows,
  buildForecastDivergenceCsvRows,
  buildMechanismCsvRows,
  ringToLensHref,
  sourceArchiveHref,
  stepToLensHref,
  type UnpackedFinding,
  type UnpackedFindingDetail,
  unpackFindingDetailTuple
} from './synthesis-engine'
import { SYNTHESIS_TABLE_TABS, type SynthesisTableTab, writeUrlParam } from './url-state'

interface SynthesisExplorerTableProps {
  readonly data: SynthesisPayload
  readonly tab: SynthesisTableTab
  readonly findings: readonly UnpackedFinding[]
  readonly ringFilter: string
  readonly regimeFilter: string
  readonly expandedFindingId: string | null
  readonly onTabChange: (tab: SynthesisTableTab) => void
  readonly onExpandFinding: (findingId: string | null) => void
}

const PAGE_SIZE = 30
const SHARD_CONCURRENCY = 3

const TAB_LABELS: Readonly<Record<SynthesisTableTab, string>> = {
  findings: 'Findings',
  mechanisms: 'Mechanisms',
  blockers: 'Blockers',
  forecasts: 'Divergences'
}

export const SynthesisExplorerTable = ({
  data,
  tab,
  findings,
  ringFilter,
  regimeFilter,
  expandedFindingId,
  onTabChange,
  onExpandFinding
}: SynthesisExplorerTableProps) => {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [detailsById, setDetailsById] = useState<Readonly<Record<string, UnpackedFindingDetail>>>({})
  const [loadedShards, setLoadedShards] = useState<readonly number[]>([])
  const [loadingShards, setLoadingShards] = useState<readonly number[]>([])
  const [failedShards, setFailedShards] = useState<readonly number[]>([])

  const abortRef = useRef<AbortController | null>(null)
  const inFlightRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    const controller = new AbortController()
    abortRef.current = controller
    return () => {
      controller.abort()
    }
  }, [])

  const fetchShard = useCallback(
    async (shardIndex: number): Promise<void> => {
      const controller = abortRef.current
      if (!controller || controller.signal.aborted) return
      if (loadedShards.includes(shardIndex) || inFlightRef.current.has(shardIndex)) return
      const meta = data.shards.find((s) => s.shardIndex === shardIndex)
      if (!meta) return

      inFlightRef.current.add(shardIndex)
      setLoadingShards((prev) => [...prev, shardIndex])
      setFailedShards((prev) => prev.filter((id) => id !== shardIndex))

      try {
        const res = await fetch(withBase(meta.url), { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const payload = (await res.json()) as SynthesisFindingShardPayload
        if (!controller.signal.aborted) {
          const patch: Record<string, UnpackedFindingDetail> = {}
          for (const tuple of payload.items) {
            const unpacked = unpackFindingDetailTuple(tuple)
            patch[unpacked.findingId] = unpacked
          }
          setDetailsById((prev) => ({ ...prev, ...patch }))
          setLoadedShards((prev) => (prev.includes(shardIndex) ? prev : [...prev, shardIndex]))
        }
      } catch {
        if (!controller.signal.aborted) {
          setFailedShards((prev) => (prev.includes(shardIndex) ? prev : [...prev, shardIndex]))
        }
      } finally {
        inFlightRef.current.delete(shardIndex)
        if (!controller.signal.aborted) {
          setLoadingShards((prev) => prev.filter((id) => id !== shardIndex))
        }
      }
    },
    [data.shards, loadedShards]
  )

  const prefetchAllShards = useCallback(async (): Promise<void> => {
    const queue = data.shards.map((s) => s.shardIndex).filter((i) => !loadedShards.includes(i))
    if (queue.length === 0) return
    const worker = async (): Promise<void> => {
      while (queue.length > 0 && !abortRef.current?.signal.aborted) {
        const next = queue.shift()
        if (next === undefined) break
        await fetchShard(next)
      }
    }
    await Promise.all(Array.from({ length: Math.min(SHARD_CONCURRENCY, queue.length) }, () => worker()))
  }, [data.shards, fetchShard, loadedShards])

  useEffect(() => {
    if (!expandedFindingId) return
    const target = findings.find((f) => f.findingId === expandedFindingId)
    if (target) void fetchShard(target.shardIdx)
  }, [expandedFindingId, findings, fetchShard])

  const q = query.trim().toLowerCase()

  const filteredFindings = useMemo(
    () =>
      findings.filter((f) => {
        if (q.length === 0) return true
        return `${f.findingId} ${f.title} ${f.stepId} ${f.kind} ${f.headlineClaim}`.toLowerCase().includes(q)
      }),
    [findings, q]
  )

  const filteredMechs = useMemo(
    () =>
      data.mechanisms.filter((m) => {
        if (ringFilter !== 'all' && !m.sourceRings.includes(ringFilter) && !m.targetRings.includes(ringFilter)) {
          return false
        }
        if (
          regimeFilter !== 'all' &&
          !m.favorsRegimeIds.includes(regimeFilter) &&
          !m.opposesRegimeIds.includes(regimeFilter)
        ) {
          return false
        }
        if (q.length === 0) return true
        return `${m.id} ${m.name} ${m.summary}`.toLowerCase().includes(q)
      }),
    [data.mechanisms, ringFilter, regimeFilter, q]
  )

  const filteredBlockers = useMemo(
    () =>
      data.blockers.filter((b) => {
        if (ringFilter !== 'all' && b.ring !== ringFilter) return false
        if (q.length === 0) return true
        return `${b.id} ${b.name} ${b.ring} ${b.indicatorLead}`.toLowerCase().includes(q)
      }),
    [data.blockers, ringFilter, q]
  )

  const filteredForecasts = useMemo(
    () =>
      data.analysis.forecastSummary.pairedDivergences.filter((d) => {
        if (q.length === 0) return true
        return `${d.clusterId} ${d.domain ?? ''} ${d.preregId} ${d.baselineId}`.toLowerCase().includes(q)
      }),
    [data.analysis.forecastSummary.pairedDivergences, q]
  )

  const activeTotal =
    tab === 'findings'
      ? filteredFindings.length
      : tab === 'mechanisms'
        ? filteredMechs.length
        : tab === 'blockers'
          ? filteredBlockers.length
          : filteredForecasts.length

  const totalPages = Math.max(1, Math.ceil(activeTotal / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const sliceStart = (safePage - 1) * PAGE_SIZE
  const sliceEnd = sliceStart + PAGE_SIZE

  const handleExportCsv = (): void => {
    const csv =
      tab === 'findings'
        ? rowsToCsv(buildFindingCsvRows(filteredFindings))
        : tab === 'mechanisms'
          ? rowsToCsv(buildMechanismCsvRows(filteredMechs))
          : tab === 'blockers'
            ? rowsToCsv(buildBlockerCsvRows(filteredBlockers))
            : rowsToCsv(buildForecastDivergenceCsvRows(filteredForecasts))
    triggerTextDownload(`synthesis-${tab}.csv`, csv, 'text/csv;charset=utf-8')
  }

  return (
    <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Explorer tabs" className="flex flex-wrap gap-1">
          {SYNTHESIS_TABLE_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                onTabChange(t)
                writeUrlParam('tab', t, 'findings')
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
            placeholder={`Search ${tab}...`}
            className="input input-bordered input-xs font-mono-tabular w-44"
            aria-label={`Search synthesis ${tab}`}
          />
          {tab === 'findings' && loadedShards.length < data.shards.length && (
            <button
              type="button"
              onClick={() => void prefetchAllShards()}
              className="btn btn-outline btn-xs font-mono-tabular text-[10px]"
            >
              Load All Shards ({loadedShards.length}/{data.shards.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
          >
            CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto min-h-[280px]">
        {tab === 'findings' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/55 uppercase">
                <th>Step</th>
                <th>Title</th>
                <th>Kind</th>
                <th>Tier</th>
                <th>Rings</th>
                <th>SHA</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredFindings.slice(sliceStart, sliceEnd).map((f) => {
                const isOpen = expandedFindingId === f.findingId
                const detail = detailsById[f.findingId]
                const isLoading = loadingShards.includes(f.shardIdx)
                const isFailed = failedShards.includes(f.shardIdx)
                return (
                  <tr key={f.findingId} className="border-base-content/10 align-top">
                    <td className="font-mono-tabular whitespace-nowrap">
                      <a href={stepToLensHref(f.stepId)} data-astro-prefetch className="text-primary hover:underline">
                        {f.stepId}
                      </a>
                    </td>
                    <td className="max-w-md text-xs text-base-content/90">
                      <div className="font-medium">{f.title}</div>
                      {isOpen && (
                        <div className="mt-2 flex flex-col gap-2 border-t border-base-content/10 pt-2 text-[11px]">
                          <p className="text-base-content/85">
                            <strong className="text-primary">Claim:</strong> {f.headlineClaim}
                          </p>
                          {isLoading && <p className="font-mono-tabular text-info">Loading shard #{f.shardIdx}…</p>}
                          {isFailed && (
                            <div className="flex items-center gap-2 font-mono-tabular text-error">
                              <span>Failed to fetch shard #{f.shardIdx}</span>
                              <button
                                type="button"
                                className="btn btn-xs btn-error btn-outline"
                                onClick={() => void fetchShard(f.shardIdx)}
                              >
                                Retry
                              </button>
                            </div>
                          )}
                          {detail && (
                            <>
                              <p className="text-base-content/80">
                                <strong className="text-secondary">Quant:</strong> {detail.quantitativeEffectSummary}
                              </p>
                              {detail.baselineOrPriorRefuted && (
                                <p className="text-base-content/80">
                                  <strong className="text-accent">Refuted Prior:</strong>{' '}
                                  {detail.baselineOrPriorRefuted}
                                </p>
                              )}
                              <p className="text-base-content/80">
                                <strong className="text-warning">Counter-Evidence:</strong>{' '}
                                {detail.counterEvidenceAndLimits}
                              </p>
                              <p className="text-base-content/80">
                                <strong className="text-error">Falsification:</strong> {detail.falsificationTrigger}
                              </p>
                              <div className="flex flex-wrap gap-1 pt-1">
                                {detail.sourceIds.map((srcId) => (
                                  <a
                                    key={srcId}
                                    href={sourceArchiveHref(srcId)}
                                    data-astro-prefetch
                                    className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-[9px] hover:border-primary"
                                  >
                                    {srcId}
                                  </a>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="font-mono-tabular text-[10px]">{f.kind.replace(/_/g, ' ')}</td>
                    <td className="font-mono-tabular">{f.tier}</td>
                    <td className="font-mono-tabular">
                      <div className="flex flex-wrap gap-0.5">
                        {f.rings.slice(0, 3).map((r) => (
                          <a
                            key={r}
                            href={ringToLensHref(r)}
                            data-astro-prefetch
                            className="badge badge-xs badge-outline text-[9px] hover:border-primary"
                          >
                            {r}
                          </a>
                        ))}
                      </div>
                    </td>
                    <td className="font-mono-tabular whitespace-nowrap text-[10px]">
                      {f.shaCount}/{f.srcCount}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onExpandFinding(isOpen ? null : f.findingId)}
                        className="btn btn-ghost btn-xs font-mono-tabular text-[10px]"
                      >
                        {isOpen ? 'Close' : 'Expand'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {tab === 'mechanisms' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Mechanism</th>
                <th>Polarity</th>
                <th>Status</th>
                <th>Rings</th>
                <th>Weight</th>
                <th>Findings</th>
                <th>SHA</th>
              </tr>
            </thead>
            <tbody>
              {filteredMechs.slice(sliceStart, sliceEnd).map((m) => (
                <tr key={m.id} className="border-base-content/10">
                  <td className="font-sans text-xs text-base-content/90">{m.name}</td>
                  <td>{m.polarity.replace(/_/g, ' ')}</td>
                  <td>{m.status === 'empirically_observed' ? 'observed' : 'partial'}</td>
                  <td>
                    {m.sourceRings.join(',')} → {m.targetRings.join(',')}
                  </td>
                  <td>{m.weight.toFixed(3)}</td>
                  <td>{m.linkedFindingCount}</td>
                  <td>
                    {m.shaCount}/{m.srcCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'blockers' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Blocker</th>
                <th>Ring</th>
                <th>Sev</th>
                <th>Mechs</th>
                <th>Findings</th>
                <th>Forecasts</th>
                <th>Lead Indicator</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlockers.slice(sliceStart, sliceEnd).map((b) => (
                <tr key={b.id} className="border-base-content/10">
                  <td>
                    <a href={blockerTrajectoryHref(b.id)} data-astro-prefetch className="text-primary hover:underline">
                      {b.id.replace('blk/', '')}
                    </a>
                  </td>
                  <td>{b.ring}</td>
                  <td>{b.severity}/5</td>
                  <td>{b.mechanismCount}</td>
                  <td>{b.findingCount}</td>
                  <td>{b.forecastCount}</td>
                  <td className="font-sans text-[11px] text-base-content/75 max-w-xs">{b.indicatorLead}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'forecasts' && (
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] text-base-content/55 uppercase">
                <th>Cluster</th>
                <th>Domain</th>
                <th>Horizon</th>
                <th>Prereg P</th>
                <th>Base P</th>
                <th>Δ</th>
                <th>Resolved</th>
              </tr>
            </thead>
            <tbody>
              {filteredForecasts.slice(sliceStart, sliceEnd).map((d) => (
                <tr key={`${d.preregId}-${d.baselineId}`} className="border-base-content/10">
                  <td className="text-primary">{d.clusterId}</td>
                  <td>{d.domain ?? '—'}</td>
                  <td>{d.horizon ?? '—'}</td>
                  <td>{(d.preregProb * 100).toFixed(1)}%</td>
                  <td>{(d.baselineProb * 100).toFixed(1)}%</td>
                  <td className={d.delta >= 0 ? 'text-success' : 'text-error'}>
                    {d.delta >= 0 ? '+' : ''}
                    {(d.delta * 100).toFixed(1)} pp
                  </td>
                  <td>{d.resolved ? 'yes' : 'no'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between font-mono-tabular text-[11px] text-base-content/60">
        <span>
          Showing {activeTotal === 0 ? 0 : sliceStart + 1}–{Math.min(sliceEnd, activeTotal)} of {activeTotal}
        </span>
        <div className="join">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn btn-xs join-item btn-ghost border border-base-content/15"
          >
            Prev
          </button>
          <span className="btn btn-xs join-item btn-disabled">
            {safePage}/{totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn btn-xs join-item btn-ghost border border-base-content/15"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
