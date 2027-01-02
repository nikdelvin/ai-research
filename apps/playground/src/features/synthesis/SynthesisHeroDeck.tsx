import { HudChart } from '@components/HudChart'
import type { SynthesisPayload } from '@data/builders/synthesis'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  CANONICAL_REGIME_IDS,
  CANONICAL_SYNTHESIS_RINGS,
  computeBayesianSensitivitySweep,
  computeInteractiveBayesianTrack,
  computeLomoRanges,
  computeLoroRanges,
  getPriorVector,
  REGIME_CODE,
  REGIME_SHORT_LABELS,
  RING_COLORS
} from './synthesis-engine'
import {
  BAYES_HERO_MODES,
  type BayesHeroMode,
  dispatchSynthesisRingSelect,
  dispatchSynthesisSectionChange,
  FIND_HERO_MODES,
  type FindHeroMode,
  LOOP_HERO_MODES,
  type LoopHeroMode,
  type MechanismOverrideMode,
  RING_HERO_MODES,
  type RingHeroMode,
  readNumParam,
  readUrlParam,
  SYNTHESIS_BAYES_EVENT,
  SYNTHESIS_PRIOR_TRACKS,
  SYNTHESIS_SECTION_EVENT,
  SYNTHESIS_SECTIONS,
  type SynthesisBayesEventDetail,
  type SynthesisPriorTrack,
  type SynthesisSection,
  writeUrlParam
} from './url-state'

interface SynthesisHeroDeckProps {
  readonly data: SynthesisPayload
}

const SECTION_TABS: readonly { readonly id: SynthesisSection; readonly label: string }[] = [
  { id: 'loops', label: 'Loops (10)' },
  { id: 'bayesian', label: 'Bayesian (A–E)' },
  { id: 'findings', label: 'Findings (119)' },
  { id: 'rings', label: 'Rings (11)' }
]

const LOOP_LABELS: Readonly<Record<LoopHeroMode, string>> = {
  graph: 'Ring Coupling Graph',
  matrix: '11×11 Adjacency',
  polarity: 'Polarity × Status',
  sankey: 'Ring → Blocker → Regime'
}

const BAYES_LABELS: Readonly<Record<BayesHeroMode, string>> = {
  posteriors: 'Prior vs Posterior',
  sensitivity: 'SafeBayes τ Curve',
  bf: 'Bayes Factor vs A',
  jackknife: 'LOMO / LORO Ranges'
}

const FIND_LABELS: Readonly<Record<FindHeroMode, string>> = {
  phase: 'Phase Split (P2–P11)',
  kind_tier: 'Kind × Tier Matrix',
  regime_diag: 'Unsigned vs Signed',
  coverage: 'Link Coverage'
}

const RING_LABELS: Readonly<Record<RingHeroMode, string>> = {
  roles: 'Drivers vs Sinks',
  blockers: '13-Blocker Hub',
  forecasts: '12-Domain Forecasts',
  provenance: 'Ring X Provenance'
}

const REGIME_COLORS = ['#fb7185', '#22d3ee', '#34d399', '#fbbf24', '#a78bfa'] as const

