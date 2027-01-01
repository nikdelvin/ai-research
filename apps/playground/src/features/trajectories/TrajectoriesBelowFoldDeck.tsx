import type { TrajectoriesPayload } from '@data/builders/trajectories'
import { useEffect, useState } from 'react'
import { BlockersRegimesDeck } from './BlockersRegimesDeck'
import { ClaimAuditDeck } from './ClaimAuditDeck'
import { ForecastCalibrationDeck } from './ForecastCalibrationDeck'
import { SecurityMatrixDeck } from './SecurityMatrixDeck'
import { TrajectoriesExplorerTable } from './TrajectoriesExplorerTable'
import { readUrlParam, TRAJ_SECTION_EVENT, TRAJ_SECTIONS, type TrajSection } from './url-state'

interface TrajectoriesBelowFoldDeckProps {
  readonly data: TrajectoriesPayload
}

export const TrajectoriesBelowFoldDeck = ({ data }: TrajectoriesBelowFoldDeckProps) => {
  const [section, setSection] = useState<TrajSection>('blockers')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', TRAJ_SECTIONS, 'blockers'))
    }
    const handleSectionEvent = (event: Event): void => {
      const custom = event as CustomEvent<TrajSection>
      if (custom.detail && (TRAJ_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(TRAJ_SECTION_EVENT, handleSectionEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(TRAJ_SECTION_EVENT, handleSectionEvent)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[430px]">
        {section === 'blockers' && <BlockersRegimesDeck data={data} />}
        {section === 'security' && <SecurityMatrixDeck data={data} />}
        {section === 'audits' && <ClaimAuditDeck data={data} />}
        {section === 'forecasts' && <ForecastCalibrationDeck data={data} />}
      </div>

      <div className="min-h-[420px]">
        <TrajectoriesExplorerTable data={data} section={section} />
      </div>
    </div>
  )
}
