import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import type { EvalObservation } from '@ai-research/schema'
import {
  createBrowserGymAdapter,
  createOsWorldAdapter,
  createScreenSpotProAdapter,
  excelSerialToIsoDate,
  mergeStagedRun,
  parseBrowserGymAgentName,
  parseOsWorldDate,
  parseOsWorldModelLabel,
  parseScreenSpotModelKey,
  parseXlsxWorkbook,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-gui-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

/**
 * Minimal pure-TS ZIP builder for generating real XLSX archives in unit tests.
 */
const buildZipBuffer = (files: Readonly<Record<string, string>>): Uint8Array => {
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  const crc32 = (buf: Uint8Array): number => {
    let crc = 0xffffffff
    for (let i = 0; i < buf.length; i += 1) {
      crc ^= buf[i] ?? 0
      for (let j = 0; j < 8; j += 1) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
      }
    }
    return (crc ^ 0xffffffff) >>> 0
  }

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = Buffer.from(name, 'utf-8')
    const rawBytes = Buffer.from(content, 'utf-8')
    const compBytes = new Uint8Array(deflateRawSync(rawBytes))
    const crc = crc32(rawBytes)

    const lh = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(lh.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(8, 8, true)
    lv.setUint32(14, crc, true)
    lv.setUint32(18, compBytes.length, true)
    lv.setUint32(22, rawBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    lh.set(nameBytes, 30)
    localParts.push(lh, compBytes)

    const ch = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(ch.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(10, 8, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, compBytes.length, true)
    cv.setUint32(24, rawBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint32(42, offset, true)
    ch.set(nameBytes, 46)
    centralParts.push(ch)

    offset += lh.length + compBytes.length
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, centralParts.length, true)
  ev.setUint16(10, centralParts.length, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)

  const totalLen = offset + centralSize + eocd.length
  const out = new Uint8Array(totalLen)
  let pos = 0
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, pos)
    pos += p.length
  }
  return out
}

const makeFixtureXlsx = (sheets: Readonly<Record<string, readonly (readonly string[])[]>>): Uint8Array => {
  const sharedStrings: string[] = []
  const ssIndex = new Map<string, number>()
  const intern = (s: string): number => {
    const existing = ssIndex.get(s)
    if (existing !== undefined) return existing
    const idx = sharedStrings.length
    sharedStrings.push(s)
    ssIndex.set(s, idx)
    return idx
  }
  const esc = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const files: Record<string, string> = {}
  const sheetEntries: string[] = []
  const relEntries: string[] = []
  let si = 0

  for (const [sheetName, rows] of Object.entries(sheets)) {
    si += 1
    sheetEntries.push(`<sheet name="${esc(sheetName)}" sheetId="${si}" r:id="rId${si}"/>`)
    relEntries.push(
      `<Relationship Id="rId${si}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${si}.xml"/>`
    )
    const rowXmls = rows.map((row, rIdx) => {
      const cells = row
        .map((val, cIdx) => {
          const colLetter = String.fromCharCode(65 + cIdx)
          const ref = `${colLetter}${rIdx + 1}`
          if (/^\d+(?:\.\d+)?$/.test(val)) {
            return `<c r="${ref}"><v>${val}</v></c>`
          }
          return `<c r="${ref}" t="s"><v>${intern(val)}</v></c>`
        })
        .join('')
      return `<row r="${rIdx + 1}">${cells}</row>`
    })
    files[`xl/worksheets/sheet${si}.xml`] = `<worksheet><sheetData>${rowXmls.join('')}</sheetData></worksheet>`
  }

  files['xl/workbook.xml'] = `<workbook><sheets>${sheetEntries.join('')}</sheets></workbook>`
  files['xl/_rels/workbook.xml.rels'] = `<Relationships>${relEntries.join('')}</Relationships>`
  files['xl/sharedStrings.xml'] = `<sst>${sharedStrings.map((s) => `<si><t>${esc(s)}</t></si>`).join('')}</sst>`
  return buildZipBuffer(files)
}

const VERIFIED_XLSX = makeFixtureXlsx({
  'Eval Results': [
    [
      'Model',
      'Institution',
      'Approach type',
      'Max steps',
      'Additional a11y tree used',
      'Additional coding-based action',
      'Multiple rollout',
      'Date',
      'Success rate'
    ],
    ['claude-opus-5[1m]', 'Anthropic', 'General model', '100', 'No', 'No', 'No', '46235', '83.39'],
    ['agent s3 w/ GPT-5 bBoN (N=10)', 'Simular', 'Agentic framework', '100', 'No', 'Yes', 'Yes', '46100', '71.2'],
    [
      'agent s3 w/ Opus 4.5 + GPT-5 bBoN (N=10)',
      'Simular',
      'Agentic framework',
      '100',
      'No',
      'Yes',
      'Yes',
      '46100',
      '74.5'
    ]
  ]
})

const SELF_REPORTED_XLSX = makeFixtureXlsx({
  Screenshot: [
    ['Model', 'Institution', 'Details', 'Score', 'Date'],
    [
      'FixtureNOCA w/ Claude Opus 5.5 (100 steps, 360 tasks, GUI + terminal)',
      'NVIDIA',
      'OSWorld-Verified 360 tasks, terminal enabled',
      '90.8',
      'Nov 11, 2026'
    ],
    [
      'AnyAgent w/ Kimi K3.1 Pro + Qwen3.8-27B (100 steps)',
      'AnyAgent',
      'OSWorld-Verified 360 tasks',
      '94.9',
      'Dec 15, 2026'
    ]
  ],
  A11y_tree: [
    ['Model', 'Institution', 'Details', 'Score', 'Date'],
    ['GPT-4o', 'OpenAI', 't=1.0, top-p=0.9', '11.36', 'May 20, 2024'],
    ['learn-by-interact w/ Claude-3.5-sonnet', 'Google', 't=0', '22.5', 'Oct 12, 2024'],
    ['learn-by-interact w. Gemini-1.5-pro', 'Google', 't=0', '10.3', 'Oct 12, 2024'],
    ['GPT-4 Vision (0409)', 'OpenAI', 't=1.0, top-p=0.9', '10.82', 'April 23, 2024']
  ]
})

const BROWSERGYM_SPACE_INDEX = {
  siblings: [
    { rfilename: 'results/GenericAgent-GPT-5/workarena-l1.json' },
    { rfilename: 'results/GenericAgent-GPT-5/workarena-l3.json' },
    { rfilename: 'results/GenericAgent-Claude-3.5-Sonnet/workarena-l1.json' },
    { rfilename: 'results/OrbyAgent-Claude-3.5-Sonnet/webarena.json' }
  ]
}

const BROWSERGYM_FILES: Readonly<Record<string, unknown>> = {
  '/bg/results/GenericAgent-GPT-5/workarena-l1.json': [
    {
      agent_name: 'GenericAgent-GPT-5',
      study_id: 'fixture-gpt5-wa-l1',
      date_time: '2027-01-15 10:00:00',
      benchmark: 'WorkArena-L1',
      score: 79.1,
      std_err: 2.2,
      original_or_reproduced: 'Original'
    }
  ],
  '/bg/results/GenericAgent-GPT-5/workarena-l3.json': [
    {
      agent_name: 'GenericAgent-GPT-5',
      study_id: 'fixture-gpt5-wa-l3',
      date_time: '2027-01-15 10:00:00',
      benchmark: 'WorkArena-L3',
      score: 11.5,
      std_err: 2.1,
      original_or_reproduced: 'Original'
    }
  ],
  '/bg/results/GenericAgent-Claude-3.5-Sonnet/workarena-l1.json': [
    {
      agent_name: 'GenericAgent-Claude-3.5-Sonnet',
      study_id: '2024-10-23_fixture-wa-l1',
      date_time: '2021-01-01 00:00:00',
      benchmark: 'WorkArena-L1',
      score: 56.4,
      std_err: 2.7,
      original_or_reproduced: 'Original'
    }
  ],
  '/bg/results/OrbyAgent-Claude-3.5-Sonnet/webarena.json': [
    {
      agent_name: 'OrbyAgent-Claude-3.5-Sonnet',
      study_id: 'fixture-orby-weba',
      date_time: '2027-01-15 10:00:00',
      benchmark: 'WebArena',
      score: 48.2,
      std_err: 0,
      original_or_reproduced: 'Original'
    }
  ]
}

const SCREENSPOT_FIXTURE = {
  'GPT-4o (resized)': { results: { overall: { avg: 0.008 } } },
  'GPT5-medium (resized)': { results: { overall: { avg: 0.12 } } },
  'Seed-1.5-VL (Zoom In)': { results: { overall: { avg: 0.609 } } },
  'UI-TARS-7B': { results: { overall: { avg: 0.357 } } },
  'GroundCascade (Indeed-UI-32B + Indeed-UI-8B)': { results: { overall: { avg: 0.85 } } },
  'Unknown-Specialist-7B': { results: { overall: { avg: 0.7 } } }
}

describe('@ai-research/pipeline P2.10 pure-TS XLSX & GUI adapters', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/verified.xlsx') return new Response(VERIFIED_XLSX)
        if (path === '/self_reported.xlsx') return new Response(SELF_REPORTED_XLSX)
        if (path === '/bg-space') return Response.json(BROWSERGYM_SPACE_INDEX)
        if (path in BROWSERGYM_FILES) return Response.json(BROWSERGYM_FILES[path])
        if (path === '/screenspot_pro.json') return Response.json(SCREENSPOT_FIXTURE)
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('pure-TS xlsx.ts parses multi-sheet workbooks, sharedStrings, and Excel serial dates', () => {
    expect(excelSerialToIsoDate(45866)).toBe('2025-07-28')
    expect(excelSerialToIsoDate(46235)).toBe('2026-08-01')
    expect(excelSerialToIsoDate(12)).toBeNull()

    const wb = parseXlsxWorkbook(VERIFIED_XLSX)
    const rows = wb.get('Eval Results')
    expect(rows?.length).toBe(3)
    expect(rows?.[0]?.Model).toBe('claude-opus-5[1m]')
    expect(rows?.[0]?.['Success rate']).toBe('83.39')

    expect(parseOsWorldDate('46235', '2026-01-01')).toBe('2026-08-01')
    expect(parseOsWorldDate('Oct 26–Nov 4, 2026', '2026-01-01')).toBe('2026-11-04')
    expect(parseOsWorldModelLabel('agent s3 w/ Opus 4.5 + GPT-5 bBoN (N=10)', 'Agentic framework')).toEqual({
      kind: 'exclude',
      reason: 'multi_model_ensemble'
    })
    expect(parseBrowserGymAgentName('GenericAgent-GPT-5')).toEqual({
      harnessName: 'BrowserGym GenericAgent',
      modelToken: 'GPT-5',
      isOfficialGenericAgent: true
    })
    expect(parseScreenSpotModelKey('GPT5-high (resized)')).toEqual({
      baseKey: 'GPT5',
      reasoningEffort: 'high',
      harnessName: 'screenspot-pro-eval',
      harnessVersion: 'resized',
      elicitationMode: 'ttc_high'
    })
  })

  test('osworld, browsergym-leaderboard, and screenspot-pro adapters ingest cleanly and replay with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-20T12:00:00Z')

    try {
      // 1. OSWorld
      const oswAdapter = createOsWorldAdapter({
        verifiedUrl: `${baseUrl}/verified.xlsx`,
        selfReportedUrl: `${baseUrl}/self_reported.xlsx`
      })
      const oswRun1 = await runAdapter(oswAdapter, { rootDir: tmp, nowFn: () => now, runId: 'osw_test_1' })
      expect(oswRun1.status).toBe('completed')
      if (oswRun1.status !== 'completed') return
      expect(oswRun1.staged.manifest.status).toBe('ready')
      expect(oswRun1.staged.manifest.prismaWarnings).toEqual([])
      const oswEvals = (oswRun1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      // 9 rows -> 2 multi-model excluded -> 7 included (2 verified + 5 self-reported)
      expect(oswEvals.length).toBe(7)
      expect(oswEvals.find((e) => e.model_id === 'anthropic/claude-opus-5')?.benchmark_version).toBe('verified')
      expect(oswEvals.find((e) => e.model_id === 'openai/gpt-5')?.harness_version).toContain('multi-rollout')
      expect(oswEvals.find((e) => e.model_id === 'anthropic/claude-opus-5.5')?.benchmark_version).toBe('verified')
      expect(oswEvals.find((e) => e.model_id === 'openai/gpt-4o-2024-05')?.benchmark_version).toBe('v1-raw')
      // Pre-Oct-2024 Claude 3.5 Sonnet resolves to June 2024 checkpoint, w. separator resolves Gemini 1.5 Pro, (0409) resolves Apr 2024 Turbo
      expect(oswEvals.find((e) => e.model_id === 'anthropic/claude-3.5-sonnet-2024-06')?.score).toBe(22.5)
      expect(oswEvals.find((e) => e.model_id === 'google-deepmind/gemini-1.5-pro')?.score).toBe(10.3)
      expect(oswEvals.find((e) => e.model_id === 'openai/gpt-4-turbo-apr-2024')?.score).toBe(10.82)

      expect(mergeStagedRun(tmp, 'osw_test_1', { apply: true }).ok).toBe(true)
      const oswReplay = await runAdapter(oswAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'osw_test_2'
      })
      if (oswReplay.status === 'completed') {
        for (const d of oswReplay.staged.tableDiffs) {
          expect(d.added.length).toBe(0)
          expect(d.updated.length).toBe(0)
          expect(d.conflicts.length).toBe(0)
        }
      }

      // 2. BrowserGym
      const bgAdapter = createBrowserGymAdapter({
        spaceApiUrl: `${baseUrl}/bg-space`,
        resolveBaseUrl: `${baseUrl}/bg`
      })
      const bgRun1 = await runAdapter(bgAdapter, { rootDir: tmp, nowFn: () => now, runId: 'bg_test_1' })
      expect(bgRun1.status).toBe('completed')
      if (bgRun1.status !== 'completed') return
      expect(bgRun1.staged.manifest.status).toBe('ready')
      expect(bgRun1.staged.manifest.prismaWarnings).toEqual([])
      const bgEvals = (bgRun1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      expect(bgEvals.length).toBe(4)
      const claudeL1 = bgEvals.find(
        (e) => e.model_id === 'anthropic/claude-3.5-sonnet-october-2024' && e.benchmark_id === 'bench/workarena'
      )
      // Bogus 2021-01-01 placeholder date recovered from study_id 2024-10-23_14-17-40
      expect(claudeL1?.observed_at).toBe('2024-10-23')
      expect(claudeL1?.ci_low).toBeLessThan(56.4)
      expect(claudeL1?.ci_high).toBeGreaterThan(56.4)
      const orbyWeb = bgEvals.find((e) => e.harness_name === 'OrbyAgent')
      expect(orbyWeb?.source_type).toBe('self_reported')
      // std_err: 0 produces null CI instead of fake zero-width interval
      expect(orbyWeb?.ci_low).toBeNull()
      expect(orbyWeb?.ci_high).toBeNull()

      expect(mergeStagedRun(tmp, 'bg_test_1', { apply: true }).ok).toBe(true)
      const bgReplay = await runAdapter(bgAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'bg_test_2'
      })
      if (bgReplay.status === 'completed') {
        for (const d of bgReplay.staged.tableDiffs) {
          expect(d.added.length).toBe(0)
          expect(d.updated.length).toBe(0)
          expect(d.conflicts.length).toBe(0)
        }
      }

      // 3. ScreenSpot-Pro
      const sspAdapter = createScreenSpotProAdapter({ jsonUrl: `${baseUrl}/screenspot_pro.json` })
      const sspRun1 = await runAdapter(sspAdapter, { rootDir: tmp, nowFn: () => now, runId: 'ssp_test_1' })
      expect(sspRun1.status).toBe('completed')
      if (sspRun1.status !== 'completed') return
      expect(sspRun1.staged.manifest.status).toBe('ready')
      expect(sspRun1.staged.manifest.prismaWarnings).toEqual([])
      const sspEvals = (sspRun1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      // 6 entries -> 1 cascade excluded, 1 UI-TARS v1 (unmapped) + 1 unknown specialist excluded -> 3 included
      expect(sspEvals.length).toBe(3)
      expect(sspEvals.find((e) => e.model_id === 'openai/gpt-4o-2024-05')?.score).toBe(0.8)
      expect(sspEvals.find((e) => e.model_id === 'openai/gpt-5')?.reasoning_effort).toBe('medium')
      expect(sspEvals.find((e) => e.model_id === 'bytedance/seed1.5-vl')?.score).toBe(60.9)
      expect(sspEvals.find((e) => e.model_id === 'bytedance/seed1.5-vl')?.elicitation_mode).toBe('agent_scaffold')

      expect(mergeStagedRun(tmp, 'ssp_test_1', { apply: true }).ok).toBe(true)
      const sspReplay = await runAdapter(sspAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'ssp_test_2'
      })
      if (sspReplay.status === 'completed') {
        for (const d of sspReplay.staged.tableDiffs) {
          expect(d.added.length).toBe(0)
          expect(d.updated.length).toBe(0)
          expect(d.conflicts.length).toBe(0)
        }
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
