import type { MethodologyPayload } from '@data/builders/methodology'
import {
  computeActiveHoursForCap,
  computeHybridQuotaSummary,
  computeTickDistributions,
  type UnpackedSession
} from './methodology-engine'
import type { TurnGapCap } from './url-state'

interface ComputeQuotaDeckProps {
  readonly data: MethodologyPayload
  readonly sessions: readonly UnpackedSession[]
  readonly cap: TurnGapCap
}

export const ComputeQuotaDeck = ({ data, sessions, cap }: ComputeQuotaDeckProps) => {
  const p7 = data.opsSnapshot.pillar_7_compute_quota
  const hrs = computeActiveHoursForCap(sessions, cap)
  const ticks = computeTickDistributions(sessions, cap)
  const quota = computeHybridQuotaSummary(sessions)
  const remStartPct = p7.rem_weekly_start !== null ? `${(p7.rem_weekly_start * 100).toFixed(2)}%` : 'n/a'
  const remLatestPct = p7.rem_weekly_latest !== null ? `${(p7.rem_weekly_latest * 100).toFixed(2)}%` : 'n/a'

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 7 · Active Time & Token Compute
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
            cap {cap}s
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 font-mono-tabular text-xs sm:grid-cols-3">
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">Net Active</div>
            <div className="mt-1 text-base font-semibold text-primary">{hrs.netHours.toFixed(2)}h</div>
            <div className="text-[10px] text-base-content/50">60s–300s cap</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">Overhead</div>
            <div className="mt-1 text-base font-semibold text-warning">{hrs.overheadHours.toFixed(2)}h</div>
            <div className="text-[10px] text-base-content/50">ops & skips</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">Std */2 Wall</div>
            <div className="mt-1 text-base font-semibold text-base-content">
              {p7.standardized_2min_wall_hours.toFixed(2)}h
            </div>
            <div className="text-[10px] text-base-content/50">+{p7.standardized_2min_idle_hours.toFixed(2)}h idle</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">Cache Hit</div>
            <div className="mt-1 text-base font-semibold text-accent">{(quota.cacheHitRatio * 100).toFixed(2)}%</div>
            <div className="text-[10px] text-base-content/50">
              {(p7.total_cache_read_tokens / 1e9).toFixed(2)}B read
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">API Proxy Mid</div>
            <div className="mt-1 text-base font-semibold text-secondary">${p7.api_cost_proxy_usd_mid.toFixed(0)}</div>
            <div className="text-[10px] text-base-content/50">
              ${p7.api_cost_proxy_usd_low.toFixed(0)}–${p7.api_cost_proxy_usd_high.toFixed(0)}
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2.5">
            <div className="text-[10px] text-base-content/50 uppercase">Output Tokens</div>
            <div className="mt-1 text-base font-semibold text-base-content">
              {(p7.total_output_tokens / 1e6).toFixed(2)}M
            </div>
            <div className="text-[10px] text-base-content/50">{(p7.total_input_tokens / 1e6).toFixed(1)}M fresh in</div>
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Hybrid Weekly Quota & Tick Distributions
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent">
            {quota.observedCount} obs / {quota.estimatedCount} est
          </span>
        </div>
        <div className="mb-3 grid grid-cols-3 gap-2 font-mono-tabular text-xs">
          <div className="border border-base-content/10 bg-base-300/75 p-2">
            <div className="text-[10px] text-base-content/50">Equiv Total</div>
            <div className="text-sm font-semibold text-warning">{quota.totalPct.toFixed(1)}%</div>
            <div className="text-[10px] text-base-content/50">
              [{p7.weekly_quota_pct_low.toFixed(0)}–{p7.weekly_quota_pct_high.toFixed(0)}%]
            </div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2">
            <div className="text-[10px] text-base-content/50">Live Gate</div>
            <div className="text-sm font-semibold text-accent">{p7.live_gate_open_ticks} open</div>
            <div className="text-[10px] text-base-content/50">{p7.live_gate_skip_quota_ticks} skip_quota</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/75 p-2">
            <div className="text-[10px] text-base-content/50">rem_weekly</div>
            <div className="text-sm font-semibold text-error">{remLatestPct}</div>
            <div className="text-[10px] text-base-content/50">from {remStartPct}</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Role</th>
                <th className="text-right">n</th>
                <th className="text-right">Mean (m)</th>
                <th className="text-right">Med (m)</th>
                <th className="text-right">P90 (m)</th>
                <th className="text-right">Hours</th>
              </tr>
            </thead>
            <tbody>
              {ticks.map((t) => (
                <tr key={t.role} className="border-base-content/10">
                  <td className="text-base-content/85">{t.role}</td>
                  <td className="text-right">{t.count}</td>
                  <td className="text-right">{t.meanMin.toFixed(2)}</td>
                  <td className="text-right">{t.medianMin.toFixed(2)}</td>
                  <td className="text-right">{t.p90Min.toFixed(2)}</td>
                  <td className="text-right text-primary">{t.totalActiveHours.toFixed(2)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
