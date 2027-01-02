import type { MethodologyPayload } from '@data/builders/methodology'
import { formatBytesCompact } from './methodology-engine'

interface GovernanceDecisionsDeckProps {
  readonly data: MethodologyPayload
}

export const GovernanceDecisionsDeck = ({ data }: GovernanceDecisionsDeckProps) => {
  const p4 = data.opsSnapshot.pillar_4_planning_governance
  const p6 = data.opsSnapshot.pillar_6_runner_velocity
  const litPct =
    p4.decisions_logged_total > 0 ? (p4.recommended_concordance_count / p4.decisions_logged_total) * 100 : 0
  const opt0Pct = p4.decisions_logged_total > 0 ? (p4.option0_concordance_count / p4.decisions_logged_total) * 100 : 0

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 4 · Planning & /grill-me Governance
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-secondary/40 text-secondary">
            {p4.curated_spec_decisions_count} SPEC rows
          </span>
        </div>
        <div className="space-y-2 font-mono-tabular text-xs">
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Unit runs / artifacts</span>
            <span>
              {p4.run_folders} dirs · {p4.run_files} files ({formatBytesCompact(p4.run_bytes)})
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Decisions logged</span>
            <span>{p4.decisions_logged_total.toLocaleString('en-US')}</span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Literal "(Recommended)"</span>
            <span>
              {p4.recommended_concordance_count}/{p4.decisions_logged_total} ({litPct.toFixed(2)}%)
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Effective Option-0</span>
            <span className="text-accent">
              {p4.option0_concordance_count}/{p4.decisions_logged_total} ({opt0Pct.toFixed(2)}%)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-base-content/55">Overrides / breaking</span>
            <span>
              {p4.user_overrides_count} / {p4.schema_breaking_count}
            </span>
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 6 · Runner Operations & Velocity
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
            {p6.local_git_commits} commits
          </span>
        </div>
        <div className="space-y-2 font-mono-tabular text-xs">
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Total ticks / sessions</span>
            <span>{p6.total_sessions.toLocaleString('en-US')}</span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Productive / overhead</span>
            <span>
              {p6.productive_sessions} / {p6.overhead_sessions}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">HTML outbox digests</span>
            <span>{p6.outbox_html_count}</span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Lock / overlap skips</span>
            <span>{p6.lock_or_overlap_skips}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-base-content/55">Quota skips</span>
            <span className="text-accent">{p6.quota_skips}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
