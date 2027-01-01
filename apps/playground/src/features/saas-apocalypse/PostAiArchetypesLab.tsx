import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { useMemo } from 'react'
import {
  CANONICAL_PROFILES,
  computeKendallTau,
  computeParetoFrontier,
  computeSpearmanRho,
  normalizeWeights,
  runSimplexWeightSweep,
  scoreArchetypesWithWeights,
  softwareCohortHref,
  sourceArchiveHref,
  unpackAnalogs,
  unpackArchetypes,
  unpackFindings,
  unpackMilestones
} from './saas-apocalypse-engine'
import { dispatchSaasArchetypeSelect, type SaasProfileId, writeUrlParam } from './url-state'

interface PostAiArchetypesLabProps {
  readonly data: SaasApocalypsePayload
  readonly profile: SaasProfileId
  readonly weights: readonly [number, number, number, number]
  readonly selectedArchId: string
  readonly onChange: (patch: {
    profile?: SaasProfileId
    weights?: readonly [number, number, number, number]
    archetypeId?: string
  }) => void
}

const CRITERIA_LABELS = [
  { key: 'wCode', label: 'Code Insulation', color: 'range-primary' },
  { key: 'wMoat', label: 'Non-Code Moat', color: 'range-accent' },
  { key: 'wOwn', label: 'Ownership Resilience', color: 'range-secondary' },
  { key: 'wDist', label: 'Distribution / CAC', color: 'range-warning' }
] as const

