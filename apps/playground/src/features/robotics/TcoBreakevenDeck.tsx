import { HudChart } from '@components/HudChart'
import type { RoboticsPayload } from '@data/builders/robotics'
import type { EChartsOption } from 'echarts'
import { useMemo, useState } from 'react'
import {
  computeBreakevenCapexUsd,
  computeRobotFteTco,
  DEFAULT_HUMANOID_ENERGY_MWH_YR,
  REGIONAL_TCO_PRESETS,
  SECTOR_LABELS,
  unpackOccupations
} from './robotics-engine'

interface TcoBreakevenDeckProps {
  readonly data: RoboticsPayload
}

export const TcoBreakevenDeck = ({ data }: TcoBreakevenDeckProps) => {
  const [presetId, setPresetId] = useState('us-auto')
  const [aspUsd, setAspUsd] = useState(40_000)
  const [integrationUsd, setIntegrationUsd] = useState(10_000)
  const [lifeYears, setLifeYears] = useState(4)
  const [maintPct, setMaintPct] = useState(18)
  const [teleopN, setTeleopN] = useState(8)
  const [uptimePct, setUptimePct] = useState(75)
  const [speedFactor, setSpeedFactor] = useState(0.8)
  const [shifts, setShifts] = useState(2.0)

  const preset = REGIONAL_TCO_PRESETS.find((p) => p.id === presetId) ?? REGIONAL_TCO_PRESETS[0]

  const applyPreset = (id: string): void => {
    const p = REGIONAL_TCO_PRESETS.find((item) => item.id === id)
    if (!p) return
    setPresetId(id)
    setAspUsd(p.aspUsd)
    setIntegrationUsd(p.integrationUsd)
    setShifts(p.shifts)
  }

  const calc = useMemo(() => {
    const wage = preset?.loadedWageUsd ?? 73_815
    const elec = preset?.electricityUsdMwh ?? 50
    const sup = preset?.supervisorWageUsd ?? 80_000
    const breakdown = computeRobotFteTco({
      aspUsd,
      integrationUsd,
      usefulLifeYears: lifeYears,
      discountRate: 0.1,
      maintShareOfAsp: maintPct / 100,
      softwareAnnualUsd: 4_800,
      energyMwhPerYear: DEFAULT_HUMANOID_ENERGY_MWH_YR,
      electricityUsdPerMwh: elec,
      supervisorLoadedWageUsd: sup,
      teleopRatioN: teleopN,
      sectorShifts: shifts,
      maxRobotShifts: Math.max(2.0, shifts),
      uptimeFactor: uptimePct / 100,
      speedFactor
    })
    const breakevenCapex = computeBreakevenCapexUsd({
      fullyLoadedAnnualWageUsd: wage,
      discountRate: 0.1,
      usefulLifeYears: lifeYears,
      maintShareOfAsp: maintPct / 100,
      thetaAsp: breakdown.thetaAsp,
      softwareAnnualUsd: 4_800,
      energyMwhPerYear: DEFAULT_HUMANOID_ENERGY_MWH_YR,
      electricityUsdPerMwh: elec,
      supervisorLoadedWageUsd: sup,
      teleopRatioN: teleopN,
      sectorShifts: shifts,
      maxRobotShifts: Math.max(2.0, shifts),
      uptimeFactor: uptimePct / 100,
      speedFactor
    })
    return {
      wage,
      breakdown,
      ratio: breakdown.tcoPerFteAnnualUsd / wage,
      breakevenCapex
    }
  }, [preset, aspUsd, integrationUsd, lifeYears, maintPct, teleopN, uptimePct, speedFactor, shifts])

  const stackOption = useMemo<EChartsOption>(() => {
    const proteus = data.tco.specializedBaselinesUs.find((b) => b.id === 'amazon-proteus-amr')
    const fanuc = data.tco.specializedBaselinesUs.find((b) => b.id === 'fanuc-industrial-6axis-ref')
    const fte = calc.breakdown.effectiveFte
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
      grid: { left: 56, right: 20, top: 52, bottom: 32 },
      xAxis: { type: 'category', data: ['Custom Calc', 'Human Wage', 'Proteus AMR', 'FANUC 6-Axis'] },
      yAxis: { type: 'value', name: 'USD / FTE-yr' },
      series: [
        {
          name: 'CapEx',
          type: 'bar',
          stack: 'c',
          itemStyle: { color: '#22d3ee' },
          data: [Math.round(calc.breakdown.capexAnnualUsd / fte), null, null, null]
        },
        {
          name: 'Maint',
          type: 'bar',
          stack: 'c',
          itemStyle: { color: '#fbbf24' },
          data: [Math.round(calc.breakdown.maintenanceAnnualUsd / fte), null, null, null]
        },
        {
          name: 'Software',
          type: 'bar',
          stack: 'c',
          itemStyle: { color: '#a78bfa' },
          data: [Math.round(calc.breakdown.softwareAnnualUsd / fte), null, null, null]
        },
        {
          name: 'Teleop',
          type: 'bar',
          stack: 'c',
          itemStyle: { color: '#fb7185' },
          data: [Math.round(calc.breakdown.teleopAnnualUsd / fte), null, null, null]
        },
        {
          name: 'Energy',
          type: 'bar',
          stack: 'c',
          itemStyle: { color: '#94a3b8' },
          data: [Math.round(calc.breakdown.energyAnnualUsd / fte), null, null, null]
        },
        {
          name: 'Total Benchmark',
          type: 'bar',
          itemStyle: { color: '#34d399' },
          data: [null, Math.round(calc.wage), proteus?.tcoFte2ShiftUsd ?? 7459, fanuc?.tcoFte2ShiftUsd ?? 8984]
        }
      ]
    }
  }, [calc, data.tco.specializedBaselinesUs])

  const occs = useMemo(() => unpackOccupations(data.tco.occupations, data.dicts), [data.tco.occupations, data.dicts])
  const scatterOption = useMemo<EChartsOption>(() => {
    const dualPts = occs.filter((o) => o.dualExposed)
    const physPts = occs.filter((o) => !o.dualExposed && o.sectorGroup !== 'white_collar_reference')
    const wcPts = occs.filter((o) => !o.dualExposed && o.sectorGroup === 'white_collar_reference')
    const toPt = (o: (typeof occs)[number]) => ({
      value: [o.cogExp, o.physExp, o.empK, o.moravecBarrier],
      name: `${o.socCode} ${o.title} (${SECTOR_LABELS[o.sectorGroup] ?? o.sectorGroup})`
    })
    return {
      tooltip: {
        trigger: 'item',
        formatter: (p: unknown) => {
          const item = p as { name?: string; value?: number[] }
          const v = item.value ?? []
          return `${item.name ?? ''}<br/>Cog: ${v[0]} · Phys: ${v[1]}<br/>Emp: ${v[2]}k · Moravec: ${v[3]}`
        }
      },
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
      grid: { left: 50, right: 20, top: 52, bottom: 40 },
      xAxis: { type: 'value', name: 'Cognitive Exposure', min: 0, max: 0.9, nameLocation: 'middle', nameGap: 24 },
      yAxis: { type: 'value', name: 'Physical Repetitive', min: 0, max: 0.7 },
      series: [
        {
          name: 'Dual-Exposed (3 SOC, 6.79M)',
          type: 'scatter',
          labelLayout: { hideOverlap: true },
          itemStyle: { color: '#fb7185' },
          symbolSize: (v: number[]) => Math.max(10, Math.min(28, Math.sqrt((v[2] ?? 100) / 15))),
          data: dualPts.map(toPt)
        },
        {
          name: 'Physical (8 sectors)',
          type: 'scatter',
          itemStyle: { color: '#22d3ee', opacity: 0.75 },
          symbolSize: (v: number[]) => Math.max(7, Math.min(22, Math.sqrt((v[2] ?? 100) / 25))),
          data: physPts.map(toPt)
        },
        {
          name: 'White-Collar Ctrl',
          type: 'scatter',
          itemStyle: { color: '#94a3b8', opacity: 0.7 },
          symbolSize: (v: number[]) => Math.max(7, Math.min(20, Math.sqrt((v[2] ?? 100) / 25))),
          data: wcPts.map(toPt)
        }
      ]
    }
  }, [occs])

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert alert-warning alert-soft border border-warning/30 px-3 py-2 text-[11px]">
        <span className="font-mono-tabular">
          <strong>E5 Gross-vs-Net Disclaimer:</strong> {data.meta.academicDisclaimer}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-base-content">
              Robot-FTE TCO vs. Regional Wage Breakeven Calculator
            </h3>
            <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
              {preset?.employerNote}
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {REGIONAL_TCO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`btn btn-xs font-mono-tabular ${presetId === p.id ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/70'}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] font-mono-tabular">
            <label className="flex flex-col gap-0.5">
              <span>ASP: ${(aspUsd / 1000).toFixed(0)}k</span>
              <input
                type="range"
                min={15000}
                max={90000}
                step={1000}
                value={aspUsd}
                onChange={(e) => setAspUsd(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Integration: ${(integrationUsd / 1000).toFixed(0)}k</span>
              <input
                type="range"
                min={2000}
                max={40000}
                step={1000}
                value={integrationUsd}
                onChange={(e) => setIntegrationUsd(Number(e.target.value))}
                className="range range-xs range-primary"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Useful Life: {lifeYears} yr</span>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={lifeYears}
                onChange={(e) => setLifeYears(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Maint: {maintPct}% ASP/yr</span>
              <input
                type="range"
                min={5}
                max={35}
                step={1}
                value={maintPct}
                onChange={(e) => setMaintPct(Number(e.target.value))}
                className="range range-xs range-accent"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Teleop 1:{teleopN}</span>
              <input
                type="range"
                min={1}
                max={40}
                step={1}
                value={teleopN}
                onChange={(e) => setTeleopN(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Uptime: {uptimePct}%</span>
              <input
                type="range"
                min={40}
                max={98}
                step={1}
                value={uptimePct}
                onChange={(e) => setUptimePct(Number(e.target.value))}
                className="range range-xs range-warning"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Speed: {speedFactor.toFixed(2)}×</span>
              <input
                type="range"
                min={0.4}
                max={1.3}
                step={0.05}
                value={speedFactor}
                onChange={(e) => setSpeedFactor(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span>Shifts: {shifts.toFixed(1)}×</span>
              <input
                type="range"
                min={1.0}
                max={2.5}
                step={0.1}
                value={shifts}
                onChange={(e) => setShifts(Number(e.target.value))}
                className="range range-xs"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/55">TCO / FTE-yr</div>
              <div className="font-mono-tabular text-lg font-bold text-primary">
                ${Math.round(calc.breakdown.tcoPerFteAnnualUsd).toLocaleString('en-US')}
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/55">TCO / Wage</div>
              <div className={`font-mono-tabular text-lg font-bold ${calc.ratio <= 1 ? 'text-success' : 'text-error'}`}>
                {calc.ratio.toFixed(3)}×
              </div>
            </div>
            <div className="border border-base-content/10 bg-base-300/40 p-2">
              <div className="font-mono-tabular text-[10px] text-base-content/55">Breakeven CapEx*</div>
              <div className="font-mono-tabular text-lg font-bold text-accent">
                {calc.breakevenCapex !== null
                  ? `$${Math.round(calc.breakevenCapex).toLocaleString('en-US')}`
                  : 'OPEX > W'}
              </div>
            </div>
          </div>

          <HudChart
            option={stackOption}
            heightPx={230}
            title="Annual Cost Stack vs. Mature Benchmarks"
            subtitle="Proteus AMR $7,459/yr & FANUC 6-Axis $8,984/yr (2-shift US)."
            ariaLabel="Annual Cost Stack vs Mature Benchmarks"
          />
        </section>

        <div className="flex flex-col gap-4">
          <HudChart
            option={scatterOption}
            heightPx={340}
            title="O*NET × OEWS Cognitive vs. Physical Exposure (64 SOCs)"
            subtitle="3 dual-exposed SOCs (6,792.34k); us-15-2051 Felten AIOE honestly null."
            sourceBadge="v_occupation_exposure_panel"
            ariaLabel="Occupation Cognitive vs Physical Exposure Scatter"
          />

          <section className="border border-base-content/10 bg-base-200/70 p-4">
            <h3 className="font-display text-xs font-semibold tracking-wider text-base-content/80 uppercase">
              Agriculture ECEC Footnote 2 Sensitivity (SOC 45-2092)
            </h3>
            <div className="mt-2 grid grid-cols-3 gap-2 font-mono-tabular text-xs">
              {data.tco.agricultureFootnote2.map((row) => (
                <div key={row.multiplier} className="border border-base-content/10 bg-base-300/40 p-2">
                  <div className="text-[10px] text-base-content/55">{row.multiplier.toFixed(4)}× burden</div>
                  <div className="font-bold text-base-content">
                    ${row.loadedWageCrop45_2092.toLocaleString('en-US')}/yr
                  </div>
                  <div className="text-[10px] text-accent">
                    CapEx*:{' '}
                    {row.breakevenCapexUsd !== null ? `$${row.breakevenCapexUsd.toLocaleString('en-US')}` : 'OPEX > W'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
