import type { SynthesisPayload } from '@data/builders/synthesis'
import { useState } from 'react'
import {
  blockerTrajectoryHref,
  humanizeToken,
  REGIME_CODE,
  RING_COLORS,
  ringToLensHref,
  sourceArchiveHref
} from './synthesis-engine'
import { dispatchSynthesisMechanismSelect, dispatchSynthesisRingSelect, writeUrlParam } from './url-state'

interface CausalLoopsDeckProps {
  readonly data: SynthesisPayload
  readonly selectedRing: string
  readonly selectedMechanism: string
  readonly onRingFilter: (ring: string) => void
  readonly onMechanismFilter: (mechanismId: string) => void
}

export const CausalLoopsDeck = ({
  data,
  selectedRing,
  selectedMechanism,
  onRingFilter,
  onMechanismFilter
}: CausalLoopsDeckProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const g = data.analysis.ringGraph

  const visibleMechanisms = data.mechanisms.filter((m) => {
    if (selectedRing !== 'all' && !m.sourceRings.includes(selectedRing) && !m.targetRings.includes(selectedRing)) {
      return false
    }
    if (selectedMechanism !== 'all' && m.id !== selectedMechanism) return false
    return true
  })

  return (
    <section className="flex flex-col gap-4 border border-base-content/10 bg-base-200/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
            Causal Feedback Loops &amp; 4-Ring Tarjan SCC Core
          </h2>
          <p className="font-mono-tabular text-[11px] text-base-content/60">
            {g.nodeCount} rings · {g.directedEdgeCount} directed edges · {g.uniquePairCount} unique pairs · {g.sccCount}{' '}
            SCCs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
            Feedback Core:
          </span>
          {g.feedbackCore.map((ring) => (
            <button
              key={ring}
              type="button"
              onClick={() => {
                const next = selectedRing === ring ? 'all' : ring
                onRingFilter(next)
                writeUrlParam('ring', next, 'all')
                dispatchSynthesisRingSelect(next)
              }}
              className={`badge badge-sm font-mono-tabular cursor-pointer ${selectedRing === ring ? 'badge-primary' : 'badge-outline border-primary/50 text-primary'}`}
            >
              {ring}
            </button>
          ))}
          {(selectedRing !== 'all' || selectedMechanism !== 'all') && (
            <button
              type="button"
              className="btn btn-ghost btn-xs font-mono-tabular text-[10px]"
              onClick={() => {
                onRingFilter('all')
                onMechanismFilter('all')
                writeUrlParam('ring', 'all', 'all')
                writeUrlParam('mechanism', 'all', 'all')
              }}
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {visibleMechanisms.map((mech) => {
          const isExpanded = expandedId === mech.id
          return (
            <article
              key={mech.id}
              className={`flex flex-col gap-2 border p-3.5 transition-colors ${selectedMechanism === mech.id ? 'border-primary/60 bg-base-100/80' : 'border-base-content/10 bg-base-100/40'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      const next = selectedMechanism === mech.id ? 'all' : mech.id
                      onMechanismFilter(next)
                      writeUrlParam('mechanism', next, 'all')
                      dispatchSynthesisMechanismSelect(next)
                    }}
                    className="text-left font-display text-xs font-semibold text-base-content hover:text-primary"
                  >
                    {mech.name}
                  </button>
                  <div className="font-mono-tabular mt-0.5 text-[10px] text-base-content/50">{mech.id}</div>
                </div>
                <div className="flex flex-wrap gap-1">
                  <span className="badge badge-outline badge-xs font-mono-tabular border-info/50 text-info">
                    {humanizeToken(mech.polarity)}
                  </span>
                  <span
                    className={`badge badge-outline badge-xs font-mono-tabular ${mech.status === 'empirically_observed' ? 'border-success/50 text-success' : 'border-warning/50 text-warning'}`}
                  >
                    {mech.status === 'empirically_observed' ? 'observed' : 'partial'}
                  </span>
                  {mech.isPostP432 && (
                    <span className="badge badge-xs font-mono-tabular bg-accent/20 text-accent">post-P4.32</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono-tabular">
                {mech.sourceRings.map((r) => (
                  <a
                    key={`s-${r}`}
                    href={ringToLensHref(r)}
                    data-astro-prefetch
                    className="badge badge-xs border border-base-content/15 text-base-content/85 hover:border-primary"
                    style={{ borderColor: `${RING_COLORS[r] ?? '#64748b'}88` }}
                  >
                    {r}
                  </a>
                ))}
                <span className="text-base-content/45">→</span>
                {mech.targetRings.map((r) => (
                  <a
                    key={`t-${r}`}
                    href={ringToLensHref(r)}
                    data-astro-prefetch
                    className="badge badge-xs border border-base-content/15 text-base-content/85 hover:border-primary"
                    style={{ borderColor: `${RING_COLORS[r] ?? '#64748b'}88` }}
                  >
                    {r}
                  </a>
                ))}
                <span className="ml-auto text-base-content/60">
                  w={mech.weight.toFixed(3)} · {mech.linkedFindingCount}f · {mech.shaCount}/{mech.srcCount} SHA
                </span>
              </div>

              <p className="text-xs leading-relaxed text-base-content/80">{mech.summary}</p>

              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular">
                {mech.favorsRegimeIds.map((r) => (
                  <span key={`fav-${r}`} className="badge badge-xs bg-success/15 text-success">
                    +{REGIME_CODE[r] ?? r}
                  </span>
                ))}
                {mech.opposesRegimeIds.map((r) => (
                  <span key={`opp-${r}`} className="badge badge-xs bg-error/15 text-error">
                    −{REGIME_CODE[r] ?? r}
                  </span>
                ))}
                {mech.blockerIds.slice(0, 3).map((bId) => (
                  <a
                    key={bId}
                    href={blockerTrajectoryHref(bId)}
                    data-astro-prefetch
                    className="badge badge-outline badge-xs border-warning/40 text-warning/90 hover:border-warning"
                  >
                    {bId.replace('blk/', '')}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : mech.id)}
                  className="btn btn-ghost btn-xs ml-auto font-mono-tabular text-[10px]"
                >
                  {isExpanded ? 'Hide detail' : 'Quant & counter'}
                </button>
              </div>

              {isExpanded && (
                <div className="mt-1 flex flex-col gap-2 border-t border-base-content/10 pt-2 text-[11px]">
                  <div>
                    <span className="font-mono-tabular text-[10px] text-primary uppercase">Transmission Channel</span>
                    <p className="mt-0.5 text-base-content/80">{mech.channel}</p>
                  </div>
                  {mech.quant && (
                    <div>
                      <span className="font-mono-tabular text-[10px] text-accent uppercase">
                        Quantified Elasticity / Threshold
                      </span>
                      <p className="mt-0.5 text-base-content/80">{mech.quant}</p>
                    </div>
                  )}
                  <div>
                    <span className="font-mono-tabular text-[10px] text-warning uppercase">
                      Steelmanned Counter-Mechanism
                    </span>
                    <p className="mt-0.5 text-base-content/80">{mech.counter}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {mech.repSources.map((srcId) => (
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
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
