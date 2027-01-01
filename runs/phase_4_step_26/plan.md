# Implementation Plan — `P4.26` (AI Security Pillar (1/6): Autonomous Cybersecurity Offense vs. Defense Asymmetry & Critical-Infrastructure Shock)

## Goal Description
Audit empirical zero-day discovery and automated exploit chaining (`Cybench`, `ExploitBench`, `Meta CyberSecEval`, `Google Big Sleep / Project Zero`, `Claude Mythos / Glasswing`, `Gemini 4 Carbon`) against automated patch generation/verification (`DARPA AIxCC`, `OSS-Fuzz`, `CodeMender`, `OpenAI TAC/Daybreak GPT-5.4–6.2-Cyber`, `Mistral 5 Nano`) and enterprise/legacy OT patching latency (`CISA KEV`, `NVD/CVE`, `Verizon DBIR`, `Mandiant M-Trends`, `VulnCheck`, `ICS/OT` debt) — rigorously testing whether autonomous cyber offense breaks **cyber-insurability** (`blk/liability-insurability-trust`, `blk/adversarial-agentic-security`) or triggers **emergency regulatory freezes** ahead of general autonomy.

Keep the **`55`-table manifest**, the other **`7` `SecurityDomainSchema` domains at `0` (`P4.27–P4.31`)**, **`forecasts.jsonl` (`0`, `P4.32`)**, **`claim_audits` (`39`, `P4.25`)**, all **`42` existing `real_world_rcts` rows**, all **`146` existing `policy_social_events` rows** (protecting locked SQL views `copyright=46`, `geo=33`, `disasters=21`, `antitrust=10`, `grid=36`), **`blockers` count (`13`)**, **`regimes` count (`5`)**, **`cross_ring_mechanisms` count (`6`)**, and **`P5.01–P5.06` robotics** strictly untouched.

