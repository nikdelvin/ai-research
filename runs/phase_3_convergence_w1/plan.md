# Implementation Plan — `P3-CW1` (Phase 3 (Ring 1B) Zero-Gap & Zero-Flaw Convergence Program (Waves 1–5))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_convergence_w1`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_phase3_convergence.md`

## Goal Description
Execute Waves 1–5 convergence across Ring 1B: open corpora expansion (`12 -> 23`), `100%` local `.md` coverage (`ring1b-cards` #34), `28/28` individual field dossiers, `bun run inventory:ring1b` (`0 / 1,306` `unfilled_gap`), and Pass `4r`.

## Locked Decisions From `grill.md`
- **Q1 (build a dedicated Phase 3 5-state epistemic coverage inventory)**: (Recommended) Full 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`): audit ALL Phase 3 PrimarySources, all 37 training_sources, all open_corpora, all 28 scientific fields, and all 22 Tier-1 anchor models' usage_evidence into the 5-state taxonomy (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`), generating Markdown/CSV/JSON + interactive HTML explorer and a CI test locking `unfilled_gap === 0`
- **Q2 (ly should we mirror Phase 2's 100% local open-card/digest)**: (Recommended) Mirror Phase 2's 100% local `.md` + cryptographic integrity standard across ALL Phase 3 sources: build deterministic adapter `ring1b-cards.ts` to (a) live-fetch & SHA-256-hash every reachable curated URL into `.cache/raw/` (replacing Grade-D homepages with exact docket/article/policy URLs, and setting `content_sha256: null` honestly on WAF/403-blocked hosts so ZERO unbacked SHAs exist), (b) fetch live OpenAlex CC0 citation counts & velocities for ALL Phase 3 papers and fix the 6...
- **Q3 (should we dig the web and expand Ring 1B)**: (Recommended) Full Deep Web Expansion (matching Phase 2's Waves 1–5): (a) expand `open_corpora` from 12 -> 20+ landmark datasets (`C4`, `ROOTS`, `RefinedWeb`, `SlimPajama-627B`, `StarCoderData`, `TxT360`, `OpenWebMath`, `Proof-Pile-2`, `FineMath`, `SmolLM-Corpus` / `FinePDFs`, `Pleias Common Corpus`) with real `E1` `open_corpus_mixes` & HF open-cards; (b) close ALL 9/22 Tier-1 model `usage_evidence` gaps + missing frontier labs (`Alibaba Qwen`, `Zhipu AI`, `Moonshot`, `ByteDance`, `Cohere`, `...
- **Q4 (expand content/fields/ to 28/28 individual field dossiers alongside Pass)**: (Recommended) Expand `content/fields/` to 28/28 individual canonical field dossiers (1 dedicated file per field in `fields.yaml` + the master `top-5-scientific-domains-analysis.md`, keeping or retiring cluster stubs cleanly), add mechanical validator Pass 4r guards (zero synthetic/duplicate-bug SHAs, zero un-anchored local snapshots, zero stale table counts), and loop hostile multi-vector revalidation until an entire sweep finds 0 flaws & 0 `unfilled_gap` (no git commit until you ask)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Phase 3 (`Ring 1B`) Zero-Gap & Zero-Flaw Convergence Program

## Goal Description

Replicate the exact zero-gap, zero-flaw mastery discipline that took Phase 2 (`Ring 1A`) to **`0 / 17,985` `unfilled_gap`**, **`1,199 / 1,199` (`100%`) local `.md` artifacts**, **`22 / 22` zero-diff offline adapters**, and **11-round zero-flaw convergence** across every table, source, corpus, field, adapter, dossier, and document produced in **Phase 3 (`P3.01`–`P3.14`, Ring 1B)**.

Our live forensic pre-scan uncovered **10 concrete gap & flaw clusters** across Phase 3 (`73 / 76` Phase 3 `PrimarySource`s lacking local `.md` open-cards/digests; `~30` curated sources carrying non-file SHA-256 hashes; `6` Grade-D generic homepage URLs; `16 / 16` Phase 3 arXiv papers missing OpenAlex citation counts; only `12` open pretraining corpora catalogued; `9 / 22` Tier-1 anchor models and `Alibaba Qwen` / `Zhipu` / `Moonshot` / `ByteDance` / `Cohere` / `Apple` missing `usage_evidence`; `36 / 37` `training_sources` missing `raw_bytes_est`; `23 / 28` fields lacking dedicated individual dossiers; missing Ring 1B `milestones.jsonl` & global copyright dockets; `2` thin Scolary descriptions & `CORE` Day-1 `7`-hub cap; stale Phase 2 metadata in `README.md`/`SPEC.md`/CLI; and no Ring 1B 5-state epistemic coverage inventory or CI lock).

```mermaid
flowchart TD
    W1["Wave 1 — Deep Web Expansion\n- Expand open_corpora 12 -> 22 landmark datasets + E1 mixes\n- Close 9/22 Tier-1 & missing lab usage_evidence gaps\n- Add global dockets + Ring 1B milestones + training_sources raw_bytes_est\n- Enrich additional CORE mega-hubs + fix 2 thin Scolary rows"] --> W2["Wave 2 — 100% Phase 3 Provenance & Local Cards (ring1b-cards.ts)\n- Live-fetch & real-SHA256-hash reachable P3.09-P3.13 URLs\n- Replace 6 Grade-D hub URLs; null SHA honestly on WAF-blocked hosts\n- Fetch live OpenAlex CC0 citations & velocity for all Phase 3 papers\n- Mirror verbatim OSI/CC open-cards + grounded digests (100% local .md)"]
    W2 --> W3["Wave 3 — 28/28 Dedicated Field Dossiers & Ring 1B Re-Analysis\n- Author individual dossiers for all 28/28 fields (retiring cluster stubs)\n- Re-run bun run analyze:fields + refresh synthesis findings & SPEC/README/CLI"]
    W3 --> W4["Wave 4 — 5-Domain Ring 1B Epistemic Inventory & Pass 4r CI Lock\n- Build bun run inventory:ring1b (5-state taxonomy + interactive HTML explorer)\n- Add Pass 4r validator guards (URL/SHA/local-path/citation hygiene)\n- Lock unfilled_gap === 0 mechanically in ring1b-inventory.test.ts"]
    W4 --> W5["Wave 5 — Multi-Round Hostile Red-Team Convergence Loop\n- Run 15+ adversarial SQL/FS/adapter replay probes\n- Fix every residual flaw at root and repeat until a full sweep finds 0 flaws\n- Verify 100% offline 0-diff adapter replay & bun run ci exit 0"]
```

---

## User Review Required

> [!IMPORTANT]
> **All 4 `/grill-me` Decisions Locked Into This Plan:**
> 1. **Full 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`)**: Audit every cell across **(a) all Phase 3 `PrimarySource`s**, **(b) all `37` `training_sources`**, **(c) all `open_corpora` (`12 → 22`)**, **(d) all `28` `fields`**, and **(e) all `22` Tier-1 anchor models' `usage_evidence`** under the strict 5-state taxonomy (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`), outputting Markdown/CSV/JSON + a standalone interactive HTML explorer and a permanent `ring1b-inventory.test.ts` CI assertion locking **`unfilled_gap === 0`**.
> 2. **100% Local `.md` & Cryptographic Integrity Across All Phase 3 Sources (`ring1b-cards.ts`)**: Live-fetch & SHA-256-hash every reachable curated URL into `.cache/raw/`, upgrade all `6` Grade-D generic homepage URLs to specific canonical docket/policy/article URLs, honestly set `content_sha256: null` when an upstream host is WAF/403-blocked (zero synthetic hashes!), fetch live OpenAlex CC0 citation counts & velocities for ALL Phase 3 papers, commit verbatim OSI/CC `full_markdown_snapshot` open-cards under `content/sources/open-cards/` for all permissive corpus & report cards, and render grounded analytical digests under `content/sources/digests/` for every remaining Phase 3 source.
> 3. **Full Deep Web Expansion**: Expand `open_corpora` `12 → 22` with real `E1` mixes; close `9 / 22` Tier-1 model + missing frontier lab `usage_evidence` gaps (`Alibaba Qwen`, `Zhipu AI`, `Moonshot`, `ByteDance`, `Cohere`, `Apple`, `HuggingFace`); backfill `raw_bytes_est` across `training_sources`; add verified global copyright dockets (`Reddit v. Anthropic`, `Ziff Davis`, `Dow Jones/NY Post v. Perplexity`, `ANI v. OpenAI` India, `Beijing Internet Court`) & Ring 1B `milestones.jsonl`; enrich additional top global `CORE` hubs (fresh daily quota) & fix `Scolary`'s `2` thin descriptions.
> 4. **28 / 28 Dedicated Field Dossiers + Pass `4r` Hardening + Iterative Convergence Loop**: Expand `content/fields/` to `28 / 28` individual canonical field dossiers (+ master `top-5-scientific-domains-analysis.md`), add Pass `4r` mechanical CI invariants, and loop hostile peer-reviewer revalidation until an entire audit pass finds **0 flaws** and **0 `unfilled_gap`** (holding `git commit` until you explicitly request a consolidated Phase 3 commit).

---

## Proposed Changes

### Wave 1 — Deep Web Data Expansion & Empirical Gap Closure

#### [MODIFY] [open-corpora.yaml](data/corpora/open-corpora.yaml), [open-corpora-cards.ts](packages/pipeline/src/adapters/open-corpora-cards.ts), [open-corpus-mixes.jsonl](data/corpora/open-corpus-mixes.jsonl)
- Expand `open_corpora` from `12` → **`22`** verified landmark open pretraining datasets (`2019–2025`), fetching live primary HF READMEs / arXiv HTML tables into `.cache/raw/open-corpora-cards/` to extract deterministic `E1` `open_corpus_mixes` rows (preserving Pass `4m` `[98.5, 101.5]` share sums & zero-diff offline replay):
  1. **`c4`** (Google Colossal Clean Crawled Corpus, 2019, `ODC-BY-1.0`, `156B` tokens / `0.75 TB`, `arXiv:1910.10683` + `allenai/c4`)
  2. **`roots`** (BigScience ROOTS for BLOOM, 2022, `BigScience-ROOTS-1.0`, `350B` tokens / `1.61 TB`, `arXiv:2303.03915`, language & domain breakdown)
  3. **`refinedweb`** (TII Falcon RefinedWeb, 2023, `ODC-BY-1.0`, `5,000B` full / `600B` public release / `2.8 TB`, `arXiv:2306.01116` + `tiiuae/falcon-refinedweb`)
  4. **`starcoderdata`** (BigCode StarCoderData, 2023, `Permissive-Code-Mix`, `250B` tokens / `0.78 TB`, `arXiv:2305.06161`)
  5. **`slimpajama-627b`** (Cerebras SlimPajama, 2023, `Apache-2.0`, `627B` tokens / `0.895 TB`, `cerebras/SlimPajama-627B` 7-domain deduped mix)
  6. **`openwebmath`** (OpenWebMath, 2023, `ODC-BY-1.0`, `14.7B` tokens / `0.063 TB`, `arXiv:2310.06786` + `open-web-math/open-web-math`)
  7. **`proof-pile-2`** (EleutherAI/Llemma Proof-Pile-2, 2023, `Permissive-Math-Mix`, `55B` tokens / `0.21 TB`, `arXiv:2310.10631` — AlgebraicStack + OpenWebMath + ArXiv)
  8. **`txt360`** (LLM360 TxT360, 2024, `Apache-2.0`, `15,000B` tokens / `55 TB`, `LLM360/TxT360` 99-snapshot CC + 14 curated domains)
  9. **`finemath`** (Hugging Face FineMath 3+/4+ & InfiWebMath, 2025, `ODC-BY-1.0`, `54B` tokens / `0.22 TB`, `arXiv:2502.02737` + `HuggingFaceTB/finemath`)
  10. **`finepdfs`** (Hugging Face FinePDFs, 2025, `ODC-BY-1.0`, `3,000B` tokens / `~14 TB` — bridging the scientific/institutional PDF commons gap, `HuggingFaceFW/finepdfs`) or **`pleias-common-corpus`** (`PleIAs/common_corpus`, `2,000B` tokens, 100% open/PD/permissive multilingual corpus) — we will verify exact live HF READMEs & arXiv papers and include every corpus with clean verified `E1` composition numbers!
- Register any new orgs (`cerebras`, `tii`, `llm360`, `pleias`, `bigscience`) in [orgs.yaml](data/registries/orgs.yaml) if missing.

#### [MODIFY] [usage-evidence.jsonl](data/corpora/usage-evidence.jsonl) & [sources.jsonl](data/observations/sources.jsonl)
- Close **all `9 / 22` Tier-1 anchor model gaps** (verified strictly against primary papers/cards/EU summaries):
  - `google-deepmind/transformer-2017` (`E1_DISCLOSED_EXACT`: WMT 2014 EN-DE `4.5M` & EN-FR `36M` sentence pairs, `arXiv:1706.03762`)
  - `google-deepmind/bert-large` (`E1_DISCLOSED_EXACT`: BooksCorpus `800M` words + English Wikipedia `2,500M` words = `3.3B` words, `arXiv:1810.04805`)
  - `openai/gpt-2-xl` (`E1_DISCLOSED_EXACT`: WebText `40 GB` / `8M` Reddit-outbound docs excluding Wikipedia, Radford et al. 2019)
  - `mistral-ai/mixtral-8x7b` (`E2_DISCLOSED_QUALITATIVE`: open web data disclosure, `arXiv:2401.04088`)
  - `openai/gpt-4o-2024-05`, `openai/o3`, `anthropic/claude-4-sonnet` (`E2_DISCLOSED_QUALITATIVE` / `E3_LEGAL_REGULATORY_RECORD` anchored to official system cards & EU AI Act Art. 53(1)(d) summaries)
  - `alibaba-qwen/qwen-2.5-72b` (`E2_DISCLOSED_QUALITATIVE`: `18T` tokens + synthetic math/code data from Qwen2.5-Math/Coder, `arXiv:2412.15115`)
- Close **missing frontier lab & corpus-adoption gaps**: add cited rows for `alibaba-qwen`, `zhipu-ai` (GLM-4/5), `moonshot-ai` (Kimi K2), `bytedance` (Seed), `cohere` (Command A/R), `apple` (Apple Intelligence / AXLearn + DCLM `E1`), `huggingface` (SmolLM2 `FineWeb-Edu` + `FineMath` `E1`), `tii` (Falcon `RefinedWeb` `E1`), and link all `5` previously unlinked open corpora (`pes2o`, `redpajama-v2`, `fineweb`, `fineweb-edu`, `dclm-baseline`) to real verified adopting models/orgs!

#### [MODIFY] [sources.yaml](data/corpora/sources.yaml), [policy-social-events.jsonl](data/macro/policy-social-events.jsonl), [milestones.jsonl](data/observations/milestones.jsonl), [core-providers.ts](packages/pipeline/src/adapters/core-providers.ts), [scolary.ts](packages/pipeline/src/adapters/scolary.ts)
- **`training_sources` (`sources.yaml`)**: Backfill verified `raw_bytes_est` across all measurable Wave 1 corpora (using verified UTF-8 byte-to-token conversion priors / upstream reported TB sizes — keeping `null` strictly where structurally unmeasurable like proprietary Wave 2/3 or meta-directories).
- **Global Copyright Litigation (`policy-social-events.jsonl`)**: Add verified 2024–2026 global dockets & filings: *Reddit v. Anthropic* (Cal. Super. Ct. / N.D. Cal. 2025), *Ziff Davis v. OpenAI* (S.D.N.Y. 2025), *Dow Jones & NY Post v. Perplexity* (S.D.N.Y. 2024–2026), *Encyclopaedia Britannica / Merriam-Webster v. Perplexity* (2025), *ANI v. OpenAI* (Delhi High Court, `IN`, 2024–2026), and *Beijing Internet Court* AI-copyright / training-data rulings (`CN`).
- **Ring 1B Milestones (`milestones.jsonl`)**: Add `7` defining Ring 1B `data_wave` & `policy_legal` milestones (`2020-12-31` *The Pile* open-corpus template; `2023-02-27` Post-LLaMA-1 Epistemic Opacity Cliff; `2024-07-18` *Consent in Crisis* `robots.txt` enclosure; `2024-12-31` Imperva `51.0%` Bot-Majority Internet Crossover; `2026-07-20` *Bartz v. Anthropic* `$1.5B` Final Class Settlement; `2026-09-29` *Thomson Reuters v. ROSS* 3rd Cir. Appellate Ruling; `2026-12-16` Anna's Archive Permanent Shutdown & Cloudflare Radar `59.75%` HTML Bot Share).
- **CORE & Scolary Polish**: Run one polite unauthenticated CORE API v3 batch (under today's fresh `100/day` quota, breaking cleanly on first `429`) to expand verified live mega-hub counts beyond `7` (`PubMed`, `arXiv`, `Crossref`, `DOAJ`, `Zenodo`, `HAL`, `CiteSeerX` + top national aggregators like `J-STAGE`, `SciELO`, `LA Referencia`, `OpenAIRE`, `DART-Europe`, `RCAAP`, `Dialnet`, `NII/CiNii`), and enrich `Scolary`'s `2` thin descriptions (`Draft`, `GIMP`) from their official homepages/catalog metadata.

---

### Wave 2 — 100% Phase 3 Provenance, Live SHA-256 Verification, OpenAlex Citations & Local `.md` Cards (`ring1b-cards.ts`)

#### [NEW] [ring1b-cards.ts](packages/pipeline/src/adapters/ring1b-cards.ts)
- Register deterministic Adapter `#34` (`ring1b-cards`) mirroring Phase 2's `model-cards.ts` + `arxiv.ts` discipline for ALL Phase 3 `PrimarySource` records:
  1. **Grade-D Generic URL Upgrade**: Replace all `6` generic homepage URLs (`courtlistener.com/`, `judiciary.uk/`, `afm.org/`, `newsroom-deezer.com/`, `nytco.com/press/`, `informa.com/investors/`) with exact dedicated docket/judgment/press-release/article URLs.
  2. **Honest Live HTTP Capture & Zero-Synthetic-SHA Rule**: Live-fetch every reachable curated Phase 3 URL (`src-e2-*`, `src-e3-*`, `src-wave3-*`, `src-slop-*`, `src-lit-*`, `src-pew-*`, `src-ahrefs-*`, `src-amazon-kdp-*`, etc.) into `.cache/raw/ring1b-cards/<date>/` via `HttpCacheClient` and record its **exact cryptographic payload SHA-256**. For any host returning `403`/WAF challenge (NEVER bypass), explicitly set `content_sha256: null` (rather than fabricating a synthetic hash) and record `capture_status: 'blocked_waf_403'` in the digest!
  3. **Live OpenAlex CC0 Paper Citations**: Query zero-auth `https://api.openalex.org/works/https://doi.org/10.48550/arXiv.<id>` (with polite `120ms` pacing, cached in `.cache/raw/ring1b-cards/`) to populate real `citation_count` and `citation_velocity_per_yr` across **100% of Phase 3 arXiv papers** (`16` existing + new Wave 1 corpus papers!).
  4. **100% Local `.md` Coverage (`content/sources/open-cards/` & `content/sources/digests/`)**:
     - For every **permissive-licensed** open corpus HF dataset card (`Dolma`, `peS2o`, `FineWeb`, `FineWeb-Edu`, `DCLM`, `Nemotron-CC`, `OLMo 2 / Dolmino`, `Common Pile / Comma`, `C4`, `RefinedWeb`, `SlimPajama-627B`, `OpenWebMath`, `TxT360`, `FineMath`, `FinePDFs`/`Common Corpus`) and permissive official Markdown report (e.g., Cloudflare Radar `2026.md` `CC-BY-4.0`), commit a **verbatim `full_markdown_snapshot`** under `content/sources/open-cards/corpus-<id>.md` (byte-for-byte SHA-256 verified by Pass `4a`!).
     - For every **remaining Phase 3 `PrimarySource`** (proprietary lab blogs/policies, non-permissive arXiv papers, public court dockets, statutory HTML pages, aggregate API dataset snapshots), render a deterministic, factual, provenance-grounded analytical Markdown digest under `content/sources/digests/<source-id>.md` (`storage_mode: 'structured_digest_only'`, Pass `4a.2` compliant, zero copied copyrighted prose).
     - Result: **`100.0%` local `.md` artifact coverage across ALL Phase 3 sources** (matching Phase 2's `1,199/1,199` standard!), `0` orphans, `0` broken paths, `0` synthetic SHAs!

---

### Wave 3 — `28 / 28` Dedicated Individual Field Dossiers & Ring 1B Re-Analysis

#### [NEW] `content/fields/<field-slug>.md` (`23` new dedicated dossiers → `28 / 28` + master `top-5-scientific-domains-analysis.md`)
- Expand `content/fields/` so EVERY SINGLE canonical field in [fields.yaml](data/registries/fields.yaml) has its own dedicated structured dossier (`content/fields/<slug>.md`, exact 1:1 mapping to `field/<slug>`):
  - Keep the `5` existing Top-5 dossiers (`software-engineering.md`, `mathematics.md`, `cybersecurity.md`, `physics-astronomy.md`, `biochemistry-molecular-biology.md`) and master [top-5-scientific-domains-analysis.md](content/fields/top-5-scientific-domains-analysis.md).
  - Replace the `5` merged cluster files (`chemistry-materials.md`, `clinical-medicine.md`, `engineering-hardware.md`, `law-economics-management.md`, `humanities-social-sciences.md`) with **`23` crisp, data-backed individual field dossiers** (each anchored to exact live `v_field_token_budgets`, `openalex_field_stats`, `open_corpus_mixes`, `benchmarks`, formalization/RLVR/wet-lab scores, and falsification criteria).
- Re-run `bun run analyze:fields --json` after Wave 1–2 expansion to verify every global envelope, Spearman $\rho$, OLS partial $\Delta R^2$, and open-corpus proxy cross-check — refreshing [top-5-scientific-domains-analysis.md](content/fields/top-5-scientific-domains-analysis.md), `content/corpora/*.md`, and [findings.jsonl](data/synthesis/findings.jsonl) if any number shifts!

---

### Wave 4 — 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`), Interactive HTML Explorer, Pass `4r` & Stale-Doc Sync

#### [NEW] [ring1b-inventory.ts](packages/cli/src/ring1b-inventory.ts) & [ring1b-inventory.test.ts](packages/cli/test/ring1b-inventory.test.ts)
- Mirror [model-inventory.ts](packages/cli/src/model-inventory.ts) for **all 5 Ring 1B domains**, resolving EVERY audited cell cleanly into the exact 5-state taxonomy (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`) with explicit `unreported_reason` codes:
  1. **Domain A — Phase 3 `PrimarySource`s** (`~95–110` rows × `6` columns: `provenance_grade` [must be `A–C`, Grade `D–F` = `unfilled_gap`], `local_artifact_md` [`open_card_md | digest_md`, missing = `unfilled_gap`], `sha256_integrity` [real cached file / combined adapter SHA or honest `null` on WAF-blocked hosts; synthetic = `unfilled_gap`], `paper_citation_count` [populated for arXiv/DOI papers, `not_applicable` for non-papers], `license_spdx`, `published_at`).
  2. **Domain B — `training_sources`** (`37` rows × `6` columns: `tokens_mid`, `doc_count_est`, `raw_bytes_est`, `field_token_stock_rows`, `usage_evidence_or_mix_links`, `metadata_stats_url` [strictly `not_applicable` for `shadow_gray_market` per Pass `4n` & `undisclosed_proprietary` for closed silos]).
  3. **Domain C — `open_corpora`** (`22` rows × `6` columns: `total_tokens_billions`, `raw_size_tb`, `open_corpus_mixes_rows`, `local_open_card_or_digest`, `usage_evidence_links`, `primary_source_citation`).
  4. **Domain D — `28` Scientific `fields`** (`28` rows × `6` columns: `field_token_stock_rows`, `openalex_field_stats_rows`, `dedicated_field_dossier_md`, `formalization_rlvr_wetlab_scores`, `linked_benchmarks`, `open_corpus_mix_links`).
  5. **Domain E — `22` Tier-1 Anchor Models (`usage_evidence`)** (`22` rows × `4` columns: `model_usage_rows`, `org_usage_rows`, `highest_evidence_tier`, `primary_citation_verified`).
- Emit:
  - `content/audits/ring1b-coverage-inventory.md`
  - `dist/views/ring1b-coverage-inventory.{csv,json,html}`
  - Artifact copy at `<Artifact Directory>/ring1b_coverage_inventory.html` (standalone searchable, filterable 5-tab interactive HTML explorer matching `model_coverage_inventory.html`!).
- Register CLI command **`bun run inventory:ring1b [--json] [--write] [--html <path>]`** in [packages/cli/src/index.ts](packages/cli/src/index.ts) & [package.json](package.json).
- Lock **`unfilled_gap === 0`** mechanically in [ring1b-inventory.test.ts](packages/cli/test/ring1b-inventory.test.ts) (so CI fails if ANY Phase 3 gap ever re-opens!).

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add **Pass `4r`** (Ring 1B Provenance & Open-Corpus Integrity Guards):
  1. Every `structured_digest_only` source with non-null `local_path` MUST exist on disk under `content/sources/digests/` with `>= 200` bytes (zero dangling digest links or empty stubs, complementing Pass `4a` / `4a.2`).
  2. Every `open_corpora` entry MUST have at least `1` row in `open_corpus_mixes` (preventing un-dissected stub corpora).
  3. Zero `content_sha256` dummy/all-identical-char placeholder strings and zero Grade-D bare-root homepage URLs (`https://www.courtlistener.com/`, `https://www.judiciary.uk/`) on `court_docket` rows.

#### [MODIFY] Stale Phase 2 Metadata & Doc Synchronization
- Update [README.md](README.md) (full Phase 3 Ring 1B completion status, `55` registered tables, `22` SQL views, Ring 1B zero-gap inventory metrics).
- Update [SPEC.md](SPEC.md) (`v1.4.0-spec`, `55`-table program, Phase 3 complete + zero-gap convergence summary).
- Update [packages/cli/src/index.ts](packages/cli/src/index.ts) (`ai-research CLI (Phase 3)` + add `analyze:fields` & `inventory:ring1b` to `printUsage()`).
- Update [packages/pipeline/src/staging.ts](packages/pipeline/src/staging.ts) (`all 55 registered canonical tables`).
- Update [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), and `walkthrough.md`.

---

### Wave 5 — Iterative Hostile Red-Team Revalidation Loop (Until Literally `0` Flaws Remain)

Execute a **16-vector adversarial audit** across the entire repository after Waves 1–4, remediate EVERY anomaly uncovered at its root, and repeat the entire 16-vector sweep until a complete pass finds **`0` defects**:
1. **`0 / N` `unfilled_gap`** across ALL 5 domains in `bun run inventory:ring1b` AND **`0 / 17,985` `unfilled_gap`** still preserved in `bun run inventory:models` (zero Phase 2 regression!).
2. **`100%` local `.md` coverage** across ALL Phase 3 `PrimarySource`s + `0` orphan files under `content/sources/{open-cards,digests}/` + `0` broken file paths.
3. **`0` unbacked/synthetic `content_sha256`** hashes across ALL Phase 3 sources (every non-null SHA-256 matches either an actual file in `.cache/raw/`/`content/sources/` or a deterministic multi-file adapter composite hash).
4. **`0` Grade-D/E/F provenance URLs** on curated Phase 3 sources and `100%` OpenAlex citation coverage on Phase 3 papers.
5. **`33 / 33` (`100%`) non-optional adapters replay offline with exact `0` drift** (`added === 0 && updated === 0 && conflicts === 0 && schemaErrors === 0`) — covering all `22` Phase 2 + `11` Phase 3 adapters (`10` existing + new `ring1b-cards`)!
6. **Zero cross-document numerical drift**: verify every number cited in `README.md`, `SPEC.md`, `AGENTS.md`, `ROADMAP.md`, `content/corpora/*.md`, `content/fields/*.md`, and `data/synthesis/findings.jsonl` reconciles 1:1 with live `dist/ai-research.sqlite`, `bun run analyze:ring1a`, and `bun run analyze:fields`.
7. **Full `bun run ci` exit `0`**: `tsc --noEmit`, `biome check .` (`0` errors, `0` warnings), all `bun test` suites passing, 4-pass + Pass `4a–4r` validation (`0` errors), SQLite FTS5 + Parquet + Croissant exports clean, `staging/` empty, `.env` absent, and working tree ready for a single consolidated Phase 3 commit when you ask.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — exit `0` (`0` TS/Biome issues, `100%` passing tests incl. `ring1b-inventory.test.ts`, `ring1b-cards.test.ts`, Pass `4r` tests in `pipeline.test.ts`, and existing `model-inventory.test.ts` verifying zero Phase 2 regression).
2. `bun run inventory:ring1b --write --html <Artifact Directory>/ring1b_coverage_inventory.html` — confirm **`0` `unfilled_gap`** across all 5 Ring 1B domains.
3. `bun run inventory:models` — confirm **`0 / 17,985` `unfilled_gap`** preserved in Phase 2.
4. Full `33 / 33` zero-auth offline adapter replay (`bun run sync <adapter> --offline --dry-run`) — confirm exact **`0` drift** on every adapter.
5. Multi-round 16-vector hostile SQL/filesystem/SHA-256/cross-doc verification sweep — loop until **`0` defects** are reported.

### Manual Verification
- Open `<Artifact Directory>/ring1b_coverage_inventory.html` to visually inspect all 5 Ring 1B tabs (`PrimarySources`, `TrainingSources`, `OpenCorpora`, `Fields`, `Tier1Usage`) and verify every cell's exact epistemic badge, provenance grade, and local `.md` artifact path.
- Review `git status -s` (confirming no `git commit` or `git push` was run) so you can inspect the full Phase 3 diff before requesting one consolidated Phase 3 commit.

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
