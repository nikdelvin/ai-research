import { HudChart } from '@components/HudChart'
import type { LineagePayload } from '@data/builders/lineage'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  formatContextTokens,
  formatParamsPair,
  opennessColorHex,
  type UnpackedEdge,
  type UnpackedModel,
  unpackEdges,
  unpackFamilies,
  unpackLineageModels
} from './diff-engine'
import {
  DEFAULT_MODEL_A,
  DEFAULT_MODEL_B,
  DEFAULT_ROOT,
  LINEAGE_SYNC_EVENT,
  OPENNESS_FILTERS,
  type OpennessFilter,
  readLineageUrlState,
  TREE_MODES,
  type TreeMode,
  writeLineageParams
} from './url-state'

interface LineageTreeHeroProps {
  readonly data: LineagePayload
}

interface TreeNodeData {
  readonly name: string
  readonly modelId: string
  readonly modelIdx: number
  readonly symbolSize: number
  readonly itemStyle: {
    readonly color: string
    readonly borderColor: string
    readonly borderWidth: number
  }
  readonly lineStyle?: {
    readonly color: string
    readonly width: number
    readonly type: 'solid' | 'dashed'
  }
  readonly label?: { readonly color: string; readonly fontWeight?: number }
  readonly children?: TreeNodeData[]
}

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const shortLabel = (name: string): string => (name.length > 22 ? `${name.slice(0, 20)}…` : name)

const matchesOpenness = (m: UnpackedModel, filter: OpennessFilter): boolean =>
  filter === 'all' ? true : m.opennessLabel === filter

