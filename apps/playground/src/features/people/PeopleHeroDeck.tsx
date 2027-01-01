import { HudChart } from '@components/HudChart'
import type { FigureCohort, PeoplePayload } from '@data/builders/people'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  ALIGNMENT_META,
  allocateMultiplexEdgeCurves,
  analyzeFilteredSubgraph,
  COHORT_META,
  computeCohortArcSeedPositions,
  POLARITY_META,
  REGIME_META,
  RELATION_LABELS,
  TOPIC_LABELS,
  unpackEdges,
  unpackFigures,
  unpackStanceShifts
} from './people-engine'
import {
  AGENCY_HERO_MODES,
  type AgencyHeroMode,
  DOS_HERO_MODES,
  type DosHeroMode,
  dispatchPeopleFigureSelect,
  dispatchPeopleSectionChange,
  GRAPH_LAYOUTS,
  type GraphLayout,
  NET_HERO_MODES,
  type NetHeroMode,
  NODE_SIZE_MODES,
  type NodeSizeMode,
  PEOPLE_SECTIONS,
  type PeopleSection,
  readFreeTextParam,
  readUrlParam,
  SHIFT_HERO_MODES,
  type ShiftHeroMode,
  writeUrlParam
} from './url-state'

interface PeopleHeroDeckProps {
  readonly data: PeoplePayload
}

const SECTION_TABS: readonly { readonly id: PeopleSection; readonly label: string }[] = [
  { id: 'network', label: 'Power Network (117)' },
  { id: 'dossiers', label: 'Dossiers (59)' },
  { id: 'shifts', label: 'Stance Shifts (81)' },
  { id: 'agency', label: 'Agency vs Structure' }
]

const NET_LABELS: Readonly<Record<NetHeroMode, string>> = {
  force: 'Force / Circular Graph',
  hubs: 'Top-15 Brandes Hubs',
  matrix: '7×7 Cohort Matrix',
  clusters: 'Lineage Clusters (7)'
}

const DOS_LABELS: Readonly<Record<DosHeroMode, string>> = {
  cohorts: 'Cohort Memberships',
  geography: 'Nationalities (20)',
  degrees: 'Directed In/Out Deg',
  openness: 'Org Open-Weight Share'
}

const SHIFT_LABELS: Readonly<Record<ShiftHeroMode, string>> = {
  timeline: '2007–2026 Shift Spans',
  topics: '7-Topic Alignments',
  cohorts: 'Cohort Reversal Split',
  couplings: 'Cross-Ring Couplings'
}

const AGENCY_LABELS: Readonly<Record<AgencyHeroMode, string>> = {
  regimes: '4-Regime Cases (8)',
  spofs: '7 SPOFs vs Halt Mo.',
  fcf: 'Parent SBC-Adj FCF',
  robotics: 'Robot Shipments (log)'
}

