import type { CorporaPayload } from '@data/builders/corpora'
import { rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  buildCoreCountryCsvRows,
  buildCoreTopCsvRows,
  buildFieldCsvRows,
  buildLitigationCsvRows,
  buildScolaryCsvRows,
  buildUsageCsvRows,
  filterCoreCountries,
  filterCoreTop,
  filterFields,
  filterLitigation,
  filterScolary,
  filterUsage,
  formatCompactCount,
  formatCompactTokens,
  humanizeToken,
  safeExternalUrl,
  sourceArchiveHref,
  unpackCoreCountries,
  unpackCoreTop,
  unpackFields,
  unpackLitigation,
  unpackScolary,
  unpackUsage
} from './corpora-engine'
import {
  CORE_MODES,
  type CorporaCoreMode,
  type CorporaExplorerTab,
  type CorporaSortDir,
  type CorporaUsageTierFilter,
  EXPLORER_TABS,
  readFreeTextParam,
  readUrlParam,
  SORT_DIRS,
  USAGE_TIERS,
  writeUrlParam
} from './url-state'

interface CorporaExplorerTabsProps {
  readonly data: CorporaPayload
}

const PAGE_SIZE = 30

const formatDealCell = (usdM: number | null, horizon: string): string => {
  if (usdM === null) return '—'
  if (horizon === 'settled') return `$${usdM.toLocaleString('en-US')}M settled`
  if (horizon === 'annualized') return `$${usdM.toLocaleString('en-US')}M/yr`
  if (horizon === 'multi_year') return `$${usdM.toLocaleString('en-US')}M multi-yr`
  return `$${usdM.toLocaleString('en-US')}M`
}