export const SynthesisHeroDeck = ({ data }: SynthesisHeroDeckProps) => {
  const [section, setSection] = useState<SynthesisSection>('loops')
  const [loopHero, setLoopHero] = useState<LoopHeroMode>('graph')
  const [bayesHero, setBayesHero] = useState<BayesHeroMode>('posteriors')
  const [findHero, setFindHero] = useState<FindHeroMode>('phase')
  const [ringHero, setRingHero] = useState<RingHeroMode>('roles')
  const [priorTrack, setPriorTrack] = useState<SynthesisPriorTrack>('uniform_all_10')
  const [tau, setTau] = useState(data.meta.defaultTau)
  const [modeOverrides, setModeOverrides] = useState<Readonly<Record<string, MechanismOverrideMode>>>({})

  useEffect(() => {
    const syncFromUrl = (): void => {
      const p = new URLSearchParams(window.location.search)
      setSection(readUrlParam(p, 'section', SYNTHESIS_SECTIONS, 'loops'))
      setLoopHero(readUrlParam(p, 'loopHero', LOOP_HERO_MODES, 'graph'))
      setBayesHero(readUrlParam(p, 'bayesHero', BAYES_HERO_MODES, 'posteriors'))
      setFindHero(readUrlParam(p, 'findHero', FIND_HERO_MODES, 'phase'))
      setRingHero(readUrlParam(p, 'ringHero', RING_HERO_MODES, 'roles'))
      setPriorTrack(readUrlParam(p, 'prior', SYNTHESIS_PRIOR_TRACKS, 'uniform_all_10'))
      setTau(readNumParam(p, 'tau', data.meta.defaultTau, 0.1, 1.5))
    }

    const onSection = (e: Event): void => {
      const d = (e as CustomEvent<SynthesisSection>).detail
      if (d && (SYNTHESIS_SECTIONS as readonly string[]).includes(d)) setSection(d)
    }
    const onBayes = (e: Event): void => {
      const d = (e as CustomEvent<SynthesisBayesEventDetail>).detail
      if (!d) return
      if (d.prior !== undefined) setPriorTrack(d.prior)
      if (d.tau !== undefined) setTau(d.tau)
      if (d.modes !== undefined) setModeOverrides(d.modes)
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(SYNTHESIS_SECTION_EVENT, onSection)
    window.addEventListener(SYNTHESIS_BAYES_EVENT, onBayes)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(SYNTHESIS_SECTION_EVENT, onSection)
      window.removeEventListener(SYNTHESIS_BAYES_EVENT, onBayes)
    }
  }, [data.meta.defaultTau])

  const priorVec = useMemo(() => getPriorVector(data, priorTrack), [data, priorTrack])
  const liveTrack = useMemo(
    () => computeInteractiveBayesianTrack(data.mechanisms, priorVec, priorTrack, tau, modeOverrides),
    [data.mechanisms, priorVec, priorTrack, tau, modeOverrides]
  )
  const sweep = useMemo(
    () => computeBayesianSensitivitySweep(data.mechanisms, priorVec, priorTrack, modeOverrides),
    [data.mechanisms, priorVec, priorTrack, modeOverrides]
  )
  const lomo = useMemo(
    () => computeLomoRanges(data.mechanisms, priorVec, priorTrack, tau, modeOverrides),
    [data.mechanisms, priorVec, priorTrack, tau, modeOverrides]
  )
  const loro = useMemo(
    () => computeLoroRanges(data.mechanisms, priorVec, priorTrack, tau, modeOverrides),
    [data.mechanisms, priorVec, priorTrack, tau, modeOverrides]
  )

  const chartSpec = useMemo((): {
    readonly option: EChartsOption
    readonly title: string
    readonly subtitle: string
    readonly sourceBadge: string
    readonly csvRows: Record<string, CsvPrimitive>[]
    readonly onClick?: (params: ECElementEvent) => void
  } => {
    if (section === 'loops') {
      const g = data.analysis.ringGraph
      if (loopHero === 'graph') {
        const coreSet = new Set(g.feedbackCore)
        const n = g.nodes.length
        const nodes = g.nodes.map((node, i) => {
          const angle = (2 * Math.PI * i) / n - Math.PI / 2
          const radius = node.inFeedbackCore ? 125 : 225
          return {
            name: node.ring,
            x: Math.round(420 + Math.cos(angle) * radius * 1.45),
            y: Math.round(210 + Math.sin(angle) * radius * 0.95),
            symbolSize: 28 + Math.min(26, (node.inDegree + node.outDegree) * 2.4),
            value: node.inDegree + node.outDegree,
            itemStyle: {
              color: node.inFeedbackCore ? '#0ea5e9' : (RING_COLORS[node.ring] ?? '#64748b'),
              borderColor: node.inFeedbackCore ? '#f8fafc' : '#18181b',
              borderWidth: node.inFeedbackCore ? 2.5 : 1.2
            },
            label: {
              show: true,
              color: '#f4f4f5',
              fontSize: 11,
              fontWeight: node.inFeedbackCore ? 700 : 500,
              backgroundColor: 'rgba(10,10,10,0.85)',
              padding: [2, 5],
              borderRadius: 0
            }
          }
        })
        const links = g.edges.map((e) => {
          const isCore = coreSet.has(e.source) && coreSet.has(e.target)
          return {
            source: e.source,
            target: e.target,
            value: e.count,
            lineStyle: {
              color: isCore ? '#22d3ee' : 'rgba(148,163,184,0.45)',
              width: isCore ? 2.4 + e.count * 0.4 : 1.1 + e.count * 0.3,
              curveness: 0.16
            }
          }
        })
        return {
          title: 'Directed 11-Ring Causal Coupling Graph',
          subtitle: '36 mechanism edges (29 pairs); cyan halo marks 4-ring SCC core.',
          sourceBadge: 'cross_ring_mechanisms',
          csvRows: g.edges.map((e) => ({
            source: e.source,
            target: e.target,
            mechanisms: e.count,
            ids: e.mechanismIds.join(';')
          })),
          onClick: (params) => {
            if (params.dataType === 'node' && typeof params.name === 'string') {
              writeUrlParam('ring', params.name, 'all')
              dispatchSynthesisRingSelect(params.name)
            }
          },
          option: {
            tooltip: {
              trigger: 'item',
              formatter: (p: unknown) => {
                const item = p as {
                  dataType?: string
                  name?: string
                  data?: { source?: string; target?: string; value?: number }
                }
                if (item.dataType === 'edge' && item.data) {
                  return `${item.data.source} → ${item.data.target}: ${item.data.value ?? 0} mechanism(s)`
                }
                const node = g.nodes.find((x) => x.ring === item.name)
                return node
                  ? `Ring ${node.ring} (${node.role})<br/>out=${node.outDegree}, in=${node.inDegree}${node.inFeedbackCore ? ' · 4-ring SCC core' : ''}`
                  : (item.name ?? '')
              }
            },
            series: [
              {
                type: 'graph',
                layout: 'none',
                roam: 'move',
                left: 'center',
                top: 'middle',
                zoom: 1.08,
                edgeSymbol: ['none', 'arrow'],
                edgeSymbolSize: [0, 8],
                emphasis: { focus: 'adjacency' },
                data: nodes,
                links
              }
            ]
          }
        }
      }

      if (loopHero === 'matrix') {
        const rings = [...CANONICAL_SYNTHESIS_RINGS]
        const cellCounts = new Map<string, number>()
        for (const e of g.edges) {
          cellCounts.set(`${e.source}=>${e.target}`, e.count)
        }
        const matrixData: [number, number, number][] = []
        const csvRows: Record<string, CsvPrimitive>[] = []
        rings.forEach((src, yIdx) => {
          rings.forEach((tgt, xIdx) => {
            const c = cellCounts.get(`${src}=>${tgt}`) ?? 0
            matrixData.push([xIdx, yIdx, c])
            if (c > 0) csvRows.push({ source: src, target: tgt, count: c })
          })
        })
        return {
          title: '11×11 Directed Ring Adjacency Matrix',
          subtitle: 'Row = source ring, column = target ring; click cell to filter.',
          sourceBadge: 'ring_graph',
          csvRows,
          option: {
            tooltip: {
              position: 'top',
              formatter: (p: unknown) => {
                const item = p as { value?: [number, number, number] }
                const v = item.value ?? [0, 0, 0]
                return `${rings[v[1]] ?? '?'} → ${rings[v[0]] ?? '?'}: ${v[2]} loop(s)`
              }
            },
            grid: { left: 68, right: 24, top: 24, bottom: 56 },
            xAxis: {
              type: 'category',
              data: rings,
              axisLabel: { fontSize: 10 },
              name: 'Target Ring',
              nameLocation: 'middle',
              nameGap: 32
            },
            yAxis: {
              type: 'category',
              data: rings,
              axisLabel: { fontSize: 10 },
              name: 'Source Ring',
              nameLocation: 'middle',
              nameGap: 48
            },
            visualMap: {
              min: 0,
              max: 3,
              show: false,
              inRange: { color: ['#18181b', '#0284c7', '#22d3ee', '#34d399'] }
            },
            series: [
              {
                type: 'heatmap',
                data: matrixData,
                label: {
                  show: true,
                  formatter: (p: unknown) => {
                    const item = p as { value?: [number, number, number] }
                    return (item.value?.[2] ?? 0) > 0 ? String(item.value?.[2]) : ''
                  },
                  color: '#0a0a0a',
                  fontSize: 10,
                  fontWeight: 700
                },
                itemStyle: { borderColor: '#27272a', borderWidth: 1 }
              }
            ]
          }
        }
      }

      if (loopHero === 'polarity') {
        const polarities = ['balancing', 'reinforcing', 'threshold_phase_shift']
        const observed = polarities.map(
          (pol) => data.mechanisms.filter((m) => m.polarity === pol && m.status === 'empirically_observed').length
        )
        const partial = polarities.map(
          (pol) => data.mechanisms.filter((m) => m.polarity === pol && m.status === 'partially_observed').length
        )
        return {
          title: 'Mechanism Polarity × Empirical Status',
          subtitle: '8 empirically observed and 2 partially observed loops; 0 ungrounded.',
          sourceBadge: 'cross_ring_mechanisms',
          csvRows: polarities.map((pol, i) => ({
            polarity: pol,
            empirically_observed: observed[i] ?? 0,
            partially_observed: partial[i] ?? 0
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
            grid: { left: 58, right: 20, top: 38, bottom: 52 },
            xAxis: { type: 'category', data: ['Balancing', 'Reinforcing', 'Threshold Shift'] },
            yAxis: { type: 'value', minInterval: 1, name: 'Mechanisms' },
            series: [
              {
                name: 'Empirically observed',
                type: 'bar',
                stack: 's',
                data: observed,
                itemStyle: { color: '#22d3ee' }
              },
              { name: 'Partially observed', type: 'bar', stack: 's', data: partial, itemStyle: { color: '#fbbf24' } }
            ]
          }
        }
      }

      // Strictly acyclic 3-layer Sankey: Ring -> Blocker -> Regime (prefixed names prevent cycles)
      const blockerMap = new Map(data.blockers.map((b) => [b.id, b]))
      const nodeNames = new Set<string>()
      const linkMap = new Map<string, number>()
      const addLink = (s: string, t: string): void => {
        nodeNames.add(s)
        nodeNames.add(t)
        const key = `${s}\t${t}`
        linkMap.set(key, (linkMap.get(key) ?? 0) + 1)
      }
      for (const m of data.mechanisms) {
        for (const r of m.sourceRings) {
          for (const bId of m.blockerIds.slice(0, 2)) {
            const b = blockerMap.get(bId)
            const bLabel = `Blk:${b ? b.id.replace('blk/', '').slice(0, 14) : bId}`
            addLink(`Ring:${r}`, bLabel)
            for (const reg of m.favorsRegimeIds) {
              addLink(bLabel, `Regime:${REGIME_CODE[reg] ?? reg}`)
            }
          }
        }
      }
      const sankeyNodes = [...nodeNames].map((name) => ({
        name,
        itemStyle: {
          color: name.startsWith('Ring:')
            ? (RING_COLORS[name.slice(5)] ?? '#22d3ee')
            : name.startsWith('Blk:')
              ? '#fbbf24'
              : '#34d399'
        }
      }))
      const sankeyLinks = [...linkMap.entries()].map(([k, value]) => {
        const [source = '', target = ''] = k.split('\t')
        return { source, target, value }
      })
      return {
        title: 'Acyclic Flow: Source Ring → Blocker → Favored Regime',
        subtitle: 'Layered projection across 10 mechanisms; omits opposite-sign arcs.',
        sourceBadge: 'mechanisms + blockers',
        csvRows: sankeyLinks.map((l) => ({ source: l.source, target: l.target, weight: l.value })),
        option: {
          tooltip: { trigger: 'item' },
          series: [
            {
              type: 'sankey',
              left: 8,
              right: 92,
              top: 12,
              bottom: 12,
              nodeWidth: 12,
              nodeGap: 8,
              label: { color: '#e4e4e7', fontSize: 10 },
              lineStyle: { color: 'source', opacity: 0.35, curveness: 0.5 },
              data: sankeyNodes,
              links: sankeyLinks
            }
          ]
        }
      }
    }

    if (section === 'bayesian') {
      const labels = CANONICAL_REGIME_IDS.map((r) => REGIME_SHORT_LABELS[r] ?? r)
      if (bayesHero === 'posteriors') {
        return {
          title: `Prior vs Posterior · ${priorTrack} (τ=${tau.toFixed(2)})`,
          subtitle: `H=${liveTrack.entropyBits.toFixed(3)}b · KL=${liveTrack.klDivergenceBits.toFixed(3)}b · signed loops only.`,
          sourceBadge: 'bun run synthesis',
          csvRows: CANONICAL_REGIME_IDS.map((r, i) => ({
            regime: r,
            prior_pct: Number(((liveTrack.prior[i] ?? 0) * 100).toFixed(2)),
            posterior_pct: Number(((liveTrack.posterior[i] ?? 0) * 100).toFixed(2)),
            bf_vs_a: liveTrack.bayesFactorsVsA[i] ?? 1
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
            grid: { left: 52, right: 20, top: 24, bottom: 52 },
            xAxis: { type: 'category', data: labels },
            yAxis: { type: 'value', max: 50, axisLabel: { formatter: '{value}%' } },
            series: [
              {
                name: 'Prior (%)',
                type: 'bar',
                data: liveTrack.prior.map((p) => Number((p * 100).toFixed(2))),
                itemStyle: { color: 'rgba(148,163,184,0.45)' }
              },
              {
                name: 'Posterior (%)',
                type: 'bar',
                data: liveTrack.posterior.map((p, i) => ({
                  value: Number((p * 100).toFixed(2)),
                  itemStyle: { color: REGIME_COLORS[i] ?? '#22d3ee' }
                }))
              }
            ]
          }
        }
      }

      if (bayesHero === 'sensitivity') {
        return {
          title: `SafeBayes Tempering Sweep · ${priorTrack}`,
          subtitle: 'τ ∈ [0.10, 1.50] controls correlation discounting across mechanisms.',
          sourceBadge: 'SafeBayes τ',
          csvRows: sweep.map((s) => ({
            tau: s.tau,
            A_pct: Number(((s.posterior[0] ?? 0) * 100).toFixed(2)),
            B_pct: Number(((s.posterior[1] ?? 0) * 100).toFixed(2)),
            C_pct: Number(((s.posterior[2] ?? 0) * 100).toFixed(2)),
            D_pct: Number(((s.posterior[3] ?? 0) * 100).toFixed(2)),
            E_pct: Number(((s.posterior[4] ?? 0) * 100).toFixed(2))
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 10 } },
            grid: { left: 58, right: 20, top: 38, bottom: 54 },
            xAxis: {
              type: 'category',
              data: sweep.map((s) => s.tau.toFixed(2)),
              name: 'τ',
              nameLocation: 'middle',
              nameGap: 24
            },
            yAxis: { type: 'value', max: 45, axisLabel: { formatter: '{value}%' } },
            series: CANONICAL_REGIME_IDS.map((r, i) => ({
              name: REGIME_SHORT_LABELS[r] ?? r,
              type: 'line',
              smooth: true,
              data: sweep.map((s) => Number(((s.posterior[i] ?? 0) * 100).toFixed(2))),
              lineStyle: { color: REGIME_COLORS[i], width: i === 0 ? 2.6 : 1.9 },
              itemStyle: { color: REGIME_COLORS[i] }
            }))
          }
        }
      }

      if (bayesHero === 'bf') {
        const bfVals = liveTrack.bayesFactorsVsA.map((v) => Number(v.toFixed(3)))
        return {
          title: `Log-Scale Bayes Factor vs Regime A (τ=${tau.toFixed(2)})`,
          subtitle: 'BF > 1 indicates signed loop support relative to Fast-RSI.',
          sourceBadge: 'signed BF/A',
          csvRows: CANONICAL_REGIME_IDS.map((r, i) => ({
            regime: r,
            bf_vs_a: bfVals[i] ?? 1,
            odds_vs_a: liveTrack.oddsVsA[i] ?? 1
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 112, right: 28, top: 24, bottom: 38 },
            xAxis: { type: 'log', name: 'BF / A (log)', nameLocation: 'middle', nameGap: 24 },
            yAxis: { type: 'category', data: labels },
            series: [
              {
                name: 'BF vs A',
                type: 'bar',
                data: bfVals.map((v, i) => ({
                  value: v,
                  itemStyle: { color: REGIME_COLORS[i] ?? '#22d3ee' }
                })),
                label: {
                  show: true,
                  position: 'right',
                  formatter: (p: unknown) => `${Number((p as { value?: number }).value ?? 1).toFixed(2)}×`,
                  color: '#e4e4e7',
                  fontSize: 11
                }
              }
            ]
          }
        }
      }

      return {
        title: `LOMO & LORO Jackknife Bounds (τ=${tau.toFixed(2)})`,
        subtitle: 'Min–max posterior shift dropping one mechanism (LOMO) or ring (LORO).',
        sourceBadge: 'jackknife',
        csvRows: CANONICAL_REGIME_IDS.map((r, i) => ({
          regime: r,
          base_pct: Number(((liveTrack.posterior[i] ?? 0) * 100).toFixed(2)),
          lomo_min_pct: Number(((lomo[i]?.minPosterior ?? 0) * 100).toFixed(2)),
          lomo_max_pct: Number(((lomo[i]?.maxPosterior ?? 0) * 100).toFixed(2)),
          loro_min_pct: Number(((loro[i]?.minPosterior ?? 0) * 100).toFixed(2)),
          loro_max_pct: Number(((loro[i]?.maxPosterior ?? 0) * 100).toFixed(2))
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
          grid: { left: 52, right: 20, top: 24, bottom: 52 },
          xAxis: { type: 'category', data: labels },
          yAxis: { type: 'value', max: 45, axisLabel: { formatter: '{value}%' } },
          series: [
            {
              name: 'Base (%)',
              type: 'bar',
              data: liveTrack.posterior.map((p) => Number((p * 100).toFixed(2))),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'LOMO Min',
              type: 'scatter',
              data: lomo.map((x) => Number((x.minPosterior * 100).toFixed(2))),
              itemStyle: { color: '#fbbf24' },
              symbolSize: 9
            },
            {
              name: 'LOMO Max',
              type: 'scatter',
              data: lomo.map((x) => Number((x.maxPosterior * 100).toFixed(2))),
              itemStyle: { color: '#34d399' },
              symbolSize: 9
            },
            {
              name: 'LORO Max',
              type: 'scatter',
              data: loro.map((x) => Number((x.maxPosterior * 100).toFixed(2))),
              itemStyle: { color: '#fb7185' },
              symbol: 'diamond',
              symbolSize: 11
            }
          ]
        }
      }
    }

    if (section === 'findings') {
      if (findHero === 'phase') {
        const phases = ['P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11']
        const counts = phases.map((ph) => data.analysis.findingsByPhase[ph] ?? 0)
        return {
          title: '119 Master Findings by Phase (67 ≤P4.32 vs 52 Post)',
          subtitle: 'Cyan = in-period P4.32 baseline; emerald = post-P4.32 discoveries.',
          sourceBadge: 'v_synthesis_findings',
          csvRows: phases.map((ph, i) => ({
            phase: ph,
            cohort: i <= 2 ? 'in_period_<=P4.32' : 'post_P4.32',
            findings: counts[i] ?? 0
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 48, right: 20, top: 24, bottom: 38 },
            xAxis: { type: 'category', data: phases },
            yAxis: { type: 'value', minInterval: 5, name: 'Findings' },
            series: [
              {
                name: 'Findings',
                type: 'bar',
                data: counts.map((v, i) => ({
                  value: v,
                  itemStyle: { color: i <= 2 ? '#22d3ee' : '#34d399' }
                })),
                label: { show: true, position: 'top', color: '#e4e4e7', fontSize: 10 }
              }
            ]
          }
        }
      }

      if (findHero === 'kind_tier') {
        const kinds = [...data.dicts.kinds]
        const tiers = [...data.dicts.tiers]
        const matrixData: [number, number, number][] = []
        const csvRows: Record<string, CsvPrimitive>[] = []
        kinds.forEach((k, yIdx) => {
          tiers.forEach((t, xIdx) => {
            const c = data.findings.filter((f) => data.dicts.kinds[f[3]] === k && data.dicts.tiers[f[7]] === t).length
            matrixData.push([xIdx, yIdx, c])
            if (c > 0) csvRows.push({ kind: k, tier: t, count: c })
          })
        })
        return {
          title: 'Finding Kind × Evidence Tier (E1–E5) Matrix',
          subtitle: '54 E1 disclosed, 43 E4 derived, 12 E5 structural across 5 kinds.',
          sourceBadge: 'v_synthesis_findings',
          csvRows,
          option: {
            tooltip: {
              position: 'top',
              formatter: (p: unknown) => {
                const v = (p as { value?: [number, number, number] }).value ?? [0, 0, 0]
                return `${kinds[v[1]] ?? '?'} · ${tiers[v[0]] ?? '?'}: ${v[2]}`
              }
            },
            grid: { left: 165, right: 24, top: 20, bottom: 40 },
            xAxis: { type: 'category', data: tiers },
            yAxis: { type: 'category', data: kinds.map((k) => k.replace(/_/g, ' ')), axisLabel: { fontSize: 10 } },
            visualMap: {
              min: 0,
              max: 35,
              show: false,
              inRange: { color: ['#18181b', '#0369a1', '#22d3ee', '#34d399'] }
            },
            series: [
              {
                type: 'heatmap',
                data: matrixData,
                label: {
                  show: true,
                  formatter: (p: unknown) => {
                    const c = (p as { value?: [number, number, number] }).value?.[2] ?? 0
                    return c > 0 ? String(c) : ''
                  },
                  color: '#f4f4f5',
                  fontSize: 11
                },
                itemStyle: { borderColor: '#27272a', borderWidth: 1 }
              }
            ]
          }
        }
      }

      if (findHero === 'regime_diag') {
        const rows = data.analysis.signedVsUnsignedRegimes
        return {
          title: 'Unsigned Finding Links vs Signed Mechanism Polarity',
          subtitle: 'Regime A has 9 unsigned links (incl. falsifiers) vs 0/8 signed loops.',
          sourceBadge: 'polarity audit',
          csvRows: rows.map((r) => ({
            regime: r.regimeId,
            signed_favors: r.favorsCount,
            signed_opposes: r.opposesCount,
            unsigned_findings: r.unsignedFindingCount
          })),
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
            grid: { left: 58, right: 20, top: 38, bottom: 52 },
            xAxis: { type: 'category', data: rows.map((r) => REGIME_SHORT_LABELS[r.regimeId] ?? r.regimeId) },
            yAxis: { type: 'value', minInterval: 1 },
            series: [
              {
                name: 'Signed favors',
                type: 'bar',
                data: rows.map((r) => r.favorsCount),
                itemStyle: { color: '#34d399' }
              },
              {
                name: 'Signed opposes',
                type: 'bar',
                data: rows.map((r) => r.opposesCount),
                itemStyle: { color: '#fb7185' }
              },
              {
                name: 'Unsigned finding links',
                type: 'bar',
                data: rows.map((r) => r.unsignedFindingCount),
                itemStyle: { color: '#fbbf24' }
              }
            ]
          }
        }
      }

      const lg = data.analysis.linkGaps
      const tot = data.meta.totals.findingCount
      const covRows = [
        {
          label: 'Linked Mechanisms',
          linked: tot - lg.findingsWithoutMechanisms.length,
          gap: lg.findingsWithoutMechanisms.length
        },
        {
          label: 'Linked Blockers',
          linked: tot - lg.findingsWithoutBlockers.length,
          gap: lg.findingsWithoutBlockers.length
        },
        {
          label: 'Linked Regimes',
          linked: tot - lg.findingsWithoutRegimes.length,
          gap: lg.findingsWithoutRegimes.length
        },
        {
          label: 'Tagged paper_12',
          linked: tot - lg.findingsMissingPaper12.length,
          gap: lg.findingsMissingPaper12.length
        }
      ]
      return {
        title: 'Audited Cross-Ring Link Coverage (n=119)',
        subtitle: 'Honest gaps: 7 P2 unlinked-mech, 3 P10 blk/reg, 5 P7 paper_12.',
        sourceBadge: 'link_gap audit',
        csvRows: covRows,
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
          grid: { left: 132, right: 24, top: 20, bottom: 50 },
          xAxis: { type: 'value', max: 119 },
          yAxis: { type: 'category', data: covRows.map((r) => r.label) },
          series: [
            {
              name: 'Linked',
              type: 'bar',
              stack: 'c',
              data: covRows.map((r) => r.linked),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'Audited gap',
              type: 'bar',
              stack: 'c',
              data: covRows.map((r) => r.gap),
              itemStyle: { color: '#fb7185' }
            }
          ]
        }
      }
    }

    // section === 'rings'
    if (ringHero === 'roles') {
      const nodes = data.analysis.ringGraph.nodes
      return {
        title: 'Ring Structural Roles: Out-Degree vs In-Degree',
        subtitle: 'Drivers (1A, 3B, 3D) vs downstream confluence sinks (2, 4, 2D).',
        sourceBadge: 'ring_graph',
        csvRows: nodes.map((n) => ({
          ring: n.ring,
          role: n.role,
          in_degree: n.inDegree,
          out_degree: n.outDegree,
          in_feedback_core: n.inFeedbackCore ? 'yes' : 'no'
        })),
        option: {
          tooltip: {
            trigger: 'item',
            formatter: (p: unknown) => {
              const name = (p as { data?: { name?: string } }).data?.name ?? ''
              const node = nodes.find((n) => n.ring === name)
              return node ? `Ring ${node.ring} (${node.role})<br/>out=${node.outDegree}, in=${node.inDegree}` : name
            }
          },
          grid: { left: 62, right: 28, top: 38, bottom: 48 },
          xAxis: { type: 'value', name: 'In-Degree (absorbed)', nameLocation: 'middle', nameGap: 28, minInterval: 1 },
          yAxis: { type: 'value', name: 'Out-Degree (drives)', minInterval: 1 },
          series: [
            {
              type: 'scatter',
              data: nodes.map((n) => ({
                name: n.ring,
                value: [n.inDegree, n.outDegree],
                symbolSize: n.inFeedbackCore ? 28 : 20,
                itemStyle: {
                  color: RING_COLORS[n.ring] ?? '#94a3b8',
                  borderColor: n.inFeedbackCore ? '#f8fafc' : '#18181b',
                  borderWidth: n.inFeedbackCore ? 2.4 : 1
                }
              })),
              label: { show: true, position: 'top', formatter: '{b}', color: '#f4f4f5', fontSize: 11 }
            }
          ]
        }
      }
    }

    if (ringHero === 'blockers') {
      const sorted = [...data.blockers].sort((a, b) => b.severity - a.severity || b.findingCount - a.findingCount)
      return {
        title: '13-Blocker Cross-Ring Evidence Footprint',
        subtitle: 'blk/ood-algorithmic-novelty carries 0 direct loops vs 8 findings / 19 forecasts.',
        sourceBadge: 'blockers',
        csvRows: sorted.map((b) => ({
          id: b.id,
          severity: b.severity,
          mechanisms: b.mechanismCount,
          findings: b.findingCount,
          forecasts: b.forecastCount
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
          grid: { left: 165, right: 20, top: 16, bottom: 48 },
          xAxis: { type: 'value' },
          yAxis: {
            type: 'category',
            data: sorted.map((b) => b.id.replace('blk/', '').slice(0, 22)),
            axisLabel: { fontSize: 9.5 }
          },
          series: [
            {
              name: 'Mechanisms',
              type: 'bar',
              stack: 'b',
              data: sorted.map((b) => b.mechanismCount),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'Findings',
              type: 'bar',
              stack: 'b',
              data: sorted.map((b) => b.findingCount),
              itemStyle: { color: '#34d399' }
            },
            {
              name: 'Forecasts',
              type: 'bar',
              stack: 'b',
              data: sorted.map((b) => b.forecastCount),
              itemStyle: { color: '#fbbf24' }
            }
          ]
        }
      }
    }

    if (ringHero === 'forecasts') {
      const doms = data.analysis.forecastSummary.byDomain
      return {
        title: '174 Forecasts Across 12 Domains (106 Prereg / 68 Ext)',
        subtitle: '26 resolved retrospective items; 37 paired prereg-vs-baseline divergences.',
        sourceBadge: 'v_forecast_scorecard',
        csvRows: doms.map((d) => ({
          domain: d.forecastDomain,
          preregistered: d.preregisteredCount,
          external: d.externalBaselineCount,
          resolved: d.resolvedCount
        })),
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
          grid: { left: 195, right: 20, top: 16, bottom: 48 },
          xAxis: { type: 'value' },
          yAxis: {
            type: 'category',
            data: doms.map((d) => d.forecastDomain.replace(/_/g, ' ').slice(0, 28)),
            axisLabel: { fontSize: 9.5 }
          },
          series: [
            {
              name: 'Preregistered',
              type: 'bar',
              stack: 'f',
              data: doms.map((d) => d.preregisteredCount),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'External baseline',
              type: 'bar',
              stack: 'f',
              data: doms.map((d) => d.externalBaselineCount),
              itemStyle: { color: '#a78bfa' }
            },
            { name: 'Resolved', type: 'bar', data: doms.map((d) => d.resolvedCount), itemStyle: { color: '#34d399' } }
          ]
        }
      }
    }

    const p = data.meta.provenance
    const provGroups = [
      { label: 'Mechanisms (377)', sha: p.mechanisms.shaVerified, nullSha: p.mechanisms.nullSha },
      { label: 'Findings (2,552)', sha: p.findings.shaVerified, nullSha: p.findings.nullSha },
      { label: 'Ring X Union (2,557)', sha: p.union.shaVerified, nullSha: p.union.nullSha }
    ]
    return {
      title: 'Ring X Provenance & Honest WAF Null SHAs',
      subtitle: '2,518/2,557 SHA-verified (39 honest null); 3,993,870 total citations.',
      sourceBadge: 'sources',
      csvRows: provGroups,
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { bottom: 0, textStyle: { color: '#a1a1aa', fontSize: 11 } },
        grid: { left: 150, right: 24, top: 24, bottom: 52 },
        xAxis: { type: 'value' },
        yAxis: { type: 'category', data: provGroups.map((g) => g.label) },
        series: [
          {
            name: 'SHA-256 verified',
            type: 'bar',
            stack: 'p',
            data: provGroups.map((g) => g.sha),
            itemStyle: { color: '#34d399' }
          },
          {
            name: 'Honest WAF null',
            type: 'bar',
            stack: 'p',
            data: provGroups.map((g) => g.nullSha),
            itemStyle: { color: '#fb7185' }
          }
        ]
      }
    }
  }, [section, loopHero, bayesHero, findHero, ringHero, data, liveTrack, priorTrack, tau, sweep, lomo, loro])

  const switchSection = (next: SynthesisSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'loops')
    dispatchSynthesisSectionChange(next)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          aria-label="Synthesis sections"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
        >
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              onClick={() => switchSection(tab.id)}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === tab.id ? 'tab-active text-primary' : 'text-base-content/65'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'loops' && (
            <select
              aria-label="Select loops chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={loopHero}
              onChange={(e) => {
                const next = e.target.value as LoopHeroMode
                setLoopHero(next)
                writeUrlParam('loopHero', next, 'graph')
              }}
            >
              {LOOP_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {LOOP_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'bayesian' && (
            <select
              aria-label="Select bayesian chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={bayesHero}
              onChange={(e) => {
                const next = e.target.value as BayesHeroMode
                setBayesHero(next)
                writeUrlParam('bayesHero', next, 'posteriors')
              }}
            >
              {BAYES_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {BAYES_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'findings' && (
            <select
              aria-label="Select findings chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={findHero}
              onChange={(e) => {
                const next = e.target.value as FindHeroMode
                setFindHero(next)
                writeUrlParam('findHero', next, 'phase')
              }}
            >
              {FIND_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {FIND_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'rings' && (
            <select
              aria-label="Select rings chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={ringHero}
              onChange={(e) => {
                const next = e.target.value as RingHeroMode
                setRingHero(next)
                writeUrlParam('ringHero', next, 'roles')
              }}
            >
              {RING_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {RING_LABELS[m]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        title={chartSpec.title}
        subtitle={chartSpec.subtitle}
        sourceBadge={chartSpec.sourceBadge}
        option={chartSpec.option}
        csvRows={chartSpec.csvRows}
        csvFilename={`synthesis-${section}.csv`}
        ariaLabel={chartSpec.title}
        heightPx={480}
        onChartClick={chartSpec.onClick}
      />
    </div>
  )
}
