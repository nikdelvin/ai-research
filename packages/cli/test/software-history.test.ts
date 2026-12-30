import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  analyzeSoftwareHistory,
  chiSquare1dfPValue,
  chiSquarePValue,
  computeAalenJohansen,
  computeKaplanMeier,
  computeLeftTruncationBounds,
  computeLogRank,
  computeMantelByar,
  computeRmst,
  computeSimonMakuch,
  fitCoxPh,
  formatSoftwareHistoryReport
} from '../src/software-history.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = resolve(REPO_ROOT, 'dist/ai-research.sqlite')

describe('software-history survival engine pure math (P10.09)', () => {
  test('chiSquare1dfPValue and chiSquarePValue hit exact critical thresholds across df=1..4', () => {
    expect(chiSquare1dfPValue(0)).toBe(1)
    expect(chiSquare1dfPValue(3.841459)).toBeCloseTo(0.05, 4)
    expect(chiSquare1dfPValue(6.634897)).toBeCloseTo(0.01, 4)
    expect(chiSquarePValue(3.841459, 1)).toBeCloseTo(0.05, 5)
    expect(chiSquarePValue(5.991465, 2)).toBeCloseTo(0.05, 5)
    expect(chiSquarePValue(9.138, 2)).toBeCloseTo(0.010368, 5)
    expect(chiSquarePValue(7.814728, 3)).toBeCloseTo(0.05, 5)
    expect(chiSquarePValue(8.8781, 3)).toBeCloseTo(0.030956, 5)
    expect(chiSquarePValue(11.7581, 3)).toBeCloseTo(0.008259, 5)
    expect(chiSquarePValue(1.0987, 3)).toBeCloseTo(0.777388, 5)
    expect(chiSquarePValue(9.487729, 4)).toBeCloseTo(0.05, 5)
  })

  test('computeKaplanMeier computes exact product-limit S(t), Greenwood SE, Nelson-Aalen, null past maxT, and RMST', () => {
    const sample = [
      { time: 1, event: 1 as const },
      { time: 2, event: 0 as const },
      { time: 3, event: 1 as const },
      { time: 4, event: 1 as const },
      { time: 5, event: 0 as const }
    ]
    const km = computeKaplanMeier(sample, [1, 3, 5, 10], [3, 5, 10])
    expect(km.n).toBe(5)
    expect(km.events).toBe(3)
    expect(km.censored).toBe(2)
    expect(km.maxObservedT).toBe(5)

    // At t=1: 4/5 = 0.8; at t=3: 0.8 * (2/3) = 0.533333; at t=4: 0.533333 * (1/2) = 0.266667
    expect(km.horizons.find((h) => h.horizon === 1)?.survival).toBeCloseTo(0.8, 4)
    expect(km.horizons.find((h) => h.horizon === 3)?.survival).toBeCloseTo(0.5333, 4)
    expect(km.horizons.find((h) => h.horizon === 5)?.survival).toBeCloseTo(0.2667, 4)
    // Strict null past maxObservedT
    expect(km.horizons.find((h) => h.horizon === 10)?.survival).toBeNull()
    expect(km.horizons.find((h) => h.horizon === 10)?.nelsonAalen).toBeNull()
    expect(km.rmst['10']).toBeNull()

    // Nelson-Aalen monotonic: 1/5 = 0.2 -> +1/3 = 0.5333 -> +1/2 = 1.0333
    expect(km.horizons.find((h) => h.horizon === 5)?.nelsonAalen).toBeCloseTo(1.0333, 4)

    // Exact RMST(5) = 1*1 + 0.8*2 + 0.533333*1 + 0.266667*1 = 3.4
    expect(computeRmst(km, 5)?.rmst).toBeCloseTo(3.4, 3)
  })

  test('computeAalenJohansen preserves cifDeath + cifAcquired + sFree === 1 exactly', () => {
    const items = [
      { time: 1, cause: 1 as const },
      { time: 2, cause: 2 as const },
      { time: 3, cause: 1 as const },
      { time: 4, cause: 0 as const },
      { time: 5, cause: 2 as const },
      { time: 6, cause: 1 as const }
    ]
    const aj = computeAalenJohansen(items, [1, 3, 5, 6, 10])
    expect(aj.deaths).toBe(3)
    expect(aj.acquired).toBe(2)
    expect(aj.censored).toBe(1)
    for (const h of aj.horizons) {
      if (h.horizon <= 6) {
        expect(h.identityGap).not.toBeNull()
        expect(h.identityGap as number).toBeLessThan(1e-10)
      } else {
        expect(h.cifDeath).toBeNull()
        expect(h.cifAcquired).toBeNull()
        expect(h.sFree).toBeNull()
      }
    }
  })

  test('computeMantelByar and computeSimonMakuch collapse synthetic immortal-time bias', () => {
    // Late switchers must survive to t=10 before switching, creating large naive log-rank bias
    // even though their post-switch instantaneous hazard equals unswitched products.
    const records = [
      { id: 'u1', duration: 2, event: 1 as const, switched: false, switchTime: null },
      { id: 'u2', duration: 4, event: 1 as const, switched: false, switchTime: null },
      { id: 'u3', duration: 6, event: 1 as const, switched: false, switchTime: null },
      { id: 'u4', duration: 12, event: 1 as const, switched: false, switchTime: null },
      { id: 'u5', duration: 14, event: 0 as const, switched: false, switchTime: null },
      { id: 's1', duration: 12, event: 1 as const, switched: true, switchTime: 10 },
      { id: 's2', duration: 14, event: 1 as const, switched: true, switchTime: 10 },
      { id: 's3', duration: 16, event: 0 as const, switched: true, switchTime: 10 }
    ]
    const mb = computeMantelByar(records)
    expect(mb.naiveFixedGroupLogRank.chi2).toBeGreaterThan(mb.chi2)
    expect(mb.unswitchedPersonYears).toBe(2 + 4 + 6 + 12 + 14 + 30)
    expect(mb.switchedPersonYears).toBe(2 + 4 + 6)
    expect(mb.switchedEvents).toBe(2)
    const sm = computeSimonMakuch(records, [5, 10, 12, 16])
    expect(sm.horizons.find((h) => h.horizon === 5)?.switchedSurvival).toBeNull()
    expect(sm.horizons.find((h) => h.horizon === 12)?.atRiskSwitched).toBe(3)
  })

  test('computeLogRank handles administrative censoring at tau', () => {
    const a = [
      { time: 1, event: 1 as const },
      { time: 5, event: 1 as const }
    ]
    const b = [
      { time: 4, event: 0 as const },
      { time: 6, event: 1 as const }
    ]
    const lr3 = computeLogRank(a, b, 3)
    expect(lr3.eventsA).toBe(1)
    expect(lr3.eventsB).toBe(0)
    expect(lr3.tau).toBe(3)
  })

  test('fitCoxPh converges under both Breslow and Efron ties with positive hazard direction', () => {
    const obs = [
      { time: 1, event: 1 as const, x: [1] },
      { time: 1, event: 1 as const, x: [1] },
      { time: 2, event: 1 as const, x: [1] },
      { time: 3, event: 1 as const, x: [1] },
      { time: 5, event: 1 as const, x: [0] },
      { time: 7, event: 1 as const, x: [0] },
      { time: 9, event: 0 as const, x: [0] },
      { time: 10, event: 0 as const, x: [0] }
    ]
    const breslow = fitCoxPh(obs, ['exposed'], 'breslow')
    const efron = fitCoxPh(obs, ['exposed'], 'efron')
    expect(breslow.converged).toBe(true)
    expect(efron.converged).toBe(true)
    expect(efron.coefficients[0]?.hazardRatio ?? 0).toBeGreaterThan(1)
    expect(breslow.coefficients[0]?.hazardRatio ?? 0).toBeGreaterThan(1)
    expect(efron.lrtDf).toBe(1)
  })

  test('fitCoxPh flags all-zero unidentifiable covariates with nullable finite fields and excludes them from lrtDf', () => {
    const obs = [
      { time: 1, event: 1 as const, x: [1, 0] },
      { time: 2, event: 1 as const, x: [1, 0] },
      { time: 4, event: 1 as const, x: [0, 0] },
      { time: 6, event: 0 as const, x: [0, 0] }
    ]
    const fit = fitCoxPh(obs, ['exposed', 'all_zero'], 'efron')
    expect(fit.lrtDf).toBe(1)
    expect(fit.coefficients[0]?.identifiable).toBe(true)
    expect(fit.coefficients[1]).toEqual({
      name: 'all_zero',
      identifiable: false,
      monotoneSeparated: false,
      beta: 0,
      se: null,
      hazardRatio: 1,
      ciLow: null,
      ciHigh: null,
      waldZ: null,
      pValue: null
    })
  })

  test('fitCoxPh flags quasi-complete monotone separation without dropping lrtDf while keeping finite overlapping Wald bounds', () => {
    const obs = [
      { time: 1, event: 1 as const, x: [0, 1] },
      { time: 2, event: 1 as const, x: [0, 0] },
      { time: 3, event: 1 as const, x: [0, 1] },
      { time: 4, event: 1 as const, x: [0, 0] },
      { time: 5, event: 0 as const, x: [1, 1] },
      { time: 6, event: 0 as const, x: [1, 0] },
      { time: 7, event: 0 as const, x: [0, 1] },
      { time: 8, event: 0 as const, x: [0, 0] }
    ]
    const fit = fitCoxPh(obs, ['zero_event_sep', 'overlapping'], 'efron')
    expect(fit.lrtDf).toBe(2)
    expect(fit.coefficients[0]).toMatchObject({
      name: 'zero_event_sep',
      identifiable: true,
      monotoneSeparated: true,
      se: null,
      ciLow: null,
      ciHigh: null,
      waldZ: null,
      pValue: null
    })
    const overlap = fit.coefficients[1]
    expect(overlap?.identifiable).toBe(true)
    expect(overlap?.monotoneSeparated).toBe(false)
    expect(overlap?.se).not.toBeNull()
    expect(overlap?.ciLow).not.toBeNull()
    expect(overlap?.ciHigh).not.toBeNull()
    expect(overlap?.ciHigh ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(1e6)
    expect(overlap?.waldZ).not.toBeNull()
    expect(overlap?.pValue).not.toBeNull()
  })

  test('computeLeftTruncationBounds degrades monotonically as psi increases', () => {
    const subset = Array.from({ length: 20 }, () => ({ time: 15, event: 0 as const }))
    const res = computeLeftTruncationBounds('1948-1989', subset, [1, 2, 5, 10], 10, 0.15)
    expect(res.basis).toBe('calibrated_2008_2021_reference')
    const vals = res.sweeps.map((s) => s.survivalAtTau)
    expect(vals[0]).toBe(1)
    for (let i = 1; i < vals.length; i += 1) {
      expect(vals[i] as number).toBeLessThan(vals[i - 1] as number)
    }
  })
})

describe('analyzeSoftwareHistory live SQLite integration (P10.09)', () => {
  test('computes unpooled View #80 survival, dual anti-immortal-time collapse, ratchet, and 40/40 provenance', () => {
    if (!existsSync(DB_PATH)) return
    const report = analyzeSoftwareHistory(DB_PATH)
    expect(report.pooledSoftwareSurvivalScore).toBeNull()
    expect(report.cohortSize).toBe(296)
    expect(report.zeroOtherClassifications).toBe(true)
    expect(report.sameYearZeroExits.length).toBe(5)
    expect(report.undatedZombieCount).toBe(32)

    // Retrospective era_class contamination guard
    expect(report.retrospectiveEraContaminationAudit.preAiActive).toBe(0)
    expect(report.retrospectiveEraContaminationAudit.preAiZombie).toBe(0)

    // Dual immortal-time collapse: perpetual switch
    const mb98 = report.perpetualSwitchImmortalTimeAudit.mantelByarDated98
    const mb100 = report.perpetualSwitchImmortalTimeAudit.mantelByarMidpoint100
    expect(mb98.chi2CollapsePct).toBeGreaterThan(90)
    expect(mb100.chi2CollapsePct).toBeGreaterThan(98)

    // Dual immortal-time collapse: exogenous t=0 ownership flip vs end-of-life artifact
    expect(report.endOfLifeRevocabilityArtifact.cloudToOfflineReverseCount).toBe(0)
    expect(report.endOfLifeRevocabilityArtifact.offlineToTetheredOrCloudCount).toBe(64)
    const exoOffline = report.exogenousOwnershipSurvival.init_offline_or_oss_perpetual?.horizons.find(
      (h) => h.horizon === 20
    )?.survival
    const exoCloud = report.exogenousOwnershipSurvival.init_cloud_mobile_or_ai_tethered?.horizons.find(
      (h) => h.horizon === 20
    )?.survival
    expect(exoOffline ?? 0).toBeGreaterThan(exoCloud ?? 1)

    // Strict null past maxT for 2022-2026 epoch
    expect(report.launchEpochSurvival['2022-2026']?.horizons.find((h) => h.horizon === 10)?.survival).toBeNull()

    // Phase 10 R1 (D4): exact multi-df Cox LRT, nullable unidentifiable late-window coeff, live H1 interpolation & 0 non-finite numbers
    expect(report.coxModels[0]?.efron.lrtDf).toBe(3)
    expect(report.coxModels[0]?.efron.lrtPValue).toBeCloseTo(0.030956, 5)
    expect(report.coxModels[1]?.efron.lrtDf).toBe(2)
    expect(report.coxModels[1]?.efron.lrtPValue).toBeCloseTo(0.010368, 5)
    expect(report.coxModels[2]?.efron.lrtDf).toBe(3)
    expect(report.coxModels[2]?.lateWindowEfron.lrtDf).toBe(2)
    expect(report.coxModels[2]?.lateWindowEfron.coefficients[2]?.identifiable).toBe(false)
    expect(report.coxModels[2]?.lateWindowEfron.coefficients[2]?.monotoneSeparated).toBe(false)
    expect(report.coxModels[2]?.lateWindowEfron.coefficients[2]?.ciHigh).toBeNull()

    // Phase 10 R2 (D3): monotone separation preserves LRT df=3 while nulling exploded Wald bounds
    expect(report.coxModels[2]?.earlyWindowEfron.lrtDf).toBe(3)
    expect(report.coxModels[2]?.earlyWindowEfron.coefficients[0]).toMatchObject({
      name: 'epoch_1948_1989',
      identifiable: true,
      monotoneSeparated: true,
      se: null,
      ciLow: null,
      ciHigh: null,
      waldZ: null,
      pValue: null
    })
    for (const model of report.coxModels) {
      for (const fit of [model.breslow, model.efron, model.earlyWindowEfron, model.lateWindowEfron]) {
        for (const coeff of fit.coefficients) {
          if (coeff.monotoneSeparated) {
            expect(coeff.se).toBeNull()
            expect(coeff.ciLow).toBeNull()
            expect(coeff.ciHigh).toBeNull()
            expect(coeff.waldZ).toBeNull()
            expect(coeff.pValue).toBeNull()
          } else if (coeff.ciHigh !== null) {
            expect(coeff.ciHigh).toBeLessThanOrEqual(1e6)
          }
        }
      }
    }

    // Phase 10 R2 (D1): Section 5.1 Aalen-Johansen CIF table in monograph matches live SQLite verbatim
    const p1009Monograph = readFileSync(
      resolve(REPO_ROOT, 'content/software/software-survival-and-ownership-regimes.md'),
      'utf-8'
    )
    for (const seg of [
      'desktop_creative_os_devtools',
      'oss_local_first',
      'b2b_web_saas',
      'games_drm_storefronts'
    ] as const) {
      const aj = report.competingRisksBySegment[seg]
      expect(aj).toBeDefined()
      const h10 = aj?.horizons.find((h) => h.horizon === 10)
      const h20 = aj?.horizons.find((h) => h.horizon === 20)
      expect(h10?.cifDeath).not.toBeNull()
      expect(h10?.cifAcquired).not.toBeNull()
      expect(h10?.sFree).not.toBeNull()
      expect(h20?.cifDeath).not.toBeNull()
      expect(h20?.cifAcquired).not.toBeNull()
      expect(h20?.sFree).not.toBeNull()
      const expectedRow = `| \`${seg}\` | \`${aj?.n}\` | \`${aj?.deaths}\` | \`${aj?.acquired}\` | \`${aj?.censored}\` | \`${(h10?.cifDeath ?? 0).toFixed(4)}\` | \`${(h10?.cifAcquired ?? 0).toFixed(4)}\` | \`${(h10?.sFree ?? 0).toFixed(4)}\` | \`${(h20?.cifDeath ?? 0).toFixed(4)}\` | \`${(h20?.cifAcquired ?? 0).toFixed(4)}\` | \`${(h20?.sFree ?? 0).toFixed(4)}\` |`
      expect(p1009Monograph, `stale Aalen-Johansen row for ${seg}`).toContain(expectedRow)
    }

    // Phase 10 R3 (D1): all 4 landmark checks (L = 5, 10, 15, 20) in monograph match live SQLite verbatim
    const landmarks = report.perpetualSwitchImmortalTimeAudit.landmarks
    expect(landmarks.map((l) => l.landmarkYear)).toEqual([5, 10, 15, 20])
    for (const lm of landmarks) {
      expect(lm.logRank).not.toBeNull()
      if (!lm.logRank) continue
      const counts =
        lm.landmarkYear === 5
          ? `\`${lm.switchedByLandmark}\` switched / \`${lm.unswitchedByLandmark}\` unswitched`
          : `\`${lm.switchedByLandmark}\` / \`${lm.unswitchedByLandmark}\``
      const expectedLm = `\`L = ${lm.landmarkYear}\`: ${counts}, \`chi2 = ${lm.logRank.chi2.toFixed(4)}\`, \`p = ${lm.logRank.pValue.toFixed(4)}\``
      expect(p1009Monograph, `stale landmark row for L=${lm.landmarkYear}`).toContain(expectedLm)
    }
    expect(p1009Monograph.includes('0.6324')).toBe(false)
    expect(p1009Monograph.includes('0.4265')).toBe(false)

    // Phase 10 R3 (D2): Ring 2C active snapshot headers & step-time view counts stay synced post R1-R2
    const swReadmeText = readFileSync(resolve(REPO_ROOT, 'content/software/README.md'), 'utf-8')
    const swCatalogText = readFileSync(
      resolve(REPO_ROOT, 'content/software/product-cohort-and-ownership-events-catalog.md'),
      'utf-8'
    )
    const swPrewebText = readFileSync(
      resolve(REPO_ROOT, 'content/software/preweb-desktop-and-games-supply-census.md'),
      'utf-8'
    )
    const swOssText = readFileSync(
      resolve(REPO_ROOT, 'content/software/oss-packages-and-app-stores-supply-census.md'),
      'utf-8'
    )
    expect(swReadmeText).toContain('Post-Wave 1–4 & R1–R2, `0.10.0-phase10`')
    expect(swReadmeText).toContain('Core Live Scope (Post-Wave 1–4 & R1–R2)')
    expect(swReadmeText.includes('Post-Wave 1–3')).toBe(false)
    expect(swReadmeText.includes('Post-Wave 1–4,')).toBe(false)
    expect(swCatalogText).toContain('Post-Wave 1–4 & R1–R2, `0.10.0-phase10`')
    expect(swCatalogText.includes('Post-Wave 1–3')).toBe(false)
    expect(swPrewebText).toContain('## 6. Cross-Step Links & Post-Wave 1–4 & R1–R2 Status (Ring 2C / Phase 10)')
    expect(swPrewebText).toContain('(step-time `P10.01`: `77` SQL views / `78` JSON exports; live: `80` / `81`)')
    expect(swPrewebText.includes('Post-Wave-3 Status')).toBe(false)
    expect(swOssText).toContain('(step-time `P10.02`: `77` SQL views / `78` JSON exports unchanged; live: `80` / `81`)')

    expect(report.hypotheses[0]?.counterEvidenceNote).toContain('3.1787')
    expect(report.hypotheses[0]?.counterEvidenceNote).toContain('0.0746')
    expect(report.hypotheses[0]?.counterEvidenceNote.includes('3.19')).toBe(false)

    const nonFinitePaths: string[] = []
    const walkFinite = (value: unknown, path: string): void => {
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) nonFinitePaths.push(`${path}=${String(value)}`)
        return
      }
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) walkFinite(value[i], `${path}[${i}]`)
        return
      }
      if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) walkFinite(v, `${path}.${k}`)
      }
    }
    walkFinite(report, '$')
    expect(nonFinitePaths).toEqual([])

    // Hypotheses, counter-evidence, and P10.09 provenance
    expect(report.hypotheses.length).toBe(5)
    expect(report.sixCounterEvidencePillars.length).toBe(6)
    expect(report.p1009ProvenanceAudit.sourceCount).toBe(40)
    expect(report.p1009ProvenanceAudit.shaVerifiedCount).toBe(40)
    expect(report.p1009ProvenanceAudit.dupUrlCount).toBe(4)

    const formatted = formatSoftwareHistoryReport(report)
    expect(formatted).toContain('pooledScore=null')
    expect(formatted).toContain('Mantel-Byar')
  })
})
