import type { EvolutionaryPayload } from '@data/builders/evolutionary'
import { useEffect, useState } from 'react'
import { AccountabilityForecastDeck } from './AccountabilityForecastDeck'
import { EquilibriaLedgerDeck } from './EquilibriaLedgerDeck'
import { EvolutionaryExplorerTable } from './EvolutionaryExplorerTable'
import { presetToSimState } from './evolutionary-engine'
import { NeuromodulatoryCircuitsDeck } from './NeuromodulatoryCircuitsDeck'
import { ReplicatorSimulatorDeck } from './ReplicatorSimulatorDeck'
import {
  dispatchEvolutionaryCircuitSelect,
  dispatchEvolutionarySectionChange,
  EVOLUTIONARY_CASE_EVENT,
  EVOLUTIONARY_CIRCUIT_EVENT,
  EVOLUTIONARY_SECTION_EVENT,
  EVOLUTIONARY_SECTIONS,
  EVOLUTIONARY_SIM_EVENT,
  type EvolutionaryCaseFilterPatch,
  type EvolutionarySection,
  type EvolutionarySimState,
  readFreeTextParam,
  readSimStateFromUrl,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface EvolutionaryBelowFoldDeckProps {
  readonly data: EvolutionaryPayload
}

export const EvolutionaryBelowFoldDeck = ({ data }: EvolutionaryBelowFoldDeckProps) => {
  const defaultCircuitId = data.loops[0]?.[0] ?? ''
  const defaultCaseId = data.cases[0]?.[0] ?? ''

  const [section, setSection] = useState<EvolutionarySection>('simulator')
  const [simState, setSimState] = useState<EvolutionarySimState>(() => presetToSimState('scen4'))
  const [selectedCircuitId, setSelectedCircuitId] = useState(defaultCircuitId)
  const [selectedCaseId, setSelectedCaseId] = useState(defaultCaseId)
  const [scaleFilter, setScaleFilter] = useState('all')
  const [polarityFilter, setPolarityFilter] = useState('all')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', EVOLUTIONARY_SECTIONS, 'simulator'))
      const circ = readFreeTextParam(params, 'circuit', defaultCircuitId)
      if (circ) setSelectedCircuitId(circ)
      const cId = readFreeTextParam(params, 'caseId', defaultCaseId)
      if (cId) setSelectedCaseId(cId)
      setScaleFilter(readFreeTextParam(params, 'scale', 'all'))
      setPolarityFilter(readFreeTextParam(params, 'polarity', 'all'))
      setSimState(readSimStateFromUrl(params, presetToSimState))
    }
    const onSection = (event: Event): void => {
      const custom = event as CustomEvent<EvolutionarySection>
      if (custom.detail && (EVOLUTIONARY_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    const onCircuit = (event: Event): void => {
      const custom = event as CustomEvent<string>
      if (custom.detail) setSelectedCircuitId(custom.detail)
    }
    const onCase = (event: Event): void => {
      const custom = event as CustomEvent<EvolutionaryCaseFilterPatch>
      const p = custom.detail
      if (!p) return
      if (p.scale !== undefined) setScaleFilter(p.scale)
      if (p.polarity !== undefined) setPolarityFilter(p.polarity)
      if (p.caseId !== undefined) setSelectedCaseId(p.caseId)
    }
    const onSim = (event: Event): void => {
      const custom = event as CustomEvent<EvolutionarySimState>
      if (custom.detail) setSimState(custom.detail)
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(EVOLUTIONARY_SECTION_EVENT, onSection)
    window.addEventListener(EVOLUTIONARY_CIRCUIT_EVENT, onCircuit)
    window.addEventListener(EVOLUTIONARY_CASE_EVENT, onCase)
    window.addEventListener(EVOLUTIONARY_SIM_EVENT, onSim)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(EVOLUTIONARY_SECTION_EVENT, onSection)
      window.removeEventListener(EVOLUTIONARY_CIRCUIT_EVENT, onCircuit)
      window.removeEventListener(EVOLUTIONARY_CASE_EVENT, onCase)
      window.removeEventListener(EVOLUTIONARY_SIM_EVENT, onSim)
    }
  }, [defaultCaseId, defaultCircuitId])

  const handleSelectCircuit = (id: string): void => {
    setSelectedCircuitId(id)
    writeUrlParam('circuit', id, '')
    dispatchEvolutionaryCircuitSelect(id)
  }

  const handleJumpToCircuit = (id: string): void => {
    handleSelectCircuit(id)
    setSection('circuits')
    writeUrlParam('section', 'circuits', 'simulator')
    dispatchEvolutionarySectionChange('circuits')
  }

  const handleFilterChange = (patch: EvolutionaryCaseFilterPatch): void => {
    if (patch.scale !== undefined) {
      setScaleFilter(patch.scale)
      writeUrlParam('scale', patch.scale, 'all')
    }
    if (patch.polarity !== undefined) {
      setPolarityFilter(patch.polarity)
      writeUrlParam('polarity', patch.polarity, 'all')
    }
    if (patch.caseId !== undefined) {
      setSelectedCaseId(patch.caseId)
      writeUrlParam('caseId', patch.caseId, '')
    }
  }

  const handleJumpToCase = (caseId: string): void => {
    handleFilterChange({ caseId })
    setSection('equilibria')
    writeUrlParam('section', 'equilibria', 'simulator')
    dispatchEvolutionarySectionChange('equilibria')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[460px]">
        {section === 'simulator' && (
          <ReplicatorSimulatorDeck data={data} simState={simState} onSimStateChange={setSimState} />
        )}
        {section === 'circuits' && (
          <NeuromodulatoryCircuitsDeck
            data={data}
            selectedCircuitId={selectedCircuitId}
            onSelectCircuit={handleSelectCircuit}
          />
        )}
        {section === 'equilibria' && (
          <EquilibriaLedgerDeck
            data={data}
            scaleFilter={scaleFilter}
            polarityFilter={polarityFilter}
            selectedCaseId={selectedCaseId}
            onFilterChange={handleFilterChange}
          />
        )}
        {section === 'accountability' && <AccountabilityForecastDeck data={data} />}
      </div>

      <div className="min-h-[420px]">
        <EvolutionaryExplorerTable
          data={data}
          section={section}
          onSelectCase={handleJumpToCase}
          onSelectCircuit={handleJumpToCircuit}
        />
      </div>
    </div>
  )
}
