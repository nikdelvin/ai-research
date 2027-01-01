import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import { useEffect, useState } from 'react'
import { MicroSaasSaturationDeck } from './MicroSaasSaturationDeck'
import { PostAiArchetypesLab } from './PostAiArchetypesLab'
import { PricingPivotsDeck } from './PricingPivotsDeck'
import { PublicSaasPanelDeck } from './PublicSaasPanelDeck'
import { SaasExplorerTable } from './SaasExplorerTable'
import { normalizeWeights } from './saas-apocalypse-engine'
import {
  type ArchetypeSelectDetail,
  type IssuerSelectDetail,
  readBoolParam,
  readFreeTextParam,
  readNumParam,
  readUrlParam,
  SAAS_ARCHETYPE_EVENT,
  SAAS_COHORT_FILTERS,
  SAAS_ERA_FILTERS,
  SAAS_ISSUER_EVENT,
  SAAS_PROFILE_IDS,
  SAAS_SATURATION_EVENT,
  SAAS_SECTION_EVENT,
  SAAS_SECTIONS,
  SAAS_SEGMENT_FILTERS,
  type SaasCohortFilter,
  type SaasEraFilter,
  type SaasProfileId,
  type SaasSection,
  type SaasSegmentFilter,
  type SaturationSelectDetail,
  writeUrlParam
} from './url-state'

interface SaasApocalypseBelowFoldDeckProps {
  readonly data: SaasApocalypsePayload
}

