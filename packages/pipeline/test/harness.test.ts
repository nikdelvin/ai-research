import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrismaScreeningLogSchema } from '@ai-research/schema'
import {
  AliasResolver,
  CacheMissError,
  HttpCacheClient,
  mergeStagedRun,
  PrismaTracker,
  RateLimiter,
  runAdapter,
  type SyncAdapter,
  sha256Hex,
  stageRun
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pipeline-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

describe('@ai-research/pipeline RateLimiter', () => {
  test('enforces minIntervalMs, maxConcurrent, penalize, and AbortSignal cancellation', async () => {
    let virtualTime = 1000
    const sleeps: number[] = []
    const limiter = new RateLimiter({
      overrides: { 'test-api': { minIntervalMs: 100, maxConcurrent: 2 } },
      nowFn: () => virtualTime,
      sleepFn: async (ms, signal) => {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
        sleeps.push(ms)
        virtualTime += ms
      }
    })

    let inFlight = 0
    let peakInFlight = 0
    const results = await Promise.all(
      [1, 2, 3, 4].map((id) =>
        limiter.schedule('test-api', async () => {
          inFlight += 1
          peakInFlight = Math.max(peakInFlight, inFlight)
          await Promise.resolve()
          inFlight -= 1
          return id
        })
      )
    )
    expect(results).toEqual([1, 2, 3, 4])
    expect(peakInFlight).toBeLessThanOrEqual(2)
    expect(sleeps.length).toBeGreaterThanOrEqual(2)

    // Penalize pushes the next allowed start forward
    const beforePenalty = sleeps.length
    limiter.penalize('test-api', 500)
    await limiter.schedule('test-api', async () => 'after-penalty')
    expect(sleeps[beforePenalty]).toBeGreaterThanOrEqual(500)

    // AbortSignal rejects queued waiter cleanly
    const holdRelease = await limiter.acquire('test-api')
    const holdRelease2 = await limiter.acquire('test-api')
    const ac = new AbortController()
    const queued = limiter.acquire('test-api', ac.signal)
    ac.abort(new Error('cancelled by caller'))
    await expect(queued).rejects.toThrow('cancelled by caller')
    holdRelease()
    holdRelease2()
  })
})

describe('@ai-research/pipeline HttpCacheClient (live local Bun.serve)', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''
  let flakyCount = 0
  let cacheHitTestCalls = 0
  let etagCalls = 0

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const url = new URL(req.url)
        if (url.pathname === '/flaky') {
          flakyCount += 1
          if (flakyCount === 1) {
            return new Response('rate limited', { status: 429, headers: { 'Retry-After': '1' } })
          }
          if (flakyCount === 2) {
            return new Response('upstream busy', { status: 503 })
          }
          return Response.json({ ok: true, attempts: flakyCount }, { headers: { ETag: '"v1"' } })
        }

        if (url.pathname === '/stable.json') {
          cacheHitTestCalls += 1
          return Response.json({ items: [1, 2, 3] }, { headers: { ETag: '"stable-v1"' } })
        }

        if (url.pathname === '/etag.json') {
          etagCalls += 1
          if (req.headers.get('if-none-match') === '"etag-42"') {
            return new Response(null, { status: 304, headers: { ETag: '"etag-42"' } })
          }
          return Response.json({ version: 42 }, { headers: { ETag: '"etag-42"' } })
        }

        if (url.pathname === '/sec-check.json') {
          return Response.json({ ua: req.headers.get('user-agent') })
        }

        if (url.pathname === '/rpc' && req.method === 'POST') {
          return req.text().then((raw) => {
            const parsed = JSON.parse(raw) as { pkg?: string; name?: string }
            return Response.json({ received: parsed, method: req.method })
          })
        }

        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('retries 429 Retry-After and 503, persists SHA-256 cache, reuses cache-first-today, handles 304 refresh & offline replay', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-http-'))
    const sleptMs: number[] = []
    let currentDay = new Date('2026-12-20T12:00:00Z')

    try {
      const rateLimiter = new RateLimiter({
        overrides: { 'test-provider': { minIntervalMs: 0, maxConcurrent: 4 } },
        sleepFn: async (ms) => {
          sleptMs.push(ms)
        }
      })
      const client = new HttpCacheClient({
        rootDir: tmp,
        rateLimiter,
        nowFn: () => currentDay,
        sleepFn: async (ms) => {
          sleptMs.push(ms)
        }
      })

      // 1. Retries 429 (Retry-After: 1 -> 1000ms) then 503, succeeds on attempt 3
      const flakyRes = await client.fetch({
        providerId: 'test-provider',
        url: `${baseUrl}/flaky`,
        slug: 'flaky-endpoint',
        baseBackoffMs: 50
      })
      expect(flakyRes.status).toBe(200)
      expect(flakyRes.cacheHit).toBe(false)
      expect(flakyRes.attempts).toBe(3)
      expect(flakyRes.json<{ ok: boolean }>().ok).toBe(true)
      expect(sleptMs).toContain(1000)
      expect(existsSync(flakyRes.filePath)).toBe(true)
      expect(existsSync(flakyRes.metaPath)).toBe(true)
      expect(sha256Hex(readFileSync(flakyRes.filePath))).toBe(flakyRes.sha256)

      // 2. Cache-first-today returns cached copy with zero additional HTTP calls
      const firstStable = await client.fetch({ providerId: 'test-provider', url: `${baseUrl}/stable.json` })
      const secondStable = await client.fetch({ providerId: 'test-provider', url: `${baseUrl}/stable.json` })
      expect(firstStable.cacheHit).toBe(false)
      expect(secondStable.cacheHit).toBe(true)
      expect(cacheHitTestCalls).toBe(1)

      // Tampering with cached file fails SHA-256 check and triggers fresh fetch
      writeFileSync(firstStable.filePath, '{"corrupted":true}', 'utf-8')
      const recovered = await client.fetch({ providerId: 'test-provider', url: `${baseUrl}/stable.json` })
      expect(recovered.cacheHit).toBe(false)
      expect(cacheHitTestCalls).toBe(2)
      expect(recovered.json<{ items: number[] }>().items).toEqual([1, 2, 3])

      // 3. Refresh mode sends If-None-Match and preserves cached bytes on HTTP 304
      const etagInitial = await client.fetch({ providerId: 'test-provider', url: `${baseUrl}/etag.json` })
      expect(etagInitial.status).toBe(200)
      currentDay = new Date('2026-12-24T12:00:00Z')
      const etagRefreshed = await client.fetch({
        providerId: 'test-provider',
        url: `${baseUrl}/etag.json`,
        mode: 'refresh'
      })
      expect(etagRefreshed.status).toBe(304)
      expect(etagRefreshed.cacheHit).toBe(true)
      expect(etagRefreshed.json<{ version: number }>().version).toBe(42)
      expect(etagCalls).toBe(2)

      // 4. Offline mode replays older 2026-12-20 cached partition on 2026-12-24 with zero network calls
      const offlineHit = await client.fetch({
        providerId: 'test-provider',
        url: `${baseUrl}/stable.json`,
        mode: 'offline'
      })
      expect(offlineHit.cacheHit).toBe(true)
      expect(offlineHit.json<{ items: number[] }>().items).toEqual([1, 2, 3])
      expect(cacheHitTestCalls).toBe(2)

      // Offline cache miss throws CacheMissError
      await expect(
        client.fetch({ providerId: 'test-provider', url: `${baseUrl}/never-cached.json`, mode: 'offline' })
      ).rejects.toBeInstanceOf(CacheMissError)

      // 5. SEC EDGAR requires SEC_EDGAR_USER_AGENT
      const secNoEnv = new HttpCacheClient({ rootDir: tmp, env: {} })
      await expect(secNoEnv.fetch({ providerId: 'sec-edgar-xbrl', url: `${baseUrl}/sec-check.json` })).rejects.toThrow(
        'SEC_EDGAR_USER_AGENT'
      )

      const secWithEnv = new HttpCacheClient({
        rootDir: tmp,
        env: { SEC_EDGAR_USER_AGENT: 'ai-research/0.1 (audit@example.org)' }
      })
      const secRes = await secWithEnv.fetch({ providerId: 'sec-edgar-xbrl', url: `${baseUrl}/sec-check.json` })
      expect(secRes.json<{ ua: string }>().ua).toBe('ai-research/0.1 (audit@example.org)')

      // 6. POST requests cache distinctly per body and replay offline without colliding
      const postBodyA = JSON.stringify({ pkg: 'tb', name: '4-1-0' })
      const postBodyB = JSON.stringify({ pkg: 'tb', name: '2-0' })
      const postA1 = await client.fetch({
        providerId: 'test-post',
        url: `${baseUrl}/rpc`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: postBodyA,
        slug: 'tb-4-1'
      })
      const postB1 = await client.fetch({
        providerId: 'test-post',
        url: `${baseUrl}/rpc`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: postBodyB,
        slug: 'tb-2-0'
      })
      expect(postA1.cacheHit).toBe(false)
      expect(postB1.cacheHit).toBe(false)
      expect(postA1.filePath).not.toBe(postB1.filePath)
      expect(postA1.json<{ received: { name: string } }>().received.name).toBe('4-1-0')
      expect(postB1.json<{ received: { name: string } }>().received.name).toBe('2-0')

      const postAOffline = await client.fetch({
        providerId: 'test-post',
        url: `${baseUrl}/rpc`,
        method: 'POST',
        body: postBodyA,
        mode: 'offline'
      })
      expect(postAOffline.cacheHit).toBe(true)
      expect(postAOffline.json<{ received: { name: string } }>().received.name).toBe('4-1-0')

      await expect(
        client.fetch({
          providerId: 'test-post',
          url: `${baseUrl}/rpc`,
          method: 'POST',
          body: JSON.stringify({ pkg: 'tb', name: 'missing' }),
          mode: 'offline'
        })
      ).rejects.toBeInstanceOf(CacheMissError)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})

describe('@ai-research/pipeline AliasResolver and PrismaTracker', () => {
  test('resolves exact aliases, case-insensitive aliases, canonical IDs, and surfaces ranked unresolved suggestions', () => {
    const resolver = AliasResolver.fromRootDir(REPO_ROOT)

    const exact = resolver.resolve('model', 'openrouter', 'openai/gpt-4o-2024-05-13')
    expect(exact.resolved).toBe(true)
    expect(exact.canonicalId).toBe('openai/gpt-4o-2024-05')
    expect(exact.matchKind).toBe('alias_exact')

    const ci = resolver.resolve('model', 'huggingface-hub', 'DEEPSEEK-AI/DEEPSEEK-R1')
    expect(ci.resolved).toBe(true)
    expect(ci.canonicalId).toBe('deepseek/deepseek-r1')
    expect(ci.matchKind).toBe('alias_case_insensitive')

    const canonicalExact = resolver.resolve('model', 'epoch-models', 'openai/o3')
    expect(canonicalExact.resolved).toBe(true)
    expect(canonicalExact.matchKind).toBe('canonical_exact')

    const canonicalNorm = resolver.resolve('model', 'epoch-models', 'OpenAI_O3')
    expect(canonicalNorm.resolved).toBe(true)
    expect(canonicalNorm.canonicalId).toBe('openai/o3')
    expect(canonicalNorm.matchKind).toBe('canonical_normalized')

    // Unresolved near-match is NEVER auto-linked; surfaces ranked suggestions and increments occurrences
    const miss1 = resolver.resolve('model', 'openrouter', 'openai/gpt-4o-mini-2024-07')
    const miss2 = resolver.resolve('model', 'openrouter', 'openai/gpt-4o-mini-2024-07')
    expect(miss1.resolved).toBe(false)
    expect(miss1.canonicalId).toBeNull()
    expect(miss1.suggestions.length).toBeGreaterThan(0)
    expect(miss1.suggestions[0]?.canonicalId.startsWith('openai/gpt-4o')).toBe(true)
    expect(miss2.resolved).toBe(false)

    const unresolved = resolver.getUnresolved()
    expect(unresolved.length).toBe(1)
    expect(unresolved[0]?.occurrences).toBe(2)
  })

  test('PrismaTracker emits schema-valid logs and flags accounting mismatches', () => {
    const clean = new PrismaTracker({
      sweepId: 'sweep-clean-2026-12-24',
      paperId: 'paper_1',
      databasesQueried: ['epoch-models'],
      searchQueryExact: 'GET https://epoch.ai/data/notable_ai_models.csv',
      rootDir: REPO_ROOT
    })
    clean.recordIdentified(100)
    clean.recordDeduplicated(15)
    clean.recordScreened(85)
    clean.recordExcluded('derivative_finetune', 10)
    clean.recordExcluded('out_of_timeframe', 5)
    clean.recordIncluded(70)
    const finalizedClean = clean.finalize()
    expect(PrismaScreeningLogSchema.safeParse(finalizedClean.log).success).toBe(true)
    expect(finalizedClean.warnings.length).toBe(0)
    expect(finalizedClean.log.git_sha.length).toBeGreaterThanOrEqual(7)

    const mismatched = new PrismaTracker({
      sweepId: 'sweep-mismatch-2026-12-24',
      paperId: 'paper_1',
      databasesQueried: ['openrouter'],
      searchQueryExact: 'GET /api/v1/models',
      gitSha: 'abc1234'
    })
    mismatched.recordIdentified(50)
    mismatched.recordDeduplicated(5)
    mismatched.recordScreened(40) // mismatch: 50 - 5 = 45 != 40
    mismatched.recordIncluded(35) // mismatch: 40 - 0 != 35
    const finalizedMismatch = mismatched.finalize()
    expect(finalizedMismatch.warnings.length).toBe(2)
  })
})

describe('@ai-research/pipeline staging, policy guards, runAdapter, and mergeStagedRun', () => {
  test('blocks anti-contamination keys, non-permissive snapshots, append-only mutations, and cross-tier collisions', () => {
    const tmp = makeTempWorkspace()
    try {
      const basePrisma = new PrismaTracker({
        sweepId: 'sweep-guard-test',
        paperId: 'paper_1',
        databasesQueried: ['test'],
        searchQueryExact: 'test',
        gitSha: 'deadbeef'
      }).finalize().log

      // 1. Contaminated eval row + non-permissive snapshot source -> has_errors
      const badStage = stageRun({
        rootDir: tmp,
        runId: 'run-guard-errors',
        adapterId: 'test',
        providerId: 'test',
        prismaLog: basePrisma,
        tables: {
          evals: [
            {
              obs_id: 'obs-contaminated',
              model_id: 'openai/o3',
              benchmark_id: 'bench/glue',
              benchmark_version: '1.0',
              score: 95.0,
              harness_name: 'test-harness',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-test',
              raw_prompt: 'FORBIDDEN LEAKED PROMPT'
            }
          ],
          sources: [
            {
              source_id: 'src-proprietary-illegal',
              source_kind: 'lab_blog',
              title: 'Closed Blog',
              authors_or_org: 'ClosedLab',
              published_at: '2026-12-01',
              captured_at: '2026-12-24T00:00:00Z',
              canonical_url: 'https://example.com/blog',
              license_spdx: 'Proprietary',
              storage_mode: 'full_markdown_snapshot'
            }
          ]
        }
      })
      expect(badStage.manifest.status).toBe('has_errors')
      expect(badStage.tableDiffs.find((d) => d.table === 'evals')?.schemaErrors.length).toBe(1)
      expect(badStage.tableDiffs.find((d) => d.table === 'sources')?.schemaErrors.length).toBe(1)

      const refusedMerge = mergeStagedRun(tmp, 'run-guard-errors', { apply: true })
      expect(refusedMerge.ok).toBe(false)
      expect(refusedMerge.applied).toBe(false)

      // 2. Append-only immutability guard & cross-tier collision guard
      const evalRow = {
        obs_id: 'obs-immutable-1',
        model_id: 'openai/o3',
        benchmark_id: 'bench/glue',
        benchmark_version: '1.0',
        score: 88.5,
        harness_name: 'lm-eval',
        elicitation_mode: 'zero_shot',
        source_type: 'independent',
        observed_at: '2026-12-24',
        source_id: 'src-valid-1'
      }
      const sourceRow = {
        source_id: 'src-valid-1',
        source_kind: 'dataset',
        title: 'Fixture Eval Dataset',
        authors_or_org: 'Test Suite',
        published_at: '2026-12-20',
        captured_at: '2026-12-24T00:00:00Z',
        canonical_url: 'https://example.com/dataset',
        license_spdx: 'CC-BY-4.0',
        storage_mode: 'metadata_only'
      }
      const initialStage = stageRun({
        rootDir: tmp,
        runId: 'run-initial',
        adapterId: 'test',
        providerId: 'test',
        prismaLog: basePrisma,
        tables: { sources: [sourceRow], evals: [evalRow] }
      })
      expect(initialStage.manifest.status).toBe('ready')
      const applied = mergeStagedRun(tmp, 'run-initial', { apply: true })
      expect(applied.ok).toBe(true)
      expect(applied.applied).toBe(true)

      // Re-staging identical row is an idempotent unchanged skip
      const repeatStage = stageRun({
        rootDir: tmp,
        runId: 'run-repeat',
        adapterId: 'test',
        providerId: 'test',
        prismaLog: basePrisma,
        tables: { evals: [evalRow] },
        dryRun: true
      })
      expect(repeatStage.manifest.status).toBe('ready')
      expect(repeatStage.tableDiffs[0]?.unchangedCount).toBe(1)
      expect(repeatStage.tableDiffs[0]?.added.length).toBe(0)

      // Mutating existing append_only obs_id + colliding models_tier2 with Tier-1 models.yaml -> has_conflicts
      const conflictStage = stageRun({
        rootDir: tmp,
        runId: 'run-conflict',
        adapterId: 'test',
        providerId: 'test',
        prismaLog: basePrisma,
        tables: {
          evals: [{ ...evalRow, score: 99.9 }],
          models_tier2: [
            {
              id: 'google-deepmind/transformer-2017',
              family_id: 'transformer',
              org_id: 'google-deepmind',
              era_id: 'epoch-0-foundations',
              tier: 2,
              name: 'Duplicate Tier-1 Model',
              release_date: '2017-06-12',
              modality_class: 'llm_text',
              input_modalities: ['text'],
              output_modalities: ['text'],
              openness_level: 'L4_fully_open_science',
              license_spdx: 'Apache-2.0'
            }
          ]
        }
      })
      expect(conflictStage.manifest.status).toBe('has_conflicts')
      expect(conflictStage.tableDiffs.find((d) => d.table === 'evals')?.conflicts[0]?.reason).toBe(
        'append_only_mutation'
      )
      expect(conflictStage.tableDiffs.find((d) => d.table === 'models_tier2')?.conflicts[0]?.reason).toBe(
        'cross_tier_model_collision'
      )
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('executes full runAdapter -> staging -> dry-run merge -> apply merge + upsert diff + env skip', async () => {
    const tmp = makeTempWorkspace()
    const fixtureServer = Bun.serve({
      port: 0,
      fetch() {
        return Response.json({
          records: [
            { external_model: 'openai/gpt-4o-2024-05-13', score: 91.2 },
            { external_model: 'openai/gpt-4o-mini-2024-07', score: 82.0 }
          ]
        })
      }
    })

    try {
      const envGatedAdapter: SyncAdapter = {
        id: 'env-gated-test',
        providerId: 'artificial-analysis',
        description: 'Requires optional API key',
        ring: '1A',
        paperId: 'paper_1',
        requiredEnvVars: ['ARTIFICIAL_ANALYSIS_API_KEY'],
        run: async () => ({ tables: {} })
      }
      const skipped = await runAdapter(envGatedAdapter, { rootDir: tmp, env: {} })
      expect(skipped.status).toBe('skipped_missing_env')
      if (skipped.status === 'skipped_missing_env') {
        expect(skipped.missingEnvVars).toEqual(['ARTIFICIAL_ANALYSIS_API_KEY'])
      }

      const fixtureUrl = `http://127.0.0.1:${fixtureServer.port}/evals.json`
      const fixtureAdapter: SyncAdapter = {
        id: 'fixture-evals',
        providerId: 'openrouter',
        description: 'End-to-end fixture adapter',
        ring: '1A',
        paperId: 'paper_1',
        run: async (ctx) => {
          const res = await ctx.http.fetch({ providerId: 'openrouter', url: fixtureUrl, slug: 'fixture-evals' })
          const body = res.json<{ records: { external_model: string; score: number }[] }>()
          ctx.prisma.recordIdentified(body.records.length)
          ctx.prisma.recordScreened(body.records.length)

          const evals: unknown[] = []
          for (const rec of body.records) {
            const resolved = ctx.aliases.resolve('model', 'openrouter', rec.external_model)
            if (!resolved.resolved) {
              ctx.prisma.recordExcluded('unresolved_entity', 1)
              continue
            }
            ctx.prisma.recordIncluded(1)
            evals.push({
              obs_id: `obs-fixture-${resolved.canonicalId.replace('/', '-')}`,
              model_id: resolved.canonicalId,
              benchmark_id: 'bench/glue',
              benchmark_version: '1.0',
              score: rec.score,
              harness_name: 'fixture-harness',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-fixture-evals-2026'
            })
          }

          return {
            searchQueryExact: `GET ${fixtureUrl}`,
            tables: {
              sources: [
                {
                  source_id: 'src-fixture-evals-2026',
                  source_kind: 'dataset',
                  title: 'Fixture Evals Snapshot',
                  authors_or_org: 'OpenRouter Fixture',
                  published_at: '2026-12-24',
                  captured_at: '2026-12-24T12:00:00Z',
                  canonical_url: fixtureUrl,
                  license_spdx: 'CC-BY-4.0',
                  storage_mode: 'metadata_only',
                  content_sha256: res.sha256
                }
              ],
              models_tier2: [
                {
                  id: 'openai/gpt-4o-mini-2024-07',
                  family_id: 'gpt',
                  org_id: 'openai',
                  era_id: 'epoch-3-omni-open-convergence',
                  tier: 2,
                  name: 'GPT-4o mini',
                  release_date: '2024-07-18',
                  modality_class: 'omni_multimodal',
                  input_modalities: ['text', 'image'],
                  output_modalities: ['text'],
                  openness_level: 'L0_closed_api',
                  license_spdx: 'Proprietary',
                  context_window_tokens: 128000
                }
              ],
              aliases: [
                {
                  canonical_id: 'openai/gpt-4o-mini-2024-07',
                  entity_type: 'model',
                  provider_id: 'openrouter',
                  external_id: 'openai/gpt-4o-mini-2024-07-18'
                }
              ],
              evals
            }
          }
        }
      }

      const run = await runAdapter(fixtureAdapter, {
        rootDir: tmp,
        runId: '20261224T120000Z_fixture-evals',
        nowFn: () => new Date('2026-12-24T12:00:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      expect(run.staged.manifest.cacheArtifacts.length).toBe(1)
      expect(run.staged.manifest.unresolvedAliasCount).toBe(1)
      expect(run.staged.reportMarkdown).toContain('PRISMA-AI Screening Funnel')
      expect(run.staged.reportMarkdown).toContain('Unresolved External Identifiers')
      expect(existsSync(join(tmp, 'staging/20261224T120000Z_fixture-evals/report.md'))).toBe(true)

      // Dry-run merge touches zero files
      const evalsBefore = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
      const dryMerge = mergeStagedRun(tmp, run.runId, { apply: false })
      expect(dryMerge.ok).toBe(true)
      expect(dryMerge.applied).toBe(false)
      expect(dryMerge.prismaAction).toBe('added')
      expect(readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')).toBe(evalsBefore)

      // Apply merge writes JSONL, YAML (aliases), and prisma_logs cleanly
      const applied = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(applied.ok).toBe(true)
      expect(applied.applied).toBe(true)
      expect(readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')).toContain('obs-fixture-openai-gpt-4o')
      expect(readFileSync(join(tmp, 'data/registries/aliases.yaml'), 'utf-8')).toContain(
        'openai/gpt-4o-mini-2024-07-18'
      )
      expect(readFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), 'utf-8')).toContain('sweep-20261224t120000z')

      // Upsert diff on models_tier2 updates context_window_tokens cleanly
      const upsertStage = stageRun({
        rootDir: tmp,
        runId: '20261224T130000Z_upsert-model',
        adapterId: 'fixture-evals',
        providerId: 'openrouter',
        prismaLog: new PrismaTracker({
          sweepId: 'sweep-upsert-model',
          paperId: 'paper_1',
          databasesQueried: ['openrouter'],
          searchQueryExact: 'upsert-check',
          gitSha: 'abc1234'
        }).finalize().log,
        tables: {
          models_tier2: [
            {
              id: 'openai/gpt-4o-mini-2024-07',
              family_id: 'gpt',
              org_id: 'openai',
              era_id: 'epoch-3-omni-open-convergence',
              tier: 2,
              name: 'GPT-4o mini (Verified)',
              release_date: '2024-07-18',
              modality_class: 'omni_multimodal',
              input_modalities: ['text', 'image'],
              output_modalities: ['text'],
              openness_level: 'L0_closed_api',
              license_spdx: 'Proprietary',
              context_window_tokens: 200000
            }
          ]
        }
      })
      expect(upsertStage.manifest.status).toBe('ready')
      expect(upsertStage.tableDiffs[0]?.updated.length).toBe(1)
      expect(upsertStage.reportMarkdown).toContain('128000')
      expect(upsertStage.reportMarkdown).toContain('200000')
      const upsertApplied = mergeStagedRun(tmp, '20261224T130000Z_upsert-model', { apply: true })
      expect(upsertApplied.ok).toBe(true)
      expect(readFileSync(join(tmp, 'data/registries/models-tier2.jsonl'), 'utf-8')).toContain('200000')
    } finally {
      fixtureServer.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
