# `/grill-me` Design Interrogation — `P1.01` (`phase_1_step_01`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-843ffbdf2ee9`, `phase1_implementation_plan.md` & `roadmap_implementation_plan.md`
- **Phase / Unit**: Phase `1` · `P1.01` (`[INFRA]`) — Bun/TS Workspace, 38 Zod v4 Schemas, 308 Seed Records, Validator, SQLite FTS5, Parquet & CI
- **Prerequisites Verified**: `P0.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: Yes — see flagged Q&A entries below
- **Codebase & Artifact Scope**: `SPEC.md`, Bun/TS workspace config, Zod v4 schema design, seed YAML registries, SQLite/Parquet compiler

---

## Q1: of the 33-entity schema dictionary from SPEC.md should we
- **Question**: How much of the 33-entity schema dictionary from SPEC.md should we implement in packages/schema during Phase 1?
- **Options Considered**:
  - `(Recommended) All 33 Entities Across Rings 1–4 Upfront (Modular Files): Implement complete Zod v4 schemas split cleanly by ring (common.ts, core.ts, corpora.ts, macro.ts, history.ts, audits.ts) so the entire database contract, JSON Schemas, and Croissant metadata are locked from Day 1` **[CHOSEN]**
  - `Ring 1 Only (18 Entities): Implement Zod schemas only for Models, Evals, Compute, Pricing, Corpora, and Scientific Fields in Phase 1, deferring Ring 2–4 schemas (Macro/Infra, Long-Durée History, Blockers/Regimes/Audits) to Phases 4–5`
  - `Ring 1 + Ring 4 Audits (23 Entities): Implement Models/Evals/Corpora plus Blockers, Regimes, Claim Audits, and PRISMA logs now; defer Ring 2 (Infra/Debt) and Ring 3 (History/Geopolitics) schemas to Phases 4–5`
- **Chosen Option**: (Recommended) All 33 Entities Across Rings 1–4 Upfront (Modular Files): Implement complete Zod v4 schemas split cleanly by ring (common.ts, core.ts, corpora.ts, macro.ts, history.ts, audits.ts) so the entire database contract, JSON Schemas, and Croissant metadata are locked from Day 1
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: should we populate the foundational YAML seed registries in
- **Question**: How richly should we populate the foundational YAML seed registries in Phase 1?
- **Options Considered**:
  - `(Recommended) Complete Real-World Canonical Seed Registries: Populate every static taxonomy and registry with real, validated entries from SPEC.md (25+ orgs, 5 epochs, 40+ providers, 55+ benchmarks, 28 scientific fields, 12 blockers, 5 regimes, 8 historical bubbles, 6 long waves, 7 chokepoints, 35+ Tier-1 training sources, 10 open corpora, plus ~20 anchor model families/milestones) so the DB is immediately research-usable` **[CHOSEN]**
  - `Core Ring-1 Registries Full + Rings 2–4 Minimal: Populate orgs, eras, providers, benchmarks, fields, and corpora/sources completely, but leave historical-bubbles, long-waves, chokepoints, blockers, and regimes as minimal 2–3 entry stubs until Phases 4–5`
  - `Minimal Smoke-Test Fixtures Only: Seed 3–5 sample entries per YAML file just to verify Zod validation and SQLite compilation, deferring all real registry population to Phases 2–4`
- **Chosen Option**: (Recommended) Complete Real-World Canonical Seed Registries: Populate every static taxonomy and registry with real, validated entries from SPEC.md (25+ orgs, 5 epochs, 40+ providers, 55+ benchmarks, 28 scientific fields, 12 blockers, 5 regimes, 8 historical bubbles, 6 long waves, 7 chokepoints, 35+ Tier-1 training sources, 10 open corpora, plus ~20 anchor model families/milestones) so the DB is immediately research-usable
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: duckdb is not installed locally yet, how should Phase
- **Question**: Since duckdb is not installed locally yet, how should Phase 1 handle database compilation and Parquet/FAIR exports?
- **Options Considered**:
  - `(Recommended) Native bun:sqlite (Strict FKs + FTS5) + Pure-TS Parquet Export (hyparquet-writer) + JSON Schema & Croissant: Zero external system binaries required—bun run build:db builds SQLite + FTS5 + JSON views + schemas + croissant.json, and bun run export:parquet writes real .parquet files natively in Bun` **[CHOSEN]**
  - `Native bun:sqlite + JSON/NDJSON + Croissant Only (Defer Parquet to Phase 5): Build SQLite FTS5, JSON Schemas, and croissant.json now, deferring .parquet generation until Python/DuckDB is added in Phase 5`
  - `Native bun:sqlite + Homebrew DuckDB CLI: Install duckdb locally via brew and call it from Bun scripts to convert SQLite tables into Parquet files`
- **Chosen Option**: (Recommended) Native bun:sqlite (Strict FKs + FTS5) + Pure-TS Parquet Export (hyparquet-writer) + JSON Schema & Croissant: Zero external system binaries required—bun run build:db builds SQLite + FTS5 + JSON views + schemas + croissant.json, and bun run export:parquet writes real .parquet files natively in Bun
- **Reversibility**: `moderate`
- **Affected Files**: `packages/schema`, `packages/cli`, `15 populated YAML registries (308 rows incl. 16-node hardware SPOF DAG`, `13 structural blockers & 43 providers)`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: should bun run validate be on referential integrity and
- **Question**: How strict should bun run validate be on referential integrity and scientific/licensing guardrails in Phase 1?
- **Options Considered**:
  - `(Recommended) Strict Hard-Fail Validation (Schema + Referential Integrity + Policy Guards): Fail bun run validate on any Zod error, duplicate ID, dangling foreign key, non-permissive full-snapshot license violation, missing E1–E5 citation, or missing bidirectional falsification trigger` **[CHOSEN]**
  - `Strict Schema + Soft FK Warnings: Hard-fail on Zod schema errors and duplicate IDs, but emit warnings (exit 0) for dangling foreign keys and missing citations during early development`
  - `Zod Schema Validation Only: Validate individual file schemas without cross-file referential integrity or governance policy assertions until Phase 4`
- **Chosen Option**: (Recommended) Strict Hard-Fail Validation (Schema + Referential Integrity + Policy Guards): Fail bun run validate on any Zod error, duplicate ID, dangling foreign key, non-permissive full-snapshot license violation, missing E1–E5 citation, or missing bidirectional falsification trigger
- **Reversibility**: `moderate`
- **Affected Files**: `packages/schema`, `packages/cli`, `15 populated YAML registries (308 rows incl. 16-node hardware SPOF DAG`, `13 structural blockers & 43 providers)`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q5: workspace quality, metadata, and CI foundations should be included
- **Question**: Which workspace quality, metadata, and CI foundations should be included in Phase 1?
- **Options Considered**:
  - `(Recommended) Full Clean Foundation (Strict TS + bun test + Biome Style Guard + .env.example + LICENSE + CITATION.cff + GitHub Actions CI): Lock code style (no semicolons, single quotes, no trailing commas, 120 cols), automated tests (including negative policy-guard tests), FAIR metadata files, and CI right in Phase 1` **[CHOSEN]**
  - `Lean Runtime Only (Strict TS + bun test + .env.example): Skip Biome, LICENSE/CITATION.cff, and GitHub Actions CI for now to keep dependencies and config files minimal`
  - `Core + CI Without Biome (Strict TS + bun test + LICENSE + CITATION.cff + .env.example + GitHub Actions CI): Include automated CI and FAIR metadata files, without adding Biome as a dev dependency`
- **Chosen Option**: (Recommended) Full Clean Foundation (Strict TS + bun test + Biome Style Guard + .env.example + LICENSE + CITATION.cff + GitHub Actions CI): Lock code style (no semicolons, single quotes, no trailing commas, 120 cols), automated tests (including negative policy-guard tests), FAIR metadata files, and CI right in Phase 1
- **Reversibility**: `easy`
- **Affected Files**: `CITATION.cff`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q6: this master step-by-step research roadmap live, and what format
- **Question**: Where should this master step-by-step research roadmap live, and what format fits your workflow best?
- **Options Considered**:
  - `(Recommended) ROADMAP.md at Repo Root (Pure Living Markdown Checklist): A dedicated, structured ROADMAP.md at repo root (linked from README.md & SPEC.md) with numbered step IDs (P2.01, P3.01...), checkboxes, research loops, dependencies, and status tracking—easy to read, edit, and reference in /plan /grill-me prompts` **[CHOSEN]**
  - `RESEARCH_ROADMAP.md + Structured YAML Mirror: Maintain both ROADMAP.md and a Zod-validated data/registries/roadmap.yaml so progress stats also appear inside SQLite and the observatory`
  - `Per-Phase Files Under docs/roadmap/: Split into docs/roadmap/phase-2.md through phase-6.md with an index file instead of one unified document`
- **Chosen Option**: (Recommended) ROADMAP.md at Repo Root (Pure Living Markdown Checklist): A dedicated, structured ROADMAP.md at repo root (linked from README.md & SPEC.md) with numbered step IDs (P2.01, P3.01...), checkboxes, research loops, dependencies, and status tracking—easy to read, edit, and reference in /plan /grill-me prompts
- **Reversibility**: `easy`
- **Affected Files**: `data/registries/roadmap.yaml`, `SPEC.md`, `ROADMAP.md`, `README.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q7: should the numbered steps in ROADMAP.md be
- **Question**: How fine-grained should the numbered steps in ROADMAP.md be?
- **Options Considered**:
  - `(Recommended) Atomic 1-Source / 1-Theory Steps (~65–75 Steps): Every individual major data provider (Epoch Models, Epoch ECI, OpenRouter, LiteLLM history, LMArena, SWE-bench, OSWorld, ARC-AGI, METR, OpenAlex, CORE 16,260, Scolary, Software Heritage, Common Crawl, Cloudflare Radar, SEC EDGAR, LBNL, JST, SIPRI...), every major theory/thesis validation (Top-5 Fields, AI-Slopification, Wave-3 Skydive, GPU Depreciation Trap, Historical Bubbles, Automation-Demand Paradox, Sovereign Defense Floor, Apprenticeship Cliff, Lab Claim Audits, 5-Regime Forecasts), and every statistical model/lens gets its own dedicated numbered step` **[CHOSEN]**
  - `Grouped Domain Steps (~30–35 Steps): Bundle closely related providers (e.g., OpenRouter + Models.dev + LiteLLM together; JST + Maddison + IMF together) while keeping each major theory validation separate`
  - `Ultra-Micro Steps (120+ Steps): Additionally give every individual Tier-1 model dossier, every scientific field dossier, and every single historical bubble its own separate roadmap step`