export const SaasApocalypseBelowFoldDeck = ({ data }: SaasApocalypseBelowFoldDeckProps) => {
  const [section, setSection] = useState<SaasSection>('panel')
  const [cohort, setCohort] = useState<SaasCohortFilter>('all')
  const [era, setEra] = useState<SaasEraFilter>('all')
  const [segment, setSegment] = useState<SaasSegmentFilter>('all')
  const [exPltr, setExPltr] = useState(true)
  const [dim, setDim] = useState('supply_velocity')
  const [metric, setMetric] = useState('github_topic_llm_repos_created_annual')
  const [cesAlpha, setCesAlpha] = useState(0.5)
  const [cesSigma, setCesSigma] = useState(0.5)
  const [cesRatio, setCesRatio] = useState(681.8)
  const [entryCostRatio, setEntryCostRatio] = useState(0.01)
  const [eta, setEta] = useState(0.15)
  const [zeroClick, setZeroClick] = useState(0.58)
  const [profile, setProfile] = useState<SaasProfileId>('equal_25_25_25_25')
  const [weights, setWeights] = useState<readonly [number, number, number, number]>([0.25, 0.25, 0.25, 0.25])
  const [selectedArchId, setSelectedArchId] = useState('arch-embedded-transaction-rail')
  const [selectedIssuerId, setSelectedIssuerId] = useState('')

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      setSection(readUrlParam(p, 'section', SAAS_SECTIONS, 'panel'))
      setCohort(readUrlParam(p, 'cohort', SAAS_COHORT_FILTERS, 'all'))
      setEra(readUrlParam(p, 'era', SAAS_ERA_FILTERS, 'all'))
      setSegment(readUrlParam(p, 'segment', SAAS_SEGMENT_FILTERS, 'all'))
      setExPltr(readBoolParam(p, 'exPltr', true))
      setDim(readFreeTextParam(p, 'dim', 'supply_velocity'))
      setMetric(readFreeTextParam(p, 'metric', 'github_topic_llm_repos_created_annual'))
      setCesAlpha(readNumParam(p, 'cesAlpha', 0.5, 0.1, 0.9))
      setCesSigma(readNumParam(p, 'cesSigma', 0.5, 0.15, 1.8))
      setCesRatio(readNumParam(p, 'cesRatio', 681.8, 1, 1000))
      setEta(readNumParam(p, 'eta', 0.15, 0.05, 0.4))
      setZeroClick(readNumParam(p, 'zeroClick', 0.58, 0, 0.9))
      setProfile(readUrlParam(p, 'profile', SAAS_PROFILE_IDS, 'equal_25_25_25_25'))
      setSelectedArchId(readFreeTextParam(p, 'archetypeId', 'arch-embedded-transaction-rail'))
      setSelectedIssuerId(readFreeTextParam(p, 'issuerId', ''))
      setWeights(
        normalizeWeights([
          readNumParam(p, 'wCode', 0.25, 0, 1),
          readNumParam(p, 'wMoat', 0.25, 0, 1),
          readNumParam(p, 'wOwn', 0.25, 0, 1),
          readNumParam(p, 'wDist', 0.25, 0, 1)
        ])
      )
    }

    const onSection = (e: Event): void => {
      const detail = (e as CustomEvent<SaasSection>).detail
      if (detail && (SAAS_SECTIONS as readonly string[]).includes(detail)) setSection(detail)
    }
    const onIssuer = (e: Event): void => {
      const d = (e as CustomEvent<IssuerSelectDetail>).detail
      if (!d) return
      if (d.issuerId !== undefined) setSelectedIssuerId(d.issuerId)
      if (d.cohort !== undefined) setCohort(d.cohort)
      if (d.era !== undefined) setEra(d.era)
      if (d.segment !== undefined) setSegment(d.segment)
      if (d.exPltr !== undefined) setExPltr(d.exPltr)
    }
    const onSat = (e: Event): void => {
      const d = (e as CustomEvent<SaturationSelectDetail>).detail
      if (!d) return
      if (d.dim !== undefined) setDim(d.dim)
      if (d.metric !== undefined) setMetric(d.metric)
      if (d.cesAlpha !== undefined) setCesAlpha(d.cesAlpha)
      if (d.cesSigma !== undefined) setCesSigma(d.cesSigma)
      if (d.cesRatio !== undefined) setCesRatio(d.cesRatio)
      if (d.entryCostRatio !== undefined) setEntryCostRatio(d.entryCostRatio)
      if (d.eta !== undefined) setEta(d.eta)
      if (d.zeroClick !== undefined) setZeroClick(d.zeroClick)
    }
    const onArch = (e: Event): void => {
      const d = (e as CustomEvent<ArchetypeSelectDetail>).detail
      if (!d) return
      if (d.archetypeId !== undefined) setSelectedArchId(d.archetypeId)
      if (d.profile !== undefined) setProfile(d.profile)
      if (d.weights !== undefined) setWeights(normalizeWeights(d.weights))
    }

    sync()
    document.addEventListener('astro:page-load', sync)
    window.addEventListener(SAAS_SECTION_EVENT, onSection)
    window.addEventListener(SAAS_ISSUER_EVENT, onIssuer)
    window.addEventListener(SAAS_SATURATION_EVENT, onSat)
    window.addEventListener(SAAS_ARCHETYPE_EVENT, onArch)
    return () => {
      document.removeEventListener('astro:page-load', sync)
      window.removeEventListener(SAAS_SECTION_EVENT, onSection)
      window.removeEventListener(SAAS_ISSUER_EVENT, onIssuer)
      window.removeEventListener(SAAS_SATURATION_EVENT, onSat)
      window.removeEventListener(SAAS_ARCHETYPE_EVENT, onArch)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[440px]">
        {section === 'panel' && (
          <PublicSaasPanelDeck
            data={data}
            cohort={cohort}
            era={era}
            segment={segment}
            exPltr={exPltr}
            onFilterChange={(patch) => {
              if (patch.cohort !== undefined) setCohort(patch.cohort)
              if (patch.era !== undefined) setEra(patch.era)
              if (patch.segment !== undefined) setSegment(patch.segment)
              if (patch.exPltr !== undefined) setExPltr(patch.exPltr)
            }}
          />
        )}
        {section === 'pivots' && <PricingPivotsDeck data={data} />}
        {section === 'saturation' && (
          <MicroSaasSaturationDeck
            data={data}
            dim={dim}
            metric={metric}
            cesAlpha={cesAlpha}
            cesSigma={cesSigma}
            cesRatio={cesRatio}
            entryCostRatio={entryCostRatio}
            eta={eta}
            zeroClick={zeroClick}
            onChange={(patch) => {
              if (patch.dim !== undefined) setDim(patch.dim)
              if (patch.metric !== undefined) setMetric(patch.metric)
              if (patch.cesAlpha !== undefined) setCesAlpha(patch.cesAlpha)
              if (patch.cesSigma !== undefined) setCesSigma(patch.cesSigma)
              if (patch.cesRatio !== undefined) setCesRatio(patch.cesRatio)
              if (patch.entryCostRatio !== undefined) setEntryCostRatio(patch.entryCostRatio)
              if (patch.eta !== undefined) setEta(patch.eta)
              if (patch.zeroClick !== undefined) setZeroClick(patch.zeroClick)
            }}
          />
        )}
        {section === 'archetypes' && (
          <PostAiArchetypesLab
            data={data}
            profile={profile}
            weights={weights}
            selectedArchId={selectedArchId}
            onChange={(patch) => {
              if (patch.profile !== undefined) setProfile(patch.profile)
              if (patch.weights !== undefined) setWeights(patch.weights)
              if (patch.archetypeId !== undefined) setSelectedArchId(patch.archetypeId)
            }}
          />
        )}
      </div>

      <div className="min-h-[420px]">
        <SaasExplorerTable
          data={data}
          section={section}
          cohort={cohort}
          era={era}
          segment={segment}
          exPltr={exPltr}
          dim={dim}
          selectedIssuerId={selectedIssuerId}
          onClearIssuer={() => {
            setSelectedIssuerId('')
            writeUrlParam('issuerId', '', '')
          }}
        />
      </div>
    </div>
  )
}
