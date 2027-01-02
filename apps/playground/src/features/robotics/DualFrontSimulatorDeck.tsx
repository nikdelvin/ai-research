import { HudChart } from '@components/HudChart'
import type { RoboticsPayload } from '@data/builders/robotics'
import type { EChartsOption } from 'echarts'
import { useMemo, useState } from 'react'
import { computeKaleckianDeltaC, computeOecdFiscalShock, humanizeToken, simulateSixEconomies } from './robotics-engine'

interface DualFrontSimulatorDeckProps {
  readonly data: RoboticsPayload
}

const SCENARIO_PRESETS = {
  S1: {
    cog30: 0.02,
    cog35: 0.05,
    cog40: 0.1,
    physMult: 0.55,
    rhoBase: 0.85,
    lam: 0.35,
    sink: 0.08,
    phi: 0.5,
    demo: 0.55,
    dSl: -2.0
  },
  S2: {
    cog30: 0.05,
    cog35: 0.14,
    cog40: 0.25,
    physMult: 1.0,
    rhoBase: 0.78,
    lam: 1.15,
    sink: 0.06,
    phi: 0.58,
    demo: 0.45,
    dSl: -4.5
  },
  S3: {
    cog30: 0.08,
    cog35: 0.22,
    cog40: 0.38,
    physMult: 1.45,
    rhoBase: 0.7,
    lam: 1.65,
    sink: 0.04,
    phi: 0.65,
    demo: 0.35,
    dSl: -8.5
  }
} as const

