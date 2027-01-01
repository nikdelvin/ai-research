import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { useEffect, useState } from 'react'
import { MonetizationFlowDeck } from './MonetizationFlowDeck'
import { OwnershipTrackerDeck } from './OwnershipTrackerDeck'
import { SoftwareHistoryExplorerTable } from './SoftwareHistoryExplorerTable'
import { SupplyCensusDeck } from './SupplyCensusDeck'
import { SurvivalCurvesDeck } from './SurvivalCurvesDeck'
import { DEFAULT_SUPPLY_METRIC } from './software-history-engine'
import {
  type EventSelectDetail,
  MB_MODES,
  type MbMode,
  PSI_VALUES,
  type PsiParam,
  readFreeTextParam,
  readUrlParam,
  SOFTWARE_EVENT_SELECT,
  SOFTWARE_PRODUCT_EVENT,
  SOFTWARE_SECTION_EVENT,
  SOFTWARE_SECTIONS,
  SOFTWARE_SUPPLY_EVENT,
  type SoftwareSection,
  type SupplySelectDetail
} from './url-state'

interface SoftwareHistoryBelowFoldDeckProps {
  readonly data: SoftwareHistoryPayload
}

export const SoftwareHistoryBelowFoldDeck = ({ data }: SoftwareHistoryBelowFoldDeckProps) => {
  const [section, setSection] = useState<SoftwareSection>('supply')
  const [selectedLayer, setSelectedLayer] = useState('all')
  const [selectedRegistry, setSelectedRegistry] = useState('all')
  const [selectedMetric, setSelectedMetric] = useState(DEFAULT_SUPPLY_METRIC)
  const [jurisdictionFilter, setJurisdictionFilter] = useState('all')
  const [regimeFilter, setRegimeFilter] = useState('all')
  const [psi, setPsi] = useState<PsiParam>('1')
  const [mbMode, setMbMode] = useState<MbMode>('dated98')
  const [pricingPreset, setPricingPreset] = useState<'all' | 'dated' | 'narrow' | 'broad' | 'seatToUsage'>('all')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', SOFTWARE_SECTIONS, 'supply'))
      setSelectedLayer(readFreeTextParam(params, 'layer', 'all'))
      setSelectedRegistry(readFreeTextParam(params, 'registry', 'all'))
      setSelectedMetric(readFreeTextParam(params, 'metric', DEFAULT_SUPPLY_METRIC))
      setJurisdictionFilter(readFreeTextParam(params, 'jurisdiction', 'all'))
      setRegimeFilter(readFreeTextParam(params, 'regime', 'all'))
      setPsi(readUrlParam(params, 'psi', PSI_VALUES, '1'))
      setMbMode(readUrlParam(params, 'mbMode', MB_MODES, 'dated98'))
    }
    const onSection = (e: Event): void => {
      const detail = (e as CustomEvent<SoftwareSection>).detail
      if (detail && (SOFTWARE_SECTIONS as readonly string[]).includes(detail)) {
        setSection(detail)
      }
    }
    const onSupply = (e: Event): void => {
      const d = (e as CustomEvent<SupplySelectDetail>).detail
      if (!d) return
      if (d.layer !== undefined) setSelectedLayer(d.layer)
      if (d.registry !== undefined) setSelectedRegistry(d.registry)
      if (d.metric !== undefined) setSelectedMetric(d.metric)
    }
    const onProduct = (): void => {
      // Handled via URL and section switches
    }
    const onEvent = (e: Event): void => {
      const d = (e as CustomEvent<EventSelectDetail>).detail
      if (!d) return
      if (d.jurisdiction !== undefined) setJurisdictionFilter(d.jurisdiction)
      if (d.regime !== undefined) setRegimeFilter(d.regime)
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(SOFTWARE_SECTION_EVENT, onSection)
    window.addEventListener(SOFTWARE_SUPPLY_EVENT, onSupply)
    window.addEventListener(SOFTWARE_PRODUCT_EVENT, onProduct)
    window.addEventListener(SOFTWARE_EVENT_SELECT, onEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(SOFTWARE_SECTION_EVENT, onSection)
      window.removeEventListener(SOFTWARE_SUPPLY_EVENT, onSupply)
      window.removeEventListener(SOFTWARE_PRODUCT_EVENT, onProduct)
      window.removeEventListener(SOFTWARE_EVENT_SELECT, onEvent)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[460px]">
        {section === 'supply' && (
          <SupplyCensusDeck
            data={data}
            selectedLayer={selectedLayer}
            selectedRegistry={selectedRegistry}
            selectedMetric={selectedMetric}
            onSelectSupply={(patch) => {
              if (patch.layer !== undefined) setSelectedLayer(patch.layer)
              if (patch.registry !== undefined) setSelectedRegistry(patch.registry)
              if (patch.metric !== undefined) setSelectedMetric(patch.metric)
            }}
          />
        )}
        {section === 'survival' && <SurvivalCurvesDeck data={data} psi={psi} onPsiChange={setPsi} />}
        {section === 'monetization' && (
          <MonetizationFlowDeck
            data={data}
            mbMode={mbMode}
            onMbModeChange={setMbMode}
            onFilterPricingPreset={setPricingPreset}
          />
        )}
        {section === 'ownership' && (
          <OwnershipTrackerDeck
            data={data}
            jurisdictionFilter={jurisdictionFilter}
            regimeFilter={regimeFilter}
            onFilterChange={(patch) => {
              if (patch.jurisdiction !== undefined) setJurisdictionFilter(patch.jurisdiction)
              if (patch.regime !== undefined) setRegimeFilter(patch.regime)
            }}
          />
        )}
      </div>

      <div className="min-h-[420px]">
        <SoftwareHistoryExplorerTable
          data={data}
          section={section}
          pricingPreset={pricingPreset}
          selectedLayer={selectedLayer}
          selectedRegistry={selectedRegistry}
          jurisdictionFilter={jurisdictionFilter}
          regimeFilter={regimeFilter}
        />
      </div>
    </div>
  )
}
