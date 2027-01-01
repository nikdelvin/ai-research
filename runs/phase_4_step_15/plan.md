# Implementation Plan — `P4.15` (Live GPU Spot-Rental & Secondary Salvage-Value Decay (Empirical Depreciation Proof))

## Goal Description
Build and run zero-auth Adapter `#39` (`gpu-spot-prices`) to ingest live multi-tier GPU rental, spot/preemptible, market-index, and primary-cited historical/secondary-hardware pricing across `A100`, `H100`, `H200`, `B200`/`GB200`, `B300`/`GB300`, `GH200`, and `MI300X` architectures into `data/observations/pricing-perf.jsonl` (`append_only`, keeping the **`55`-table `DATASET_MANIFEST`** and zero mutations to the existing `2,598` Ring 1A LLM API token rows). Extend `PricingPerformancePointSchema` additively with a `pricing_kind` discriminator, nullable `model_id`, and `13` GPU fields; isolate Ring 1A consumers (`v_model_coverage_inventory`, `ring1a-analysis.ts`, Pass `4d`) strictly to `llm_api_token`; register provider `gpu-spot-prices` (`55 → 56`) and `5` orgs (`168 → 173`); enforce `7` cross-field invariants via `validator.ts` **Pass `4z`**; add SQLite view **#33 `v_gpu_spot_depreciation`** (**`34` JSON exports** = `33` views + `summary.json`); author the SQLite-anchored 7-section Ring 2 empirical dossier **`content/macro/gpu-spot-depreciation-empirical.md`**; and append Paper VIII **Finding #50** (`find-gpu-spot-rebound-front-loaded-cash-yield-and-neocloud-vs-hyperscaler-depreciation-split-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Ingest open cloud/neocloud spot-rental pricing (`Vast.ai`, `RunPod`, `Lambda`, `CoreWeave`, `SF Compute` & secondary hardware auctions) across `A100`, `H100`, `H200`, and `B200`/`GB200` generations to empirically measure actual GPU cash-yield & salvage-value decay vs. hyperscalers' 5–6 year accounting depreciation schedules.

---

