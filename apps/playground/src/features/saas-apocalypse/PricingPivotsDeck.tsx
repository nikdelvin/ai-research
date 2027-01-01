import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { useMemo, useState } from 'react'
import {
  COHORT_LABELS,
  sourceArchiveHref,
  unpackAnnualPanel,
  unpackCohortIndexes,
  unpackIssuers,
  unpackPricingPivots
} from './saas-apocalypse-engine'

interface PricingPivotsDeckProps {
  readonly data: SaasApocalypsePayload
}

export const PricingPivotsDeck = ({ data }: PricingPivotsDeckProps) => {
  const [query, setQuery] = useState('')
  const issuers = useMemo(() => unpackIssuers(data.issuers, data.dicts), [data])
  const annual = useMemo(() => unpackAnnualPanel(data.annualPanel, issuers, data.dicts), [data, issuers])
  const indexes = useMemo(() => unpackCohortIndexes(data.cohortIndexes, data.dicts), [data])
  const pivots = useMemo(() => unpackPricingPivots(data.pricingPivots, data.dicts), [data])

  const filteredPivots = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return pivots
    return pivots.filter((p) =>
      `${p.ticker_or_cohort} ${p.org_name} ${p.pricing_model_type} ${p.ai_pricing_shift_notes ?? ''}`
        .toLowerCase()
        .includes(q)
    )
  }, [pivots, query])

  const sub100Rows = useMemo(
    () => annual.filter((r) => r.ndr_exact_disclosed_pct !== null && r.ndr_exact_disclosed_pct < 100),
    [annual]
  )

  const attrition = data.analysis.ndrDisclosureAttrition
  const bvpLatest = indexes.find((i) => i.ticker_or_cohort === 'BVP-EMCLOUD' && i.period === '2026-12')
  const keybanc = indexes.filter((i) => i.ticker_or_cohort === 'KEYBANC-SAPPHIRE-PRIVATE-SAAS')
  const bench = indexes.filter((i) => i.ticker_or_cohort === 'BENCHMARKIT-PRIVATE-SAAS')

  return (
    <div className="flex flex-col gap-4">
      {attrition.pairedTestUnderpowered && (
        <div className="alert border border-error/35 bg-error/10 py-2 text-xs">
          <span className="font-mono-tabular">
            <strong>Underpowered Paired NDR Warning:</strong> Only{' '}
            <strong>n={attrition.pairedExactNdrIssuersTotal}</strong> paired issuers (
            {attrition.pairedExactNdrSeatIssuers} seat, {attrition.pairedExactNdrNonSeatIssuers} non-seat) disclose
            exact 10-K NDR in both eras after <strong>{attrition.statusCounts.retired_from_10k ?? 0}</strong>{' '}
            <code>retired_from_10k</code> rows.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <article className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-warning">
              BVP-EMCLOUD
            </span>
            <span className="badge badge-ghost badge-xs font-mono-tabular">10 rows</span>
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-base-content">
            {bvpLatest?.ev_ntm_revenue_multiple?.toFixed(2) ?? '—'}× EV/NTM
          </p>
          <p className="font-mono-tabular mt-1 text-[11px] text-base-content/60">
            Peak 14.13× (2021-08) → 3.97× (2022-11) → 3.37× (2026-05) → 4.31× (2026-12)
          </p>
        </article>
        <article className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-primary">
              KeyBanc / Sapphire
            </span>
            <span className="badge badge-ghost badge-xs font-mono-tabular">{keybanc.length} rows</span>
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-base-content">Private SaaS Medians</p>
          <p className="font-mono-tabular mt-1 text-[11px] text-base-content/60">
            {keybanc.map((k) => `${k.period}: NDR ${k.net_dollar_retention_pct ?? '—'}%`).join(' · ')}
          </p>
        </article>
        <article className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-accent">
              Benchmarkit Private
            </span>
            <span className="badge badge-ghost badge-xs font-mono-tabular">{bench.length} rows</span>
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-base-content">Survey CAC Benchmarks</p>
          <p className="font-mono-tabular mt-1 text-[11px] text-base-content/60">
            {bench.map((k) => `${k.period}: CAC ${k.cac_payback_months ?? '—'} mo`).join(' · ')}
          </p>
        </article>
      </div>

      <section className="border border-base-content/10 bg-base-200/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-base-content">
              AI Pricing Pivot Case Ledger ({filteredPivots.length}/{pivots.length})
            </h3>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Includes C3.ai FY23 cautionary consumption-transition control.
            </p>
          </div>
          <input
            type="search"
            placeholder="Filter pivot ticker or model…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input input-xs font-mono-tabular border-base-content/20 bg-base-300"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredPivots.map((p) => {
            const isC3 = p.ticker_or_cohort === 'AI' || p.org_id === 'c3-ai'
            return (
              <article
                key={p.snapshot_id}
                className={`flex flex-col justify-between border p-3 ${isC3 ? 'border-warning/40 bg-warning/5' : 'border-base-content/10 bg-base-300/40'}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-primary">
                      {p.ticker_or_cohort} · {p.period}
                    </span>
                    <span
                      className={`badge badge-xs font-mono-tabular ${isC3 ? 'badge-warning badge-soft' : 'badge-ghost'}`}
                    >
                      {isC3 ? 'Cautionary Control' : (COHORT_LABELS[p.pricing_model_type] ?? p.pricing_model_type)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-base-content/80">
                    {p.ai_pricing_shift_notes ?? 'No note recorded.'}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono-tabular text-base-content/50">
                  <span>{p.evidence_tier}</span>
                  <a href={sourceArchiveHref(p.source_id)} className="link link-primary" data-astro-prefetch>
                    Source →
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            2026 10-Q Bridge Cohort Summary (101 rows, 34 issuers)
          </h3>
          <div className="overflow-x-auto mt-2">
            <table className="table table-xs font-mono-tabular">
              <thead>
                <tr className="text-[10px] uppercase text-base-content/55">
                  <th>Cohort</th>
                  <th>Rows / Issuers</th>
                  <th>YoY %</th>
                  <th>FCF %</th>
                  <th>R40 %</th>
                  <th>OpM %</th>
                  <th>SBC %</th>
                </tr>
              </thead>
              <tbody>
                {data.analysis.quarterlyBridge2026.map((q) => (
                  <tr key={q.pricingModelType} className="border-base-content/10">
                    <td className="font-semibold">{COHORT_LABELS[q.pricingModelType] ?? q.pricingModelType}</td>
                    <td>
                      {q.rowCount} / {q.issuerCount}
                    </td>
                    <td>{q.yoyMedian?.toFixed(1) ?? '—'}%</td>
                    <td>{q.fcfMedian?.toFixed(1) ?? '—'}%</td>
                    <td className={q.pricingModelType === 'outcome_based' ? 'text-accent font-bold' : ''}>
                      {q.ruleOf40Median?.toFixed(1) ?? '—'}%
                    </td>
                    <td className={(q.opMarginMedian ?? 0) < 0 ? 'text-error' : ''}>
                      {q.opMarginMedian?.toFixed(1) ?? '—'}%
                    </td>
                    <td>{q.sbcPctMedian?.toFixed(1) ?? '—'}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Sub-100% Exact Disclosed NDR Contraction Rows ({sub100Rows.length})
          </h3>
          <p className="font-mono-tabular mb-2 text-[11px] text-base-content/55">
            All observed sub-100% exact disclosures sit in the per_seat cohort.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sub100Rows.map((r) => (
              <span key={r.snapshot_id} className="badge badge-soft badge-error badge-sm font-mono-tabular">
                {r.ticker_or_cohort}
                {r.benchmark_ticker && r.benchmark_ticker !== r.ticker_or_cohort ? ` (${r.benchmark_ticker})` : ''} ·{' '}
                {r.period}: {r.ndr_exact_disclosed_pct?.toFixed(1)}%
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
