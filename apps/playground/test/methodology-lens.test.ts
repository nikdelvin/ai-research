import { describe, expect, test } from 'bun:test'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeMethodology } from '../../../packages/cli/src/methodology-audit.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildMethodologyData } from '../src/data/builders/methodology.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  computeActiveHoursForCap,
  computeDefectDecayByPhase,
  computeHybridQuotaSummary,
  computeTickDistributions,
  unpackSessions
} from '../src/features/methodology/methodology-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

const OPS_PATH = join(REPO_ROOT, 'data/methodology/ops-snapshots.json')

describe('apps/playground P12.16 Lens 15 (Methodology & 7-Pillar Telemetry)', () => {
  test('LENSES[14] is live bringing 15/15 lenses live with v_methodology_quality_audits wired', () => {
    const lens = LENSES[14]
    expect(lens?.slug).toBe('15-methodology')
    expect(lens?.status).toBe('live')
    expect(lens?.primaryViews[0]).toBe('v_methodology_sessions')
    expect(lens?.primaryViews).toContain('v_methodology_quality_audits')
    expect(LENSES.filter((l) => l.status === 'live').length).toBe(15)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/pages/lens/15-methodology.astro'))).toBe(true)
    expect(existsSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'))).toBe(true)
  })

  test('buildMethodologyData is clean-room byte-identical without .cache/, .git, or brain logs and fits <= 256 KB', () => {
    const livePayload = buildMethodologyData({ dbPath: DIST_DB_PATH, opsSnapshotsPath: OPS_PATH })
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-lens15-cleanroom-'))
    try {
      mkdirSync(join(tmp, 'dist'), { recursive: true })
      mkdirSync(join(tmp, 'data/methodology'), { recursive: true })
      const crDb = join(tmp, 'dist/ai-research.sqlite')
      const crOps = join(tmp, 'data/methodology/ops-snapshots.json')
      copyFileSync(DIST_DB_PATH, crDb)
      copyFileSync(OPS_PATH, crOps)

      // No .cache/, no .git, no local brain logs inside tmp
      expect(existsSync(join(tmp, '.cache'))).toBe(false)
      expect(existsSync(join(tmp, '.git'))).toBe(false)

      const cleanRoomPayload = buildMethodologyData({ dbPath: crDb, opsSnapshotsPath: crOps })
      expect(JSON.stringify(cleanRoomPayload)).toBe(JSON.stringify(livePayload))

      const entry = writeGeneratedSlice(join(tmp, 'out'), 'methodology.json', cleanRoomPayload)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      if (existsSync(join(GENERATED_DATA_DIR, 'methodology.json'))) {
        const diskStr = readFileSync(join(GENERATED_DATA_DIR, 'methodology.json'), 'utf-8')
        expect(Buffer.byteLength(diskStr, 'utf-8')).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
        expect(findForbiddenPatternHits(diskStr)).toEqual([])
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('client methodology-engine matches CLI analyzeMethodology within <= 1e-6 with zero-PII and anti-pooling', () => {
    const cli = analyzeMethodology(DIST_DB_PATH, { freezeTag: 'phase12_initial', opsSnapshotsPath: OPS_PATH })
    const payload = buildMethodologyData({ dbPath: DIST_DB_PATH, opsSnapshotsPath: OPS_PATH })
    const sessions = unpackSessions(payload)

    expect(payload.meta.pooledCrossUnitEfficiencyScore).toBeNull()
    expect(cli.pooledCrossUnitEfficiencyScore).toBeNull()

    const h60 = computeActiveHoursForCap(sessions, '60')
    const h180 = computeActiveHoursForCap(sessions, '180')
    const h300 = computeActiveHoursForCap(sessions, '300')
    expect(Math.abs(h60.netHours - cli.totals.netActiveHours60s)).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(h180.netHours - cli.totals.netActiveHours180s)).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(h300.netHours - cli.totals.netActiveHours300s)).toBeLessThanOrEqual(1e-6)
    expect(h60.netHours).toBeLessThanOrEqual(h180.netHours)
    expect(h180.netHours).toBeLessThanOrEqual(h300.netHours)

    const ticks = computeTickDistributions(sessions, '180')
    for (let i = 0; i < cli.tickDistributions.length; i += 1) {
      const c = cli.tickDistributions[i]
      const u = ticks[i]
      expect(u?.role).toBe(c?.role)
      expect(u?.count).toBe(c?.count)
      expect(Math.abs((u?.meanMin ?? 0) - (c?.meanMin ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    const q = computeHybridQuotaSummary(sessions)
    expect(q.observedCount).toBe(cli.totals.sessionsWithObservedQuota)
    expect(Math.abs(q.observedPct - cli.totals.weeklyQuotaPctObserved)).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(q.estimatedPct - cli.totals.weeklyQuotaPctEstimated)).toBeLessThanOrEqual(1e-6)

    const decay = computeDefectDecayByPhase(payload.qualityAudits)
    expect(decay.length).toBe(cli.qaSummary.defectDecayByPhase.length)
    expect(decay.reduce((acc, d) => acc + d.defectsFound, 0)).toBe(cli.qaSummary.defectsFound)
    expect(decay.reduce((acc, d) => acc + d.defectsFixed, 0)).toBe(cli.qaSummary.defectsFixed)
    expect(decay.reduce((acc, d) => acc + d.checksRun, 0)).toBe(cli.qaSummary.redteamChecksRun)

    const serialized = JSON.stringify(payload)
    expect(findForbiddenPatternHits(serialized)).toEqual([])
    expect(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(serialized)).toBe(false)
    expect(
      /<USER_REQUEST>|USER_EXPLICIT|ANTIGRAVITY_CSRF_TOKEN|FIREBASE_TOKEN|(?:API_KEY|SECRET_KEY)\s*=/i.test(serialized)
    ).toBe(false)
  })
})
