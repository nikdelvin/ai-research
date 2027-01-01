import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildCognitionData } from './cognition.ts'
import { buildCorporaData } from './corpora.ts'
import { buildEconomicsData } from './economics.ts'
import { buildEvolutionaryData } from './evolutionary.ts'
import { buildMacroData } from './macro.ts'
import { buildMethodologyData } from './methodology.ts'
import { type BuilderPaths, buildOverviewData, type OverviewBlocker, type RegimeProbabilityPoint } from './overview.ts'
import { buildPeopleData } from './people.ts'
import { buildProgressData } from './progress.ts'
import { buildRoboticsData } from './robotics.ts'
import { buildSaasApocalypseData } from './saas-apocalypse.ts'
import { DATA_DIR, DIST_VIEWS_DIR, REPO_ROOT, readDataJsonl, readViewJson } from './shared.ts'
import { buildSoftwareHistoryData } from './software-history.ts'
import { buildTrajectoriesData } from './trajectories.ts'

export const GUIDE_SOURCE_IDS = [
  'src-epoch-notable-ai-models-2026-12-24',
  'src-litellm-prices-2023-q3',
  'src-litellm-prices-2026-q4',
  'src-metr-oss-dev-rct-early-2025',
  'src-metr-oss-dev-rct-update-2026-02',
  'src-common-crawl-statistics-2026',
  'src-cloudflare-radar-yir-2026',
  'src-stack-exchange-qa-collapse-2026',
  'src-asml-20f-fy2025',
  'src-tsmc-20f-fy2025',
  'src-shiller-ie-data-2026',
  'src-perez-technological-revolutions-2002',
  'src-bis-bulletin-143-2026',
  'src-fed-fsr-2026-05-leverage',
  'src-silicon-data-gpu-indices-2026',
  'src-coreweave-10q-q3-2026',
  'src-nvidia-10q-q3-fy2027',
  'src-alphabet-10q-q3-fy2026',
  'src-meta-ai-10q-q3-fy2026',
  'src-microsoft-10q-q1-fy2027',
  'src-oracle-10q-q2-fy2027',
  'src-amazon-10q-q3-fy2026',
  'src-blue-owl-10q-q3-2026',
  'src-apollo-10q-q3-2026',
  'src-p703-sipri-milex-v1-2-xlsx',
  'src-p704-deepseek-api-pricing',
  'src-p801-zador-2019',
  'src-p801-dehaene-cohen-2007',
  'src-p801-coupe-2019',
  'src-p503-tesla-10k-fy2025',
  'src-p503-mp-materials-10k-fy2025',
  'src-p604-wiki-removal-sam-altman',
  'src-p606-oa-jensen-meckling-1976',
  'src-p901-schultz-1997',
  'src-p901-berridge-robinson-1998',
  'src-cyber-cisa-kev-catalog-2026',
  'src-agentic-nvd-cve-2025-32711',
  'src-anthropic-rsp-v3-announcement-2026',
  'src-p706-oa-brynjolfsson-rock-syverson-2021-jcurve',
  'src-p706-stanford-canaries-2025',
  'src-p1001-wd-q7397-software',
  'src-p1101-sec-cf-adobe',
  'src-p1101-sec-cf-salesforce'
] as const

export const GUIDE_FINDING_IDS = [
  'find-epoch4-eci-structural-break-and-4factor-growth-2026',
  'find-cost-constant-capability-deflation-2023-2026',
  'find-academic-frontier-collapse-2017-2026',
  'find-three-stage-proliferation-lag-u-curve-2026',
  'find-metr-rct-productivity-paradox-and-selection-breakdown-2026',
  'find-open-web-double-enclosure-cc-and-dpi-consent-attrition-2026',
  'find-two-sided-code-squeeze-so-collapse-vs-github-surge-2026',
  'find-gui-consumer-vs-enterprise-p-n-cliff-2026',
  'find-china-parallel-stack-dual-effect-and-asymmetric-open-weight-squeeze-2026',
  'find-ai-cliometric-hybrid-anomaly-short-silicon-life-extreme-concentration-and-patience-clock-2026',
  'find-forensic-spvs-rvgs-circular-credit-loops-and-asc280-reverse-reflexivity-2026',
  'find-gpu-spot-rebound-front-loaded-cash-yield-and-neocloud-vs-hyperscaler-depreciation-split-2026',
  'find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026',
  'find-sovereign-defense-floor-compositional-asymmetry-1949-2026',
  'find-evolutionary-recency-inverse-moravec-three-factor-law-2026',
  'find-humanoid-oem-scaling-hype-gap-and-robotics-hardware-spof-wall-2026',
  'find-robot-fte-tco-teleop-breakeven-regional-divergence-and-eight-sector-scurves-2026',
  'find-dual-front-automation-pincer-demographic-divergence-and-oecd-labor-tax-cliff-2026',
  'find-interpersonal-small-world-schism-reconsolidation-2026',
  'find-worldview-evolution-commercial-incentive-divergence-asymmetry-2026',
  'find-agency-vs-structure-timing-shape-within-physical-capital-envelope-2026',
  'find-historical-laws-software-longevity-lockin-and-ai-continuity-2026',
  'find-post-ai-saas-seat-discount-universal-cac-saturation-and-archetype-pareto-frontier-2026',
  'find-post-ai-product-archetype-matrix-non-code-moat-vs-ownership-tradeoff-2026',
  'find-build-now-for-2030-platform-timing-and-staggered-bottleneck-unlocks-2026'
] as const

interface RawSourceRow {
  readonly source_id: string
  readonly title: string
  readonly published_at: string | null
  readonly source_kind: string
}

interface RawFindingRow {
  readonly finding_id: string
  readonly step_id: string
  readonly evidence_tier: string
  readonly title: string
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly forecaster_type: string
  readonly resolution_date: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly forecast_domain: string
}

interface RawArchetypeRow {
  readonly id: string
  readonly name: string
  readonly is_negative_control: number
  readonly code_commoditization_exposure_1_5: number
  readonly code_insulation_1_5: number
  readonly non_code_moat_strength_1_5: number
  readonly ownership_backlash_resilience_1_5: number
  readonly distribution_cac_defensibility_1_5: number
  readonly target_horizon_window: string
  readonly active_or_acquired_analog_count: number
  readonly analog_count: number
  readonly offline_perpetual_analog_count: number
  readonly monetization_and_ownership_model: string
  readonly steelmanned_failure_mode: string
  readonly bull_confirmation_trigger: string
  readonly bear_falsification_trigger: string
}

interface RawCognitionPanelRow {
  readonly id: string
  readonly name: string
  readonly evolutionary_onset_years_ago_mid: number
  readonly log10_onset_years_mid: number
  readonly moravec_advantage_polarity: 'human_dominant' | 'mixed_transitional' | 'silicon_dominant'
  readonly moravec_polarity_score: number
  readonly physical_actuation_flag: number
  readonly max_throughput_ratio_bits_or_wpm: number | null
}

