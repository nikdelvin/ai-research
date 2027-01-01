import type { CognitionPayload } from '@data/builders/cognition'
import { useEffect, useState } from 'react'
import { BandwidthAtlasDeck } from './BandwidthAtlasDeck'
import { CognitionExplorerTable } from './CognitionExplorerTable'
import { GenomicRecyclingDeck } from './GenomicRecyclingDeck'
import { MoravecLawDeck } from './MoravecLawDeck'
import { ProstheticsForecastDeck } from './ProstheticsForecastDeck'
import {
  BITS_PER_TOK_OPTIONS,
  type BitsPerTokOption,
  COGNITION_PARAMS_EVENT,
  COGNITION_SECTION_EVENT,
  COGNITION_SECTIONS,
  COGNITION_SUBSYSTEM_EVENT,
  type CognitionParamPatch,
  type CognitionSection,
  DNA_DENOM_KEYS,
  type DnaDenomKey,
  dispatchCognitionSectionChange,
  dispatchCognitionSubsystemSelect,
  ONSET_BOUNDS,
  type OnsetBound,
  readClampedNumberParam,
  readFreeTextParam,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface CognitionBelowFoldDeckProps {
  readonly data: CognitionPayload
}

export const CognitionBelowFoldDeck = ({ data }: CognitionBelowFoldDeckProps) => {
  const defaultSubId = data.dicts.subIds[0] ?? 'sub-chemosensory-olfaction-gustation'
  const [section, setSection] = useState<CognitionSection>('moravec')
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<string>(defaultSubId)
  const [onsetBound, setOnsetBound] = useState<OnsetBound>('mid')
  const [bitsPerTok, setBitsPerTok] = useState<BitsPerTokOption>('5.5')
  const [pueMult, setPueMult] = useState<number>(1.0)
  const [dnaDenom, setDnaDenom] = useState<DnaDenomKey>('raw_t2t')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', COGNITION_SECTIONS, 'moravec'))
      const subParam = readFreeTextParam(params, 'subsystem', defaultSubId)
      if (data.dicts.subIds.includes(subParam)) setSelectedSubsystemId(subParam)
      setOnsetBound(readUrlParam(params, 'onsetBound', ONSET_BOUNDS, 'mid'))
      setBitsPerTok(readUrlParam(params, 'bitsPerTok', BITS_PER_TOK_OPTIONS, '5.5'))
      setPueMult(readClampedNumberParam(params, 'pueMult', 1.0, 2.5, 1.0))
      setDnaDenom(readUrlParam(params, 'dnaDenom', DNA_DENOM_KEYS, 'raw_t2t'))
    }
    const handleSectionEvent = (event: Event): void => {
      const custom = event as CustomEvent<CognitionSection>
      if (custom.detail && (COGNITION_SECTIONS as readonly string[]).includes(custom.detail)) {
        setSection(custom.detail)
      }
    }
    const handleSubEvent = (event: Event): void => {
      const custom = event as CustomEvent<string>
      if (custom.detail && data.dicts.subIds.includes(custom.detail)) {
        setSelectedSubsystemId(custom.detail)
      }
    }
    const handleParamsEvent = (event: Event): void => {
      const custom = event as CustomEvent<CognitionParamPatch>
      const patch = custom.detail
      if (!patch) return
      if (patch.onsetBound) setOnsetBound(patch.onsetBound)
      if (patch.bitsPerTok) setBitsPerTok(patch.bitsPerTok)
      if (typeof patch.pueMult === 'number') setPueMult(patch.pueMult)
      if (patch.dnaDenom) setDnaDenom(patch.dnaDenom)
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(COGNITION_SECTION_EVENT, handleSectionEvent)
    window.addEventListener(COGNITION_SUBSYSTEM_EVENT, handleSubEvent)
    window.addEventListener(COGNITION_PARAMS_EVENT, handleParamsEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(COGNITION_SECTION_EVENT, handleSectionEvent)
      window.removeEventListener(COGNITION_SUBSYSTEM_EVENT, handleSubEvent)
      window.removeEventListener(COGNITION_PARAMS_EVENT, handleParamsEvent)
    }
  }, [data.dicts.subIds, defaultSubId])

  const handleSelectSubsystem = (id: string): void => {
    if (!data.dicts.subIds.includes(id)) return
    setSelectedSubsystemId(id)
    writeUrlParam('subsystem', id, '')
    dispatchCognitionSubsystemSelect(id)
  }

  const handleJumpToSubsystem = (id: string): void => {
    handleSelectSubsystem(id)
    setSection('moravec')
    writeUrlParam('section', 'moravec', 'moravec')
    dispatchCognitionSectionChange('moravec')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[440px]">
        {section === 'moravec' && (
          <MoravecLawDeck
            data={data}
            selectedSubsystemId={selectedSubsystemId}
            onsetBound={onsetBound}
            onSelectSubsystem={handleSelectSubsystem}
            onOnsetBoundChange={setOnsetBound}
          />
        )}
        {section === 'bandwidth' && (
          <BandwidthAtlasDeck
            data={data}
            bitsPerTok={bitsPerTok}
            pueMult={pueMult}
            onBitsPerTokChange={setBitsPerTok}
            onPueMultChange={setPueMult}
          />
        )}
        {section === 'genomic' && (
          <GenomicRecyclingDeck data={data} dnaDenom={dnaDenom} onDnaDenomChange={setDnaDenom} />
        )}
        {section === 'prosthetics' && <ProstheticsForecastDeck data={data} />}
      </div>

      <div className="min-h-[420px]">
        <CognitionExplorerTable data={data} section={section} onSelectSubsystem={handleJumpToSubsystem} />
      </div>
    </div>
  )
}
