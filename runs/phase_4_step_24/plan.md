# Implementation Plan — `P4.24` (Compile Ecological Ground-Truth Registry (`real-world-rcts.jsonl`))

## Goal Description
Consolidate peer-reviewed **developer, clinical, legal, and enterprise productivity RCTs** plus **verified novel frontier scientific discoveries** — rigorously separating *literature reproduction* (`PaperBench`, `tier0`) and *in-silico screening* (`GNoME`, `AlphaFold 3`, `tier1`) from *formal algorithmic discovery* (`AlphaTensor`, `FunSearch`, `AlphaEvolve`, `tier2`), *wet-lab/clinical validated artifacts* (`AlphaFold 2`, antibiotics, `AlphaProteo`, `Rentosertib`, `tier3`), and *autonomous paradigm theory* (`tier4`, verified `0` rows) — into `data/observations/real-world-rcts.jsonl`, paired with live-verified primary sources, Validator **Pass `4ac`**, SQLite view **`#45 v_ecological_ground_truth`**, deterministic zero-dep engine **`bun run analyze:rcts [--json]`**, an 8-section audit monograph, blocker enrichments, and Paper VIII **Finding #59**.

Keep the **`55`-table manifest**, the **`4` existing `METR` rows** in `data/observations/real-world-rcts.jsonl` (byte-for-byte untouched for `append_only` immutability and `0`-diff `metr-horizon` replay), **`claim_audits` (`1` row, `P4.25`)**, **`security_audits` (`0` rows, `P4.26`–`P4.31`)**, **`forecasts` (`0` rows, `P4.32`)**, **`blockers` count (`13`)**, **`regimes` count (`5`)**, and **physical robotics labor econometrics (`P5.06`: Acemoglu–Restrepo *JPE* 2020, Dauth *JEEA* 2021, Amazon robotics)** strictly untouched.