interface RawNeuromodRow {
  readonly id: string
  readonly name: string
  readonly popular_myth_corrected: string
}

export interface GuideSourceRef {
  readonly title: string
  readonly year: string
  readonly kind: string
}

export interface GuideFindingRef {
  readonly stepId: string
  readonly tier: string
  readonly title: string
}

export interface GuideForecastPoint {
  readonly id: string
  readonly label: string
  readonly horizon: string
  readonly probability: number
  readonly low: number
  readonly high: number
  readonly domain: string
}

export interface GuideBubbleCycle {
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly peakYear: number | null
  readonly capexPctGdpMid: number
  readonly assetUsefulLifeYears: number
  readonly equityDrawdownPct: number | null
  readonly peakShillerCape: number | null
  readonly productivityLagYears: number | null
  readonly isOngoing: boolean
  readonly quarters: number | null
}

export interface GuideSubsystemPoint {
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly onsetMidYears: number
  readonly log10Onset: number
  readonly polarity: 'human_dominant' | 'mixed_transitional' | 'silicon_dominant'
  readonly polarityScore: number
  readonly isPhysical: boolean
  readonly maxRatio: number | null
}

export interface GuideArchetypeRow {
  readonly id: string
  readonly shortName: string
  readonly name: string
  readonly isNegativeControl: boolean
  readonly codeCommoditizationExposure: number
  readonly codeInsulation: number
  readonly nonCodeMoat: number
  readonly ownershipResilience: number
  readonly distributionCacDefensibility: number
  readonly targetHorizonWindow: string
  readonly activeAnalogs: number
  readonly totalAnalogs: number
  readonly offlinePerpetualAnalogs: number
  readonly monetizationShort: string
  readonly failureModeShort: string
  readonly bullTriggerShort: string
  readonly bearTriggerShort: string
}

