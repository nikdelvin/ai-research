import { HudChart } from '@components/HudChart'
import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  buildNullclines,
  buildPhaseFieldVectors,
  buildSanctionSweepCurve,
  CANONICAL_BSB_BASE,
  CLASS_LABELS,
  CONSERVATION_LABELS,
  DOMAIN_SCALE_LABELS,
  HORIZON_LABELS,
  PHASE_META,
  POLARITY_META,
  presetToSimState,
  resolveEffectiveParams,
  sampleCoupledOdeTrajectory,
  solveCoupledReplicatorNiche,
  unpackCases,
  unpackLoops
} from './evolutionary-engine'
import {
  ACC_HERO_MODES,
  type AccHeroMode,
  CIRC_HERO_MODES,
  type CircHeroMode,
  dispatchEvolutionaryCaseSelect,
  dispatchEvolutionarySectionChange,
  EQ_HERO_MODES,
  type EqHeroMode,
  EVOLUTIONARY_SECTIONS,
  EVOLUTIONARY_SIM_EVENT,
  type EvolutionarySection,
  type EvolutionarySimState,
  readSimStateFromUrl,
  readUrlParam,
  SIM_HERO_MODES,
  type SimHeroMode,
  writeUrlParam
} from './url-state'

interface EvolutionaryHeroDeckProps {
  readonly data: EvolutionaryPayload
}

const SECTION_TABS: readonly { readonly id: EvolutionarySection; readonly label: string }[] = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'circuits', label: 'Circuits (10)' },
  { id: 'equilibria', label: 'Equilibria (21)' },
  { id: 'accountability', label: 'Accountability & Fcst' }
]

const SIM_LABELS: Readonly<Record<SimHeroMode, string>> = {
  phase: 'Phase Portrait (x, E)',
  trajectory: 'Time Series x(t), E(t)',
  sanction: 'BSB Sanction s_net(F)',
  perdomo: 'Perdomo Wedge'
}

const CIRC_LABELS: Readonly<Record<CircHeroMode, string>> = {
  matrix: '7×4 Class Matrix',
  conservation: 'Conservation Tiers',
  edges: 'Source Edges (60)'
}

const EQ_LABELS: Readonly<Record<EqHeroMode, string>> = {
  factorial: '6×3 Factorial (18/18)',
  lockin: 'L-M Lock-In × Polarity',
  gamma: 'Gamma Timescales',
  flags: 'Statutory vs Oscillatory'
}

const ACC_LABELS: Readonly<Record<AccHeroMode, string>> = {
  reversals: 'Stance Reversals (81)',
  capital: 'Ring 2 Capital ($B)',
  forecasts: '28 Forecast Horizons',
  divergence: 'External Divergences (5)'
}

const SCALE_ORDER = [
  'biological_primate',
  'cultural_intergenerational',
  'corporate_capital_markets',
  'algorithmic_performative_ml',
  'open_source_commons',
  'geopolitical_multipolar'
] as const

const POLARITY_ORDER = ['power_ess_lock_in', 'contested_mixed_regime', 'cooperative_or_commons_equilibrium'] as const

const CLASS_ORDER = [
  'dopamine_rpe_seeking',
  'serotonin_status_calibration',
  'hpa_cortisol_stress_control',
  'noradrenaline_arousal_vigilance',
  'oxytocin_vasopressin_prosocial',
  'endogenous_opioid_hedonic',
  'prefrontal_executive_override'
] as const

const TIER_ORDER = ['pan_bilaterian', 'vertebrate_conserved', 'mammalian_conserved', 'primate_expanded'] as const

const LM_ORDER = ['3rd_degree', '2nd_3rd_mixed', '2nd_degree', '1st_degree', 'counter_lock_in'] as const

const GAMMA_ORDER = ['fast', 'medium', 'slow', 'coupled_slow_fast'] as const

