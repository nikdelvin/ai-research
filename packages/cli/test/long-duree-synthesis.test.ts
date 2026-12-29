import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { analyzeLongDuree, formatLongDureeReport } from '../src/long-duree-synthesis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = resolve(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('P7.06 Ring 3A Long-Durée Capstone Synthesis (analyzeLongDuree)', () => {
  test('returns 26 unique entities, anti-pooling null, 7 long waves, 6 hypotheses, and live cross-ring couplings', () => {
    expect(existsSync(DB_PATH)).toBe(true)
    const report = analyzeLongDuree(DB_PATH)

    expect(report.stepId).toBe('P7.06')
    expect(report.pooledLongDureeStressScore).toBeNull()
    expect(report.panelRowCount).toBe(26)
    expect(report.distinctEntityCount).toBe(26)
    expect(new Set(report.panel.map((r) => r.country_iso2)).size).toBe(26)
    expect(report.panel.some((r) => r.country_iso2 === 'MEAN' || r.country_iso2 === 'AVG')).toBe(false)

    expect(report.longWaves.length).toBe(7)
    expect(report.longWaves[0]?.id).toBe('wave-0-printing-press')
    expect(report.longWaves[6]?.id).toBe('wave-6-ai-biotech-energy')

    expect(report.hypotheses.length).toBe(6)
    expect(report.hypotheses.map((h) => h.id)).toEqual(['H1', 'H2', 'H3', 'H4', 'H5', 'H6'])
    for (const h of report.hypotheses) {
      expect(h.empiricalEvidence.trim().length).toBeGreaterThan(20)
      expect(h.counterEvidence.trim().length).toBeGreaterThan(20)
      expect(h.falsificationCondition.trim().length).toBeGreaterThan(20)
    }

    // Apprenticeship Cliff flow vs. stock separation
    expect(report.apprenticeshipCliff.flow.indeedSwPeak2022_02).toBeCloseTo(229.202, 3)
    expect(report.apprenticeshipCliff.flow.indeedSwLatest2026_12).toBeCloseTo(81.972, 3)
    expect(report.apprenticeshipCliff.flow.indeedSwPeakToLatestPct).toBeLessThan(-60)
    expect(report.apprenticeshipCliff.stockAndWages.blsCps11bAge20_24SwDev2020Pct).toBeCloseTo(5.79, 2)
    expect(report.apprenticeshipCliff.stockAndWages.blsCps11bAge20_24SwDev2025Pct).toBeCloseTo(6.21, 2)
    expect(report.apprenticeshipCliff.stockAndWages.realProfBizWage2022_10Usd).toBeCloseTo(39.34, 2)
    expect(report.apprenticeshipCliff.stockAndWages.realProfBizWage2026_11Usd).toBeCloseTo(40.96, 2)
    expect(report.apprenticeshipCliff.p804HandoffNote).toContain('P8.04')

    // Registry coupling: pre-registered 2030 & 2040 Regime A-E simplexes sum to 1.00
    expect(report.registryCoupling.blockerCount).toBe(13)
    expect(report.registryCoupling.regimeCount).toBe(5)
    expect(report.registryCoupling.regimeSimplex2030.length).toBe(5)
    expect(report.registryCoupling.regimeSimplex2040.length).toBe(5)
    expect(report.registryCoupling.regimeSimplex2030Sum).toBeCloseTo(1.0, 4)
    expect(report.registryCoupling.regimeSimplex2040Sum).toBeCloseTo(1.0, 4)

    // Prerequisite analyzer couplings
    expect(report.prerequisiteCouplings.spofNodeCount).toBe(19)
    expect(report.prerequisiteCouplings.confirmedAutonomousNc3Incidents).toBe(0)
    expect(report.prerequisiteCouplings.chinaModelsIn165Plus).toBe(0)
    expect(report.metascienceSummary.ecologicalScientificDiscoveryCount).toBe(13)
    expect(report.metascienceSummary.ecologicalTier4AutonomousCount).toBe(0)
    expect(report.metascienceSummary.usFdaNme2026).toBe(61)

    const formatted = formatLongDureeReport(report)
    expect(formatted).toContain('pooledLongDureeStressScore = null')
    expect(formatted).toContain('26 rows, 26 distinct entities')
    expect(formatted).toContain('2030 sum=1')
    expect(formatted).toContain('2040 sum=1')
  })
})
