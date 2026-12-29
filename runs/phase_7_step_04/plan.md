# Implementation Plan — `P7.04` (China's Parallel Sovereign AI, Domestic Silicon (`Huawei Ascend`/`SMIC`/`CXMT`) & Open-Weight Margin Weapon)

## Goal Description
Execute the empirical, cross-ring audit of China's parallel sovereign AI stack across all **`19/19` SPOF DAG nodes** (`data/geopolitics/supply-chokepoints.yaml`), append China's reserved sovereign semiconductor/AI capital record **`def-cn-2026`** (`data/geopolitics/defense-budgets.jsonl`), build deterministic zero-dep analyzer **`bun run analyze:china-stack [--json]`** plus SQLite View **`#64 v_china_parallel_stack_audit`** (`64` SQL views / `65` JSON exports), lock mechanical invariants in Validator **Pass `4ba`** (`+6` negative unit tests), author SQLite-anchored monograph **`content/macro/china-sovereign-silicon-open-weight-weapon.md`** with **5 steelmanned bidirectional counter-evidence pillars**, and append Paper X Finding **#86**.

**`ROADMAP.md` Completion Gate**: Audit China's domestic semiconductor self-sufficiency (`SMIC` DUV multi-patterning & domestic EUV R&D, `Huawei Ascend 910C/920` + `CloudMatrix`, `CXMT` HBM, `SMEE`) alongside frontier open-weight ecosystems (`DeepSeek`, `Qwen`, `Kimi`, `GLM`) to test: (1) whether US export controls retard or accelerate an independent non-Western stack, and (2) whether permissive high-efficiency open weights systematically compress Western closed-API margins needed to service trillion-dollar US hyperscaler CapEx.

---