export const EvolutionaryHeroDeck = ({ data }: EvolutionaryHeroDeckProps) => {
  const [section, setSection] = useState<EvolutionarySection>('simulator')
  const [simHero, setSimHero] = useState<SimHeroMode>('phase')
  const [circHero, setCircHero] = useState<CircHeroMode>('matrix')
  const [eqHero, setEqHero] = useState<EqHeroMode>('factorial')
  const [accHero, setAccHero] = useState<AccHeroMode>('reversals')
  const [simState, setSimState] = useState<EvolutionarySimState>(() => presetToSimState('scen4'))

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', EVOLUTIONARY_SECTIONS, 'simulator'))
      setSimHero(readUrlParam(params, 'simHero', SIM_HERO_MODES, 'phase'))
      setCircHero(readUrlParam(params, 'circHero', CIRC_HERO_MODES, 'matrix'))
      setEqHero(readUrlParam(params, 'eqHero', EQ_HERO_MODES, 'factorial'))
      setAccHero(readUrlParam(params, 'accHero', ACC_HERO_MODES, 'reversals'))
      setSimState(readSimStateFromUrl(params, presetToSimState))
    }
    const handleSimEvent = (event: Event): void => {
      const custom = event as CustomEvent<EvolutionarySimState>
      if (custom.detail) setSimState(custom.detail)
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(EVOLUTIONARY_SIM_EVENT, handleSimEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(EVOLUTIONARY_SIM_EVENT, handleSimEvent)
    }
  }, [])

  const loops = useMemo(() => unpackLoops(data.loops, data.dicts), [data.loops, data.dicts])
  const cases = useMemo(() => unpackCases(data.cases, data.dicts), [data.cases, data.dicts])

  const effectiveParams = useMemo(() => resolveEffectiveParams(simState), [simState])
  const sol = useMemo(() => solveCoupledReplicatorNiche(effectiveParams), [effectiveParams])
  const traj = useMemo(
    () => sampleCoupledOdeTrajectory(effectiveParams, simState.x0, simState.e0, simState.dt, simState.steps, 160),
    [effectiveParams, simState.x0, simState.e0, simState.dt, simState.steps]
  )
  const fieldVectors = useMemo(() => buildPhaseFieldVectors(effectiveParams, 9), [effectiveParams])
  const nullclines = useMemo(() => buildNullclines(effectiveParams), [effectiveParams])
  const sanctionCurve = useMemo(() => buildSanctionSweepCurve(CANONICAL_BSB_BASE, 8, 81), [])

  const handleSectionSelect = (next: EvolutionarySection): void => {
    setSection(next)
    writeUrlParam('section', next, 'simulator')
    dispatchEvolutionarySectionChange(next)
  }

  const handleChartClick = (params: ECElementEvent): void => {
    if (section === 'equilibria' && eqHero === 'factorial' && Array.isArray(params.value)) {
      const pIdx = Number(params.value[0])
      const sIdx = Number(params.value[1])
      const polarity = POLARITY_ORDER[pIdx]
      const scale = SCALE_ORDER[sIdx]
      if (polarity && scale) {
        writeUrlParam('scale', scale, 'all')
        writeUrlParam('polarity', polarity, 'all')
        dispatchEvolutionaryCaseSelect({ scale, polarity })
      }
    }
  }

  const chartSpec = useMemo<{
    readonly title: string
    readonly subtitle: string
    readonly sourceBadge: string
    readonly csvFilename: string
    readonly option: EChartsOption
    readonly csvRows: Record<string, CsvPrimitive>[]
  }>(() => {
    if (section === 'simulator') {
      if (simHero === 'phase') {
        const phaseMeta = PHASE_META[sol.phase]
        const fixedPoints: {
          name: string
          value: [number, number]
          itemStyle: { color: string }
        }[] = [
          {
            name: `Power-ESS (0,0) · ${sol.powerEssStable ? 'stable' : 'unstable'}`,
            value: [0, 0],
            itemStyle: { color: sol.powerEssStable ? '#fb7185' : '#71717a' }
          },
          {
            name: `Coop-ESS (1,1) · ${sol.coopEssStable ? 'stable' : 'unstable'}`,
            value: [1, 1],
            itemStyle: { color: sol.coopEssStable ? '#34d399' : '#71717a' }
          }
        ]
        if (sol.interiorTippingXCrit !== null) {
          fixedPoints.push({
            name: `Interior x*=${sol.interiorTippingXCrit.toFixed(4)}`,
            value: [sol.interiorTippingXCrit, sol.interiorTippingXCrit],
            itemStyle: { color: '#fbbf24' }
          })
        }
        return {
          title: `Phase Portrait — ${phaseMeta.label}`,
          subtitle: `s_net=${effectiveParams.sNet.toFixed(3)} · alpha_E=${effectiveParams.alphaNiche.toFixed(2)} · gamma=${effectiveParams.gamma.toFixed(2)} · x0=${simState.x0.toFixed(2)}`,
          sourceBadge: 'analyze:power-equilibria',
          csvFilename: 'evolutionary-phase-trajectory.csv',
          option: {
            tooltip: { trigger: 'item' },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 72, right: 24, top: 56, bottom: 48 },
            xAxis: {
              type: 'value',
              min: 0,
              max: 1,
              name: 'Cooperator share x',
              nameLocation: 'middle',
              nameGap: 28
            },
            yAxis: {
              type: 'value',
              min: 0,
              max: 1,
              name: 'Institutional niche E',
              nameLocation: 'middle',
              nameGap: 48
            },
            series: [
              {
                name: 'Vector field',
                type: 'custom',
                silent: true,
                z: 1,
                renderItem: (_params, api) => {
                  const p1 = api.coord([api.value(0), api.value(1)])
                  const p2 = api.coord([api.value(2), api.value(3)])
                  return {
                    type: 'line',
                    shape: { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] },
                    style: { stroke: 'rgba(148,163,184,0.34)', lineWidth: 1 }
                  }
                },
                data: fieldVectors.map((v) => [v.x, v.e, v.xEnd, v.eEnd])
              },
              {
                name: 'dE/dt = 0 (E = x)',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: '#22d3ee', type: 'dashed', width: 1.5 },
                data: nullclines.eNullcline.map((pt) => [...pt])
              },
              {
                name: 'dx/dt = 0',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: '#fbbf24', type: 'dotted', width: 1.8 },
                data: nullclines.xNullcline.map((pt) => [...pt])
              },
              {
                name: 'RK4 trajectory',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: phaseMeta.color, width: 2.5 },
                z: 4,
                data: traj.map((p) => [p.x, p.e])
              },
              {
                name: 'Start (x0, E0)',
                type: 'scatter',
                symbolSize: 10,
                itemStyle: { color: '#f4f4f5', borderColor: '#0a0a0a', borderWidth: 1.5 },
                z: 5,
                data: [[simState.x0, simState.e0]]
              },
              {
                name: 'Fixed points',
                type: 'scatter',
                symbol: 'diamond',
                symbolSize: 13,
                z: 6,
                data: fixedPoints
              }
            ]
          },
          csvRows: traj.map((p) => ({ step: p.step, t: p.t, x: p.x, E: p.e }))
        }
      }

      if (simHero === 'trajectory') {
        const last = traj[traj.length - 1]
        return {
          title: `Coupled RK4 Time Series (${simState.steps} steps)`,
          subtitle: `Final x=${(last?.x ?? 0).toFixed(4)} · E=${(last?.e ?? 0).toFixed(4)} · phase=${sol.phase}`,
          sourceBadge: `RK4 dt=${simState.dt}`,
          csvFilename: 'evolutionary-time-series.csv',
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 56, right: 24, top: 54, bottom: 48 },
            xAxis: { type: 'value', name: 'Time t', nameLocation: 'middle', nameGap: 28 },
            yAxis: { type: 'value', min: 0, max: 1, name: 'State [0, 1]' },
            series: [
              {
                name: 'Cooperator share x(t)',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: '#34d399', width: 2.4 },
                data: traj.map((p) => [p.t, p.x])
              },
              {
                name: 'Niche E(t)',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: '#22d3ee', width: 2, type: 'dashed' },
                data: traj.map((p) => [p.t, p.e])
              }
            ]
          },
          csvRows: traj.map((p) => ({ step: p.step, t: p.t, x: p.x, E: p.e }))
        }
      }

      if (simHero === 'sanction') {
        const fStar = data.analysis.sanctionSweep[3]?.breakEvenFineFStar ?? 1.1958
        const fEsc = data.analysis.sanctionSweep[4]?.escapeFineRequired ?? 6.8553
        const dip = data.analysis.sanctionSweep[1]?.netSanction ?? -0.0458
        return {
          title: 'Becker–Stigler–Bowles Net Sanction s_net(F)',
          subtitle: `F=0 voluntary · F=0.50 backfire (${dip.toFixed(4)}) · F*=${fStar.toFixed(4)} · F_esc=${fEsc.toFixed(4)}`,
          sourceBadge: 'analyze:power-equilibria',
          csvFilename: 'evolutionary-sanction-sweep.csv',
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 60, right: 24, top: 54, bottom: 48 },
            xAxis: { type: 'value', min: 0, max: 8, name: 'Statutory fine F', nameLocation: 'middle', nameGap: 28 },
            yAxis: { type: 'value', name: 'Effective s_net(F)' },
            series: [
              {
                name: 's_net(F)',
                type: 'line',
                showSymbol: false,
                lineStyle: { color: '#22d3ee', width: 2.5 },
                data: sanctionCurve.map((r) => [r.params.fine, Number(r.netSanction.toFixed(4))]),
                markLine: {
                  symbol: 'none',
                  lineStyle: { type: 'dashed', color: '#71717a' },
                  data: [
                    { yAxis: 0, name: 's_net = 0' },
                    { xAxis: Number(fStar.toFixed(3)), name: 'F*' },
                    { xAxis: Number(fEsc.toFixed(3)), name: 'F_esc' }
                  ]
                }
              },
              {
                name: 'Key regimes',
                type: 'scatter',
                symbolSize: 11,
                data: [
                  { name: 'F=0 Voluntary', value: [0, 0], itemStyle: { color: '#fb7185' } },
                  {
                    name: `Backfire F=0.50`,
                    value: [0.5, Number(dip.toFixed(4))],
                    itemStyle: { color: '#fb7185' }
                  },
                  {
                    name: `Break-even F*`,
                    value: [Number(fStar.toFixed(3)), 0],
                    itemStyle: { color: '#fbbf24' }
                  },
                  {
                    name: `Escape F_esc`,
                    value: [Number(fEsc.toFixed(3)), 1.35],
                    itemStyle: { color: '#34d399' }
                  }
                ]
              }
            ]
          },
          csvRows: sanctionCurve.map((r) => ({
            fine: r.params.fine,
            gross_expected_fine: Number(r.grossExpectedFine.toFixed(5)),
            crowding_out_penalty: Number(r.crowdingOutPenalty.toFixed(5)),
            net_sanction: Number(r.netSanction.toFixed(5))
          }))
        }
      }

      const perdomo = data.analysis.perdomoWedgeExamples
      return {
        title: 'Perdomo et al. (2020) Performative Wedge',
        subtitle: 'rho_RRM contraction ratio vs theta_PS / theta_PO gap & welfare wedge',
        sourceBadge: 'analyze:power-equilibria',
        csvFilename: 'evolutionary-perdomo-wedges.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
          grid: { left: 56, right: 24, top: 54, bottom: 44 },
          xAxis: {
            type: 'category',
            data: perdomo.map((p) => `rho=${p.rhoRrm.toFixed(2)} ${p.rrmContracts ? '(contr.)' : '(div.)'}`)
          },
          yAxis: { type: 'value', name: 'Parameter / Risk' },
          series: [
            {
              name: 'theta_PS (stable)',
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: perdomo.map((p) => Number((p.thetaPs ?? 0).toFixed(3)))
            },
            {
              name: 'theta_PO (optimal)',
              type: 'bar',
              itemStyle: { color: '#34d399' },
              data: perdomo.map((p) => Number((p.thetaPo ?? 0).toFixed(3)))
            },
            {
              name: 'Welfare wedge (PS−PO)',
              type: 'bar',
              itemStyle: { color: '#fb7185' },
              data: perdomo.map((p) => Number((p.welfareWedge ?? 0).toFixed(3)))
            }
          ]
        },
        csvRows: perdomo.map((p) => ({
          rho_rrm: Number(p.rhoRrm.toFixed(4)),
          contracts: p.rrmContracts,
          theta_ps: p.thetaPs !== null ? Number(p.thetaPs.toFixed(4)) : null,
          theta_po: p.thetaPo !== null ? Number(p.thetaPo.toFixed(4)) : null,
          welfare_wedge: p.welfareWedge !== null ? Number(p.welfareWedge.toFixed(4)) : null
        }))
      }
    }

    if (section === 'circuits') {
      if (circHero === 'matrix') {
        const heatData: [number, number, number][] = []
        for (let ci = 0; ci < CLASS_ORDER.length; ci += 1) {
          for (let ti = 0; ti < TIER_ORDER.length; ti += 1) {
            const count = loops.filter(
              (l) => l.primaryClass === CLASS_ORDER[ci] && l.conservationLevel === TIER_ORDER[ti]
            ).length
            heatData.push([ti, ci, count])
          }
        }
        return {
          title: 'Neuromodulator Class × Conservation Matrix (10 Loops)',
          subtitle: '7/7 classes · 4/4 conservation tiers · 100% myth-refuted (Pass 4bl)',
          sourceBadge: 'v_neuromodulatory_loops',
          csvFilename: 'evolutionary-circuits-matrix.csv',
          option: {
            tooltip: {
              position: 'top',
              formatter: (p: unknown) => {
                const item = p as { readonly value?: readonly [number, number, number] }
                const [ti, ci, c] = item.value ?? [0, 0, 0]
                return `${CLASS_LABELS[CLASS_ORDER[ci] ?? '']} · ${CONSERVATION_LABELS[TIER_ORDER[ti] ?? '']}: <strong>${c}</strong>`
              }
            },
            grid: { left: 132, right: 24, top: 24, bottom: 48 },
            xAxis: { type: 'category', data: TIER_ORDER.map((t) => CONSERVATION_LABELS[t] ?? t) },
            yAxis: { type: 'category', data: CLASS_ORDER.map((c) => CLASS_LABELS[c] ?? c) },
            visualMap: {
              min: 0,
              max: 2,
              show: false,
              inRange: { color: ['#16161b', '#22d3ee', '#34d399'] }
            },
            series: [
              {
                type: 'heatmap',
                data: heatData,
                label: { show: true, formatter: (p: unknown) => String((p as { value: number[] }).value[2] || '') }
              }
            ]
          },
          csvRows: heatData.map(([ti, ci, count]) => ({
            class: CLASS_ORDER[ci] ?? '',
            conservation_tier: TIER_ORDER[ti] ?? '',
            count
          }))
        }
      }

      if (circHero === 'conservation') {
        const tierCounts = TIER_ORDER.map((tier) => ({
          tier,
          label: CONSERVATION_LABELS[tier] ?? tier,
          count: loops.filter((l) => l.conservationLevel === tier).length
        }))
        return {
          title: 'Conservation-Tier Distribution (2 / 5 / 1 / 2)',
          subtitle: 'Pan-bilaterian through primate-expanded conserved drive circuits',
          sourceBadge: 'v_neuromodulatory_loops',
          csvFilename: 'evolutionary-conservation-tiers.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 52, right: 24, top: 32, bottom: 44 },
            xAxis: { type: 'category', data: tierCounts.map((t) => t.label) },
            yAxis: { type: 'value', name: 'Circuits', minInterval: 1 },
            series: [
              {
                type: 'bar',
                data: tierCounts.map((t, i) => ({
                  value: t.count,
                  itemStyle: { color: ['#fb7185', '#22d3ee', '#fbbf24', '#a78bfa'][i] ?? '#22d3ee' }
                })),
                label: { show: true, position: 'top', color: '#f4f4f5' }
              }
            ]
          },
          csvRows: tierCounts.map((t) => ({ tier: t.tier, circuits: t.count }))
        }
      }

      const sortedLoops = loops.slice().sort((a, b) => b.sourceIds.length - a.sourceIds.length)
      return {
        title: `Cited Primary Sources per Circuit (${data.meta.loopSourceEdges} Edges)`,
        subtitle: '60 circuit-source links · 0 unreferenced src-p901-* records',
        sourceBadge: 'v_neuromodulatory_loops',
        csvFilename: 'evolutionary-circuit-sources.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 190, right: 24, top: 24, bottom: 44 },
          xAxis: { type: 'value', name: 'Sources', nameLocation: 'middle', nameGap: 24, minInterval: 1 },
          yAxis: {
            type: 'category',
            data: sortedLoops.map((l) => (l.systemName.length > 26 ? `${l.systemName.slice(0, 24)}…` : l.systemName))
          },
          series: [
            {
              type: 'bar',
              itemStyle: { color: '#22d3ee' },
              data: sortedLoops.map((l) => l.sourceIds.length),
              label: { show: true, position: 'right', color: '#f4f4f5' }
            }
          ]
        },
        csvRows: sortedLoops.map((l) => ({ id: l.id, system_name: l.systemName, sources: l.sourceIds.length }))
      }
    }

    if (section === 'equilibria') {
      if (eqHero === 'factorial') {
        const heatData: [number, number, number][] = []
        for (let si = 0; si < SCALE_ORDER.length; si += 1) {
          for (let pi = 0; pi < POLARITY_ORDER.length; pi += 1) {
            const count = cases.filter(
              (c) => c.domainScale === SCALE_ORDER[si] && c.polarity === POLARITY_ORDER[pi]
            ).length
            heatData.push([pi, si, count])
          }
        }
        return {
          title: 'Full-Factorial Domain Scale × Polarity (18/18 Cells)',
          subtitle: '21 balanced cases (7/7/7) · Click any cell to filter ledger below',
          sourceBadge: 'v_power_equilibria_panel',
          csvFilename: 'evolutionary-factorial-grid.csv',
          option: {
            tooltip: {
              position: 'top',
              formatter: (p: unknown) => {
                const item = p as { readonly value?: readonly [number, number, number] }
                const [pi, si, c] = item.value ?? [0, 0, 0]
                const pKey = POLARITY_ORDER[pi] ?? 'power_ess_lock_in'
                return `${DOMAIN_SCALE_LABELS[SCALE_ORDER[si] ?? '']} · ${POLARITY_META[pKey].shortLabel}: <strong>${c}</strong>`
              }
            },
            grid: { left: 152, right: 24, top: 24, bottom: 48 },
            xAxis: { type: 'category', data: POLARITY_ORDER.map((p) => POLARITY_META[p].shortLabel) },
            yAxis: { type: 'category', data: SCALE_ORDER.map((s) => DOMAIN_SCALE_LABELS[s] ?? s) },
            visualMap: { min: 0, max: 2, show: false, inRange: { color: ['#16161b', '#22d3ee', '#34d399'] } },
            series: [
              {
                type: 'heatmap',
                data: heatData,
                label: { show: true, formatter: (p: unknown) => String((p as { value: number[] }).value[2]) }
              }
            ]
          },
          csvRows: heatData.map(([pi, si, count]) => ({
            domain_scale: SCALE_ORDER[si] ?? '',
            polarity: POLARITY_ORDER[pi] ?? '',
            count
          }))
        }
      }

      if (eqHero === 'lockin') {
        const lockMap = data.analysis.lockInByPolarity
        return {
          title: 'Liebowitz–Margolis Lock-In Degree × Polarity',
          subtitle: '5/6 pure 3rd-deg Power-ESS vs 6/7 counter_lock_in Cooperative',
          sourceBadge: 'v_power_equilibria_panel',
          csvFilename: 'evolutionary-lockin-polarity.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 52, right: 24, top: 54, bottom: 44 },
            xAxis: { type: 'category', data: [...LM_ORDER] },
            yAxis: { type: 'value', name: 'Cases', minInterval: 1 },
            series: POLARITY_ORDER.map((pol) => ({
              name: POLARITY_META[pol].shortLabel,
              type: 'bar',
              stack: 'total',
              itemStyle: { color: POLARITY_META[pol].color },
              data: LM_ORDER.map((lm) => lockMap[lm]?.[pol] ?? 0)
            }))
          },
          csvRows: LM_ORDER.map((lm) => ({
            lm_lock_in_degree: lm,
            power_ess: lockMap[lm]?.power_ess_lock_in ?? 0,
            contested: lockMap[lm]?.contested_mixed_regime ?? 0,
            cooperative: lockMap[lm]?.cooperative_or_commons_equilibrium ?? 0
          }))
        }
      }

      if (eqHero === 'gamma') {
        const gammaMap = data.analysis.gammaByPolarity
        return {
          title: 'Niche Adjustment Timescale (gamma) × Polarity',
          subtitle: '7 contested cases span fast, medium, slow & coupled_slow_fast',
          sourceBadge: 'v_power_equilibria_panel',
          csvFilename: 'evolutionary-gamma-polarity.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 52, right: 24, top: 54, bottom: 44 },
            xAxis: { type: 'category', data: [...GAMMA_ORDER] },
            yAxis: { type: 'value', name: 'Cases', minInterval: 1 },
            series: POLARITY_ORDER.map((pol) => ({
              name: POLARITY_META[pol].shortLabel,
              type: 'bar',
              stack: 'total',
              itemStyle: { color: POLARITY_META[pol].color },
              data: GAMMA_ORDER.map((g) => gammaMap[g]?.[pol] ?? 0)
            }))
          },
          csvRows: GAMMA_ORDER.map((g) => ({
            gamma_timescale_bucket: g,
            power_ess: gammaMap[g]?.power_ess_lock_in ?? 0,
            contested: gammaMap[g]?.contested_mixed_regime ?? 0,
            cooperative: gammaMap[g]?.cooperative_or_commons_equilibrium ?? 0
          }))
        }
      }

      const stat = data.analysis.statutoryFlagByPolarity
      const osc = data.analysis.oscillatoryFlagByPolarity
      return {
        title: 'Statutory/Sanction (0/4/3) vs Oscillatory Flags (1/0/7)',
        subtitle: 'Enforceable sanctions cluster in Cooperative & Contested regimes',
        sourceBadge: 'v_power_equilibria_panel',
        csvFilename: 'evolutionary-flags-by-polarity.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, textStyle: { color: '#a1a1aa' } },
          grid: { left: 52, right: 24, top: 42, bottom: 44 },
          xAxis: { type: 'category', data: POLARITY_ORDER.map((p) => POLARITY_META[p].shortLabel) },
          yAxis: { type: 'value', name: 'Cases', minInterval: 1 },
          series: [
            {
              name: 'Statutory / Sanction',
              type: 'bar',
              itemStyle: { color: '#34d399' },
              data: POLARITY_ORDER.map((p) => stat[p] ?? 0)
            },
            {
              name: 'Oscillatory / Contested',
              type: 'bar',
              itemStyle: { color: '#a78bfa' },
              data: POLARITY_ORDER.map((p) => osc[p] ?? 0)
            }
          ]
        },
        csvRows: POLARITY_ORDER.map((p) => ({
          polarity: p,
          statutory_flag: stat[p] ?? 0,
          oscillatory_flag: osc[p] ?? 0
        }))
      }
    }

    // Accountability & Forecasts section
    if (accHero === 'reversals') {
      const s = data.analysis.ring3bStanceAndAgency
      const rows = [
        {
          label: 'Commercial (69)',
          pct: (s.commercialReversed / Math.max(1, s.commercialTotal)) * 100,
          color: '#fb7185'
        },
        {
          label: 'Nonprofit→For-Profit (10)',
          pct: (s.nonprofitVsForprofitReversed / Math.max(1, s.nonprofitVsForprofitTotal)) * 100,
          color: '#fbbf24'
        },
        {
          label: 'Regulatory Posture (11)',
          pct: (s.regulatoryPostureReversed / Math.max(1, s.regulatoryPostureTotal)) * 100,
          color: '#fbbf24'
        },
        {
          label: 'Safety vs Speed (18)',
          pct: (s.safetyVsSpeedReversed / Math.max(1, s.safetyVsSpeedTotal)) * 100,
          color: '#a78bfa'
        },
        {
          label: 'Academic/Safety (12)',
          pct: (s.academicReversed / Math.max(1, s.academicTotal)) * 100,
          color: '#34d399'
        },
        {
          label: 'Hardware SPOF (11)',
          pct: (s.hardwareSpofReversed / Math.max(1, s.hardwareSpofTotal)) * 100,
          color: '#22d3ee'
        }
      ]
      return {
        title: `Ring 3B Stance Reversals (${s.shiftCount} Shifts / ${s.distinctFiguresCovered} Figures)`,
        subtitle: '24/69 (34.8%) commercial reversals vs 0/12 academic & 0/11 hardware SPOF',
        sourceBadge: 'analyze:stance-shifts',
        csvFilename: 'evolutionary-ring3b-reversals.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 170, right: 32, top: 28, bottom: 44 },
          xAxis: { type: 'value', max: 60, name: 'Reversal %', nameLocation: 'middle', nameGap: 24 },
          yAxis: { type: 'category', data: rows.map((r) => r.label) },
          series: [
            {
              type: 'bar',
              data: rows.map((r) => ({ value: Number(r.pct.toFixed(1)), itemStyle: { color: r.color } })),
              label: { show: true, position: 'right', formatter: '{c}%', color: '#f4f4f5' }
            }
          ]
        },
        csvRows: rows.map((r) => ({ cohort_or_topic: r.label, reversal_pct: Number(r.pct.toFixed(2)) }))
      }
    }

    if (accHero === 'capital') {
      const cap = data.analysis.ring2Capital
      const bars = [
        { label: 'Uncommenced Leases', val: cap.uncommencedLeasesUsdB, color: '#fbbf24' },
        { label: 'Latest-Q Ann. CapEx', val: cap.latestQAnnualizedCapexUsdB, color: '#fb7185' },
        { label: 'TTM CapEx (3.77× D&A)', val: cap.ttmCapexUsdB, color: '#22d3ee' },
        { label: 'Net Off-BS Pool (8 deals)', val: cap.netOffBsPoolUsdB, color: '#a78bfa' },
        { label: 'TTM D&A', val: cap.ttmDaUsdB, color: '#94a3b8' },
        { label: 'Reverse Acquihires (8)', val: data.meta.reverseAcquihireTotalUsdB, color: '#34d399' }
      ]
      return {
        title: 'Ring 2 Hyperscaler Capital & Off-BS Anchors ($B)',
        subtitle: '2 undisclosed $0 Amazon acquihires inside 8/8 unreported deals',
        sourceBadge: 'analyze:macro-debt',
        csvFilename: 'evolutionary-ring2-capital.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 175, right: 36, top: 28, bottom: 44 },
          xAxis: { type: 'value', name: 'USD Billions', nameLocation: 'middle', nameGap: 24 },
          yAxis: { type: 'category', data: bars.map((b) => b.label) },
          series: [
            {
              type: 'bar',
              data: bars.map((b) => ({ value: Number(b.val.toFixed(1)), itemStyle: { color: b.color } })),
              label: {
                show: true,
                position: 'right',
                formatter: (p: unknown) => `$${String((p as { readonly value?: number }).value ?? 0)}B`,
                color: '#f4f4f5'
              }
            }
          ]
        },
        csvRows: bars.map((b) => ({ metric: b.label, usd_b: Number(b.val.toFixed(3)) }))
      }
    }

    if (accHero === 'forecasts') {
      const buckets = data.forecastSummary.byHorizonBucket
      return {
        title: '28 Ring 3D Coordination Forecasts by Horizon',
        subtitle: '18 preregistered (brier_score = null) · 10 external · 5 resolved',
        sourceBadge: 'v_power_equilibria_forecast_scorecard',
        csvFilename: 'evolutionary-forecast-horizons.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, textStyle: { color: '#a1a1aa' } },
          grid: { left: 52, right: 24, top: 42, bottom: 44 },
          xAxis: { type: 'category', data: buckets.map((b) => HORIZON_LABELS[b.horizonBucket] ?? b.horizonBucket) },
          yAxis: { type: 'value', name: 'Forecasts', minInterval: 1 },
          series: [
            {
              name: 'Preregistered',
              type: 'bar',
              stack: 'fc',
              itemStyle: { color: '#22d3ee' },
              data: buckets.map((b) => b.preregisteredCount)
            },
            {
              name: 'External Baseline',
              type: 'bar',
              stack: 'fc',
              itemStyle: { color: '#fbbf24' },
              data: buckets.map((b) => b.externalBaselineCount)
            }
          ]
        },
        csvRows: buckets.map((b) => ({
          horizon_bucket: b.horizonBucket,
          preregistered: b.preregisteredCount,
          external: b.externalBaselineCount,
          resolved: b.resolvedCount
        }))
      }
    }

    const divs = data.forecastSummary.pairedPowerDivergence
    return {
      title: 'Paired Forward Divergences vs External Baselines (5)',
      subtitle: 'Delta = ai_research preregistered − external baseline (pp)',
      sourceBadge: 'score-forecasts',
      csvFilename: 'evolutionary-divergences.csv',
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 4, textStyle: { color: '#a1a1aa' } },
        grid: { left: 195, right: 32, top: 42, bottom: 44 },
        xAxis: { type: 'value', min: 0, max: 1, name: 'Probability [0, 1]' },
        yAxis: {
          type: 'category',
          data: divs.map((d) => d.questionClusterId.replace(/^pwr-/, '').slice(0, 26))
        },
        series: [
          {
            name: 'Preregistered',
            type: 'scatter',
            symbolSize: 12,
            itemStyle: { color: '#22d3ee' },
            data: divs.map((d, i) => [d.preregisteredProb, i])
          },
          {
            name: 'External Baseline',
            type: 'scatter',
            symbolSize: 12,
            itemStyle: { color: '#fbbf24' },
            data: divs.map((d, i) => [d.baselineProb, i])
          }
        ]
      },
      csvRows: divs.map((d) => ({
        cluster_id: d.questionClusterId,
        prereg_prob: d.preregisteredProb,
        external_prob: d.baselineProb,
        delta: d.deltaPreregMinusBaseline
      }))
    }
  }, [
    section,
    simHero,
    circHero,
    eqHero,
    accHero,
    sol,
    traj,
    fieldVectors,
    nullclines,
    sanctionCurve,
    effectiveParams,
    simState,
    loops,
    cases,
    data
  ])

  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70">
          {SECTION_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={section === t.id}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === t.id ? 'tab-active text-primary' : 'text-base-content/65'}`}
              onClick={() => handleSectionSelect(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'simulator' && (
            <select
              aria-label="Select simulator chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={simHero}
              onChange={(e) => {
                const next = e.target.value as SimHeroMode
                setSimHero(next)
                writeUrlParam('simHero', next, 'phase')
              }}
            >
              {SIM_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {SIM_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'circuits' && (
            <select
              aria-label="Select circuits chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={circHero}
              onChange={(e) => {
                const next = e.target.value as CircHeroMode
                setCircHero(next)
                writeUrlParam('circHero', next, 'matrix')
              }}
            >
              {CIRC_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {CIRC_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'equilibria' && (
            <select
              aria-label="Select equilibria chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={eqHero}
              onChange={(e) => {
                const next = e.target.value as EqHeroMode
                setEqHero(next)
                writeUrlParam('eqHero', next, 'factorial')
              }}
            >
              {EQ_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {EQ_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'accountability' && (
            <select
              aria-label="Select accountability chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={accHero}
              onChange={(e) => {
                const next = e.target.value as AccHeroMode
                setAccHero(next)
                writeUrlParam('accHero', next, 'reversals')
              }}
            >
              {ACC_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {ACC_LABELS[m]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={chartSpec.option}
        heightPx={420}
        title={chartSpec.title}
        subtitle={chartSpec.subtitle}
        sourceBadge={chartSpec.sourceBadge}
        csvRows={chartSpec.csvRows}
        csvFilename={chartSpec.csvFilename}
        ariaLabel={chartSpec.title}
        onChartClick={handleChartClick}
      />
    </section>
  )
}