export interface GuidePayload {
  readonly meta: {
    readonly datasetVersion: string
    readonly generatedAt: string
    readonly totalRows: number
    readonly populatedTables: number
    readonly registeredTables: number
    readonly sqlViews: number
    readonly sourceCount: number
    readonly modelCount: number
    readonly evalCount: number
    readonly findingCount: number
    readonly e1FindingCount: number
    readonly forecastCount: number
    readonly blockerCount: number
    readonly mechanismCount: number
    readonly estimatedReadMinutes: number
    readonly academicNotice: string
    readonly guardrailsNotice: string
  }
  readonly sources: Readonly<Record<string, GuideSourceRef>>
  readonly findings: Readonly<Record<string, GuideFindingRef>>
  readonly progressChart: {
    readonly eciFrontier: readonly {
      readonly date: string
      readonly name: string
      readonly value: number
      readonly ciLow: number | null
      readonly ciHigh: number | null
    }[]
    readonly quarterlyPrices: readonly {
      readonly date: string
      readonly allHostUsdM: number | null
      readonly majorCloudUsdM: number | null
      readonly allHostModel: string | null
    }[]
    readonly dropFactorAllHostX: number
    readonly dropFactorMajorCloudX: number
    readonly firstUsdM: number
    readonly latestAllHostUsdM: number
    readonly latestMajorCloudUsdM: number
    readonly eciStart: number
    readonly eciLatest: number
    readonly eciLatestDate: string
    readonly modelsTotal: number
    readonly flopsModelsCount: number
    readonly disclosure2026Pct: number
    readonly soMonthlyCollapsePct: number
    readonly github2026Count: number
    readonly htmlBotSharePct: number
    readonly ccLatestUsableYieldPct: number
    readonly ccYieldDropPp: number
    readonly oaPermissivePct: number
    readonly academicStartPct: number
    readonly academicEndPct: number
    readonly workArenaL3Pct: number
  }
  readonly physicalWalls: {
    readonly dcCampusCount: number
    readonly gridQueueCount: number
    readonly zoningEventCount: number
    readonly constrainingCampusCount: number
    readonly constrainingGw: number
    readonly spofNodeCount: number
    readonly spofEdgeCount: number
    readonly chinaDomesticMultipleX: number
    readonly chinaModels165Plus: number
    readonly chinaDcCount: number
    readonly chinaPlannedGw: number
    readonly shockFourYrLowPct: number
    readonly shockFourYrHighPct: number
    readonly keyChokepoints: readonly {
      readonly node: string
      readonly ownerRegion: string
      readonly shareLabel: string
      readonly leadTime: string
      readonly chinaStatus: string
    }[]
  }
  readonly bubbleForensics: {
    readonly cycles: readonly GuideBubbleCycle[]
    readonly hyperscalers: {
      readonly ttmRevenueUsdB: number
      readonly ttmOcfUsdB: number
      readonly ttmCapexUsdB: number
      readonly ttmDaUsdB: number
      readonly ttmCapexToDa: number
      readonly latestQAnnCapexUsdB: number
      readonly latestQAnnDaUsdB: number
      readonly latestQCapexToDa: number
      readonly ttmFcfUsdB: number
      readonly ttmSbcUsdB: number
      readonly ttmSbcAdjFcfUsdB: number
      readonly latestQAnnFcfUsdB: number
      readonly tier1DebtUsdB: number
      readonly tier1ToEbitda: number
      readonly tier2OnBsUsdB: number
      readonly tier2ToEbitda: number
      readonly tier3Pv70UsdB: number
      readonly tier3Pv70ToEbitda: number
      readonly tier4NominalUsdB: number
      readonly tier4NominalToEbitda: number
      readonly nvdaBackstopsUsdB: number
      readonly circularPoolCount: number
      readonly netOffBsPoolUsdB: number
    }
    readonly gpuDiscounts: readonly {
      readonly gpu: string
      readonly onDemandUsd: number
      readonly spotUsd: number
      readonly discountPct: number
    }[]
    readonly awsCuts: readonly {
      readonly instance: string
      readonly gpu: string
      readonly cutPct: number
    }[]
    readonly privateCredit: {
      readonly debtEnd2025UsdT: number
      readonly debtMid2026UsdT: number
      readonly banksAndPcPct: number
      readonly insurersPct: number
      readonly fundsPct: number
      readonly untracedNonUsPct: number
      readonly capitalWedgeX: number
      readonly lifeInsurerHitPct: number
      readonly lifeInsurerP90Pct: number
      readonly bankNbfiUsdT: number
      readonly insurerNontradUsdB: number
      readonly owlPermCapitalPct: number
      readonly atheneSurrenderPct: number
      readonly coreweaveDebtUsdB: number
      readonly coreweave2027WallUsdB: number
      readonly hyOasBps: number
      readonly igOasBps: number
      readonly baa10yBps: number
      readonly shillerCapeLatest: number
      readonly shillerCapePeak: number
      readonly excessCapeYieldPct: number
      readonly real10yPct: number
      readonly period: string
    }
    readonly patience: {
      readonly raised2026N: number
      readonly raised2026Mean1d: number
      readonly raised2026Mean5d: number
      readonly maintained2026N: number
      readonly maintained2026Mean1d: number
      readonly maintained2026Mean5d: number
      readonly perm5dP: number
    }
    readonly revenueHurdleLowUsdB: number
    readonly revenueHurdleHighUsdB: number
    readonly revenueHurdleLowPctGdp: number
    readonly revenueHurdleHighPctGdp: number
    readonly defenseFloor: {
      readonly sipriGlobal2025UsdB: number
      readonly sipriToCapexX: number
      readonly usAiDarpaUsdB: number
      readonly usSharePct: number
      readonly globalSharePct: number
    }
    readonly tripwireForecasts: readonly GuideForecastPoint[]
  }
  readonly brainsRobotics: {
    readonly subsystems: readonly GuideSubsystemPoint[]
    readonly pooledInverseMoravecScore: null
    readonly onsetSpanOom: number
    readonly spearmanRho: number
    readonly oneSidedP: number
    readonly twoFactorR2: number
    readonly powerPenaltyX: number
    readonly rctPositive: number
    readonly rctNegative: number
    readonly bandwidthCount: number
    readonly ifr2025Installs: number
    readonly ifr2025Stock: number
    readonly q32026Humanoids: number
    readonly optimusGapX: number
    readonly vlaCount: number
    readonly vlaTeleopDisclosed: number
    readonly vlaInterventionDisclosed: number
    readonly usHumanoidTco2ShiftUsd: number
    readonly usHumanoidTco1ShiftUsd: number
    readonly usAutoLoadedWageUsd: number
    readonly physicalSocCount: number
    readonly physicalWorkersM: number
    readonly dualExposedSocCount: number
    readonly dualExposedWorkersM: number
    readonly spofCapUnitsYr: number
    readonly usU3Spof2035: number
    readonly usU3Spof2040: number
  }
  readonly peoplePower: {
    readonly figureCount: number
    readonly edgeCount: number
    readonly stanceShiftCount: number
    readonly giantComponentPct: number
    readonly top5HubFlowPct: number
    readonly splinterRecouplePct: number
    readonly academicReversalPct: number
    readonly commercialReversalPct: number
    readonly frontierLeaderReversalPct: number
    readonly hardwareStewardReversalPct: number
    readonly neuromodLoopCount: number
    readonly equilibriaCaseCount: number
    readonly reverseAcquihireTotalUsdB: number
    readonly mythCorrections: readonly {
      readonly name: string
      readonly myth: string
    }[]
  }
  readonly bottlenecksFutures: {
    readonly regimes2030: readonly RegimeProbabilityPoint[]
    readonly regimes2040: readonly RegimeProbabilityPoint[]
    readonly blockers: readonly OverviewBlocker[]
    readonly sev5Count: number
    readonly sev4Count: number
    readonly sev3Count: number
    readonly claimAuditCount: number
    readonly securityAuditCount: number
    readonly securityIncidentCount: number
    readonly securityDomainCount: number
    readonly cisaKev2026: number
    readonly cisaKevYoyPct: number
    readonly kevMedianDays: number
    readonly dbirMedianDays: number
    readonly agentDojoUndefendedPct: number
    readonly echoLeakCvss: number
    readonly hfPicklePct: number
    readonly fbiIc3AiUsdM: number
  }
  readonly softwareSaas: {
    readonly cohortCount: number
    readonly revocationEventCount: number
    readonly offlineStartCount: number
    readonly offlineErodedCount: number
    readonly offlineErosionPct: number
    readonly cloudStartCount: number
    readonly cloudToOfflineReversals: number
    readonly steamSurgeX: number
    readonly steamMedianRevUsd: number
    readonly saasIssuerCount: number
    readonly saasMarketRows: number
    readonly perSeatPreEvNtm: number
    readonly perSeatAiEvNtm: number
    readonly perSeatPreNdr: number
    readonly perSeatAiNdr: number
    readonly hybridAiNdr: number
    readonly perSeatPreCacMo: number
    readonly perSeatAiCacMo: number
    readonly perSeatDiscountPct: number
    readonly thinWrapperGrrSub50Pct: number
  }
  readonly playbook: {
    readonly pooledArchetypeScore: null
    readonly archetypes: readonly GuideArchetypeRow[]
    readonly analogSurvivorCount: number
    readonly analogTotalCount: number
    readonly offlinePerpetualCount: number
    readonly staggeredUnlocks: readonly GuideForecastPoint[]
  }
  readonly methodology: {
    readonly providerCount: number
    readonly rawFilesTotal: number
    readonly rawBytesGb: number
    readonly adaptersTotal: number
    readonly adaptersZeroAuth: number
    readonly totalSources: number
    readonly uniqueDomains: number
    readonly shaVerifiedCount: number
    readonly waybackCount: number
    readonly prismaSweeps: number
    readonly recordsScreened: number
    readonly recordsIncluded: number
    readonly dossierWords: number
    readonly decisionsLogged: number
    readonly userOverrides: number
    readonly cellsAudited: number
    readonly unfilledGaps: number
    readonly redteamRounds: number
    readonly defectsFound: number
    readonly defectsFixed: number
    readonly ciTestsPassing: number
    readonly ciAssertionsPassing: number
    readonly activeHours180s: number
    readonly cacheHitPct: number
    readonly apiCostProxyMidUsd: number
    readonly freezeTag: string
  }
}

