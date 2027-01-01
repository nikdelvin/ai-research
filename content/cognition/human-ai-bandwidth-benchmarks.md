# Human Biological I/O vs. Frontier AI Symbolic Bandwidth Benchmarks (Ring 3C — `P8.02`)

> **Scope & Epistemic Notice**: Ring 3C (`Paper VIII`, *Modular Brains & Cognitive Prosthetics*) empirical bandwidth audit grounded strictly in live SQLite View **`#68` (`v_human_ai_bandwidth`)**, `data/cognition/human-ai-bandwidth.jsonl`, and **`30` SHA-256-verified `src-p802-*` primary records** (`27` live OpenAlex CC0 scholarly works spanning `1951-01-01` to `2025-09-17` with `119,063` cumulative citations, mean `4,409.7`, stored as `structured_digest_only` in `content/sources/digests/p802-*.md`, plus `3` raw GitHub permissive artifacts: **`1` `CC0-1.0` verbatim open-card** [`p802-deepseek-open-infra-2025.md`](../sources/open-cards/p802-deepseek-open-infra-2025.md) [`full_markdown_snapshot`] and **`2` `Apache-2.0` MLCommons digests**; `0` URL collisions preserving `dup_urls = 4`). Complies with Neurobiological Precision, Anti-Pop-Science (excluding popular hemispheric/evolutionary brain myths), and Academic Non-Investment-Advice rules (`SPEC.md` §9.5, `AGENTS.md` §4): same-unit parity, explicit serving-scale separation, Shannon linguistic entropy conversion (`5.5 bits/tok` mid, never raw UTF-8 `32 bits/tok`), GPU-TGP-only energy lower bounds (`has_power = false` in MLPerf v6.0), and six pillars of steelmanned counter-evidence. No cross-unit or cross-scale pooled grand mean is computed.

---

## 1. Executive Summary & Live `pricing_perf` Telemetry Disclosure

- **Canonical Dataset Scope (`P8.02` Baseline → Post-Wave 1 Total)**: **`29`** original `P8.02` append-only rows spanning `10/11` `BandwidthChannelCategorySchema` categories (`cognitive_prosthetic_rct` added in `P8.04`) and `5/6` `BandwidthMetricUnitSchema` units (`wpm`: `9`, `bits_per_sec`: `13`, `ms`: `5`, `watts`: `1`, `pct_accuracy`: `1`; `effect_pct` added in `P8.04`). **`16`** rows pair human baselines directly against **`6`** canonical `models ∪ models_tier2` LLM comparators; **`13`** baseline rows retain honest `null` silicon comparators.
  > **Post-`P8.04` & Wave 1 Reconciliation Note**: Live SQLite View `#68` (`v_human_ai_bandwidth`) now totals **`59` canonical rows** across **`11/11` categories and `6/6` units** (`12/12 = 100.0%` subsystem linkage): `P8.02`'s `29`-row baseline (`16` paired + `13` human-only) + **`18` `P8.04` `cognitive_prosthetic_rct` rows** ([cognitive-prosthetics-synergy-vs-atrophy.md](./cognitive-prosthetics-synergy-vs-atrophy.md)) + **`12` Wave 1 `human_only_baseline` rows** (`6` `bw-w1-sub-*` physiological latency rows + `6` `bw-w1-bci-*` BCI/HCI channels, plus `2` `src-p8w1-*` OpenAlex `CC0-1.0` works — cataloged 1:1 in [brain-subsystems-and-bci-catalog.md](./brain-subsystems-and-bci-catalog.md)).
