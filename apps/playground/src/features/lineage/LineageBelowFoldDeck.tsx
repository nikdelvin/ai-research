import type { LineagePayload } from '@data/builders/lineage'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArchitectureMixChart } from './ArchitectureMixChart'
import { unpackEdges, unpackFamilies, unpackLineageModels } from './diff-engine'
import { EvalParityChart } from './EvalParityChart'
import { LineageCatalogTable } from './LineageCatalogTable'
import { ModelDiffPanel } from './ModelDiffPanel'
import { MoeSparsityContextChart } from './MoeSparsityContextChart'
import {
  type ArchChartMode,
  type CatalogTab,
  DEFAULT_MODEL_A,
  DEFAULT_MODEL_B,
  type EvalMatchMode,
  type IndepFilter,
  LINEAGE_SYNC_EVENT,
  readLineageUrlState
} from './url-state'

interface LineageBelowFoldDeckProps {
  readonly data: LineagePayload
}

export const LineageBelowFoldDeck = ({ data }: LineageBelowFoldDeckProps) => {
  const models = useMemo(() => unpackLineageModels(data), [data])
  const families = useMemo(() => unpackFamilies(data), [data])
  const edges = useMemo(() => unpackEdges(data, models), [data, models])

  const modelById = useMemo(() => new Map(models.map((m) => [m.id, m])), [models])
  const validModelIds = useMemo(() => new Set(models.map((m) => m.id)), [models])

  const [modelAId, setModelAId] = useState<string>(DEFAULT_MODEL_A)
  const [modelBId, setModelBId] = useState<string>(DEFAULT_MODEL_B)
  const [match, setMatch] = useState<EvalMatchMode>('strict')
  const [indep, setIndep] = useState<IndepFilter>('1')
  const [archChart, setArchChart] = useState<ArchChartMode>('moe')
  const [tab, setTab] = useState<CatalogTab>('models')

  const syncFromUrl = useCallback(() => {
    const state = readLineageUrlState(new URLSearchParams(window.location.search), validModelIds)
    setModelAId(state.a)
    setModelBId(state.b)
    setMatch(state.match)
    setIndep(state.indep)
    setArchChart(state.archChart)
    setTab(state.tab)
  }, [validModelIds])

  useEffect(() => {
    syncFromUrl()
    window.addEventListener(LINEAGE_SYNC_EVENT, syncFromUrl)
    return () => window.removeEventListener(LINEAGE_SYNC_EVENT, syncFromUrl)
  }, [syncFromUrl])

  const modelA = modelById.get(modelAId)
  const modelB = modelById.get(modelBId)

  return (
    <div className="flex flex-col gap-5">
      <div id="diff-workbench" className="grid grid-cols-1 gap-4 scroll-mt-16">
        <div className="min-h-[420px]">
          <ModelDiffPanel data={data} models={models} modelA={modelA} modelB={modelB} />
        </div>
        <div className="min-h-[440px]">
          <EvalParityChart data={data} modelA={modelA} modelB={modelB} match={match} indep={indep} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="min-h-[432px]">
          <ArchitectureMixChart data={data} />
        </div>
        <div className="min-h-[432px]">
          <MoeSparsityContextChart data={data} archChart={archChart} />
        </div>
      </div>

      <div className="min-h-[320px]">
        <LineageCatalogTable
          data={data}
          models={models}
          families={families}
          edges={edges}
          tab={tab}
          modelAId={modelAId}
          modelBId={modelBId}
        />
      </div>
    </div>
  )
}
