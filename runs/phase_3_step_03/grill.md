# `/grill-me` Design Interrogation — `P3.03` (`phase_3_step_03`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_03.md`
- **Phase / Unit**: Phase `3` · `P3.03` (`[DATA]`) — Ingest Scolary Scholarly Tools (Astro JSON Decoder) & Preprint/Bio-Bank Metadata Stats
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.03`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: we store the rich Astro island fields (description, isOpenSource,
- **Question**: How should we store the rich Astro island fields (description, isOpenSource, fieldOfScience, listedSince) for all 335 tools in data/corpora/directories/scolary-tools.jsonl?
- **Options Considered**:
  - `(Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_open_source, defaulting to null for 100% backward compatibility with CORE's 16,260 rows) so Scolary's tool descriptions, open-source flags, workflow categories, and fieldOfScience tags are preserved natively in SQLite and Parquet` **[CHOSEN]**
  - `Keep SubProviderRecordSchema strictly unchanged and store only the existing fields (slug, name, category, is_free, scolary URL, and fieldOfScience inside institution_name — dropping description and isOpenSource)`
  - `Introduce a separate dedicated ScolaryToolSchema for scolary_tools instead of sharing SubProviderRecordSchema`
- **Chosen Option**: (Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_open_source, defaulting to null for 100% backward compatibility with CORE's 16,260 rows) so Scolary's tool descriptions, open-source flags, workflow categories, and fieldOfScience tags are preserved natively in SQLite and Parquet
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/directories/scolary-tools.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml,
- **Question**: How should P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml, and field-token-stock.jsonl?
- **Options Considered**:
  - `(Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-directory, src/arxiv, src/pubmed-pmc, src/biorxiv-medrxiv-chemrxiv, src/zenodo-hal-openaire, src/bio-sequence-banks — preserving YAML comments and noting BASE's Anubis PoW gate) AND emit 5 audited repository-level triangulation rows into data/corpora/field-token-stock.jsonl so P3.11 can query arXiv, PMC-OA, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ, and GenBank/UniProt/PDB directly in SQLite` **[CHOSEN]**
  - `Update only ROADMAP.md's exact target files (scolary-tools.jsonl + sources.yaml + sources.jsonl) and defer specialized arXiv/PMC/bio-bank field-token-stock rows to P3.11`
  - `Build two separate adapters — scolary (335 Astro tools only) and scholarly-banks (live arXiv/PMC/bioRxiv/Zenodo/HAL/DOAJ/PDB/UniProt/GenBank counts -> sources.yaml & field-token-stock.jsonl) — rather than combining both inside packages/pipeline/src/adapters/scolary.ts`
- **Chosen Option**: (Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-directory, src/arxiv, src/pubmed-pmc, src/biorxiv-medrxiv-chemrxiv, src/zenodo-hal-openaire, src/bio-sequence-banks — preserving YAML comments and noting BASE's Anubis PoW gate) AND emit 5 audited repository-level triangulation rows into data/corpora/field-token-stock.jsonl so P3.11 can query arXiv, PMC-OA, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ, and GenBank/UniProt/PDB directly in SQLite
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/sources.yaml`, `data/corpora/field-token-stock.jsonl`, `packages/pipeline/src/adapters/scolary.ts`, `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.03 calibrate doccount and token bounds for src/bio-sequence-banks given
- **Question**: How should P3.03 calibrate doc_count and token bounds for src/bio-sequence-banks given GenBank Release 275.0's 9.99T traditional bases + 57.75T WGS/TSA/TLS bases (67.74T total bp), UniProtKB's 154.2M proteins, RCSB PDB's 265k experimental structures, and AlphaFold DB's >200M synthetic predictions?
- **Options Considered**:
  - `(Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (425.32M entries = 270.83M traditional GenBank [9.99T bases] + 154.22M UniProtKB [~51B AA] + 265,176 experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 doc counts) with 1.7T / 5.0T / 15.0T token bounds, while documenting GenBank's 6.90B WGS/TSA/TLS assemblies (57.75T extra bases -> 67.74T total bp) and AlphaFold DB (>200M) explicitly in notes and findings.jsonl` **[CHOSEN]**
  - `Include full GenBank WGS/TSA/TLS assemblies in doc_count and token bounds (7.32B experimental entries, 67.74T DNA bases -> 11.3T low / 22.6T mid / 67.8T high tokens at 6-mer / 3-bp / 1-bp tokenizers)`
  - `Keep curated traditional GenBank + UniProt + PDB + AlphaFold DB combined (639.3M entries) with 1.7T / 5.0T / 15.0T token bounds`
- **Chosen Option**: (Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (425.32M entries = 270.83M traditional GenBank [9.99T bases] + 154.22M UniProtKB [~51B AA] + 265,176 experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 doc counts) with 1.7T / 5.0T / 15.0T token bounds, while documenting GenBank's 6.90B WGS/TSA/TLS assemblies (57.75T extra bases -> 67.74T total bp) and AlphaFold DB (>200M) explicitly in notes and findings.jsonl
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/scolary.ts`, `data/corpora/directories/scolary-tools.jsonl`, `data/corpora/sources.yaml`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we store the rich Astro island fields (description, isOpenSource, | (Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_... | `moderate` | No |
| Q2 | P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml, | (Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-dir... | `easy` | No |
| Q3 | P3.03 calibrate doccount and token bounds for src/bio-sequence-banks given | (Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (42... | `easy` | No |
