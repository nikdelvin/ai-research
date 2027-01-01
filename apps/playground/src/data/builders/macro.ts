import { Database } from 'bun:sqlite'
import { analyzeAutomationDemand } from '../../../../../packages/cli/src/automation-demand.ts'
import { analyzeHistoricalBubbles } from '../../../../../packages/cli/src/bubble-cliometrics.ts'
import { analyzeChinaStack } from '../../../../../packages/cli/src/china-stack-analysis.ts'
import { analyzeLongDuree } from '../../../../../packages/cli/src/long-duree-synthesis.ts'
import { analyzeMacroDebt } from '../../../../../packages/cli/src/macro-debt-analysis.ts'
import { analyzeSpofDag } from '../../../../../packages/cli/src/spof-dag-analysis.ts'
import { DIST_DB_PATH } from './shared.ts'

export interface MacroDicts {
  readonly orgs: readonly string[]
  readonly srcs: readonly string[]
  readonly ctrys: readonly string[]
  readonly statuses: readonly string[]
  readonly cats: readonly string[]
}

export interface MacroMeta {
  readonly generatedAt: string
  readonly dcCount: number
  readonly dcActiveItGw: number
  readonly dcActiveFacilityGw: number
  readonly dcPlannedGw: number
  readonly dcUnbuiltGw: number
  readonly dcActiveCapexUsdB: number
  readonly dcPlannedCapexUsdB: number
  readonly txUsSwSites: number
  readonly txUsSwPlannedGw: number
  readonly txUsSwSharePct: number
  readonly gridQueueCount: number
  readonly dcLoadCount: number
  readonly eiaPriceCount: number
  readonly zoningCount: number
  readonly chipQuarterCount: number
  readonly latestCompleteChipQuarter: string
  readonly spofCount: number
  readonly spofEdgeCount: number
  readonly exportControlCount: number
  readonly disasterCount: number
  readonly issuerCount: number
  readonly dealCount: number
  readonly netOffBsDealCount: number
  readonly netOffBsPoolUsdB: number
  readonly grossInsurerChannelUsdB: number
  readonly grossPcDcChannelUsdB: number
  readonly privateCreditCount: number
  readonly sbcAnnualCount: number
  readonly antitrustCount: number
  readonly reverseAcquihireCount: number
  readonly reverseAcquihireUsdB: number
  readonly secondaryTenderCount: number
  readonly secondaryTenderUsdB: number
  readonly gpuSpotCount: number
  readonly patienceEventCount: number
  readonly shillerCount: number
  readonly bubbleCycleCount: number
  readonly macroQuarterCount: number
  readonly demandIndicatorCount: number
  readonly longDureeEntityCount: number
  readonly longWaveCount: number
  readonly sovHistoryCount: number
  readonly demoProjCount: number
  readonly defenseHistoryCount: number
  readonly metascienceCount: number
  readonly chinaSpofCount: number
  readonly chinaDomesticMultiple: number | null
  readonly chinaQuarantinedPricingRows: number
  readonly chinaModelsIn165Plus: number
  readonly pooledLongDureeStressScore: null
  readonly pooledGrandMean: null
  readonly academicDisclaimer: string
}

/** [id, name, ownerIdx, ctryIdx, region, statusIdx, curItMw, curFacMw, planFacMw, capexUsdB, zoningFlag, srcIdx] */
export type DcTuple = readonly [
  string,
  string,
  number,
  number,
  string,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  0 | 1,
  number
]

/** [region, ctryIdx, metric, period, value, unit, ratio, srcIdx] */
export type GridQueueTuple = readonly [string, number, string, string, number, string, number | null, number]

/** [seriesGroup, period, dcTwh, dcSharePct] */
export type DcLoadTuple = readonly [string, string, number | null, number | null]

/** [region, period, indCkwh, comCkwh, resCkwh] */
export type EiaPriceTuple = readonly [string, string, number | null, number | null, number | null]

/** [eventId, date, ctryIdx, jurisdiction, domain, direction, capacityMw, usdM, summary, srcIdx] */
export type ZoningTuple = readonly [
  string,
  string,
  number,
  string,
  string,
  string,
  number | null,
  number | null,
  string,
  number
]

