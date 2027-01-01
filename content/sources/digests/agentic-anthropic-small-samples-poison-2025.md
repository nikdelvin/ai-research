# A small number of samples can poison LLMs of any size

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase4-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-agentic-anthropic-small-samples-poison-2025` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Anthropic, UK AI Security Institute, and The Alan Turing Institute |
| **Published** | `2025-10-09` |
| **Captured** | `2026-12-26T23:58:00Z` |
| **Canonical URL** | https://www.anthropic.com/research/small-samples-poison |
| **License SPDX** | `All-Rights-Reserved` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `1e33a4e5bd47a5c6312191c27fb22f221f807083935b2c8ecb0f2ae4075571c3` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper or unindexed) |

## Linked Canonical Observations

- **Total Linked Rows**: `3` (security_audits: `3`)

### Defensive AI Security Audits (`security_audits`)

- `poison-pretrain-constant-250-docs` (`data_poisoning_supply_chain`, `constant_poison_docs_required`): Injecting a near-constant 250 malicious documents into pretraining corpora successfully implants a denial-of-service gibberish trigger across all tested scales from 600M to 13B par
- `poison-pretrain-100-docs-below-threshold` (`data_poisoning_supply_chain`, `sub_threshold_poison_docs`): Ablation reducing malicious pretraining documents from 250 to 100 failed to reliably implant the denial-of-service backdoor across evaluated model sizes.
- `poison-dual-use-model-dilution-fallacy` (`data_poisoning_supply_chain`, `clean_data_scale_factor_x`): Challenges the long-standing corpus-dilution assumption: scaling clean training data by >20x failed to increase the absolute poisoned document count needed to compromise the model.

