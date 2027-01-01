# Implementation Plan — `P2.14` (Ingest Hugging Face Open Model Cards & arXiv / Semantic Scholar Primary Papers)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_14`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_14.md`

## Goal Description
Mirror full Markdown model cards **strictly for OSI/CC permissive open-weight models** (verifying `PERMISSIVE_SNAPSHOT_LICENSES` guard) and harvest canonical arXiv/S2 paper metadata & citation velocity for Tier-1 models.

## Locked Decisions From `grill.md`
- **Q1 (We have 150 huggingface-hub aliases in aliases.yaml (plus 4)**: (Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 open models + frontier Tier-2 open families: Qwen, DeepSeek, Llama, Gemma, Mistral/Mixtral, OLMo, GPT-OSS, GLM, Kimi, Nemotron, Phi-4, MiniMax) — mirroring full README.md into content/sources/open-cards/ ONLY when live HF SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, recording structured_digest_only for restricted open-weights, and upgrading generic 'Open-Weights' licenses in models_tier2.jsonl to verified ...
- **Q2 (Live probing confirmed Semantic Scholar returns HTTP 429 without)**: (Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly velocity via OpenAlex CC0 (zero-auth, 200 OK; optional Semantic Scholar enrichment only when SEMANTIC_SCHOLAR_API_KEY is set), add nullable citation_count & citation_velocity_per_yr fields to PrimarySourceSchema, and wire primary_source_ids on all 22 Tier-1 models in models.yaml (plus foundational scaling/benchmark papers)
- **Q3 (ly should we enforce snapshot staging and SHA-256 integrity)**: (Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dry-runs never touch content/, copy them atomically into content/sources/open-cards/ during merge --apply, and add a Pass 4 invariant in validator.ts checking that every full_markdown_snapshot source has an existing local_path matching content_sha256

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Step `P2.14`: Hugging Face Open Model Cards & arXiv / OpenAlex Primary Papers

## Goal Description

Build two zero-auth reproducible ingestion adapters for Ring 1A primary-source provenance (`hf-cards` and `arxiv`), enforce mechanical SHA-256 & permissive-license compliance for mirrored full Markdown model cards under `content/sources/open-cards/`, harvest canonical arXiv paper metadata plus empirical citation velocity via OpenAlex CC0 (with optional Semantic Scholar enrichment when `SEMANTIC_SCHOLAR_API_KEY` is set), and wire verified `primary_source_ids` across all **22 Tier-1 anchor models** in `data/registries/models.yaml`.

---

## Locked Design Decisions (from `/grill-me`)

1. **`hf-cards` Scope & License Audit**:
   - Curated **`32` flagship open-weight models** spanning `2018–2026` (all `9` Tier-1 open-weight models + `23` frontier Tier-2 open-weight families: `OpenAI gpt-oss`, `Microsoft Phi-4`, `Meta Llama 3.3/4`, `Google Gemma 3/4`, `DeepSeek V3.2/V4`, `Qwen 3/3.5/4`, `Zhipu GLM-5.x`, `Moonshot Kimi K2.5/K3`, `Mistral Large 4 / Small 4`, `NVIDIA Nemotron 3 Ultra`, `MiniMax M3`).
   - Fetch live Hugging Face Hub metadata (`GET /api/models/<repo>`) to resolve authoritative SPDX license tags (`cardData.license` / `license:*` tags) and commit SHAs.
   - **Strict `PERMISSIVE_SNAPSHOT_LICENSES` Guard**: Mirror full `README.md` into `content/sources/open-cards/<slug>.md` (`storage_mode: 'full_markdown_snapshot'`, `local_path: 'content/sources/open-cards/<slug>.md'`) **ONLY** when live verified SPDX is on `PERMISSIVE_SNAPSHOT_LICENSES` (`MIT`, `Apache-2.0`, `CC-BY-4.0`, `BSD-3-Clause`, etc.). For restricted/custom open-weight licenses (`Llama-3.1-Community`, `Gemma`, `Qwen-License`, `Modified-MIT`, `other`), **never** mirror Markdown — emit `storage_mode: 'structured_digest_only'` and `local_path: null`.
   - Upgrade placeholder `"Open-Weights"` / `"Open-Weights-Unrestricted"` / `"Open-Weights-Restricted"` `license_spdx` strings in `data/registries/models-tier2.jsonl` to the live verified SPDX identifier (via `models_tier2` upsert diff).
2. **`arxiv` Citation Velocity & Tier-1 Linkage**:
   - Live probing confirmed unauthenticated Semantic Scholar returns `HTTP 429`, while **arXiv Atom API** (`export.arxiv.org/api/query`) and **OpenAlex CC0 API** (`api.openalex.org/works`) both return `HTTP 200` zero-auth with exact `cited_by_count` and multi-year `counts_by_year` citation velocity.
   - Extend `PrimarySourceSchema` (`packages/schema/src/core.ts`) cleanly with nullable `citation_count` (`int().nonnegative().nullable().default(null)`) and `citation_velocity_per_yr` (`number().nonnegative().nullable().default(null)` — computed as trailing 2-year / recent full-year mean citations/yr from `counts_by_year`). Support optional Semantic Scholar cross-check when `SEMANTIC_SCHOLAR_API_KEY` is present in `.env`.
   - Harvest **`30` canonical arXiv papers** (all Tier-1 models with arXiv preprints + foundational scaling/alignment/open-frontier papers: Kaplan Scaling Laws, Data-Constrained Scaling, LoRA, FlashAttention, DPO, DeepSeekMath GRPO, OLMo 2, Qwen3, Kimi K2, GLM-4.5, GPT-OSS, etc.) plus verified `structured_digest_only` system-card / announcement `PrimarySource` entries for Tier-1 closed models without arXiv papers, and wire `primary_source_ids` on all **22 / 22 Tier-1 models** in `data/registries/models.yaml`.
3. **Atomic Staged Snapshots & Pass 4 Validator Integrity Guard**:
   - Extend `staging.ts` (`AdapterRunOutput.stagedFiles`, `staging/<runId>/files/<relPath>`) so `--dry-run` and unmerged staging runs **never** write into `content/sources/open-cards/`; `mergeStagedRun(..., { apply: true })` copies staged snapshot files atomically into `rootDir` before running 4-pass validation (and cleans them up on rollback!).
   - Add a mechanical **Pass 4 policy check** in `packages/cli/src/validator.ts`: every `PrimarySource` with `storage_mode === 'full_markdown_snapshot'` MUST have a non-null `local_path` under `content/`, the file MUST exist on disk, and its live SHA-256 digest MUST equal `content_sha256`.

---

## Architecture & Data Flow

```mermaid
flowchart LR
  HFAPI["HF Hub API (/api/models/{repo})<br/>+ Raw README.md"] --> HFC["hf-cards.ts<br/>PERMISSIVE_SNAPSHOT_LICENSES guard"]
  HFC -->|"Permissive SPDX"| SF["staging/<runId>/files/<br/>content/sources/open-cards/*.md"]
  HFC -->|"All 32 models"| TBL1["sources + aliases + models_tier2 (SPDX upgrade)"]
  ARX["arXiv Atom API<br/>(batched id_list, <=1 req/3s)"] --> ARXA["arxiv.ts"]
  OA["OpenAlex CC0 API<br/>(cited_by_count + counts_by_year)"] --> ARXA
  S2["Semantic Scholar API<br/>(optional SEMANTIC_SCHOLAR_API_KEY)"] -.-> ARXA
  ARXA --> TBL2["sources (30 arXiv papers + Tier-1 closed cards)"]
  SF & TBL1 & TBL2 --> MERGE["mergeStagedRun --apply<br/>+ Pass 4 SHA-256 disk check"]
```

---

## Proposed Changes

### Schema & Validation Core

#### [MODIFY] [core.ts](packages/schema/src/core.ts)
- Add two nullable default-null fields to `PrimarySourceSchema`:
  ```ts
  citation_count: z.number().int().nonnegative().nullable().default(null),
  citation_velocity_per_yr: z.number().nonnegative().nullable().default(null),
  ```
- Existing `sources.jsonl` rows automatically default to `null` with zero breakage; regenerated JSON Schema & SQLite/Parquet exports pick up both columns cleanly.

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- In **Pass 4** (policy & structural checks), validate every `sources` row where `storage_mode === 'full_markdown_snapshot'`:
  - Require non-null `local_path` starting with `content/` (no path traversal `..`).
  - Require the resolved file to exist on disk (`existsSync`).
  - If `content_sha256` is non-null, hash the file bytes with `node:crypto` SHA-256 and fail hard if the digest mismatches.
- Add positive and negative unit tests in [pipeline.test.ts](packages/cli/test/pipeline.test.ts) (valid snapshot passes; missing file or tampered SHA-256 hard-fails Pass 4).

---

### Pipeline Staging & Merge Atomicity

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts) & [staging.ts](packages/pipeline/src/staging.ts)
- Extend `AdapterRunOutput` with optional `stagedFiles?: readonly StagedFileArtifact[]` (`{ readonly relativePath: string; readonly content: Uint8Array | string; readonly sha256: string }`).
- In `stageRun()`: when `!dryRun`, write `stagedFiles` into `staging/<runId>/files/<relativePath>` and record their paths + SHA-256 digests in `manifest.json` (`stagedFiles` manifest array) and `report.md` (never writing to `rootDir/content/` during sync or dry-run!).
- In `mergeStagedRun(..., { apply: true })`: backup any pre-existing target files, copy staged files into `rootDir/<relativePath>`, run full 4-pass `validateDataset(rootDir)` (which now mechanically verifies every snapshot file's SHA-256 on disk!), and restore/remove copied files atomically if validation fails.
- Note on `sources` table merge policy: keep `append_only` for `sources`, and ensure `hf-cards` & `arxiv` emit deterministic `source_id`s (`src-hf-card-<slug>`, `src-arxiv-<id>`) so offline replays produce exact `0` added / `0` updated / `0` conflicts.

---

### Two New Production Adapters & Unit Tests

#### [NEW] [hf-cards.ts](packages/pipeline/src/adapters/hf-cards.ts)
- Adapter `id: 'hf-cards'`, `providerId: 'huggingface-hub'`, `ring: '1A'`, `paperId: 'paper_1'`.
- Pure exported helpers:
  - `normalizeHfLicenseSpdx(cardLicense, tags)`: maps Hugging Face license tags (`mit`, `apache-2.0`, `cc-by-4.0`, `bsd-3-clause`, `llama3.1`, `llama4`, `gemma`, `qwen`, `other`, etc.) into canonical SPDX or explicit non-permissive tags (rejecting ambiguous `other` / custom agreements from `full_markdown_snapshot`).
  - `CURATED_HF_OPEN_TARGETS`: `32` curated flagship open-weight canonical models across all eras/families (`2018–2026`).
- Flow per target:
  1. Fetch `GET https://huggingface.co/api/models/<repo>` (cached under `.cache/raw/huggingface-hub/<date>/`).
  2. Resolve authoritative SPDX license via `normalizeHfLicenseSpdx`.
  3. If `isPermissiveSnapshotLicense(spdx)` is **`true`**: fetch raw `https://huggingface.co/<repo>/raw/main/README.md`, compute exact SHA-256, stage verbatim Markdown under `stagedFiles` at `content/sources/open-cards/<slug>.md`, and emit `PrimarySource` with `storage_mode: 'full_markdown_snapshot'`, `local_path: 'content/sources/open-cards/<slug>.md'`, `content_sha256: sha256`.
  4. If `isPermissiveSnapshotLicense(spdx)` is **`false`**: do **not** mirror full Markdown; emit `PrimarySource` with `storage_mode: 'structured_digest_only'`, `local_path: null`, `content_sha256: apiRes.sha256`.
  5. Emit missing `huggingface-hub` aliases (e.g., `openai-community/gpt2-xl`, `EleutherAI/pythia-12b`, `mistralai/Mixtral-8x7B-Instruct-v0.1`, `google-bert/bert-large-uncased`).
  6. For Tier-2 models whose existing `license_spdx` is a generic placeholder (`Open-Weights`, `Open-Weights-Unrestricted`, `Open-Weights-Restricted`) and live HF returned a concrete SPDX/license string, emit a `models_tier2` upsert row upgrading `license_spdx` (and `openness_level` if verified permissive/restricted) without altering any other field!

#### [NEW] [arxiv.ts](packages/pipeline/src/adapters/arxiv.ts)
- Adapter `id: 'arxiv'`, `providerId: 'arxiv-api'`, `ring: '1A'`, `paperId: 'paper_1'`, `optionalEnvVars: ['SEMANTIC_SCHOLAR_API_KEY']`.
- Pure exported helpers:
  - `parseArxivAtomXml(xml)`: zero-dependency deterministic XML parser extracting `<entry>` fields (`id` → bare arXiv ID without `vN`, `title`, `authors`, `published`, `updated`, `primary_category`, `absUrl`).
  - `computeOpenAlexVelocity(countsByYear, publishedYear, currentYear)`: computes trailing 2-full-year mean citations/year (or pro-rated current-year velocity for newly released 2025–2026 papers so recent breakthroughs like `DeepSeek-R1` aren't artificially zeroed!).
  - `CURATED_ARXIV_PAPERS`: `30` canonical arXiv IDs spanning Tier-1 models (`1706.03762` Transformer, `1810.04805` BERT, `2005.14165` GPT-3, `2203.15556` Chinchilla, `2203.02155` InstructGPT, `2302.13971` LLaMA-1, `2303.08774` GPT-4 Technical Report, `2304.01373` Pythia, `2401.04088` Mixtral 8x7B, `2402.00838` OLMo, `2403.05530` Gemini 1.5, `2407.21783` Llama 3 Herd, `2412.15115` Qwen2.5, `2412.19437` DeepSeek-V3, `2501.12948` DeepSeek-R1) + foundational scaling/paradigm/frontier papers (`2001.08361` Kaplan Scaling Laws, `2106.09685` LoRA, `2205.14135` FlashAttention, `2305.16264` Data-Constrained LMs, `2305.18290` DPO, `2402.03300` DeepSeekMath/GRPO, `2501.00656` OLMo 2, `2505.09388` Qwen3, `2507.20534` Kimi K2, `2508.06471` GLM-4.5, `2508.10925` gpt-oss, `2403.08295` Gemma, `2503.19786` Gemma 3, `2412.08905` Phi-4, `2507.06261` Gemini 2.5).
  - `CURATED_CLOSED_TIER1_CARDS`: curated `structured_digest_only` `PrimarySource` entries for the 7 Tier-1 models without arXiv preprints (`GPT-2` Radford et al. 2019, `ChatGPT` Nov 2022 announcement, `GPT-4o` System Card, `Claude 3.5 Sonnet` Model Card, `OpenAI o1` System Card, `OpenAI o3` System Card, `Claude 4` System Card, `GPT-6.1 Skydive` launch record).
- Batches arXiv Atom requests politely (`<= 1 req/3s`, `15` IDs/call = `2` HTTP requests total!) and OpenAlex CC0 citation queries (`?filter=doi:...`, `2` HTTP requests total!), caching every raw XML/JSON response in `.cache/raw/arxiv-api/<date>/` for instant `0`-diff offline replay.

#### [NEW] [hf-cards-arxiv.test.ts](packages/pipeline/test/hf-cards-arxiv.test.ts)
- Unit tests for `normalizeHfLicenseSpdx`, `parseArxivAtomXml`, `computeOpenAlexVelocity`.
- End-to-end local `Bun.serve` fixture tests verifying:
  - Permissive `MIT`/`Apache-2.0` card is staged in `staging/<runId>/files/` (NOT written on `--dry-run`), copied into `content/sources/open-cards/` on `merge --apply`, and passes Pass 4 SHA-256 disk check.
  - Restricted `Llama-3.1-Community` / `other` card is **never** mirrored to `content/sources/open-cards/` (`storage_mode: 'structured_digest_only'`, `local_path: null`).
  - `models_tier2` placeholder `"Open-Weights"` license upgrades cleanly to verified SPDX.
  - `arxiv` parses Atom XML + OpenAlex `counts_by_year`, populates `citation_count` & `citation_velocity_per_yr`, and BOTH `hf-cards` & `arxiv` replay with exact **`0` diffs** offline.

---

### Tier-1 Linkage, Registries & Findings

#### [MODIFY] [models.yaml](data/registries/models.yaml)
- Populate `primary_source_ids` on all **22 / 22 Tier-1 anchor models** referencing the exact merged `src-arxiv-*`, `src-hf-card-*`, and `src-system-card-*` IDs (validated by 4-pass FK checks!).

#### [MODIFY] [providers.yaml](data/registries/providers.yaml) & [AGENTS.md](AGENTS.md)
- Update `arxiv-api` & `huggingface-hub` notes (documenting Semantic Scholar unauthenticated `429` vs. OpenAlex CC0 citation velocity fallback and HF `cardData.license` SPDX quirks).

#### Stage 3–6 Empirical Audit & Paper VIII Synthesis Finding
- Inspect live mirrored model cards, live HF SPDX license breakdown (how many `"Open-Weights"` frontier models are truly OSI permissive MIT/Apache-2.0 vs. restricted custom licenses!), and live citation velocity trajectories across Epochs 0–4 (`Transformer`, `BERT`, `GPT-3`, `Chinchilla`, `LLaMA-1`, `GPT-4`, `LoRA`, `FlashAttention`, `DPO`, `DeepSeek-V3`, `DeepSeek-R1` — comparing breakthrough citation velocity across eras!).
- Append verified finding(s) to [findings.jsonl](data/synthesis/findings.jsonl), check off `P2.14` in [ROADMAP.md](ROADMAP.md), update `walkthrough.md`, and verify `bun run ci` exits `0`.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` (including new `hf-cards-arxiv.test.ts` + Pass 4 SHA-256 snapshot tamper tests in `pipeline.test.ts`)
2. `bun run sync hf-cards` & `bun run sync arxiv` → inspect staged reports & license/citation anomalies → `bun run merge <runId> --apply`
3. `bun run sync hf-cards --offline --dry-run` & `bun run sync arxiv --offline --dry-run` (must report **`0` added, `0` updated, `0` conflicts, `0` schema errors**, and never modify `content/` during dry-run)
4. `bun run ci` (full `typecheck && lint && test && validate && build:db && export:parquet`, must exit `0`)

### Manual Verification
- Confirm `content/sources/open-cards/` contains ONLY verified OSI/CC permissive model cards (zero Llama/Gemma/Qwen-License restricted cards) and every `models.yaml` Tier-1 anchor (`22/22`) has `>= 1` verified `primary_source_ids` link.
- Confirm `staging/` is clean and no `git commit` is run unless requested.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
