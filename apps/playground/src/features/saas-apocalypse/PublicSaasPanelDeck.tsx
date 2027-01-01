import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { useMemo } from 'react'
import {
  COHORT_LABELS,
  computeMannWhitneyU,
  filterPanelRows,
  summarizeFilteredCohort,
  unpackAnnualPanel,
  unpackIssuers
} from './saas-apocalypse-engine'
import {
  dispatchSaasIssuerSelect,
  SAAS_COHORT_FILTERS,
  SAAS_ERA_FILTERS,
  SAAS_SEGMENT_FILTERS,
  type SaasCohortFilter,
  type SaasEraFilter,
  type SaasSegmentFilter,
  writeUrlParam
} from './url-state'

interface PublicSaasPanelDeckProps {
  readonly data: SaasApocalypsePayload
  readonly cohort: SaasCohortFilter
  readonly era: SaasEraFilter
  readonly segment: SaasSegmentFilter
  readonly exPltr: boolean
  readonly onFilterChange: (patch: {
    cohort?: SaasCohortFilter
    era?: SaasEraFilter
    segment?: SaasSegmentFilter
    exPltr?: boolean
  }) => void
}

const fmt = (v: number | null | undefined, suffix = ''): string =>
  v === null || v === undefined ? '—' : `${v.toFixed(1)}${suffix}`

