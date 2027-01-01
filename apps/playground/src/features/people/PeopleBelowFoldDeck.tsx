import type { PeoplePayload } from '@data/builders/people'
import { useEffect, useState } from 'react'
import { AgencyCounterfactualDeck } from './AgencyCounterfactualDeck'
import { BiographyDossierDeck } from './BiographyDossierDeck'
import { NetworkReconsolidationDeck } from './NetworkReconsolidationDeck'
import { PeopleExplorerTable } from './PeopleExplorerTable'
import { StanceTimelineDeck } from './StanceTimelineDeck'
import {
  dispatchPeopleFigureSelect,
  dispatchPeopleSectionChange,
  PEOPLE_FIGURE_EVENT,
  PEOPLE_SECTION_EVENT,
  PEOPLE_SECTIONS,
  type PeopleSection,
  readFreeTextParam,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface PeopleBelowFoldDeckProps {
  readonly data: PeoplePayload
}

export const PeopleBelowFoldDeck = ({ data }: PeopleBelowFoldDeckProps) => {
  const [section, setSection] = useState<PeopleSection>('network')
  const [selectedFigureId, setSelectedFigureId] = useState<string>('sam-altman')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', PEOPLE_SECTIONS, 'network'))
      const fig = readFreeTextParam(params, 'figure', 'sam-altman')
      if (data.dicts.figs.includes(fig)) setSelectedFigureId(fig)
    }
    const handleSectionEvent = (event: Event): void => {
      const custom = event as CustomEvent<PeopleSection>
      if (custom.detail && (PEOPLE_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    const handleFigureEvent = (event: Event): void => {
      const custom = event as CustomEvent<string>
      if (custom.detail && data.dicts.figs.includes(custom.detail)) {
        setSelectedFigureId(custom.detail)
      }
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(PEOPLE_SECTION_EVENT, handleSectionEvent)
    window.addEventListener(PEOPLE_FIGURE_EVENT, handleFigureEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(PEOPLE_SECTION_EVENT, handleSectionEvent)
      window.removeEventListener(PEOPLE_FIGURE_EVENT, handleFigureEvent)
    }
  }, [data.dicts.figs])

  const handleSelectFigure = (id: string): void => {
    if (!data.dicts.figs.includes(id)) return
    setSelectedFigureId(id)
    writeUrlParam('figure', id, 'sam-altman')
    dispatchPeopleFigureSelect(id)
  }

  const handleJumpToDossier = (id: string): void => {
    handleSelectFigure(id)
    setSection('dossiers')
    writeUrlParam('section', 'dossiers', 'network')
    dispatchPeopleSectionChange('dossiers')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[440px]">
        {section === 'network' && (
          <NetworkReconsolidationDeck
            data={data}
            selectedFigureId={selectedFigureId}
            onSelectFigure={handleSelectFigure}
          />
        )}
        {section === 'dossiers' && (
          <BiographyDossierDeck data={data} selectedFigureId={selectedFigureId} onSelectFigure={handleSelectFigure} />
        )}
        {section === 'shifts' && <StanceTimelineDeck data={data} onSelectFigure={handleJumpToDossier} />}
        {section === 'agency' && <AgencyCounterfactualDeck data={data} onJumpToDossier={handleJumpToDossier} />}
      </div>

      <div className="min-h-[420px]">
        <PeopleExplorerTable data={data} section={section} onSelectFigure={handleJumpToDossier} />
      </div>
    </div>
  )
}
