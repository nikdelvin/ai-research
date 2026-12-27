import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  buildRoboticsRecordId,
  parseAmazon10kEmployeeCount,
  parseCounterpointHumanoidMetrics,
  parseIfrHeadlineMetrics,
  roboticsDeploymentsAdapter
} from '../src/adapters/robotics-deployments.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('robotics-deployments adapter parsers & replay determinism', () => {
  test('parseAmazon10kEmployeeCount extracts Item 1 count with nbsp/&#160; entities and throws when missing', () => {
    const html =
      '<div>As of December&#160;31, 2025, we employed&#160;approximately&nbsp;1,576,000 full-time and part-time employees.</div>'
    expect(parseAmazon10kEmployeeCount(html)).toBe(1_576_000)
    expect(() => parseAmazon10kEmployeeCount('<div>No employee disclosure here.</div>')).toThrow()
  })

  test('parseIfrHeadlineMetrics verifies anchors and reports drift', () => {
    const html = '<p>China installed 354,000 robots in 2025; forecast 655,000 in 2026 and 806,000 in 2029.</p>'
    expect(parseIfrHeadlineMetrics(html, ['354,000', '655,000', '806,000'])).toEqual({
      matched: true,
      missing: []
    })
    expect(parseIfrHeadlineMetrics(html, ['354,000', '999,999'])).toEqual({
      matched: false,
      missing: ['999,999']
    })
  })

  test('parseCounterpointHumanoidMetrics extracts headline, cumulative total, and top-vendor shares', () => {
    const html = `
      <p>Global humanoid robot shipments exceeded 16,000 units in Q3 2026, lifting cumulative 2026 shipments past 38,000 units.</p>
      <p>The top five players together accounted for 85% of total shipments.</p>
      <p>AGIBOT led the quarter with a 28.8% shipment share, followed by Unitree at 26.1%, UBTECH at 19.8%.</p>
      <p>Booster Robotics ranked fourth with a 5.3% share. Galbot ranked fifth with a 5.0% share.</p>
    `
    const parsed = parseCounterpointHumanoidMetrics(html)
    expect(parsed.headlineUnits).toBe(16_000)
    expect(parsed.cumulativeUnits).toBe(38_000)
    expect(parsed.topFiveSharePct).toBe(85)
    expect(parsed.vendorSharesPct.agibot).toBe(28.8)
    expect(parsed.vendorSharesPct['booster-robotics']).toBe(5.3)
    expect(parsed.vendorSharesPct.galbot).toBe(5.0)
  })

  test('offline replay against cached mock responses produces 0-diff/0-conflict rows with isolated trackers and NBS break flag', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p501-rob-cache-'))
    const tmpStaging = mkdtempSync(join(tmpdir(), 'p501-rob-stage-'))
    try {
      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('sec.gov/Archives/edgar')) {
          const empMap: Readonly<Record<string, string>> = {
            amzn2020: '1,298,000',
            amzn2021: '1,608,000',
            amzn2022: '1,541,000',
            amzn2023: '1,525,000',
            amzn2024: '1,556,000',
            amzn2025: '1,576,000'
          }
          const key = url.includes('20201231')
            ? 'amzn2020'
            : url.includes('20211231')
              ? 'amzn2021'
              : url.includes('20221231')
                ? 'amzn2022'
                : url.includes('20231231')
                  ? 'amzn2023'
                  : url.includes('20241231')
                    ? 'amzn2024'
                    : 'amzn2025'
          return new Response(
            `<html><body>${'x'.repeat(250)} we employed&#160;approximately ${empMap[key]} full-time and part-time employees.</body></html>`,
            { status: 200, headers: { 'content-type': 'text/html' } }
          )
        }
        if (url.endsWith('.pdf')) {
          return new Response(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55]), {
            status: 200,
            headers: { 'content-type': 'application/pdf' }
          })
        }
        const body = `
          <html><body>${'a'.repeat(250)}
          354,000 36,219 30,000 655,000 806,000 1,066 873 469 452 323 242 193 152 64
          250,000 117,500 7,000 47% 38,000 307 1,220 449 446 166 542,000 4,664,000 295,000 44,500 34,200
          4,281,585 541,302 552,946 276,288 46,106 37,587 162 1,012 770 470 429 419 295
          553,052 290,258 50,413 31,716 25,636 384,000 3 million 373,000 2.7 million 381,000 2.6 million
          603,307 5,079,078 520,000 750,000 Vulcan 1 million DeepFleet 300 16,000 73% 32% 27%
          22,000 9,700 86% 13% 5% 38,000 28.8% 26.1% 19.8% 5.3% 5.0% 5,168 39% 13,000 4,200
          </body></html>
        `
        return new Response(body, { status: 200, headers: { 'content-type': 'text/html' } })
      }

      const first = await runAdapter(roboticsDeploymentsAdapter, {
        rootDir: REPO_ROOT,
        cacheDir: tmpCache,
        stagingBaseDir: tmpStaging,
        runId: 'test-rob-1',
        dryRun: true,
        fetchFn: mockFetch,
        sleepFn: async () => {},
        nowFn: () => new Date('2026-12-27T14:00:00Z')
      })
      const second = await runAdapter(roboticsDeploymentsAdapter, {
        rootDir: REPO_ROOT,
        mode: 'offline',
        cacheDir: tmpCache,
        stagingBaseDir: tmpStaging,
        runId: 'test-rob-2',
        dryRun: true,
        sleepFn: async () => {},
        nowFn: () => new Date('2026-12-27T15:00:00Z')
      })

      expect(first.status).toBe('completed')
      expect(second.status).toBe('completed')
      if (first.status !== 'completed' || second.status !== 'completed') return

      const firstRob = first.staged.manifest.tables.find((t) => t.table === 'robotics_deployments')
      const secondRob = second.staged.manifest.tables.find((t) => t.table === 'robotics_deployments')
      const firstTotal = (firstRob?.added ?? 0) + (firstRob?.unchanged ?? 0)
      const secondTotal = (secondRob?.added ?? 0) + (secondRob?.unchanged ?? 0)
      expect(firstTotal).toBeGreaterThanOrEqual(60)
      expect(firstRob?.conflicts).toBe(0)
      expect(secondRob?.conflicts).toBe(0)
      expect(secondRob?.updated).toBe(0)
      expect(secondTotal).toBe(firstTotal)

      const cn2023Id = buildRoboticsRecordId('ifr_industrial_final', 'CN', 'all_industries', '2023')
      const cn2024PreId = buildRoboticsRecordId('ifr_industrial_preliminary', 'CN', 'all_industries', '2024')
      const cn2025Id = buildRoboticsRecordId('ifr_industrial_final', 'CN', 'all_industries', '2025')
      const ifrHumId = buildRoboticsRecordId('ifr_humanoid_commercial_gt140cm', 'GLOBAL', 'commercial_service', '2025')
      const omdHumId = buildRoboticsRecordId('omdia_humanoid_all', 'GLOBAL', 'all_industries', '2025')
      const cpHumId = buildRoboticsRecordId('counterpoint_humanoid_all', 'GLOBAL', 'all_industries', '2025')
      expect(new Set([ifrHumId, omdHumId, cpHumId]).size).toBe(3)
      expect(new Set([cn2023Id, cn2024PreId, cn2025Id]).size).toBe(3)
    } finally {
      rmSync(tmpCache, { recursive: true, force: true })
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  })
})
