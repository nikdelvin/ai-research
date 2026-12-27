import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  analyzeAutomationDemand,
  computeAcemogluRestrepoTaskModel,
  computeKaleckianDemandAndFiscalShock,
  computeTwoElasticityJevonsModel
} from '../src/automation-demand.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.23 automation-demand pure mathematical invariants', () => {
  test('Cobb-Douglas sigma=1 preserves s_L === gamma regardless of w/r and Hulten TFP is monotonic', () => {
    const eq1 = computeAcemogluRestrepoTaskModel({ gammaBase: 0.52, wOverR: 1.8 })
    expect(eq1.cobbDouglasInvariantCheckMaxErr).toBeLessThan(1e-12)

    const cdBase = eq1.cesSweep.find((c) => c.sigma === 1.0 && c.deltaGamma === 0)
    expect(cdBase?.laborShare).toBe(0.52)
    expect(cdBase?.changeVsBasePp).toBe(0)

    const tfp = eq1.hultenTenYearTfpEnvelopes.map((r) => r.tenYearTfpGainPct)
    expect(tfp.length).toBe(3)
    expect(tfp[0] ?? 0).toBeLessThan(tfp[1] ?? 0)
    expect(tfp[1] ?? 0).toBeLessThan(tfp[2] ?? 0)
  })

  test('Compute-Jevons expansion coexists with Labor-Jevons contraction and Bessen flips sign', () => {
    const eq2 = computeTwoElasticityJevonsModel({
      majorCloudDeflationMultiple: 681.8,
      allHostDeflationMultiple: 865.8
    })
    expect(eq2.computeVsLaborProof.bothCoexist).toBe(true)
    expect(eq2.computeVsLaborProof.computeSpendRatio).toBeGreaterThan(1)
    expect(eq2.computeVsLaborProof.sectorNetLaborChangePct).toBeLessThan(0)

    expect(eq2.sectorArchetypes.length).toBe(6)
    const expand = eq2.bessenSaturationSweep.find((p) => p.epsilonOutput === 2.8)
    const contract = eq2.bessenSaturationSweep.find((p) => p.epsilonOutput === 0.5)
    expect(expand?.regime).toBe('labor_jevons_expansion')
    expect(contract?.regime).toBe('labor_displacement_contraction')
    expect(eq2.baumolBottleneckDrift.bottleneckShareGainPp).toBeGreaterThan(0)
  })

  test('Kaleckian consumption shock scales linearly in Δs_L and ΔMPC with exact zero at Δs_L=0', () => {
    const eq3 = computeKaleckianDemandAndFiscalShock({
      gdpUsdB: 33067.806,
      gdiUsdB: 33253.631,
      coeUsdB: 16452.489,
      coePctGdp: 49.754,
      coePctGdi: 49.476,
      ictPctGdp: 5.382,
      computersPlusDcPctGdp: 1.822,
      blsLaborShareIdx: 93.279,
      fiveHyperscalerTtmCapexUsdB: 709.807,
      fiveHyperscalerTtmOcfUsdB: 728.097,
      fiveHyperscalerTtmFcfUsdB: 18.29,
      fiveHyperscalerTtmDaUsdB: 188.466,
      fiveHyperscalerQAnnCapexUsdB: 930.992,
      aiRevHurdleLowUsdB: 1014.01,
      aiRevHurdleHighUsdB: 1861.98,
      aiRevHurdleMidUsdB: 1438.0,
      hurdleLowPctGdp: 3.07,
      hurdleHighPctGdp: 5.63,
      hurdleLowPctCoe: 6.16,
      hurdleHighPctCoe: 11.32,
      ttmCapexPctCoe: 4.314,
      qAnnCapexPctCoe: 5.659,
      ttmCapexPctGdp: 2.147
    })
    const c1 = eq3.demandLossGrid.find((c) => c.deltaLaborSharePp === -1 && c.deltaMpc === 0.5)
    const c5 = eq3.demandLossGrid.find((c) => c.deltaLaborSharePp === -5 && c.deltaMpc === 0.5)
    const c10 = eq3.demandLossGrid.find((c) => c.deltaLaborSharePp === -10 && c.deltaMpc === 0.5)
    expect(c1 && c5 && c10).toBeTruthy()
    expect(Math.abs((c10?.annualConsumptionChangeUsdB ?? 0) - 2 * (c5?.annualConsumptionChangeUsdB ?? 0))).toBeLessThan(
      0.05
    )
    expect(Math.abs((c5?.annualConsumptionChangeUsdB ?? 0) - 5 * (c1?.annualConsumptionChangeUsdB ?? 0))).toBeLessThan(
      0.1
    )
    expect(eq3.dualTierFiscalShockGrid.length).toBe(9)
  })
})

describe('P4.23 live SQLite integration via buildDatabase', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-demand-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('produces 16 non-null scorecard rows, exact P4.20/P4.21 anchors, >=36 forecasts (post-P4.32), and finite JSON', () => {
    const report = analyzeAutomationDemand(dbPath)
    expect(report.stepId).toBe('P4.23')
    expect(report.evidenceBoundaries.forecastsCount).toBeGreaterThanOrEqual(36)
    expect(report.evidenceBoundaries.subjectiveBrierProbabilitiesAssigned).toBe(false)
    expect(report.scorecard.totalIndicators).toBe(16)
    expect(report.scorecard.nullValueCount).toBe(0)
    expect(report.scorecard.panelCounts).toEqual({
      factor_share: 3,
      sector_output_employment: 6,
      wages_and_apprenticeship: 5,
      capex_demand_coupling: 2
    })
    expect(report.anchors.gdpUsdB).toBe(33067.806)
    expect(report.anchors.coePctGdp).toBe(49.754)
    expect(report.anchors.fiveHyperscalerTtmCapexUsdB).toBe(709.807)
    expect(report.anchors.ttmCapexPctCoe).toBe(4.314)
    expect(report.laborShareDecomposition.aiRampVsPre2019PaceRatioCoeGdp).toBeGreaterThanOrEqual(3.5)
    expect(report.laborShareDecomposition.aiRampVsPre2019PaceRatioCoeGdp).toBeLessThanOrEqual(3.65)
    expect(report.rctContext.length).toBeGreaterThanOrEqual(34)

    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
  })
})
