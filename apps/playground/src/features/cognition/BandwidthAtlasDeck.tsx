import type { CognitionPayload } from '@data/builders/cognition'
import { useMemo } from 'react'
import {
  computeWallSocketBitsPerJoule,
  scaleSiliconBitsPerSec,
  sourceArchiveHref,
  unpackBandwidth
} from './cognition-engine'
import { BITS_PER_TOK_OPTIONS, type BitsPerTokOption, dispatchCognitionParamsChange, writeUrlParam } from './url-state'

interface BandwidthAtlasDeckProps {
  readonly data: CognitionPayload
  readonly bitsPerTok: BitsPerTokOption
  readonly pueMult: number
  readonly onBitsPerTokChange: (val: BitsPerTokOption) => void
  readonly onPueMultChange: (val: number) => void
}

export const BandwidthAtlasDeck = ({
  data,
  bitsPerTok,
  pueMult,
  onBitsPerTokChange,
  onPueMultChange
}: BandwidthAtlasDeckProps) => {
  const bwRows = useMemo(() => unpackBandwidth(data.bandwidth, data.dicts), [data.bandwidth, data.dicts])
  const bw = data.analysis.bandwidthAtlas
  const m = data.meta
  const bitsNum = Number(bitsPerTok)

  const scaledBpj = useMemo(
    () => bw.gpuTgpBitsPerJoule.map((row) => computeWallSocketBitsPerJoule(row, bitsNum, pueMult)),
    [bw.gpuTgpBitsPerJoule, bitsNum, pueMult]
  )

  const bciRows = useMemo(() => bwRows.filter((r) => r.obsId.startsWith('bw-w1-bci-')), [bwRows])
  const bitsPaired = useMemo(() => bwRows.filter((r) => r.aiValue !== null && r.humanUnit === 'bits_per_sec'), [bwRows])
  const h2 = data.analysis.hypotheses.find((h) => h.id === 'H2')

  const handleBitsChange = (next: BitsPerTokOption): void => {
    onBitsPerTokChange(next)
    writeUrlParam('bitsPerTok', next, '5.5')
    dispatchCognitionParamsChange({ bitsPerTok: next })
  }

  const handlePueChange = (next: number): void => {
    const rounded = Math.round(next * 10) / 10
    onPueMultChange(rounded)
    writeUrlParam('pueMult', rounded.toFixed(1), '1.0')
    dispatchCognitionParamsChange({ pueMult: rounded })
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content">
              Interactive Shannon Entropy &amp; Wall-Socket PUE Normalizer
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">
              Sweep English linguistic entropy vs. banned 32 bits/tok UTF-8 inflation; human brain fixed at 20 W.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="font-mono-tabular text-[10px] text-base-content/60 uppercase">Shannon bits/tok:</span>
              {BITS_PER_TOK_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`btn btn-xs font-mono-tabular ${bitsPerTok === opt ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => handleBitsChange(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <span className="font-mono-tabular text-[10px] text-base-content/60 uppercase">
                Host+PUE: <strong className="text-secondary">{pueMult.toFixed(1)}×</strong>
              </span>
              <input
                type="range"
                min={1.0}
                max={2.5}
                step={0.1}
                value={pueMult}
                className="range range-xs range-secondary w-28"
                onChange={(e) => handlePueChange(Number(e.target.value))}
                aria-label="Host and PUE power overhead multiplier"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="border border-error/35 bg-error/10 p-3 text-xs">
            <div className="font-mono-tabular text-[10px] font-semibold text-error uppercase">
              Power-Cost Penalty (NOT Speedup)
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-error">
              {bw.powerWattsRow.siliconOverHumanPowerPenaltyX}× draw ({bw.powerWattsRow.humanOverAiEfficiency}× eff.)
            </div>
            <p className="mt-1 text-[11px] text-base-content/75">
              `{bw.powerWattsRow.obsId}`: {bw.powerWattsRow.humanWatts} W brain vs {bw.powerWattsRow.aiWatts} W GB300
              GPU TGP only.
            </p>
          </div>
          <div className="border border-warning/35 bg-warning/10 p-3 text-xs">
            <div className="font-mono-tabular text-[10px] font-semibold text-warning uppercase">
              QWERTY Symbolic Interface Caveat
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-warning">
              {bw.symbolicKeyboardInterfaceRow.ratio}× ({bw.symbolicKeyboardInterfaceRow.humanWpm} vs{' '}
              {bw.symbolicKeyboardInterfaceRow.aiWpm} wpm)
            </div>
            <p className="mt-1 text-[11px] text-base-content/75">
              ~150-yr keyboard text encoding — NOT closed-loop 3D tactile hand dexterity.
            </p>
          </div>
          <div className="border border-info/35 bg-info/10 p-3 text-xs">
            <div className="font-mono-tabular text-[10px] font-semibold text-info uppercase">
              KV-Cache Prefix Hit Inflation
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-info">2.29× (56.3% cache hits)</div>
            <p className="mt-1 text-[11px] text-base-content/75">
              DeepSeek-V3/R1 total prefill hits 10,133.75× at 5.5 bits/tok by reusing cached prefixes.
            </p>
          </div>
          <div className="border border-base-content/20 bg-base-100/50 p-3 text-xs">
            <div className="font-mono-tabular text-[10px] font-semibold text-base-content/70 uppercase">
              Honest Live Speed Nulls
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-base-content">
              0 / {m.pricingPerfTotalRows.toLocaleString('en-US')} rows
            </div>
            <p className="mt-1 text-[11px] text-base-content/75">
              Live pricing_perf carries no tok/s or TTFT; MLPerf v6.0 reports `has_power = false`.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="overflow-x-auto border border-base-content/10 bg-base-100/35 p-2">
            <div className="font-mono-tabular mb-1.5 text-[10px] text-base-content/55 uppercase">
              Scaled bits/J ({bitsPerTok} bits/tok · {pueMult.toFixed(1)}× silicon power)
            </div>
            <table className="table table-xs">
              <thead>
                <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                  <th>Channel / Model</th>
                  <th>bits/s</th>
                  <th>Watts</th>
                  <th>bits/J</th>
                </tr>
              </thead>
              <tbody className="font-mono-tabular text-xs">
                {scaledBpj.map((row) => (
                  <tr key={row.obsId} className="border-base-content/10">
                    <td className="max-w-[220px] truncate text-base-content/85">{row.label}</td>
                    <td>{row.effectiveBitsPerSec.toLocaleString('en-US', { maximumFractionDigits: 1 })}</td>
                    <td>{row.effectiveWatts.toLocaleString('en-US', { maximumFractionDigits: 0 })} W</td>
                    <td className={row.sourceKind === 'human' ? 'font-bold text-success' : 'font-bold text-primary'}>
                      {row.bitsPerJoule.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border border-base-content/10 bg-base-100/35 p-2">
            <div className="font-mono-tabular mb-1.5 text-[10px] text-base-content/55 uppercase">
              Paired bits/s Serving Scales (Live {bitsPerTok} bits/tok)
            </div>
            <table className="table table-xs">
              <thead>
                <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                  <th>Observation</th>
                  <th>Human</th>
                  <th>AI ({bitsPerTok} b/tok)</th>
                  <th>Ratio</th>
                </tr>
              </thead>
              <tbody className="font-mono-tabular text-xs">
                {bitsPaired.map((r) => {
                  const aiScaled = r.aiValue !== null ? scaleSiliconBitsPerSec(r.aiValue, bitsNum) : null
                  const ratioScaled = aiScaled !== null ? aiScaled / r.humanValue : null
                  return (
                    <tr key={r.obsId} className="border-base-content/10">
                      <td className="max-w-[200px] truncate text-base-content/80">{r.obsId}</td>
                      <td>{r.humanValue}</td>
                      <td>{aiScaled?.toLocaleString('en-US', { maximumFractionDigits: 0 }) ?? 'n/a'}</td>
                      <td className="font-bold text-primary">
                        {ratioScaled?.toLocaleString('en-US', { maximumFractionDigits: 1 }) ?? 'n/a'}×
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="overflow-x-auto border border-base-content/10 bg-base-200/75 p-4 xl:col-span-7">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              6 Live-Priced Comparator Models (Human Reading-Hr Output USD)
            </h3>
            <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
              19,040 tok/hr ref
            </span>
          </div>
          <table className="table table-xs">
            <thead>
              <tr className="font-mono-tabular text-[10px] text-base-content/50 uppercase">
                <th>Model</th>
                <th>Params (T/A B)</th>
                <th>ECI</th>
                <th>Context</th>
                <th>$/M Out</th>
                <th>$/Reading Hr</th>
              </tr>
            </thead>
            <tbody className="font-mono-tabular text-xs">
              {data.comparatorModels.map((cm) => (
                <tr key={cm.modelId} className="border-base-content/10">
                  <td className="font-semibold text-base-content">{cm.canonicalName}</td>
                  <td>
                    {cm.paramsTotalB ?? 'n/a'} / {cm.paramsActiveB ?? 'n/a'}
                  </td>
                  <td>{cm.epochEci?.toFixed(2) ?? 'n/a'}</td>
                  <td>{cm.contextWindowTokens?.toLocaleString('en-US') ?? 'n/a'}</td>
                  <td>${cm.minOutputUsdPerM?.toFixed(2) ?? 'n/a'}</td>
                  <td className="font-bold text-accent">${cm.humanReadingHourOutputUsd?.toFixed(6) ?? 'n/a'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex flex-col gap-2 border border-base-content/10 bg-base-200/75 p-4 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
              Construct-Separated Wave 1 BCI / HCI (6)
            </h3>
            <span className="badge badge-ghost badge-xs font-mono-tabular">No cross-unit pooling</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {bciRows.map((row) => (
              <div key={row.obsId} className="border border-base-content/10 bg-base-100/40 p-2 text-xs">
                <div className="font-mono-tabular text-[10px] text-primary">{row.channelCategory}</div>
                <div className="font-mono-tabular mt-0.5 text-sm font-bold text-base-content">
                  {row.humanValue} {row.humanUnit}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11px] text-base-content/65">{row.taskOrChannelName}</div>
                <a
                  href={sourceArchiveHref(row.sourceId)}
                  className="font-mono-tabular mt-1 inline-block text-[10px] text-accent hover:underline"
                  data-astro-prefetch
                >
                  {row.sourceId}
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>

      {h2 && (
        <section className="border border-base-content/10 bg-base-200/75 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-base-content">
              {h2.id} · {h2.title}
            </h3>
            <span className="badge badge-warning badge-xs font-mono-tabular">{h2.verdict}</span>
          </div>
          <p className="mt-1.5 text-base-content/75">{h2.empiricalEvidence}</p>
          <p className="mt-1 text-[11px] text-base-content/60">
            <span className="font-semibold text-warning">Counter:</span> {h2.steelmannedCounterEvidence}
          </p>
        </section>
      )}
    </div>
  )
}