export const PeopleHeroDeck = ({ data }: PeopleHeroDeckProps) => {
  const [section, setSection] = useState<PeopleSection>('network')
  const [netHero, setNetHero] = useState<NetHeroMode>('force')
  const [dosHero, setDosHero] = useState<DosHeroMode>('cohorts')
  const [shiftHero, setShiftHero] = useState<ShiftHeroMode>('timeline')
  const [agencyHero, setAgencyHero] = useState<AgencyHeroMode>('regimes')
  const [layout, setLayout] = useState<GraphLayout>('force')
  const [sizeBy, setSizeBy] = useState<NodeSizeMode>('betweenness')
  const [matrixMode, setMatrixMode] = useState<'primary' | 'all'>('primary')
  const [selectedFigure, setSelectedFigure] = useState<string>('sam-altman')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', PEOPLE_SECTIONS, 'network'))
      setNetHero(readUrlParam(params, 'netHero', NET_HERO_MODES, 'force'))
      setDosHero(readUrlParam(params, 'dosHero', DOS_HERO_MODES, 'cohorts'))
      setShiftHero(readUrlParam(params, 'shiftHero', SHIFT_HERO_MODES, 'timeline'))
      setAgencyHero(readUrlParam(params, 'agencyHero', AGENCY_HERO_MODES, 'regimes'))
      setLayout(readUrlParam(params, 'layout', GRAPH_LAYOUTS, 'force'))
      setSizeBy(readUrlParam(params, 'sizeBy', NODE_SIZE_MODES, 'betweenness'))
      const figParam = readFreeTextParam(params, 'figure', 'sam-altman')
      if (data.dicts.figs.includes(figParam)) setSelectedFigure(figParam)
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [data.dicts.figs])

  const figures = useMemo(() => unpackFigures(data.figures, data.dicts), [data.figures, data.dicts])
  const edges = useMemo(() => unpackEdges(data.edges, data.dicts), [data.edges, data.dicts])
  const shifts = useMemo(() => unpackStanceShifts(data.stanceShifts, data.dicts), [data.stanceShifts, data.dicts])
  const figureMap = useMemo(() => new Map(figures.map((f) => [f.id, f])), [figures])

  const handleSectionSelect = (next: PeopleSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'network')
    dispatchPeopleSectionChange(next)
  }

  const handleFigureClick = (figId: string): void => {
    if (!figureMap.has(figId)) return
    setSelectedFigure(figId)
    writeUrlParam('figure', figId, 'sam-altman')
    dispatchPeopleFigureSelect(figId)
  }

  const handleChartClick = (params: ECElementEvent): void => {
    if (section === 'network' && netHero === 'force' && params.dataType === 'node') {
      const datum = params.data as { readonly id?: string } | undefined
      if (datum?.id && figureMap.has(datum.id)) {
        handleFigureClick(datum.id)
      }
    }
    if (section === 'network' && netHero === 'hubs' && typeof params.name === 'string') {
      const hit = figures.find((f) => f.fullName === params.name)
      if (hit) handleFigureClick(hit.id)
    }
  }

  const graphOption = useMemo<EChartsOption>(() => {
    const cohorts = data.dicts.cohorts
    const seeds = computeCohortArcSeedPositions(figures, cohorts)
    const curves = allocateMultiplexEdgeCurves(edges)
    const analysis = analyzeFilteredSubgraph(figures, edges)

    const maxBw = Math.max(1, ...figures.map((f) => analysis.betweenness.get(f.id) ?? 0))
    const maxDeg = Math.max(1, ...figures.map((f) => analysis.degrees.get(f.id) ?? 0))

    const orderedFigs = figures
      .slice()
      .sort(
        (a, b) => a.primaryCohort.localeCompare(b.primaryCohort) || b.betweennessCentrality - a.betweennessCentrality
      )

    const categories = cohorts.map((c) => ({
      name: COHORT_META[c].shortLabel,
      itemStyle: { color: COHORT_META[c].color }
    }))
    const cohortIndexMap = new Map<FigureCohort, number>(cohorts.map((c, i) => [c, i]))

    const nodes = orderedFigs.map((f) => {
      const bw = analysis.betweenness.get(f.id) ?? 0
      const deg = analysis.degrees.get(f.id) ?? 0
      const ratio = sizeBy === 'betweenness' ? Math.sqrt(bw / maxBw) : Math.sqrt(deg / maxDeg)
      const symbolSize = Math.round(11 + ratio * 34)
      const pos = seeds.get(f.id)
      const isSelected = f.id === selectedFigure
      const isIsolate = f.totalDegree === 0
      return {
        id: f.id,
        name: f.fullName,
        category: cohortIndexMap.get(f.primaryCohort) ?? 0,
        symbolSize,
        value: sizeBy === 'betweenness' ? bw : deg,
        x: layout === 'force' ? pos?.x : undefined,
        y: layout === 'force' ? pos?.y : undefined,
        itemStyle: {
          color: COHORT_META[f.primaryCohort].color,
          borderColor: isSelected ? '#f4f4f5' : isIsolate ? '#fb7185' : 'rgba(9,9,11,0.9)',
          borderWidth: isSelected ? 3 : isIsolate ? 2 : 1,
          borderType: isIsolate ? ('dashed' as const) : ('solid' as const)
        },
        label: {
          show: isSelected || bw >= 120 || f.isChinaControl || isIsolate,
          color: '#f4f4f5',
          fontSize: isSelected ? 11 : 9,
          fontFamily: '"JetBrains Mono", monospace',
          position: 'right' as const
        }
      }
    })

    const links = edges.map((e) => {
      const pol = POLARITY_META[e.tensionOrAlliance]
      return {
        source: e.sourceFigureId,
        target: e.targetFigureId,
        value: e.tensionOrAlliance === 'tension_or_schism' ? 2 : 1,
        lineStyle: {
          color: pol.color,
          width: e.tensionOrAlliance === 'tension_or_schism' ? 1.8 : 1.15,
          opacity: e.tensionOrAlliance === 'neutral_institutional' ? 0.42 : 0.72,
          type: pol.dashed ? ('dashed' as const) : ('solid' as const),
          curveness: curves.get(e.edgeId) ?? 0.08
        },
        tooltip: {
          formatter: () => {
            const sName = figureMap.get(e.sourceFigureId)?.fullName ?? e.sourceFigureId
            const tName = figureMap.get(e.targetFigureId)?.fullName ?? e.targetFigureId
            const span = e.startYear ? `${e.startYear}–${e.endYear ?? 'present'}` : 'undated'
            const shaTag = e.hasSha ? 'SHA-verified' : 'WAF-403 null SHA'
            return `<div style="max-width:300px;white-space:normal"><b>${sName} → ${tName}</b><br/>${RELATION_LABELS[e.relationType]} · ${pol.label} · ${span}<br/>${shaTag}<br/><span style="color:#a1a1aa">${e.summary.slice(0, 140)}</span></div>`
          }
        }
      }
    })

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { dataType?: string; data?: { id?: string } }
          if (p.dataType === 'node' && p.data?.id) {
            const fig = figureMap.get(p.data.id)
            if (!fig) return ''
            const cnTag = fig.isChinaControl ? ' · CN Control' : ''
            const isoTag = fig.totalDegree === 0 ? ' · Isolate' : ''
            return `<div style="max-width:280px;white-space:normal"><b>${fig.fullName}</b> (${fig.primaryOrgName})<br/>${COHORT_META[fig.primaryCohort].label}${cnTag}${isoTag}<br/>Betweenness: ${fig.betweennessCentrality.toFixed(2)} · Deg: ${fig.totalDegree} (${fig.inDegree} in / ${fig.outDegree} out)<br/>Shifts: ${fig.shiftTotal} (${fig.shiftReversed} rev.)<br/><span style="color:#22d3ee">Click to inspect ego network & dossier</span></div>`
          }
          return ''
        }
      },
      legend: {
        top: 2,
        type: 'scroll',
        textStyle: { color: '#a1a1aa', fontSize: 10 },
        data: categories.map((c) => c.name)
      },
      series: [
        {
          type: 'graph',
          layout,
          roam: true,
          draggable: true,
          top: 38,
          bottom: 18,
          left: 18,
          right: 18,
          categories,
          data: nodes,
          links,
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: [0, 5],
          emphasis: {
            focus: 'adjacency',
            lineStyle: { width: 2.8, opacity: 1 }
          },
          force:
            layout === 'force'
              ? {
                  repulsion: 220,
                  gravity: 0.08,
                  edgeLength: [55, 130],
                  layoutAnimation: false
                }
              : undefined,
          circular:
            layout === 'circular'
              ? {
                  rotateLabel: false
                }
              : undefined
        }
      ]
    }
  }, [data.dicts.cohorts, edges, figureMap, figures, layout, selectedFigure, sizeBy])

  const heroSpec = useMemo<{
    readonly title: string
    readonly subtitle: string
    readonly sourceBadge: string
    readonly heightPx: number
    readonly option: EChartsOption
    readonly csvRows: readonly Record<string, CsvPrimitive>[]
  }>(() => {
    if (section === 'network') {
      if (netHero === 'force') {
        return {
          title: '59-Leader Multiplex Power & Schism Network (117 Edges)',
          subtitle: '7 cohorts · 13 curved multiplex pairs · Western giant 55/57 · 2 isolates · click node',
          sourceBadge: 'v_figure_relationships',
          heightPx: 440,
          option: graphOption,
          csvRows: edges.map((e) => ({
            edge_id: e.edgeId,
            source: e.sourceFigureId,
            target: e.targetFigureId,
            relation_type: e.relationType,
            polarity: e.tensionOrAlliance,
            start_year: e.startYear,
            end_year: e.endYear,
            has_sha: e.hasSha
          }))
        }
      }
      if (netHero === 'hubs') {
        const top15 = data.network.topHubs.slice(0, 15).slice().reverse()
        return {
          title: 'Top-15 Brandes Betweenness Hubs (Top-5 = 51.4% Flow)',
          subtitle: 'Undirected shortest-path brokerage CB[v]/2 across 59 leaders · click bar to focus',
          sourceBadge: 'analyze:people-network',
          heightPx: 400,
          option: {
            grid: { left: 150, right: 28, top: 24, bottom: 32 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            xAxis: { type: 'value', name: 'Betweenness' },
            yAxis: { type: 'category', data: top15.map((h) => h.fullName) },
            series: [
              {
                type: 'bar',
                data: top15.map((h) => ({
                  value: Math.round(h.betweennessCentrality * 100) / 100,
                  itemStyle: { color: COHORT_META[(h.cohorts[0] as FigureCohort) ?? 'foundational_scientist'].color }
                })),
                label: { show: true, position: 'right', color: '#f4f4f5', fontSize: 10, formatter: '{c}' }
              }
            ]
          },
          csvRows: data.network.topHubs.map((h) => ({
            id: h.id,
            full_name: h.fullName,
            primary_org: h.primaryOrgId,
            betweenness: Math.round(h.betweennessCentrality * 100) / 100,
            total_degree: h.totalDegree,
            cohorts_touched: h.cohortsTouched
          }))
        }
      }
      if (netHero === 'matrix') {
        const cohorts = data.dicts.cohorts
        const srcMat =
          matrixMode === 'primary' ? data.network.cohortAdjacencyPrimary : data.network.cohortAdjacencyAllPairs
        const cells: [number, number, number][] = []
        let maxVal = 1
        cohorts.forEach((rowC, rIdx) => {
          cohorts.forEach((colC, cIdx) => {
            const val = srcMat[rowC]?.[colC] ?? 0
            if (val > maxVal) maxVal = val
            cells.push([cIdx, rIdx, val])
          })
        })
        return {
          title:
            matrixMode === 'primary'
              ? '7×7 Primary-Cohort Adjacency Matrix (Sum = 117 Edges)'
              : '7×7 All-Membership Pair Adjacency Matrix (Non-Additive)',
          subtitle:
            matrixMode === 'primary'
              ? 'Strict cohorts[0] → cohorts[0] directed edge counts across 7 decision-maker cohorts'
              : 'All cross-product cohort pairs for multi-cohort leaders (do not sum to 117)',
          sourceBadge: 'analyze:people-network',
          heightPx: 400,
          option: {
            grid: { left: 112, right: 64, top: 24, bottom: 72 },
            tooltip: {
              position: 'top',
              formatter: (p: unknown) => {
                const d = (p as { data?: [number, number, number] }).data
                if (!d) return ''
                const rC = cohorts[d[1]] ?? 'foundational_scientist'
                const cC = cohorts[d[0]] ?? 'foundational_scientist'
                return `${COHORT_META[rC].shortLabel} → ${COHORT_META[cC].shortLabel}: <b>${d[2]}</b>`
              }
            },
            xAxis: {
              type: 'category',
              data: cohorts.map((c) => COHORT_META[c].shortLabel),
              axisLabel: { rotate: 28, fontSize: 10 }
            },
            yAxis: {
              type: 'category',
              data: cohorts.map((c) => COHORT_META[c].shortLabel),
              axisLabel: { fontSize: 10 }
            },
            visualMap: {
              min: 0,
              max: maxVal,
              calculable: false,
              orient: 'vertical',
              right: 8,
              top: 'center',
              inRange: { color: ['#111114', '#164e63', '#22d3ee', '#a78bfa'] },
              textStyle: { color: '#a1a1aa', fontSize: 10 }
            },
            series: [
              {
                type: 'heatmap',
                data: cells,
                label: { show: true, color: '#f4f4f5', fontSize: 10 }
              }
            ]
          },
          csvRows: cohorts.map((rC) => {
            const row: Record<string, CsvPrimitive> = { source_cohort: rC }
            for (const cC of cohorts) row[cC] = srcMat[rC]?.[cC] ?? 0
            return row
          })
        }
      }
      const clusters = data.network.namedLineageClusters
      return {
        title: '7 Named Lineage Clusters: Internal vs. Boundary Edges',
        subtitle: 'OpenAI/DeepMind diasporas interlock; China control stays 0/4 disjoint',
        sourceBadge: 'analyze:people-network',
        heightPx: 400,
        option: {
          grid: { left: 210, right: 32, top: 34, bottom: 28 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2 },
          xAxis: { type: 'value', name: 'Edges' },
          yAxis: { type: 'category', data: clusters.map((c) => c.label.slice(0, 28)) },
          series: [
            {
              name: 'Internal Edges',
              type: 'bar',
              stack: 'e',
              data: clusters.map((c) => c.internalEdgeCount),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'Boundary Edges',
              type: 'bar',
              stack: 'e',
              data: clusters.map((c) => c.boundaryEdgeCount),
              itemStyle: { color: '#a78bfa' }
            }
          ]
        },
        csvRows: clusters.map((c) => ({
          cluster_id: c.clusterId,
          label: c.label,
          members: c.presentMemberCount,
          giant_members: c.giantComponentMemberCount,
          internal_edges: c.internalEdgeCount,
          boundary_edges: c.boundaryEdgeCount,
          density_pct: c.internalDensityPct
        }))
      }
    }

    if (section === 'dossiers') {
      if (dosHero === 'cohorts') {
        const cohorts = data.dicts.cohorts
        const prim = cohorts.map((c) => figures.filter((f) => f.primaryCohort === c).length)
        const allMem = cohorts.map((c) => figures.filter((f) => f.cohorts.includes(c)).length)
        return {
          title: '59 Leaders Across 7 Cohorts: Primary vs. All Memberships',
          subtitle: 'Multi-role leaders bridge cohorts; primary cohorts[0] sums strictly to 59',
          sourceBadge: 'v_key_figures',
          heightPx: 400,
          option: {
            grid: { left: 130, right: 24, top: 34, bottom: 32 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2 },
            xAxis: { type: 'value', name: 'Leaders' },
            yAxis: { type: 'category', data: cohorts.map((c) => COHORT_META[c].shortLabel) },
            series: [
              { name: 'Primary cohorts[0]', type: 'bar', data: prim, itemStyle: { color: '#22d3ee' } },
              { name: 'All Memberships', type: 'bar', data: allMem, itemStyle: { color: '#a78bfa' } }
            ]
          },
          csvRows: cohorts.map((c, i) => ({
            cohort: c,
            primary_count: prim[i] ?? 0,
            all_memberships: allMem[i] ?? 0
          }))
        }
      }
      if (dosHero === 'geography') {
        const nats = data.nationalities.slice().reverse()
        return {
          title: 'Nationality Distribution Across 20 ISO-2 Jurisdictions',
          subtitle: 'Dual nationals counted per passport; US 38, GB 7, CA 6, CN 5',
          sourceBadge: 'key_figures',
          heightPx: 400,
          option: {
            grid: { left: 52, right: 28, top: 20, bottom: 28 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            xAxis: { type: 'value', name: 'Leaders' },
            yAxis: { type: 'category', data: nats.map((n) => n.iso2) },
            series: [
              {
                type: 'bar',
                data: nats.map((n) => ({
                  value: n.count,
                  itemStyle: { color: n.iso2 === 'CN' ? '#fb7185' : n.iso2 === 'US' ? '#22d3ee' : '#a78bfa' }
                })),
                label: { show: true, position: 'right', color: '#f4f4f5', fontSize: 9 }
              }
            ]
          },
          csvRows: data.nationalities.map((n) => ({ iso2: n.iso2, count: n.count }))
        }
      }
      if (dosHero === 'degrees') {
        const topDeg = figures
          .slice()
          .sort((a, b) => b.totalDegree - a.totalDegree)
          .slice(0, 20)
          .reverse()
        return {
          title: 'Top-20 Leaders by Directed In-Degree vs. Out-Degree',
          subtitle: 'All 117 directed edges · isolates Liang Wenfeng & Wang Xingxing at 0',
          sourceBadge: 'v_figure_agency_structure_panel',
          heightPx: 400,
          option: {
            grid: { left: 150, right: 28, top: 34, bottom: 28 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2 },
            xAxis: { type: 'value', name: 'Edges' },
            yAxis: { type: 'category', data: topDeg.map((f) => f.fullName) },
            series: [
              {
                name: 'In-Degree',
                type: 'bar',
                stack: 'd',
                data: topDeg.map((f) => f.inDegree),
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'Out-Degree',
                type: 'bar',
                stack: 'd',
                data: topDeg.map((f) => f.outDegree),
                itemStyle: { color: '#fbbf24' }
              }
            ]
          },
          csvRows: figures.map((f) => ({
            id: f.id,
            full_name: f.fullName,
            in_degree: f.inDegree,
            out_degree: f.outDegree,
            total_degree: f.totalDegree
          }))
        }
      }
      const openness = data.agency.ring1aOpennessByOrg
        .slice()
        .sort((a, b) => a.openWeightSharePct - b.openWeightSharePct)
      return {
        title: 'Ring 1A Model Open-Weight Share Across 9 Frontier Labs',
        subtitle: 'DeepSeek 29/29 (100%) vs. OpenAI 12/116 (10.3%) & Anthropic 0/35 (0%)',
        sourceBadge: 'analyze:agency-structure',
        heightPx: 400,
        option: {
          grid: { left: 130, right: 48, top: 24, bottom: 28 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          xAxis: { type: 'value', max: 100, name: 'Open %' },
          yAxis: { type: 'category', data: openness.map((o) => o.orgId) },
          series: [
            {
              type: 'bar',
              data: openness.map((o) => ({
                value: o.openWeightSharePct,
                itemStyle: {
                  color: o.openWeightSharePct >= 60 ? '#34d399' : o.openWeightSharePct >= 20 ? '#fbbf24' : '#fb7185'
                }
              })),
              label: {
                show: true,
                position: 'right',
                color: '#f4f4f5',
                fontSize: 10,
                formatter: (p: unknown) => {
                  const idx = (p as { dataIndex?: number }).dataIndex ?? 0
                  const r = openness[idx]
                  return r ? `${r.openWeightSharePct.toFixed(1)}% (${r.openWeightModels}/${r.totalModels})` : ''
                }
              }
            }
          ]
        },
        csvRows: openness.map((o) => ({
          org_id: o.orgId,
          open_models: o.openWeightModels,
          total_models: o.totalModels,
          open_pct: o.openWeightSharePct
        }))
      }
    }

    if (section === 'shifts') {
      if (shiftHero === 'timeline') {
        const sorted = shifts
          .slice()
          .sort((a, b) => a.earlierDate.localeCompare(b.earlierDate))
          .slice(0, 81)
        const points = sorted.flatMap((s, idx) => {
          const color = ALIGNMENT_META[s.revealedActionAlignment].color
          const t0 = Date.parse(s.earlierDate)
          const t1 = Date.parse(s.laterDate)
          return [
            {
              name: `${figureMap.get(s.figureId)?.fullName ?? s.figureId} · ${TOPIC_LABELS[s.topic]}`,
              value: [t0, idx, t1, s.shiftSpanYears ?? 0, s.revealedActionAlignment, s.shiftId],
              itemStyle: { color }
            }
          ]
        })
        return {
          title: 'Stated-vs-Revealed Stance-Shift Timeline (2007–2026, n=81)',
          subtitle: 'Median 2.34 yr span · 37 consistent · 20 evolved · 24 reversed · 81/81 SHA',
          sourceBadge: 'v_figure_stance_shifts',
          heightPx: 420,
          option: {
            grid: { left: 26, right: 26, top: 34, bottom: 32 },
            tooltip: {
              trigger: 'item',
              formatter: (p: unknown) => {
                const idx = (p as { dataIndex?: number }).dataIndex ?? 0
                const s = sorted[idx]
                if (!s) return ''
                const nm = figureMap.get(s.figureId)?.fullName ?? s.figureId
                return `<div style="max-width:290px;white-space:normal"><b>${nm}</b> · ${TOPIC_LABELS[s.topic]}<br/>${s.earlierDate} → ${s.laterDate} (${s.shiftSpanYears ?? '—'} yr)<br/>${ALIGNMENT_META[s.revealedActionAlignment].label}<br/><span style="color:#a1a1aa">${s.catalystEvent}</span></div>`
              }
            },
            xAxis: { type: 'time', min: '2007-01-01', max: '2027-06-01' },
            yAxis: { type: 'value', min: -1, max: sorted.length, show: false },
            series: [
              {
                name: 'Shift Span',
                type: 'custom',
                renderItem: (_params, api) => {
                  const y = Number(api.value(1))
                  const start = api.coord([Number(api.value(0)), y])
                  const end = api.coord([Number(api.value(2)), y])
                  const align = String(api.value(4)) as keyof typeof ALIGNMENT_META
                  const color = ALIGNMENT_META[align]?.color ?? '#94a3b8'
                  return {
                    type: 'group',
                    children: [
                      {
                        type: 'line',
                        shape: { x1: start[0], y1: start[1], x2: end[0], y2: end[1] },
                        style: { stroke: color, lineWidth: 2, opacity: 0.78 }
                      },
                      {
                        type: 'circle',
                        shape: { cx: start[0], cy: start[1], r: 2.6 },
                        style: { fill: '#f4f4f5', opacity: 0.75 }
                      },
                      { type: 'circle', shape: { cx: end[0], cy: end[1], r: 3.4 }, style: { fill: color } }
                    ]
                  }
                },
                data: points
              }
            ]
          },
          csvRows: shifts.map((s) => ({
            shift_id: s.shiftId,
            figure_id: s.figureId,
            topic: s.topic,
            earlier_date: s.earlierDate,
            later_date: s.laterDate,
            span_years: s.shiftSpanYears,
            alignment: s.revealedActionAlignment
          }))
        }
      }
      if (shiftHero === 'topics') {
        const topics = data.dicts.topics
        const mat = data.stances.topicByAlignmentMatrix
        return {
          title: 'Stance Alignment Breakdown by Topic (n=81)',
          subtitle: '7/7 topics covered · safety_vs_speed 18, open_vs_closed 16 lead',
          sourceBadge: 'analyze:stance-shifts',
          heightPx: 400,
          option: {
            grid: { left: 150, right: 24, top: 34, bottom: 28 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2 },
            xAxis: { type: 'value', name: 'Shifts' },
            yAxis: { type: 'category', data: topics.map((t) => TOPIC_LABELS[t]) },
            series: [
              {
                name: 'Consistent',
                type: 'bar',
                stack: 'a',
                data: topics.map((t) => mat[t].consistent),
                itemStyle: { color: '#34d399' }
              },
              {
                name: 'Evolved Openly',
                type: 'bar',
                stack: 'a',
                data: topics.map((t) => mat[t].evolved_openly),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Reversed / Diverged',
                type: 'bar',
                stack: 'a',
                data: topics.map((t) => mat[t].reversed_or_diverged),
                itemStyle: { color: '#fb7185' }
              }
            ]
          },
          csvRows: topics.map((t) => ({
            topic: t,
            consistent: mat[t].consistent,
            evolved_openly: mat[t].evolved_openly,
            reversed_or_diverged: mat[t].reversed_or_diverged,
            total: mat[t].total
          }))
        }
      }
      if (shiftHero === 'cohorts') {
        const cohorts = data.dicts.cohorts
        const pMat = data.stances.cohortByAlignmentPrimary
        return {
          title: 'Primary-Cohort Reversal Share (cohorts[0], Sum = 81)',
          subtitle: 'Strict primary cohort avoids multi-membership double-counting',
          sourceBadge: 'analyze:stance-shifts',
          heightPx: 400,
          option: {
            grid: { left: 120, right: 24, top: 34, bottom: 28 },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2 },
            xAxis: { type: 'value', name: 'Shifts' },
            yAxis: { type: 'category', data: cohorts.map((c) => COHORT_META[c].shortLabel) },
            series: [
              {
                name: 'Consistent',
                type: 'bar',
                stack: 'a',
                data: cohorts.map((c) => pMat[c].consistent),
                itemStyle: { color: '#34d399' }
              },
              {
                name: 'Evolved Openly',
                type: 'bar',
                stack: 'a',
                data: cohorts.map((c) => pMat[c].evolved_openly),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Reversed / Diverged',
                type: 'bar',
                stack: 'a',
                data: cohorts.map((c) => pMat[c].reversed_or_diverged),
                itemStyle: { color: '#fb7185' }
              }
            ]
          },
          csvRows: cohorts.map((c) => ({
            cohort: c,
            consistent: pMat[c].consistent,
            evolved_openly: pMat[c].evolved_openly,
            reversed_or_diverged: pMat[c].reversed_or_diverged,
            reversed_pct: pMat[c].reversedOrDivergedPct
          }))
        }
      }
      const [acad, comm] = data.stances.institutionalRoleSplit
      const hubs = data.stances.crossRingCouplings.networkHubs
      const [revClaim, conClaim] = data.stances.crossRingCouplings.claimAudits
      const cats = [
        'Acad/Safety (0/12)',
        'Commercial (24/69)',
        'Top-15 Hubs (16/34)',
        'Non-Hubs (8/47)',
        'Rev-Org Claims (13/35)',
        'Cons-Org Claims (0/2)'
      ]
      const vals = [
        acad.counts.reversedOrDivergedPct,
        comm.counts.reversedOrDivergedPct,
        hubs.top15HubShifts.reversedOrDivergedPct,
        hubs.nonHubShifts.reversedOrDivergedPct,
        revClaim.inflatedOrFalsifiedSharePct,
        conClaim.inflatedOrFalsifiedSharePct
      ]
      return {
        title: 'Cross-Ring Divergence & Claim-Inflation Gradients (%)',
        subtitle: 'No composite hypocrisy score · xAI 8 claims excluded from Tesla primary join',
        sourceBadge: 'analyze:stance-shifts',
        heightPx: 400,
        option: {
          grid: { left: 170, right: 32, top: 24, bottom: 28 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          xAxis: { type: 'value', max: 60, name: '% Rate' },
          yAxis: { type: 'category', data: cats },
          series: [
            {
              type: 'bar',
              data: vals.map((v, i) => ({
                value: v,
                itemStyle: { color: i % 2 === 0 && i !== 2 && i !== 4 ? '#34d399' : '#fb7185' }
              })),
              label: { show: true, position: 'right', color: '#f4f4f5', fontSize: 10, formatter: '{c}%' }
            }
          ]
        },
        csvRows: cats.map((label, i) => ({ bucket: label, rate_pct: vals[i] ?? 0 }))
      }
    }

    // agency
    if (agencyHero === 'regimes') {
      const counts = new Map<string, number>()
      for (const c of data.agency.counterfactualCases) {
        counts.set(c.causalRegime, (counts.get(c.causalRegime) ?? 0) + 1)
      }
      const regimes = Object.keys(REGIME_META) as (keyof typeof REGIME_META)[]
      return {
        title: '8 Matched Counterfactual Cases by Causal Regime',
        subtitle: 'pooledAgencyVsStructureScore = null · qualitative regime classification only',
        sourceBadge: 'analyze:agency-structure',
        heightPx: 400,
        option: {
          grid: { left: 195, right: 32, top: 24, bottom: 28 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          xAxis: { type: 'value', minInterval: 1, max: 4, name: 'Cases' },
          yAxis: { type: 'category', data: regimes.map((r) => REGIME_META[r].shortLabel) },
          series: [
            {
              type: 'bar',
              data: regimes.map((r) => ({
                value: counts.get(r) ?? 0,
                itemStyle: { color: REGIME_META[r].color }
              })),
              label: { show: true, position: 'right', color: '#f4f4f5', fontSize: 11 }
            }
          ]
        },
        csvRows: regimes.map((r) => ({ regime: r, label: REGIME_META[r].label, cases: counts.get(r) ?? 0 }))
      }
    }
    if (agencyHero === 'spofs') {
      const spofs = data.agency.ring2SiliconAndSpof.keySpofs
      return {
        title: '7 Key Hardware & Robotics SPOFs: Concentration vs. Halt Risk',
        subtitle: 'ASML EUV 100%/48m · TSMC 90%/60m · NdFeB 90%/24m constrain leadership agency',
        sourceBadge: 'analyze:agency-structure',
        heightPx: 400,
        option: {
          grid: { left: 56, right: 32, top: 28, bottom: 42 },
          tooltip: {
            trigger: 'item',
            formatter: (p: unknown) => {
              const i = (p as { dataIndex?: number }).dataIndex ?? 0
              const s = spofs[i]
              if (!s) return ''
              return `<b>${s.id}</b><br/>Geo: ${s.dominantGeography} (${s.topCountryConcentrationPct}%)<br/>Halt: ${s.estimatedGlobalHaltMonthsIfFailed} mo · Diversify: ${s.leadTimeToDiversifyYears} yr`
            }
          },
          xAxis: { type: 'value', min: 40, max: 105, name: 'Top Country %', nameLocation: 'middle', nameGap: 26 },
          yAxis: { type: 'value', min: 0, max: 70, name: 'Halt Mo.' },
          series: [
            {
              type: 'scatter',
              data: spofs.map((s) => ({
                value: [s.topCountryConcentrationPct, s.estimatedGlobalHaltMonthsIfFailed, s.leadTimeToDiversifyYears],
                name: s.id,
                symbolSize: Math.max(18, s.leadTimeToDiversifyYears * 8),
                itemStyle: { color: s.topCountryConcentrationPct >= 90 ? '#fb7185' : '#fbbf24', opacity: 0.85 }
              })),
              label: { show: true, position: 'top', formatter: '{b}', color: '#e4e4e7', fontSize: 9 }
            }
          ]
        },
        csvRows: spofs.map((s) => ({
          spof_id: s.id,
          geography: s.dominantGeography,
          top_country_pct: s.topCountryConcentrationPct,
          halt_months: s.estimatedGlobalHaltMonthsIfFailed,
          diversify_years: s.leadTimeToDiversifyYears
        }))
      }
    }
    if (agencyHero === 'fcf') {
      const parents = data.agency.ring2CapitalAndSpv.financialParents
        .slice()
        .sort((a, b) => (a.sbcAdjustedFcfUsdB ?? 0) - (b.sbcAdjustedFcfUsdB ?? 0))
      return {
        title: '8 Financial Parents: Latest SBC-Adjusted Free Cash Flow ($B)',
        subtitle: 'google-deepmind → alphabet counted once · NVIDIA +$41.7B vs Amazon -$40.2B',
        sourceBadge: 'analyze:agency-structure',
        heightPx: 400,
        option: {
          grid: { left: 108, right: 32, top: 24, bottom: 28 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          xAxis: { type: 'value', name: 'USD $B' },
          yAxis: { type: 'category', data: parents.map((p) => `${p.orgId} (${p.fiscalPeriod})`) },
          series: [
            {
              type: 'bar',
              data: parents.map((p) => {
                const v = p.sbcAdjustedFcfUsdB ?? 0
                return { value: v, itemStyle: { color: v >= 0 ? '#34d399' : '#fb7185' } }
              }),
              label: {
                show: true,
                position: 'right',
                color: '#f4f4f5',
                fontSize: 10,
                formatter: (params: { readonly value?: unknown }): string => {
                  const v = typeof params.value === 'number' ? params.value : Number(params.value)
                  if (!Number.isFinite(v)) return ''
                  return v < 0 ? `-$${Math.abs(v)}B` : `$${v}B`
                }
              }
            }
          ]
        },
        csvRows: parents.map((p) => ({
          org_id: p.orgId,
          fiscal_period: p.fiscalPeriod,
          capex_usd_b: p.capexUsdB,
          fcf_usd_b: p.freeCashFlowUsdB,
          sbc_usd_b: p.stockBasedCompensationUsdB,
          sbc_adj_fcf_usd_b: p.sbcAdjustedFcfUsdB
        }))
      }
    }
    const robots = data.agency.ring2bRoboticsReality
      .slice()
      .sort((a, b) => (a.verifiedAnnualShipmentsUnits ?? 0) - (b.verifiedAnnualShipmentsUnits ?? 0))
    return {
      title: '9 Ring 2B Robot Platforms: Verified Annual Shipments (Log)',
      subtitle: 'Proteus 200k & FANUC 110k dwarf Optimus 1k & Atlas 100',
      sourceBadge: 'analyze:agency-structure',
      heightPx: 400,
      option: {
        grid: { left: 170, right: 48, top: 24, bottom: 28 },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: { type: 'log', min: 10, name: 'Units/yr' },
        yAxis: { type: 'category', data: robots.map((r) => r.name) },
        series: [
          {
            type: 'bar',
            data: robots.map((r) => ({
              value: r.verifiedAnnualShipmentsUnits ?? 0,
              itemStyle: { color: (r.verifiedAnnualShipmentsUnits ?? 0) >= 10000 ? '#34d399' : '#fbbf24' }
            })),
            label: { show: true, position: 'right', color: '#f4f4f5', fontSize: 10 }
          }
        ]
      },
      csvRows: robots.map((r) => ({
        platform_id: r.id,
        name: r.name,
        org_id: r.orgId,
        verified_annual_units: r.verifiedAnnualShipmentsUnits
      }))
    }
  }, [
    agencyHero,
    data,
    dosHero,
    edges,
    figureMap,
    figures,
    graphOption,
    matrixMode,
    netHero,
    section,
    shiftHero,
    shifts
  ])

  return (
    <section className="flex flex-col gap-3" aria-label="Lens 9 interactive telemetry hero deck">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/75 p-2">
        <div role="tablist" className="tabs tabs-box tabs-sm bg-base-300/70">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              className={`tab font-display text-xs tracking-wide ${section === tab.id ? 'tab-active font-semibold text-primary' : 'text-base-content/65'}`}
              onClick={() => handleSectionSelect(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {section === 'network' && (
            <>
              <div className="join">
                {NET_HERO_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`btn btn-xs join-item font-mono-tabular ${netHero === m ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => {
                      setNetHero(m)
                      writeUrlParam('netHero', m, 'force')
                    }}
                  >
                    {NET_LABELS[m]}
                  </button>
                ))}
              </div>
              {netHero === 'force' && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className={`btn btn-xs font-mono-tabular ${layout === 'force' ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => {
                      setLayout('force')
                      writeUrlParam('layout', 'force', 'force')
                    }}
                  >
                    Force
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs font-mono-tabular ${layout === 'circular' ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => {
                      setLayout('circular')
                      writeUrlParam('layout', 'circular', 'force')
                    }}
                  >
                    Circular
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs font-mono-tabular ${sizeBy === 'betweenness' ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => {
                      setSizeBy('betweenness')
                      writeUrlParam('sizeBy', 'betweenness', 'betweenness')
                    }}
                  >
                    Size: BW
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs font-mono-tabular ${sizeBy === 'degree' ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => {
                      setSizeBy('degree')
                      writeUrlParam('sizeBy', 'degree', 'betweenness')
                    }}
                  >
                    Size: Deg
                  </button>
                </div>
              )}
              {netHero === 'matrix' && (
                <div className="join">
                  <button
                    type="button"
                    className={`btn btn-xs join-item font-mono-tabular ${matrixMode === 'primary' ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => setMatrixMode('primary')}
                  >
                    Primary (117)
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs join-item font-mono-tabular ${matrixMode === 'all' ? 'btn-secondary' : 'btn-ghost border border-base-content/15'}`}
                    onClick={() => setMatrixMode('all')}
                  >
                    All Pairs
                  </button>
                </div>
              )}
            </>
          )}
          {section === 'dossiers' && (
            <div className="join">
              {DOS_HERO_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-xs join-item font-mono-tabular ${dosHero === m ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setDosHero(m)
                    writeUrlParam('dosHero', m, 'cohorts')
                  }}
                >
                  {DOS_LABELS[m]}
                </button>
              ))}
            </div>
          )}
          {section === 'shifts' && (
            <div className="join">
              {SHIFT_HERO_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-xs join-item font-mono-tabular ${shiftHero === m ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setShiftHero(m)
                    writeUrlParam('shiftHero', m, 'timeline')
                  }}
                >
                  {SHIFT_LABELS[m]}
                </button>
              ))}
            </div>
          )}
          {section === 'agency' && (
            <div className="join">
              {AGENCY_HERO_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-xs join-item font-mono-tabular ${agencyHero === m ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setAgencyHero(m)
                    writeUrlParam('agencyHero', m, 'regimes')
                  }}
                >
                  {AGENCY_LABELS[m]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <HudChart
        title={heroSpec.title}
        subtitle={heroSpec.subtitle}
        sourceBadge={heroSpec.sourceBadge}
        heightPx={heroSpec.heightPx}
        option={heroSpec.option}
        csvRows={heroSpec.csvRows}
        ariaLabel={heroSpec.title}
        onChartClick={handleChartClick}
      />
    </section>
  )
}
