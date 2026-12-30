import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  analyzePowerEquilibria,
  computeBeckerStiglerBowlesSanction,
  formatPowerEquilibriaReport,
  inverseMillsUpperTail,
  normalCdf,
  normalQuantile,
  simulateCoupledOdeRk4,
  solveCoupledReplicatorNiche,
  solveGaussianTraitCoupling,
  solvePerdomoWedge,
  solveWeitzTilmanHopf
} from '../src/power-equilibria.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('P9.05 pure closed-form replicator, Gaussian, Perdomo & sanction math', () => {
  test('normalCdf, normalQuantile, and inverseMillsUpperTail match canonical analytical values', () => {
    expect(Math.abs(normalCdf(0) - 0.5)).toBeLessThan(1e-6)
    expect(Math.abs(normalCdf(1.959964) - 0.975)).toBeLessThan(1e-6)
    expect(Math.abs(normalCdf(-1.959964) - 0.025)).toBeLessThan(1e-6)
    expect(Math.abs(normalQuantile(0.95) - 1.6448536)).toBeLessThan(1e-6)

    const mills10 = inverseMillsUpperTail(normalQuantile(0.9))
    const mills05 = inverseMillsUpperTail(normalQuantile(0.95))
    const mills01 = inverseMillsUpperTail(normalQuantile(0.99))
    const mills001 = inverseMillsUpperTail(normalQuantile(0.999))

    expect(Math.abs(mills10 - 1.755)).toBeLessThan(0.002)
    expect(Math.abs(mills05 - 2.0627)).toBeLessThan(0.002)
    expect(Math.abs(mills01 - 2.6652)).toBeLessThan(0.002)
    expect(Math.abs(mills001 - 3.3671)).toBeLessThan(0.003)
  })

  test('Becker-Stigler-Bowles formula reproduces F=0 zero, small-F crowding-out dip, and break-even F*', () => {
    const base = {
      detectionProb: 0.35,
      captureLeakage: 0.25,
      crowdOutMax: 0.45,
      crowdOutScale: 1.0,
      targetEscapeBarrier: 1.35
    }
    const zero = computeBeckerStiglerBowlesSanction({ ...base, fine: 0 })
    expect(zero.isVoluntaryZero).toBe(true)
    expect(zero.netSanction).toBe(0)
    expect(zero.inCrowdingOutBackfireZone).toBe(false)
    expect(zero.breakEvenFineFStar).not.toBeNull()
    expect(zero.escapeFineRequired).not.toBeNull()

    const dip = computeBeckerStiglerBowlesSanction({ ...base, fine: 0.5 })
    expect(dip.inCrowdingOutBackfireZone).toBe(true)
    expect(dip.netSanction).toBeLessThan(0)

    const above = computeBeckerStiglerBowlesSanction({ ...base, fine: (zero.breakEvenFineFStar ?? 2) + 0.5 })
    expect(above.inCrowdingOutBackfireZone).toBe(false)
    expect(above.netSanction).toBeGreaterThan(0)

    const escapeRes = computeBeckerStiglerBowlesSanction({ ...base, fine: zero.escapeFineRequired ?? 10 })
    expect(Math.abs(escapeRes.netSanction - 1.35)).toBeLessThan(1e-3)
  })

  test('Perdomo (2020) contraction boundary and exact theta_PS != theta_PO welfare wedge', () => {
    const contract = solvePerdomoWedge({ epsilon: 0.4, beta: 0.6, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.25 })
    expect(contract.rrmContracts).toBe(true)
    expect(contract.rhoRrm).toBeCloseTo(0.24, 6)
    expect(contract.thetaPs).not.toBeCloseTo(contract.thetaPo ?? 0, 3)
    expect(contract.welfareWedge).toBeGreaterThan(0)

    const diverge = solvePerdomoWedge({ epsilon: 1.2, beta: 1.0, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.3 })
    expect(diverge.rrmContracts).toBe(false)
    expect(diverge.rhoRrm).toBeGreaterThan(1)
  })

  test('Weitz-Tilman Hopf sign flip across gamma_Hopf and neutral center when unbuffered', () => {
    const neutral = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: 0.4,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0
    })
    expect(neutral.regime).toBe('neutral_center')
    expect(neutral.interiorNStar).toBeCloseTo(0.428571, 4)

    const hopfUnstable = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: 0.1,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0,
      selfFeedbackSigmaX: 0.6,
      resourceFrictionDeltaN: 0.8
    })
    expect(hopfUnstable.gammaHopfCeiling).toBeCloseTo(0.18, 6)
    expect(hopfUnstable.regime).toBe('hopf_limit_cycle')

    const damped = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: (hopfUnstable.gammaHopfCeiling ?? 0.18) + 0.5,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0,
      selfFeedbackSigmaX: 0.6,
      resourceFrictionDeltaN: 0.8
    })
    expect(damped.regime).toBe('damped_spiral_to_interior')
  })

  test('Price-Lande drift, Granovetter variance sweep, and RK4 parity match analytical attractors', () => {
    const g = solveGaussianTraitCoupling({
      mu: 0,
      sigma: 1,
      omega: 1.5,
      h2Culture: 0.5,
      thetaTarget: 1.2,
      thresholdMean: 0.25,
      thresholdSigmaSweep: [0.5, 1.0, 1.5]
    })
    expect(g.priceLandeDeltaMu).toBeGreaterThan(0)
    expect(g.priceLandeDeltaMu).toBeCloseTo(0.5 * (1 / 3.25) * 1.2, 6)
    expect(g.granovetterSweep.length).toBe(3)
    // At low thresholdMean=0.25, tight sigma=0.5 cascades further toward 1 than wide sigma=1.5 (flattening toward 0.5)
    expect(g.granovetterSweep[0]?.eqFromZero ?? 0).toBeGreaterThan(g.granovetterSweep[2]?.eqFromZero ?? 1)
    const gHigh = solveGaussianTraitCoupling({
      mu: 0,
      sigma: 1,
      omega: 1.5,
      h2Culture: 0.5,
      thetaTarget: 1.2,
      thresholdMean: 0.75,
      thresholdSigmaSweep: [0.2, 1.5]
    })
    // At high thresholdMean=0.75, tight sigma=0.2 stalls near 0 while wide sigma=1.5 unlocks partial mobilization
    expect(gHigh.granovetterSweep[0]?.eqFromZero ?? 1).toBeLessThan(gHigh.granovetterSweep[1]?.eqFromZero ?? 0)

    const escapeParams = {
      sNet: 1.35,
      kappaCoop: 0.35,
      omegaOpenWeight: 0.45,
      deltaPiArbitrage: 0.85,
      muConformist: 0.3,
      deltaTR: 0.2,
      alphaNiche: 0.25,
      gamma: 0.5
    }
    const sol = solveCoupledReplicatorNiche(escapeParams)
    expect(sol.phase).toBe('cooperative_escape')
    const sim = simulateCoupledOdeRk4(escapeParams, 0.15, 0.15, 0.05, 800)
    expect(Math.abs(sim.finalX - 1)).toBeLessThan(1e-3)
    expect(Math.abs(sim.finalE - 1)).toBeLessThan(1e-3)
  })
})

