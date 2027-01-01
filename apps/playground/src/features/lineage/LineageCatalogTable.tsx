import type { LineagePayload } from '@data/builders/lineage'
import { type CsvPrimitive, rowsToCsv, triggerTextDownload } from '@lib/csv-export'
import { useMemo, useState } from 'react'
import {
  formatContextTokens,
  formatParamsPair,
  type UnpackedEdge,
  type UnpackedFamily,
  type UnpackedModel
} from './diff-engine'
import { CATALOG_TABS, type CatalogTab, writeLineageParams } from './url-state'

interface LineageCatalogTableProps {
  readonly data: LineagePayload
  readonly models: readonly UnpackedModel[]
  readonly families: readonly UnpackedFamily[]
  readonly edges: readonly UnpackedEdge[]
  readonly tab: CatalogTab
  readonly modelAId: string
  readonly modelBId: string
}

type SortDir = 'asc' | 'desc'
type EdgeFilter = 'all' | 'cross_org' | 'cross_fam' | 'inversion'

const PAGE_SIZE = 50

export const LineageCatalogTable = ({
  data,
  models,
  families,
  edges,
  tab,
  modelAId,
  modelBId
}: LineageCatalogTableProps) => {
  const [query, setQuery] = useState('')
  const [sortCol, setSortCol] = useState<string>('default')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(0)
  const [edgeFilter, setEdgeFilter] = useState<EdgeFilter>('all')

  const q = query.trim().toLowerCase()

  const toggleSort = (col: string): void => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
    setPage(0)
  }

  const arrow = (col: string): string => (sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '')

  const filteredModels = useMemo(() => {
    const base = models.filter((m) =>
      q === ''
        ? true
        : m.name.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.orgName.toLowerCase().includes(q) ||
          m.familyName.toLowerCase().includes(q)
    )
    if (sortCol === 'default') return [...base].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
    const mult = sortDir === 'asc' ? 1 : -1
    return [...base].sort((a, b) => {
      if (sortCol === 'name') return a.name.localeCompare(b.name) * mult
      if (sortCol === 'date') return a.releaseDate.localeCompare(b.releaseDate) * mult
      if (sortCol === 'params') return ((a.paramsTotalB ?? -1) - (b.paramsTotalB ?? -1)) * mult
      if (sortCol === 'ctx') return ((a.contextWindowTokens ?? -1) - (b.contextWindowTokens ?? -1)) * mult
      if (sortCol === 'eci') return ((a.eciScore ?? -1) - (b.eciScore ?? -1)) * mult
      if (sortCol === 'evals') return (a.evalCount - b.evalCount) * mult
      return 0
    })
  }, [models, q, sortCol, sortDir])

  const filteredFamilies = useMemo(() => {
    const base = families.filter((f) =>
      q === ''
        ? true
        : f.name.toLowerCase().includes(q) ||
          f.orgName.toLowerCase().includes(q) ||
          f.archLineage.toLowerCase().includes(q)
    )
    if (sortCol === 'default') return base
    const mult = sortDir === 'asc' ? 1 : -1
    return [...base].sort((a, b) => {
      if (sortCol === 'name') return a.name.localeCompare(b.name) * mult
      if (sortCol === 'org') return a.orgName.localeCompare(b.orgName) * mult
      if (sortCol === 'firstDate') return a.firstDate.localeCompare(b.firstDate) * mult
      if (sortCol === 'count') return (a.totalModels - b.totalModels) * mult
      return 0
    })
  }, [families, q, sortCol, sortDir])

  const filteredEdges = useMemo(() => {
    return edges.filter((e) => {
      if (edgeFilter === 'cross_org' && !e.isCrossOrg) return false
      if (edgeFilter === 'cross_fam' && !e.isCrossFamily) return false
      if (edgeFilter === 'inversion' && !e.isDateInversion) return false
      if (q === '') return true
      return (
        e.childName.toLowerCase().includes(q) ||
        e.parentName.toLowerCase().includes(q) ||
        e.childOrg.toLowerCase().includes(q) ||
        e.parentOrg.toLowerCase().includes(q)
      )
    })
  }, [edges, edgeFilter, q])

  const assignAndScroll = (target: 'a' | 'b', modelId: string): void => {
    writeLineageParams(target === 'a' ? { a: modelId } : { b: modelId })
    document.getElementById('diff-workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleExportCsv = (): void => {
    let rows: Record<string, CsvPrimitive>[] = []
    if (tab === 'models') {
      rows = filteredModels.map((m) => ({
        id: m.id,
        name: m.name,
        org: m.orgName,
        family: m.familyName,
        release_date: m.releaseDate,
        era: m.eraLabel,
        tier: m.tier,
        openness: m.opennessLabel,
        architecture: m.architecture ?? 'undisclosed',
        params_total_b: m.paramsTotalB,
        params_active_b: m.paramsActiveB,
        nominal_context: m.contextWindowTokens,
        eci: m.eciScore,
        eval_count: m.evalCount
      }))
    } else if (tab === 'families') {
      rows = filteredFamilies.map((f) => ({
        id: f.id,
        name: f.name,
        org: f.orgName,
        arch_lineage: f.archLineage,
        first_release_date: f.firstDate,
        total_models: f.totalModels
      }))
    } else {
      rows = filteredEdges.map((e) => ({
        parent_id: e.parentId,
        parent_date: e.parentDate,
        child_id: e.childId,
        child_date: e.childDate,
        cross_org: e.isCrossOrg,
        cross_family: e.isCrossFamily,
        date_inversion: e.isDateInversion,
        child_depth: e.childDepth
      }))
    }
    if (rows.length === 0) return
    triggerTextDownload(`lineage-${tab}.csv`, rowsToCsv(rows), 'text/csv;charset=utf-8')
  }

  const totalModelPages = Math.max(1, Math.ceil(filteredModels.length / PAGE_SIZE))
  const safePage = Math.min(page, totalModelPages - 1)
  const pagedModels = filteredModels.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)

  return (
    <section className="relative border border-base-content/10 bg-base-200/75 p-4" aria-label="Lineage catalog tables">
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Catalog tab selector">
          {CATALOG_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`tab font-mono-tabular text-[10px] uppercase ${tab === t ? 'tab-active text-primary' : 'text-base-content/60'}`}
              onClick={() => {
                writeLineageParams({ tab: t })
                setSortCol('default')
                setSortDir('asc')
                setPage(0)
              }}
            >
              {t === 'models'
                ? `Cohort Models (${models.length})`
                : t === 'families'
                  ? `Families (${families.length})`
                  : `DAG Edges (${edges.length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            className="input input-xs font-mono-tabular w-48 border-base-content/15 bg-base-300/70 text-[11px]"
            placeholder={`Search ${tab}…`}
            aria-label={`Search ${tab}`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
            onClick={handleExportCsv}
          >
            CSV
          </button>
        </div>
      </div>

      {tab === 'edges' && (
        <fieldset className="mb-2 flex flex-wrap items-center gap-1.5 border-0 p-0" aria-label="Filter DAG edges">
          {(
            [
              ['all', `All (${edges.length})`],
              ['cross_org', `Cross-Org (${data.meta.crossOrgEdgeCount})`],
              ['cross_fam', `Cross-Family (${data.meta.crossFamilyEdgeCount})`],
              ['inversion', `Date Inversions (${data.meta.dateInversionCount})`]
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className={`btn btn-xs font-mono-tabular text-[10px] ${
                edgeFilter === val
                  ? val === 'inversion'
                    ? 'btn-outline border-warning/60 text-warning'
                    : 'btn-outline border-primary/60 text-primary'
                  : 'btn-ghost border border-base-content/10 text-base-content/60'
              }`}
              onClick={() => setEdgeFilter(val)}
            >
              {lbl}
            </button>
          ))}
        </fieldset>
      )}

      <div className="max-h-96 overflow-auto">
        {tab === 'models' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th className="cursor-pointer" onClick={() => toggleSort('name')}>
                  Model{arrow('name')}
                </th>
                <th>Org / Family</th>
                <th className="cursor-pointer" onClick={() => toggleSort('date')}>
                  Date{arrow('date')}
                </th>
                <th>Open</th>
                <th className="cursor-pointer" onClick={() => toggleSort('params')}>
                  Params{arrow('params')}
                </th>
                <th className="cursor-pointer" onClick={() => toggleSort('ctx')}>
                  Ctx{arrow('ctx')}
                </th>
                <th className="cursor-pointer text-right" onClick={() => toggleSort('eci')}>
                  ECI{arrow('eci')}
                </th>
                <th className="cursor-pointer text-right" onClick={() => toggleSort('evals')}>
                  Evals{arrow('evals')}
                </th>
                <th className="text-right">Compare</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {pagedModels.map((m) => (
                <tr key={m.id} className="border-base-content/10">
                  <td className="font-display text-xs text-base-content/90">
                    {m.name}
                    {m.tier === 1 && (
                      <span className="badge badge-outline badge-xs ml-1 border-primary/40 text-[9px] text-primary">
                        T1
                      </span>
                    )}
                  </td>
                  <td className="text-base-content/60">
                    {m.orgName} · {m.familyName}
                  </td>
                  <td className="text-base-content/70">{m.releaseDate}</td>
                  <td>{m.opennessLabel}</td>
                  <td className="text-base-content/75">
                    {formatParamsPair(m.paramsTotalB, m.paramsActiveB, m.architecture)}
                  </td>
                  <td className="text-base-content/75">{formatContextTokens(m.contextWindowTokens)}</td>
                  <td className="text-right text-base-content/80">
                    {m.eciScore !== null ? m.eciScore.toFixed(1) : '—'}
                  </td>
                  <td className="text-right text-base-content/65">{m.evalCount}</td>
                  <td className="text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        className={`btn btn-xs text-[9px] ${modelAId === m.id ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                        onClick={() => assignAndScroll('a', m.id)}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        className={`btn btn-xs text-[9px] ${modelBId === m.id ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                        onClick={() => assignAndScroll('b', m.id)}
                      >
                        B
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'families' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th className="cursor-pointer" onClick={() => toggleSort('name')}>
                  Family{arrow('name')}
                </th>
                <th className="cursor-pointer" onClick={() => toggleSort('org')}>
                  Organization{arrow('org')}
                </th>
                <th>Architecture Lineage</th>
                <th className="cursor-pointer" onClick={() => toggleSort('firstDate')}>
                  First Release{arrow('firstDate')}
                </th>
                <th className="cursor-pointer text-right" onClick={() => toggleSort('count')}>
                  Models{arrow('count')}
                </th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredFamilies.map((f) => (
                <tr key={f.id} className="border-base-content/10">
                  <td className="font-display text-xs text-base-content/90">{f.name}</td>
                  <td className="text-base-content/65">{f.orgName}</td>
                  <td className="text-base-content/70">{f.archLineage}</td>
                  <td className="text-base-content/70">{f.firstDate}</td>
                  <td className="text-right text-primary">{f.totalModels}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'edges' && (
          <table className="table table-xs table-pin-rows">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Parent</th>
                <th>Child</th>
                <th>Dates</th>
                <th>Depth</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-[11px]">
              {filteredEdges.map((e) => (
                <tr key={`${e.parentId}->${e.childId}`} className="border-base-content/10">
                  <td className="text-base-content/85">{e.parentName}</td>
                  <td className="text-base-content/90">{e.childName}</td>
                  <td className="text-base-content/60">
                    {e.parentDate} → {e.childDate}
                  </td>
                  <td className="text-base-content/70">d{e.childDepth}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {e.isCrossOrg && (
                        <span className="badge badge-outline badge-xs border-primary/40 text-[9px] text-primary">
                          Cross-Org
                        </span>
                      )}
                      {e.isCrossFamily && (
                        <span className="badge badge-outline badge-xs border-secondary/40 text-[9px] text-secondary">
                          Cross-Fam
                        </span>
                      )}
                      {e.isDateInversion && (
                        <span className="badge badge-outline badge-xs border-warning/60 text-[9px] text-warning">
                          Date Inversion
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {tab === 'models' && totalModelPages > 1 && (
        <div className="font-mono-tabular mt-2 flex items-center justify-between text-[10px] text-base-content/60">
          <span>
            Showing {safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, filteredModels.length)} of{' '}
            {filteredModels.length}
          </span>
          <div className="join">
            <button
              type="button"
              className="btn btn-ghost btn-xs join-item border border-base-content/15"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs join-item border border-base-content/15"
              disabled={safePage >= totalModelPages - 1}
              onClick={() => setPage((p) => Math.min(totalModelPages - 1, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