- **Critical Live `pricing_perf` Audit Finding (`0 / 2,598`)**: All **`2,598`** `llm_api_token` rows in `data/observations/pricing-perf.jsonl` (`2023-09-30` to `2026-12-24`) carry `throughput_tok_s = NULL` and `ttft_ms = NULL` because only optional-key `artificial-analysis.ts` populates those fields. To preserve `0`-diff offline replay across all `57` prior adapters (notably `phase4-cards.ts`), `pricing-perf.jsonl` remains byte-untouched. Audited silicon throughput/latency comes from zero-auth MLCommons MLPerf Inference v6.0 (`summary_results.json`, `6.0-0078`, `loadgen/mlperf.conf`) and DeepSeek's 24-hour production H800 telemetry (`day_6_one_more_thing_deepseekV3R1_inference_system_overview.md`), while View `#68` joins **live `pricing_perf` API costs**, canonical context windows, and `epoch_eci` directly in SQLite.
- **Headline Asymmetry (Separated by Scale & Direction)**:
  - **Per-user production stream** (`DeepSeek-V3/R1`, `21 tok/s` mid): `945.0 wpm` (`6.30×` spontaneous speech, `3.97×` silent non-fiction reading) and `115.5 bits/s` (`2.95×` universal `39.15 bits/s` speech rate).
  - **Per-GPU aggregate interactive throughput (`1× GB300`, `1,400 W` GPU-TGP)**: `1,402.91 bits/s` (`35.07×` reading) for dense `Llama-3.1-405B`, `19,145.65 bits/s` (`478.64×`) for sparse MoE `DeepSeek-R1`, and `51,730.48 bits/s` (`1,293.26×`) for sparse MoE `gpt-oss-120b`.
  - **Per-8-H800 node aggregate**: `81,400 bits/s` decode (`2,035.00×`), `1,449,310.5 wpm` uncached compute prefill (`6,089.54×`), and `405,350 bits/s` total prefill including `56.3%` KV-cache prefix hits (`10,133.75×`, **`2.29×` headline cache inflation**).
  - **Interactive first-token latency (`ms`, `ratio = human / ai`, `< 1` = human faster)**: Human subvocal inner speech (`300 ms`) is **`5.0×` faster** than MLPerf `DeepSeek-R1` interactive TTFT SLA (`1,500 ms`, `ratio = 0.2000`); human VWFA word recognition (`210 ms`) is **`21.4×` faster** than MLPerf `Llama-3.1-405B` interactive TTFT SLA (`4,500 ms`, `ratio = 0.0467`).
  - **Power draw (`watts`)**: One `NVIDIA GB300` GPU module draws `1,400 W` TGP (`70.00×` the `20 W` whole human brain); a `72-GPU` `GB300 NVL72` rack draws `100,800 W` GPU-TGP alone (`5,040×` brain).
- **Row #29 Unit-Purity Refinement**: Rather than misusing `pct_accuracy` to encode DeepSeek's `56.3%` KV-cache hit rate, Row `#29` (`bw-llm-ingest-dsv3-total-kvcache-bits`) is recorded cleanly in **`bits_per_sec`** (`73.7k tok/s × 5.5 = 405,350 bits/s`), keeping `pct_accuracy` strictly reserved for retrieval/comprehension accuracy (`bw-llm-ingest-mixtral-ruler-128k-pct`, `44.5%`).
- **Paper X Coupling**: Logged as **Paper X Finding `#90`** (`find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026`), citing strictly `src-p802-*` sources for zero cross-phase adapter drift.

---

## 2. Complete 29-Row Bandwidth Matrix (`v_human_ai_bandwidth`)

Queried live from `dist/ai-research.sqlite` (`ORDER BY channel_category ASC, obs_id ASC`). For `ms` rows, `ratio_direction = lower_is_better_human_over_ai` (`> 1` = silicon faster, `< 1` = human faster). For `watts` rows, `ratio_direction = lower_is_better_ai_over_human_cost_penalty` (`> 1` = silicon power-cost penalty, NOT speedup). For all other paired units, `ratio_direction = higher_is_better_ai_over_human`. Human-reading-hour output cost uses `19,040` output tokens (`238 wpm × 60 min ÷ 0.75 words/tok × min_output_usd_per_m ÷ 1,000,000`).

