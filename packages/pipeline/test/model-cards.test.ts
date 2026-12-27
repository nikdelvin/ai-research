import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { ModelRelease, PrimarySource } from '@ai-research/schema'
import {
  classifySourceKind,
  createHfCardsAdapter,
  createModelCardsAdapter,
  isDerivativeHfRepo,
  mergeStagedRun,
  normalizeCardUrl,
  parseSafetensorsTotalB,
  renderAnalyticalDigestMarkdown,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-model-cards-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  if (existsSync(join(REPO_ROOT, 'content'))) {
    cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
  }
  return tmp
}

const FIXTURE_GH_README = `# AlphaFold Official Repository
Apache-2.0 licensed open-source protein structure prediction repository.
`

const FIXTURE_HF_README = `---
license: apache-2.0
---
# Mixtral-8x22B Official Model Card
Apache-2.0 sparse MoE fixture.
`

describe('@ai-research/pipeline exhaustive open/closed model-cards & hf-discovery', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const u = new URL(req.url)
        if (u.pathname === '/google-deepmind/alphafold/main/README.md') {
          return new Response(FIXTURE_GH_README)
        }
        if (u.pathname === '/api/models/mistralai/Mixtral-8x22B-Instruct-v0.1') {
          return Response.json({
            id: 'mistralai/Mixtral-8x22B-Instruct-v0.1',
            author: 'mistralai',
            createdAt: '2024-04-17T00:00:00.000Z',
            tags: ['license:apache-2.0'],
            cardData: { license: 'apache-2.0' },
            safetensors: { total: 140630071296 }
          })
        }
        if (u.pathname === '/mistralai/Mixtral-8x22B-Instruct-v0.1/raw/main/README.md') {
          return new Response(FIXTURE_HF_README)
        }
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('anti-GGUF derivative filter, safetensors parser, URL normalizer, and source-kind classifier work strictly', () => {
    expect(isDerivativeHfRepo('mradermacher/Qwen3-235B-A22B-GGUF', 'alibaba-qwen/qwen3-235b-a22b')).toBe(true)
    expect(isDerivativeHfRepo('unsloth/Llama-3.3-70B-Instruct-bnb-4bit', 'meta-ai/llama-3.3-70b')).toBe(true)
    expect(isDerivativeHfRepo('Qwen/Qwen3-235B-A22B-Instruct-2507', 'alibaba-qwen/qwen3-235b-a22b')).toBe(false)
    expect(isDerivativeHfRepo('google/gemma-4-31B-it-qat-q4_0-gguf', 'other-industry/flint-q4-1-gguf')).toBe(false)

    expect(parseSafetensorsTotalB(140630071296)).toBe(140.63)
    expect(parseSafetensorsTotalB(100)).toBeNull()
    expect(parseSafetensorsTotalB(null)).toBeNull()

    expect(normalizeCardUrl('http://arxiv.org/pdf/2305.10403v3.pdf.')).toBe('https://arxiv.org/abs/2305.10403')
    expect(normalizeCardUrl('arxiv.org/abs/2501.14818')).toBe('https://arxiv.org/abs/2501.14818')
    expect(normalizeCardUrl('not-a-url')).toBeNull()

    expect(classifySourceKind('https://openai.com/index/gpt-4o-system-card/')).toBe('system_card')
    expect(
      classifySourceKind('https://storage.googleapis.com/deepmind-media/gemini/gemini_3_flash_model_card.pdf')
    ).toBe('model_card')
    expect(classifySourceKind('https://arxiv.org/abs/2305.10403')).toBe('paper')
    expect(classifySourceKind('https://qwen.ai/blog?id=qwen3.8')).toBe('lab_blog')
  })

  test('hf-cards backfills null Tier-2 params_total_b from safetensors.total and preserves 0-diff replay', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-28T12:00:00Z')
    try {
      const tier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const rewritten = readFileSync(tier2Path, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((line) => {
          const obj = JSON.parse(line) as ModelRelease
          if (obj.id === 'mistral-ai/mixtral-8x22b') {
            return JSON.stringify({
              ...obj,
              params_total_b: null,
              params_active_b: null,
              license_spdx: 'Open-Weights-Unrestricted'
            })
          }
          return line
        })
      writeFileSync(tier2Path, `${rewritten.join('\n')}\n`, 'utf-8')

      const adapter = createHfCardsAdapter({
        apiBaseUrl: `${baseUrl}/api/models`,
        webBaseUrl: baseUrl,
        idPrefix: 'test-st-',
        targets: [{ canonicalModelId: 'mistral-ai/mixtral-8x22b', hfRepoId: 'mistralai/Mixtral-8x22B-Instruct-v0.1' }]
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, run1.runId, { apply: true })
      expect(merged.ok).toBe(true)

      const updatedRows = readFileSync(tier2Path, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as ModelRelease)
      const mixtral = updatedRows.find((r) => r.id === 'mistral-ai/mixtral-8x22b')
      expect(mixtral?.params_total_b).toBe(140.63)
      expect(mixtral?.license_spdx).toBe('Apache-2.0')

      const run2 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline', dryRun: true, nowFn: () => now })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      for (const diff of run2.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('model-cards mirrors OSI GitHub README, deduplicates shared closed URLs, writes digests/, and replays 0-diff', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-28T12:00:00Z')
    try {
      // Strip fixture targets from copied canonical data so the test verifies fresh mirroring
      // and URL deduplication independently of live repo state.
      const fixtureModelIds = new Set([
        'google-deepmind/alphafold-2',
        'google-deepmind/alphafold-multimer',
        'google-deepmind/palm-2-l',
        'google-deepmind/palm-2-m'
      ])
      const fixtureUrls = new Set(['https://github.com/google-deepmind/alphafold', 'https://arxiv.org/abs/2305.10403'])
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')
      const keptSources = readFileSync(sourcesPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .filter((l) => {
          const obj = JSON.parse(l) as PrimarySource
          return !fixtureUrls.has(obj.canonical_url.toLowerCase())
        })
      writeFileSync(sourcesPath, `${keptSources.join('\n')}\n`, 'utf-8')

      const tier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const strippedT2 = readFileSync(tier2Path, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const obj = JSON.parse(l) as ModelRelease
          if (fixtureModelIds.has(obj.id)) {
            return JSON.stringify({ ...obj, primary_source_ids: [] })
          }
          return l
        })
      writeFileSync(tier2Path, `${strippedT2.join('\n')}\n`, 'utf-8')

      const adapter = createModelCardsAdapter({
        githubRawBaseUrl: baseUrl,
        githubTargets: [
          {
            canonicalModelId: 'google-deepmind/alphafold-2',
            githubRepo: 'google-deepmind/alphafold',
            defaultBranch: 'main',
            licenseSpdx: 'Apache-2.0'
          },
          {
            canonicalModelId: 'google-deepmind/alphafold-multimer',
            githubRepo: 'google-deepmind/alphafold',
            defaultBranch: 'main',
            licenseSpdx: 'Apache-2.0'
          }
        ],
        curatedClosedUrls: {
          'google-deepmind/palm-2-l': {
            url: 'https://arxiv.org/abs/2305.10403',
            title: 'PaLM 2 Technical Report (arXiv:2305.10403)',
            authorsOrOrg: 'Google DeepMind',
            sourceKind: 'paper',
            publishedAt: '2023-05-17'
          },
          'google-deepmind/palm-2-m': {
            url: 'https://arxiv.org/abs/2305.10403',
            title: 'PaLM 2 Technical Report (arXiv:2305.10403)',
            authorsOrOrg: 'Google DeepMind',
            sourceKind: 'paper',
            publishedAt: '2023-05-17'
          }
        },
        includeEpochCsvCache: false,
        generateDigests: true,
        capturedAt: '2026-12-25T00:00:00.000Z',
        idPrefix: 'test-mc-'
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, run1.runId, { apply: true })
      expect(merged.ok).toBe(true)

      // Classic GitHub OSI README mirrored into open-cards/
      const ghCardPath = join(tmp, 'content/sources/open-cards/test-mc-gh-google-deepmind-alphafold.md')
      expect(existsSync(ghCardPath)).toBe(true)
      expect(readFileSync(ghCardPath, 'utf-8')).toContain('AlphaFold Official Repository')

      // Shared PaLM 2 URL emitted exactly ONCE in sources.jsonl
      const sources = readFileSync(sourcesPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as PrimarySource)
      const palmSources = sources.filter((s) => s.canonical_url === 'https://arxiv.org/abs/2305.10403')
      expect(palmSources.length).toBe(1)
      const palmSource = palmSources[0]
      expect(palmSource).toBeDefined()
      if (!palmSource) return
      expect(palmSource.local_path?.startsWith('content/sources/digests/')).toBe(true)
      expect(existsSync(join(tmp, palmSource.local_path ?? ''))).toBe(true)

      // Digest markdown is original factual synthesis
      const digestMd = renderAnalyticalDigestMarkdown(palmSource, [])
      expect(digestMd).toContain('Original Analytical Digest')

      // Run 2 offline replay produces exact 0 diffs and 0 redundant staged files
      const run2 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline', dryRun: true, nowFn: () => now })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      expect(run2.staged.manifest.stagedFiles ?? []).toEqual([])
      for (const diff of run2.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('canonical repo model-cards offline replay emits 0 table diffs and 0 redundant stagedFiles', async () => {
    const adapter = createModelCardsAdapter()
    const run = await runAdapter(adapter, {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true
    })
    expect(run.status).toBe('completed')
    if (run.status !== 'completed') return
    expect(run.staged.manifest.stagedFiles ?? []).toEqual([])
    for (const diff of run.staged.tableDiffs) {
      expect(diff.added.length).toBe(0)
      expect(diff.updated.length).toBe(0)
    }
  })
})
