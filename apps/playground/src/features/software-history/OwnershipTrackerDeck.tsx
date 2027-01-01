import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { useMemo, useState } from 'react'
import {
  CURRENT_TIER_ORDER,
  filterRevocations,
  INIT_REGIME_ORDER,
  PAPER_X_LAWS_L1_TO_L6,
  REGIME_LABELS,
  sourceArchiveHref,
  TIER_LABELS,
  unpackFindings,
  unpackMilestones,
  unpackRevocationEvents
} from './software-history-engine'
import { writeUrlParam } from './url-state'

interface OwnershipTrackerDeckProps {
  readonly data: SoftwareHistoryPayload
  readonly jurisdictionFilter: string
  readonly regimeFilter: string
  readonly onFilterChange: (patch: { jurisdiction?: string; regime?: string }) => void
}

export const OwnershipTrackerDeck = ({
  data,
  jurisdictionFilter,
  regimeFilter,
  onFilterChange
}: OwnershipTrackerDeckProps) => {
  const [postureFilter, setPostureFilter] = useState('all')
  const [impactFilter, setImpactFilter] = useState('all')
  const [expandedLawId, setExpandedLawId] = useState<string>('L4')

  const revEvents = useMemo(() => unpackRevocationEvents(data.revocations, data.dicts), [data])
  const findings = useMemo(() => unpackFindings(data.findings, data.dicts), [data])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data])

  const countries = useMemo(() => Array.from(new Set(revEvents.map((e) => e.country_iso2))).sort(), [revEvents])
  const postures = useMemo(() => Array.from(new Set(revEvents.map((e) => e.legal_posture))).sort(), [revEvents])
  const impacts = useMemo(() => Array.from(new Set(revEvents.map((e) => e.impact_direction))).sort(), [revEvents])

  const filteredEvents = useMemo(
    () =>
      filterRevocations(revEvents, {
        jurisdiction: jurisdictionFilter,
        regime: regimeFilter,
        posture: postureFilter,
        impactDirection: impactFilter
      }),
    [revEvents, jurisdictionFilter, regimeFilter, postureFilter, impactFilter]
  )

  const matrix = data.analysis.ownershipRatchetTransitions.matrix3x3
  const asym = data.analysis.ownershipRatchetTransitions.userUtilityVsVendorEntity
  const ecSpotlight = revEvents.find(
    (e) =>
      (e.docket_or_statute_id ?? '').includes('4110') || e.summary.includes('4110') || e.summary.includes('1,294,188')
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            3×3 Ownership-Revocability Transition Matrix (n=296)
          </h3>
          <p className="font-mono-tabular mt-0.5 text-[10px] text-base-content/60">
            Row shares show rightward drift; 0/126 cloud-native launches reverted offline.
          </p>
          <table className="table table-xs mt-3 font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Initial t=0 Regime</th>
                {CURRENT_TIER_ORDER.map((t) => (
                  <th key={t} className="text-right">
                    {TIER_LABELS[t]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INIT_REGIME_ORDER.map((reg) => (
                <tr key={reg} className="border-base-content/10">
                  <td className="text-base-content/90">{REGIME_LABELS[reg]}</td>
                  {CURRENT_TIER_ORDER.map((t) => {
                    const cell = matrix.find((c) => c.initialOwnershipRegime === reg && c.currentTier === t)
                    const isZeroReverse = reg === 'init_cloud_mobile_or_ai_tethered' && t === 'offline_perpetual'
                    return (
                      <td key={t} className={`text-right ${isZeroReverse ? 'font-bold text-error' : ''}`}>
                        {cell?.count ?? 0}{' '}
                        <span className="text-[10px] text-base-content/55">
                          ({(cell?.rowSharePct ?? 0).toFixed(1)}%)
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 flex flex-wrap gap-2 font-mono-tabular text-[10px]">
            {Object.entries(data.analysis.ownershipRatchetTransitions.ratchetDirectionCounts).map(([dir, cnt]) => (
              <span key={dir} className="badge badge-outline badge-xs border-base-content/20">
                {dir}: {cnt}
              </span>
            ))}
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            User-Utility Asymmetry: Cloud Games vs. Forkable OSS
          </h3>
          <p className="font-mono-tabular mt-0.5 text-[10px] text-warning">
            Caveat: curated landmark OSS overstates typical npm/GitHub package survival.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="border border-error/30 bg-error/5 p-3 text-xs">
              <div className="font-mono-tabular text-[11px] font-semibold text-error">
                0 / {asym.terminalCloudGamesCount} Playable Terminal Cloud Games
              </div>
              <p className="mt-1 text-[10px] text-base-content/65">{asym.terminalCloudGamesPlayableDesc}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {asym.terminalCloudGameIds.map((id) => (
                  <span key={id} className="badge badge-outline badge-xs font-mono-tabular border-error/35 text-[9px]">
                    {id}
                  </span>
                ))}
              </div>
            </div>
            <div className="border border-success/30 bg-success/5 p-3 text-xs">
              <div className="font-mono-tabular text-[11px] font-semibold text-success">
                {asym.terminalOssWithForkOrSuccessorCount} / {asym.terminalOssCount} Continued OSS Lineages
              </div>
              <p className="mt-1 text-[10px] text-base-content/65">
                Community forks, OpenJDK successor &amp; CNCF continuation; only Caldera liquidated.
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {asym.terminalOssForkIds.map((id) => (
                  <span
                    key={id}
                    className="badge badge-outline badge-xs font-mono-tabular border-success/35 text-[9px]"
                  >
                    {id}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {ecSpotlight && (
        <div className="border border-primary/40 bg-primary/5 p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tabular font-semibold text-primary">
              Disclosure-Without-Ownership Ceiling Spotlight ·{' '}
              {ecSpotlight.docket_or_statute_id ?? ecSpotlight.event_id} ({ecSpotlight.date})
            </span>
            <a
              href={sourceArchiveHref(ecSpotlight.source_id)}
              data-astro-prefetch
              className="link link-primary font-mono-tabular text-[10px]"
            >
              {ecSpotlight.source_id} ↗
            </a>
          </div>
          <p className="mt-1 text-base-content/85">{ecSpotlight.summary}</p>
        </div>
      )}

      <div className="border border-base-content/10 bg-base-200/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Digital-Ownership Revocation &amp; Statutory Tracker ({filteredEvents.length} / {revEvents.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <select
              aria-label="Filter jurisdiction"
              className="select select-xs select-bordered font-mono-tabular bg-base-300"
              value={jurisdictionFilter}
              onChange={(e) => {
                onFilterChange({ jurisdiction: e.target.value })
                writeUrlParam('jurisdiction', e.target.value, 'all')
              }}
            >
              <option value="all">All Jurisdictions ({countries.length})</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter event regime"
              className="select select-xs select-bordered font-mono-tabular bg-base-300"
              value={regimeFilter}
              onChange={(e) => {
                onFilterChange({ regime: e.target.value })
                writeUrlParam('regime', e.target.value, 'all')
              }}
            >
              <option value="all">All Regimes</option>
              <option value="eula_lockout_or_shutdown">EULA / Shutdown (13)</option>
              <option value="statutory_or_judicial_countermovement">Statutory / Judicial (18)</option>
            </select>
            <select
              aria-label="Filter legal posture"
              className="select select-xs select-bordered font-mono-tabular bg-base-300"
              value={postureFilter}
              onChange={(e) => setPostureFilter(e.target.value)}
            >
              <option value="all">All Postures</option>
              {postures.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter impact direction"
              className="select select-xs select-bordered font-mono-tabular bg-base-300"
              value={impactFilter}
              onChange={(e) => setImpactFilter(e.target.value)}
            >
              <option value="all">All Directions</option>
              {impacts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 max-h-64 overflow-y-auto flex flex-col gap-2">
          {filteredEvents.map((ev) => (
            <div key={ev.event_id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[10px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-primary">{ev.date}</span>
                  <span className="badge badge-outline badge-xs">{ev.country_iso2}</span>
                  <span
                    className={`badge badge-xs ${
                      ev.event_regime === 'eula_lockout_or_shutdown' ? 'badge-error' : 'badge-info'
                    }`}
                  >
                    {ev.event_regime === 'eula_lockout_or_shutdown' ? 'EULA / Shutdown' : 'Statutory / Judicial'}
                  </span>
                  <span className="text-base-content/60">{ev.legal_posture}</span>
                </div>
                <a href={sourceArchiveHref(ev.source_id)} data-astro-prefetch className="link link-primary">
                  {ev.docket_or_statute_id ?? ev.source_id} ↗
                </a>
              </div>
              <p className="mt-1 text-base-content/85">{ev.summary}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display text-sm font-semibold text-base-content">
          Six Historical Laws (P10.10 L1–L6) Paired With Counter-L1..L6 &amp; 2027–2035 Falsification
        </h3>
        <div className="mt-2 flex flex-col gap-2">
          {PAPER_X_LAWS_L1_TO_L6.map((law) => {
            const open = expandedLawId === law.id
            return (
              <div key={law.id} className="border border-base-content/10 bg-base-300/35">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-base-300/60"
                  onClick={() => setExpandedLawId(open ? '' : law.id)}
                >
                  <span className="font-display font-semibold text-base-content">
                    <span className="font-mono-tabular mr-2 text-primary">{law.id}</span>
                    {law.title}
                  </span>
                  <span className="font-mono-tabular text-[10px] text-base-content/55">
                    {law.window} {open ? '−' : '+'}
                  </span>
                </button>
                {open && (
                  <div className="grid gap-3 border-t border-base-content/10 p-3 text-xs md:grid-cols-2">
                    <div>
                      <div className="font-mono-tabular text-[10px] uppercase text-primary">Law {law.id}</div>
                      <p className="mt-1 text-base-content/90">{law.lawSummary}</p>
                      <p className="font-mono-tabular mt-1 text-[10px] text-base-content/65">{law.empiricalAnchor}</p>
                    </div>
                    <div>
                      <div className="font-mono-tabular text-[10px] uppercase text-warning">
                        {law.counterId} · {law.counterTitle}
                      </div>
                      <p className="mt-1 text-base-content/85">{law.counterSummary}</p>
                      <div className="font-mono-tabular mt-2 text-[10px]">
                        <div className="text-error">Bull-Falsify: {law.bullFalsification}</div>
                        <div className="text-success">Bear-Confirm: {law.bearConfirmation}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            2 Empirically Observed Ring 2C Mechanisms
          </h3>
          <div className="mt-2 flex flex-col gap-3">
            {data.mechanisms.map((mech) => (
              <div key={mech.id} className="border border-base-content/10 bg-base-300/35 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-semibold text-primary">{mech.name}</span>
                  <span className="badge badge-success badge-xs font-mono-tabular">{mech.empiricalStatus}</span>
                </div>
                <div className="font-mono-tabular mt-1 text-[10px] text-base-content/60">
                  {mech.sourceRings.join(',')} → {mech.targetRings.join(',')} · {mech.loopPolarity} · {mech.sourceCount}{' '}
                  sources
                </div>
                <p className="mt-1.5 text-base-content/85">{mech.mechanismSummary}</p>
                <p className="font-mono-tabular mt-1 text-[10px] text-base-content/65">
                  {mech.quantifiedElasticityOrThreshold}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            10 Ring 2C Findings (P10.01–P10.10) &amp; {milestones.length} Milestones
          </h3>
          <div className="mt-2 max-h-72 overflow-y-auto flex flex-col gap-2">
            {findings.map((f) => (
              <div key={f.finding_id} className="border border-base-content/10 bg-base-300/35 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px]">
                  <span className="font-semibold text-primary">{f.step_id}</span>
                  <span className="text-base-content/55">
                    {f.evidence_tier} · {f.source_count} sources
                  </span>
                </div>
                <div className="font-display mt-0.5 font-semibold text-base-content">{f.title}</div>
                <p className="mt-0.5 text-[11px] text-base-content/80">{f.quantitative_effect_summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/60 p-3 font-mono-tabular text-[10px] text-base-content/70 flex flex-wrap justify-between gap-2">
        <span>
          Ring 2C Provenance: {data.meta.phase10ShaVerifiedCount}/{data.meta.phase10SourceCount} src-p10* SHA-verified (
          {data.meta.phase10OpenCardCount} open-cards, {data.meta.phase10DigestCount} digests,{' '}
          {data.meta.phase10TotalCitations.toLocaleString('en-US')} OpenAlex cites)
        </span>
        <span>
          Direct linked Ring 2C sources: {data.meta.linkedSourceShaVerifiedCount}/{data.meta.linkedSourceCount}{' '}
          SHA-verified · 0 synthetic SHAs
        </span>
      </div>
    </div>
  )
}
