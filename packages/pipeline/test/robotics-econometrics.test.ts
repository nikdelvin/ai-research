import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  buildPhysicalRoboticsStudies,
  reconstructOpenAlexAbstract,
  roboticsEconometricsAdapter,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P5.06 robotics-econometrics adapter & pure helpers', () => {
  test('reconstructOpenAlexAbstract restores word order from inverted index and handles empty inputs', () => {
    expect(reconstructOpenAlexAbstract(null)).toBe('')
    expect(reconstructOpenAlexAbstract(undefined)).toBe('')
    expect(
      reconstructOpenAlexAbstract({
        One: [0],
        more: [1],
        robot: [2],
        reduces: [3],
        wages: [4],
        by: [5],
        '0.42%.': [6]
      })
    ).toBe('One more robot reduces wages by 0.42%.')
  })

  test('buildPhysicalRoboticsStudies emits 24 balanced rows with strict observational null discipline', () => {
    const studies = buildPhysicalRoboticsStudies({})
    expect(studies.length).toBe(24)

    const byRegime = new Map<string, number>()
    for (const s of studies) {
      expect(s.domain_pillar).toBe('physical_robotics')
      expect(s.novelty_tier).toBe('not_applicable')
      expect(s.physical_or_clinical_verified).toBe('not_applicable')
      if (s.control_baseline === 'observational_no_control') {
        expect(s.measured_effect_pct).toBeNull()
        expect(s.ci_low).toBeNull()
        expect(s.ci_high).toBeNull()
      }
      const r = s.institutional_regime ?? 'null'
      byRegime.set(r, (byRegime.get(r) ?? 0) + 1)
    }
    expect(byRegime.get('us_wage_arbitrage')).toBe(4)
    expect(byRegime.get('eu_union_retraining_and_firm')).toBe(8)
    expect(byRegime.get('cross_country_multi_regime')).toBe(2)
    expect(byRegime.get('jp_kr_aging_shortage_pull')).toBe(5)
    expect(byRegime.get('cn_wage_demographic_transition')).toBe(2)
    expect(byRegime.get('enterprise_warehouse_fulfillment')).toBe(3)
  })

  test('offline replay produces 0 data diffs, 0 conflicts, and 0 schema errors post-merge', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const tmpStaging = mkdtempSync(join(tmpdir(), 'ai-research-p506-replay-'))
    try {
      const res = await runAdapter(roboticsEconometricsAdapter, {
        rootDir: REPO_ROOT,
        mode: 'offline',
        dryRun: true,
        stagingBaseDir: tmpStaging,
        cacheDir: join(REPO_ROOT, '.cache', 'raw')
      })
      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return

      const srcDiff = res.staged.tableDiffs.find((d) => d.table === 'sources')
      const rctDiff = res.staged.tableDiffs.find((d) => d.table === 'real_world_rcts')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(25)

      expect(rctDiff?.added.length ?? 0).toBe(0)
      expect(rctDiff?.updated.length ?? 0).toBe(0)
      expect(rctDiff?.conflicts.length ?? 0).toBe(0)
      expect(rctDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(rctDiff?.unchangedCount).toBe(24)
    } finally {
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  })
})
