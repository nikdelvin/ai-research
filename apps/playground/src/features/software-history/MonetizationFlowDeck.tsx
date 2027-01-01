import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { useMemo, useState } from 'react'
import { computePerpetualImmortalTimeSuite, GAAP_FISH_CURVE_ANCHORS, unpackCohort } from './software-history-engine'
import { type MbMode, writeUrlParam } from './url-state'

interface MonetizationFlowDeckProps {
  readonly data: SoftwareHistoryPayload
  readonly mbMode: MbMode
  readonly onMbModeChange: (mode: MbMode) => void
  readonly onFilterPricingPreset: (preset: 'dated' | 'narrow' | 'broad' | 'seatToUsage' | 'all') => void
}

export const MonetizationFlowDeck = ({
  data,
  mbMode,
  onMbModeChange,
  onFilterPricingPreset
}: MonetizationFlowDeckProps) => {
  const [activePreset, setActivePreset] = useState<'all' | 'dated' | 'narrow' | 'broad' | 'seatToUsage'>('all')
  const cohortRows = useMemo(() => unpackCohort(data.cohort, data.dicts), [data])
  const immortal = useMemo(() => computePerpetualImmortalTimeSuite(cohortRows), [cohortRows])
  const mb = mbMode === 'dated98' ? immortal.mantelByarDated98 : immortal.mantelByarMidpoint100

  const handlePreset = (preset: 'all' | 'dated' | 'narrow' | 'broad' | 'seatToUsage'): void => {
    setActivePreset(preset)
    onFilterPricingPreset(preset)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-base-content">
              Mantel-Byar Time-Varying Risk-Set Audit (Perpetual → Recurring)
            </h3>
            <p className="font-mono-tabular text-[10px] text-base-content/60">{mb.switchTimeRule}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={`btn btn-xs font-mono-tabular ${mbMode === 'dated98' ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                onMbModeChange('dated98')
                writeUrlParam('mbMode', 'dated98', 'dated98')
              }}
            >
              n=98 Dated
            </button>
            <button
              type="button"
              className={`btn btn-xs font-mono-tabular ${mbMode === 'midpoint100' ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                onMbModeChange('midpoint100')
                writeUrlParam('mbMode', 'midpoint100', 'dated98')
              }}
            >
              n=100 Midpoint
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-4 font-mono-tabular text-xs">
          <div className="border border-error/30 bg-error/5 p-3">
            <div className="text-[10px] uppercase text-error">Naive Fixed-Group χ²</div>
            <div className="mt-1 text-lg font-bold text-error">{mb.naiveFixedGroupLogRank.chi2.toFixed(2)}</div>
            <div className="text-[10px] text-base-content/60">
              p = {mb.naiveFixedGroupLogRank.pValue.toExponential(2)}
            </div>
          </div>
          <div className="border border-success/30 bg-success/5 p-3">
            <div className="text-[10px] uppercase text-success">Mantel-Byar χ²</div>
            <div className="mt-1 text-lg font-bold text-success">{mb.chi2.toFixed(4)}</div>
            <div className="text-[10px] text-base-content/60">p = {mb.pValue.toFixed(4)}</div>
          </div>
          <div className="border border-warning/30 bg-warning/5 p-3">
            <div className="text-[10px] uppercase text-warning">χ² Collapse</div>
            <div className="mt-1 text-lg font-bold text-warning">-{mb.chi2CollapsePct.toFixed(2)}%</div>
            <div className="text-[10px] text-base-content/60">
              O={mb.observedSwitched} / E={mb.expectedSwitched.toFixed(2)}
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-3">
            <div className="text-[10px] uppercase text-base-content/55">Person-Years Split</div>
            <div className="mt-1 text-sm font-semibold">
              {mb.unswitchedPersonYears.toFixed(0)} un / {mb.switchedPersonYears.toFixed(0)} sw
            </div>
            <div className="text-[10px] text-base-content/60">
              Deaths: {mb.unswitchedEvents} un / {mb.switchedEvents} sw
            </div>
          </div>
        </div>

        <p className="font-mono-tabular mt-2 text-[10px] text-base-content/60">
          Undated dead switchers included only in n=100 midpoint sensitivity:{' '}
          <strong>{immortal.undatedDeadSwitchers.join(', ')}</strong>.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Simon-Makuch Extended Survival (n=98 Dated)
          </h3>
          <table className="table table-xs mt-2 font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Horizon</th>
                <th className="text-right">Unswitched S(t)</th>
                <th className="text-right">Switched S(t)</th>
                <th className="text-right">At Risk (Un/Sw)</th>
              </tr>
            </thead>
            <tbody>
              {immortal.simonMakuchDated98.horizons.map((h) => (
                <tr key={h.horizon} className="border-base-content/10">
                  <td>t = {h.horizon} yr</td>
                  <td className="text-right">{h.unswitchedSurvival?.toFixed(4) ?? 'null'}</td>
                  <td className="text-right">{h.switchedSurvival?.toFixed(4) ?? 'null'}</td>
                  <td className="text-right">
                    {h.atRiskUnswitched} / {h.atRiskSwitched}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Landmark Analysis (L = 5, 10, 15, 20 yr)
          </h3>
          <table className="table table-xs mt-2 font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Landmark</th>
                <th className="text-right">Eligible</th>
                <th className="text-right">Sw / Un</th>
                <th className="text-right">χ²</th>
                <th className="text-right">p-value</th>
              </tr>
            </thead>
            <tbody>
              {immortal.landmarks.map((lm) => (
                <tr key={lm.landmarkYear} className="border-base-content/10">
                  <td>L = {lm.landmarkYear} yr</td>
                  <td className="text-right">{lm.nEligible}</td>
                  <td className="text-right">
                    {lm.switchedByLandmark} / {lm.unswitchedByLandmark}
                  </td>
                  <td className="text-right">{lm.logRank ? lm.logRank.chi2.toFixed(4) : '—'}</td>
                  <td className="text-right text-success">{lm.logRank ? lm.logRank.pValue.toFixed(4) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular text-[10px] uppercase text-base-content/60">
            Explorer Table Pricing-Shift Quick Filters:
          </span>
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: `All (${data.meta.cohortSize})` },
              { id: 'dated', label: `Dated Shifts (${data.meta.datedPricingShiftCount})` },
              { id: 'broad', label: `Broad Perp→Rec (${data.meta.broadSwitcherCount})` },
              { id: 'narrow', label: `Narrow Perp→Sub (${data.meta.narrowPerpetualToSubCount})` },
              { id: 'seatToUsage', label: `Seat→Usage/Out (${data.meta.seatToUsageOrOutcomeCount})` }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                className={`btn btn-xs font-mono-tabular ${activePreset === btn.id ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => handlePreset(btn.id as typeof activePreset)}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Audited P10.06 GAAP &ldquo;Fish Curve&rdquo; Anchors (SEC Filings)
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
            Academic research only · not investment advice
          </span>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {GAAP_FISH_CURVE_ANCHORS.map((item) => (
            <div key={item.company} className="border border-base-content/10 bg-base-300/40 p-3 text-xs">
              <div className="font-display font-semibold text-primary">{item.company}</div>
              <div className="font-mono-tabular text-[10px] text-base-content/55">{item.pattern}</div>
              <div className="font-mono-tabular mt-1.5 text-[11px] text-error">Trough: {item.trough}</div>
              <div className="font-mono-tabular text-[11px] text-success">Post: {item.recovery}</div>
              <p className="mt-1.5 text-base-content/80">{item.takeaway}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