const truncate = (text: string, maxChars: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

const shortCycleName = (id: string, fallback: string): string => {
  const map: Readonly<Record<string, string>> = {
    'uk-railways-1840s': 'UK Railways (1847)',
    'electrification-1890s': 'Electricity (1929)',
    'radio-rca-1920s': 'Radio / RCA (1929)',
    'dotcom-telecom-1995': 'Dot-Com Fiber (2000)',
    'genomics-biotech-2000': 'Genomics (2000)',
    'cleantech-solar-2006': 'Cleantech 1.0',
    'av-first-wave-2015': 'AV Wave 1',
    'genai-infra-2023': 'GenAI Buildout (Now)'
  }
  return map[id] ?? truncate(fallback, 24)
}

const shortSubsystemName = (id: string, fallback: string): string => {
  const map: Readonly<Record<string, string>> = {
    'sub-chemosensory-olfaction-gustation': 'Smell & Taste',
    'sub-vestibular-balance-gyroscope': 'Balance (Vestibular)',
    'sub-affective-threat-salience': 'Threat & Emotion',
    'sub-auditory-spatial-acoustic': 'Spatial Hearing',
    'sub-hippocampal-spatial-map': 'Spatial Memory Map',
    'sub-somatosensory-proprioception-hand': 'Touch & Hand Sense',
    'sub-vision-ventral-object-face': 'Object & Face Vision',
    'sub-vision-dorsal-intuitive-physics': 'Action & Physics Vision',
    'sub-spoken-language-perisylvian': 'Spoken Language',
    'sub-inner-speech-articulatory-loop': 'Inner Speech Loop',
    'sub-written-text-vwfa-reading': 'Reading & Writing',
    'sub-symbolic-formal-math-reasoning': 'Formal Math & Logic'
  }
  return map[id] ?? truncate(fallback, 24)
}

const shortArchetypeName = (id: string, fallback: string): string => {
  const map: Readonly<Record<string, string>> = {
    'arch-embedded-transaction-rail': 'Payment Rail',
    'arch-regulated-liability-verification': 'Regulated Liability',
    'arch-physical-hardware-coupled': 'Hardware-Coupled',
    'arch-proprietary-data-system-of-record': 'Data System of Record',
    'arch-human-trust-curated-network': 'Human-Trust Network',
    'arch-open-core-protocol-runtime': 'Open-Core Runtime',
    'arch-local-first-sovereign-owned': 'Local-First Owned',
    'arch-outcome-priced-vertical-agent': 'Vertical Agent',
    'arch-thin-ai-wrapper-crud-control': 'Thin AI Wrapper (Control)'
  }
  return map[id] ?? truncate(fallback, 24)
}

const pickForecast = (byId: ReadonlyMap<string, RawForecastRow>, id: string, label: string): GuideForecastPoint => {
  const row = byId.get(id)
  if (!row) {
    throw new Error(`Missing required forecast in v_forecast_scorecard.json: "${id}"`)
  }
  return {
    id: row.forecast_id,
    label,
    horizon: row.resolution_date.slice(0, 4),
    probability: row.probability_0_to_1,
    low: row.probability_low_0_to_1 ?? row.probability_0_to_1,
    high: row.probability_high_0_to_1 ?? row.probability_0_to_1,
    domain: row.forecast_domain
  }
}

export interface GuidePrebuiltInputs {
  readonly overview: ReturnType<typeof buildOverviewData>
  readonly progress: ReturnType<typeof buildProgressData>
  readonly economics: ReturnType<typeof buildEconomicsData>
  readonly corpora: ReturnType<typeof buildCorporaData>
  readonly macro: ReturnType<typeof buildMacroData>
  readonly trajectories: ReturnType<typeof buildTrajectoriesData>
  readonly robotics: ReturnType<typeof buildRoboticsData>
  readonly people: ReturnType<typeof buildPeopleData>
  readonly cognition: ReturnType<typeof buildCognitionData>
  readonly evolutionary: ReturnType<typeof buildEvolutionaryData>
  readonly softwareHistory: ReturnType<typeof buildSoftwareHistoryData>
  readonly saas: ReturnType<typeof buildSaasApocalypseData>
  readonly methodology: ReturnType<typeof buildMethodologyData>
}

export const buildGuideData = (paths: BuilderPaths = {}, prebuilt: Partial<GuidePrebuiltInputs> = {}): GuidePayload => {
  const viewsDir = paths.viewsDir ?? DIST_VIEWS_DIR
  const dataDir = paths.dataDir ?? DATA_DIR
  const croissantPath = paths.croissantPath ?? join(REPO_ROOT, 'dist', 'croissant.json')
  void readFileSync(croissantPath, 'utf-8')

  const overview = prebuilt.overview ?? buildOverviewData(paths)
  const progress = prebuilt.progress ?? buildProgressData()
  const economics = prebuilt.economics ?? buildEconomicsData()
  const corpora = prebuilt.corpora ?? buildCorporaData()
  const macro = prebuilt.macro ?? buildMacroData()
  const trajectories = prebuilt.trajectories ?? buildTrajectoriesData()
  const robotics = prebuilt.robotics ?? buildRoboticsData()
  const people = prebuilt.people ?? buildPeopleData()
  const cognition = prebuilt.cognition ?? buildCognitionData()
  const evolutionary = prebuilt.evolutionary ?? buildEvolutionaryData()
  const softwareHistory = prebuilt.softwareHistory ?? buildSoftwareHistoryData()
  const saas = prebuilt.saas ?? buildSaasApocalypseData()
  const methodology = prebuilt.methodology ?? buildMethodologyData()

  // Provenance verification against live canonical sources and findings
  const allSources = readDataJsonl<RawSourceRow>('observations/sources.jsonl', dataDir)
  const sourceById = new Map(allSources.map((s) => [s.source_id, s]))
  const sources: Record<string, GuideSourceRef> = {}
  for (const id of GUIDE_SOURCE_IDS) {
    const row = sourceById.get(id)
    if (!row) {
      throw new Error(`Guide provenance check failed: missing source_id "${id}" in sources.jsonl`)
    }
    sources[id] = {
      title: truncate(row.title, 100),
      year: row.published_at ? row.published_at.slice(0, 4) : 'n.d.',
      kind: row.source_kind
    }
  }

  const allFindings = readViewJson<RawFindingRow[]>('v_synthesis_findings.json', viewsDir)
  const findingById = new Map(allFindings.map((f) => [f.finding_id, f]))
  const findings: Record<string, GuideFindingRef> = {}
  for (const id of GUIDE_FINDING_IDS) {
    const row = findingById.get(id)
    if (!row) {
      throw new Error(`Guide provenance check failed: missing finding_id "${id}" in v_synthesis_findings.json`)
    }
    findings[id] = {
      stepId: row.step_id,
      tier: row.evidence_tier.slice(0, 2),
      title: truncate(row.title, 110)
    }
  }

  const allForecasts = readViewJson<RawForecastRow[]>('v_forecast_scorecard.json', viewsDir)
  const forecastById = new Map(allForecasts.map((f) => [f.forecast_id, f]))

  const rawArchetypes = readViewJson<RawArchetypeRow[]>('v_post_ai_archetypes.json', viewsDir)
  const rawCognitionPanel = readViewJson<RawCognitionPanelRow[]>('v_cognition_inverse_moravec_panel.json', viewsDir)
  const rawNeuromod = readViewJson<RawNeuromodRow[]>('v_neuromodulatory_loops.json', viewsDir)

  // Chapter 1: Progress & Deflation series
  const deflationAll120 = economics.deflation.summaryAll.find((r) => r.eciThreshold === 120)
  const deflationMajor120 = economics.deflation.summaryMajor.find((r) => r.eciThreshold === 120)
  if (!deflationAll120 || !deflationMajor120) {
    throw new Error('Missing ECI >= 120 deflation summary in economics data')
  }

  const majorByDate = new Map(economics.deflation.quartersMajor.map((q) => [q.date, q.t120]))
  const quarterlyPrices = economics.deflation.quartersAll.map((q) => ({
    date: q.date,
    allHostUsdM: q.t120,
    majorCloudUsdM: majorByDate.get(q.date) ?? null,
    allHostModel: q.m120
  }))

  const eciFrontier = progress.eciFrontier.map((pt) => ({
    date: pt.date,
    name: pt.name,
    value: pt.value,
    ciLow: pt.ciLow,
    ciHigh: pt.ciHigh
  }))
  const firstEci = eciFrontier[0]
  const latestEci = eciFrontier[eciFrontier.length - 1]
  const disc2026 = progress.fourFactor.disclosureByYear.find((r) => r.year === 2026)
  const lastCc = corpora.commonCrawl[corpora.commonCrawl.length - 1]
  const ccLatestUsableYieldPct = typeof lastCc?.[6] === 'number' ? lastCc[6] : 66.26
  const preCcYield = 80.56

  // Chapter 2: Physical walls
  const shockFourYrLow = macro.infra.shocks.matrix.find(
    (m) => m.horizon === '2027-2030' && m.envelope === 'low'
  )?.severeHalt
  const shockFourYrHigh = macro.infra.shocks.matrix.find(
    (m) => m.horizon === '2027-2030' && m.envelope === 'high'
  )?.severeHalt

  // Chapter 3: Bubble forensics
  const cycles: GuideBubbleCycle[] = macro.capital.bubbles.cycles.map((c) => ({
    id: c.id,
    shortName: shortCycleName(c.id, c.name),
    name: c.name,
    peakYear: c.peakYear,
    capexPctGdpMid: c.capexPctGdpMid,
    assetUsefulLifeYears: c.assetUsefulLifeYears,
    equityDrawdownPct: c.equityDrawdownPct,
    peakShillerCape: c.peakShillerCape,
    productivityLagYears: c.buildoutToProductivityLagYears,
    isOngoing: c.isOngoingCycle,
    quarters: c.elapsedOrCompletedQuarters
  }))

  const hyp = macro.capital.fiveHyperscalers
  const pc = macro.capital.privateCredit
  const patience26Raised = macro.capital.patience.summary.cohorts.find((c) => c.label === '2026 raised')
  const patience26Maint = macro.capital.patience.summary.cohorts.find((c) => c.label === '2026 maintained')
  const perm5dTest = macro.capital.patience.summary.exactTests.find(
    (t) => t.comparison === '2026 maintained vs 2026 raised' && t.metric === '5d'
  )

  const tripwireForecasts: GuideForecastPoint[] = [
    pickForecast(forecastById, 'fcst-pre-capex-raise-5d-penalty-2027', 'CapEx raise 5-day stock penalty'),
    pickForecast(forecastById, 'fcst-pre-hyperscaler-capex-cut-15pct-2028', 'Hyperscaler CapEx cut ≥15%'),
    pickForecast(forecastById, 'fcst-pre-sdh100rt-sub150-life-cut-2028', 'H100 spot <$1.50 triggers life cut'),
    pickForecast(forecastById, 'fcst-pre-neocloud-spv-stress-hy600-2029', 'Neocloud / SPV HY spread ≥600 bps'),
    pickForecast(forecastById, 'fcst-pre-cape-compress-30pct-sp500dd-2029', 'CAPE compression ≥30% drawdown'),
    pickForecast(forecastById, 'fcst-pre-ai-profit-clears-gpu-depr-2030', 'AI profits clear GPU depreciation'),
    pickForecast(forecastById, 'fcst-pre-regime-e-2030', 'Regime E (Bubble Reset / Digestion)'),
    pickForecast(forecastById, 'fcst-pre-regime-e-2040', 'Regime E persistence (2040)')
  ]

  // Chapter 4: Brains & Robotics
  const subsystems: GuideSubsystemPoint[] = rawCognitionPanel.map((s) => ({
    id: s.id,
    shortName: shortSubsystemName(s.id, s.name),
    name: s.name,
    onsetMidYears: s.evolutionary_onset_years_ago_mid,
    log10Onset: s.log10_onset_years_mid,
    polarity: s.moravec_advantage_polarity,
    polarityScore: s.moravec_polarity_score,
    isPhysical: s.physical_actuation_flag === 1,
    maxRatio: s.max_throughput_ratio_bits_or_wpm
  }))

  const recency = cognition.analysis.evolutionaryRecency
  const usAutoBreakeven = robotics.tco.regionalBreakeven.find(
    (r) => r.countryIso2 === 'US' && r.sector === 'manufacturing'
  )

  // Chapter 5: People & Evolutionary
  const stanceCohorts = people.stances.cohortByAlignmentPrimary
  const academicSplit = people.stances.institutionalRoleSplit.find((r) => r.stratum === 'academic_and_public_safety')
  const commercialSplit = people.stances.institutionalRoleSplit.find(
    (r) => r.stratum === 'commercial_capital_and_hardware'
  )

  const mythCorrections = rawNeuromod.slice(0, 3).map((n) => ({
    name: n.name,
    myth: truncate(n.popular_myth_corrected, 220)
  }))

  // Chapter 7: Software & SaaS
  const eol = softwareHistory.analysis.endOfLifeRevocabilitySummary
  const fourWay = saas.analysis.cohortEraSummaries.fourWay
  const perSeatPre = fourWay.find((r) => r.cohort === 'per_seat' && r.era === 'pre_ai')
  const perSeatAi = fourWay.find((r) => r.cohort === 'per_seat' && r.era === 'ai_era')
  const hybridAi = fourWay.find((r) => r.cohort === 'hybrid_seat_usage' && r.era === 'ai_era')

  // Chapter 8: Playbook — 9 archetypes & staggered unlock odds
  const archetypes: GuideArchetypeRow[] = rawArchetypes.map((a) => ({
    id: a.id,
    shortName: shortArchetypeName(a.id, a.name),
    name: a.name,
    isNegativeControl: a.is_negative_control === 1,
    codeCommoditizationExposure: a.code_commoditization_exposure_1_5,
    codeInsulation: a.code_insulation_1_5,
    nonCodeMoat: a.non_code_moat_strength_1_5,
    ownershipResilience: a.ownership_backlash_resilience_1_5,
    distributionCacDefensibility: a.distribution_cac_defensibility_1_5,
    targetHorizonWindow: a.target_horizon_window.replace('_', '–'),
    activeAnalogs: a.active_or_acquired_analog_count,
    totalAnalogs: a.analog_count,
    offlinePerpetualAnalogs: a.offline_perpetual_analog_count,
    monetizationShort: truncate(a.monetization_and_ownership_model, 130),
    failureModeShort: truncate(a.steelmanned_failure_mode, 145),
    bullTriggerShort: truncate(a.bull_confirmation_trigger, 140),
    bearTriggerShort: truncate(a.bear_falsification_trigger, 140)
  }))

  const staggeredUnlocks: GuideForecastPoint[] = [
    pickForecast(forecastById, 'fcst-pre-wave3-enterprise-zdr-persist-2029', 'Enterprise ZDR blocks training'),
    pickForecast(forecastById, 'fcst-pre-p11-per-seat-ndr-le105pct-2028', 'Per-seat SaaS NDR stays ≤105%'),
    pickForecast(forecastById, 'fcst-pre-us-auto-replacement-25pct-2035', 'US auto robot share ≥25%'),
    pickForecast(forecastById, 'fcst-pre-p11-per-seat-ev-discount-15pct-2028', 'Per-seat valuation discount ≥15%'),
    pickForecast(forecastById, 'fcst-pre-us-warehouse-replacement-20pct-2035', 'US warehouse robot share ≥20%'),
    pickForecast(forecastById, 'fcst-pre-ai-profit-clears-gpu-depr-2030', 'AI profits clear GPU depreciation'),
    pickForecast(forecastById, 'fcst-pre-metr-h80-40h-2030', 'METR 80% horizon hits 40 hours'),
    pickForecast(forecastById, 'fcst-pre-p11-agentforce-outcome-50pct-2028', 'Outcome pricing ≥50% of Agentforce'),
    pickForecast(forecastById, 'fcst-pre-workarena-l3-85pct-2029', 'Enterprise WorkArena L3 ≥85%'),
    pickForecast(forecastById, 'fcst-pre-pi-residual-asr-sub010pct-2028', 'Prompt-injection ASR <0.1025%'),
    pickForecast(forecastById, 'fcst-pre-tesla-optimus-20k-week-2028', 'Optimus hits 20k units/week')
  ]

  // Chapter 9: Methodology 7-pillar snapshot
  const ops = methodology.opsSnapshot
  const p1 = ops.pillar_1_crawl_cache
  const p2 = ops.pillar_2_web_sources
  const p3 = ops.pillar_3_prisma_yield
  const p4 = ops.pillar_4_planning_governance
  const p5 = ops.pillar_5_qa_convergence
  const p7 = ops.pillar_7_compute_quota

  const analogTotal = archetypes.reduce((acc, a) => acc + a.totalAnalogs, 0)
  const analogSurvivors = archetypes.reduce((acc, a) => acc + a.activeAnalogs, 0)
  const offlinePerpetual = archetypes.reduce((acc, a) => acc + a.offlinePerpetualAnalogs, 0)

  return {
    meta: {
      datasetVersion: overview.datasetVersion,
      generatedAt: overview.generatedAt,
      totalRows: overview.totalRows,
      populatedTables: overview.populatedTables,
      registeredTables: overview.registeredTables,
      sqlViews: overview.sqlViews,
      sourceCount: overview.sourceCount,
      modelCount: overview.modelCount,
      evalCount: overview.evalCount,
      findingCount: overview.findingCount,
      e1FindingCount: overview.findingsByTier.E1 ?? 0,
      forecastCount: overview.forecastCount,
      blockerCount: overview.blockerCount,
      mechanismCount: overview.mechanismCount,
      estimatedReadMinutes: 18,
      academicNotice:
        'Strictly academic economic, scientific, and historical synthesis — never financial, market-timing, legal, medical, or investment advice.',
      guardrailsNotice:
        'Goldwater-Rule public-record biographies only · Peer-reviewed neuroscience (no pop-science slogans) · Balanced non-survivor cohorts · Zero cross-unit composite scores.'
    },
    sources,
    findings,
    progressChart: {
      eciFrontier,
      quarterlyPrices,
      dropFactorAllHostX: deflationAll120.dropFactorX,
      dropFactorMajorCloudX: deflationMajor120.dropFactorX,
      firstUsdM: deflationAll120.firstBlendedUsdPerM,
      latestAllHostUsdM: deflationAll120.latestBlendedUsdPerM,
      latestMajorCloudUsdM: deflationMajor120.latestBlendedUsdPerM,
      eciStart: firstEci?.value ?? 122.77,
      eciLatest: latestEci?.value ?? 177.25,
      eciLatestDate: latestEci?.date ?? '2026-12-21',
      modelsTotal: progress.meta.modelsTotal,
      flopsModelsCount: progress.fourFactor.matchedPoints.length,
      disclosure2026Pct: disc2026?.disclosurePct ?? 14.2,
      soMonthlyCollapsePct: corpora.meta.soMonthlyCollapsePct,
      github2026Count: corpora.meta.github2026Count,
      htmlBotSharePct: 59.8,
      ccLatestUsableYieldPct,
      ccYieldDropPp: Number((ccLatestUsableYieldPct - preCcYield).toFixed(1)),
      oaPermissivePct: 11.1,
      academicStartPct: 34.55,
      academicEndPct: 0,
      workArenaL3Pct: 11.5
    },
    physicalWalls: {
      dcCampusCount: macro.infra.dcs.length,
      gridQueueCount: macro.infra.gridQueues.length,
      zoningEventCount: macro.infra.zoning.length,
      constrainingCampusCount: 11,
      constrainingGw: 13.048,
      spofNodeCount: macro.infra.spofNodes.length,
      spofEdgeCount: macro.infra.spofEdges.length,
      chinaDomesticMultipleX: macro.geopolitics.china.domesticGrowthMultiple ?? 25.99,
      chinaModels165Plus: macro.geopolitics.china.cnModelsIn165Plus,
      chinaDcCount: macro.geopolitics.china.dcs.count,
      chinaPlannedGw: Number(macro.geopolitics.china.dcs.plannedPowerGw.toFixed(2)),
      shockFourYrLowPct: shockFourYrLow !== undefined ? Number((shockFourYrLow * 100).toFixed(1)) : 6.2,
      shockFourYrHighPct: shockFourYrHigh !== undefined ? Number((shockFourYrHigh * 100).toFixed(1)) : 42.0,
      keyChokepoints: [
        {
          node: 'EUV Lithography',
          ownerRegion: 'Netherlands / Germany (ASML, Zeiss, TRUMPF)',
          shareLabel: '95.05% non-China H100e gate',
          leadTime: '24–60 mo new-tool halt',
          chinaStatus: 'Prototype only (8–15 yr lag)'
        },
        {
          node: 'Leading-Edge Foundries',
          ownerRegion: 'Taiwan (TSMC N5/N4/N3 + CoWoS)',
          shareLabel: '96.29% of Q2 2026 H100e',
          leadTime: '24–84 mo severe halt',
          chinaStatus: 'SMIC 3.71% global share'
        },
        {
          node: 'AI Accelerator Design',
          ownerRegion: 'US (NVIDIA vs. TPU/Trainium ASICs)',
          shareLabel: '66.26% H100e / 81.13% spend',
          leadTime: 'Shared TSMC + HBM funnel',
          chinaStatus: 'CloudMatrix 384 (2.94× density lag)'
        },
        {
          node: 'HBM & Substrates',
          ownerRegion: 'S. Korea / Japan (SK hynix, Micron, Ajinomoto)',
          shareLabel: '~95%+ ABF; 72–87% HBM margins',
          leadTime: '18–36 mo greenfield fab',
          chinaStatus: 'Lagging 1–3 gen'
        },
        {
          node: 'Grid Gear & Transformers',
          ownerRegion: 'Global (GEV, Siemens, Hitachi, Vertiv)',
          shareLabel: 'Backlogs sold out ($196.7B GEV RPO)',
          leadTime: '3–7 yr interconnect queue',
          chinaStatus: 'Commercial cost leader'
        },
        {
          node: 'Gallium, Germanium & NdFeB',
          ownerRegion: 'China (midstream refining)',
          shareLabel: '99% primary Ga · ~90% NdFeB magnets',
          leadTime: '5–10 yr mine-to-magnet',
          chinaStatus: 'Dominant exporter (leverage)'
        }
      ]
    },
    bubbleForensics: {
      cycles,
      hyperscalers: {
        ttmRevenueUsdB: hyp.ttmRevenueUsdB,
        ttmOcfUsdB: hyp.ttmOcfUsdB,
        ttmCapexUsdB: hyp.ttmCapexUsdB,
        ttmDaUsdB: hyp.ttmDaUsdB,
        ttmCapexToDa: hyp.ttmCapexToDaRatio,
        latestQAnnCapexUsdB: hyp.latestQAnnualizedCapexUsdB,
        latestQAnnDaUsdB: hyp.latestQAnnualizedDaUsdB,
        latestQCapexToDa: hyp.latestQCapexToDaRatio,
        ttmFcfUsdB: hyp.ttmFcfUsdB,
        ttmSbcUsdB: hyp.ttmSbcUsdB,
        ttmSbcAdjFcfUsdB: hyp.ttmSbcAdjustedFcfUsdB,
        latestQAnnFcfUsdB: hyp.latestQAnnualizedFcfUsdB,
        tier1DebtUsdB: hyp.tier1DebtUsdB,
        tier1ToEbitda: hyp.tier1ToEbitda,
        tier2OnBsUsdB: hyp.tier2OnBsUsdB,
        tier2ToEbitda: hyp.tier2ToEbitda,
        tier3Pv70UsdB: hyp.tier3Pv70UsdB,
        tier3Pv70ToEbitda: hyp.tier3Pv70ToEbitda,
        tier4NominalUsdB: hyp.tier4NominalUsdB,
        tier4NominalToEbitda: hyp.tier4NominalToEbitda,
        nvdaBackstopsUsdB: macro.capital.nvidiaStandalone.nvdaNonOverlappingBackstopsUsdB ?? 178,
        circularPoolCount: macro.capital.circular.e1Pools.length,
        netOffBsPoolUsdB: 271.1
      },
      gpuDiscounts: macro.capital.gpuLifecycle.coreweaveDiscounts.map((d) => ({
        gpu: d.gpuGeneration,
        onDemandUsd: d.onDemandUsd,
        spotUsd: d.spotUsd,
        discountPct: d.discountPct
      })),
      awsCuts: macro.capital.gpuLifecycle.awsCuts.map((c) => ({
        instance: c.instance,
        gpu: c.gpuGeneration,
        cutPct: c.cutPct
      })),
      privateCredit: {
        debtEnd2025UsdT: pc.anchors.bis143DebtEnd2025UsdT,
        debtMid2026UsdT: pc.anchors.bis143DebtMid2026EstUsdT,
        banksAndPcPct: pc.anchors.banksAndPcSharePct,
        insurersPct: pc.anchors.insurersSharePct,
        fundsPct: pc.anchors.fundsSharePct,
        untracedNonUsPct: pc.anchors.untracedNonUsBondsSharePct,
        capitalWedgeX: pc.anchors.capitalChargeWedgeRatio,
        lifeInsurerHitPct: pc.anchors.usLifeInsurerStaticCapitalHitPct,
        lifeInsurerP90Pct: pc.anchors.usLifeInsurerP90CapitalHitPct,
        bankNbfiUsdT: pc.anchors.fedFsrBankNbfiCommitmentsUsdT,
        insurerNontradUsdB: pc.anchors.fedFsrInsurerNontraditionalUsdB,
        owlPermCapitalPct: pc.anchors.owlPermanentCapitalPct,
        atheneSurrenderPct: pc.anchors.atheneSurrenderChargePct,
        coreweaveDebtUsdB: macro.capital.coreweaveStandalone.totalDebtUsdB,
        coreweave2027WallUsdB: macro.capital.coreweaveStandalone.maturity2027WallUsdB,
        hyOasBps: pc.latestCredit.hyOasBps ?? 355,
        igOasBps: pc.latestCredit.igOasBps ?? 96,
        baa10yBps: pc.latestCredit.baa10ySpreadBps ?? 158,
        shillerCapeLatest: pc.latestCredit.shillerCape ?? 38.33,
        shillerCapePeak: 41.09,
        excessCapeYieldPct: pc.latestCredit.excessCapeYieldPct ?? 0.96,
        real10yPct: pc.latestCredit.real10yYieldPct ?? 2.86,
        period: pc.latestCredit.period
      },
      patience: {
        raised2026N: patience26Raised?.count ?? 7,
        raised2026Mean1d: patience26Raised?.mean1dPct ?? -2.1,
        raised2026Mean5d: patience26Raised?.mean5dPct ?? -5.28,
        maintained2026N: patience26Maint?.count ?? 3,
        maintained2026Mean1d: patience26Maint?.mean1dPct ?? 5.88,
        maintained2026Mean5d: patience26Maint?.mean5dPct ?? 10.99,
        perm5dP: perm5dTest?.permutationTwoSidedP ?? 0.0083
      },
      revenueHurdleLowUsdB: macro.capital.demand.anchors.aiRevHurdleLowUsdB,
      revenueHurdleHighUsdB: macro.capital.demand.anchors.aiRevHurdleHighUsdB,
      revenueHurdleLowPctGdp: macro.capital.demand.anchors.hurdleLowPctGdp,
      revenueHurdleHighPctGdp: macro.capital.demand.anchors.hurdleHighPctGdp,
      defenseFloor: {
        sipriGlobal2025UsdB: 2886.57,
        sipriToCapexX: 7.62,
        usAiDarpaUsdB: 17.72,
        usSharePct: 2.61,
        globalSharePct: 3.55
      },
      tripwireForecasts
    },
    brainsRobotics: {
      subsystems,
      pooledInverseMoravecScore: null,
      onsetSpanOom: Number(recency.onsetSpanOrdersOfMagnitude.toFixed(2)),
      spearmanRho: Number(recency.spearmanMid.toFixed(3)),
      oneSidedP: recency.exactPermutation.oneSidedP,
      twoFactorR2: 0.937,
      powerPenaltyX: 70,
      rctPositive: cognition.meta.rctPositiveCount,
      rctNegative: cognition.meta.rctNegativeCount,
      bandwidthCount: cognition.meta.bandwidthCount,
      ifr2025Installs: robotics.meta.ifr2025GlobalInstalls,
      ifr2025Stock: robotics.meta.ifr2025GlobalStock,
      q32026Humanoids: robotics.meta.q32026CumulativeHumanoids,
      optimusGapX: 1040,
      vlaCount: robotics.meta.vlaModelCount,
      vlaTeleopDisclosed: robotics.meta.vlaTeleopDisclosedCount,
      vlaInterventionDisclosed: robotics.meta.vlaInterventionDisclosedCount,
      usHumanoidTco2ShiftUsd: usAutoBreakeven?.robotFteTco2030MidUsd ?? 31686,
      usHumanoidTco1ShiftUsd: 63373,
      usAutoLoadedWageUsd: usAutoBreakeven?.loadedAnnualWageUsd ?? 73815,
      physicalSocCount: robotics.meta.physicalSocCount,
      physicalWorkersM: Number((robotics.dualFront.usMacroAnchors.physicalPanelEmpK / 1000).toFixed(1)),
      dualExposedSocCount: robotics.meta.dualExposedSocCount,
      dualExposedWorkersM: Number((robotics.meta.dualExposedEmpK / 1000).toFixed(2)),
      spofCapUnitsYr: 904960,
      usU3Spof2035: 6.03,
      usU3Spof2040: 7.73
    },
    peoplePower: {
      figureCount: people.meta.figureCount,
      edgeCount: people.meta.edgeCount,
      stanceShiftCount: people.meta.shiftCount,
      giantComponentPct: people.meta.giantComponentShareOfConnectedPct,
      top5HubFlowPct: people.meta.top5BetweennessSharePct,
      splinterRecouplePct: people.network.reconsolidationMetrics.recoupledWithin2HopsPct,
      academicReversalPct: academicSplit?.counts.reversedOrDivergedPct ?? 0,
      commercialReversalPct: commercialSplit?.counts.reversedOrDivergedPct ?? 34.8,
      frontierLeaderReversalPct: stanceCohorts.frontier_ai_leader?.reversedOrDivergedPct ?? 63.6,
      hardwareStewardReversalPct: stanceCohorts.hardware_spof_steward?.reversedOrDivergedPct ?? 0,
      neuromodLoopCount: evolutionary.meta.loopCount,
      equilibriaCaseCount: evolutionary.meta.caseCount,
      reverseAcquihireTotalUsdB: evolutionary.meta.reverseAcquihireTotalUsdB,
      mythCorrections
    },
    bottlenecksFutures: {
      regimes2030: overview.regimeSimplex2030,
      regimes2040: overview.regimeSimplex2040,
      blockers: overview.blockers,
      sev5Count: trajectories.meta.blockerSev5Count,
      sev4Count: trajectories.meta.blockerSev4Count,
      sev3Count: trajectories.meta.blockerSev3Count,
      claimAuditCount: trajectories.meta.claimFrontier39Count,
      securityAuditCount: trajectories.meta.securityAuditCount,
      securityIncidentCount: trajectories.meta.securityIncidentCount,
      securityDomainCount: trajectories.meta.securityDomainCount,
      cisaKev2026: 383,
      cisaKevYoyPct: 56.3,
      kevMedianDays: 3,
      dbirMedianDays: 43,
      agentDojoUndefendedPct: 57.69,
      echoLeakCvss: 9.3,
      hfPicklePct: 44.9,
      fbiIc3AiUsdM: 893.35
    },
    softwareSaas: {
      cohortCount: 296,
      revocationEventCount: softwareHistory.meta.revocationEventCount,
      offlineStartCount: eol.offlineStartCount,
      offlineErodedCount: eol.offlineToTetheredOrCloudCount,
      offlineErosionPct: eol.offlineErosionPct,
      cloudStartCount: eol.cloudStartCount,
      cloudToOfflineReversals: eol.cloudToOfflineReverseCount,
      steamSurgeX: 3.05,
      steamMedianRevUsd: 642,
      saasIssuerCount: saas.meta.issuerCount,
      saasMarketRows: saas.meta.totalMarketRows,
      perSeatPreEvNtm: perSeatPre?.evNtmMedian ?? 9.7,
      perSeatAiEvNtm: perSeatAi?.evNtmMedian ?? 5.22,
      perSeatPreNdr: perSeatPre?.ndrExactMedian ?? 114,
      perSeatAiNdr: perSeatAi?.ndrExactMedian ?? 101,
      hybridAiNdr: hybridAi?.ndrExactMedian ?? 115,
      perSeatPreCacMo: perSeatPre?.cacGaapMedian ?? 24.78,
      perSeatAiCacMo: perSeatAi?.cacGaapMedian ?? 40.47,
      perSeatDiscountPct: -25.2,
      thinWrapperGrrSub50Pct: 23
    },
    playbook: {
      pooledArchetypeScore: null,
      archetypes,
      analogSurvivorCount: analogSurvivors,
      analogTotalCount: analogTotal,
      offlinePerpetualCount: offlinePerpetual,
      staggeredUnlocks
    },
    methodology: {
      providerCount: p1.provider_count,
      rawFilesTotal: p1.raw_files_total,
      rawBytesGb: Number((p1.raw_bytes_total / 1e9).toFixed(2)),
      adaptersTotal: p1.adapters_total,
      adaptersZeroAuth: p1.adapters_zero_auth,
      totalSources: p2.total_sources,
      uniqueDomains: p2.unique_domains,
      shaVerifiedCount: p2.sha_verified_count,
      waybackCount: p2.wayback_count,
      prismaSweeps: p3.prisma_sweeps,
      recordsScreened: p3.records_screened,
      recordsIncluded: p3.records_included,
      dossierWords: p3.content_dossier_words,
      decisionsLogged: p4.decisions_logged_total,
      userOverrides: p4.user_overrides_count,
      cellsAudited: p5.cells_audited,
      unfilledGaps: p5.unfilled_gaps,
      redteamRounds: p5.redteam_rounds,
      defectsFound: p5.defects_found,
      defectsFixed: p5.defects_fixed,
      ciTestsPassing: p5.ci_tests_passing,
      ciAssertionsPassing: p5.ci_assertions_passing,
      activeHours180s: p7.net_active_hours_180s,
      cacheHitPct: Number((p7.cache_hit_ratio * 100).toFixed(2)),
      apiCostProxyMidUsd: p7.api_cost_proxy_usd_mid,
      freezeTag: methodology.meta.freezeTag
    }
  }
}
