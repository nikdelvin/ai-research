import type { TimelinePayload, TimelineShardPayload } from '@data/builders/timeline'
import { withBase } from '@lib/base-path'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildEntityBadges,
  buildMilestoneCsvRows,
  buildPolicyCsvRows,
  buildProviderCsvRows,
  buildSourceCsvRows,
  filterMilestones,
  filterPolicyEvents,
  filterProviders,
  filterSources,
  humanizeToken,
  sortSources,
  type UnpackedSource,
  unpackSourceTuple
} from './timeline-engine'
import {
  ENTITY_FILTERS,
  READER_TABS,
  readFreeTextParam,
  readUrlParam,
  SHA_FILTERS,
  SORT_MODES,
  type TimelineEntityFilter,
  type TimelineReaderTab,
  type TimelineShaFilter,
  type TimelineSortMode,
  writeUrlParam
} from './url-state'

interface UnifiedTimelineReaderProps {
  readonly data: TimelinePayload
}

const PAGE_SIZE = 50
const SHARD_CONCURRENCY = 3

const safeExternalUrl = (url: string | null): string | null => {
  if (!url) return null
  if (url.startsWith('https://') || url.startsWith('http://')) return url
  return null
}

const SpineBadge = ({ date, last }: { readonly date: string; readonly last: boolean }) => (
  <div className={`flex shrink-0 flex-col items-center ${last ? 'sm:h-7' : 'sm:self-stretch'}`}>
    <div className="relative flex h-7 min-w-28 items-center justify-center border border-base-content/10 bg-base-200/80 px-2.5">
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-2.5 w-2.5" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-2.5 w-2.5" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5" aria-hidden="true" />
      <span className="font-mono-tabular text-[11px] font-semibold text-primary">{date || 'n.d.'}</span>
    </div>
    {!last && <div className="time-line hidden min-h-4 w-px flex-1 sm:block" aria-hidden="true" />}
  </div>
)

