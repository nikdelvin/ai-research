import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { useMemo } from 'react'
import { sourceArchiveHref, unpackFindings } from './evolutionary-engine'

interface AccountabilityForecastDeckProps {
  readonly data: EvolutionaryPayload
}

export const AccountabilityForecastDeck = ({ data }: AccountabilityForecastDeckProps) => {
  const m = data.meta
  const cap = data.analysis.ring2Capital
  const cn = data.analysis.ring3aChinaStack
  const r3b = data.analysis.ring3bStanceAndAgency
  const cal = data.forecastSummary.retrospectivePowerCalibration
  const findings = useMemo(() => unpackFindings(data.findings, data.dicts), [data.findings, data.dicts])

  return (
    <div className="flex flex-col gap-4">
      {/* Two-Layer Accountability Separation Theorem */}
      <div className="border border-warning/35 bg-warning/5 p-4 text-xs">
        <div className="font-display text-sm font-semibold text-warning">
          Two-Layer Accountability Separation Theorem (Academic Research Only)
        </div>
        <p className="mt-1 text-base-content/85">{m.accountabilityAndPrecisionNotice}</p>
      </div>

      {/* Ring 2 Reverse Acquihires Table + Ring 3A / 3B summary cards */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-base-content">
              Unreported Reverse Acquihires ({m.reverseAcquihireCount}/{m.reverseAcquihireCount} · $
              {m.reverseAcquihireTotalUsdB.toFixed(3)}B)
            </h4>
            <span className="badge badge-xs badge-warning font-mono-tabular">
              {m.reverseAcquihireUndisclosedCount} undisclosed ($0 Amazon)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-xs">
              <thead>
                <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                  <th>Date</th>
                  <th>Sponsor</th>
                  <th>Deal</th>
                  <th>$B</th>
                  <th>HSR</th>
                  <th>Review</th>
                  <th>Src</th>
                </tr>
              </thead>
              <tbody className="font-mono-tabular text-[11px]">
                {data.reverseAcquihires.map((d) => (
                  <tr key={d.dealId} className="border-base-content/10">
                    <td>{d.announcedDate}</td>
                    <td>{d.sponsorOrgId}</td>
                    <td className="max-w-[240px] truncate">{d.dealName}</td>
                    <td className={d.undisclosedConsideration ? 'text-warning' : 'text-primary'}>
                      {d.undisclosedConsideration ? '$0 (undiscl.)' : `$${d.principalUsdB.toFixed(2)}B`}
                    </td>
                    <td>{d.hsrNotifiedFlag}</td>
                    <td>{d.regulatoryReviewStatus}</td>
                    <td>
                      <a
                        href={sourceArchiveHref(d.sourceId)}
                        className="text-accent hover:underline"
                        data-astro-prefetch
                      >
                        src
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
            <h4 className="font-display mb-2 text-sm font-semibold text-base-content">
              Ring 3A China Open-Weight Bands
            </h4>
            <div className="flex flex-col gap-1 text-[11px]">
              {cn.pricingBandsSummary.map((b) => (
                <div key={b.band} className="flex justify-between">
                  <span className="text-base-content/65">{b.band}</span>
                  <span className={b.ratio === null ? 'text-warning' : 'text-accent'}>
                    {b.ratio === null ? 'null (0 CN models)' : `${b.ratio.toFixed(2)}×`}
                  </span>
                </div>
              ))}
              <div className="mt-1 border-t border-base-content/10 pt-1 text-[10px] text-base-content/60">
                CN in ECI 165+: {cn.cnModelsIn165Plus} · ECI≥155 L2→L1: {cn.eci155PlusRestrictedL1}/
                {cn.eci155PlusCnOpenTotal} restricted vs {cn.eci155PlusPermissiveL2} MIT · Share:{' '}
                {data.forecastSummary.liveRing3dAnchors.chinaDomesticGlobalShare2026Q2Pct}%
              </div>
            </div>
          </div>

          <div className="border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
            <h4 className="font-display mb-2 text-sm font-semibold text-base-content">
              Ring 2 & 3B Structural Anchors
            </h4>
            <div className="flex flex-col gap-1 text-[11px]">
              <div className="flex justify-between">
                <span>TTM CapEx / D&A</span>
                <span>
                  ${cap.ttmCapexUsdB.toFixed(1)}B ({cap.ttmCapexToDaRatio.toFixed(2)}×)
                </span>
              </div>
              <div className="flex justify-between">
                <span>ASC 842 Uncommenced</span>
                <span>${cap.uncommencedLeasesUsdB.toFixed(1)}B</span>
              </div>
              <div className="flex justify-between">
                <span>Net Off-BS ({cap.netOffBsDealCount} deals)</span>
                <span>
                  ${cap.netOffBsPoolUsdB.toFixed(1)}B {cap.netOffBsExactMatch ? '✓' : '!'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dual-class leverage tails</span>
                <span className="text-warning">{r3b.dualClassLeverageOrgs.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span>Commercial reversals</span>
                <span className="text-error">
                  {r3b.commercialReversed}/{r3b.commercialTotal} (vs 0/{r3b.academicTotal} acad)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Murphy Calibration + E2 + WAF-403 Provenance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
          <h4 className="font-display text-sm font-semibold text-base-content">
            Retrospective Calibration & Exact Murphy Decomposition
          </h4>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] sm:grid-cols-4">
            <div className="border border-base-content/10 p-2">
              <div className="text-[10px] text-base-content/50">Base rate (n=5)</div>
              <div className="font-bold">{(cal.baseRate ?? 0).toFixed(3)}</div>
            </div>
            <div className="border border-base-content/10 p-2">
              <div className="text-[10px] text-base-content/50">Mean Brier</div>
              <div className="font-bold text-primary">{(cal.meanBrier ?? 0).toFixed(6)}</div>
            </div>
            <div className="border border-base-content/10 p-2">
              <div className="text-[10px] text-base-content/50">BSS</div>
              <div className="font-bold text-accent">+{(cal.brierSkillScore ?? 0).toFixed(6)}</div>
            </div>
            <div className="border border-base-content/10 p-2">
              <div className="text-[10px] text-base-content/50">Murphy residual</div>
              <div className="font-bold">{Math.abs(cal.murphyExact?.checkResidual ?? 0).toExponential(2)}</div>
            </div>
          </div>
          {cal.murphyExact && (
            <p className="text-[10px] text-base-content/65">
              REL {cal.murphyExact.reliability.toFixed(6)} − RES {cal.murphyExact.resolution.toFixed(6)} + UNC{' '}
              {cal.murphyExact.uncertainty.toFixed(6)} = {cal.murphyExact.meanBrier.toFixed(6)} · Mean log-loss:{' '}
              {(cal.meanLogLoss ?? 0).toFixed(6)}
            </p>
          )}
          <div className="flex flex-col gap-1 pt-1 text-[10px]">
            {cal.qualitativeSensitivity.map((q) => (
              <div key={q.forecastId} className="flex flex-wrap items-center gap-1.5">
                <span className="text-base-content/55">{q.forecastId.replace(/^fcst-pwr-/, '')}:</span>
                {q.sweeps.map((sw) => (
                  <span key={sw.p} className="badge badge-xs badge-outline">
                    p={sw.p.toFixed(2)} → Brier {sw.brierScore.toFixed(4)}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4 font-mono-tabular text-xs">
          <h4 className="font-display text-sm font-semibold text-base-content">
            Phase 9 Provenance & Honest WAF-403 Null-SHA Disclosure
          </h4>
          <p className="text-[11px] text-base-content/80">
            {m.phase9ShaVerifiedCount}/{m.phase9SourceCount} src-p9* SHA-verified · {m.phase9CitedSourceCount} OpenAlex
            cited ({m.phase9TotalCitations.toLocaleString('en-US')} cites) · {m.phase9DigestCount} digests /{' '}
            {m.phase9OpenCardCount} open-cards · Linked: {m.linkedSourceShaVerifiedCount}/{m.linkedSourceCount}.
          </p>
          <p className="text-[11px] text-warning">
            {m.phase9NullShaCount} honest WAF-403 null-SHA source(s) (never bypassed, {m.forecastNullShaRowCount}/
            {m.forecastCount} forecast rows):{' '}
            {m.phase9NullShaSourceIds.map((id, idx) => (
              <span key={id}>
                {idx > 0 ? ', ' : ''}
                <a href={sourceArchiveHref(id)} className="underline hover:text-primary" data-astro-prefetch>
                  {id}
                </a>
              </span>
            ))}
          </p>
          <p className="text-[10px] text-base-content/55">
            In-sample calibration (21 P9.03 cases) is strictly separated from 18 preregistered out-of-sample 2027–2040+
            forecasts (18/18 brier_score === null).
          </p>
        </div>
      </div>

      {/* 6 Synthesis Findings */}
      <div className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4">
        <h4 className="font-display text-sm font-semibold text-base-content">
          Ring 3D Master Findings (P9.01–P9.06 · {findings.length} rows)
        </h4>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {findings.map((f) => (
            <article
              key={f.findingId}
              className="flex flex-col gap-1.5 border border-base-content/10 bg-base-100/40 p-3"
            >
              <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-[10px]">
                <span className="badge badge-xs badge-primary">{f.stepId}</span>
                <span className="badge badge-xs badge-outline">{f.findingKind}</span>
                <span className="badge badge-xs badge-ghost">{f.confidenceLevel}</span>
              </div>
              <h5 className="font-display text-xs font-semibold text-base-content">{f.title}</h5>
              <p className="text-[11px] text-base-content/75">{f.headlineClaim}</p>
              <p className="text-[10px] text-warning/85">
                <strong>Limits:</strong> {f.counterEvidence}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
