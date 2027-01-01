import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { analyzeMethodology, formatMethodologyReport, METHODOLOGY_SCOPE_NOTICE } from '../src/methodology-audit.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist/ai-research.sqlite')
const OPS_PATH = join(REPO_ROOT, 'data/methodology/ops-snapshots.json')

describe('Ring M (Paper XIII) analyze:methodology CLI suite', () => {
  test('enforces pooledCrossUnitEfficiencyScore === null, monotonic bounds, exact live parity & zero-PII', () => {
    const r = analyzeMethodology(DB_PATH, { freezeTag: 'phase12_initial', opsSnapshotsPath: OPS_PATH })
    const summary = JSON.parse(readFileSync(join(REPO_ROOT, 'dist/views/summary.json'), 'utf-8')) as {
      total_rows: number
      counts: Record<string, number>
    }

    expect(r.freezeTag).toBe('phase12_initial')
    expect(r.pooledCrossUnitEfficiencyScore).toBeNull()
    expect(r.zeroPiiCheck.passed).toBe(true)
    expect(r.zeroPiiCheck.violations).toEqual([])
    expect(r.scopeNotice).toBe(METHODOLOGY_SCOPE_NOTICE)

    // Monotonic turn-bounded sensitivity & hybrid quota reconciliation
    expect(r.totals.netActiveHours60s).toBeLessThanOrEqual(r.totals.netActiveHours180s)
    expect(r.totals.netActiveHours180s).toBeLessThanOrEqual(r.totals.netActiveHours300s)
    expect(r.totals.netActiveHours180s).toBeLessThanOrEqual(r.totals.grossActiveHours180s)
    expect(r.totals.standardized2MinIdleMinHours).toBeLessThanOrEqual(r.totals.standardized2MinIdleHours)
    expect(r.totals.standardized2MinIdleHours).toBeLessThanOrEqual(r.totals.standardized2MinIdleMaxHours)
    expect(
      Math.abs(r.totals.weeklyQuotaPctObserved + r.totals.weeklyQuotaPctEstimated - r.totals.weeklyQuotaPctTotal)
    ).toBeLessThanOrEqual(0.05)
    expect(r.totals.weeklyQuotaPctLow).toBeLessThanOrEqual(r.totals.weeklyQuotaPctTotal)
    expect(r.totals.weeklyQuotaPctTotal).toBeLessThanOrEqual(r.totals.weeklyQuotaPctHigh)

    // QA & zero-gap convergence lock
    expect(r.qaSummary.totalAuditRows).toBe(67)
    expect(Object.keys(r.qaSummary.byKind).length).toBe(5)
    expect(r.qaSummary.redteamRounds).toBe(46)
    expect(r.qaSummary.redteamChecksRun).toBe(762)
    expect(r.qaSummary.defectsFound).toBe(174)
    expect(r.qaSummary.defectsFixed).toBe(174)
    expect(r.qaSummary.convergenceInventories).toBe(10)
    expect(r.qaSummary.convergenceCellsAudited).toBe(55578)
    expect(r.qaSummary.convergenceUnfilledGaps).toBe(0)

    // Decisions coverage
    expect(r.decisionsSummary.total).toBe(16)
    expect(Object.keys(r.decisionsSummary.byCategory).length).toBe(7)
    expect(Object.keys(r.decisionsSummary.byInitiator).length).toBe(4)

    // Live 7-pillar ops snapshot parity vs canonical summary.json & prisma_logs
    expect(r.opsSnapshot).not.toBeNull()
    expect(r.opsSnapshot?.pillar_2_web_sources.total_sources).toBe(summary.counts.sources ?? -1)
    expect(r.opsSnapshot?.pillar_2_web_sources.sha_verified_count).toBe(4107)
    expect(r.opsSnapshot?.pillar_2_web_sources.sha_null_count).toBe(70)
    expect(r.opsSnapshot?.pillar_3_prisma_yield.prisma_sweeps).toBe(r.prismaFunnel.sweeps)
    expect(r.opsSnapshot?.pillar_3_prisma_yield.registered_tables).toBe(67)
    expect(r.opsSnapshot?.pillar_3_prisma_yield.populated_tables).toBe(67)
    expect(r.opsSnapshot?.pillar_5_qa_convergence.unfilled_gaps).toBe(0)
    expect(r.opsSnapshot?.pillar_1_crawl_cache.provider_count).toBeGreaterThanOrEqual(170)
    expect(r.opsSnapshot?.pillar_6_runner_velocity.local_git_commits).toBeGreaterThanOrEqual(340)

    const formatted = formatMethodologyReport(r)
    expect(formatted).toContain('pooledCrossUnitEfficiencyScore: null')
    expect(formatted).toContain('zeroPII: PASS')
    expect(formatted).toContain('46 RT rounds (762 checks, 174/174 fixed)')
  })
})
