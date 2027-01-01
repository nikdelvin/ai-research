import type { PeoplePayload } from '@data/builders/people'
import { useMemo, useState } from 'react'
import {
  analyzeFilteredSubgraph,
  COHORT_META,
  filterNetworkGraph,
  getFigureEgoNetwork,
  POLARITY_META,
  RELATION_LABELS,
  sourceArchiveHref,
  unpackEdges,
  unpackFigures
} from './people-engine'
import { dispatchPeopleFigureSelect, dispatchPeopleSectionChange, writeUrlParam } from './url-state'

interface NetworkReconsolidationDeckProps {
  readonly data: PeoplePayload
  readonly selectedFigureId: string
  readonly onSelectFigure: (id: string) => void
}

export const NetworkReconsolidationDeck = ({
  data,
  selectedFigureId,
  onSelectFigure
}: NetworkReconsolidationDeckProps) => {
  const [cohort, setCohort] = useState('all')
  const [relType, setRelType] = useState('all')
  const [polarity, setPolarity] = useState('all')
  const [clusterId, setClusterId] = useState('all')
  const [chinaOnly, setChinaOnly] = useState(false)
  const [query, setQuery] = useState('')

  const figures = useMemo(() => unpackFigures(data.figures, data.dicts), [data.figures, data.dicts])
  const edges = useMemo(() => unpackEdges(data.edges, data.dicts), [data.edges, data.dicts])
  const figureMap = useMemo(() => new Map(figures.map((f) => [f.id, f])), [figures])

  const filtered = useMemo(
    () =>
      filterNetworkGraph(figures, edges, data.network.namedLineageClusters, {
        cohort,
        relType,
        polarity,
        clusterId,
        chinaOnly,
        query
      }),
    [chinaOnly, clusterId, cohort, data.network.namedLineageClusters, edges, figures, polarity, query, relType]
  )

  const subgraph = useMemo(
    () => analyzeFilteredSubgraph(filtered.figures, filtered.edges),
    [filtered.edges, filtered.figures]
  )

  const activeFig = figureMap.get(selectedFigureId) ?? figures[0]
  const ego = useMemo(
    () => (activeFig ? getFigureEgoNetwork(activeFig.id, filtered.edges) : null),
    [activeFig, filtered.edges]
  )

  const rec = data.network.reconsolidationMetrics
  const cn = data.network.chinaControlMetrics

  return (
    <div className="flex flex-col gap-4">
      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-base-content">
              Live Subgraph Brandes Filter & Ego-Network Inspector
            </h3>
            <p className="font-mono-tabular text-[11px] text-base-content/60">
              Pure-TS centrality recalculates on every edge/cohort slice (≤1e-6 parity vs CLI)
            </p>
          </div>
          <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
            {subgraph.nodeCount} nodes · {subgraph.edgeCount} edges · {subgraph.componentCount} WCC
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter leader/org..."
            className="input input-xs input-bordered font-mono-tabular"
            aria-label="Filter network nodes"
          />
          <select
            value={cohort}
            onChange={(e) => setCohort(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by cohort"
          >
            <option value="all">All 7 cohorts</option>
            {data.dicts.cohorts.map((c) => (
              <option key={c} value={c}>
                {COHORT_META[c].shortLabel}
              </option>
            ))}
          </select>
          <select
            value={relType}
            onChange={(e) => setRelType(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by relation type"
          >
            <option value="all">All 8 relation types</option>
            {data.dicts.relTypes.map((r) => (
              <option key={r} value={r}>
                {RELATION_LABELS[r]} ({data.network.byRelationType[r]})
              </option>
            ))}
          </select>
          <select
            value={polarity}
            onChange={(e) => setPolarity(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by polarity"
          >
            <option value="all">All 3 polarities</option>
            {data.dicts.polarities.map((p) => (
              <option key={p} value={p}>
                {POLARITY_META[p].label} ({data.network.byPolarity[p]})
              </option>
            ))}
          </select>
          <select
            value={clusterId}
            onChange={(e) => setClusterId(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by lineage cluster"
          >
            <option value="all">All 7 lineage clusters</option>
            {data.network.namedLineageClusters.map((c) => (
              <option key={c.clusterId} value={c.clusterId}>
                {c.label} ({c.presentMemberCount})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <label className="label cursor-pointer gap-1.5 py-0">
              <input
                type="checkbox"
                checked={chinaOnly}
                onChange={(e) => setChinaOnly(e.target.checked)}
                className="checkbox checkbox-xs checkbox-error"
              />
              <span className="font-mono-tabular text-[11px] text-base-content/75">CN control (4)</span>
            </label>
            <button
              type="button"
              className="btn btn-xs btn-ghost border border-base-content/15 font-mono-tabular"
              onClick={() => {
                setCohort('all')
                setRelType('all')
                setPolarity('all')
                setClusterId('all')
                setChinaOnly(false)
                setQuery('')
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-5">
          <div className="border border-base-content/10 bg-base-300/40 p-2.5">
            <div className="font-display text-[10px] tracking-wider text-base-content/50 uppercase">Subgraph Size</div>
            <div className="font-mono-tabular text-lg font-bold text-primary">
              {subgraph.connectedNodeCount}/{subgraph.nodeCount}
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              {subgraph.isolates.length} isolate(s)
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5">
            <div className="font-display text-[10px] tracking-wider text-base-content/50 uppercase">Giant Share</div>
            <div className="font-mono-tabular text-lg font-bold text-secondary">
              {subgraph.giantShareOfConnectedPct.toFixed(1)}%
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              {subgraph.giantSize} nodes in WCC #1
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5">
            <div className="font-display text-[10px] tracking-wider text-base-content/50 uppercase">Top-5 Flow</div>
            <div className="font-mono-tabular text-lg font-bold text-warning">
              {subgraph.top5BetweennessSharePct.toFixed(1)}%
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              ΣCB = {subgraph.totalBetweennessSum.toFixed(1)}
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5">
            <div className="font-display text-[10px] tracking-wider text-base-content/50 uppercase">
              H2 Broad / Strict
            </div>
            <div className="font-mono-tabular text-lg font-bold text-error">
              {rec.recoupledWithin2HopsCount}/{rec.distinctSplinterOrChallengedIds.length} ·{' '}
              {rec.strictNonHubRecoupledWithin2HopsCount}/{rec.strictNonHubSplinterIds.length}
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              {rec.recoupledWithin2HopsPct}% vs {rec.strictNonHubRecoupledWithin2HopsPct}%
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5">
            <div className="font-display text-[10px] tracking-wider text-base-content/50 uppercase">China Control</div>
            <div className="font-mono-tabular text-lg font-bold text-accent">
              {cn.inGiantComponentIds.length}/{cn.memberIds.length} in core
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              {cn.crossWestEdgeCount} cross-West edges
            </div>
          </div>
        </div>

        {activeFig && ego && (
          <div className="mt-4 border border-base-content/10 bg-base-300/35 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-content/10 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-base-content">Ego: {activeFig.fullName}</span>
                <span className="badge badge-xs font-mono-tabular border-base-content/20">
                  {activeFig.primaryOrgName}
                </span>
                <span
                  className="badge badge-xs font-mono-tabular"
                  style={{
                    borderColor: COHORT_META[activeFig.primaryCohort].color,
                    color: COHORT_META[activeFig.primaryCohort].color
                  }}
                >
                  {COHORT_META[activeFig.primaryCohort].shortLabel}
                </span>
                {activeFig.isChinaControl && (
                  <span className="badge badge-error badge-xs font-mono-tabular">CN Control</span>
                )}
                {activeFig.totalDegree === 0 && (
                  <span className="badge badge-warning badge-xs font-mono-tabular">Honest Isolate</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tabular text-[11px] text-base-content/65">
                  Subgraph BW: {(subgraph.betweenness.get(activeFig.id) ?? 0).toFixed(2)} · 1-hop:{' '}
                  {ego.neighborIds.length}
                </span>
                <button
                  type="button"
                  className="btn btn-xs btn-outline btn-primary font-mono-tabular"
                  onClick={() => {
                    writeUrlParam('section', 'dossiers', 'network')
                    writeUrlParam('figure', activeFig.id, 'sam-altman')
                    dispatchPeopleFigureSelect(activeFig.id)
                    dispatchPeopleSectionChange('dossiers')
                  }}
                >
                  Open Dossier →
                </button>
              </div>
            </div>

            {ego.outbound.length === 0 && ego.inbound.length === 0 ? (
              <p className="font-mono-tabular mt-2 text-xs text-base-content/60">
                No edges match the active filter for {activeFig.fullName}.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                <div>
                  <div className="font-mono-tabular mb-1 text-[10px] tracking-wider text-base-content/50 uppercase">
                    Outbound Edges ({ego.outbound.length})
                  </div>
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
                    {ego.outbound.map((e) => (
                      <div key={e.edgeId} className="border border-base-content/10 bg-base-200/70 p-2 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <button
                            type="button"
                            className="link link-hover font-semibold text-primary"
                            onClick={() => onSelectFigure(e.targetFigureId)}
                          >
                            → {figureMap.get(e.targetFigureId)?.fullName ?? e.targetFigureId}
                          </button>
                          <div className="flex items-center gap-1">
                            <span className="badge badge-ghost badge-xs font-mono-tabular">
                              {RELATION_LABELS[e.relationType]}
                            </span>
                            {!e.hasSha && (
                              <span className="badge badge-warning badge-xs font-mono-tabular">WAF null SHA</span>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-base-content/70">{e.summary}</p>
                        <div className="mt-1 flex items-center justify-between font-mono-tabular text-[10px] text-base-content/50">
                          <span>
                            {e.startYear ?? '—'}–{e.endYear ?? 'present'}
                          </span>
                          <a href={sourceArchiveHref(e.sourceId)} className="link link-info" data-astro-prefetch>
                            {e.sourceId}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular mb-1 text-[10px] tracking-wider text-base-content/50 uppercase">
                    Inbound Edges ({ego.inbound.length})
                  </div>
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
                    {ego.inbound.map((e) => (
                      <div key={e.edgeId} className="border border-base-content/10 bg-base-200/70 p-2 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <button
                            type="button"
                            className="link link-hover font-semibold text-secondary"
                            onClick={() => onSelectFigure(e.sourceFigureId)}
                          >
                            ← {figureMap.get(e.sourceFigureId)?.fullName ?? e.sourceFigureId}
                          </button>
                          <div className="flex items-center gap-1">
                            <span className="badge badge-ghost badge-xs font-mono-tabular">
                              {RELATION_LABELS[e.relationType]}
                            </span>
                            {!e.hasSha && (
                              <span className="badge badge-warning badge-xs font-mono-tabular">WAF null SHA</span>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-base-content/70">{e.summary}</p>
                        <div className="mt-1 flex items-center justify-between font-mono-tabular text-[10px] text-base-content/50">
                          <span>
                            {e.startYear ?? '—'}–{e.endYear ?? 'present'}
                          </span>
                          <a href={sourceArchiveHref(e.sourceId)} className="link link-info" data-astro-prefetch>
                            {e.sourceId}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-xs font-semibold tracking-wider text-base-content/85 uppercase">
            H2 Reconsolidation Sensitivity & WAF-403 Disclosures
          </h4>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono-tabular text-xs">
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="text-[10px] text-base-content/55 uppercase">Broad (All Splinters)</div>
              <div className="text-base font-bold text-warning">
                {rec.recoupledWithin2HopsCount}/{rec.distinctSplinterOrChallengedIds.length} (
                {rec.recoupledWithin2HopsPct}%)
              </div>
              <div className="text-[10px] text-base-content/55">1-hop: {rec.recoupledWithin1HopCount}</div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="text-[10px] text-base-content/55 uppercase">Strict Non-Hub</div>
              <div className="text-base font-bold text-error">
                {rec.strictNonHubRecoupledWithin2HopsCount}/{rec.strictNonHubSplinterIds.length} (
                {rec.strictNonHubRecoupledWithin2HopsPct}%)
              </div>
              <div className="text-[10px] text-base-content/55">
                Excl. {rec.selfHubTargetIds.length} self-hub targets
              </div>
            </div>
          </div>
          <p className="font-mono-tabular mt-2 text-[11px] text-base-content/65">
            Honest nulls: {data.meta.isolatedFigureIds.join(', ')} (isolates) · {data.meta.ongoingEdgeCount}/
            {data.meta.edgeCount} ongoing (end_year=null) · {data.meta.wafNullEdgeCount} FTC WAF-403 null-SHA edges.
          </p>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-xs font-semibold tracking-wider text-base-content/85 uppercase">
            P6.04 Network Hypothesis Tests (H1–H3)
          </h4>
          <div className="mt-2 flex flex-col gap-2">
            {data.network.hypothesisTests.map((h) => (
              <div key={h.id} className="border border-base-content/10 bg-base-300/35 p-2 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-base-content">
                    {h.id}: {h.title}
                  </span>
                  <span
                    className={`badge badge-xs font-mono-tabular ${h.verdict === 'supported' ? 'badge-success' : 'badge-warning'}`}
                  >
                    {h.verdict}
                  </span>
                </div>
                <p className="mt-1 text-base-content/65">{h.steelmannedCounterEvidence}</p>
                <p className="font-mono-tabular mt-0.5 text-[10px] text-base-content/50">
                  Falsifier: {h.falsificationTrigger}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
