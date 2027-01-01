import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  AWS_PRICE_CUT_BLOG_URL,
  COREWEAVE_PRICING_URL,
  gpuSpotPricesAdapter,
  HASHRATE_INDEX_USED_GPU_URL,
  LAMBDA_PRICING_URL,
  mergeStagedRun,
  NEBIUS_PRICING_URL,
  parseCoreWeavePricingHtml,
  parseLambdaPricingHtml,
  parseNebiusPricingHtml,
  parseRunPodGraphql,
  parseSfComputeRealizedDiscountHtml,
  parseSiliconDataIndexHtml,
  parseVantageAwsInstanceHtml,
  parseVastOffers,
  RUNPOD_GRAPHQL_URL,
  runAdapter,
  SERVERBUYBACK_USED_GPU_URL,
  SF_COMPUTE_DISCOUNT_URL,
  SF_COMPUTE_TCV_URL,
  SILICON_DATA_BASE_URL,
  VANTAGE_AWS_EC2_BASE_URL,
  VAST_API_BASE_URL
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const COREWEAVE_FIXTURE = `
  <html><body>
    NVIDIA GB300 NVL72 On-Demand Price: Contact sales / Hour Spot Price: $30.76 / Hour
    NVIDIA GB200 NVL72 On-Demand Price: $55.08 / Hour Spot Price: $23.40 / Hour
    NVIDIA HGX B300 On-Demand Price: $150.40 / Hour Spot Price: $43.20 / Hour
    NVIDIA HGX B200 On-Demand Price: $115.04 / Hour Spot Price: $40.08 / Hour
    NVIDIA GH200 On-Demand Price: $6.50 / Hour Spot Price: $4.10 / Hour
    NVIDIA HGX H100 On-Demand Price: $64.56 / Hour Spot Price: $22.24 / Hour
    NVIDIA HGX H200 On-Demand Price: $65.12 / Hour Spot Price: $23.68 / Hour
    NVIDIA A100 On-Demand Price: $33.92 / Hour Spot Price: $11.04 / Hour
  </body></html>
`

const LAMBDA_FIXTURE = `
  <html><body>
    NVIDIA HGX B200 2 weeks – 1 year 16 $9.86 Talk to our team
    NVIDIA HGX B200 2 weeks – 1 year 64 $9.36 Talk to our team
    NVIDIA HGX B200 2 weeks – 1 year 256+ $8.87 Talk to our team
    NVIDIA H100 2 weeks – 1 year 16 $6.16 Talk to our team
    NVIDIA H100 2 weeks – 1 year 64 $5.85 Talk to our team
    NVIDIA H100 2 weeks – 1 year 256 $5.54 Talk to our team
    Plan VRAM/GPU vCPUs RAM STORAGE PRICE/GPU/HR*
    NVIDIA B300 SXM6 288 GB 208 2900 GiB 22 TiB SSD $9.50
    NVIDIA HGX B200 180 GB 208 2900 GiB 22 TiB SSD $7.69
    NVIDIA HGX H100 80 GB 208 1800 GiB 22 TiB SSD $4.59
    NVIDIA HGX A100 80 GB 240 1800 GiB 19.5 TiB SSD $3.19
    * Plus applicable sales tax
    Plan VRAM/GPU vCPUs RAM STORAGE PRICE/GPU/HR*
    NVIDIA B200 SXM6 180 GB 104 1440 GiB 11 TiB SSD $7.79
    NVIDIA H100 SXM 80 GB 104 900 GiB 11 TiB SSD $4.69
    * Plus applicable sales tax
    Plan VRAM/GPU vCPUs RAM STORAGE PRICE/GPU/HR*
    NVIDIA B200 SXM6 180 GB 52 720 GiB 5.5 TiB SSD $7.89
    * Plus applicable sales tax
    Plan VRAM/GPU vCPUs RAM STORAGE PRICE/GPU/HR*
    NVIDIA GH200 96 GB 64 432 GiB 4 TiB SSD $2.59
    NVIDIA H100 SXM 80 GB 26 225 GiB 2.75 TiB SSD $4.89
    NVIDIA H100 PCIe 80 GB 26 225 GiB 1 TiB SSD $3.79
    NVIDIA A100 PCIe 40 GB 30 225 GiB 512 GiB SSD $1.99
    * Plus applicable sales tax
  </body></html>
`

