import { HudChart } from '@components/HudChart'
import type { TrajectoriesPayload } from '@data/builders/trajectories'
import type { EChartsOption } from 'echarts'
import { useMemo, useState } from 'react'
import {
  computeCompoundingHijack,
  computeCotAuditBudget,
  computeMaxPerStepAsr,
  computeSynthesisLeakage
} from './trajectories-engine'

interface SecurityMatrixDeckProps {
  readonly data: TrajectoriesPayload
}

export const SecurityMatrixDeck = ({ data }: SecurityMatrixDeckProps) => {
  const [stepAsrPct, setStepAsrPct] = useState(1)
  const [exposures, setExposures] = useState(50)
  const [riskBudgetPct, setRiskBudgetPct] = useState(5)

  const [baseRecallPct, setBaseRecallPct] = useState(95)
  const [opacityPct, setOpacityPct] = useState(25)
  const [targetMissPct, setTargetMissPct] = useState(5)

  const [coveragePct, setCoveragePct] = useState(98)
  const [evasionPct, setEvasionPct] = useState(5)
  const [benchtopPct, setBenchtopPct] = useState(5)

  const hijackRes = useMemo(() => computeCompoundingHijack(stepAsrPct / 100, exposures), [stepAsrPct, exposures])
  const asrCeiling = useMemo(() => computeMaxPerStepAsr(riskBudgetPct / 100, exposures), [riskBudgetPct, exposures])
  const cotRes = useMemo(
    () => computeCotAuditBudget(baseRecallPct / 100, opacityPct / 100, targetMissPct / 100),
    [baseRecallPct, opacityPct, targetMissPct]
  )
  const screenRes = useMemo(
    () => computeSynthesisLeakage(coveragePct, evasionPct, benchtopPct),
    [coveragePct, evasionPct, benchtopPct]
  )

  const threeClockOption = useMemo<EChartsOption>(
    () => ({
      animationDuration: 220,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll' },
      grid: { left: 120, right: 24, top: 52, bottom: 42 },
      xAxis: { type: 'value', name: 'Days', nameLocation: 'middle', nameGap: 24 },
      yAxis: {
        type: 'category',
        inverse: true,
        data: data.security.threeClock.map((c) => c.metricName.replaceAll('_', ' ').slice(0, 26)),
        axisLabel: { fontSize: 10 }
      },
      series: [
        {
          name: 'Empirical',
          type: 'bar',
          data: data.security.threeClock.map((c) => c.empiricalValue),
          itemStyle: { color: '#fb7185' }
        },
        {
          name: 'Baseline',
          type: 'bar',
          data: data.security.threeClock.map((c) => c.baselineValue),
          itemStyle: { color: '#94a3b8' }
        }
      ]
    }),
    [data.security.threeClock]
  )

  const idTaxOption = useMemo<EChartsOption>(
    () => ({
      animationDuration: 220,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll' },
      grid: { left: 48, right: 48, top: 52, bottom: 48 },
      xAxis: {
        type: 'category',
        data: data.security.idTax.map((t) => t.scenarioId.replaceAll('_', ' ').slice(0, 16)),
        axisLabel: { fontSize: 9, rotate: 14 }
      },
      yAxis: [
        { type: 'value', name: 'Breach (%)' },
        { type: 'value', name: '$/1k tx' }
      ],
      series: [
        {
          name: 'Residual Breach %',
          type: 'bar',
          data: data.security.idTax.map((t) => t.residualBreachRatePct),
          itemStyle: { color: '#fb7185' }
        },
        {
          name: 'Tax $/1k tx',
          type: 'line',
          yAxisIndex: 1,
          data: data.security.idTax.map((t) => t.verificationTaxUsdPerThousandTx),
          itemStyle: { color: '#22d3ee' }
        }
      ]
    }),
    [data.security.idTax]
  )

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert alert-warning alert-soft border border-warning/30 py-2.5 text-xs">
        <span className="font-mono-tabular">
          <strong className="uppercase">Defensive-Only Scope:</strong> {data.meta.defensiveSecurityNotice} Honest
          WAF-403 null SHAs: {data.meta.securityNullShaCount}/181 (3 weights · 1 CBRN · 2 ID/Mil).
        </span>
      </div>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.security.pillarSummary.map((p) => (
          <article key={p.pillarId} className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
                {p.stepId}
              </span>
              <span className="font-mono-tabular text-[10px] text-base-content/50">
                {p.domains.length} dom · {p.totalAudits} rows
              </span>
            </div>
            <h3 className="font-display text-xs font-semibold text-base-content">{p.label}</h3>
            <div className="grid grid-cols-3 gap-1.5 font-mono-tabular text-[10px]">
              <div className="border border-base-content/10 bg-base-300/45 px-2 py-1">
                <span className="text-base-content/50">Incidents</span>
                <p className={`text-sm font-bold ${p.incidentCount > 0 ? 'text-error' : 'text-base-content/65'}`}>
                  {p.incidentCount}
                </p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 px-2 py-1">
                <span className="text-base-content/50">Unsolved</span>
                <p className="text-sm font-bold text-warning">{p.unsolvedCount}</p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 px-2 py-1">
                <span className="text-base-content/50">Null SHA</span>
                <p className="text-sm font-bold text-base-content/70">{p.nullShaCount}</p>
              </div>
            </div>
            <p className="font-mono-tabular text-[10px] text-base-content/50">
              P:{p.partialCount} · S:{p.sandboxCount} · H:{p.hardenedCount}
            </p>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <HudChart
          option={threeClockOption}
          heightPx={260}
          title="Cyber Three-Clock Time Comparisons"
          subtitle="CISA KEV 8.11d window vs DBIR 43d remediation · matched day units."
          sourceBadge="analyze:cyber"
          ariaLabel="Cyber three-clock latency comparison"
          csvRows={data.security.threeClock.map((c) => ({
            metric: c.metricName,
            empirical_days: c.empiricalValue,
            baseline_days: c.baselineValue,
            ratio: c.ratioToBaseline
          }))}
          csvFilename="security-three-clock.csv"
        />
        <HudChart
          option={idTaxOption}
          heightPx={260}
          title="Identity Verification Tax vs Residual Breach"
          subtitle="FIDO2 + L2 cuts breach 1.75%→0.02% at $50→$850/1k tx."
          sourceBadge="analyze:identity-military"
          ariaLabel="Identity verification tax chart"
          csvRows={data.security.idTax.map((t) => ({
            scenario: t.scenarioId,
            breach_pct: t.residualBreachRatePct,
            tax_usd_per_1k: t.verificationTaxUsdPerThousandTx,
            c2pa_survival_pct: t.c2paSurvivalEffectivePct
          }))}
          csvFilename="security-identity-tax.csv"
        />
      </div>

      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
            Interactive Defensive Risk Calculators
          </h2>
          <p className="font-mono-tabular text-[11px] text-base-content/55">
            Exact closed-form parity with agentic-security, alignment-control &amp; cbrn-uplift analyzers
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-2.5 border border-base-content/10 bg-base-300/45 p-3">
            <h3 className="font-display text-xs font-semibold text-primary">1. Compounding Hijack · 1−(1−p)^n</h3>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Per-step ASR (p)</span>
                <span className="text-base-content">{stepAsrPct.toFixed(1)}%</span>
              </span>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={stepAsrPct}
                onChange={(e) => setStepAsrPct(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Untrusted exposures (n)</span>
                <span className="text-base-content">{exposures}</span>
              </span>
              <input
                type="range"
                min="1"
                max="100"
                step="1"
                value={exposures}
                onChange={(e) => setExposures(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Risk budget (τ)</span>
                <span className="text-base-content">{riskBudgetPct}%</span>
              </span>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={riskBudgetPct}
                onChange={(e) => setRiskBudgetPct(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-base-content/10 pt-2 font-mono-tabular text-[11px]">
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Session P</span>
                <p className="text-base font-bold text-error">{hijackRes.pct.toFixed(2)}%</p>
              </div>
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Ceiling p*</span>
                <p className="text-base font-bold text-success">{asrCeiling.maxAsrPct.toFixed(4)}%</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border border-base-content/10 bg-base-300/45 p-3">
            <h3 className="font-display text-xs font-semibold text-warning">2. CoT Opacity Audit Budget · B*</h3>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Base Recall (r)</span>
                <span className="text-base-content">{baseRecallPct}%</span>
              </span>
              <input
                type="range"
                min="50"
                max="99"
                step="1"
                value={baseRecallPct}
                onChange={(e) => setBaseRecallPct(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">CoT Opacity (o)</span>
                <span className="text-base-content">{opacityPct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="90"
                step="1"
                value={opacityPct}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Target Miss (τ)</span>
                <span className="text-base-content">{targetMissPct}%</span>
              </span>
              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={targetMissPct}
                onChange={(e) => setTargetMissPct(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-base-content/10 pt-2 font-mono-tabular text-[11px]">
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Eff. Recall</span>
                <p className="text-base font-bold text-info">{(cotRes.effectiveMonitorRecall * 100).toFixed(2)}%</p>
              </div>
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Required B*</span>
                <p className="text-base font-bold text-warning">
                  {(cotRes.requiredAuditFractionBStar * 100).toFixed(2)}%
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border border-base-content/10 bg-base-300/45 p-3">
            <h3 className="font-display text-xs font-semibold text-accent">3. DNA Synthesis Screening Leakage</h3>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Market Coverage</span>
                <span className="text-base-content">{coveragePct}%</span>
              </span>
              <input
                type="range"
                min="50"
                max="100"
                step="1"
                value={coveragePct}
                onChange={(e) => setCoveragePct(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Paraphrase Evasion</span>
                <span className="text-base-content">{evasionPct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="60"
                step="1"
                value={evasionPct}
                onChange={(e) => setEvasionPct(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-1 font-mono-tabular text-[10px]">
              <span className="flex justify-between">
                <span className="text-base-content/65">Benchtop Share</span>
                <span className="text-base-content">{benchtopPct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={benchtopPct}
                onChange={(e) => setBenchtopPct(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-base-content/10 pt-2 font-mono-tabular text-[11px]">
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Screened</span>
                <p className="text-base font-bold text-success">{screenRes.effectiveScreenedCapturePct.toFixed(2)}%</p>
              </div>
              <div>
                <span className="text-[9px] text-base-content/50 uppercase">Residual Leak</span>
                <p className="text-base font-bold text-error">{screenRes.totalResidualUnscreenedPct.toFixed(2)}%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-x-auto border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display mb-2 text-xs font-semibold tracking-wide text-base-content uppercase">
          C2 Decision Compression &amp; CBRN Kill-Chain Priors
        </h3>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>C2 Scenario</th>
                <th>Alerts/hr</th>
                <th>Deadline</th>
                <th>Feasibility</th>
                <th>Overload</th>
              </tr>
            </thead>
            <tbody>
              {data.security.c2Comp.map((c) => (
                <tr key={c.scenarioId} className="border-base-content/10">
                  <td className="text-base-content/80">{c.label}</td>
                  <td>{c.sensorAlertsPerHour}</td>
                  <td>{c.decisionDeadlineSeconds}s</td>
                  <td className={c.oversightFeasibilityRatio < 1 ? 'text-error' : 'text-success'}>
                    {c.oversightFeasibilityRatio.toFixed(2)}×
                  </td>
                  <td>
                    <span
                      className={`badge badge-xs ${c.rubberStampOverloadFlag ? 'badge-error badge-soft' : 'badge-success badge-soft'}`}
                    >
                      {c.rubberStampOverloadFlag ? 'Yes' : 'No'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="table table-xs font-mono-tabular text-[10px]">
            <thead>
              <tr className="text-base-content/50 uppercase">
                <th>CBRN Kill-Chain Prior</th>
                <th>P(End-to-End)</th>
                <th>Binding</th>
              </tr>
            </thead>
            <tbody>
              {data.security.cbrnKillChain.map((k) => (
                <tr key={k.scenarioId} className="border-base-content/10">
                  <td className="text-base-content/80">{k.label}</td>
                  <td className="text-warning">{k.pEndToEndPct.toFixed(4)}%</td>
                  <td>
                    <span className="badge badge-outline badge-xs">{k.bindingStage}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
