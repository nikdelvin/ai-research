import type { LineagePayload } from '@data/builders/lineage'
import { useMemo, useState } from 'react'
import { formatContextTokens, formatMetr50, formatParamsPair, type UnpackedModel } from './diff-engine'
import { writeLineageParams } from './url-state'

interface ModelDiffPanelProps {
  readonly data: LineagePayload
  readonly models: readonly UnpackedModel[]
  readonly modelA: UnpackedModel | undefined
  readonly modelB: UnpackedModel | undefined
}

interface SpecRow {
  readonly label: string
  readonly valueA: string
  readonly valueB: string
  readonly highlight?: 'warn' | 'mono'
}

export const ModelDiffPanel = ({ data, models, modelA, modelB }: ModelDiffPanelProps) => {
  const [filterA, setFilterA] = useState('')
  const [filterB, setFilterB] = useState('')

  const optionsA = useMemo(() => {
    const q = filterA.trim().toLowerCase()
    const base =
      q === ''
        ? models
        : models.filter(
            (m) =>
              m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.orgName.toLowerCase().includes(q)
          )
    if (modelA && !base.some((m) => m.id === modelA.id)) return [modelA, ...base]
    return base
  }, [models, filterA, modelA])

  const optionsB = useMemo(() => {
    const q = filterB.trim().toLowerCase()
    const base =
      q === ''
        ? models
        : models.filter(
            (m) =>
              m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.orgName.toLowerCase().includes(q)
          )
    if (modelB && !base.some((m) => m.id === modelB.id)) return [modelB, ...base]
    return base
  }, [models, filterB, modelB])

  const specRows: readonly SpecRow[] = useMemo(() => {
    const fmt = (m: UnpackedModel | undefined, fn: (x: UnpackedModel) => string): string => (m ? fn(m) : '—')
    return [
      {
        label: 'Organization / Family',
        valueA: fmt(modelA, (m) => `${m.orgName} · ${m.familyName}`),
        valueB: fmt(modelB, (m) => `${m.orgName} · ${m.familyName}`)
      },
      {
        label: 'Release / Era / Tier',
        valueA: fmt(modelA, (m) => `${m.releaseDate} · ${m.eraLabel} · T${m.tier}`),
        valueB: fmt(modelB, (m) => `${m.releaseDate} · ${m.eraLabel} · T${m.tier}`),
        highlight: 'mono'
      },
      {
        label: 'Openness / License',
        valueA: fmt(modelA, (m) => `${m.opennessLabel} · ${m.license ?? 'proprietary'}`),
        valueB: fmt(modelB, (m) => `${m.opennessLabel} · ${m.license ?? 'proprietary'}`)
      },
      {
        label: 'Architecture',
        valueA: fmt(modelA, (m) => m.architecture ?? 'Undisclosed'),
        valueB: fmt(modelB, (m) => m.architecture ?? 'Undisclosed')
      },
      {
        label: 'Total / Active Params',
        valueA: fmt(modelA, (m) => formatParamsPair(m.paramsTotalB, m.paramsActiveB, m.architecture)),
        valueB: fmt(modelB, (m) => formatParamsPair(m.paramsTotalB, m.paramsActiveB, m.architecture)),
        highlight: 'mono'
      },
      {
        label: 'Nominal Context',
        valueA: fmt(modelA, (m) => formatContextTokens(m.contextWindowTokens)),
        valueB: fmt(modelB, (m) => formatContextTokens(m.contextWindowTokens)),
        highlight: 'mono'
      },
      {
        label: 'Effective Ctx (95%)',
        valueA: `Undisclosed (0/${data.meta.totalModels.toLocaleString('en-US')})`,
        valueB: `Undisclosed (0/${data.meta.totalModels.toLocaleString('en-US')})`,
        highlight: 'warn'
      },
      {
        label: 'Fiction.LiveBench (16k)',
        valueA: fmt(modelA, (m) =>
          m.fictionLiveBenchScore !== null ? `${m.fictionLiveBenchScore.toFixed(1)}% proxy` : 'Not scored'
        ),
        valueB: fmt(modelB, (m) =>
          m.fictionLiveBenchScore !== null ? `${m.fictionLiveBenchScore.toFixed(1)}% proxy` : 'Not scored'
        ),
        highlight: 'mono'
      },
      {
        label: 'Post-Training Tags',
        valueA: fmt(modelA, (m) => (m.tags.length > 0 ? m.tags.slice(0, 4).join(', ') : '—')),
        valueB: fmt(modelB, (m) => (m.tags.length > 0 ? m.tags.slice(0, 4).join(', ') : '—'))
      },
      {
        label: 'Compute (log₁₀ FLOP / Tok)',
        valueA: fmt(
          modelA,
          (m) =>
            `${m.log10Flops !== null ? m.log10Flops.toFixed(2) : '—'} / ${m.tokensT !== null ? `${m.tokensT}T` : '—'}`
        ),
        valueB: fmt(
          modelB,
          (m) =>
            `${m.log10Flops !== null ? m.log10Flops.toFixed(2) : '—'} / ${m.tokensT !== null ? `${m.tokensT}T` : '—'}`
        ),
        highlight: 'mono'
      },
      {
        label: 'ECI / METR p50 / Arena',
        valueA: fmt(
          modelA,
          (m) =>
            `${m.eciScore !== null ? m.eciScore.toFixed(1) : '—'} · ${formatMetr50(m.metr50Raw)} · ${m.lmarenaText !== null ? Math.round(m.lmarenaText) : '—'}`
        ),
        valueB: fmt(
          modelB,
          (m) =>
            `${m.eciScore !== null ? m.eciScore.toFixed(1) : '—'} · ${formatMetr50(m.metr50Raw)} · ${m.lmarenaText !== null ? Math.round(m.lmarenaText) : '—'}`
        ),
        highlight: 'mono'
      },
      {
        label: 'Min Blended API ($/M)',
        valueA: fmt(modelA, (m) => (m.minBlendedUsd !== null ? `$${m.minBlendedUsd.toFixed(3)}/M` : '—')),
        valueB: fmt(modelB, (m) => (m.minBlendedUsd !== null ? `$${m.minBlendedUsd.toFixed(3)}/M` : '—')),
        highlight: 'mono'
      },
      {
        label: 'Evals / Distinct Benches',
        valueA: fmt(modelA, (m) => `${m.evalCount} obs · ${m.distinctBenchmarks} benches`),
        valueB: fmt(modelB, (m) => `${m.evalCount} obs · ${m.distinctBenchmarks} benches`),
        highlight: 'mono'
      },
      {
        label: 'Primary Release Card',
        valueA: fmt(
          modelA,
          (m) =>
            `${m.primarySourceId || '—'} (${m.isOpenCard ? 'open_card_md' : 'digest_md'}${m.citationCount !== null ? ` · ${m.citationCount.toLocaleString('en-US')} cit` : ''})`
        ),
        valueB: fmt(
          modelB,
          (m) =>
            `${m.primarySourceId || '—'} (${m.isOpenCard ? 'open_card_md' : 'digest_md'}${m.citationCount !== null ? ` · ${m.citationCount.toLocaleString('en-US')} cit` : ''})`
        )
      }
    ]
  }, [modelA, modelB, data.meta.totalModels])

  return (
    <section
      className="relative flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4"
      aria-label="Side-by-side model specification comparison"
    >
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-wide text-base-content">
            Side-by-Side Model Specification Diff
          </h3>
          <p className="font-mono-tabular mt-0.5 text-[11px] text-base-content/60">
            URL-synced across all {data.meta.cohortCount} cohort models · effective context null disclosed honestly
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-xs font-mono-tabular border-base-content/20 text-[10px]"
          onClick={() => {
            if (modelA && modelB) {
              writeLineageParams({ a: modelB.id, b: modelA.id })
            }
          }}
        >
          Swap A ↔ B
        </button>
      </div>

      <fieldset className="flex flex-wrap gap-1.5 border-0 p-0" aria-label="Quick comparison presets">
        {data.presets.map((p) => {
          const active = modelA?.id === p.idA && modelB?.id === p.idB
          return (
            <button
              key={p.label}
              type="button"
              className={`btn btn-xs font-mono-tabular text-[10px] ${
                active
                  ? 'btn-outline border-primary/60 text-primary'
                  : 'btn-ghost border border-base-content/10 text-base-content/65'
              }`}
              onClick={() => writeLineageParams({ a: p.idA, b: p.idB })}
            >
              {p.label}
            </button>
          )
        })}
      </fieldset>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <div className="flex flex-col gap-1 border border-primary/25 bg-base-300/40 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="badge badge-outline badge-xs font-mono-tabular border-primary/50 text-primary">
              MODEL A
            </span>
            <input
              type="search"
              className="input input-xs font-mono-tabular w-40 border-base-content/15 bg-base-100/70 text-[11px]"
              placeholder="Filter A…"
              aria-label="Filter Model A options"
              value={filterA}
              onChange={(e) => setFilterA(e.target.value)}
            />
          </div>
          <select
            className="select select-xs font-mono-tabular w-full border-base-content/15 bg-base-100/80 text-[11px]"
            aria-label="Select Model A"
            value={modelA?.id ?? ''}
            onChange={(e) => writeLineageParams({ a: e.target.value })}
          >
            {optionsA.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.releaseDate})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 border border-secondary/25 bg-base-300/40 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="badge badge-outline badge-xs font-mono-tabular border-secondary/50 text-secondary">
              MODEL B
            </span>
            <input
              type="search"
              className="input input-xs font-mono-tabular w-40 border-base-content/15 bg-base-100/70 text-[11px]"
              placeholder="Filter B…"
              aria-label="Filter Model B options"
              value={filterB}
              onChange={(e) => setFilterB(e.target.value)}
            />
          </div>
          <select
            className="select select-xs font-mono-tabular w-full border-base-content/15 bg-base-100/80 text-[11px]"
            aria-label="Select Model B"
            value={modelB?.id ?? ''}
            onChange={(e) => writeLineageParams({ b: e.target.value })}
          >
            {optionsB.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.releaseDate})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table table-xs">
          <thead>
            <tr className="font-mono-tabular border-base-content/10 text-[10px] tracking-wider text-base-content/50 uppercase">
              <th className="w-44">Dimension</th>
              <th className="text-primary">{modelA?.name ?? 'Model A'}</th>
              <th className="text-secondary">{modelB?.name ?? 'Model B'}</th>
            </tr>
          </thead>
          <tbody className="text-xs">
            {specRows.map((row) => (
              <tr key={row.label} className="border-base-content/10">
                <td className="font-mono-tabular text-[11px] text-base-content/55">{row.label}</td>
                <td
                  className={
                    row.highlight === 'warn'
                      ? 'font-mono-tabular text-[11px] text-warning'
                      : row.highlight === 'mono'
                        ? 'font-mono-tabular text-[11px] text-base-content/90'
                        : 'text-[11px] text-base-content/85'
                  }
                >
                  {row.valueA}
                </td>
                <td
                  className={
                    row.highlight === 'warn'
                      ? 'font-mono-tabular text-[11px] text-warning'
                      : row.highlight === 'mono'
                        ? 'font-mono-tabular text-[11px] text-base-content/90'
                        : 'text-[11px] text-base-content/85'
                  }
                >
                  {row.valueB}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
