import type { RoboticsPayload } from '@data/builders/robotics'
import { useEffect, useState } from 'react'
import { DualFrontSimulatorDeck } from './DualFrontSimulatorDeck'
import { RoboticsExplorerTable } from './RoboticsExplorerTable'
import { ScalingSpofDeck } from './ScalingSpofDeck'
import { TcoBreakevenDeck } from './TcoBreakevenDeck'
import { ROBOTICS_SECTION_EVENT, ROBOTICS_SECTIONS, type RoboticsSection, readUrlParam } from './url-state'
import { VlaMoravecDeck } from './VlaMoravecDeck'

interface RoboticsBelowFoldDeckProps {
  readonly data: RoboticsPayload
}

export const RoboticsBelowFoldDeck = ({ data }: RoboticsBelowFoldDeckProps) => {
  const [section, setSection] = useState<RoboticsSection>('scaling')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', ROBOTICS_SECTIONS, 'scaling'))
    }
    const handleSectionEvent = (event: Event): void => {
      const custom = event as CustomEvent<RoboticsSection>
      if (custom.detail && (ROBOTICS_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(ROBOTICS_SECTION_EVENT, handleSectionEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(ROBOTICS_SECTION_EVENT, handleSectionEvent)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[430px]">
        {section === 'scaling' && <ScalingSpofDeck data={data} />}
        {section === 'vla' && <VlaMoravecDeck data={data} />}
        {section === 'tco' && <TcoBreakevenDeck data={data} />}
        {section === 'dualfront' && <DualFrontSimulatorDeck data={data} />}
      </div>

      <div className="min-h-[420px]">
        <RoboticsExplorerTable data={data} section={section} />
      </div>
    </div>
  )
}
