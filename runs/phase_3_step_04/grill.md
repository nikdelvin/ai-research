# `/grill-me` Design Interrogation — `P3.04` (`phase_3_step_04`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_04.md`
- **Phase / Unit**: Phase `3` · `P3.04` (`[DATA]`) — Ingest Software Heritage Counters, GitHub/GitLab Scale & Stack Exchange Human Q&A Influx Collapse
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.04`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget
- **Question**: How should stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget (~283 remaining requests today out of 300/day)?
- **Options Considered**:
  - `(Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly Stack Overflow answers (2015-Q1 to 2026-Q3 plus 2026-10/11 = 49 reqs) + Annual cross-domain controls across 4 sibling sites (math, physics, security, cooking, 2015-2026 = 48 reqs) + 5 site /info snapshots = 245 requests (fits cleanly inside today's ~283 anonymous quota and proves the Code > Security > Math > Physics > Cooking collapse gradient)` **[CHOSEN]**
  - `Quarterly resolution 2015-2021 + Monthly resolution 2022-2026 for Stack Overflow questions AND answers (~175 reqs) + Annual 2015-2026 across 4 sibling sites (48 reqs) + 5 /info = ~228 requests (full monthly Q+A detail around the Nov 2022 ChatGPT inflection with wider quota margin)`
  - `Stack Overflow questions only (2015-01 to 2026-11 = 143 reqs) + quarterly answers (48 reqs) + 1 /info = 192 requests (skip sibling control communities)`
- **Chosen Option**: (Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly Stack Overflow answers (2015-Q1 to 2026-Q3 plus 2026-10/11 = 49 reqs) + Annual cross-domain controls across 4 sibling sites (math, physics, security, cooking, 2015-2026 = 48 reqs) + 5 site /info snapshots = 245 requests (fits cleanly inside today's ~283 anonymous quota and proves the Code > Security > Math > Physics > Cooking collapse gradient)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/software-heritage.ts`, `packages/pipeline/src/adapters/stack-exchange.ts`, `data/corpora/field-token-stock.jsonl`, `data/geopolitics/sociology-indicators.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw
- **Question**: How should we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw Stack Exchange Q&A counts, normalized collapse indices across 5 communities, and GitHub's 2017-2026 annual public repo surge?
- **Options Considered**:
  - `(Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'physics.stackexchange', 'security.stackexchange', 'cooking.stackexchange', 'github') and 3 explicit count metrics ('human_qa_questions_count', 'human_qa_answers_count', 'public_code_repos_created') to SociologyIndicatorSchema alongside 'human_qa_influx_index' (2022 baseline = 100), keeping 100% backward compatibility with P3.06 Cloudflare Radar` **[CHOSEN]**
  - `Keep SociologyIndicatorSchema enum strictly unchanged (emit only 'human_qa_influx_index' with platform encoded inside unit, e.g., 'index_2022_10_100_stackoverflow', omitting raw question/answer and GitHub annual repo counts from sociology_indicators)`
  - `Add optional nullable segment only, keeping metric_name restricted to 'human_qa_influx_index' (emitting normalized index values only, no raw counts in sociology_indicators)`
- **Chosen Option**: (Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'physics.stackexchange', 'security.stackexchange', 'cooking.stackexchange', 'github') and 3 explicit count metrics ('human_qa_questions_count', 'human_qa_answers_count', 'public_code_repos_created') to SociologyIndicatorSchema alongside 'human_qa_influx_index' (2022 baseline = 100), keeping 100% backward compatibility with P3.06 Cloudflare Radar
- **Reversibility**: `moderate`
- **Affected Files**: `data/geopolitics/sociology-indicators.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B
- **Question**: How should P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B unique blobs), GitHub (308.6M public repos + 2017-2026 annual surge), and Stack Exchange (60.35M SO posts)?
- **Options Considered**:
  - `(Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yields (50/150/310 tokens per raw SWH blob across 32.20B exact-dedup blobs -> 1.61T / 4.83T / 9.98T tokens, avoiding naive 64T binary-asset inflation), calibrate src/github (308.6M public repos + full 2017-2026 annual creation curve -> 1.08T / 4.01T / 12.04T) and src/stack-exchange (60.35M SO questions+answers -> 15.1B / 25.3B / 39.2B) in both field-token-stock.jsonl and sources.yaml, add SQL view v_human_qa_collapse, and log verified findings to findings.jsonl` **[CHOSEN]**
  - `Emit only src/software-heritage and src/stack-exchange into field-token-stock.jsonl (skip GitHub 2017-2026 annual repo creation curve and leave src/github at its 420M total-repo seed in sources.yaml)`
  - `Apply uniform SPEC §7.4 1k/2k/3k tokens/file directly to Software Heritage's 32.20B blobs (32.2T / 64.4T / 96.6T raw ceiling including non-code assets) and defer binary/code filtering to P3.11`
- **Chosen Option**: (Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yields (50/150/310 tokens per raw SWH blob across 32.20B exact-dedup blobs -> 1.61T / 4.83T / 9.98T tokens, avoiding naive 64T binary-asset inflation), calibrate src/github (308.6M public repos + full 2017-2026 annual creation curve -> 1.08T / 4.01T / 12.04T) and src/stack-exchange (60.35M SO questions+answers -> 15.1B / 25.3B / 39.2B) in both field-token-stock.jsonl and sources.yaml, add SQL view v_huma...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/software-heritage.ts`, `packages/pipeline/src/adapters/stack-exchange.ts`, `data/corpora/field-token-stock.jsonl`, `data/geopolitics/sociology-indicators.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget | (Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly St... | `easy` | No |
| Q2 | we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw | (Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'ph... | `moderate` | No |
| Q3 | P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B | (Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yie... | `easy` | No |
