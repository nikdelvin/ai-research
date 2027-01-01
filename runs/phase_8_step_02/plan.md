# Implementation Plan — `P8.02` (Compile Human Biological I/O vs. Frontier AI Symbolic Bandwidth Benchmarks (`human-ai-bandwidth.jsonl`))

## Goal Description
Build and execute zero-auth Adapter **#58** (`packages/pipeline/src/adapters/cognition-bandwidth.ts`) to populate `data/cognition/human-ai-bandwidth.jsonl` with **`29`** peer-reviewed empirical benchmarks spanning **`10/11`** `BandwidthChannelCategorySchema` categories (`cognitive_prosthetic_rct` reserved for `P8.04`) and **`5/6`** `BandwidthMetricUnitSchema` units (`effect_pct` reserved for `P8.04`), grounded in **`30`** fresh non-colliding `src-p802-*` `metadata_only` primary records (`27` live-verified OpenAlex CC0 works spanning `1951–2025` + `3` live-verified raw GitHub permissive artifacts: `mlcommons/inference_results_v6.0` `summary_results.json` [`Apache-2.0`], `mlcommons/inference` `loadgen/mlperf.conf` [`Apache-2.0`], and `deepseek-ai/open-infra-index` Day 6 inference overview [`MIT`]; `0` URL collisions keeping `dup_urls = 4` exact; `30/30` linked with `0` unreferenced `src-p802-*`). Pair all `16` silicon-compared rows against **`6` canonical `models ∪ models_tier2` IDs** carrying live `pricing_perf` pricing rows (while leaving `data/observations/pricing-perf.jsonl` byte-untouched because live audit found `0 / 2,598` non-null `throughput_tok_s` / `ttft_ms` and `phase4-cards.ts:142` indexes `pricing_perf` globally). Append SQLite View **`#68 v_human_ai_bandwidth`** (`67 → 68` SQL views / `68 → 69` JSON exports incl. `summary.json`), enforce ratio-direction, unit-parity, FK, and anti-pop-science invariants via Validator **Pass `4bf`**, append `1` `PrismaScreeningLog` (`paper_id: "paper_8"`, `160 → 161`), author the SQLite-anchored monograph `content/cognition/human-ai-bandwidth-benchmarks.md`, and append **Paper X Finding #90** (`find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026`).

