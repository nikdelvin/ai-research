import type { SynthesisPayload } from '@data/builders/synthesis'
import { useMemo } from 'react'
import {
  CANONICAL_REGIME_IDS,
  computeInteractiveBayesianTrack,
  getPriorVector,
  REGIME_CODE,
  REGIME_SHORT_LABELS
} from './synthesis-engine'
import {
  dispatchSynthesisBayesChange,
  type MechanismOverrideMode,
  SYNTHESIS_PRIOR_TRACKS,
  type SynthesisPriorTrack,
  writeUrlParam
} from './url-state'

interface BayesianRegimeLabProps {
  readonly data: SynthesisPayload
  readonly priorTrack: SynthesisPriorTrack
  readonly tau: number
  readonly modeOverrides: Readonly<Record<string, MechanismOverrideMode>>
  readonly onPriorChange: (track: SynthesisPriorTrack) => void
  readonly onTauChange: (tau: number) => void
  readonly onModesChange: (modes: Readonly<Record<string, MechanismOverrideMode>>) => void
}

const TRACK_LABELS: Readonly<Record<SynthesisPriorTrack, string>> = {
  uniform_all_10: 'Uniform [20%×5] · All 10 Loops',
  prereg_2030_post_p432: 'Locked P4.32 (2030) · 4 Post-P4.32',
  prereg_2040_post_p432: 'Locked P4.32 (2040) · 4 Post-P4.32'
}

const OVERRIDE_MODES: readonly MechanismOverrideMode[] = ['active', 'damped', 'reversed', 'disabled']

