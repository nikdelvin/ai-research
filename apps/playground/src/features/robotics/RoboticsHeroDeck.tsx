import { HudChart } from '@components/HudChart'
import type { RoboticsPayload } from '@data/builders/robotics'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  humanizeToken,
  SECTOR_LABELS,
  TRACKER_LABELS,
  unpackDeployments,
  unpackPlatforms,
  unpackTrajectories,
  unpackVlaModels
} from './robotics-engine'
import {
  DUAL_HERO_MODES,
  type DualHeroMode,
  dispatchRoboticsSectionChange,
  ROBOTICS_SECTIONS,
  type RoboticsSection,
  readUrlParam,
  SCALE_HERO_MODES,
  type ScaleHeroMode,
  TCO_HERO_MODES,
  type TcoHeroMode,
  VLA_HERO_MODES,
  type VlaHeroMode,
  writeUrlParam
} from './url-state'

interface RoboticsHeroDeckProps {
  readonly data: RoboticsPayload
}

const SECTION_TABS: readonly { readonly id: RoboticsSection; readonly label: string }[] = [
  { id: 'scaling', label: 'Scaling & SPOFs' },
  { id: 'vla', label: 'VLA & Moravec' },
  { id: 'tco', label: 'TCO & S-Curves' },
  { id: 'dualfront', label: 'Dual-Front & Fiscal' }
]

const SCALE_LABELS: Readonly<Record<ScaleHeroMode, string>> = {
  ifr: 'IFR Installs & Breaks',
  humanoids: 'Humanoid Spread',
  optimus: 'Claimed vs Verified',
  amazon: 'Amazon AMR Panel'
}

const VLA_LABELS: Readonly<Record<VlaHeroMode, string>> = {
  freq: 'Control Hz (S0–S2)',
  data: 'Teleop vs Sim Hours',
  openness: 'Arch × Openness'
}

const TCO_LABELS: Readonly<Record<TcoHeroMode, string>> = {
  scurves: '8-Sector S-Curves',
  regional: 'Regional TCO/Wage',
  sensitivity: 'TCO Tornado',
  supply: 'Build vs IFR Flow'
}

const DUAL_LABELS: Readonly<Record<DualHeroMode, string>> = {
  u3: '6-Econ U-3 (S2)',
  demographics: 'WB 15–64 Delta',
  fiscal: 'OECD S13 Squeeze',
  forecasts: 'Paired Divergences'
}

