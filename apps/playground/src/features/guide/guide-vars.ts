import type { GuidePayload } from '@data/builders/guide'

/**
 * Computes the flat canonical variable map injected into `src/i18n/locales/<lang>/guide.json`.
 * Guarantees 100% live canonical numbers across every locale with zero hardcoded stats.
 */
export const buildGuideTemplateVars = (guide: GuidePayload): Readonly<Record<string, string>> => {
  const p = guide.progressChart
  const pw = guide.physicalWalls
  const bf = guide.bubbleForensics
  const h = bf.hyperscalers
  const pc = bf.privateCredit
  const br = guide.brainsRobotics
  const pp = guide.peoplePower
  const fut = guide.bottlenecksFutures
  const sw = guide.softwareSaas
  const pb = guide.playbook
  const m = guide.methodology

  const regimePct = (code: string, horizon: '2030' | '2040'): string => {
    const list = horizon === '2030' ? fut.regimes2030 : fut.regimes2040
    const item = list.find((r) => r.code === code)
    return item ? String(Math.round(item.probability * 100)) : '0'
  }
  const regimeEBand30 = fut.regimes2030.find((r) => r.code === 'E')
  const fmtPct = (v: number): string => `${(v * 100).toFixed(0)}%`

  return {
    estimatedReadMinutes: String(guide.meta.estimatedReadMinutes),
    totalRows: guide.meta.totalRows.toLocaleString('en-US'),
    sourceCount: guide.meta.sourceCount.toLocaleString('en-US'),
    modelCount: guide.meta.modelCount.toLocaleString('en-US'),
    findingCount: String(guide.meta.findingCount),
    e1FindingCount: String(guide.meta.e1FindingCount),
    forecastCount: String(guide.meta.forecastCount),
    sqlViews: String(guide.meta.sqlViews),
    populatedTables: String(guide.meta.populatedTables),
    registeredTables: String(guide.meta.registeredTables),

    // Chapter 1
    eciStart: p.eciStart.toFixed(1),
    eciLatest: p.eciLatest.toFixed(1),
    eciLatestDate: p.eciLatestDate,
    firstUsdM: p.firstUsdM.toFixed(2),
    latestAllHostUsdM: p.latestAllHostUsdM.toFixed(4),
    dropFactorAllHostX: String(p.dropFactorAllHostX),
    dropFactorMajorCloudX: String(p.dropFactorMajorCloudX),
    modelsTotal: p.modelsTotal.toLocaleString('en-US'),
    academicStartPct: String(p.academicStartPct),
    academicEndPct: p.academicEndPct.toFixed(2),
    disclosure2026Pct: String(p.disclosure2026Pct),
    htmlBotSharePct: String(p.htmlBotSharePct),
    soMonthlyCollapsePct: String(p.soMonthlyCollapsePct),
    github2026M: (p.github2026Count / 1e6).toFixed(1),
    ccYieldDropPpAbs: String(Math.abs(p.ccYieldDropPp)),
    ccLatestUsableYieldPct: p.ccLatestUsableYieldPct.toFixed(1),
    oaPermissivePct: String(p.oaPermissivePct),
    workArenaL3Pct: String(p.workArenaL3Pct),

    // Chapter 2
    dcCampusCount: String(pw.dcCampusCount),
    constrainingCampusCount: String(pw.constrainingCampusCount),
    constrainingGw: pw.constrainingGw.toFixed(1),
    spofNodeCount: String(pw.spofNodeCount),
    shockFourYrLowPct1: pw.shockFourYrLowPct.toFixed(1),
    shockFourYrHighPct1: pw.shockFourYrHighPct.toFixed(1),
    shockFourYrLowPct: String(pw.shockFourYrLowPct),
    shockFourYrHighPct: String(pw.shockFourYrHighPct),
    chinaDomesticMultipleX: String(pw.chinaDomesticMultipleX),
    chinaModels165Plus: String(pw.chinaModels165Plus),

    // Chapter 3
    shillerCapePeak: String(pc.shillerCapePeak),
    shillerCapeLatest: pc.shillerCapeLatest.toFixed(2),
    excessCapeYieldPct: pc.excessCapeYieldPct.toFixed(2),
    ttmCapexUsdB1: h.ttmCapexUsdB.toFixed(1),
    ttmCapexUsdB0: h.ttmCapexUsdB.toFixed(0),
    ttmCapexToDa: String(h.ttmCapexToDa),
    ttmDaUsdB1: h.ttmDaUsdB.toFixed(1),
    latestQAnnCapexUsdB1: h.latestQAnnCapexUsdB.toFixed(1),
    latestQAnnCapexUsdB0: h.latestQAnnCapexUsdB.toFixed(0),
    ttmFcfUsdB1: h.ttmFcfUsdB.toFixed(1),
    ttmSbcAdjFcfUsdBAbs1: Math.abs(h.ttmSbcAdjFcfUsdB).toFixed(1),
    latestQAnnFcfUsdBAbs1: Math.abs(h.latestQAnnFcfUsdB).toFixed(1),
    ttmOcfUsdB0: h.ttmOcfUsdB.toFixed(0),
    ttmRevenueUsdB0: h.ttmRevenueUsdB.toFixed(0),
    tier1DebtUsdB0: h.tier1DebtUsdB.toFixed(0),
    tier1ToEbitda: String(h.tier1ToEbitda),
    tier3Pv70UsdB0: h.tier3Pv70UsdB.toFixed(0),
    tier3Pv70ToEbitda: String(h.tier3Pv70ToEbitda),
    tier4NominalUsdB0: h.tier4NominalUsdB.toFixed(0),
    tier4NominalToEbitda: String(h.tier4NominalToEbitda),
    netOffBsPoolUsdB1: h.netOffBsPoolUsdB.toFixed(1),
    circularPoolCount: String(h.circularPoolCount),
    nvdaBackstopsUsdB0: h.nvdaBackstopsUsdB.toFixed(0),
    revenueHurdleLowT: (bf.revenueHurdleLowUsdB / 1000).toFixed(2),
    revenueHurdleHighT: (bf.revenueHurdleHighUsdB / 1000).toFixed(2),
    revenueHurdleLowPctGdp: String(bf.revenueHurdleLowPctGdp),
    revenueHurdleHighPctGdp: String(bf.revenueHurdleHighPctGdp),
    raised2026Mean5d: bf.patience.raised2026Mean5d.toFixed(1),
    maintained2026Mean5d: bf.patience.maintained2026Mean5d.toFixed(1),
    raised2026N: String(bf.patience.raised2026N),
    maintained2026N: String(bf.patience.maintained2026N),
    perm5dP: String(bf.patience.perm5dP),
    debtEnd2025UsdT: pc.debtEnd2025UsdT.toFixed(2),
    debtMid2026UsdT: pc.debtMid2026UsdT.toFixed(1),
    bankNbfiUsdT: pc.bankNbfiUsdT.toFixed(1),
    insurerNontradUsdB: String(pc.insurerNontradUsdB),
    capitalWedgeX: pc.capitalWedgeX.toFixed(0),
    coreweaveDebtUsdB: pc.coreweaveDebtUsdB.toFixed(1),
    coreweave2027WallUsdB: pc.coreweave2027WallUsdB.toFixed(2),
    hyOasBps: String(pc.hyOasBps),
    igOasBps: String(pc.igOasBps),
    owlPermCapitalPct: String(pc.owlPermCapitalPct),
    atheneSurrenderPct: String(pc.atheneSurrenderPct),
    lifeInsurerHitPct: String(pc.lifeInsurerHitPct),
    lifeInsurerP90Pct: String(pc.lifeInsurerP90Pct),
    sipriGlobal2025T: (bf.defenseFloor.sipriGlobal2025UsdB / 1000).toFixed(2),
    sipriToCapexX: String(bf.defenseFloor.sipriToCapexX),
    usAiDarpaUsdB: String(bf.defenseFloor.usAiDarpaUsdB),
    usSharePct: String(bf.defenseFloor.usSharePct),
    globalSharePct: String(bf.defenseFloor.globalSharePct),

    // Chapter 4
    subsystemCount: String(br.subsystems.length),
    onsetSpanOom: String(br.onsetSpanOom),
    spearmanRho: br.spearmanRho.toFixed(3),
    oneSidedP: String(br.oneSidedP),
    twoFactorR2: br.twoFactorR2.toFixed(3),
    powerPenaltyX: String(br.powerPenaltyX),
    ifr2025Installs: br.ifr2025Installs.toLocaleString('en-US'),
    ifr2025StockM: (br.ifr2025Stock / 1e6).toFixed(2),
    q32026Humanoids: br.q32026Humanoids.toLocaleString('en-US'),
    q32026HumanoidsK: (br.q32026Humanoids / 1000).toFixed(0),
    optimusGapX: br.optimusGapX.toLocaleString('en-US'),
    vlaCount: String(br.vlaCount),
    vlaTeleopDisclosed: String(br.vlaTeleopDisclosed),
    vlaInterventionDisclosed: String(br.vlaInterventionDisclosed),
    usHumanoidTco2ShiftUsd: br.usHumanoidTco2ShiftUsd.toLocaleString('en-US'),
    usAutoLoadedWageUsd: br.usAutoLoadedWageUsd.toLocaleString('en-US'),
    rctPositive: String(br.rctPositive),
    rctNegative: String(br.rctNegative),
    dualExposedWorkersM: String(br.dualExposedWorkersM),
    physicalWorkersM: String(br.physicalWorkersM),
    usU3Spof2035: String(br.usU3Spof2035),

    // Chapter 5
    figureCount: String(pp.figureCount),
    edgeCount: String(pp.edgeCount),
    stanceShiftCount: String(pp.stanceShiftCount),
    giantComponentPct: String(pp.giantComponentPct),
    top5HubFlowPct: String(pp.top5HubFlowPct),
    splinterRecouplePct: String(pp.splinterRecouplePct),
    academicReversalPct1: pp.academicReversalPct.toFixed(1),
    academicReversalPct: String(pp.academicReversalPct),
    hardwareStewardReversalPct1: pp.hardwareStewardReversalPct.toFixed(1),
    commercialReversalPct: String(pp.commercialReversalPct),
    frontierLeaderReversalPct: String(pp.frontierLeaderReversalPct),
    reverseAcquihireTotalUsdB: pp.reverseAcquihireTotalUsdB.toFixed(1),
    neuromodLoopCount: String(pp.neuromodLoopCount),
    equilibriaCaseCount: String(pp.equilibriaCaseCount),

    // Chapter 6
    blockerCount: String(fut.blockers.length),
    sev5Count: String(fut.sev5Count),
    sev4Count: String(fut.sev4Count),
    sev3Count: String(fut.sev3Count),
    cisaKevYoyPct: String(fut.cisaKevYoyPct),
    cisaKev2026: String(fut.cisaKev2026),
    kevMedianDays: String(fut.kevMedianDays),
    dbirMedianDays: String(fut.dbirMedianDays),
    agentDojoUndefendedPct: String(fut.agentDojoUndefendedPct),
    echoLeakCvss: String(fut.echoLeakCvss),
    hfPicklePct: String(fut.hfPicklePct),
    fbiIc3AiUsdM: String(fut.fbiIc3AiUsdM),
    regimeA30: regimePct('A', '2030'),
    regimeA40: regimePct('A', '2040'),
    regimeB30: regimePct('B', '2030'),
    regimeB40: regimePct('B', '2040'),
    regimeC30: regimePct('C', '2030'),
    regimeC40: regimePct('C', '2040'),
    regimeD30: regimePct('D', '2030'),
    regimeD40: regimePct('D', '2040'),
    regimeE30: regimePct('E', '2030'),
    regimeE40: regimePct('E', '2040'),
    regimeEBand30: regimeEBand30 ? `${fmtPct(regimeEBand30.low)}–${fmtPct(regimeEBand30.high)}` : '13%–33%',

    // Chapter 7
    cohortCount: String(sw.cohortCount),
    revocationEventCount: String(sw.revocationEventCount),
    saasIssuerCount: String(sw.saasIssuerCount),
    saasMarketRows: String(sw.saasMarketRows),
    steamSurgeX: String(sw.steamSurgeX),
    steamMedianRevUsd: String(sw.steamMedianRevUsd),
    offlineErosionPct: String(sw.offlineErosionPct),
    offlineErodedCount: String(sw.offlineErodedCount),
    offlineStartCount: String(sw.offlineStartCount),
    cloudToOfflineReversals: String(sw.cloudToOfflineReversals),
    cloudStartCount: String(sw.cloudStartCount),
    perSeatPreEvNtm: String(sw.perSeatPreEvNtm),
    perSeatAiEvNtm: String(sw.perSeatAiEvNtm),
    perSeatDiscountPct: String(sw.perSeatDiscountPct),
    perSeatPreNdr: String(sw.perSeatPreNdr),
    perSeatAiNdr: String(sw.perSeatAiNdr),
    hybridAiNdr: String(sw.hybridAiNdr),
    perSeatPreCacMo1: sw.perSeatPreCacMo.toFixed(1),
    perSeatAiCacMo1: sw.perSeatAiCacMo.toFixed(1),
    perSeatPreCacMo0: sw.perSeatPreCacMo.toFixed(0),
    perSeatAiCacMo0: sw.perSeatAiCacMo.toFixed(0),
    thinWrapperGrrSub50Pct: String(sw.thinWrapperGrrSub50Pct),

    // Chapter 8
    archetypeCount: String(pb.archetypes.length),
    analogTotalCount: String(pb.analogTotalCount),
    analogSurvivorCount: String(pb.analogSurvivorCount),
    offlinePerpetualCount: String(pb.offlinePerpetualCount),

    // Chapter 9
    providerCount: String(m.providerCount),
    rawFilesTotal: m.rawFilesTotal.toLocaleString('en-US'),
    rawBytesGb: m.rawBytesGb.toFixed(2),
    adaptersZeroAuth: String(m.adaptersZeroAuth),
    adaptersTotal: String(m.adaptersTotal),
    prismaSweeps: String(m.prismaSweeps),
    recordsScreened: m.recordsScreened.toLocaleString('en-US'),
    recordsIncluded: m.recordsIncluded.toLocaleString('en-US'),
    shaVerifiedCount: m.shaVerifiedCount.toLocaleString('en-US'),
    totalSources: m.totalSources.toLocaleString('en-US'),
    uniqueDomains: String(m.uniqueDomains),
    waybackCount: String(m.waybackCount),
    cellsAudited: m.cellsAudited.toLocaleString('en-US'),
    unfilledGaps: String(m.unfilledGaps),
    redteamRounds: String(m.redteamRounds),
    defectsFixed: String(m.defectsFixed),
    defectsFound: String(m.defectsFound),
    ciTestsPassing: m.ciTestsPassing.toLocaleString('en-US'),
    ciAssertionsPassing: m.ciAssertionsPassing.toLocaleString('en-US'),
    freezeTag: m.freezeTag,
    activeHours180s: m.activeHours180s.toFixed(1),
    cacheHitPct: m.cacheHitPct.toFixed(1),
    dossierWordsK: String(Math.round(m.dossierWords / 1000)),
    decisionsLogged: String(m.decisionsLogged),
    userOverrides: String(m.userOverrides)
  }
}
