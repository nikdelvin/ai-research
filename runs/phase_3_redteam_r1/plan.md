# Implementation Plan — `P3-RT1` (Phase 3 (Ring 1B) 4-Round Hostile Red-Team Revalidation (52/52 Vectors = 0 Defects))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_redteam_r1`
- **Source**: Interactive session `sess-54f57af8681d` & `walkthrough.md` (post-convergence 52-vector audit)

## Goal Description
Run 4 hostile red-team rounds inspecting raw HTTP caches, licenses, arithmetic, FKs, SHAs, encoding, and offline replay across Ring 1B — eliminating 10 real defects to reach `52/52` vectors with `0` defects.

## Locked Decisions From `grill.md`
- **Q1 (Derived from approved P3-RT1 plan artifact (0 interactive askquestion)**: (Recommended) Execute the full approved specification covering Phase 3 (`Ring 1B`) Zero-Gap & Zero-Flaw Convergence Program (`2026-12-26`) (data/registries/orgs.yaml, data/corpora/open-corpora.yaml, packages/pipeline/src/adapters/open-corpora-expansion.ts)
- **Q2 (Derived from approved P3-RT1 plan artifact: enforce full verification)**: (Recommended) Enforce deterministic unit tests, validator invariants, and full bun run ci before closing P3-RT1

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

## Phase 3 (`Ring 1B`) Zero-Gap & Zero-Flaw Convergence Program (`2026-12-26`)

Mirrored Phase 2's full-inventory mastery loop across all of Ring 1B (`Waves 1–5`), closing every structural, provenance, dossier, metadata, and reproducibility gap to **literally `0` `unfilled_gap` and `0` red-team defects**:

### Wave 1 — Deep Data Expansion (`open_corpora`, `usage_evidence`, `policy_social_events`, `CORE`, `Scolary`, `milestones`)
- **Open Reference Corpora (`12 → 23` corpora, `273 → 333` `E1` `open_corpus_mixes` rows)**: Added `bigscience`, `llm360`, and `pleias` to [orgs.yaml](data/registries/orgs.yaml), expanded [open-corpora.yaml](data/corpora/open-corpora.yaml) with `11` landmark corpora (`c4`, `roots`, `starcoderdata`, `refinedweb`, `slimpajama-627b`, `openwebmath`, `proof-pile-2`, `txt360`, `finemath`, `finepdfs`, `pleias-common-corpus`), and built [open-corpora-expansion.ts](packages/pipeline/src/adapters/open-corpora-expansion.ts) (parsing open LaTeXML `arXiv:2303.03915`/`2305.06161`/`2309.10818` where HF repos are 401-gated — zero bypassing).
- **Training Usage Evidence (`65 → 95` rows across `27` orgs & `22` sources)**: Achieved **`22 / 22` Tier-1 anchor models**, **`23 / 23` open corpora linked**, and global lab coverage (`Alibaba Qwen`, `Zhipu`, `Moonshot`, `ByteDance`, `Cohere`, `Apple`, `BigScience`, `TII`, `Cerebras`, `LLM360`, `Pleias`).
- **Global Copyright Litigation (`40 → 46` rows across `7` jurisdictions) & Ring 1B Milestones (`28 → 35` rows)**: Added *Reddit v. Anthropic*, *Ziff Davis v. OpenAI*, *Dow Jones/NY Post v. Perplexity*, *Britannica/Merriam-Webster v. Perplexity*, *ANI v. OpenAI* (Delhi High Court `CS(COMM) 1028/2024`), and *Guangzhou/Beijing Internet Courts* (*Ultraman* output-liability verdict) in [policy-social-events.jsonl](data/macro/policy-social-events.jsonl), plus `7` Ring 1B `data_wave` / `policy_legal` milestones in [milestones.jsonl](data/observations/milestones.jsonl).
- **CORE Hubs, Scolary Descriptions & Wave 1 `raw_bytes_est`**: Expanded [core-providers.ts](packages/pipeline/src/adapters/core-providers.ts) API v3 enrichment from `7 → 13` global mega-hubs (offline-cache-first), enriched Scolary's `2` thin descriptions (`Draft`, `GIMP`) in [scolary.ts](packages/pipeline/src/adapters/scolary.ts), and backfilled calibrated `raw_bytes_est` across all `24` measurable Wave 1 `training_sources`.

### Wave 2 — `100%` Local `.md` & Cryptographic Provenance (`ring1b-cards` Adapter `#34`)
- Built and registered Adapter **`#34`** ([ring1b-cards.ts](packages/pipeline/src/adapters/ring1b-cards.ts)) + `preserveCanonicalSourceEnrichments()` ([staging.ts](packages/pipeline/src/staging.ts)):
  - Upgraded all **`10 / 10` Grade-D bare-root URLs** to exact dedicated primary URLs.
  - Mirrored **`13`** Grade-A verbatim permissive `full_markdown_snapshot` open-cards (`Cloudflare Radar 2026.md` + `11` HF open corpus READMEs + `Zhipu GLM-5`, `100%` Pass `4a` disk SHA-256 matched) and **`101`** grounded factual analytical digests under `content/sources/digests/` → **`114 / 114` (`100.0%`)** Phase 3 `PrimarySource`s with local `.md` artifacts (`0` `metadata_only`).
  - Verified **`97 / 114`** live HTTP cryptographic SHA-256s + **`17 / 114`** honest `null` on WAF-403 hosts (`CourtListener`, `Justia`, `Reuters`, `X`, `Informa` — zero synthetic hashes, zero anti-bot bypass).
  - Fetched live **OpenAlex CC0** citations & velocities for **`35 / 36`** indexed Phase 3 papers (empirically proving `src-paper-gpt2-radford-2019` is DOI-less & absent from `A5051250767`).

### Wave 3 — `28 / 28` Dedicated Individual Scientific Field Dossiers
- Replaced the `5` merged lagging-cluster files with **`23` new dedicated SQLite-derived field dossiers**, bringing `content/fields/` to **`28 / 28` individual field dossiers + `1` master (`29` files total)** with `0` numerical drift and `28 / 28` live links in [top-5-scientific-domains-analysis.md](content/fields/top-5-scientific-domains-analysis.md).

### Wave 4 — 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`), Validator Pass `4r` & Unit Tests
- Built [ring1b-inventory.ts](packages/cli/src/ring1b-inventory.ts) (`bun run inventory:ring1b`), auditing **`1,300` cells** across all 5 Ring 1B domains:
  - **Populated**: `1,121` (`86.2%`) · **Not Applicable**: `108` (`8.3%`) · **Undisclosed Proprietary**: `28` (`2.2%`) · **Unreported** *(explicit reason codes)*: `43` (`3.3%`) · **`unfilled_gap`: `0 / 1,300` (`0.0%`)**
  - Outputs: [ring1b-coverage-inventory.md](content/audits/ring1b-coverage-inventory.md), `dist/views/ring1b-coverage-inventory.{csv,json,html}`, and standalone artifact explorer `ring1b_coverage_inventory.html` (with 5 domain tabs, state filters, search, and CSV export).
- Added validator **Pass `4r`** ([validator.ts](packages/cli/src/validator.ts)) + unit test suites ([ring1b-inventory.test.ts](packages/cli/test/ring1b-inventory.test.ts), [ring1b-cards.test.ts](packages/pipeline/test/ring1b-cards.test.ts), Pass `4r` in [pipeline.test.ts](packages/cli/test/pipeline.test.ts)).
- Synchronized [README.md](README.md), [SPEC.md](SPEC.md) (`v1.4.0-spec`), [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), [CITATION.cff](CITATION.cff) (`0.3.0-phase3`), [manifest.ts](packages/schema/src/manifest.ts) (`Croissant 0.3.0-phase3`), and `content/corpora/*.md`.

### Wave 5 — Multi-Round Hostile Red-Team Convergence (`36 / 36` Adversarial Vectors = `0` Defects)
- **Defects Caught & Fixed During Convergence Sweeps**:
  1. Discovered `4` Phase 3 arXiv papers cited via `findings.jsonl` (`Duan et al. 2402.07841`, `Shumailov 2305.17493`, `Gerstgrasser 2404.01413`, `Liang 2404.01268`) still sitting as `metadata_only` with null citations → expanded `computePhase3SourceIds()` (`110 → 114` sources, `31 → 35` OpenAlex-cited papers, `100%` local `.md`).
  2. Upgraded `src-hf-dataset-redpajama-v1` (`Apache-2.0`) from digest to Grade-A verbatim `full_markdown_snapshot` open-card (`13` Phase 3 open-cards), deleted superseded digest (`0` orphans), and fixed `src-oclc-worldcat-stats-2026` allowlist ID typo in `ring1b-cards.ts`.
  3. Corrected exact post-`2025-02-01` litigation fraction (`26 / 46 = 56.5%`), post-Feb-2023 `E1` count (`25 / 25`), and `E2` org/row counts (`33` rows / `16` orgs) in `content/corpora/*.md`.
  4. Round 3 caught stale FAIR version strings (`0.2.0-phase2` in `manifest.ts`/`dist/croissant.json` and `0.1.0-phase1` in `CITATION.cff`) → bumped both to **`0.3.0-phase3`** and locked in Vector 33.
- **Final Round 4 Certification Result**:
  - **`bun run ci`**: Exit **`0`** (`tsc` clean, `biome` clean, **`139 / 139` passing tests / `22,584` assertions**, **`43,384` canonical records** across `39` populated / `55` registered tables, `22` SQL views / `23` JSON view exports, `55` JSON Schemas, `39` Parquet files, Croissant `0.3.0-phase3`).
  - **All `36 / 36` Hostile Red-Team Vectors**: **`0` defects** — including **`33 / 33` zero-auth adapters (`22` Phase 2 + `11` Phase 3) exact `0`-diff offline replay**, **`0 / 17,985` Phase 2 `unfilled_gap`**, **`0 / 1,300` Phase 3 `unfilled_gap`**, **`0` orphan `.md` files**, **`0` broken relative links across `1,222` docs**, and **`0` synthetic SHAs**.


### Post-Convergence Deep Scientific Revalidation Loop (4 Brutal Rounds → `52 / 52` Vectors = `0` Defects)

Going beyond the initial 36-vector check, a four-round forensic audit inspecting actual cached HTTP responses, HTML `<title>` tags, verbatim open-card frontmatter, individual JSONL rows, digest contents, SQLite views, and code paths uncovered and eliminated **10 genuine hidden flaws**:

1. **Round 1 — `TxT360` License & Table 2 Arithmetic Bug**: Verbatim card `hf-dataset-llm360-txt360.md` declares `license: odc-by` (`ODC-BY-1.0`, not `Apache-2.0`) and Table 2 sums to `5,083.11B` (`95.02%` Common Crawl, not `5,111.1B` / `94.5%`). Fixed across `open-corpora.yaml`, `open-corpora-expansion.ts`, `open-corpus-mixes.jsonl`, `sources.jsonl`, and `usage-evidence.jsonl`.
2. **Round 1 — `usage_evidence` Taxonomic Mis-Linkages, Missing `models_tier2` Joins & Exact Dates**: Re-mapped `Transformer 2017` (WMT14 parallel corpora) off `src/courtlistener-eurlex` → `src/common-crawl` and `GPT-2` WebText (outbound external URLs, not Reddit comments) off `src/reddit-forums` → `src/common-crawl`; linked `6` existing `models_tier2` IDs (`alibaba-qwen/qwen3-235b-a22b`, `zhipu-ai/glm-5`, `moonshot-ai/kimi-k2.5`, `bytedance/doubao-seed-2.0-pro`, `google-deepmind/t5-11b`, `huggingface/starcoder`, lifting model-linked rows `45 → 51`); aligned exact `claim_date`s to `published_at`.
3. **Round 1 — `13` Digests Showing `Total Linked Rows: 0` & Stale Digest Blind Spot**: Expanded `ring1b-cards.ts` `SourceReferenceCounts` from `5 → 12` Ring 1B canonical tables (`openalex_field_stats`, `common_crawl_stats`, `core_data_providers`, `scolary_tools`, `milestones`, `synthesis_findings`, `cross_ring_mechanisms`), added deterministic SHA-checked regeneration for `ring1b-cards`-owned digests (protecting Phase 2 `model-cards` digests untouched), and added missing `src-amazon-kdp-ai-publishing-limits-2023-2026` to Finding `#34`'s `source_ids` → **`0 / 102` zero-linked digests**.
4. **Round 1 — Synthetic Imperva SHA & Refresh Clobber Risk**: Replaced `cloudflare-radar.ts`'s hardcoded-array SHA with honest `null` (live-verified by `ring1b-cards`) and tightened `staging.ts` `preserveCanonicalSourceEnrichments()` so `prev.content_sha256` is preserved ONLY for `full_markdown_snapshot` or when `next.content_sha256 === null`.
5. **Round 1 — Validator Pass `4o`/`4r` & Inventory SHA Bypass Hardening**: Added explicit `corpus_id ∈ open_corpora` FK enforcement in Pass `4o`, replaced Pass `4r`'s 4-host hardcoded blocklist with general `new URL(url).pathname === '/'` rejection for all `court_docket` rows (tested in `pipeline.test.ts`), and replaced 5 broad wildcard SHA prefix bypasses in `ring1b-inventory.ts` with the exact 6-ID `PHASE2_MODEL_CARD_PROVENANCE_IDS` set. Live HTTP audit also verified all `17` `null`-SHA hosts return genuine `403`/`401` WAF challenges (`0` 404s) and all `21` cached HTML pages have authentic primary titles (`0` soft-404s/login walls).
6. **Round 2 (`V45`) — Offline Replay File Drift**: `ring1b-cards.ts` was unconditionally staging all `12` open-cards without checking `diskSha !== snapSha`. Added exact disk SHA check → **`0` staged files on offline replay**.
7. **Round 2 (`V40`) — `Gemini 1.5 Pro` Pre-Release Temporal Split**: Split `ue-e2-google-search-youtube-ecosystem` (`2023-07-01` org-wide privacy policy, `model_id: null`) from dedicated `ue-e2-gemini-1-5-pro-tech-report` (`2024-03-08`, citing `src-arxiv-2403-05530`, `6,034` OpenAlex citations) → `96` usage rows, `115/115` Phase 3 sources, `0 / 1,306` Ring 1B `unfilled_gap`.
8. **Round 3 (`V47`) — Upstream CORE `U+FFFD` Encoding Corruptions**: Discovered `2` corrupted UTF-8/Latin-1 bytes in `core-data-providers.jsonl` (`core-2424` truncated Cyrillic byte & `core-5359` `Universidade da Coruña`). Added deterministic sanitization in `core-providers.ts` `decodeHtmlEntities()` and merged cleanly (`0` `U+FFFD` across all `data/` and authored `content/`).
9. **Round 4 (Clean Zero-Defect Certification)**: Full `bun run format && bun run ci` exited **`0`** (`139/139` tests, `22,584` assertions, **`43,389` canonical records** across `39` populated / `55` registered tables, Croissant & `CITATION.cff` `0.3.0-phase3`) and **ALL `52 / 52` adversarial vectors passed with `0` defects** (`33/33` zero-auth adapters `0`-diff & `0`-file-drift offline replay, `0 / 17,985` Ring 1A `unfilled_gap`, `0 / 1,306` Ring 1B `unfilled_gap`, `0` control chars, `0` `U+FFFD`, `10/10` FTS5 live search probes).


---

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
