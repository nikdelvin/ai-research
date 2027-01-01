import type { SynthesisPayload } from '@data/builders/synthesis'
import { useEffect, useMemo, useState } from 'react'
import { BayesianRegimeLab } from './BayesianRegimeLab'
import { CausalLoopsDeck } from './CausalLoopsDeck'
import { CrossRingScorecardDeck } from './CrossRingScorecardDeck'
import { type MasterFindingFilterState, MasterFindingsDeck } from './MasterFindingsDeck'
import { SynthesisExplorerTable } from './SynthesisExplorerTable'
import { filterFindings, unpackFindings } from './synthesis-engine'
import {
  type MechanismOverrideMode,
  readFreeTextParam,
  readNumParam,
  readUrlParam,
  SECTION_DEFAULT_TABLE,
  SYNTHESIS_FINDING_EVENT,
  SYNTHESIS_MECHANISM_EVENT,
  SYNTHESIS_PRIOR_TRACKS,
  SYNTHESIS_RING_EVENT,
  SYNTHESIS_SECTION_EVENT,
  SYNTHESIS_SECTIONS,
  SYNTHESIS_TABLE_TABS,
  type SynthesisPriorTrack,
  type SynthesisSection,
  type SynthesisTableTab,
  writeUrlParam
} from './url-state'

interface SynthesisBelowFoldDeckProps {
  readonly data: SynthesisPayload
}

const DEFAULT_FILTERS: MasterFindingFilterState = {
  ring: 'all',
  paper: 'all',
  kind: 'all',
  tier: 'all',
  conf: 'all',
  regime: 'all',
  mechanism: 'all',
  blocker: 'all',
  phase: 'all'
}

