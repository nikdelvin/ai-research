# Implementation Plan — `P3.09` (Build Strict `E1`–`E4` Training Usage Evidence Ledger (`usage-evidence.jsonl`))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_09`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_09.md`

## Goal Description
Systematically log cited evidence linking frontier labs & models to training sources: `E1` open models, `E2` official disclosures & publisher licensing deals (Reddit, Stack Overflow, Springer, Wiley, FT, News Corp; Meta FB/IG; xAI X; Google Search/YouTube), `E3` public court discovery & EU AI Act summaries (*Kadrey v. Meta*, *Bartz v. Anthropic*, *NYT v. OpenAI*), and `E4` peer-reviewed forensics (DPI, WIMBD).

## Locked Decisions From `grill.md`
- **Q1 (P3.09 Coverage & Granularity (1/3): How comprehensive should the)**: (Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models linked to P3.07 open_corpora), E2 (first-party silos + major 2023-2026 publisher/community licensing deals + Wave 2/3 pipelines), E3 (Bartz v. Anthropic $1.5B settlement, Kadrey v. Meta 81.7 TiB seeding, NYT v. OpenAI + EU AI Act Art. 53(1)(d) GPAI summaries & refusals), and E4 (WIMBD, Speak Memory, DE-COP, DPI — counter-balanced by Duan et al. MIA refutation)
- **Q2 (P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently)**: (Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_docket, deal_or_settlement_usd_m, legal_or_epistemic_status) + add validator Pass 4o (union model_id FK, share-bound order, E1 quantitative check, dedupe) + add SQL view v_training_usage_ledger
- **Q3 (P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is)**: (Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary sources + metadata_only E2/E3 public-record sources, keeping P3.09 focused on the E1-E4 usage provenance matrix & MIA forensics (reserving full litigation timelines, Ross/music dockets & licensing-moat economics for P3.10)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.09`: Strict `E1`–`E4` Training Usage Evidence Ledger (`usage-evidence.jsonl`)

> **Atomic Step**: `P3.09` (`[EVIDENCE]`) in [ROADMAP.md](ROADMAP.md)
> **Dependencies Verified `[x]`**: `P3.07` (`[x]`), `P3.08` (`[x]`)
> **User-Approved `/grill-me` Decisions**:
> 1. **Coverage (~60 Cited Records Across `E1`–`E4`)**:
>    - **`E1` (`E1_DISCLOSED_EXACT`, ~20 rows)**: Exact disclosed token shares for open & historical milestone models (`GPT-3`, `Chinchilla`, `LLaMA-1`, `Pythia / The Pile`, `OLMo-7B / Dolma`, `OLMo 2 / Dolmino`, `StarCoder2 / The Stack v2`, `Comma v0.1 / Common Pile`, `Nemotron-CC`), cross-linked to `P3.07` `open_corpora`.
>    - **`E2` (`E2_DISCLOSED_QUALITATIVE`, ~22 rows)**: First-party platform silos (`Meta` FB/IG, `xAI` X/Twitter, `Google` Search/YouTube/Books), major `2023–2026` publisher & community licensing deals (`OpenAI` ↔ Reddit, Stack Overflow, News Corp `>$250M/5yr`, Financial Times, Axel Springer, AP; `Google` ↔ Reddit, AP, FT; `Meta` ↔ Reuters & `>$100M/yr` licensing program; `Amazon` ↔ NYT; `Microsoft` ↔ Taylor & Francis / Wiley / FT / Axel Springer), and Wave 2/3 RLVR & computer-use telemetry pipelines (`DeepSeek-R1`, `OpenAI o1/o3/Skydive`, `Anthropic Claude`, `Cursor`).
>    - **`E3` (`E3_LEGAL_REGULATORY_RECORD`, ~12 rows)**: Federal court discovery & judicial orders (*Bartz v. Anthropic* June 2025 split fair-use ruling + `$1.5B` settlement approved July 20, 2026 covering ~450k books from LibGen/PiLiMi/Books3 + purchased/scanned print books; *Kadrey v. Meta* June 2025 fair-use ruling on training + unsealed discovery of LibGen/Anna's Archive and `~81.7 TiB` seeded / `~333 TiB` torrented over AWS; *NYT v. OpenAI & Microsoft* S.D.N.Y. discovery) AND **EU AI Act Art. 53(1)(d) GPAI Training Data Summaries (July/Aug 2025–2026)** contrasting GPAI Code signatories (`OpenAI`, `Google`, `Anthropic`, `Mistral`) vs. refusals (`Meta` refused Code; `xAI` refused Transparency/Copyright chapters).
>    - **`E4` (`E4_EMPIRICAL_FORENSIC`, ~8 rows)**: Peer-reviewed forensic & memorization audits (`WIMBD` `arXiv:2310.20707`, `"Speak, Memory"` `arXiv:2305.00118`, `DE-COP` `arXiv:2402.09910`, `Data Provenance Initiative` `arXiv:2310.16787` & `arXiv:2407.14933`), explicitly balanced in the curated dossier by **MIA fragility counter-evidence (`Duan et al., arXiv:2402.07841`)**.
> 2. **Schema, Validator & SQL View**: Extend `TrainingUsageEvidenceSchema` with 3 optional fields (`counterparty_or_docket`, `deal_or_settlement_usd_m`, `legal_or_epistemic_status`), add validator **Pass `4o`** (union `model_id` FK against `models ∪ models_tier2`, `token_share_low_pct <= token_share_high_pct`, `E1` quantitative requirement, duplicate-record guard), and add SQL view #19 **`v_training_usage_ledger`** (`19` SQL views / `20` JSON view exports).
> 3. **Authoring Mode & `P3.10` Boundary**: Directly curate `data/corpora/usage-evidence.jsonl` with SHA-256-verified open arXiv `E1`/`E4` primary sources (reusing existing `sources.jsonl` records with OpenAlex citations wherever present) + verified `metadata_only` `E2`/`E3` public-record sources; keep **`P3.09`** focused on the lab/model-to-source `E1–E4` usage provenance matrix and [content/corpora/training-usage-evidence-ledger.md](content/corpora/training-usage-evidence-ledger.md), reserving full litigation timelines (`policy-social-events.jsonl`), *Thomson Reuters v. Ross*, music/visual dockets, and licensing-moat oligopoly economics for **`P3.10`**.

---

## 1. Proposed Changes

### 1.1 Schema Extension (`TrainingUsageEvidenceSchema`)
- **[packages/schema/src/corpora.ts](packages/schema/src/corpora.ts)**:
  - Add 3 strictly additive optional/nullable fields and a `.superRefine()` bound check (`token_share_low_pct <= token_share_high_pct`) on `TrainingUsageEvidenceSchema`:
    - `counterparty_or_docket: z.string().min(1).nullable().default(null)` (e.g., `'News Corp'`, `'Reddit'`, `'Bartz v. Anthropic (N.D. Cal. 3:24-cv-05417)'`, `'EU AI Act Art. 53(1)(d) GPAI Summary'`)
    - `deal_or_settlement_usd_m: z.number().nonnegative().nullable().default(null)` (reported contract or settlement value in USD millions, e.g., `250`, `60`, `1500`; `null` when undisclosed)
    - `legal_or_epistemic_status: z.enum(['disclosed_open', 'first_party_policy', 'commercial_licensed', 'regulatory_summary', 'regulatory_code_refused', 'active_litigation', 'fair_use_training_upheld', 'settled_paid', 'forensic_contested']).nullable().default(null)`

### 1.2 Validator Pass `4o` & SQL View #19 (`v_training_usage_ledger`)
- **[packages/cli/src/validator.ts](packages/cli/src/validator.ts)**:
  - Add **Pass `4o`** on `usage_evidence`:
    1. Every non-null `model_id` MUST exist in canonical `models ∪ models_tier2` (union FK check).
    2. When both `token_share_low_pct` and `token_share_high_pct` are non-null, `token_share_low_pct <= token_share_high_pct` (also enforced in schema).
    3. Every `E1_DISCLOSED_EXACT` row MUST have either a non-null `token_share_low_pct`/`token_share_high_pct` OR a non-null `corpus_id` (preventing qualitative statements from inflating to `E1`).
    4. Every `E4_EMPIRICAL_FORENSIC` row MUST NOT claim `legal_or_epistemic_status: 'disclosed_open'` or `'settled_paid'`, and duplicate `(org_id, model_id, source_id, evidence_tier, training_stage, counterparty_or_docket)` rows are rejected.
- **[packages/cli/src/db-builder.ts](packages/cli/src/db-builder.ts)**:
  - Add SQL view #19 **`v_training_usage_ledger`** joining `usage_evidence` × `orgs` × `training_sources` × `sources` (`evidence_id`, `org_id`, `org_name`, `model_id`, `source_id`, `source_name`, `data_wave`, `legal_access_tier`, `corpus_id`, `evidence_tier`, `training_stage`, `token_share_low_pct`, `token_share_high_pct`, `counterparty_or_docket`, `deal_or_settlement_usd_m`, `legal_or_epistemic_status`, `claim_date`, `source_id_citation`, `source_title`, `verification_notes`).
- **[packages/cli/test/pipeline.test.ts](packages/cli/test/pipeline.test.ts)**:
  - Update `viewsWritten.length` to `20` (`19` SQL views + `summary.json`) and add a dedicated **Pass `4o`** negative test rejecting a dangling `model_id`, an `E1` row with neither token shares nor `corpus_id`, and a duplicate usage-evidence tuple.

### 1.3 Primary Sources & Canonical `usage-evidence.jsonl` (~60 Rows)
- **[data/observations/sources.jsonl](data/observations/sources.jsonl)**:
  - Reuse all already-ingested primary papers (`src-arxiv-2005-14165` GPT-3, `src-arxiv-2203-15556` Chinchilla, `src-arxiv-2302-13971` LLaMA-1, `src-arxiv-2304-01373` Pythia, `src-arxiv-2402-00838` OLMo, `src-arxiv-2407-21783` Llama 3, `src-arxiv-2412-19437` DeepSeek-V3, `src-arxiv-2501-12948` DeepSeek-R1, `src-arxiv-2501-00656` OLMo 2, `src-arxiv-2101-00027` The Pile, `src-arxiv-2402-00159` Dolma, `src-arxiv-2402-19173` Stack v2, `src-arxiv-2412-02595` Nemotron-CC, `src-arxiv-2506-05209` Common Pile, `src-hf-dataset-common-pile-comma-v01` Comma, `src-dpi-consent-in-crisis-2024` DPI Consent in Crisis).
  - Fetch & SHA-256-cache the `5` missing open `HTTP 200` arXiv `E4` papers under `.cache/raw/usage-evidence/2026-12-26/` and add `metadata_only` `PrimarySource` entries:
    - `src-arxiv-2310-20707` (*WIMBD: What's In My Big Data?*, Elazar et al., ICLR 2024)
    - `src-arxiv-2305-00118` (*Speak, Memory: An Archaeology of Books Known to ChatGPT/GPT-4*, Chang et al., EMNLP 2023)
    - `src-arxiv-2402-09910` (*DE-COP: Detecting Copyrighted Content in Language Models Training Data*, Duarte et al., 2024)
    - `src-arxiv-2402-07841` (*Do Membership Inference Attacks Work on Large Language Models?*, Duan et al., COLM 2024 — **key counter-evidence!**)
    - `src-arxiv-2310-16787` (*The Data Provenance Initiative: A Large Scale Audit of Dataset Licensing & Attribution in AI*, Longpre et al., *Nature Machine Intelligence* 2024)
  - Add strictly `metadata_only` public-record `PrimarySource` citations for `E2` official lab policies/licensing announcements and `E3` court orders & EU AI Act Art. 53(1)(d) GPAI training summary template (strictly Pass `4n` compliant — zero shadow-host URLs or payloads).
- **[data/corpora/usage-evidence.jsonl](data/corpora/usage-evidence.jsonl)**:
  - Populate `~60` strictly typed, deduplicated `E1–E4` records spanning `11` major orgs (`openai`, `anthropic`, `google-deepmind`, `meta-ai`, `xai`, `mistral-ai`, `deepseek`, `amazon`, `microsoft`, `allenai`, `eleutherai`, `huggingface`, `nvidia`, `cursor`) × `17` canonical `training_sources` (`src/*`) across `pretrain`, `midtrain`, `sft`, `rlvr`, and `synthetic_seed`.

### 1.4 Curated Research Dossier & Paper VIII Synthesis Finding
- **[content/corpora/training-usage-evidence-ledger.md](content/corpora/training-usage-evidence-ledger.md)** *(NEW)*:
  - Structured `[EVIDENCE]` research dossier covering:
    1. **The `E1`–`E4` Epistemic Transparency Cliff (2020–2026)**: How exact `E1` disclosure vanished from frontier commercial labs after `GPT-3`/`Chinchilla`/`LLaMA-1` (`2020–2023`), forcing independent researchers to reconstruct closed-lab provenance via `E2` deals, `E3` court discovery, and `E4` forensics.
    2. **`E1` Open-Model Reference Baseline** (reconciled directly against `P3.07` `open-corpus-mixes.jsonl`).
    3. **`E2` First-Party Platform Silos & The 2023–2026 Publisher Licensing Wave**: Quantified table of verified deals (Reddit, Stack Overflow, News Corp `$250M+`, FT, Axel Springer, AP, Reuters, NYT–Amazon, Wiley `$44M+`, Taylor & Francis `$75M+`, Meta `>$100M/yr`), plus why the market pivoted from bulk archive buyouts (2023–2024) to real-time RAG grounding & pay-per-use revenue shares (2025–2026).
    4. **`E3` Court Discovery & The EU AI Act Art. 53(1)(d) Transparency Test**: What sworn discovery actually revealed (*Bartz v. Anthropic* `$1.5B` acquisition settlement vs. fair-use training; *Kadrey v. Meta* `81.7 TiB` seeding vs. fair-use training; *NYT v. OpenAI*) and why EU Art. 53(1)(d) GPAI summaries produced categorical boilerplate rather than `E1` token transparency (plus `Meta`/`xAI` Code refusals).
    5. **`E4` Peer-Reviewed Forensics & Steelmanned Counter-Evidence (`Duan et al. 2024`)**: Why `WIMBD`, `"Speak, Memory"`, `DE-COP`, and `DPI` yield powerful statistical signals on verbatim memorization and dataset misattribution, yet **`Duan et al. (COLM 2024)` proves black-box MIAs suffer near-random ROC-AUC under temporal distribution shift** — forbidding `E4` from ever being promoted to `E1`/`E3`.
- **[data/synthesis/findings.jsonl](data/synthesis/findings.jsonl)**: Append Paper VIII finding #31 capturing the **Epistemic Opacity Inversion & Split Legal Precedent** across `E1`–`E4`.
- Update [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md) (`P3.09` `[x]`, Phase 3 `9/14`, Total `26/114`, Next `P3.10`), and `walkthrough.md`.

---

## 2. Verification Plan

1. Verify every `E1`–`E4` row against live SQL queries on `v_training_usage_ledger` (row counts by `evidence_tier`, `org_id`, `data_wave`, `legal_or_epistemic_status`, and sum of disclosed deal/settlement USD values — checking for double-counting or uncited rumors).
2. Verify all 5 fetched `E4` arXiv abstracts/papers have exact SHA-256 hashes under `.cache/raw/usage-evidence/2026-12-26/`.
3. Run `bun run format && bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) — MUST exit `0`, passing Pass `4n` and Pass `4o` tests cleanly.
4. Do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
