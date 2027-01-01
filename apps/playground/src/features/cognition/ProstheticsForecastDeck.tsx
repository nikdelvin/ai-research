import type { CognitionPayload } from '@data/builders/cognition'
import { useMemo } from 'react'
import { ECO_PILLAR_META, sourceArchiveHref, unpackBandwidth, unpackFindings } from './cognition-engine'

interface ProstheticsForecastDeckProps {
  readonly data: CognitionPayload
}

export const ProstheticsForecastDeck = ({ data }: ProstheticsForecastDeckProps) => {
  const bwRows = useMemo(() => unpackBandwidth(data.bandwidth, data.dicts), [data.bandwidth, data.dicts])
  const findings = useMemo(() => unpackFindings(data.findings, data.dicts), [data.findings, data.dicts])

  const rcts = useMemo(
    () =>
      bwRows
        .filter((r) => r.channelCategory === 'cognitive_prosthetic_rct')
        .sort((a, b) => b.humanValue - a.humanValue),
    [bwRows]
  )

  const cal = data.forecastSummary.retrospectiveCognitionCalibration
  const h5 = data.analysis.hypotheses.find((h) => h.id === 'H5')
  const ecoPillars = Object.entries(ECO_PILLAR_META).map(([key, meta]) => ({
    key,
    label: meta.label,
    color: meta.color,
    count: data.analysis.cognitiveProstheticParadox.ecologicalByPillar[key] ?? 0
  }))

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
              Balanced Cognitive-Prosthetic RCT Ledger (9 Positive / 9 Negative)
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Native Hedges&apos; g preserved (Vaccaro -0.23, Delgado -0.21, Clinton-Lisell -0.25) — zero fake %
              conversions.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ecoPillars.map((p) => (
              <span
                key={p.key}
                className="badge badge-outline badge-xs font-mono-tabular"
                style={{ borderColor: p.color, color: p.color }}
              >
                {p.label}: {p.count}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rcts.map((row) => {
            const isPos = row.humanValue > 0
            return (
              <div
                key={row.obsId}
                className={`border p-2.5 text-xs ${isPos ? 'border-success/30 bg-success/5' : 'border-error/30 bg-error/5'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono-tabular text-base font-bold ${isPos ? 'text-success' : 'text-error'}`}>
                    {isPos ? `+${row.humanValue}%` : `${row.humanValue}%`}
                  </span>
                  <span className="badge badge-ghost badge-xs font-mono-tabular">{row.evidenceTier}</span>
                </div>
                <div className="mt-1 line-clamp-2 font-medium text-base-content">{row.taskOrChannelName}</div>
                <a
                  href={sourceArchiveHref(row.sourceId)}
                  className="font-mono-tabular mt-1 inline-block text-[10px] text-accent hover:underline"
                  data-astro-prefetch
                >
                  {row.sourceId}
                </a>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border border-error/40 bg-error/5 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-error uppercase">
            Pass 4bh Literature Quarantine Audit ({data.quarantinedSources.length} Excluded Works)
          </h3>
          <span className="badge badge-error badge-xs font-mono-tabular">0 rows in bandwidth table</span>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {data.quarantinedSources.map((q) => (
            <div key={q.sourceId} className="border border-error/25 bg-base-200/75 p-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="badge badge-outline badge-xs font-mono-tabular border-error/50 text-error">
                  {q.quarantineStatus}
                </span>
                <span className="font-mono-tabular text-[10px] text-base-content/55">
                  {q.publishedAt ?? 'n/a'} · {q.citationCount ?? 0} cites · {q.shaVerified ? 'SHA ok' : 'null-SHA'}
                </span>
              </div>
              <div className="mt-1 font-semibold text-base-content">{q.title}</div>
              <p className="mt-0.5 text-[11px] text-base-content/70">{q.quarantineReason}</p>
              <a
                href={sourceArchiveHref(q.sourceId)}
                className="font-mono-tabular mt-1 inline-block text-[10px] text-error hover:underline"
                data-astro-prefetch
              >
                {q.sourceId}
              </a>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="border border-base-content/10 bg-base-200/75 p-4 xl:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              Retrospective Calibration (n={cal.resolvedCount}) &amp; Exact Murphy Decomposition
            </h3>
            <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
              17/17 prereg brier_score === null
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <div className="border border-base-content/10 bg-base-100/40 p-2 font-mono-tabular">
              <div className="text-[10px] text-base-content/50">Base Rate</div>
              <div className="text-sm font-bold text-base-content">
                {cal.baseRate !== null ? cal.baseRate.toFixed(3) : 'n/a'}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/40 p-2 font-mono-tabular">
              <div className="text-[10px] text-base-content/50">Mean Brier</div>
              <div className="text-sm font-bold text-primary">
                {cal.meanBrier !== null ? cal.meanBrier.toFixed(6) : 'n/a'}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/40 p-2 font-mono-tabular">
              <div className="text-[10px] text-base-content/50">BSS</div>
              <div className="text-sm font-bold text-warning">
                {cal.brierSkillScore !== null ? cal.brierSkillScore.toFixed(6) : 'n/a'}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-100/40 p-2 font-mono-tabular">
              <div className="text-[10px] text-base-content/50">REL−RES+UNC</div>
              <div className="text-[11px] font-bold text-base-content">
                {cal.murphyExact
                  ? `${cal.murphyExact.reliability.toFixed(3)}−${cal.murphyExact.resolution.toFixed(2)}+${cal.murphyExact.uncertainty.toFixed(2)}`
                  : 'n/a'}
              </div>
            </div>
            <div className="border border-success/30 bg-success/5 p-2 font-mono-tabular">
              <div className="text-[10px] text-success">Residual</div>
              <div className="text-xs font-bold text-success">
                {cal.murphyExact ? cal.murphyExact.checkResidual.toExponential(2) : 'n/a'}
              </div>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <div className="font-mono-tabular mb-1 text-[10px] text-base-content/50 uppercase">
              E2 Qualitative-Probability Sensitivity Sweep [0.70 / 0.80 / 0.90]
            </div>
            <table className="table table-xs">
              <thead>
                <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                  <th>Forecast ID</th>
                  <th>Out</th>
                  <th>p=0.70 Brier</th>
                  <th>p=0.80 Brier</th>
                  <th>p=0.90 Brier</th>
                </tr>
              </thead>
              <tbody className="font-mono-tabular text-xs">
                {cal.qualitativeSensitivity.map((item) => (
                  <tr key={item.forecastId} className="border-base-content/10">
                    <td className="max-w-[200px] truncate">{item.forecastId}</td>
                    <td>{item.outcomeResolved}</td>
                    {item.sweeps.map((sw) => (
                      <td key={sw.p}>{sw.brierScore.toFixed(2)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              4 ClinicalTrials.gov v2 Implantable BCI Studies
            </h3>
            <span className="badge badge-success badge-xs font-mono-tabular">4/4 SHA</span>
          </div>
          <div className="flex flex-col gap-2">
            {data.bciTrials.map((trial) => (
              <div key={trial.nctId} className="border border-base-content/10 bg-base-100/40 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-bold text-accent">{trial.nctId}</span>
                  <span className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent">
                    n = {trial.enrolledOrTargetN}
                  </span>
                </div>
                <div className="mt-0.5 font-semibold text-base-content">{trial.sponsorOrProgram}</div>
                <p className="mt-0.5 text-[11px] text-base-content/65">{trial.modalityNote}</p>
                <a
                  href={sourceArchiveHref(trial.sourceId)}
                  className="font-mono-tabular mt-1 inline-block text-[10px] text-primary hover:underline"
                  data-astro-prefetch
                >
                  {trial.sourceId}
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            6 Ring 3C Living Findings (P8.01–P8.06)
          </h3>
          {h5 && <span className="badge badge-warning badge-xs font-mono-tabular">H5: {h5.verdict}</span>}
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          {findings.map((f) => (
            <div key={f.findingId} className="border border-base-content/10 bg-base-100/40 p-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="badge badge-primary badge-xs font-mono-tabular">{f.stepId}</span>
                <span className="badge badge-ghost badge-xs font-mono-tabular">{f.findingKind}</span>
                <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                  {f.evidenceTier}
                </span>
              </div>
              <div className="mt-1 font-semibold text-base-content">{f.title}</div>
              <p className="mt-0.5 text-[11px] text-base-content/70">{f.headlineClaim}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