export const RoboticsHeroDeck = ({ data }: RoboticsHeroDeckProps) => {
  const [section, setSection] = useState<RoboticsSection>('scaling')
  const [scaleHero, setScaleHero] = useState<ScaleHeroMode>('ifr')
  const [vlaHero, setVlaHero] = useState<VlaHeroMode>('freq')
  const [tcoHero, setTcoHero] = useState<TcoHeroMode>('scurves')
  const [dualHero, setDualHero] = useState<DualHeroMode>('u3')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', ROBOTICS_SECTIONS, 'scaling'))
      setScaleHero(readUrlParam(params, 'scaleHero', SCALE_HERO_MODES, 'ifr'))
      setVlaHero(readUrlParam(params, 'vlaHero', VLA_HERO_MODES, 'freq'))
      setTcoHero(readUrlParam(params, 'tcoHero', TCO_HERO_MODES, 'scurves'))
      setDualHero(readUrlParam(params, 'dualHero', DUAL_HERO_MODES, 'u3'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const deployments = useMemo(
    () => unpackDeployments(data.scaling.deployments, data.dicts),
    [data.scaling.deployments, data.dicts]
  )
  const platforms = useMemo(
    () => unpackPlatforms(data.scaling.platforms, data.dicts),
    [data.scaling.platforms, data.dicts]
  )
  const models = useMemo(() => unpackVlaModels(data.vla.models, data.dicts), [data.vla.models, data.dicts])
  const trajectories = useMemo(() => unpackTrajectories(data.dualFront.trajectories), [data.dualFront.trajectories])

  const handleSectionSelect = (next: RoboticsSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'scaling')
    dispatchRoboticsSectionChange(next)
  }

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (section === 'scaling') {
      if (scaleHero === 'humanoids') {
        const rows = deployments
          .filter(
            (d) =>
              d.category === 'humanoid_fullsize' &&
              d.annualInstalls !== null &&
              d.countryIso2 === 'GLOBAL' &&
              (d.methodology === 'ifr_humanoid_commercial_gt140cm' ||
                d.methodology === 'omdia_humanoid_all' ||
                d.methodology === 'counterpoint_humanoid_all')
          )
          .sort((a, b) => a.period.localeCompare(b.period) || a.methodology.localeCompare(b.methodology))
        const labels = rows.map((r) => `${r.period} · ${TRACKER_LABELS[r.methodology] ?? r.methodology}`)
        const values = rows.map((r) => r.annualInstalls ?? 0)
        const colors = rows.map((r) =>
          r.methodology === 'ifr_humanoid_commercial_gt140cm'
            ? '#34d399'
            : r.methodology === 'omdia_humanoid_all'
              ? '#22d3ee'
              : '#fbbf24'
        )
        return {
          title: 'Global Humanoid Tracker Spread (Strictly Non-Pooled)',
          subtitle: '2025 spans ~7k IFR to ~16k Counterpoint (2.29×); never average across taxonomies.',
          sourceBadge: 'v_robotics_deployments_panel',
          csvName: 'robotics-humanoid-spread.csv',
          csvRows: rows.map((r) => ({
            period: r.period,
            methodology: r.methodology,
            annual_installs: r.annualInstalls,
            operational_stock: r.operationalStock
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 56, right: 24, top: 32, bottom: 72 },
            xAxis: { type: 'category', data: labels, axisLabel: { rotate: 22, fontSize: 10 } },
            yAxis: { type: 'value', name: 'Units', nameTextStyle: { color: '#a1a1aa', fontSize: 10 } },
            series: [
              {
                name: 'Annual Installations',
                type: 'bar',
                barMaxWidth: 44,
                data: values.map((v, i) => ({ value: v, itemStyle: { color: colors[i] ?? '#22d3ee' } })),
                label: {
                  show: true,
                  position: 'top',
                  color: '#e4e4e7',
                  fontSize: 10,
                  formatter: (p: { value?: unknown }) => Number(p.value ?? 0).toLocaleString('en-US')
                }
              }
            ]
          }
        }
      }

      if (scaleHero === 'optimus') {
        const filtered = platforms
          .filter((p) => p.ratio !== null && p.ratio > 0)
          .sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0))
        return {
          title: 'Claimed vs. Verified Annual Unit Ratio (Log Scale)',
          subtitle: 'Optimus 20k/wk (1,040×) vs. peers and verified Chinese controls (1.3×–2.0×).',
          sourceBadge: 'v_robotics_oem_scaling_audit',
          csvName: 'robotics-claimed-vs-verified.csv',
          csvRows: filtered.map((p) => ({
            platform: p.name,
            org: p.orgName,
            claimed_annual: p.claimedAnnual,
            verified_annual: p.verifiedAnnual,
            ratio: p.ratio
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 150, right: 44, top: 24, bottom: 40 },
            xAxis: { type: 'log', min: 1, name: 'Claimed / Verified (×)', nameLocation: 'middle', nameGap: 26 },
            yAxis: { type: 'category', data: filtered.map((p) => p.name).reverse(), axisLabel: { fontSize: 10 } },
            series: [
              {
                name: 'Ratio',
                type: 'bar',
                data: filtered
                  .map((p) => ({
                    value: p.ratio ?? 1,
                    itemStyle: {
                      color: (p.ratio ?? 1) >= 100 ? '#fb7185' : (p.ratio ?? 1) >= 10 ? '#fbbf24' : '#34d399'
                    }
                  }))
                  .reverse(),
                label: {
                  show: true,
                  position: 'right',
                  color: '#e4e4e7',
                  fontSize: 10,
                  formatter: (p: { value?: unknown }) => `${Number(p.value ?? 0).toLocaleString('en-US')}×`
                }
              }
            ]
          }
        }
      }

      if (scaleHero === 'amazon') {
        const rows = data.scaling.amazonPanel.rows
        return {
          title: 'Amazon AMR Density vs. Global Headcount (AWS+CPI Caveat)',
          subtitle: 'AMRs/10k +88.0% (2022–2025) vs. headcount -2.0%; rev/emp mixes AWS.',
          sourceBadge: 'analyze:robot-labor',
          csvName: 'robotics-amazon-amr-panel.csv',
          csvRows: rows.map((r) => ({
            period: r.period,
            amrs_per_10k: r.amrsPer10kEmployees,
            global_headcount: r.globalHeadcount,
            rev_per_emp_usd_k: r.impliedRevenuePerEmployeeUsdK
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
            grid: { left: 60, right: 64, top: 54, bottom: 38 },
            xAxis: { type: 'category', data: rows.map((r) => r.period) },
            yAxis: [
              { type: 'value', name: 'AMRs / 10k emp', nameTextStyle: { color: '#22d3ee', fontSize: 10 } },
              { type: 'value', name: 'Headcount (M)', nameTextStyle: { color: '#fbbf24', fontSize: 10 }, min: 1.4 }
            ],
            series: [
              {
                name: 'AMRs / 10k emp',
                type: 'bar',
                barMaxWidth: 36,
                itemStyle: { color: '#22d3ee' },
                data: rows.map((r) => r.amrsPer10kEmployees)
              },
              {
                name: 'Global Headcount (M)',
                type: 'line',
                yAxisIndex: 1,
                symbolSize: 7,
                lineStyle: { color: '#fbbf24', width: 2 },
                itemStyle: { color: '#fbbf24' },
                data: rows.map((r) =>
                  r.globalHeadcount !== null ? Number((r.globalHeadcount / 1e6).toFixed(3)) : null
                )
              }
            ]
          }
        }
      }

      // Default: IFR Industrial Installations (Global / CN / US) + break flag markers
      const indRows = deployments.filter(
        (d) =>
          d.category === 'industrial_all' &&
          d.sector === 'all_industries' &&
          (d.methodology === 'ifr_industrial_final' ||
            d.methodology === 'ifr_industrial_preliminary' ||
            d.methodology === 'ifr_industrial_forecast') &&
          d.annualInstalls !== null &&
          (d.countryIso2 === 'GLOBAL' || d.countryIso2 === 'CN' || d.countryIso2 === 'US')
      )
      const periods = [...new Set(indRows.map((d) => d.period))].sort()
      const pick = (iso: string, p: string): { value: number | null; brk: boolean; fc: boolean } => {
        const hit = indRows.find((d) => d.countryIso2 === iso && d.period === p)
        return {
          value: hit?.annualInstalls ?? null,
          brk: hit?.breakFlag ?? false,
          fc: hit?.methodology === 'ifr_industrial_forecast'
        }
      }
      const makeSeries = (iso: string, name: string, color: string) => ({
        name,
        type: 'line' as const,
        connectNulls: false,
        symbolSize: 7,
        lineStyle: { color, width: 2 },
        itemStyle: { color },
        data: periods.map((p) => {
          const pt = pick(iso, p)
          return {
            value: pt.value !== null ? Math.round(pt.value / 1000) : null,
            symbol: pt.brk ? 'diamond' : pt.fc ? 'emptyCircle' : 'circle',
            symbolSize: pt.brk ? 10 : 7,
            itemStyle: pt.brk ? { color: '#fb7185', borderColor: color, borderWidth: 1.5 } : { color }
          }
        })
      })
      return {
        title: 'IFR Industrial Installations: Global, China & U.S. (k units)',
        subtitle: 'Red diamonds mark census/methodology break flags (6 total); never interpolate breaks.',
        sourceBadge: 'v_robotics_deployments_panel',
        csvName: 'robotics-ifr-installations.csv',
        csvRows: periods.map((p) => ({
          period: p,
          global_units: pick('GLOBAL', p).value,
          cn_units: pick('CN', p).value,
          us_units: pick('US', p).value
        })),
        option: {
          tooltip: { trigger: 'axis' },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          grid: { left: 52, right: 24, top: 54, bottom: 38 },
          xAxis: { type: 'category', data: periods },
          yAxis: { type: 'value', name: 'k units/yr', nameTextStyle: { color: '#a1a1aa', fontSize: 10 } },
          series: [
            makeSeries('GLOBAL', 'Global (k)', '#22d3ee'),
            makeSeries('CN', 'China (k)', '#34d399'),
            makeSeries('US', 'U.S. (k)', '#fbbf24')
          ]
        }
      }
    }

    if (section === 'vla') {
      if (vlaHero === 'data') {
        const rows = models
          .filter((m) => m.realWorldTeleopHr !== null || m.simHoursEst !== null)
          .sort((a, b) => (b.realWorldTeleopHr ?? 0) - (a.realWorldTeleopHr ?? 0))
        return {
          title: 'Disclosed Real-World Teleop vs. Synthetic Sim Hours (Non-Pooled)',
          subtitle: 'Only 7/27 disclose teleop & 1/27 sim (GR00T N1 827h vs 88h); 0/27 intervention %.',
          sourceBadge: 'v_embodied_vla_landscape',
          csvName: 'robotics-vla-data-hours.csv',
          csvRows: rows.map((m) => ({
            model: m.name,
            real_world_teleop_hr: m.realWorldTeleopHr,
            sim_hours_est: m.simHoursEst,
            intervention_pct: m.interventionPct
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
            grid: { left: 56, right: 24, top: 54, bottom: 56 },
            xAxis: { type: 'category', data: rows.map((m) => m.name), axisLabel: { rotate: 18, fontSize: 10 } },
            yAxis: { type: 'log', min: 10, name: 'Hours (log)', nameTextStyle: { color: '#a1a1aa', fontSize: 10 } },
            series: [
              {
                name: 'Real-World Teleop (h)',
                type: 'bar',
                itemStyle: { color: '#22d3ee' },
                data: rows.map((m) => m.realWorldTeleopHr)
              },
              {
                name: 'Synthetic Sim / Video (h)',
                type: 'bar',
                itemStyle: { color: '#a78bfa' },
                data: rows.map((m) => m.simHoursEst)
              }
            ]
          }
        }
      }

      if (vlaHero === 'openness') {
        const archs = Object.keys(data.vla.byArchitecture).sort()
        const tiers = Object.keys(data.vla.byOpenness).sort()
        const tierColors: Readonly<Record<string, string>> = {
          L0_closed_proprietary: '#fb7185',
          L1_api_or_commercial: '#fbbf24',
          L2_weights_restricted: '#a78bfa',
          L3_open_weights: '#34d399',
          L4_fully_open_osi: '#22d3ee'
        }
        return {
          title: 'Embodied Models by Architecture × Openness Tier (n = 27)',
          subtitle: '11 L0 closed vs. 1 L4 open-OSI; 0/27 disclose continuous production intervention %.',
          sourceBadge: 'v_embodied_vla_landscape',
          csvName: 'robotics-vla-openness-matrix.csv',
          csvRows: archs.map((arch) => {
            const out: Record<string, CsvPrimitive> = { architecture: arch }
            for (const tier of tiers) {
              out[tier] = models.filter((m) => m.architectureType === arch && m.opennessLevel === tier).length
            }
            return out
          }),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
            grid: { left: 48, right: 20, top: 54, bottom: 48 },
            xAxis: { type: 'category', data: archs.map((a) => humanizeToken(a)), axisLabel: { fontSize: 10 } },
            yAxis: { type: 'value', minInterval: 1, name: 'Models' },
            series: tiers.map((tier) => ({
              name: tier.slice(0, 2).toUpperCase(),
              type: 'bar',
              stack: 'open',
              itemStyle: { color: tierColors[tier] ?? '#94a3b8' },
              data: archs.map(
                (arch) => models.filter((m) => m.architectureType === arch && m.opennessLevel === tier).length
              )
            }))
          }
        }
      }

      // Default: Control & Semantic Hz Ramp
      const rows = models
        .filter((m) => m.controlHz !== null && m.controlHz > 0)
        .sort((a, b) => (a.controlHz ?? 0) - (b.controlHz ?? 0))
      return {
        title: 'Embodied Policy Loop Frequency Ramp (Hz, Log Scale)',
        subtitle: 'Low-level motor control rose from 3 Hz (RT-1) to 1,000 Hz (Helix 02 S0).',
        sourceBadge: 'v_embodied_vla_landscape',
        csvName: 'robotics-vla-frequency.csv',
        csvRows: rows.map((m) => ({
          model: m.name,
          release_date: m.releaseDate,
          control_hz: m.controlHz,
          semantic_hz: m.semanticHz,
          architecture: m.architectureType
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          grid: { left: 54, right: 24, top: 54, bottom: 72 },
          xAxis: { type: 'category', data: rows.map((m) => m.name), axisLabel: { rotate: 28, fontSize: 9.5 } },
          yAxis: {
            type: 'log',
            min: 1,
            max: 2000,
            name: 'Hz (log)',
            nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
          },
          series: [
            {
              name: 'Control Loop (S1/S0 Hz)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: rows.map((m) => m.controlHz)
            },
            {
              name: 'Semantic Loop (S2 Hz)',
              type: 'scatter',
              symbolSize: 8,
              itemStyle: { color: '#fbbf24' },
              data: rows.map((m) => m.semanticHz)
            }
          ]
        }
      }
    }

    if (section === 'tco') {
      if (tcoHero === 'regional') {
        const rows = [...data.tco.regionalBreakeven].sort((a, b) => a.tcoWageRatio2030Mid - b.tcoWageRatio2030Mid)
        return {
          title: '2030 Regional Robot-FTE TCO / Loaded Wage Ratio (Par = 1.00×)',
          subtitle: 'DE/EU Eurostat 1.00× un-multiplied beats parity; CN Western ASP hits 2.07× hurdle.',
          sourceBadge: 'analyze:robotics-tco',
          csvName: 'robotics-regional-tco-ratio.csv',
          csvRows: rows.map((r) => ({
            region: r.region,
            sector: r.sector,
            loaded_wage_usd: r.loadedAnnualWageUsd,
            robot_tco_usd: r.robotFteTco2030MidUsd,
            ratio: r.tcoWageRatio2030Mid,
            breakeven_capex_usd: r.breakevenCapex2030MidUsd
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 190, right: 44, top: 24, bottom: 38 },
            xAxis: { type: 'value', name: 'TCO / Wage (×)', nameLocation: 'middle', nameGap: 24 },
            yAxis: {
              type: 'category',
              data: rows
                .map(
                  (r) =>
                    `${r.countryIso2} ${r.sector.slice(0, 3).toUpperCase()} (${r.hardwarePricing === 'cn_domestic_asp' ? 'Dom' : r.region.includes('weak') ? 'FX' : 'Std'})`
                )
                .reverse(),
              axisLabel: { fontSize: 10 }
            },
            series: [
              {
                name: 'TCO / Wage',
                type: 'bar',
                data: rows
                  .map((r) => ({
                    value: r.tcoWageRatio2030Mid,
                    itemStyle: {
                      color:
                        r.tcoWageRatio2030Mid <= 0.7 ? '#34d399' : r.tcoWageRatio2030Mid <= 1 ? '#fbbf24' : '#fb7185'
                    }
                  }))
                  .reverse(),
                markLine: {
                  symbol: 'none',
                  lineStyle: { color: '#f4f4f5', type: 'dashed', width: 1.5 },
                  data: [{ xAxis: 1.0, name: 'Parity' }]
                }
              }
            ]
          }
        }
      }

      if (tcoHero === 'sensitivity') {
        const axes = [...new Set(data.tco.sensitivityGrid.map((s) => s.axis))]
        const base2 = 31_686
        const bars = axes.map((axis) => {
          const pts = data.tco.sensitivityGrid.filter((s) => s.axis === axis)
          const minV = Math.min(...pts.map((p) => p.tcoFte2ShiftUsd))
          const maxV = Math.max(...pts.map((p) => p.tcoFte2ShiftUsd))
          return {
            axis,
            label: humanizeToken(axis.replace(/_usd|_factor|_years|_n/g, '')),
            low: minV - base2,
            high: maxV - base2,
            minAbs: minV,
            maxAbs: maxV
          }
        })
        return {
          title: '2-Shift Humanoid TCO Sensitivity vs. $31,686/yr Baseline',
          subtitle: 'Teleop 1:N and uptime dominate variance; sweeps span low-to-high grid points.',
          sourceBadge: 'analyze:robotics-tco',
          csvName: 'robotics-tco-sensitivity.csv',
          csvRows: bars.map((b) => ({
            axis: b.axis,
            min_tco_2sh: b.minAbs,
            max_tco_2sh: b.maxAbs,
            delta_low: b.low,
            delta_high: b.high
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
            grid: { left: 132, right: 32, top: 52, bottom: 42 },
            xAxis: { type: 'value', name: 'Δ USD / yr vs. $31.7k', nameLocation: 'middle', nameGap: 24 },
            yAxis: { type: 'category', data: bars.map((b) => b.label) },
            series: [
              {
                name: 'Lower Cost (Δ$)',
                type: 'bar',
                stack: 't',
                itemStyle: { color: '#34d399' },
                data: bars.map((b) => Math.min(0, b.low))
              },
              {
                name: 'Higher Cost (Δ$)',
                type: 'bar',
                stack: 't',
                itemStyle: { color: '#fb7185' },
                data: bars.map((b) => Math.max(0, b.high))
              }
            ]
          }
        }
      }

      if (tcoHero === 'supply') {
        const rows = data.tco.supplyFeasibility.filter((r) => r.scenario === 'mid')
        const ifrFlowK = Math.round(data.meta.ifr2025GlobalInstalls / 1000)
        return {
          title: 'U.S. Steady-State Annual Build vs. IFR 2025 Global Flow (Mid)',
          subtitle: '2035 mid implies 1,828.3k/yr = 303% of entire IFR 2025 industrial output.',
          sourceBadge: 'analyze:robotics-tco',
          csvName: 'robotics-supply-feasibility.csv',
          csvRows: rows.map((r) => ({
            year: r.year,
            us_annual_build_k: r.impliedAnnualUsBuildRateAt4YrLifeK,
            pct_ifr_2025: r.shareOfGlobalIfr2025FlowPct,
            ndfeb_tonnes: r.impliedNdFeBTonnesAt2To4KgMid
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 60, right: 32, top: 36, bottom: 38 },
            xAxis: { type: 'category', data: rows.map((r) => `${r.year} Mid`) },
            yAxis: { type: 'value', name: 'k units / yr' },
            series: [
              {
                name: 'Implied U.S. Annual Build (k)',
                type: 'bar',
                barMaxWidth: 64,
                itemStyle: { color: '#fbbf24' },
                data: rows.map((r) => r.impliedAnnualUsBuildRateAt4YrLifeK),
                markLine: {
                  symbol: 'none',
                  lineStyle: { color: '#22d3ee', type: 'dashed', width: 2 },
                  label: { formatter: `IFR 2025 Global (${ifrFlowK}k/yr)`, color: '#22d3ee', fontSize: 10 },
                  data: [{ yAxis: ifrFlowK }]
                }
              }
            ]
          }
        }
      }

      // Default: 8-sector + control replacement S-curve fan
      const ordered = [...data.tco.sectors].sort((a, b) => b.wtd_rep_2035_mid_pct - a.wtd_rep_2035_mid_pct)
      return {
        title: '8-Sector O*NET Gross Task-FTE Replacement S-Curves (E5)',
        subtitle: '2030/2035/2040 mid gross rates; excludes SPOF cap & labor reallocation.',
        sourceBadge: 'v_robotics_tco_replacement_curves',
        csvName: 'robotics-8sector-scurves.csv',
        csvRows: ordered.map((s) => ({
          sector: s.sector_group,
          rep_2030_mid_pct: s.wtd_rep_2030_mid_pct,
          rep_2035_mid_pct: s.wtd_rep_2035_mid_pct,
          rep_2040_mid_pct: s.wtd_rep_2040_mid_pct,
          emp_k: s.sector_emp_k
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          grid: { left: 48, right: 20, top: 54, bottom: 56 },
          xAxis: {
            type: 'category',
            data: ordered.map((s) => SECTOR_LABELS[s.sector_group] ?? s.sector_group),
            axisLabel: { rotate: 18, fontSize: 10 }
          },
          yAxis: { type: 'value', name: 'Gross % FTE' },
          series: [
            {
              name: '2030 Mid (%)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: ordered.map((s) => s.wtd_rep_2030_mid_pct)
            },
            {
              name: '2035 Mid (%)',
              type: 'bar',
              itemStyle: { color: '#fbbf24' },
              data: ordered.map((s) => s.wtd_rep_2035_mid_pct)
            },
            {
              name: '2040 Mid (%)',
              type: 'bar',
              itemStyle: { color: '#fb7185' },
              data: ordered.map((s) => s.wtd_rep_2040_mid_pct)
            }
          ]
        }
      }
    }

    // dualfront
    if (dualHero === 'demographics') {
      const demos = data.dualFront.demographicAnchors
      return {
        title: 'World Bank Working-Age Population Change (15–64, 2025–2040)',
        subtitle: 'Only shrinking labor forces cushion shocks; USA (+1.98%) receives zero backfill.',
        sourceBadge: 'analyze:dual-front',
        csvName: 'robotics-wb-demographics.csv',
        csvRows: demos.map((d) => ({
          economy: d.economy,
          delta_2030_pct: d.deltaPct2025To2030,
          delta_2035_pct: d.deltaPct2025To2035,
          delta_2040_pct: d.deltaPct2025To2040,
          old_age_dep_2025: d.oldAgeDepRatio2025
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          grid: { left: 48, right: 24, top: 54, bottom: 38 },
          xAxis: { type: 'category', data: demos.map((d) => d.economy) },
          yAxis: { type: 'value', name: '% Δ vs 2025' },
          series: [
            {
              name: '2030 (%)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: demos.map((d) => d.deltaPct2025To2030)
            },
            {
              name: '2035 (%)',
              type: 'bar',
              itemStyle: { color: '#fbbf24' },
              data: demos.map((d) => d.deltaPct2025To2035)
            },
            {
              name: '2040 (%)',
              type: 'bar',
              itemStyle: { color: '#fb7185' },
              data: demos.map((d) => d.deltaPct2025To2040)
            }
          ]
        }
      }
    }

    if (dualHero === 'fiscal') {
      const rows = data.dualFront.oecdFiscalMatrix.filter((r) => r.laborShareShockPp === -4.5)
      return {
        title: 'OECD S13 Revenue Shock & 2040 Double Squeeze (-4.5 pp Labor Share)',
        subtitle: 'JPN locked at 2021 complete S13 year; CIT recapture covers only 9.5%–35.9%.',
        sourceBadge: 'analyze:dual-front',
        csvName: 'robotics-oecd-fiscal-cliff.csv',
        csvRows: rows.map((r) => ({
          economy: r.economy,
          tax_year: r.taxYear,
          net_revenue_shock_pct: r.netRevenueShockPct,
          double_squeeze_2035_pct: r.doubleSqueeze2035NetPct,
          double_squeeze_2040_pct: r.doubleSqueeze2040NetPct,
          cit_recapture_pct: r.citRecaptureRatioPct
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          grid: { left: 52, right: 24, top: 54, bottom: 38 },
          xAxis: { type: 'category', data: rows.map((r) => `${r.economy} (${r.taxYear})`) },
          yAxis: { type: 'value', name: '% S13 Revenue' },
          series: [
            {
              name: 'Labor-Share Net Shock',
              type: 'bar',
              itemStyle: { color: '#fbbf24' },
              data: rows.map((r) => r.netRevenueShockPct)
            },
            {
              name: '2040 Double Squeeze',
              type: 'bar',
              itemStyle: { color: '#fb7185' },
              data: rows.map((r) => r.doubleSqueeze2040NetPct)
            }
          ]
        }
      }
    }

    if (dualHero === 'forecasts') {
      const divs = data.forecasts.pairedRoboticsDivergence
      return {
        title: 'Paired Preregistered − Baseline Probability Spreads (6 Clusters)',
        subtitle: 'All 6 Ring 2B pairs sit below external OEM/lab baselines (-0.76 to -0.08).',
        sourceBadge: 'score-forecasts',
        csvName: 'robotics-paired-divergences.csv',
        csvRows: divs.map((d) => ({
          cluster: d.questionClusterId,
          prereg_prob: d.preregisteredProb,
          baseline_prob: d.baselineProb,
          delta: d.deltaPreregMinusBaseline
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 210, right: 32, top: 24, bottom: 44 },
          xAxis: { type: 'value', name: 'Prereg − Baseline', nameLocation: 'middle', nameGap: 24, min: -0.9, max: 0.1 },
          yAxis: {
            type: 'category',
            data: divs.map((d) => d.questionClusterId.replace(/^q-/, '').slice(0, 30)),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              name: 'Spread (Δp)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: divs.map((d) => d.deltaPreregMinusBaseline),
              label: {
                show: true,
                position: 'left',
                color: '#e4e4e7',
                fontSize: 10,
                formatter: (p: { value?: unknown }) => Number(p.value ?? 0).toFixed(2)
              }
            }
          ]
        }
      }
    }

    // Default: 6-economy S2 U-3 trajectories
    const econs = ['US', 'CN', 'EU', 'DE', 'JP', 'KR']
    const findS2 = (econ: string, year: 2035 | 2040) =>
      trajectories.find((t) => t.economy === econ && t.scenarioCode === 'S2' && t.year === year)
    return {
      title: '6-Economy S2 U-3 Trajectories: SPOF-Capped vs. Unconstrained',
      subtitle: '2026 baseline vs. 2035/2040 S2 projections; 1.5× IFR cap scales 2035 physical flow 0.495×.',
      sourceBadge: 'analyze:dual-front',
      csvName: 'robotics-dual-front-u3.csv',
      csvRows: econs.map((e) => ({
        economy: e,
        base_u3_2026: findS2(e, 2035)?.baseU3 ?? null,
        s2_2035_capped: findS2(e, 2035)?.projU3Cap ?? null,
        s2_2040_capped: findS2(e, 2040)?.projU3Cap ?? null,
        s2_2040_unconstrained: findS2(e, 2040)?.projU3Uncon ?? null
      })),
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 4, textStyle: { fontSize: 10 } },
        grid: { left: 48, right: 24, top: 38, bottom: 38 },
        xAxis: { type: 'category', data: econs },
        yAxis: { type: 'value', name: 'U-3 (%)' },
        series: [
          {
            name: '2026 Base U-3',
            type: 'bar',
            itemStyle: { color: '#94a3b8' },
            data: econs.map((e) => findS2(e, 2035)?.baseU3 ?? 0)
          },
          {
            name: '2035 S2 Capped',
            type: 'bar',
            itemStyle: { color: '#22d3ee' },
            data: econs.map((e) => findS2(e, 2035)?.projU3Cap ?? 0)
          },
          {
            name: '2040 S2 Capped',
            type: 'bar',
            itemStyle: { color: '#fbbf24' },
            data: econs.map((e) => findS2(e, 2040)?.projU3Cap ?? 0)
          },
          {
            name: '2040 S2 Unconstrained',
            type: 'bar',
            itemStyle: { color: '#fb7185' },
            data: econs.map((e) => findS2(e, 2040)?.projU3Uncon ?? 0)
          }
        ]
      }
    }
  }, [section, scaleHero, vlaHero, tcoHero, dualHero, deployments, platforms, models, trajectories, data])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          aria-label="Robotics lens sections"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
        >
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              onClick={() => handleSectionSelect(tab.id)}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === tab.id ? 'tab-active text-primary' : 'text-base-content/65'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'scaling' && (
            <select
              aria-label="Select scaling chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={scaleHero}
              onChange={(e) => {
                const next = e.target.value as ScaleHeroMode
                setScaleHero(next)
                writeUrlParam('scaleHero', next, 'ifr')
              }}
            >
              {SCALE_HERO_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {SCALE_LABELS[mode]}
                </option>
              ))}
            </select>
          )}
          {section === 'vla' && (
            <select
              aria-label="Select VLA chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={vlaHero}
              onChange={(e) => {
                const next = e.target.value as VlaHeroMode
                setVlaHero(next)
                writeUrlParam('vlaHero', next, 'freq')
              }}
            >
              {VLA_HERO_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {VLA_LABELS[mode]}
                </option>
              ))}
            </select>
          )}
          {section === 'tco' && (
            <select
              aria-label="Select TCO chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={tcoHero}
              onChange={(e) => {
                const next = e.target.value as TcoHeroMode
                setTcoHero(next)
                writeUrlParam('tcoHero', next, 'scurves')
              }}
            >
              {TCO_HERO_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {TCO_LABELS[mode]}
                </option>
              ))}
            </select>
          )}
          {section === 'dualfront' && (
            <select
              aria-label="Select dual-front chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={dualHero}
              onChange={(e) => {
                const next = e.target.value as DualHeroMode
                setDualHero(next)
                writeUrlParam('dualHero', next, 'u3')
              }}
            >
              {DUAL_HERO_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {DUAL_LABELS[mode]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={400}
        title={title}
        subtitle={subtitle}
        sourceBadge={sourceBadge}
        csvRows={csvRows}
        csvFilename={csvName}
        ariaLabel={title}
      />
    </div>
  )
}
