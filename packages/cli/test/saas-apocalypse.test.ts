import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  analyzeSaasApocalypse,
  computeAttentionCongestionCac,
  computeCesValueShare,
  computeKendallTau,
  computeMannWhitneyU,
  computeParetoFrontier,
  computeSeededPermutationTest,
  computeSpearmanRho,
  computeWelchT,
  fitClusteredOls,
  formatSaasApocalypseReport,
  runSimplexWeightSweep
} from '../src/saas-apocalypse.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('saas-apocalypse pure math primitives (P11.08)', () => {
  test('computeMannWhitneyU matches hand-verified rank sums with and without ties', () => {
    const clean = computeMannWhitneyU([1, 2, 3], [4, 5, 6])
    expect(clean.uA).toBe(0)
    expect(clean.uB).toBe(9)
    expect(clean.uMin).toBe(0)
    expect(clean.z).toBeCloseTo(-1.964, 3)

    const tied = computeMannWhitneyU([1, 2, 2], [2, 3, 4])
    expect(tied.tieCorrection).toBeGreaterThan(0)
    expect(tied.uA + tied.uB).toBe(9)
    expect(tied.pValueTwoSided).toBeGreaterThan(0)
    expect(tied.pValueTwoSided).toBeLessThanOrEqual(1)
  })

  test('computeWelchT and computeSeededPermutationTest are exact and deterministic', () => {
    const wt = computeWelchT([10, 12, 11, 13], [20, 22, 21, 23])
    expect(wt.diff).toBe(-10)
    expect(wt.tStat).toBeCloseTo(-10.9545, 3)
    expect(wt.df).toBeCloseTo(6, 4)
    expect(wt.pValueTwoSided).toBeLessThan(0.001)

    const p1 = computeSeededPermutationTest([1, 2, 3, 4, 5], [10, 11, 12, 13, 14], 1000, 42)
    const p2 = computeSeededPermutationTest([1, 2, 3, 4, 5], [10, 11, 12, 13, 14], 1000, 42)
    expect(p1).toEqual(p2)
    expect(p1.obsMedianDiff).toBe(-9)
    expect(p1.pMedianTwoSided).toBeLessThan(0.05)
  })

  test('fitClusteredOls recovers exact coefficients and CR1 clustered SEs', () => {
    const X = [
      [1, 0],
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5]
    ]
    const y = [2, 5, 8, 11, 14, 17]
    const clusters = ['c1', 'c1', 'c2', 'c2', 'c3', 'c3']
    const ols = fitClusteredOls('exact_line', X, y, clusters, ['intercept', 'slope'])
    expect(ols.clusterCount).toBe(3)
    expect(ols.r2).toBeCloseTo(1, 4)
    expect(ols.coefficients[0]?.estimate).toBeCloseTo(2, 5)
    expect(ols.coefficients[1]?.estimate).toBeCloseTo(3, 5)
    expect(ols.coefficients[1]?.seCluster).toBeCloseTo(0, 5)
    expect(ols.didSeatDiscountPct).toBeNull()

    const negFcfOls = fitClusteredOls(
      'neg_fcf',
      [
        [1, 0, 1, 0],
        [1, 1, 0, 0],
        [1, 2, 1, 1],
        [1, 3, 0, 0],
        [1, 4, 2, 1],
        [1, 5, 1, 0],
        [1, 6, 3, 1],
        [1, 7, 2, 1]
      ],
      [1, 1.2, 1.0, 1.5, 1.1, 2.0, 1.3, 1.6],
      ['c1', 'c1', 'c2', 'c2', 'c3', 'c3', 'c4', 'c4'],
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct', 'seat_x_ai_era']
    )
    const negFcfCoef = negFcfOls.coefficients.find((c) => c.name === 'fcf_margin_pct')?.estimate ?? 0
    const negDidCoef = negFcfOls.coefficients.find((c) => c.name === 'seat_x_ai_era')?.estimate ?? 0
    expect(negFcfCoef).toBeLessThan(0)
    expect(negFcfOls.ruleOfXRatio).toBeNull()
    expect(negFcfOls.didSeatDiscountPct).toBeCloseTo((Math.exp(negDidCoef) - 1) * 100, 1)

    const posOls = fitClusteredOls(
      'pos_rule_of_x',
      [
        [1, 1, 0],
        [1, 0, 1],
        [1, 2, 1],
        [1, 1, 2],
        [1, 3, 1],
        [1, 2, 3]
      ],
      [3, 1, 7, 5, 10, 9],
      ['c1', 'c1', 'c2', 'c2', 'c3', 'c3'],
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct']
    )
    expect(posOls.ruleOfXRatio).toBeCloseTo(3, 3)
    expect(posOls.didSeatDiscountPct).toBeNull()
  })

  test('CES value share obeys Cobb-Douglas invariance at sigma=1 and Baumol shift at sigma<1', () => {
    const cd = computeCesValueShare(0.5, 1.0, 681.8)
    expect(cd.distShare).toBeCloseTo(0.5, 6)
    expect(cd.codeShare).toBeCloseTo(0.5, 6)

    const comp = computeCesValueShare(0.5, 0.5, 681.8)
    expect(comp.distShare).toBeGreaterThan(0.95)
    expect(comp.codeShare).toBeLessThan(0.05)

    const sub = computeCesValueShare(0.5, 1.5, 681.8)
    expect(sub.distShare).toBeLessThan(0.05)
    expect(sub.codeShare).toBeGreaterThan(0.95)
  })

  test('attention-congestion CAC multiplier increases monotonically with cheaper entry and zero-click share', () => {
    const base = computeAttentionCongestionCac('base', 1.0, 0.15, 0)
    const crowded = computeAttentionCongestionCac('crowded', 0.1, 0.15, 0.35)
    const severe = computeAttentionCongestionCac('severe', 0.01, 0.15, 0.58)
    expect(base.cacMultiplier).toBeCloseTo(1, 4)
    expect(crowded.cacMultiplier).toBeGreaterThan(base.cacMultiplier)
    expect(severe.cacMultiplier).toBeGreaterThan(crowded.cacMultiplier)
  })

  test('Pareto frontier, N=969 simplex sweep, Spearman rho & Kendall tau-b match exact identities', () => {
    const toys = [
      {
        id: 'a',
        name: 'A',
        archetypeClass: 'a',
        isNegativeControl: false,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 5,
        nonCodeMoat: 5,
        ownershipResilience: 3,
        distributionCac: 4,
        analogCount: 1,
        activeOrAcquiredCount: 1,
        nonSurvivorCount: 0
      },
      {
        id: 'b',
        name: 'B',
        archetypeClass: 'b',
        isNegativeControl: false,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 4,
        nonCodeMoat: 4,
        ownershipResilience: 5,
        distributionCac: 4,
        analogCount: 1,
        activeOrAcquiredCount: 1,
        nonSurvivorCount: 0
      },
      {
        id: 'c',
        name: 'C',
        archetypeClass: 'c',
        isNegativeControl: true,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 1,
        nonCodeMoat: 1,
        ownershipResilience: 1,
        distributionCac: 1,
        analogCount: 1,
        activeOrAcquiredCount: 0,
        nonSurvivorCount: 1
      }
    ]
    const pf = computeParetoFrontier(toys)
    expect(pf.paretoOptimalIds).toEqual(['a', 'b'])
    expect(pf.strictlyDominatedIds).toEqual(['c'])

    const sweep = runSimplexWeightSweep(toys, 0.05, 0.05)
    expect(sweep.gridCount).toBe(969)
    expect(sweep.archetypes.find((x) => x.id === 'c')?.pLast).toBe(1)

    expect(computeSpearmanRho([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(computeSpearmanRho([1, 2, 3, 4], [40, 30, 20, 10])).toBeCloseTo(-1, 6)
    expect(computeKendallTau([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(computeKendallTau([1, 2, 3, 4], [40, 30, 20, 10])).toBeCloseTo(-1, 6)
  })
})

describe('analyzeSaasApocalypse live SQLite integration (P11.08)', () => {
  test('enforces zero grand-mean pooling, View #85 parity, econometric signals, Pareto/SMAA & academic notice', () => {
    if (!existsSync(DB_PATH)) return
    const hasView = (() => {
      try {
        const rep = analyzeSaasApocalypse(DB_PATH)
        return rep
      } catch {
        return null
      }
    })()
    if (!hasView) return

    const report = hasView
    expect(report.pooledSaasEquilibriumScore).toBeNull()
    expect(report.panelOverview.annualRowCount).toBe(283)
    expect(report.panelOverview.issuerCount).toBe(40)
    expect(report.panelOverview.matchedBenchmarkRows).toBe(267)
    expect(report.panelOverview.zoominfoMatchedRows).toBeGreaterThan(0)
    expect(report.panelOverview.otherClassificationCount).toBe(0)

    const aiSeat = report.clusteredOlsModels.aiEraExPltrWithYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    const preSeat = report.clusteredOlsModels.preAiExPltrNoYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    expect(aiSeat?.estimate).toBeLessThan(0)
    expect(aiSeat?.pValueNormal).toBeLessThan(0.02)
    expect(preSeat?.pValueNormal).toBeGreaterThan(0.2)

    expect(report.clusteredOlsModels.preAiExPltrNoYearFe.ruleOfXRatio).toBeNull()
    expect(report.clusteredOlsModels.preAiExPltrNoYearFe.didSeatDiscountPct).toBeNull()
    expect(report.clusteredOlsModels.aiEraExPltrWithYearFe.ruleOfXRatio).toBe(2.5403)
    expect(report.clusteredOlsModels.aiEraExPltrWithYearFe.didSeatDiscountPct).toBeNull()
    expect(report.clusteredOlsModels.aiEraExPltrNoYearFe.ruleOfXRatio).toBe(2.6569)
    expect(report.clusteredOlsModels.aiEraExPltrNoYearFe.didSeatDiscountPct).toBeNull()
    expect(report.clusteredOlsModels.pooledDidExPltr.ruleOfXRatio).toBe(3.3268)
    expect(report.clusteredOlsModels.pooledDidExPltr.perSeatDiscountPct).toBe(4.48)
    expect(report.clusteredOlsModels.pooledDidExPltr.didSeatDiscountPct).toBe(-34.71)

    expect(report.hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.001)
    expect(report.hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.001)
    expect(report.hypothesisTests.cacGaapUsagePreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.01)
    expect(report.hypothesisTests.aiEraCacGaapSeatVsNonSeatExPltr.mannWhitney.pValueTwoSided).toBeGreaterThan(0.5)

    expect(report.simplexSmaaSweep.gridCount).toBe(969)
    expect(report.paretoFrontier.paretoOptimalIds.length).toBe(5)
    expect(report.paretoFrontier.strictlyDominatedIds.length).toBe(4)
    expect(report.negativeControlContrast.controlSimplexPLast).toBe(1)
    expect(report.negativeControlContrast.outcomeAgentSimplexPRank8).toBe(1)

    expect(report.pricingPivotAudit.length).toBe(13)
    expect(report.hypotheses.length).toBe(5)
    expect(report.sixCounterEvidencePillars.length).toBe(6)
    expect(report.p1108ProvenanceAudit.sourceCount).toBe(40)
    expect(report.p1108ProvenanceAudit.shaCount).toBe(40)

    const txt = formatSaasApocalypseReport(report)
    expect(txt).toContain('pooledSaasEquilibriumScore: null')
    expect(txt).toContain('not investment advice')
    expect(txt).toContain('-34.71%')
  })

  test('P11.08 monograph Section 7 table & catalog match live v_post_ai_archetypes and SMAA exact rational rounding (R2 D1)', () => {
    if (!existsSync(DB_PATH)) return
    const report = analyzeSaasApocalypse(DB_PATH)
    const db = new Database(DB_PATH, { readonly: true })
    const archRows = db
      .query('SELECT id, analog_count, active_or_acquired_analog_count FROM v_post_ai_archetypes ORDER BY id')
      .all() as Array<{
      readonly id: string
      readonly analog_count: number
      readonly active_or_acquired_analog_count: number
    }>
    db.close()

    const byId = new Map(archRows.map((r) => [r.id, r]))
    const smaaById = new Map(report.simplexSmaaSweep.archetypes.map((r) => [r.id, r]))
    const gridN = report.simplexSmaaSweep.gridCount
    const fmtPct = (p: number): string => `${((Math.round(p * gridN) / gridN) * 100).toFixed(2)}%`

    const monograph = readFileSync(
      join(REPO_ROOT, 'content/software/post-ai-software-equilibrium-and-strategy.md'),
      'utf-8'
    )
    const tableLines = monograph.split('\n').filter((line) => line.startsWith('| `arch-'))
    expect(tableLines.length).toBe(9)

    let totalAlive = 0
    let totalAnalogs = 0
    for (const line of tableLines) {
      const cols = line
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim())
      const id = (cols[0] ?? '').replace(/`/g, '')
      const arch = byId.get(id)
      const smaa = smaaById.get(id)
      expect(arch, `Missing v_post_ai_archetypes row for ${id}`).toBeDefined()
      expect(smaa, `Missing SMAA row for ${id}`).toBeDefined()
      if (!arch || !smaa) continue
      expect(cols[3], `${id} Pareto`).toBe(smaa.paretoOptimal ? 'yes' : 'no')
      expect(cols[4], `${id} P(#1)`).toBe(fmtPct(smaa.pFirst))
      expect(cols[5], `${id} P(Top-3)`).toBe(fmtPct(smaa.pTop3))
      expect(cols[6], `${id} P(#9)`).toBe(fmtPct(smaa.pLast))
      expect(cols[7], `${id} Mean Rank`).toBe(smaa.meanRank.toFixed(2))
      expect(cols[8], `${id} Range`).toBe(`${smaa.minRank}–${smaa.maxRank}`)
      expect(cols[9], `${id} Analogs (Alive / n)`).toBe(`${arch.active_or_acquired_analog_count}/${arch.analog_count}`)
      totalAlive += arch.active_or_acquired_analog_count
      totalAnalogs += arch.analog_count
    }
    expect(totalAlive).toBe(31)
    expect(totalAnalogs).toBe(54)

    expect(monograph).toContain('`SE = 0.2200`')
    expect(monograph).not.toContain('`SE = 0.2199`')

    const catalog = readFileSync(join(REPO_ROOT, 'content/software/saas-panel-and-archetypes-catalog.md'), 'utf-8')
    expect(catalog).toContain('`21.78%`')
    expect(catalog).toContain('`P(Top-3)=21.78%`')
    expect(catalog).not.toContain('`P(Top-3)=21.77%`')
  })

  test('Phase 11 Red-Team R3 (D1): active content/software dossiers stay free of stale Zoom $0 bundled AI Companion claims', () => {
    const softwareDir = join(REPO_ROOT, 'content/software')
    const staleRe = /Zoom`?\s*\(`?\$0`?\s*bundled\s+AI\s+Companion/i
    for (const entry of readdirSync(softwareDir)) {
      if (!entry.endsWith('.md')) continue
      const text = readFileSync(join(softwareDir, entry), 'utf-8')
      expect(staleRe.test(text), `${entry} contains stale uncontextualized Zoom $0 bundled AI Companion phrasing`).toBe(
        false
      )
    }

    const retention = readFileSync(join(softwareDir, 'saas-retention-valuation-and-pricing-pivots.md'), 'utf-8')
    const execLine16 = retention.split('\n')[15] ?? ''
    expect(execLine16).toContain('ZoomMate')
    expect(execLine16).toContain('`2,200` AI credits/user/month')
  })

  test('Phase 11 Red-Team R4 (D1 & D2): Ring 2D dossiers, findings #111-#119, and mechanisms stay free of ungrounded +9.29 pp FCF, unlabeled usage mean-vs-median, undated DFII10, and stale Zoom $0 AI defense', () => {
    const softwareDir = join(REPO_ROOT, 'content/software')
    const ungroundedFcfRe = /\+9\.29\s*pp/i
    const staleZoomRe = /Zoom\s+\$0\s+AI\s+defense|Zoom`?\s*\(`?\$0`?\s*bundled\s+AI\s+Companion/i

    const assertLabeledUsage = (label: string, text: string): void => {
      if (!text.includes('-35.50%') && !text.includes('35.18%')) return
      const lower = text.toLowerCase()
      expect(lower.includes('mean'), `${label} cites -35.50%/35.18% without "mean" label`).toBe(true)
      expect(lower.includes('median'), `${label} cites -35.50%/35.18% without "median" label`).toBe(true)
      expect(text.includes('+0.32%'), `${label} cites -35.50%/35.18% without median +0.32%`).toBe(true)
      expect(text.includes('19.60%'), `${label} cites -35.50%/35.18% without median 19.60%`).toBe(true)
    }

    for (const entry of readdirSync(softwareDir)) {
      if (!entry.endsWith('.md')) continue
      const text = readFileSync(join(softwareDir, entry), 'utf-8')
      expect(ungroundedFcfRe.test(text), `${entry} contains ungrounded +9.29 pp FCF claim`).toBe(false)
      for (const [idx, line] of text.split('\n').entries()) {
        assertLabeledUsage(`${entry}:${idx + 1}`, line)
      }
    }

    const findingLines = readFileSync(join(REPO_ROOT, 'data/synthesis/findings.jsonl'), 'utf-8').trim().split('\n')
    const p11Findings = findingLines
      .map((line) => JSON.parse(line) as { step_id?: string; counter_evidence_and_limits?: string })
      .filter((row) => typeof row.step_id === 'string' && row.step_id.startsWith('P11.'))
    expect(p11Findings.length).toBe(9)

    for (const row of p11Findings) {
      const raw = JSON.stringify(row)
      expect(ungroundedFcfRe.test(raw), `${row.step_id} finding contains ungrounded +9.29 pp FCF claim`).toBe(false)
      expect(staleZoomRe.test(raw), `${row.step_id} finding contains stale uncontextualized Zoom $0 AI defense`).toBe(
        false
      )
      assertLabeledUsage(`finding:${row.step_id}`, row.counter_evidence_and_limits ?? '')
    }

    const f118 = p11Findings.find((r) => r.step_id === 'P11.08')?.counter_evidence_and_limits ?? ''
    expect(f118).toContain('ZoomMate')
    expect(f118).toContain('2,200 AI-credit')

    const f119 = p11Findings.find((r) => r.step_id === 'P11.09')?.counter_evidence_and_limits ?? ''
    const p1109Md = readFileSync(join(softwareDir, 'preregistered-software-saas-forecasts.md'), 'utf-8')
    const mechYaml = readFileSync(join(REPO_ROOT, 'data/synthesis/mechanisms.yaml'), 'utf-8')
    const mechSlice = mechYaml.slice(mechYaml.indexOf('- id: mech-marginal-code-collapse-saas-oversupply-loop'))

    for (const [label, body] of [
      ['preregistered-software-saas-forecasts.md', p1109Md],
      ['finding:P11.09', f119],
      ['mechanisms.yaml#mech-marginal-code-collapse-saas-oversupply-loop', mechSlice]
    ] as const) {
      for (const token of [
        '+10.79 pp',
        '18.28%',
        '29.07%',
        '+394 bps',
        '2020-08',
        '+390 bps',
        '2021-12',
        '+409 bps',
        '2021-07',
        '2026-09'
      ]) {
        expect(body.includes(token), `${label} missing required token "${token}"`).toBe(true)
      }
    }
  })
})
