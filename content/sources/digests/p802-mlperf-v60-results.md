# MLCommons MLPerf Inference v6.0 Official Summary Results (summary_results.json)

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase8-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-p802-mlperf-v60-results` |
| **Kind** | `dataset` |
| **Authors / Organization** | MLCommons Inference Working Group |
| **Published** | `2026-04-01` |
| **Captured** | `2026-12-29T16:56:28.695Z` |
| **Canonical URL** | https://raw.githubusercontent.com/mlcommons/inference_results_v6.0/main/summary_results.json |
| **License SPDX** | `Apache-2.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `52fa813a27834e8de38eca9fd381688df1cf9cd95020d2bd9e951f6cc16384ae` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper) |

## Linked Canonical Observations

- **Total Linked Rows**: `6` (human_ai_bandwidth: `4`, synthesis_findings: `1`, cross_ring_mechanisms: `1`)

### Human-AI Bandwidth & Cognitive Prosthetic Benchmarks (`human_ai_bandwidth`)

- `bw-conscious-power-watts` (Whole human brain metabolic power vs. single NVIDIA GB300 GPU TGP (W)): category: `conscious_throughput`, human: `20 watts`, ai: `1400`, ratio: `70x`
- `bw-llm-gen-dsr1-gb300-gpu-bits` (DeepSeek-R1 MLPerf v6.0 1x GB300 interactive decode vs. reading bitrate (bits/s)): category: `llm_text_generation`, human: `40 bits_per_sec`, ai: `19145.65`, ratio: `478.6413x`
- `bw-llm-gen-llama405b-gb300-gpu-bits` (Llama-3.1-405B dense MLPerf v6.0 1x GB300 interactive decode (bits/s)): category: `llm_text_generation`, human: `40 bits_per_sec`, ai: `1402.91`, ratio: `35.0728x`
- `bw-llm-gen-gptoss120b-gb300-gpu-bits` (gpt-oss-120b sparse MoE MLPerf v6.0 1x GB300 interactive decode (bits/s)): category: `llm_text_generation`, human: `40 bits_per_sec`, ai: `51730.48`, ratio: `1293.262x`

### Paper X Synthesis Findings (`synthesis_findings`)

- `find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026` (`P8.02`, `E4_EMPIRICAL_FORENSIC`): Symbolic Bandwidth Asymmetry vs. Energy, Latency, Context-Fidelity, and Cache Bounds (29 Human-AI Benchmarks)

### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)

- `mech-evolutionary-recency-inverse-moravec-prosthetic` (`empirically_observed`): Evolutionary Recency Bottleneck and Inverse-Moravec Cognitive Prosthetic Loop

