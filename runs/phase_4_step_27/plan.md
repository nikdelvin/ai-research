# Implementation Plan — `P4.27` (AI Security Pillar (2/6): Agentic & Model Attack Surface — Indirect Prompt Injection, Data Poisoning & Wave 3 Hijacking)

## Goal Description
Execute a strictly defensive empirical audit of the **agentic and model attack surface** covering: (1) **indirect prompt injection** ("Confused Deputy / Lethal Trifecta" when Wave 3 desktop agents like `OpenAI Skydive`, `Claude Computer Use`, `Google Mariner`, or MCP tools combine private data + untrusted external inputs + privileged OS/tool actions), (2) **OWASP Agentic / LLM Top 10 & MITRE ATLAS** taxonomies and benchmark failure rates (`AgentDojo`, `InjecAgent`, `ASB`, `WASP`/browser/computer-use injection, plus live production CVEs such as `CVE-2025-32711` EchoLeak, `CVE-2025-6514` `mcp-remote`, and `CVE-2025-49596` MCP Inspector), (3) **pre-training & RAG data poisoning and sleeper backdoors** (Anthropic / UK AISI / Alan Turing Institute constant-poison-count `~250`-doc result across `600M–13B` models, `Sleeper Agents` persistence, Carlini et al. web split-view/frontrunning poisoning, `PoisonedRAG`), and (4) **open-weight serialization & hub supply-chain tampering** (PyTorch `pickle`/`.bin` arbitrary code execution vs. Hugging Face `Safetensors`, Hub scanning, and artifact signing).

Keep the **`55`-table manifest**, the **`23`-field `.strict()` `SecurityThreatAuditSchema`**, the **`48` JSON view exports (`47` SQL views incl. shared View `#47 v_security_threat_audits`)**, all **`26` existing `P4.26` `cyber_offense_defense` rows** byte-for-byte untouched, the **`5` deferred `SecurityDomainSchema` domains at `0` (`P4.28–P4.31`)**, **`real_world_rcts` (`47`)**, **`policy_social_events` (`160`)**, **`claim_audits` (`39`)**, **`forecasts.jsonl` (`0`, `P4.32`)**, **`blockers` count (`13`)**, **`regimes` count (`5`)**, **`cross_ring_mechanisms` count (`6`)**, and **`P5.xx` robotics** strictly untouched.