export const UnifiedTimelineReader = ({ data }: UnifiedTimelineReaderProps) => {
  const [tab, setTab] = useState<TimelineReaderTab>('milestones')
  const [query, setQuery] = useState('')
  const [kindFilter, setKindFilter] = useState('all')
  const [ringFilter, setRingFilter] = useState('all')
  const [entityFilter, setEntityFilter] = useState<TimelineEntityFilter>('all')
  const [shaFilter, setShaFilter] = useState<TimelineShaFilter>('all')
  const [epochFilter, setEpochFilter] = useState('all')
  const [policyCategory, setPolicyCategory] = useState('all')
  const [authFilter, setAuthFilter] = useState('all')
  const [sortMode, setSortMode] = useState<TimelineSortMode>('date_desc')
  const [yearFilter, setYearFilter] = useState('')
  const [page, setPage] = useState(1)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const [loadedShards, setLoadedShards] = useState<Readonly<Record<number, readonly UnpackedSource[]>>>({})
  const [failedShards, setFailedShards] = useState<readonly number[]>([])
  const [isLoadingShards, setIsLoadingShards] = useState(false)
  const [loadAllRequested, setLoadAllRequested] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const inFlightRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    const controller = new AbortController()
    abortRef.current = controller
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setTab(readUrlParam(params, 'tab', READER_TABS, 'milestones'))
      setQuery(readFreeTextParam(params, 'q', ''))
      setKindFilter(readFreeTextParam(params, 'kind', 'all'))
      setRingFilter(readFreeTextParam(params, 'ring', 'all'))
      setEntityFilter(readUrlParam(params, 'entity', ENTITY_FILTERS, 'all'))
      setShaFilter(readUrlParam(params, 'sha', SHA_FILTERS, 'all'))
      setEpochFilter(readFreeTextParam(params, 'epoch', 'all'))
      setSortMode(readUrlParam(params, 'sort', SORT_MODES, 'date_desc'))
      setYearFilter(readFreeTextParam(params, 'year', ''))
      setPage(1)
    }

    const onYearSelected = (event: Event): void => {
      const detail = (event as CustomEvent<{ year?: string }>).detail
      if (detail && typeof detail.year === 'string') {
        setYearFilter(detail.year)
        setPage(1)
      }
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener('timeline:select-year', onYearSelected)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener('timeline:select-year', onYearSelected)
      controller.abort()
    }
  }, [])

  const fetchShards = useCallback(
    async (indices: readonly number[]) => {
      const controller = abortRef.current
      if (!controller || controller.signal.aborted) return
      const pending = indices.filter((i) => loadedShards[i] === undefined && !inFlightRef.current.has(i))
      if (pending.length === 0) return

      setIsLoadingShards(true)
      setFailedShards((prev) => prev.filter((id) => !pending.includes(id)))

      const queue = [...pending]
      for (const idx of pending) inFlightRef.current.add(idx)

      const worker = async (): Promise<void> => {
        while (queue.length > 0 && !controller.signal.aborted) {
          const shardIndex = queue.shift()
          if (shardIndex === undefined) break
          const shardMeta = data.shards.find((s) => s.shardIndex === shardIndex)
          if (!shardMeta) {
            inFlightRef.current.delete(shardIndex)
            continue
          }
          try {
            const res = await fetch(withBase(shardMeta.url), { signal: controller.signal })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            const payload = (await res.json()) as TimelineShardPayload
            const unpacked = payload.items.map((tuple) => unpackSourceTuple(tuple, data.dicts))
            if (!controller.signal.aborted) {
              setLoadedShards((prev) => ({ ...prev, [shardIndex]: unpacked }))
            }
          } catch {
            if (!controller.signal.aborted) {
              setFailedShards((prev) => (prev.includes(shardIndex) ? prev : [...prev, shardIndex]))
            }
          } finally {
            inFlightRef.current.delete(shardIndex)
          }
        }
      }

      try {
        const workers = Array.from({ length: Math.min(SHARD_CONCURRENCY, pending.length) }, () => worker())
        await Promise.all(workers)
      } finally {
        if (!controller.signal.aborted && inFlightRef.current.size === 0) {
          setIsLoadingShards(false)
        }
      }
    },
    [data.dicts, data.shards, loadedShards]
  )

  const needsAllShards =
    loadAllRequested ||
    query.trim().length > 0 ||
    kindFilter !== 'all' ||
    ringFilter !== 'all' ||
    entityFilter !== 'all' ||
    shaFilter !== 'all' ||
    yearFilter.length > 0 ||
    sortMode !== 'date_desc'

  useEffect(() => {
    if (tab !== 'sources') return
    const targetIndices = needsAllShards
      ? data.shards.map((s) => s.shardIndex)
      : data.shards[0]
        ? [data.shards[0].shardIndex]
        : []
    const missing = targetIndices.filter(
      (i) => loadedShards[i] === undefined && !inFlightRef.current.has(i) && !failedShards.includes(i)
    )
    if (missing.length > 0) {
      void fetchShards(missing)
    }
  }, [data.shards, failedShards, fetchShards, loadedShards, needsAllShards, tab])

  const allLoadedSources = useMemo<UnpackedSource[]>(() => {
    const out: UnpackedSource[] = []
    for (const shardMeta of data.shards) {
      const rows = loadedShards[shardMeta.shardIndex]
      if (rows) out.push(...rows)
    }
    return out
  }, [data.shards, loadedShards])

  const loadedShardCount = useMemo(
    () => data.shards.filter((s) => loadedShards[s.shardIndex] !== undefined).length,
    [data.shards, loadedShards]
  )

  const filteredSources = useMemo(
    () =>
      sortSources(
        filterSources(allLoadedSources, {
          q: query,
          kind: kindFilter,
          ring: ringFilter,
          entity: entityFilter,
          sha: shaFilter,
          year: yearFilter
        }),
        sortMode
      ),
    [allLoadedSources, entityFilter, kindFilter, query, ringFilter, shaFilter, sortMode, yearFilter]
  )

  const filteredMilestones = useMemo(
    () =>
      filterMilestones(data.milestones, {
        q: query,
        epoch: epochFilter,
        category: 'all',
        year: yearFilter
      }),
    [data.milestones, epochFilter, query, yearFilter]
  )

  const policyCategories = useMemo(
    () => [...new Set(data.policyEvents.map((e) => e[3]))].sort((a, b) => a.localeCompare(b)),
    [data.policyEvents]
  )

  const filteredPolicy = useMemo(
    () =>
      filterPolicyEvents(data.policyEvents, {
        q: query,
        category: policyCategory,
        year: yearFilter
      }),
    [data.policyEvents, policyCategory, query, yearFilter]
  )

  const providerRings = useMemo(
    () => [...new Set(data.providers.map((p) => p.ring))].sort((a, b) => a.localeCompare(b)),
    [data.providers]
  )

  const authModes = useMemo(
    () => [...new Set(data.providers.map((p) => p.authMode))].sort((a, b) => a.localeCompare(b)),
    [data.providers]
  )

  const filteredProviders = useMemo(
    () =>
      filterProviders(data.providers, {
        q: query,
        ring: ringFilter,
        authMode: authFilter
      }),
    [authFilter, data.providers, query, ringFilter]
  )

  const totalItems =
    tab === 'sources'
      ? filteredSources.length
      : tab === 'milestones'
        ? filteredMilestones.length
        : tab === 'policy'
          ? filteredPolicy.length
          : filteredProviders.length

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const sliceStart = (safePage - 1) * PAGE_SIZE
  const sliceEnd = sliceStart + PAGE_SIZE

  const handleResetFilters = (): void => {
    setQuery('')
    setKindFilter('all')
    setRingFilter('all')
    setEntityFilter('all')
    setShaFilter('all')
    setEpochFilter('all')
    setPolicyCategory('all')
    setAuthFilter('all')
    setSortMode('date_desc')
    setYearFilter('')
    setPage(1)
    writeUrlParam('q', '', '')
    writeUrlParam('kind', 'all', 'all')
    writeUrlParam('ring', 'all', 'all')
    writeUrlParam('entity', 'all', 'all')
    writeUrlParam('sha', 'all', 'all')
    writeUrlParam('epoch', 'all', 'all')
    writeUrlParam('sort', 'date_desc', 'date_desc')
    writeUrlParam('year', '', '')
    window.dispatchEvent(new CustomEvent('timeline:select-year', { detail: { year: '' } }))
  }

  const handleExportCsv = (): void => {
    const rows =
      tab === 'sources'
        ? buildSourceCsvRows(filteredSources)
        : tab === 'milestones'
          ? buildMilestoneCsvRows(filteredMilestones)
          : tab === 'policy'
            ? buildPolicyCsvRows(filteredPolicy)
            : buildProviderCsvRows(filteredProviders)
    if (rows.length === 0) return
    triggerTextDownload(`timeline-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  return (
    <section
      className="relative flex flex-col gap-4 border border-base-content/10 bg-base-200/70 p-4"
      aria-label="Unified Timeline and Source Archive Reader"
    >
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {(
            [
              ['milestones', `Milestones (${data.meta.milestoneCount})`],
              ['sources', `Sources (${data.meta.totalSources.toLocaleString('en-US')})`],
              ['policy', `Legal & Policy (${data.meta.policyEventCount})`],
              ['providers', `Providers (${data.meta.providerCount})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${tab === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setTab(key)
                setPage(1)
                setExpandedId(null)
                writeUrlParam('tab', key, 'milestones')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'sources' && (
            <>
              <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/70">
                Loaded {allLoadedSources.length.toLocaleString('en-US')} /{' '}
                {data.meta.totalSources.toLocaleString('en-US')} (shards {loadedShardCount}/{data.shards.length})
              </span>
              {loadedShardCount < data.shards.length && (
                <button
                  type="button"
                  className="btn btn-outline btn-xs font-mono-tabular border-primary/40 text-primary"
                  disabled={isLoadingShards}
                  onClick={() => {
                    setLoadAllRequested(true)
                    void fetchShards(data.shards.map((s) => s.shardIndex))
                  }}
                >
                  {isLoadingShards ? 'Loading…' : `Load all ${data.meta.totalSources.toLocaleString('en-US')}`}
                </button>
              )}
              {failedShards.length > 0 && (
                <button
                  type="button"
                  className="btn btn-error btn-outline btn-xs font-mono-tabular"
                  onClick={() => void fetchShards(failedShards)}
                >
                  Retry failed ({failedShards.length})
                </button>
              )}
            </>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 uppercase"
            disabled={totalItems === 0}
            onClick={handleExportCsv}
          >
            CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-y border-base-content/10 py-3">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const val = e.target.value
            setQuery(val)
            setPage(1)
            writeUrlParam('q', val, '')
          }}
          placeholder={
            tab === 'sources'
              ? 'Search title, source_id, author, domain, license, model/figure/blocker…'
              : `Filter ${tab}…`
          }
          className="input input-xs font-mono-tabular w-full max-w-sm border-base-content/15 bg-base-100/80"
          aria-label="Search unified timeline"
        />

        {tab === 'sources' && (
          <>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={kindFilter}
              aria-label="Filter by source kind"
              onChange={(e) => {
                setKindFilter(e.target.value)
                setPage(1)
                writeUrlParam('kind', e.target.value, 'all')
              }}
            >
              <option value="all">All kinds (12)</option>
              {data.kindCounts.map((k) => (
                <option key={k.kind} value={k.kind}>
                  {humanizeToken(k.kind)} ({k.count})
                </option>
              ))}
            </select>

            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={ringFilter}
              aria-label="Filter by ring"
              onChange={(e) => {
                setRingFilter(e.target.value)
                setPage(1)
                writeUrlParam('ring', e.target.value, 'all')
              }}
            >
              <option value="all">All rings (12)</option>
              {data.ringCounts.map((r) => (
                <option key={r.ring} value={r.ring}>
                  Ring {r.ring} ({r.count})
                </option>
              ))}
            </select>

            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={entityFilter}
              aria-label="Filter by linked entity"
              onChange={(e) => {
                const next = e.target.value as TimelineEntityFilter
                setEntityFilter(next)
                setPage(1)
                writeUrlParam('entity', next, 'all')
              }}
            >
              <option value="all">All entities</option>
              <option value="model">Models ({data.meta.modelLinkedCount})</option>
              <option value="field">Fields ({data.meta.fieldLinkedCount})</option>
              <option value="figure">Figures ({data.meta.figureLinkedCount})</option>
              <option value="blocker">Blockers ({data.meta.blockerLinkedCount})</option>
              <option value="milestone">Milestones ({data.meta.milestoneDistinctSources})</option>
              <option value="finding">Findings ({data.meta.findingLinkedCount})</option>
            </select>

            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={shaFilter}
              aria-label="Filter by verification status"
              onChange={(e) => {
                const next = e.target.value as TimelineShaFilter
                setShaFilter(next)
                setPage(1)
                writeUrlParam('sha', next, 'all')
              }}
            >
              <option value="all">All verification</option>
              <option value="verified">SHA-256 verified ({data.meta.shaVerifiedCount})</option>
              <option value="null">Honest null SHA ({data.meta.shaNullCount})</option>
              <option value="wayback">Wayback archived ({data.meta.waybackCount})</option>
              <option value="open_card">Open cards ({data.meta.openCardCount})</option>
            </select>

            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={sortMode}
              aria-label="Sort sources"
              onChange={(e) => {
                const next = e.target.value as TimelineSortMode
                setSortMode(next)
                setPage(1)
                writeUrlParam('sort', next, 'date_desc')
              }}
            >
              <option value="date_desc">Date ↓</option>
              <option value="date_asc">Date ↑</option>
              <option value="citations_desc">Citations ↓</option>
              <option value="refs_desc">Table refs ↓</option>
            </select>
          </>
        )}

        {tab === 'milestones' && (
          <select
            className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
            value={epochFilter}
            aria-label="Filter milestones by epoch"
            onChange={(e) => {
              setEpochFilter(e.target.value)
              setPage(1)
              writeUrlParam('epoch', e.target.value, 'all')
            }}
          >
            <option value="all">All epochs (5)</option>
            {data.eras.map((era) => (
              <option key={era.id} value={era.id}>
                {era.shortLabel} · {era.name}
              </option>
            ))}
          </select>
        )}

        {tab === 'policy' && (
          <select
            className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
            value={policyCategory}
            aria-label="Filter legal and policy events by category"
            onChange={(e) => {
              setPolicyCategory(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All categories ({policyCategories.length})</option>
            {policyCategories.map((cat) => (
              <option key={cat} value={cat}>
                {humanizeToken(cat)}
              </option>
            ))}
          </select>
        )}

        {tab === 'providers' && (
          <>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={ringFilter}
              aria-label="Filter providers by ring"
              onChange={(e) => {
                setRingFilter(e.target.value)
                setPage(1)
                writeUrlParam('ring', e.target.value, 'all')
              }}
            >
              <option value="all">All rings</option>
              {providerRings.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={authFilter}
              aria-label="Filter providers by auth mode"
              onChange={(e) => {
                setAuthFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="all">All auth modes</option>
              {authModes.map((mode) => (
                <option key={mode} value={mode}>
                  {humanizeToken(mode)}
                </option>
              ))}
            </select>
          </>
        )}

        {yearFilter && (
          <button
            type="button"
            className="badge badge-warning badge-outline badge-xs font-mono-tabular cursor-pointer"
            onClick={() => {
              setYearFilter('')
              setPage(1)
              writeUrlParam('year', '', '')
              window.dispatchEvent(new CustomEvent('timeline:select-year', { detail: { year: '' } }))
            }}
          >
            year: {yearFilter} ×
          </button>
        )}

        <button type="button" className="btn btn-ghost btn-xs font-mono-tabular ml-auto" onClick={handleResetFilters}>
          Reset
        </button>
      </div>

      <div className="font-mono-tabular flex flex-wrap items-center justify-between gap-2 text-[11px] text-base-content/60">
        <span>
          Showing {totalItems === 0 ? 0 : sliceStart + 1}–{Math.min(sliceEnd, totalItems)} of{' '}
          {totalItems.toLocaleString('en-US')} matching {tab}
          {tab === 'sources' && loadedShardCount < data.shards.length && ' (load all shards for full archive)'}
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
            {safePage} / {totalPages}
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

      {tab === 'milestones' && (
        <div className="flex flex-col">
          {filteredMilestones.slice(sliceStart, sliceEnd).map((m, idx, arr) => (
            <div key={m[0]} className="flex w-full flex-col gap-2 sm:flex-row sm:items-start">
              <SpineBadge date={m[1]} last={idx === arr.length - 1} />
              <div className="min-w-0 flex-1 pb-4 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
                    {m[2]}
                  </span>
                  <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/65">
                    {humanizeToken(m[3])}
                  </span>
                  <span className="font-display font-semibold text-base-content">{m[4]}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-base-content/75">{m[5]}</p>
                <div className="font-mono-tabular mt-1 flex flex-wrap items-center gap-3 text-[10px] text-base-content/55">
                  <span>{m[0]}</span>
                  <button
                    type="button"
                    className="link link-hover text-accent"
                    onClick={() => {
                      setTab('sources')
                      setQuery(m[6])
                      setPage(1)
                      setLoadAllRequested(true)
                      writeUrlParam('tab', 'sources', 'milestones')
                      writeUrlParam('q', m[6], '')
                    }}
                  >
                    source: {m[6]}
                  </button>
                  <span>{m[7]} linked entities</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'policy' && (
        <div className="flex flex-col">
          {filteredPolicy.slice(sliceStart, sliceEnd).map((e, idx, arr) => (
            <div key={e[0]} className="flex w-full flex-col gap-2 sm:flex-row sm:items-start">
              <SpineBadge date={e[1]} last={idx === arr.length - 1} />
              <div className="min-w-0 flex-1 pb-4 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
                    {e[2]}
                  </span>
                  <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/65">
                    {humanizeToken(e[3])}
                  </span>
                  <span className="badge badge-outline badge-xs font-mono-tabular border-info/35 text-info">
                    {humanizeToken(e[4])}
                  </span>
                  {e[5] && (
                    <span className="font-mono-tabular text-[11px] font-medium text-base-content/85">{e[5]}</span>
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-base-content/75">{e[6]}</p>
                <div className="font-mono-tabular mt-1 flex flex-wrap items-center gap-3 text-[10px] text-base-content/55">
                  <span>{e[0]}</span>
                  <button
                    type="button"
                    className="link link-hover text-accent"
                    onClick={() => {
                      setTab('sources')
                      setQuery(e[7])
                      setPage(1)
                      setLoadAllRequested(true)
                      writeUrlParam('tab', 'sources', 'milestones')
                      writeUrlParam('q', e[7], '')
                    }}
                  >
                    source: {e[7]}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sources' && (
        <div className="flex flex-col">
          {filteredSources.length === 0 && (
            <div className="font-mono-tabular py-8 text-center text-xs text-base-content/55">
              {isLoadingShards
                ? 'Loading static source archive shards…'
                : 'No matching sources in loaded shards. Try clearing filters or loading all shards.'}
            </div>
          )}
          {filteredSources.slice(sliceStart, sliceEnd).map((src, idx, arr) => {
            const isExpanded = expandedId === src.sourceId
            const badges = buildEntityBadges(src)
            const canonical = safeExternalUrl(src.canonicalUrl)
            const wayback = safeExternalUrl(src.waybackUrl)
            return (
              <div key={src.sourceId} className="flex w-full flex-col gap-2 sm:flex-row sm:items-start">
                <SpineBadge date={src.publishedAt} last={idx === arr.length - 1} />
                <div className="min-w-0 flex-1 pb-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
                      {humanizeToken(src.kind)}
                    </span>
                    <span
                      className={`badge badge-outline badge-xs font-mono-tabular ${src.decoded.hasSha ? 'border-success/40 text-success' : 'border-error/40 text-error'}`}
                    >
                      {src.decoded.hasSha ? `SHA ${src.sha12}` : 'SHA null'}
                    </span>
                    {src.decoded.isOpenCard && (
                      <span className="badge badge-outline badge-xs font-mono-tabular border-accent/50 text-accent">
                        open-card
                      </span>
                    )}
                    {src.decoded.hasWayback && (
                      <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
                        WB
                      </span>
                    )}
                    {src.citationCount !== null && (
                      <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20 text-base-content/75">
                        {src.citationCount.toLocaleString('en-US')} cites
                      </span>
                    )}
                    <span className="font-mono-tabular text-[10px] text-base-content/50">
                      {src.refCount} refs · {src.domain}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="font-display mt-1 text-left font-semibold text-base-content hover:text-primary"
                    onClick={() => setExpandedId(isExpanded ? null : src.sourceId)}
                  >
                    {src.title}
                  </button>

                  <div className="font-mono-tabular mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-base-content/55">
                    <span>{src.sourceId}</span>
                    {src.authors && <span>· {src.authors}</span>}
                    {src.rings.length > 0 && <span>· rings: {src.ringsCsv}</span>}
                  </div>

                  {isExpanded && (
                    <div className="mt-2 rounded-box border border-base-content/10 bg-base-100/70 p-3 text-[11px]">
                      <div className="font-mono-tabular grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <div>
                          <span className="text-base-content/50">License: </span>
                          <span className="text-base-content/85">{src.license}</span>
                        </div>
                        <div>
                          <span className="text-base-content/50">Storage: </span>
                          <span className="text-base-content/85">
                            {src.decoded.isOpenCard ? 'Verbatim OSI Open-Card' : 'Metadata Digest Only'}
                          </span>
                        </div>
                        <div>
                          <span className="text-base-content/50">SHA-256 (12): </span>
                          <span className={src.decoded.hasSha ? 'text-success' : 'text-error'}>
                            {src.sha12 ?? 'null (honest WAF/403 host)'}
                          </span>
                        </div>
                        <div>
                          <span className="text-base-content/50">Cross-table refs: </span>
                          <span className="text-base-content/85">{src.refCount} across 48 tables</span>
                        </div>
                      </div>

                      {badges.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {badges.map((b) => (
                            <span
                              key={b.kind}
                              title={b.detail ?? b.ids.join(', ')}
                              className="badge badge-outline badge-xs font-mono-tabular border-secondary/40 text-secondary"
                            >
                              {b.label}
                              {b.ids.length > 0 ? `: ${b.ids.join(', ')}` : ''}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="font-mono-tabular mt-2 flex flex-wrap items-center gap-3 text-[11px]">
                        {canonical && (
                          <a href={canonical} target="_blank" rel="noopener noreferrer" className="link link-primary">
                            Canonical URL ↗
                          </a>
                        )}
                        {wayback && (
                          <a href={wayback} target="_blank" rel="noopener noreferrer" className="link link-warning">
                            Wayback Snapshot ↗
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'providers' && (
        <div className="overflow-x-auto">
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Provider</th>
                <th>Ring</th>
                <th>Tier</th>
                <th>Auth</th>
                <th>Format</th>
                <th>License</th>
                <th>Cadence</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredProviders.slice(sliceStart, sliceEnd).map((p) => {
                const href = safeExternalUrl(p.url)
                return (
                  <tr key={p.id} className="border-base-content/10">
                    <td>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link link-hover text-primary"
                        >
                          {p.name}
                        </a>
                      ) : (
                        <span className="text-base-content">{p.name}</span>
                      )}
                      <div className="text-[10px] text-base-content/45">{p.id}</div>
                    </td>
                    <td>{p.ring}</td>
                    <td>{p.tier}</td>
                    <td>
                      <span
                        className={`badge badge-outline badge-xs ${p.authMode === 'none' ? 'border-success/40 text-success' : 'border-warning/40 text-warning'}`}
                      >
                        {humanizeToken(p.authMode)}
                      </span>
                    </td>
                    <td>{p.format}</td>
                    <td className="max-w-36 truncate">{p.licenseSpdx}</td>
                    <td>{humanizeToken(p.refreshCadence)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
