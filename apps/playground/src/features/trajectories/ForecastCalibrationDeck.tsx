import type { TrajectoriesPayload } from '@data/builders/trajectories'
import { useMemo, useState } from 'react'
import {
  computeBrierScore,
  computeBrierSkillScore,
  computeLogLoss,
  computeSensitivityRow,
  humanizeToken,
  unpackBaselineDivergences
} from './trajectories-engine'

interface ForecastCalibrationDeckProps {
  readonly data: TrajectoriesPayload
}

export const ForecastCalibrationDeck = ({ data }: ForecastCalibrationDeckProps) => {
  const defaultBaseRate = data.forecasts.retrospectiveCalibration.baseRate ?? 0.4231
  const [prob, setProb] = useState(0.75)
  const [outcome, setOutcome] = useState<0 | 1>(0)
  const [baseRate, setBaseRate] = useState(Number(defaultBaseRate.toFixed(2)))

  const liveBrier = useMemo(() => computeBrierScore(prob, outcome), [prob, outcome])
  const liveLogLoss = useMemo(() => computeLogLoss(prob, outcome), [prob, outcome])
  const liveBss = useMemo(() => computeBrierSkillScore(liveBrier, baseRate), [liveBrier, baseRate])
  const sensitivity = useMemo(() => computeSensitivityRow(outcome, baseRate, [0.7, 0.8, 0.9]), [outcome, baseRate])

  const divergences = useMemo(
    () => unpackBaselineDivergences(data.forecasts.divergences, data.dicts),
    [data.forecasts.divergences, data.dicts]
  )

  const cal = data.forecasts.retrospectiveCalibration
  const me = data.forecasts.murphyExact

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert alert-warning alert-soft border border-warning/35 py-2.5 text-xs">
        <span className="font-mono-tabular">
          <strong className="uppercase">Scope Notice:</strong> {data.meta.nonInvestmentAdviceNotice} Prospective
          preregistered forecasts ({data.meta.forecastPreregisteredCount}) remain <code>brier_score = null</code> (0/
          {data.meta.forecastPreregisteredCount} resolved).
        </span>
      </div>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              Interactive Proper-Scoring Sandbox
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Parity with forecast-scorer.ts · eps=1e-6 · compare vs Metaculus 0.043 / Lab 0.352
            </p>
          </div>

          <label className="flex flex-col gap-1 font-mono-tabular text-[11px]">
            <span className="flex justify-between">
              <span className="text-base-content/65">Forecast Probability (p)</span>
              <span className="font-bold text-primary">{prob.toFixed(3)}</span>
            </span>
            <input
              type="range"
              min="0.001"
              max="0.999"
              step="0.001"
              value={prob}
              onChange={(e) => setProb(Number(e.target.value))}
              className="range range-xs range-primary"
            />
          </label>

          <label className="flex flex-col gap-1 font-mono-tabular text-[11px]">
            <span className="flex justify-between">
              <span className="text-base-content/65">Climatology Base Rate (ȳ)</span>
              <span className="font-bold text-secondary">{baseRate.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0.05"
              max="0.95"
              step="0.01"
              value={baseRate}
              onChange={(e) => setBaseRate(Number(e.target.value))}
              className="range range-xs range-secondary"
            />
          </label>

          <div className="flex items-center gap-2 font-mono-tabular text-[11px]">
            <span className="text-base-content/65">Resolved Outcome (y):</span>
            <div className="join">
              <button
                type="button"
                className={`join-item btn btn-xs ${outcome === 0 ? 'btn-error' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => setOutcome(0)}
              >
                y = 0 (No)
              </button>
              <button
                type="button"
                className={`join-item btn btn-xs ${outcome === 1 ? 'btn-success' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => setOutcome(1)}
              >
                y = 1 (Yes)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-base-content/10 pt-3 font-mono-tabular">
            <div className="border border-base-content/10 bg-base-300/45 p-2">
              <span className="text-[9px] text-base-content/50 uppercase">Brier (p−y)²</span>
              <p className="text-lg font-bold text-primary">{liveBrier.toFixed(4)}</p>
            </div>
            <div className="border border-base-content/10 bg-base-300/45 p-2">
              <span className="text-[9px] text-base-content/50 uppercase">Log-Loss</span>
              <p className="text-lg font-bold text-warning">{liveLogLoss.toFixed(4)}</p>
            </div>
            <div className="border border-base-content/10 bg-base-300/45 p-2">
              <span className="text-[9px] text-base-content/50 uppercase">BSS</span>
              <p className={`text-lg font-bold ${(liveBss ?? 0) >= 0 ? 'text-success' : 'text-error'}`}>
                {liveBss !== null ? `${liveBss >= 0 ? '+' : ''}${liveBss.toFixed(3)}` : 'n/a'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-xs font-mono-tabular text-[10px]">
              <thead>
                <tr className="text-base-content/50 uppercase">
                  <th>Sensitivity p</th>
                  <th>Brier (y={outcome})</th>
                  <th>Log-Loss</th>
                  <th>BSS (ȳ={baseRate.toFixed(2)})</th>
                </tr>
              </thead>
              <tbody>
                {sensitivity.map((s) => (
                  <tr key={s.p} className="border-base-content/10">
                    <td className="font-semibold text-base-content">{s.p.toFixed(1)}</td>
                    <td>{s.brier.toFixed(4)}</td>
                    <td>{s.logLoss.toFixed(4)}</td>
                    <td className={(s.bss ?? 0) >= 0 ? 'text-success' : 'text-error'}>
                      {s.bss !== null ? `${s.bss >= 0 ? '+' : ''}${s.bss.toFixed(3)}` : 'n/a'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              Pooled Retrospective Calibration (n={cal.resolvedCount} External)
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Exact Murphy identity residual: {me?.checkResidual ?? 0} · parity err: {cal.maxBrierParityErr}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-xs font-mono-tabular text-[11px]">
              <thead>
                <tr className="text-[10px] text-base-content/50 uppercase">
                  <th>Forecaster Type</th>
                  <th>Total</th>
                  <th>Res.</th>
                  <th>Brier</th>
                  <th>Log-Loss</th>
                  <th>BSS</th>
                </tr>
              </thead>
              <tbody>
                {data.forecasts.byForecasterType.map((t) => (
                  <tr key={t.forecasterType} className="border-base-content/10">
                    <td className="font-semibold text-base-content">{humanizeToken(t.forecasterType)}</td>
                    <td>{t.count}</td>
                    <td>{t.resolvedCount}</td>
                    <td className="text-primary">
                      {t.meanBrierResolved !== null ? t.meanBrierResolved.toFixed(4) : 'null'}
                    </td>
                    <td>{t.meanLogLossResolved !== null ? t.meanLogLossResolved.toFixed(4) : 'null'}</td>
                    <td
                      className={
                        t.brierSkillScoreResolved === null
                          ? 'text-base-content/45'
                          : t.brierSkillScoreResolved >= 0
                            ? 'text-success'
                            : 'text-error'
                      }
                    >
                      {t.brierSkillScoreResolved !== null
                        ? `${t.brierSkillScoreResolved >= 0 ? '+' : ''}${t.brierSkillScoreResolved.toFixed(3)}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {me && (
            <div className="grid grid-cols-2 gap-2 border-t border-base-content/10 pt-2 font-mono-tabular text-[11px] sm:grid-cols-4">
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Mean BS</span>
                <p className="font-bold text-base-content">{me.meanBrier.toFixed(4)}</p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Reliability</span>
                <p className="font-bold text-error">{me.reliability.toFixed(4)}</p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Resolution</span>
                <p className="font-bold text-success">{me.resolution.toFixed(4)}</p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Uncertainty</span>
                <p className="font-bold text-info">{me.uncertainty.toFixed(4)}</p>
              </div>
            </div>
          )}

          <div className="border-t border-base-content/10 pt-2 font-mono-tabular text-[10px] text-base-content/50">
            Git SHA anchors ({data.forecasts.gitAnchors.length}):{' '}
            {data.forecasts.gitAnchors.map((sha) => sha.slice(0, 7)).join(' · ')}
          </div>
        </div>
      </section>

      <section className="overflow-x-auto border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display mb-2 text-xs font-semibold tracking-wide text-base-content uppercase">
          Top-15 Paired Preregistered − Baseline Probability Spreads ({divergences.length} Clusters)
        </h3>
        <table className="table table-xs font-mono-tabular text-[10px]">
          <thead>
            <tr className="text-base-content/50 uppercase">
              <th>Cluster</th>
              <th>Domain</th>
              <th>Prereg p</th>
              <th>Baseline</th>
              <th>Base p</th>
              <th>Δ (pre−base)</th>
            </tr>
          </thead>
          <tbody>
            {[...divergences]
              .sort((a, b) => Math.abs(b.deltaPreregMinusBaseline) - Math.abs(a.deltaPreregMinusBaseline))
              .slice(0, 15)
              .map((d) => (
                <tr key={`${d.clusterId}-${d.baselineForecastId}`} className="border-base-content/10">
                  <td className="text-base-content/85">{d.clusterId}</td>
                  <td className="text-base-content/60">{humanizeToken(d.forecastDomain)}</td>
                  <td className="text-primary">{d.preregisteredProb.toFixed(2)}</td>
                  <td className="text-base-content/70">
                    {d.baselineIssuerOrgId} · {humanizeToken(d.baselineForecasterType).slice(0, 12)}
                  </td>
                  <td>{d.baselineProb.toFixed(2)}</td>
                  <td className={d.deltaPreregMinusBaseline < 0 ? 'text-info' : 'text-warning'}>
                    {d.deltaPreregMinusBaseline >= 0 ? '+' : ''}
                    {d.deltaPreregMinusBaseline.toFixed(2)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