export const BayesianRegimeLab = ({
  data,
  priorTrack,
  tau,
  modeOverrides,
  onPriorChange,
  onTauChange,
  onModesChange
}: BayesianRegimeLabProps) => {
  const priorVec = useMemo(() => getPriorVector(data, priorTrack), [data, priorTrack])
  const liveTrack = useMemo(
    () => computeInteractiveBayesianTrack(data.mechanisms, priorVec, priorTrack, tau, modeOverrides),
    [data.mechanisms, priorVec, priorTrack, tau, modeOverrides]
  )

  const handleTrack = (next: SynthesisPriorTrack): void => {
    onPriorChange(next)
    writeUrlParam('prior', next, 'uniform_all_10')
    dispatchSynthesisBayesChange({ prior: next, tau, modes: modeOverrides })
  }

  const handleTau = (next: number): void => {
    onTauChange(next)
    writeUrlParam('tau', next.toFixed(2), data.meta.defaultTau.toFixed(2))
    dispatchSynthesisBayesChange({ prior: priorTrack, tau: next, modes: modeOverrides })
  }

  const handleMode = (mechId: string, mode: MechanismOverrideMode): void => {
    const next: Record<string, MechanismOverrideMode> = { ...modeOverrides, [mechId]: mode }
    if (mode === 'active') delete next[mechId]
    onModesChange(next)
    dispatchSynthesisBayesChange({ prior: priorTrack, tau, modes: next })
  }

  const resetAll = (): void => {
    onPriorChange('uniform_all_10')
    onTauChange(data.meta.defaultTau)
    onModesChange({})
    writeUrlParam('prior', 'uniform_all_10', 'uniform_all_10')
    writeUrlParam('tau', data.meta.defaultTau.toFixed(2), data.meta.defaultTau.toFixed(2))
    dispatchSynthesisBayesChange({ prior: 'uniform_all_10', tau: data.meta.defaultTau, modes: {} })
  }

  const postA = Math.max(liveTrack.posterior[0] ?? 1e-12, 1e-12)
  const oddsBA = (liveTrack.posterior[1] ?? 0) / postA
  const bfDA = liveTrack.bayesFactorsVsA[3] ?? 1

  return (
    <section className="flex flex-col gap-4 border border-base-content/10 bg-base-200/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-warning bg-warning/10 px-3 py-2 text-[11px]">
        <span className="text-base-content/90">
          <strong>Immutability Guard:</strong> {data.analysis.bayesian.immutabilityNote}
        </span>
        <span className="badge badge-outline badge-xs font-mono-tabular border-accent/60 text-accent">
          pooledCrossRingVerdictScore = null
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {SYNTHESIS_PRIOR_TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => handleTrack(track)}
              className={`btn btn-xs font-mono-tabular ${priorTrack === track ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
            >
              {TRACK_LABELS[track]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 font-mono-tabular text-xs text-base-content/80">
            <span>SafeBayes τ:</span>
            <input
              type="range"
              min={0.1}
              max={1.5}
              step={0.05}
              value={tau}
              onChange={(e) => handleTau(Number(e.target.value))}
              className="range range-xs range-primary w-32"
              aria-label="SafeBayes tempering tau"
            />
            <span className="w-10 text-right font-semibold text-primary">{tau.toFixed(2)}</span>
          </label>
          <button type="button" onClick={resetAll} className="btn btn-outline btn-xs font-mono-tabular">
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 font-mono-tabular text-xs">
        <div className="border border-base-content/10 bg-base-100/50 p-2.5">
          <div className="text-[10px] text-base-content/55 uppercase">Shannon Entropy H</div>
          <div className="text-sm font-semibold text-primary">{liveTrack.entropyBits.toFixed(4)} bits</div>
        </div>
        <div className="border border-base-content/10 bg-base-100/50 p-2.5">
          <div className="text-[10px] text-base-content/55 uppercase">KL Divergence D_KL</div>
          <div className="text-sm font-semibold text-secondary">{liveTrack.klDivergenceBits.toFixed(4)} bits</div>
        </div>
        <div className="border border-base-content/10 bg-base-100/50 p-2.5">
          <div className="text-[10px] text-base-content/55 uppercase">Posterior Odds B / A</div>
          <div className="text-sm font-semibold text-accent">{oddsBA.toFixed(2)}×</div>
        </div>
        <div className="border border-base-content/10 bg-base-100/50 p-2.5">
          <div className="text-[10px] text-base-content/55 uppercase">Bayes Factor D / A</div>
          <div className="text-sm font-semibold text-warning">{bfDA.toFixed(2)}×</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table table-xs font-mono-tabular">
          <thead>
            <tr className="text-[10px] text-base-content/55 uppercase">
              <th>Mechanism</th>
              <th>Eligibility</th>
              <th>w_eff</th>
              <th>Signed</th>
              <th>Counterfactual Mode</th>
            </tr>
          </thead>
          <tbody>
            {data.mechanisms.map((mech) => {
              const eligible = priorTrack === 'uniform_all_10' || mech.isPostP432
              const currentMode = modeOverrides[mech.id] ?? 'active'
              return (
                <tr key={mech.id} className={`border-base-content/10 ${eligible ? '' : 'opacity-45'}`}>
                  <td className="text-xs text-base-content/85">{mech.name}</td>
                  <td>
                    {mech.isPostP432 ? (
                      <span className="badge badge-xs bg-accent/20 text-accent">post-P4.32</span>
                    ) : (
                      <span className="badge badge-xs badge-ghost text-[9px]">≤P4.32</span>
                    )}
                  </td>
                  <td>{mech.weight.toFixed(3)}</td>
                  <td className="text-[10px]">
                    <span className="text-success">+{mech.favorsRegimeIds.map((r) => REGIME_CODE[r]).join('')}</span>{' '}
                    <span className="text-error">−{mech.opposesRegimeIds.map((r) => REGIME_CODE[r]).join('')}</span>
                  </td>
                  <td>
                    <div className="join">
                      {OVERRIDE_MODES.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          disabled={!eligible}
                          onClick={() => handleMode(mech.id, mode)}
                          className={`btn btn-xs join-item text-[9px] ${currentMode === mode ? 'btn-primary' : 'btn-ghost border border-base-content/10'}`}
                        >
                          {mode === 'damped' ? '0.5×' : mode}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {data.regimes.map((reg) => {
          const idx = CANONICAL_REGIME_IDS.indexOf(reg.id as (typeof CANONICAL_REGIME_IDS)[number])
          const postPct = idx >= 0 ? (liveTrack.posterior[idx] ?? 0) * 100 : 0
          const priorPct = idx >= 0 ? (liveTrack.prior[idx] ?? 0) * 100 : 0
          return (
            <article key={reg.id} className="flex flex-col gap-2 border border-base-content/10 bg-base-100/45 p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-tabular text-[11px] font-bold text-primary">
                  {REGIME_SHORT_LABELS[reg.id] ?? reg.code}
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-base-content">{postPct.toFixed(1)}%</span>
              </div>
              <div className="font-mono-tabular text-[10px] text-base-content/55">
                Prior {priorPct.toFixed(1)}% · {reg.horizonWindow}
              </div>
              <p className="text-[11px] leading-snug text-base-content/80">{reg.coreThesis}</p>
              <div className="mt-auto border-t border-base-content/10 pt-1.5 text-[10px]">
                <div className="font-mono-tabular text-success">
                  Confirming: {reg.confirmingSignalsByYear[0] ?? 'n/a'}
                </div>
                <div className="font-mono-tabular mt-0.5 text-error">
                  Falsifying: {reg.falsifyingSignalsByYear[0] ?? 'n/a'}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
