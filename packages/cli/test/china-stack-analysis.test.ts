import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { analyzeChinaStack, formatChinaStackReport } from '../src/china-stack-analysis.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P7.04 China parallel silicon stack & open-weight margin squeeze analyzer', () => {
  test('pins complete 6-vendor chip quarters, quarantines :free pricing, returns null grand mean, and matches v_china_parallel_stack_audit', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-china-stack-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const report = analyzeChinaStack(built.dbPath)

      expect(report.pooledGrandMean).toBeNull()
      expect(report.latestCompleteChipQuarter).toBe('2026-Q2')
      expect(report.excludedIncompleteChipQuarters).toContain('2026-Q3')
      expect(report.excludedIncompleteChipQuarters).toContain('2026-Q4')
      expect(report.chipPanel.every((q) => q.vendorCount === 6)).toBe(true)
      expect(report.allWesternChinaSkusZeroFlowLatest).toBe(true)
      expect(report.domesticGrowthMultiple2024Q1ToLatest).toBeGreaterThan(25)
      expect(report.quarantinedFreeOrSentinelPricingRows).toBeGreaterThan(0)
      expect(report.cnModelsIn165Plus).toBe(0)
      expect(report.pricingBands.length).toBe(5)
      const band165 = report.pricingBands.find((b) => b.band === '165+')
      expect(band165?.westClosedToCnOpenAvgRatio).toBeNull()
      expect(band165?.westClosedPriced).toBeGreaterThanOrEqual(15)

      const db = new Database(built.dbPath, { readonly: true })
      try {
        const viewCount = (
          db.query('SELECT COUNT(*) AS cnt FROM v_china_parallel_stack_audit').get() as { cnt: number }
        ).cnt
        expect(viewCount).toBe(19)
      } finally {
        db.close()
      }

      expect(report.chokepointTotalCount).toBe(19)
      expect(report.chokepointNullStatusCount).toBe(0)
      expect(report.hypotheses.map((h) => h.id)).toEqual(['H1', 'H2', 'H3'])
      expect(report.sovereignCapital.cn2026RecordId).toBe('def-cn-2026')
      expect(report.sovereignCapital.cn2026AnnualUsdB).toBeCloseTo(3.1665, 3)

      const text = formatChinaStackReport(report)
      expect(text).toContain('pooledGrandMean: null')
      expect(text).toContain('2026-Q2')
      expect(text).toContain('def-cn-2026')
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
