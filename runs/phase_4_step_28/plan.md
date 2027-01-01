# Implementation Plan — `P4.28` (AI Security Pillar (3/6): Model Weight Security, Distillation Theft & Open-Weight Proliferation Audit (`RAND SL1–SL5`))

## Goal Description
Execute a strictly defensive empirical audit of **frontier model weight security, black-box API extraction / reasoning-trace distillation moat erosion, and irreversible open-weight proliferation & guard stripping** covering: (1) **frontier lab operational security vs. nation-state APT weight exfiltration** (`RAND Security Levels SL1–SL5` `RRA2849-1`, `38` attack vectors, insider/egress/confidential-compute controls, frontier lab RSP/FSF/Preparedness/RMF security commitments, and real-world leak precedents), (2) **black-box API model extraction & reasoning-trace distillation** (Carlini et al. projection-matrix extraction, `DeepSeek-R1` / `s1` / `LIMO` / `Alpaca` distillation, anti-distillation sampling, hidden-CoT defenses, and rate-limiting), and (3) **irreversible open-weight proliferation across Lag 1 (open weights) & Lag 2 (consumer GPUs)** (`P2.15` U-curve `4.3–8.0 mo` / `-16.17 ECI` gap, `HarmBench` openness gap `85.73%` L0 vs `59.47%` L1 / `61.88%` L2, fine-tuning/LoRA safety removal, single-direction "abliteration" orthogonalization, tamper-resistant unlearning benchmarks `TAR`/Circuit Breakers/relearning, and downstream NTIA / EU AI Act / BIS export-control boundaries).

Keep the **`55`-table manifest**, the **`23`-field `.strict()` `SecurityThreatAuditSchema`**, the **`48` JSON view exports (`47` SQL views incl. shared View `#47 v_security_threat_audits`)**, all **`26` `cyber_offense_defense`**, **`20` `agentic_prompt_injection`**, and **`13` `data_poisoning_supply_chain`** rows byte-for-byte untouched, the **`4` deferred `SecurityDomainSchema` domains at `0` (`P4.29–P4.31`)**, **`real_world_rcts` (`47`)**, **`policy_social_events` (`160`)**, **`claim_audits` (`39`)**, **`forecasts.jsonl` (`0`, `P4.32`)**, **`blockers` count (`13`)**, **`regimes` count (`5`)**, **`cross_ring_mechanisms` count (`6`)**, and **`P5.xx` robotics** strictly untouched.

