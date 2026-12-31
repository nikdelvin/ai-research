import type { MacroPayload } from '@data/builders/macro'
import { useEffect, useState } from 'react'
import { CapitalCreditForensicsCharts } from './CapitalCreditForensicsCharts'
import { GeopoliticsLongDureeCharts } from './GeopoliticsLongDureeCharts'
import { InfraGridDcCharts } from './InfraGridDcCharts'
import { MacroExplorerTable } from './MacroExplorerTable'
import { MACRO_SECTION_EVENT, MACRO_SECTIONS, type MacroSection, readUrlParam } from './url-state'

interface MacroBelowFoldDeckProps {
  readonly data: MacroPayload
}

export const MacroBelowFoldDeck = ({ data }: MacroBelowFoldDeckProps) => {
  const [section, setSection] = useState<MacroSection>('infra')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', MACRO_SECTIONS, 'infra'))
    }
    const handleSectionEvent = (event: Event): void => {
      const custom = event as CustomEvent<MacroSection>
      if (custom.detail && (MACRO_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(MACRO_SECTION_EVENT, handleSectionEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(MACRO_SECTION_EVENT, handleSectionEvent)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[430px]">
        {section === 'infra' && <InfraGridDcCharts data={data} />}
        {section === 'capital' && <CapitalCreditForensicsCharts data={data} />}
        {section === 'geopolitics' && <GeopoliticsLongDureeCharts data={data} />}
      </div>

      <div className="min-h-[420px]">
        <MacroExplorerTable data={data} section={section} />
      </div>
    </div>
  )
}