export const PostAiArchetypesLab = ({ data, profile, weights, selectedArchId, onChange }: PostAiArchetypesLabProps) => {
  const archetypes = useMemo(() => unpackArchetypes(data.archetypes, data.dicts), [data])
  const analogs = useMemo(() => unpackAnalogs(data.analogs, data.dicts), [data])
  const analogById = useMemo(() => new Map(analogs.map((a) => [a.product_id, a])), [analogs])
  const findings = useMemo(() => unpackFindings(data.findings, data.dicts), [data])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data])
  const pareto = useMemo(() => computeParetoFrontier(archetypes), [archetypes])
  const smaa = useMemo(() => runSimplexWeightSweep(archetypes, 0.05, 0.05), [archetypes])
  const scored = useMemo(() => scoreArchetypesWithWeights(archetypes, weights), [archetypes, weights])
  const equalScored = useMemo(() => scoreArchetypesWithWeights(archetypes, [0.25, 0.25, 0.25, 0.25]), [archetypes])

  const rankCorr = useMemo(() => {
    const mapCur = new Map(scored.map((s) => [s.id, s.score]))
    const mapEq = new Map(equalScored.map((s) => [s.id, s.score]))
    const vCur = archetypes.map((a) => mapCur.get(a.id) ?? 0)
    const vEq = archetypes.map((a) => mapEq.get(a.id) ?? 0)
    return {
      spearman: computeSpearmanRho(vCur, vEq),
      kendall: computeKendallTau(vCur, vEq)
    }
  }, [archetypes, scored, equalScored])

  const normW = normalizeWeights(weights)
  const paretoSet = new Set(pareto.paretoOptimalIds)
  const smaaMap = new Map(smaa.archetypes.map((s) => [s.id, s]))
  const activeArch = archetypes.find((a) => a.id === selectedArchId) ?? archetypes[0]
  const fc = data.analysis.forecastScorecard
  const m = data.meta

  const applyProfile = (profId: string, w: readonly [number, number, number, number]): void => {
    const pId = profId as SaasProfileId
    writeUrlParam('profile', pId, 'equal_25_25_25_25')
    writeUrlParam('wCode', w[0].toFixed(2), '0.25')
    writeUrlParam('wMoat', w[1].toFixed(2), '0.25')
    writeUrlParam('wOwn', w[2].toFixed(2), '0.25')
    writeUrlParam('wDist', w[3].toFixed(2), '0.25')
    onChange({ profile: pId, weights: w })
    dispatchSaasArchetypeSelect({ profile: pId, weights: w })
  }

  const updateSlider = (idx: number, val: number): void => {
    const nextRaw: [number, number, number, number] = [weights[0], weights[1], weights[2], weights[3]]
    nextRaw[idx] = val
    const nextNorm = normalizeWeights(nextRaw)
    applyProfile('custom', nextNorm)
  }

  const selectArchetype = (id: string): void => {
    writeUrlParam('archetypeId', id, 'arch-embedded-transaction-rail')
    onChange({ archetypeId: id })
    dispatchSaasArchetypeSelect({ archetypeId: id })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">4-Weight Post-AI Archetype Scorer</h3>
            <span className="badge badge-soft badge-primary badge-xs font-mono-tabular">
              ρ={rankCorr.spearman.toFixed(3)} · τ-b={rankCorr.kendall.toFixed(3)} vs Equal
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {CANONICAL_PROFILES.map((p) => (
              <button
                key={p.profileId}
                type="button"
                onClick={() => applyProfile(p.profileId, p.weights)}
                className={`btn btn-xs font-mono-tabular text-[10px] ${profile === p.profileId ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2.5 font-mono-tabular text-xs">
            {CRITERIA_LABELS.map((c, idx) => (
              <label key={c.key} className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>{c.label}</span>
                  <span className="text-base-content">{((normW[idx] ?? 0.25) * 100).toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={normW[idx] ?? 0.25}
                  onChange={(e) => updateSlider(idx, Number(e.target.value))}
                  className={`range range-xs ${c.color}`}
                />
              </label>
            ))}
          </div>
          <p className="font-mono-tabular mt-3 text-[10px] text-base-content/55">
            Note: <code>regulated_liability_verification</code> (2028_2031) and <code>physical_hardware_coupled</code>{' '}
            (2030_2035) tie identically at vector <code>[5,5,3,4]</code> — linear scores ignore inventory/FDA shocks.
          </p>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">Pareto & SMAA Matrix (5/9 Optimal)</h3>
            <span className="badge badge-ghost badge-xs font-mono-tabular">N={smaa.gridCount} simplex</span>
          </div>
          <div className="overflow-x-auto mt-2">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] uppercase text-base-content/55">
                  <th>#</th>
                  <th>Archetype</th>
                  <th>Score</th>
                  <th>Vec</th>
                  <th>P(#1)</th>
                  <th>P(Last)</th>
                </tr>
              </thead>
              <tbody>
                {scored.map((s) => {
                  const sm = smaaMap.get(s.id)
                  const isSel = s.id === selectedArchId
                  return (
                    <tr
                      key={s.id}
                      onClick={() => selectArchetype(s.id)}
                      className={`cursor-pointer border-base-content/10 ${isSel ? 'bg-primary/10' : 'hover:bg-base-300/40'}`}
                    >
                      <td className="font-bold">#{s.rank}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <span className={s.isNegativeControl ? 'text-error font-semibold' : 'text-base-content'}>
                            {s.name.slice(0, 26)}
                          </span>
                          {paretoSet.has(s.id) && (
                            <span className="badge badge-soft badge-success badge-xs text-[9px]">P</span>
                          )}
                          {s.isNegativeControl && (
                            <span className="badge badge-soft badge-error badge-xs text-[9px]">CTRL</span>
                          )}
                        </div>
                      </td>
                      <td>{s.score.toFixed(2)}</td>
                      <td className="text-base-content/60">[{s.vector.join(',')}]</td>
                      <td>{sm ? `${(sm.pFirst * 100).toFixed(1)}%` : '—'}</td>
                      <td className={(sm?.pLast ?? 0) > 0.5 ? 'text-error font-bold' : ''}>
                        {sm ? `${(sm.pLast * 100).toFixed(1)}%` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {activeArch && (
        <section className="border border-base-content/15 bg-base-200/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-base-content">
                {activeArch.name}
                {activeArch.isNegativeControl && (
                  <span className="ml-2 badge badge-soft badge-error badge-xs">Negative Control</span>
                )}
              </h3>
              <p className="font-mono-tabular text-[11px] text-base-content/60">
                Horizon: {activeArch.targetHorizonWindow} · Channel: {activeArch.distributionChannel} · Analogs:{' '}
                {activeArch.activeOrAcquiredCount}/{activeArch.analogCount} active/acquired (
                {activeArch.offlinePerpetualCount} offline perpetual)
              </p>
            </div>
            <span className="badge badge-outline badge-xs font-mono-tabular">{activeArch.evidenceTier}</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
            <div className="border border-error/25 bg-error/5 p-2.5">
              <strong className="font-mono-tabular text-[10px] uppercase text-error">Steelmanned Failure Mode</strong>
              <p className="mt-1 text-base-content/80">{activeArch.steelmannedFailureMode}</p>
            </div>
            <div className="border border-success/25 bg-success/5 p-2.5">
              <strong className="font-mono-tabular text-[10px] uppercase text-success">Bull Confirmation</strong>
              <p className="mt-1 text-base-content/80">{activeArch.bullConfirmationTrigger}</p>
            </div>
            <div className="border border-warning/25 bg-warning/5 p-2.5">
              <strong className="font-mono-tabular text-[10px] uppercase text-warning">Bear Falsification</strong>
              <p className="mt-1 text-base-content/80">{activeArch.bearFalsificationTrigger}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {activeArch.empiricalAnalogProductIds.map((pid) => {
              const an = analogById.get(pid)
              const alive = an?.lifecycle_status === 'active' || an?.lifecycle_status === 'acquired'
              return (
                <a
                  key={pid}
                  href={softwareCohortHref(pid)}
                  className={`badge badge-sm font-mono-tabular ${alive ? 'badge-soft badge-success' : 'badge-soft badge-error'}`}
                  data-astro-prefetch
                >
                  {an?.name ?? pid} ({an?.analysis_duration_years ?? '?'}y) →
                </a>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
          <h3 className="font-display text-sm font-semibold text-base-content">P11.09 Forecast Scorecard</h3>
          <p className="mt-1 text-[11px] text-base-content/60">
            ZERO_CROSS_HORIZON_GRAND_MEAN · {fc.totals.totalRows} rows ({fc.totals.preregisteredCount} prereg,{' '}
            {fc.totals.externalBaselineCount} external, {fc.totals.resolvedCount} retro 4/3)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="border border-base-content/10 p-2">
              <span className="text-[10px] text-base-content/50">Retro Brier</span>
              <p className="text-sm font-bold text-primary">
                {fc.retrospectiveSoftwareCalibration.meanBrier?.toFixed(4) ?? '—'}
              </p>
            </div>
            <div className="border border-base-content/10 p-2">
              <span className="text-[10px] text-base-content/50">Skill (BSS)</span>
              <p className="text-sm font-bold text-success">
                +{fc.retrospectiveSoftwareCalibration.brierSkillScore?.toFixed(4) ?? '—'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[10px] text-base-content/55">
            Paired deltas: {fc.pairedSoftwareDivergence.length} · Murphy residual:{' '}
            {fc.retrospectiveSoftwareCalibration.murphyExact?.checkResidual ?? 0}
          </p>
          <p className="mt-1 text-[10px] text-warning">
            Honest WAF/JS provenance: {m.phase11ShaVerifiedCount}/{m.phase11SourceCount} src-p11* SHA-verified (
            {m.phase11NullShaCount} null SHAs: CA AB1921 + 3 Metaculus SSRs). Citations:{' '}
            {m.phase11TotalCitations.toLocaleString('en-US')}.
          </p>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4 xl:col-span-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Ring 2D Coupled Mechanisms ({data.mechanisms.length}) & Milestones ({milestones.length})
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
            {data.mechanisms.map((mc) => (
              <article key={mc.id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[10px] text-accent uppercase">{mc.loopPolarity}</span>
                  <span className="badge badge-soft badge-success badge-xs font-mono-tabular">
                    {mc.empiricalStatus}
                  </span>
                </div>
                <p className="font-display mt-1 font-semibold text-base-content">{mc.name}</p>
                <p className="mt-1 text-[11px] text-base-content/70">{mc.quantifiedElasticityOrThreshold}</p>
              </article>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {milestones.slice(0, 8).map((ms) => (
              <a
                key={ms.event_id}
                href={sourceArchiveHref(ms.source_id)}
                className="badge badge-outline badge-xs font-mono-tabular border-base-content/20"
                data-astro-prefetch
              >
                {ms.date.slice(0, 7)} {ms.title.slice(0, 24)}
              </a>
            ))}
          </div>
        </section>
      </div>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {findings.map((f) => (
          <article key={f.finding_id} className="border border-base-content/10 bg-base-200/75 p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-bold text-primary">{f.step_id}</span>
              <span className="badge badge-ghost badge-xs font-mono-tabular">{f.evidence_tier}</span>
            </div>
            <h4 className="font-display mt-1 font-semibold text-base-content">{f.title}</h4>
            <p className="mt-1 text-[11px] text-base-content/75">{f.headline_claim}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {data.analysis.sixCounterEvidencePillars.map((ce) => (
          <article key={ce.id} className="border border-warning/20 bg-base-200/60 p-3 text-xs">
            <span className="font-mono-tabular text-[10px] font-bold text-warning">{ce.id}</span>
            <h4 className="font-display font-semibold text-base-content">{ce.title}</h4>
            <p className="mt-1 text-[11px] text-base-content/70">{ce.steelmannedObjection}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
