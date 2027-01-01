# Implementation Plan — `P2-RT4` (Phase 2 Red-Team Round 4 — Rounds 7–11 Final Zero-Flaw Convergence (32/32 Probes))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_redteam_r4`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_round7_convergence.md`

## Goal Description
Merge remaining 3 split-identity twins (`1,202 -> 1,199` models), verify `0 / 17,985` `unfilled_gap`, `22/22` zero-diff offline adapter replay, and `32/32` adversarial probes with `0` defects.

## Locked Decisions From `grill.md`
- **Q1 (we resolve the 3 split-identity duplicate models (tencent/tencent-hy4 vs)**: (Recommended) Merge all 3 duplicate twins into clean canonical IDs (tencent/hy4, cohere/command-a, and Tier-1 alibaba-qwen/qwen-2.5-72b -> 1,199 truly unique models), remap all aliases/evals/composites/pricing/compute, and add a Pass 4h validator guard against shared HF repo URLs

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Phase 2 Convergence & Scientific Accuracy Plan (Round 7)

## Goal Description

Round-7 hostile peer-reviewer probing (`15` new checks across `6*N*D` physics, cross-org/cross-date twin scans, HF URL sharing, license-vs-openness parity, and all `104` `diffusion_media` + `156` `scientific_domain` models) surfaced **4 remaining hidden flaw clusters** that were not visible in Rounds 1–6. This plan eliminates every single defect at its root, adds two new mechanical validator guards (Pass `4b` license-openness parity + Pass `4h` shared-HF-repo deduplication), refreshes all downstream analytics/digests/docs, and executes a clean Round-8 verification sweep confirming **zero remaining flaws** before amending the consolidated Phase 2 commit.

---

## User Review Required

> [!IMPORTANT]
> Approved `/grill-me` decision:
> - **Split-Identity Deduplication (`1,202 → 1,199` truly unique canonical models)**: Merge `tencent/tencent-hy4` → `tencent/hy4`, `cohere/cohere-command-a` → `cohere/command-a`, and orphan Tier-2 `alibaba-qwen/qwen2.5-instruct-72b` → Tier-1 `alibaba-qwen/qwen-2.5-72b`, consolidating all aliases, evals, composites (ECI + LMArena), pricing, and compute onto one canonical model ID per model, and enforce Pass `4h` mechanical deduplication against shared HF repo URLs.

> [!NOTE]
> Per standing repository rules, **no `git commit` or `git push`** will be run unless you explicitly ask.

---

## Proposed Changes

### Component 1 — Merge `3` Split-Identity Duplicate Models (`1,202 → 1,199`) & Pass `4h` Validator Guard

#### [MODIFY] [hf-discovery.ts](packages/pipeline/src/adapters/hf-discovery.ts) & [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts)
- Remove duplicate discovery entries for `alibaba-qwen/qwen2.5-instruct-72b`, `cohere/cohere-command-a`, and `tencent/tencent-hy4` (their surviving canonical IDs `alibaba-qwen/qwen-2.5-72b`, `cohere/command-a`, and `tencent/hy4` already own the exact same official HF repos).
- Remap `enrichment-registry.ts` entry `'cohere/cohere-command-a'` → `'cohere/command-a'`.

#### [MODIFY] [aliases.yaml](data/registries/aliases.yaml), [models-tier2.jsonl](data/registries/models-tier2.jsonl), [evals.jsonl](data/observations/evals.jsonl), [composites.jsonl](data/observations/composites.jsonl), [compute.jsonl](data/observations/compute.jsonl)
- Redirect all aliases pointing to the `3` retired duplicate IDs onto their surviving canonical IDs (`tencent/hy4`, `cohere/command-a`, `alibaba-qwen/qwen-2.5-72b`).
- Consolidate all `evals` (`10` rows on `tencent/tencent-hy4` → `tencent/hy4`, `1` row on `cohere/cohere-command-a` → `cohere/command-a`, ensuring deterministic `obs_id` parity with `epoch-benchmarks` & `evaleval-eee` offline replay) and `composites` (`epoch_eci 160.29` on `tencent/tencent-hy4` → `tencent/hy4`, unifying ECI + LMArena WebDev + `5` pricing points!).
- Remove the duplicate `compute` row `comp-epoch-alibaba-qwen-qwen2-5-instruct-72b` (Tier-1 `alibaba-qwen/qwen-2.5-72b` already carries canonical `comp-epoch-alibaba-qwen-qwen-2-5-72b` with `7.8e24` FLOPs + `18T` tokens) and retire the `3` duplicate rows from `models-tier2.jsonl` (`1,180 → 1,177` Tier-2; `22 + 1,177 = 1,199` total models).
- Verify `epoch-models`, `epoch-benchmarks`, `evaleval-eee`, `hf-cards`, `openrouter`, `model-cards`, and `model-enrichment` all replay with exact `0` diffs against the `1,199` deduplicated canonical models!

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add **Pass `4h`** mechanical deduplication check: hard-fail CI if two distinct models share the exact same canonical Hugging Face model repository URL (`https://huggingface.co/<org>/<repo>`) unless one model ID explicitly denotes a quantized artifact (`-gguf`, `-int4`, `-int8`, `-fp8`, `-awq`, `-gptq`).

---

### Component 2 — Full-Population `architecture_type` Accuracy Sweep (`~60` Models) & Root-Cause Fix

#### [MODIFY] [epoch-models.ts](packages/pipeline/src/adapters/epoch-models.ts)
- Fix the root cause in `inferDenseActiveAndArch`: stop blindly mapping every `modality_class === 'diffusion_media'` model to `architecture_type: 'diffusion'`.
  - Recognize explicit architecture families cleanly (`diffusion` only for confirmed diffusion/flow-matching models like DDPM, LDM, SD, SDXL, SD3, DiT, Imagen, DALL-E 2/3, Sora, Veo, Runway Gen, Midjourney, FLUX, Movie Gen, W.A.L.T, Qwen-Image, Seedance, Firefly, Lyria, Emu, eDiff-I, etc.; `vision_cnn` for StyleGAN/GAN/MobileNet/EfficientNet/NASNet/CoAtNet/ShuffleNet/SENet/PyramidNet/WideResNet/BiT/DINOv2/EVA/Swin/MoCo/DnCNN/EDSR; `rl_policy` for AlphaGo/AlphaZero/MuZero/AlphaStar/OpenAI Five/DreamerV3/IMPALA/DQN/CURL; `encoder_decoder` for Whisper/T5/UL2/LongT5/ProtT5/Parti; `encoder_only` for HuBERT/wav2vec/w2v-BERT/Conformer/ContextNet/BigSSL/data2vec-speech/ProBERTa; `hybrid_ssm` for Mamba/HyenaDNA/S4; `moe` for `meta-ai/nllb` 54.5B Sparsely Gated MoE).

#### [MODIFY] [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts) & [model-enrichment.ts](packages/pipeline/src/adapters/model-enrichment.ts)
- Extend `VerifiedModelSpecEnrichment` with optional `input_modalities`, `output_modalities`, `openness_level`, and `license_spdx` override fields (applied deterministically in Stage 3 of `model-enrichment.ts`).
- Apply verified corrections across:
  - **`~35` non-diffusion models inside `diffusion_media`** (`openai/whisper` → `encoder_decoder`; `hubert`/`w2v-bert`/`wave2vec-2.0-large`/`data2vec-speech`/`bigssl`/`conformer*`/`contextnet*` → `encoder_only`; `stylegan*`/`biggan*`/`wgan-gp`/`srgan`/`pg-swgan`/`bigbigan`/`stargan-v2`/`vqgan-plus-clip`/`projected-gan`/`xmc-gan`/`dncnn`/`edsr`/`moco`/`swin-transformer-v2-swinv2-g`/`trinet`/`encodec` → `vision_cnn`/`other`; `dall-e` 1/`igpt-xl`/`musenet`/`cogview`/`cogvideo`/`parti`/`maskgit-imagenet`/`make-a-scene`/`phenaki`/`spn-imagenet-128` → `dense`/`encoder_decoder`; `mamba-24m-sc09` → `hybrid_ssm`).
  - **`10` genuine diffusion models mislabeled `dense`** (`stable-diffusion-xl-sdxl`, `stable-diffusion-3`, `ddpm-ip-celeba`, `dit-xl-2`, `dit-xl-2-plus-cads`, `diffusion-renderer`, `movie-gen-video`, `w.a.l.t`, `qwen-image`, plus `uc-berkeley/denoising-diffusion-probabilistic-models-lsun-bedroom` → `modality_class: 'diffusion_media', architecture_type: 'diffusion'`).
  - **`meta-ai/nllb` (`54.5B`)** → `architecture_type: 'moe'`, `params_active_b: 3.3` (caught by `6*N*D` physics check!), and **`google-deepmind/fgn` & `huawei/pangu-weather`** → `architecture_type: 'other'` (multi-model lead-time ensembles, not sparse token-routed MoEs).
  - **`~22` `scientific_domain` / `llm_text` textbook architectures** (`alphago-zero`, `muzero`, `alphastar`, `openai-five`, `openai-five-rerun`, `dreamerv3`, `impala`, `rational-dqn-average`, `curl` → `rl_policy`; `mobilenet`, `mobilenetv2`, `efficientnetv2-xl`, `nasnet-a`, `coatnet`, `shufflenet-v1`, `senet-imagenet`, `pyramidnet`, `or-wideresnet`, `lanet-l-cifar-10`, `dinov2`, `eva-01`, `big-transfer-bit-l`, `ibm/big-little-net` → `vision_cnn`; `ul2`, `longt5`, `prott5-xl-u50` → `encoder_decoder`; `proberta` → `encoder_only`; `hyenadna` → `hybrid_ssm`).

---

### Component 3 — Reconcile `12` Unverified `L2` `Open-Weights` Licenses, Pass `4b` License Guard & `5` Modality I/O Fixes

#### [MODIFY] [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts) & [validator.ts](packages/cli/src/validator.ts)
- Reclassify all `12` models currently marked `L2_open_weights_permissive` with unverified generic `license_spdx: "Open-Weights"` to accurate `L1_open_weights_restricted` + specific license labels (`uc-berkeley/vicuna-13b-v1.1` → `Llama-1-Non-Commercial`, `zhipu-ai/chatglm2-6b` → `ChatGLM2-License`, `alibaba-qwen/qwen-1-8b` → `Qwen-Research-License`, `shanghai-ai-lab/internlm-7b` → `InternLM-License`, `stepfun/step-5` → `Step-5-License`, `minimax/minimax-m2.7` → `MiniMax-Community`, `other-industry/mythomax-l2-13b` → `Llama-2-Community`, `other-industry/skyfall-36b-v2` / `cydonia-24b-v4.1` / `unslopnemo-12b` / `schematron-v2-small` / `schematron-v2-turbo` → `Custom-Open-Weights`).
- Add mechanical **Pass `4b`** license-openness invariant in `validator.ts` (and test in `pipeline.test.ts`): `L2_open_weights_permissive` / `L3` / `L4` MUST carry an OSI/CC permissive SPDX license (`PERMISSIVE_SNAPSHOT_LICENSES`) or verified `Open-Weights-Unrestricted` (rejecting `Proprietary` or unverified generic `Open-Weights`); conversely, `L0_closed_api` and `L1_open_weights_restricted` MUST NOT carry OSI permissive licenses.
- Fix `5` modality I/O mismatches: `stability-ai/stable-point-aware-3d-spar3d` (`input: ['image'], output: ['image']`), `amazon/amazon-titan` (`modality_class: 'omni_multimodal'`), and audio-generation models (`microsoft/vall-e`, `meta-ai/multiband-diffusion`, `cmu/mamba-24m-sc09` → `output: ['audio']`).

---

### Component 4 — Re-Sync, Regenerate Digests/Inventory, Sync Docs & Execute Round-8 Zero-Defect Revalidation Loop

#### [MODIFY] [model-inventory.test.ts](packages/cli/test/model-inventory.test.ts), [ring1a-analysis.test.ts](packages/cli/test/ring1a-analysis.test.ts), [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md), [findings.jsonl](data/synthesis/findings.jsonl), [README.md](README.md), [ROADMAP.md](ROADMAP.md), [SPEC.md](SPEC.md), [AGENTS.md](AGENTS.md)
- Re-sync `model-enrichment` and `model-cards` (refreshing digests for the updated architectures/licenses and removing zero orphans), rebuild SQLite/Parquet/Croissant, and regenerate `model-coverage-inventory.{md,csv,json,html}` (`1,199` models × `15` columns = `17,985` audited cells, **`0 / 17,985` `unfilled_gap`**).
- Re-run `bun run analyze:ring1a` to verify whether unifying `tencent/hy4` (adding pricing to `ECI 160.29`) or fixing the `12` `L2` licenses shifts any Ring 1A metric — and sync every affected doc/finding if anything moves.
- Execute a **full Round-8 adversarial sweep across ALL 27 combined probes** (12 Round-6 vectors + 15 Round-7 dark-corner probes) until **`0` defects** remain!

---

## Verification Plan

### Automated Tests & End-to-End Convergence Checks
1. `bun run format && bun run ci` — exit `0`, `0` Biome warnings, `100%` passing tests across all 24 test files (updating `1,202 → 1,199` model assertions + adding Pass `4b` license-openness & Pass `4h` shared-HF-repo tests).
2. **`22 / 22` offline adapter replay** — verify exact `0` drift across every adapter after twin consolidation.
3. **Full 27-Probe Round-8 Convergence Audit** — confirm `0` split twins, `0` shared HF repos (excl. quantized derivatives), `0` `L2/L3/L4` generic `Open-Weights` licenses, `0` misclassified Whisper/GAN/SDXL/DDPM/RL/CNN/NLLB architectures, `0` modality I/O contradictions, `0 / 17,985` `unfilled_gap`, `1,199 / 1,199` local `.md` (`0` orphans, `0` broken links), and `0` stale metrics across all dossiers and synthesis tables.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