const NEBIUS_FIXTURE = `
  <html><body>
    NVIDIA HGX B300 24 346 from $0.99 $9.50
    NVIDIA HGX B200 20 224 from $0.99 $8.50
    NVIDIA HGX H200 16 200 from $0.79 $5.40
    NVIDIA HGX H100 16 200 from $0.79 $4.50
  </body></html>
`

const SILICON_DATA_FIXTURE = `
  <html><body>
    <script>self.__next_f.push([1,"{\\"points\\":[{\\"date\\":\\"2026-12-24\\",\\"price\\":3.08},{\\"date\\":\\"2026-12-25\\",\\"price\\":3.12}]}"])</script>
    <p>What is the current H100 rental price? The current H100 rental price is $2.53 per GPU-hour, based on SDH100RT.</p>
  </body></html>
`

const SF_COMPUTE_FIXTURE = `
  <html><body>
    average 25% realized discount off their compute price, via resale.
    For a customer who bought at $4.50/GPU/hr, that brings their realized price to $3.375/GPU/hr.
  </body></html>
`

describe('gpu-spot-prices parsers and offline replay', () => {
  test('parseVastOffers normalizes multi-GPU offers and preserves min <= p25 <= median', () => {
    const res = parseVastOffers(
      {
        offers: [
          { num_gpus: 2, dph_total: 8.0, min_bid: 6.0 },
          { num_gpus: 1, dph_total: 2.0, min_bid: 1.5 },
          { num_gpus: 4, dph_total: 20.0, min_bid: 12.0 },
          { num_gpus: 0, dph_total: 10.0, min_bid: 5.0 },
          { num_gpus: 1, dph_total: 0, min_bid: -1 }
        ]
      },
      '2026-12-26',
      { queryName: 'H100 SXM', gpuGeneration: 'H100', formFactor: 'SXM5-80GB', vramGb: 80 },
      'src-vast-ai-gpu-spot-2026'
    )
    expect(res.rawOfferCount).toBe(5)
    expect(res.droppedInvalid).toBe(2)
    expect(res.points.length).toBe(2)
    const od = res.points.find((p) => p.pricing_tier === 'on_demand')
    const sp = res.points.find((p) => p.pricing_tier === 'spot_interruptible')
    expect(od?.gpu_hourly_usd).toBe(4)
    expect(od?.gpu_hourly_p25_usd).toBe(3)
    expect(od?.gpu_hourly_min_usd).toBe(2)
    expect(od?.gpu_sample_size_n).toBe(3)
    expect(sp?.gpu_hourly_usd).toBe(3)
    expect(sp?.gpu_hourly_min_usd).toBe(1.5)
  })

  test('parseRunPodGraphql filters $0.50 unavailable-SKU sentinels and separates B300 AC/PC', () => {
    const res = parseRunPodGraphql(
      {
        data: {
          gpuTypes: [
            {
              id: 'AMD Instinct MI300X OAM',
              secureCloud: true,
              communityCloud: false,
              securePrice: 2.39,
              communityPrice: 0.5,
              lowestPrice: { minimumBidPrice: null }
            },
            {
              id: 'NVIDIA H200 NVL',
              secureCloud: true,
              communityCloud: false,
              securePrice: 3.79,
              communityPrice: 0.5,
              lowestPrice: { minimumBidPrice: null }
            },
            {
              id: 'NVIDIA B300 SXM6 AC',
              secureCloud: true,
              communityCloud: true,
              securePrice: 9.29,
              communityPrice: 6.94,
              lowestPrice: { minimumBidPrice: 5.5 }
            },
            {
              id: 'NVIDIA B300 SXM6 PC',
              secureCloud: true,
              communityCloud: false,
              securePrice: 9.29,
              communityPrice: 6.94,
              lowestPrice: { minimumBidPrice: null }
            },
            {
              id: 'NVIDIA RTX 4090',
              secureCloud: true,
              communityCloud: true,
              securePrice: 0.69,
              communityPrice: 0.34
            }
          ]
        }
      },
      '2026-12-26',
      'src-runpod-graphql-gpu-prices-2026'
    )
    expect(res.skippedUnmapped).toBe(1)
    expect(res.filteredSentinels).toBe(3)
    expect(res.points.some((p) => (p.gpu_hourly_usd ?? 99) < 0.75)).toBe(false)
    expect(res.points.some((p) => p.gpu_generation === 'B300' && p.gpu_form_factor === 'SXM6-AC-288GB')).toBe(true)
    expect(res.points.some((p) => p.gpu_generation === 'B300' && p.gpu_form_factor === 'SXM6-PC-288GB')).toBe(true)
    expect(res.points.some((p) => p.gpu_generation === 'MI300X' && p.pricing_tier === 'community_p2p')).toBe(false)
    expect(res.points.some((p) => p.gpu_generation === 'H200' && p.pricing_tier === 'community_p2p')).toBe(false)
  })

  test('parseCoreWeavePricingHtml divides node rates by 4/8/1 and handles Contact sales', () => {
    const pts = parseCoreWeavePricingHtml(COREWEAVE_FIXTURE, '2026-12-26', 'src-coreweave-cloud-pricing-2026')
    const gb300 = pts.filter((p) => p.gpu_generation === 'GB300')
    expect(gb300.length).toBe(1)
    expect(gb300[0]?.pricing_tier).toBe('spot_interruptible')
    expect(gb300[0]?.gpu_hourly_usd).toBe(7.69)

    const gb200Od = pts.find((p) => p.gpu_generation === 'GB200' && p.pricing_tier === 'on_demand')
    expect(gb200Od?.gpu_hourly_usd).toBe(13.77)
    expect(gb200Od?.gpu_count_per_unit).toBe(4)

    const h100Od = pts.find((p) => p.gpu_generation === 'H100' && p.pricing_tier === 'on_demand')
    const h100Sp = pts.find((p) => p.gpu_generation === 'H100' && p.pricing_tier === 'spot_interruptible')
    expect(h100Od?.gpu_hourly_usd).toBe(8.07)
    expect(h100Sp?.gpu_hourly_usd).toBe(2.78)

    const gh200 = pts.find((p) => p.gpu_generation === 'GH200' && p.pricing_tier === 'on_demand')
    expect(gh200?.gpu_hourly_usd).toBe(6.5)
    expect(gh200?.gpu_count_per_unit).toBe(1)
  })

  test('parseLambdaPricingHtml, parseNebiusPricingHtml, parseSiliconDataIndexHtml, parseSfCompute & Vantage work', () => {
    const lm = parseLambdaPricingHtml(LAMBDA_FIXTURE, '2026-12-26', 'src-lambda-cloud-pricing-2026')
    expect(lm.filter((p) => p.pricing_tier === 'reserved_cluster').length).toBe(6)
    expect(lm.some((p) => p.gpu_generation === 'B300' && p.gpu_hourly_usd === 9.5)).toBe(true)
    expect(
      lm.some((p) => p.gpu_generation === 'H100' && p.gpu_form_factor === 'PCIe-1x-80GB' && p.gpu_hourly_usd === 3.79)
    ).toBe(true)

    const nb = parseNebiusPricingHtml(NEBIUS_FIXTURE, '2026-12-26', 'src-nebius-cloud-pricing-2026')
    expect(nb.length).toBe(8)
    expect(nb.find((p) => p.gpu_generation === 'H100' && p.pricing_tier === 'spot_interruptible')?.gpu_hourly_usd).toBe(
      0.79
    )

    const sd = parseSiliconDataIndexHtml(
      SILICON_DATA_FIXTURE,
      'H100',
      'SDH100RT',
      80,
      'src-silicon-data-gpu-indices-2026'
    )
    expect(sd.length).toBe(3)
    expect(
      sd.find((p) => p.pricing_tier === 'market_index_blended' && p.observed_at === '2026-12-25')?.gpu_hourly_usd
    ).toBe(3.12)
    expect(sd.find((p) => p.pricing_tier === 'market_index_neocloud')?.gpu_hourly_usd).toBe(2.53)

    const sfc = parseSfComputeRealizedDiscountHtml(SF_COMPUTE_FIXTURE, 'src-sf-compute-realized-discount-2026-09')
    expect(sfc.length).toBe(2)
    expect(sfc[0]?.gpu_hourly_usd).toBe(4.5)
    expect(sfc[1]?.gpu_hourly_usd).toBe(3.375)

    const v = parseVantageAwsInstanceHtml('<html><body>$55.040 On Demand $30.191 Spot</body></html>')
    expect(v.onDemandNodeUsd).toBe(55.04)
    expect(v.spotNodeUsd).toBe(30.191)
  })

  test('runAdapter stages, merges, and replays offline with 0 diffs across future calendar dates', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-gpu-spot-'))
    const cacheDir = join(tmp, 'cache')
    const stagingDir = join(tmp, 'staging')
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      if (existsSync(join(REPO_ROOT, 'content'))) {
        cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      }
      // Strip canonical gpu-spot-prices fixture-date rows from temp copy so the test stays self-contained after merge
      const gpuSourceIds = new Set([
        'src-vast-ai-gpu-spot-2026',
        'src-runpod-graphql-gpu-prices-2026',
        'src-coreweave-cloud-pricing-2026',
        'src-lambda-cloud-pricing-2026',
        'src-nebius-cloud-pricing-2026',
        'src-silicon-data-gpu-indices-2026',
        'src-sf-compute-realized-discount-2026-09',
        'src-sf-compute-tcv-q3-2026',
        'src-aws-ec2-gpu-price-cut-2025-06',
        'src-vantage-aws-ec2-gpu-prices-2026',
        'src-hashrateindex-used-gpu-2026-04',
        'src-serverbuyback-used-gpu-2026-12'
      ])
      const ppPath = join(tmp, 'data', 'observations', 'pricing-perf.jsonl')
      const ppLines = readFileSync(ppPath, 'utf-8')
        .trim()
        .split('\n')
        .filter((l) => {
          const row = JSON.parse(l) as { pricing_kind?: string }
          return (row.pricing_kind ?? 'llm_api_token') === 'llm_api_token'
        })
      writeFileSync(ppPath, `${ppLines.join('\n')}\n`)
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter((l) => !gpuSourceIds.has((JSON.parse(l) as { source_id?: string }).source_id ?? ''))
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`)

      const fakeFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.startsWith(VAST_API_BASE_URL)) {
          return new Response(JSON.stringify({ offers: [{ num_gpus: 2, dph_total: 6.4, min_bid: 4.0 }] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          })
        }
        if (url === RUNPOD_GRAPHQL_URL) {
          return new Response(
            JSON.stringify({
              data: {
                gpuTypes: [
                  {
                    id: 'NVIDIA H100 80GB HBM3',
                    secureCloud: true,
                    communityCloud: true,
                    securePrice: 4.39,
                    communityPrice: 2.69,
                    lowestPrice: { minimumBidPrice: null }
                  },
                  {
                    id: 'AMD Instinct MI300X OAM',
                    secureCloud: true,
                    communityCloud: false,
                    securePrice: 2.39,
                    communityPrice: 0.5,
                    lowestPrice: { minimumBidPrice: null }
                  }
                ]
              }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (url === COREWEAVE_PRICING_URL) {
          return new Response(COREWEAVE_FIXTURE, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url === LAMBDA_PRICING_URL) {
          return new Response(LAMBDA_FIXTURE, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url === NEBIUS_PRICING_URL) {
          return new Response(NEBIUS_FIXTURE, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url.startsWith(SILICON_DATA_BASE_URL)) {
          return new Response(SILICON_DATA_FIXTURE, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url === SF_COMPUTE_DISCOUNT_URL) {
          return new Response(SF_COMPUTE_FIXTURE, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (
          url === SF_COMPUTE_TCV_URL ||
          url === AWS_PRICE_CUT_BLOG_URL ||
          url === HASHRATE_INDEX_USED_GPU_URL ||
          url === SERVERBUYBACK_USED_GPU_URL
        ) {
          return new Response('<html><body>ok</body></html>', { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url.startsWith(VANTAGE_AWS_EC2_BASE_URL)) {
          const body = url.endsWith('p5.48xlarge')
            ? '$55.040 On Demand $30.191 Spot'
            : url.endsWith('p5en.48xlarge')
              ? '$63.296 On Demand $42.039 Spot'
              : '$21.958 On Demand $13.722 Spot'
          return new Response(body, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        return new Response('not found', { status: 404 })
      }

      const run1 = await runAdapter(gpuSpotPricesAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'refresh',
        fetchFn: fakeFetch,
        nowFn: () => new Date('2026-12-26T14:20:00Z'),
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const merge1 = mergeStagedRun(tmp, run1.runId, { apply: true, stagingBaseDir: stagingDir })
      expect(merge1.ok).toBe(true)

      // Replay offline on a later date -> MUST emit exact 0 added / 0 updated / 0 conflicts
      const replay = await runAdapter(gpuSpotPricesAdapter, {
        rootDir: tmp,
        cacheDir,
        stagingBaseDir: stagingDir,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2027-01-15T00:00:00Z'),
        sleepFn: async () => {}
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      expect(replay.staged.manifest.status).toBe('ready')
      for (const tbl of replay.staged.manifest.tables) {
        expect(tbl.added).toBe(0)
        expect(tbl.updated).toBe(0)
        expect(tbl.conflicts).toBe(0)
        expect(tbl.schemaErrors).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
