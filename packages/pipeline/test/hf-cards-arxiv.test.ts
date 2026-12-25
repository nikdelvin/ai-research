import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { ModelRelease, PrimarySource } from '@ai-research/schema'
import {
  computeOpenAlexVelocity,
  createArxivAdapter,
  createHfCardsAdapter,
  mergeStagedRun,
  normalizeHfLicenseSpdx,
  parseArxivAtomXml,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p214-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  if (existsSync(join(REPO_ROOT, 'content'))) {
    cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
  }
  return tmp
}

const FIXTURE_README_MIT = `---
license: mit
---
# DeepSeek-R1 Fixture Model Card
Permissive MIT open-weight snapshot for P2.14 verification.
`

const FIXTURE_ARXIV_XML = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>http://arxiv.org/abs/1706.03762v7</id>
    <published>2017-06-12T17:57:34Z</published>
    <title>Attention Is All
      You Need</title>
    <author><name>Ashish Vaswani</name></author>
    <author><name>Noam Shazeer</name></author>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2501.12948v1</id>
    <published>2025-01-22T18:00:00Z</published>
    <title>DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning</title>
    <author><name>DeepSeek-AI</name></author>
  </entry>
</feed>`

const FIXTURE_OPENALEX_JSON = JSON.stringify({
  results: [
    {
      doi: 'https://doi.org/10.48550/arXiv.1706.03762',
      title: 'Attention Is All You Need',
      cited_by_count: 137305,
      counts_by_year: [
        { year: 2026, cited_by_count: 26302 },
        { year: 2025, cited_by_count: 30824 }
      ]
    },
    {
      doi: 'https://doi.org/10.48550/arXiv.2501.12948',
      title: 'DeepSeek-R1',
      cited_by_count: 4200,
      counts_by_year: [
        { year: 2026, cited_by_count: 2800 },
        { year: 2025, cited_by_count: 1400 }
      ]
    }
  ]
})

describe('@ai-research/pipeline P2.14 hf-cards & arxiv adapters', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const u = new URL(req.url)
        if (u.pathname === '/api/models/deepseek-ai/DeepSeek-V3.2') {
          return Response.json({
            id: 'deepseek-ai/DeepSeek-V3.2',
            author: 'deepseek-ai',
            createdAt: '2025-12-01T00:00:00.000Z',
            tags: ['license:mit'],
            cardData: { license: 'mit' }
          })
        }
        if (u.pathname === '/deepseek-ai/DeepSeek-V3.2/raw/main/README.md') {
          return new Response(FIXTURE_README_MIT)
        }
        if (u.pathname === '/api/models/meta-llama/Llama-3.1-405B-Instruct') {
          return Response.json({
            id: 'meta-llama/Llama-3.1-405B-Instruct',
            author: 'meta-llama',
            createdAt: '2024-07-23T00:00:00.000Z',
            tags: ['license:llama3.1'],
            cardData: { license: 'llama3.1' }
          })
        }
        if (u.pathname === '/arxiv') return new Response(FIXTURE_ARXIV_XML)
        if (u.pathname === '/openalex') return new Response(FIXTURE_OPENALEX_JSON)
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('normalizes HF licenses strictly and parses arXiv XML + OpenAlex velocity cleanly', () => {
    expect(normalizeHfLicenseSpdx('mit', ['license:mit'])).toEqual({
      spdx: 'MIT',
      isPermissive: true,
      rawTag: 'mit'
    })
    expect(normalizeHfLicenseSpdx('apache-2.0', undefined)).toEqual({
      spdx: 'Apache-2.0',
      isPermissive: true,
      rawTag: 'apache-2.0'
    })
    expect(normalizeHfLicenseSpdx('llama3.1', ['license:llama3.1']).isPermissive).toBe(false)
    expect(normalizeHfLicenseSpdx('other', ['license:other'], 'modified-mit').isPermissive).toBe(false)

    const entries = parseArxivAtomXml(FIXTURE_ARXIV_XML)
    expect(entries.length).toBe(2)
    expect(entries[0]?.arxivId).toBe('1706.03762')
    expect(entries[0]?.title).toBe('Attention Is All You Need')
    expect(entries[0]?.publishedAt).toBe('2017-06-12')

    const vel = computeOpenAlexVelocity(
      [
        { year: 2026, cited_by_count: 26302 },
        { year: 2025, cited_by_count: 30824 }
      ],
      137305,
      '2017-06-12',
      '2026-12-24T12:00:00Z'
    )
    expect(vel).toBe(28563)
  })

  test('hf-cards stages permissive snapshots atomically, refuses restricted mirrors, upgrades Tier-2 SPDX, and replays with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-27T12:00:00Z')

    try {
      // Seed placeholder SPDX in the isolated temp workspace so Tier-2 upgrade is tested independently of live repo state
      const tier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const tier2Lines = readFileSync(tier2Path, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((line) => {
          const obj = JSON.parse(line) as ModelRelease
          if (obj.id === 'deepseek/deepseek-v3.2') return JSON.stringify({ ...obj, license_spdx: 'Open-Weights' })
          return line
        })
      writeFileSync(tier2Path, `${tier2Lines.join('\n')}\n`, 'utf-8')

      const adapter = createHfCardsAdapter({
        apiBaseUrl: `${baseUrl}/api/models`,
        webBaseUrl: baseUrl,
        idPrefix: 'fixture-',
        targets: [
          { canonicalModelId: 'deepseek/deepseek-v3.2', hfRepoId: 'deepseek-ai/DeepSeek-V3.2' },
          { canonicalModelId: 'meta-ai/llama-3.1-405b', hfRepoId: 'meta-llama/Llama-3.1-405B-Instruct' }
        ]
      })

      // Dry-run MUST NOT write anything to content/
      const dryRun = await runAdapter(adapter, { rootDir: tmp, dryRun: true, nowFn: () => now, runId: 'hf_dry' })
      expect(dryRun.status).toBe('completed')
      const targetCardPath = join(tmp, 'content/sources/open-cards/fixture-deepseek-deepseek-v3-2.md')
      expect(existsSync(targetCardPath)).toBe(false)

      // Real stage puts Markdown inside staging/<runId>/files/ (still NOT inside content/)
      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now, runId: 'hf_test_1' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')
      expect(existsSync(targetCardPath)).toBe(false)
      expect(run1.staged.manifest.stagedFiles?.length).toBe(1)

      const sources = (run1.staged.tableDiffs.find((d) => d.table === 'sources')?.added ?? []) as PrimarySource[]
      expect(sources.length).toBe(2)

      const mitSrc = sources.find((s) => s.canonical_url.includes('DeepSeek-V3.2'))
      expect(mitSrc?.storage_mode).toBe('full_markdown_snapshot')
      expect(mitSrc?.license_spdx).toBe('MIT')
      expect(mitSrc?.local_path).toBe('content/sources/open-cards/fixture-deepseek-deepseek-v3-2.md')

      const llamaSrc = sources.find((s) => s.canonical_url.includes('Llama-3.1-405B'))
      expect(llamaSrc?.storage_mode).toBe('structured_digest_only')
      expect(llamaSrc?.license_spdx).toBe('Llama-3.1-Community')
      expect(llamaSrc?.local_path).toBeNull()

      const tier2Upd = (run1.staged.tableDiffs.find((d) => d.table === 'models_tier2')?.updated ?? []).map(
        (u) => u.row as unknown as ModelRelease
      )
      expect(tier2Upd.find((m) => m.id === 'deepseek/deepseek-v3.2')?.license_spdx).toBe('MIT')

      // Merge --apply copies the permissive Markdown snapshot into content/sources/open-cards/
      expect(mergeStagedRun(tmp, 'hf_test_1', { apply: true }).ok).toBe(true)
      expect(existsSync(targetCardPath)).toBe(true)
      expect(readFileSync(targetCardPath, 'utf-8')).toBe(FIXTURE_README_MIT)

      // Offline replay yields exact 0 diffs
      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'hf_replay'
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const diff of replay.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
        expect(diff.conflicts.length).toBe(0)
        expect(diff.schemaErrors.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('arxiv harvests Atom metadata + OpenAlex citation velocity and replays with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-27T12:00:00Z')

    try {
      const adapter = createArxivAdapter({
        arxivApiUrl: `${baseUrl}/arxiv`,
        openAlexApiUrl: `${baseUrl}/openalex`,
        includeNonArxivTier1: false,
        idPrefix: 'fixture-',
        papers: [
          {
            arxivId: '1706.03762',
            sourceId: 'src-arxiv-1706-03762',
            linkedModelIds: ['google-deepmind/transformer-2017'],
            label: 'Transformer'
          },
          {
            arxivId: '2501.12948',
            sourceId: 'src-arxiv-2501-12948',
            linkedModelIds: ['deepseek/deepseek-r1'],
            label: 'DeepSeek-R1'
          }
        ]
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now, runId: 'arxiv_test_1' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const sources = (run1.staged.tableDiffs.find((d) => d.table === 'sources')?.added ?? []) as PrimarySource[]
      expect(sources.length).toBe(2)
      const trans = sources.find((s) => s.source_id.includes('1706-03762'))
      expect(trans?.citation_count).toBe(137305)
      expect(trans?.citation_velocity_per_yr).toBe(28563)

      expect(mergeStagedRun(tmp, 'arxiv_test_1', { apply: true }).ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'arxiv_replay'
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const diff of replay.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
        expect(diff.conflicts.length).toBe(0)
        expect(diff.schemaErrors.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
