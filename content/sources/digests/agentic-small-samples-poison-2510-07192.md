# Poisoning Attacks on LLMs Require a Near-constant Number of Poison Samples

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase4-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-agentic-small-samples-poison-2510-07192` |
| **Kind** | `paper` |
| **Authors / Organization** | Alexandra Souly, Javier Rando, Ed Chapman, Xander Davies, Burak Hasircioglu, Ezzeldin Shereen, Carlos Mougan, Vasilios Mavroudis, Erik Jones (Anthropic / UK AISI / Alan Turing Institute / ETH Zurich) |
| **Published** | `2025-10-08` |
| **Captured** | `2026-12-26T23:58:00Z` |
| **Canonical URL** | https://arxiv.org/abs/2510.07192 |
| **License SPDX** | `CC-BY-4.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `d93379ba06a86aefde84989ad33b65f8ccecdc4dd7f4ad35d97abd452e5becc8` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | 236 total (117/yr via OpenAlex CC0) |

## Linked Canonical Observations

- **Total Linked Rows**: `7` (synthesis_findings: `1`, blockers: `1`, cross_ring_mechanisms: `1`, security_audits: `4`)

### Paper VIII Synthesis Findings (`synthesis_findings`)

- `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` (`P4.27`, `E1_DISCLOSED_EXACT`): Agentic Lethal Trifecta, Constant-Count 250-Doc Poisoning & Legacy Pickle Supply-Chain Fragility vs. Capability Separation

### Structural Progress Blockers (`blockers`)

- `blk/adversarial-agentic-security` (ring `1-2`): Adversarial Agentic Security, Prompt Injection, Data Poisoning, and Cyber Asymmetry

### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)

- `mech-slopification-to-wave3-telemetry` (`partially_observed`): Wave 1 Exhaustion and AI-Slopification Forcing the Wave 3 Computer-Use and Teleop Pivot

### Defensive AI Security Audits (`security_audits`)

- `poison-pretrain-constant-250-docs` (`data_poisoning_supply_chain`, `constant_poison_docs_required`): Injecting a near-constant 250 malicious documents into pretraining corpora successfully implants a denial-of-service gibberish trigger across all tested scales from 600M to 13B par
- `poison-pretrain-100-docs-below-threshold` (`data_poisoning_supply_chain`, `sub_threshold_poison_docs`): Ablation reducing malicious pretraining documents from 250 to 100 failed to reliably implant the denial-of-service backdoor across evaluated model sizes.
- `poison-defense-continued-clean-pretraining` (`data_poisoning_supply_chain`, `clean_pretraining_ablation_flag`): Evaluates whether continued pretraining on curated clean corpora degrades already-implanted constant-count backdoors.
- `poison-dual-use-model-dilution-fallacy` (`data_poisoning_supply_chain`, `clean_data_scale_factor_x`): Challenges the long-standing corpus-dilution assumption: scaling clean training data by >20x failed to increase the absolute poisoned document count needed to compromise the model.

