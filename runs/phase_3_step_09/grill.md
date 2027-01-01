# `/grill-me` Design Interrogation — `P3.09` (`phase_3_step_09`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_09.md`
- **Phase / Unit**: Phase `3` · `P3.09` (`[EVIDENCE]`) — Build Strict `E1`–`E4` Training Usage Evidence Ledger (`usage-evidence.jsonl`)
- **Prerequisites Verified**: `P3.07`, `P3.08` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.09`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: P3.09 Coverage & Granularity (1/3): How comprehensive should the
- **Question**: P3.09 Coverage & Granularity (1/3): How comprehensive should the E1-E4 training usage ledger in data/corpora/usage-evidence.jsonl be? (Live checks verified the July 2026 final approval of Bartz v. Anthropic's $1.5B settlement, Kadrey v. Meta's 81.7 TiB BitTorrent seeding discovery, and EU AI Act Art. 53(1)(d) GPAI training summary signatories vs. Meta/xAI refusals.)
- **Options Considered**:
  - `(Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models linked to P3.07 open_corpora), E2 (first-party silos + major 2023-2026 publisher/community licensing deals + Wave 2/3 pipelines), E3 (Bartz v. Anthropic $1.5B settlement, Kadrey v. Meta 81.7 TiB seeding, NYT v. OpenAI + EU AI Act Art. 53(1)(d) GPAI summaries & refusals), and E4 (WIMBD, Speak Memory, DE-COP, DPI — counter-balanced by Duan et al. MIA refutation)` **[CHOSEN]**
  - `Lean ~25-30 row matrix strictly limited to the specific labs, deals, and 3 lawsuits named verbatim in ROADMAP.md (skipping historical GPT-3/Chinchilla/LLaMA-1 E1 anchors and Wave 2/3 E2 rows)`
  - `Focus strictly on closed frontier labs (E2/E3/E4 only) and omit E1 open models since their raw mixes already exist in open-corpus-mixes.jsonl`
- **Chosen Option**: (Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models linked to P3.07 open_corpora), E2 (first-party silos + major 2023-2026 publisher/community licensing deals + Wave 2/3 pipelines), E3 (Bartz v. Anthropic $1.5B settlement, Kadrey v. Meta 81.7 TiB seeding, NYT v. OpenAI + EU AI Act Art. 53(1)(d) GPAI summaries & refusals), and E4 (WIMBD, Speak Memory, DE-COP, DPI — counter-balanced by Duan et al. MIA refutation)
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/usage-evidence.jsonl`, `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently
- **Question**: P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently lacks structured fields for counterparty/docket name, disclosed deal/settlement USD value, and legal status, and validator.ts does not yet check usage_evidence model_id FKs or share-bound ordering. How should we strengthen it?
- **Options Considered**:
  - `(Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_docket, deal_or_settlement_usd_m, legal_or_epistemic_status) + add validator Pass 4o (union model_id FK, share-bound order, E1 quantitative check, dedupe) + add SQL view v_training_usage_ledger` **[CHOSEN]**
  - `Add Pass 4o validator and v_training_usage_ledger SQL view, but keep TrainingUsageEvidenceSchema strictly unchanged (encode counterparty/USD/status only inside verification_notes prose)`
  - `Keep TrainingUsageEvidenceSchema, validator, and SQL views unchanged and write data/corpora/usage-evidence.jsonl + dossier only`
- **Chosen Option**: (Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_docket, deal_or_settlement_usd_m, legal_or_epistemic_status) + add validator Pass 4o (union model_id FK, share-bound order, E1 quantitative check, dedupe) + add SQL view v_training_usage_ledger
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/usage-evidence.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is
- **Question**: P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is an [EVIDENCE] step combining open arXiv papers (E1/E4), corporate publisher deals (E2), and court/EU regulatory records (E3), immediately followed by P3.10 (Copyright Litigation & Licensing-Moat Endgame). How should we structure P3.09's ingestion and scope boundary?
- **Options Considered**:
  - `(Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary sources + metadata_only E2/E3 public-record sources, keeping P3.09 focused on the E1-E4 usage provenance matrix & MIA forensics (reserving full litigation timelines, Ross/music dockets & licensing-moat economics for P3.10)` **[CHOSEN]**
  - `Also build a dedicated pipeline sync adapter for usage-evidence (fetching open arXiv E1/E4 papers + emitting static E2/E3 rows) in addition to the dossier`
  - `Merge P3.10's full copyright litigation timeline (policy-social-events.jsonl) into P3.09 right now so all litigation records are authored in one pass`
- **Chosen Option**: (Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary sources + metadata_only E2/E3 public-record sources, keeping P3.09 focused on the E1-E4 usage provenance matrix & MIA forensics (reserving full litigation timelines, Ross/music dockets & licensing-moat economics for P3.10)
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/usage-evidence.jsonl`, `data/observations/sources.jsonl`, `content/corpora/training-usage-evidence-ledger.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | P3.09 Coverage & Granularity (1/3): How comprehensive should the | (Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models li... | `easy` | No |
| Q2 | P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently | (Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_dock... | `moderate` | No |
| Q3 | P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is | (Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary s... | `easy` | No |
