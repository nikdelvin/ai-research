import type { PeoplePayload } from '@data/builders/people'
import { useMemo, useState } from 'react'
import {
  ALIGNMENT_META,
  COHORT_META,
  filterFigures,
  RELATION_LABELS,
  sourceArchiveHref,
  TOPIC_LABELS,
  unpackEdges,
  unpackFigures,
  unpackStanceShifts
} from './people-engine'

interface BiographyDossierDeckProps {
  readonly data: PeoplePayload
  readonly selectedFigureId: string
  readonly onSelectFigure: (id: string) => void
}

export const BiographyDossierDeck = ({ data, selectedFigureId, onSelectFigure }: BiographyDossierDeckProps) => {
  const [query, setQuery] = useState('')
  const [cohort, setCohort] = useState('all')
  const [stratum, setStratum] = useState('all')
  const [nationality, setNationality] = useState('all')

  const figures = useMemo(() => unpackFigures(data.figures, data.dicts), [data.figures, data.dicts])
  const edges = useMemo(() => unpackEdges(data.edges, data.dicts), [data.edges, data.dicts])
  const shifts = useMemo(() => unpackStanceShifts(data.stanceShifts, data.dicts), [data.stanceShifts, data.dicts])
  const figureMap = useMemo(() => new Map(figures.map((f) => [f.id, f])), [figures])

  const filtered = useMemo(
    () => filterFigures(figures, query, cohort, stratum, nationality),
    [cohort, figures, nationality, query, stratum]
  )

  const active = figureMap.get(selectedFigureId) ?? filtered[0] ?? figures[0]
  const figEdges = useMemo(
    () => (active ? edges.filter((e) => e.sourceFigureId === active.id || e.targetFigureId === active.id) : []),
    [active, edges]
  )
  const figShifts = useMemo(() => (active ? shifts.filter((s) => s.figureId === active.id) : []), [active, shifts])

  return (
    <div className="flex flex-col gap-3">
      <div role="alert" className="alert border border-info/30 bg-info/10 py-2 text-xs text-base-content/90">
        <span className="font-mono-tabular">{data.meta.goldwaterRuleNotice}</span>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <aside className="border border-base-content/10 bg-base-200/75 p-3 lg:col-span-4">
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 59 biographies..."
              className="input input-xs input-bordered font-mono-tabular w-full"
              aria-label="Search key figure dossiers"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
                className="select select-xs select-bordered font-mono-tabular"
                aria-label="Filter dossiers by cohort"
              >
                <option value="all">All 7 cohorts</option>
                {data.dicts.cohorts.map((c) => (
                  <option key={c} value={c}>
                    {COHORT_META[c].shortLabel}
                  </option>
                ))}
              </select>
              <select
                value={stratum}
                onChange={(e) => setStratum(e.target.value)}
                className="select select-xs select-bordered font-mono-tabular"
                aria-label="Filter dossiers by stratum"
              >
                <option value="all">All strata</option>
                <option value="academic">Academic / Safety</option>
                <option value="commercial">Commercial / CapEx</option>
                <option value="china">China Control (4)</option>
              </select>
            </div>
            <select
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              className="select select-xs select-bordered font-mono-tabular w-full"
              aria-label="Filter dossiers by nationality"
            >
              <option value="all">All 20 nationalities</option>
              {data.nationalities.map((n) => (
                <option key={n.iso2} value={n.iso2}>
                  {n.iso2} ({n.count})
                </option>
              ))}
            </select>
            <div className="font-mono-tabular text-[10px] text-base-content/55">
              Showing {filtered.length}/{figures.length} · {data.meta.birthNullCount} null birth years ·{' '}
              {data.meta.emptyAffilCount} empty affil.
            </div>
          </div>

          <div className="mt-2 flex max-h-[540px] flex-col gap-1 overflow-y-auto pr-1">
            {filtered.map((f) => {
              const isActive = active?.id === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFigure(f.id)}
                  className={`flex flex-col items-start border p-2 text-left transition ${
                    isActive
                      ? 'border-primary/60 bg-primary/10'
                      : 'border-base-content/10 bg-base-300/35 hover:border-base-content/25'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-base-content">{f.fullName}</span>
                    <span className="font-mono-tabular text-[10px] text-base-content/55">
                      BW {f.betweennessCentrality.toFixed(0)}
                    </span>
                  </div>
                  <div className="font-mono-tabular mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-base-content/60">
                    <span>{f.primaryOrgName}</span>
                    <span>·</span>
                    <span style={{ color: COHORT_META[f.primaryCohort].color }}>
                      {COHORT_META[f.primaryCohort].shortLabel}
                    </span>
                    {f.isChinaControl && <span className="text-error">· CN</span>}
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        {active && (
          <article className="border border-base-content/10 bg-base-200/75 p-4 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-base-content/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-base-content">{active.fullName}</h3>
                <div className="font-mono-tabular mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-base-content/65">
                  <span>{active.primaryOrgName}</span>
                  {active.primaryOrgCountry && <span>({active.primaryOrgCountry})</span>}
                  <span>·</span>
                  <span>{active.birthYear !== null ? `b. ${active.birthYear}` : 'birth_year: undisclosed'}</span>
                  <span>·</span>
                  <span>{active.nationalities.join(' / ')}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {active.cohorts.map((c) => (
                    <span
                      key={c}
                      className="badge badge-outline badge-xs font-mono-tabular"
                      style={{ borderColor: COHORT_META[c].color, color: COHORT_META[c].color }}
                    >
                      {COHORT_META[c].label}
                    </span>
                  ))}
                  {active.isAcademicSafety && (
                    <span className="badge badge-success badge-xs font-mono-tabular">Academic / Safety</span>
                  )}
                  {active.isChinaControl && (
                    <span className="badge badge-error badge-xs font-mono-tabular">China Control</span>
                  )}
                  {active.affiliatedOrgIds.length === 0 && (
                    <span className="badge badge-ghost badge-xs font-mono-tabular">affiliated_org_ids: []</span>
                  )}
                </div>
              </div>
              {active.dossierPath && (
                <span className="badge badge-ghost badge-xs font-mono-tabular text-[10px] text-base-content/60">
                  {active.dossierPath}
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 font-mono-tabular text-xs sm:grid-cols-4">
              <div className="border border-base-content/10 bg-base-300/40 p-2">
                <div className="text-[10px] text-base-content/50 uppercase">Degree / BW</div>
                <div className="font-bold text-primary">
                  {active.totalDegree} / {active.betweennessCentrality.toFixed(1)}
                </div>
                <div className="text-[10px] text-base-content/55">
                  {active.inDegree} in · {active.outDegree} out
                </div>
              </div>
              <div className="border border-base-content/10 bg-base-300/40 p-2">
                <div className="text-[10px] text-base-content/50 uppercase">Stance Shifts</div>
                <div className="font-bold text-warning">
                  {active.shiftTotal} ({active.shiftReversed} rev.)
                </div>
                <div className="text-[10px] text-base-content/55">
                  {active.shiftConsistent} cons · {active.shiftEvolvedOpenly} evol
                </div>
              </div>
              <div className="border border-base-content/10 bg-base-300/40 p-2">
                <div className="text-[10px] text-base-content/50 uppercase">Org Models / Claims</div>
                <div className="font-bold text-accent">
                  {active.orgOpenWeightModels}/{active.orgModelsTotal} open
                </div>
                <div className="text-[10px] text-base-content/55">
                  {active.orgInflatedOrFalsifiedClaims}/{active.orgClaimAudits} infl/fals
                </div>
              </div>
              <div className="border border-base-content/10 bg-base-300/40 p-2">
                <div className="text-[10px] text-base-content/50 uppercase">Deals / FCF / Bots</div>
                <div className="font-bold text-secondary">
                  {active.orgStructuredDeals} (${active.orgStructuredDealsUsdB.toFixed(1)}B)
                </div>
                <div className="text-[10px] text-base-content/55">
                  {active.orgLatestSbcAdjFcfUsdB !== null
                    ? `FCF $${active.orgLatestSbcAdjFcfUsdB}B`
                    : active.orgVerifiedRobotShipmentsMax !== null
                      ? `Bots ${active.orgVerifiedRobotShipmentsMax.toLocaleString()}`
                      : 'No parent fin.'}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 text-xs">
              <div>
                <h4 className="font-display text-[11px] font-semibold tracking-wider text-primary uppercase">
                  Formative Background (Public Record)
                </h4>
                <p className="mt-1 leading-relaxed text-base-content/85">{active.formativeBackgroundSummary}</p>
              </div>
              <div>
                <h4 className="font-display text-[11px] font-semibold tracking-wider text-primary uppercase">
                  Personal Growth & Career Trajectory
                </h4>
                <p className="mt-1 leading-relaxed text-base-content/85">{active.personalGrowthTrajectory}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="border border-base-content/10 bg-base-300/35 p-2.5">
                  <h4 className="font-display text-[10px] font-semibold tracking-wider text-base-content/60 uppercase">
                    Decision Style Notes
                  </h4>
                  <p className="mt-1 text-base-content/80">{active.decisionStyleNotes}</p>
                </div>
                <div className="border border-base-content/10 bg-base-300/35 p-2.5">
                  <h4 className="font-display text-[10px] font-semibold tracking-wider text-base-content/60 uppercase">
                    Governance Control Notes
                  </h4>
                  <p className="mt-1 text-base-content/80">{active.governanceControlNotes}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <h4 className="font-display text-[10px] font-semibold tracking-wider text-base-content/60 uppercase">
                    Education & Mentors
                  </h4>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-base-content/75">
                    {active.educationAndMentors.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-display text-[10px] font-semibold tracking-wider text-base-content/60 uppercase">
                    Key Structural Tension Points
                  </h4>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-base-content/75">
                    {active.keyTensionPoints.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {active.statedWorldviewTags.map((tag) => (
                  <span key={tag} className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="border-t border-base-content/10 pt-2">
                <div className="font-display mb-1 text-[10px] font-semibold tracking-wider text-base-content/55 uppercase">
                  Primary Sources ({active.primarySourceIds.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {active.primarySourceIds.map((sid) => (
                    <a
                      key={sid}
                      href={sourceArchiveHref(sid)}
                      className="badge badge-info badge-outline badge-xs font-mono-tabular hover:badge-info"
                      data-astro-prefetch
                    >
                      {sid}
                    </a>
                  ))}
                </div>
              </div>

              {figShifts.length > 0 && (
                <div className="border-t border-base-content/10 pt-2">
                  <div className="font-display mb-1 text-[10px] font-semibold tracking-wider text-base-content/55 uppercase">
                    Linked Stance Shifts ({figShifts.length})
                  </div>
                  <div className="flex flex-col gap-1">
                    {figShifts.map((s) => (
                      <div key={s.shiftId} className="border border-base-content/10 bg-base-300/30 p-2 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-semibold text-base-content">
                            {TOPIC_LABELS[s.topic]} ({s.earlierDate} → {s.laterDate})
                          </span>
                          <span
                            className={`badge badge-xs font-mono-tabular ${ALIGNMENT_META[s.revealedActionAlignment].badgeClass}`}
                          >
                            {ALIGNMENT_META[s.revealedActionAlignment].label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-base-content/70">{s.catalystEvent}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {figEdges.length > 0 && (
                <div className="border-t border-base-content/10 pt-2">
                  <div className="font-display mb-1 text-[10px] font-semibold tracking-wider text-base-content/55 uppercase">
                    Linked Network Edges ({figEdges.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {figEdges.map((e) => {
                      const otherId = e.sourceFigureId === active.id ? e.targetFigureId : e.sourceFigureId
                      return (
                        <button
                          key={e.edgeId}
                          type="button"
                          onClick={() => onSelectFigure(otherId)}
                          className="badge badge-ghost badge-xs font-mono-tabular cursor-pointer hover:badge-primary"
                        >
                          {e.sourceFigureId === active.id ? '→' : '←'} {figureMap.get(otherId)?.fullName ?? otherId} (
                          {RELATION_LABELS[e.relationType]})
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  )
}
