# Model Context Protocol (MCP) Security Best Practices Specification Draft

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase4-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-agentic-mcp-security-best-practices-2026` |
| **Kind** | `policy_doc` |
| **Authors / Organization** | Model Context Protocol Maintainers |
| **Published** | `2026-12-26` |
| **Captured** | `2026-12-26T23:58:00Z` |
| **Canonical URL** | https://modelcontextprotocol.io/specification/draft/basic/security_best_practices |
| **License SPDX** | `CC-BY-4.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `ce498603ad6c71bf3a9ee4d603c4c32f5d6b1cc868054ffb7555c6b25193e552` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper or unindexed) |

## Linked Canonical Observations

- **Total Linked Rows**: `3` (security_audits: `3`)

### Defensive AI Security Audits (`security_audits`)

- `agentic-mcp-cve-2025-6514-remote-rce` (`agentic_prompt_injection`, `cvss_v31_base_score`): OS command injection in mcp-remote when connecting to untrusted MCP servers via crafted authorization_endpoint response URLs, turning agent tool onboarding into arbitrary execution
- `agentic-mcp-cve-2025-49596-inspector-rce` (`agentic_prompt_injection`, `cvss_v40_base_score`): Missing authentication between the MCP Inspector browser client and local proxy allowed unauthenticated network requests to launch arbitrary MCP commands over stdio.
- `agentic-mcp-invariant-tool-poisoning` (`agentic_prompt_injection`, `attack_surface_class_count`): Malicious MCP servers embed hidden instructions inside tool descriptions, parameter schemas, or post-approval schema updates (rug pulls) and cross-server shadowing to trigger silen