| `obs_id` | Category | Unit | Human (`low–high`) | AI Model (`ai_metric`) | Ratio (`log10`) | Direction | Min Blended `$/M` | `$/Human Reading-Hr` | Tier |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| `bw-auditory-accelerated-ceiling-wpm` | `auditory_comprehension` | `wpm` | `275` (`250–300`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-auditory-conversation-listen-wpm` | `auditory_comprehension` | `wpm` | `160` (`120–210`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-conscious-hick-choice-bits` | `conscious_throughput` | `bits_per_sec` | `7` (`4–10`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-conscious-power-watts` | `conscious_throughput` | `watts` | `20` (`18–22`) | `deepseek/deepseek-r1` (`1,400`) | `70.0000×` (`1.8451`) | `lower_is_better (cost penalty, a/h)` | `$0.960` | `$0.041698` | `E1` |
| `bw-conscious-throughput-zheng-bits` | `conscious_throughput` | `bits_per_sec` | `10` (`5–15`) | `openai/gpt-oss-120b` (`366.67`) | `36.6670×` (`1.5643`) | `higher_is_better` | `$0.070` | `$0.003237` | `E1` |
| `bw-inner-speech-anendophasia-bits` | `inner_speech` | `bits_per_sec` | `10` (`5–15`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-inner-speech-articulatory-latency-ms` | `inner_speech` | `ms` | `300` (`200–600`) | `deepseek/deepseek-r1` (`1,500`) | `0.2000×` (`-0.6990`) | `lower_is_better (h/a)` | `$0.960` | `$0.041698` | `E1` |
| `bw-llm-ingest-dsv3-total-kvcache-bits` | `llm_context_ingestion` | `bits_per_sec` | `40` (`35–45`) | `deepseek/deepseek-v3` (`405,350`) | `10,133.7500×` (`4.0058`) | `higher_is_better` | `$0.175` | `$0.005331` | `E1` |
| `bw-llm-ingest-dsv3-uncached-wpm` | `llm_context_ingestion` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-v3` (`1,449,310.5`) | `6,089.5399×` (`3.7846`) | `higher_is_better` | `$0.175` | `$0.005331` | `E1` |
| `bw-llm-ingest-mixtral-ruler-128k-pct` | `llm_context_ingestion` | `pct_accuracy` | `90` (`80–95`) | `mistral-ai/mixtral-8x7b` (`44.5`) | `0.4944×` (`-0.3059`) | `higher_is_better` | `$0.120` | `$0.004570` | `E4` |
| `bw-llm-gen-dsr1-gb300-gpu-bits` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `deepseek/deepseek-r1` (`19,145.65`) | `478.6413×` (`2.6800`) | `higher_is_better` | `$0.960` | `$0.041698` | `E1` |
| `bw-llm-gen-dsr1-user-wpm` | `llm_text_generation` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-r1` (`945`) | `3.9706×` (`0.5989`) | `higher_is_better` | `$0.960` | `$0.041698` | `E1` |
| `bw-llm-gen-dsv3-node-decode-bits` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `deepseek/deepseek-v3` (`81,400`) | `2,035.0000×` (`3.3086`) | `higher_is_better` | `$0.175` | `$0.005331` | `E1` |
| `bw-llm-gen-gptoss120b-gb300-gpu-bits` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `openai/gpt-oss-120b` (`51,730.48`) | `1,293.2620×` (`3.1117`) | `higher_is_better` | `$0.070` | `$0.003237` | `E1` |
| `bw-llm-gen-llama405b-gb300-gpu-bits` | `llm_text_generation` | `bits_per_sec` | `40` (`35–45`) | `meta-ai/llama-3.1-405b` (`1,402.91`) | `35.0728×` (`1.5450`) | `higher_is_better` | `$3.500` | `$0.066640` | `E1` |
| `bw-llm-gen-llama405b-ttft-ms` | `llm_text_generation` | `ms` | `210` (`170–250`) | `meta-ai/llama-3.1-405b` (`4,500`) | `0.0467×` (`-1.3307`) | `lower_is_better (h/a)` | `$3.500` | `$0.066640` | `E1` |
| `bw-motor-fitts-manual-bits` | `proprioceptive_motor_control` | `bits_per_sec` | `10` (`8–12`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-motor-typing-skilled-wpm` | `proprioceptive_motor_control` | `wpm` | `60` (`40–100`) | `meta-ai/llama-3.1-8b` (`1,500`) | `25.0000×` (`1.3979`) | `higher_is_better` | `$0.025` | `$0.000762` | `E1` |
| `bw-raw-optic-nerve-bits` | `raw_sensory_input` | `bits_per_sec` | `8,750,000` (`8.7M–10M`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-raw-sensory-total-bits` | `raw_sensory_input` | `bits_per_sec` | `1,000,000,000` (`100M–1B`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E5` |
| `bw-reading-comprehension-ceiling-wpm` | `silent_reading` | `wpm` | `300` (`250–350`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-reading-silent-fiction-wpm` | `silent_reading` | `wpm` | `260` (`175–320`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-reading-silent-nonfiction-wpm` | `silent_reading` | `wpm` | `238` (`175–300`) | `deepseek/deepseek-v3` (`945`) | `3.9706×` (`0.5989`) | `higher_is_better` | `$0.175` | `$0.005331` | `E1` |
| `bw-speech-crosslang-syllable-bits` | `speech_production` | `bits_per_sec` | `39` (`35–43`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-speech-production-rate-wpm` | `speech_production` | `wpm` | `150` (`120–180`) | `deepseek/deepseek-r1` (`945`) | `6.3000×` (`0.7993`) | `higher_is_better` | `$0.960` | `$0.041698` | `E1` |
| `bw-speech-universal-rate-bits` | `speech_production` | `bits_per_sec` | `39.15` (`37–41`) | `deepseek/deepseek-r1` (`115.5`) | `2.9502×` (`0.4699`) | `higher_is_better` | `$0.960` | `$0.041698` | `E1` |
| `bw-visual-it-object-decode-ms` | `visual_classification` | `ms` | `125` (`100–150`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-visual-rsvp-gist-ms` | `visual_classification` | `ms` | `13` (`13–80`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |
| `bw-visual-saccade-face-ms` | `visual_classification` | `ms` | `100` (`100–120`) | *null* | *null* | `human_only_baseline` | *null* | *null* | `E4` |

### Canonical Comparator Context, Parameter Sparsity & ECI (`v_human_ai_bandwidth`)

| `model_id` | Params (Total / Active B) | Openness | Claimed Context | `epoch_eci` | Min Input / Output / Blended `$/M` |
| :--- | :---: | :--- | :---: | :---: | :---: |
| `deepseek/deepseek-r1` | `671 / 37` (MoE) | `L2_open_weights_permissive` | `128,000` | `138.64` | `$0.550 / $2.190 / $0.960` |
| `deepseek/deepseek-v3` | `671 / 37` (MoE) | `L1_open_weights_restricted` | `128,000` | `131.74` | `$0.140 / $0.280 / $0.175` |
| `meta-ai/llama-3.1-405b` | `405 / 405` (Dense) | `L1_open_weights_restricted` | `128,000` | `128.24` | `$3.500 / $3.500 / $3.500` |
| `meta-ai/llama-3.1-8b` | `8 / 8` (Dense) | `L1_open_weights_restricted` | `131,072` | `110.83` | `$0.020 / $0.040 / $0.025` |
| `mistral-ai/mixtral-8x7b` | `46.7 / 12.9` (MoE) | `L2_open_weights_permissive` | `32,768` | `113.41` | `$0.080 / $0.240 / $0.120` |
| `openai/gpt-oss-120b` | `116.83 / 5.1` (MoE) | `L2_open_weights_permissive` | `131,072` | `139.69` | `$0.037 / $0.170 / $0.070` |

Note that all `6/6` API output prices for reading a full human non-fiction reading hour (`19,040` tokens) sit between **`$0.000762`** (`Llama-3.1-8B`) and **`$0.066640`** (`Llama-3.1-405B`) — under seven cents per hour of generated text.

---

## 3. Shannon-Entropy Token-to-Bits Sensitivity Sweep (`[4.0, 5.5, 10.0]` vs. Banned `32 bits/tok`)

Using raw UTF-8/ASCII token byte length (`~4 bytes/tok × 8 = 32 bits/tok`) inflates LLM symbolic bitrates by **`5.8×`–`8.0×`** with tokenizer encoding overhead rather than linguistic information. Following **Shannon (1951)** (`~1.0–1.3 bits/char` printed English) and **Brown et al. (1992)** (`~1.75 bits/char` upper bound, `~4 chars/tok`), this audit locks **`5.5 bits/tok`** as the central conversion and reports an explicit **`[4.0, 5.5, 10.0] bits/tok`** sensitivity band (`10.0 bits/tok` covers higher-entropy math/code):

| Silicon Row (Serving Scale) | Raw `tok/s` | Low (`4.0 bits/tok`) | **Mid (`5.5 bits/tok`)** | High (`10.0 bits/tok`) | Human Baseline | Mid Ratio | Band Ratio |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `deepseek-r1` per-user stream | `21.00` | `84.0 bits/s` | **`115.5 bits/s`** | `210.0 bits/s` | `39.15 bits/s` (speech) | **`2.95×`** | `2.15×–5.36×` |
| `gpt-oss-120b` `15 ms` TPOT SLA | `66.67` | `266.7 bits/s` | **`366.7 bits/s`** | `666.7 bits/s` | `10 bits/s` (conscious) | **`36.67×`** | `26.67×–66.67×` |
| `llama-3.1-405b` `1× GB300` interactive | `255.08` | `1,020.3 bits/s` | **`1,402.9 bits/s`** | `2,550.8 bits/s` | `40 bits/s` (reading) | **`35.07×`** | `25.51×–63.77×` |
| `deepseek-r1` `1× GB300` interactive | `3,481.03` | `13,924.1 bits/s` | **`19,145.7 bits/s`** | `34,810.3 bits/s` | `40 bits/s` (reading) | **`478.64×`** | `348.10×–870.26×` |
| `gpt-oss-120b` `1× GB300` interactive | `9,405.54` | `37,622.2 bits/s` | **`51,730.5 bits/s`** | `94,055.4 bits/s` | `40 bits/s` (reading) | **`1,293.26×`** | `940.55×–2,351.39×` |
| `deepseek-v3` `8-H800` node decode | `14,800.00` | `59,200.0 bits/s` | **`81,400.0 bits/s`** | `148,000.0 bits/s` | `40 bits/s` (reading) | **`2,035.00×`** | `1,480.00×–3,700.00×` |
| `deepseek-v3` `8-H800` total prefill (KV-hit) | `73,700.00` | `294,800.0 bits/s` | **`405,350.0 bits/s`** | `737,000.0 bits/s` | `40 bits/s` (reading) | **`10,133.75×`** | `7,370.00×–18,425.00×` |

Even at the conservative `4.0 bits/tok` lower bound, **every** aggregate GPU/node throughput sits `25×–7,370×` above a single human's `40 bits/s` reading channel — yet per-user streaming stays `2.15×–5.36×` because human attention, not hardware peak throughput, governs interactive UX.

---

## 4. Exact Serving-Scale Ladder (Zero Cross-Scale Splicing)

Conflating a single-user decode stream with a `72-GPU` rack creates spurious `10^4×`–`10^5×` headlines. This dataset separates **five** non-interchangeable serving scales:

1. **Human Biological Single-Agent Baseline (`20 W` total brain)**: `~10 bits/s` conscious serial throughput, `~39.15 bits/s` speech, `~238 wpm` (`~40 bits/s`) non-fiction reading, `~60 wpm` typing, `13–125 ms` early visual processing.
2. **Per-User Interactive Stream (`20–22 tok/s` prod. / `33–67 tok/s` TPOT SLA floor)**: `~3.0×–6.3×` speech/reading (`25×` typing on `Llama-3.1-8B` SLA), bounded on the human side by comprehension ceilings (`~275–300 wpm`) and on the silicon side by `1,500–4,500 ms` interactive TTFT SLAs (`5×–21×` slower than human subvocal/VWFA onset).
3. **Single-GPU Aggregate Interactive (`1× GB300`, `1,400 W` GPU-TGP)**: Batches dozens of concurrent users across NVLink72: `255.08 tok/s` (`Llama-3.1-405B` dense), `3,481.03 tok/s` (`DeepSeek-R1` MoE), `9,405.54 tok/s` (`gpt-oss-120b` MoE).
4. **8-GPU Node Aggregate (`8× H800`, EP32/EP144 disaggregated)**: `14.8k tok/s` decode, `32.2k tok/s` uncached prefill, `73.7k tok/s` total prefill including `56.3%` on-disk KV-cache hits (avg `226.75` nodes across 24h; `608B` input / `168B` output tokens).
5. **72-GPU Rack Aggregate (`GB300 NVL72`, `100.8 kW` GPU-TGP)**: `18,365.4 tok/s` (`Llama-3.1-405B`), `250,634 tok/s` (`DeepSeek-R1`), `677,199 tok/s` (`gpt-oss-120b`) — **`5,040×` the brain's metabolic power envelope** before host CPUs, networking, or cooling PUE.

---

## 5. Six-Pillar Steelmanned Counter-Evidence

Raw symbolic bandwidth ratios overstate practical silicon dominance unless deflated by energy, effective context fidelity, cache accounting, and human heterogeneity:

1. **Energy & `bits/J` Normalization (GPU-TGP-Only Lower Bounds)**: Whole adult human brain draws **`20 W`** (Raichle & Gusnard 2002), yielding **`0.50 bits/J`** conscious (`10 bits/s ÷ 20 W`), **`1.96 bits/J`** spoken (`39.15 ÷ 20`), **`2.00 bits/J`** silent reading (`40 ÷ 20`), and **`~5×10^7 bits/J`** raw peripheral sensory flux (`10^9 ÷ 20`). Because **all `520` rows** in MLPerf v6.0 `summary_results.json` report **`has_power = false`**, GPU power derives strictly from `Notes` (`1,400 W TGP Per GPU`) — excluding Grace CPUs, DRAM, NVLink switches, cooling, and datacenter PUE (`1.1×–1.3×`):
   - **Dense `meta-ai/llama-3.1-405b` (`1× GB300` interactive)**: `1,402.91 bits/s ÷ 1,400 W =` **`1.00 bits/J`** — **half as efficient per joule as a human brain reading silently**, exposing the severe HBM-bandwidth tax of dense 405B activation.
   - **Sparse MoE `deepseek/deepseek-r1` (`1× GB300` interactive)**: `19,145.65 ÷ 1,400 =` **`13.68 bits/J`** (`~6.8×` brain silent reading [`2.00 bits/J`] / `~7.0×` brain speech [`1.96 bits/J`], GPU-TGP only).
   - **Ultra-sparse MoE `openai/gpt-oss-120b` (`1× GB300` interactive, `5.1B` active)**: `51,730.48 ÷ 1,400 =` **`36.95 bits/J`** (`~18.5×` brain silent reading [`2.00 bits/J`] / `~18.9×` brain speech [`1.96 bits/J`], GPU-TGP only — still **six orders of magnitude below** biological raw sensory efficiency).
2. **Effective Long-Context Collapse (`Hsieh et al. 2024` RULER & `Liu et al. 2024` *Lost in the Middle*)**: Nominal context windows (`32K–2M` tokens) do not measure faithful reasoning capacity. On NVIDIA's 13-task RULER suite, `mistral-ai/mixtral-8x7b` (`32K` claimed window) drops **`94.9% @ 4K → 85.9% @ 32K → 44.5% @ 128K`** (extrapolated `4×` past native length). Even natively `128K`-claimed models degrade sharply (`Llama-3.1-8B-Instruct`: `95.5% → 77.0%`, effective `32K`; `GPT-4-1106-preview`: `96.6% → 81.2%`, effective `64K`), compounded by U-shaped middle-context retrieval drops (*Lost in the Middle*).
3. **KV-Cache Hit Inflation (`2.29×`) & Prefill-Decode Interference**: DeepSeek's Day 6 disclosure reveals **`342B / 608B` (`56.3%`)** of input tokens hit an on-disk KV cache. Total node prefill (`73.7k tok/s` = `405,350 bits/s`) therefore **inflates headline ingestion by `2.29×`** over true uncached compute prefill (`32.2k tok/s` = `1,449,310.5 wpm`). Simultaneously, shared batching induces prefill-decode interference requiring disaggregation (`DistServe`, Zhong et al. 2024), chunked prefill (`Sarathi-Serve`, Agrawal et al. 2024), or radix prefix trees (`SGLang`, Zheng et al. 2024).
4. **Speed-Reading & Accelerated-Listening Refutation**: Human symbolic consumption cannot simply be scaled to match `945 wpm` LLM streaming. **Rayner et al. (2016)** and **Brysbaert (2019)** demonstrate that commercial "speed-reading" claims above `300–400 wpm` sacrifice inferential comprehension via skimming and suppressed regressive saccades, while **Foulke & Sticht (1969)** show time-compressed listening degrades sharply above **`~275 wpm`**.
5. **Inner-Speech Heterogeneity & *Anendophasia***: Human internal verbal loops are neither universal nor synonymous with reasoning. **Heavey & Hurlburt (2008)** Descriptive Experience Sampling finds inner speech occupies **`~26%`** of waking moments (`0%–75%` across individuals). **Nedergaard & Lupyan (2024)** characterize **`anendophasia`** (informally spelled *anendophonia* in `ROADMAP.md` and some popular summaries) — intact nonverbal cognition alongside selective verbal working-memory and rhyme-judgment deficits.
6. **`10^8:1` Biological Sensory-to-Conscious Compression Asymmetry**: **Zheng & Meister (2024)** synthesize **`~10^9 bits/s`** total peripheral receptor flux (`~8.75 × 10^6 bits/s` optic nerve in **Koch et al. 2006**) compressed by **`~10^8:1`** down to **`~10 bits/s`** serial conscious behavioral throughput. Raw LLM token throughput exceeds the narrow outer-loop *output* channel (`10–40 bits/s`), not the massively parallel, continuously grounded, `20 W` sensory-motor compression hierarchy underlying biological intelligence.

---

## 6. OpenAlex Citation Triangulation (`27/27` Works) & GitHub Artifacts (`3/3`)

All **`30/30`** `src-p802-*` sources returned `HTTP 200`, passed exact identity verification (`expectedDoi` match on `26` OpenAlex works; `expectedTitleFragment` match on DOI-less **Brown et al. 1992** `W2149741699`), retained authentic `1951–2025` publication dates (`>= 1900-01-01` historical floor), and carry verified SHA-256 hashes (`0` URL collisions, `dup_urls = 4` exact).

- **OpenAlex CC0 Scholarly Totals (`27` works)**: **`119,063`** cumulative citations (mean **`4,409.7`**).
  - **Highest Cumulative Citations**: Miller (`1956`, `28,182`, `1,503.0/yr`), DeepSeek-R1 (`2025`, `21,344`, `10,590.0/yr`), Kwon et al. vLLM (`2023`, `13,457`, `6,277.0/yr`), DeepSeek-V3 (`2024`, `10,651`, `5,295.5/yr`), Liu et al. *Lost in the Middle* (`2024`, `8,861`, `3,963.5/yr`), Fitts (`1954`, `8,681`, `378.5/yr`), Levelt et al. (`1999`, `6,064`, `266.5/yr`), Shannon (`1951`, `3,505`, `247.5/yr`), Hick (`1952`, `3,048`, `169.5/yr`), Zheng et al. SGLang (`2024`, `3,013`, `1,472.5/yr`), Hsieh et al. RULER (`2024`, `2,283`, `1,099.0/yr`).
  - **Human I/O Classics**: Kirchner & Thorpe (`2005`, `726`), Potter et al. (`2013`, `673`), Crouzet et al. (`2010`, `568`), Rayner et al. (`2016`, `547`), Brown et al. (`1992`, `463`, DOI-less), Liu et al. IT decoding (`2009`, `441`), Trauzettel-Klosinski & Dietz (`2012`, `430`), Pellegrino et al. (`2011`, `419`), Perrone-Bertolotti et al. (`2014`, `419`), Salthouse (`1986`, `371`), Heavey & Hurlburt (`2008`, `360`), Tauroza & Allison (`1990`, `350`), Foulke & Sticht (`1969`, `268`).
- **Permissive Raw GitHub Artifacts (`3/3`, Dynamically Parsed)**:
  1. `src-p802-mlperf-v60-results` (`Apache-2.0`, SHA `52fa813a2783...`): `520` official rows; `6.0-0078` `GB300 NVL72` Interactive results, `has_power = false`, `1400W TGP Per GPU`.
  2. `src-p802-mlperf-loadgen-conf` (`Apache-2.0`, SHA `f6fe8510fde7...`): `loadgen/mlperf.conf` interactive TTFT/TPOT SLA targets (`1,500 ms`, `4,500 ms`, `15 ms`, `30 ms`).
  3. `src-p802-deepseek-open-infra-2025` (**`CC0-1.0`**, `full_markdown_snapshot`, [`p802-deepseek-open-infra-2025.md`](../sources/open-cards/p802-deepseek-open-infra-2025.md), SHA `3b145f129d4a...`): Day 6 24h H800 production statistics (`20–22 tok/s`, `56.3%` KV hit, `73.7k` prefill, `14.8k` decode). *(Reconciled from earlier `MIT` prose note to canonical `CC0-1.0` per Wave 2 `phase8-cards` and upstream repository license.)*

---

## 7. Completed Cross-Ring Links (`P8.03`–`P8.06` & Catalog)

- **Master Index & Wave 1 Annex**: [Ring 3C Master Index (`README.md`)](./README.md) · [Biological Subsystems (`12/12`) & Wave 1 BCI Catalog](./brain-subsystems-and-bci-catalog.md) (all `12` `bw-w1-*` rows added post-`P8.02`).
- **`P8.03` ([Genomic Bottleneck & Neuronal Recycling](./genomic-bottleneck-and-neuronal-recycling.md))**: Audits Zador's Genomic Bottleneck (`~750 MB` DNA vs. `~10^14` synapses) against cultural self-evolution, neuronal recycling, and cortical plasticity.
- **`P8.04` ([Cognitive Prosthetics: Synergy vs. Atrophy](./cognitive-prosthetics-synergy-vs-atrophy.md))**: Populates the `11th` category (`cognitive_prosthetic_rct`, unit `effect_pct`, `18` balanced `9+/9-` rows) linking Extended-Mind synergy vs. cognitive-offloading / skill-atrophy RCTs.
- **`P8.05` ([Evolutionary-Recency Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md))**: Tests the formal law coupling `brain_subsystems`, `human_ai_bandwidth` (`59` live rows), `20 W` baselines (`P2.15`), and VLA/Moravec 2.0 limits (`P5.02`).
- **`P8.06` ([Pre-Registered Cognition & BCI Forecasts](./preregistered-cognition-forecasts.md))**: Operationalizes `H2`/`H3` wall-socket `bits/J`, `1M` RULER, and human reading ceilings into Brier-scored `2027–2040+` forecasts.