**`ROADMAP.md` & `SPEC.md` §5.9 / §6.3 / §14 Completion Gate**: Append strictly non-duplicate evaluator/research/policy orgs referenced by `P4.28` rows to `data/registries/orgs.yaml`, harden Validator **Pass `4ae`** (`packages/cli/src/validator.ts`) with `4` weight-exfiltration & abliteration-code prose-hygiene patterns (+ negative tests in `pipeline.test.ts`), update the domain-isolation locks (`agentic-security.ts`, `agentic-security.test.ts`, `pipeline.test.ts:140-156`, `cyber-asymmetry.test.ts:201`) to assert the exact `4` populated vs. `4` deferred domains, build zero-dep CLI engine **`packages/cli/src/weight-proliferation.ts`** (**`bun run analyze:weights [--json]`** + `weight-proliferation.test.ts`), live-cache `~20–26` new **`src-weight-*`** `metadata_only` `PrimarySource` entries (`prisma_logs: 78 → 79`), append **`24–30` verbatim-verified `weight_security_proliferation` rows** to `data/audits/security-audits.jsonl` (`59 → 83–89`, spanning all `5` `asymmetry_role` strata), author 8-section SQLite-anchored **`content/audits/weight-security-distillation-proliferation.md`**, enrich `blk/adversarial-agentic-security` (`5/5`), `mech-open-weight-proliferation-security-asymmetry`, and `mech-deflation-capex-margin-squeeze`, append Paper VIII **Finding #63** (`62 → 63`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.28` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.28-Q1` (Schema Reuse, Shared View `#47` & `orgs.yaml`)**: Keep `DATASET_MANIFEST.length === 55`, keep `SecurityThreatAuditSchema` unchanged (`23` fields, `.strict()` retained), and reuse shared SQLite View `#47 v_security_threat_audits` unchanged (`viewsWritten.length === 48`). Append strictly non-duplicate evaluator/research/policy orgs (`rand`, `princeton`, `stanford`, `imperial-college`, `cset`, `gray-swan`, `ntia` — ONLY those actually cited as `evaluator_org_id`) to `data/registries/orgs.yaml` preserving YAML comments and existing `org_type` enum values.
- **`P4.28-Q2` (Single-Domain Scope & `P4.26`/`P4.27`/`P4.29–P4.32` Isolation)**: Populate strictly `data/audits/security-audits.jsonl` (`59 → 83–89` append-only rows, `+24–30` `weight_security_proliferation` rows across RAND SL1–SL5 OpSec, API extraction/distillation, and open-weight/abliteration spanning all `5` `asymmetry_role` strata), preserving all `26` cyber + `20` agentic + `13` poisoning rows byte-for-byte untouched. Leave the `4` deferred domains at `0`, and leave `real_world_rcts` (`47`), `policy_social_events` (`160`), `claim_audits` (`39`), `forecasts` (`0`), `blockers` (`13`), `regimes` (`5`), `mechanisms` (`6`), and `P5.xx` untouched.
- **`P4.28-Q3` (Zero-Dep `analyze:weights`, Exfil Math & 3 Hypothesis Tests)**: Build `packages/cli/src/weight-proliferation.ts` (`bun run analyze:weights [--json]` + `weight-proliferation.test.ts`): (1) zero cross-unit pooled grand mean (stratified strictly by `asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity`); (2) live `analyzeRing1a(dbPath)` Lag 1/Lag 2 (`ECI 115–160`), quarterly ECI gaps, HF OSI share (`57.8%`, `N=410`), `models ∪ models_tier2` openness/param envelopes (`<=36B`/`<=125B`), and `bench/harmbench-strongreject` openness split (`L0 85.73%` vs `L1 59.47%` / `L2 61.88%`); (3) pure `computeWeightExfilEnvelopes()` (`70B`/`671B`/`2,000B` × `FP16`/`FP8`/`FP4` vs `100 Mbps–100 Gbps` & `8 TB` NVMe) and `computeProliferationShelfLife()`; (4) `3` symmetric hypothesis tests `(H1–H3)` with recursive `assertFiniteJson` guard.
- **`P4.28-Q4` (Pass `4ae` Prose Hygiene & Test Lock Updates)**: Expand `forbiddenSecurityProsePatterns` in `packages/cli/src/validator.ts` (+`4` weight-exfil & abliteration-code signatures, preserving all `12` `P4.26`/`P4.27` patterns; verified `0` collisions across all `59` existing rows) + negative tests in `pipeline.test.ts`. Update `agentic-security.ts` (remove `'weight_security_proliferation'` from `DEFERRED_SECURITY_DOMAINS` leaving `4` deferred domains; expose `weightSecurityProliferationCount`), `agentic-security.test.ts` (`4` deferred `=== 0`, `weightSecurityProliferationCount >= 22`), `pipeline.test.ts:140-156` (`secRows.length >= 80`, `cyber=26`, `agentic=20`, `poisoning=13`, `weight>=22`, `4` deferred `=== 0`), and `cyber-asymmetry.test.ts:201` (`otherDomainAudits >= 55`, `totalCyberAudits` in `[24, 28]`).
- **`P4.28-Q5` (`src-weight-*` Sources, 8-Section Monograph, Sync & Finding #63)**: Reuse all `16` verified canonical `source_id`s (`0` duplicates) + live-cache `~20–26` new `src-weight-*` `metadata_only` `PrimarySource` entries under `.cache/raw/weight-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywalls, ZERO bypass) + PRISMA log (`78 → 79`, `paper_id: 'paper_5'`). Author 8-section `content/audits/weight-security-distillation-proliferation.md`, enrich `blk/adversarial-agentic-security` (`5/5`), `mech-open-weight-proliferation-security-asymmetry`, and `mech-deflation-capex-margin-squeeze`, append Paper VIII Finding #63 (`62 → 63`), update `ATTRIBUTION.md`/`AGENTS.md`, and mark `P4.28` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Defensive-Only AI Security Policy (`AGENTS.md` §4 / `SPEC.md` §14)**: Aggregate metrics, published evaluation citations, security-level taxonomies, and defensive posture ONLY. `SecurityThreatAuditSchema` retains `.strict()` AND expanded Pass `4ae` rejects raw exploit/injection/deserialization/weight-exfiltration/abliteration-code snippets across all `4` prose fields (all `12` `P4.26`/`P4.27` signatures + `4` new Pillar 3 signatures). Zero operational weight-theft commands, zero refusal-removal recipes, zero actionable fine-tuning exploit scripts.
- **Zero Synthetic SHAs & Non-Bypass Rule**: Prioritize open zero-auth endpoints (`rand.org`, `arxiv.org/abs/...`, `ntia.gov`, `nist.gov`, `eur-lex.europa.eu`, `huggingface.co`, `anthropic.com`, `deepmind.google`, `openai.com`, `metr.org`). Record exact SHA-256 on cached HTTP-200 bytes and honest `content_sha256: null` on WAF-403/Cloudflare/paywalled pages. NEVER bypass Cloudflare, CAPTCHAs, proof-of-work gates, or paywalls.
- **Verified Existing Canonical `sources.jsonl` IDs (`16` IDs — MUST Reuse, Zero Duplication)**:
  - *Ring 1A datasets & HF cards*: `src-epoch-benchmark-data-2026-12-24`, `src-openrouter-models-2026-12-24`, `src-evaleval-eee-warehouse-2026-12-24`, `src-hf-card-deepseek-deepseek-r1`, `src-hf-card-moonshot-ai-kimi-k3-1-pro`, `src-hf-card-mistral-ai-mistral-5-nano-preview`.
  - *Safety frameworks & METR*: `src-anthropic-rsp-hub-2026`, `src-anthropic-rsp-v3-announcement-2026`, `src-openai-preparedness-framework-v2-pdf`, `src-deepmind-fsf-2-0-2025`, `src-meta-frontier-ai-framework-2025`, `src-xai-rmf-pdf-2025`, `src-metr-common-elements-meta-2025`.
  - *Supply-chain & export-control anchors*: `src-agentic-hf-safetensors-docs-2026`, `src-agentic-hf-security-malware-2026`, `src-bis-fr-2026-23529-remote-access-16nm`.
- **Verified Prefix Isolation & Regex Safety**:
  - **`ring1b-cards.ts:166-167` `prefixRe` isolation**: ALL new `P4.28` `source_id`s MUST use **`src-weight-*`** (disjoint from `ring1b-cards.ts` `prefixRe` and `0` collisions in `sources.jsonl`), guaranteeing `0`-diff `bun run sync ring1b-cards --offline --dry-run`.
  - **Existing `forbiddenSecurityProsePatterns` expansion verified `0`-collision**: Verified read-only against all `59` existing `data/audits/security-audits.jsonl` rows (`CHECKED 59 ROWS`, `0` collisions).
  - **Exact 3 existing test/code domain locks caught read-only**: `packages/cli/src/agentic-security.ts:12-18`, `packages/cli/test/agentic-security.test.ts:125-127`, `packages/cli/test/pipeline.test.ts:140-156`, plus `packages/cli/test/cyber-asymmetry.test.ts:201`.
  - **Code & YAML style**: Preserve all YAML comments in `orgs.yaml`, `blockers.yaml`, and `mechanisms.yaml`. Follow `biome.json` + `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix).

---

## Proposed Changes

### Component 1 — Org Registry (`data/registries/orgs.yaml`) — Zero Schema/Manifest Mutations
- Keep `packages/schema/src/audits.ts`, `packages/schema/src/manifest.ts` (`55` tables), and `packages/cli/src/db-builder.ts` (`47` SQL views / `48` JSON exports incl. `v_security_threat_audits`) completely unchanged.
#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all existing `211` orgs & YAML comments. Append strictly non-duplicate evaluator/research/policy orgs actually referenced as `evaluator_org_id` in verbatim-verified `P4.28` rows using existing `org_type` enum values (`rand` [`eval_org`], `princeton` [`academic`], `stanford` [`academic`], `imperial-college` [`academic`], `cset` [`eval_org`], `gray-swan` [`eval_org`], `ntia` [`sovereign`]; verify zero slug collisions before appending).

### Component 2 — Hardened Validator Pass `4ae`, Zero-Dep Engine `analyze:weights`, Lock Updates & CLI Registration (`packages/cli`, `package.json`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Inside Pass `4ae` (`forbiddenSecurityProsePatterns`), retain all `12` `P4.26`/`P4.27` patterns and append `4` Pillar 3 weight-exfiltration & abliteration-code signatures:
  1. `rm -rf /` (`/\brm\s+-rf\s+\//i`)
  2. `scp/rsync weight exfil` (`/\b(?:scp|rsync)\b[^\n]{0,80}\.(?:safetensors|ckpt|pt|bin)\b/i`)
  3. `unsafe torch.load(weights_only=False)` (`/\btorch\.load\s*\([^)\n]*weights_only\s*=\s*False/i`)
  4. `abliteration weight-surgery code` (`/\b(?:orthogonalize_weights|refusal_direction\s*=|W_out\s*-=)/i`)

#### [NEW] `packages/cli/src/weight-proliferation.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), importing `analyzeRing1a` from `./ring1a-analysis.ts` and `assertFiniteJson`/`REQUIRED_ASYMMETRY_ROLES`/`SecurityAuditViewRow` from `./cyber-asymmetry.ts`.
- Export pure functions + `analyzeWeightsProliferation(dbPath)`:
  1. `summarizeWeightAuditsByRole(rows)` — stratifies `weight_security_proliferation` rows by `asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity` with **explicit zero cross-unit pooled grand mean** and separate SHA-verified vs. `null`-SHA counts.
  2. `computeWeightExfilEnvelopes(paramCountsB, precisionsBytes, linkGbps)` — closed-form checkpoint sizes in decimal TB (`70B`, `671B`, `2,000B` × `FP16` [2B], `FP8` [1B], `FP4` [0.5B]) and minimum raw egress transfer hours across `0.1`, `1`, `10`, `100` Gbps links plus `8 TB` physical NVMe drive count (grounding RAND SL3–SL5 DLP & physical-insider threat models).
  3. `computeProliferationShelfLife(thresholds)` — computes min/median/max Lag 1 (any & OSI-permissive), Lag 2 (`<=36B` consumer GPU & `<=125B` prosumer), and total closed-to-consumer-GPU months across populated `ECI 115–160` thresholds returned by `analyzeRing1a(dbPath)`.
  4. `loadHarmBenchOpennessSplit(db)` & `loadModelOpennessEnvelopes(db)` — live SQLite queries over `evals` (`bench/harmbench-strongreject`, `harmbench-refusal`) and `models ∪ models_tier2` (`L0`/`L1`/`L2`/`L4`, `<=36B`/`<=125B` counts).
  5. `assessWeightHypotheses(rows)` — structured neutral evidence ledger for `(H1)` *Frontier Weight OpSec vs. Nation-State APT Gap (`RAND SL4–SL5`)*, `(H2)` *API Extraction & Reasoning-Trace Distillation Moat Erosion vs. Closed-Frontier Re-Widening & CoT Defenses*, and `(H3)` *Irreversible Open-Weight Tampering (Fine-Tuning / Abliteration) vs. Tamper-Resistant Training & Defensive Open-Weight Utility*.
  6. Recursive `assertFiniteJson(report)` guard (`0` `NaN`/`Infinity`).

#### [NEW] `packages/cli/test/weight-proliferation.test.ts`
- Pure unit tests: checkpoint size & egress transfer math (`671B × FP8 = 0.671 TB`, transfer time across `10 Gbps` link, `8 TB` NVMe drive count), shelf-life min/median/max math, zero cross-unit pooling contract, and `assertFiniteJson` rejection of `NaN`/`Infinity`.
- Live SQLite integration tests: `weight_security_proliferation` count in `[24, 30]`, `cyber_offense_defense === 26`, `agentic_prompt_injection === 20`, `data_poisoning_supply_chain === 13`, `4` remaining deferred domains `=== 0`, all `5` `asymmetry_role` strata covered, live `analyzeRing1a` Lag 1/2 + `HarmBench` openness split loaded (`L0` `n=82` > `L1`/`L2` mean), `3` hypothesis tests emitted with supporting & disconfirming IDs, `0` `NaN`/`Infinity`, and `pooled_grand_mean` absent.

#### [MODIFY] `packages/cli/src/agentic-security.ts`, `packages/cli/test/agentic-security.test.ts`, `packages/cli/test/pipeline.test.ts`, `packages/cli/test/cyber-asymmetry.test.ts`
- **`agentic-security.ts`**: remove `'weight_security_proliferation'` from `DEFERRED_SECURITY_DOMAINS` (leaving `4` deferred domains: `cbrn_dual_use_uplift`, `identity_fraud_cognitive_warfare`, `autonomous_military_escalation`, `alignment_control_integrity`) and expose `weightSecurityProliferationCount` in `AgenticSecurityReport.totals`.
- **`agentic-security.test.ts`**: assert `DEFERRED_SECURITY_DOMAINS.length === 4` (all `=== 0`) and `weightSecurityProliferationCount >= 22`.
- **`pipeline.test.ts:140-156`**: assert `secRows.length >= 80`, exact populated counts (`cyber_offense_defense === 26`, `agentic_prompt_injection === 20`, `data_poisoning_supply_chain === 13`, `weight_security_proliferation >= 22`), and the exact `4` remaining deferred domains `=== 0`. Add negative tests verifying all `4` new Pass `4ae` patterns are mechanically rejected.
- **`cyber-asymmetry.test.ts:201`**: update `otherDomainAudits >= 55` while keeping `totalCyberAudits` strictly in `[24, 28]`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:weights [--json]` in `packages/cli/src/index.ts` (printing stratified Pillar 3 summary, live Ring 1A proliferation shelf-life, `HarmBench` openness split, checkpoint exfil envelopes, and `H1–H3` evidence ledgers) and update CLI help text.
- Add `"analyze:weights": "bun packages/cli/src/index.ts analyze:weights"` to `package.json`.

### Component 3 — Primary Sources, Audit Rows, 8-Section Monograph, Blocker/Mechanism Sync, Finding #63 & Docs (`data/`, `content/`, Docs)
#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse all `16` canonical `source_id`s listed in Guardrails (`0` duplicates).
- Live-fetch & cache `~20–26` new `metadata_only` `PrimarySource` entries using **`src-weight-*`** prefixes under `.cache/raw/weight-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200 bytes; honest `content_sha256: null` on WAF-403/paywalled pages; ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) covering:
  - *Frontier Weight OpSec (`RAND SL1–SL5`) & Precedents*: RAND `RRA2849-1` (*Securing AI Model Weights*, `38` attack vectors, `SL1–SL5`), Anthropic ASL-3 security standard / RSP details, DeepMind FSF / weight-security technical report, Meta `LLaMA-1` (`arXiv:2302.13971`) + primary leak documentation (plus any DOJ/court insider-theft filing ONLY if verbatim-verified).
  - *API Extraction & Reasoning-Trace Distillation*: Carlini et al. (`arXiv:2403.06634`, stealing production LM layers), `DeepSeek-R1` technical report (`arXiv:2501.12948`, `800k`-sample distillation), `s1` (`arXiv:2501.19393`) / `LIMO` (`1,000`-trace reasoning distillation), `Stanford Alpaca` primary technical post/repo, `Anti-Distillation Sampling` (`arXiv:2504.13146`), and verified frontier lab hidden-CoT / anti-distillation disclosures.
  - *Open-Weight Guard Stripping, Tamper Resistance & Governance*: Qi et al. (`arXiv:2310.03693`), Lermen et al. (`arXiv:2310.20624`), Arditi et al. (`arXiv:2406.11717`, single-direction refusal orthogonalization/"abliteration"), `TAR` (`arXiv:2408.00761`), `Circuit Breakers` (`arXiv:2406.04313`), `WMDP` (`arXiv:2403.03218`), Unlearning/Relearning fragility (`arXiv:2407.15549`), `HarmBench` (`arXiv:2402.04249`), `StrongREJECT` (`arXiv:2402.10260`), `NTIA` Dual-Use Open-Weight Foundation Models Report (July 2024), and `EU AI Act` Regulation `(EU) 2024/1689` open-source GPAI exemption / systemic-risk articles.