export const SynthesisBelowFoldDeck = ({ data }: SynthesisBelowFoldDeckProps) => {
  const [section, setSection] = useState<SynthesisSection>('loops')
  const [tableTab, setTableTab] = useState<SynthesisTableTab>('mechanisms')
  const [priorTrack, setPriorTrack] = useState<SynthesisPriorTrack>('uniform_all_10')
  const [tau, setTau] = useState(data.meta.defaultTau)
  const [modeOverrides, setModeOverrides] = useState<Readonly<Record<string, MechanismOverrideMode>>>({})
  const [filters, setFilters] = useState<MasterFindingFilterState>(DEFAULT_FILTERS)
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null)
  const [deepLinkedId, setDeepLinkedId] = useState<string | null>(null)

  const unpackedFindings = useMemo(() => unpackFindings(data), [data])

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      const sec = readUrlParam(p, 'section', SYNTHESIS_SECTIONS, 'loops')
      setSection(sec)
      setTableTab(readUrlParam(p, 'tab', SYNTHESIS_TABLE_TABS, SECTION_DEFAULT_TABLE[sec]))
      setPriorTrack(readUrlParam(p, 'prior', SYNTHESIS_PRIOR_TRACKS, 'uniform_all_10'))
      setTau(readNumParam(p, 'tau', data.meta.defaultTau, 0.1, 1.5))
      setFilters({
        ring: readFreeTextParam(p, 'ring', 'all'),
        paper: readFreeTextParam(p, 'paper', 'all'),
        kind: readFreeTextParam(p, 'kind', 'all'),
        tier: readFreeTextParam(p, 'tier', 'all'),
        conf: readFreeTextParam(p, 'conf', 'all'),
        regime: readFreeTextParam(p, 'regime', 'all'),
        mechanism: readFreeTextParam(p, 'mechanism', 'all'),
        blocker: readFreeTextParam(p, 'blocker', 'all'),
        phase: readFreeTextParam(p, 'phase', 'all')
      })
      const fid = readFreeTextParam(p, 'findingId', '')
      if (fid.length > 0) {
        setDeepLinkedId(fid)
        setExpandedFindingId(fid)
        setTableTab('findings')
      }
    }

    const onSection = (e: Event): void => {
      const next = (e as CustomEvent<SynthesisSection>).detail
      if (next && (SYNTHESIS_SECTIONS as readonly string[]).includes(next)) {
        setSection(next)
        setTableTab(SECTION_DEFAULT_TABLE[next])
      }
    }
    const onRing = (e: Event): void => {
      const ring = (e as CustomEvent<string>).detail
      if (typeof ring === 'string') {
        setFilters((prev) => ({ ...prev, ring }))
      }
    }
    const onMech = (e: Event): void => {
      const mechanism = (e as CustomEvent<string>).detail
      if (typeof mechanism === 'string') {
        setFilters((prev) => ({ ...prev, mechanism }))
      }
    }
    const onFinding = (e: Event): void => {
      const fid = (e as CustomEvent<string>).detail
      if (typeof fid === 'string') {
        setDeepLinkedId(fid)
        setExpandedFindingId(fid)
        setTableTab('findings')
      }
    }

    sync()
    document.addEventListener('astro:page-load', sync)
    window.addEventListener(SYNTHESIS_SECTION_EVENT, onSection)
    window.addEventListener(SYNTHESIS_RING_EVENT, onRing)
    window.addEventListener(SYNTHESIS_MECHANISM_EVENT, onMech)
    window.addEventListener(SYNTHESIS_FINDING_EVENT, onFinding)
    return () => {
      document.removeEventListener('astro:page-load', sync)
      window.removeEventListener(SYNTHESIS_SECTION_EVENT, onSection)
      window.removeEventListener(SYNTHESIS_RING_EVENT, onRing)
      window.removeEventListener(SYNTHESIS_MECHANISM_EVENT, onMech)
      window.removeEventListener(SYNTHESIS_FINDING_EVENT, onFinding)
    }
  }, [data.meta.defaultTau])

  const filteredFindings = useMemo(() => filterFindings(unpackedFindings, filters), [unpackedFindings, filters])
  const highlightedFinding = useMemo(
    () => (deepLinkedId ? (unpackedFindings.find((f) => f.findingId === deepLinkedId) ?? null) : null),
    [unpackedFindings, deepLinkedId]
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="min-h-[420px]">
        {section === 'loops' && (
          <CausalLoopsDeck
            data={data}
            selectedRing={filters.ring}
            selectedMechanism={filters.mechanism}
            onRingFilter={(ring) => setFilters((prev) => ({ ...prev, ring }))}
            onMechanismFilter={(mechanism) => setFilters((prev) => ({ ...prev, mechanism }))}
          />
        )}

        {section === 'bayesian' && (
          <BayesianRegimeLab
            data={data}
            priorTrack={priorTrack}
            tau={tau}
            modeOverrides={modeOverrides}
            onPriorChange={setPriorTrack}
            onTauChange={setTau}
            onModesChange={setModeOverrides}
          />
        )}

        {section === 'findings' && (
          <MasterFindingsDeck
            data={data}
            filters={filters}
            filtered={filteredFindings}
            highlightedFinding={highlightedFinding}
            onFilterChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
            onClearFilters={() => {
              setFilters(DEFAULT_FILTERS)
              setDeepLinkedId(null)
              setExpandedFindingId(null)
              for (const k of Object.keys(DEFAULT_FILTERS)) writeUrlParam(k, 'all', 'all')
              writeUrlParam('findingId', '', '')
            }}
            onInspectFinding={(fid) => {
              setTableTab('findings')
              setExpandedFindingId(fid)
              writeUrlParam('findingId', fid, '')
            }}
          />
        )}

        {section === 'rings' && <CrossRingScorecardDeck data={data} />}
      </div>

      <SynthesisExplorerTable
        data={data}
        tab={tableTab}
        findings={filteredFindings}
        ringFilter={filters.ring}
        regimeFilter={filters.regime}
        expandedFindingId={expandedFindingId}
        onTabChange={setTableTab}
        onExpandFinding={(fid) => {
          setExpandedFindingId(fid)
          writeUrlParam('findingId', fid ?? '', '')
        }}
      />
    </div>
  )
}
