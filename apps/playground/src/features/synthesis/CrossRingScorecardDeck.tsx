import type { SynthesisPayload } from '@data/builders/synthesis'
import { withBase } from '@lib/base-path'
import {
  blockerTrajectoryHref,
  CANONICAL_SYNTHESIS_RINGS,
  RING_LABELS,
  ringToLensHref,
  unpackFindings
} from './synthesis-engine'

interface CrossRingScorecardDeckProps {
  readonly data: SynthesisPayload
}

export const CrossRingScorecardDeck = ({ data }: CrossRingScorecardDeckProps) => {
  const unpacked = unpackFindings(data)
  const fs = data.analysis.forecastSummary
  const prov = data.meta.provenance

  return (
    <section className="flex flex-col gap-4 border border-base-content/10 bg-base-200/50 p-4">
      <div>
        <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
          Lenses 01–13 Cross-Ring Navigation Matrix &amp; Calibration Scorecard
        </h2>
        <p className="font-mono-tabular text-[11px] text-base-content/60">
          Direct bridges across 11 foundational rings, 13 blockers, 174 forecasts &amp; 2,557 Ring X unique sources.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {CANONICAL_SYNTHESIS_RINGS.map((ring) => {
          const fCount = unpacked.filter((f) => f.rings.includes(ring)).length
          const mCount = data.mechanisms.filter(
            (m) => m.sourceRings.includes(ring) || m.targetRings.includes(ring)
          ).length
          const node = data.analysis.ringGraph.nodes.find((n) => n.ring === ring)
          return (
            <a
              key={ring}
              href={ringToLensHref(ring)}
              data-astro-prefetch
              className="flex flex-col gap-1 border border-base-content/10 bg-base-100/45 p-2.5 hover:border-primary/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-primary">Ring {ring}</span>
                <span className="badge badge-outline badge-xs font-mono-tabular text-[9px]">
                  {node?.role ?? 'relay'}
                </span>
              </div>
              <div className="text-xs text-base-content/85">{RING_LABELS[ring] ?? ring}</div>
              <div className="font-mono-tabular text-[10px] text-base-content/55">
                {fCount} findings · {mCount} loops · out {node?.outDegree ?? 0} / in {node?.inDegree ?? 0}
              </div>
            </a>
          )
        })}
        <a
          href={withBase('/lens/04-timeline')}
          data-astro-prefetch
          className="flex flex-col gap-1 border border-accent/30 bg-accent/10 p-2.5 hover:border-accent"
        >
          <span className="font-mono-tabular text-xs font-semibold text-accent">Source Archive</span>
          <div className="text-xs text-base-content/85">Lens 04 Timeline &amp; SHA Ledger</div>
          <div className="font-mono-tabular text-[10px] text-base-content/65">
            {prov.union.shaVerified}/{prov.union.uniqueSources} SHA · {prov.union.nullSha} honest null
          </div>
        </a>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-100/40 p-3">
          <h3 className="font-display mb-2 text-xs font-semibold text-base-content">
            13 Structural Blockers (Sev 5/4/3)
          </h3>
          <div className="overflow-x-auto">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] text-base-content/55 uppercase">
                  <th>Blocker</th>
                  <th>Ring</th>
                  <th>Sev</th>
                  <th>M / F / Fc</th>
                </tr>
              </thead>
              <tbody>
                {data.blockers.map((b) => (
                  <tr key={b.id} className="border-base-content/10">
                    <td>
                      <a
                        href={blockerTrajectoryHref(b.id)}
                        data-astro-prefetch
                        className="text-primary hover:underline"
                      >
                        {b.id.replace('blk/', '')}
                      </a>
                      {b.mechanismCount === 0 && (
                        <span className="badge badge-xs badge-warning ml-1.5 text-[9px]">0-mech</span>
                      )}
                    </td>
                    <td>{b.ring}</td>
                    <td>{b.severity}/5</td>
                    <td>
                      {b.mechanismCount} / {b.findingCount} / {b.forecastCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="border border-base-content/10 bg-base-100/40 p-3">
            <h3 className="font-display mb-2 text-xs font-semibold text-base-content">
              Forecast Calibration Summary (n={fs.totals.totalForecasts})
            </h3>
            <div className="overflow-x-auto">
              <table className="table table-xs font-mono-tabular">
                <thead>
                  <tr className="text-[10px] text-base-content/55 uppercase">
                    <th>Forecaster Type</th>
                    <th>n</th>
                    <th>Res</th>
                    <th>Brier</th>
                    <th>BSS</th>
                  </tr>
                </thead>
                <tbody>
                  {fs.byForecasterType.map((ft) => (
                    <tr key={ft.forecasterType} className="border-base-content/10">
                      <td>{ft.forecasterType.replace(/_/g, ' ')}</td>
                      <td>{ft.count}</td>
                      <td>{ft.resolvedCount}</td>
                      <td>{ft.meanBrierResolved !== null ? ft.meanBrierResolved.toFixed(4) : '—'}</td>
                      <td>{ft.brierSkillScoreResolved !== null ? ft.brierSkillScoreResolved.toFixed(3) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="font-mono-tabular mt-2 text-[10px] text-base-content/60">
              {fs.totals.preregisteredCount} preregistered · {fs.totals.externalBaselineCount} external baselines ·{' '}
              {fs.pairedDivergenceCount} paired divergences · {fs.totals.shaVerifiedSources}/{fs.totals.totalForecasts}{' '}
              SHA-verified.
            </p>
          </div>

          <div className="border border-base-content/10 bg-base-100/40 p-3 font-mono-tabular text-[11px]">
            <h3 className="font-display mb-1.5 text-xs font-semibold text-base-content">
              Ring X Union Provenance Ledger
            </h3>
            <div className="grid grid-cols-2 gap-1.5 text-base-content/80">
              <div>Unique Sources: {prov.union.uniqueSources.toLocaleString('en-US')}</div>
              <div>SHA-256 Verified: {prov.union.shaVerified.toLocaleString('en-US')}</div>
              <div>Honest WAF Null: {prov.union.nullSha}</div>
              <div>
                Open Cards / Digests: {prov.union.openCards} / {prov.union.digests}
              </div>
              <div>Citation-Indexed: {prov.union.citationIndexed.toLocaleString('en-US')}</div>
              <div>Total Citations: {prov.union.totalCitations.toLocaleString('en-US')}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
