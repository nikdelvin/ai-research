# Implementation Plan — `P5.02` (Ingest Embodied AI & VLA Foundation Models, Teleop Data Scaling & Wave 3B Physical Telemetry)

## Goal Description
Build and execute zero-auth Adapter **#44** (`packages/pipeline/src/adapters/embodied-vla.ts`) to catalog **`24` frontier and open-weight Vision-Language-Action (VLA) and embodied foundation models** (`2022-12` `RT-1` through `2026-01` `Figure Helix 02`) into canonical `data/robotics/embodied-models.jsonl`, contrasting real-world teleoperation hours vs. simulation/synthetic generation (`Isaac Sim` / `GR00T-Dreams` / `MuJoCo` / `OmniGibson`), dual-system control frequencies (`semantic_loop_frequency_hz` vs. `control_frequency_hz`), human intervention rates, and **Moravec's Paradox 2.0** physical/tactile ceilings parallel to `P3.13` Wave 3A desktop telemetry. Extend `EmbodiedAiModelSchema` strictly additively (`+10` nullable/defaulted fields) while keeping `DATASET_MANIFEST.length === 55` intact, reuse `10` existing canonical `sources.jsonl` entries (`0` duplicate canonical URLs), register `toyota-research-institute` in `orgs.yaml` and `embodied-vla-sources` in `providers.yaml`, add validator **Pass `4ai`** (`6` cross-row invariants + negative unit tests), expose SQLite View **`#50 v_embodied_vla_landscape`** (`50` SQL views / `51` JSON exports), author SQLite-anchored dossier `content/robotics/embodied-ai-vla-and-moravec.md`, and append Paper VIII Finding **#69**.

**`ROADMAP.md` Completion Gate**: Catalog frontier Vision-Language-Action (VLA) and embodied models (`Physical Intelligence π0/π0.5`, `Google Gemini Robotics / RT-2`, `NVIDIA GR00T N1`, `Figure Helix`, `Tesla FSD/Optimus End-to-End VLA`, `AgiBot GO-1`, `OpenVLA`), contrasting real-world teleoperation data hours vs. sim-to-real transfer (`Isaac Sim`/`MuJoCo`), closed-loop control frequencies, human intervention rates, and **Moravec's Paradox 2.0** physical/tactile reliability ceilings parallel to Wave 3A desktop telemetry.

---

