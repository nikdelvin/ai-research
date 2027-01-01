# `/grill-me` Design Interrogation — `P3.10` (`phase_3_step_10`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_10.md`
- **Phase / Unit**: Phase `3` · `P3.10` (`[EVIDENCE]`) — Copyright Litigation, Fair-Use Precedent & Licensing-Moat Endgame
- **Prerequisites Verified**: `P3.09` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.10`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: docket and jurisdictional scope should we encode into data/macro/policy-social-events.jsonl
- **Question**: What docket and jurisdictional scope should we encode into `data/macro/policy-social-events.jsonl` for P3.10?
- **Options Considered**:
  - `(Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events, 2020-2026): U.S. books/news/legal (Thomson Reuters v. ROSS 3rd Cir. Sep 2026, Bartz $1.5B, Kadrey, NYT MDL), music (UMG/WMG settlements w/ Udio & Suno, Sony holdout, AFM 2026 union suit, Concord v. Anthropic), visual/Hollywood (Getty v. Stability UK Court of Appeal Dec 2026, Disney/Universal v. Midjourney, Andersen), code (Doe v. GitHub), plus EU/Germany (Kneschke v. LAION, GEMA v. OpenAI Munich Nov 2025, EU AI Act), USCO Part 3 & Japan Art. 30-4` **[CHOSEN]**
  - `U.S.-only litigation ledger (~22-25 events): focus strictly on U.S. federal copyright dockets (Thomson Reuters, Bartz, Kadrey, NYT, Suno/Udio, Disney/Midjourney, Andersen, Concord) and USCO Part 3, leaving UK/EU/Japan comparisons to prose only`
  - `Text/LLM-only scope (~18-20 events): restrict structured records to books, news, legal text, and code dockets, deferring music and visual/Hollywood lawsuits`
- **Chosen Option**: (Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events, 2020-2026): U.S. books/news/legal (Thomson Reuters v. ROSS 3rd Cir. Sep 2026, Bartz $1.5B, Kadrey, NYT MDL), music (UMG/WMG settlements w/ Udio & Suno, Sony holdout, AFM 2026 union suit, Concord v. Anthropic), visual/Hollywood (Getty v. Stability UK Court of Appeal Dec 2026, Disney/Universal v. Midjourney, Andersen), code (Doe v. GitHub), plus EU/Germany (Kneschke v. LAION, GEMA v. OpenAI Munich Nov ...
- **Reversibility**: `easy`
- **Affected Files**: `data/macro/policy-social-events.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: we structure PolicySocialEventSchema, validation, and SQL views for policy-social-events.jsonl
- **Question**: How should we structure `PolicySocialEventSchema`, validation, and SQL views for `policy-social-events.jsonl` (which P3.10 populates for the first time)?
- **Options Considered**:
  - `(Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket_or_statute_id, legal_posture, content_modality, linked_org_ids, monetary_impact_usd_m), add Pass 4p validation (linked_org_ids FK, required docket+posture on copyright_ruling, duplicate guard), and add SQL view #20 v_copyright_litigation_timeline` **[CHOSEN]**
  - `Minimal extension: add only docket_or_statute_id and monetary_impact_usd_m to PolicySocialEventSchema without a new validator pass or SQL view`
  - `Keep PolicySocialEventSchema strictly unchanged and encode docket numbers, postures, parties, and dollar amounts only inside the free-text summary string`
- **Chosen Option**: (Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket_or_statute_id, legal_posture, content_modality, linked_org_ids, monetary_impact_usd_m), add Pass 4p validation (linked_org_ids FK, required docket+posture on copyright_ruling, duplicate guard), and add SQL view #20 v_copyright_litigation_timeline
- **Reversibility**: `moderate`
- **Affected Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/corpora/copyright-litigation-and-licensing-moats.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.10 test the "oligopolistic legal data moat" hypothesis and
- **Question**: How should P3.10 test the "oligopolistic legal data moat" hypothesis and handle non-frontier litigants (Suno, Udio, LAION, ROSS)?
- **Options Considered**:
  - `(Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 U.S.C. § 504(c) statutory vs. realized damages (Bartz ~$3,333/work vs. ~$15-25/book lawful scanning), compare $60M-$250M licensing against hyperscaler CapEx vs. open-lab ($1M-$15M) budgets, stratify moat strength across Music/Visual vs. Books/News vs. STEM/RLVR, and steelman 4 moat leaks (lawful scanning, UK/China/Japan jurisdictional arbitrage, RLVR/synthetic bypass, and first-party silos) — keeping orgs.yaml lean at 95 orgs` **[CHOSEN]**
  - `Pure oligopoly-confirmation framing: focus strictly on how statutory damages and commercial licensing lock out open-weight labs across all domains, adding Suno/Udio/LAION to orgs.yaml and usage-evidence.jsonl`
  - `Qualitative legal-casebook summary only: catalog the case rulings and statutory frameworks without quantitative damages/budget math or moat-leak modeling`
- **Chosen Option**: (Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 U.S.C. § 504(c) statutory vs. realized damages (Bartz ~$3,333/work vs. ~$15-25/book lawful scanning), compare $60M-$250M licensing against hyperscaler CapEx vs. open-lab ($1M-$15M) budgets, stratify moat strength across Music/Visual vs. Books/News vs. STEM/RLVR, and steelman 4 moat leaks (lawful scanning, UK/China/Japan jurisdictional arbitrage, RLVR/synthetic bypass, and first-party silos) — keeping ...
- **Reversibility**: `easy`
- **Affected Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/corpora/copyright-litigation-and-licensing-moats.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | docket and jurisdictional scope should we encode into data/macro/policy-social-events.jsonl | (Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events,... | `easy` | No |
| Q2 | we structure PolicySocialEventSchema, validation, and SQL views for policy-social-events.jsonl | (Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket... | `moderate` | No |
| Q3 | P3.10 test the "oligopolistic legal data moat" hypothesis and | (Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 ... | `easy` | No |
