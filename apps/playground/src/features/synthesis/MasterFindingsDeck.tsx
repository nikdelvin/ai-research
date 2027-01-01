import type { SynthesisPayload } from '@data/builders/synthesis'
import { REGIME_SHORT_LABELS, type UnpackedFinding } from './synthesis-engine'
import { writeUrlParam } from './url-state'

export interface MasterFindingFilterState {
  readonly ring: string
  readonly paper: string
  readonly kind: string
  readonly tier: string
  readonly conf: string
  readonly regime: string
  readonly mechanism: string
  readonly blocker: string
  readonly phase: string
}

interface MasterFindingsDeckProps {
  readonly data: SynthesisPayload
  readonly filters: MasterFindingFilterState
  readonly filtered: readonly UnpackedFinding[]
  readonly highlightedFinding: UnpackedFinding | null
  readonly onFilterChange: (patch: Partial<MasterFindingFilterState>) => void
  readonly onClearFilters: () => void
  readonly onInspectFinding: (findingId: string) => void
}

export const MasterFindingsDeck = ({
  data,
  filters,
  filtered,
  highlightedFinding,
  onFilterChange,
  onClearFilters,
  onInspectFinding
}: MasterFindingsDeckProps) => {
  const lg = data.analysis.linkGaps
  const e1Count = filtered.filter((f) => f.tier === 'E1').length
  const e4Count = filtered.filter((f) => f.tier === 'E4').length
  const e5Count = filtered.filter((f) => f.tier === 'E5').length
  const totalSrc = filtered.reduce((acc, f) => acc + f.srcCount, 0)
  const totalSha = filtered.reduce((acc, f) => acc + f.shaCount, 0)

  const update = (key: keyof MasterFindingFilterState, val: string): void => {
    onFilterChange({ [key]: val })
    writeUrlParam(key, val, 'all')
  }

  return (
    <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
            Master E1–E5 Findings Ledger Filter &amp; Link-Gap Audit
          </h2>
          <p className="font-mono-tabular text-[11px] text-warning">
            Unsigned Regime Linkage Notice: finding→regime links include falsifiers (e.g. P4.24 on Regime A) and never
            drive signed Bayesian weights.
          </p>
        </div>
        <button type="button" onClick={onClearFilters} className="btn btn-outline btn-xs font-mono-tabular">
          Reset Filters
        </button>
      </div>

      {highlightedFinding && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-primary/50 bg-primary/10 px-3 py-2 text-xs">
          <div>
            <span className="font-mono-tabular text-[10px] text-primary uppercase">Deep-Linked Finding</span>
            <div className="font-semibold text-base-content">
              {highlightedFinding.stepId} · {highlightedFinding.title}
            </div>
            <p className="text-[11px] text-base-content/80">{highlightedFinding.headlineClaim}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-xs font-mono-tabular"
            onClick={() => onInspectFinding(highlightedFinding.findingId)}
          >
            Open Full Shard Drawer
          </button>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.ring}
          onChange={(e) => update('ring', e.target.value)}
          aria-label="Filter by ring"
        >
          <option value="all">Ring: All (11)</option>
          {data.dicts.rings.map((r) => (
            <option key={r} value={r}>
              Ring {r}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.paper}
          onChange={(e) => update('paper', e.target.value)}
          aria-label="Filter by paper"
        >
          <option value="all">Paper: All (12)</option>
          {data.dicts.papers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.kind}
          onChange={(e) => update('kind', e.target.value)}
          aria-label="Filter by kind"
        >
          <option value="all">Kind: All (5)</option>
          {data.dicts.kinds.map((k) => (
            <option key={k} value={k}>
              {k.replace(/_/g, ' ')}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.tier}
          onChange={(e) => update('tier', e.target.value)}
          aria-label="Filter by evidence tier"
        >
          <option value="all">Tier: All (E1–E5)</option>
          {data.dicts.tiers.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.phase}
          onChange={(e) => update('phase', e.target.value)}
          aria-label="Filter by phase"
        >
          <option value="all">Phase: All (P2–P11)</option>
          <option value="in_period">In-Period ≤P4.32 (67)</option>
          <option value="post_p432">Post-P4.32 (52)</option>
          {['P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11'].map((ph) => (
            <option key={ph} value={ph}>
              {ph} ({data.analysis.findingsByPhase[ph] ?? 0})
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.conf}
          onChange={(e) => update('conf', e.target.value)}
          aria-label="Filter by confidence"
        >
          <option value="all">Confidence: All</option>
          {data.dicts.confs.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.regime}
          onChange={(e) => update('regime', e.target.value)}
          aria-label="Filter by linked regime"
        >
          <option value="all">Regime: All (unsigned)</option>
          {data.dicts.regimeIds.map((r) => (
            <option key={r} value={r}>
              {REGIME_SHORT_LABELS[r] ?? r}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular"
          value={filters.mechanism}
          onChange={(e) => update('mechanism', e.target.value)}
          aria-label="Filter by mechanism"
        >
          <option value="all">Mechanism: All (10)</option>
          {data.mechanisms.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id.replace('mech-', '')}
            </option>
          ))}
        </select>

        <select
          className="select select-bordered select-xs font-mono-tabular sm:col-span-2"
          value={filters.blocker}
          onChange={(e) => update('blocker', e.target.value)}
          aria-label="Filter by blocker"
        >
          <option value="all">Blocker: All (13)</option>
          {data.blockers.map((b) => (
            <option key={b.id} value={b.id}>
              {b.id.replace('blk/', '')} (sev {b.severity})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
        <span className="badge badge-sm badge-primary">n={filtered.length}</span>
        <span className="badge badge-sm badge-outline">E1: {e1Count}</span>
        <span className="badge badge-sm badge-outline">E4: {e4Count}</span>
        <span className="badge badge-sm badge-outline">E5: {e5Count}</span>
        <span className="badge badge-sm badge-outline">
          Edges: {totalSha}/{totalSrc} SHA
        </span>
        <span className="ml-auto text-[10px] text-base-content/55">
          Audited gaps: {lg.findingsWithoutMechanisms.length} P2 no-mech · {lg.findingsWithoutBlockers.length} P10
          no-blk/reg · {lg.findingsMissingPaper12.length} P7 no-paper_12
        </span>
      </div>
    </section>
  )
}