## Locked Decisions From `grill.md`
- **`P5.02-Q1` (Additive `EmbodiedAiModelSchema` Extensions & Cross-Table Linkage)**: Keep `DATASET_MANIFEST.length === 55` intact; extend `EmbodiedAiModelSchema` (`packages/schema/src/robotics.ts`) additively with `10` nullable/defaulted fields (`param_count_billions`, `action_head_type`, `target_embodiment_scope`, `semantic_loop_frequency_hz`, `human_intervention_rate_pct`, `human_intervention_notes`, `data_scale_evidence_tier`, `sim_engine_or_dataset_notes`, `linked_platform_ids`, `secondary_source_ids`); wire array FKs (`linked_platform_ids -> robot_platforms`, `secondary_source_ids -> sources`) and expanded FTS5 `searchFields` on `embodied_models` in `packages/schema/src/manifest.ts`.
- **`P5.02-Q2` (Zero-Auth Adapter #44, Source Reuse & Upstream Quirk Routing)**: Build zero-auth Adapter #44 (`packages/pipeline/src/adapters/embodied-vla.ts`, registered in `packages/pipeline/src/index.ts` and `packages/pipeline/src/rate-limiter.ts`) caching live `HTTP 200` artifacts under `.cache/raw/embodied-vla/<YYYY-MM-DD>/` across 3 deterministic streams (arXiv Export Atom API honoring `3.1s` pacing; unauthenticated Hugging Face Model API JSON; primary lab HTML, GitHub repos & Tesla SEC Form 10-Q Q3 2026 HTML). Route around `pi.website` (`429`), gated HF repos (`401`), and `404` slugs without bypassing access controls; reuse `10` already-canonical `sources.jsonl` rows (`0` duplicate canonical URLs); emit `src-vla-*` `metadata_only` sources with real 64-hex SHA-256 (honest `null` only on WAF-403/429 hosts), sorted `embodied_models` (`upsert`), and `1` `PrismaScreeningLog`.
- **`P5.02-Q3` (24-Model Catalog Scope, Undisclosed Teleop Honesty & Org Registration)**: Catalog **`24` canonical embodied models** (`RT-1` through `Figure Helix 02`); keep datasets/benchmarks (`DROID`, `SIMPLER`, `BEHAVIOR-1K`, `RoboArena`) strictly as cited `PrimarySource` rows (never fake model rows); store `null` (never fabricated proxies) for undisclosed teleop hours, sim hours, control frequencies, or intervention rates with explicit `data_scale_evidence_tier` and `human_intervention_notes`; append `toyota-research-institute` to `data/registries/orgs.yaml` and register `embodied-vla-sources` in `data/registries/providers.yaml` (preserving all YAML comments).
- **`P5.02-Q4` (Moravec's Paradox 2.0 Wave 3A ↔ Wave 3B Bridge & Lock Isolation)**: Leave `data/corpora/sources.yaml` (`src/wave3-embodied-robotics`), `data/registries/blockers.yaml` (`13`), `data/audits/claim-audits.jsonl` (`39`), `data/geopolitics/supply-chokepoints.yaml` (`19`), and `data/observations/real-world-rcts.jsonl` (`47`) completely untouched during `P5.02` so `ring1b-inventory.test.ts` and `phase4-inventory.test.ts` (`0 / 7,856`) stay 100% green until `P5.03`/`P5.08`; bridge `P3.13` Wave 3A baselines with Wave 3B physical ceilings and steelmanned bypasses in `content/robotics/embodied-ai-vla-and-moravec.md` + Paper VIII Finding **#69**.
- **`P5.02-Q5` (Validator Pass `4ai`, View `#50` & Offline-Replay Tests)**: Add `validator.ts` **Pass `4ai`** enforcing `6` cross-row invariants (+ negative unit tests in `packages/cli/test/pipeline.test.ts`); add per-model SQLite View **`#50 v_embodied_vla_landscape`** (`50` SQL views / `51` JSON exports, updating `packages/cli/test/pipeline.test.ts:140` `50 -> 51`) with `sim_to_real_hours_ratio` and `motor_to_semantic_freq_ratio` and zero pooled teleop+sim totals; add deterministic arXiv/HF/HTML fixture + `0`-diff `upsert` offline replay tests in `packages/pipeline/test/embodied-vla.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: arXiv API metadata, Hugging Face Model API JSON, proprietary lab blogs (`Figure`, `Google DeepMind`, `NVIDIA GEAR`, `1X`), GitHub repository HTML, and Tesla SEC Form 10-Q HTML MUST emit `PrimarySource` with `storage_mode: 'metadata_only'` (never `full_markdown_snapshot` on non-OSI pages). Store real lowercase 64-hex SHA-256 hashes of cached raw bytes under `.cache/raw/embodied-vla/<YYYY-MM-DD>/`; honest `null` only on WAF/403/429 hosts (never bypass anti-bot/CAPTCHA/auth).
  - **Pass `4ag` Hygiene**: Dedicated non-bare-root canonical URLs (`pathname !== '/'`), `published_at <= captured_at`, zero `U+FFFD`/control characters, zero shell-`$` corruption, zero orphan source `.md` files.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `embodied_models` is **`upsert`** (`staging.ts:46`), `sources` is **`upsert`** protected by `preserveCanonicalSourceEnrichments()`, `prisma_logs` and `synthesis_findings` are **`append_only`**.
  - **Zero-Fabrication & Exact-Number Verification**: Never impute teleop hours, sim hours, frequencies, or intervention rates for closed/undisclosed models. During Tick 2 Stage 2, extract and cross-check exact publication dates, parameter counts, teleop hours, sim hours, control frequencies, and benchmark/intervention numbers directly from the cached arXiv Atom/abstracts (and arXiv HTML/PDF where needed), HF API JSON, Figure HTML, NVIDIA GEAR HTML, and Tesla SEC Form 10-Q HTML before merging.
  - **Phase 3/4 Lock Isolation**: Leave `data/corpora/sources.yaml`, `data/registries/blockers.yaml`, `claim_audits`, `supply_chokepoints`, and `real_world_rcts` completely untouched. `phase4-cards.ts` boundary guard (`computePhase4SourceIds()`) already prevents Phase 5 `src-vla-*` `local_path: null` rows from entering Phase 4 targets.
- **Verified Upstream Quirks (All Live-Probed `2026-12-27`)**:
  1. `pi.website/blog/{pi0,pi05,pistar06}` return **`HTTP 429`**, and `huggingface.co/api/models/PhysicalIntelligence/{pi0,pi05_base}` return **`HTTP 401`** → route through arXiv API (`2410.24164`, `2501.09747`, `2504.16054`, `2511.14759`), `github.com/Physical-Intelligence/openpi` (`HTTP 200`), and `huggingface.co/api/models/lerobot/{pi0_base,pi05_base}` (`HTTP 200`).
  2. `deepmind.google/discover/blog/*` redirects to `deepmind.google/blog/*` → use canonical `/blog/` URLs for new rows (`gemini-robotics-brings-ai-into-the-physical-world`, `gemini-robotics-on-device-brings-ai-to-local-robotic-devices`); preserve existing `src-lab-blog-google-deepmind-gemini-robotics-er-1-5` untouched.
  3. `1x.tech/discover/redwood` and `developer.nvidia.com/blog/nvidia-announces-isaac-gr00t-n1-open-humanoid-robot-foundation-model/` return **`HTTP 404`** → use verified `HTTP 200` URLs (`1x.tech/discover/1x-world-model`, `1x.tech/discover/introducing-neo-gamma`, `research.nvidia.com/labs/gear/gr00t-n1_5/`, `research.nvidia.com/labs/gear/gr00t-n1_6/`, `github.com/NVIDIA/Isaac-GR00T`, `arxiv.org/abs/2503.14734`).
  4. `huggingface.co/api/models/{thu-ml/RDT-1B,unitreerobotics/UnifoLM-VLA-0}` return **`HTTP 401`** → reuse existing `src-hf-card-tsinghua-university-rdt-1b` (`robotics-diffusion-transformer/rdt-1b`, `HTTP 200`), plus `unitreerobotics/UnifoLM-WMA-0-Base` (`HTTP 200`) and `github.com/unitreerobotics/unifolm-world-model-action` (`HTTP 200`).
  5. **Existing Canonical `sources.jsonl` Reuse (`10` IDs — DO NOT duplicate URLs)**:
     - `src-paper-google-deepmind-rt-1` (`arxiv.org/abs/2212.06817`)
     - `src-paper-google-deepmind-rt-2` (`arxiv.org/abs/2307.15818`)
     - `src-paper-google-deepmind-rt-2-x` (`arxiv.org/abs/2310.08864`)
     - `src-paper-other-industry-pi0-5-pi-0-5` (`arxiv.org/abs/2504.16054`)
     - `src-lab-blog-google-deepmind-gemini-robotics-er-1-5` (`deepmind.google/discover/blog/gemini-robotics-15-brings-ai-agents-into-the-physical-world/`)
     - `src-lab-blog-other-industry-pi0-6-pi-0-6` (`pi.website/download/pistar06.pdf`)
     - `src-hf-card-stanford-university-openvla` (`huggingface.co/openvla/openvla-7b`)
     - `src-hf-card-tsinghua-university-rdt-1b` (`huggingface.co/robotics-diffusion-transformer/rdt-1b`)
     - `src-hf-card-uc-berkeley-octo-base` (`huggingface.co/rail-berkeley/octo-base`)
     - `src-tesla-optimus-20k-week-2026` (`youtube.com/watch?v=-WLDlulHV-4`)
  6. **arXiv Export API Pacing**: Respect `arxiv-api` `minIntervalMs: 3100, maxConcurrent: 1` (batch all `17` new arXiv IDs in a single `id_list=...&max_results=30` query).
  7. **SEC EDGAR User-Agent**: Use `'ai-research/0.4 (nikdelvin.dev@gmail.com)'` when fetching Tesla Form 10-Q Q3 2026 (`https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm`).

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/robotics.ts`
- Export two additive enums:
  - `ActionHeadTypeSchema = z.enum(['autoregressive_discrete', 'flow_matching', 'diffusion_transformer', 'continuous_l1_regression', 'latent_action_diffusion', 'world_model_planner', 'end_to_end_neural_policy'])`
  - `EmbodimentScopeSchema = z.enum(['single_arm', 'bimanual_arms', 'mobile_manipulator', 'humanoid_upper_body', 'humanoid_full_body', 'cross_embodiment'])`
- Extend `EmbodiedAiModelSchema` additively (`10` nullable/defaulted fields; import `EvidenceTierSchema` from `./common.ts`):
  - `param_count_billions: z.number().positive().nullable().default(null)`
  - `action_head_type: ActionHeadTypeSchema.nullable().default(null)`
  - `target_embodiment_scope: EmbodimentScopeSchema.default('cross_embodiment')`
  - `semantic_loop_frequency_hz: z.number().positive().nullable().default(null)`
  - `human_intervention_rate_pct: z.number().min(0).max(100).nullable().default(null)`
  - `human_intervention_notes: z.string().min(1).nullable().default(null)`
  - `data_scale_evidence_tier: EvidenceTierSchema.default('E4_EMPIRICAL_FORENSIC')`
  - `sim_engine_or_dataset_notes: z.string().min(1).nullable().default(null)`
  - `linked_platform_ids: z.array(SlugIdSchema).default([])`
  - `secondary_source_ids: z.array(SlugIdSchema).default([])`
- Export inferred types `ActionHeadType`, `EmbodimentScope`, and `EmbodiedAiModelInput`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`. Update `embodied_models` entry:
  - Add FKs: `{ field: 'linked_platform_ids', targetTable: 'robot_platforms', isArray: true }`, `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }`.
  - Expand `searchFields.body` to `['org_id', 'architecture_type', 'action_head_type', 'target_embodiment_scope', 'openness_level', 'zero_shot_eval_notes', 'human_intervention_notes', 'sim_engine_or_dataset_notes']`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative tests for extended `EmbodiedAiModelSchema` (valid dual-system Helix row, valid undisclosed-teleop null row, invalid `human_intervention_rate_pct > 100`, invalid `action_head_type`, invalid `semantic_loop_frequency_hz <= 0`), confirming defaults apply cleanly and `DATASET_MANIFEST.length === 55`.

#### [NEW] `packages/pipeline/src/adapters/embodied-vla.ts`
- Export pure deterministic helpers for unit testing:
  - `parseArxivAtomFeed(xml)` → parses `<entry>` nodes into `{ id, published, title, summary, authors }` map keyed by bare arXiv ID (strips version suffix `vN`).
  - `parseHfModelMetadata(json)` → validates & extracts `{ id, createdAt, license, downloads }`.
  - `parseFigureHelixMetrics(html, expectedTokens)` → verifies live Helix / Helix 02 HTML anchors (`500 hours`, `200 Hz`, `7B`, `80M`, `1,000 hours`, `1 kHz`, `109,504` etc. — verified verbatim in Tick 2 against cached HTML).
  - `buildEmbodiedModelId(orgSlug, modelSlug)` → deterministic `SlugIdSchema` key (`embodied-<org>-<slug>` or `<org>-<slug>`).
- Implement `embodiedVlaAdapter: SyncAdapter` (`id: 'embodied-vla'`, `providerId: 'embodied-vla-sources'`, `ring: '2B'`, `paperId: 'paper_6'`, zero `requiredEnvVars`):
  - **Stream 1 — arXiv Export API Atom Feed** (`export.arxiv.org/api/query?id_list=2403.09227,2403.12945,2405.05941,2405.12213,2406.09246,2410.07864,2410.24164,2501.09747,2502.19645,2503.06669,2503.14734,2503.20020,2506.01844,2506.18123,2507.05331,2510.03342,2511.14759&max_results=30`, paced under `arxiv-api` `3.1s`). Emit `17` `src-vla-arxiv-*` `metadata_only` sources sharing the real SHA-256 of the cached XML response (verify `published_at` directly from `<published>` XML node; note `2504.16054` is intentionally omitted because `src-paper-other-industry-pi0-5-pi-0-5` already owns it!).
  - **Stream 2 — Public Hugging Face Model API JSON** (`nvidia/GR00T-N1-2B`, `nvidia/GR00T-N1.5-3B`, `nvidia/GR00T-N1.6-3B`, `lerobot/pi0_base`, `lerobot/pi05_base`, `lerobot/smolvla_base`, `agibot-world/GO-1`, `unitreerobotics/UnifoLM-WMA-0-Base`). Emit `8` `src-vla-hf-*` `metadata_only` sources with real per-response SHA-256 and `published_at` parsed from `createdAt`.
  - **Stream 3 — Primary Lab HTML, GitHub & Tesla SEC Form 10-Q**: Cache `figure.ai/news/helix`, `figure.ai/news/helix-02`, `deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/`, `deepmind.google/blog/gemini-robotics-on-device-brings-ai-to-local-robotic-devices/`, `research.nvidia.com/labs/gear/gr00t-n1_5/`, `research.nvidia.com/labs/gear/gr00t-n1_6/`, `1x.tech/discover/1x-world-model`, `1x.tech/discover/introducing-neo-gamma`, `github.com/Physical-Intelligence/openpi`, `github.com/NVIDIA/Isaac-GR00T`, `github.com/unitreerobotics/unifolm-world-model-action`, and `sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm` (polite `ROBOTICS_SEC_USER_AGENT`), emitting `src-vla-*` `metadata_only` sources with real SHA-256 (honest `null` only if a host returns `403`/`429`).
  - **Canonical `24`-Model Catalog** (sorted deterministically by `id`; exact numbers cross-checked against cached primary papers/pages during Tick 2):
    | # | `id` | `org_id` | Release | Architecture | Action Head | Primary `source_id` | Linked Platform(s) |
    | :---: | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
    | 1 | `google-rt-1` | `google-deepmind` | `2022-12-13` | `vla_end_to_end` | `autoregressive_discrete` | `src-paper-google-deepmind-rt-1` (reuse) | `[]` |
    | 2 | `google-rt-2` | `google-deepmind` | `2023-07-28` | `vla_end_to_end` | `autoregressive_discrete` | `src-paper-google-deepmind-rt-2` (reuse) | `[]` |
    | 3 | `berkeley-octo-base` | `uc-berkeley` | `2024-05-20` | `vla_end_to_end` | `diffusion_transformer` | `src-vla-arxiv-2405-12213` | `[]` |
    | 4 | `stanford-openvla-7b` | `stanford-university` | `2024-06-13` | `vla_end_to_end` | `autoregressive_discrete` | `src-vla-arxiv-2406-09246` | `[]` |
    | 5 | `tsinghua-rdt-1b` | `tsinghua-university` | `2024-10-10` | `vla_end_to_end` | `diffusion_transformer` | `src-vla-arxiv-2410-07864` | `[]` |
    | 6 | `pi-pi0` | `physical-intelligence` | `2024-10-31` | `vla_end_to_end` | `flow_matching` | `src-vla-arxiv-2410-24164` | `[]` |
    | 7 | `pi-pi0-fast` | `physical-intelligence` | `2025-01-16` | `vla_end_to_end` | `autoregressive_discrete` | `src-vla-arxiv-2501-09747` | `[]` |
    | 8 | `figure-helix` | `figure-ai` | `2025-02-20`* | `hierarchical_vlm_policy` | `end_to_end_neural_policy` | `src-vla-figure-helix` | `["figure-02"]` |
    | 9 | `stanford-openvla-oft` | `stanford-university` | `2025-02-27` | `vla_end_to_end` | `continuous_l1_regression` | `src-vla-arxiv-2502-19645` | `[]` |
    | 10 | `agibot-go-1` | `agibot` | `2025-03-09` | `hierarchical_vlm_policy` | `latent_action_diffusion` | `src-vla-arxiv-2503-06669` | `["agibot-a2"]` |
    | 11 | `nvidia-groot-n1` | `nvidia` | `2025-03-18` | `hierarchical_vlm_policy` | `diffusion_transformer` | `src-vla-arxiv-2503-14734` | `[]` |
    | 12 | `google-gemini-robotics` | `google-deepmind` | `2025-03-25` | `hierarchical_vlm_policy` | `end_to_end_neural_policy` | `src-vla-arxiv-2503-20020` | `[]` |
    | 13 | `pi-pi0-5` | `physical-intelligence` | `2025-04-22` | `hierarchical_vlm_policy` | `flow_matching` | `src-paper-other-industry-pi0-5-pi-0-5` (reuse) | `[]` |
    | 14 | `nvidia-groot-n1-5` | `nvidia` | `2025-05-28`* | `hierarchical_vlm_policy` | `diffusion_transformer` | `src-vla-nvidia-groot-n1-5` | `[]` |
    | 15 | `huggingface-smolvla` | `huggingface` | `2025-06-02` | `vla_end_to_end` | `flow_matching` | `src-vla-arxiv-2506-01844` | `[]` |
    | 16 | `google-gemini-robotics-on-device` | `google-deepmind` | `2025-06-24`* | `vla_end_to_end` | `end_to_end_neural_policy` | `src-vla-deepmind-gemini-rob-on-device` | `[]` |
    | 17 | `tri-lbm` | `toyota-research-institute` | `2025-07-07` | `vla_end_to_end` | `diffusion_transformer` | `src-vla-arxiv-2507-05331` | `["boston-dynamics-atlas-electric"]` |
    | 18 | `unitree-unifolm-wma-0` | `unitree-robotics` | `2025-09-09`* | `world_model_action` | `world_model_planner` | `src-vla-hf-unitree-unifolm-wma-0` | `["unitree-g1"]` |
    | 19 | `google-gemini-robotics-1-5` | `google-deepmind` | `2025-10-02` | `hierarchical_vlm_policy` | `end_to_end_neural_policy` | `src-vla-arxiv-2510-03342` | `[]` |
    | 20 | `pi-pi-star-0-6` | `physical-intelligence` | `2025-11-18` | `vla_end_to_end` | `flow_matching` | `src-vla-arxiv-2511-14759` | `[]` |
    | 21 | `nvidia-groot-n1-6` | `nvidia` | `2025-12-01`* | `hierarchical_vlm_policy` | `diffusion_transformer` | `src-vla-nvidia-groot-n1-6` | `["unitree-g1"]` |
    | 22 | `1x-world-model-neo` | `1x-technologies` | `2025-09-01`* | `world_model_action` | `world_model_planner` | `src-vla-1x-world-model` | `["1x-neo"]` |
    | 23 | `figure-helix-02` | `figure-ai` | `2026-01-27`* | `hierarchical_vlm_policy` | `end_to_end_neural_policy` | `src-vla-figure-helix-02` | `["figure-02"]` |
    | 24 | `tesla-optimus-e2e-vla` | `tesla` | `2026-10-22`* | `vla_end_to_end` | `end_to_end_neural_policy` | `src-vla-tesla-10q-q3-2026` | `["tesla-optimus-gen3"]` |
    *(Dates marked `*` MUST be verified verbatim from the cached HTML/JSON/SEC headers during Tick 2 Stage 2.)*
  - Emit `1` `PrismaScreeningLog` documenting identified, deduplicated, screened, included (`24` models + new `src-vla-*` sources), and excluded (e.g., duplicates/datasets kept as sources/gated 401 endpoints).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register & export `embodiedVlaAdapter` as Adapter **#44** (`43` zero-auth + `1` optional `.env`).
- Add polite rate limits: `'embodied-vla-sources': { minIntervalMs: 500, maxConcurrent: 2 }`.

#### [NEW] `packages/pipeline/test/embodied-vla.test.ts`
- Deterministic unit tests verifying:
  1. `parseArxivAtomFeed` extracts exact `id`, `published`, `title`, and strips `vN` suffixes from Atom XML fixture.
  2. `parseHfModelMetadata` parses public HF JSON and throws cleanly on malformed responses.
  3. `parseFigureHelixMetrics` extracts/validates Helix & Helix 02 tokens and fails loudly on missing anchors.
  4. Catalog enforces zero duplicate `canonical_url` against `data/observations/sources.jsonl` (reusing the `10` canonical IDs) and keeps `null` for undisclosed metrics rather than imputing fake values.
  5. `0`-diff / `0`-conflict `upsert` offline replay running `runAdapter` twice against cached mock responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ai`** right after Pass `4ah` validating `parsed.embodied_models`:
  1. Unique `(org_id, name.toLowerCase().trim())` composite tuple.
  2. Dual-system frequency ordering: when both `semantic_loop_frequency_hz` and `control_frequency_hz` are non-null, require `control_frequency_hz >= semantic_loop_frequency_hz`.
  3. Non-empty anchor guard: at least one of `real_world_teleop_hours_est`, `sim_hours_est`, `control_frequency_hz`, `param_count_billions`, or `human_intervention_notes` must be non-null.
  4. Simulation provenance guard: when `sim_hours_est !== null && sim_hours_est > 0`, require non-null `sim_engine_or_dataset_notes`.
  5. Deduplicated FK arrays: no duplicate elements inside `linked_platform_ids` or `secondary_source_ids`, and `secondary_source_ids` must not repeat `source_id`.
  6. Date & intervention guard: `release_date` within `['2017-01-01', '2030-12-31']`, and when `human_intervention_rate_pct !== null`, require non-null `human_intervention_notes`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#50 v_embodied_vla_landscape`** (`50` SQL views / `51` JSON exports including `summary.json`): joins `embodied_models em` with `orgs o` and `sources s`, computing per-row `sim_to_real_hours_ratio` (only when `real_world_teleop_hours_est > 0 AND sim_hours_est IS NOT NULL`) and `motor_to_semantic_freq_ratio` (only when `semantic_loop_frequency_hz > 0 AND control_frequency_hz IS NOT NULL`), ordered by `(em.release_date ASC, em.id ASC)` — **zero pooled real-teleop + synthetic-sim totals**.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(50)` → **`51`** (line 140), and assert `v_embodied_vla_landscape.json` exists with `>= 24` rows.
- Add negative unit tests for **Pass `4ai`**: (a) duplicate `(org_id, name)` tuple, (b) `control_frequency_hz < semantic_loop_frequency_hz`, (c) all-null anchor row, (d) `sim_hours_est > 0` with `sim_engine_or_dataset_notes: null`, (e) `secondary_source_ids` repeating `source_id` / duplicate `linked_platform_ids`, (f) out-of-window `release_date` (`2015-01-01`) and `human_intervention_rate_pct` with `human_intervention_notes: null`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml`
- Append `toyota-research-institute` (`Toyota Research Institute (TRI)`, `academic` or `robotics_oem` matching `OrganizationSchema`, `US`, `https://www.tri.global`) preserving all YAML comments.

#### [MODIFY] `data/registries/providers.yaml`
- Append `embodied-vla-sources` documenting arXiv API, public Hugging Face Model API, Figure/DeepMind/NVIDIA GEAR/1X primary engineering reports, GitHub, and Tesla SEC EDGAR 10-Q provenance & quirks (`pi.website` `429`, gated HF `401`, undisclosed proprietary teleop limits).

#### [MODIFY] `data/robotics/embodied-models.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync embodied-vla && bun run merge <run-id> --apply`. (Keep `data/corpora/sources.yaml`, `data/registries/blockers.yaml`, `claim_audits`, `supply_chokepoints`, and `real_world_rcts` completely untouched!)

#### [NEW] `content/robotics/embodied-ai-vla-and-moravec.md`
- SQLite-anchored Ring 2B dossier with:
  1. **Executive Summary & VLA Lineage (`2022–2026`, `n=24`)**: Architectural shift from discrete autoregressive (`RT-1/RT-2/OpenVLA`) → continuous flow/diffusion (`π0`/`RDT-1B`/`GR00T N1`) → dual-system (`Helix`, `GR00T`) → 1 kHz whole-body (`Helix 02`) & RL-with-corrections (`π*0.6`).
  2. **Master 24-Model Teleop vs. Simulation & Dual-System Control Table**: Exact SQLite-verified `param_count_billions`, `real_world_teleop_hours_est`, `sim_hours_est`, `sim_to_real_hours_ratio`, `semantic_loop_frequency_hz`, `control_frequency_hz`, `motor_to_semantic_freq_ratio`, `openness_level`, `data_scale_evidence_tier`, and honest `unreported` cells.
  3. **Wave 3A Desktop vs. Wave 3B Physical Telemetry & Moravec's Paradox 2.0**: Live SQLite coupling to `P3.13` (`OSWorld-Verified 93.5% → WorkArena L3 11.5%`, `p^n` compounding decay, enterprise ZDR walls) vs. Wave 3B physical reality (`~10^2–10^4` teleop hours vs. `~10^13–10^14` text tokens = `~10^9–10^10×` modality data gap in action-labeled trajectories, contact-rich tactile latency, hardware actuation wear, battery limits).
  4. **Independent Evaluation Reality vs. Lab Demos**: `DROID` (cross-scene real manipulation), `SIMPLER` (sim-to-real correlation), `BEHAVIOR-1K` (1,000 household activities), `RoboArena` (distributed double-blind A/B), and `TRI LBM` (blind randomized trials showing fine-tuned gains vs. mixed raw zero-shot).
  5. **Steelmanned Counter-Evidence & Emerging Bypasses**: `GR00T-Dreams` synthetic trajectory scaling (`~6,500h` / `11h` compute), `Helix 02` (`1 kHz` neural S0 replacing `109,504` LOC C++ + multi-hour structured parcel sorting), `π*0.6` RECAP on-policy RL with expert interventions, `OpenVLA-OFT` parallel decoding speedup, and `SmolVLA` consumer-GPU open weights — plus explicit limits (structured-vs.-unstructured gap, undisclosed intervention rates, non-standardized real-world evals).
  6. **Bidirectional Falsification Triggers**: Explicit bull vs. bear thresholds for `2027–2030`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#69** (`find-embodied-vla-teleop-bottleneck-dual-system-control-and-moravec-2-0-2026`, `finding_kind: 'empirical_law'`, `step_id: 'P5.02'`, `rings: ['1B', '2B']`, `paper_ids: ['paper_2', 'paper_6', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, anchored to live `src-vla-*` and reused canonical `source_ids`).
- Update `ATTRIBUTION.md` with arXiv, Hugging Face LeRobot/NVIDIA/AgiBot/Unitree, Figure AI, Google DeepMind, NVIDIA GEAR, 1X, and Tesla SEC EDGAR 10-Q citations.
- Update `AGENTS.md` §6 with verified `P5.02` upstream quirks (`pi.website` `429`, gated HF `401`, `1x.tech`/`developer.nvidia.com` `404` routes, `10` reused canonical source IDs, Phase 3/4 lock isolation).
- Mark **`P5.02`** as `[x]` in `ROADMAP.md` with `2026-12-27` date and verified SQLite summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT architecture_type, openness_level, data_scale_evidence_tier, COUNT(*) AS n, SUM(CASE WHEN real_world_teleop_hours_est IS NOT NULL THEN 1 ELSE 0 END) AS has_teleop, SUM(CASE WHEN sim_hours_est IS NOT NULL THEN 1 ELSE 0 END) AS has_sim, SUM(CASE WHEN control_frequency_hz IS NOT NULL THEN 1 ELSE 0 END) AS has_hz FROM embodied_models GROUP BY 1, 2, 3 ORDER BY 1, 2;"`
   - `bun run query "SELECT id, release_date, param_count_billions, real_world_teleop_hours_est, sim_hours_est, sim_to_real_hours_ratio, semantic_loop_frequency_hz, control_frequency_hz, motor_to_semantic_freq_ratio, human_intervention_rate_pct FROM v_embodied_vla_landscape ORDER BY release_date;"`
   - `bun run query "SELECT em.id, em.linked_platform_ids, em.source_id, s.content_sha256 IS NOT NULL AS has_sha FROM embodied_models em JOIN sources s ON s.source_id = em.source_id ORDER BY em.id;"`
   - `bun run query "SELECT COUNT(*) AS bad_empty FROM embodied_models WHERE real_world_teleop_hours_est IS NULL AND sim_hours_est IS NULL AND control_frequency_hz IS NULL AND param_count_billions IS NULL AND human_intervention_notes IS NULL;"` *(must equal `0`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url, COUNT(*) c FROM sources GROUP BY canonical_url HAVING c > 1);"` *(must not increase above baseline)*
   - `bun run search "Helix"` / `bun run search "GR00T"` / `bun run search "OpenVLA"` (verify FTS5 indexing on `embodied_models`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Verify exact numbers directly inside cached arXiv abstracts/papers, HF JSON, Figure HTML, NVIDIA GEAR HTML, and Tesla SEC Form 10-Q HTML.
   - Contrast lab demo claims against `RoboArena` blind A/B evaluations, `TRI LBM` randomized trials, `SIMPLER` sim-to-real correlations, and `BEHAVIOR-1K` long-horizon household failure modes.
   - Steelman breakthroughs (`GR00T-Dreams`, `Helix 02` `1 kHz` S0, `π*0.6` RECAP, `OpenVLA-OFT`, `SmolVLA`) alongside explicit physical/data/safety ceilings.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/embodied-vla.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/ring1b-inventory.test.ts packages/cli/test/phase4-inventory.test.ts`
   - `bun run sync embodied-vla --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync robotics-deployments --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.02): ingest embodied AI & VLA models, teleop scaling, and Moravec 2.0 dossier" --branch auto/phases-4-8 --mode implement --unit phase_5_step_02 --step P5.02 --json`
4. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.02 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
