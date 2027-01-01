import type { MethodologyPayload } from '@data/builders/methodology'
import { useEffect, useMemo, useState } from 'react'
import { ComputeQuotaDeck } from './ComputeQuotaDeck'
import { CorpusCrawlPrismaDeck } from './CorpusCrawlPrismaDeck'
import { GovernanceDecisionsDeck } from './GovernanceDecisionsDeck'
import { MethodologyExplorerTable } from './MethodologyExplorerTable'
import { unpackSessions } from './methodology-engine'
import { QaConvergenceDeck } from './QaConvergenceDeck'
import {
  METHODOLOGY_CAP_EVENT,
  METHODOLOGY_SECTION_EVENT,
  METHODOLOGY_SECTIONS,
  METHODOLOGY_TABLE_TABS,
  type MethodologySection,
  type MethodologyTableTab,
  readUrlParam,
  SECTION_DEFAULT_TABLE,
  TURN_GAP_CAPS,
  type TurnGapCap
} from './url-state'

interface MethodologyBelowFoldDeckProps {
  readonly data: MethodologyPayload
}

export const MethodologyBelowFoldDeck = ({ data }: MethodologyBelowFoldDeckProps) => {
  const [section, setSection] = useState<MethodologySection>('compute')
  const [cap, setCap] = useState<TurnGapCap>('180')
  const [tab, setTab] = useState<MethodologyTableTab>('sessions')

  const sessions = useMemo(() => unpackSessions(data), [data])

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      const sec = readUrlParam(p, 'section', METHODOLOGY_SECTIONS, 'compute')
      setSection(sec)
      setCap(readUrlParam(p, 'cap', TURN_GAP_CAPS, '180'))
      setTab(readUrlParam(p, 'tab', METHODOLOGY_TABLE_TABS, SECTION_DEFAULT_TABLE[sec]))
    }

    const onSec = (e: Event): void => {
      const next = (e as CustomEvent<MethodologySection>).detail
      if (next && (METHODOLOGY_SECTIONS as readonly string[]).includes(next)) {
        setSection(next)
        setTab(SECTION_DEFAULT_TABLE[next])
      }
    }
    const onCap = (e: Event): void => {
      const next = (e as CustomEvent<TurnGapCap>).detail
      if (next && (TURN_GAP_CAPS as readonly string[]).includes(next)) {
        setCap(next)
      }
    }

    sync()
    document.addEventListener('astro:page-load', sync)
    window.addEventListener(METHODOLOGY_SECTION_EVENT, onSec)
    window.addEventListener(METHODOLOGY_CAP_EVENT, onCap)
    return () => {
      document.removeEventListener('astro:page-load', sync)
      window.removeEventListener(METHODOLOGY_SECTION_EVENT, onSec)
      window.removeEventListener(METHODOLOGY_CAP_EVENT, onCap)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[260px]">
        {section === 'compute' && <ComputeQuotaDeck data={data} sessions={sessions} cap={cap} />}
        {section === 'corpus' && <CorpusCrawlPrismaDeck data={data} />}
        {section === 'qa' && <QaConvergenceDeck data={data} />}
        {section === 'governance' && <GovernanceDecisionsDeck data={data} />}
      </div>

      <MethodologyExplorerTable data={data} sessions={sessions} cap={cap} tab={tab} onTabChange={setTab} />
    </div>
  )
}