export const DualFrontSimulatorDeck = ({ data }: DualFrontSimulatorDeckProps) => {
  const [preset, setPreset] = useState<'S1' | 'S2' | 'S3'>('S2')
  const [cog35, setCog35] = useState(0.14)
  const [cog40, setCog40] = useState(0.25)
  const [physMult, setPhysMult] = useState(1.0)
  const [rhoBase, setRhoBase] = useState(0.78)
  const [lam, setLam] = useState(1.15)
  const [spofCapped, setSpofCapped] = useState(true)
  const [dSl, setDSl] = useState(-4.5)

  const applyScenario = (key: 'S1' | 'S2' | 'S3'): void => {
    const p = SCENARIO_PRESETS[key]
    setPreset(key)
    setCog35(p.cog35)
    setCog40(p.cog40)
    setPhysMult(p.physMult)
    setRhoBase(p.rhoBase)
    setLam(p.lam)
    setDSl(p.dSl)
  }

  const sim = useMemo(() => {
    const p = SCENARIO_PRESETS[preset]
    return simulateSixEconomies(
      data.dualFront.laborBaselines2026,
      data.dualFront.demographicAnchors,
      data.dualFront.usMacroAnchors.physicalBaseRateByYear,
      data.dualFront.usMacroAnchors.spofScaleFactorByYear,
      {
        cognitiveShockByYear: { 2030: p.cog30, 2035: cog35, 2040: cog40 },
        physicalMultiplier: physMult,
        rhoBase,
        lambdaPincer: lam,
        sinkThreshold: p.sink,
        phiU3: p.phi,
        demographicCushionEffectiveness: p.demo
      }
    )
  }, [preset, cog35, cog40, physMult, rhoBase, lam, data.dualFront])

  const fiscal = useMemo(
    () =>
      computeOecdFiscalShock(
        data.dualFront.oecdTaxProfiles,
        dSl,
        data.dualFront.demographicAnchors,
        data.dualFront.usMacroAnchors.coePctGdp
      ),
    [dSl, data.dualFront]
  )

  const kaleck = useMemo(
    () =>
      computeKaleckianDeltaC(
        data.dualFront.usMacroAnchors.gdpUsdB,
        dSl,
        0.5,
        data.dualFront.usMacroAnchors.aiRevHurdleLowUsdB,
        data.dualFront.usMacroAnchors.aiRevHurdleHighUsdB
      ),
    [dSl, data.dualFront.usMacroAnchors]
  )

  const chartOption = useMemo<EChartsOption>(() => {
    const econs = ['US', 'CN', 'EU', 'DE', 'JP', 'KR']
    const pick = (e: string, y: 2035 | 2040) => sim.find((r) => r.economy === e && r.year === y)
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
      grid: { left: 48, right: 20, top: 52, bottom: 32 },
      xAxis: { type: 'category', data: econs },
      yAxis: { type: 'value', name: 'U-3 (%)' },
      series: [
        {
          name: '2026 Base',
          type: 'bar',
          itemStyle: { color: '#94a3b8' },
          data: econs.map((e) => pick(e, 2035)?.baselineU3Pct ?? 0)
        },
        {
          name: `2035 ${spofCapped ? 'Capped' : 'Unconstr.'}`,
          type: 'bar',
          itemStyle: { color: '#22d3ee' },
          data: econs.map(
            (e) =>
              (spofCapped ? pick(e, 2035)?.projectedU3SpofCappedPct : pick(e, 2035)?.projectedU3UnconstrainedPct) ?? 0
          )
        },
        {
          name: `2040 ${spofCapped ? 'Capped' : 'Unconstr.'}`,
          type: 'bar',
          itemStyle: { color: '#fb7185' },
          data: econs.map(
            (e) =>
              (spofCapped ? pick(e, 2040)?.projectedU3SpofCappedPct : pick(e, 2040)?.projectedU3UnconstrainedPct) ?? 0
          )
        }
      ]
    }
  }, [sim, spofCapped])

  const cn2040 = sim.find((r) => r.economy === 'CN' && r.year === 2040)
  const us2035 = sim.find((r) => r.economy === 'US' && r.year === 2035)
  const calib = data.forecasts.retrospectiveOemCalibration
  const wedge = data.dualFront.firmVsMarketWedge

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert alert-warning alert-soft border border-warning/30 px-3 py-2 text-[11px]">
        <span className="font-mono-tabular">
          <strong>E5 Equilibrium &amp; Non-Investment-Advice:</strong> {data.meta.academicDisclaimer}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">
              Dual-Front Unemployment &amp; OECD S13 Simulator
            </h3>
            <div className="flex items-center gap-1">
              {(['S1', 'S2', 'S3'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyScenario(k)}
                  className={`btn btn-xs font-mono-tabular ${preset === k ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                >
                  {k}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSpofCapped((prev) => !prev)}
                className={`btn btn-xs font-mono-tabular ${spofCapped ? 'btn-success btn-outline' : 'btn-error btn-outline'}`}
              >
                {spofCapped ? '1.5× SPOF Cap' : 'Unconstrained'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono-tabular text-[11px]">
            <label className="flex flex-col gap-0.5">
              <span>Cog Shock 2035: {(cog35 * 100).toFixed(0)}%</span>
              <input
                type="range"
                min={0.02}
                max={0.35}
                step={0.01}
                value={cog35}
                onChange={(e) => setCog35(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Cog Shock 2040: {(cog40 * 100).toFixed(0)}%</span>
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.01}
                value={cog40}
                onChange={(e) => setCog40(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Physical Mult: {physMult.toFixed(2)}×</span>
              <input
                type="range"
                min={0.3}
                max={1.8}
                step={0.05}
                value={physMult}
                onChange={(e) => setPhysMult(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Base ρ Realloc: {(rhoBase * 100).toFixed(0)}%</span>
              <input
                type="range"
                min={0.45}
                max={0.95}
                step={0.01}
                value={rhoBase}
                onChange={(e) => setRhoBase(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Pincer λ: {lam.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={2.2}
                step={0.05}
                value={lam}
                onChange={(e) => setLam(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Labor Share Δ: {dSl.toFixed(1)} pp</span>
              <input
                type="range"
                min={-10}
                max={-1}
                step={0.5}
                value={dSl}
                onChange={(e) => setDSl(Number(e.target.value))}
                className="range range-xs range-error"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono-tabular">
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="text-[10px] text-base-content/55">US 2035 ρ_eff</div>
              <div className="text-base font-bold text-primary">
                {us2035 ? `${(us2035.dualFrontRhoEffective * 100).toFixed(1)}%` : 'n/a'}
              </div>
              <div className="text-[9px] text-base-content/50">−{us2035?.pincerDropPp.toFixed(1)} pp pincer</div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="text-[10px] text-base-content/55">CN 15–24 (2040)</div>
              <div className="text-base font-bold text-error">
                {spofCapped
                  ? cn2040?.cnYouth15_24StressSpofCappedPct?.toFixed(2)
                  : cn2040?.cnYouth15_24StressUnconstrainedPct?.toFixed(2)}
                %
              </div>
              <div className="text-[9px] text-base-content/50">youth stress</div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="text-[10px] text-base-content/55">Kaleck ΔC (0.50)</div>
              <div className="text-base font-bold text-warning">${kaleck.deltaConsumptionUsdB.toFixed(0)}B</div>
              <div className="text-[9px] text-base-content/50">{kaleck.ratioLow.toFixed(2)}× low AI hurdle</div>
            </div>
          </div>

          <HudChart
            option={chartOption}
            heightPx={230}
            title="Live Simulated U-3 Across 6 Economies"
            subtitle={`Scenario ${preset} · ${spofCapped ? '1.5× IFR SPOF cap active' : 'unconstrained physical build'}.`}
            ariaLabel="Live Simulated U-3 Across 6 Economies"
          />
        </section>

        <div className="flex flex-col gap-4">
          <section className="border border-base-content/10 bg-base-200/70 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-base-content">
                OECD S13 Double Squeeze ({dSl.toFixed(1)} pp)
              </h3>
              <span className="badge badge-outline badge-xs font-mono-tabular border-warning/40 text-warning">
                JPN locked 2021
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="table table-xs font-mono-tabular">
                <thead>
                  <tr className="text-[10px] text-base-content/55 uppercase">
                    <th>Econ (Yr)</th>
                    <th>Gross Lab</th>
                    <th>CIT Rec.</th>
                    <th>Net %</th>
                    <th>2040 Sqz</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {fiscal.map((r) => (
                    <tr key={r.wbCode} className="border-base-content/10">
                      <td>
                        {r.economy} ({r.taxYear})
                      </td>
                      <td className="text-error">{r.grossLaborTaxShockPct.toFixed(2)}%</td>
                      <td className="text-success">
                        +{r.partialCitRecapturePct.toFixed(2)}% ({r.citRecaptureRatioPct}%)
                      </td>
                      <td className="text-warning">{r.netRevenueShockPct.toFixed(2)}%</td>
                      <td className="text-error font-bold">{r.doubleSqueeze2040NetPct.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1 border-t border-base-content/10 pt-2">
              {data.dualFront.fiscalRedesignChannels.map((ch) => (
                <span key={ch.id} className="badge badge-ghost badge-xs font-mono-tabular text-[10px]">
                  {humanizeToken(ch.id)}
                </span>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border border-base-content/10 bg-base-200/70 p-4">
              <h3 className="font-display text-xs font-semibold text-base-content uppercase">
                Causal Firm vs. Market Wedge (n = 24)
              </h3>
              <p className="font-mono-tabular mt-1.5 text-xs text-primary">
                Firm/Plant: {wedge.firmOrPlantCount} ({wedge.firmOrPlantDirections.positive_complementary_or_scale ?? 0}
                + / {wedge.firmOrPlantDirections.mixed_firm_gain_market_loss ?? 0} mix)
              </p>
              <p className="font-mono-tabular text-xs text-error">
                Local/Worker: {wedge.localMarketOrWorkerCount} (
                {wedge.localMarketOrWorkerDirections.negative_displacement ?? 0} neg)
              </p>
              <p className="font-mono-tabular mt-1 text-[10px] text-base-content/55">
                24/24 SHA-verified · pooledGrandMean = null
              </p>
            </div>

            <div className="border border-base-content/10 bg-base-200/70 p-4">
              <h3 className="font-display text-xs font-semibold text-base-content uppercase">
                OEM Forecast Calibration (n = 33)
              </h3>
              <p className="font-mono-tabular mt-1.5 text-xs text-warning">
                3 resolved OEM: Brier {calib.meanBrier?.toFixed(3)} · BSS {calib.brierSkillScore?.toFixed(3)}
              </p>
              <p className="font-mono-tabular text-xs text-base-content/75">
                Base rate: {calib.baseRate?.toFixed(4)} · Murphy residual: {calib.murphyExact?.checkResidual}
              </p>
              <p className="font-mono-tabular mt-1 text-[10px] text-base-content/55">
                19 prospective preregistered (brier = null) · 32/33 SHA
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
