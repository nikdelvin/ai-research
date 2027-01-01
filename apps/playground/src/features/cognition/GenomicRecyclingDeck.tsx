import type { CognitionPayload } from '@data/builders/cognition'
import { useMemo } from 'react'
import {
  computeGenomicCompressionRatios,
  DNA_DENOMINATORS,
  formatCompactMultiplier,
  sourceArchiveHref,
  unpackMilestones
} from './cognition-engine'
import { DNA_DENOM_KEYS, type DnaDenomKey, dispatchCognitionParamsChange, writeUrlParam } from './url-state'

interface GenomicRecyclingDeckProps {
  readonly data: CognitionPayload
  readonly dnaDenom: DnaDenomKey
  readonly onDnaDenomChange: (denom: DnaDenomKey) => void
}

export const GenomicRecyclingDeck = ({ data, dnaDenom, onDnaDenomChange }: GenomicRecyclingDeckProps) => {
  const gb = data.genomicBottleneck
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data.milestones, data.dicts])
  const ratios = useMemo(() => computeGenomicCompressionRatios(gb.entries, dnaDenom), [gb.entries, dnaDenom])
  const denomSpec = DNA_DENOMINATORS[dnaDenom]

  const ckpts = ratios.filter((r) => r.entry.kind === 'silicon_checkpoint')
  const connectomes = ratios.filter((r) => r.entry.kind === 'human_connectome')

  const handleDenom = (next: DnaDenomKey): void => {
    onDnaDenomChange(next)
    writeUrlParam('dnaDenom', next, 'raw_t2t')
    dispatchCognitionParamsChange({ dnaDenom: next })
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
              Genomic Bottleneck vs. Cultural Neuronal Recycling Diagram
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Switch DNA denominator to recompute live connectome &amp; silicon-checkpoint compression ratios.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DNA_DENOM_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`btn btn-xs font-mono-tabular ${dnaDenom === key ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => handleDenom(key)}
              >
                {DNA_DENOMINATORS[key].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-11 lg:items-center">
          <div className="border border-accent/40 bg-accent/10 p-3 lg:col-span-3">
            <div className="font-mono-tabular text-[10px] text-accent uppercase">1 · Genomic Bottleneck</div>
            <div className="font-mono-tabular mt-1 text-xl font-bold text-accent">{denomSpec.sizeLabel}</div>
            <p className="mt-1 text-[11px] text-base-content/75">{denomSpec.label}</p>
            <p className="font-mono-tabular mt-1 text-[10px] text-base-content/55">
              Generative wiring rules — NOT static synapse coordinates.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center font-mono-tabular text-xs text-base-content/60 lg:col-span-1">
            <span>──▶</span>
            <span className="text-[10px]">dev.</span>
          </div>

          <div className="border border-primary/35 bg-primary/10 p-3 lg:col-span-3">
            <div className="font-mono-tabular text-[10px] text-primary uppercase">2 · Live Silicon Checkpoints</div>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {ckpts.map((item) => (
                <div key={item.entry.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-base-content/85">{item.entry.sizeLabel}</span>
                  <span className="badge badge-primary badge-xs font-mono-tabular">
                    {formatCompactMultiplier(item.ratioVsDenominator)}
                  </span>
                </div>
              ))}
            </div>
            <p className="font-mono-tabular mt-1.5 text-[10px] text-base-content/55">
              Anchored live to SQLite `models` params.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center font-mono-tabular text-xs text-base-content/60 lg:col-span-1">
            <span>──▶</span>
            <span className="text-[10px]">~10^15 b</span>
          </div>

          <div className="border border-success/40 bg-success/10 p-3 lg:col-span-3">
            <div className="font-mono-tabular text-[10px] text-success uppercase">3 · Adult Neocortical Connectome</div>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {connectomes.map((item) => (
                <div key={item.entry.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-base-content/85">{item.entry.sizeLabel}</span>
                  <span className="badge badge-success badge-xs font-mono-tabular">
                    {formatCompactMultiplier(item.ratioVsDenominator)}
                  </span>
                </div>
              ))}
            </div>
            <p className="font-mono-tabular mt-1.5 text-[10px] text-base-content/55">
              Compression vs {denomSpec.shortLabel}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="border border-error/35 bg-error/10 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-semibold text-error uppercase">
                Falsified Myth · {gb.foxp2Refutation.findingId}
              </span>
              <a
                href={sourceArchiveHref(gb.foxp2Refutation.sourceId)}
                className="badge badge-outline badge-xs font-mono-tabular border-error/40 text-error"
                data-astro-prefetch
              >
                {gb.foxp2Refutation.sourceId}
              </a>
            </div>
            <p className="mt-1 font-semibold text-base-content">{gb.foxp2Refutation.claimRefuted}</p>
            <p className="mt-1 text-[11px] text-base-content/75">{gb.foxp2Refutation.evidenceSummary}</p>
          </div>

          <div className="border border-info/35 bg-info/10 p-3 text-xs">
            <div className="font-mono-tabular text-[10px] font-semibold text-info uppercase">
              Multimodal Childhood Exposure Correction
            </div>
            <p className="mt-1 font-semibold text-base-content">
              {gb.multimodalExposureCorrection.multimodalBitsEstimate}
            </p>
            <p className="mt-1 text-[11px] text-base-content/75">{gb.multimodalExposureCorrection.implication}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {gb.multimodalExposureCorrection.sourceIds.map((sid) => (
                <a
                  key={sid}
                  href={sourceArchiveHref(sid)}
                  className="badge badge-outline badge-xs font-mono-tabular border-info/40 text-info"
                  data-astro-prefetch
                >
                  {sid}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {gb.regimes.map((reg) => (
          <div key={reg.id} className="border border-base-content/10 bg-base-200/75 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-base-content">{reg.label}</span>
              <span className="badge badge-primary badge-xs font-mono-tabular">{reg.count} subsystems</span>
            </div>
            <div className="font-mono-tabular mt-1 text-[11px] text-accent">{reg.timeHorizon}</div>
            <div className="font-mono-tabular mt-0.5 text-[10px] text-base-content/55">{reg.polarities}</div>
            <p className="mt-2 text-base-content/75">{reg.mechanismNote}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="border border-base-content/10 bg-base-200/75 p-4 xl:col-span-6">
          <h3 className="font-display mb-2 text-xs font-semibold tracking-wider text-base-content uppercase">
            5 Plasticity &amp; Developmental-ML Counter-Evidence Pillars
          </h3>
          <div className="flex flex-col gap-2">
            {gb.plasticityCounterPillars.map((p) => (
              <div key={p.id} className="border border-base-content/10 bg-base-100/40 p-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-base-content">{p.title}</span>
                  <a
                    href={sourceArchiveHref(p.sourceId)}
                    className="font-mono-tabular text-[10px] text-primary hover:underline"
                    data-astro-prefetch
                  >
                    {p.sourceId}
                  </a>
                </div>
                <p className="mt-0.5 text-[11px] text-base-content/70">{p.challenge}</p>
                <p className="mt-0.5 text-[11px] text-accent">{p.bound}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-base-content/10 bg-base-200/75 p-4 xl:col-span-6">
          <h3 className="font-display mb-2 text-xs font-semibold tracking-wider text-base-content uppercase">
            Ring 3C Milestone Timeline ({milestones.length} Events · 2019–2026)
          </h3>
          <div className="max-h-[380px] overflow-y-auto pr-1">
            <ul className="flex flex-col gap-2 border-l border-base-content/15 pl-3">
              {milestones.map((ms) => (
                <li key={ms.eventId} className="text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tabular text-[10px] text-primary">{ms.date}</span>
                    <span className="badge badge-ghost badge-xs font-mono-tabular">{ms.category}</span>
                  </div>
                  <div className="font-semibold text-base-content">{ms.title}</div>
                  <p className="text-[11px] text-base-content/65">{ms.summary}</p>
                  <a
                    href={sourceArchiveHref(ms.sourceId)}
                    className="font-mono-tabular text-[10px] text-accent hover:underline"
                    data-astro-prefetch
                  >
                    {ms.sourceId}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