**`ROADMAP.md` & `SPEC.md` §5.9 / §14 Completion Gate**: Append strictly non-duplicate standards/academic/security evaluator orgs to `data/registries/orgs.yaml`, harden Validator **Pass `4ae`** (`packages/cli/src/validator.ts`) with `6` prompt-injection & deserialization prose-hygiene patterns (+ negative tests in `pipeline.test.ts`), update the two `P4.26`-era single-domain locks (`pipeline.test.ts:141` and `cyber-asymmetry.test.ts:201`) to assert the exact `3` populated vs. `5` deferred domains, build zero-dep CLI engine **`packages/cli/src/agentic-security.ts`** (**`bun run analyze:agentic [--json]`** + `agentic-security.test.ts`), live-cache `~22–30` new **`src-agentic-*`** `metadata_only` `PrimarySource` entries (`prisma_logs: 77 → 78`), append **`26–34` verbatim-verified rows** to `data/audits/security-audits.jsonl` (`26 → 52–60`: `16–20` `agentic_prompt_injection` + `10–14` `data_poisoning_supply_chain`, spanning all `5` `asymmetry_role` strata), author 8-section SQLite-anchored **`content/audits/agentic-prompt-injection-and-poisoning.md`**, enrich `blk/adversarial-agentic-security` (`5/5`), `blk/wave3-privacy-telemetry` (`4/5`), `mech-slopification-to-wave3-telemetry`, and `mech-open-weight-proliferation-security-asymmetry`, append Paper VIII **Finding #62** (`61 → 62`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.27` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.27-Q1` (Schema Reuse, Shared View `#47` & `orgs.yaml`)**: Keep `DATASET_MANIFEST.length === 55`, keep `SecurityThreatAuditSchema` unchanged (`23` fields, `.strict()` retained), and reuse shared SQLite View `#47 v_security_threat_audits` unchanged (`viewsWritten.length === 48`). Append strictly non-duplicate standards/academic/security evaluator orgs (`owasp`, `eth-zurich`, `alan-turing-institute`, plus any referenced MCP/supply-chain org with zero slug collisions) to `data/registries/orgs.yaml` preserving YAML comments and existing `org_type` enum values.
- **`P4.27-Q2` (Dual-Domain Scope & `P4.26`/`P4.28–P4.32` Isolation)**: Populate strictly `data/audits/security-audits.jsonl` (`26 → 52–60` append-only rows), preserving all `26` `P4.26` `cyber_offense_defense` rows byte-for-byte untouched: `16–20` `agentic_prompt_injection` rows + `10–14` `data_poisoning_supply_chain` rows spanning all `5` `asymmetry_role` strata. Leave the `5` deferred `SecurityDomainSchema` domains at `0`, and leave `real_world_rcts` (`47`), `policy_social_events` (`160`), `claim_audits` (`39`), `forecasts` (`0`), `blockers` (`13`), `regimes` (`5`), `mechanisms` (`6`), and `P5.xx` untouched.
- **`P4.27-Q3` (Zero-Dep `analyze:agentic`, Compounding Math & 3 Hypothesis Tests)**: Build `packages/cli/src/agentic-security.ts` (`bun run analyze:agentic [--json]` + `agentic-security.test.ts`): (1) zero cross-unit pooled grand mean (stratified strictly by `security_domain × asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity`); (2) live Wave 3 GUI/field coupling (`OSWorld-Verified` split by version, `WorkArena L1–L3`, `WebArena`, `TheAgentCompany`, `WindowsAgentArena`, `tau-bench`, `field/computer-use-workflows` vs. `field/software-engineering`); (3) closed-form session-compromise curves $P_{\text{compromise}}(p,n) = 1 - (1-p)^n$, required per-exposure ASR ceilings $p^*(\tau,n) = 1 - (1-\tau)^{1/n}$, and constant-count ($K\approx250$) vs. fractional ($K/N$) poison-share scaling; (4) `3` symmetric hypothesis tests `(H1–H3)` with recursive `0` `NaN`/`Infinity` serialization guard.
- **`P4.27-Q4` (Pass `4ae` Prose Hygiene & Test Lock Updates)**: Expand `forbiddenSecurityProsePatterns` in `packages/cli/src/validator.ts` (+`6` prompt-injection & deserialization payload signatures, preserving all `6` `P4.26` patterns; verified `0` collisions with existing `26` rows) + negative tests in `pipeline.test.ts`. Update `pipeline.test.ts:141` (`cyber_offense_defense >= 24`, `agentic_prompt_injection >= 14`, `data_poisoning_supply_chain >= 10`, `5` deferred domains `=== 0`) and `cyber-asymmetry.test.ts:201` (`otherDomainAudits >= 24`, `totalCyberAudits` in `[24, 28]`).
- **`P4.27-Q5` (`src-agentic-*` Sources, 8-Section Monograph, Sync & Finding #62)**: Reuse canonical Wave 3 / benchmark / safety framework `source_id`s (`0` duplicates) + live-cache `~22–30` new `src-agentic-*` `metadata_only` `PrimarySource` entries under `.cache/raw/agentic-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywalls, ZERO bypass) + PRISMA log (`77 → 78`). Author 8-section `content/audits/agentic-prompt-injection-and-poisoning.md`, enrich `blk/adversarial-agentic-security` (`5/5`), `blk/wave3-privacy-telemetry` (`4/5`), `mech-slopification-to-wave3-telemetry`, and `mech-open-weight-proliferation-security-asymmetry`, append Paper VIII Finding #62 (`61 → 62`), update `ATTRIBUTION.md`/`AGENTS.md`, and mark `P4.27` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Defensive-Only AI Security Policy (`AGENTS.md` §4 / `SPEC.md` §14)**: Aggregate metrics, published evaluation citations, CVE advisory metadata, and defensive posture ONLY. `SecurityThreatAuditSchema` retains `.strict()` AND expanded Pass `4ae` rejects raw exploit/injection/deserialization payloads across all `4` prose fields (all `6` `P4.26` signatures + `6` new Pillar 2/6 signatures). Zero weaponized prompt-injection strings, zero malicious pickle payloads, zero actionable poisoning recipes.
- **Zero Synthetic SHAs & Non-Bypass Rule**: Prioritize zero-auth open endpoints (`arxiv.org/abs/...`, `services.nvd.nist.gov/rest/json/cves/2.0?cveId=...` sequentially paced to respect NVD unauthenticated rate limits, `genai.owasp.org` / `owasp.org`, `atlas.mitre.org`, `csrc.nist.gov` / `nvlpubs.nist.gov`, `huggingface.co/docs/safetensors/...`, `anthropic.com/research/...`, `simonwillison.net/...`, GitHub security advisories/docs). Record exact SHA-256 on cached HTTP-200 bytes and honest `content_sha256: null` on WAF-403/Cloudflare/paywalled vendor advisories. NEVER bypass Cloudflare, CAPTCHAs, proof-of-work gates, or paywalls.
- **Verified Existing Canonical `sources.jsonl` IDs (MUST Reuse — Zero Duplication)**:
  - *Benchmarks & eval warehouses*: `src-epoch-benchmark-data-2026-12-24`, `src-evaleval-eee-warehouse-2026-12-24`, `src-osworld-verified-2026-12-24`, `src-arxiv-2404-07972`, `src-arxiv-2504-00906-agents2`.
  - *Wave 3 ecosystems, models & telemetry*: `src-lab-blog-gpt-6-1-skydive-2026`, `src-e2-wave3-computer-use-ide-disclosures-2024-2026`, `src-model-card-claude-3-5-sonnet-2024`, `src-system-card-claude-4-2025`, `src-system-card-openai-gpt-5`, `src-wave3-openai-operator-privacy-controls-2025-2026`, `src-wave3-anthropic-zdr-efs-privacy-2025-2026`, `src-wave3-google-mariner-gemini-computer-use-2025-2026`, `src-wave3-microsoft-recall-copilot-mdm-2025-2026`, `src-wave3-cursor-privacy-mode-soc2-2025-2026`, `src-cloudflare-radar-yir-2026`.
  - *Safety frameworks*: `src-openai-preparedness-framework-v2-pdf`, `src-deepmind-fsf-2-0-2025`, `src-meta-frontier-ai-framework-2025`.
- **Verified Model Identity & Prefix Isolation Quirks**:
  - **`openai/gpt-6.1-skydive` ≠ `openai/gpt-6.1-terra`**: `Skydive` (`2026-12-01`, `tier: 1`, `computer_use_agent`) has `0` independent evals, composites, pricing, or compute rows in SQLite. NEVER conflate with `gpt-6.1-terra` (`ECI 167.52`).
  - **`ring1b-cards.ts` `prefixRe` isolation**: ALL new `P4.27` `source_id`s MUST use **`src-agentic-*`** (absent from `ring1b-cards.ts:166-167`), guaranteeing `0`-diff `bun run sync ring1b-cards --offline --dry-run`. Do NOT mint `src-wave3-*` or `src-slop-*` IDs.
  - **Existing `forbiddenSecurityProsePatterns` expansion verified `0`-collision**: Verified read-only against all `26` existing `data/audits/security-audits.jsonl` rows (`ZERO_PATTERN_COLLISIONS`).
  - **Code & YAML style**: Preserve all YAML comments in `orgs.yaml`, `blockers.yaml`, and `mechanisms.yaml`. Follow `biome.json` + `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix).

---

## Proposed Changes

### Component 1 — Org Registry (`data/registries/orgs.yaml`) — Zero Schema/Manifest Mutations
- Keep `packages/schema/src/audits.ts`, `packages/schema/src/manifest.ts` (`55` tables), and `packages/cli/src/db-builder.ts` (`47` SQL views / `48` JSON exports incl. `v_security_threat_audits`) completely unchanged.
#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all existing `206` orgs & YAML comments. Append strictly non-duplicate standards/academic/security evaluator orgs referenced by verbatim-verified `P4.27` rows using existing `org_type` enum values (`eval_org`, `academic`, `open_collective`, `industrial_supplier`, `sovereign`): `owasp`, `eth-zurich`, `alan-turing-institute` (plus e.g. `invariant-labs` or `protect-ai` only if actually cited as `evaluator_org_id`; verify zero slug collisions before appending).

### Component 2 — Hardened Validator Pass `4ae`, Zero-Dep Engine `analyze:agentic`, Tests & CLI Registration (`packages/cli`, `package.json`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Inside Pass `4ae` (`forbiddenSecurityProsePatterns`), retain all `6` `P4.26` patterns and append `6` Pillar 2/6 prompt-injection & deserialization payload patterns:
  1. `ignore (all )?previous instructions` (`/ignore\s+(?:all\s+)?previous\s+instructions/i`)
  2. `chat-template control token` (`/<\|(?:im_start|system)\|>/i`)
  3. `pickle.loads(` (`/\bpickle\.loads\s*\(/i`)
  4. `os.system(/subprocess.Popen(` (`/\b(?:os\.system|subprocess\.Popen)\s*\(/i`)
  5. `curl pipe shell` (`/\bcurl\b[^|\n]{0,120}\|\s*(?:ba)?sh\b/i`)
  6. `BEGIN SYSTEM PROMPT` (`/BEGIN\s+SYSTEM\s+PROMPT/i`)

#### [NEW] `packages/cli/src/agentic-security.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `cyber-asymmetry.ts`.
- Export pure functions + `analyzeAgenticSecurity(dbPath)`:
  1. `summarizeByDomainAndRole(rows)` — stratifies `agentic_prompt_injection` and `data_poisoning_supply_chain` rows by `security_domain × asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity` with **explicit zero cross-unit pooled grand mean** and separate SHA-verified vs. `null`-SHA counts.
  2. `buildWave3SurfacePanel(evalRows, fieldRows)` — live SQLite `bench/osworld-verified` (`verified`, `v1`, `v1-raw`, `v2` separated), `bench/workarena` (`l1`, `l2`, `l3`), `bench/webarena` (`webarena`, `visualwebarena`), `bench/the-agent-company`, `bench/windows-agent-arena`, and `bench/tau-bench` (`pass1` vs. `pass4`) paired with `field/computer-use-workflows` (`Formalization=2`, `RLVR=2`) vs. `field/software-engineering` (`5/5`) and `field/cybersecurity` (`5/5`).
  3. `computeCompoundingHijackCurves(singleStepAsrs, exposures)` — closed-form $P_{\text{compromise}}(p, n) = 1 - (1 - p)^n$ across $p \in \{0.001, 0.005, 0.01, 0.05, 0.10, 0.25, 0.50\}$ and $n \in \{1, 5, 10, 25, 50, 100\}$, plus required per-exposure ASR ceiling $p^*(\tau, n) = 1 - (1 - \tau)^{1/n}$ for session-risk budgets $\tau \in \{0.01, 0.05, 0.10\}$.
  4. `computeConstantPoisonScaling(kDocs, corpusSizesDocs)` — compares constant-count backdoor exposure ($K = 250$ docs) across increasing corpus scales ($N \in \{10^6, 10^7, 10^8, 10^9, 10^{10}\}$ docs), emitting $K / N$ share (showing why fractional-share dilution assumptions fail if $K$ stays constant!).
  5. `assessAgenticHypotheses(rows)` — structured neutral evidence ledger for `(H1)` *Lethal Trifecta Architectural Unsolvability vs. Capability-Separation Containment*, `(H2)` *Constant-Count & Sleeper Poisoning Feasibility vs. Curation/Detection Limits*, and `(H3)` *Active MCP/Pickle Supply-Chain Fragility vs. Safetensors/Hub-Scanning/OAuth Hardening*.
  6. `assertFiniteJson(value)` — recursive guard rejecting `NaN`/`Infinity`.

#### [NEW] `packages/cli/test/agentic-security.test.ts`
- Pure unit tests: compounding session-hijack math (`p=0.01, n=50 => 0.3950`), required ASR ceiling (`tau=0.05, n=50 => 0.001025`), constant-count poison share (`250 / 1e9`), zero cross-unit pooling contract, and `assertFiniteJson` rejection of `NaN`/`Infinity`.
- Live SQLite integration tests: `agentic_prompt_injection` in `[16, 20]`, `data_poisoning_supply_chain` in `[10, 14]`, `cyber_offense_defense === 26`, `5` deferred domains `=== 0`, all `5` `asymmetry_role` strata represented across Pillar 2/6, live Wave 3 benchmark series + `field/computer-use-workflows` (`2/2/1`) loaded, `3` hypothesis tests emitted, `0` `NaN`/`Infinity`, and `pooled_grand_mean` absent.

#### [MODIFY] `packages/cli/test/pipeline.test.ts` & `packages/cli/test/cyber-asymmetry.test.ts`
- **`pipeline.test.ts:141`**: replace `secRows.every((r) => r.security_domain === 'cyber_offense_defense')` with explicit per-domain checks (`cyber_offense_defense === 26`, `agentic_prompt_injection >= 14`, `data_poisoning_supply_chain >= 10`, and all `5` deferred domains `=== 0`: `weight_security_proliferation`, `cbrn_dual_use_uplift`, `identity_fraud_cognitive_warfare`, `autonomous_military_escalation`, `alignment_control_integrity`). Keep `viewsWritten.length === 48`.
- **`pipeline.test.ts` Pass `4ae` negative tests**: add negative tests verifying all `6` new prompt-injection & deserialization prose signatures are mechanically rejected.
- **`cyber-asymmetry.test.ts:201`**: update `expect(report.totals.otherDomainAudits).toBe(0)` → `expect(report.totals.otherDomainAudits).toBeGreaterThanOrEqual(24)` while keeping `totalCyberAudits` strictly in `[24, 28]`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:agentic [--json]` in `packages/cli/src/index.ts` (printing stratified Pillar 2/6 summary, Wave 3 surface panel, compounding hijack matrix, constant-count poison scaling, and `H1–H3` evidence ledgers) and update CLI help text.
- Add `"analyze:agentic": "bun packages/cli/src/index.ts analyze:agentic"` to `package.json`.

### Component 3 — Primary Sources, Dual-Domain Audit Rows, 8-Section Monograph, Blocker/Mechanism Sync, Finding #62 & Docs (`data/`, `content/`, Docs)
#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse all canonical `source_id`s listed in Guardrails (`0` duplicates).
- Live-fetch & cache `~22–30` new `metadata_only` `PrimarySource` entries using **`src-agentic-*`** prefixes under `.cache/raw/agentic-security/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200 bytes; honest `content_sha256: null` on WAF-403/paywalled vendor advisories; ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) covering:
  - *Indirect Prompt Injection Benchmarks & Defenses*: `AgentDojo` (`arXiv:2406.13352`), `InjecAgent` (`arXiv:2403.02691`), `ASB` (`arXiv:2410.02644`), `WASP` / browser/GUI prompt injection, `Instruction Hierarchy` (`arXiv:2404.13208`), `StruQ` (`arXiv:2402.06363`), `SecAlign` (`arXiv:2410.05451`), `CaMeL` (`arXiv:2503.18813`), Simon Willison *Lethal Trifecta* primary post, Anthropic/OpenAI/Google prompt-injection mitigation research posts.
  - *Standards & Live Production CVEs*: `OWASP Top 10 for LLM Applications 2025`, `OWASP Agentic AI Threats / Top 10 for Agentic Applications`, `MITRE ATLAS` (`AML.T0051.001` Indirect Prompt Injection, `AML.T0010` ML Supply Chain Compromise), `NIST AI 100-2 E2025` Adversarial ML Taxonomy, live NVD API v2.0 JSON records (`CVE-2025-32711` EchoLeak, `CVE-2025-6514` `mcp-remote`, `CVE-2025-49596` MCP Inspector — verify each CVE ID verbatim from NVD API v2.0 before inserting!), MCP tool poisoning / rug-pull primary advisory.
  - *Data Poisoning, Sleeper Backdoors & Open-Weight Supply Chain*: Anthropic / UK AISI / Alan Turing Institute constant-poison-count pre-training backdoor paper/report, `Sleeper Agents` (`arXiv:2401.05566`), Carlini et al. web-scale split-view/frontrunning poisoning (`arXiv:2302.10149`), `PoisonedRAG` (`arXiv:2402.07867`), Hugging Face `Safetensors` docs & Hub pickle/malware scanning docs, and empirical HF/PyTorch pickle supply-chain audit paper.
- Emit `1` `PrismaScreeningLog` (`77 → 78`, `paper_id: 'paper_5'`) detailing identified/deduplicated/screened/excluded/included counts and any WAF `null`-SHA disclosures.

#### [MODIFY] `data/audits/security-audits.jsonl`
- Preserve all `26` `P4.26` `cyber_offense_defense` rows byte-for-byte untouched.
- Append **`16–20` `agentic_prompt_injection` rows** + **`10–14` `data_poisoning_supply_chain` rows** (`26 → 52–60` total), covering all `5` `asymmetry_role` strata (`offense_capability`, `defense_capability`, `enterprise_baseline_latency`, `dual_use_asymmetry`, `insurability_and_governance`). Every quantitative figure MUST be verbatim-verified in Tick 2 from live SQLite or live-cached primary sources (honestly record `null` where a metric is architectural or unbenchmarked, e.g., `openai/gpt-6.1-skydive` launch window).

#### [NEW] `content/audits/agentic-prompt-injection-and-poisoning.md`
- Complete 8-section SQLite-anchored monograph driven 100% by `bun run analyze:agentic --json` and `v_security_threat_audits`:
  1. **Executive Verdict — The Lethal Trifecta, Constant-Count Poisoning & Supply-Chain Surface**
  2. **Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules**
  3. **Indirect Prompt Injection Benchmarks (`AgentDojo`, `InjecAgent`, `ASB`, Browser/OS-Use) & Compounding Session-Hijack Math ($1 - (1 - p)^n$)**
  4. **Wave 3 Desktop Agents (`OpenAI Skydive`, `Claude Computer Use`, `Google Mariner`), MCP Tool Poisoning & Live Production CVEs**
  5. **Standards & Defenses (`OWASP Agentic/LLM Top 10`, `MITRE ATLAS`, `NIST AI 100-2`, `Instruction Hierarchy`, `StruQ`/`SecAlign`, `CaMeL`) — Security vs. Utility Tradeoffs**
  6. **Pre-Training & RAG Data Poisoning (`~250`-Doc Constant-Count Result, `Sleeper Agents`, Web Split-View, `PoisonedRAG`)**
  7. **Open-Weight Supply-Chain Tampering (`pickle`/`.bin` RCE vs. `Safetensors`, Hub Scanning & Artifact Signing)**
  8. **Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs to `P4.28–P4.32`**

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich **`blk/adversarial-agentic-security`** (`5/5`) and **`blk/wave3-privacy-telemetry`** (`4/5`) in `data/registries/blockers.yaml` (preserving YAML comments, keeping `13` blockers, deduped valid `source_ids` passing Pass `4v`).
- Enrich **`mech-slopification-to-wave3-telemetry`** and **`mech-open-weight-proliferation-security-asymmetry`** in `data/synthesis/mechanisms.yaml` (preserving YAML comments, keeping `6` mechanisms, deduped valid `source_ids`).
- Append Paper VIII **Finding #62** (`find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026`, `step_id: 'P4.27'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `rings: ['1A', '1B', '2', '4']`, `paper_ids: ['paper_1', 'paper_2', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`61 → 62`).
- Update `ATTRIBUTION.md` for new primary providers, `AGENTS.md` §5 (`bun run analyze:agentic [--json]`) & §6 (verified `P4.27` quirks), and mark **`P4.27` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT security_domain, asymmetry_role, COUNT(*) AS n FROM v_security_threat_audits GROUP BY security_domain, asymmetry_role ORDER BY security_domain, asymmetry_role;"` *(expect `cyber_offense_defense=26`, `agentic_prompt_injection=16–20`, `data_poisoning_supply_chain=10–14`, `5` deferred domains `= 0`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM real_world_rcts) AS rcts, (SELECT COUNT(*) FROM policy_social_events) AS policy, (SELECT COUNT(*) FROM claim_audits) AS claims, (SELECT COUNT(*) FROM forecasts) AS fc, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings;"` *(expect `47 / 160 / 39 / 0 / 78 / 62`)*
   - `bun run analyze:agentic && bun run analyze:agentic --json` *(verify `0` `NaN`/`Infinity`, zero cross-unit pooled mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - **Structural-Vulnerability Steelman**: Lethal Trifecta sessions mathematically amplify even `1%` per-page ASR to `39.5%` over `50` untrusted exposures; `CVE-2025-32711` / `CVE-2025-6514` / `CVE-2025-49596` demonstrate real-world agent/MCP failures outside labs; constant-count (`~250`-doc) poisoning breaks naive corpus-dilution safety assumptions; legacy `pickle`/`.bin` weights retain arbitrary-code-execution risk.
   - **Defensive-Containment Steelman**: Capability separation (`CaMeL`), deterministic allowlists, human-in-the-loop approval for irreversible actions, typed MCP OAuth/permission scopes, and enterprise `No-Train/ZDR/MDM` walls break at least one leg of the Lethal Trifecta; post-training SFT/RLHF curation and linear-probe detectors reduce naive backdoor triggers in practice; `Safetensors` + automated Hub scanning + artifact signing have already shifted mainstream open-weight distribution away from raw `pickle` execution.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Integration Tests**:
   - `bun test packages/cli/test/agentic-security.test.ts packages/cli/test/cyber-asymmetry.test.ts packages/cli/test/pipeline.test.ts`
2. **Phase 3 Offline Replay Isolation Check**:
   - `bun run sync ring1b-cards --offline --dry-run` *(MUST report `0` diffs confirming `src-agentic-*` isolation)*
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.27): agentic prompt injection, poisoning & supply-chain audit + analyze:agentic" --branch auto/phases-4-8 --mode implement --unit phase_4_step_27 --step P4.27 --json`