export const LineageTreeHero = ({ data }: LineageTreeHeroProps) => {
  const models = useMemo(() => unpackLineageModels(data), [data])
  const families = useMemo(() => unpackFamilies(data), [data])
  const edges = useMemo(() => unpackEdges(data, models), [data, models])

  const modelById = useMemo(() => new Map(models.map((m) => [m.id, m])), [models])
  const validModelIds = useMemo(() => new Set(models.map((m) => m.id)), [models])

  const childrenMap = useMemo(() => {
    const map = new Map<number, number[]>()
    for (const e of edges) {
      const list = map.get(e.parentIdx) ?? []
      list.push(e.childIdx)
      map.set(e.parentIdx, list)
    }
    return map
  }, [edges])

  const rootOptions = useMemo(() => {
    const famEdgeCounts = new Map<string, number>()
    for (const e of edges) {
      const c = models[e.childIdx]
      const p = models[e.parentIdx]
      if (c?.familyId) famEdgeCounts.set(c.familyId, (famEdgeCounts.get(c.familyId) ?? 0) + 1)
      if (p?.familyId && p.familyId !== c?.familyId) {
        famEdgeCounts.set(p.familyId, (famEdgeCounts.get(p.familyId) ?? 0) + 1)
      }
    }
    const famOpts = families
      .filter((f) => (famEdgeCounts.get(f.id) ?? 0) >= 4)
      .slice(0, 10)
      .map((f) => ({ value: f.id, label: `${f.name} (${famEdgeCounts.get(f.id) ?? 0} links)` }))

    return [
      { value: 'transformer-2017', label: 'Transformer 2017 Subtree (n=32)' },
      { value: 'tier1-anchors', label: `Tier-1 Anchors (n=${data.meta.tier1Count})` },
      {
        value: 'all-roots',
        label: `All ${data.meta.dagRootCount} Roots (${data.meta.dagNodeCount} nodes, ${data.meta.explicitEdgeCount} edges)`
      },
      ...famOpts
    ]
  }, [edges, families, models, data.meta])

  const validRoots = useMemo(() => new Set(rootOptions.map((o) => o.value)), [rootOptions])

  const [treeMode, setTreeMode] = useState<TreeMode>('dag')
  const [root, setRoot] = useState<string>(DEFAULT_ROOT)
  const [openness, setOpenness] = useState<OpennessFilter>('all')
  const [modelAId, setModelAId] = useState<string>(DEFAULT_MODEL_A)
  const [modelBId, setModelBId] = useState<string>(DEFAULT_MODEL_B)
  const [clickTarget, setClickTarget] = useState<'a' | 'b'>('a')

  const syncFromUrl = useCallback(() => {
    const state = readLineageUrlState(new URLSearchParams(window.location.search), validModelIds, validRoots)
    setTreeMode(state.treeMode)
    setRoot(state.root)
    setOpenness(state.openness)
    setModelAId(state.a)
    setModelBId(state.b)
  }, [validModelIds, validRoots])

  useEffect(() => {
    syncFromUrl()
    window.addEventListener(LINEAGE_SYNC_EVENT, syncFromUrl)
    return () => window.removeEventListener(LINEAGE_SYNC_EVENT, syncFromUrl)
  }, [syncFromUrl])

  const handleAssignModel = useCallback(
    (modelId: string) => {
      if (!validModelIds.has(modelId)) return
      if (clickTarget === 'a') {
        setModelAId(modelId)
        writeLineageParams({ a: modelId })
      } else {
        setModelBId(modelId)
        writeLineageParams({ b: modelId })
      }
    },
    [clickTarget, validModelIds]
  )

  const handleChartClick = useCallback(
    (params: ECElementEvent) => {
      const raw = params.data as { modelId?: unknown } | undefined
      if (raw && typeof raw.modelId === 'string') {
        handleAssignModel(raw.modelId)
      }
    },
    [handleAssignModel]
  )

  const inversionKeySet = useMemo(
    () => new Set(data.dateInversions.map(([c, p]) => `${c}:${p}`)),
    [data.dateInversions]
  )

  const modelTooltipHtml = useCallback(
    (m: UnpackedModel, invertedNote?: string): string => {
      const badge = m.id === modelAId ? ' · [Model A]' : m.id === modelBId ? ' · [Model B]' : ''
      const lines = [
        `<strong>${escapeHtml(m.name)}${badge}</strong>`,
        `${escapeHtml(m.orgName)} · ${escapeHtml(m.familyName)} · ${m.releaseDate} (${m.eraLabel})`,
        `${m.opennessName} · Arch: ${m.architecture ?? 'Undisclosed'}`,
        `Params: ${formatParamsPair(m.paramsTotalB, m.paramsActiveB, m.architecture)} · Ctx: ${formatContextTokens(m.contextWindowTokens)}`,
        `ECI: ${m.eciScore !== null ? m.eciScore.toFixed(1) : '—'} · Evals: ${m.evalCount} · Click → Model ${clickTarget.toUpperCase()}`
      ]
      if (invertedNote) {
        lines.push(`<span style="color:#fbbf24">${escapeHtml(invertedNote)}</span>`)
      }
      return lines.join('<br/>')
    },
    [modelAId, modelBId, clickTarget]
  )

  const { option, csvRows } = useMemo<{
    option: EChartsOption
    csvRows: readonly Record<string, CsvPrimitive>[]
  }>(() => {
    const csv: Record<string, CsvPrimitive>[] = []

    if (treeMode === 'families') {
      const topFamilies = families.slice(0, 16)
      const topIds = new Set(topFamilies.map((f) => f.id))
      const laneLabels = ['Other', ...topFamilies.map((f) => `${f.name} (${f.totalModels})`).reverse()]
      const laneByFamilyId = new Map<string, number>()
      topFamilies.forEach((f, i) => {
        laneByFamilyId.set(f.id, laneLabels.length - 1 - i)
      })
      const getLane = (m: UnpackedModel): number =>
        m.familyId && topIds.has(m.familyId) ? (laneByFamilyId.get(m.familyId) ?? 0) : 0

      const visibleModels = models.filter((m) => matchesOpenness(m, openness))
      const visibleSet = new Set(visibleModels.map((m) => m.idx))

      const spineCoords: Array<{
        coords: [[number, number], [number, number]]
        lineStyle: { color: string; width: number; opacity: number }
      }> = []
      const byLane = new Map<number, UnpackedModel[]>()
      for (const m of models) {
        const lane = getLane(m)
        const list = byLane.get(lane) ?? []
        list.push(m)
        byLane.set(lane, list)
      }
      for (const [lane, list] of byLane.entries()) {
        if (lane === 0 || list.length < 2) continue
        list.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
        const first = list[0]
        const last = list[list.length - 1]
        if (!first || !last) continue
        spineCoords.push({
          coords: [
            [Date.parse(`${first.releaseDate}T00:00:00Z`), lane],
            [Date.parse(`${last.releaseDate}T00:00:00Z`), lane]
          ],
          lineStyle: { color: 'rgba(148,163,184,0.22)', width: 1.5, opacity: 1 }
        })
      }

      const arcCoords: Array<{
        coords: [[number, number], [number, number]]
        lineStyle: { color: string; width: number; type: 'solid' | 'dashed'; curveness: number; opacity: number }
      }> = []
      for (const e of edges) {
        if (!visibleSet.has(e.childIdx) || !visibleSet.has(e.parentIdx)) continue
        const p = models[e.parentIdx]
        const c = models[e.childIdx]
        if (!p || !c) continue
        arcCoords.push({
          coords: [
            [Date.parse(`${p.releaseDate}T00:00:00Z`), getLane(p)],
            [Date.parse(`${c.releaseDate}T00:00:00Z`), getLane(c)]
          ],
          lineStyle: e.isDateInversion
            ? { color: '#fbbf24', width: 1.8, type: 'dashed', curveness: 0.25, opacity: 0.9 }
            : {
                color: e.isCrossFamily ? 'rgba(34,211,238,0.28)' : 'rgba(167,139,250,0.22)',
                width: 1,
                type: 'solid',
                curveness: 0.14,
                opacity: 0.7
              }
        })
      }

      const scatterData = visibleModels.map((m) => {
        const lane = getLane(m)
        const isA = m.id === modelAId
        const isB = m.id === modelBId
        const baseSize = m.tier === 1 ? 12 : m.eciScore !== null ? 8.5 : 6
        csv.push({
          id: m.id,
          name: m.name,
          family: m.familyName,
          org: m.orgName,
          release_date: m.releaseDate,
          era: m.eraLabel,
          openness: m.opennessLabel,
          architecture: m.architecture ?? 'undisclosed',
          eci: m.eciScore
        })
        return {
          name: m.name,
          modelId: m.id,
          modelIdx: m.idx,
          value: [Date.parse(`${m.releaseDate}T00:00:00Z`), lane],
          symbolSize: isA || isB ? Math.max(baseSize + 4, 14) : baseSize,
          itemStyle: {
            color: opennessColorHex(m.opennessCode),
            borderColor: isA ? '#22d3ee' : isB ? '#a78bfa' : m.tier === 1 ? '#f4f4f5' : 'rgba(9,9,11,0.8)',
            borderWidth: isA || isB ? 2.5 : m.tier === 1 ? 1.5 : 0.8,
            opacity: 0.9
          }
        }
      })

      return {
        csvRows: csv,
        option: {
          grid: { left: 165, right: 24, top: 36, bottom: 44 },
          tooltip: {
            trigger: 'item',
            formatter: (param: unknown) => {
              const item = param as { data?: { modelIdx?: number } }
              const m = item.data?.modelIdx !== undefined ? models[item.data.modelIdx] : undefined
              return m ? modelTooltipHtml(m) : ''
            }
          },
          xAxis: {
            type: 'time',
            min: Date.parse('2017-01-01T00:00:00Z'),
            max: Date.parse('2027-02-01T00:00:00Z'),
            splitLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.06)', type: 'dashed' } }
          },
          yAxis: {
            type: 'category',
            data: laneLabels,
            axisLabel: { fontSize: 10, color: '#a1a1aa', width: 150, overflow: 'truncate' },
            splitLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.04)' } }
          },
          dataZoom: [
            { type: 'inside', xAxisIndex: 0 },
            {
              type: 'slider',
              xAxisIndex: 0,
              height: 14,
              bottom: 6,
              borderColor: 'rgba(255,255,255,0.1)',
              fillerColor: 'rgba(34,211,238,0.15)'
            }
          ],
          series: [
            {
              name: 'Family Spine',
              type: 'lines',
              coordinateSystem: 'cartesian2d',
              silent: true,
              z: 1,
              data: spineCoords
            },
            {
              name: 'Parent Links',
              type: 'lines',
              coordinateSystem: 'cartesian2d',
              silent: true,
              z: 2,
              data: arcCoords
            },
            { name: 'Cohort Models', type: 'scatter', z: 4, data: scatterData }
          ]
        }
      }
    }

    // DAG mode
    if (root === 'transformer-2017') {
      const rootModel = modelById.get('google-deepmind/transformer-2017')
      if (rootModel) {
        const buildSubtree = (mIdx: number, visited: Set<number>): TreeNodeData | null => {
          if (visited.has(mIdx)) return null
          const m = models[mIdx]
          if (!m) return null
          visited.add(mIdx)
          const rawChildren = (childrenMap.get(mIdx) ?? [])
            .map((cIdx) => buildSubtree(cIdx, visited))
            .filter((x): x is TreeNodeData => x !== null)
          const isMatch = matchesOpenness(m, openness)
          const isA = m.id === modelAId
          const isB = m.id === modelBId
          const isInvEdge = m.parentIdx >= 0 && inversionKeySet.has(`${m.idx}:${m.parentIdx}`)
          csv.push({
            id: m.id,
            name: m.name,
            org: m.orgName,
            family: m.familyName,
            release_date: m.releaseDate,
            openness: m.opennessLabel,
            depth: m.depth,
            parent_id: m.parentIdx >= 0 ? (models[m.parentIdx]?.id ?? '') : ''
          })
          return {
            name: shortLabel(m.name),
            modelId: m.id,
            modelIdx: m.idx,
            symbolSize: isA || isB ? 14 : m.tier === 1 ? 11 : 8,
            itemStyle: {
              color: isMatch ? opennessColorHex(m.opennessCode) : 'rgba(113,113,122,0.35)',
              borderColor: isA ? '#22d3ee' : isB ? '#a78bfa' : m.tier === 1 ? '#f4f4f5' : '#09090b',
              borderWidth: isA || isB ? 2.5 : 1.2
            },
            ...(isInvEdge ? { lineStyle: { color: '#fbbf24', width: 2, type: 'dashed' as const } } : {}),
            label: { color: isMatch ? '#e4e4e7' : '#71717a', fontWeight: isA || isB || m.tier === 1 ? 600 : 400 },
            children: rawChildren.length > 0 ? rawChildren : undefined
          }
        }
        const treeRoot = buildSubtree(rootModel.idx, new Set<number>())
        if (treeRoot) {
          return {
            csvRows: csv,
            option: {
              tooltip: {
                trigger: 'item',
                triggerOn: 'mousemove',
                formatter: (param: unknown) => {
                  const item = param as { data?: { modelIdx?: number } }
                  const m = item.data?.modelIdx !== undefined ? models[item.data.modelIdx] : undefined
                  if (!m) return ''
                  const isInv = m.parentIdx >= 0 && inversionKeySet.has(`${m.idx}:${m.parentIdx}`)
                  return modelTooltipHtml(
                    m,
                    isInv ? '⚠ Release-date < parent release date (upstream checkpoint inversion)' : undefined
                  )
                }
              },
              series: [
                {
                  type: 'tree',
                  data: [treeRoot],
                  top: '6%',
                  left: '11%',
                  bottom: '6%',
                  right: '18%',
                  orient: 'LR',
                  edgeShape: 'polyline',
                  roam: true,
                  initialTreeDepth: 5,
                  expandAndCollapse: false,
                  lineStyle: { color: 'rgba(148,163,184,0.45)', width: 1.3 },
                  label: {
                    position: 'right',
                    verticalAlign: 'middle',
                    align: 'left',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono'
                  },
                  leaves: { label: { position: 'right', align: 'left', fontSize: 10, fontFamily: 'JetBrains Mono' } }
                }
              ]
            }
          }
        }
      }
    }

    // Topological depth-layered graph for all-roots, tier1-anchors, or family subgraphs
    const selectedIdxSet = new Set<number>()
    let activeEdges: readonly UnpackedEdge[] = []

    if (root === 'all-roots') {
      for (const e of edges) {
        selectedIdxSet.add(e.childIdx)
        selectedIdxSet.add(e.parentIdx)
      }
      activeEdges = edges
    } else if (root === 'tier1-anchors') {
      for (const m of models) {
        if (m.tier === 1) selectedIdxSet.add(m.idx)
      }
      activeEdges = edges.filter((e) => selectedIdxSet.has(e.childIdx) && selectedIdxSet.has(e.parentIdx))
    } else {
      for (const e of edges) {
        const c = models[e.childIdx]
        const p = models[e.parentIdx]
        if (c?.familyId === root || p?.familyId === root) {
          selectedIdxSet.add(e.childIdx)
          selectedIdxSet.add(e.parentIdx)
        }
      }
      activeEdges = edges.filter((e) => selectedIdxSet.has(e.childIdx) && selectedIdxSet.has(e.parentIdx))
    }

    const activeModels = Array.from(selectedIdxSet)
      .map((idx) => models[idx])
      .filter((m): m is UnpackedModel => m !== undefined)

    // Assign topological columns (x = depth) and compact y lanes
    const cols = new Map<number, UnpackedModel[]>()
    const localDepth = new Map<number, number>()
    const localVisiting = new Set<number>()
    const getLocalDepth = (mIdx: number): number => {
      const cached = localDepth.get(mIdx)
      if (cached !== undefined) return cached
      if (localVisiting.has(mIdx)) return 0
      const m = models[mIdx]
      if (!m || m.parentIdx < 0 || !selectedIdxSet.has(m.parentIdx)) {
        localDepth.set(mIdx, 0)
        return 0
      }
      localVisiting.add(mIdx)
      const d = 1 + getLocalDepth(m.parentIdx)
      localVisiting.delete(mIdx)
      localDepth.set(mIdx, d)
      return d
    }

    for (const m of activeModels) {
      const d = getLocalDepth(m.idx)
      const list = cols.get(d) ?? []
      list.push(m)
      cols.set(d, list)
    }

    const maxColLen = Math.max(1, ...Array.from(cols.values()).map((c) => c.length))
    const nodes = activeModels.flatMap((m) => {
      const col = getLocalDepth(m.idx)
      const colItems = (cols.get(col) ?? []).sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
      const rowPos = colItems.findIndex((x) => x.idx === m.idx)
      const spreadY = maxColLen <= 12 ? 54 : 28
      const offsetY = (rowPos - (colItems.length - 1) / 2) * spreadY
      const isMatch = matchesOpenness(m, openness)
      const isA = m.id === modelAId
      const isB = m.id === modelBId
      csv.push({
        id: m.id,
        name: m.name,
        org: m.orgName,
        family: m.familyName,
        release_date: m.releaseDate,
        openness: m.opennessLabel,
        depth: col,
        parent_id: m.parentIdx >= 0 ? (models[m.parentIdx]?.id ?? '') : ''
      })
      return [
        {
          name: m.id,
          modelId: m.id,
          modelIdx: m.idx,
          x: col * 200,
          y: offsetY,
          symbolSize: isA || isB ? 16 : m.tier === 1 ? 12 : root === 'all-roots' ? 7 : 10,
          itemStyle: {
            color: isMatch ? opennessColorHex(m.opennessCode) : 'rgba(113,113,122,0.28)',
            borderColor: isA ? '#22d3ee' : isB ? '#a78bfa' : m.tier === 1 ? '#f4f4f5' : '#09090b',
            borderWidth: isA || isB ? 2.5 : m.tier === 1 ? 1.5 : 0.8
          },
          label: {
            show: root !== 'all-roots' || m.tier === 1 || isA || isB,
            position: 'right' as const,
            formatter: () => shortLabel(m.name),
            fontSize: 9.5,
            fontFamily: 'JetBrains Mono',
            color: isMatch ? '#e4e4e7' : '#71717a'
          }
        }
      ]
    })

    const links = activeEdges.map((e) => ({
      source: e.parentId,
      target: e.childId,
      edgeMeta: e,
      lineStyle: e.isDateInversion
        ? { color: '#fbbf24', width: 2.2, type: 'dashed' as const, curveness: 0.14 }
        : {
            color: e.isCrossOrg ? 'rgba(34,211,238,0.45)' : 'rgba(148,163,184,0.35)',
            width: e.isCrossOrg ? 1.3 : 1,
            type: 'solid' as const,
            curveness: 0.08
          }
    }))

    return {
      csvRows: csv,
      option: {
        tooltip: {
          trigger: 'item',
          formatter: (param: unknown) => {
            const p = param as { dataType?: string; data?: { modelIdx?: number; edgeMeta?: UnpackedEdge } }
            if (p.dataType === 'edge' && p.data?.edgeMeta) {
              const e = p.data.edgeMeta
              return [
                `<strong>${escapeHtml(e.parentName)} → ${escapeHtml(e.childName)}</strong>`,
                `${e.parentDate} → ${e.childDate}`,
                `${e.isCrossOrg ? 'Cross-org' : 'Intra-org'} · ${e.isCrossFamily ? 'Cross-family' : 'Intra-family'}`,
                ...(e.isDateInversion
                  ? ['<span style="color:#fbbf24">⚠ Date inversion: child release date precedes parent</span>']
                  : [])
              ].join('<br/>')
            }
            const m = p.data?.modelIdx !== undefined ? models[p.data.modelIdx] : undefined
            return m ? modelTooltipHtml(m) : ''
          }
        },
        series: [
          {
            type: 'graph',
            layout: 'none',
            roam: true,
            edgeSymbol: ['none', 'arrow'],
            edgeSymbolSize: [0, 6],
            data: nodes,
            links,
            emphasis: { focus: 'adjacency', lineStyle: { width: 2.5 } }
          }
        ]
      }
    }
  }, [
    treeMode,
    root,
    openness,
    modelAId,
    modelBId,
    models,
    families,
    edges,
    childrenMap,
    modelById,
    inversionKeySet,
    modelTooltipHtml
  ])

  const modelA = modelById.get(modelAId)
  const modelB = modelById.get(modelBId)

  const subtitle =
    treeMode === 'dag'
      ? `${data.meta.explicitEdgeCount} explicit edges · ${data.meta.dagRootCount} roots · max depth ${data.meta.dagMaxDepth} · 3 amber dashed date inversions`
      : `Top 16 families + Other (2017–2026+) · ${data.meta.cohortCount} cohort models · scroll/zoom horizontally`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/70 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Genealogy view mode">
            {TREE_MODES.map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={treeMode === m}
                className={`tab font-mono-tabular text-[10px] uppercase ${treeMode === m ? 'tab-active text-primary' : 'text-base-content/60'}`}
                onClick={() => {
                  setTreeMode(m)
                  writeLineageParams({ treeMode: m })
                }}
              >
                {m === 'dag' ? 'DAG Tree' : 'Family Timeline'}
              </button>
            ))}
          </div>

          {treeMode === 'dag' && (
            <select
              className="select select-xs font-mono-tabular border-base-content/15 bg-base-300/80 text-[11px]"
              aria-label="Select genealogy root"
              value={root}
              onChange={(e) => {
                setRoot(e.target.value)
                writeLineageParams({ root: e.target.value })
              }}
            >
              {rootOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <fieldset className="flex items-center gap-1 border-0 p-0" aria-label="Filter by openness tier">
            {OPENNESS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-xs font-mono-tabular text-[10px] ${
                  openness === f
                    ? 'btn-outline border-primary/60 text-primary'
                    : 'btn-ghost border border-base-content/10 text-base-content/60'
                }`}
                onClick={() => {
                  setOpenness(f)
                  writeLineageParams({ openness: f })
                }}
              >
                {f === 'all' ? 'All' : f}
              </button>
            ))}
          </fieldset>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <fieldset className="join border-0 p-0" aria-label="Node click assignment target">
            <button
              type="button"
              className={`btn btn-xs join-item font-mono-tabular text-[10px] ${clickTarget === 'a' ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/60'}`}
              onClick={() => setClickTarget('a')}
            >
              Click → A
            </button>
            <button
              type="button"
              className={`btn btn-xs join-item font-mono-tabular text-[10px] ${clickTarget === 'b' ? 'btn-secondary' : 'btn-ghost border border-base-content/15 text-base-content/60'}`}
              onClick={() => setClickTarget('b')}
            >
              Click → B
            </button>
          </fieldset>
          <span className="font-mono-tabular hidden text-[10px] text-base-content/60 lg:inline">
            <span className="text-primary">A:</span> {shortLabel(modelA?.name ?? modelAId)} ·{' '}
            <span className="text-secondary">B:</span> {shortLabel(modelB?.name ?? modelBId)}
          </span>
        </div>
      </div>

      <HudChart
        title={
          treeMode === 'dag' ? 'Explicit Model Genealogy DAG (2017–2026+)' : 'Family Chronology Swimlane (2017–2026+)'
        }
        subtitle={subtitle}
        sourceBadge="models + models_tier2"
        heightPx={460}
        option={option}
        csvRows={csvRows}
        csvFilename={`lineage-${treeMode}-${root}.csv`}
        ariaLabel="Interactive 2017 to 2026+ model lineage tree and family timeline"
        onChartClick={handleChartClick}
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-3 px-1 text-[10px] text-base-content/55">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#fb7185]" /> L0 Closed
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#fbbf24]" /> L1 Restricted
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#34d399]" /> L2 Permissive
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#22d3ee]" /> L4 Open Science
        </span>
        <span className="inline-flex items-center gap-1 text-warning">
          - - - Amber dashed = {data.meta.dateInversionCount} upstream date inversions
        </span>
      </div>
    </div>
  )
}