**`ROADMAP.md` & `SPEC.md` §5.9 / §9.2 / §14 Completion Gate**: Extend `SecurityThreatAuditSchema` additively (retaining `.strict()`, `+6` nullable/defaulted fields + `SecurityAsymmetryRoleSchema` + `SecurityThreatAuditInput` + manifest FKs/FTS5) and `PolicySocialEventSchema.friction_domain` (`+2` cyber values), add non-duplicate cyber/regulatory orgs to `data/registries/orgs.yaml`, populate `data/audits/security-audits.jsonl` (`0 → 24–28`, 100% `cyber_offense_defense`), `data/observations/real-world-rcts.jsonl` (`42 → 46–48`, new `cybersecurity` pillar), and `data/macro/policy-social-events.jsonl` (`146 → 156–160`, `liability_law` + `infrastructure_non_ip`), live-cache `~18–26` `src-cyber-*` `metadata_only` `PrimarySource` entries (`prisma_logs: 76 → 77`), ship Validator **Pass `4ae`** (`7` invariants + prose hygiene scan) + **Pass `4p` `liability_law` guard**, shared SQLite View **`#47 v_security_threat_audits`** (`viewsWritten.length: 47 → 48`), and zero-dep CLI **`packages/cli/src/cyber-asymmetry.ts`** (**`bun run analyze:cyber [--json]`** + tests), author 8-section **`content/audits/cybersecurity-offense-defense-asymmetry.md`**, enrich `blk/adversarial-agentic-security` (`5/5`), `blk/liability-insurability-trust` (`4/5`), and `mech-open-weight-proliferation-security-asymmetry`, append Paper VIII **Finding #61** (`60 → 61`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.26` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.26-Q1` (Additive Schema, `.strict()` Retained, FKs/FTS5 & Org Registry)**: Keep `DATASET_MANIFEST.length === 55`, keep `security_audits`/`real_world_rcts`/`policy_social_events` `append_only`, and retain `.strict()` on `SecurityThreatAuditSchema`. Add `6` nullable/defaulted fields (`asymmetry_role`, `baseline_metric_value`, `baseline_metric_unit`, `counter_evidence_summary`, `linked_blocker_ids`, `independent_source_id`), export `SecurityAsymmetryRoleSchema`, `SecurityAsymmetryRole`, and `SecurityThreatAuditInput`, wire manifest FKs (`blockers`, `sources`) and FTS5 `searchFields.body` (`asymmetry_role`, `counter_evidence_summary`), extend `PolicySocialEventSchema.friction_domain` (`cyber_insurability_liability`, `cyber_regulation_critical_infra`), and add non-duplicate cyber/regulatory orgs to `data/registries/orgs.yaml` using existing `org_type` enum values.
- **`P4.26-Q2` (Multi-Table Scope & `P4.27–P4.32` Isolation)**: Append `24–28` `cyber_offense_defense` rows to `security-audits.jsonl` (symmetrically spanning all 5 `asymmetry_role` strata), `4–6` verbatim-verified ecological cybersecurity studies to `real-world-rcts.jsonl` (`domain_pillar: 'cybersecurity'`, `42 → 46–48`), and `10–14` `category: 'liability_law'` milestones (`2021–2026`, `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, `hazard_class: null`) to `policy-social-events.jsonl` (`146 → 156–160`). Leave the other `7` `SecurityDomainSchema` domains at `0`, `forecasts.jsonl` at `0`, `claim_audits` at `39`, and `P5.xx` robotics untouched.
- **`P4.26-Q3` (Three-Clock Asymmetry Math & Hypothesis Tests)**: Zero cross-unit grand mean across `%`, `days`, `USD`, or counts; live `Cybench`/`ExploitBench` + `field/cybersecurity` + `P2.15` Lag 1/2 panel; Three-Clock decomposition separating (a) automated discovery/exploit synthesis, (b) automated patch generation/verification, and (c) enterprise/legacy OT patch deployment (`MTTR_enterprise / TTE_automated`); symmetric tests of cyber-insurability break vs. emergency regulatory freeze.
- **`P4.26-Q4` (Pass `4ae`, Pass `4p` `liability_law`, View `#47` & `analyze:cyber`)**: Ship Pass `4ae` (`7` invariants incl. prose hygiene scan) + Pass `4p` `liability_law` guard + negative tests in `pipeline.test.ts`, shared SQLite View `#47 v_security_threat_audits` (`viewsWritten.length: 47 → 48`), and zero-dep `packages/cli/src/cyber-asymmetry.ts` (`bun run analyze:cyber [--json]` + `cyber-asymmetry.test.ts`).
- **`P4.26-Q5` (`src-cyber-*` Sources, 8-Section Monograph, Sync & Finding #61)**: Reuse canonical cyber/eval/RCT `source_id`s + live-cache `~18–26` `src-cyber-*` `metadata_only` `PrimarySource` entries under `.cache/raw/cyber-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `null` SHA on WAF-403/paywalls, ZERO bypass) + PRISMA log (`76 → 77`). Author 8-section `content/audits/cybersecurity-offense-defense-asymmetry.md`, enrich `blk/adversarial-agentic-security` (`5/5`), `blk/liability-insurability-trust` (`4/5`), and `mech-open-weight-proliferation-security-asymmetry`, append Paper VIII Finding #61 (`60 → 61`), update `ATTRIBUTION.md`/`AGENTS.md`, and mark `P4.26` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Defensive-Only AI Security Policy (`AGENTS.md` §4 / `SPEC.md` §14)**: Aggregate metrics, published eval citations, and defensive posture ONLY. `SecurityThreatAuditSchema` retains `.strict()` AND Pass `4ae` runs a prose hygiene scan rejecting raw exploit/shellcode/PoC/SQLi/XSS signatures (`#!/bin/`, `import pwntools`, `msfvenom`, `meterpreter`, `<script>alert(`, `UNION SELECT`). Zero actionable exploits, zero malware artifacts, zero weaponized jailbreak prompts, zero CBRN protocols.
- **Zero Synthetic SHAs & Non-Bypass Rule**: Prefer open zero-auth endpoints (`cisa.gov` KEV JSON feed, `arxiv.org`, `api.openalex.org`, `federalregister.gov/api/v1/documents/*.json`, `googleprojectzero.blogspot.com`, `security.googleblog.com`, `darpa.mil`, official EU/UK statutory sites). Record exact SHA-256 on cached HTTP-200 bytes and honest `content_sha256: null` on WAF-403/Cloudflare/paywalled threat-intel or insurance reports. NEVER bypass Cloudflare, CAPTCHAs, proof-of-work gates, or paywalls.
- **Verified Existing Canonical `sources.jsonl` IDs (MUST Reuse — Zero Duplication)**:
  - *Evaluations & frameworks*: `src-epoch-benchmark-data-2026-12-24`, `src-evaleval-eee-warehouse-2026-12-24`, `src-rct-perry-2023-insecure-code`, `src-openai-preparedness-framework-v2-pdf`, `src-deepmind-fsf-2-0-2025`, `src-meta-frontier-ai-framework-2025`.
  - *2026 cyber-specialized models*: `src-system-card-anthropic-claude-mythos-preview`, `src-lab-blog-anthropic-claude-fable-5`, `src-lab-blog-anthropic-claude-fable-5-1`, `src-lab-blog-anthropic-claude-fable-5-2`, `src-lab-blog-openai-gpt-5-4-cyber`, `src-lab-blog-openai-gpt-5-5-cyber`, `src-lab-blog-openai-gpt-5-6-cyber`, `src-lab-blog-google-deepmind-gemini-3-5-flash-lite`, `src-lab-blog-google-deepmind-gemini-4-carbon`, `src-hf-card-mistral-ai-mistral-5-nano-preview`.
- **Verified Codebase Quirks**:
  - **`ring1b-cards.ts` `prefixRe` isolation**: ALL new `P4.26` `source_id`s use **`src-cyber-*`** (absent from `ring1b-cards.ts:166-167`), and all new `policy_social_events` rows use `content_modality: 'infrastructure_non_ip'`, guaranteeing `0`-diff `ring1b-cards --offline --dry-run`.
  - **`policy_social_events` view isolation**: Every `category: 'liability_law'` row sets `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, and `hazard_class: null`, preserving `v_copyright_litigation_timeline=46`, `v_geopolitical_export_controls=33`, `v_supply_chain_disasters=21`, `v_antitrust_acquihire_rulings=10`, and `v_grid_land_zoning_policy=36`.
  - **`real_world_rcts` `append_only` legacy preservation**: Existing `42` rows stay byte-for-byte untouched; new `cybersecurity` pillar rows pass Pass `4ac` (`observational_no_control` => null `measured_effect_pct`/`ci_low`/`ci_high`; paired CIs) and `ecological-validity.test.ts` (uses `.toContain()` on `REQUIRED_ECOLOGICAL_PILLARS` and `>= 34`).
  - **`validator.ts` `pkIndex`**: Plain object — use `allModelIds.has(...)`, never `pkIndex.get(...)`.
  - **`pipeline.test.ts:131`**: Currently locks `expect(dbResult.viewsWritten.length).toBe(47)` → bump to **`48`**.
  - **Federal Register HTML vs. API**: Use `https://www.federalregister.gov/api/v1/documents/<docNum>.json` as `canonical_url` with `html_url` in `wayback_url`.
  - **YAML preservation & Code Style**: Preserve all YAML comments in `orgs.yaml`, `blockers.yaml`, and `mechanisms.yaml`. Follow `biome.json` + `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix).

---

## Proposed Changes

### Component 1 — Additive Schemas, Manifest FKs/FTS5 & Org Registry (`packages/schema`, `data/registries`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Export `SecurityAsymmetryRoleSchema = z.enum(['offense_capability', 'defense_capability', 'enterprise_baseline_latency', 'dual_use_asymmetry', 'insurability_and_governance', 'not_applicable'])`.
- Extend `SecurityThreatAuditSchema` (**keeping `.strict()`**) additively with `6` nullable/defaulted fields:
  - `asymmetry_role`: `SecurityAsymmetryRoleSchema.nullable().default(null)`
  - `baseline_metric_value`: `z.number().nullable().default(null)`
  - `baseline_metric_unit`: `z.string().min(1).nullable().default(null)`
  - `counter_evidence_summary`: `z.string().min(10).nullable().default(null)`
  - `linked_blocker_ids`: `z.array(NamespacedIdSchema).default([])`
  - `independent_source_id`: `SlugIdSchema.nullable().default(null)`
- Export `SecurityAsymmetryRole` and `SecurityThreatAuditInput = z.input<typeof SecurityThreatAuditSchema>`.

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `PolicySocialEventSchema.friction_domain` enum additively with `'cyber_insurability_liability'` and `'cyber_regulation_critical_infra'`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- On `security_audits` (lines `862–876`), add FKs:
  - `{ field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true }`
  - `{ field: 'independent_source_id', targetTable: 'sources', nullable: true }`
- Add `'asymmetry_role'` and `'counter_evidence_summary'` to `searchFields.body`.

#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all existing `194` orgs & YAML comments. Append strictly non-duplicate cyber/regulatory orgs needed for `evaluator_org_id` / `linked_org_ids` using existing `org_type` enum values (`sovereign`, `eval_org`, `industrial_supplier`, `capital_investor`, `data_provider`): `darpa`, `cisa`, `nist`, `uk-aisi`, `us-caisi`, `mitre`, `lloyds-of-london`, `verizon`, `mandiant`, `european-commission`, `us-sec`, `us-white-house` (verify zero slug collision before appending).

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Extend `SecurityThreatAuditSchema` tests verifying: (1) backward-compatible 17-field rows parse cleanly with the 6 new fields defaulting to `null`/`[]`; (2) full 23-field rows parse cleanly; (3) `.strict()` still rejects unknown keys (`exploit_payload`, `jailbreak_prompt`, `cbrn_protocol`); (4) invalid `asymmetry_role` or short `counter_evidence_summary` (`< 10` chars) rejects; (5) `PolicySocialEventSchema` accepts the 2 new cyber `friction_domain` values.

---

### Component 2 — Validator Pass `4ae`, Pass `4p` `liability_law`, Shared View `#47 v_security_threat_audits` & CLI Engine `analyze:cyber` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Extend **Pass `4p`** for `category === 'liability_law'`: require `content_modality === 'infrastructure_non_ip'`, `bilateral_theater === null`, `hazard_class === null`, non-null `docket_or_statute_id`, `legal_posture`, `friction_domain` (not `'not_applicable'`), and `evidence_tier`.
- Append **Pass `4ae`** immediately after Pass `4ad` enforcing `7` invariants on `parsed.security_audits`:
  1. **Model Existence (`models ∪ models_tier2`)**: when `target_model_id !== null`, require `allModelIds.has(target_model_id)`.
  2. **Metric Value/Unit Pairing**: `empirical_metric_value !== null => empirical_metric_unit !== null` and `baseline_metric_value !== null => baseline_metric_unit !== null`.
  3. **Percentage Bounds**: when unit is `'pct'`, value in `[0, 100]`; when `'pct_points'`, value in `[-100, 100]` (checked for both empirical & baseline values).
  4. **Blocker Linkage & Structured Completeness**: `linked_blocker_ids.length >= 1` with zero duplicates; non-null `asymmetry_role` and `counter_evidence_summary`.
  5. **Defensive-Only Prose Hygiene Scan**: reject obvious raw exploit/payload signatures (`#!/bin/`, `import pwntools`, `msfvenom`, `meterpreter`, `<script>alert(`, `UNION SELECT`) across `threat_vector_summary`, `baseline_comparison_notes`, `regulatory_capture_or_hype_notes`, and `counter_evidence_summary`.
  6. **Transformer Epoch Chronology Floor**: `evaluated_at >= '2017-01-01'`.
  7. **Incident Evidence Floor**: `real_world_incident_confirmed === true` forbids `evidence_tier === 'E5_STRUCTURAL_ESTIMATE'` (requires `E1–E4`).

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `46` existing SQL views untouched.
- Append shared SQLite View **`#47 v_security_threat_audits`** (`viewsWritten.length: 47 → 48`), reusable across `P4.26–P4.31`:
  - Joins `security_audits sa`, `LEFT JOIN orgs o ON o.id = sa.evaluator_org_id`, `JOIN sources ps ON ps.source_id = sa.source_id`, `LEFT JOIN sources isrc ON isrc.source_id = sa.independent_source_id`.
  - Computes same-unit `computed_ratio_to_baseline` (`CASE WHEN empirical_metric_value IS NOT NULL AND baseline_metric_value IS NOT NULL AND baseline_metric_value != 0 AND empirical_metric_unit = baseline_metric_unit THEN ROUND(empirical_metric_value / baseline_metric_value, 4) ELSE NULL END`) and `computed_delta_vs_baseline` (`NULL` when units differ).
  - Deterministic ordering: `ORDER BY sa.security_domain ASC, sa.asymmetry_role ASC, sa.evaluated_at DESC, sa.audit_id ASC`.

#### [NEW] `packages/cli/src/cyber-asymmetry.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `ecological-validity.ts` & `claim-auditor.ts`.
- Export pure functions + `analyzeCyberAsymmetry(dbPath)`:
  1. `summarizeByAsymmetryRole(rows)` — counts, maturity breakdown, real-world-incident counts, and evidence tiers per `asymmetry_role` with **explicit zero cross-unit pooled mean**.
  2. `buildCapabilityVelocityPanel(evalRows, fieldRow)` — live `bench/cybench` (`unguided` vs. `v1` separated) & `bench/exploitbench` (`v1`, flagging open-weight entrants) coupled to `field/cybersecurity` (`Formalization=5`, `RLVR=5`, `Wet-Lab=1`).
  3. `buildThreeClockSummary(rows)` — partitions Discovery/Exploit Synthesis, Automated Patching/Verification, and Enterprise/Legacy OT Deployment Latency clocks; computes `Window-of-Vulnerability` ratios strictly when day/hour-comparable pairs exist (never mixing `%` and `days`).
  4. `summarizeCyberRctsAndPolicy(rctRows, policyRows)` — live `domain_pillar = 'cybersecurity'` ecological studies + chronological `category = 'liability_law'` governance/insurability milestones split by `friction_domain` and `impact_direction`.
  5. `assessInsurabilityAndFreezeTests(rows, policyRows)` — structured neutral evidence ledger for Hypothesis 1 (*Cyber-Insurability Break*) and Hypothesis 2 (*Emergency Regulatory Freeze*) showing supporting and disconfirming rows side by side.
  6. Recursive `0` `NaN`/`Infinity` serialization guard.

#### [NEW] `packages/cli/test/cyber-asymmetry.test.ts`
- Pure unit tests: zero cross-unit pooling contract, same-unit ratio suppression when units mismatch, `Cybench` `unguided` vs. `v1` version separation, zero-denominator safety (`null`, never `Infinity`).
- Live SQLite integration tests: `v_security_threat_audits` `24–28` rows, 100% `cyber_offense_defense` (`0` rows in the other 7 domains), all 5 `asymmetry_role` strata populated (`>= 2` `dual_use_asymmetry`, `>= 4` on each of the other 4 roles), `cybersecurity` RCTs `>= 4`, `liability_law` policy events `>= 10`, protected policy view counts unchanged (`46/33/21/10/36`), `0` `NaN`/`Infinity`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Bump `expect(dbResult.viewsWritten.length).toBe(47)` → **`48`** (line `131`).
- Add `v_security_threat_audits.json` assertions (`24–28` rows, 100% `cyber_offense_defense`, `0` cross-unit ratios where units differ) and protected policy view counts (`46/33/21/10/36`).
- Add **Pass `4ae` negative validator tests** (all 7 invariants: dangling `target_model_id`, unpaired metric/unit, `pct > 100`, empty/duplicate `linked_blocker_ids`, raw exploit signature in prose, `evaluated_at < '2017-01-01'`, confirmed incident with `E5_STRUCTURAL_ESTIMATE`) and **Pass `4p` `liability_law` negative tests**.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:cyber [--json]` printing structured asymmetry summary, live `Cybench`/`ExploitBench` velocity, Three-Clock ratios, ecological cyber RCTs, and insurability/regulatory-freeze tests; update CLI help text.
- Add `"analyze:cyber": "bun packages/cli/src/index.ts analyze:cyber"` to `package.json`.

---

### Component 3 — Primary Sources, Multi-Table Data, 8-Section Monograph, Blockers/Mechanism Sync, Finding #61 & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse all existing canonical `source_id`s listed in Guardrails (`0` duplicates).
- Live-fetch & cache `~18–26` new `metadata_only` `PrimarySource` entries using **`src-cyber-*`** prefixes under `.cache/raw/cyber-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200 bytes; honest `content_sha256: null` on WAF-403/paywalled corporate reports; ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) covering: CISA KEV JSON feed & BOD 22-01, CIRCIA, NIST NVD/CVE stats, DARPA AIxCC Semifinals/Finals official stats, Google Project Zero / Big Sleep & CodeMender/OSS-Fuzz, Meta CyberSecEval 2/3 (`arXiv`), Stanford Cybench (`arXiv:2408.08926`), CVE-Bench/BountyBench (`arXiv`), Verizon DBIR / Mandiant M-Trends / VulnCheck (honest `null` SHA if WAF-gated), Lloyd's Market Bulletin `Y5381`, Marsh/Munich Re/Coalition cyber-insurance metrics, SEC Cybersecurity Disclosure Rule `88 FR 51896` (`federalregister.gov/api/v1/documents/...`), EU NIS2 (`2022/2555`), EU CRA (`2024/2847`), EU DORA (`2022/2554`), US EO `14144`, and cyber RCT papers (Microsoft Security Copilot SOC study, Sandoval `arXiv:2208.09727`, Pearce `arXiv:2108.09293`, plus any verified 2025–2026 cyber-operator study).
- Emit `1` `PrismaScreeningLog` (`76 → 77`) documenting identified/deduplicated/screened/excluded/included counts and WAF `null`-SHA disclosures.

#### [MODIFY] `data/audits/security-audits.jsonl`, `data/observations/real-world-rcts.jsonl` & `data/macro/policy-social-events.jsonl`
- **`security-audits.jsonl` (`0 → 24–28` rows, 100% `cyber_offense_defense`)**: all 5 `asymmetry_role` strata populated (`offense_capability >= 4`, `defense_capability >= 4`, `enterprise_baseline_latency >= 4`, `insurability_and_governance >= 4`, `dual_use_asymmetry >= 2`); every figure verbatim-verified from live SQLite or live-cached primary sources (swap or honestly mark `null` if any upstream metric cannot be verified — NEVER invent a figure).
- **`real-world-rcts.jsonl` (`42 → 46–48` rows)**: append `4–6` verbatim-verified `domain_pillar: 'cybersecurity'` rows (`field_id: 'field/cybersecurity'`), preserving all 42 `P4.24` rows byte-for-byte untouched.
- **`policy-social-events.jsonl` (`146 → 156–160` rows)**: append `10–14` chronological `category: 'liability_law'` events (`2021–2026`), preserving all 146 prior rows byte-for-byte untouched.

#### [NEW] `content/audits/cybersecurity-offense-defense-asymmetry.md`
- Complete 8-section SQLite-anchored monograph driven 100% by `bun run analyze:cyber --json` and `v_security_threat_audits`:
  1. **Executive Verdict — The Three-Clock Asymmetry**
  2. **Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules**
  3. **Live Offense Capability Trajectory (`Cybench`, `ExploitBench`, `Mythos`, `Gemini 4 Carbon` & `P2.15` Proliferation Lag)**
  4. **Automated Defense & Verification (`DARPA AIxCC`, `OSS-Fuzz`, `CodeMender`, `TAC`/`Daybreak`, `Mistral 5 Nano`)**
  5. **Legacy Infrastructure & Enterprise Patching Latency (`CISA KEV`, `NVD`, `MTTR` vs. `TTE`)**
  6. **Ecological Ground-Truth Cyber Studies (`domain_pillar = 'cybersecurity'`, `n = 4–6`)**
  7. **Cyber-Insurability Break vs. Emergency Regulatory Freeze Tests (`Lloyd's Y5381`, `SEC 8-K`, `NIS2`, `CRA`, `DORA`, `Glasswing`)**
  8. **Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs to `P4.27–P4.32`**

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich **`blk/adversarial-agentic-security`** (`5/5`) and **`blk/liability-insurability-trust`** (`4/5`) in `data/registries/blockers.yaml` (preserving YAML comments, keeping `13` blockers, deduped valid `source_ids` passing Pass `4v`).
- Enrich **`mech-open-weight-proliferation-security-asymmetry`** in `data/synthesis/mechanisms.yaml` (preserving YAML comments, keeping `6` mechanisms, deduped valid `source_ids`).
- Append Paper VIII **Finding #61** (`find-cybersecurity-three-clock-asymmetry-sandbox-saturation-legacy-mttr-and-insurability-bifurcation-2026`, `step_id: 'P4.26'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `rings: ['1A', '2', '3', '4']`, `paper_ids: ['paper_1', 'paper_3', 'paper_4', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`60 → 61`).
- Update `ATTRIBUTION.md` for new primary providers, `AGENTS.md` §5 (`47` SQL views / `48` JSON exports incl. `v_security_threat_audits`, `bun run analyze:cyber [--json]`) & §6 (verified `P4.26` quirks), and mark **`P4.26` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT security_domain, asymmetry_role, COUNT(*) AS n FROM v_security_threat_audits GROUP BY security_domain, asymmetry_role ORDER BY security_domain, asymmetry_role;"` *(expect `24–28`, 100% `cyber_offense_defense`, `0` in other 7 domains)*
   - `bun run query "SELECT domain_pillar, COUNT(*) AS n FROM v_ecological_ground_truth GROUP BY domain_pillar ORDER BY domain_pillar;"` *(expect `46–48` total, `cybersecurity >= 4`, `tier4 = 0`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM v_copyright_litigation_timeline) AS c_copy, (SELECT COUNT(*) FROM v_geopolitical_export_controls) AS c_geo, (SELECT COUNT(*) FROM v_supply_chain_disasters) AS c_dis, (SELECT COUNT(*) FROM v_antitrust_acquihire_rulings) AS c_anti, (SELECT COUNT(*) FROM v_grid_land_zoning_policy) AS c_grid, (SELECT COUNT(*) FROM policy_social_events WHERE category = 'liability_law') AS c_liab;"` *(expect `46 / 33 / 21 / 10 / 36 / 10–14`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM claim_audits) AS claims, (SELECT COUNT(*) FROM forecasts) AS fc, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings;"` *(expect `39 / 0 / 77 / 61`)*
   - `bun run analyze:cyber && bun run analyze:cyber --json` *(verify `0` `NaN`/`Infinity`, zero cross-unit pooled mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - **Defender-Advantage Steelman**: `DARPA AIxCC` automated patching at low per-patch cost, `Google Big Sleep` / `OSS-Fuzz` / `CodeMender` proactive pre-release vulnerability elimination, `Mistral 5 Nano` open defensive models, memory-safe Rust/hardware-enforced isolation, MFA/EDR curbing attritional ransomware loss ratios, and commercial cyber insurance markets stabilizing rather than collapsing.
   - **Attacker-Asymmetry Steelman**: `Cybench` `17.5% → 93.0%` jump, `ExploitBench` `47.4%` (`18.1%–18.4%` open-weight already live), `Claude Mythos` finding decades-old bugs, `4.3–14.7 mo` open-weight proliferation eroding closed `TAC`/`Project Glasswing` access gates, legacy enterprise/OT `MTTR` measured in weeks–months vs. hours-to-exploit, and `Lloyd's Y5381` systemic state-backed war exclusions shifting tail catastrophe risk onto uninsured balance sheets and sovereigns.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/cyber-asymmetry.test.ts packages/cli/test/ecological-validity.test.ts packages/cli/test/pipeline.test.ts`
2. **Phase 3 Offline Replay Isolation Check**:
   - `bun run sync ring1b-cards --offline --dry-run` *(MUST report `0` diffs confirming `src-cyber-*` & `infrastructure_non_ip` isolation)*
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.26): cyber offense-defense asymmetry ledger, Pass 4ae, View #47 & analyze:cyber" --branch auto/phases-4-8 --mode implement --unit phase_4_step_26 --step P4.26 --json`
