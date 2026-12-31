import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeAutomationDemand } from '../../../packages/cli/src/automation-demand.ts'
import { analyzeHistoricalBubbles } from '../../../packages/cli/src/bubble-cliometrics.ts'
import { analyzeChinaStack } from '../../../packages/cli/src/china-stack-analysis.ts'
import { analyzeLongDuree } from '../../../packages/cli/src/long-duree-synthesis.ts'
import {
  analyzeMacroDebt,
  computeCapitalRecoveryFactor as refCrf
} from '../../../packages/cli/src/macro-debt-analysis.ts'
import { analyzeSpofDag } from '../../../packages/cli/src/spof-dag-analysis.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildMacroData } from '../src/data/builders/macro.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildCircularFinancingGraph,
  buildDcCsvRows,
  buildDealCsvRows,
  buildSovereignCsvRows,
  buildSpofDagGraph,
  computeCapitalRecoveryFactor,
  computeGpuBreakevenSimulation,
  filterChinaSpofs,
  filterDcs,
  filterDeals,
  filterDemand,
  filterGeoDisasters,
  filterSbcAnnual,
  filterSovereigns,
  filterSpofs,
  filterZoning,
  sourceArchiveHref,
  unpackAntitrust,
  unpackChinaSpofs,
  unpackChips,
  unpackDcLoad,
  unpackDcs,
  unpackDeals,
  unpackDefHistory,
  unpackDemandScorecard,
  unpackDemoProj,
  unpackEiaPrices,
  unpackGeoDisasters,
  unpackGpuSpot,
  unpackGridQueues,
  unpackLongDureeEntities,
  unpackMacroSeries,
  unpackMetaSeries,
  unpackPatienceEvents,
  unpackSbcAnnual,
  unpackShiller,
  unpackSovHistory,
  unpackSpofNodes,
  unpackZoning
} from '../src/features/macro/macro-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.07 Lens 6 (/lens/06-macro)', () => {
  const cachedMacro = buildMacroData()

  test('LENSES[5] is live with v_macro_debt_reconsolidation at [0] and 15 total lenses', () => {
    const sixth = LENSES[5]
    expect(sixth?.slug).toBe('06-macro')
    expect(sixth?.status).toBe('live')
    expect(sixth?.primaryViews[0]).toBe('v_macro_debt_reconsolidation')
    expect(LENSES.length).toBe(15)
  })

  test('buildMacroData matches all 6 canonical analyzers and enforces Ring 2 & 3A invariants', () => {
    const spof = analyzeSpofDag(DIST_DB_PATH)
    const debt = analyzeMacroDebt(DIST_DB_PATH)
    const bubbles = analyzeHistoricalBubbles(DIST_DB_PATH)
    const demand = analyzeAutomationDemand(DIST_DB_PATH)
    const china = analyzeChinaStack(DIST_DB_PATH)
    const ld = analyzeLongDuree(DIST_DB_PATH)

    const data = cachedMacro
    const m = data.meta

    expect(m.dcCount).toBe(101)
    expect(m.spofCount).toBe(19)
    expect(m.spofEdgeCount).toBe(24)
    expect(data.infra.spofEdges.length).toBe(spof.topology.edgeCount)
    expect(m.exportControlCount).toBe(33)
    expect(m.disasterCount).toBe(21)
    expect(m.zoningCount).toBe(36)
    expect(m.gridQueueCount).toBe(42)
    expect(m.dcLoadCount).toBe(71)
    expect(m.eiaPriceCount).toBe(128)
    expect(m.latestCompleteChipQuarter).toBe('2026-Q2')

    const chips = unpackChips(data.infra.chips)
    expect(chips.length).toBe(20)
    const q2 = chips.find((c) => c.quarter === '2026-Q2')
    const q3 = chips.find((c) => c.quarter === '2026-Q3')
    const q4 = chips.find((c) => c.quarter === '2026-Q4')
    expect(q2?.complete).toBe(true)
    expect(q2?.cumH100eM).toBe(31.6538)
    expect(q3?.complete).toBe(false)
    expect(q4?.complete).toBe(false)

    expect(m.dealCount).toBe(52)
    expect(m.netOffBsDealCount).toBe(8)
    expect(m.netOffBsPoolUsdB).toBe(271.096)
    expect(data.capital.contingentReconciliation.exactMatch).toBe(true)
    expect(m.grossInsurerChannelUsdB).toBe(4777.09)
    expect(m.grossPcDcChannelUsdB).toBe(1280.5)
    expect(data.capital.fiveHyperscalers.tier4NominalUsdB).toBe(
      debt.reconsolidatedLeverage.fiveHyperscalers.tier4NominalUsdB
    )
    expect(data.capital.fiveHyperscalers.tier4NominalUsdB).toBe(2237.921)
    expect(m.gpuSpotCount).toBe(295)
    expect(m.sbcAnnualCount).toBe(43)
    expect(m.antitrustCount).toBe(10)
    expect(m.reverseAcquihireCount).toBe(8)
    expect(m.secondaryTenderCount).toBe(9)
    expect(m.patienceEventCount).toBe(22)
    expect(data.capital.patience.summary.metaRaisedShare.metaCount).toBe(12)
    expect(data.capital.patience.summary.metaRaisedShare.sharePct).toBe(63.16)
    expect(m.bubbleCycleCount).toBe(bubbles.cycles.length)
    expect(m.bubbleCycleCount).toBe(8)
    expect(data.capital.bubbles.shillerAnchors.find((a) => a.period === '2026-08')?.cape).toBe(41.09)
    expect(m.macroQuarterCount).toBe(147)
    expect(m.demandIndicatorCount).toBe(demand.scorecard.totalIndicators)
    expect(m.demandIndicatorCount).toBe(16)

    expect(m.longDureeEntityCount).toBe(ld.panelRowCount)
    expect(m.longDureeEntityCount).toBe(26)
    expect(m.longWaveCount).toBe(7)
    expect(m.pooledLongDureeStressScore).toBeNull()
    expect(m.pooledGrandMean).toBeNull()
    expect(m.chinaSpofCount).toBe(19)
    expect(china.domesticGrowthMultiple2024Q1ToLatest).not.toBeNull()
    expect(m.chinaDomesticMultiple).toBe(25.99)
    expect(m.chinaQuarantinedPricingRows).toBe(68)
    expect(m.chinaModelsIn165Plus).toBe(0)
    expect(data.meta.academicDisclaimer.length).toBeGreaterThan(40)
  }, 30_000)

  test('computeCapitalRecoveryFactor & GPU breakeven simulator match canonical CLI math', () => {
    for (const wacc of [0, 0.06, 0.1, 0.14]) {
      for (const life of [3, 4.5, 6]) {
        expect(Math.abs(computeCapitalRecoveryFactor(wacc, life) - refCrf(wacc, life))).toBeLessThanOrEqual(1e-12)
      }
    }
    expect(() => computeCapitalRecoveryFactor(0.1, 0)).toThrow()

    const shortLife = computeGpuBreakevenSimulation({
      capitalBaseUsdB: 709.807,
      siliconSharePct: 80,
      siliconLifeYears: 3,
      waccPct: 10,
      grossMarginPct: 60,
      ttmGaapDaUsdB: 188.466,
      usGdpUsdB: 33067.806,
      usCoeUsdB: 16452.489
    })
    const longLife = computeGpuBreakevenSimulation({
      capitalBaseUsdB: 709.807,
      siliconSharePct: 80,
      siliconLifeYears: 6,
      waccPct: 10,
      grossMarginPct: 60,
      ttmGaapDaUsdB: 188.466,
      usGdpUsdB: 33067.806,
      usCoeUsdB: 16452.489
    })
    expect(shortLife.evidenceTier).toBe('E5_STRUCTURAL_ESTIMATE')
    expect(shortLife.requiredRevCrfUsdB).toBeGreaterThan(longLife.requiredRevCrfUsdB)
    expect(shortLife.annualCrfChargeUsdB).toBeGreaterThan(shortLife.annualDepreciationUsdB)
  })

  test('macro.json fits <= 256,000 B with zero FORBIDDEN_PATTERNS hits and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1207-test-'))
    try {
      const data = cachedMacro
      const entry = writeGeneratedSlice(tmpDir, 'macro.json', data)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'macro.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'macro.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = readFileSync(join(tmpDir, 'macro.json'), 'utf-8')
      expect(findForbiddenPatternHits(serialized)).toEqual([])

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('pure macro-engine unpackers, HBM4 DAG toggle, circular graph, filters & CSV work cleanly', () => {
    const data = cachedMacro
    const dcs = unpackDcs(data.infra.dcs, data.dicts)
    const queues = unpackGridQueues(data.infra.gridQueues, data.dicts)
    const load = unpackDcLoad(data.infra.dcLoad)
    const eia = unpackEiaPrices(data.infra.eiaPrices)
    const zoning = unpackZoning(data.infra.zoning, data.dicts)
    const spofs = unpackSpofNodes(data.infra.spofNodes, data.dicts)
    const geoDis = unpackGeoDisasters(data.infra.geoDisasters, data.dicts)
    const deals = unpackDeals(data.capital.deals, data.dicts)
    const gpuSpot = unpackGpuSpot(data.capital.gpuSpot, data.dicts)
    const sbc = unpackSbcAnnual(data.capital.sbcAnnual, data.dicts)
    const antitrust = unpackAntitrust(data.capital.antitrust, data.dicts)
    const patience = unpackPatienceEvents(data.capital.patience.events, data.dicts)
    const shiller = unpackShiller(data.capital.shiller)
    const macroSeries = unpackMacroSeries(data.capital.macroSeries)
    const demand = unpackDemandScorecard(data.capital.demand.scorecard, data.dicts)
    const sovereigns = unpackLongDureeEntities(data.geopolitics.panel, data.dicts)
    const sovHist = unpackSovHistory(data.geopolitics.sovHistory, data.dicts)
    const demo = unpackDemoProj(data.geopolitics.demoProj, data.dicts)
    const def = unpackDefHistory(data.geopolitics.defHistory, data.dicts)
    const meta = unpackMetaSeries(data.geopolitics.metaSeries, data.dicts)
    const chinaSpofs = unpackChinaSpofs(data.geopolitics.china.spofs, data.dicts)

    expect(dcs.length).toBe(101)
    expect(queues.length).toBe(42)
    expect(load.length).toBe(71)
    expect(eia.length).toBe(128)
    expect(zoning.length).toBe(36)
    expect(geoDis.length).toBe(54)
    expect(gpuSpot.length).toBe(295)
    expect(sbc.length).toBe(43)
    expect(antitrust.length).toBe(10)
    expect(patience.length).toBe(22)
    expect(shiller.length).toBe(227)
    expect(macroSeries.length).toBe(147)
    expect(sovHist.length).toBeGreaterThan(400)
    expect(demo.length).toBe(200)
    expect(def.length).toBe(343)
    expect(meta.length).toBeGreaterThan(150)

    const baseDag = buildSpofDagGraph(spofs, data.infra.spofEdges, false)
    const hbm4Dag = buildSpofDagGraph(spofs, data.infra.spofEdges, true)
    expect(baseDag.edgeCount).toBe(24)
    expect(baseDag.maxDepth).toBe(4)
    expect(hbm4Dag.edgeCount).toBe(25)
    expect(hbm4Dag.maxDepth).toBe(5)
    expect(hbm4Dag.nodes.find((n) => n.id === 'hbm-memory')?.transAnc).toBe(10)

    const circ = buildCircularFinancingGraph(data.capital.circular)
    expect(circ.links.filter((l) => !l.isFraudControl2000).length).toBe(9)
    expect(circ.links.filter((l) => l.isFraudControl2000).length).toBe(2)

    expect(filterDeals(deals, '', 'net_pool').length).toBe(8)
    expect(filterDeals(deals, '', 'net_pool').reduce((s, d) => s + (d.netOffBsUsdB ?? 0), 0)).toBeCloseTo(271.096, 3)
    expect(filterDcs(dcs, '', 'US').length).toBe(79)
    expect(filterSpofs(spofs, 'tsmc', 'all').length).toBeGreaterThanOrEqual(1)
    expect(filterZoning(zoning, '', 'accelerating').length).toBe(15)
    expect(filterGeoDisasters(geoDis, '', 'export_control').length).toBe(33)
    expect(filterGeoDisasters(geoDis, '', 'disaster').length).toBe(21)
    expect(filterSbcAnnual(sbc, 'nvidia').length).toBeGreaterThanOrEqual(5)
    expect(filterDemand(demand, '', 'all').length).toBe(16)
    expect(filterSovereigns(sovereigns, 'JP', 'all').length).toBe(1)
    expect(filterSovereigns(sovereigns, 'US', 'all').some((r) => r.country === 'US')).toBe(true)
    expect(filterChinaSpofs(chinaSpofs, '', 'zero_domestic_hvm_chokepoint').length).toBe(3)

    expect(buildDcCsvRows(dcs).length).toBe(101)
    expect(buildDealCsvRows(deals).length).toBe(52)
    expect(buildSovereignCsvRows(sovereigns).length).toBe(26)
    expect(sourceArchiveHref('src/test-123')).toBe('/lens/04-timeline?tab=sources&q=src%2Ftest-123')
  })
})
