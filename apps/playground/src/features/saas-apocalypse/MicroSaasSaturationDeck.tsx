import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { withBase } from '@lib/base-path'
import { useMemo } from 'react'
import {
  computeAttentionCongestionCac,
  computeCesValueShare,
  DIM_LABELS,
  SAT_DIM_ORDER,
  unpackSaturationSeriesList
} from './saas-apocalypse-engine'
import { dispatchSaasSaturationSelect, writeUrlParam } from './url-state'

interface MicroSaasSaturationDeckProps {
  readonly data: SaasApocalypsePayload
  readonly dim: string
  readonly metric: string
  readonly cesAlpha: number
  readonly cesSigma: number
  readonly cesRatio: number
  readonly entryCostRatio: number
  readonly eta: number
  readonly zeroClick: number
  readonly onChange: (patch: {
    dim?: string
    metric?: string
    cesAlpha?: number
    cesSigma?: number
    cesRatio?: number
    entryCostRatio?: number
    eta?: number
    zeroClick?: number
  }) => void
}

export const MicroSaasSaturationDeck = ({
  data,
  dim,
  metric,
  cesAlpha,
  cesSigma,
  cesRatio,
  entryCostRatio,
  eta,
  zeroClick,
  onChange
}: MicroSaasSaturationDeckProps) => {
  const seriesList = useMemo(() => unpackSaturationSeriesList(data.saturationSeries, data.dicts), [data])
  const dimSeries = useMemo(
    () => seriesList.filter((s) => dim === 'all' || s.panel_dimension === dim),
    [seriesList, dim]
  )

  const ces = useMemo(() => computeCesValueShare(cesAlpha, cesSigma, cesRatio), [cesAlpha, cesSigma, cesRatio])
  const cong = useMemo(
    () => computeAttentionCongestionCac('live', entryCostRatio, eta, zeroClick),
    [entryCostRatio, eta, zeroClick]
  )
  const a = data.analysis.anchors

  const emit = (patch: Parameters<MicroSaasSaturationDeckProps['onChange']>[0]): void => {
    if (patch.dim !== undefined) writeUrlParam('dim', patch.dim, 'supply_velocity')
    if (patch.metric !== undefined) writeUrlParam('metric', patch.metric, 'github_topic_llm_repos_created_annual')
    if (patch.cesAlpha !== undefined) writeUrlParam('cesAlpha', patch.cesAlpha.toFixed(2), '0.50')
    if (patch.cesSigma !== undefined) writeUrlParam('cesSigma', patch.cesSigma.toFixed(2), '0.50')
    if (patch.cesRatio !== undefined) writeUrlParam('cesRatio', patch.cesRatio.toFixed(1), '681.8')
    if (patch.eta !== undefined) writeUrlParam('eta', patch.eta.toFixed(2), '0.15')
    if (patch.zeroClick !== undefined) writeUrlParam('zeroClick', patch.zeroClick.toFixed(2), '0.58')
    onChange(patch)
    dispatchSaasSaturationSelect(patch)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {SAT_DIM_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                const first = seriesList.find((s) => s.panel_dimension === d)
                emit({ dim: d, metric: first?.metric_name ?? metric })
              }}
              className={`btn btn-xs font-mono-tabular ${dim === d ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
            >
              {DIM_LABELS[d] ?? d}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Select isolated saturation metric"
            className="select select-xs font-mono-tabular max-w-xs border-base-content/20 bg-base-300"
            value={metric}
            onChange={(e) => emit({ metric: e.target.value })}
          >
            {dimSeries.map((s) => (
              <option key={`${s.panel_dimension}-${s.source_regime}-${s.metric_name}`} value={s.metric_name}>
                {s.metric_name} ({s.points.length} pts)
              </option>
            ))}
          </select>
          <a
            href={withBase('/lens/12-software-history?section=supply')}
            className="btn btn-outline btn-xs font-mono-tabular"
            data-astro-prefetch
          >
            Ring 2C Supply →
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">CES / Baumol Value-Share Simulator</h3>
            <span className="badge badge-soft badge-warning badge-xs font-mono-tabular">
              Dist: {(ces.distShare * 100).toFixed(1)}% · Code: {(ces.codeShare * 100).toFixed(1)}%
            </span>
          </div>
          <p className="font-mono-tabular mt-1 text-[11px] text-base-content/55">
            s_D / s_C = ((1−α)/α)^σ · (p_D / p_C)^(1−σ) — flips sharply at σ = 1.00.
          </p>
          <div className="mt-3 flex flex-col gap-3 font-mono-tabular text-xs">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Code Elasticity σ</span>
                <span className="text-primary">
                  {cesSigma.toFixed(2)}{' '}
                  {cesSigma < 1 ? '(Complements)' : cesSigma === 1 ? '(Cobb-Douglas)' : '(Substitutes)'}
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={1.75}
                step={0.05}
                value={cesSigma}
                onChange={(e) => emit({ cesSigma: Number(e.target.value) })}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Code Factor Weight α</span>
                <span className="text-accent">{cesAlpha.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.8}
                step={0.05}
                value={cesAlpha}
                onChange={(e) => emit({ cesAlpha: Number(e.target.value) })}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Relative Cost Ratio (p_D / p_C)</span>
                <span className="text-warning">{cesRatio.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={1}
                max={1000}
                step={10}
                value={cesRatio}
                onChange={(e) => emit({ cesRatio: Number(e.target.value) })}
                className="range range-xs range-warning"
              />
            </label>
          </div>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">Attention-Congestion CAC Simulator</h3>
            <span className="badge badge-soft badge-error badge-xs font-mono-tabular">
              Total CAC× = {cong.cacMultiplier.toFixed(2)}×
            </span>
          </div>
          <p className="font-mono-tabular mt-1 text-[11px] text-base-content/55">
            CAC* / CAC_0 = (F_C / F_0)^(−η) / (1 − θ) — Supply {cong.supplyAmplifier.toFixed(2)}× × Funnel{' '}
            {cong.funnelDecayAmplifier.toFixed(2)}×
          </p>
          <div className="mt-3 flex flex-col gap-3 font-mono-tabular text-xs">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Congestion Exponent η</span>
                <span className="text-primary">{eta.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.35}
                step={0.01}
                value={eta}
                onChange={(e) => emit({ eta: Number(e.target.value) })}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Zero-Click Search Share θ</span>
                <span className="text-error">{(zeroClick * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.02}
                value={zeroClick}
                onChange={(e) => emit({ zeroClick: Number(e.target.value) })}
                className="range range-xs range-error"
              />
            </label>
            <div className="flex flex-wrap gap-1 pt-1">
              {[
                { label: 'Pre-AI (1×)', r: 1, z: 0 },
                { label: '10× Defl.', r: 0.1, z: 0.345 },
                { label: '100× Defl.', r: 0.01, z: 0.58 },
                { label: '681.8× API', r: 1 / 681.8, z: 0.585 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => emit({ entryCostRatio: p.r, zeroClick: p.z })}
                  className="btn btn-xs btn-ghost border border-base-content/15 font-mono-tabular text-[10px]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6 font-mono-tabular">
        {[
          {
            label: 'GitHub LLM Repos',
            val: `${a.githubLlmRepos2022 ?? '—'} → ${a.githubLlmRepos2026?.toLocaleString('en-US') ?? '—'}`,
            sub: '2022 → 2026'
          },
          {
            label: 'Vercel AI SDK DLs',
            val: `${a.vercelAiSdkDownloads2022 ?? '—'} → ${a.vercelAiSdkDownloads2026 ? `${(a.vercelAiSdkDownloads2026 / 1e9).toFixed(2)}B` : '—'}`,
            sub: '2022 → 2026'
          },
          {
            label: 'YC AI Cohort Share',
            val: `${a.ycAiTextOrTagShare2021Pct?.toFixed(2) ?? '—'}% → ${a.ycAiTextOrTagShare2025Pct?.toFixed(2) ?? '—'}%`,
            sub: '2021 → 2025'
          },
          {
            label: 'US Zero-Click Search',
            val: `${a.sparktoroUsZeroClick2024Pct?.toFixed(1) ?? '—'}%`,
            sub: 'SparkToro 2024'
          },
          {
            label: 'Ahrefs Pos-1 CTR',
            val: `-${a.ahrefsPos1CtrDecline2025Pct?.toFixed(1) ?? '—'}% → -${a.ahrefsPos1CtrDecline2026Pct?.toFixed(1) ?? '—'}%`,
            sub: '2025-04 → 2026-02'
          },
          { label: 'PH AI Hard-Dead', val: `${a.phAiHardDeadAvgPct?.toFixed(2) ?? '—'}%`, sub: 'Mean mortality' }
        ].map((card) => (
          <article key={card.label} className="border border-base-content/10 bg-base-200/75 p-3">
            <span className="text-[10px] uppercase tracking-wider text-base-content/55">{card.label}</span>
            <p className="mt-1 text-sm font-bold text-base-content">{card.val}</p>
            <p className="text-[10px] text-base-content/50">{card.sub}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
