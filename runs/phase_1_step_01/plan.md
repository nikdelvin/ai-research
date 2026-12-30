# Implementation Plan — `P1.01` (Bun/TS Workspace, 38 Zod v4 Schemas, 308 Seed Records, Validator, SQLite FTS5, Parquet & CI)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `1` · `phase_1_step_01`
- **Source**: Interactive session `sess-843ffbdf2ee9`, `phase1_implementation_plan.md` & `roadmap_implementation_plan.md`

## Goal Description
Scaffold Bun/TS workspace, core Zod v4 schemas, foundational YAML seeds, validator, SQLite FTS5 compiler, Parquet exporter, and atomic roadmap system.

## Locked Decisions From `grill.md`
- **Q1 (of the 33-entity schema dictionary from SPEC.md should we)**: (Recommended) All 33 Entities Across Rings 1–4 Upfront (Modular Files): Implement complete Zod v4 schemas split cleanly by ring (common.ts, core.ts, corpora.ts, macro.ts, history.ts, audits.ts) so the entire database contract, JSON Schemas, and Croissant metadata are locked from Day 1
- **Q2 (should we populate the foundational YAML seed registries in)**: (Recommended) Complete Real-World Canonical Seed Registries: Populate every static taxonomy and registry with real, validated entries from SPEC.md (25+ orgs, 5 epochs, 40+ providers, 55+ benchmarks, 28 scientific fields, 12 blockers, 5 regimes, 8 historical bubbles, 6 long waves, 7 chokepoints, 35+ Tier-1 training sources, 10 open corpora, plus ~20 anchor model families/milestones) so the DB is immediately research-usable
- **Q3 (duckdb is not installed locally yet, how should Phase)**: (Recommended) Native bun:sqlite (Strict FKs + FTS5) + Pure-TS Parquet Export (hyparquet-writer) + JSON Schema & Croissant: Zero external system binaries required—bun run build:db builds SQLite + FTS5 + JSON views + schemas + croissant.json, and bun run export:parquet writes real .parquet files natively in Bun
- **Q4 (should bun run validate be on referential integrity and)**: (Recommended) Strict Hard-Fail Validation (Schema + Referential Integrity + Policy Guards): Fail bun run validate on any Zod error, duplicate ID, dangling foreign key, non-permissive full-snapshot license violation, missing E1–E5 citation, or missing bidirectional falsification trigger
- **Q5 (workspace quality, metadata, and CI foundations should be included)**: (Recommended) Full Clean Foundation (Strict TS + bun test + Biome Style Guard + .env.example + LICENSE + CITATION.cff + GitHub Actions CI): Lock code style (no semicolons, single quotes, no trailing commas, 120 cols), automated tests (including negative policy-guard tests), FAIR metadata files, and CI right in Phase 1
- **Q6 (this master step-by-step research roadmap live, and what format)**: (Recommended) ROADMAP.md at Repo Root (Pure Living Markdown Checklist): A dedicated, structured ROADMAP.md at repo root (linked from README.md & SPEC.md) with numbered step IDs (P2.01, P3.01...), checkboxes, research loops, dependencies, and status tracking—easy to read, edit, and reference in /plan /grill-me prompts
- **Q7 (should the numbered steps in ROADMAP.md be)**: (Recommended) Atomic 1-Source / 1-Theory Steps (~65–75 Steps): Every individual major data provider (Epoch Models, Epoch ECI, OpenRouter, LiteLLM history, LMArena, SWE-bench, OSWorld, ARC-AGI, METR, OpenAlex, CORE 16,260, Scolary, Software Heritage, Common Crawl, Cloudflare Radar, SEC EDGAR, LBNL, JST, SIPRI...), every major theory/thesis validation (Top-5 Fields, AI-Slopification, Wave-3 Skydive, GPU Depreciation Trap, Historical Bubbles, Automation-Demand Paradox, Sovereign Defense Floor, A...
- **Q8 (per-step research loop and output discipline should ROADMAP.md codify)**: (Recommended) Standard 6-Stage Research Loop + Findings Notes on Synthesis Steps: Every step follows (1) /plan & /grill-me -> (2) Ingest/Build into staging/ -> (3) Inspect Raw Data & Anomalies -> (4) Cross-Verify & Collect Missing Evidence -> (5) Reflect, Refine Theses & Record Findings -> (6) Merge Canonical + bun run ci + Update ROADMAP.md; Data-source steps log anomalies in PRISMA/staging notes while Theory/Evidence steps produce curated Markdown dossiers in content/
- **Q9 (we commit and push Phase 1 and the new)**: Keep Uncommitted Locally For Now: Write ROADMAP.md without running git commit or git push until you review everything locally
- **Q10 (of these 6 forensic investigative steps should we add)**: (Recommended) All 6 Steps (#80-#85 -> 85 Total Atomic Steps): Private Credit/Shadow Banking Contagion, Live GPU Spot-Price Depreciation, China Parallel Silicon & Open-Weight Weapon, Reverse-Acquihires & Insider Cash-Outs, Copyright/Licensing Endgame, and Autonomous Cyber Offense-Defense Asymmetry
- **Q11 (AI security domains should we break out into dedicated)**: (Recommended) Add all 5 security tracks below (full AI Security pillar: 85 -> 90 atomic steps)
- **Q12 (add a dedicated defensive security-audit schema table or reuse)**: (Recommended) Add a lean SecurityThreatAudit schema (data/audits/security-audits.jsonl) with strict anti-exploit guardrails + update blockers/manifest

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan: Phase 1 — Schema, Core Registries, Validator & Database Compiler (Ring 1 Foundation)

## Goal Description

Build the complete, zero-bloat **Phase 1 engineering and data foundation** for `ai-research` on **Bun `1.4.2` + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)**:

1. **Lean Workspace & Quality Guardrails**: Root Bun workspace (`package.json`, `tsconfig.json`, `biome.json` enforcing no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width), FAIR/legal repo root files (`LICENSE`, `CITATION.cff`, `.env.example`), and GitHub Actions CI (`.github/workflows/ci.yml`).
2. **All 33 Canonical Zod v4 Schemas (`packages/schema`)**: Complete, strongly typed single-source-of-truth schemas spanning Rings 1–4 (`common.ts`, `core.ts`, `corpora.ts`, `macro.ts`, `history.ts`, `audits.ts`), plus JSON Schema (`z.toJSONSchema()`) and MLCommons Croissant (`croissant.json`) emitters.
3. **Complete Real-World Canonical Seed Registries (`data/`)**: Populated, cross-referenced, research-usable YAML registries directly codifying `SPEC.md` (~250+ canonical entities across `orgs`, `families`, `models`, `aliases`, `eras`, `providers`, `benchmarks`, `fields`, `blockers`, `regimes`, `historical-bubbles`, `history/long-waves`, `geopolitics/supply-chokepoints`, `corpora/sources`, and `corpora/open-corpora`) plus empty typed JSONL observation/audit file stubs ready for Phase 2–5 adapters.
4. **Strict Hard-Fail Validation, SQLite FTS5 Compiler, Pure-TS Parquet Exporter & CLI (`packages/cli`)**:
   - `bun run validate` — Zod v4 parsing + global ID uniqueness + cross-file foreign-key integrity + mechanical governance guards (permissive-license snapshot allowlist, mandatory E1–E5 citations, bidirectional falsification triggers, anti-contamination raw-prompt rejection).
   - `bun run build:db` — Compiles canonical `data/` into `dist/ai-research.sqlite` (`bun:sqlite` with `PRAGMA foreign_keys = ON`, relational tables, analytical SQL views, and FTS5 `search_index`), static JSON view slices (`dist/views/*.json`), JSON Schemas (`dist/schemas/*.schema.json`), and `dist/croissant.json`.
   - `bun run export:parquet` — Pure-TS Parquet export (`hyparquet-writer`, zero external system binaries!) generating `dist/parquet/*.parquet` readable directly by DuckDB/Polars/Python in Phase 5.
   - `bun run query "<sql>"`, `bun run search "<fts>"`, `bun run stats` — Immediate terminal exploration of the compiled database.

### Locked Phase 1 Decisions (From Discovery Interview)

| Decision | Selection |
| :--- | :--- |
| **Schema Coverage** | All **33 entities across Rings 1–4** upfront in clean modular files (`common.ts`, `core.ts`, `corpora.ts`, `macro.ts`, `history.ts`, `audits.ts`) |
| **Seed Registry Depth** | **Complete Real-World Canonical Registries** (~250+ validated entries from `SPEC.md` so the compiled DB is immediately research-usable) |
| **DB & Parquet Stack** | Native `bun:sqlite` (strict FKs + FTS5) + native `Bun.YAML` + pure-TS **`hyparquet-writer`** + Zod v4 `z.toJSONSchema()` + `croissant.json` (only **2 runtime deps**: `zod`, `hyparquet-writer`) |
| **Validator Strictness** | **Hard-Fail CI** on Zod errors, duplicate IDs, dangling foreign keys, license violations on `full_markdown_snapshot`, missing E1–E5 citations, missing bidirectional falsification criteria, and anti-contamination violations |
| **Tooling & Governance** | Strict `tsc --noEmit`, `bun test` (including negative policy-guard & Parquet round-trip tests), Biome style guard, `LICENSE`, `CITATION.cff`, `.env.example`, and `.github/workflows/ci.yml` |

---

## Phase 1 Module Architecture

```mermaid
flowchart TB
    subgraph Data["Canonical Git Data (data/)"]
        REG["data/registries/*.yaml\n(orgs, families, models, aliases, eras,\nproviders, benchmarks, fields, blockers,\nregimes, historical-bubbles)"]
        CORP["data/corpora/*.yaml\n(sources.yaml, open-corpora.yaml)"]
        HIST["data/history/ & data/geopolitics/\n(long-waves.yaml, supply-chokepoints.yaml)"]
        OBS["Append-only JSONL tables\n(observations/, corpora/, macro/, history/, audits/)"]
    end

    subgraph SchemaPkg["packages/schema (@ai-research/schema)"]
        S1["common.ts (IDs, ISO dates, SPDX, enums)"]
        S2["core.ts (Ring 1A: 12 schemas)"]
        S3["corpora.ts (Ring 1B: 6 schemas)"]
        S4["macro.ts (Ring 2: 6 schemas)"]
        S5["history.ts (Ring 3: 6 schemas)"]
        S6["audits.ts (Ring 4: 5 schemas)"]
        S7["manifest.ts (registry file map + JSON Schema & Croissant emitters)"]
    end

    subgraph CliPkg["packages/cli (@ai-research/cli)"]
        L["loader.ts (Bun.YAML + streaming JSONL reader)"]
        V["validator.ts (Zod + FK graph + Policy/License/Anti-Contam guards)"]
        DB["db-builder.ts (bun:sqlite DDL + FTS5 + SQL views + dist/views/*.json)"]
        PQ["parquet-exporter.ts (hyparquet-writer -> dist/parquet/*.parquet)"]
        CMD["index.ts (validate, build:db, export:parquet, query, search, stats)"]
    end

    REG & CORP & HIST & OBS --> L
    SchemaPkg --> L & V & DB
    L --> V --> DB --> PQ
    CMD --> V & DB & PQ
```

---

## User Review Required

> [!IMPORTANT]
> **Minimal Dependency Footprint**: Phase 1 introduces only **2 runtime dependencies** (`zod@4.6.7`, `hyparquet-writer@0.18.12`) and **4 devDependencies** (`typescript`, `@types/bun`, `@biomejs/biome@2.6.12`, `hyparquet` for Parquet read-back verification in tests). YAML parsing uses native `Bun.YAML.parse` and SQLite uses native `bun:sqlite`.

> [!NOTE]
> **Schema Count Clarification**: `SPEC.md` §4 lists 12 Ring 1A + 6 Ring 1B + 6 Ring 2 + 6 Ring 3 + 5 Ring 4 (`ProgressBlocker`, `RegimeHypothesis`, `ClaimAuditRecord`, `ForecastEntry`, `PrismaScreeningLog`) = **35 distinct Zod entity schemas** (grouped under the 33 conceptual slots in §4.5 where `ClaimAuditRecord`/`ForecastEntry`/`PrismaScreeningLog` were listed together). All 35 schemas will be implemented cleanly as first-class validated entities.

---

## Open Questions

None — all 5 Phase 1 design decisions were resolved during the interview. Ready to execute upon your approval.

---

## Proposed Changes

### 1. Root Workspace, FAIR Metadata & CI Configuration

#### [NEW] [package.json](package.json)
Bun workspace root (`workspaces: ["packages/*"]`) with unified scripts:
```json
{
  "name": "ai-research",
  "private": true,
  "type": "module",
  "workspaces": ["packages/*"],
  "scripts": {
    "validate": "bun packages/cli/src/index.ts validate",
    "build:db": "bun packages/cli/src/index.ts build:db",
    "export:parquet": "bun packages/cli/src/index.ts export:parquet",
    "query": "bun packages/cli/src/index.ts query",
    "search": "bun packages/cli/src/index.ts search",
    "stats": "bun packages/cli/src/index.ts stats",
    "typecheck": "tsc --noEmit",
    "lint": "biome check .",
    "format": "biome check --write .",
    "test": "bun test",
    "ci": "bun run typecheck && bun run lint && bun test && bun run validate && bun run build:db && bun run export:parquet"
  }
}
```

#### [NEW] [tsconfig.json](tsconfig.json)
Strict TypeScript targeting ESNext / Bun bundler resolution (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `verbatimModuleSyntax: true`, path alias `@schema/*` → `packages/schema/src/*`).

#### [NEW] [biome.json](biome.json)
Matches global style rules exactly: 2-space indent, 120 line width, single quotes, `semicolons: "asNeeded"`, `trailingCommas: "none"`, strict recommended lint rules (excluding `dist/`, `.cache/`, `node_modules/`).

#### [NEW] [LICENSE](LICENSE)
Dual license matching `SPEC.md` §14: **MIT** for all code (`packages/`, `apps/`, `analysis/`) and **CC BY 4.0** for original curated datasets and documentation (`data/`, `content/`).

#### [NEW] [CITATION.cff](CITATION.cff)
Machine-readable CFF 1.2.0 citation file ready for Zenodo DOI minting at `v1.0.0`.

#### [NEW] [.env.example](.env.example)
Documents optional Tier-B `.env`-gated keys (`ARTIFICIAL_ANALYSIS_API_KEY`, `CORE_API_KEY`, `CLOUDFLARE_RADAR_TOKEN`, `EXA_API_KEY`, `TAVILY_API_KEY`, `FIRECRAWL_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `SEC_EDGAR_USER_AGENT`) while confirming zero secrets are needed for the core pipeline.

#### [NEW] [.github/workflows/ci.yml](.github/workflows/ci.yml)
Runs `oven-sh/setup-bun`, `bun install --frozen-lockfile`, and `bun run ci` on push to `main` and all pull requests.

---

### 2. Canonical Zod v4 Schema Package (`packages/schema`)

Flat module topology (no nested barrels):

#### [NEW] [packages/schema/package.json](packages/schema/package.json)
Workspace package `@ai-research/schema` depending only on `zod@^4.6.7`.

#### [NEW] [packages/schema/src/common.ts](packages/schema/src/common.ts)
Shared atomic primitives and enums:
- Strict regex-validated ID types: `SlugIdSchema`, `NamespacedIdSchema` (e.g. `org/slug`, `bench/slug`, `field/slug`, `blk/slug`, `src/slug`), `IsoDateSchema` (`YYYY-MM-DD`), `IsoTimestampSchema`, `CountryIso2Schema`, `Sha256Schema`.
- Enum definitions: `OpennessLevelSchema` (`L0_closed_api`..`L4_fully_open_science`), `EvidenceTierSchema` (`E1_DISCLOSED_EXACT`..`E5_STRUCTURAL_ESTIMATE`), `SourceStorageModeSchema`, `LegalAccessTierSchema`, `DataWaveSchema`, `ConfidenceSchema`, `EvalSourceTypeSchema`.
- **`PERMISSIVE_SNAPSHOT_LICENSES`** constant allowlist (`CC-BY-4.0`, `CC-BY-3.0`, `CC-BY-SA-4.0`, `CC0-1.0`, `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ODC-BY-1.0`, `Public-Domain`) enforced mechanically on `full_markdown_snapshot` sources.

#### [NEW] [packages/schema/src/core.ts](packages/schema/src/core.ts)
Ring 1A Zod v4 schemas (12 entities + `Era` & `DataProvider` registries):
- `OrganizationSchema`, `EraSchema`, `DataProviderSchema`, `ModelFamilySchema`, `ModelReleaseSchema`, `EntityAliasSchema`, `EvalBenchmarkSchema`, `EvalObservationSchema` (with `.refine()` anti-contamination check rejecting forbidden keys/oversized prompt text), `PricingPerformancePointSchema`, `TrainingComputeRecordSchema`, `CompositeIndexPointSchema`, `RealWorldImpactStudySchema`, `PrimarySourceSchema` (with `.superRefine()` enforcing `PERMISSIVE_SNAPSHOT_LICENSES` when `storage_mode === 'full_markdown_snapshot'`), `MilestoneEventSchema`.

#### [NEW] [packages/schema/src/corpora.ts](packages/schema/src/corpora.ts)
Ring 1B Zod v4 schemas (6 entities):
- `ScientificFieldSchema`, `TrainingDataSourceSchema` (including `pre_2022_cleanroom_available` & `synthetic_contamination_pct_est`), `SubProviderRecordSchema` (exact typed support for CORE 16,260 `ror_id`/`opendoar_id`/geo + Scolary `category`/`is_free`), `OpenCorpusSchema`, `OpenCorpusMixSchema`, `TrainingUsageEvidenceSchema` (enforcing `E1`–`E5` + `source_id_citation`), `FieldTokenStockObservationSchema` (enforcing `tokens_low <= tokens_mid <= tokens_high`).

#### [NEW] [packages/schema/src/macro.ts](packages/schema/src/macro.ts)
Ring 2 Zod v4 schemas (6 entities):
- `DataCenterFacilitySchema`, `GlobalComputeSupplySchema`, `CorporateFinancialSnapshotSchema`, `PolicySocialEventSchema`, `HistoricalTechBubbleSchema`, `MacroEconomicSeriesSchema`.

#### [NEW] [packages/schema/src/history.ts](packages/schema/src/history.ts)
Ring 3 Zod v4 schemas (7 entities):
- `LongWaveCycleSchema`, `SovereignMacroFiscalSchema`, `DemographicTaxProfileSchema`, `DefenseGeopoliticsRecordSchema`, `SupplyChainChokepointSchema`, `MetascienceTfpSeriesSchema`, `SociologyIndicatorSchema` (covering elite overproduction, Apprenticeship Cliff, synthetic web share, Cloudflare/Imperva bot traffic share, Stack Exchange human Q&A influx).

#### [NEW] [packages/schema/src/audits.ts](packages/schema/src/audits.ts)
Ring 4 Zod v4 schemas (5 entities):
- `ProgressBlockerSchema` (mandatory non-empty `bull_falsification_trigger` AND `bear_confirmation_trigger`), `RegimeHypothesisSchema` (mandatory non-empty `confirming_signals` AND `falsifying_signals`), `ClaimAuditRecordSchema`, `ForecastEntrySchema` (strict probability `[0, 1]`), `PrismaScreeningLogSchema`.

#### [NEW] [packages/schema/src/manifest.ts](packages/schema/src/manifest.ts) & [packages/schema/src/index.ts](packages/schema/src/index.ts)
- Single declarative `DATASET_MANIFEST` mapping every `data/**/*.yaml` and `data/**/*.jsonl` path to its Zod schema, primary key field, format (`yaml` | `jsonl`), SQL table name, and foreign-key relations (`fkChecks[]`).
- `emitJsonSchemas(outDir)` using Zod v4's native `z.toJSONSchema()` and `buildCroissantMetadata(stats)` emitting MLCommons Croissant 1.0 JSON-LD (`dist/croissant.json`).
- Single clean entrypoint `packages/schema/src/index.ts`.

---

### 3. Complete Real-World Canonical Seed Registries (`data/`)

All YAML registries populated directly from `SPEC.md` with accurate metadata, URLs, SPDX licenses, and cross-referenced canonical IDs:

| File | Entity | Initial Populated Records |
| :--- | :--- | :--- |
| `data/registries/eras.yaml` | `Era` | All **5 AI Epochs** (Epoch 0: 2017–2019 Transformer Foundations → Epoch 4: 2024–2026+ RLVR, Test-Time Compute & Computer Use) |
| `data/registries/orgs.yaml` | `Organization` | **28 key organizations** (OpenAI, Anthropic, Google DeepMind, Meta AI, DeepSeek, Alibaba Qwen, xAI, Mistral AI, Moonshot, Zhipu, Cohere, AllenAI, EleutherAI, NVIDIA, Microsoft, Amazon, Oracle, TSMC, ASML, CoreWeave, Apple, Hugging Face, Epoch AI, METR, LMSYS/LMArena, ARC Prize, EvalEval, Stanford CRFM) with SEC CIKs for public hyperscalers/chipmakers |
| `data/registries/providers.yaml` | `DataProvider` | **42 verified providers** across Tiers A1, A2, A3, A4, B, C, D matching `SPEC.md` §11 (including Cloudflare Radar, Stack Exchange DE, CORE 16,260, Scolary, OpenAlex, Epoch AI, SEC EDGAR, LBNL, JST, Maddison, SIPRI, UN WPP, OECD, PWT) |
| `data/registries/fields.yaml` | `ScientificField` | **28 standardized fields** (OpenAlex 26 academic fields + first-class `field/software-engineering` & `field/cybersecurity`) scored on formalization (1–5), RLVR verifiability (1–5), and wet-lab/physical dependency (1–5) |
| `data/registries/blockers.yaml` | `ProgressBlocker` | All **12 Structural Bottlenecks** (`SPEC.md` §10.1) with explicit `bull_falsification_trigger` and `bear_confirmation_trigger` |
| `data/registries/regimes.yaml` | `RegimeHypothesis` | All **5 Competing 2025–2040+ Regimes** (Regimes A–E) with confirming & falsifying signals by year (`2027`, `2030`, `2035`, `2040`) and Sovereign Defense Floor interactions |
| `data/registries/benchmarks.yaml` | `EvalBenchmark` | **55+ benchmarks & composites** across all 9 domains (`SPEC.md` §5) linked to `field_ids` and `blocker_ids` |
| `data/registries/historical-bubbles.yaml` | `HistoricalTechBubble` | All **8 comparative cycles** (1840s UK Railways, 1890s Electrification, 1920s Radio, 1995–2002 Dot-Com/Dark Fiber, 2000 Genomics, 2008 Cleantech, 2015–2025 AVs, 2022–Present AI Supercycle) |
| `data/registries/families.yaml` | `ModelFamily` | **20 anchor model families** (Transformer, BERT, T5, GPT, o-series, Claude, Gemini, PaLM, Llama, DeepSeek, Qwen, Mistral, Grok, Kimi, GLM, OLMo, Pythia, StarCoder, Gemma, Command) |
| `data/registries/models.yaml` | `ModelRelease` | **22 iconic anchor Tier-1 models** tracing the full 2017–2026 lineage (Transformer 2017, BERT, GPT-2, GPT-3, Chinchilla, GPT-4, Llama 2/3.1, Mixtral, Claude 3.5 Sonnet, GPT-4o, Gemini 1.5 Pro, o1, DeepSeek-V3, DeepSeek-R1, OLMo 2, Qwen 2.5/3, Claude 4, o3, GPT-6/Skydive) with valid parent lineage & openness levels |
| `data/registries/aliases.yaml` | `EntityAlias` | Initial cross-provider alias mappings (`epoch-models`, `openrouter`, `models-dev`, `lmarena`, `huggingface-hub`) for anchor models |
| `data/corpora/sources.yaml` | `TrainingDataSource` | **36 Tier-1 macro training sources** spanning all 9 source classes & 3 Data Waves (OpenAlex, CORE, arXiv, PubMed/PMC, bioRxiv/medRxiv/ChemRxiv, S2ORC/peS2o, BASE, Zenodo, Scolary, GitHub, GitLab, Software Heritage, Stack Overflow/Exchange, CVE/NVD/CTFs, Common Crawl, Wikipedia, Reddit, OCLC WorldCat, Internet Archive, Project Gutenberg, Anna's Archive metadata, Books3, USPTO/EPO, CourtListener, SEC EDGAR, Google Search/YouTube/Books, Meta FB/IG, X, Commercial Publisher Deals, RLVR Verifiable Engines, OpenAI Skydive & Claude Computer Use Wave-3 telemetry) |
| `data/corpora/open-corpora.yaml` | `OpenCorpus` | **10 open reference pretraining corpora** (The Pile, RedPajama v1/v2, Dolma, peS2o, FineWeb, FineWeb-Edu, The Stack v2, Common Pile v0.1, DCLM, Nemotron-CC) |
| `data/history/long-waves.yaml` | `LongWaveCycle` | **7 waves** (Printing Press 1450 precursor + 5 Kondratiev/Perez waves 1771–1971 + 6th AI/Biotech/Energy Wave 2020s+) |
| `data/geopolitics/supply-chokepoints.yaml` | `SupplyChainChokepoint` | **7 physical/geopolitical chokepoints** (TSMC advanced node, ASML EUV, HBM memory, Grid transformers, Copper supply, Gallium/Germanium, Arid freshwater hubs) |

Plus typed **empty JSONL table files** (or `.gitkeep`/0-byte `.jsonl` files registered in `DATASET_MANIFEST`) under `data/observations/`, `data/corpora/`, `data/macro/`, `data/history/`, `data/geopolitics/`, and `data/audits/` so `validate`, `build:db`, and `export:parquet` handle both populated and empty JSONL streams seamlessly!

---

### 4. Validator, Database Compiler, Parquet Exporter & CLI (`packages/cli`)

#### [NEW] [packages/cli/package.json](packages/cli/package.json)
Workspace package `@ai-research/cli` depending on `@ai-research/schema` (`workspace:*`) and `hyparquet-writer@^0.18.12`.

#### [NEW] [packages/cli/src/loader.ts](packages/cli/src/loader.ts)
- Loads `.yaml` files via native `Bun.YAML.parse` and `.jsonl` files line-by-line (skipping blank lines, reporting exact 1-indexed file+line numbers on syntax/Zod errors).
- Returns typed `LoadedDataset` map covering all 35 entity tables.

#### [NEW] [packages/cli/src/validator.ts](packages/cli/src/validator.ts)
Hard-fail validation engine executing 4 sequential passes and printing clear, grouped diagnostics:
1. **Pass 1 — Schema Validation**: Parses every record against its Zod v4 schema (including built-in schema refinements: permissive license check on `full_markdown_snapshot`, anti-contamination check on `EvalObservation`, monotonic `tokens_low <= tokens_mid <= tokens_high`, mandatory bidirectional falsification fields on `ProgressBlocker` & `RegimeHypothesis`).
2. **Pass 2 — Uniqueness Checks**: Verifies zero duplicate primary keys within each table and zero colliding `(provider_id, external_id)` pairs in `aliases.yaml`.
3. **Pass 3 — Cross-File Referential Integrity**: Checks every foreign key declared in `DATASET_MANIFEST` (`org_id`, `family_id`, `parent_model_id`, `field_ids[]`, `blocker_ids[]`, `benchmark_id`, `provider_id`, `source_id`, `source_id_citation`, etc.) against loaded primary key sets.
4. **Pass 4 — Governance & Scientific Policy Audit**:
   - Ensures no `TrainingDataSource` with `legal_access_tier: shadow_gray_market` contains any direct torrent/download URLs (metadata-stats URLs only).
   - Ensures every `TrainingUsageEvidence` links to a valid `PrimarySource` citation (when populated).
   - Ensures `ModelRelease` lineage (`parent_model_id`) has no cycles (`DAG` check).

#### [NEW] [packages/cli/src/db-builder.ts](packages/cli/src/db-builder.ts)
- Builds `dist/ai-research.sqlite` atomically (writes to `.tmp.sqlite` then `renameSync` so crashes never corrupt the DB!).
- Creates normalized relational SQLite tables with `PRAGMA foreign_keys = ON`, indexed foreign keys, JSON columns for array/nested fields, and **5 pre-built analytical SQL views**:
  - `v_model_lineage`: Models joined with orgs, families, parent model name, and openness tier.
  - `v_field_capability_matrix`: Scientific fields joined with linked benchmark count, blocker count, and formalization/RLVR/wet-lab scores.
  - `v_benchmark_catalog`: Benchmarks joined with domain, saturation status, and linked field/blocker IDs.
  - `v_corpus_universe`: Tier-1 training data sources grouped by Data Wave, source class, and legal/access tier.
  - `v_provider_catalog`: Providers grouped by Tier (A1–A4, B, C, D) and auth requirement.
- Populates an **FTS5 virtual table** (`search_index(entity_type, entity_id, title, body, tags)`) enabling sub-millisecond full-text search across every entity!
- Emits:
  - `dist/views/*.json` (pre-aggregated slices ready for Astro/React in Phase 6)
  - `dist/schemas/*.schema.json` (generated via Zod v4 `z.toJSONSchema()`)
  - `dist/croissant.json` (MLCommons Croissant 1.0 metadata with SHA-256 checksums of all canonical files)

#### [NEW] [packages/cli/src/parquet-exporter.ts](packages/cli/src/parquet-exporter.ts)
- Uses pure-TS `hyparquet-writer` (`parquetWriteBuffer`) to write real `.parquet` files into `dist/parquet/<table>.parquet` for every populated table (serializing arrays/objects cleanly as JSON strings and preserving typed numbers, booleans, and UTF-8 strings).
- Prints table row counts and byte sizes; zero external DuckDB/Python dependency required!

#### [NEW] [packages/cli/src/index.ts](packages/cli/src/index.ts)
Clean zero-dependency CLI command router supporting:
- `validate`
- `build:db`
- `export:parquet`
- `query "<sql>" [--json]`
- `search "<fts-query>" [--limit 20]`
- `stats` (prints rich entity counts across Rings 1–4 + database & Parquet artifact health)

---

### 5. Automated Test Suite (`packages/*/test/`)

#### [NEW] [packages/schema/test/schema.test.ts](packages/schema/test/schema.test.ts)
Unit + negative policy tests verifying:
- Valid payloads parse cleanly across all 35 entity schemas.
- `PrimarySourceSchema` **rejects** `storage_mode: 'full_markdown_snapshot'` with `license_spdx: 'All-Rights-Reserved'`, and **accepts** `CC-BY-4.0` / `MIT` / `Apache-2.0`.
- `EvalObservationSchema` **rejects** forbidden raw-prompt/answer keys (anti-contamination guard).
- `FieldTokenStockObservationSchema` **rejects** non-monotonic `tokens_low > tokens_mid` or `tokens_mid > tokens_high`.
- `ProgressBlockerSchema` and `RegimeHypothesisSchema` **reject** missing bidirectional falsification triggers.
- `SubProviderRecordSchema` parses real verified CORE (`ror_id`, `opendoar_id`, geo) and Scolary (`category`, `is_free`) shapes cleanly.
- JSON Schema emission (`z.toJSONSchema`) succeeds for all schemas.

#### [NEW] [packages/cli/test/pipeline.test.ts](packages/cli/test/pipeline.test.ts)
End-to-end deterministic tests verifying:
- Real repo `data/` passes `validateDataset()` with **0 errors**.
- Negative validator tests (using isolated in-memory/temp fixtures) prove `validateDataset()` **hard-fails** on: duplicate IDs, dangling `org_id` / `field_id` foreign keys, cyclic `parent_model_id` lineage, and shadow-library direct download URLs.
- `buildDatabase()` creates a valid SQLite DB with `PRAGMA integrity_check = ok`, `PRAGMA foreign_key_check = []`, working FTS5 `search_index` queries (e.g., searching `"Skydive"`, `"CORE"`, `"Depreciation"`), and valid `dist/croissant.json`.
- `exportParquet()` writes valid `.parquet` buffers that round-trip cleanly via `hyparquet` (`parquetReadObjects`) with exact row-count parity!

---

## Verification Plan

### Automated Verification Commands

Run the full verification pipeline in a single chained check:

```bash
bun install
bun run typecheck
bun run lint
bun test
bun run validate
bun run build:db
bun run export:parquet
bun run stats
bun run search "Skydive"
bun run query "SELECT id, name, formalization_score_1_5, rlvr_verifiability_score_1_5 FROM scientific_fields ORDER BY rlvr_verifiability_score_1_5 DESC, formalization_score_1_5 DESC LIMIT 10"
```

### Success Criteria
- `bun run typecheck` exits `0` (`strict: true`, `noUncheckedIndexedAccess: true`, zero `any`).
- `bun run lint` (`biome check .`) exits `0`.
- `bun test` passes 100% of schema, negative policy-guard, validator, SQLite FTS5, and Parquet round-trip tests.
- `bun run validate` passes on all ~250+ canonical seed records with `0` errors.
- `bun run build:db` & `bun run export:parquet` cleanly generate `dist/ai-research.sqlite`, `dist/views/*.json`, `dist/schemas/*.schema.json`, `dist/croissant.json`, and `dist/parquet/*.parquet`.
- `git status` confirms `dist/` and `node_modules/` remain completely ignored by `.gitignore`.

### Manual Verification
- User inspects `bun run stats` and sample `bun run query` / `bun run search` output and reviews the canonical YAML registries before kicking off Phase 2 (deterministic open-first sync adapters).


---

### Companion Artifact: Atomic Roadmap & Clean-Session System (`roadmap_implementation_plan.md`)

### Implementation Plan: Self-Contained Atomic Execution System (`ROADMAP.md`, `AGENTS.md`, `STEP_PROMPT_TEMPLATE.md`)

## Goal Description

Make `.` **100% self-contained for fresh, clean-context-window agent sessions** so you can leave this conversation, open a brand-new session for any individual step (e.g., `P2.01`, `P3.02`, `P4.05`, `P4.13`), paste a single self-contained prompt, and immediately get maximum scientific rigor, zero rediscovery of technical quirks, and spotless adherence to every schema, governance, and code-style invariant.

This pass delivers three interconnected root operational documents plus a full self-containment audit across existing repo docs:

1. **[ROADMAP.md](ROADMAP.md)**: Master 70-step atomic execution ledger (`P0.01` → `P6.11`) breaking Phases 2–6 into single-data-source, single-evidence, single-theory, single-model, and single-lens work units with a standardized **6-Stage Scientific Loop** and dependency graph.
2. **[AGENTS.md](AGENTS.md)**: Concise, high-signal project constitution & clean-session boot manual (~140–170 lines) that equips any fresh agent with the Concentric 5-Paper vision, mandatory boot sequence, hard scientific/legal/anti-contamination guardrails, exact Bun/TS/Zod/Biome conventions, CLI commands, and every **verified upstream technical quirk** discovered in Phases 0–1 (CORE 16,260 `__NEXT_DATA__`, Scolary Astro tuple JSON, OpenRouter `"-1"` sentinel, SEC EDGAR `User-Agent`, Artificial Analysis major-version pinning, local runtime inventory).
3. **[STEP_PROMPT_TEMPLATE.md](STEP_PROMPT_TEMPLATE.md)**: Copy-paste-ready, 100% self-contained prompt templates for launching clean sessions across five step types (Universal Default, `[DATA]` Ingestion, `[THEORY]`/`[EVIDENCE]`/`[AUDIT]` Synthesis, `[STATS]`/`[PAPER]` Reproducible Modeling, and Revalidation/Re-Audit).
4. **Repository Self-Containment Audit**: Synchronize status, cross-links, and navigation hubs across `README.md` and `SPEC.md` so no file is orphaned or stale.

### Locked Decisions (From Discovery Interview)

| Dimension | Decision |
| :--- | :--- |
| **Roadmap Format** | Pure living Markdown checklist (`ROADMAP.md`) at repo root, cross-linked from `README.md`, `SPEC.md`, and `AGENTS.md` |
| **Granularity** | **70 Atomic Work Units (`P0.01`–`P6.11`)**: 1 step = 1 data source, 1 evidence ledger, 1 theory/hypothesis validation, 1 statistical model, 1 manuscript, or 1 observatory lens |
| **Per-Step Loop** | **6-Stage Scientific Loop**: (1) `/plan` & `/grill-me` → (2) Ingest/Build into `staging/` → (3) Inspect Raw Data & Anomalies → (4) Cross-Verify & Collect Counter-Evidence → (5) Reflect, Refine Theses & Write Dossiers (`content/`) → (6) Merge Canonical + `bun run ci` + Update `ROADMAP.md` |
| **Clean-Session Self-Containment** | Dedicated `AGENTS.md` + `STEP_PROMPT_TEMPLATE.md` ensuring zero context loss across fresh sessions |
| **Git Handling** | **Keep Uncommitted Locally** for your review before committing Phase 1 + operational docs together or separately |

---

## Clean-Session Boot Flow (How Every Future Step Works)

```mermaid
flowchart LR
    U["User opens fresh session\n& pastes prompt from\nSTEP_PROMPT_TEMPLATE.md\n(with Step ID e.g. P2.02)"]
    A["Fresh Agent reads\nAGENTS.md (Constitution)\n+ Step row in ROADMAP.md"]
    B["Agent reads ONLY relevant\nSPEC.md section + target\npackages/schema file"]
    C["Stage 1: /plan & /grill-me\nAlign on edge cases & falsification"]
    D["Stages 2-4: Ingest -> staging/\nInspect real rows & anomalies\nCross-verify counter-evidence"]
    E["Stages 5-6: Write findings/dossier\nMerge data/ -> bun run ci\nMark [x] in ROADMAP.md"]

    U --> A --> B --> C --> D --> E
```

---

## User Review Required

> [!IMPORTANT]
> **Context-Budget Discipline for `AGENTS.md`**: `AGENTS.md` is intentionally kept concise (~140–170 lines) and structured as a **routing constitution** — it encodes every non-negotiable invariant, command, style rule, and verified upstream quirk inline while routing deep details to specific line/section pointers in `SPEC.md`, `ROADMAP.md`, and `packages/schema/`. That prevents burning a fresh session's context window before work even starts.

> [!NOTE]
> **No Commits Performed**: All Phase 1 and Phase 1.5 (`ROADMAP.md`, `AGENTS.md`, `STEP_PROMPT_TEMPLATE.md`, `README.md`, `SPEC.md`) files remain uncommitted locally per your selection until you review them.

---

## Open Questions

None — ready to write all files and run the full self-containment verification check upon your approval.

---

## Proposed Changes

### 1. Clean-Session Constitution & Prompt Templates

#### [NEW] [AGENTS.md](AGENTS.md)
Concise project constitution designed for instant ingestion by any coding/research agent in a clean context window:
- **Project Identity & Core Architecture**: Concentric 5-Paper Monograph Program (Rings 1–4) + 7-Lens Living Observatory + Private-During-Development → Squash-to-1-Commit Public Release Gate.
- **Mandatory Clean-Session Boot Sequence**: Exact 4-file ordered read protocol (`AGENTS.md` → target step in `ROADMAP.md` → relevant `SPEC.md` section → relevant `packages/schema/src/*.ts` file) + read-only health check (`bun run stats`).
- **6-Stage Scientific Execution Loop**: Explicit rules requiring live data inspection, anomaly reporting, active counter-evidence search, and thesis refinement before marking any step `[x]`.
- **Non-Negotiable Scientific, Epistemic & Legal Guardrails**:
  - Strict `E1`–`E5` evidence ledger on training-data claims.
  - Mandatory bidirectional falsification triggers on blockers/regimes; zero ad hominem in `ClaimAuditRecord`.
  - Permissive SPDX allowlist for `full_markdown_snapshot`; structured digests + SHA-256 + Wayback URLs for proprietary blogs; raw files strictly in `.cache/raw/`.
  - Metadata-only rule for shadow libraries / copyrighted corpora (zero payload/torrent URLs).
  - Eval anti-contamination (`.strict()` schema; aggregate scores & metadata only, never raw test items).
  - Strictly academic economic research (non-investment-advice).
  - Never run `git commit` or `git push` unless explicitly instructed by the user.
- **Tech Stack, Code Style & Exact Commands**: Bun `1.4.2`, native `Bun.YAML` & `bun:sqlite`, only `zod@4` & `hyparquet-writer` runtime deps; strict TS (`strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, zero `any`); Biome formatting (no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width); exact CLI scripts (`bun run ci`, `validate`, `build:db`, `export:parquet`, `query`, `search`, `stats`, `test`, `lint`, `typecheck`).
- **Verified Upstream Technical Quirks Registry**: Documents all live discoveries so future agents never waste turns rediscovering them (CORE 16,260 `__NEXT_DATA__` path + API v3 `/stats`; Scolary Astro `<astro-island props>` tuple decoder; OpenRouter `"-1"` dynamic sentinel; Artificial Analysis `intelligence_index_version` major-version pinning; SEC EDGAR `User-Agent` & `<=10 req/s`; `duckdb`/`uv` not installed yet until `P5.06`).
- **Definition of Done Checklist for Every Step**: Must pass `bun run ci`, inspect & report empirical outputs/anomalies to the user, update `ROADMAP.md` checkbox + completion note, and update `ATTRIBUTION.md` if any new upstream source was added.

#### [NEW] [STEP_PROMPT_TEMPLATE.md](STEP_PROMPT_TEMPLATE.md)
Ready-to-copy self-contained prompt templates designed for pasting into a brand-new chat session:
- **Quick-Start Usage Guide**: How to pick the next step ID from `ROADMAP.md` and paste the matching template.
- **Template 1 — Universal Step Prompt** (works for any Step ID `P2.01`..`P6.11` with `/plan /grill-me`).
- **Template 2 — `[DATA]` Ingestion Step Prompt** (adds raw payload inspection, outlier/missing-value report, alias resolution, `PrismaScreeningLog`, and cross-source verification table).
- **Template 3 — `[THEORY]` / `[EVIDENCE]` / `[AUDIT]` Analysis Step Prompt** (adds SQLite analytical queries, adversarial counter-evidence search, `E1`–`E5` citation audit, Markdown dossier creation in `content/`, and `SPEC.md` thesis refinement check).
- **Template 4 — `[STATS]` / `[PAPER]` Reproducible Science Step Prompt** (Phase 5 Python `uv`/PyMC/Quarto seeded reproduction, 95% credible intervals, sensitivity bounds `low`/`mid`/`high`, PRISMA flow, vector PDF/SVG outputs).
- **Template 5 — Revalidation & Stress-Test Prompt** (re-opening an already completed `[x]` step to challenge conclusions with new data or deeper counter-evidence).

---

### 2. Atomic 70-Step Execution Ledger

#### [NEW] [ROADMAP.md](ROADMAP.md)
Complete 70-step operational ledger (`P0.01`, `P1.01`, `P2.01`–`P2.15`, `P3.01`–`P3.13`, `P4.01`–`P4.14`, `P5.01`–`P5.15`, `P6.01`–`P6.11`) with:
- Live phase progress dashboard (`2 / 70` complete).
- Standardized 6-Stage Scientific Loop & Tag Legend (`[INFRA]`, `[DATA]`, `[EVIDENCE]`, `[THEORY]`, `[DOSSIER]`, `[AUDIT]`, `[FORECAST]`, `[STATS]`, `[PAPER]`, `[UI]`, `[CLI]`, `[RELEASE]`).
- Every atomic step specifying exact **ID**, **Status checkbox**, **Tag**, **Title**, **Depends On**, **Target Files**, and **Empirical Research Question & Verification Gate**.

---

### 3. Self-Containment Cross-Link & Status Sync

#### [MODIFY] [README.md](README.md)
- Update Current Status from `Phase 0` to `Phase 1 Complete (297 canonical seed records, 35 Zod schemas, SQLite FTS5 + Parquet + CI green) — Ready for Phase 2 (P2.01)`.
- Add a clean **Project Navigation Map** linking `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `STEP_PROMPT_TEMPLATE.md`, and `ATTRIBUTION.md`, plus Quickstart CLI commands (`bun install && bun run ci`, `bun run stats`, `bun run search`, `bun run query`).

#### [MODIFY] [SPEC.md](SPEC.md)
- Update header status from `Pre-Implementation Blueprint` to `Phase 1 Foundation Complete — Executing Atomic Roadmap`.
- Update Phase 1 row in Section 16 to reflect completion and add direct links to `[ROADMAP.md](./ROADMAP.md)`, `[AGENTS.md](./AGENTS.md)`, and `[STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)`.

---

## Verification Plan

### Automated Verification
- Run an automated self-containment verification script validating:
  1. All **70 step IDs** (`P0.01`..`P6.11`) in `ROADMAP.md` are unique, sequentially numbered, and every `Depends On` ID points to an existing step ID (zero dangling step dependencies, zero cycles!).
  2. Every relative link (`./...`) and internal heading anchor (`#...`) across **all 6 root Markdown files** (`README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `STEP_PROMPT_TEMPLATE.md`, `ATTRIBUTION.md`) resolves cleanly with `0` broken links.
  3. Every file path mentioned in `AGENTS.md` and `STEP_PROMPT_TEMPLATE.md` matches actual repo paths (`package.json` scripts, `packages/*`, `data/*`).
- Re-run `bun run ci` (`typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`) to confirm zero regressions.
- Verify `git status -s` confirms everything remains cleanly uncommitted locally (`dist/` and `node_modules/` ignored).

### Manual Verification
- User inspects `AGENTS.md`, `STEP_PROMPT_TEMPLATE.md`, and `ROADMAP.md` and tests pasting Template 1 or Template 2 for `P2.01` into a brand-new clean session once ready!

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
