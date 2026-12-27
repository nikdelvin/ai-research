# Hugging Face Safetensors Documentation

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase4-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-agentic-hf-safetensors-docs-2026` |
| **Kind** | `policy_doc` |
| **Authors / Organization** | Hugging Face |
| **Published** | `2026-12-26` |
| **Captured** | `2026-12-26T23:58:00Z` |
| **Canonical URL** | https://huggingface.co/docs/safetensors/en/index |
| **License SPDX** | `Apache-2.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `f57a482523ace432b15ed79a64203f5a171f3bc1b6a033a9b707be66046f51c1` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper or unindexed) |

## Linked Canonical Observations

- **Total Linked Rows**: `5` (synthesis_findings: `1`, cross_ring_mechanisms: `1`, security_audits: `3`)

### Paper VIII Synthesis Findings (`synthesis_findings`)

- `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` (`P4.27`, `E1_DISCLOSED_EXACT`): Agentic Lethal Trifecta, Constant-Count 250-Doc Poisoning & Legacy Pickle Supply-Chain Fragility vs. Capability Separation

### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)

- `mech-open-weight-proliferation-security-asymmetry` (`empirically_observed`): Three-Stage Open-Weight Proliferation Lag vs. Asymmetric Cyber and Cognitive Security Risk

### Defensive AI Security Audits (`security_audits`)

- `poison-pickle-hf-prevalence-44-9pct` (`data_poisoning_supply_chain`, `popular_models_using_pickle_pct`): Quantifies lingering reliance on Python pickle serialization (which executes arbitrary code on load) among popular open-weight ML repositories on Hugging Face.
- `poison-defense-pickleball-policy-loader` (`data_poisoning_supply_chain`, `malicious_examples_rejected_pct`): Derives library-specific allowlist policies statically and enforces them dynamically at load time as a drop-in pickle replacement, blocking arbitrary function invocation.
- `poison-defense-hf-safetensors-zero-copy` (`data_poisoning_supply_chain`, `hub_malware_scan_file_ceiling_gb`): Non-executable zero-copy tensor format replaces arbitrary Python object deserialization, paired with automated Hub malware scanning on every repository file below 2 GB.