**`ROADMAP.md` Completion Gate**: Compile peer-reviewed human processing and I/O measurements (`50–150 ms` visual object/face categorization, speech production & listening WPM, silent reading WPM meta-analyses, inner speech vs. *anendophasia*/*anendophonia* variability, Coupé et al. `~39 bits/s` universal linguistic rate, Zheng & Meister `~10 bits/s` conscious throughput vs. `~10^9 bits/s` sensory input) paired directly against live SQLite frontier LLM token/bit generation & ingestion throughput and `pricing-perf.jsonl` cost/context anchors.

---

## Locked Decisions From `grill.md`
- **`P8.02-Q1` (29-Row Benchmark Scope & `P8.04` Boundary)**: Keep `DATASET_MANIFEST.length === 59` and `HumanAiBandwidthBenchmarkSchema` (`.strict()`) unchanged; populate `29` rows (`10/11` categories, `5/6` units; reserve `cognitive_prosthetic_rct` + `effect_pct` for `P8.04`); report `Heavey & Hurlburt (2008)` `26%` DES inner-speech prevalence in `population_or_phenomenon_notes` (never misusing `pct_accuracy`); validate `ai_comparator_model_id` against `models ∪ models_tier2` in Pass `4bf`.
- **`P8.02-Q2` (Zero-Auth Adapter #58 `cognition-bandwidth.ts`)**: Keep `data/observations/pricing-perf.jsonl` byte-untouched (`0 / 2,598` live `throughput_tok_s` gap bridged via audited MLPerf v6.0 + DeepSeek production disclosures); fetch `30` non-colliding `src-p802-*` `metadata_only` sources (`27` OpenAlex CC0 + `3` raw GitHub permissive artifacts, dynamically parsed from cached bytes, `>= '1900-01-01'` floor, `expectedDoi` check with `openAlexId` + title guard for DOI-less `Brown et al. 1992` `W2149741699`), link `30/30` in `human_ai_bandwidth`, reuse `src-p801-*` only inside `human_ai_bandwidth`, pair `16` rows across `6` live-priced canonical models, append `1` PRISMA `paper_8` log (`160 → 161`), and verify `0`-diff offline replay.
- **`P8.02-Q3` (Ratio Direction, Shannon `bits/tok` & Serving-Scale Isolation)**: Enforce same-unit parity (`ai_metric_unit === human_metric_unit`), `ratio = ai / human` for `wpm`/`bits_per_sec`/`watts`/`pct_accuracy` and `ratio = human / ai` for `ms` (`<= 2%` tol., so `> 1` means silicon faster for `ms`); use `1 tok/s = 45.0 wpm` (`0.75 words/tok × 60`) and Shannon entropy mid **`5.5 bits/tok`** with explicit **`[4.0, 5.5, 10.0] bits/tok` dossier sensitivity sweep** (banning raw UTF-8 `32 bits/tok`); label exact serving scales on every silicon row; keep `13` human-only rows with honest `null` comparators; forbid any cross-unit or cross-scale pooled grand mean.
- **`P8.02-Q4` (Six-Pillar Steelmanned Counter-Evidence)**: Require `counter_evidence_and_limits.trim().length >= 80` citing primary limits + Pass `4be` myth regex ban on every row; dossier synthesizes (1) `watts` / `bits/J` power normalization, (2) `Hsieh 2024` RULER & `Liu 2024` *Lost in the Middle* context decay, (3) DeepSeek `56.3%` KV-cache hit inflation (`73.7k` vs. `32.2k`, `2.29×`) & `DistServe`/`Sarathi-Serve` tradeoffs, (4) `Rayner 2016`/`Brysbaert 2019` speed-reading & `Foulke & Sticht 1969` listening ceilings, (5) `Heavey & Hurlburt 2008` `26%` DES + `Nedergaard & Lupyan 2024` *anendophasia* (cross-referencing `ROADMAP.md` spelling *anendophonia* once), and (6) `10^8:1` sensory-to-conscious compression.
- **`P8.02-Q5` (Isolation, View `#68`, Pass `4bf`, Monograph & Finding #90)**: Isolate Paper X Finding #90 (`find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026`, `step_id: 'P8.02'`, `cross_ring_paradox`) strictly to `src-p802-*`; leave `brain-subsystems.yaml`, `pricing-perf.jsonl`, `mechanisms.yaml`, and `blockers.yaml` untouched; append SQLite View `#68 v_human_ai_bandwidth` (`68` SQL / `69` JSON views; `pipeline.test.ts:143` `68 → 69`); append Validator Pass `4bf` (`6` guards + `8` negative unit tests); author `content/cognition/human-ai-bandwidth-benchmarks.md`; update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P8.02` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Every row cites peer-reviewed neuroscience, psycholinguistics, information theory, or audited MLPerf/production systems disclosures, preserves uncertainty ranges (`human_ci_or_range_low <= human_ci_or_range_high`), bans pop-neuroscience myths (`left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, `phrenology`), and distinguishes behavioral output ceilings (`10–40 bits/s`) from peripheral sensory flux (`~10^9 bits/s`).
  - **SPDX Snapshot Allowlist**: Emit `storage_mode: 'metadata_only'` (`local_path: null`) for all `30` `src-p802-*` records in `P8.02` (Wave 2 `phase8-cards.ts` generates isolated digests/open-cards).
  - **Zero WAF/Paywall Bypass**: Fetch exclusively OpenAlex CC0 JSONs and raw GitHub permissive artifacts (`Apache-2.0` / `MIT`). Zero scraping of paywalled publisher HTML pages, zero synthetic SHA-256 hashes.
  - **Write Policy (`packages/pipeline/src/staging.ts:78`)**: `human_ai_bandwidth` is **`append_only`**; `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Live SQLite & Upstream Quirks**:
  1. **`pricing_perf` Live Telemetry Gap**: All `2,598` `llm_api_token` rows (`2023-09-30..2026-12-24`) carry `throughput_tok_s: null` and `ttft_ms: null` because `artificial-analysis.ts` requires optional `ARTIFICIAL_ANALYSIS_API_KEY`. OpenRouter `/endpoints` probe returned `null` for `latency_last_30m` and `throughput_last_30m` on tested frontier slugs. Meanwhile `pricing_perf` carries live `blended_3to1_usd`, `price_input_per_m_usd`, and `price_output_per_m_usd` for all `6` comparator models:
     - `deepseek/deepseek-r1` (`25` pts, min blended `$0.96/M`, min output `$2.19/M`, `$0.0417`/human-reading-hr)
     - `deepseek/deepseek-v3` (`30` pts, `$0.175/M`, `$0.28/M`, `$0.0053`/hr)
     - `meta-ai/llama-3.1-405b` (`2` pts, `$3.50/M`, `$3.50/M`, `$0.0666`/hr)
     - `meta-ai/llama-3.1-8b` (`8` pts, `$0.025/M`, `$0.04/M`, `$0.00076`/hr)
     - `mistral-ai/mixtral-8x7b` (`38` pts, `$0.12/M`, `$0.24/M`, `$0.0046`/hr)
     - `openai/gpt-oss-120b` (`29` pts, `$0.07025/M`, `$0.17/M`, `$0.0032`/hr)
  2. **DOI-less `Brown et al. (1992)` (`W2149741699`)**: OpenAlex returns `doi: null` (`publication_date: "1992-03-01"`, `cited_by_count: 463`). Support `expectedDoi: string | null` + mandatory `expectedTitleFragment` assertion when `expectedDoi === null` so identity stays mechanically locked.
  3. **MLPerf `mlperf.conf` Symlink Target**: `mlcommons/inference/master/mlperf.conf` is a 19-byte symlink containing `loadgen/mlperf.conf`; fetch `https://raw.githubusercontent.com/mlcommons/inference/master/loadgen/mlperf.conf` directly (verified HTTP `200`).
  4. **MLPerf v6.0 `has_power` Field**: All `520` rows in `summary_results.json` report `has_power: false`; derive rack/GPU power strictly from `Notes` (`B300 TGP 1100W`, `GB300 NVL72, 1400W TGP Per GPU`) and explicitly label `bits/J` ratios as **GPU-TGP-only lower bounds** (excluding host CPU, DRAM, NVLink switch, networking & cooling PUE).
  5. **Cross-Phase Card Adapter Isolation**: `phase4-cards.ts:142` indexes `pricing_perf` globally; `ring1b-cards.ts:425` indexes `synthesis_findings.source_ids` globally. Keeping `pricing-perf.jsonl` untouched and isolating Finding #90 strictly to `src-p802-*` guarantees `0`-diff across all `57` existing adapters and keeps `dup_urls = 4` exact.
  6. **Pre-2017 Publication Date Floor**: Validate `rawDate >= '1900-01-01' && rawDate <= fetchedAt.slice(0, 10)` to preserve `Shannon (1951)`, `Hick (1952)`, `Fitts (1954)`, `Miller (1956)`, and `Foulke & Sticht (1969)`.
- **YAML / Canonical Preservation**: Preserve YAML comments in `data/registries/providers.yaml`; zero edits to `data/cognition/brain-subsystems.yaml`, `data/observations/pricing-perf.jsonl`, `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Adapter #58, Registry & Tests (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add `HumanAiBandwidthBenchmarkSchema` positive and negative unit tests (valid human-only row with `null` AI fields passes; valid paired `ms` row passes; inverted `human_ci_or_range_low > high` rejects; unknown `.strict()` key rejects).

#### [NEW] `packages/pipeline/src/adapters/cognition-bandwidth.ts`
- Adapter metadata: `id: 'cognition-bandwidth'`, `providerId: 'cognition-bandwidth-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.8 (mailto:research@example.org)'`, raw cache under `.cache/raw/cognition-bandwidth/<YYYY-MM-DD>/`.
- Export pure helpers for testing: `COGNITION_BANDWIDTH_OPENALEX_SPECS`, `COGNITION_BANDWIDTH_GITHUB_SPECS`, `parseOpenAlexBandwidthWork`, `parseMlperfV60Metrics`, `parseMlperfLoadgenConf`, `parseDeepSeekOpenInfraMetrics`, `buildHumanAiBandwidthRows`, `buildCognitionBandwidthAdapter`.
- Conversion constants (single source of truth): `WORDS_PER_TOKEN = 0.75` (`1 tok/s = 45.0 wpm`), `SHANNON_BITS_PER_TOKEN_LOW = 4.0`, `SHANNON_BITS_PER_TOKEN_MID = 5.5`, `SHANNON_BITS_PER_TOKEN_HIGH = 10.0`.
- Fetch **`30` live-verified non-colliding `src-p802-*` `metadata_only` sources** (`0` collisions against all `2,430` canonical `sources.jsonl` URLs; `dup_urls = 4` exact):

| # | `source_id` | Upstream ID / Raw URL | Expected DOI / License | `published_at` |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `src-p802-potter-2014` | `W1981794758` | `10.3758/s13414-013-0605-z` (`CC0-1.0`) | `2013-12-28` |
| 2 | `src-p802-kirchner-thorpe-2006` | `W2129673518` | `10.1016/j.visres.2005.10.002` (`CC0-1.0`) | `2005-11-15` |
| 3 | `src-p802-crouzet-2010` | `W2107032718` | `10.1167/10.4.16` (`CC0-1.0`) | `2010-04-01` |
| 4 | `src-p802-liu-kreiman-2009` | `W2117406337` | `10.1016/j.neuron.2009.02.025` (`CC0-1.0`) | `2009-04-01` |
| 5 | `src-p802-pellegrino-2011` | `W2026356512` | `10.1353/lan.2011.0057` (`CC0-1.0`) | `2011-09-01` |
| 6 | `src-p802-rayner-2016` | `W2272351350` | `10.1177/1529100615623267` (`CC0-1.0`) | `2016-01-14` |
| 7 | `src-p802-foulke-sticht-1969` | `W2150982281` | `10.1037/h0027575` (`CC0-1.0`) | `1969-07-01` |
| 8 | `src-p802-heavey-hurlburt-2008` | `W2163474444` | `10.1016/j.concog.2007.12.006` (`CC0-1.0`) | `2008-02-08` |
| 9 | `src-p802-perrone-bertolotti-2014` | `W1968158650` | `10.1016/j.bbr.2013.12.034` (`CC0-1.0`) | `2014-01-08` |
| 10 | `src-p802-trauzettel-2012` | `W2141504799` | `10.1167/iovs.11-8284` (`CC0-1.0`) | `2012-06-01` |
| 11 | `src-p802-levelt-1999` | `W2973314835` | `10.1017/s0140525x99001776` (`CC0-1.0`) | `1999-02-01` |
| 12 | `src-p802-tauroza-1990` | `W2132347018` | `10.1093/applin/11.1.90` (`CC0-1.0`) | `1990-03-01` |
| 13 | `src-p802-shannon-1951` | `W2079145130` | `10.1002/j.1538-7305.1951.tb01366.x` (`CC0-1.0`) | `1951-01-01` |
| 14 | `src-p802-brown-1992` | `W2149741699` | `doi: null` (title match `"estimate of an upper bound for the entropy of english"`, `CC0-1.0`) | `1992-03-01` |
| 15 | `src-p802-hick-1952` | `W1990242729` | `10.1080/17470215208416600` (`CC0-1.0`) | `1952-03-01` |
| 16 | `src-p802-fitts-1954` | `W4239127880` | `10.1037/h0055392` (`CC0-1.0`) | `1954-01-01` |
| 17 | `src-p802-salthouse-1986` | `W2034225924` | `10.1037/0033-2909.99.3.303` (`CC0-1.0`) | `1986-05-01` |
| 18 | `src-p802-miller-1956` | `W2579555219` | `10.1037/h0043158` (`CC0-1.0`) | `1956-03-01` |
| 19 | `src-p802-kwon-vllm-2023` | `W4387321091` | `10.1145/3600006.3613165` (`CC0-1.0`) | `2023-10-23` |
| 20 | `src-p802-zhong-distserve-2024` | `W4391045969` | `10.48550/arxiv.2401.09670` (`CC0-1.0`) | `2024-01-18` |
| 21 | `src-p802-agrawal-sarathi-2024` | `W4392489911` | `10.48550/arxiv.2403.02310` (`CC0-1.0`) | `2024-03-04` |
| 22 | `src-p802-zheng-sglang-2024` | `W4415797413` | `10.52202/079017-2000` (`CC0-1.0`) | `2024-01-01` |
| 23 | `src-p802-reddi-mlperf-2020` | `W3043571714` | `10.1109/isca45697.2020.00045` (`CC0-1.0`) | `2020-05-01` |
| 24 | `src-p802-deepseek-v3-2024` | `W4405903187` | `10.48550/arxiv.2412.19437` (`CC0-1.0`) | `2024-12-27` |
| 25 | `src-p802-deepseek-r1-2025` | `W4414281281` | `10.1038/s41586-025-09422-z` (`CC0-1.0`) | `2025-09-17` |
| 26 | `src-p802-liu-lost-middle-2024` | `W4391876619` | `10.1162/tacl_a_00638` (`CC0-1.0`) | `2024-02-23` |
| 27 | `src-p802-hsieh-ruler-2024` | `W4394778349` | `10.52202/087200-0102` (`CC0-1.0`) | `2024-01-01` |
| 28 | `src-p802-mlperf-v60-results` | `https://raw.githubusercontent.com/mlcommons/inference_results_v6.0/main/summary_results.json` | `Apache-2.0` (`source_kind: 'dataset'`) | `2026-04-01` |
| 29 | `src-p802-mlperf-loadgen-conf` | `https://raw.githubusercontent.com/mlcommons/inference/master/loadgen/mlperf.conf` | `Apache-2.0` (`source_kind: 'documentation'`) | `2026-04-01` |
| 30 | `src-p802-deepseek-open-infra-2025` | `https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md` | `MIT` (`source_kind: 'blog_or_release'`) | `2025-03-01` |

  *(Verify `source_kind` enum values against `packages/schema/src/core.ts` in Tick 2 before writing the adapter.)*

- Emit **`29` canonical `HumanAiBandwidthBenchmark` rows** (`10/11` categories, `5/6` units, `16` silicon-paired / `13` honest human-only `null`, **`30/30` `src-p802-*` linked**, `0` unreferenced `src-p802-*`, `src-p801-*` reused only inside `human_ai_bandwidth`):

| # | `obs_id` | `subsystem_id` | `channel_category` | `unit` | Human (`low–high`) | AI Model (`ai_metric`) | Ratio | Tier | `source_id` / `independent_source_id` |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| 1 | `bw-visual-rsvp-gist-ms` | `sub-vision-ventral-object-face` | `visual_classification` | `ms` | `13` (`13–80`) | `null` | `null` | `E4` | `src-p802-potter-2014` / `src-p801-thorpe-1996` |
| 2 | `bw-visual-saccade-face-ms` | `sub-vision-ventral-object-face` | `visual_classification` | `ms` | `100` (`100–120`) | `null` | `null` | `E4` | `src-p802-crouzet-2010` / `src-p802-kirchner-thorpe-2006` |
| 3 | `bw-visual-it-object-decode-ms` | `sub-vision-ventral-object-face` | `visual_classification` | `ms` | `125` (`100–150`) | `null` *(ResNet `0.303 ms` noted as non-LLM control in prose)* | `null` | `E4` | `src-p802-liu-kreiman-2009` / `src-p801-dicarlo-2012` |
| 4 | `bw-auditory-conversation-listen-wpm` | `sub-spoken-language-perisylvian` | `auditory_comprehension` | `wpm` | `160` (`120–210`) | `null` | `null` | `E4` | `src-p802-tauroza-1990` / `src-p802-pellegrino-2011` |
| 5 | `bw-auditory-accelerated-ceiling-wpm` | `sub-spoken-language-perisylvian` | `auditory_comprehension` | `wpm` | `275` (`250–300`) | `null` | `null` | `E4` | `src-p802-foulke-sticht-1969` / `src-p802-tauroza-1990` |
| 6 | `bw-speech-production-rate-wpm` | `sub-spoken-language-perisylvian` | `speech_production` | `wpm` | `150` (`120–180`) | `deepseek/deepseek-r1` (`945.0` wpm = `21 tok/s` prod.) | `6.30×` | `E1` | `src-p802-levelt-1999` / `src-p802-deepseek-open-infra-2025` |
| 7 | `bw-speech-universal-rate-bits` | `sub-spoken-language-perisylvian` | `speech_production` | `bits_per_sec` | `39.15` (`37–41`) | `deepseek/deepseek-r1` (`115.5` bits/s = `21 tok/s × 5.5`) | `2.95×` | `E1` | `src-p801-coupe-2019` / `src-p802-deepseek-open-infra-2025` |
| 8 | `bw-speech-crosslang-syllable-bits` | `sub-spoken-language-perisylvian` | `speech_production` | `bits_per_sec` | `39.0` (`35–43`) | `null` | `null` | `E4` | `src-p802-pellegrino-2011` / `src-p801-coupe-2019` |
| 9 | `bw-reading-silent-nonfiction-wpm` | `sub-written-text-vwfa-reading` | `silent_reading` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-v3` (`945.0` wpm = `21 tok/s` per-user) | `3.97×` | `E1` | `src-p801-brysbaert-2019` / `src-p802-deepseek-open-infra-2025` |
| 10 | `bw-reading-silent-fiction-wpm` | `sub-written-text-vwfa-reading` | `silent_reading` | `wpm` | `260` (`175–320`) | `null` | `null` | `E4` | `src-p801-brysbaert-2019` / `src-p802-trauzettel-2012` |
| 11 | `bw-reading-comprehension-ceiling-wpm` | `sub-written-text-vwfa-reading` | `silent_reading` | `wpm` | `300` (`250–350`) | `null` | `null` | `E4` | `src-p802-rayner-2016` / `src-p801-brysbaert-2019` |
| 12 | `bw-inner-speech-articulatory-latency-ms` | `sub-inner-speech-articulatory-loop` | `inner_speech` | `ms` | `300` (`200–600`) | `deepseek/deepseek-r1` (`1,500 ms` MLPerf interactive TTFT SLA) | `0.20×` *(human 5× faster)* | `E1` | `src-p802-perrone-bertolotti-2014` / `src-p802-heavey-hurlburt-2008` |
| 13 | `bw-inner-speech-anendophasia-bits` | `sub-inner-speech-articulatory-loop` | `inner_speech` | `bits_per_sec` | `10` (`5–15`) | `null` *(anendophasia note)* | `null` | `E4` | `src-p801-nedergaard-lupyan-2024` / `src-p801-alderson-day-2015` |
| 14 | `bw-conscious-throughput-zheng-bits` | `sub-symbolic-formal-math-reasoning` | `conscious_throughput` | `bits_per_sec` | `10` (`5–15`) | `openai/gpt-oss-120b` (`366.67` bits/s @ `15 ms` TPOT SLA = `66.67 tok/s × 5.5`) | `36.67×` | `E1` | `src-p801-zheng-meister-2024` / `src-p802-mlperf-loadgen-conf` |
| 15 | `bw-conscious-hick-choice-bits` | `sub-symbolic-formal-math-reasoning` | `conscious_throughput` | `bits_per_sec` | `7` (`4–10`) | `null` | `null` | `E4` | `src-p802-hick-1952` / `src-p802-miller-1956` |
| 16 | `bw-conscious-power-watts` | `sub-symbolic-formal-math-reasoning` | `conscious_throughput` | `watts` | `20` (`18–22`) | `deepseek/deepseek-r1` (`1,400 W` `1× GB300` TGP) | `70.00×` | `E1` | `src-p801-raichle-gusnard-2002` / `src-p802-mlperf-v60-results` |
| 17 | `bw-raw-sensory-total-bits` | `sub-vision-ventral-object-face` | `raw_sensory_input` | `bits_per_sec` | `1,000,000,000` (`1e8–1e9`) | `null` | `null` | `E5` | `src-p801-zheng-meister-2024` / `src-p801-koch-2006` |
| 18 | `bw-raw-optic-nerve-bits` | `sub-vision-ventral-object-face` | `raw_sensory_input` | `bits_per_sec` | `8,750,000` (`8.7e6–1.0e7`) | `null` | `null` | `E4` | `src-p801-koch-2006` / `src-p801-zheng-meister-2024` |
| 19 | `bw-motor-fitts-manual-bits` | `sub-somatosensory-proprioception-hand` | `proprioceptive_motor_control` | `bits_per_sec` | `10` (`8–12`) | `null` | `null` | `E4` | `src-p802-fitts-1954` / `src-p801-johansson-flanagan-2009` |
| 20 | `bw-motor-typing-skilled-wpm` | `sub-somatosensory-proprioception-hand` | `proprioceptive_motor_control` | `wpm` | `60` (`40–100`) | `meta-ai/llama-3.1-8b` (`1,500` wpm @ `30 ms` TPOT SLA = `33.33 tok/s`) | `25.00×` | `E1` | `src-p802-salthouse-1986` / `src-p802-mlperf-loadgen-conf` |
| 21 | `bw-llm-gen-dsr1-user-wpm` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-r1` (`945.0` wpm, 24h prod. `20–22 tok/s` mid) | `3.97×` | `E1` | `src-p802-deepseek-open-infra-2025` / `src-p802-deepseek-r1-2025` |
| 22 | `bw-llm-gen-dsr1-gb300-gpu-bits` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `deepseek/deepseek-r1` (`parsed GB300 Interactive tok/s/GPU × 5.5` ≈ `19,145.7`) | `~478.64×` | `E1` | `src-p802-mlperf-v60-results` / `src-p802-reddi-mlperf-2020` |
| 23 | `bw-llm-gen-llama405b-gb300-gpu-bits` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `meta-ai/llama-3.1-405b` (`parsed GB300 Interactive tok/s/GPU × 5.5` ≈ `1,402.9`) | `~35.07×` | `E1` | `src-p802-mlperf-v60-results` / `src-p802-mlperf-loadgen-conf` |
| 24 | `bw-llm-gen-gptoss120b-gb300-gpu-bits` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `openai/gpt-oss-120b` (`parsed GB300 Interactive tok/s/GPU × 5.5` ≈ `51,730.5`) | `~1,293.26×` | `E1` | `src-p802-mlperf-v60-results` / `src-p802-kwon-vllm-2023` |
| 25 | `bw-llm-gen-dsv3-node-decode-bits` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `deepseek/deepseek-v3` (`parsed 14.8k tok/s/8-H800 node × 5.5` = `81,400`) | `2,035.00×` | `E1` | `src-p802-deepseek-open-infra-2025` / `src-p802-deepseek-v3-2024` |
| 26 | `bw-llm-gen-llama405b-ttft-ms` | `sub-written-text-vwfa-reading` | `llm_text_generation` | `ms` | `210` (`170–250`) | `meta-ai/llama-3.1-405b` (`parsed 4,500 ms` MLPerf interactive TTFT SLA) | `0.047×` *(human 21× faster)* | `E1` | `src-p802-mlperf-loadgen-conf` / `src-p802-agrawal-sarathi-2024` |
| 27 | `bw-llm-ingest-dsv3-uncached-wpm` | `sub-written-text-vwfa-reading` | `llm_context_ingestion` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-v3` (`parsed 73.7k × (1 - 0.563) = 32,206.9 tok/s × 45` ≈ `1,449,311` wpm/8-H800 node) | `~6,089.54×` | `E1` | `src-p802-deepseek-open-infra-2025` / `src-p802-zhong-distserve-2024` |
| 28 | `bw-llm-ingest-mixtral-ruler-128k-pct` | `sub-written-text-vwfa-reading` | `llm_context_ingestion` | `pct_accuracy` | `90` (`80–95`) | `mistral-ai/mixtral-8x7b` (`44.5%` RULER @ 128K vs `94.9%` @ 4K) | `0.49×` | `E4` | `src-p802-hsieh-ruler-2024` / `src-p802-liu-lost-middle-2024` |
| 29 | `bw-llm-ingest-kvcache-prefix-pct` | `sub-written-text-vwfa-reading` | `llm_context_ingestion` | `pct_accuracy` | `100` (`95–100`) | `deepseek/deepseek-v3` (`56.3%` prod. KV-cache prefix hit rate; `src-p802-zheng-sglang-2024`) | `0.56×` | `E1` | `src-p802-deepseek-open-infra-2025` / `src-p802-zheng-sglang-2024` |

  *(Verify in Tick 2 that `src-p802-shannon-1951` and `src-p802-brown-1992` are also explicitly cited in `independent_source_id` — e.g., attach `src-p802-shannon-1951` on `bw-speech-crosslang-syllable-bits` or `bw-conscious-throughput-zheng-bits`, and `src-p802-brown-1992` on `bw-llm-gen-dsr1-user-wpm` / `bw-llm-gen-dsv3-node-decode-bits`, or verify programmatically via a `30/30` set-coverage assertion inside the adapter test so ZERO `src-p802-*` sources are unreferenced!)*

- Note on `bw-llm-ingest-kvcache-prefix-pct`: Confirm during Tick 2 whether `pct_accuracy` should strictly measure retrieval/comprehension accuracy — if so, convert row #29 to **KV-cache-inflated vs. uncached node prefill `bits_per_sec`** (`73.7k tok/s × 5.5` vs `32.2k tok/s × 5.5`) or a second RULER/Lost-in-the-Middle accuracy point (`GPT-4-1106-preview` `81.2% @ 128K` from `Hsieh 2024`) with `56.3%` KV-cache hit documented cleanly inside `bw-llm-ingest-dsv3-uncached-wpm` so **`pct_accuracy` never encodes a cache-hit ratio**! Document any such refinement cleanly in the Tick 2 dossier.
- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `databasesQueried: ['openalex', 'mlcommons-github', 'deepseek-open-infra']`, `n_identified = 59`, `n_screened = 59`, `n_included = 59`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `cognitionBandwidthAdapter` as Adapter **#58** in `ADAPTER_REGISTRY`.
- Add `'cognition-bandwidth-sources': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/cognition-bandwidth.test.ts`
- Deterministic tests covering: (1) OpenAlex parser (`expectedDoi` mismatch rejection + DOI-less `Brown 1992` title-match lock), (2) MLPerf v6.0 JSON parser, `mlperf.conf` SLA parser & DeepSeek Day 6 parser, (3) `>= '1900-01-01'` historical publication-date preservation (`1951`, `1952`, `1954`, `1956`, `1969`), (4) `29` rows covering `10/11` categories, `5/6` units, `16` silicon-paired / `13` human-only `null`, (5) **`30/30` zero-orphan `src-p802-*` linkage**, (6) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (7) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — SQLite View `#68`, Validator Pass `4bf` & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#68 v_human_ai_bandwidth`** (`67 → 68` SQL views / `68 → 69` JSON exports incl. `summary.json`) joining `human_ai_bandwidth hb` with `brain_subsystems bs`, `models ∪ models_tier2` (`canonical_model_name`, `openness_level`, `context_window_tokens`, `params_total_b`, `params_active_b`), latest `composites` (`epoch_eci`), latest paid non-sentinel `pricing_perf` (`min_blended_3to1_usd`, `min_output_usd_per_m`, `min_input_usd_per_m`, `live_pricing_throughput_tok_s`, `live_pricing_ttft_ms`, `pricing_observed_at`), and `sources`, computing:
  - `ROUND(LOG10(hb.silicon_to_human_ratio), 4) AS log10_silicon_to_human_ratio`
  - `CASE WHEN hb.human_metric_unit = 'ms' THEN 'lower_is_better_human_over_ai' WHEN hb.ai_metric_value IS NOT NULL THEN 'higher_is_better_ai_over_human' ELSE 'human_only_baseline' END AS ratio_direction`
  - `ROUND(19040.0 * p.min_output_usd_per_m / 1000000.0, 6) AS human_reading_hour_output_usd` *(238 wpm × 60 min / 0.75 words/tok = 19,040 tokens/reading-hr)*
- Zero cross-unit or cross-scale pooled grand-mean rows.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bf`** after Pass `4be` (`6` mechanical guards gated on `parsed.human_ai_bandwidth.length > 0`):
  1. **Category & Unit Coverage**: `human_ai_bandwidth.length >= 29`; all `10` P8.02 categories present; all `5` non-RCT units present (`wpm`, `bits_per_sec`, `ms`, `watts`, `pct_accuracy`).
  2. **Same-Unit Parity & Ratio Formula Lock**: If `ai_metric_value !== null`, require `ai_metric_unit === human_metric_unit` and `silicon_to_human_ratio !== null`; check `|ratio - expected| / expected <= 0.02` where `expected = human / ai` for `ms` and `ai / human` for `wpm`/`bits_per_sec`/`watts`/`pct_accuracy` (rejects inverted `ms` ratios); reject partial nullability across `(ai_metric_value, ai_metric_unit, silicon_to_human_ratio)`.
  3. **`ai_comparator_model_id` Union FK Check**: Every non-null `ai_comparator_model_id` exists in `models ∪ models_tier2` (`>= 1` non-null paired rows).
  4. **Neurobiological Precision & Anti-Pop-Science**: `counter_evidence_and_limits.trim().length >= 80`; Pass `4be` pop-neuroscience myth regex ban across prose fields; `>= 10` rows carry honest `ai_metric_value: null`.
  5. **`src-p802-*` Provenance & Zero-Unreferenced Lock**: `>= 30` `src-p802-*` sources; zero duplicate `canonical_url`s across `sources`; zero bare-root URLs; lowercase 64-hex SHA-256; zero synthetic JSON-metadata SHA-256; `100%` of `src-p802-*` IDs cited in `human_ai_bandwidth` (`0` unreferenced).
  6. **Dossier & Paper X Finding #90 Lock**: `content/cognition/human-ai-bandwidth-benchmarks.md` exists, `>= 2,500` bytes, zero `file://` URIs / `U+FFFD` / control chars / bash-`$` corruption; Finding `P8.02` present in `synthesis_findings` citing strictly `src-p802-*`, non-empty `counter_evidence_and_limits` and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(68)` → **`69`** (line `143`).
- Assert `v_human_ai_bandwidth.json` exists with `29` rows, `10` categories, `5` units, non-null live `min_blended_3to1_usd` on all `16` paired rows, and `ratio_direction` parity.
- Add **`8` Pass `4bf` negative unit tests**: (a) mismatched `ai_metric_unit`, (b) inverted `ms` ratio direction (`ai / human`), (c) unknown `ai_comparator_model_id`, (d) pop-neuroscience myth phrase, (e) short `counter_evidence_and_limits`, (f) unreferenced `src-p802-*` source, (g) non-`src-p802-*` source inside `P8.02` Finding #90, and (h) missing required `channel_category`.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `cognition-bandwidth-sources` (`ring: '3C'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'Mixed-CC0-Apache-2.0-MIT'`, `canonical_targets: ['human_ai_bandwidth', 'sources']`), preserving all YAML comments.

#### [MODIFY] `data/cognition/human-ai-bandwidth.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync cognition-bandwidth && bun run merge <run-id> --apply` (expected: `29` bandwidth rows, `2,430 → 2,460` sources with `dup_urls = 4` exact, `160 → 161` PRISMA logs). Leave `brain-subsystems.yaml` (`12`) and `pricing-perf.jsonl` (`2,893`) untouched.

#### [NEW] `content/cognition/human-ai-bandwidth-benchmarks.md`
- SQLite-anchored Ring 3C monograph covering:
  1. Complete `29`-row human-vs.-silicon bandwidth matrix queried live from `v_human_ai_bandwidth` (`wpm`, `bits/s`, `ms`, `watts`, `pct_accuracy`, live `pricing_perf` `$/M` and `$/human-reading-hr`).
  2. Explicit **`[4.0, 5.5, 10.0] bits/tok` Shannon-entropy sensitivity sweep** (explaining why raw UTF-8 `32 bits/tok` is banned).
  3. Exact serving-scale ladder (`per-user stream` `20–22 tok/s` vs. `1× GB300` interactive vs. `8-H800` node vs. `72× GB300 NVL72` `100.8 kW` rack).
  4. **Six-Pillar Steelmanned Counter-Evidence** (`bits/J` GPU-TGP power normalization, RULER & *Lost in the Middle* long-context decay, `56.3%` KV-cache hit inflation `2.29×`, speed-reading & accelerated-listening refutation, *anendophasia* [noting *anendophonia* once] & `26%` DES prevalence, and `10^8:1` sensory-to-conscious compression).
  5. Explicit documentation of the `0 / 2,598` live `pricing_perf.throughput_tok_s` gap and handoff to `P8.03`–`P8.06`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding #90**: `find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026` (`step_id: 'P8.02'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['3C', '1A', '2']`, `paper_ids: ['paper_8', 'paper_1', 'paper_3', 'paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic']`, `linked_blocker_ids: ['blk/continual-online-learning', 'blk/energy-grid-zoning-ceilings']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves']`, citing strictly `src-p802-*`).
- Update `ATTRIBUTION.md` with `cognition-bandwidth-sources` (OpenAlex CC0 + MLCommons Apache-2.0 + DeepSeek MIT).
- Record `P8.02` quirks (`0 / 2,598` `pricing_perf.throughput_tok_s`, Adapter `#58`, View `#68`, Pass `4bf`, DOI-less `Brown 1992`, `mlperf.conf` symlink, `P8.02` vs `P8.04` category split) in `AGENTS.md` §6 and refresh row/view counts.
- Mark **`P8.02`** as `[x]` with date (`2026-12-29`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT channel_category) AS cats, COUNT(DISTINCT human_metric_unit) AS units, SUM(CASE WHEN ai_metric_value IS NOT NULL THEN 1 ELSE 0 END) AS paired, SUM(CASE WHEN ai_metric_value IS NULL THEN 1 ELSE 0 END) AS human_only, SUM(CASE WHEN min_blended_3to1_usd IS NOT NULL THEN 1 ELSE 0 END) AS live_priced FROM v_human_ai_bandwidth;"` *(expect `29, 10, 5, 16, 13, 16`)*
   - `bun run query "SELECT obs_id, channel_category, human_metric_unit, human_metric_value, ai_comparator_model_id, ai_metric_value, ROUND(silicon_to_human_ratio, 3) AS ratio, ratio_direction, min_blended_3to1_usd, human_reading_hour_output_usd FROM v_human_ai_bandwidth ORDER BY channel_category, obs_id;"`
   - `bun run query "SELECT COUNT(*) AS p802_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt FROM sources WHERE source_id LIKE 'src-p802-%';"` *(expect `30, 30, 30`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `90`, `161`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Re-verify all `27` OpenAlex DOIs/titles + citation counts and confirm exact MLPerf v6.0 `6.0-0078` (`GB300`) & DeepSeek Day 6 numbers match cached raw bytes verbatim.
   - Verify `[4.0, 5.5, 10.0] bits/tok` sweep and GPU-TGP-only `bits/J` lower bounds explicitly against `20 W` biological brain power draw.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/cognition-bandwidth.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync cognition-bandwidth --offline --dry-run && bun run sync cognition-subsystems --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `7` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bf`, `build:db` w/ `68` SQL / `69` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P8.02): compile 29 human-AI bandwidth benchmarks and 30 zero-auth citations" --branch auto/phases-4-8 --mode implement --unit phase_8_step_02 --step P8.02 --json`
