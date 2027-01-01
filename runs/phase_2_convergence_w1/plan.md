# Implementation Plan — `P2-CW1` (Phase 2 Convergence Wave 1 — Exhaustive All-Model Card Discovery & Open-Cards Mirroring)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_convergence_w1`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_all_model_cards.md`

## Goal Description
Expand primary-source model cards and verbatim permissive open-card mirrors across the full 1,202-model population (Adapter #18 `model-cards`, Pass 4a.2 digest isolation).

## Locked Decisions From `grill.md`
- **Q1 (model population should we exhaustively hunt for official model)**: ALL models, even if model is not open-weight companies like Google, OpenAI and Anthropic still publishing model card for their model explaining capabilities, benchmarks, e.t.c.
- **Q2 (we store proprietary system cards (OpenAI/Anthropic/Google/xAI) and custom-licensed open-weight)**: (Recommended) Store metadata + canonical URL + live SHA-256 in sources.jsonl for ALL ~1,200 models, AND generate clean original analytical Markdown digests (content/sources/digests/<slug>.md) for flagship/ECI closed & restricted cards (never verbatim copyrighted text)
- **Q3 (should we propagate live-verified HF/model-card ground truth back into)**: (Recommended) Full propagation: upgrade Tier-2 licenses, openness (L1 vs L2), missing params_total_b (from safetensors.total), fix misclassified other-industry L0 open models, re-run analyze:ring1a, and update P2.14/P2.15 findings, dossier, SPEC, and walkthrough if any numbers shift

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Exhaustive All-Model Card Discovery, Open-Cards Mirroring & Phase 2 Provenance Upgrade Plan

## Goal Description

Expand model-card and primary-source coverage from the initial `P2.14` sample (`33` hardcoded open-weight targets → `19` verbatim `.md` open-cards + `14` digests) to **all `1,202` canonical models** (`522` open-weight + `680` closed API) in `ai-research`, while strictly preserving public-release copyright hygiene, deterministic offline replay across all adapters, and zero-error Pass 3e + 4a–4g validation:

1. **Exhaustive Open-Weight Card Discovery & Mirroring (All `522` Open-Weight Models)**:
   - Upgrade `hf-cards` ([hf-cards.ts](packages/pipeline/src/adapters/hf-cards.ts)) from a 33-item hardcoded list to a **multi-tier full-population discovery engine** over all `522` open-weight models (`153` already in `aliases.yaml`, `+38` already in cached Epoch CSVs, `+331` discovered via official-org-scoped Hugging Face Hub API `?author=<ns>&search=<q>` + curated mappings + GitHub OSI `README.md` fallback for pre-HF 2017–2022 academic releases).
   - Mechanically enforce `PERMISSIVE_SNAPSHOT_LICENSES` (`MIT`, `Apache-2.0`, `BSD-2/3-Clause`, `CC-BY-*`, `CC0-1.0`, `ODC-BY-1.0`, `Public-Domain`):
     - Every verified OSI/CC permissive model card is mirrored verbatim into `content/sources/open-cards/<slug>.md` (`storage_mode: full_markdown_snapshot` with Pass 4a exact SHA-256 verification).
     - Every verified custom/restricted open-weight card (Llama Community, Gemma Terms, Qwen License, DeepSeek custom, Kimi-K3, GLM-5.3, Mistral Research, `other`) is recorded as `storage_mode: structured_digest_only` in `data/observations/sources.jsonl`.
2. **Exhaustive Closed & System-Card Provenance (All `680` Closed `L0` Models)**:
   - Build a new zero-auth deterministic **`model-cards`** adapter ([model-cards.ts](packages/pipeline/src/adapters/model-cards.ts)) registered as Adapter #18 in `@ai-research/pipeline`.
   - Mine direct primary-source URLs already present in cached Epoch AI CSVs (`547 / 680` closed models: `234` arXiv papers, `68` OpenAI system cards/blogs, `34` Anthropic model cards, `31` Google/DeepMind reports, `12` xAI, `12` Meta, `9` Nature, `7` bioRxiv, `6` ByteDance Seed, `5` Qwen, `4` Mistral, etc.) + web-verified curated URLs for the remaining `133` closed models (prioritizing all `41` ECI-scored closed models lacking an Epoch URL — e.g., `GPT-6 Astra`, `GPT-5.2`, `o3-pro`, `Gemini Helium`, `Gemini 3 Flash`, `Gemini 2.5/2.0/1.5`, `Qwen3.8 Max`, `Grok 2`, `GPT-3.5 Turbo`, `PaLM 2`).
   - Emit verified `structured_digest_only` `PrimarySource` entries (`source_kind`: `system_card` | `model_card` | `paper` | `lab_blog`) linked directly onto every model's `primary_source_ids`.
3. **Original Analytical Markdown Digests (`content/sources/digests/<slug>.md`) for Flagship & ECI-Scored Closed/Restricted Cards**:
   - Generate clean, original, schema-structured analytical Markdown dossiers (never copied copyrighted prose) under `content/sources/digests/<slug>.md` for all **Tier-1 + ECI-scored (`~291` models)** closed and restricted-open models, summarizing canonical metadata (org, release date, license/access tier, context/params/compute, ECI & top audited benchmark scores, primary URL & SHA-256 hash) with `local_path: "content/sources/digests/<slug>.md"` on `structured_digest_only` rows.
4. **Full Upstream Phase 2 Data Propagation & Ring 1A Recalibration**:
   - Upgrade Tier-2 placeholder licenses (`Open-Weights-Unrestricted` / `Open-Weights-Restricted`) to live-verified HF/GitHub SPDX strings and reconcile `openness_level` (`L1` vs. `L2`).
   - Backfill missing `params_total_b` from live Hugging Face `safetensors.total` (e.g., `Mixtral-8x22B` → `140.6B`, plus any other open models lacking `<N>B` in name).
   - Fix misclassified `other-industry/*` `L0_closed_api` models auto-minted by `epoch-benchmarks.ts` that are actually canonical open-weight models (`qwen2.5-coder-14b/3b`, `yi-9b`, `deepseek-coder-v2-lite-base`, `internlm-20b/7b`, plus `palm-2-l/m/s` org fix) and verify `zhipu-ai/glm-5.4`'s HF status.
   - Re-run `analyze:ring1a`, audit any shifts in **Lag 1 (OSI-permissive)**, **Lag 2 (consumer GPU)**, and **full-population `N = 350+` HF Hub license churn**, and refresh `content/eras/epoch-0-to-4-validation.md`, `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `README.md`, and `walkthrough.md`.

---

## Architecture & Pipeline Flow

```mermaid
flowchart TD
    DB["Canonical Registry\n1,202 Models (522 Open + 680 Closed)"]

    subgraph OpenDiscovery["1. Open-Weight Card Discovery (hf-cards.ts)"]
        O1["Known HF Aliases (153)\n+ Epoch CSV HF/GH URLs (+58)"]
        O2["Official-Org Scoped HF API Search\n(?author=ns&search=q, anti-GGUF filter)\n+ Curated Open-Model Map"]
        O3["Live HF API Metadata\ncardData.license, tags, safetensors.total"]
        O4{"isPermissiveSnapshotLicense?"}
        O5["full_markdown_snapshot\ncontent/sources/open-cards/<slug>.md\n(verbatim README + Pass 4a SHA-256)"]
        O6["structured_digest_only\nsources.jsonl + digests/ for ECI/Tier-1"]
        O1 --> O3
        O2 --> O3
        O3 --> O4
        O4 -- "Yes (MIT/Apache-2.0/BSD/CC-BY)" --> O5
        O4 -- "No (Llama/Gemma/Qwen/Custom)" --> O6
    end

    subgraph ClosedDiscovery["2. Closed & System-Card Provenance (model-cards.ts)"]
        C1["Epoch CSV Direct Link Column\n(547 closed + non-HF open URLs)"]
        C2["Web-Verified Curated System Cards\n(133 closed incl. 41 ECI frontier)"]
        C3["Live/Cached Fetch SHA-256\n(graceful fallback if bot-walled PDF/CF)"]
        C4["structured_digest_only in sources.jsonl\n+ Original Analytical Digests under\ncontent/sources/digests/<slug>.md (ECI/Tier-1)"]
        C1 --> C3
        C2 --> C3
        C3 --> C4
    end

    subgraph Propagation["3. Phase 2 Upgrades & Recalibration"]
        P1["Upgrade Tier-2 license_spdx, openness_level,\nsafetensors params_total_b, primary_source_ids"]
        P2["Fix misclassified other-industry/* L0 models\n(qwen2.5-coder, yi-9b, deepseek-coder-v2-lite, internlm)"]
        P3["Re-run analyze:ring1a + Update P2.14/P2.15\nFindings, Dossier, SPEC, ROADMAP, README"]
        P4["bun run ci + 18/18 0-Diff Offline Replay\n+ Full Convergence Audit"]
    end

    DB --> OpenDiscovery
    DB --> ClosedDiscovery
    O5 --> P1
    O6 --> P1
    C4 --> P1
    P1 --> P2 --> P3 --> P4
```

---

## User Review Required

> [!IMPORTANT]
> **Two Legal & Engineering Guardrails Maintained Throughout**:
> 1. **Zero Unauthorized Third-Party Mirrors or Copyrighted Snapshots**: Hugging Face API discovery strictly enforces an **official-organization allowlist** (`ORG_TO_HF_AUTHORS`) and rejects community quantizations/fine-tunes (`-GGUF`, `-AWQ`, `-GPTQ`, `-EXL2`, `-MLX`, `-abliterated`), while verbatim `.md` snapshots remain mechanically gated by `PERMISSIVE_SNAPSHOT_LICENSES` (Pass 1 Zod + Pass 4a disk SHA-256). Proprietary system cards and restricted open-weight cards use `structured_digest_only` + original analytical Markdown digests in `content/sources/digests/` (mechanically separated from `content/sources/open-cards/`).
> 2. **Bounded Fetch & Graceful Degradation for Bot-Walled Lab Blogs**: Fetching ~`400–500` HF Hub JSON+README endpoints and ~`600+` primary-source URLs (many behind Cloudflare/PDF walls like `openai.com` or `anthropic.com`) will use bounded concurrency (`<= 6` in-flight per host), explicit per-request timeouts (`12s`), `.cache/raw/` persistence for exact `0`-diff offline replay, and deterministic URL+metadata SHA-256 fallback when a proprietary lab blog returns `403`/Cloudflare challenge (never attempting any CAPTCHA/anti-bot bypass).

> [!NOTE]
> **Expected Repository Footprint**: Mirroring ~`200–320` OSI/CC permissive open-cards (~`15–25 KB` each) adds ~`4–7 MB` under `content/sources/open-cards/`, plus ~`200–250` compact original analytical digests (~`2 KB` each = ~`0.5 MB`) under `content/sources/digests/`, and ~`900–1,100` new `PrimarySource` rows in `data/observations/sources.jsonl` (~`0.5 MB`). Everything stays clean, text-diffable, and fast for SQLite/Parquet/CI (`< 25s` total CI).

---

## Proposed Changes

### 1. Validator & Schema Guardrails (`packages/cli`)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- Extend **Pass 4a** with **Pass 4a.2 (Structured Digest Path Isolation)**:
  - Keep strict verbatim SHA-256 check on every `storage_mode === 'full_markdown_snapshot'` (`local_path` must live under `content/sources/open-cards/` or `content/` and match `content_sha256` byte-for-byte).
  - Add check that whenever `storage_mode === 'structured_digest_only'` sets a non-null `local_path`, that path MUST start with `content/sources/digests/` (never `content/sources/open-cards/`), MUST NOT contain `..`, and MUST exist on disk.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add negative regression tests verifying Pass 4a.2 rejects a `structured_digest_only` source pointing into `content/sources/open-cards/` or pointing to a missing digest file.

---

### 2. Fix Misclassified `other-industry/*` & `epoch-benchmarks.ts` Org Inference (`packages/pipeline`)

#### [MODIFY] [epoch-benchmarks.ts](packages/pipeline/src/adapters/epoch-benchmarks.ts)
- Extend blank-organization fallback inference for ECI rows lacking `Organization` so known open families map to their true canonical org and openness instead of `other-industry/*` + `L0_closed_api`:
  - `qwen*` → `alibaba-qwen`, `yi-*` → `01-ai`, `deepseek-*` → `deepseek`, `internlm*` → `shanghai-ai-lab`, `palm-*` → `google-deepmind`.
- Remap the `9` existing misclassified canonical IDs (`other-industry/qwen2.5-coder-14b/3b`, `other-industry/yi-9b`, `other-industry/deepseek-coder-v2-lite-base`, `other-industry/internlm-20b/7b`, `other-industry/palm-2-l/m/s`) cleanly across `models-tier2.jsonl`, `aliases.yaml`, `evals.jsonl`, and `composites.jsonl`, preserving exact `0`-diff offline replay.

---

### 3. Exhaustive Open-Weight Card Discovery & Mirroring (`packages/pipeline`)

#### [NEW] [hf-discovery.ts](packages/pipeline/src/adapters/hf-discovery.ts)
- Dedicated, deterministic **4-tier official open-weight repo resolver** + static verified mapping registry (`VERIFIED_OPEN_REPO_MAP` covering newly discovered HF/GitHub repos so offline replay never depends on live search nondeterminism):
  1. **Tier A (Curated + Existing `aliases.yaml`)**: All `33` existing `CURATED_HF_OPEN_TARGETS` + all `153` existing `huggingface-hub` aliases.
  2. **Tier B (Cached Epoch AI CSV Mining)**: Deterministic extraction of all `huggingface.co/<owner>/<repo>` (`+38` open models) and `github.com/<owner>/<repo>` (`+20` open models) URLs from `.cache/raw/epoch-models/` `Link`/`Reference`/`Notes` fields.
  3. **Tier C (Official-Org Scoped HF Hub Search)**: One-time live discovery script (`scratch/discover_all_open_cards.ts`) querying `https://huggingface.co/api/models?author=<official_ns>&search=<model_query>&sort=likes&direction=-1&limit=10` across all remaining open-weight models (`331`, prioritizing all `49` ECI models + `43` evaluated models + `239` remaining open models), strictly filtering out community quantizations (`-GGUF`, `-AWQ`, `-GPTQ`, `-EXL2`, `-MLX`, `-abliterated`) and persisting verified canonical-id → repo-id mappings deterministically in `VERIFIED_OPEN_REPO_MAP` (plus `aliases.yaml`).
  4. **Tier D (GitHub OSI Fallback)**: For pre-HF 2017–2022 open-weight models whose official release lives on GitHub (`github.com/<owner>/<repo>`), query `https://api.github.com/repos/<owner>/<repo>` for `license.spdx_id` and mirror `README.md` into `content/sources/open-cards/` strictly when `isPermissiveSnapshotLicense(spdx_id)` holds.

#### [MODIFY] [hf-cards.ts](packages/pipeline/src/adapters/hf-cards.ts)
- Expand `createHfCardsAdapter()` to process **every resolved open-weight target** (curated + `aliases.yaml` + `VERIFIED_OPEN_REPO_MAP`, bounded concurrency `6`, deterministic output sorting).
- Parse `meta.safetensors?.total` (converting bytes/param count → `params_total_b` rounded to `2` decimals) and backfill `params_total_b` strictly when currently `null` on matched Tier-2 models (keeping `params_active_b` null for MoEs unless verified dense).
- Upgrade `license_spdx` whenever current license is a coarse placeholder (`Open-Weights`, `Open-Weights-Unrestricted`, `Open-Weights-Restricted`, or `Proprietary` on a newly verified open model), reconcile `openness_level` (`L2` for verified OSI permissive, `L1` for custom/restricted), and link `source_id` onto `primary_source_ids` on `models-tier2.jsonl` (and `models.yaml` for any unlinked Tier-1 open model).
- Update [epoch-models.ts](packages/pipeline/src/adapters/epoch-models.ts) and [openrouter.ts](packages/pipeline/src/adapters/openrouter.ts) preservation checks if needed so verified HF SPDX licenses, `openness_level`, `params_total_b`, and `primary_source_ids` are never overwritten on replay.

---

### 4. Exhaustive Closed & System-Card Provenance + Original Analytical Digests (`packages/pipeline`)

#### [NEW] [model-cards.ts](packages/pipeline/src/adapters/model-cards.ts)
- Register **`model-cards`** (`Adapter #18`) in [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts) and [providers.yaml](data/registries/providers.yaml).
- **Source Resolution for All Models Lacking a Dedicated Primary Card**:
  1. Reuse already-linked `src-arxiv-*`, `src-hf-card-*`, and `src-system-card-*`/`src-model-card-*`/`src-lab-blog-*` records (deduplicating strictly by `canonical_url` so zero duplicate URLs enter `sources.jsonl`!).
  2. Mine verified direct URLs from cached Epoch AI CSVs (`547` closed models + non-HF open models: `openai.com`, `cdn.openai.com`, `anthropic.com`, `deepmind.google`, `blog.google`, `storage.googleapis.com`, `x.ai`, `arxiv.org`, `nature.com`, `biorxiv.org`, `research.meta.ai`, `seed.bytedance.com`, `qwen.ai`, `mistral.ai`, etc.).
  3. Add web-verified curated system-card / model-card / release-post URLs (`CURATED_CLOSED_CARD_URLS`) covering the remaining closed models — specifically hunting official system cards and technical reports via `search_web` for all `41` ECI-scored closed models lacking an Epoch URL plus remaining frontier closed models (`GPT-6 Astra/Sol/Luna`, `GPT-5.x`, `o3-pro`, `Gemini 3/2.5/2.0/1.5`, `Claude 4/5`, `Grok 2/3/4`, `Qwen3.5/3.6/3.8 Plus/Max/Flash`, `Doubao Seed 2.0/2.1`, `Amazon Nova`, `Cohere Command`, `Mistral`, `PaLM 2`).
- **Source Kind Classification & Hashing**:
  - Classify `source_kind` accurately (`system_card`, `model_card`, `paper`, `lab_blog`) from URL/title patterns.
  - Fetch/cache public un-gated URLs (arXiv abs, GitHub, Google Storage/DeepMind/OpenAI/Anthropic docs when HTTP 200) into `.cache/raw/model-cards/` for live `content_sha256`; when a proprietary site returns `403`/CF challenge or is a binary PDF beyond inline fetch budget, compute a deterministic provenance SHA-256 over `canonical_url + title + published_at` and record `storage_mode: 'structured_digest_only'` (never bypassing bot checks).
- **Original Analytical Digest Generation (`content/sources/digests/<slug>.md`)**:
  - For every **Tier-1 and ECI-scored model** whose primary card is proprietary or custom-licensed (`storage_mode === 'structured_digest_only'`), deterministically render a concise, original, structured analytical Markdown digest (model identity, organization, release date, openness & license classification, parameter/context/compute metadata from canonical tables, ECI/key independent evaluation highlights, primary URL & provenance hash — zero copied copyrighted text) and stage via `stagedFiles` into `content/sources/digests/<slug>.md` with `local_path: "content/sources/digests/<slug>.md"`.
- Link all emitted `source_id`s into `models.yaml` / `models-tier2.jsonl` `primary_source_ids`.

#### [NEW] [model-cards.test.ts](packages/pipeline/test/model-cards.test.ts) & [MODIFY] [hf-cards-arxiv.test.ts](packages/pipeline/test/hf-cards-arxiv.test.ts)
- Test full-population HF discovery + `safetensors.total` backfill + anti-GGUF filter + GitHub OSI fallback + `model-cards` URL deduplication, `structured_digest_only` digest generation, Pass 4a.2 isolation, and exact `0`-diff offline replay.

---

### 5. Phase 2 Recalibration & Documentation Refresh

After merging and rebuilding `dist/ai-research.sqlite`:
1. Inspect live anomalies & coverage statistics (Stage 3–4):
   - Report exact open-card coverage (`content/sources/open-cards/*.md` count & MB), digest coverage (`content/sources/digests/*.md` count), total `models` with `primary_source_ids.length >= 1` (`%/1,202`), full-population HF license distribution (`N = 350+` OSI-permissive vs. restricted/custom across `2018–2026`), newly backfilled `params_total_b` models, and any newly uncovered license surprises on frontier Lag 1/Lag 2 milestone models (`GLM-5.1`, `DeepSeek-R1-May-2025`, `Qwen-3.8-27B`, `Inkling-2-Mini`, `Phi-3`, `Mixtral-8x22B`, `Qwen3.5-*`).
2. Re-run `bun run analyze:ring1a --json` and compare every Ring 1A metric (Lag 1 OSI-permissive, Lag 2 consumer/prosumer GPU, 4-factor OLS, HF license audit `osiPermissivePct`).
3. Update all affected Phase 2 canonical outputs:
   - [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md)
   - [findings.jsonl](data/synthesis/findings.jsonl) (upgrade `find-open-weight-bidirectional-license-churn-2024-2026` from `n=33` to the full-population live HF audit, plus update `find-three-stage-proliferation-lag-u-curve-2026` if any Lag 1 OSI or Lag 2 number shifts!)
   - [mechanisms.yaml](data/synthesis/mechanisms.yaml), [SPEC.md](SPEC.md) (`v1.3.5-spec`), [ROADMAP.md](ROADMAP.md) (`P2.14` & `P2.15`), [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), and [README.md](README.md).
   - Update `walkthrough.md` with complete Stage 3–5 findings and verification metrics.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — must exit `0` (`tsc --noEmit`, `biome check .` 0 issues, `bun test` all suites passing incl. new `model-cards.test.ts` + Pass 4a.2 tests, `bun run validate` Pass 1–3e + 4a–4g with `0` errors, `build:db`, `export:parquet`).
2. **All `18 / 18` adapters offline `--dry-run` replay**: verify exact **`0` diffs** (`0` added, `0` updated, `0` conflicts, `0` schema errors) across all `18` adapters (`17` existing + new `model-cards`).
3. **Full Convergence Audit**: verify `0` duplicate `canonical_url`s in `sources.jsonl`, `0` orphan files on disk in `content/sources/open-cards/` or `content/sources/digests/`, `100%` SHA-256 disk parity on every `full_markdown_snapshot`, `0` non-permissive files inside `content/sources/open-cards/`, `0` PRISMA diffs, `0` broken Markdown links, `30/30` Parquet 1:1 row parity, and empty `staging/`.

### Manual Inspection Reported to User
- Show exact coverage breakdown by tier & openness (`L0`/`L1`/`L2`/`L4`), top newly mirrored open-cards, full-population HF Hub OSI vs. custom license trend by year (`2018–2026`), newly backfilled `safetensors` parameter counts, any Lag 1 OSI / Lag 2 shifts, and remaining unmapped edge-case models (if any truly have zero public card/paper on the web).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
