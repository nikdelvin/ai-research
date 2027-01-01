import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { useMemo, useState } from 'react'
import { CLASS_LABELS, CONSERVATION_LABELS, filterLoops, sourceArchiveHref, unpackLoops } from './evolutionary-engine'

interface NeuromodulatoryCircuitsDeckProps {
  readonly data: EvolutionaryPayload
  readonly selectedCircuitId: string
  readonly onSelectCircuit: (id: string) => void
}

export const NeuromodulatoryCircuitsDeck = ({
  data,
  selectedCircuitId,
  onSelectCircuit
}: NeuromodulatoryCircuitsDeckProps) => {
  const [showAllMyths, setShowAllMyths] = useState(true)
  const [showAllCounters, setShowAllCounters] = useState(true)
  const [localMythOpen, setLocalMythOpen] = useState<Readonly<Record<string, boolean>>>({})
  const [localCounterOpen, setLocalCounterOpen] = useState<Readonly<Record<string, boolean>>>({})
  const [classFilter, setClassFilter] = useState('all')
  const [tierFilter, setTierFilter] = useState('all')
  const [query, setQuery] = useState('')

  const loops = useMemo(() => unpackLoops(data.loops, data.dicts), [data.loops, data.dicts])
  const filtered = useMemo(
    () => filterLoops(loops, query, classFilter, tierFilter),
    [loops, query, classFilter, tierFilter]
  )

  const classes = useMemo(() => [...new Set(loops.map((l) => l.primaryClass))].sort(), [loops])
  const tiers = useMemo(() => [...new Set(loops.map((l) => l.conservationLevel))], [loops])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-base-content/10 bg-base-200/75 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter circuits…"
            className="input input-xs input-bordered font-mono-tabular w-44"
            aria-label="Filter neuromodulatory circuits"
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by neuromodulator class"
          >
            <option value="all">All Classes (7)</option>
            {classes.map((c) => (
              <option key={c} value={c}>
                {CLASS_LABELS[c] ?? c}
              </option>
            ))}
          </select>
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter by conservation tier"
          >
            <option value="all">All Tiers (4)</option>
            {tiers.map((t) => (
              <option key={t} value={t}>
                {CONSERVATION_LABELS[t] ?? t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[11px]">
            <input
              type="checkbox"
              className="toggle toggle-xs toggle-warning"
              checked={showAllMyths}
              onChange={(e) => {
                setShowAllMyths(e.target.checked)
                setLocalMythOpen({})
              }}
            />
            <span>Show Myths Corrected</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[11px]">
            <input
              type="checkbox"
              className="toggle toggle-xs toggle-accent"
              checked={showAllCounters}
              onChange={(e) => {
                setShowAllCounters(e.target.checked)
                setLocalCounterOpen({})
              }}
            />
            <span>Show Balancing Counter-Mechanisms</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((loop) => {
          const mythVisible = localMythOpen[loop.id] ?? showAllMyths
          const counterVisible = localCounterOpen[loop.id] ?? showAllCounters
          const isSelected = selectedCircuitId === loop.id
          return (
            <article
              key={loop.id}
              className={`flex flex-col gap-2.5 border p-4 transition-colors ${isSelected ? 'border-primary/60 bg-base-200' : 'border-base-content/10 bg-base-200/75'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <button
                  type="button"
                  className="text-left font-display text-sm font-semibold text-base-content hover:text-primary"
                  onClick={() => onSelectCircuit(loop.id)}
                >
                  {loop.systemName}
                </button>
                <div className="flex flex-wrap gap-1">
                  <span className="badge badge-xs badge-outline font-mono-tabular text-primary">
                    {CLASS_LABELS[loop.primaryClass] ?? loop.primaryClass}
                  </span>
                  <span className="badge badge-xs badge-outline font-mono-tabular text-secondary">
                    {CONSERVATION_LABELS[loop.conservationLevel] ?? loop.conservationLevel}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 text-xs text-base-content/80">
                <p>
                  <strong className="text-base-content">Computational role:</strong> {loop.coreComputationalRole}
                </p>
                <p>
                  <strong className="text-base-content">Possession/problem loop:</strong> {loop.possessionLoopRole}
                </p>
                <p>
                  <strong className="text-base-content">Economic/tech mapping:</strong> {loop.incentiveMapping}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  className={`btn btn-xs font-mono-tabular ${mythVisible ? 'btn-warning btn-outline' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => setLocalMythOpen((prev) => ({ ...prev, [loop.id]: !mythVisible }))}
                >
                  {mythVisible ? 'Hide Myth Corrected' : 'Show Myth Corrected'}
                </button>
                <button
                  type="button"
                  className={`btn btn-xs font-mono-tabular ${counterVisible ? 'btn-accent btn-outline' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => setLocalCounterOpen((prev) => ({ ...prev, [loop.id]: !counterVisible }))}
                >
                  {counterVisible ? 'Hide Counter-Mechanism' : 'Show Counter-Mechanism'}
                </button>
              </div>

              {mythVisible && (
                <div className="border border-warning/30 bg-warning/5 p-2.5 text-[11px] text-base-content/85">
                  <span className="font-mono-tabular mr-1.5 font-bold text-warning">MYTH REFUTED:</span>
                  {loop.popularMythCorrected}
                </div>
              )}

              {counterVisible && (
                <div className="border border-accent/30 bg-accent/5 p-2.5 text-[11px] text-base-content/85">
                  <span className="font-mono-tabular mr-1.5 font-bold text-accent">BALANCING COUNTER:</span>
                  {loop.prosocialCounterMechanism}
                </div>
              )}

              <div className="flex flex-wrap gap-1 pt-1">
                {loop.sourceIds.map((sid) => (
                  <a
                    key={sid}
                    href={sourceArchiveHref(sid)}
                    className="badge badge-xs badge-ghost font-mono-tabular border border-base-content/15 hover:border-primary hover:text-primary"
                    data-astro-prefetch
                  >
                    {sid.replace(/^src-p901-/, '')}
                  </a>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