**`ROADMAP.md` Completion Gate**: Add `8` additive fields to `RealWorldImpactStudySchema` (`RealWorldImpactStudyInput` exported; `metr.ts:776` type-aligned only), append `30–34` verbatim-verified rows (`4 → 34–38` total) across all `5` required ecological pillars (`developer_software`, `clinical_medicine`, `legal_governance`, `enterprise_knowledge_work`, `scientific_discovery`), reuse existing canonical `source_id`s + live-cache `~20–26` new `metadata_only` `PrimarySource` entries (`prisma_logs: 74 → 75`), ship Pass `4ac` (`6` invariants + negative tests), SQLite view `#45 v_ecological_ground_truth` (`viewsWritten.length: 45 → 46`), and `packages/cli/src/ecological-validity.ts` (`bun run analyze:rcts [--json]` + tests), author 8-section **`content/audits/ecological-validity-rcts.md`**, enrich `blk/ood-algorithmic-novelty` (`5/5`), `blk/physical-wetlab-latency` (`4/5`), and `blk/liability-insurability-trust` (`4/5`), append Paper VIII **Finding #59** (`58 → 59`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.24` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.24-Q1` (Additive Schema & `metr-horizon` Compatibility)**: Keep `DATASET_MANIFEST.length === 55`, keep `real_world_rcts` `append_only` (`staging.ts:56`), and leave the `4` existing METR rows byte-for-byte untouched. Extend `RealWorldImpactStudySchema` (`packages/schema/src/core.ts`) additively with `8` nullable/defaulted fields (`study_design`, `domain_pillar` incl. forward-compatible `'cybersecurity'` & `'physical_robotics'`, `novelty_tier`, `control_baseline`, `outcome_metric`, `tool_or_model_evaluated`, `physical_or_clinical_verified`, `evidence_tier`), export `RealWorldImpactStudyInput`, update `metr.ts:776` to `RealWorldImpactStudyInput[]` (zero change to emitted fields -> `0`-diff offline replay), and expand `real_world_rcts.searchFields.body` in `manifest.ts`.
- **`P4.24-Q2` (Five-Pillar Registry Scope & Step Boundaries)**: Append `30–34` non-overlapping `append_only` rows (`4 → 34–38` total) covering all `5` ecological pillars (`developer_software`: `4` METR + `5–6` new = `9–10`; `clinical_medicine`: `6–7` new; `legal_governance`: `4–5` new; `enterprise_knowledge_work`: `6–7` new; `scientific_discovery`: `9–10` new across `tier0–tier3`, verifying `0` `tier4_paradigm_new_theory` autonomous rows). Every `n`, effect, CI, date, and DOI/arXiv/PMID must be verbatim-verified from live-cached primary sources in Tick 2 (honest `null` for unreported CIs/effects). Leave `claim_audits` (`1`, `P4.25`), `security_audits` (`0`, `P4.26`–`P4.31`), `forecasts` (`0`, `P4.32`), and physical robotics econometrics (`P5.06`) untouched.
- **`P4.24-Q3` (Sign Convention, Controlled-Effect Exclusivity & 5-Tier Novelty Ladder)**: Uniform sign (`+` = beneficial/speedup/accuracy gain, `-` = degradation/slowdown); `measured_effect_pct` strictly reserved for controlled treatment-vs-control comparisons (`control_baseline !== 'observational_no_control'`, else `null` with `ci_low: null, ci_high: null`); stratified-only medians/ranges (ZERO pooled grand mean across heterogeneous outcomes); required non-null `novelty_tier !== 'not_applicable'` and `physical_or_clinical_verified !== 'not_applicable'` on every `verified_scientific_discovery` row (independently disputed claims tagged `'disputed_or_partial'`); strict `E1–E5` tiering and honest `null` CIs.
- **`P4.24-Q4` (Validator Pass `4ac`, SQLite View `#45` & `analyze:rcts` CLI)**: Ship Pass `4ac` (`6` mechanical invariants + negative tests in `pipeline.test.ts`), SQLite view `#45 v_ecological_ground_truth` (`viewsWritten.length: 45 → 46`, SQL `COALESCE` projecting normalized attributes for the `4` untouched legacy METR rows, `perception_reality_gap_pp`, `ci_crosses_zero`, joining `fields` & `sources`), and zero-dep `packages/cli/src/ecological-validity.ts` (`bun run analyze:rcts [--json]` + `ecological-validity.test.ts`).
- **`P4.24-Q5` (Zero-Duplicate Sources, 8-Section Dossier, Blockers & Finding #59)**: Reuse all existing canonical `sources.jsonl` IDs (`METR`, `Brynjolfsson QJE 2025`, `AlphaFold 2/3`, `AlphaTensor`, `FunSearch`, `GNoME`, `AlphaProteo`, `Pew`); live-fetch/cache `~20–26` new `metadata_only` `PrimarySource` entries under `.cache/raw/ecological-rcts/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywall hosts, ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) + `1` `PrismaScreeningLog` (`74 → 75`). Author 8-section `content/audits/ecological-validity-rcts.md`, enrich `blk/ood-algorithmic-novelty` (`5/5`), `blk/physical-wetlab-latency` (`4/5`), and `blk/liability-insurability-trust` (`4/5`), append Paper VIII **Finding #59** (`58 → 59`), update `ATTRIBUTION.md`, `AGENTS.md` §5/§6, and mark `P4.24` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **EEE Anti-Contamination**: Aggregate study effects, sample sizes, CIs, and metadata ONLY — zero raw benchmark prompts or evaluation items.
  - **Zero Synthetic SHAs & Non-Bypass Rule**: Prefer open APIs/archives — OpenAlex API CC0 (`https://api.openalex.org/works/...`), arXiv abstracts/HTML (`https://arxiv.org/abs/...`), NCBI PubMed E-utilities (`<=3 req/s`), PMC OA, NBER public abstract pages, and U.S. Census `.gov` endpoints. Record real SHA-256 of bytes cached under `.cache/raw/ecological-rcts/<YYYY-MM-DD>/`, or honest `content_sha256: null` on WAF-403 / paywalled journal hosts (*Science*, *Nature*, *JAMA*, *NEJM*, *Lancet*, *SSRN*, *Cell* if gated). NEVER bypass Cloudflare, CAPTCHAs, proof-of-work checks, or paywalls.
  - **`E1–E5` Rigor & Zero Ad Hominem**: Tag peer-reviewed/audited primary regressions `E1_DISCLOSED_EXACT` (transparently flagging non-peer-reviewed preprints/working papers in `caveats`); never fabricate CIs or extrapolate unreported metrics.
  - **Append-Only Immutability**: `packages/pipeline/src/staging.ts:56` locks `real_world_rcts: 'append_only'`. Lines 1–4 of `data/observations/real-world-rcts.jsonl` (`study-metr-*`) MUST remain byte-for-byte unchanged.
- **Verified Existing Canonical `sources.jsonl` IDs (MUST Reuse — Zero Duplication)**:
  - `src-metr-oss-dev-rct-early-2025` (`arXiv:2507.09089`)
  - `src-metr-oss-dev-rct-update-2026-02` (METR Feb 2026 follow-up)
  - `src-metr-fixed-research-task-pilot-2026-11` (METR Nov 2026 pilot)
  - `src-brynjolfsson-li-raymond-2023-genai-work` (*QJE* `140(2):889–942` / NBER `31161`, OpenAlex `W4407142724`)
  - `src-paper-google-deepmind-alphafold` (`AlphaFold`, 2020-01-15) & `src-gh-card-gh-google-deepmind-alphafold` (AlphaFold 2 repo card)
  - `src-paper-google-deepmind-alphafold-3` (`AlphaFold 3`, 2024-05-08)
  - `src-paper-google-deepmind-alphatensor` (`AlphaTensor`, 2022-10-05)
  - `src-gh-card-gh-google-deepmind-funsearch` (`FunSearch` repo card, 2023-12-14)
  - `src-paper-google-deepmind-gnome-for-crystal-discovery` (`GNoME`, 2023-11-29)
  - `src-lab-blog-google-deepmind-alphaproteo` (`AlphaProteo`, 2024-09-05)
  - `src-pew-research-ai-overviews-ctr-2025` (Pew AI Overviews CTR audit, 2025-07-22)
- **Verified Upstream & Codebase Quirks**:
  - `packages/pipeline/src/adapters/metr.ts:6` & `:776`: Change type annotation from `RealWorldImpactStudy[]` to `RealWorldImpactStudyInput[]` without altering a single emitted field so `bun run sync metr-horizon --offline --dry-run` reports exact `0` diffs.
  - `packages/cli/test/pipeline.test.ts:131`: Currently locks `expect(dbResult.viewsWritten.length).toBe(45)` → bump to **`46`**.
  - `data/registries/fields.yaml`: Verify exact `field_id` values (`field/software-engineering`, `field/computer-science`, `field/cybersecurity`, `field/medicine`, `field/pharmacology-toxicology`, `field/biochemistry-molecular-biology`, `field/materials-science`, `field/mathematics`, `field/law-governance`, `field/business-management`, `field/economics-finance`, `field/computer-use-workflows`, `field/general-multidisciplinary`).
  - **Code Style & YAML Preservation**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix. Preserve all YAML comments in `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Additive Schema, Manifest & `metr` Type Alignment (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/core.ts`
- Extend `RealWorldImpactStudySchema` additively with `8` nullable/defaulted fields:
  - `study_design`: `z.enum(['rct_lab_controlled', 'rct_field_experiment', 'prospective_clinical_trial', 'quasi_experimental_di_d', 'observational_enterprise_audit', 'scientific_discovery_benchmark', 'scientific_discovery_experimental']).nullable().default(null)`
  - `domain_pillar`: `z.enum(['developer_software', 'clinical_medicine', 'legal_governance', 'enterprise_knowledge_work', 'scientific_discovery', 'cybersecurity', 'physical_robotics']).nullable().default(null)`
  - `novelty_tier`: `z.enum(['not_applicable', 'tier0_literature_reproduction', 'tier1_in_silico_screening', 'tier2_formal_algorithmic_improvement', 'tier3_wetlab_or_clinical_validated_artifact', 'tier4_paradigm_new_theory']).nullable().default(null)`
  - `control_baseline`: `z.enum(['human_unassisted', 'human_standard_tools', 'prior_sota_algorithm', 'prior_model_generation', 'observational_no_control']).nullable().default(null)`
  - `outcome_metric`: `z.string().min(1).nullable().default(null)`
  - `tool_or_model_evaluated`: `z.string().min(1).nullable().default(null)`
  - `physical_or_clinical_verified`: `z.enum(['verified_independent', 'verified_author_lab', 'in_silico_only', 'disputed_or_partial', 'not_applicable']).nullable().default(null)`
  - `evidence_tier`: `EvidenceTierSchema.nullable().default(null)`
- Export `export type RealWorldImpactStudyInput = z.input<typeof RealWorldImpactStudySchema>` alongside `RealWorldImpactStudy` (mirroring `PricingPerformancePointInput` on line `393`).

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- Expand `real_world_rcts.searchFields.body` with `'domain_pillar'`, `'study_design'`, `'novelty_tier'`, `'outcome_metric'`, and `'tool_or_model_evaluated'`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add tests confirming: (1) legacy 12-field METR rows parse cleanly with all `8` new fields defaulting to `null`; (2) full 20-field rows across `rct_productivity`, `clinical_trial`, `legal_study`, `enterprise_deployment`, and `verified_scientific_discovery` validate cleanly; (3) invalid `domain_pillar`, `novelty_tier`, or `physical_or_clinical_verified` enum values reject.

#### [MODIFY] `packages/pipeline/src/adapters/metr.ts`
- Update import (line `6`) and type annotation (line `776`) from `RealWorldImpactStudy` → `RealWorldImpactStudyInput` (`const realWorldRcts: RealWorldImpactStudyInput[] = [...]`).
- Zero change to any emitted property or runtime value — verify `metr.test.ts` passes and `bun run sync metr-horizon --offline --dry-run` reports `0` diffs.

---

### Component 2 — Validator Pass `4ac`, SQLite View `#45 v_ecological_ground_truth` & CLI Engine `analyze:rcts` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ac`** immediately after Pass `4ab` enforcing `6` mechanical invariants on `parsed.real_world_rcts`:
  1. **CI Ordering & Containment**: if `ci_low !== null && ci_high !== null`, require `ci_low <= ci_high`; if `measured_effect_pct !== null` too, require `ci_low - 0.05 <= measured_effect_pct <= ci_high + 0.05`.
  2. **Controlled-Effect Exclusivity**: if `control_baseline === 'observational_no_control'`, require `measured_effect_pct === null` (plus `ci_low === null && ci_high === null`).
  3. **Discovery Novelty & Verification Completeness**: if `study_type === 'verified_scientific_discovery'`, require `novelty_tier !== null && novelty_tier !== 'not_applicable'` AND `physical_or_clinical_verified !== null && physical_or_clinical_verified !== 'not_applicable'`.
  4. **Non-Discovery Novelty Hygiene**: if `study_type !== 'verified_scientific_discovery'`, require `novelty_tier === null || novelty_tier === 'not_applicable'`.
  5. **Non-Legacy Structured Completeness**: if `!study_id.startsWith('study-metr-')`, require non-null `study_design`, `domain_pillar`, `control_baseline`, `outcome_metric`, `tool_or_model_evaluated`, and `evidence_tier` (preserving untouched legacy METR rows).
  6. **Chronology Guard**: require `published_at >= '2017-01-01'`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `44` existing SQL views untouched.
- Append SQL view **`#45 v_ecological_ground_truth`** (`viewsWritten.length: 45 → 46`) joining `real_world_rcts r`, `fields f ON r.field_id = f.id`, and `sources s ON r.source_id = s.source_id`:
  - Columns: `study_id`, `title`, `study_type`, `domain_pillar`, `study_design`, `novelty_tier`, `control_baseline`, `physical_or_clinical_verified`, `outcome_metric`, `tool_or_model_evaluated`, `evidence_tier`, `field_id`, `field_name`, `formalization_score_1_5`, `rlvr_verifiability_score_1_5`, `wet_lab_physical_dependency_1_5`, `sample_size_n`, `measured_effect_pct`, `perceived_effect_pct`, `perception_reality_gap_pp` (`CASE WHEN perceived_effect_pct IS NOT NULL AND measured_effect_pct IS NOT NULL THEN ROUND(perceived_effect_pct - measured_effect_pct, 2) ELSE NULL END`), `ci_low`, `ci_high`, `ci_crosses_zero` (`CASE WHEN ci_low IS NOT NULL AND ci_high IS NOT NULL THEN CASE WHEN ci_low <= 0 AND ci_high >= 0 THEN 1 ELSE 0 END ELSE NULL END`), `published_at`, `source_id`, `source_kind`, `authors_or_org`, `canonical_url`, `storage_mode`, `content_sha256`, `caveats`.
  - Read-only `COALESCE` projection for the `4` untouched legacy METR rows (`domain_pillar -> 'developer_software'`, `study_design -> 'rct_field_experiment'` / `'rct_lab_controlled'` for `nov-2026-fixed-research-task-pilot`, `novelty_tier -> 'not_applicable'`, `control_baseline -> 'prior_model_generation'` for `nov-2026` else `'human_standard_tools'`, `evidence_tier -> 'E1_DISCLOSED_EXACT'`, `physical_or_clinical_verified -> 'not_applicable'`).
  - Deterministic ordering: `ORDER BY domain_pillar ASC, published_at DESC, study_id ASC`.

#### [NEW] `packages/cli/src/ecological-validity.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `automation-demand.ts` and `bubble-cliometrics.ts`.
- Pure exported functions + `analyzeEcologicalValidity(dbPath)`:
  1. `summarizeByPillar(rows)` — strictly **within-pillar** stratified summaries (total studies, controlled effect `n`, observational/discrete `n`, median/min/max controlled `%` effect, `ci_crosses_zero` count & share, negative-effect count) with **ZERO pooled grand mean**.
  2. `buildPerceptionRealityLedger(rows)` — extracts every row with non-null `perceived_effect_pct` & `measured_effect_pct` (computing gap `pp`, e.g., `METR` early-2025 `38.8pp` illusion, `Perry et al.` security confidence illusion if reported, etc.).
  3. `buildDiscoveryNoveltyMatrix(rows)` — 5-tier `tier0..tier4` × `physical_or_clinical_verified` cross-tab, explicitly asserting `tier4_autonomous_count === 0` and separating `disputed_or_partial` rows (`GNoME/A-Lab`, drug attrition).
  4. `buildBenchmarkVsEcologicalChasm(evalRows, rctRows)` — live SQLite comparison contrasting `evals` max scores (`bench/swe-bench-verified`, `bench/re-bench`, `bench/paperbench`, `bench/gpqa-diamond`, `bench/osworld-verified`, `bench/workarena`, `bench/frontiermath`, `bench/arc-agi-2`) and `benchmarks.human_baseline` against real-world ecological pillars & discovery novelty tiers.
  5. `buildFieldAlignmentSummary(rows)` — groups `real_world_rcts` by field `formalization_score_1_5`, `rlvr_verifiability_score_1_5`, and `wet_lab_physical_dependency_1_5`.
  6. `0` `NaN`/`Infinity` guard across the entire serialized JSON output.

#### [NEW] `packages/cli/test/ecological-validity.test.ts`
- Pure unit tests: stratified median edge cases (even/odd/empty), zero pooled grand mean contract (assert output JSON has no `pooled_grand_mean` / `overall_mean_effect_pct`), perception gap sign math, novelty matrix `tier4 === 0` detection.
- Live SQLite tests: `v_ecological_ground_truth` rows `>= 34`, all `5` pillars populated, `tier4 === 0`, all `4` legacy METR rows preserved & normalized via `COALESCE`, `0` observational rows with non-null `measured_effect_pct`, `0` `NaN`/`Infinity`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(45)` → **`46`** (line `131`).
- Add `v_ecological_ground_truth.json` assertions (`length >= 34`, all `5` pillars present, `0` observational rows with non-null `measured_effect_pct`, `study-metr-early-2025-oss-dev-rct` normalized via `COALESCE` to `developer_software` and `perception_reality_gap_pp === 38.8`).
- Add **Pass `4ac` negative validator tests** verifying hard failure on: (1) inverted CI (`ci_low > ci_high`), (2) `observational_no_control` with non-null `measured_effect_pct`, (3) `verified_scientific_discovery` missing `novelty_tier` or `physical_or_clinical_verified`, (4) non-discovery row with `novelty_tier: 'tier3_wetlab_or_clinical_validated_artifact'`, (5) non-legacy row missing `outcome_metric` or `evidence_tier`, (6) `published_at < '2017-01-01'`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:rcts [--json]` printing stratified pillar table, perception-vs-reality ledger, 5-tier discovery novelty matrix, and Benchmark-vs-Ecological Chasm (plus full JSON payload on `--json`), and update CLI help header.
- Add `"analyze:rcts": "bun packages/cli/src/index.ts analyze:rcts"` to `package.json`.

---

### Component 3 — Primary Sources, Canonical `real-world-rcts.jsonl` (`+30–34` Rows), 8-Section Dossier, Blockers, Finding #59 & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse all existing canonical `source_id`s listed under Guardrails above (`0` duplicates).
- Live-fetch & cache `~20–26` new `metadata_only` `PrimarySource` entries under `.cache/raw/ecological-rcts/<YYYY-MM-DD>/` (via OpenAlex API CC0, arXiv abstracts/HTML, NCBI PubMed E-utilities `<=3 req/s`, PMC OA, NBER public abstract pages, U.S. Census `.gov`; real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywall hosts, ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) covering:
  - *Software*: Peng et al. (2023 `arXiv:2302.06590`), Cui et al. (2024/2026 MIT/MS/Wharton field RCT), Paradis et al. (2024 `arXiv:2410.12944`), Perry et al. (2023 CCS `arXiv:2211.03622`), Google DORA 2024/2025 or GitClear code-churn audit.
  - *Clinical*: Goh et al. (2024 *JAMA Netw. Open*), Goh et al. (2025 *Nat. Med.*), Lång et al. (2023/2025 MASAI *Lancet Oncol.* / *Lancet Digit. Health*), Agarwal et al. (2023/2024 NBER `31422`), Hager et al. (2024 *Nat. Med.*), ambient AI clinical scribe trial (Tierney et al. 2024 *NEJM Catalyst* or Shah et al. 2025 *JAMA Netw. Open* — verbatim-verified via PubMed), Tu et al. / AMIE (2024/2025 *Nature*).
  - *Legal*: Choi, Monahan & Schwarcz (2024 SSRN `4626276`), Schwarcz et al. (2025 Minnesota Law `o1-preview` + Vincent AI), Dahl et al. (2024 *JELS* `arXiv:2401.01362`), Magesh et al. (2025 *JELS* `arXiv:2405.20362`), and optionally Martin et al. (2024 `arXiv:2401.16212`) if verbatim-verified.
  - *Enterprise*: Noy & Zhang (2023 *Science*), Dell'Acqua et al. (2023 HBS WP `24-013` BCG Jagged Frontier), Dell'Acqua et al. (2025 NBER `33641` P&G Cybernetic Teammate), Humlum & Vestergaard (2025 NBER `33777` Danish linked admin `n=25,000`), and `TheAgentCompany` (`arXiv:2412.14161`) or U.S. Census BTOS production AI adoption audit. *(Brynjolfsson, Li & Raymond 2025 reuses existing `src-brynjolfsson-li-raymond-2023-genai-work`!)*
  - *Scientific Discovery*: `PaperBench` (`arXiv:2504.01848`), `Leeman et al. 2024` / `Cheetham & Seshadri 2024` (`A-Lab`/`GNoME` disputation), `AlphaEvolve` (`arXiv:2506.13131`), `Stokes et al. 2020` (*Cell* Halicin) or `Wong et al. 2024` (*Nature* MRSA), `Insilico Medicine Rentosertib (ISM001-055)` Phase 2a IPF (*Nat. Biotechnol.* 2024 / *Nat. Med.* 2025), and `Jayatunga et al. 2024` (*Drug Discovery Today* AI-drug Phase I/II attrition). *(AlphaFold 2/3, AlphaTensor, FunSearch, GNoME, AlphaProteo reuse existing canonical `source_id`s!)*
- Emit `1` `PrismaScreeningLog` (`74 → 75`) documenting exact identified/deduplicated/screened/excluded/included counts and WAF/paywall `null`-SHA breakdown.

#### [MODIFY] `data/observations/real-world-rcts.jsonl`
- Preserve lines 1–4 (`study-metr-*`) **byte-for-byte**.
- Append `30–34` verbatim-verified rows (`4 → 34–38` total) covering all `5` pillars (`developer_software`, `clinical_medicine`, `legal_governance`, `enterprise_knowledge_work`, `scientific_discovery`), ensuring every non-legacy row carries all `8` additive fields, `novelty_tier: 'not_applicable'` for non-discoveries, honest `null` CIs where unreported, and `measured_effect_pct: null` for observational/discrete studies.

#### [NEW] `content/audits/ecological-validity-rcts.md`
- Complete 8-section dossier anchored 100% to `bun run analyze:rcts --json` and `v_ecological_ground_truth`:
  1. **Executive Verdict & Benchmark-vs-Ecological Validity Chasm** (*"Jagged Micro Gains, Persistent Perception Illusions, Zero Tier-4 Autonomous Scientific Invention"*)
  2. **Methodology, Uniform Sign Convention & Anti-Pooling Rules** (`+` beneficial / `-` slowdown, controlled-effect exclusivity, `E1–E5` & honest-null CIs, zero pooled grand mean)
  3. **Pillar 1 — Developer & Software Engineering RCTs** (greenfield Copilot speedup vs. mature-OSS `METR` slowdown & `38.8pp` illusion vs. `Perry` insecure code vs. `Cui`/`Paradis`/maintainability)
  4. **Pillar 2 — Clinical Medicine Trials & EHR Audits** (diagnostic/management null physician+AI uplift, `MASAI` mammography `-44.3%` workload, radiology, `Hager` EHR, ambient scribe, `AMIE` simulated-patient caveat)
  5. **Pillar 3 — Legal & Governance Studies** (`Choi`/`Schwarcz` reasoning+RAG shift vs. `Dahl`/`Magesh` raw & commercial legal-RAG hallucination audits)
  6. **Pillar 4 — Enterprise Knowledge Work & Administrative Reality** (`Brynjolfsson` support uplift, `Noy & Zhang` writing, `BCG` Jagged Frontier split, `P&G` Cybernetic Teammate, `Danish` `n=25,000` `2.8%` time / `~0%` earnings, `TheAgentCompany`/BTOS reliability)
  7. **Pillar 5 — 5-Tier Frontier Scientific Discovery Novelty × Verification Matrix** (`tier0` `PaperBench` vs. `tier1` `GNoME`/`A-Lab` disputed & `AlphaFold 3` & drug attrition vs. `tier2` `AlphaTensor`/`FunSearch`/`AlphaEvolve` vs. `tier3` `AlphaFold 2`/antibiotics/`AlphaProteo`/`Rentosertib` vs. `0` `tier4` rows)
  8. **Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs** (steelmanning *both* Ecological Optimist and Ecological Skeptic; clean handoffs to `P4.25` Claim Audits, `P4.26` Cyber, `P4.32` Forecasts, `P5.06` Robotics Econometrics)

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich **`blk/ood-algorithmic-novelty`** (`5/5`), **`blk/physical-wetlab-latency`** (`4/5`), and **`blk/liability-insurability-trust`** (`4/5`) in `data/registries/blockers.yaml` (preserving YAML comments, keeping `13` blockers, appending deduped `source_ids` — verify `source_ids` are valid FKs and no duplicate IDs per Pass `4v`).
- Append Paper VIII **Finding #59** (`find-ecological-validity-chasm-jagged-rcts-perception-gap-and-discovery-novelty-ladder-2026`, `step_id: 'P4.24'`, `finding_kind: 'empirical_law'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `rings: ['1A', '1B', '2', '4']`, `paper_ids: ['paper_1', 'paper_2', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`58 → 59`).
- Update `ATTRIBUTION.md` for newly introduced open/journal primary-source providers, `AGENTS.md` §5 (`45` SQL views / `46` JSON exports incl. `v_ecological_ground_truth`, `bun run analyze:rcts [--json]`) & §6 (verified `P4.24` quirks: journal WAF/paywall `null`-SHA posture, `real_world_rcts` controlled-effect exclusivity, `tier0–tier4` novelty ladder, `metr.ts` `RealWorldImpactStudyInput` replay preservation), and mark **`P4.24` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT domain_pillar, COUNT(*) AS n_studies, SUM(CASE WHEN measured_effect_pct IS NOT NULL THEN 1 ELSE 0 END) AS n_controlled, SUM(CASE WHEN ci_crosses_zero = 1 THEN 1 ELSE 0 END) AS n_crosses_zero FROM v_ecological_ground_truth GROUP BY domain_pillar ORDER BY domain_pillar;"`
   - `bun run query "SELECT novelty_tier, physical_or_clinical_verified, COUNT(*) AS n FROM v_ecological_ground_truth WHERE study_type = 'verified_scientific_discovery' GROUP BY novelty_tier, physical_or_clinical_verified ORDER BY novelty_tier;"` *(MUST show `0` `tier4_paradigm_new_theory` rows!)*
   - `bun run query "SELECT COUNT(*) AS bad_obs FROM v_ecological_ground_truth WHERE control_baseline = 'observational_no_control' AND measured_effect_pct IS NOT NULL;"` *(MUST equal `0`!)*
   - `bun run query "SELECT study_id, measured_effect_pct, perceived_effect_pct, perception_reality_gap_pp FROM v_ecological_ground_truth WHERE perception_reality_gap_pp IS NOT NULL;"`
   - `bun run query "SELECT COUNT(*) AS n_rcts FROM real_world_rcts;"` *(expect `34–38`)*
   - `bun run query "SELECT COUNT(*) AS n_claim FROM claim_audits;"` *(MUST equal `1`!)*
   - `bun run query "SELECT COUNT(*) AS n_sec FROM security_audits;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS n_fc FROM forecasts;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS n_prisma FROM prisma_logs;"` *(MUST equal `75`!)*
   - `bun run query "SELECT COUNT(*) AS n_findings FROM synthesis_findings;"` *(MUST equal `59`!)*
   - `bun run analyze:rcts && bun run analyze:rcts --json` *(verify `0` `NaN`/`Infinity`, zero pooled grand mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - Cross-check every `n`, effect `%`, CI, and date in `content/audits/ecological-validity-rcts.md` and `Finding #59` 1:1 against `v_ecological_ground_truth` & cached primary abstracts/PubMed XML/arXiv HTML.
   - **Ecological Optimist Steelman**: greenfield/support/writing/P&G/MASAI RCT gains, `AlphaFold 2` Nobel-scale structural validation, `AlphaEvolve`/`FunSearch` verified algorithmic savings, rapid `2024 → 2026` model capability shift (early `2023–2025` RCTs lag current frontier scaffolds & `Fable 5` pilot signals).
   - **Ecological Skeptic Steelman**: `METR` early-2025 `-18.8%` slowdown + `38.8pp` illusion & late-2025 `30–50%` task-withholding collapse, `BCG` `-19pp` outside-frontier cliff, `Goh 2024` physician+AI null uplift, `Danish` `n=25,000` `~0%` earnings, `Dahl/Magesh` persistent legal-RAG hallucinations, `GNoME/A-Lab` replication disputes, Phase I/II AI-drug attrition, and `0` autonomous `tier4` breakthroughs.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/metr.test.ts packages/cli/test/ecological-validity.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync metr-horizon --offline --dry-run` *(MUST confirm exact `0` data diffs and `0` file drift!)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.24): ecological ground-truth registry, Pass 4ac, View #45 & analyze:rcts" --branch auto/phases-4-8 --mode implement --unit phase_4_step_24 --step P4.24 --json`