describe('P9.05 live SQLite analyzePowerEquilibria integration', () => {
  test('live report satisfies zero-pooling, 21-case zero-other, Ring 2/3A/3B anchors, and provenance checks', () => {
    if (!existsSync(DB_PATH)) return
    const report = analyzePowerEquilibria(DB_PATH)
    expect(report.pooledPowerEquilibriumScore).toBeNull()
    expect(report.casePanel.length).toBe(21)
    expect(report.neuromodulatoryCount).toBe(10)
    expect(report.casePanel.some((r) => r.lm_lock_in_degree === 'other')).toBe(false)
    expect(report.casePanel.some((r) => r.gamma_timescale_bucket === 'other')).toBe(false)
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'power_ess_lock_in').length).toBe(7)
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'cooperative_or_commons_equilibrium').length).toBe(
      7
    )
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'contested_mixed_regime').length).toBe(7)
    expect(
      report.casePanel.find((r) => r.case_id === 'case-voluntary-ai-summits-vs-race-defection')
        ?.statutory_or_sanction_flag
    ).toBe(0)
    expect(
      report.casePanel.find((r) => r.case_id === 'case-hereditary-elite-olson-sclerosis')?.statutory_or_sanction_flag
    ).toBe(0)
    expect(report.statutoryFlagByPolarity).toEqual({
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 4,
      contested_mixed_regime: 3
    })

    expect(report.ring2Capital.ttmCapexUsdB).toBeCloseTo(709.807, 2)
    expect(report.ring2Capital.ttmCapexToDaRatio).toBeCloseTo(3.77, 1)
    expect(report.ring2Capital.netOffBsPoolUsdB).toBeCloseTo(271.096, 2)
    expect(report.ring2Capital.netOffBsDealCount).toBe(8)
    expect(report.ring2Capital.netOffBsExactMatch).toBe(true)

    expect(report.ring3aChinaStack.cnModelsIn165Plus).toBe(0)
    expect(report.ring3aChinaStack.eci155PlusRestrictedL1).toBe(5)
    expect(report.ring3aChinaStack.eci155PlusPermissiveL2).toBe(3)

    expect(report.ring3bStanceAndAgency.shiftCount).toBe(81)
    expect(report.ring3bStanceAndAgency.figureCount).toBe(59)
    expect(report.ring3bStanceAndAgency.distinctFiguresCovered).toBe(59)
    expect(report.ring3bStanceAndAgency.hardwareSpofTotal).toBe(11)
    expect(report.ring3bStanceAndAgency.hardwareSpofReversed).toBe(0)
    expect(report.ring3bStanceAndAgency.commercialTotal).toBe(69)
    expect(report.ring3bStanceAndAgency.commercialReversed).toBe(24)
    expect(report.ring3bStanceAndAgency.academicTotal).toBe(12)
    expect(report.ring3bStanceAndAgency.academicReversed).toBe(0)

    expect(report.fiveCanonicalScenarios.length).toBe(5)
    expect(report.hypotheses.length).toBe(5)
    expect(report.sixCounterEvidencePillars.length).toBe(6)

    // After Adapter #68 merges, src-p905-* will be 40/40 SHA-verified
    if (report.p905ProvenanceAudit.count > 0) {
      expect(report.p905ProvenanceAudit.count).toBe(40)
      expect(report.p905ProvenanceAudit.distinctUrls).toBe(40)
      expect(report.p905ProvenanceAudit.shaVerifiedCount).toBe(40)
    }

    const text = formatPowerEquilibriaReport(report)
    expect(text).toContain('pooledPowerEquilibriumScore: null')
    expect(text).toContain('Granovetter (1978)')
  })

  test('Phase 9 Red-Team R3 (D1/D2): catalog §1.2 summary table & §3 profile flags match live v_power_equilibria_panel 21/21 and Ring 3D headers stay synced post-R1-R2', () => {
    if (!existsSync(DB_PATH)) return

    type PanelRow = {
      readonly case_id: string
      readonly domain_scale: string
      readonly equilibrium_polarity: string
      readonly lm_lock_in_degree: string
      readonly gamma_timescale_bucket: string
      readonly statutory_or_sanction_flag: number
      readonly oscillatory_or_contested_flag: number
      readonly polarity_score: number
      readonly org_count: number
      readonly source_count: number
    }

    const db = new Database(DB_PATH, { readonly: true })
    let dbRows: PanelRow[] = []
    try {
      dbRows = db
        .query<PanelRow, []>(
          'SELECT case_id, domain_scale, equilibrium_polarity, lm_lock_in_degree, gamma_timescale_bucket, statutory_or_sanction_flag, oscillatory_or_contested_flag, polarity_score, org_count, source_count FROM v_power_equilibria_panel ORDER BY scale_order ASC, polarity_order ASC, case_id ASC'
        )
        .all()
    } finally {
      db.close()
    }

    expect(dbRows.length).toBe(21)

    const catalogPath = join(
      REPO_ROOT,
      'content',
      'evolutionary-dynamics',
      'neuromodulatory-loops-and-equilibria-catalog.md'
    )
    const readmePath = join(REPO_ROOT, 'content', 'evolutionary-dynamics', 'README.md')
    const forecastsPath = join(
      REPO_ROOT,
      'content',
      'evolutionary-dynamics',
      'preregistered-power-equilibria-forecasts.md'
    )

    const catalogText = readFileSync(catalogPath, 'utf-8')
    const readmeText = readFileSync(readmePath, 'utf-8')
    const forecastsText = readFileSync(forecastsPath, 'utf-8')

    // D1: parse and verify all 21 §1.2 Quick Navigation Matrix rows 1:1 against live View #73
    const sec12Start = catalogText.indexOf('### 1.2 ')
    expect(sec12Start).toBeGreaterThan(-1)
    const sec12End = catalogText.indexOf('\n---\n', sec12Start)
    expect(sec12End).toBeGreaterThan(sec12Start)
    const sec12Text = catalogText.slice(sec12Start, sec12End)

    const tableRowRe =
      /^\|\s*\d+\s*\|\s*\[`([^`]+)`\]\(#([^)]+)\)\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`(\d+)`\s*\|\s*`(\d+)`\s*\|\s*`(\d+)`\s*\|\s*`(\d+)`\s*\|$/gm
    const tableMatches = Array.from(sec12Text.matchAll(tableRowRe))
    expect(tableMatches.length).toBe(21)

    const tableStatutoryTotals: Record<string, number> = {
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 0
    }
    const tableOscillatoryTotals: Record<string, number> = {
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 0
    }

    for (let i = 0; i < dbRows.length; i += 1) {
      const dbRow = dbRows[i]
      const m = tableMatches[i]
      expect(dbRow).toBeDefined()
      expect(m).toBeDefined()
      if (!dbRow || !m) continue

      const caseId = m[1] ?? ''
      const anchor = m[2] ?? ''
      const scale = m[3] ?? ''
      const polarity = m[4] ?? ''
      const lm = m[5] ?? ''
      const gamma = m[6] ?? ''
      const statFlag = Number(m[7] ?? '-1')
      const oscFlag = Number(m[8] ?? '-1')
      const orgCount = Number(m[9] ?? '-1')
      const sourceCount = Number(m[10] ?? '-1')

      expect(anchor).toBe(caseId)
      expect(caseId).toBe(dbRow.case_id)
      expect(scale).toBe(dbRow.domain_scale)
      expect(polarity).toBe(dbRow.equilibrium_polarity)
      expect(lm).toBe(dbRow.lm_lock_in_degree)
      expect(gamma).toBe(dbRow.gamma_timescale_bucket)
      expect(statFlag).toBe(dbRow.statutory_or_sanction_flag)
      expect(oscFlag).toBe(dbRow.oscillatory_or_contested_flag)
      expect(orgCount).toBe(dbRow.org_count)
      expect(sourceCount).toBe(dbRow.source_count)

      tableStatutoryTotals[polarity] = (tableStatutoryTotals[polarity] ?? 0) + statFlag
      tableOscillatoryTotals[polarity] = (tableOscillatoryTotals[polarity] ?? 0) + oscFlag
    }

    expect(tableStatutoryTotals).toEqual({
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 4,
      contested_mixed_regime: 3
    })
    expect(tableOscillatoryTotals).toEqual({
      power_ess_lock_in: 1,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 7
    })

    // D1: parse and verify all 21 §3 individual profile blocks 1:1 against live View #73
    const profileStartRe =
      /^- \*\*Case ID\*\*: `(case-[^`]+)` · \*\*Domain Scale\*\*: `([^`]+)` · \*\*Equilibrium Polarity\*\*: `([^`]+)`/gm
    const profileStarts = Array.from(catalogText.matchAll(profileStartRe))
    expect(profileStarts.length).toBe(21)

    const profileStatutoryTotals: Record<string, number> = {
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 0
    }
    const profileOscillatoryTotals: Record<string, number> = {
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 0
    }

    for (let i = 0; i < dbRows.length; i += 1) {
      const dbRow = dbRows[i]
      const startMatch = profileStarts[i]
      expect(dbRow).toBeDefined()
      expect(startMatch).toBeDefined()
      if (!dbRow || !startMatch) continue

      const blockStart = startMatch.index ?? 0
      const nextStart = profileStarts[i + 1]?.index ?? catalogText.indexOf('\n---\n', blockStart)
      const block = catalogText.slice(blockStart, nextStart > blockStart ? nextStart : catalogText.length)

      const caseId = startMatch[1] ?? ''
      const scale = startMatch[2] ?? ''
      const polarity = startMatch[3] ?? ''

      const flagsMatch = block.match(
        /^- \*\*View `#73` Structural Flags\*\*: `lm_lock_in_degree = ([^`]+)` · `gamma_timescale_bucket = ([^`]+)` · `statutory_or_sanction_flag = (\d+)` · `oscillatory_or_contested_flag = (\d+)` · `polarity_score = (-?\d+)`$/m
      )
      const orgMatch = block.match(/^- \*\*Post-W1 Linked Organizations \(`(\d+)`\)\*\*:/m)
      const srcMatch = block.match(/^- \*\*Primary Source Digests \(`(\d+)`\)\*\*:/m)

      expect(flagsMatch).not.toBeNull()
      expect(orgMatch).not.toBeNull()
      expect(srcMatch).not.toBeNull()
      if (!flagsMatch || !orgMatch || !srcMatch) continue

      const statFlag = Number(flagsMatch[3] ?? '-1')
      const oscFlag = Number(flagsMatch[4] ?? '-1')

      expect(caseId).toBe(dbRow.case_id)
      expect(scale).toBe(dbRow.domain_scale)
      expect(polarity).toBe(dbRow.equilibrium_polarity)
      expect(flagsMatch[1] ?? '').toBe(dbRow.lm_lock_in_degree)
      expect(flagsMatch[2] ?? '').toBe(dbRow.gamma_timescale_bucket)
      expect(statFlag).toBe(dbRow.statutory_or_sanction_flag)
      expect(oscFlag).toBe(dbRow.oscillatory_or_contested_flag)
      expect(Number(flagsMatch[5] ?? '99')).toBe(dbRow.polarity_score)
      expect(Number(orgMatch[1] ?? '-1')).toBe(dbRow.org_count)
      expect(Number(srcMatch[1] ?? '-1')).toBe(dbRow.source_count)

      profileStatutoryTotals[polarity] = (profileStatutoryTotals[polarity] ?? 0) + statFlag
      profileOscillatoryTotals[polarity] = (profileOscillatoryTotals[polarity] ?? 0) + oscFlag
    }

    expect(profileStatutoryTotals).toEqual({
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 4,
      contested_mixed_regime: 3
    })
    expect(profileOscillatoryTotals).toEqual({
      power_ess_lock_in: 1,
      cooperative_or_commons_equilibrium: 0,
      contested_mixed_regime: 7
    })

    // D2: all 3 Ring 3D status headers stay synced to Post-Wave 1–4 & R1–R2 (0.9.0-phase9)
    expect(catalogText).toContain('Post-Wave 1–4 & R1–R2, `0.9.0-phase9`')
    expect(catalogText).not.toContain('Post-Wave 1–3')
    expect(readmeText).toContain('Post-Wave 1–4 & R1–R2, `0.9.0-phase9`')
    expect(readmeText).not.toContain('Post-Wave 1–4 & R1,')
    expect(forecastsText).toContain('Post-Convergence Waves `1–4` & R1–R2 Fixes, `0.9.0-phase9`')
    expect(forecastsText).toContain('**Red-Team R1–R2** fixes are complete')
    expect(forecastsText).not.toContain('& R1 Fix')
  })
})