export const PublicSaasPanelDeck = ({
  data,
  cohort,
  era,
  segment,
  exPltr,
  onFilterChange
}: PublicSaasPanelDeckProps) => {
  const issuers = useMemo(() => unpackIssuers(data.issuers, data.dicts), [data])
  const annual = useMemo(() => unpackAnnualPanel(data.annualPanel, issuers, data.dicts), [data, issuers])

  const filtered = useMemo(
    () => filterPanelRows(annual, { cohort, era, segment, exPltr }),
    [annual, cohort, era, segment, exPltr]
  )
  const summary = useMemo(() => summarizeFilteredCohort(filtered), [filtered])

  const liveMwu = useMemo(() => {
    const base = filterPanelRows(annual, { era: era === 'all' ? 'ai_era' : era, segment, exPltr })
    const seatEv = base
      .filter((r) => r.pricing_cohort_binary === 'per_seat')
      .map((r) => r.ev_multiple_forward_ntm)
      .filter((v): v is number => v !== null)
    const nonSeatEv = base
      .filter((r) => r.pricing_cohort_binary !== 'per_seat')
      .map((r) => r.ev_multiple_forward_ntm)
      .filter((v): v is number => v !== null)
    return computeMannWhitneyU(seatEv, nonSeatEv)
  }, [annual, era, segment, exPltr])

  const ols = data.analysis.clusteredOlsModels
  const controls = data.analysis.controlCohorts

  const update = (patch: {
    cohort?: SaasCohortFilter
    era?: SaasEraFilter
    segment?: SaasSegmentFilter
    exPltr?: boolean
  }): void => {
    if (patch.cohort !== undefined) writeUrlParam('cohort', patch.cohort, 'all')
    if (patch.era !== undefined) writeUrlParam('era', patch.era, 'all')
    if (patch.segment !== undefined) writeUrlParam('segment', patch.segment, 'all')
    if (patch.exPltr !== undefined) writeUrlParam('exPltr', patch.exPltr ? '1' : '0', '1')
    onFilterChange(patch)
    dispatchSaasIssuerSelect(patch)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="alert border border-warning/30 bg-warning/10 py-2 text-xs text-base-content/85">
        <span className="font-mono-tabular">{data.meta.nonInvestmentAdviceNotice}</span>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter pricing cohort"
            className="select select-xs font-mono-tabular border-base-content/20 bg-base-300"
            value={cohort}
            onChange={(e) => {
              const v = e.target.value as SaasCohortFilter
              if ((SAAS_COHORT_FILTERS as readonly string[]).includes(v)) update({ cohort: v })
            }}
          >
            <option value="all">All Cohorts (40)</option>
            <option value="per_seat">Per-Seat (15)</option>
            <option value="hybrid_seat_usage">Hybrid Seat+Usage (15)</option>
            <option value="usage_consumption">Usage / Consumption (9)</option>
            <option value="outcome_based">Outcome-Based PLTR (1)</option>
          </select>

          <select
            aria-label="Filter era"
            className="select select-xs font-mono-tabular border-base-content/20 bg-base-300"
            value={era}
            onChange={(e) => {
              const v = e.target.value as SaasEraFilter
              if ((SAAS_ERA_FILTERS as readonly string[]).includes(v)) update({ era: v })
            }}
          >
            <option value="all">All Eras (incl. 2023 span)</option>
            <option value="pre_ai">Pre-AI (2019–2022)</option>
            <option value="spanning">Spanning (2023)</option>
            <option value="ai_era">AI Era (2023–2026)</option>
          </select>

          <select
            aria-label="Filter segment"
            className="select select-xs font-mono-tabular border-base-content/20 bg-base-300"
            value={segment}
            onChange={(e) => {
              const v = e.target.value as SaasSegmentFilter
              if ((SAAS_SEGMENT_FILTERS as readonly string[]).includes(v)) update({ segment: v })
            }}
          >
            <option value="all">All Segments</option>
            <option value="b2b_web_saas">B2B Web SaaS (36)</option>
            <option value="desktop_creative_os_devtools">Desktop/EDA Controls (4)</option>
          </select>

          <label className="label cursor-pointer gap-2 py-0 text-xs">
            <input
              type="checkbox"
              className="checkbox checkbox-xs checkbox-warning"
              checked={exPltr}
              onChange={(e) => update({ exPltr: e.target.checked })}
            />
            <span className="font-mono-tabular">Isolate PLTR (ex_PLTR)</span>
          </label>
        </div>

        <div className="font-mono-tabular flex flex-wrap gap-3 text-[11px] text-base-content/75">
          <span>
            Rows: <strong className="text-primary">{summary.rowCount}</strong> ({summary.issuerCount} issuers)
          </span>
          <span>
            EV/NTM: <strong>{fmt(summary.evNtmMedian, '×')}</strong>
          </span>
          <span>
            Exact NDR: <strong>{fmt(summary.ndrExactMedian, '%')}</strong> (n={summary.ndrExactCount},{' '}
            {summary.ndrSub100Count} &lt;100%)
          </span>
          <span>
            CAC: <strong>{fmt(summary.cacGaapMedian, ' mo')}</strong>
          </span>
          <span>
            R40: <strong>{fmt(summary.ruleOf40Median, '%')}</strong>
          </span>
          <span>
            MW-U EV p=<strong>{liveMwu.pValueTwoSided.toFixed(4)}</strong>
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            CR1 Issuer-Clustered OLS (ln EV/NTM, ex_PLTR)
          </h3>
          <p className="font-mono-tabular mb-2 text-[11px] text-base-content/55">
            Controls: YoY growth, FCF margin, desktop segment, and Year FE. Excludes 7 trailing_ltm rows.
          </p>
          <div className="overflow-x-auto">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] uppercase text-base-content/55">
                  <th>Model</th>
                  <th>n / G</th>
                  <th>R²</th>
                  <th>Rule-of-X</th>
                  <th>β (Seat / DiD)</th>
                  <th>p</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    label: 'Pre-AI (no FE)',
                    m: ols.preAiExPltrNoYearFe,
                    term: 'is_per_seat',
                    disc: ols.preAiExPltrNoYearFe.perSeatDiscountPct
                  },
                  {
                    label: 'AI Era (no FE)',
                    m: ols.aiEraExPltrNoYearFe,
                    term: 'is_per_seat',
                    disc: ols.aiEraExPltrNoYearFe.perSeatDiscountPct
                  },
                  {
                    label: 'AI Era (+Year FE)',
                    m: ols.aiEraExPltrWithYearFe,
                    term: 'is_per_seat',
                    disc: ols.aiEraExPltrWithYearFe.perSeatDiscountPct
                  },
                  {
                    label: 'Pooled DiD',
                    m: ols.pooledDidExPltr,
                    term: 'seat_x_ai_era',
                    disc: ols.pooledDidExPltr.didSeatDiscountPct
                  }
                ].map(({ label, m, term, disc }) => {
                  const coef = m.coefficients.find((c) => c.name === term)
                  return (
                    <tr key={label} className="border-base-content/10">
                      <td className="font-semibold text-base-content">{label}</td>
                      <td>
                        {m.n} / {m.clusterCount}
                      </td>
                      <td>{m.r2.toFixed(4)}</td>
                      <td>{m.ruleOfXRatio !== null ? `${m.ruleOfXRatio.toFixed(2)}×` : '—'}</td>
                      <td className={disc !== null && disc < -10 ? 'text-error' : 'text-base-content/80'}>
                        {coef ? `${coef.estimate.toFixed(4)} (${disc?.toFixed(1)}%)` : '—'}
                      </td>
                      <td>{coef ? coef.pValueNormal.toFixed(4) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Cohort-Era Medians (ex_PLTR) & Controls
          </h3>
          <div className="overflow-x-auto">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] uppercase text-base-content/55">
                  <th>Cohort</th>
                  <th>Era</th>
                  <th>EV/NTM</th>
                  <th>Exact NDR</th>
                  <th>CAC (mo)</th>
                  <th>FCF %</th>
                  <th>R40 %</th>
                </tr>
              </thead>
              <tbody>
                {data.analysis.cohortEraSummaries.binaryExPltr.map((c) => (
                  <tr key={`${c.cohort}-${c.era}`} className="border-base-content/10">
                    <td className="font-semibold">{COHORT_LABELS[c.cohort] ?? c.cohort}</td>
                    <td>{c.era}</td>
                    <td>{fmt(c.evNtmMedian, '×')}</td>
                    <td>
                      {fmt(c.ndrExactMedian, '%')} <span className="text-base-content/45">(n={c.ndrExactN})</span>
                    </td>
                    <td>{fmt(c.cacGaapMedian)}</td>
                    <td>{fmt(c.fcfMedian, '%')}</td>
                    <td>{fmt(c.ruleOf40Median, '%')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular">
            <span className="text-base-content/55">Desktop/EDA ({controls.desktopEdaControls.length}):</span>
            {controls.desktopEdaControls.map((c) => (
              <span key={c.org_id} className="badge badge-outline badge-xs border-info/40 text-info">
                {c.ticker}
              </span>
            ))}
            <span className="ml-2 text-base-content/55">Exited ({controls.exitedAcquiredControls.length}):</span>
            {controls.exitedAcquiredControls.map((c) => (
              <span key={c.org_id} className="badge badge-outline badge-xs border-secondary/40 text-secondary">
                {c.ticker}
              </span>
            ))}
            <span className="ml-2 badge badge-soft badge-warning badge-xs">
              ZI→GTM ({data.meta.zoominfoMatchedRows} rows)
            </span>
          </div>
        </section>
      </div>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {data.analysis.hypotheses.map((h) => (
          <article key={h.id} className="border border-base-content/10 bg-base-200/75 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-bold text-primary">{h.id}</span>
              <span
                className={`badge badge-xs font-mono-tabular uppercase ${h.status === 'supported' ? 'badge-soft badge-success' : 'badge-soft badge-warning'}`}
              >
                {h.status}
              </span>
            </div>
            <h4 className="font-display mt-1 text-xs font-semibold text-base-content">{h.title}</h4>
            <p className="font-mono-tabular mt-1 text-[10px] text-accent">{h.keyStatistic}</p>
            <p className="mt-1 text-[11px] leading-snug text-base-content/70">{h.falsificationCondition}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