export const CorporaExplorerTabs = ({ data }: CorporaExplorerTabsProps) => {
  const [tab, setTab] = useState<CorporaExplorerTab>('fields')
  const [coreMode, setCoreMode] = useState<CorporaCoreMode>('countries')
  const [query, setQuery] = useState('')
  const [tier, setTier] = useState<CorporaUsageTierFilter>('all')
  const [modality, setModality] = useState('all')
  const [country, setCountry] = useState('all')
  const [scolCat, setScolCat] = useState('all')
  const [scolField, setScolField] = useState('all')
  const [sortDir, setSortDir] = useState<CorporaSortDir>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setTab(readUrlParam(params, 'tab', EXPLORER_TABS, 'fields'))
      setCoreMode(readUrlParam(params, 'coreMode', CORE_MODES, 'countries'))
      setQuery(readFreeTextParam(params, 'q', ''))
      setTier(readUrlParam(params, 'tier', USAGE_TIERS, 'all'))
      setModality(readFreeTextParam(params, 'modality', 'all'))
      setCountry(readFreeTextParam(params, 'country', 'all'))
      setScolCat(readFreeTextParam(params, 'scolCat', 'all'))
      setSortDir(readUrlParam(params, 'sort', SORT_DIRS, 'desc'))
      setPage(1)
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const fields = useMemo(() => unpackFields(data.fields, data.dicts), [data.fields, data.dicts])
  const usage = useMemo(() => unpackUsage(data.usage, data.dicts), [data.usage, data.dicts])
  const litigation = useMemo(() => unpackLitigation(data.litigation, data.dicts), [data.litigation, data.dicts])
  const coreCountries = useMemo(() => unpackCoreCountries(data.coreCountries), [data.coreCountries])
  const coreTop = useMemo(() => unpackCoreTop(data.coreTop, data.dicts), [data.coreTop, data.dicts])
  const scolary = useMemo(() => unpackScolary(data.scolary, data.dicts), [data.scolary, data.dicts])

  const filteredFields = useMemo(() => {
    const rows = filterFields(fields, query)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? b.dcriScore - a.dcriScore : a.dcriScore - b.dcriScore))
  }, [fields, query, sortDir])

  const filteredUsage = useMemo(() => {
    const rows = filterUsage(usage, query, tier)
    return [...rows].sort((a, b) =>
      sortDir === 'desc' ? b.claimDate.localeCompare(a.claimDate) : a.claimDate.localeCompare(b.claimDate)
    )
  }, [query, sortDir, tier, usage])

  const filteredLitigation = useMemo(() => {
    const rows = filterLitigation(litigation, query, modality, country)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  }, [country, litigation, modality, query, sortDir])

  const filteredCoreCountries = useMemo(() => {
    const rows = filterCoreCountries(coreCountries, query)
    return [...rows].sort((a, b) =>
      sortDir === 'desc' ? b.totalProviders - a.totalProviders : a.totalProviders - b.totalProviders
    )
  }, [coreCountries, query, sortDir])

  const filteredCoreTop = useMemo(() => {
    const rows = filterCoreTop(coreTop, query, country)
    return sortDir === 'desc' ? rows : [...rows].reverse()
  }, [coreTop, country, query, sortDir])

  const filteredScolary = useMemo(() => {
    const rows = filterScolary(scolary, query, scolCat, scolField)
    return [...rows].sort((a, b) => (sortDir === 'desc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)))
  }, [query, scolCat, scolField, scolary, sortDir])

  const litCountries = useMemo(() => [...new Set(litigation.map((r) => r.countryIso2))].sort(), [litigation])
  const coreTopCountries = useMemo(() => [...new Set(coreTop.map((r) => r.countryIso2))].sort(), [coreTop])

  const totalItems =
    tab === 'fields'
      ? filteredFields.length
      : tab === 'usage'
        ? filteredUsage.length
        : tab === 'litigation'
          ? filteredLitigation.length
          : tab === 'core'
            ? coreMode === 'countries'
              ? filteredCoreCountries.length
              : filteredCoreTop.length
            : filteredScolary.length

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExportCsv = (): void => {
    const rows =
      tab === 'fields'
        ? buildFieldCsvRows(filteredFields)
        : tab === 'usage'
          ? buildUsageCsvRows(filteredUsage)
          : tab === 'litigation'
            ? buildLitigationCsvRows(filteredLitigation)
            : tab === 'core'
              ? coreMode === 'countries'
                ? buildCoreCountryCsvRows(filteredCoreCountries)
                : buildCoreTopCsvRows(filteredCoreTop)
              : buildScolaryCsvRows(filteredScolary)
    if (rows.length === 0) return
    const suffix = tab === 'core' ? `core-${coreMode}` : tab
    triggerTextDownload(`corpora-${suffix}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  const handleReset = (): void => {
    setQuery('')
    setTier('all')
    setModality('all')
    setCountry('all')
    setScolCat('all')
    setScolField('all')
    setSortDir('desc')
    setPage(1)
    writeUrlParam('q', '', '')
    writeUrlParam('tier', 'all', 'all')
    writeUrlParam('modality', 'all', 'all')
    writeUrlParam('country', 'all', 'all')
    writeUrlParam('scolCat', 'all', 'all')
    writeUrlParam('sort', 'desc', 'desc')
  }

  return (
    <section
      className="relative flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4"
      aria-label="Ring 1B Training Data Evidence Explorer"
    >
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {(
            [
              ['fields', `Fields (${data.meta.fieldCount})`],
              ['usage', `Usage E1–E4 (${data.meta.usageCount})`],
              ['litigation', `Copyright (${data.meta.litigationCount})`],
              ['core', `CORE (${data.meta.coreTotalCount.toLocaleString('en-US')})`],
              ['scolary', `Scolary (${data.meta.scolaryCount})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${tab === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setTab(key)
                setCountry('all')
                setPage(1)
                writeUrlParam('tab', key, 'fields')
                writeUrlParam('country', 'all', 'all')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'core' && (
            <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
              Showing top {data.meta.coreShownCount} of {data.meta.coreTotalCount.toLocaleString('en-US')} (
              {data.meta.coreHubCount}/{data.meta.coreHubCount} hubs · {data.meta.coreStatsEnrichedCount}/
              {data.meta.coreStatsEnrichedCount} stats-enriched ·{' '}
              {data.meta.coreUnknownCountryCount.toLocaleString('en-US')} UNKNOWN)
            </span>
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

      <div className="flex flex-wrap items-center gap-2 border-y border-base-content/10 py-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
            writeUrlParam('q', e.target.value, '')
          }}
          placeholder={`Filter ${tab}…`}
          className="input input-xs font-mono-tabular w-full max-w-xs border-base-content/15 bg-base-100/80"
          aria-label="Search corpora evidence table"
        />

        {tab === 'usage' && (
          <select
            className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
            value={tier}
            aria-label="Filter usage by evidence tier"
            onChange={(e) => {
              const next = e.target.value as CorporaUsageTierFilter
              setTier(next)
              setPage(1)
              writeUrlParam('tier', next, 'all')
            }}
          >
            <option value="all">All tiers (E1–E4)</option>
            <option value="E1">E1 Disclosed Exact</option>
            <option value="E2">E2 Disclosed Qualitative</option>
            <option value="E3">E3 Legal / Regulatory</option>
            <option value="E4">E4 Forensic Contested</option>
          </select>
        )}

        {tab === 'litigation' && (
          <>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={modality}
              aria-label="Filter litigation by modality"
              onChange={(e) => {
                setModality(e.target.value)
                setPage(1)
                writeUrlParam('modality', e.target.value, 'all')
              }}
            >
              <option value="all">All modalities ({data.dicts.modalities.length})</option>
              {data.dicts.modalities.map((m) => (
                <option key={m} value={m}>
                  {humanizeToken(m)}
                </option>
              ))}
            </select>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={country}
              aria-label="Filter litigation by jurisdiction"
              onChange={(e) => {
                setCountry(e.target.value)
                setPage(1)
                writeUrlParam('country', e.target.value, 'all')
              }}
            >
              <option value="all">All jurisdictions ({litCountries.length})</option>
              {litCountries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </>
        )}

        {tab === 'core' && (
          <>
            <div className="join">
              <button
                type="button"
                className={`join-item btn btn-xs font-mono-tabular ${coreMode === 'countries' ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => {
                  setCoreMode('countries')
                  setPage(1)
                  writeUrlParam('coreMode', 'countries', 'countries')
                }}
              >
                Countries ({data.meta.coreCountryCount})
              </button>
              <button
                type="button"
                className={`join-item btn btn-xs font-mono-tabular ${coreMode === 'top150' ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => {
                  setCoreMode('top150')
                  setPage(1)
                  writeUrlParam('coreMode', 'top150', 'countries')
                }}
              >
                Top {data.meta.coreShownCount} Directory
              </button>
            </div>
            {coreMode === 'top150' && (
              <select
                className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
                value={country}
                aria-label="Filter CORE directory by country"
                onChange={(e) => {
                  setCountry(e.target.value)
                  setPage(1)
                  writeUrlParam('country', e.target.value, 'all')
                }}
              >
                <option value="all">All countries</option>
                {coreTopCountries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </>
        )}

        {tab === 'scolary' && (
          <>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={scolCat}
              aria-label="Filter Scolary tools by category"
              onChange={(e) => {
                setScolCat(e.target.value)
                setPage(1)
                writeUrlParam('scolCat', e.target.value, 'all')
              }}
            >
              <option value="all">All categories ({data.dicts.scolCats.length})</option>
              {data.dicts.scolCats.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
              value={scolField}
              aria-label="Filter Scolary tools by field"
              onChange={(e) => {
                setScolField(e.target.value)
                setPage(1)
              }}
            >
              <option value="all">All fields ({data.dicts.scolFields.length})</option>
              {data.dicts.scolFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </>
        )}

        <button
          type="button"
          className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15"
          onClick={() => {
            const next: CorporaSortDir = sortDir === 'desc' ? 'asc' : 'desc'
            setSortDir(next)
            writeUrlParam('sort', next, 'desc')
          }}
        >
          Sort {sortDir === 'desc' ? '↓' : '↑'}
        </button>

        <button type="button" className="btn btn-ghost btn-xs font-mono-tabular ml-auto" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="font-mono-tabular flex flex-wrap items-center justify-between gap-2 text-[11px] text-base-content/60">
        <span>
          {totalItems === 0 ? 0 : start + 1}–{Math.min(end, totalItems)} of {totalItems.toLocaleString('en-US')} rows
          {tab === 'usage' && ' · E4 quarantined (Duan et al. 2024)'}
          {tab === 'core' &&
            ` · ${formatCompactCount(data.meta.coreEnrichedMetadataSum)} meta / ${formatCompactCount(data.meta.coreEnrichedFulltextSum)} fulltext`}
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

      <div className="overflow-x-auto">
        {tab === 'fields' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Field</th>
                <th>Group</th>
                <th>F/R/W</th>
                <th className="text-right">DCRI</th>
                <th className="text-right">W1 (Open%)</th>
                <th className="text-right">W2 RLVR</th>
                <th className="text-right">Evals / Sat</th>
                <th className="text-right">Max%</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredFields.slice(start, end).map((f) => (
                <tr key={f.fieldId} className="border-base-content/10">
                  <td className="font-display font-medium text-base-content">
                    {f.fieldName}{' '}
                    {f.isTop5 && (
                      <span className="badge badge-outline badge-xs border-primary/40 text-primary">T5</span>
                    )}
                  </td>
                  <td className="text-base-content/65">{f.parentGroup}</td>
                  <td className="text-base-content/75">
                    {f.formalization}/{f.rlvrVerifiability}/{f.wetLabDependency}
                  </td>
                  <td className="text-right text-primary">{f.dcriScore.toFixed(2)}</td>
                  <td className="text-right">
                    {formatCompactTokens(f.wave1TotalMidB)}{' '}
                    <span className="text-base-content/50">
                      ({f.wave1OpenSharePct !== null ? `${f.wave1OpenSharePct.toFixed(0)}%` : '—'})
                    </span>
                  </td>
                  <td className="text-right text-secondary">
                    {f.wave2RlvrMidB > 0 ? formatCompactTokens(f.wave2RlvrMidB) : '—'}
                  </td>
                  <td className="text-right">
                    {f.evalRows.toLocaleString('en-US')}{' '}
                    <span className={f.linkedBenchmarks === 0 ? 'text-warning' : 'text-base-content/55'}>
                      ({f.saturatedBenchmarks}/{f.linkedBenchmarks})
                    </span>
                  </td>
                  <td className="text-right text-accent">
                    {f.frontierMaxNormPct !== null ? `${f.frontierMaxNormPct.toFixed(1)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'usage' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Date</th>
                <th>Tier</th>
                <th>Org / Model</th>
                <th>Source / Corpus</th>
                <th>Status</th>
                <th className="text-right">Deal (Unpooled)</th>
                <th>Citation</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredUsage.slice(start, end).map((u) => (
                <tr key={u.evidenceId} className="border-base-content/10">
                  <td className="whitespace-nowrap text-base-content/70">{u.claimDate}</td>
                  <td>
                    <span
                      className={`badge badge-outline badge-xs ${u.tier === 'E1' ? 'border-accent/45 text-accent' : u.tier === 'E4' ? 'border-error/55 text-error' : u.tier === 'E3' ? 'border-warning/45 text-warning' : 'border-info/40 text-info'}`}
                    >
                      {u.tier}
                    </span>
                  </td>
                  <td className="max-w-48 truncate">
                    <span className="text-base-content">{u.org}</span>
                    {u.modelId && <span className="block text-[10px] text-base-content/55">{u.modelId}</span>}
                  </td>
                  <td className="max-w-48 truncate text-base-content/75">
                    {u.corpusId ?? u.sourceId}
                    {u.counterparty && (
                      <span className="block truncate text-[10px] text-base-content/50">{u.counterparty}</span>
                    )}
                  </td>
                  <td>
                    {u.tier === 'E4' ? (
                      <span className="badge badge-soft badge-error badge-xs">forensic_contested</span>
                    ) : (
                      <span className="text-base-content/70">{humanizeToken(u.status)}</span>
                    )}
                  </td>
                  <td className="text-right whitespace-nowrap text-warning">{formatDealCell(u.usdM, u.dealHorizon)}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(u.sourceIdCitation)}
                      data-astro-prefetch
                      className="link link-hover text-primary"
                    >
                      {u.sourceIdCitation.slice(0, 26)}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'litigation' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Date</th>
                <th>Jur</th>
                <th>Modality</th>
                <th>Dir</th>
                <th>Docket / Posture</th>
                <th className="text-right">USD</th>
                <th>Summary</th>
                <th>Src</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredLitigation.slice(start, end).map((e) => (
                <tr key={e.eventId} className="border-base-content/10">
                  <td className="whitespace-nowrap text-base-content/70">{e.date}</td>
                  <td className="text-warning">{e.countryIso2}</td>
                  <td>{humanizeToken(e.modality)}</td>
                  <td>
                    <span
                      className={`badge badge-outline badge-xs ${e.direction === 'C' ? 'border-error/50 text-error' : e.direction === 'A' ? 'border-accent/50 text-accent' : 'border-warning/45 text-warning'}`}
                    >
                      {e.direction}
                    </span>
                  </td>
                  <td className="max-w-44 truncate">
                    <span className="text-base-content/85">{e.docketId || '—'}</span>
                    <span className="block text-[10px] text-base-content/50">{humanizeToken(e.posture)}</span>
                  </td>
                  <td className="text-right whitespace-nowrap text-error">
                    {e.usdM !== null ? `$${e.usdM.toLocaleString('en-US')}M` : '—'}
                  </td>
                  <td className="max-w-64 truncate text-base-content/75">{e.summary}</td>
                  <td>
                    <a
                      href={sourceArchiveHref(e.sourceId)}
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

        {tab === 'core' && coreMode === 'countries' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>ISO2</th>
                <th className="text-right">Total</th>
                <th className="text-right">Hubs</th>
                <th className="text-right">Repos</th>
                <th className="text-right">Journals</th>
                <th className="text-right">ROR / OD / Geo</th>
                <th className="text-right">Stats</th>
                <th className="text-right">Meta / Fulltext</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredCoreCountries.slice(start, end).map((c) => (
                <tr key={c.countryIso2} className="border-base-content/10">
                  <td className={c.countryIso2 === 'UNKNOWN' ? 'text-warning' : 'text-primary'}>{c.countryIso2}</td>
                  <td className="text-right font-semibold text-base-content">
                    {c.totalProviders.toLocaleString('en-US')}
                  </td>
                  <td className="text-right text-accent">{c.hubs}</td>
                  <td className="text-right">{c.repos.toLocaleString('en-US')}</td>
                  <td className="text-right text-base-content/65">{c.journals.toLocaleString('en-US')}</td>
                  <td className="text-right text-base-content/70">
                    {c.rorCount}/{c.opendoarCount}/{c.geoCount}
                  </td>
                  <td className="text-right">{c.statsEnrichedCount > 0 ? c.statsEnrichedCount : '—'}</td>
                  <td className="text-right text-base-content/75">
                    {c.statsEnrichedCount > 0
                      ? `${formatCompactCount(c.enrichedMetadataSum)} / ${formatCompactCount(c.enrichedFulltextSum)}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'core' && coreMode === 'top150' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>ID</th>
                <th>Provider</th>
                <th>ISO2</th>
                <th>Category</th>
                <th>Links</th>
                <th className="text-right">Metadata</th>
                <th className="text-right">Fulltext</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredCoreTop.slice(start, end).map((p) => {
                const href = safeExternalUrl(p.homepageUrl)
                return (
                  <tr key={p.recordId} className="border-base-content/10">
                    <td className="text-base-content/55">{p.recordId}</td>
                    <td className="max-w-64 truncate text-base-content">
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link link-hover hover:text-primary"
                        >
                          {p.name}
                        </a>
                      ) : (
                        p.name
                      )}
                    </td>
                    <td className={p.countryIso2 === 'UNKNOWN' ? 'text-warning' : 'text-base-content/75'}>
                      {p.countryIso2}
                    </td>
                    <td className="text-base-content/65">
                      <span className={p.category === 'global_or_subject_hub' ? 'text-accent' : ''}>
                        {humanizeToken(p.category)}
                      </span>
                    </td>
                    <td className="text-[10px] text-base-content/60">
                      {[p.hasRor && 'ROR', p.hasOpenDoar && 'OD', p.hasGeo && 'GEO'].filter(Boolean).join('·') || '—'}
                    </td>
                    <td className="text-right text-primary">{formatCompactCount(p.metadataCount)}</td>
                    <td className="text-right text-base-content/75">{formatCompactCount(p.fulltextCount)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {tab === 'scolary' && (
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
                <th>Tool</th>
                <th>Category</th>
                <th>Field</th>
                <th>Access</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredScolary.slice(start, end).map((s) => {
                const href = safeExternalUrl(s.homepageUrl)
                return (
                  <tr key={s.recordId} className="border-base-content/10">
                    <td className="font-display font-medium text-base-content">
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link link-hover hover:text-primary"
                        >
                          {s.name}
                        </a>
                      ) : (
                        s.name
                      )}
                    </td>
                    <td className="text-info">{s.category}</td>
                    <td className="text-base-content/70">{s.field}</td>
                    <td className="whitespace-nowrap">
                      {s.isFree && (
                        <span className="badge badge-outline badge-xs border-accent/40 text-accent mr-1">Free</span>
                      )}
                      {s.isOpenSource && (
                        <span className="badge badge-outline badge-xs border-primary/40 text-primary">OSS</span>
                      )}
                      {!s.isFree && !s.isOpenSource && <span className="text-base-content/45">Paid</span>}
                    </td>
                    <td className="max-w-72 truncate text-base-content/65">{s.description || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
