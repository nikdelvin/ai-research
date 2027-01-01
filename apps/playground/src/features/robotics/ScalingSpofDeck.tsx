import type { RoboticsPayload } from '@data/builders/robotics'
import { useMemo, useState } from 'react'
import { computeOptimusBomEnvelopes, humanizeToken } from './robotics-engine'

interface ScalingSpofDeckProps {
  readonly data: RoboticsPayload
}

const CLAIM_BADGE: Readonly<Record<string, string>> = {
  verified: 'badge-success',
  partially_verified: 'badge-warning',
  inflated_or_cherrypicked: 'badge-error',
  falsified: 'badge-error',
  pending: 'badge-ghost'
}

export const ScalingSpofDeck = ({ data }: ScalingSpofDeckProps) => {
  const [annualTarget, setAnnualTarget] = useState(1_040_000)

  const bom = useMemo(
    () =>
      computeOptimusBomEnvelopes(annualTarget, data.meta.ifr2025GlobalInstalls, data.meta.q32026CumulativeHumanoids),
    [annualTarget, data.meta.ifr2025GlobalInstalls, data.meta.q32026CumulativeHumanoids]
  )

  const midBand = bom.bands[1]
  const lowBand = bom.bands[0]
  const highBand = bom.bands[2]

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="relative border border-base-content/10 bg-base-200/70 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-base-content">
                Humanoid BOM Demand Envelope Simulator
              </h3>
              <p className="font-mono-tabular text-[11px] text-base-content/60">
                Compare annualized output against IFR 2025 (603k) &amp; MP Materials TX (3,000 t/yr).
              </p>
            </div>
            <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
              {(annualTarget / 1000).toLocaleString('en-US')}k / yr ({bom.weeklyTargetUnits.toLocaleString('en-US')}/wk)
            </span>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-mono-tabular text-[10px] tracking-wider text-base-content/55 uppercase">
              Target Annual Production (Optimus 20k/wk = 1,040k/yr)
            </span>
            <input
              type="range"
              min={100_000}
              max={2_000_000}
              step={20_000}
              value={annualTarget}
              onChange={(e) => setAnnualTarget(Number(e.target.value))}
              className="range range-primary range-xs"
            />
          </label>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="font-mono-tabular text-[10px] text-base-content/55">vs IFR 2025 Flow</div>
              <div className="font-mono-tabular text-lg font-bold text-warning">
                {bom.ratioVsIfr2025GlobalIndustrial.toFixed(2)}×
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="font-mono-tabular text-[10px] text-base-content/55">vs 9M-26 Humanoids</div>
              <div className="font-mono-tabular text-lg font-bold text-error">
                {bom.ratioVsQ32026CumulativeHumanoids.toFixed(2)}×
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="font-mono-tabular text-[10px] text-base-content/55">NdFeB Mid (3 kg)</div>
              <div className="font-mono-tabular text-lg font-bold text-primary">
                {midBand?.ndfebMetricTonsPerYear.toLocaleString('en-US')} t
              </div>
              <div className="font-mono-tabular text-[9px] text-base-content/50">
                {lowBand?.ndfebMetricTonsPerYear.toLocaleString('en-US')}–
                {highBand?.ndfebMetricTonsPerYear.toLocaleString('en-US')} t
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2.5">
              <div className="font-mono-tabular text-[10px] text-base-content/55">Actuators Mid</div>
              <div className="font-mono-tabular text-lg font-bold text-accent">
                {midBand?.actuatorsMillionsPerYear.toFixed(1)}M
              </div>
              <div className="font-mono-tabular text-[9px] text-base-content/50">
                {midBand?.actuatorMultipleVsGlobalIndustrial.toFixed(2)}× IFR{' '}
                {bom.ifr2025ImpliedIndustrialActuatorsMillions}M
              </div>
            </div>
          </div>

          <p className="font-mono-tabular mt-2.5 text-[10px] text-base-content/55">
            Hand DoFs (22/hand × 2):{' '}
            <span className="text-base-content/85">{bom.handDofsMillionsPerYear.toFixed(2)}M/yr</span> · MP Materials
            Fort Worth TX capacity benchmark: 3,000 t/yr finished NdFeB magnets.
          </p>
        </section>

        <section className="relative border border-base-content/10 bg-base-200/70 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">
              Layer-6 Robotics Hardware SPOFs (3/3 · 19/19 DAG)
            </h3>
            <span className="badge badge-soft badge-warning badge-xs font-mono-tabular">ALL AUDITED</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {data.scaling.spofLayer6.map((node) => (
              <div key={node.id} className="border border-base-content/10 bg-base-300/40 p-2.5">
                <div className="font-display text-xs font-semibold text-base-content">{node.name}</div>
                <div className="font-mono-tabular mt-1 text-xl font-bold text-error">
                  {node.top_country_concentration_pct}%
                </div>
                <div className="font-mono-tabular text-[10px] text-base-content/55">
                  top-country share · {node.lead_time_to_diversify_years} yr div.
                </div>
                <div className="font-mono-tabular mt-1 text-[10px] text-base-content/60">
                  halt: {node.estimated_global_halt_months_if_failed ?? 'n/a'} mo · {node.site_count} sites
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-base-content/10 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-tabular text-[10px] text-base-content/55 uppercase">Ring 2B Claims (10):</span>
              {Object.entries(data.scaling.claimByStatus).map(([status, count]) => (
                <span
                  key={status}
                  className={`badge badge-xs font-mono-tabular ${CLAIM_BADGE[status] ?? 'badge-ghost'}`}
                >
                  {humanizeToken(status)} {count}
                </span>
              ))}
            </div>
            <span className="font-mono-tabular text-[10px] text-base-content/55">
              9/10 SHA · pooledHypeDelta = null
            </span>
          </div>
          <p className="font-mono-tabular mt-1.5 text-[10px] text-warning/85">
            Legacy anchor `claim-tesla-optimus-20k-week` retains honest null SHA; Amazon rev/emp (+55.7%) mixes AWS +
            CPI.
          </p>
        </section>
      </div>
    </div>
  )
}
