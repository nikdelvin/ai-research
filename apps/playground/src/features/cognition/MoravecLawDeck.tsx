import type { CognitionPayload } from '@data/builders/cognition'
import { useMemo, useState } from 'react'
import {
  analyzeSubsystemSubset,
  EVOLUTIONARY_CLASS_META,
  formatCompactYears,
  POLARITY_META,
  sourceArchiveHref,
  unpackSubsystems
} from './cognition-engine'
import {
  dispatchCognitionParamsChange,
  EVOLUTIONARY_CLASS_FILTERS,
  type EvolutionaryClassFilter,
  ONSET_BOUNDS,
  type OnsetBound,
  writeUrlParam
} from './url-state'

interface MoravecLawDeckProps {
  readonly data: CognitionPayload
  readonly selectedSubsystemId: string
  readonly onsetBound: OnsetBound
  readonly onSelectSubsystem: (id: string) => void
  readonly onOnsetBoundChange: (bound: OnsetBound) => void
}

const VERDICT_BADGE: Readonly<Record<string, string>> = {
  supported: 'badge-success',
  mixed_conditional: 'badge-warning',
  partial_or_contested: 'badge-warning'
}

export const MoravecLawDeck = ({
  data,
  selectedSubsystemId,
  onsetBound,
  onSelectSubsystem,
  onOnsetBoundChange
}: MoravecLawDeckProps) => {
  const [clsFilter, setClsFilter] = useState<EvolutionaryClassFilter>('all')
  const [droppedIds, setDroppedIds] = useState<readonly string[]>([])

  const subsystems = useMemo(() => unpackSubsystems(data.subsystems, data.dicts), [data.subsystems, data.dicts])
  const droppedSet = useMemo(() => new Set(droppedIds), [droppedIds])

  const liveStats = useMemo(
    () => analyzeSubsystemSubset(subsystems, onsetBound, droppedSet, clsFilter),
    [subsystems, onsetBound, droppedSet, clsFilter]
  )

  const selected = useMemo(
    () => subsystems.find((s) => s.id === selectedSubsystemId) ?? subsystems[0],
    [subsystems, selectedSubsystemId]
  )

  const er = data.analysis.evolutionaryRecency
  const r2b = data.analysis.ring2bEmbodiedVlaCoupling
  const h1to4 = data.analysis.hypotheses.filter((h) => h.id !== 'H5')

  const toggleDrop = (id: string): void => {
    setDroppedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleBound = (bound: OnsetBound): void => {
    onOnsetBoundChange(bound)
    writeUrlParam('onsetBound', bound, 'mid')
    dispatchCognitionParamsChange({ onsetBound: bound })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
                Interactive Subset &amp; Leave-One-Out Inverse-Moravec Calculator
              </h2>
              <p className="font-mono-tabular text-[11px] text-base-content/55">
                Recalculates rank &amp; 1-factor OLS live in pure TS (pooledInverseMoravecScore === null).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ONSET_BOUNDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`btn btn-xs font-mono-tabular uppercase ${onsetBound === b ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => handleBound(b)}
                >
                  {b}
                </button>
              ))}
              {droppedIds.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs font-mono-tabular text-warning"
                  onClick={() => setDroppedIds([])}
                >
                  Reset ({droppedIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {EVOLUTIONARY_CLASS_FILTERS.map((cls) => (
              <button
                key={cls}
                type="button"
                className={`btn btn-xs font-mono-tabular ${clsFilter === cls ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => setClsFilter(cls)}
              >
                {cls === 'all' ? 'All Classes (12)' : EVOLUTIONARY_CLASS_META[cls].shortLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Active n</div>
              <div className="font-mono-tabular text-base font-bold text-base-content">{liveStats.n} / 12</div>
            </div>
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Spearman ρ</div>
              <div className="font-mono-tabular text-base font-bold text-primary">
                {liveStats.spearman >= 0 ? `+${liveStats.spearman.toFixed(4)}` : liveStats.spearman.toFixed(4)}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Kendall τb</div>
              <div className="font-mono-tabular text-base font-bold text-base-content">
                {liveStats.kendallTauB >= 0 ? `+${liveStats.kendallTauB.toFixed(4)}` : liveStats.kendallTauB.toFixed(4)}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Pearson r</div>
              <div className="font-mono-tabular text-base font-bold text-base-content">
                {liveStats.pearson >= 0 ? `+${liveStats.pearson.toFixed(4)}` : liveStats.pearson.toFixed(4)}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">1-Factor R²</div>
              <div className="font-mono-tabular text-base font-bold text-accent">
                {liveStats.ols1Factor ? liveStats.ols1Factor.r2.toFixed(4) : 'n/a'}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/50 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50 uppercase">LOO Range</div>
              <div className="font-mono-tabular text-xs font-bold text-base-content">
                {liveStats.n >= 3
                  ? `[${liveStats.leaveOneOut.minRho.toFixed(3)}, ${liveStats.leaveOneOut.maxRho.toFixed(3)}]`
                  : 'n/a'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {subsystems.map((sub) => {
              const isDropped = droppedSet.has(sub.id)
              const isSelected = selected?.id === sub.id
              const pol = POLARITY_META[sub.moravecPolarity]
              return (
                <div
                  key={sub.id}
                  className={`flex items-center justify-between gap-2 border px-2 py-1.5 text-xs ${isSelected ? 'border-primary/60 bg-primary/10' : 'border-base-content/10 bg-base-100/40'} ${isDropped ? 'opacity-45' : ''}`}
                >
                  <label className="flex min-w-0 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-xs"
                      checked={!isDropped}
                      onChange={() => toggleDrop(sub.id)}
                      aria-label={`Include ${sub.name} in Inverse-Moravec subset`}
                    />
                    <button
                      type="button"
                      className="truncate text-left font-medium text-base-content hover:text-primary"
                      onClick={() => onSelectSubsystem(sub.id)}
                    >
                      {sub.name}
                    </button>
                  </label>
                  <span
                    className="badge badge-xs font-mono-tabular shrink-0 border-0 text-neutral-950"
                    style={{ backgroundColor: pol.color }}
                  >
                    {formatCompactYears(sub.onsetMid)}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-5">
          {selected && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                      {selected.id}
                    </span>
                    <span
                      className="badge badge-xs font-mono-tabular border-0 text-neutral-950"
                      style={{ backgroundColor: POLARITY_META[selected.moravecPolarity].color }}
                    >
                      {POLARITY_META[selected.moravecPolarity].shortLabel}
                    </span>
                    <span className="badge badge-ghost badge-xs font-mono-tabular">
                      {EVOLUTIONARY_CLASS_META[selected.evolutionaryClass].shortLabel}
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-base-content">{selected.name}</h3>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div className="border border-base-content/10 bg-base-100/40 p-2">
                  <dt className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Onset Range</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base-content">
                    {formatCompactYears(selected.onsetLow)}–{formatCompactYears(selected.onsetHigh)} (mid{' '}
                    {formatCompactYears(selected.onsetMid)})
                  </dd>
                </div>
                <div className="border border-base-content/10 bg-base-100/40 p-2">
                  <dt className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Latency / Linked BW</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base-content">
                    {selected.latencyMidMs !== null ? `${selected.latencyMidMs} ms` : 'null'} · {selected.pairedBwCount}{' '}
                    paired / {selected.humanOnlyBwCount} base
                  </dd>
                </div>
                <div className="border border-base-content/10 bg-base-100/40 p-2">
                  <dt className="font-mono-tabular text-[10px] text-base-content/50 uppercase">Effective Bits/s</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base-content">
                    {selected.effectiveBitsPerSec !== null ? `${selected.effectiveBitsPerSec} bits/s` : 'null (honest)'}
                  </dd>
                </div>
                <div className="border border-base-content/10 bg-base-100/40 p-2">
                  <dt className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                    Metabolic % (non-add)
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 text-base-content">
                    {selected.metabolicPowerSharePct !== null ? `${selected.metabolicPowerSharePct}%` : 'null (honest)'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-1.5 text-xs">
                <p className="text-base-content/80">
                  <span className="font-semibold text-base-content">Region:</span> {selected.neuroanatomicalRegion}
                </p>
                <p className="text-base-content/80">
                  <span className="font-semibold text-base-content">AI Analog:</span> {selected.closestAiAnalog}
                </p>
                <p className="text-base-content/70">
                  <span className="font-semibold text-base-content">Plasticity &amp; Limits:</span>{' '}
                  {selected.plasticityNotes}
                </p>
              </div>

              <div className="flex flex-wrap gap-1">
                {selected.sourceIds.map((sid) => (
                  <a
                    key={sid}
                    href={sourceArchiveHref(sid)}
                    className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary hover:bg-primary/15"
                    data-astro-prefetch
                  >
                    {sid}
                  </a>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              OLS Model Boundary Audit (6/2/4 vs 4-Row Strict)
            </h3>
            <span className="badge badge-warning badge-xs font-mono-tabular">Collinearity</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono-tabular text-xs">
            <div className="border border-base-content/10 bg-base-100/40 p-2">
              <div className="text-[10px] text-base-content/50">1-Factor Onset</div>
              <div className="font-bold text-base-content">R² = {(er.ols1FactorOnset?.r2 ?? 0).toFixed(4)}</div>
              <div className="text-[10px] text-base-content/60">p = {(er.ols1FactorOnset?.pSlope ?? 0).toFixed(6)}</div>
            </div>
            <div className="border border-warning/30 bg-warning/5 p-2">
              <div className="text-[10px] text-base-content/50">2-Factor (6/2/4)</div>
              <div className="font-bold text-warning">R² = {(er.ols2FactorOnsetAndPhysical?.r2 ?? 0).toFixed(4)}</div>
              <div className="text-[10px] text-base-content/60">
                β_phys p = {(er.ols2FactorOnsetAndPhysical?.pValues[2] ?? 0).toFixed(6)}
              </div>
            </div>
            <div className="border border-accent/30 bg-accent/5 p-2">
              <div className="text-[10px] text-base-content/50">4-Row Strict Motor</div>
              <div className="font-bold text-accent">
                R² = {(er.ols2FactorStrictMotorSensitivity?.r2 ?? 0).toFixed(4)}
              </div>
              <div className="text-[10px] text-base-content/60">
                β_motor p = {(er.ols2FactorStrictMotorSensitivity?.pValues[2] ?? 0).toFixed(4)}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/40 p-2">
              <div className="text-[10px] text-base-content/50">3-Factor Collinearity</div>
              <div className="font-bold text-base-content">
                R² = {(er.ols3FactorCollinearityCheck?.r2 ?? 0).toFixed(4)}
              </div>
              <div className="text-[10px] text-base-content/60">
                β_gen p = {(er.ols3FactorCollinearityCheck?.pValues[2] ?? 0).toFixed(4)}
              </div>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-base-content/65">{er.ols2FactorClassBoundaryNote}</p>
        </div>

        <div className="border border-base-content/10 bg-base-200/75 p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              Ring 2B Embodied VLA &amp; Moravec 2.0 Reality Strip
            </h3>
            <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
              {r2b.vlaTotalCount} VLAs · {r2b.humanoidCount} humanoids
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="border border-base-content/10 bg-base-100/40 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50">Teleop Disclosed</div>
              <div className="font-mono-tabular text-sm font-bold text-base-content">
                {r2b.teleopDisclosedCount}/{r2b.vlaTotalCount} ({r2b.teleopDisclosedPct}%)
              </div>
              <div className="font-mono-tabular text-[10px] text-base-content/60">
                {r2b.teleopHoursMin}–{r2b.teleopHoursMax?.toLocaleString('en-US')} h
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/40 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/50">Sim Hours Disclosed</div>
              <div className="font-mono-tabular text-sm font-bold text-base-content">
                {r2b.simDisclosedCount}/{r2b.vlaTotalCount} ({r2b.simDisclosedPct}%)
              </div>
              <div className="font-mono-tabular text-[10px] text-base-content/60">
                {r2b.simMaxRatioModelId}: {r2b.simMaxRatioX}×
              </div>
            </div>
            <div className="border border-warning/30 bg-warning/5 p-2">
              <div className="font-mono-tabular text-[10px] text-warning">Continuous Interv. %</div>
              <div className="font-mono-tabular text-sm font-bold text-warning">
                {r2b.continuousInterventionDisclosedCount}/{r2b.vlaTotalCount} (0.0%)
              </div>
              <div className="font-mono-tabular text-[10px] text-base-content/60">Honest unreported wall</div>
            </div>
            <div className="border border-error/30 bg-error/5 p-2">
              <div className="font-mono-tabular text-[10px] text-error">Optimus Claim/Audit</div>
              <div className="font-mono-tabular text-sm font-bold text-error">
                {r2b.optimusClaimToVerifiedRatio?.toLocaleString('en-US')}×
              </div>
              <div className="font-mono-tabular text-[10px] text-base-content/60">
                {r2b.humanoidBatteryHoursMin}–{r2b.humanoidBatteryHoursMax}h · {r2b.humanoidHandDofMin}–
                {r2b.humanoidHandDofMax} DoF
              </div>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {r2b.pairedDualSystemLoops.map((loop) => (
              <span
                key={loop.id}
                className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent"
              >
                {loop.id}: {loop.semanticHz}→{loop.motorHz} Hz ({loop.ratioX}×)
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4">
        <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
          P8.05 Hypothesis Verdicts (H1–H4) · Bidirectional 2027–2035 Falsification
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {h1to4.map((h) => (
            <article
              key={h.id}
              className="flex flex-col gap-1.5 border border-base-content/10 bg-base-100/40 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display font-semibold text-base-content">
                  {h.id} · {h.title}
                </span>
                <span className={`badge badge-xs font-mono-tabular ${VERDICT_BADGE[h.verdict] ?? 'badge-ghost'}`}>
                  {h.verdict}
                </span>
              </div>
              <p className="text-base-content/75">{h.empiricalEvidence}</p>
              <p className="text-[11px] text-base-content/60">
                <span className="font-semibold text-warning">Counter:</span> {h.steelmannedCounterEvidence}
              </p>
              <p className="font-mono-tabular text-[10px] text-base-content/55">
                <span className="text-success">Bull falsifier:</span> {h.bullFalsification2027To2035}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