/** [quarter, vendors, completeFlag, cumH100eM, qH100eM, cumPowerGw, cumCapexUsdB, nvdaSharePct, cnCumH100eM] */
export type ChipQuarterTuple = readonly [
  string,
  number,
  0 | 1,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/** [id, name, catIdx, subsystem, domGeo, concPct, depth, up, anc, down, desc, ltLow, ltMid, ltHigh, hLow, hMid, hHigh, kinRisk, natRisk, geoCnt, disCnt] */
export type SpofNodeTuple = readonly [
  string,
  string,
  number,
  string,
  string,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  string,
  number,
  number
]

/** [eventId, kind, date, ctryIdx, jurisdiction, catOrHazard, direction, chokepointCnt, usdM, summary, srcIdx] */
export type GeoDisasterTuple = readonly [
  string,
  'export_control' | 'disaster',
  string,
  number,
  string,
  string,
  string,
  number,
  number | null,
  string,
  number
]

/** [dealId, name, dealType, statusIdx, sponsorIdx, counterparties, date, tier, principalB, onBsB, offBsB, includeFlag, netOffBsB, govWorkaround, hsrFlag, insiderRetPct, srcIdx] */
export type DealTuple = readonly [
  string,
  string,
  string,
  number,
  number,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  0 | 1,
  number | null,
  string,
  0 | 1 | null,
  number | null,
  number
]

/** [kind(0=cloud,1=secondary), host, observedAt, gen, tier, hourlyUsd, secondaryUsd, usdPerH100eHr, srcIdx] */
export type GpuSpotTuple = readonly [
  0 | 1,
  string,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  number
]

/** [orgIdx, fiscalPeriod, revB, ocfB, capexB, fcfB, sbcB, buybacksB, sbcAdjFcfB, srcIdx] */
export type SbcAnnualTuple = readonly [
  number,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number
]

/** [eventId, date, ctryIdx, jurisdiction, direction, posture, usdM, summary, srcIdx] */
export type AntitrustTuple = readonly [string, string, number, string, string, string, number | null, string, number]

/** [orgIdx, period, fiscalPeriod, direction, r1dPct, r5dPct, trailingPe, srcIdx] */
export type PatienceEventTuple = readonly [
  number,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  number
]

/** [period, cape, trCape, ecyPct, hyOasBps, igOasBps, real10yPct] */
export type ShillerTuple = readonly [
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/** [period, ictPctGdp, compPlusDcPctGdp, coePctGdp, coePctGdi, blsLaborIdx] */
export type MacroSeriesTuple = readonly [
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/** [id, dim, name, basePeriod, baseVal, latestPeriod, latestVal, deltaVal, unit, alignment, srcIdx] */
export type DemandScorecardTuple = readonly [
  string,
  string,
  string,
  string,
  number | null,
  string,
  number | null,
  number | null,
  string,
  string,
  number
]

/** [ctryIdx, bloc, debt99, debt26, rMinusG26, headroom26, jstCrises, wa40, wa50, oadr25, oadr40, oadr50, oecdNarrow24, oecdPlusVat24, mil25B, mil25PctGdp, defToCapex, sovAiYr, sovAiB, sovAiPctCapex, pwt19, pwt23, rdPctGdp] */
export type LongDureeEntityTuple = readonly [
  number,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/** [ctryIdx, year, debtPctGdp, rMinusGPct, crisisFlag] */
export type SovHistoryTuple = readonly [number, number, number | null, number | null, 0 | 1]

/** [ctryIdx, year, waPopIdx, oadr, narrowPlusVatPct] */
export type DemoProjTuple = readonly [number, number, number | null, number | null, number | null]

/** [ctryIdx, year, milUsdB, milPctGdp, sovAiUsdB] */
export type DefHistoryTuple = readonly [number, number, number | null, number | null, number | null]

/** [ctryIdx, year, tfpIdx, blsTfpIdx, fdaNme, acadAiPct] */
export type MetaSeriesTuple = readonly [number, number, number | null, number | null, number | null, number | null]

/** [id, name, catIdx, status, concPct, gapLow, gapHigh, champions, riskLevel] */
export type ChinaSpofTuple = readonly [
  string,
  string,
  number,
  string,
  number | null,
  number | null,
  number | null,
  string,
  string
]

export interface MacroIssuerRow {
  readonly orgId: string
  readonly orgName: string
  readonly latestFiscalPeriod: string
  readonly ttmRevenueUsdB: number | null
  readonly ttmCapexUsdB: number | null
  readonly ttmOcfUsdB: number | null
  readonly ttmFcfUsdB: number | null
  readonly ttmSbcAdjustedFcfUsdB: number | null
  readonly ttmEbitdaUsdB: number | null
  readonly tier1DebtUsdB: number | null
  readonly tier2OnBsUsdB: number | null
  readonly tier3Pv70UsdB: number | null
  readonly tier4NominalUsdB: number | null
  readonly tier4NominalToEbitda: number | null
  readonly tier4PlusBackstopsUsdB: number | null
  readonly tier4PlusBackstopsToEbitda: number | null
  readonly gpuUsefulLifeYears: number | null
}

export interface MacroBubbleCycle {
  readonly id: string
  readonly name: string
  readonly eraStartYear: number
  readonly peakYear: number | null
  readonly troughYear: number | null
  readonly capexPctGdpMid: number
  readonly capexPctGdpLow: number
  readonly capexPctGdpHigh: number
  readonly assetUsefulLifeYears: number
  readonly assetSurvivalClass: string | null
  readonly equityDrawdownPct: number | null
  readonly broadMarketDrawdownPct: number | null
  readonly debtDefaultSeverity: string
  readonly peakShillerCape: number | null
  readonly buildoutToProductivityLagYears: number | null
  readonly isOngoingCycle: boolean
  readonly elapsedOrCompletedQuarters: number | null
  readonly perezPhase: string | null
}

export interface MacroShockCluster {
  readonly id: string
  readonly name: string
  readonly impactClass: string
  readonly low: number
  readonly mid: number
  readonly high: number
  readonly nodeCount: number
}

export interface MacroShockPoint {
  readonly horizon: string
  readonly envelope: string
  readonly severeHalt: number
  readonly growthThrottle: number
  readonly anyCluster: number
  readonly dualShock: number
  readonly naiveAll19: number
}

export interface MacroPayload {
  readonly meta: MacroMeta
  readonly dicts: MacroDicts
  readonly infra: {
    readonly dcs: readonly DcTuple[]
    readonly gridQueues: readonly GridQueueTuple[]
    readonly dcLoad: readonly DcLoadTuple[]
    readonly eiaPrices: readonly EiaPriceTuple[]
    readonly zoning: readonly ZoningTuple[]
    readonly chips: readonly ChipQuarterTuple[]
    readonly spofExposure: {
      readonly chipQuarter: string
      readonly totalH100eMillions: number
      readonly totalTdpGw: number
      readonly totalPricedCapexUsdB: number
      readonly tsmcSharePct: number
      readonly smicSharePct: number
      readonly nonChinaEuvSharePct: number
      readonly nvidiaSharePct: number
      readonly nvidiaPricedCapexSharePct: number
      readonly customAsicsSharePct: number
      readonly customAsicsPricedCapexSharePct: number
      readonly txPlusUsSwSitesCount: number
      readonly txPlusUsSwPlannedGw: number
      readonly txPlusUsSwSharePct: number
    }
    readonly spofNodes: readonly SpofNodeTuple[]
    readonly spofEdges: readonly (readonly [string, string])[]
    readonly hbm4Sensitivity: {
      readonly addedEdge: { readonly from: string; readonly to: string; readonly rationale: string }
      readonly baselineEdges: number
      readonly sensitivityEdges: number
      readonly baselineMaxDepth: number
      readonly sensitivityMaxDepth: number
      readonly tsmcTransitiveDescendantBefore: number
      readonly tsmcTransitiveDescendantAfter: number
      readonly hbmTransitiveAncestorsBefore: number
      readonly hbmTransitiveAncestorsAfter: number
    }
    readonly shocks: {
      readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
      readonly clusters: readonly MacroShockCluster[]
      readonly matrix: readonly MacroShockPoint[]
    }
    readonly geoDisasters: readonly GeoDisasterTuple[]
  }
  readonly capital: {
    readonly fiveHyperscalers: {
      readonly ttmRevenueUsdB: number
      readonly ttmCapexUsdB: number
      readonly ttmOcfUsdB: number
      readonly ttmFcfUsdB: number
      readonly ttmSbcUsdB: number
      readonly ttmSbcAdjustedFcfUsdB: number
      readonly ttmDaUsdB: number
      readonly ttmCapexToDaRatio: number
      readonly latestQAnnualizedCapexUsdB: number
      readonly latestQAnnualizedFcfUsdB: number
      readonly latestQAnnualizedDaUsdB: number
      readonly latestQCapexToDaRatio: number
      readonly ttmEbitdaUsdB: number
      readonly tier1DebtUsdB: number
      readonly tier1ToEbitda: number
      readonly tier2OnBsUsdB: number
      readonly tier2ToEbitda: number
      readonly uncommencedLeasesUsdB: number
      readonly vieRvgUsdB: number
      readonly tier3Pv70UsdB: number
      readonly tier3Pv70ToEbitda: number
      readonly tier4NominalUsdB: number
      readonly tier4NominalToEbitda: number
      readonly undrawnLabEquityMemoUsdB: number
    }
    readonly nvidiaStandalone: {
      readonly ttmRevenueUsdB: number | null
      readonly ttmEbitdaUsdB: number | null
      readonly tier1DebtUsdB: number | null
      readonly tier4NominalUsdB: number | null
      readonly tier4NominalToEbitda: number | null
      readonly nvdaNonOverlappingBackstopsUsdB: number | null
      readonly tier4PlusBackstopsUsdB: number | null
      readonly tier4PlusBackstopsToEbitda: number | null
      readonly marketCapUsdB: number
      readonly trailingPe: number
    }
    readonly coreweaveStandalone: {
      readonly recourseDebtUsdB: number
      readonly nonRecourseDebtUsdB: number
      readonly totalDebtUsdB: number
      readonly maturity2027WallUsdB: number
      readonly cancellableDeferredRevUsdB: number
    }
    readonly contingentReconciliation: {
      readonly nvdaBackstopsUsdB: number
      readonly metaVieRvgUsdB: number
      readonly alphabetVieRvgUsdB: number
      readonly amazonUndrawnNpaUsdB: number
      readonly microsoftUndrawnNpaUsdB: number
      readonly summedTotalUsdB: number
      readonly sqlAuditSumUsdB: number
      readonly exactMatch: boolean
    }
    readonly issuers: readonly MacroIssuerRow[]
    readonly deals: readonly DealTuple[]
    readonly circular: {
      readonly e1Pools: readonly {
        readonly dealId: string
        readonly sponsorOrgId: string
        readonly status: string
        readonly principalUsdB: number
        readonly onBsUsdB: number | null
        readonly offBsUsdB: number | null
        readonly note: string
      }[]
      readonly e5Sensitivity: readonly {
        readonly sharePct: number
        readonly nvda9mDcCycledUsdB: number
        readonly nvdaQ3DcCycledUsdB: number
        readonly nvdaQ3DcOrganicUsdB: number
      }[]
      readonly fraud2000Controls: readonly {
        readonly dealId: string
        readonly sponsorOrgId: string
        readonly principalUsdB: number
        readonly contrast: string
      }[]
    }
    readonly privateCredit: {
      readonly anchors: {
        readonly bis143DebtEnd2025UsdT: number
        readonly bis143DebtMid2026EstUsdT: number
        readonly banksAndPcSharePct: number
        readonly insurersSharePct: number
        readonly fundsSharePct: number
        readonly untracedNonUsBondsSharePct: number
        readonly usNaicChargePer100Usd: number
        readonly solvencyIIChargePer100Usd: number
        readonly capitalChargeWedgeRatio: number
        readonly usLifeInsurerStaticCapitalHitPct: number
        readonly usLifeInsurerP90CapitalHitPct: number
        readonly fedFsrBankNbfiCommitmentsUsdT: number
        readonly fedFsrInsurerNontraditionalUsdB: number
        readonly obdcPikSharePct: number
        readonly owlPermanentCapitalPct: number
        readonly atheneSurrenderChargePct: number
        readonly atheneNonSurrenderablePct: number
      }
      readonly latestCredit: {
        readonly period: string
        readonly shillerCape: number | null
        readonly shillerTrCape: number | null
        readonly excessCapeYieldPct: number | null
        readonly real10yYieldPct: number | null
        readonly hyOasBps: number | null
        readonly igOasBps: number | null
        readonly baa10ySpreadBps: number | null
      }
      readonly activeChannelDealsCount: number
      readonly scenarios: readonly {
        readonly id: string
        readonly label: string
        readonly triggerCondition: string
        readonly transmissionPath: string
        readonly estimatedHyOasBandBps: string
        readonly systemicBankSolvencyRisk: string
      }[]
    }
    readonly nvidiaStress: {
      readonly q3DcAnnUsdB: number
      readonly q3DcSharePct: number
      readonly ttmRevUsdB: number
      readonly ttmEbitdaUsdB: number
      readonly ttmEbitdaMarginPct: number
      readonly asicComp: {
        readonly totalH100eM: number
        readonly totalPricedSpendUsdB: number
        readonly nvidiaH100eSharePct: number
        readonly nvidiaSpendSharePct: number
        readonly nvidiaUsdPerH100e: number
        readonly customAsicH100eSharePct: number
        readonly customAsicSpendSharePct: number
        readonly customAsicUsdPerH100e: number
        readonly spendCompressionRatio: number
      }
      readonly asc280: readonly {
        readonly orgId: string
        readonly fiscalPeriod: string
        readonly topCount: number | null
        readonly sharePct: number | null
      }[]
      readonly stressMatrix: readonly {
        readonly basePct: number
        readonly pullbackPct: number
        readonly asicShiftPp: number
        readonly marginHitBps: number
        readonly revUsdB: number
        readonly revDeltaPct: number
        readonly ebitdaUsdB: number
        readonly ebitdaDeltaPct: number
      }[]
    }
    readonly gpuSpot: readonly GpuSpotTuple[]
    readonly gpuLifecycle: {
      readonly coreweaveDiscounts: readonly {
        readonly gpuGeneration: string
        readonly onDemandUsd: number
        readonly spotUsd: number
        readonly discountPct: number
      }[]
      readonly awsCuts: readonly {
        readonly instance: string
        readonly gpuGeneration: string
        readonly cutPct: number
      }[]
      readonly gaapPolicies: readonly {
        readonly orgId: string
        readonly lifeYears: number
        readonly note: string
      }[]
      readonly breakevenBases: readonly {
        readonly baseId: string
        readonly baseLabel: string
        readonly capitalBaseUsdB: number
        readonly capitalKind: string
      }[]
      readonly ttmGaapDaUsdB: number
      readonly usGdpUsdB: number
      readonly usCoeUsdB: number
    }
    readonly sbcAnnual: readonly SbcAnnualTuple[]
    readonly antitrust: readonly AntitrustTuple[]
    readonly patience: {
      readonly summary: {
        readonly totalEvents: number
        readonly raisedCount: number
        readonly maintainedCount: number
        readonly cutCount: number
        readonly metaRaisedShare: {
          readonly metaCount: number
          readonly totalRaised: number
          readonly sharePct: number
        }
        readonly cohorts: readonly {
          readonly label: string
          readonly count: number
          readonly mean1dPct: number
          readonly median1dPct: number
          readonly mean5dPct: number
          readonly median5dPct: number
          readonly negativeShare1dPct: number
          readonly negativeShare5dPct: number
        }[]
        readonly exactTests: readonly {
          readonly comparison: string
          readonly metric: string
          readonly diffMeanAMinusB: number
          readonly permutationTwoSidedP: number
          readonly mannWhitneyTwoSidedP: number
        }[]
        readonly spread2026MaintainedMinusRaised1dPp: number
        readonly spread2026MaintainedMinusRaised5dPp: number
      }
      readonly events: readonly PatienceEventTuple[]
    }
    readonly shiller: readonly ShillerTuple[]
    readonly bubbles: {
      readonly cycles: readonly MacroBubbleCycle[]
      readonly similarity: readonly {
        readonly id: string
        readonly name: string
        readonly distance: number
        readonly nAxesUsed: number
      }[]
      readonly shillerAnchors: readonly {
        readonly period: string
        readonly label: string
        readonly cape: number | null
        readonly trCape: number | null
        readonly ecyPct: number | null
      }[]
      readonly completedMedians: {
        readonly completedCount: number
        readonly capexPctGdpMedian: number
        readonly assetUsefulLifeMedian: number
        readonly buildoutToProductivityLagMedian: number
        readonly sectorEquityDrawdownMedian: number
        readonly investorPatienceQuartersMedian: number
        readonly aiElapsedQuartersSince2022Q4: number
        readonly aiElapsedMinusCompletedMedianQuarters: number
      }
    }
    readonly macroSeries: readonly MacroSeriesTuple[]
    readonly demand: {
      readonly overallVerdict: string
      readonly alignmentCounts: Readonly<Record<string, number>>
      readonly aiRampVsPre2019CoeGdp: number
      readonly aiRampVsPre2019CoeGdi: number
      readonly aiRampVsPre2019BlsIdx: number
      readonly anchors: {
        readonly gdpUsdB: number
        readonly coeUsdB: number
        readonly coePctGdp: number
        readonly ictPctGdp: number
        readonly blsLaborShareIdx: number
        readonly aiRevHurdleLowUsdB: number
        readonly aiRevHurdleHighUsdB: number
        readonly hurdleLowPctGdp: number
        readonly hurdleHighPctGdp: number
        readonly hurdleLowPctCoe: number
        readonly hurdleHighPctCoe: number
      }
      readonly scorecard: readonly DemandScorecardTuple[]
    }
  }
  readonly geopolitics: {
    readonly panel: readonly LongDureeEntityTuple[]
    readonly longWaves: readonly {
      readonly id: string
      readonly waveNumber: number
      readonly name: string
      readonly startYear: number
      readonly turningPointYear: number | null
      readonly endYear: number | null
      readonly hegemon: string
    }[]
    readonly demoBenchmarks: {
      readonly oecdRep2024NarrowPct: number | null
      readonly oecdRep2024NarrowPlusVatPct: number | null
      readonly oecdRep2024BroadPct: number | null
      readonly ssaWaPopIdx2040: number | null
      readonly ssaWaPopIdx2050: number | null
    }
    readonly sovHistory: readonly SovHistoryTuple[]
    readonly demoProj: readonly DemoProjTuple[]
    readonly defHistory: readonly DefHistoryTuple[]
    readonly metaSeries: readonly MetaSeriesTuple[]
    readonly apprenticeship: {
      readonly flow: {
        readonly indeedSw2020_02: number | null
        readonly indeedSwPeak2022_02: number | null
        readonly indeedSwLatest2026_12: number | null
        readonly indeedSwPeakToLatestPct: number | null
        readonly nyFedRecentGrad2019_12: number | null
        readonly nyFedRecentGrad2026_09: number | null
        readonly nyFedCollegeGrad2026_09: number | null
        readonly nyFedAllWorkers2026_09: number | null
        readonly nyFedMajor2024CsUnempPct: number | null
        readonly nyFedMajor2024CeUnempPct: number | null
        readonly nyFedMajor2024OverallUnempPct: number | null
      }
      readonly stockAndWages: {
        readonly blsCps11bAge20_24SwDev2020Pct: number | null
        readonly blsCps11bAge20_24SwDev2025Pct: number | null
        readonly blsCps11bAge20_24SwDevDeltaPp: number | null
        readonly realProfBizWage2022_10Usd: number | null
        readonly realProfBizWage2026_11Usd: number | null
        readonly realProfBizWageDeltaPct: number | null
      }
    }
    readonly metascience: {
      readonly usPwtTfp2019: number | null
      readonly usPwtTfp2023: number | null
      readonly usBlsTfp2019: number | null
      readonly usBlsTfp2025: number | null
      readonly usBlsTfp2019_2025CagrPct: number | null
      readonly usFdaNme2025: number | null
      readonly usFdaNme2026: number | null
      readonly globalAcademicAi2017Pct: number | null
      readonly globalAcademicAi2026Pct: number | null
      readonly ecologicalScientificDiscoveryCount: number
      readonly ecologicalTier4AutonomousCount: number
      readonly usgsAuditedSpofCount: number
      readonly usgsKeyMinerals: readonly {
        readonly id: string
        readonly mineCountry: string | null
        readonly mineSharePct: number | null
        readonly refCountry: string | null
        readonly refSharePct: number | null
      }[]
    }
    readonly china: {
      readonly pooledGrandMean: null
      readonly latestCompleteChipQuarter: string
      readonly excludedIncompleteChipQuarters: readonly string[]
      readonly quarantinedPricingRows: number
      readonly domesticGrowthMultiple: number | null
      readonly allWesternChinaSkusZeroFlow: boolean
      readonly dcs: {
        readonly count: number
        readonly plannedPowerGw: number
        readonly currentPowerGw: number
        readonly innerMongoliaCount: number
        readonly innerMongoliaPlannedGw: number
      }
      readonly sovereignCapital: {
        readonly cn2026AnnualUsdB: number | null
        readonly cn2026PledgeTotalUsdB: number | null
        readonly cn2026HorizonYears: number | null
        readonly cn2025SipriUsdB: number | null
        readonly usHyperscalerTtm2026CapexUsdB: number | null
        readonly cnAnnualToUsTtm2026CapexPct: number | null
      }
      readonly cnModelsIn165Plus: number
      readonly statusRollups: readonly {
        readonly status: string
        readonly count: number
        readonly minGapLowYears: number | null
        readonly maxGapHighYears: number | null
      }[]
      readonly chipPanel: readonly {
        readonly quarter: string
        readonly globalCumH100eM: number
        readonly cnMarketCumH100eM: number
        readonly cnDomCumH100eM: number
        readonly cnDomGlobalPct: number
        readonly cnDomChinaPct: number | null
      }[]
      readonly eciUCurve: readonly {
        readonly quarter: string
        readonly westClosed: number | null
        readonly cnOpen: number | null
        readonly westOpen: number | null
        readonly cnMinusWestClosed: number | null
      }[]
      readonly pricingBands: readonly {
        readonly band: string
        readonly cnOpenAvgUsd: number | null
        readonly westClosedAvgUsd: number | null
        readonly ratio: number | null
        readonly cnOpenModels: number
        readonly westClosedModels: number
      }[]
      readonly licenseShift: {
        readonly eci150PlusTotal: number
        readonly eci150PlusL2: number
        readonly eci150PlusL1: number
        readonly eci155PlusTotal: number
        readonly eci155PlusL2: number
        readonly eci155PlusL1: number
      }
      readonly spofs: readonly ChinaSpofTuple[]
    }
  }
}

const r = (val: number | null | undefined, digits = 2): number | null => {
  if (val === null || val === undefined || !Number.isFinite(val)) return null
  const mult = 10 ** digits
  return Math.round(val * mult) / mult
}

const rReq = (val: number, digits = 2): number => {
  const mult = 10 ** digits
  return Math.round(val * mult) / mult
}

const trunc = (val: string | null | undefined, maxLen = 100): string => {
  if (!val) return ''
  const clean = val.replace(/\s+/g, ' ').trim()
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trimEnd()}…`
}

const makeInterner = () => {
  const list: string[] = []
  const map = new Map<string, number>()
  const intern = (raw: string | null | undefined): number => {
    const val = (raw ?? '').trim() || 'unknown'
    const existing = map.get(val)
    if (existing !== undefined) return existing
    const idx = list.length
    list.push(val)
    map.set(val, idx)
    return idx
  }
  return { list, intern }
}

const DC_LOAD_GROUPS = [
  'iea-ai-dc-global-historical',
  'iea-ai-dc-global-base',
  'iea-ai-dc-global-liftoff',
  'iea-ai-dc-global-higheff',
  'iea-ai-dc-global-headwinds',
  'cso_ie_metered',
  'lbnl-us-dc-2024rep',
  'lbnl-us-dc-2025upd-base',
  'lbnl-us-dc-2025upd-comp-high',
  'lbnl-us-dc-2025upd-comp-low',
  'lbnl-us-dc-2025upd-consolidated',
  'lbnl-us-dc-2025upd-high-asic',
  'lbnl-us-dc-2025upd-high-inf',
  'lbnl-us-dc-2025upd-low-life'
] as const

export const buildMacroData = (paths?: { readonly dbPath?: string }): MacroPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const spof = analyzeSpofDag(dbPath)
  const debt = analyzeMacroDebt(dbPath)
  const bubbles = analyzeHistoricalBubbles(dbPath)
  const demand = analyzeAutomationDemand(dbPath)
  const china = analyzeChinaStack(dbPath)
  const ld = analyzeLongDuree(dbPath)

  const spofEdges: [string, string][] = []
  for (const node of spof.topology.nodes) {
    for (const downstreamId of node.directDownstream) {
      spofEdges.push([node.id, downstreamId])
    }
  }

  if (spofEdges.length !== spof.topology.edgeCount) {
    throw new Error(`SPOF edge mismatch: derived ${spofEdges.length} vs analyzer ${spof.topology.edgeCount}`)
  }
  if (!debt.reconsolidatedLeverage.contingentPoolReconciliation.exactMatch) {
    throw new Error('Contingent off-BS pool reconciliation exactMatch is false')
  }
  if (debt.reconsolidatedLeverage.contingentPoolReconciliation.sqlAuditSumUsdB !== 271.096) {
    throw new Error(
      `Unexpected net off-BS contingent pool: ${debt.reconsolidatedLeverage.contingentPoolReconciliation.sqlAuditSumUsdB}`
    )
  }
  if (ld.pooledLongDureeStressScore !== null) {
    throw new Error('pooledLongDureeStressScore must remain null')
  }
  if (china.pooledGrandMean !== null) {
    throw new Error('china.pooledGrandMean must remain null')
  }
  if (debt.academicDisclaimer.trim().length === 0) {
    throw new Error('academicDisclaimer must be non-empty')
  }
  if (china.latestCompleteChipQuarter !== '2026-Q2') {
    throw new Error(`Expected latestCompleteChipQuarter=2026-Q2, got ${china.latestCompleteChipQuarter}`)
  }

  const orgs = makeInterner()
  const srcs = makeInterner()
  const ctrys = makeInterner()
  const statuses = makeInterner()
  const cats = makeInterner()

  const db = new Database(dbPath, { readonly: true })
  try {
    const dcRows = db
      .query(
        `SELECT facility_id, name, owner_org_id, country_iso2, region_state, status,
                current_it_power_mw, current_power_capacity_mw, power_capacity_mw,
                capex_usd_b, zoning_friction_flag, source_id
         FROM v_datacenter_pipeline
         ORDER BY COALESCE(power_capacity_mw, 0) DESC, facility_id`
      )
      .all() as {
      facility_id: string
      name: string
      owner_org_id: string
      country_iso2: string
      region_state: string | null
      status: string
      current_it_power_mw: number | null
      current_power_capacity_mw: number | null
      power_capacity_mw: number | null
      capex_usd_b: number | null
      zoning_friction_flag: number
      source_id: string
    }[]

    const dcs: DcTuple[] = dcRows.map((row) => [
      row.facility_id,
      trunc(row.name, 48),
      orgs.intern(row.owner_org_id),
      ctrys.intern(row.country_iso2),
      trunc(row.region_state, 20),
      statuses.intern(row.status),
      r(row.current_it_power_mw, 1),
      r(row.current_power_capacity_mw, 1),
      r(row.power_capacity_mw, 1),
      r(row.capex_usd_b, 2),
      row.zoning_friction_flag ? 1 : 0,
      srcs.intern(row.source_id)
    ])

    const queueRows = db
      .query(
        `SELECT region_or_segment, country_iso2, metric_name, period, value, unit,
                grid_to_gpu_cycle_ratio, source_id
         FROM v_grid_interconnection_queues
         ORDER BY metric_name, value DESC`
      )
      .all() as {
      region_or_segment: string
      country_iso2: string
      metric_name: string
      period: string
      value: number
      unit: string
      grid_to_gpu_cycle_ratio: number | null
      source_id: string
    }[]

    const gridQueues: GridQueueTuple[] = queueRows.map((row) => [
      trunc(row.region_or_segment, 28),
      ctrys.intern(row.country_iso2),
      row.metric_name,
      row.period,
      rReq(row.value, 2),
      row.unit,
      r(row.grid_to_gpu_cycle_ratio, 2),
      srcs.intern(row.source_id)
    ])

    const loadPlaceholders = DC_LOAD_GROUPS.map(() => '?').join(',')
    const dcLoadRows = db
      .query(
        `SELECT series_group, period, dc_electricity_twh, dc_electricity_share_pct
         FROM v_electricity_prices_and_dc_load
         WHERE series_group IN (${loadPlaceholders})
         ORDER BY series_group, period`
      )
      .all(...DC_LOAD_GROUPS) as {
      series_group: string
      period: string
      dc_electricity_twh: number | null
      dc_electricity_share_pct: number | null
    }[]

    const dcLoad: DcLoadTuple[] = dcLoadRows.map((row) => [
      row.series_group,
      row.period,
      r(row.dc_electricity_twh, 2),
      r(row.dc_electricity_share_pct, 2)
    ])

    const eiaRows = db
      .query(
        `SELECT region_or_segment, period, ind_price_ckwh, com_price_ckwh, res_price_ckwh
         FROM v_electricity_prices_and_dc_load
         WHERE series_group = 'eia_861m' AND period_granularity = 'annual'
           AND region_or_segment IN ('US','VA','TX','AZ','OH','OR','IA','GA','NV')
         ORDER BY region_or_segment, period`
      )
      .all() as {
      region_or_segment: string
      period: string
      ind_price_ckwh: number | null
      com_price_ckwh: number | null
      res_price_ckwh: number | null
    }[]

    const eiaPrices: EiaPriceTuple[] = eiaRows.map((row) => [
      row.region_or_segment,
      row.period,
      r(row.ind_price_ckwh, 2),
      r(row.com_price_ckwh, 2),
      r(row.res_price_ckwh, 2)
    ])

    const zoningRows = db
      .query(
        `SELECT event_id, date, country_iso2, jurisdiction, friction_domain, impact_direction,
                capacity_mw, monetary_impact_usd_m, summary, source_id
         FROM v_grid_land_zoning_policy
         ORDER BY date DESC, event_id`
      )
      .all() as {
      event_id: string
      date: string
      country_iso2: string
      jurisdiction: string
      friction_domain: string
      impact_direction: string
      capacity_mw: number | null
      monetary_impact_usd_m: number | null
      summary: string
      source_id: string
    }[]

    const zoning: ZoningTuple[] = zoningRows.map((row) => [
      row.event_id,
      row.date,
      ctrys.intern(row.country_iso2),
      trunc(row.jurisdiction, 28),
      row.friction_domain,
      row.impact_direction,
      r(row.capacity_mw, 0),
      r(row.monetary_impact_usd_m, 1),
      trunc(row.summary, 90),
      srcs.intern(row.source_id)
    ])

    const chipRows = db
      .query(
        `SELECT period_quarter, reporting_vendors_count, complete_6vendor_panel_flag,
                cumulative_h100_eq_millions, quarterly_h100_eq_millions,
                cumulative_power_gw, cumulative_priced_capex_usd_b,
                nvidia_h100_eq_share_pct, china_market_cumulative_h100_eq_millions
         FROM v_chip_supply_quarterly
         ORDER BY period_quarter`
      )
      .all() as {
      period_quarter: string
      reporting_vendors_count: number
      complete_6vendor_panel_flag: number
      cumulative_h100_eq_millions: number | null
      quarterly_h100_eq_millions: number | null
      cumulative_power_gw: number | null
      cumulative_priced_capex_usd_b: number | null
      nvidia_h100_eq_share_pct: number | null
      china_market_cumulative_h100_eq_millions: number | null
    }[]

    const chips: ChipQuarterTuple[] = chipRows.map((row) => [
      row.period_quarter,
      row.reporting_vendors_count,
      row.complete_6vendor_panel_flag ? 1 : 0,
      r(row.cumulative_h100_eq_millions, 4),
      r(row.quarterly_h100_eq_millions, 4),
      r(row.cumulative_power_gw, 4),
      r(row.cumulative_priced_capex_usd_b, 2),
      r(row.nvidia_h100_eq_share_pct, 2),
      r(row.china_market_cumulative_h100_eq_millions, 4)
    ])

    const expRows = db
      .query(
        `SELECT event_id, date, country_iso2, jurisdiction, category, impact_direction,
                linked_chokepoint_count, monetary_impact_usd_m, summary, source_id
         FROM v_geopolitical_export_controls
         ORDER BY date DESC, event_id`
      )
      .all() as {
      event_id: string
      date: string
      country_iso2: string
      jurisdiction: string
      category: string
      impact_direction: string
      linked_chokepoint_count: number
      monetary_impact_usd_m: number | null
      summary: string
      source_id: string
    }[]

    const disRows = db
      .query(
        `SELECT event_id, date, country_iso2, jurisdiction, hazard_class, impact_direction,
                linked_chokepoint_count, monetary_impact_usd_m, summary, source_id
         FROM v_supply_chain_disasters
         ORDER BY date DESC, event_id`
      )
      .all() as {
      event_id: string
      date: string
      country_iso2: string
      jurisdiction: string
      hazard_class: string
      impact_direction: string
      linked_chokepoint_count: number
      monetary_impact_usd_m: number | null
      summary: string
      source_id: string
    }[]

    const geoDisasters: GeoDisasterTuple[] = [
      ...expRows.map(
        (row): GeoDisasterTuple => [
          row.event_id,
          'export_control',
          row.date,
          ctrys.intern(row.country_iso2),
          trunc(row.jurisdiction, 24),
          trunc(row.category, 28),
          row.impact_direction,
          row.linked_chokepoint_count,
          r(row.monetary_impact_usd_m, 1),
          trunc(row.summary, 86),
          srcs.intern(row.source_id)
        ]
      ),
      ...disRows.map(
        (row): GeoDisasterTuple => [
          row.event_id,
          'disaster',
          row.date,
          ctrys.intern(row.country_iso2),
          trunc(row.jurisdiction, 24),
          trunc(row.hazard_class, 28),
          row.impact_direction,
          row.linked_chokepoint_count,
          r(row.monetary_impact_usd_m, 1),
          trunc(row.summary, 86),
          srcs.intern(row.source_id)
        ]
      )
    ]

    const spofNodes: SpofNodeTuple[] = spof.topology.nodes.map((node) => [
      node.id,
      trunc(node.name, 42),
      cats.intern(node.category),
      node.subsystem,
      trunc(node.dominantGeography, 26),
      r(node.topCountryConcentrationPct, 2),
      node.dagDepth,
      node.directUpstreamCount,
      node.transitiveAncestorCount,
      node.directDownstreamCount,
      node.transitiveDescendantCount,
      r(node.leadTimeYearsLow, 1),
      r(node.leadTimeYearsMid, 1),
      r(node.leadTimeYearsHigh, 1),
      r(node.haltMonthsLow, 1),
      r(node.haltMonthsMid, 1),
      r(node.haltMonthsHigh, 1),
      node.kineticRiskLevel,
      node.naturalHazardRiskLevel ?? 'unknown',
      node.geopoliticalEventsCount,
      node.disasterEventsCount
    ])

    const dealRows = db
      .query(
        `SELECT deal_id, deal_name, deal_type, deal_status, sponsor_org_id, counterparty_orgs,
                announced_date, evidence_tier, principal_or_commitment_usd_b,
                on_balance_sheet_recognized_usd_b, off_balance_sheet_contingent_usd_b,
                include_in_net_off_bs_sum, net_off_bs_contribution_usd_b,
                governance_workaround_type, hsr_notified_flag, insider_retention_pct, source_id
         FROM v_structured_financing_audit
         ORDER BY COALESCE(principal_or_commitment_usd_b, 0) DESC, deal_id`
      )
      .all() as {
      deal_id: string
      deal_name: string
      deal_type: string
      deal_status: string
      sponsor_org_id: string
      counterparty_orgs: string | null
      announced_date: string
      evidence_tier: string
      principal_or_commitment_usd_b: number | null
      on_balance_sheet_recognized_usd_b: number | null
      off_balance_sheet_contingent_usd_b: number | null
      include_in_net_off_bs_sum: number
      net_off_bs_contribution_usd_b: number | null
      governance_workaround_type: string | null
      hsr_notified_flag: number | null
      insider_retention_pct: number | null
      source_id: string
    }[]

    const deals: DealTuple[] = dealRows.map((row) => [
      row.deal_id,
      trunc(row.deal_name, 54),
      row.deal_type,
      statuses.intern(row.deal_status),
      orgs.intern(row.sponsor_org_id),
      trunc(row.counterparty_orgs, 32),
      row.announced_date,
      row.evidence_tier.slice(0, 2),
      r(row.principal_or_commitment_usd_b, 3),
      r(row.on_balance_sheet_recognized_usd_b, 3),
      r(row.off_balance_sheet_contingent_usd_b, 3),
      row.include_in_net_off_bs_sum ? 1 : 0,
      r(row.net_off_bs_contribution_usd_b, 3),
      row.governance_workaround_type ?? 'not_applicable',
      row.hsr_notified_flag === null ? null : row.hsr_notified_flag ? 1 : 0,
      r(row.insider_retention_pct, 2),
      srcs.intern(row.source_id)
    ])

    const grossChannelRows = db
      .query(
        `SELECT deal_type, ROUND(SUM(principal_or_commitment_usd_b), 2) AS s
         FROM v_structured_financing_audit
         WHERE deal_type IN ('insurer_pension_credit_channel','private_credit_dc_financing')
         GROUP BY deal_type`
      )
      .all() as { deal_type: string; s: number }[]
    const grossInsurerChannelUsdB =
      grossChannelRows.find((row) => row.deal_type === 'insurer_pension_credit_channel')?.s ?? 0
    const grossPcDcChannelUsdB = grossChannelRows.find((row) => row.deal_type === 'private_credit_dc_financing')?.s ?? 0

    const reverseAcqRows = dealRows.filter((d) => d.deal_type === 'reverse_acquihire_license_hire')
    const secondaryTenderRows = dealRows.filter((d) => d.deal_type === 'secondary_tender_or_insider_liquidity')
    const reverseAcquihireUsdB = rReq(
      reverseAcqRows.reduce((s, d) => s + (d.principal_or_commitment_usd_b ?? 0), 0),
      2
    )
    const secondaryTenderUsdB = rReq(
      secondaryTenderRows.reduce((s, d) => s + (d.principal_or_commitment_usd_b ?? 0), 0),
      2
    )

    const gpuRows = db
      .query(
        `SELECT pricing_kind, provider_host, observed_at, gpu_generation, pricing_tier,
                gpu_hourly_usd, gpu_secondary_price_usd, usd_per_h100e_hr, source_id
         FROM v_gpu_spot_depreciation
         ORDER BY gpu_generation, observed_at, provider_host`
      )
      .all() as {
      pricing_kind: string
      provider_host: string
      observed_at: string
      gpu_generation: string
      pricing_tier: string
      gpu_hourly_usd: number | null
      gpu_secondary_price_usd: number | null
      usd_per_h100e_hr: number | null
      source_id: string
    }[]

    const gpuSpot: GpuSpotTuple[] = gpuRows.map((row) => [
      row.pricing_kind === 'gpu_cloud_rental' ? 0 : 1,
      trunc(row.provider_host, 20),
      row.observed_at.slice(0, 10),
      row.gpu_generation,
      row.pricing_tier,
      r(row.gpu_hourly_usd, 3),
      r(row.gpu_secondary_price_usd, 0),
      r(row.usd_per_h100e_hr, 3),
      srcs.intern(row.source_id)
    ])

    const sbcRows = db
      .query(
        `SELECT org_id, fiscal_period, total_revenue_usd_b, operating_cash_flow_usd_b,
                capex_usd_b, free_cash_flow_usd_b, stock_based_compensation_usd_b,
                share_repurchases_usd_b, sbc_adjusted_fcf_usd_b, source_id
         FROM v_governance_forensics_sbc
         WHERE period_kind = 'annual'
         ORDER BY org_id, fiscal_period`
      )
      .all() as {
      org_id: string
      fiscal_period: string
      total_revenue_usd_b: number | null
      operating_cash_flow_usd_b: number | null
      capex_usd_b: number | null
      free_cash_flow_usd_b: number | null
      stock_based_compensation_usd_b: number | null
      share_repurchases_usd_b: number | null
      sbc_adjusted_fcf_usd_b: number | null
      source_id: string
    }[]

    const sbcAnnual: SbcAnnualTuple[] = sbcRows.map((row) => [
      orgs.intern(row.org_id),
      row.fiscal_period,
      r(row.total_revenue_usd_b, 2),
      r(row.operating_cash_flow_usd_b, 2),
      r(row.capex_usd_b, 2),
      r(row.free_cash_flow_usd_b, 2),
      r(row.stock_based_compensation_usd_b, 2),
      r(row.share_repurchases_usd_b, 2),
      r(row.sbc_adjusted_fcf_usd_b, 2),
      srcs.intern(row.source_id)
    ])

    const antitrustRows = db
      .query(
        `SELECT event_id, date, country_iso2, jurisdiction, impact_direction,
                legal_posture, monetary_impact_usd_m, summary, source_id
         FROM v_antitrust_acquihire_rulings
         ORDER BY date DESC, event_id`
      )
      .all() as {
      event_id: string
      date: string
      country_iso2: string
      jurisdiction: string
      impact_direction: string
      legal_posture: string
      monetary_impact_usd_m: number | null
      summary: string
      source_id: string
    }[]

    const antitrust: AntitrustTuple[] = antitrustRows.map((row) => [
      row.event_id,
      row.date,
      ctrys.intern(row.country_iso2),
      trunc(row.jurisdiction, 28),
      row.impact_direction,
      row.legal_posture,
      r(row.monetary_impact_usd_m, 1),
      trunc(row.summary, 86),
      srcs.intern(row.source_id)
    ])

    const patienceRows = db
      .query(
        `SELECT org_id, period, fiscal_period, capex_guidance_direction,
                post_earnings_reaction_pct, post_earnings_5d_reaction_pct, trailing_pe, source_id
         FROM v_investor_patience_thermometer
         WHERE capex_guidance_direction IS NOT NULL AND capex_guidance_direction != 'not_applicable'
         ORDER BY period, org_id`
      )
      .all() as {
      org_id: string
      period: string
      fiscal_period: string
      capex_guidance_direction: string
      post_earnings_reaction_pct: number | null
      post_earnings_5d_reaction_pct: number | null
      trailing_pe: number | null
      source_id: string
    }[]

    const patienceEvents: PatienceEventTuple[] = patienceRows.map((row) => [
      orgs.intern(row.org_id),
      row.period,
      row.fiscal_period,
      row.capex_guidance_direction,
      r(row.post_earnings_reaction_pct, 2),
      r(row.post_earnings_5d_reaction_pct, 2),
      r(row.trailing_pe, 2),
      srcs.intern(row.source_id)
    ])

    const shillerRows = db
      .query(
        `SELECT period, shiller_cape, shiller_tr_cape, shiller_excess_cape_yield_pct,
                hy_credit_spread_bps, ig_credit_spread_bps, real_10y_yield_pct
         FROM v_equity_valuation_cycles
         WHERE ticker_or_index = 'SP500' AND shiller_cape IS NOT NULL
           AND (period LIKE '%-01' OR period >= '2020-01' OR period IN ('1929-09','1999-12','2000-03','2009-03'))
         ORDER BY period`
      )
      .all() as {
      period: string
      shiller_cape: number | null
      shiller_tr_cape: number | null
      shiller_excess_cape_yield_pct: number | null
      hy_credit_spread_bps: number | null
      ig_credit_spread_bps: number | null
      real_10y_yield_pct: number | null
    }[]

    const shiller: ShillerTuple[] = shillerRows.map((row) => [
      row.period,
      r(row.shiller_cape, 2),
      r(row.shiller_tr_cape, 2),
      r(row.shiller_excess_cape_yield_pct, 2),
      r(row.hy_credit_spread_bps, 0),
      r(row.ig_credit_spread_bps, 0),
      r(row.real_10y_yield_pct, 2)
    ])

    const macroRows = db
      .query(
        `SELECT period, ict_pct_gdp, computers_plus_dc_pct_gdp, coe_pct_gdp, coe_pct_gdi, bls_labor_share_idx
         FROM v_macro_capex_and_labor_share
         ORDER BY period`
      )
      .all() as {
      period: string
      ict_pct_gdp: number | null
      computers_plus_dc_pct_gdp: number | null
      coe_pct_gdp: number | null
      coe_pct_gdi: number | null
      bls_labor_share_idx: number | null
    }[]

    const macroSeries: MacroSeriesTuple[] = macroRows.map((row) => [
      row.period,
      r(row.ict_pct_gdp, 3),
      r(row.computers_plus_dc_pct_gdp, 3),
      r(row.coe_pct_gdp, 3),
      r(row.coe_pct_gdi, 3),
      r(row.bls_labor_share_idx, 3)
    ])

    const demandRows = db
      .query(
        `SELECT indicator_id, panel_dimension, indicator_name, baseline_period, baseline_value,
                latest_period, latest_value, delta_value, unit, current_signal_alignment, source_id
         FROM v_automation_demand_signals
         ORDER BY panel_dimension, indicator_id`
      )
      .all() as {
      indicator_id: string
      panel_dimension: string
      indicator_name: string
      baseline_period: string
      baseline_value: number | null
      latest_period: string
      latest_value: number | null
      delta_value: number | null
      unit: string
      current_signal_alignment: string
      source_id: string
    }[]

    const demandScorecard: DemandScorecardTuple[] = demandRows.map((row) => [
      row.indicator_id,
      row.panel_dimension,
      trunc(row.indicator_name, 48),
      row.baseline_period,
      r(row.baseline_value, 3),
      row.latest_period,
      r(row.latest_value, 3),
      r(row.delta_value, 3),
      row.unit,
      row.current_signal_alignment,
      srcs.intern(row.source_id)
    ])

    const panel: LongDureeEntityTuple[] = ld.panel.map((row) => [
      ctrys.intern(row.country_iso2),
      row.geopolitical_bloc,
      r(row.debt_pct_gdp_1999, 1),
      r(row.debt_pct_gdp_2026, 1),
      r(row.r_minus_g_pct_2026, 2),
      r(row.fiscal_headroom_gap_pct_2026, 2),
      row.jst_crisis_years_count,
      r(row.wa_pop_idx_2040, 2),
      r(row.wa_pop_idx_2050, 2),
      r(row.oadr_2025, 2),
      r(row.oadr_2040, 2),
      r(row.oadr_2050, 2),
      r(row.oecd_labor_narrow_2024_pct, 2),
      r(row.oecd_labor_plus_vat_2024_pct, 2),
      r(row.mil_spend_2025_usd_b, 2),
      r(row.mil_spend_2025_pct_gdp, 2),
      r(row.headline_def_to_capex_2025_ratio, 3),
      row.latest_sovereign_ai_year,
      r(row.latest_sovereign_ai_usd_b, 2),
      r(row.latest_sovereign_ai_pct_capex, 2),
      r(row.pwt_tfp_2019, 3),
      r(row.pwt_tfp_2023, 3),
      r(row.latest_rd_pct_gdp_2022_2023, 2)
    ])

    const sovRows = db
      .query(
        `SELECT country_iso2, year, public_debt_pct_gdp, r_minus_g_pct, financial_crisis_flag
         FROM v_sovereign_macro_headroom
         WHERE country_iso2 IN ('US','CN','JP','DE','KR','GB','FR','IT')
           AND year >= 1870 AND (year >= 1990 OR year % 5 = 0 OR financial_crisis_flag = 1)
         ORDER BY country_iso2, year`
      )
      .all() as {
      country_iso2: string
      year: number
      public_debt_pct_gdp: number | null
      r_minus_g_pct: number | null
      financial_crisis_flag: number
    }[]

    const sovHistory: SovHistoryTuple[] = sovRows.map((row) => [
      ctrys.intern(row.country_iso2),
      row.year,
      r(row.public_debt_pct_gdp, 1),
      r(row.r_minus_g_pct, 2),
      row.financial_crisis_flag ? 1 : 0
    ])

    const demoRows = db
      .query(
        `SELECT country_iso2, year, wa_pop_index_2025_100, old_age_dependency_ratio, narrow_plus_vat_share_pct
         FROM v_demographics_fiscal_stress
         WHERE country_iso2 IN ('US','CN','JP','DE','KR','GB','FR','SSA')
           AND year >= 1990 AND (year % 5 = 0 OR year IN (2024,2025,2026))
         ORDER BY country_iso2, year`
      )
      .all() as {
      country_iso2: string
      year: number
      wa_pop_index_2025_100: number | null
      old_age_dependency_ratio: number | null
      narrow_plus_vat_share_pct: number | null
    }[]

    const demoProj: DemoProjTuple[] = demoRows.map((row) => [
      ctrys.intern(row.country_iso2),
      row.year,
      r(row.wa_pop_index_2025_100, 2),
      r(row.old_age_dependency_ratio, 2),
      r(row.narrow_plus_vat_share_pct, 2)
    ])

    const defRows = db
      .query(
        `SELECT country_iso2, year, military_spend_usd_b, military_spend_pct_gdp, total_sovereign_ai_compute_usd_b
         FROM v_sovereign_defense_floor
         WHERE country_iso2 IN ('US','CN','JP','DE','KR','GB','FR','IT','IN','RU','TW')
           AND year >= 1995
         ORDER BY country_iso2, year`
      )
      .all() as {
      country_iso2: string
      year: number
      military_spend_usd_b: number | null
      military_spend_pct_gdp: number | null
      total_sovereign_ai_compute_usd_b: number | null
    }[]

    const defHistory: DefHistoryTuple[] = defRows.map((row) => [
      ctrys.intern(row.country_iso2),
      row.year,
      r(row.military_spend_usd_b, 2),
      r(row.military_spend_pct_gdp, 2),
      r(row.total_sovereign_ai_compute_usd_b, 2)
    ])

    const metaRows = db
      .query(
        `SELECT country_iso2, year, tfp_index, bls_us_nonfarm_tfp_index_2017_100,
                novel_fda_nme_approvals, academic_share_of_frontier_ai_pct
         FROM v_metascience_tfp_and_minerals
         WHERE country_iso2 IN ('US','CN','JP','DE','KR','GLOBAL')
           AND year >= 1990
           AND (bls_us_nonfarm_tfp_index_2017_100 IS NOT NULL OR novel_fda_nme_approvals IS NOT NULL
                OR academic_share_of_frontier_ai_pct IS NOT NULL OR tfp_index IS NOT NULL)
         ORDER BY country_iso2, year`
      )
      .all() as {
      country_iso2: string
      year: number
      tfp_index: number | null
      bls_us_nonfarm_tfp_index_2017_100: number | null
      novel_fda_nme_approvals: number | null
      academic_share_of_frontier_ai_pct: number | null
    }[]

    const metaSeries: MetaSeriesTuple[] = metaRows.map((row) => [
      ctrys.intern(row.country_iso2),
      row.year,
      r(row.tfp_index, 3),
      r(row.bls_us_nonfarm_tfp_index_2017_100, 3),
      r(row.novel_fda_nme_approvals, 0),
      r(row.academic_share_of_frontier_ai_pct, 2)
    ])

    const chinaSpofRows = db
      .query(
        `SELECT id, name, category, china_parallel_status, top_country_concentration_pct,
                china_gap_vs_frontier_years_low, china_gap_vs_frontier_years_high,
                china_domestic_champions, kinetic_or_embargo_risk_level
         FROM v_china_parallel_stack_audit
         ORDER BY id`
      )
      .all() as {
      id: string
      name: string
      category: string
      china_parallel_status: string
      top_country_concentration_pct: number | null
      china_gap_vs_frontier_years_low: number | null
      china_gap_vs_frontier_years_high: number | null
      china_domestic_champions: string | null
      kinetic_or_embargo_risk_level: string
    }[]

    const chinaSpofs: ChinaSpofTuple[] = chinaSpofRows.map((row) => [
      row.id,
      trunc(row.name, 40),
      cats.intern(row.category),
      row.china_parallel_status,
      r(row.top_country_concentration_pct, 1),
      r(row.china_gap_vs_frontier_years_low, 1),
      r(row.china_gap_vs_frontier_years_high, 1),
      trunc(row.china_domestic_champions, 46),
      row.kinetic_or_embargo_risk_level
    ])

    const seenBases = new Set<string>()
    const breakevenBases: {
      baseId: string
      baseLabel: string
      capitalBaseUsdB: number
      capitalKind: string
    }[] = []
    for (const env of debt.macroDepreciationBreakeven.envelopes) {
      if (seenBases.has(env.baseId)) continue
      seenBases.add(env.baseId)
      breakevenBases.push({
        baseId: env.baseId,
        baseLabel: env.baseLabel,
        capitalBaseUsdB: env.capitalBaseUsdB,
        capitalKind: env.capitalKind
      })
    }

    const privateCreditCount = (db.query('SELECT COUNT(*) AS n FROM v_private_credit_contagion').get() as { n: number })
      .n

    const fh = debt.reconsolidatedLeverage.fiveHyperscalers
    const nv = debt.reconsolidatedLeverage.nvidiaStandalone
    if (!nv) {
      throw new Error('nvidiaStandalone missing from analyzeMacroDebt()')
    }
    const cb = bubbles.completedBenchmarks
    const ls = demand.laborShareDecomposition
    const da = demand.anchors

    return {
      meta: {
        generatedAt: debt.generatedAt,
        dcCount: dcs.length,
        dcActiveItGw: rReq(debt.dataCenterPipeline.activeItPowerGw, 3),
        dcActiveFacilityGw: rReq(debt.dataCenterPipeline.activeFacilityPowerGw, 3),
        dcPlannedGw: rReq(debt.dataCenterPipeline.plannedFacilityPowerGw, 3),
        dcUnbuiltGw: rReq(debt.dataCenterPipeline.unbuiltExpansionGw, 3),
        dcActiveCapexUsdB: rReq(debt.dataCenterPipeline.activeCapexUsdB, 2),
        dcPlannedCapexUsdB: rReq(debt.dataCenterPipeline.plannedCapexUsdB, 2),
        txUsSwSites: spof.liveExposure.txPlusUsSwSitesCount,
        txUsSwPlannedGw: spof.liveExposure.txPlusUsSwPlannedGw,
        txUsSwSharePct: spof.liveExposure.txPlusUsSwSharePct,
        gridQueueCount: gridQueues.length,
        dcLoadCount: dcLoad.length,
        eiaPriceCount: eiaPrices.length,
        zoningCount: zoning.length,
        chipQuarterCount: chips.length,
        latestCompleteChipQuarter: china.latestCompleteChipQuarter,
        spofCount: spofNodes.length,
        spofEdgeCount: spofEdges.length,
        exportControlCount: expRows.length,
        disasterCount: disRows.length,
        issuerCount: debt.reconsolidatedLeverage.issuers.length,
        dealCount: deals.length,
        netOffBsDealCount: dealRows.filter((d) => d.include_in_net_off_bs_sum === 1).length,
        netOffBsPoolUsdB: debt.reconsolidatedLeverage.contingentPoolReconciliation.sqlAuditSumUsdB,
        grossInsurerChannelUsdB,
        grossPcDcChannelUsdB,
        privateCreditCount,
        sbcAnnualCount: sbcAnnual.length,
        antitrustCount: antitrust.length,
        reverseAcquihireCount: reverseAcqRows.length,
        reverseAcquihireUsdB,
        secondaryTenderCount: secondaryTenderRows.length,
        secondaryTenderUsdB,
        gpuSpotCount: gpuSpot.length,
        patienceEventCount: patienceEvents.length,
        shillerCount: shiller.length,
        bubbleCycleCount: bubbles.cycles.length,
        macroQuarterCount: macroSeries.length,
        demandIndicatorCount: demandScorecard.length,
        longDureeEntityCount: panel.length,
        longWaveCount: ld.longWaves.length,
        sovHistoryCount: sovHistory.length,
        demoProjCount: demoProj.length,
        defenseHistoryCount: defHistory.length,
        metascienceCount: metaSeries.length,
        chinaSpofCount: chinaSpofs.length,
        chinaDomesticMultiple: china.domesticGrowthMultiple2024Q1ToLatest,
        chinaQuarantinedPricingRows: china.quarantinedFreeOrSentinelPricingRows,
        chinaModelsIn165Plus: china.cnModelsIn165Plus,
        pooledLongDureeStressScore: null,
        pooledGrandMean: null,
        academicDisclaimer: debt.academicDisclaimer
      },
      dicts: {
        orgs: orgs.list,
        srcs: srcs.list,
        ctrys: ctrys.list,
        statuses: statuses.list,
        cats: cats.list
      },
      infra: {
        dcs,
        gridQueues,
        dcLoad,
        eiaPrices,
        zoning,
        chips,
        spofExposure: {
          chipQuarter: spof.liveExposure.chipQuarter,
          totalH100eMillions: spof.liveExposure.totalH100eMillions,
          totalTdpGw: spof.liveExposure.totalTdpGw,
          totalPricedCapexUsdB: spof.liveExposure.totalPricedCapexUsdB,
          tsmcSharePct: spof.liveExposure.tsmcSharePct,
          smicSharePct: spof.liveExposure.smicSharePct,
          nonChinaEuvSharePct: spof.liveExposure.nonChinaEuvSharePct,
          nvidiaSharePct: spof.liveExposure.nvidiaSharePct,
          nvidiaPricedCapexSharePct: spof.liveExposure.nvidiaPricedCapexSharePct,
          customAsicsSharePct: spof.liveExposure.customAsicsSharePct,
          customAsicsPricedCapexSharePct: spof.liveExposure.customAsicsPricedCapexSharePct,
          txPlusUsSwSitesCount: spof.liveExposure.txPlusUsSwSitesCount,
          txPlusUsSwPlannedGw: spof.liveExposure.txPlusUsSwPlannedGw,
          txPlusUsSwSharePct: spof.liveExposure.txPlusUsSwSharePct
        },
        spofNodes,
        spofEdges,
        hbm4Sensitivity: {
          addedEdge: spof.hbm4Sensitivity.addedEdge,
          baselineEdges: spof.hbm4Sensitivity.baselineEdges,
          sensitivityEdges: spof.hbm4Sensitivity.sensitivityEdges,
          baselineMaxDepth: spof.hbm4Sensitivity.baselineMaxDepth,
          sensitivityMaxDepth: spof.hbm4Sensitivity.sensitivityMaxDepth,
          tsmcTransitiveDescendantBefore: spof.hbm4Sensitivity.tsmcTransitiveDescendantBefore,
          tsmcTransitiveDescendantAfter: spof.hbm4Sensitivity.tsmcTransitiveDescendantAfter,
          hbmTransitiveAncestorsBefore: spof.hbm4Sensitivity.hbmTransitiveAncestorsBefore,
          hbmTransitiveAncestorsAfter: spof.hbm4Sensitivity.hbmTransitiveAncestorsAfter
        },
        shocks: {
          evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
          clusters: spof.compoundShocks.clusters.map((c) => ({
            id: c.id,
            name: trunc(c.name, 44),
            impactClass: c.impactClass,
            low: rReq(c.annualLambdaLow, 4),
            mid: rReq(c.annualLambdaMid, 4),
            high: rReq(c.annualLambdaHigh, 4),
            nodeCount: c.affectedNodeIds.length
          })),
          matrix: spof.compoundShocks.matrix.map((m) => ({
            horizon: m.horizonLabel,
            envelope: m.envelope,
            severeHalt: rReq(m.atLeastOneSevereSiliconHaltProb, 4),
            growthThrottle: rReq(m.atLeastOneGrowthThrottleProb, 4),
            anyCluster: rReq(m.atLeastOneAnyClusterProb, 4),
            dualShock: rReq(m.simultaneousDualShockProb, 4),
            naiveAll19: rReq(m.naiveIndependentAll19Prob, 4)
          }))
        },
        geoDisasters
      },
      capital: {
        fiveHyperscalers: {
          ttmRevenueUsdB: fh.ttmRevenueUsdB,
          ttmCapexUsdB: fh.ttmCapexUsdB,
          ttmOcfUsdB: fh.ttmOcfUsdB,
          ttmFcfUsdB: fh.ttmFcfUsdB,
          ttmSbcUsdB: fh.ttmSbcUsdB,
          ttmSbcAdjustedFcfUsdB: fh.ttmSbcAdjustedFcfUsdB,
          ttmDaUsdB: fh.ttmDaUsdB,
          ttmCapexToDaRatio: fh.ttmCapexToDaRatio,
          latestQAnnualizedCapexUsdB: fh.latestQAnnualizedCapexUsdB,
          latestQAnnualizedFcfUsdB: fh.latestQAnnualizedFcfUsdB,
          latestQAnnualizedDaUsdB: fh.latestQAnnualizedDaUsdB,
          latestQCapexToDaRatio: fh.latestQCapexToDaRatio,
          ttmEbitdaUsdB: fh.ttmEbitdaUsdB,
          tier1DebtUsdB: fh.tier1DebtUsdB,
          tier1ToEbitda: fh.tier1ToEbitda,
          tier2OnBsUsdB: fh.tier2OnBsUsdB,
          tier2ToEbitda: fh.tier2ToEbitda,
          uncommencedLeasesUsdB: fh.uncommencedLeasesUsdB,
          vieRvgUsdB: fh.vieRvgUsdB,
          tier3Pv70UsdB: fh.tier3Pv70UsdB,
          tier3Pv70ToEbitda: fh.tier3Pv70ToEbitda,
          tier4NominalUsdB: fh.tier4NominalUsdB,
          tier4NominalToEbitda: fh.tier4NominalToEbitda,
          undrawnLabEquityMemoUsdB: fh.undrawnLabEquityMemoUsdB
        },
        nvidiaStandalone: {
          ttmRevenueUsdB: nv.ttmRevenueUsdB,
          ttmEbitdaUsdB: nv.ttmEbitdaUsdB,
          tier1DebtUsdB: nv.tier1DebtUsdB,
          tier4NominalUsdB: nv.tier4NominalUsdB,
          tier4NominalToEbitda: nv.tier4NominalToEbitda,
          nvdaNonOverlappingBackstopsUsdB: nv.nvdaNonOverlappingBackstopsUsdB,
          tier4PlusBackstopsUsdB: nv.tier4PlusBackstopsUsdB,
          tier4PlusBackstopsToEbitda: nv.tier4PlusBackstopsToEbitda,
          marketCapUsdB: nv.marketCapUsdB ?? 0,
          trailingPe: bubbles.p421LiveAnchors.nvidiaTrailingPe ?? 0
        },
        coreweaveStandalone: debt.reconsolidatedLeverage.coreweaveStandalone,
        contingentReconciliation: debt.reconsolidatedLeverage.contingentPoolReconciliation,
        issuers: debt.reconsolidatedLeverage.issuers.map((i) => ({
          orgId: i.orgId,
          orgName: trunc(i.orgName, 32),
          latestFiscalPeriod: i.latestFiscalPeriod,
          ttmRevenueUsdB: i.ttmRevenueUsdB,
          ttmCapexUsdB: i.ttmCapexUsdB,
          ttmOcfUsdB: i.ttmOcfUsdB,
          ttmFcfUsdB: i.ttmFcfUsdB,
          ttmSbcAdjustedFcfUsdB: i.ttmSbcAdjustedFcfUsdB,
          ttmEbitdaUsdB: i.ttmEbitdaUsdB,
          tier1DebtUsdB: i.tier1DebtUsdB,
          tier2OnBsUsdB: i.tier2OnBsUsdB,
          tier3Pv70UsdB: i.tier3Pv70UsdB,
          tier4NominalUsdB: i.tier4NominalUsdB,
          tier4NominalToEbitda: i.tier4NominalToEbitda,
          tier4PlusBackstopsUsdB: i.tier4PlusBackstopsUsdB,
          tier4PlusBackstopsToEbitda: i.tier4PlusBackstopsToEbitda,
          gpuUsefulLifeYears: i.gpuUsefulLifeYears
        })),
        deals,
        circular: {
          e1Pools: debt.vendorCycledDecomposition.e1DisclosedPools.map((p) => ({
            dealId: p.dealId,
            sponsorOrgId: p.sponsorOrgId,
            status: p.dealStatus,
            principalUsdB: p.principalOrCommitmentUsdB,
            onBsUsdB: p.onBsRecognizedUsdB,
            offBsUsdB: p.offBsContingentUsdB,
            note: trunc(p.note, 64)
          })),
          e5Sensitivity: debt.vendorCycledDecomposition.e5SensitivityShares.map((s) => ({
            sharePct: s.vendorCycledSharePct,
            nvda9mDcCycledUsdB: s.nvda9mDcAnnCycledUsdB,
            nvdaQ3DcCycledUsdB: s.nvdaQ3DcAnnCycledUsdB,
            nvdaQ3DcOrganicUsdB: s.nvdaQ3DcAnnOrganicUsdB
          })),
          fraud2000Controls: debt.vendorCycledDecomposition.historical2000FraudControls.map((f) => ({
            dealId: f.dealId,
            sponsorOrgId: f.sponsorOrgId,
            principalUsdB: f.principalUsdB,
            contrast: trunc(f.accountingContrast, 72)
          }))
        },
        privateCredit: {
          anchors: {
            bis143DebtEnd2025UsdT: debt.privateCreditContagion.bisAndFedAnchors.bis143DebtEnd2025UsdT,
            bis143DebtMid2026EstUsdT: debt.privateCreditContagion.bisAndFedAnchors.bis143DebtMid2026EstUsdT,
            banksAndPcSharePct: debt.privateCreditContagion.bisAndFedAnchors.banksAndPcSharePct,
            insurersSharePct: debt.privateCreditContagion.bisAndFedAnchors.insurersSharePct,
            fundsSharePct: debt.privateCreditContagion.bisAndFedAnchors.fundsSharePct,
            untracedNonUsBondsSharePct: debt.privateCreditContagion.bisAndFedAnchors.untracedNonUsBondsSharePct,
            usNaicChargePer100Usd: debt.privateCreditContagion.bisAndFedAnchors.usNaicChargePer100Usd,
            solvencyIIChargePer100Usd: debt.privateCreditContagion.bisAndFedAnchors.solvencyIIChargePer100Usd,
            capitalChargeWedgeRatio: debt.privateCreditContagion.bisAndFedAnchors.capitalChargeWedgeRatio,
            usLifeInsurerStaticCapitalHitPct:
              debt.privateCreditContagion.bisAndFedAnchors.usLifeInsurerStaticCapitalHitPct,
            usLifeInsurerP90CapitalHitPct: debt.privateCreditContagion.bisAndFedAnchors.usLifeInsurerP90CapitalHitPct,
            fedFsrBankNbfiCommitmentsUsdT: debt.privateCreditContagion.bisAndFedAnchors.fedFsrBankNbfiCommitmentsUsdT,
            fedFsrInsurerNontraditionalUsdB:
              debt.privateCreditContagion.bisAndFedAnchors.fedFsrInsurerNontraditionalUsdB,
            obdcPikSharePct: debt.privateCreditContagion.bisAndFedAnchors.obdcPikSharePct,
            owlPermanentCapitalPct: debt.privateCreditContagion.bisAndFedAnchors.owlPermanentCapitalPct,
            atheneSurrenderChargePct: debt.privateCreditContagion.bisAndFedAnchors.atheneSurrenderChargePct,
            atheneNonSurrenderablePct: debt.privateCreditContagion.bisAndFedAnchors.atheneNonSurrenderablePct
          },
          latestCredit: debt.privateCreditContagion.latestCreditSnapshot,
          activeChannelDealsCount: debt.privateCreditContagion.activeChannelDealsCount,
          scenarios: debt.privateCreditContagion.scenarios.map((s) => ({
            id: s.id,
            label: trunc(s.label, 52),
            triggerCondition: trunc(s.triggerCondition, 84),
            transmissionPath: trunc(s.transmissionPath, 88),
            estimatedHyOasBandBps: s.estimatedHyOasBandBps,
            systemicBankSolvencyRisk: s.systemicBankSolvencyRisk
          }))
        },
        nvidiaStress: {
          q3DcAnnUsdB: debt.nvidiaConcentrationStress.nvdaQ3DcAnnUsdB,
          q3DcSharePct: debt.nvidiaConcentrationStress.nvdaQ3DcSharePct,
          ttmRevUsdB: debt.nvidiaConcentrationStress.nvdaTtmRevUsdB,
          ttmEbitdaUsdB: debt.nvidiaConcentrationStress.nvdaTtmEbitdaUsdB,
          ttmEbitdaMarginPct: debt.nvidiaConcentrationStress.nvdaTtmEbitdaMarginPct,
          asicComp: debt.nvidiaConcentrationStress.chip2026Q2AsicComparison,
          asc280: debt.nvidiaConcentrationStress.asc280Disclosures.map((d) => ({
            orgId: d.org_id,
            fiscalPeriod: d.fiscal_period,
            topCount: d.top_customers_count_disclosed,
            sharePct: d.top_customers_revenue_share_pct
          })),
          stressMatrix: debt.nvidiaConcentrationStress.stressMatrix.map((s) => ({
            basePct: s.megaBuyerBasePct,
            pullbackPct: s.pullbackPct,
            asicShiftPp: s.asicShiftPp,
            marginHitBps: s.marginHitBps,
            revUsdB: s.stressedTtmRevUsdB,
            revDeltaPct: s.revDeltaPct,
            ebitdaUsdB: s.stressedTtmEbitdaUsdB,
            ebitdaDeltaPct: s.ebitdaDeltaPct
          }))
        },
        gpuSpot,
        gpuLifecycle: {
          coreweaveDiscounts: debt.microGpuLifecycle.coreweaveOdToSpotDiscounts,
          awsCuts: debt.microGpuLifecycle.awsJune2025Cuts,
          gaapPolicies: debt.microGpuLifecycle.gaapUsefulLifePolicies.map((p) => ({
            orgId: p.orgId,
            lifeYears: p.lifeYears,
            note: trunc(p.note, 64)
          })),
          breakevenBases,
          ttmGaapDaUsdB: debt.macroDepreciationBreakeven.ttmGaapDaUsdB,
          usGdpUsdB: da.gdpUsdB,
          usCoeUsdB: da.coeUsdB
        },
        sbcAnnual,
        antitrust,
        patience: {
          summary: {
            totalEvents: debt.investorPatience.totalEvents,
            raisedCount: debt.investorPatience.raisedCount,
            maintainedCount: debt.investorPatience.maintainedCount,
            cutCount: debt.investorPatience.cutCount,
            metaRaisedShare: debt.investorPatience.metaRaisedShare,
            cohorts: debt.investorPatience.cohorts,
            exactTests: debt.investorPatience.exactTests.map((t) => ({
              comparison: t.comparison,
              metric: t.metric,
              diffMeanAMinusB: t.diffMeanAMinusB,
              permutationTwoSidedP: t.permutationTwoSidedP,
              mannWhitneyTwoSidedP: t.mannWhitneyTwoSidedP
            })),
            spread2026MaintainedMinusRaised1dPp: debt.investorPatience.spread2026MaintainedMinusRaised1dPp,
            spread2026MaintainedMinusRaised5dPp: debt.investorPatience.spread2026MaintainedMinusRaised5dPp
          },
          events: patienceEvents
        },
        shiller,
        bubbles: {
          cycles: bubbles.cycles.map((c) => ({
            id: c.id,
            name: trunc(c.name, 42),
            eraStartYear: c.era_start_year,
            peakYear: c.peak_year,
            troughYear: c.trough_year,
            capexPctGdpMid: c.capex_pct_gdp_mid,
            capexPctGdpLow: c.peak_capex_pct_gdp_low,
            capexPctGdpHigh: c.peak_capex_pct_gdp_high,
            assetUsefulLifeYears: c.asset_useful_life_years,
            assetSurvivalClass: c.asset_survival_class,
            equityDrawdownPct: c.equity_drawdown_pct,
            broadMarketDrawdownPct: c.broad_market_drawdown_pct,
            debtDefaultSeverity: c.debt_default_severity,
            peakShillerCape: c.peak_shiller_cape,
            buildoutToProductivityLagYears: c.buildout_to_productivity_lag_years,
            isOngoingCycle: Boolean(c.is_ongoing_cycle),
            elapsedOrCompletedQuarters: c.elapsed_or_completed_patience_quarters,
            perezPhase: c.perez_phase_classification
          })),
          similarity: bubbles.multiAxisSimilarity.equalWeightRanking.map((s) => ({
            id: s.id,
            name: trunc(s.name, 40),
            distance: s.distance,
            nAxesUsed: s.nAxesUsed
          })),
          shillerAnchors: bubbles.shillerDistribution.anchors.map((a) => ({
            period: a.period,
            label: a.label,
            cape: a.cape,
            trCape: a.trCape,
            ecyPct: a.ecyPct
          })),
          completedMedians: {
            completedCount: cb.completedCount,
            capexPctGdpMedian: cb.capexPctGdpMid.median,
            assetUsefulLifeMedian: cb.assetUsefulLifeYears.median,
            buildoutToProductivityLagMedian: cb.buildoutToProductivityLagYears.median,
            sectorEquityDrawdownMedian: cb.sectorEquityDrawdownPct.median,
            investorPatienceQuartersMedian: cb.investorPatienceQuarters.median,
            aiElapsedQuartersSince2022Q4: cb.aiElapsedQuartersSince2022Q4,
            aiElapsedMinusCompletedMedianQuarters: cb.aiElapsedMinusCompletedMedianQuarters
          }
        },
        macroSeries,
        demand: {
          overallVerdict: demand.overallVerdict,
          alignmentCounts: demand.scorecard.alignmentCounts,
          aiRampVsPre2019CoeGdp: ls.aiRampVsPre2019PaceRatioCoeGdp,
          aiRampVsPre2019CoeGdi: ls.aiRampVsPre2019PaceRatioCoeGdi,
          aiRampVsPre2019BlsIdx: ls.aiRampVsPre2019PaceRatioBlsIdx,
          anchors: {
            gdpUsdB: da.gdpUsdB,
            coeUsdB: da.coeUsdB,
            coePctGdp: da.coePctGdp,
            ictPctGdp: da.ictPctGdp,
            blsLaborShareIdx: da.blsLaborShareIdx,
            aiRevHurdleLowUsdB: da.aiRevHurdleLowUsdB,
            aiRevHurdleHighUsdB: da.aiRevHurdleHighUsdB,
            hurdleLowPctGdp: da.hurdleLowPctGdp,
            hurdleHighPctGdp: da.hurdleHighPctGdp,
            hurdleLowPctCoe: da.hurdleLowPctCoe,
            hurdleHighPctCoe: da.hurdleHighPctCoe
          },
          scorecard: demandScorecard
        }
      },
      geopolitics: {
        panel,
        longWaves: ld.longWaves.map((w) => ({
          id: w.id,
          waveNumber: w.wave_number,
          name: trunc(w.name, 42),
          startYear: w.installation_start_year,
          turningPointYear: w.turning_point_year,
          endYear: w.deployment_end_year,
          hegemon: trunc(w.dominant_hegemon, 28)
        })),
        demoBenchmarks: ld.demographicBenchmarks,
        sovHistory,
        demoProj,
        defHistory,
        metaSeries,
        apprenticeship: {
          flow: {
            indeedSw2020_02: ld.apprenticeshipCliff.flow.indeedSw2020_02,
            indeedSwPeak2022_02: ld.apprenticeshipCliff.flow.indeedSwPeak2022_02,
            indeedSwLatest2026_12: ld.apprenticeshipCliff.flow.indeedSwLatest2026_12,
            indeedSwPeakToLatestPct: ld.apprenticeshipCliff.flow.indeedSwPeakToLatestPct,
            nyFedRecentGrad2019_12: ld.apprenticeshipCliff.flow.nyFedRecentGrad2019_12,
            nyFedRecentGrad2026_09: ld.apprenticeshipCliff.flow.nyFedRecentGrad2026_09,
            nyFedCollegeGrad2026_09: ld.apprenticeshipCliff.flow.nyFedCollegeGrad2026_09,
            nyFedAllWorkers2026_09: ld.apprenticeshipCliff.flow.nyFedAllWorkers2026_09,
            nyFedMajor2024CsUnempPct: ld.apprenticeshipCliff.flow.nyFedMajor2024CsUnempPct,
            nyFedMajor2024CeUnempPct: ld.apprenticeshipCliff.flow.nyFedMajor2024CeUnempPct,
            nyFedMajor2024OverallUnempPct: ld.apprenticeshipCliff.flow.nyFedMajor2024OverallUnempPct
          },
          stockAndWages: ld.apprenticeshipCliff.stockAndWages
        },
        metascience: ld.metascienceSummary,
        china: {
          pooledGrandMean: null,
          latestCompleteChipQuarter: china.latestCompleteChipQuarter,
          excludedIncompleteChipQuarters: china.excludedIncompleteChipQuarters,
          quarantinedPricingRows: china.quarantinedFreeOrSentinelPricingRows,
          domesticGrowthMultiple: china.domesticGrowthMultiple2024Q1ToLatest,
          allWesternChinaSkusZeroFlow: china.allWesternChinaSkusZeroFlowLatest,
          dcs: {
            count: china.chinaDataCenters.count,
            plannedPowerGw: china.chinaDataCenters.plannedPowerGw,
            currentPowerGw: china.chinaDataCenters.currentPowerGw,
            innerMongoliaCount: china.chinaDataCenters.innerMongoliaCount,
            innerMongoliaPlannedGw: china.chinaDataCenters.innerMongoliaPlannedGw
          },
          sovereignCapital: {
            cn2026AnnualUsdB: china.sovereignCapital.cn2026AnnualUsdB,
            cn2026PledgeTotalUsdB: china.sovereignCapital.cn2026PledgeTotalUsdB,
            cn2026HorizonYears: china.sovereignCapital.cn2026HorizonYears,
            cn2025SipriUsdB: china.sovereignCapital.cn2025SipriUsdB,
            usHyperscalerTtm2026CapexUsdB: china.sovereignCapital.usHyperscalerTtm2026CapexUsdB,
            cnAnnualToUsTtm2026CapexPct: china.sovereignCapital.cnAnnualToUsTtm2026CapexPct
          },
          cnModelsIn165Plus: china.cnModelsIn165Plus,
          statusRollups: china.chokepointStatusRollups.map((s) => ({
            status: s.status,
            count: s.count,
            minGapLowYears: s.minGapLowYears,
            maxGapHighYears: s.maxGapHighYears
          })),
          chipPanel: china.chipPanel.map((c) => ({
            quarter: c.periodQuarter,
            globalCumH100eM: c.globalCumulativeH100eM,
            cnMarketCumH100eM: c.chinaMarketCumulativeH100eM,
            cnDomCumH100eM: c.chinaDomesticCumulativeH100eM,
            cnDomGlobalPct: c.chinaDomesticShareOfGlobalPct,
            cnDomChinaPct: c.chinaDomesticShareOfChinaPct
          })),
          eciUCurve: china.frontierEciUCurve.map((e) => ({
            quarter: e.quarter,
            westClosed: e.westClosedMaxEci,
            cnOpen: e.cnOpenMaxEci,
            westOpen: e.westOpenMaxEci,
            cnMinusWestClosed: e.cnOpenMinusWestClosed
          })),
          pricingBands: china.pricingBands.map((p) => ({
            band: p.band,
            cnOpenAvgUsd: p.cnOpenAvgUsd,
            westClosedAvgUsd: p.westClosedAvgUsd,
            ratio: p.westClosedToCnOpenAvgRatio,
            cnOpenModels: p.cnOpenModels,
            westClosedModels: p.westClosedModels
          })),
          licenseShift: {
            eci150PlusTotal: china.licenseShift.eci150PlusCnOpenTotal,
            eci150PlusL2: china.licenseShift.eci150PlusPermissiveL2,
            eci150PlusL1: china.licenseShift.eci150PlusRestrictedL1,
            eci155PlusTotal: china.licenseShift.eci155PlusCnOpenTotal,
            eci155PlusL2: china.licenseShift.eci155PlusPermissiveL2,
            eci155PlusL1: china.licenseShift.eci155PlusRestrictedL1
          },
          spofs: chinaSpofs
        }
      }
    }
  } finally {
    db.close()
  }
}