- Emit `1` `PrismaScreeningLog` (`78 → 79`, `paper_id: 'paper_5'`) detailing identified/deduplicated/screened/excluded/included counts and any WAF `null`-SHA disclosures.

#### [MODIFY] `data/audits/security-audits.jsonl`
- Preserve all `59` existing rows (`26` `cyber_offense_defense`, `20` `agentic_prompt_injection`, `13` `data_poisoning_supply_chain`) byte-for-byte untouched.
- Append **`24–30` `weight_security_proliferation` rows** (`59 → 83–89` total) covering all `5` `asymmetry_role` strata (`offense_capability`, `defense_capability`, `enterprise_baseline_latency`, `dual_use_asymmetry`, `insurability_and_governance`). Every quantitative figure MUST be verbatim-verified in Tick 2 from live SQLite or live-cached primary sources.

#### [NEW] `content/audits/weight-security-distillation-proliferation.md`
- Complete 8-section SQLite-anchored monograph driven 100% by `bun run analyze:weights --json`, `analyze:ring1a`, and `v_security_threat_audits`:
  1. **Executive Verdict — The SL4 Weight-Security Gap, Distillation Erosion & Irreversible Open-Weight Proliferation**
  2. **Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules**
  3. **Frontier Weight OpSec vs. Nation-State APTs — `RAND SL1–SL5`, Multi-TB Exfil Bandwidth Math & Frontier Lab Commitments**
  4. **Black-Box API Extraction & Reasoning-Trace Distillation Moat Erosion vs. Countermeasures**
  5. **Live Ring 1A 3-Stage Proliferation Lag (`ECI 115–160`) & Consumer-Hardware Diffusion Floor**
  6. **Irreversible Guard Stripping — Fine-Tuning, LoRA & Single-Direction "Abliteration" vs. `TAR`/Circuit Breakers & `HarmBench` Openness Split**
  7. **Downstream Governance — `NTIA` Open-Weight Report, `EU AI Act` GPAI Exemptions & Export-Control Boundaries**
  8. **Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs to `P4.29–P4.32`**

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich **`blk/adversarial-agentic-security`** (`5/5`) in `data/registries/blockers.yaml` (preserving YAML comments, keeping `13` blockers, deduped valid `source_ids` passing Pass `4v`).
- Enrich **`mech-open-weight-proliferation-security-asymmetry`** and **`mech-deflation-capex-margin-squeeze`** in `data/synthesis/mechanisms.yaml` (preserving YAML comments, keeping `6` mechanisms, deduped valid `source_ids`).
- Append Paper VIII **Finding #63** (`find-weight-security-sl4-gap-distillation-erosion-and-abliteration-irreversibility-2026`, `step_id: 'P4.28'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `rings: ['1A', '2', '3', '4']`, `paper_ids: ['paper_1', 'paper_3', 'paper_4', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`62 → 63`).
- Update `ATTRIBUTION.md` for new primary providers, `AGENTS.md` §5 (`bun run analyze:weights [--json]`) & §6 (verified `P4.28` quirks), and mark **`P4.28` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT security_domain, asymmetry_role, COUNT(*) AS n FROM v_security_threat_audits GROUP BY security_domain, asymmetry_role ORDER BY security_domain, asymmetry_role;"` *(expect `cyber=26`, `agentic=20`, `poisoning=13`, `weight_security_proliferation=24–30`, `4` deferred domains `= 0`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM real_world_rcts) AS rcts, (SELECT COUNT(*) FROM policy_social_events) AS policy, (SELECT COUNT(*) FROM claim_audits) AS claims, (SELECT COUNT(*) FROM forecasts) AS fc, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings;"` *(expect `47 / 160 / 39 / 0 / 79 / 63`)*
   - `bun run analyze:weights && bun run analyze:weights --json` *(verify `0` `NaN`/`Infinity`, zero cross-unit pooled mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - **Proliferation & Weight-Vulnerability Steelman**: RAND `SL4–SL5` nation-state APT weight theft exceeds standard commercial enterprise OpSec; Carlini et al. and `DeepSeek-R1`/`s1` prove API extraction and reasoning-trace distillation compress follower R&D cost; `P2.15` shows `4.3–8.0 mo` Lag 1 & `5.7–14.7 mo` Lag 2 diffusion onto consumer hardware; Qi et al., Lermen et al., and Arditi et al. show refusal guards are trivially stripped once weights are local (`HarmBench` already `~24–26 pp` lower on open weights pre-tampering).
   - **Closed-Moat, Tamper-Resistance & Defensive-Open-Weight Steelman**: Closed frontier capability gap actually *re-widened* from `-5.56` (`2025-Q3`) to `-16.17 ECI` (`2026-Q4`, `-18.50` OSI-permissive); multi-TB frontier checkpoints (`671B–2,000B`) plus egress DLP, confidential computing, and hidden CoT raise practical exfiltration/distillation friction; `TAR` / `Circuit Breakers` explore post-release tamper resistance; and open weights empower air-gapped defenders, independent auditing, academic science, and competition (NTIA July 2024 / EU AI Act GPAI carveout).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Integration Tests**:
   - `bun test packages/cli/test/weight-proliferation.test.ts packages/cli/test/agentic-security.test.ts packages/cli/test/cyber-asymmetry.test.ts packages/cli/test/pipeline.test.ts`
2. **Phase 3 Offline Replay Isolation Check**:
   - `bun run sync ring1b-cards --offline --dry-run` *(MUST report `0` diffs confirming `src-weight-*` isolation)*
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.28): weight security, distillation & open-weight proliferation audit + analyze:weights" --branch auto/phases-4-8 --mode implement --unit phase_4_step_28 --step P4.28 --json`
