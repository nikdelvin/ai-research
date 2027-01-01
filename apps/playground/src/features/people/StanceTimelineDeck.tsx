import type { PeoplePayload } from '@data/builders/people'
import { useMemo, useState } from 'react'
import {
  ALIGNMENT_META,
  filterStanceShifts,
  sourceArchiveHref,
  TOPIC_LABELS,
  unpackFigures,
  unpackStanceShifts
} from './people-engine'

interface StanceTimelineDeckProps {
  readonly data: PeoplePayload
  readonly onSelectFigure: (id: string) => void
}

export const StanceTimelineDeck = ({ data, onSelectFigure }: StanceTimelineDeckProps) => {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('all')
  const [alignment, setAlignment] = useState('all')
  const [stratum, setStratum] = useState('all')

  const figures = useMemo(() => unpackFigures(data.figures, data.dicts), [data.figures, data.dicts])
  const shifts = useMemo(() => unpackStanceShifts(data.stanceShifts, data.dicts), [data.stanceShifts, data.dicts])
  const figureMap = useMemo(() => new Map(figures.map((f) => [f.id, f])), [figures])

  const filtered = useMemo(
    () => filterStanceShifts(shifts, query, topic, alignment, stratum, figureMap),
    [alignment, figureMap, query, shifts, stratum, topic]
  )

  const [acad, comm] = data.stances.institutionalRoleSplit
  const [revClaim, conClaim] = data.stances.crossRingCouplings.claimAudits
  const [revDeal, conDeal] = data.stances.crossRingCouplings.governanceAndFinancing
  const hubs = data.stances.crossRingCouplings.networkHubs

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert border border-warning/35 bg-warning/10 py-2 text-xs text-base-content/90">
        <span className="font-mono-tabular">
          pooledCrossTopicHypocrisyScore = null · Longitudinal stated-vs-revealed comparisons never aggregate into a
          scalar score. {data.stances.crossRingCouplings.claimAuditMappingNote}
        </span>
      </div>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="border border-base-content/10 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-base-content/55 uppercase">
            Institutional Gradient
          </div>
          <div className="mt-1 text-base font-bold text-success">
            Acad: {acad.counts.reversed_or_diverged}/{acad.shiftCount} (0%)
          </div>
          <div className="text-base font-bold text-error">
            Comm: {comm.counts.reversed_or_diverged}/{comm.shiftCount} ({comm.counts.reversedOrDivergedPct}%)
          </div>
          <div className="mt-1 text-[10px] text-base-content/55">
            China control: 0/{hubs.chinaControlShifts.shiftCount} rev.
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-base-content/55 uppercase">
            Network Hub Coupling
          </div>
          <div className="mt-1 text-base font-bold text-error">
            Top-15 Hubs: {hubs.top15HubShifts.reversed_or_diverged}/{hubs.top15HubShifts.total} (
            {hubs.top15HubShifts.reversedOrDivergedPct}%)
          </div>
          <div className="text-base font-bold text-warning">
            Non-Hubs: {hubs.nonHubShifts.reversed_or_diverged}/{hubs.nonHubShifts.total} (
            {hubs.nonHubShifts.reversedOrDivergedPct}%)
          </div>
          <div className="mt-1 text-[10px] text-base-content/55">
            Avg deg: {hubs.top15HubAvgDegree} vs {hubs.nonHubAvgDegree}
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-base-content/55 uppercase">
            v_claim_audits Coupling
          </div>
          <div className="mt-1 text-base font-bold text-error">
            Rev Orgs: {revClaim.inflated_or_cherrypicked + revClaim.falsified}/{revClaim.totalClaims} (
            {revClaim.inflatedOrFalsifiedSharePct}%)
          </div>
          <div className="text-base font-bold text-success">
            Cons Orgs: {conClaim.inflated_or_cherrypicked + conClaim.falsified}/{conClaim.totalClaims} (
            {conClaim.inflatedOrFalsifiedSharePct}%)
          </div>
          <div className="mt-1 text-[10px] text-base-content/55">xAI (8 claims) excluded from Tesla</div>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-3 font-mono-tabular text-xs">
          <div className="font-display text-[10px] tracking-wider text-base-content/55 uppercase">
            P4.17 Structured Deals
          </div>
          <div className="mt-1 text-base font-bold text-warning">Rev Orgs: {revDeal.totalMatchedDeals} deals</div>
          <div className="text-[11px] text-base-content/70">
            {revDeal.reverseAcquihireDeals} acq · {revDeal.secondaryInsiderDeals} sec ·{' '}
            {revDeal.circularEquityComputeDeals} circ
          </div>
          <div className="mt-1 text-[10px] text-base-content/55">
            Cons Orgs: {conDeal.totalMatchedDeals} ({conDeal.reverseAcquihireDeals}/{conDeal.secondaryInsiderDeals}/
            {conDeal.circularEquityComputeDeals})
          </div>
        </div>
      </section>

      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Stated-vs-Revealed Shift Cards ({filtered.length}/{shifts.length})
          </h3>
          <span className="font-mono-tabular text-[11px] text-base-content/60">
            {data.meta.shiftShaAnchoredCount}/{data.meta.shiftCount} SHA-anchored · {data.meta.shiftAllShaVerifiedCount}{' '}
            all-SHA · {data.meta.shiftPartialShaCount} partial WAF-403
          </span>
        </div>

        <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leader, catalyst, stance..."
            className="input input-xs input-bordered font-mono-tabular"
            aria-label="Search stance shifts"
          />
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter shifts by topic"
          >
            <option value="all">All 7 topics</option>
            {data.dicts.topics.map((t) => (
              <option key={t} value={t}>
                {TOPIC_LABELS[t]} ({data.stances.byTopic[t]})
              </option>
            ))}
          </select>
          <select
            value={alignment}
            onChange={(e) => setAlignment(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter shifts by alignment"
          >
            <option value="all">All 3 alignments</option>
            {data.dicts.alignments.map((a) => (
              <option key={a} value={a}>
                {ALIGNMENT_META[a].label} ({data.stances.byAlignment[a]})
              </option>
            ))}
          </select>
          <select
            value={stratum}
            onChange={(e) => setStratum(e.target.value)}
            className="select select-xs select-bordered font-mono-tabular"
            aria-label="Filter shifts by stratum"
          >
            <option value="all">All strata</option>
            <option value="academic">Academic / Safety (12)</option>
            <option value="commercial">Commercial / CapEx (69)</option>
            <option value="china">China Control (4)</option>
          </select>
        </div>

        <div className="grid max-h-[540px] grid-cols-1 gap-2 overflow-y-auto pr-1 lg:grid-cols-2">
          {filtered.map((s) => {
            const fig = figureMap.get(s.figureId)
            const partialSha = s.verifiedShaCount < s.sourceCount
            return (
              <div key={s.shiftId} className="border border-base-content/10 bg-base-300/35 p-3 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <button
                    type="button"
                    className="link link-hover font-display text-xs font-semibold text-primary"
                    onClick={() => onSelectFigure(s.figureId)}
                  >
                    {fig?.fullName ?? s.figureId}
                  </button>
                  <div className="flex items-center gap-1">
                    <span className="badge badge-ghost badge-xs font-mono-tabular">{TOPIC_LABELS[s.topic]}</span>
                    <span
                      className={`badge badge-xs font-mono-tabular ${ALIGNMENT_META[s.revealedActionAlignment].badgeClass}`}
                    >
                      {ALIGNMENT_META[s.revealedActionAlignment].label}
                    </span>
                    {partialSha && (
                      <span className="badge badge-warning badge-outline badge-xs font-mono-tabular">
                        SHA {s.verifiedShaCount}/{s.sourceCount}
                      </span>
                    )}
                  </div>
                </div>
                <div className="font-mono-tabular mt-1 text-[10px] text-base-content/55">
                  {s.earlierDate} → {s.laterDate} ({s.shiftSpanYears ?? '—'} yr) · Catalyst: {s.catalystEvent}
                </div>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <div className="border-l-2 border-base-content/25 pl-2">
                    <div className="font-mono-tabular text-[9px] text-base-content/45 uppercase">Earlier Stated</div>
                    <p className="text-base-content/75">{s.earlierStatedPosition}</p>
                  </div>
                  <div
                    className="border-l-2 pl-2"
                    style={{ borderColor: ALIGNMENT_META[s.revealedActionAlignment].color }}
                  >
                    <div className="font-mono-tabular text-[9px] text-base-content/45 uppercase">Later / Revealed</div>
                    <p className="text-base-content/85">{s.laterStatedOrRevealedPosition}</p>
                  </div>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {s.sourceIds.map((sid) => (
                    <a
                      key={sid}
                      href={sourceArchiveHref(sid)}
                      className="badge badge-outline badge-xs font-mono-tabular text-[9px]"
                      data-astro-prefetch
                    >
                      {sid}
                    </a>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <h4 className="font-display text-xs font-semibold tracking-wider text-base-content/85 uppercase">
          P6.05 Stance-Shift Hypothesis Tests (H1–H3)
        </h4>
        <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-3">
          {data.stances.hypothesisTests.map((h) => (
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
              <p className="font-mono-tabular mt-1 text-[10px] text-base-content/50">
                Falsifier: {h.falsificationTrigger}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
