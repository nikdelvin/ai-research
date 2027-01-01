import type { PeoplePayload } from '@data/builders/people'
import { useMemo, useState } from 'react'
import { filterCounterfactualCases, REGIME_META, sourceArchiveHref, unpackFindings } from './people-engine'

interface AgencyCounterfactualDeckProps {
  readonly data: PeoplePayload
  readonly onJumpToDossier: (figureId: string) => void
}

export const AgencyCounterfactualDeck = ({ data, onJumpToDossier }: AgencyCounterfactualDeckProps) => {
  const [regime, setRegime] = useState('all')
  const [query, setQuery] = useState('')

  const findings = useMemo(() => unpackFindings(data.findings, data.dicts), [data.findings, data.dicts])
  const filteredCases = useMemo(
    () => filterCounterfactualCases(data.agency.counterfactualCases, query, regime),
    [data.agency.counterfactualCases, query, regime]
  )

  const qComplete = data.agency.ring2SiliconAndSpof.latestCompleteQuarter
  const qPartial = data.agency.ring2SiliconAndSpof.partialLatestQuarter

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert border border-secondary/35 bg-secondary/10 py-2 text-xs text-base-content/90">
        <span className="font-mono-tabular">
          pooledAgencyVsStructureScore = null · Structural constraint explanation is strictly separated from legal,
          fiduciary, or antitrust accountability. {data.agency.ring2CapitalAndSpv.umbrellaNote}
        </span>
      </div>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-accent uppercase">
            Complete Chip Quarter Guard ({qComplete?.periodQuarter ?? '—'})
          </div>
          {qComplete && (
            <div className="mt-1 grid grid-cols-3 gap-2">
              <div>
                <div className="text-[10px] text-base-content/50">Total H100e</div>
                <div className="text-base font-bold text-primary">{qComplete.cumulativeH100EqMillions}M</div>
              </div>
              <div>
                <div className="text-[10px] text-base-content/50">NVIDIA Share</div>
                <div className="text-base font-bold text-warning">{qComplete.nvidiaH100EqSharePct}%</div>
              </div>
              <div>
                <div className="text-[10px] text-base-content/50">Priced CapEx</div>
                <div className="text-base font-bold text-accent">${qComplete.cumulativePricedCapexUsdB}B</div>
              </div>
            </div>
          )}
        </div>
        <div className="border border-warning/30 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-warning uppercase">
            Partial Latest Quarter Isolated ({qPartial?.periodQuarter ?? '—'})
          </div>
          {qPartial && (
            <div className="mt-1 grid grid-cols-3 gap-2">
              <div>
                <div className="text-[10px] text-base-content/50">Partial H100e</div>
                <div className="text-base font-bold text-base-content/85">{qPartial.cumulativeH100EqMillions}M</div>
              </div>
              <div>
                <div className="text-[10px] text-base-content/50">Observed Share</div>
                <div className="text-base font-bold text-warning">{qPartial.nvidiaH100EqSharePct}%</div>
              </div>
              <div>
                <div className="text-[10px] text-base-content/50">Deals Umbrella</div>
                <div className="text-base font-bold text-secondary">
                  {data.agency.ring2CapitalAndSpv.totalDeals} deals
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            8 Matched Counterfactual Cases ({filteredCases.length}/8)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cases..."
              className="input input-xs input-bordered font-mono-tabular"
              aria-label="Search counterfactual cases"
            />
            <select
              value={regime}
              onChange={(e) => setRegime(e.target.value)}
              className="select select-xs select-bordered font-mono-tabular"
              aria-label="Filter counterfactual cases by regime"
            >
              <option value="all">All 4 causal regimes</option>
              {(Object.keys(REGIME_META) as (keyof typeof REGIME_META)[]).map((r) => (
                <option key={r} value={r}>
                  {REGIME_META[r].shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredCases.map((c) => {
            const rm = REGIME_META[c.causalRegime]
            return (
              <div key={c.caseId} className="border border-base-content/10 bg-base-300/35 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h4 className="font-display text-sm font-semibold text-base-content">{c.title}</h4>
                  <span
                    className="badge badge-outline badge-xs font-mono-tabular"
                    style={{ borderColor: rm.color, color: rm.color }}
                  >
                    {rm.shortLabel}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {c.keyFigures.map((fid) => (
                    <button
                      key={fid}
                      type="button"
                      className="badge badge-primary badge-outline badge-xs font-mono-tabular cursor-pointer hover:badge-primary"
                      onClick={() => onJumpToDossier(fid)}
                    >
                      {fid}
                    </button>
                  ))}
                  {c.keyOrgs.map((oid) => (
                    <span key={oid} className="badge badge-ghost badge-xs font-mono-tabular">
                      {oid}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1 font-mono-tabular text-[10px]">
                  {c.liveMetrics.map((m) => (
                    <span
                      key={m}
                      className="border border-base-content/10 bg-base-200/70 px-1.5 py-0.5 text-base-content/75"
                    >
                      {m}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex flex-col gap-1 text-[11px]">
                  <p>
                    <span className="font-semibold text-accent">Outcome:</span>{' '}
                    <span className="text-base-content/80">{c.observedOutcome}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-secondary">Counterfactual:</span>{' '}
                    <span className="text-base-content/80">{c.credibleCounterfactual}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-warning">Structural Constraint:</span>{' '}
                    <span className="text-base-content/80">{c.structuralConstraint}</span>
                  </p>
                  <p className="font-mono-tabular text-[10px] text-base-content/55">
                    Falsifier: {c.falsificationCondition}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-xs font-semibold tracking-wider text-base-content/85 uppercase">
            Ring 3B Synthesis Findings (P6.01–P6.06, n={findings.length})
          </h4>
          <div className="mt-2 flex flex-col gap-2">
            {findings.map((fn) => (
              <div key={fn.findingId} className="border border-base-content/10 bg-base-300/35 p-2.5 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-base-content">
                    {fn.stepId}: {fn.title}
                  </span>
                  <span className="badge badge-outline badge-xs font-mono-tabular">{fn.evidenceTier}</span>
                </div>
                <p className="mt-1 text-base-content/75">{fn.headlineClaim}</p>
                <p className="font-mono-tabular mt-0.5 text-[10px] text-primary/90">{fn.quantitativeEffectSummary}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {fn.sourceIds.slice(0, 6).map((sid) => (
                    <a
                      key={sid}
                      href={sourceArchiveHref(sid)}
                      className="badge badge-ghost badge-xs font-mono-tabular text-[9px]"
                      data-astro-prefetch
                    >
                      {sid}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-xs font-semibold tracking-wider text-base-content/85 uppercase">
            P6.06 Agency vs. Structure Hypotheses (H1–H4)
          </h4>
          <div className="mt-2 flex flex-col gap-2">
            {data.agency.hypothesisTests.map((h) => (
              <div key={h.id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-[11px]">
                <div className="flex items-center justify-between gap-1">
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
