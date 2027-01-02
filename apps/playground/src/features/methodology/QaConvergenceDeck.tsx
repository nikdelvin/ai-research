import type { MethodologyPayload } from '@data/builders/methodology'
import { computeDefectDecayByPhase } from './methodology-engine'

interface QaConvergenceDeckProps {
  readonly data: MethodologyPayload
}

export const QaConvergenceDeck = ({ data }: QaConvergenceDeckProps) => {
  const p5 = data.opsSnapshot.pillar_5_qa_convergence
  const decay = computeDefectDecayByPhase(data.qualityAudits)
  const fixPct = p5.defects_found > 0 ? (p5.defects_fixed / p5.defects_found) * 100 : 100

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 5 · 5-State Epistemic Coverage
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent">
            {p5.unfilled_gaps} unfilled_gap
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 font-mono-tabular text-xs sm:grid-cols-3">
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">Audited Cells</div>
            <div className="mt-1 text-base font-semibold text-base-content">
              {p5.cells_audited.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-base-content/50">{p5.inventories_count} inventories</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">Populated</div>
            <div className="mt-1 text-base font-semibold text-accent">{p5.populated_cells.toLocaleString('en-US')}</div>
            <div className="text-[10px] text-base-content/50">
              {((p5.populated_cells / Math.max(1, p5.cells_audited)) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">Not Applicable</div>
            <div className="mt-1 text-base font-semibold text-base-content/80">
              {p5.not_applicable_cells.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-base-content/50">schema-scoped</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">Undisclosed Prop.</div>
            <div className="mt-1 text-base font-semibold text-warning">
              {p5.undisclosed_proprietary_cells.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-base-content/50">private labs</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">Unreported</div>
            <div className="mt-1 text-base font-semibold text-secondary">
              {p5.unreported_cells.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-base-content/50">reason logged</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50">CI Hardening</div>
            <div className="mt-1 text-base font-semibold text-primary">
              {p5.ci_tests_passing.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-base-content/50">
              {(p5.ci_assertions_passing / 1e3).toFixed(1)}k asserts
            </div>
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Red-Team Remediation ({p5.redteam_rounds} Rounds · {p5.redteam_checks_run} Checks)
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent">
            {p5.defects_fixed}/{p5.defects_found} ({fixPct.toFixed(0)}%)
          </span>
        </div>
        <div className="mb-2 flex flex-wrap gap-2 font-mono-tabular text-[11px] text-base-content/70">
          <span>HIGH/CRIT: {p5.defects_critical_high}</span>
          <span>·</span>
          <span>MED/LOW: {p5.defects_medium_low}</span>
          <span>·</span>
          <span className="text-warning">{p5.unitemized_historical_defects} unitemized (P2-R3)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Phase</th>
                <th className="text-right">Rounds</th>
                <th className="text-right">Checks</th>
                <th className="text-right">High</th>
                <th className="text-right">Med/Low</th>
                <th className="text-right">Fixed/Found</th>
              </tr>
            </thead>
            <tbody>
              {decay.map((row) => (
                <tr key={row.phase} className="border-base-content/10">
                  <td>Phase {row.phase}</td>
                  <td className="text-right">{row.rounds}</td>
                  <td className="text-right">{row.checksRun}</td>
                  <td className="text-right text-error">{row.criticalHigh}</td>
                  <td className="text-right text-warning">{row.mediumLow}</td>
                  <td className="text-right text-accent">
                    {row.defectsFixed}/{row.defectsFound}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
