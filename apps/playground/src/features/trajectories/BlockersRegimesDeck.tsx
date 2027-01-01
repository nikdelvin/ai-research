import type { TrajectoriesPayload } from '@data/builders/trajectories'
import { useMemo, useState } from 'react'
import { sourceArchiveHref, unpackBlockers, unpackRegimeForecasts } from './trajectories-engine'

interface BlockersRegimesDeckProps {
  readonly data: TrajectoriesPayload
}

const SEV_BADGE: Readonly<Record<number, string>> = {
  5: 'badge-error',
  4: 'badge-warning',
  3: 'badge-info'
}

export const BlockersRegimesDeck = ({ data }: BlockersRegimesDeckProps) => {
  const [ringFilter, setRingFilter] = useState('all')
  const blockers = useMemo(
    () => unpackBlockers(data.blockersRegimes.blockers, data.dicts),
    [data.blockersRegimes.blockers, data.dicts]
  )
  const regimeForecasts = useMemo(
    () => unpackRegimeForecasts(data.blockersRegimes.regimeForecasts, data.dicts),
    [data.blockersRegimes.regimeForecasts, data.dicts]
  )

  const rings = useMemo(() => ['all', ...new Set(blockers.map((b) => b.ring))], [blockers])
  const visibleBlockers = useMemo(
    () => (ringFilter === 'all' ? blockers : blockers.filter((b) => b.ring === ringFilter)),
    [blockers, ringFilter]
  )

  const getProb = (regimeId: string, year: string): number | null => {
    const row = regimeForecasts.find(
      (f) => f.forecasterType === 'ai_research_preregistered' && f.resolutionDate === year && f.regimeId === regimeId
    )
    return row ? row.probability : null
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              13 Structural Bottlenecks · Bidirectional Triggers
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Symmetric Bull falsification vs Bear confirmation · {visibleBlockers.length}/13 shown
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {rings.map((ring) => (
              <button
                key={ring}
                type="button"
                className={`btn btn-xs font-mono-tabular ${ringFilter === ring ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => setRingFilter(ring)}
              >
                {ring === 'all' ? 'All' : `R${ring}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleBlockers.map((b) => (
            <article key={b.id} className="flex flex-col gap-2 border border-base-content/10 bg-base-300/45 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tabular text-[10px] text-base-content/50">#{b.order}</span>
                    <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                      Ring {b.ring}
                    </span>
                    <span
                      className={`badge badge-soft badge-xs font-mono-tabular ${SEV_BADGE[b.severity] ?? 'badge-ghost'}`}
                    >
                      Sev {b.severity}/5
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-xs font-semibold text-base-content">{b.name}</h3>
                </div>
                <span className="font-mono-tabular shrink-0 text-[10px] text-base-content/45">
                  {b.fieldCount}F · {b.spofCount}S
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="border-l-2 border-success/70 pl-2 text-[11px]">
                  <span className="font-mono-tabular text-[9px] font-semibold text-success uppercase">
                    Bull Falsify
                  </span>
                  <p className="mt-0.5 text-base-content/75">{b.bullTrigger}</p>
                </div>
                <div className="border-l-2 border-error/70 pl-2 text-[11px]">
                  <span className="font-mono-tabular text-[9px] font-semibold text-error uppercase">Bear Confirm</span>
                  <p className="mt-0.5 text-base-content/75">{b.bearTrigger}</p>
                </div>
              </div>

              {b.sourceIds[0] && (
                <div className="mt-auto flex items-center justify-between border-t border-base-content/10 pt-1.5">
                  <span className="font-mono-tabular text-[10px] text-base-content/45">{b.id}</span>
                  <a
                    href={sourceArchiveHref(b.sourceIds[0])}
                    data-astro-prefetch
                    className="link link-primary font-mono-tabular text-[10px]"
                  >
                    Source →
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              5 Competing Multi-Decade Regimes (A–E · 2027–2040)
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              2030 & 2040 simplices sum to 100% · sovereign-floor interactions &amp; bidirectional triggers
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.blockersRegimes.regimeSimplices.map((s) => (
              <span
                key={s.resolutionDate}
                className="badge badge-outline badge-xs font-mono-tabular border-primary/35 text-primary"
              >
                {s.resolutionDate.slice(0, 4)} Σ={(s.sum * 100).toFixed(0)}% · H={s.shannonEntropyBits}b
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {data.blockersRegimes.regimes.map((r) => {
            const p30 = getProb(r.id, '2030-12-31')
            const p40 = getProb(r.id, '2040-12-31')
            return (
              <article key={r.id} className="border border-base-content/10 bg-base-300/45 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-soft badge-primary badge-xs font-mono-tabular">{r.code}</span>
                    <h3 className="font-display text-xs font-semibold text-base-content">{r.name}</h3>
                    <span className="font-mono-tabular text-[10px] text-base-content/50">{r.horizonWindow}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="badge badge-outline badge-xs font-mono-tabular border-info/40 text-info">
                      2030: {p30 !== null ? `${(p30 * 100).toFixed(0)}%` : '—'}
                    </span>
                    <span className="badge badge-outline badge-xs font-mono-tabular border-secondary/40 text-secondary">
                      2040: {p40 !== null ? `${(p40 * 100).toFixed(0)}%` : '—'}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-base-content/75">
                  <span className="font-semibold text-base-content/90">Sovereign floor:</span> {r.sovereignFloor}
                </p>
                <div className="mt-2 overflow-x-auto">
                  <table className="table table-xs font-mono-tabular text-[10px]">
                    <thead>
                      <tr className="text-base-content/50 uppercase">
                        <th>Signal</th>
                        <th>2027</th>
                        <th>2030</th>
                        <th>2035</th>
                        <th>2040</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-base-content/10">
                        <td className="font-semibold text-success">Confirm</td>
                        <td className="text-base-content/75">{r.confirming['2027']}</td>
                        <td className="text-base-content/75">{r.confirming['2030']}</td>
                        <td className="text-base-content/75">{r.confirming['2035']}</td>
                        <td className="text-base-content/75">{r.confirming['2040']}</td>
                      </tr>
                      <tr className="border-base-content/10">
                        <td className="font-semibold text-error">Falsify</td>
                        <td className="text-base-content/75">{r.falsifying['2027']}</td>
                        <td className="text-base-content/75">{r.falsifying['2030']}</td>
                        <td className="text-base-content/75">{r.falsifying['2035']}</td>
                        <td className="text-base-content/75">{r.falsifying['2040']}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
