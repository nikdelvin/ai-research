import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { useMemo, useState } from 'react'
import {
  CANONICAL_BSB_BASE,
  CANONICAL_SCENARIO_PRESETS,
  computeBeckerStiglerBowlesSanction,
  evaluateNowakEscapeRules,
  PHASE_META,
  presetToSimState,
  resolveEffectiveParams,
  simulateCoupledOdeRk4,
  solveCoupledReplicatorNiche,
  solveGaussianTraitCoupling,
  solveWeitzTilmanHopf
} from './evolutionary-engine'
import { dispatchEvolutionarySimChange, type EvolutionarySimState, type SimPresetKey, writeUrlParam } from './url-state'

interface ReplicatorSimulatorDeckProps {
  readonly data: EvolutionaryPayload
  readonly simState: EvolutionarySimState
  readonly onSimStateChange: (next: EvolutionarySimState) => void
}

export const ReplicatorSimulatorDeck = ({ data, simState, onSimStateChange }: ReplicatorSimulatorDeckProps) => {
  const [nowakB, setNowakB] = useState(4.0)
  const [nowakC, setNowakC] = useState(1.0)
  const [nowakR, setNowakR] = useState(0.25)
  const [nowakW, setNowakW] = useState(0.3)
  const [nowakQ, setNowakQ] = useState(0.3)
  const [nowakK, setNowakK] = useState(4)
  const [gMu, setGMu] = useState(0)
  const [gSigma, setGSigma] = useState(1)
  const [gTheta, setGTheta] = useState(1.2)

  const commit = (next: EvolutionarySimState): void => {
    onSimStateChange(next)
    writeUrlParam('preset', next.preset, 'scen4')
    writeUrlParam('fine', next.fine.toFixed(2), '3.50')
    writeUrlParam('sNet', next.sNet.toFixed(2), '0.55')
    writeUrlParam('gamma', next.gamma.toFixed(2), '0.08')
    writeUrlParam('omega', next.omegaOpenWeight.toFixed(2), '0.10')
    dispatchEvolutionarySimChange(next)
  }

  const patch = (partial: Partial<EvolutionarySimState>): void => {
    commit({ ...simState, ...partial, preset: 'custom' })
  }

  const loadPreset = (key: Exclude<SimPresetKey, 'custom'>): void => {
    commit(presetToSimState(key))
  }

  const bsb = useMemo(
    () => computeBeckerStiglerBowlesSanction({ ...CANONICAL_BSB_BASE, fine: simState.fine }),
    [simState.fine]
  )
  const effParams = useMemo(() => resolveEffectiveParams(simState), [simState])
  const sol = useMemo(() => solveCoupledReplicatorNiche(effParams), [effParams])
  const rk4 = useMemo(
    () => simulateCoupledOdeRk4(effParams, simState.x0, simState.e0, simState.dt, simState.steps),
    [effParams, simState.x0, simState.e0, simState.dt, simState.steps]
  )
  const nowak = useMemo(
    () =>
      evaluateNowakEscapeRules({
        benefit: nowakB,
        cost: nowakC,
        openWeightCompression: simState.omegaOpenWeight,
        kinR: nowakR,
        directW: nowakW,
        indirectQ: nowakQ,
        networkK: nowakK
      }),
    [nowakB, nowakC, simState.omegaOpenWeight, nowakR, nowakW, nowakQ, nowakK]
  )
  const gaussian = useMemo(
    () =>
      solveGaussianTraitCoupling({
        mu: gMu,
        sigma: gSigma,
        omega: 1.5,
        h2Culture: 0.5,
        thetaTarget: gTheta,
        thresholdMean: 0.25,
        thresholdSigmaSweep: [0.5, 1.0, 1.5]
      }),
    [gMu, gSigma, gTheta]
  )
  const wtDemo = useMemo(
    () =>
      solveWeitzTilmanHopf({
        thetaW: 2,
        gamma: simState.gamma,
        uC0: -1,
        uD0: 0,
        uC1: 1.5,
        uD1: 0,
        selfFeedbackSigmaX: 0.6,
        resourceFrictionDeltaN: 0.4
      }),
    [simState.gamma]
  )

  const phaseMeta = PHASE_META[sol.phase]

  return (
    <div className="flex flex-col gap-5">
      {/* Presets + Sliders + Live Jacobian */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-base-content">
                Coupled Replicator–Niche Simulator (SPEC §9.6)
              </h3>
              <p className="font-mono-tabular text-[11px] text-base-content/55">
                dx/dt = x(1−x)[g0 + gx·x + alpha_E·E] · dE/dt = gamma(x − E)
              </p>
            </div>
            <span className={`badge badge-sm font-mono-tabular ${phaseMeta.badgeClass}`}>{phaseMeta.label}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['scen1', 'scen2', 'scen3', 'scen4', 'scen5'] as const).map((key) => {
              const p = CANONICAL_SCENARIO_PRESETS[key]
              return (
                <button
                  key={key}
                  type="button"
                  className={`btn btn-xs font-mono-tabular ${simState.preset === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => loadPreset(key)}
                >
                  {p.shortLabel}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-3 border-y border-base-content/10 py-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                className="toggle toggle-xs toggle-primary"
                checked={simState.coupleFine}
                onChange={(e) => patch({ coupleFine: e.target.checked })}
              />
              <span className="font-mono-tabular text-base-content/80">
                Couple Becker–Stigler–Bowles Fine F → s_net
              </span>
            </label>
            {simState.coupleFine && bsb.inCrowdingOutBackfireZone && (
              <span className="badge badge-error badge-xs font-mono-tabular">BACKFIRE s_net &lt; 0</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
            {simState.coupleFine ? (
              <label className="flex flex-col gap-1">
                <span className="flex justify-between font-mono-tabular text-[11px]">
                  <span>Statutory Fine F</span>
                  <span className="text-primary">
                    {simState.fine.toFixed(2)} (s_net={bsb.netSanction.toFixed(3)})
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={0.05}
                  value={simState.fine}
                  onChange={(e) => patch({ fine: Number(e.target.value) })}
                  className="range range-xs range-primary"
                />
              </label>
            ) : (
              <label className="flex flex-col gap-1">
                <span className="flex justify-between font-mono-tabular text-[11px]">
                  <span>Direct Net Sanction s_net</span>
                  <span className="text-primary">{simState.sNet.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={-0.5}
                  max={2.0}
                  step={0.02}
                  value={simState.sNet}
                  onChange={(e) => patch({ sNet: Number(e.target.value) })}
                  className="range range-xs range-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Open-Weight Compression omega_ow</span>
                <span className="text-accent">{simState.omegaOpenWeight.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.01}
                value={simState.omegaOpenWeight}
                onChange={(e) => patch({ omegaOpenWeight: Number(e.target.value) })}
                className="range range-xs range-accent"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Niche Feedback alpha_E</span>
                <span className="text-secondary">{simState.alphaNiche.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-2.5}
                max={1.2}
                step={0.05}
                value={simState.alphaNiche}
                onChange={(e) => patch({ alphaNiche: Number(e.target.value) })}
                className="range range-xs range-secondary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Niche Timescale gamma</span>
                <span className="text-warning">{simState.gamma.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0.02}
                max={1.0}
                step={0.02}
                value={simState.gamma}
                onChange={(e) => patch({ gamma: Number(e.target.value) })}
                className="range range-xs range-warning"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Arbitrage Rent deltaPi_arb</span>
                <span>{simState.deltaPiArbitrage.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0.1}
                max={1.5}
                step={0.05}
                value={simState.deltaPiArbitrage}
                onChange={(e) => patch({ deltaPiArbitrage: Number(e.target.value) })}
                className="range range-xs"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Conformist Bias mu_conf</span>
                <span>{simState.muConformist.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={1.0}
                step={0.05}
                value={simState.muConformist}
                onChange={(e) => patch({ muConformist: Number(e.target.value) })}
                className="range range-xs"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Initial x0 / E0</span>
                <span>
                  ({simState.x0.toFixed(2)}, {simState.e0.toFixed(2)})
                </span>
              </span>
              <div className="flex gap-2">
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={simState.x0}
                  onChange={(e) => patch({ x0: Number(e.target.value) })}
                  className="range range-xs w-1/2"
                />
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={simState.e0}
                  onChange={(e) => patch({ e0: Number(e.target.value) })}
                  className="range range-xs w-1/2"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-mono-tabular text-[11px]">
                <span>Coop Surplus kappa_coop / deltaTR</span>
                <span>
                  {simState.kappaCoop.toFixed(2)} / {simState.deltaTR.toFixed(2)}
                </span>
              </span>
              <div className="flex gap-2">
                <input
                  type="range"
                  min={0}
                  max={1.0}
                  step={0.05}
                  value={simState.kappaCoop}
                  onChange={(e) => patch({ kappaCoop: Number(e.target.value) })}
                  className="range range-xs w-1/2"
                />
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.05}
                  value={simState.deltaTR}
                  onChange={(e) => patch({ deltaTR: Number(e.target.value) })}
                  className="range range-xs w-1/2"
                />
              </div>
            </label>
          </div>
        </div>

        {/* Live Readout Panel */}
        <div className="flex flex-col gap-2.5 border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
          <h4 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Closed-Form & RK4 Readout
          </h4>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <span className="text-base-content/55">g(0,0) / g(1,1)</span>
            <span className="text-right">
              {sol.g0.toFixed(3)} / {sol.g1.toFixed(3)}
            </span>
            <span className="text-base-content/55">Power-ESS (0,0)</span>
            <span className={`text-right ${sol.powerEssStable ? 'text-error' : 'text-accent'}`}>
              {sol.powerEssStable ? 'STABLE' : 'unstable'}
            </span>
            <span className="text-base-content/55">Coop-ESS (1,1)</span>
            <span className={`text-right ${sol.coopEssStable ? 'text-accent' : 'text-error'}`}>
              {sol.coopEssStable ? 'STABLE' : 'unstable'}
            </span>
            <span className="text-base-content/55">Separatrix x*</span>
            <span className="text-right">
              {sol.interiorTippingXCrit !== null ? sol.interiorTippingXCrit.toFixed(4) : 'none'}
            </span>
            <span className="text-base-content/55">Hopf gamma_ceil</span>
            <span className="text-right text-secondary">
              {sol.gammaHopfCeiling !== null ? sol.gammaHopfCeiling.toFixed(4) : 'none'}
            </span>
            <span className="text-base-content/55">RK4 final (x, E)</span>
            <span className="text-right text-primary">
              ({rk4.finalX.toFixed(4)}, {rk4.finalE.toFixed(4)})
            </span>
            <span className="text-base-content/55">RK4 amplitudeX</span>
            <span className="text-right">{rk4.amplitudeX.toFixed(4)}</span>
            <span className="text-base-content/55">Interior Tr / Det</span>
            <span className="text-right">
              {sol.jacobianInterior
                ? `${sol.jacobianInterior.trace.toFixed(3)} / ${sol.jacobianInterior.determinant.toFixed(3)}`
                : 'n/a'}
            </span>
            <span className="text-base-content/55">Weitz–Tilman demo</span>
            <span className="text-right">{wtDemo.regime}</span>
          </div>
          <div className="mt-1 border-t border-base-content/10 pt-2 text-[10px] text-base-content/55">
            BSB thresholds: F* = {(bsb.breakEvenFineFStar ?? 0).toFixed(4)} · F_esc ={' '}
            {(bsb.escapeFineRequired ?? 0).toFixed(4)} · pooledScore = null
          </div>
        </div>
      </div>

      {/* Nowak 5-Rules + Gaussian Inverse-Mills */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-semibold text-base-content">
              Nowak (2006) 5-Rules Cooperative Escape Checker
            </h4>
            <span className="badge badge-outline badge-xs font-mono-tabular">
              c_eff = {nowak.effectiveCost.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono-tabular text-[11px]">
            <label className="flex flex-col gap-0.5">
              <span>b: {nowakB.toFixed(1)}</span>
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={nowakB}
                onChange={(e) => setNowakB(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>c: {nowakC.toFixed(1)}</span>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.1}
                value={nowakC}
                onChange={(e) => setNowakC(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>deg k: {nowakK}</span>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={nowakK}
                onChange={(e) => setNowakK(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>kin r: {nowakR.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.05}
                value={nowakR}
                onChange={(e) => setNowakR(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>direct w: {nowakW.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                value={nowakW}
                onChange={(e) => setNowakW(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>indir q: {nowakQ.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                value={nowakQ}
                onChange={(e) => setNowakQ(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px] sm:grid-cols-4">
            {[
              { name: 'Kin (rb>c)', ok: nowak.kinHolds },
              { name: 'Direct (w>c/b)', ok: nowak.directHolds },
              { name: 'Indirect (q>c/b)', ok: nowak.indirectHolds },
              { name: 'Network (b/c>k)', ok: nowak.networkHolds }
            ].map((rule) => (
              <div
                key={rule.name}
                className={`border px-2 py-1.5 text-center ${rule.ok ? 'border-accent/40 text-accent' : 'border-error/40 text-error'}`}
              >
                <div>{rule.name}</div>
                <div className="font-bold">{rule.ok ? 'HOLDS' : 'FAILS'}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-semibold text-base-content">
              Gaussian Tail Selection & Granovetter Cascade
            </h4>
            <span className="badge badge-outline badge-xs font-mono-tabular">
              Price–Lande Δμ = +{gaussian.priceLandeDeltaMu.toFixed(4)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono-tabular text-[11px]">
            <label className="flex flex-col gap-0.5">
              <span>μ: {gMu.toFixed(1)}</span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.1}
                value={gMu}
                onChange={(e) => setGMu(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>σ: {gSigma.toFixed(1)}</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={gSigma}
                onChange={(e) => setGSigma(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>θ: {gTheta.toFixed(1)}</span>
              <input
                type="range"
                min={0.2}
                max={2.4}
                step={0.1}
                value={gTheta}
                onChange={(e) => setGTheta(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px] sm:grid-cols-4">
            {gaussian.upperTailTournaments.map((t) => (
              <div key={t.label} className="border border-base-content/10 bg-base-100/50 px-2 py-1 text-center">
                <div className="text-[10px] text-base-content/55">{t.label}</div>
                <div className="font-bold text-primary">+{t.standardizedShiftSigma.toFixed(3)}σ</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 font-mono-tabular text-[10px] text-base-content/65">
            {gaussian.granovetterSweep.map((g) => (
              <span key={g.thresholdSigma}>
                σ={g.thresholdSigma.toFixed(1)}→r*={g.eqFromZero.toFixed(4)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* P9.05 H1–H5 & CE1–CE6 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-sm font-semibold text-base-content">
            P9.05 Hypotheses (H1–H5) · Bidirectional Falsification
          </h4>
          {data.analysis.hypotheses.map((h) => (
            <details key={h.id} className="collapse collapse-arrow border border-base-content/10 bg-base-100/40">
              <summary className="collapse-title py-2 text-xs font-medium">
                <span className="font-mono-tabular mr-2 font-bold text-primary">{h.id}</span>
                <span className="badge badge-xs badge-outline font-mono-tabular mr-2">{h.verdict}</span>
                {h.title}
              </summary>
              <div className="collapse-content flex flex-col gap-1.5 text-[11px] text-base-content/80">
                <p>
                  <strong className="text-base-content">Evidence:</strong> {h.empiricalEvidence}
                </p>
                <p>
                  <strong className="text-warning">Counter-evidence:</strong> {h.steelmannedCounterEvidence}
                </p>
                <p>
                  <strong className="text-accent">Bull falsification:</strong> {h.bullFalsification2027To2035}
                </p>
                <p>
                  <strong className="text-error">Bear confirmation:</strong> {h.bearConfirmation2027To2035}
                </p>
              </div>
            </details>
          ))}
        </div>

        <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4">
          <h4 className="font-display text-sm font-semibold text-base-content">
            Six Steelmanned Counter-Evidence Pillars (CE1–CE6)
          </h4>
          {data.analysis.sixCounterEvidencePillars.map((ce) => (
            <div key={ce.id} className="border border-base-content/10 bg-base-100/40 p-2.5 text-[11px]">
              <div className="font-semibold text-base-content">{ce.title}</div>
              <p className="mt-1 text-base-content/75">{ce.summary}</p>
              <div className="font-mono-tabular mt-1 text-[10px] text-base-content/50">
                {ce.keyCitations.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