## Locked Decisions From `grill.md`
- **`P7.04-Q1` (Additive Parallel-Stack Schema & Phase 4–6 Boundary Lock)**: Keep `DATASET_MANIFEST.length === 59`, the `19`-node / `24`-edge DAG, `primary_source_ids`, `annual_capacity_ceiling`, `lead_time_*`, `halt_months_*`, and `last_audited_at` byte-untouched. Add 6 backward-compatible nullable/defaulted fields (`china_parallel_status`, `china_domestic_champions`, `china_gap_vs_frontier_years_low`, `china_gap_vs_frontier_years_high`, `china_parallel_assessment`, `china_parallel_source_ids`) to `SupplyChainChokepointSchema` (`packages/schema/src/history.ts`), export `SupplyChainChokepointInput`, register `{ field: 'china_parallel_source_ids', targetTable: 'sources', isArray: true }` + FTS5 `searchFields` in `packages/schema/src/manifest.ts`, and populate all `19/19` nodes preserving `# Layer` YAML comments.
- **`P7.04-Q2` (`def-cn-2026` Sovereign Compute Accounting & `sipri-defense` `0`-Diff Isolation)**: Leave `def-cn-1989..def-cn-2025` byte-untouched (`0`-diff `sipri-defense --offline --dry-run`) and append strictly **`def-cn-2026`** (`country_iso2: 'CN'`, `year: 2026`, `geopolitical_bloc: 'china_russia_axis'`, `spend_source_tag: 'national_sovereign_budget_only'`, SIPRI milex & classified PLA AI/R&D honest `null`). Record verified central multi-year equity pledges (`Big Fund III CNY 344B` + `National AI Industry Investment Fund CNY 60B`, exact FX/term confirmed verbatim from Tick 2 cached USCC 2026 Ch. 8 / primary filings) with annualized `sovereign_compute_fund_usd_b <= pledge_total / horizon_years + 0.5`, explicit `ai_budget_evidence_tier` and `budget_scope_notes` (contrasting central funds vs. provincial/LGFV/SOE mobilization and Huawei's `CNY 192.3B` corporate R&D), and strictly `src-p704-*` citations.
- **`P7.04-Q3` (`bun run analyze:china-stack`, SQLite View `#64` & Econometric Guards)**: Build zero-dep `packages/cli/src/china-stack-analysis.ts` (`bun run analyze:china-stack [--json]` + unit tests) and append SQLite View **`#64 v_china_parallel_stack_audit`** (`63 -> 64` SQL views / `64 -> 65` JSON exports, updating `packages/cli/test/pipeline.test.ts:142` `64 -> 65`). Enforce 3 econometric guards: (i) complete 6-vendor `chip_supply` quarters (`2024-Q1..2026-Q2`, excluding incomplete `2026-Q3`/`Q4`); (ii) paid-only `pricing_perf` (`pricing_kind = 'llm_api_token' AND blended_3to1_usd > 0 AND is_dynamic_sentinel = 0`, quarantining `:free` tiers); and (iii) zero pooled cross-band/cross-unit grand mean (`pooledGrandMean: null`), reporting stratified ECI bands (`125–134.9` to `165+`), `L2 → L1` license-shift counts, quarterly frontier ECI U-curves, live 5-hyperscaler CapEx / `P4.21` revenue-hurdle couplings, and symmetric `H1–H3` verdicts.
- **`P7.04-Q4` (`src-p704-*` Provenance, PRISMA Log, Balanced Dossier & Paper X Finding #86)**: Cache & SHA-256-hash `12–16` fresh non-colliding `HTTP 200` `src-p704-*` `metadata_only` sources under `.cache/raw/china-stack/<YYYY-MM-DD>/` (`dup_urls = 4` exact preserved; `0` synthetic SHAs; `0` WAF bypasses; `0` edits to `mechanisms.yaml` or Phase 2–6 tables/cards), append `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `144 -> 145`), author SQLite-anchored dossier `content/macro/china-sovereign-silicon-open-weight-weapon.md` with **5 steelmanned bidirectional counter-evidence pillars** + 2027–2030 falsification table, and append Paper X Finding **#86** (`find-china-parallel-stack-dual-effect-and-asymmetric-open-weight-squeeze-2026`, `cross_ring_paradox`, `E4_EMPIRICAL_FORENSIC`, citing strictly `src-p704-*`).
- **`P7.04-Q5` (Mechanical Validator Pass `4ba` + `6` Negative Tests & Replay Gate)**: Add standalone Validator **Pass `4ba`** (`packages/cli/src/validator.ts` + `6` negative unit tests in `packages/cli/test/pipeline.test.ts`), gated on cross-phase inventory/DAG tests, `0`-diff offline replays (`sipri-defense`, `phase4-cards`), and full `bun run format && bun run ci`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/china-stack/<YYYY-MM-DD>/` for every `src-p704-*` source (zero synthetic JSON-metadata SHA-256 hashes; never commit raw PDFs to Git).
  - **Write Policies**: `defense_budgets`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`**; never mutate `def-cn-1989..2025`.
  - **Phase 4–6 Boundary Isolation**: `phase4-cards.ts`'s `extractRowSourceIds()` reads strictly `source_id`, `independent_source_id`, `source_ids`, `primary_source_ids`, and `secondary_source_ids` — keeping `china_parallel_source_ids` completely invisible to certified Phase 4–6 inventories (`sources: 652`, `supply_chokepoints: 19`, `24` edges, `geopoliticalExportControls: 33`, byte-identical `phase4-coverage-inventory.md`). Leave `data/synthesis/mechanisms.yaml` untouched.
  - **Non-Partisan & Non-Investment-Advice Rule**: Academic economic/geopolitical synthesis strictly anchored in audited filings, technical papers, and verified SQLite panels; zero partisan framing or investment recommendations.
  - **Anti-Bash-`$` Hygiene**: Watch for stripped `$` magnitudes in shell expansions (keep all USD strings verbatim, verified mechanically by Pass `4ba`).
- **Verified Upstream Quirks (`2026-12-29` Live Read-Only Probes)**:
  1. **Incomplete `2026-Q3`/`Q4` `chip_supply` Quarters**: `2026-Q3` has only `2` vendors and `2026-Q4` has `1` vendor (`is_incomplete_quarter = 1`), collapsing apparent China-market share from `4.95%` (`2026-Q2`) to `1.15%`. Always pin China-vs-global compute comparisons to complete 6-vendor quarters (`2024-Q1..2026-Q2`).
  2. **Zero-Dollar `:free` API Routing Tiers**: OpenRouter `:free` tiers produce `blended_3to1_usd = 0` rows in `pricing_perf`; always require `pricing_kind = 'llm_api_token' AND blended_3to1_usd > 0 AND is_dynamic_sentinel = 0`.
  3. **Exact `HTTP 200` Non-Colliding (`dup=false`) Primary Sources Available**: `USCC 2026 Ch. 8` PDF (`965,264 B`), `USCC 2025 Ch. 6` PDF (`1,316,378 B`), `arXiv:2506.12708` (*CloudMatrix384*, `50,594 B`), `arXiv:2505.09343` (*DeepSeek-V3 Hardware*, `46,079 B`), `arXiv:2512.02556` (*DeepSeek-V3.2*, `82,979 B`), `arXiv:2502.11089` (*DeepSeek NSA*, `43,442 B`), `huawei.com/en/annual-report/2025` (`141,538 B`), `api-docs.deepseek.com/quick_start/pricing/` (`29,552 B`), GitHub API (`vllm-project/vllm-ascend`, `deepseek-ai/DeepSeek-V3`, `QwenLM/Qwen3`, `deepseek-ai/DeepSeek-R1`), Wikipedia REST summaries (`SMIC`, `CXMT`, `SMEE`, `Cambricon`, `Empyrean`, `DeepSeek`), and HKEX SMIC PDF (`232,845 B`, inspect contents verbatim before citing).
  4. **Verified WAF-`403` / Timeout / `404` Hosts (NEVER Bypass)**: `smics.com` (`403`), `rand.org` (`403`), `bis.gov` (timeout), `epoch.ai/data-insights/china-ai-compute` (`404`), `epoch.ai/data-insights/open-models-gap` (`404`), `cset.georgetown.edu/...` (`404`), `en.wikipedia.org/api/rest_v1/page/summary/Huawei_CloudMatrix` (`404`). Do NOT cite or scrape blocked endpoints.
  5. **URL Deduplication Lock**: Live `sources` holds `2,316` rows / `2,312` distinct URLs (`dup_urls = 4` exact). Already-existing papers (`arXiv:2405.04434`, `2501.12599`, `2406.12793`, `2412.15115`) MUST NOT be re-inserted under `src-p704-*`.
  6. **YAML Comment Preservation**: `data/geopolitics/supply-chokepoints.yaml` contains `# Layer 0..6` structural comments; patch surgically without re-serializing comments away.

---

## Proposed Changes

### Component 1 — Schemas & Registries (`packages/schema`)
*(No new `SyncAdapter`; `ADAPTER_REGISTRY` remains at `54` zero-auth/optional adapters.)*

#### [MODIFY] `packages/schema/src/history.ts`
- Keep all existing `SupplyChainChokepointSchema` fields and enums intact.
- Add 6 backward-compatible nullable/defaulted fields:
  - `china_parallel_status: z.enum(['china_dominant_exporter', 'commercial_parity_or_cost_leader', 'lagging_1_to_3_gen', 'pilot_or_prototype_only', 'zero_domestic_hvm_chokepoint', 'not_applicable']).nullable().default(null)`
  - `china_domestic_champions: z.array(z.string().min(1)).default([])`
  - `china_gap_vs_frontier_years_low: z.number().nonnegative().nullable().default(null)`
  - `china_gap_vs_frontier_years_high: z.number().nonnegative().nullable().default(null)`
  - `china_parallel_assessment: z.string().min(1).nullable().default(null)`
  - `china_parallel_source_ids: z.array(SlugIdSchema).default([])`
- Export `SupplyChainChokepointInput = z.input<typeof SupplyChainChokepointSchema>`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 59` unchanged.
- In `supply_chokepoints`: add `{ field: 'china_parallel_source_ids', targetTable: 'sources', isArray: true }` to `fks` and add `'china_parallel_status'`, `'china_domestic_champions'`, and `'china_parallel_assessment'` to `searchFields.body`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative `SupplyChainChokepointSchema` tests covering backward-compat defaults, all `6` `china_parallel_status` enums, invalid status rejection, negative gap rejection, and `DATASET_MANIFEST.length === 59`.

---

### Component 2 — Analyzer, SQLite View, Validation & CLI (`packages/cli`, `package.json`)

#### [NEW] `packages/cli/src/china-stack-analysis.ts`
- Export deterministic zero-dep `analyzeChinaStack(dbPath: string)` and `formatChinaStackReport(report)` (returning structured JSON with `pooledGrandMean: null`):
  1. **Complete-Quarter `chip_supply` Panel (`2024-Q1..2026-Q2`)**: asserts `COUNT(DISTINCT vendor_org_id) === 6` and excludes incomplete `2026-Q3`/`Q4`; computes China-market total, domestic Chinese silicon (`huawei`, `cambricon`), Western China-SKU zero-flow check (`H20`/`H800`/`A800`/`MI308X` at `2026-Q2`), and China density penalty (`unit share / H100e share`).
  2. **19-Node `supply_chokepoints` Parallel-Stack Rollup**: counts by `china_parallel_status`, lists `zero_domestic_hvm_chokepoint` / `pilot_or_prototype_only` vs. `china_dominant_exporter` leverage nodes, and checks `china_gap_vs_frontier_years_{low,high}` ranges.
  3. **Sovereign Capital & Data-Center Coupling**: joins `def-cn-2026`, `CN` `2025` SIPRI milex, `7` `CN` satellite data centers, and live 5-hyperscaler CapEx (`FY2025` & `TTM-2026`) + `P4.21` revenue-hurdle context (`$1,014.01B–$1,861.98B/yr` if available live).
  4. **Quarterly Frontier ECI U-Curve (`2024-Q1..2026-Q4`)**: `WEST_CLOSED`, `CN_OPEN`, `WEST_OPEN`, `cn_open_gap`, and `cn_over_west_open` across `models ∪ models_tier2` × `epoch_eci`.
  5. **Paid-Only Stratified API Pricing Compression (`pricing_kind = 'llm_api_token' AND blended_3to1_usd > 0 AND is_dynamic_sentinel = 0`)**: reports `min`/`avg`/`max` and `WEST_CLOSED / CN_OPEN` ratio separately across `125–134.9`, `135–144.9`, `145–154.9`, `155–164.9`, and `165+` (verifying `0` `CN` models in `165+`), plus `:free` rows quarantined count.
  6. **License-Shift Audit (`ECI >= 150`)**: counts `L2_open_weights_permissive` vs. `L1_open_weights_restricted` Chinese frontier releases (tracking `DeepSeek` MIT vs. `Kimi`/`HY4`/`GLM-5.3+` custom licenses).
  7. **Three Symmetric Hypothesis Tests (`H1–H3`)**:
     - `H1`: Export controls retarded immediate frontier compute parity (`2.94×` density penalty, `4.95%` global H100e, `-16.17` ECI re-widening).
     - `H2`: Export controls simultaneously accelerated domestic silicon & parallel-stack substitution (`26.1×` domestic H100e `2024-Q1..2026-Q2`, `75.0%` of CN stock, `CloudMatrix384` supernodes, `vllm-ascend`).
     - `H3`: High-efficiency Chinese open weights compress Western closed-API margins below `ECI 165` (`8.76×–40.3×` avg price spread across `125–164.9`), while Western closed models retain an uncontested `165+` premium.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:china-stack [--json]` CLI command and `"analyze:china-stack"` npm script.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#64 v_china_parallel_stack_audit`** (`63 -> 64` SQL views / `64 -> 65` JSON exports including `summary.json`): joins all `19` `supply_chokepoints` rows with their `china_parallel_*` columns, `2026-Q2` complete-panel China/domestic `chip_supply` totals, `def-cn-2026` sovereign-compute pledge & annualized flow, and `china_parallel_source_ids` count. Zero synthetic grand-mean row.

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ba`** enforcing `P7.04` invariants:
  1. All `19/19` `supply_chokepoints` carry non-null `china_parallel_status`, non-empty `china_parallel_assessment`, `>= 1` `china_parallel_source_ids` all prefixed `src-p704-`, `gap_low <= gap_high` when both present, positive `gap_low > 0` and `gap_high > 0` on `lagging_1_to_3_gen` / `pilot_or_prototype_only` / `zero_domestic_hvm_chokepoint` nodes, and `china_domestic_champions.length >= 1` whenever `status !== 'not_applicable'`.
  2. `def-cn-2026` exists in `defense_budgets` with `spend_source_tag === 'national_sovereign_budget_only'`, honest `null` SIPRI milex (`military_spend_usd_b`, `military_spend_const_2024_usd_b`, `military_spend_pct_gdp`, `military_spend_pct_govt`) and honest `null` classified PLA defense-AI/R&D fields, non-null `ai_budget_evidence_tier` & `budget_scope_notes`, annualized flow `<= pledge / horizon + 0.5`, and `source_id.startsWith('src-p704-')`.
  3. `>= 12` `src-p704-*` sources in `sources.jsonl` with `0` duplicate URLs globally, `0` bare-root URLs (`pathname === '/'`), `metadata_only` (or permissive SPDX `full_markdown_snapshot`), valid lowercase 64-hex `content_sha256` on all reachable sources, and `0` synthetic JSON-metadata SHA-256 hashes.
  4. Dossier lock on `content/macro/china-sovereign-silicon-open-weight-weapon.md` (exists, `>= 2,000 B`, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` corruption).
  5. Finding #86 (`step_id === 'P7.04'`) exists in `synthesis_findings`, cites strictly `src-p704-*` IDs, carries non-empty `counter_evidence_and_limits` and `falsification_trigger`, and passes the anti-bash-`$` regex across string fields.

#### [NEW] `packages/cli/test/china-stack-analysis.test.ts` & [MODIFY] `packages/cli/test/pipeline.test.ts`
- Add unit tests verifying `analyzeChinaStack()` pins `2026-Q2` (excluding incomplete `2026-Q3`/`Q4`), excludes `:free` zero-dollar tiers, returns `pooledGrandMean === null`, reports `0` CN models in `ECI 165+`, and matches live SQLite `v_china_parallel_stack_audit`.
- Update `packages/cli/test/pipeline.test.ts:142` `expect(dbResult.viewsWritten.length).toBe(64)` -> **`65`** and assert `v_china_parallel_stack_audit.json` (`19` rows, `0` null `china_parallel_status`).
- Add **`6` negative unit tests** for **Pass `4ba`**: (a) `china_parallel_status: null` on a chokepoint, (b) `china_gap_vs_frontier_years_low > high`, (c) `china_parallel_source_ids` citing a non-`src-p704-*` ID, (d) non-null `def-cn-2026` `military_spend_usd_b` or `ai_autonomy_defense_budget_usd_b`, (e) `src-p704-*` synthetic SHA-256 / duplicate URL, and (f) `P7.04` finding citing a non-`src-p704-*` source or missing `falsification_trigger`.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### Primary Source Acquisition & Verbatim Inspection (Tick 2 Stage 2)
- Download & cache `12–16` live `HTTP 200` payloads strictly under gitignored `.cache/raw/china-stack/<YYYY-MM-DD>/`, recording exact SHA-256 hashes (zero WAF bypasses; inspect `USCC 2026 Ch. 8` PDF, `USCC 2025 Ch. 6` PDF, `arXiv:2506.12708`, `arXiv:2505.09343`, `arXiv:2512.02556`, `arXiv:2502.11089`, `huawei.com/en/annual-report/2025`, `api-docs.deepseek.com/quick_start/pricing/`, GitHub API JSONs, HKEX SMIC PDF if verified text, and Wikipedia REST summaries verbatim before writing any figure!).

#### [MODIFY] `data/observations/sources.jsonl`
- Append `12–16` fresh, non-colliding `src-p704-*` `metadata_only` `PrimarySource` records (`2,316 -> ~2,328–2,332`, `dup_urls = 4` exact preserved).

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Surgically append the 6 `china_parallel_*` fields to all **`19/19`** nodes (preserving every `# Layer` comment and keeping `primary_source_ids`, `annual_capacity_ceiling`, `lead_time_*`, `halt_months_*`, `last_audited_at`, and DAG edges byte-untouched):
  - Domestic Silicon / Lithography / Memory / EDA nodes (`asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `tsmc-advanced-node`, `hbm-memory`, `nvidia-broadcom-optical`, `us-eda-software`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `spruce-pine-quartz`) graded strictly from verbatim cached evidence (`zero_domestic_hvm_chokepoint`, `pilot_or_prototype_only`, or `lagging_1_to_3_gen`).
  - Reverse-leverage & industrial nodes (`gallium-germanium`, `copper-supply`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear`, `freshwater-arid-hubs`) graded honestly (`china_dominant_exporter`, `commercial_parity_or_cost_leader`, `lagging_1_to_3_gen`, or `not_applicable` where region-specific).

#### [MODIFY] `data/geopolitics/defense-budgets.jsonl`
- Append strictly `1` row **`def-cn-2026`** (leaving `def-cn-1989..2025` byte-untouched). Verify exact `Big Fund III` (`CNY 344B`) + `National AI Industry Investment Fund` (`CNY 60B`) FX/horizon basis from cached primary documents in Tick 2.

#### [MODIFY] `data/audits/prisma-logs.jsonl`
- Append `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `144 -> 145`) logging screened URLs, WAF-`403`/`404` exclusions, duplicate `arXiv` exclusions, and final `src-p704-*` count.

#### [NEW] `content/macro/china-sovereign-silicon-open-weight-weapon.md`
- Complete SQLite-anchored monograph covering:
  1. `19/19` SPOF domestic-substitution & reverse-leverage matrix (`SMIC` DUV SAQP / `SMEE` / EUV R&D, `Huawei Ascend 910B/910C/950PR` + `CloudMatrix384`, `CXMT` DRAM/HBM, `Empyrean` EDA vs. China `Ga`/`Ge`/`Cu`/`NdFeB`/actuator dominance).
  2. Complete-quarter `2024-Q1..2026-Q2` `chip_supply` & `7` `CN` satellite data-center quantitative audit (incl. `0`-flow Western SKUs at `2026-Q2`).
  3. `def-cn-2026` central sovereign funds (`Big Fund III` + `National AI Fund`) vs. provincial/LGFV opacity, `Huawei CNY 192.3B` corporate R&D, and live US 5-hyperscaler CapEx.
  4. `DeepSeek`/`Qwen`/`Kimi`/`GLM`/`Tencent`/`MiniMax` frontier ECI U-curve (`-15.72 → -5.56 → -16.17`), paid-only API pricing compression across `5` ECI bands (`8.76×–40.3×` below `165` vs. `0` CN in `165+`), `L2 → L1` license retreat, and US CapEx amortization implications.
  5. **5 Steelmanned Bidirectional Counter-Evidence Pillars** (`CloudMatrix384`/MoE-MLA-FP8 workarounds; DUV-SAQP/EUV/HBM yield wall & `-16.17` ECI re-widening; `165+` Western premium/enterprise ZDR moat/Jevons volume expansion; Chinese `L1` license retreat; reverse `Ga`/`NdFeB`/`Cu`/Ann.-61 deterrence) plus an explicit **2027–2030 Bidirectional Falsification Table**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper X Finding **#86** (`find-china-parallel-stack-dual-effect-and-asymmetric-open-weight-squeeze-2026`, `step_id: 'P7.04'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['3', '1A', '2', '4']`, `paper_ids: ['paper_4', 'paper_1', 'paper_3', 'paper_5']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p704-*`).
- Update `ATTRIBUTION.md` with new `P7.04` primary sources (`USCC`, `Huawei AR 2025`, `arXiv` papers, DeepSeek API pricing, GitHub repos, HKEX/Wikipedia summaries).
- Append `P7.04` upstream quirks (`2026-Q3/Q4` incomplete chip quarters, `:free` pricing quarantine, `smics.com`/`rand.org` WAF-`403` & `bis.gov` timeout, `china_parallel_source_ids` isolation) to `AGENTS.md` §6.
- Mark **`P7.04`** `[x]` with date and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT china_parallel_status, COUNT(*) AS n FROM v_china_parallel_stack_audit GROUP BY china_parallel_status ORDER BY n DESC"`
   - `bun run query "SELECT record_id, year, military_spend_usd_b, ai_autonomy_defense_budget_usd_b, sovereign_compute_fund_usd_b, sovereign_compute_pledge_total_usd_b, sovereign_compute_horizon_years, ai_budget_evidence_tier FROM defense_budgets WHERE record_id = 'def-cn-2026'"`
   - `bun run query "SELECT COUNT(*) AS n_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"`
   - `bun run analyze:china-stack --json`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `chip_supply` `2026-Q2` domestic share (`1.175M` / `3.71%`) and `USCC 2026 Ch. 8` semiconductor assessments against `CloudMatrix384` (`arXiv:2506.12708`), `DeepSeek-V3` hardware (`arXiv:2505.09343`), and `Huawei AR 2025` audited R&D.
   - Stress-test both naive extremes ("export controls crushed China" vs. "export controls completely backfired / open weights kill US CapEx") through all 5 bidirectional counter-evidence pillars and 2027–2030 falsification thresholds.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/china-stack-analysis.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts packages/cli/test/phase6-inventory.test.ts packages/cli/test/spof-dag-analysis.test.ts`
   - `bun run sync sipri-defense --offline --dry-run` (`0` diffs / `0` conflicts)
   - `bun run sync phase4-cards --offline --dry-run` (`0` diffs / `0` file drift)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P7.04): audit China parallel silicon stack & open-weight margin weapon" --branch auto/phases-4-8 --mode implement --unit phase_7_step_04 --step P7.04 --json`.
