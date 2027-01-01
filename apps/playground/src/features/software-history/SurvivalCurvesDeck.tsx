import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { useMemo, useState } from 'react'
import {
  CURRENT_TIER_ORDER,
  computeAiVsWebMobileComparison,
  computeCohortLeftTruncationAndManski,
  computeEndOfLifeTierSurvival,
  computeExogenousOwnershipSurvival,
  INIT_REGIME_ORDER,
  REGIME_LABELS,
  SEGMENT_LABELS,
  TIER_LABELS,
  unpackCohort
} from './software-history-engine'
import { PSI_VALUES, type PsiParam, writeUrlParam } from './url-state'

interface SurvivalCurvesDeckProps {
  readonly data: SoftwareHistoryPayload
  readonly psi: PsiParam
  readonly onPsiChange: (psi: PsiParam) => void
}

export const SurvivalCurvesDeck = ({ data, psi, onPsiChange }: SurvivalCurvesDeckProps) => {
  const [tieMode, setTieMode] = useState<'efron' | 'breslow'>('efron')
  const cohortRows = useMemo(() => unpackCohort(data.cohort, data.dicts), [data])
  const truncManski = useMemo(() => computeCohortLeftTruncationAndManski(cohortRows), [cohortRows])
  const exoOwn = useMemo(() => computeExogenousOwnershipSurvival(cohortRows), [cohortRows])
  const eolOwn = useMemo(() => computeEndOfLifeTierSurvival(cohortRows), [cohortRows])
  const aiComp = useMemo(() => computeAiVsWebMobileComparison(cohortRows), [cohortRows])
  const psiNum = Number(psi)
  const contam = data.analysis.retrospectiveEraContaminationAudit

  return (
    <div className="flex flex-col gap-4">
      <div className="border border-error/40 bg-error/10 p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tabular font-semibold uppercase text-error">
            Outcome-Contamination Guard: era_class=&apos;pre_ai&apos; Banned from Survival Plots
          </span>
          <span className="badge badge-outline badge-xs font-mono-tabular border-error/50 text-error">
            pre_ai: {contam.preAiTotal} rows ({contam.preAiActive} active / {contam.preAiZombie} zombie)
          </span>
        </div>
        <p className="mt-1 text-base-content/85">{contam.warning}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">
              Left-Truncation Sensitivity (ψ Infant-Mortality Multiplier)
            </h3>
            <div className="flex items-center gap-1">
              {PSI_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`btn btn-xs font-mono-tabular ${psi === val ? 'btn-warning' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    onPsiChange(val)
                    writeUrlParam('psi', val, '1')
                  }}
                >
                  ψ={val}×
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {truncManski.leftTruncationEpochs.map((ep) => {
              const pt = ep.sweeps.find((s) => s.psi === psiNum) ?? ep.sweeps[0]
              return (
                <div key={ep.epoch} className="border border-base-content/10 bg-base-300/40 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular">
                    <span className="font-semibold text-primary">
                      {ep.epoch} (n={ep.n}, obs early deaths={ep.observedEarlyDeaths})
                    </span>
                    <span className="text-[10px] text-base-content/55">{ep.basis}</span>
                  </div>
                  <div className="font-mono-tabular mt-2 flex flex-wrap items-center gap-4">
                    <span>
                      Obs S({ep.tau}): <strong>{ep.observedSurvivalAtTau?.toFixed(4) ?? 'null'}</strong>
                    </span>
                    <span>
                      At ψ={psiNum}×: <strong className="text-warning">{pt?.survivalAtTau.toFixed(4)}</strong> (
                      {pt?.deltaVsObservedPp.toFixed(2)} pp, +{pt?.extraInfantDeaths} infant deaths)
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Manski Partial-ID Bounds on Undated Zombies (n={data.meta.undatedZombieCount})
          </h3>
          <p className="font-mono-tabular mt-0.5 text-[10px] text-base-content/60">
            Best case: zombies censored alive · Worst case: death at floor(lifespan / 2).
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] uppercase text-base-content/55">
                  <th>Stratum</th>
                  <th className="text-right">n</th>
                  <th className="text-right">Zomb.</th>
                  <th className="text-right">S(20) Worst</th>
                  <th className="text-right">S(20) Best</th>
                  <th className="text-right">Width</th>
                </tr>
              </thead>
              <tbody>
                {truncManski.manskiZombieBounds.map((b) => {
                  const h20 = b.horizons.find((h) => h.horizon === 20)
                  return (
                    <tr key={b.stratum} className="border-base-content/10">
                      <td className="text-base-content/90">
                        {b.stratum === 'all_cohort' ? 'All Cohort' : (SEGMENT_LABELS[b.stratum] ?? b.stratum)}
                      </td>
                      <td className="text-right">{b.n}</td>
                      <td className="text-right text-warning">{b.zombieCount}</td>
                      <td className="text-right">{h20?.worstCaseSurvival?.toFixed(4) ?? 'null'}</td>
                      <td className="text-right">{h20?.bestCaseSurvival?.toFixed(4) ?? 'null'}</td>
                      <td className="text-right text-primary">
                        {h20?.intervalWidthPp !== null && h20?.intervalWidthPp !== undefined
                          ? `${h20.intervalWidthPp.toFixed(2)} pp`
                          : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            End-of-Life Artifact vs. Exogenous t=0 Ownership Ranking
          </h3>
          <p className="font-mono-tabular mt-0.5 text-[10px] text-base-content/60">
            {data.analysis.endOfLifeRevocabilitySummary.offlineToTetheredOrCloudCount}/
            {data.analysis.endOfLifeRevocabilitySummary.offlineStartCount} (
            {data.analysis.endOfLifeRevocabilitySummary.offlineErosionPct}%) offline eroded rightward vs{' '}
            {data.analysis.endOfLifeRevocabilitySummary.cloudToOfflineReverseCount}/
            {data.analysis.endOfLifeRevocabilitySummary.cloudStartCount} cloud→offline reversals.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="border border-error/30 bg-error/5 p-3 font-mono-tabular text-xs">
              <div className="text-[10px] uppercase text-error">Biased Current Tier S(20)</div>
              {CURRENT_TIER_ORDER.map((t) => (
                <div key={t} className="mt-1 flex justify-between">
                  <span>{TIER_LABELS[t]}</span>
                  <strong>{eolOwn[t]?.horizons.find((h) => h.horizon === 20)?.survival?.toFixed(4)}</strong>
                </div>
              ))}
            </div>
            <div className="border border-success/30 bg-success/5 p-3 font-mono-tabular text-xs">
              <div className="text-[10px] uppercase text-success">Exogenous t=0 Regime S(20)</div>
              {INIT_REGIME_ORDER.map((r) => (
                <div key={r} className="mt-1 flex justify-between">
                  <span>{REGIME_LABELS[r]?.split(' ')[0]}</span>
                  <strong>{exoOwn[r]?.horizons.find((h) => h.horizon === 20)?.survival?.toFixed(4)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            AI-Native (2022–2026) vs. 2008–2021 Web/Mobile
          </h3>
          <div className="font-mono-tabular mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="text-[10px] text-base-content/55">AI-Native (n={aiComp.aiNative2022Plus.n})</div>
              <div>
                S(1):{' '}
                <strong>{aiComp.aiNative2022Plus.horizons.find((h) => h.horizon === 1)?.survival?.toFixed(4)}</strong>
              </div>
              <div>
                S(3):{' '}
                <strong>{aiComp.aiNative2022Plus.horizons.find((h) => h.horizon === 3)?.survival?.toFixed(4)}</strong>
              </div>
              <div>
                S(5+): <span className="text-warning">null (maxT={aiComp.aiNative2022Plus.maxObservedT} yr)</span>
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="text-[10px] text-base-content/55">
                Web/Mobile 08–21 (n={aiComp.webMobile2008To2021.n})
              </div>
              <div>
                S(1):{' '}
                <strong>
                  {aiComp.webMobile2008To2021.horizons.find((h) => h.horizon === 1)?.survival?.toFixed(4)}
                </strong>
              </div>
              <div>
                S(3):{' '}
                <strong>
                  {aiComp.webMobile2008To2021.horizons.find((h) => h.horizon === 3)?.survival?.toFixed(4)}
                </strong>
              </div>
              <div>
                τ=3: χ²={aiComp.logRankTau3.chi2.toFixed(2)} (p={aiComp.logRankTau3.pValue.toFixed(4)}) · τ=4: χ²=
                {aiComp.logRankTau4.chi2.toFixed(2)} (p={aiComp.logRankTau4.pValue.toFixed(4)})
              </div>
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono-tabular text-[10px] uppercase text-base-content/55">
              5 Same-Year Zero-Duration Exits (Floored at 0.5 yr)
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {data.meta.sameYearZeroExits.map((id) => (
                <span key={id} className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                  {id}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Cox Proportional Hazards Models (3 Models · Breslow / Efron &amp; Time-Split LRT)
          </h3>
          <div className="flex items-center gap-1">
            {(['efron', 'breslow'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`btn btn-xs font-mono-tabular uppercase ${tieMode === m ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => setTieMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {data.analysis.coxModels.map((mod) => {
            const fit = tieMode === 'efron' ? mod.efron : mod.breslow
            return (
              <div
                key={mod.modelName}
                className="border border-base-content/10 bg-base-300/40 p-3 font-mono-tabular text-xs"
              >
                <div className="font-semibold text-primary">{mod.modelName.replace(/_/g, ' ')}</div>
                <div className="mt-1 text-[10px] text-base-content/60">
                  LRT χ²={fit.lrtChi2.toFixed(2)} (df={fit.lrtDf}, p={fit.lrtPValue.toFixed(4)}) · Split ≤
                  {mod.timeSplitCutoff}y: p=
                  {mod.earlyWindowEfron.lrtPValue.toFixed(4)} vs &gt;{mod.timeSplitCutoff}y: p=
                  {mod.lateWindowEfron.lrtPValue.toFixed(4)}
                </div>
                <div className="mt-2 flex flex-col gap-1">
                  {fit.coefficients.map((c) => (
                    <div key={c.name} className="flex justify-between text-[11px]">
                      <span className="truncate pr-2 text-base-content/80">{c.name}</span>
                      <span>
                        HR <strong>{c.hazardRatio.toFixed(2)}</strong>
                        {c.pValue !== null ? ` (p=${c.pValue.toFixed(4)})` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">P10.09 Hypotheses (H1–H5)</h3>
          <div className="mt-2 flex flex-col gap-2">
            {data.analysis.hypotheses.map((h) => (
              <div key={h.id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono-tabular">
                  <span className="font-semibold text-primary">{h.id}</span>
                  <span className="badge badge-outline badge-xs">{h.status}</span>
                </div>
                <p className="mt-1 text-base-content/90">{h.claim}</p>
                <p className="font-mono-tabular mt-1 text-[10px] text-base-content/65">{h.keyStatistic}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Six Counter-Evidence Pillars (CE1–CE6)
          </h3>
          <div className="mt-2 flex flex-col gap-2">
            {data.analysis.sixCounterEvidencePillars.map((ce) => (
              <div key={ce.id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-xs">
                <div className="font-mono-tabular text-[11px] font-semibold text-warning">
                  CE{ce.id} · {ce.title}
                </div>
                <p className="mt-1 text-base-content/80">{ce.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
