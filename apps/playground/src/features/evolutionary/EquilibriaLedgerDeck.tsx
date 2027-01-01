import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { useMemo, useState } from 'react'
import {
  DOMAIN_SCALE_LABELS,
  filterCases,
  POLARITY_META,
  sourceArchiveHref,
  unpackCases,
  unpackMilestones
} from './evolutionary-engine'

interface EquilibriaLedgerDeckProps {
  readonly data: EvolutionaryPayload
  readonly scaleFilter: string
  readonly polarityFilter: string
  readonly selectedCaseId: string
  readonly onFilterChange: (patch: {
    readonly scale?: string
    readonly polarity?: string
    readonly caseId?: string
  }) => void
}

export const EquilibriaLedgerDeck = ({
  data,
  scaleFilter,
  polarityFilter,
  selectedCaseId,
  onFilterChange
}: EquilibriaLedgerDeckProps) => {
  const [lmFilter, setLmFilter] = useState('all')
  const [gammaFilter, setGammaFilter] = useState('all')
  const [statutoryOnly, setStatutoryOnly] = useState(false)
  const [oscillatoryOnly, setOscillatoryOnly] = useState(false)
  const [query, setQuery] = useState('')

  const cases = useMemo(() => unpackCases(data.cases, data.dicts), [data.cases, data.dicts])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data.milestones, data.dicts])

  const filtered = useMemo(
    () =>
      filterCases(cases, query, {
        scale: scaleFilter,
        polarity: polarityFilter,
        lm: lmFilter,
        gamma: gammaFilter,
        statutoryOnly,
        oscillatoryOnly
      }),
    [cases, query, scaleFilter, polarityFilter, lmFilter, gammaFilter, statutoryOnly, oscillatoryOnly]
  )

  const activeCase = useMemo(
    () => cases.find((c) => c.caseId === selectedCaseId) ?? filtered[0] ?? cases[0],
    [cases, filtered, selectedCaseId]
  )

  const mech = data.mechanism

  return (
    <div className="flex flex-col gap-4">
      {/* Multi-facet filter bar */}
      <div className="flex flex-wrap items-center gap-2 border border-base-content/10 bg-base-200/75 p-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 21 cases…"
          className="input input-xs input-bordered font-mono-tabular w-40"
          aria-label="Search equilibria case ledger"
        />
        <select
          value={scaleFilter}
          onChange={(e) => onFilterChange({ scale: e.target.value })}
          className="select select-xs select-bordered font-mono-tabular"
        >
          <option value="all">All Scales (6)</option>
          {Object.entries(DOMAIN_SCALE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          value={polarityFilter}
          onChange={(e) => onFilterChange({ polarity: e.target.value })}
          className="select select-xs select-bordered font-mono-tabular"
        >
          <option value="all">All Polarities (7/7/7)</option>
          <option value="power_ess_lock_in">Power-ESS Lock-In</option>
          <option value="cooperative_or_commons_equilibrium">Cooperative / Commons</option>
          <option value="contested_mixed_regime">Contested Mixed</option>
        </select>
        <select
          value={lmFilter}
          onChange={(e) => setLmFilter(e.target.value)}
          className="select select-xs select-bordered font-mono-tabular"
        >
          <option value="all">All L-M Degrees</option>
          <option value="3rd_degree">3rd_degree</option>
          <option value="2nd_3rd_mixed">2nd_3rd_mixed</option>
          <option value="2nd_degree">2nd_degree</option>
          <option value="1st_degree">1st_degree</option>
          <option value="counter_lock_in">counter_lock_in</option>
        </select>
        <select
          value={gammaFilter}
          onChange={(e) => setGammaFilter(e.target.value)}
          className="select select-xs select-bordered font-mono-tabular"
        >
          <option value="all">All Timescales</option>
          <option value="fast">fast</option>
          <option value="medium">medium</option>
          <option value="slow">slow</option>
          <option value="coupled_slow_fast">coupled_slow_fast</option>
        </select>
        <label className="flex cursor-pointer items-center gap-1 font-mono-tabular text-[11px]">
          <input
            type="checkbox"
            className="checkbox checkbox-xs checkbox-accent"
            checked={statutoryOnly}
            onChange={(e) => setStatutoryOnly(e.target.checked)}
          />
          Statutory
        </label>
        <label className="flex cursor-pointer items-center gap-1 font-mono-tabular text-[11px]">
          <input
            type="checkbox"
            className="checkbox checkbox-xs checkbox-secondary"
            checked={oscillatoryOnly}
            onChange={(e) => setOscillatoryOnly(e.target.checked)}
          />
          Oscillatory
        </label>
        <span className="font-mono-tabular ml-auto text-[11px] text-base-content/55">
          {filtered.length} / {cases.length} cases
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Case grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:col-span-2">
          {filtered.map((c) => {
            const pMeta = POLARITY_META[c.polarity]
            const selected = activeCase?.caseId === c.caseId
            return (
              <button
                key={c.caseId}
                type="button"
                className={`flex flex-col gap-1.5 border p-3 text-left transition-colors ${selected ? 'border-primary/70 bg-base-200' : 'border-base-content/10 bg-base-200/70 hover:border-base-content/30'}`}
                onClick={() => onFilterChange({ caseId: c.caseId })}
              >
                <div className="flex flex-wrap items-center gap-1">
                  <span className={`badge badge-xs font-mono-tabular ${pMeta.badgeClass}`}>{pMeta.shortLabel}</span>
                  <span className="badge badge-xs badge-outline font-mono-tabular">{c.lmLockInDegree}</span>
                  <span className="badge badge-xs badge-ghost font-mono-tabular">{c.gammaTimescaleBucket}</span>
                </div>
                <div className="font-display text-xs font-semibold text-base-content">{c.title}</div>
                <div className="font-mono-tabular text-[10px] text-base-content/55">
                  {DOMAIN_SCALE_LABELS[c.domainScale] ?? c.domainScale} ·{' '}
                  {c.linkedOrgIds.length > 0 ? `${c.linkedOrgIds.length} orgs` : '[] (bio/cultural)'} ·{' '}
                  {c.sourceIds.length} src
                </div>
              </button>
            )
          })}
        </div>

        {/* Detail Drawer */}
        {activeCase && (
          <aside className="flex flex-col gap-2.5 border border-primary/25 bg-base-200/85 p-4 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`badge badge-xs font-mono-tabular ${POLARITY_META[activeCase.polarity].badgeClass}`}>
                {POLARITY_META[activeCase.polarity].label}
              </span>
              <span className="badge badge-xs badge-outline font-mono-tabular">{activeCase.evidenceTier}</span>
            </div>
            <h4 className="font-display text-sm font-semibold text-base-content">{activeCase.title}</h4>
            <p className="text-[11px] text-base-content/80">
              <strong className="text-base-content">Feedback:</strong> {activeCase.performativeFeedbackMechanism}
            </p>
            <p className="text-[11px] text-base-content/80">
              <strong className="text-base-content">Imitation channel:</strong>{' '}
              {activeCase.intergenerationalImitationChannel}
            </p>
            <p className="text-[11px] text-base-content/80">
              <strong className="text-base-content">Dominant strategy:</strong> {activeCase.dominantStrategyDescription}
            </p>
            <p className="text-[11px] text-base-content/80">
              <strong className="text-base-content">Empirical indicator:</strong> {activeCase.empiricalIndicatorSummary}
            </p>
            <p className="text-[11px] text-warning/90">
              <strong>Steelmanned counter:</strong> {activeCase.steelmannedCounterExplanation}
            </p>
            <p className="text-[11px] text-accent/90">
              <strong>Falsification:</strong> {activeCase.falsificationCondition}
            </p>
            <div className="font-mono-tabular text-[10px] text-base-content/60">
              Orgs:{' '}
              {activeCase.linkedOrgNames.length > 0
                ? activeCase.linkedOrgNames.join(', ')
                : '[] (honest empty: biological/cultural scale)'}
            </div>
            <div className="flex flex-wrap gap-1 pt-1">
              {activeCase.sourceIds.map((sid) => (
                <a
                  key={sid}
                  href={sourceArchiveHref(sid)}
                  className="badge badge-xs badge-ghost font-mono-tabular border border-base-content/15 hover:text-primary"
                  data-astro-prefetch
                >
                  {sid.replace(/^src-p903-/, '')}
                </a>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Mechanism Spotlight */}
      <div className="flex flex-col gap-2 border border-secondary/30 bg-base-200/75 p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-sm font-semibold text-base-content">{mech.name}</h4>
          <div className="flex gap-1">
            <span className="badge badge-xs badge-secondary font-mono-tabular">{mech.loopPolarity}</span>
            <span className="badge badge-xs badge-outline font-mono-tabular">{mech.empiricalStatus}</span>
            <span className="badge badge-xs badge-ghost font-mono-tabular">{mech.sourceIds.length} sources</span>
          </div>
        </div>
        <p className="text-base-content/80">{mech.mechanismSummary}</p>
        <p className="text-base-content/75">
          <strong className="text-base-content">Transmission:</strong> {mech.transmissionChannel}
        </p>
        <p className="font-mono-tabular text-[10px] text-base-content/60">
          Rings: {mech.sourceRings.join(', ')} → {mech.targetRings.join(', ')} · Blockers:{' '}
          {mech.linkedBlockerIds.join(', ')}
        </p>
      </div>

      {/* 16 Wave 1 Milestones */}
      <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4">
        <h4 className="font-display text-sm font-semibold text-base-content">
          Ring 3D Wave 1 Milestones ({milestones.length}, 2017–2024)
        </h4>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <div key={m.eventId} className="flex flex-col gap-1 border border-base-content/10 bg-base-100/40 p-2.5">
              <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                <span className="text-primary">{m.date}</span>
                <span className="text-base-content/50">{m.category}</span>
              </div>
              <div className="text-xs font-semibold text-base-content">{m.title}</div>
              <a
                href={sourceArchiveHref(m.sourceId)}
                className="font-mono-tabular text-[10px] text-accent hover:underline"
                data-astro-prefetch
              >
                {m.sourceId}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