## Locked Decisions From `grill.md`
- **`P4.15-Q1` (Additive `PricingPerformancePointSchema` & Ring 1A Isolation)**: Keep `DATASET_MANIFEST.length === 55` and `TABLE_WRITE_POLICY.pricing_perf = 'append_only'`; extend `PricingPerformancePointSchema` (`packages/schema/src/core.ts`) additively with `pricing_kind: z.enum(['llm_api_token', 'gpu_cloud_rental', 'gpu_secondary_hardware']).default('llm_api_token')`, widen `model_id` to `NamespacedIdSchema.nullable().default(null)`, and add `13` nullable/defaulted GPU fields (`gpu_generation`, `gpu_form_factor`, `gpu_count_per_unit`, `vram_gb_per_gpu`, `pricing_tier`, `gpu_hourly_usd`, `gpu_hourly_p25_usd`, `gpu_hourly_min_usd`, `gpu_sample_size_n`, `gpu_secondary_price_usd`, `hardware_age_months`, `evidence_tier`, `pricing_notes`); export `PricingPerformancePointInput = z.input<typeof PricingPerformancePointSchema>` for `openrouter.ts`, `models-dev.ts`, `litellm-history.ts`, and `artificial-analysis.ts`; scope `v_model_coverage_inventory` (`db-builder.ts`) and `ring1a-analysis.ts` (`pricingPointsTotal` + cost-deflation query) strictly to `pricing_kind = 'llm_api_token'`; keep `pricing_perf` out of FTS5 `searchFields`.
- **`P4.15-Q2` (Zero-Auth Adapter `#39` `gpu-spot-prices` & Provenance)**: Register provider `gpu-spot-prices` (`Tier A3`, `Ring 2`, `auth_mode: none`) in `data/registries/providers.yaml` (`55 → 56`), `packages/pipeline/src/rate-limiter.ts`, and `packages/pipeline/src/index.ts` (`ADAPTER_REGISTRY` `#39`); append `5` orgs (`vast-ai`, `runpod`, `lambda`, `sf-compute`, `silicon-data`) to `data/registries/orgs.yaml` (`168 → 173`, preserving YAML comments). Build `packages/pipeline/src/adapters/gpu-spot-prices.ts` covering Vast.ai REST API, RunPod GraphQL `POST` (strictly gated on `secureCloud === true` / `communityCloud === true` to block `$0.50` sentinels), CoreWeave (`8`/`4`/`1` GPU divisor), Lambda On-Demand & reserved clusters, Nebius On-Demand & preemptible floors, Silicon Data 30-day RSC daily JSON (`180` daily blended points + `5` Neocloud FAQ readings), SF Compute public `/news/realized-discount` disclosures (`$4.50 → $3.375`, `-25%` resale discount — never bypassing auth-gated `/pricing` or `/markets`), and an embedded primary-cited historical/secondary-hardware benchmark layer (AWS June 2025 `-44%` `p5.48xlarge` cut with live-verified non-404 URL, Epoch `chip_cost_usd` MSRP baselines, and `E4`/`E2`-tiered `A100`/`H100` secondary loose/server resale bands — zero eBay CAPTCHA scraping). Guarantee `0`-diff `append_only` offline replay with deterministic `point_id`s.
- **`P4.15-Q3` (3-Layer Unit-Economics & Bidirectional Depreciation Methodology)**: Triangulate live GPU rows against `P4.04` `chip_supply` (`chip_cost_usd`, `chip_tdp_watts`, `unit_h100e`) and `P4.12`/`P4.14` GAAP useful lives + CoreWeave `7%–15%` DDTL debt across (1) compute-normalized `$/H100e-hr`, (2) net cash-yield & payback sensitivity (`60%/75%/85%` utilization, `1.40×` OEM system cost, `TDP × 1.40 host × PUE 1.30 × $0.08–$0.12/kWh` power + `$0.20–$0.40/GPU-hr` colo/ops, contrasting hyperscaler `6%–8%` WACC vs. levered neocloud `9%–15%` DDTL facing CoreWeave's `-57.5%` to `-71.3%` On-Demand→Spot cliff), and (3) bidirectional refutation of both naive "Year-4 `$0`" bear claims (6.5-yr-old `A100` rents `$0.79–$2.19/hr`, late-2026 `H100` rebound) and naive "6-yr straight-line risk-free" bull claims (front-loaded declining-balance yield, `-44%` AWS `p5` repricing, Amazon `6 → 5 yr` reversal).
- **`P4.15-Q4` (SQLite View #33, Ring 2 Dossier & Finding #50)**: Add SQLite view **#33 `v_gpu_spot_depreciation`** (`dist/views/`: `33 → 34` JSON exports); author 7-section SQLite-anchored Ring 2 empirical dossier `content/macro/gpu-spot-depreciation-empirical.md` (with explicit Non-Investment-Advice notice); append Paper VIII **Finding #50** (`find-gpu-spot-rebound-front-loaded-cash-yield-and-neocloud-vs-hyperscaler-depreciation-split-2026`, `finding_kind: 'empirical_law'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience` & `mech-deflation-capex-margin-squeeze`).
- **`P4.15-Q5` (Mechanical CI Gate `Pass 4z` + Scoped `Pass 4d` & Tests)**: Scope `validator.ts` **Pass `4d`** strictly to `pricing_kind === 'llm_api_token'` (requiring `model_id !== null` and null GPU fields); add **Pass `4z`** enforcing `7` invariants on GPU rows; add `packages/pipeline/test/gpu-spot-prices.test.ts`, `8` negative validator tests (`7` Pass `4z` + `1` Pass `4d`) and `viewsWritten.length` `33 → 34` in `packages/cli/test/pipeline.test.ts`, and schema tests in `packages/schema/test/schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Academic Neutrality**: Ring 2 GPU depreciation and cloud payback modeling is strictly academic economic research anchored in public APIs, vendor pricing sheets, Epoch AI `chip_supply`, and audited SEC filings.
  - **SPDX Snapshot Allowlist & Zero Auth/CAPTCHA Bypass**: Set `storage_mode: 'metadata_only'` on all vendor pricing/index/article `PrimarySource` rows (real SHA-256 of cached HTTP-200 bodies under `.cache/raw/gpu-spot-prices/<YYYY-MM-DD>/`). NEVER bypass `sfcompute.com/pricing` or `/markets` (`hosted-authkit`), eBay anti-bot CAPTCHAs, or WAFs; never fabricate secondary auction IDs or synthetic hashes.
  - **Append-Only Temporal Immutability**: `pricing_perf`, `prisma_logs`, and `synthesis_findings` are `append_only`. Issue deterministic dated `point_id`s and leave all `2,598` existing LLM API token rows untouched.
- **Verified Upstream Quirks (`AGENTS.md` §6 + Tick 1 Probes)**:
  1. **RunPod GraphQL `$0.50` Unavailable Sentinel**: `POST https://api.runpod.io/graphql` returns `communityPrice: 0.5` on SKUs with `communityCloud: false` (e.g., `MI300X`, `H200 NVL`). Strictly emit Secure rows only when `secureCloud === true && securePrice > 0` and Community rows only when `communityCloud === true && communityPrice > 0`. `HttpCacheClient` natively caches `POST` requests by `body_sha256`.
  2. **CoreWeave Per-Node Pricing**: `https://www.coreweave.com/pricing` lists node-level On-Demand and Spot rates (`HGX` = `8` GPUs, `GB200/GB300 NVL72` = `4` GPUs per instance footnote `^1`, `GH200` = `1` GPU); divide node rates strictly by verified `gpu_count_per_unit` to store normalized per-GPU-hour prices.
  3. **Vast.ai Per-GPU Normalization**: `GET https://console.vast.ai/api/v0/bundles/?q=...` returns `dph_total` and `min_bid` for the whole offer (`num_gpus` cards); divide strictly by `Math.max(1, num_gpus)` before computing median, `p25`, and `min`.
  4. **Silicon Data Next.js RSC Embedded Series**: `https://www.silicondata.com/products/silicon-index/{a100,h100,h200,b200,b300,mi300x}` embeds a 30-day rolling daily JSON array (`points: [{date, price}]`, `2026-11-26..2026-12-25` at probe time) inside `self.__next_f.push([1,"..."])` plus FAQ Neocloud sub-index readings. Parse the unescaped RSC chunk deterministically without brittle regex hacks over HTML tags.
  5. **AWS June 2025 `p5` Announcement URL**: The guessed slug `https://aws.amazon.com/about-aws/whats-new/2025/06/aws-reduces-prices-up-to-45-percent-nvidia-gpu-instances/` returned **`HTTP 404`**. In Tick 2, resolve and live-verify an **`HTTP 200`** official AWS announcement URL (e.g., via `aws.amazon.com` search or `search_web` target URL) before committing `sources.jsonl` — never commit a `404` URL.
  6. **SF Compute Auth Gate**: `/pricing` and `/markets` serve `hosted-authkit` login HTML; use ONLY public `sfcompute.com/index.md`, `/news/realized-discount`, and `/news/tcv-q3-2026` (`HTTP 200`).
  7. **YAML Comment Preservation**: Preserve all section header comments in `data/registries/orgs.yaml` and `data/registries/providers.yaml`.

---

## Proposed Changes

### Component 1 — Schema, Adapter `#39` & Pipeline Tests (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/core.ts`
- Extend `PricingPerformancePointSchema` strictly additively (keeping all existing `12` field names & defaults backward-compatible for `2,598` LLM rows):
  - `pricing_kind: z.enum(['llm_api_token', 'gpu_cloud_rental', 'gpu_secondary_hardware']).default('llm_api_token')`
  - Widen `model_id: NamespacedIdSchema.nullable().default(null)` (enforced non-null for `llm_api_token` by Pass `4d`).
  - Add `13` nullable/defaulted GPU fields:
    - `gpu_generation: z.enum(['A100', 'H100', 'H200', 'GH200', 'B200', 'GB200', 'B300', 'GB300', 'MI300X']).nullable().default(null)`
    - `gpu_form_factor: z.string().min(1).nullable().default(null)` (e.g., `'SXM4-80GB'`, `'PCIe-80GB'`, `'SXM5-80GB'`, `'NVL-94GB'`, `'SXM-141GB'`, `'HGX-8x'`, `'NVL72'`, `'blended'`)
    - `gpu_count_per_unit: z.number().int().positive().nullable().default(null)`
    - `vram_gb_per_gpu: z.number().int().positive().nullable().default(null)`
    - `pricing_tier: z.enum(['on_demand', 'spot_interruptible', 'community_p2p', 'reserved_1y', 'reserved_cluster', 'market_index_blended', 'market_index_neocloud', 'resale_secondary_card', 'resale_secondary_server', 'msrp_new_chip']).nullable().default(null)`
    - `gpu_hourly_usd: z.number().positive().nullable().default(null)`
    - `gpu_hourly_p25_usd: z.number().positive().nullable().default(null)`
    - `gpu_hourly_min_usd: z.number().positive().nullable().default(null)`
    - `gpu_sample_size_n: z.number().int().positive().nullable().default(null)`
    - `gpu_secondary_price_usd: z.number().positive().nullable().default(null)`
    - `hardware_age_months: z.number().int().nonnegative().nullable().default(null)`
    - `evidence_tier: EvidenceTierSchema.nullable().default(null)`
    - `pricing_notes: z.string().min(1).nullable().default(null)`
- Export `export type PricingPerformancePointInput = z.input<typeof PricingPerformancePointSchema>`.
- Keep `DATASET_MANIFEST.length === 55` and leave `pricing_perf` without `searchFields` in `packages/schema/src/manifest.ts`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests for: (a) legacy LLM API row defaulting `pricing_kind: 'llm_api_token'` with null GPU fields; (b) `gpu_cloud_rental` row with `model_id: null`; (c) `gpu_secondary_hardware` row with `gpu_secondary_price_usd`.
- Add negative tests rejecting invalid `pricing_kind`, invalid `gpu_generation`, invalid `pricing_tier`, and non-positive `gpu_hourly_usd` / `gpu_secondary_price_usd`.

#### [MODIFY] `packages/pipeline/src/adapters/{openrouter,models-dev,litellm-history,artificial-analysis}.ts`
- Type-only update (1–2 lines per file): import `PricingPerformancePointInput` and annotate `pricingPoints` / `pricingPerf` arrays as `PricingPerformancePointInput[]` so zero runtime behavior changes and all 4 Ring 1A adapters maintain exact `0`-diff offline replay.

#### [NEW] `packages/pipeline/src/adapters/gpu-spot-prices.ts`
- Export `gpuSpotPricesAdapter` (`id: 'gpu-spot-prices'`, `providerId: 'gpu-spot-prices'`, `ring: '2'`, `paperId: 'paper_3'`, zero required env vars) plus pure, directly unit-testable parsers:
  - `parseVastOffers(json, observedAt, gpuLabel, formFactor, vramGb)` — normalizes `dph_total / num_gpus` (median, `p25`, `min`, `n`) as `on_demand` and `min_bid / num_gpus` (median, `p25`, `min`, `n`) as `spot_interruptible`; drops offers with non-positive prices or `num_gpus < 1`.
  - `parseRunPodGraphql(json, observedAt)` — maps `A100`/`H100`/`H200`/`B200`/`B300`/`MI300X` SKUs; emits `on_demand` strictly if `secureCloud === true && securePrice > 0` and `community_p2p` strictly if `communityCloud === true && communityPrice > 0` (filtering `$0.50` unavailable-SKU sentinels); also emits `spot_interruptible` only if `lowestPrice.minimumBidPrice` is positive and `>= 0.75`.
  - `parseCoreWeavePricingHtml(html, observedAt)` — extracts instance rows (`GB300 NVL72`, `GB200 NVL72`, `HGX B300`, `HGX B200`, `GH200`, `HGX H100`, `HGX H200`, `A100 80GB`) and divides node On-Demand & Spot rates by verified GPU count (`4`, `8`, or `1`).
  - `parseLambdaPricingHtml(html, observedAt)` — extracts On-Demand (`A100 40GB`, `A100 80GB`, `H100 SXM 8x/1x`, `GH200`, `B200 8x/4x`, `B300 8x`) and 2wk–1yr reserved cluster quotes (`H100` `16/64/256`, `B200` `16/64/256+`).
  - `parseNebiusPricingHtml(html, observedAt)` — extracts On-Demand and preemptible floor rates (`H100`, `H200`, `B200`, `B300`).
  - `parseSiliconDataIndexHtml(html, gpuGeneration, ticker)` — unescapes Next.js RSC `self.__next_f.push([1,"..."])` chunks, extracts the 30-day `points: [{date, price}]` array (`market_index_blended`) plus the FAQ Neocloud sub-index reading (`market_index_neocloud`, anchored to `asOf` date).
  - `parseSfComputeRealizedDiscountHtml(html)` — extracts published headline list price (`$4.50`) and realized net price after resale (`$3.375`, `-25%` avg discount, `observed_at: '2026-09-09'`).
- Include deterministic embedded primary-cited historical & secondary-hardware benchmark layer (zero fabricated auction IDs; each citing its own live-verified `PrimarySource` row):
  - AWS `p5.48xlarge` (`H100`) pre-cut vs. post-June-2025 `-44%` On-Demand price (`~$9.10–$9.80` → `$6.88/GPU-hr`, verified exact figures from live HTTP-200 AWS source fetched in Tick 2).
  - Epoch AI `chip_cost_usd` MSRP new-chip baselines (`A100 $12,000`, `H100 $25,000`, `B200 $37,000`, `B300 $43,000`, `msrp_new_chip`, `E5_STRUCTURAL_ESTIMATE` citing existing `P4.04` Epoch source ID — verify exact `source_id` in `chip_supply`).
  - Secondary resale market bands (`A100`/`H100` loose card `$15k–$22k` mid `$18.5k` & 8x HGX server `$150k–$180k` mid `$165k` per published 2025–2026 ITAD/secondary market trackers, `E4_EMPIRICAL_FORENSIC` / `E2_DISCLOSED_QUALITATIVE`, with explicit `hardware_age_months` and live-verified HTTP-200 URLs).
- Emit `PrimarySource` rows (`storage_mode: 'metadata_only'`, real SHA-256 of cached HTTP-200 bodies; honest `null` only if a host returns WAF `403` during Tick 2), deterministic `point_id`s (`gpu-<host>-<gen>-<form>-<tier>-<date>`), and full `PrismaScreeningLog` accounting (`n_identified - n_deduplicated === n_screened`, `n_included + n_excluded === n_screened`).

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`
- Register `gpuSpotPricesAdapter` as `#39` in `ADAPTER_REGISTRY` and re-export it.
- Add per-provider rate-limit buckets (`vast-ai`, `runpod`, `coreweave`, `lambda`, `nebius`, `silicon-data`, `sf-compute`, `gpu-spot-prices`) at `minIntervalMs: 300–500`, `maxConcurrent: 1–2`.

#### [MODIFY] `data/registries/providers.yaml` (`55 → 56`) & `data/registries/orgs.yaml` (`168 → 173`)
- Append provider `gpu-spot-prices` under Tier A3 (`ring: "2"`, `auth_mode: none`, `canonical_targets: ["pricing_perf", "sources"]`, documenting RunPod `$0.50` sentinel, CoreWeave node divisor, Silicon Data RSC 30-day window, and SF Compute auth-wall non-bypass).
- Append `5` orgs to `data/registries/orgs.yaml` (preserving all YAML comments): `vast-ai`, `runpod`, `lambda`, `sf-compute`, `silicon-data` (verify founding years/countries/official URLs in Tick 2).

#### [NEW] `packages/pipeline/test/gpu-spot-prices.test.ts`
- Pure parser unit tests covering all 7 upstream parsers (incl. RunPod `communityCloud: false` `$0.50` sentinel filtering, CoreWeave `8`/`4`/`1` division, Vast.ai `num_gpus` normalization, Silicon Data RSC unescaping) + end-to-end `runAdapter` staging, merge, and **`0`-diff `append_only` offline replay** via local `Bun.serve` fixtures.

---

### Component 2 — Validation (`Pass 4z` + Scoped `Pass 4d`), SQLite View #33 & Ring 1A Isolation (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- **Scope Pass `4d` to `pricing_kind === 'llm_api_token'`** (treat omitted/undefined as `'llm_api_token'` for safety):
  - Keep existing 3:1 blended formula, cached-input sanity, and `-90d` model release guard.
  - Add hard LLM isolation checks: `model_id` MUST be non-null string; `gpu_generation`, `gpu_hourly_usd`, and `gpu_secondary_price_usd` MUST all be `null`.
- **Add Pass `4z`** immediately after Pass `4y` for `pricing_perf` rows where `pricing_kind !== 'llm_api_token'`, enforcing `7` invariants:
  1. **Mutual Isolation**: `model_id === null`, `price_input_per_m_usd === null`, `price_output_per_m_usd === null`, `price_cached_input_per_m_usd === null`, `blended_3to1_usd === null`; non-null `gpu_generation`, `pricing_tier`, `evidence_tier`.
  2. **Rental vs. Secondary Exclusivity & Bounds**:
     - `gpu_cloud_rental`: `gpu_hourly_usd !== null && gpu_hourly_usd > 0 && gpu_hourly_usd <= 100`, `gpu_secondary_price_usd === null`, `pricing_tier` in `['on_demand', 'spot_interruptible', 'community_p2p', 'reserved_1y', 'reserved_cluster', 'market_index_blended', 'market_index_neocloud']`.
     - `gpu_secondary_hardware`: `gpu_secondary_price_usd !== null && gpu_secondary_price_usd >= 500 && gpu_secondary_price_usd <= 250000`, `gpu_hourly_usd === null`, `pricing_tier` in `['resale_secondary_card', 'resale_secondary_server', 'msrp_new_chip']`.
  3. **Quartile / Floor Ordering**: when `gpu_hourly_p25_usd !== null`, `p25 <= gpu_hourly_usd + 0.001`; when `gpu_hourly_min_usd !== null`, `min <= (p25 ?? gpu_hourly_usd) + 0.001`.
  4. **RunPod Sentinel Floor**: rows with `provider_host.startsWith('runpod')` and `gpu_hourly_usd !== null` must satisfy `gpu_hourly_usd >= 0.75` (blocks leaked `$0.50` unavailable-SKU placeholders).
  5. **Composite Uniqueness**: unique tuple `(pricing_kind, provider_host, gpu_generation, gpu_form_factor ?? '', pricing_tier, observed_at)`.
  6. **Architecture Commercial-Launch Temporal Guard**: `observed_at >=` floor (`A100: 2020-05-01`, `H100: 2022-09-01`, `GH200: 2023-08-01`, `MI300X: 2023-12-01`, `H200: 2024-01-01`, `B200: 2024-09-01`, `GB200: 2024-09-01`, `B300: 2025-03-01`, `GB300: 2025-03-01`).
  7. **Sample Size Floor**: `gpu_sample_size_n === null || gpu_sample_size_n >= 1`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Filter `v_model_coverage_inventory` CTE `price_agg` (`line ~368`) strictly to `WHERE pricing_kind = 'llm_api_token' AND model_id IS NOT NULL`.
- Append SQLite view **#33 `v_gpu_spot_depreciation`** (`dist/views/`: **`34` JSON exports** = `33` views + `summary.json`):
  - CTE `chip_specs` aggregates `chip_supply` (`vendor_org_id IN ('nvidia', 'amd')`) mapped to canonical `gpu_generation` (`A100`, `H100`, `H200`, `B200`, `B300`, `MI300X` — inspect exact `chip_generation` labels for `AMD` in Tick 2) pulling `MAX(chip_cost_usd) AS chip_cost_usd`, `MAX(chip_tdp_watts) AS chip_tdp_watts`, `MAX(unit_h100e) AS unit_h100e`. *(Note: map `H100` & `H200` both to `H100/H200` `$25k / 700 W / 1.0 H100e` or exact `H200` TDP/spec note if distinct; document clearly.)*
  - Join `pricing_perf p` (`WHERE p.pricing_kind IN ('gpu_cloud_rental', 'gpu_secondary_hardware')`) with `sources ps ON ps.source_id = p.source_id` and `LEFT JOIN chip_specs cs ON cs.gpu_gen = p.gpu_generation`.
  - Expose: `point_id`, `pricing_kind`, `provider_host`, `observed_at`, `gpu_generation`, `gpu_form_factor`, `gpu_count_per_unit`, `vram_gb_per_gpu`, `pricing_tier`, `gpu_hourly_usd`, `gpu_hourly_p25_usd`, `gpu_hourly_min_usd`, `gpu_sample_size_n`, `gpu_secondary_price_usd`, `hardware_age_months`, `evidence_tier`, `cs.chip_cost_usd`, `cs.chip_tdp_watts`, `cs.unit_h100e`, derived `usd_per_h100e_hr` (`CASE WHEN p.gpu_hourly_usd IS NOT NULL AND cs.unit_h100e > 0 THEN ROUND(p.gpu_hourly_usd / cs.unit_h100e, 4) END`), `implied_annual_gross_usd_70pct` (`CASE WHEN p.gpu_hourly_usd IS NOT NULL THEN ROUND(p.gpu_hourly_usd * 8760 * 0.70, 0) END`), `gross_simple_payback_yr_1p4x_capex` (`CASE WHEN p.gpu_hourly_usd > 0 AND cs.chip_cost_usd > 0 THEN ROUND((cs.chip_cost_usd * 1.40) / (p.gpu_hourly_usd * 8760 * 0.70), 2) END`), `pricing_notes`, `source_id`, `ps.title AS source_title`, `ps.canonical_url AS source_url`.

#### [MODIFY] `packages/cli/src/ring1a-analysis.ts`
- Filter `pricingPointsTotal` (`line ~749`) with `WHERE pricing_kind = 'llm_api_token'`.
- Filter `queryPriceEciRows` (`line ~1155`) with `AND p.pricing_kind = 'llm_api_token'`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(33)` → `34`.
- Add `8` negative validator tests: `1` Pass `4d` (`llm_api_token` with `model_id: null`) + `7` Pass `4z` (non-null `model_id` on GPU row, rental missing `gpu_hourly_usd` / carrying `gpu_secondary_price_usd`, `min > p25 > median`, RunPod `$0.50` sentinel leak, duplicate GPU composite key, `B200` dated before `2024-09-01`, `gpu_sample_size_n: 0`).

---

### Component 3 — Canonical Data, Dossier, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/observations/pricing-perf.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Run `bun run sync gpu-spot-prices` (live fetch into `.cache/raw/gpu-spot-prices/2026-12-26/`), inspect `staging/<run-id>/report.md` and sample rows, verify `0` conflicts/errors, then run `bun run merge <run-id> --apply`.
- Expected additions: `~245–270` GPU rows (`180` Silicon Data daily + `5` Silicon Data Neocloud FAQ + `~14` Vast.ai + `~16` RunPod + `~15` CoreWeave + `~12` Lambda + `~8` Nebius + `~2` SF Compute + `~10–14` historical/secondary benchmarks), leaving all `2,598` existing LLM API token rows untouched.

#### [NEW] `content/macro/gpu-spot-depreciation-empirical.md`
- 7-section SQLite-anchored Ring 2 empirical dossier (with explicit Non-Investment-Advice academic notice):
  1. **Executive Summary** (live Dec 2026 multi-tier clearing snapshot vs. 5–6 yr GAAP schedules, headline Finding #50).
  2. **Multi-Provider Live Spot, Community, On-Demand & Reserved Matrix** (Vast.ai, RunPod, CoreWeave, Lambda, Nebius, SF Compute, Silicon Data — quoting exact SQLite rows + `-57.5%` to `-71.3%` CoreWeave On-Demand→Spot spread).
  3. **30-Day Silicon Data Indices & 2023–2026 Historical Price Curve** (`2026-11-26..2026-12-25` IOSCO-examined series, June 2025 AWS `-44%` `p5` repricing shock, and late-2026 counter-seasonal rebound vs. mid-2025 trough).
  4. **Compute-Normalized `$/H100e-hr` Deflation (`P4.04` `chip_supply` Join)** (Blackwell `B200`/`B300` undercutting Ampere `A100` per H100-equivalent hour, plus `H100` vs. `B200` `2.527×` FP8 shift).
  5. **Secondary Hardware Resale & Salvage-Value Curve** (`A100` 6.5-yr floor `25%–35%` vs. `H100` 2–3 yr band `$15k–$22k` loose / `$150k–$180k` 8x HGX, explicit `E2`/`E4` caveat on private OTC broker dispersion).
  6. **Net Cash-Yield & Payback Sensitivity vs. 5–6 Yr GAAP Depreciation** (`60%/75%/85%` utilization, `1.40×` OEM system cost, `TDP × 1.40 host × PUE 1.30 × $0.08–$0.12/kWh` + `$0.20–$0.40/GPU-hr` colo/ops; low-WACC `6%–8%` hyperscalers vs. CoreWeave `7%–15%` DDTL debt rollover asymmetry — bridge to `P4.16` & `P4.21`).
  7. **Steelmanned Counter-Evidence, Bidirectional Falsification & Methodology Limits** (refuting both "Year-4 `$0` brick" bear and "6-yr straight-line risk-free" bull extremes; SF Compute `hosted-authkit` & eBay CAPTCHA non-bypass limits; hyperscaler contract insulation vs. spot market thinness; `P4.16`/`P4.21` deferral scope).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding #50** (`find-gpu-spot-rebound-front-loaded-cash-yield-and-neocloud-vs-hyperscaler-depreciation-split-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience` & `mech-deflation-capex-margin-squeeze`).
- Update `ATTRIBUTION.md` (Vast.ai, RunPod, CoreWeave, Lambda, Nebius, Silicon Data, SF Compute, AWS EC2, secondary ITAD trackers).
- Update `AGENTS.md` §5/§6 (`33` SQL views / `34` JSON exports, Pass `4z`, adapter `#39`, `56` providers, `P4.15` verified quirks).
- Mark **`P4.15`** as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT pricing_kind, COUNT(*) AS n, COUNT(DISTINCT provider_host) AS hosts, MIN(observed_at) AS min_dt, MAX(observed_at) AS max_dt FROM pricing_perf GROUP BY pricing_kind;"` *(MUST show `llm_api_token = 2598` exact!)*
   - `bun run query "SELECT provider_host, gpu_generation, pricing_tier, COUNT(*) AS n, ROUND(MIN(gpu_hourly_usd),3) AS min_usd, ROUND(MAX(gpu_hourly_usd),3) AS max_usd FROM v_gpu_spot_depreciation WHERE pricing_kind='gpu_cloud_rental' GROUP BY 1,2,3 ORDER BY 2,3,1;"`
   - `bun run query "SELECT gpu_generation, pricing_tier, COUNT(*) AS n, ROUND(AVG(usd_per_h100e_hr),3) AS avg_h100e_hr, ROUND(AVG(gross_simple_payback_yr_1p4x_capex),2) AS avg_payback_yr FROM v_gpu_spot_depreciation WHERE pricing_kind='gpu_cloud_rental' AND observed_at >= '2026-12-20' GROUP BY 1,2 ORDER BY 1,2;"`
   - `bun run query "SELECT COUNT(*) AS runpod_sentinels FROM pricing_perf WHERE provider_host LIKE 'runpod%' AND gpu_hourly_usd IS NOT NULL AND gpu_hourly_usd < 0.75;"` *(MUST equal `0`)*
   - `bun run query "SELECT COUNT(*) AS dupes FROM (SELECT pricing_kind, provider_host, gpu_generation, COALESCE(gpu_form_factor,''), pricing_tier, observed_at, COUNT(*) AS c FROM pricing_perf WHERE pricing_kind!='llm_api_token' GROUP BY 1,2,3,4,5,6 HAVING c>1);"` *(MUST equal `0`)*
   - `bun run query "SELECT COUNT(*) AS models FROM v_model_coverage_inventory;"` *(MUST equal `1199`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check Vast.ai/RunPod/CoreWeave/Lambda/Nebius live `H100` quotes against Silicon Data `SDH100RT` (`$3.12` blended / `$2.53` Neocloud FAQ).
   - Cross-check `chip_supply` `chip_cost_usd` & `unit_h100e` specs directly against `v_gpu_spot_depreciation` join (`0` unmatched NVIDIA SKUs).
   - Verify non-404 official AWS June 2025 `p5` price-cut URL before citing.
   - Steelman both extremes: (a) 6.5-yr-old `A100` cash flow + late-2026 `H100` rebound + contracted take-or-pay backlog vs. (b) front-loaded declining-balance yield, `-44%` AWS `p5` cut, CoreWeave `-57.5%..-71.3%` spot spread, Amazon `6 → 5 yr` reversal (`+$1.4B` D&A), and neocloud `7%–15%` DDTL debt maturity risk.

---

## Verification Plan (Tick 2 Stage 6)
1. **Unit, Regression & Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/gpu-spot-prices.test.ts packages/pipeline/test/openrouter.test.ts packages/pipeline/test/models-dev.test.ts packages/pipeline/test/litellm-history.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/model-inventory.test.ts packages/cli/test/ring1a-analysis.test.ts`
   - `bun run sync gpu-spot-prices --offline --dry-run` (`0` added/updated/conflicts).
   - Offline replay verification on `openrouter`, `models-dev`, `litellm-history` (`0` diffs on existing `2,598` rows).
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` with `0` validation errors).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.15): live GPU spot-rental pricing, Silicon Data indices, secondary resale & empirical depreciation audit" --branch auto/phases-4-8 --mode implement --unit phase_4_step_15 --step P4.15 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.15 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
