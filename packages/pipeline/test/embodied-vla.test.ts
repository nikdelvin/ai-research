import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  buildEmbodiedModelId,
  buildEmbodiedModelsCatalog,
  embodiedVlaAdapter,
  parseArxivAtomFeed,
  parseFigureHelixMetrics,
  parseHfModelMetadata,
  VLA_ARXIV_IDS
} from '../src/adapters/embodied-vla.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildMockArxivXml = (): string => {
  const entries = VLA_ARXIV_IDS.map(
    (id) => `<entry>
      <id>http://arxiv.org/abs/${id}v2</id>
      <published>2025-03-18T12:00:00Z</published>
      <title>Fixture Paper Title for ${id}</title>
      <summary>Fixture abstract for ${id}.</summary>
      <author><name>Fixture Author</name></author>
    </entry>`
  ).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom">${entries}</feed>`
}

describe('embodied-vla adapter parsers, catalog hygiene & replay determinism', () => {
  test('parseArxivAtomFeed parses entries and strips version suffix', () => {
    const xml = `<feed>
      <entry>
        <id>http://arxiv.org/abs/2503.14734v3</id>
        <published>2025-03-18T17:58:00Z</published>
        <title>GR00T N1: An Open Foundation Model\n  for Generalist Humanoid Robots</title>
        <summary>Dual-system humanoid VLA.</summary>
        <author><name>NVIDIA</name></author>
        <author><name>Johan Bjorck</name></author>
      </entry>
    </feed>`
    const parsed = parseArxivAtomFeed(xml)
    expect(parsed.size).toBe(1)
    const entry = parsed.get('2503.14734')
    expect(entry?.published).toBe('2025-03-18')
    expect(entry?.title).toBe('GR00T N1: An Open Foundation Model for Generalist Humanoid Robots')
    expect(entry?.authors).toEqual(['NVIDIA', 'Johan Bjorck'])
    expect(() => parseArxivAtomFeed('<feed></feed>')).toThrow()
  })

  test('parseHfModelMetadata validates payload and rejects malformed responses', () => {
    const parsed = parseHfModelMetadata({
      id: 'lerobot/smolvla_base',
      createdAt: '2025-06-01T10:20:30.000Z',
      cardData: { license: 'apache-2.0' },
      downloads: 72440,
      safetensors: { total: 450046176 }
    })
    expect(parsed).toEqual({
      id: 'lerobot/smolvla_base',
      createdAt: '2025-06-01',
      license: 'apache-2.0',
      downloads: 72440,
      safetensorsTotal: 450046176
    })
    expect(() => parseHfModelMetadata(null)).toThrow()
    expect(() => parseHfModelMetadata({ id: 'missing-slash', createdAt: '2025-01-01' })).toThrow()
    expect(() => parseHfModelMetadata({ id: 'org/repo', createdAt: 'bad-date' })).toThrow()
  })

  test('parseFigureHelixMetrics verifies required anchor tokens and reports missing drift', () => {
    const html = '<p>Helix uses 500 hours, 7-9 Hz S2 (7B), and 200 Hz S1 (80M).</p>'
    expect(parseFigureHelixMetrics(html, ['500 hours', '7-9 Hz', '200 Hz', '7B', '80M'])).toEqual({
      matched: true,
      missing: []
    })
    expect(parseFigureHelixMetrics(html, ['500 hours', '109,504'])).toEqual({
      matched: false,
      missing: ['109,504']
    })
  })

  test('27-model catalog covers 4/4 architectures, keeps honest nulls, and reuses canonical sources with zero duplicates', () => {
    const catalog = buildEmbodiedModelsCatalog()
    expect(catalog.length).toBe(27)
    expect(new Set(catalog.map((m) => m.id)).size).toBe(27)
    expect(catalog.filter((m) => m.architecture_type === 'sim_to_real_rl').length).toBe(3)
    expect(new Set(catalog.map((m) => m.architecture_type)).size).toBe(4)
    expect(catalog.every((m) => m.sim_engine_or_dataset_notes !== null)).toBe(true)
    expect(catalog.every((m) => m.human_intervention_rate_pct === null)).toBe(true)

    const groot16 = catalog.find((m) => m.id === buildEmbodiedModelId('nvidia', 'groot-n1-6'))
    expect(groot16?.linked_platform_ids).toEqual(['agibot-a2', 'unitree-g1'])
    const groot1 = catalog.find((m) => m.id === buildEmbodiedModelId('nvidia', 'groot-n1'))
    expect(groot1?.linked_platform_ids).toEqual(['fourier-gr1'])
    const geminiRob = catalog.find((m) => m.id === buildEmbodiedModelId('google', 'gemini-robotics'))
    expect(geminiRob?.linked_platform_ids).toEqual(['apptronik-apollo'])
    const triLbm = catalog.find((m) => m.id === buildEmbodiedModelId('tri', 'lbm'))
    expect(triLbm?.secondary_source_ids).toContain('src-p503-bd-atlas-evolution')
    const helix = catalog.find((m) => m.id === buildEmbodiedModelId('figure', 'helix'))
    expect(helix?.secondary_source_ids).toContain('src-p503-figure-bmw-2025')

    const tesla = catalog.find((m) => m.id === buildEmbodiedModelId('tesla', 'optimus-e2e-vla'))
    expect(tesla?.real_world_teleop_hours_est).toBeNull()
    expect(tesla?.control_frequency_hz).toBeNull()
    expect(tesla?.human_intervention_rate_pct).toBeNull()
    expect(tesla?.sim_engine_or_dataset_notes).not.toBeNull()

    const helix02 = catalog.find((m) => m.id === buildEmbodiedModelId('figure', 'helix-02'))
    expect(helix02?.semantic_loop_frequency_hz).toBe(8)
    expect(helix02?.control_frequency_hz).toBe(1000)

    const existingSources = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line) as { source_id: string; canonical_url: string })
    const existingIds = new Set(existingSources.map((s) => s.source_id))
    for (const reusedId of [
      'src-paper-google-deepmind-rt-1',
      'src-paper-google-deepmind-rt-2',
      'src-paper-google-deepmind-rt-2-x',
      'src-paper-other-industry-pi0-5-pi-0-5',
      'src-lab-blog-google-deepmind-gemini-robotics-er-1-5',
      'src-lab-blog-other-industry-pi0-6-pi-0-6',
      'src-hf-card-stanford-university-openvla',
      'src-hf-card-tsinghua-university-rdt-1b',
      'src-hf-card-uc-berkeley-octo-base',
      'src-tesla-optimus-20k-week-2026'
    ]) {
      expect(existingIds.has(reusedId)).toBe(true)
    }

    const referencedIds = new Set<string>()
    for (const m of catalog) {
      referencedIds.add(m.source_id)
      for (const sid of m.secondary_source_ids ?? []) referencedIds.add(sid)
    }
    expect(referencedIds.has('src-paper-google-deepmind-rt-1')).toBe(true)
    expect(referencedIds.has('src-paper-google-deepmind-rt-2')).toBe(true)
    expect(referencedIds.has('src-paper-other-industry-pi0-5-pi-0-5')).toBe(true)
    expect(referencedIds.has('src-tesla-optimus-20k-week-2026')).toBe(true)
  })

  test('offline replay against cached mock responses produces 0-diff/0-conflict upsert rows', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p502-vla-cache-'))
    const tmpStaging = mkdtempSync(join(tmpdir(), 'p502-vla-stage-'))
    try {
      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('export.arxiv.org')) {
          return new Response(buildMockArxivXml(), {
            status: 200,
            headers: { 'content-type': 'application/atom+xml' }
          })
        }
        if (url.includes('huggingface.co/api/models/')) {
          const repo = url.split('huggingface.co/api/models/')[1] ?? 'org/repo'
          return new Response(
            JSON.stringify({
              id: repo,
              createdAt: '2025-09-09T00:00:00.000Z',
              cardData: { license: 'apache-2.0' },
              downloads: 100
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        return new Response(
          `<html><body>
            500 hours 200 Hz 7-9 Hz 7B 80M 1,000 hours 1 kHz 109,504 10M
            ALOHA 2 Apollo MuJoCo locally FLARE 93.2% 54.4% 2.1B
            Cosmos-2B 32 layers Unitree G1 world model 50 days NEO Gamma teleoperation
            Optimus October 21, 2026
          </body></html>`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        )
      }

      const first = await runAdapter(embodiedVlaAdapter, {
        rootDir: REPO_ROOT,
        cacheDir: tmpCache,
        stagingBaseDir: tmpStaging,
        runId: 'test-vla-1',
        dryRun: true,
        fetchFn: mockFetch,
        sleepFn: async () => {},
        nowFn: () => new Date('2026-12-27T15:00:00Z')
      })
      const second = await runAdapter(embodiedVlaAdapter, {
        rootDir: REPO_ROOT,
        mode: 'offline',
        cacheDir: tmpCache,
        stagingBaseDir: tmpStaging,
        runId: 'test-vla-2',
        dryRun: true,
        sleepFn: async () => {},
        nowFn: () => new Date('2026-12-27T16:00:00Z')
      })

      expect(first.status).toBe('completed')
      expect(second.status).toBe('completed')
      if (first.status !== 'completed' || second.status !== 'completed') return

      const models1 = first.staged.manifest.tables.find((t) => t.table === 'embodied_models')
      const models2 = second.staged.manifest.tables.find((t) => t.table === 'embodied_models')
      const src1 = first.staged.manifest.tables.find((t) => t.table === 'sources')
      const src2 = second.staged.manifest.tables.find((t) => t.table === 'sources')
      expect((src1?.added ?? 0) + (src1?.unchanged ?? 0) + (src1?.updated ?? 0)).toBe(39)
      expect(src1?.conflicts).toBe(0)
      expect(src2?.conflicts).toBe(0)
      expect((models1?.added ?? 0) + (models1?.unchanged ?? 0) + (models1?.updated ?? 0)).toBe(27)
      expect(models1?.conflicts).toBe(0)
      expect(models2?.conflicts).toBe(0)
      expect(models2?.updated).toBe(0)
    } finally {
      rmSync(tmpCache, { recursive: true, force: true })
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  })
})