- **Chosen Option**: (Recommended) Atomic 1-Source / 1-Theory Steps (~65–75 Steps): Every individual major data provider (Epoch Models, Epoch ECI, OpenRouter, LiteLLM history, LMArena, SWE-bench, OSWorld, ARC-AGI, METR, OpenAlex, CORE 16,260, Scolary, Software Heritage, Common Crawl, Cloudflare Radar, SEC EDGAR, LBNL, JST, SIPRI...), every major theory/thesis validation (Top-5 Fields, AI-Slopification, Wave-3 Skydive, GPU Depreciation Trap, Historical Bubbles, Automation-Demand Paradox, Sovereign Defense Floor, A...
- **Reversibility**: `easy`
- **Affected Files**: `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q8: per-step research loop and output discipline should ROADMAP.md codify
- **Question**: What per-step research loop and output discipline should ROADMAP.md codify?
- **Options Considered**:
  - `(Recommended) Standard 6-Stage Research Loop + Findings Notes on Synthesis Steps: Every step follows (1) /plan & /grill-me -> (2) Ingest/Build into staging/ -> (3) Inspect Raw Data & Anomalies -> (4) Cross-Verify & Collect Missing Evidence -> (5) Reflect, Refine Theses & Record Findings -> (6) Merge Canonical + bun run ci + Update ROADMAP.md; Data-source steps log anomalies in PRISMA/staging notes while Theory/Evidence steps produce curated Markdown dossiers in content/` **[CHOSEN]**
  - `Lightweight Checklist + Loop Protocol Header Only: Keep each step compact (ID, title, type, target files, dependencies, verification gate, status) and define the 6-stage research loop once at the top of ROADMAP.md without per-step lab notes`
  - `Full Lab-Notebook Entry For Every Single Step: Require a dedicated Markdown lab-note file (content/notes/P2.01.md ... P6.08.md) recording raw observations, surprises, and cross-checks for every single data-source and theory step`
- **Chosen Option**: (Recommended) Standard 6-Stage Research Loop + Findings Notes on Synthesis Steps: Every step follows (1) /plan & /grill-me -> (2) Ingest/Build into staging/ -> (3) Inspect Raw Data & Anomalies -> (4) Cross-Verify & Collect Missing Evidence -> (5) Reflect, Refine Theses & Record Findings -> (6) Merge Canonical + bun run ci + Update ROADMAP.md; Data-source steps log anomalies in PRISMA/staging notes while Theory/Evidence steps produce curated Markdown dossiers in content/
- **Reversibility**: `easy`
- **Affected Files**: `content/notes/P2.01.md`, `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q9: we commit and push Phase 1 and the new
- **Question**: How should we commit and push Phase 1 and the new ROADMAP.md to the private repository once executed?
- **Options Considered**:
  - `(Recommended) Two Clean Commits on Private origin/main: Right after ROADMAP.md is generated and verified, commit Phase 1 (feat: Phase 1 schemas, registries, validator, SQLite & Parquet) and ROADMAP.md (docs: add atomic step-by-step ROADMAP.md) cleanly and push to private origin/main`
  - `Single Combined Commit: Commit Phase 1 + ROADMAP.md together as one commit and push to private origin/main`
  - `Keep Uncommitted Locally For Now: Write ROADMAP.md without running git commit or git push until you review everything locally` **[CHOSEN]**
- **Chosen Option**: Keep Uncommitted Locally For Now: Write ROADMAP.md without running git commit or git push until you review everything locally
- **Reversibility**: `easy`
- **Affected Files**: `ROADMAP.md`
- **Rationale**: User directed a custom/non-recommended choice during the original interactive `/grill-me` interview for `P1.01`, logged faithfully here from primary session transcript.

## Q10: of these 6 forensic investigative steps should we add
- **Question**: Which of these 6 forensic investigative steps should we add to ROADMAP.md (bringing it up to 85 atomic steps)?
- **Options Considered**:
  - `(Recommended) All 6 Steps (#80-#85 -> 85 Total Atomic Steps): Private Credit/Shadow Banking Contagion, Live GPU Spot-Price Depreciation, China Parallel Silicon & Open-Weight Weapon, Reverse-Acquihires & Insider Cash-Outs, Copyright/Licensing Endgame, and Autonomous Cyber Offense-Defense Asymmetry` **[CHOSEN]**
  - `#80 Private Credit, Shadow Banking & Pension/Insurer Contagion Audit`
  - `#81 Live GPU Spot-Rental & Secondary Salvage-Value Decay (Empirical Depreciation Proof)`
  - `#82 China Parallel Sovereign AI, Domestic Silicon & Open-Weight Margin Weapon`
  - `#83 Reverse-Acquihires, Antitrust Loopholes, SBC Dilution & Insider Cash-Outs`
  - `#84 Copyright Litigation, Fair-Use Precedent & Licensing Moat Endgame`
  - `#85 Autonomous Cybersecurity Offense vs. Defense & Critical-Infrastructure Shock`
- **Chosen Option**: (Recommended) All 6 Steps (#80-#85 -> 85 Total Atomic Steps): Private Credit/Shadow Banking Contagion, Live GPU Spot-Price Depreciation, China Parallel Silicon & Open-Weight Weapon, Reverse-Acquihires & Insider Cash-Outs, Copyright/Licensing Endgame, and Autonomous Cyber Offense-Defense Asymmetry
- **Reversibility**: `easy`
- **Affected Files**: `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q11: AI security domains should we break out into dedicated
- **Question**: Which AI security domains should we break out into dedicated atomic steps alongside P4.26 (Cyber Offense vs. Defense Asymmetry)?
- **Options Considered**:
  - `(Recommended) Add all 5 security tracks below (full AI Security pillar: 85 -> 90 atomic steps)` **[CHOSEN]**
  - `Agentic & Model Attack Surface (indirect prompt injection in Wave 3/Skydive/MCP, data poisoning, sleeper backdoors blocking enterprise autonomy)`
  - `Weight Security, Distillation Theft & Open-Weight Proliferation (RAND SL1-SL5, API extraction eroding moats, abliteration stripping safety guards)`
  - `CBRN / Bio-Chem Dual-Use Uplift vs. Wet-Lab Reality & Regulatory-Capture Audit (UK AISI/CAISI/ASL-3 evals vs. tacit lab walls)`
  - `Identity Collapse, Deepfake Fraud & Autonomous Military/Escalation Security (biometric/KYC bypass, C2PA, autonomous drones/C2 compression)`
  - `Empirical Alignment, RLVR Reward Hacking & AI Control Audits (test-cheating, sandbagging/scheming evals by METR/Apollo/Redwood — zero sci-fi)`
- **Chosen Option**: (Recommended) Add all 5 security tracks below (full AI Security pillar: 85 -> 90 atomic steps)
- **Reversibility**: `easy`
- **Affected Files**: `packages/schema`, `packages/cli`, `15 populated YAML registries (308 rows incl. 16-node hardware SPOF DAG`, `13 structural blockers & 43 providers)`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q12: add a dedicated defensive security-audit schema table or reuse
- **Question**: Should we add a dedicated defensive security-audit schema table or reuse existing tables?
- **Options Considered**:
  - `(Recommended) Add a lean SecurityThreatAudit schema (data/audits/security-audits.jsonl) with strict anti-exploit guardrails + update blockers/manifest` **[CHOSEN]**
  - `Keep current 37 schemas unchanged and log security evidence across existing evals, policy-social-events, and claim-audits tables`
- **Chosen Option**: (Recommended) Add a lean SecurityThreatAudit schema (data/audits/security-audits.jsonl) with strict anti-exploit guardrails + update blockers/manifest
- **Reversibility**: `moderate`
- **Affected Files**: `data/audits/security-audits.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P1.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | of the 33-entity schema dictionary from SPEC.md should we | (Recommended) All 33 Entities Across Rings 1–4 Upfront (Modular Files): Implement complete Zo... | `moderate` | No |
| Q2 | should we populate the foundational YAML seed registries in | (Recommended) Complete Real-World Canonical Seed Registries: Populate every static taxonomy a... | `easy` | No |
| Q3 | duckdb is not installed locally yet, how should Phase | (Recommended) Native bun:sqlite (Strict FKs + FTS5) + Pure-TS Parquet Export (hyparquet-write... | `moderate` | No |
| Q4 | should bun run validate be on referential integrity and | (Recommended) Strict Hard-Fail Validation (Schema + Referential Integrity + Policy Guards): F... | `moderate` | No |
| Q5 | workspace quality, metadata, and CI foundations should be included | (Recommended) Full Clean Foundation (Strict TS + bun test + Biome Style Guard + .env.example ... | `easy` | No |
| Q6 | this master step-by-step research roadmap live, and what format | (Recommended) ROADMAP.md at Repo Root (Pure Living Markdown Checklist): A dedicated, structur... | `easy` | No |
| Q7 | should the numbered steps in ROADMAP.md be | (Recommended) Atomic 1-Source / 1-Theory Steps (~65–75 Steps): Every individual major data pr... | `easy` | No |
| Q8 | per-step research loop and output discipline should ROADMAP.md codify | (Recommended) Standard 6-Stage Research Loop + Findings Notes on Synthesis Steps: Every step ... | `easy` | No |
| Q9 | we commit and push Phase 1 and the new | Keep Uncommitted Locally For Now: Write ROADMAP.md without running git commit or git push unt... | `easy` | Yes |
| Q10 | of these 6 forensic investigative steps should we add | (Recommended) All 6 Steps (#80-#85 -> 85 Total Atomic Steps): Private Credit/Shadow Banking C... | `easy` | No |
| Q11 | AI security domains should we break out into dedicated | (Recommended) Add all 5 security tracks below (full AI Security pillar: 85 -> 90 atomic steps) | `easy` | No |
| Q12 | add a dedicated defensive security-audit schema table or reuse | (Recommended) Add a lean SecurityThreatAudit schema (data/audits/security-audits.jsonl) with ... | `moderate` | No |
