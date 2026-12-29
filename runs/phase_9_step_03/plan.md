# Implementation Plan — `P9.03` (Compile Evolutionary Game Theory & Institutional Equilibrium Case Ledger (`niche-construction-equilibria.jsonl`))

## Goal Description
Build and execute zero-auth **Adapter `#66`** (`packages/pipeline/src/adapters/evolutionary-equilibria-ledger.ts`) to populate `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` — bringing the locked `59`-table manifest from **`58/59` to `59/59` (`100.0%`) populated canonical tables** — with exactly **`21`** balanced empirical and game-theoretic case records (`7` `power_ess_lock_in`, `7` `cooperative_or_commons_equilibrium`, `7` `contested_mixed_regime` across **`6/6` `NicheDomainScaleSchema` scales** and **`18/18` non-empty `(domain_scale × equilibrium_polarity)` full-factorial cells**), backed by **`86`** live-verified, non-colliding, DOI-locked OpenAlex CC0 peer-reviewed works (`src-p903-*`, `1964-07-01` to `2024-11-27`, **`355,188` cumulative live citations**, mean **`4,130.1`**, `storage_mode: 'metadata_only'`, `local_path: null` deferred cleanly to Phase 9 Convergence Wave 2 `phase9-cards.ts`, `0` URL collisions preserving `dup_urls = 4` exact, **`86/86` linked with `0` unreferenced sources**). Append `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `171 → 172`), register provider `evolutionary-equilibria-ledger-sources` (`providers: 69 → 70`), append **SQLite View `#72 v_niche_construction_equilibria`** (`71 → 72` SQL views / `72 → 73` JSON exports incl. `summary.json`, zero composite scalar score), enforce **Validator Pass `4bn`** (`6` mechanical guards + `7` negative unit test assertions in `packages/cli/test/pipeline.test.ts`), author the SQLite-anchored 9-section dossier `content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md`, and append **Paper X Finding `#97`** (`find-power-ess-vs-cooperative-commons-equilibria-case-ledger-2026`, `finding_kind: 'cross_ring_paradox'`, `96 → 97`, citing strictly all `86/86` `src-p903-*` IDs with zero cross-phase bleed). Keep `DATASET_MANIFEST.length === 59`, `NicheConstructionEquilibriumSchema` (`.strict()`), `orgs.yaml` (`350`), `neuromodulatory_loops` (`10`), `mechanisms.yaml` (`8`), and `blockers.yaml` (`13`) byte-untouched.

**`ROADMAP.md` Completion Gate**: Populate a balanced empirical case ledger pairing `power_ess_lock_in` regimes (primate dominance hierarchies, hyperscaler CapEx/compute oligopoly, dual-class founder control, Moloch/multipolar race traps) against `cooperative_or_commons_equilibrium` & `contested_mixed_regime` counter-cases (Nowak's five cooperation rules, Elinor Ostrom commons, Linux/Wikipedia, permissive open-weight `DeepSeek`/`Qwen` margin compression, historical antitrust breakups).

---

## Locked Decisions From `grill.md`
- **`P9.03-Q1` (Balanced 21-Case Taxonomy Across `6/6` Scales & `3/3` Polarities + `P9.02` Handoff Contract)**: Keep `DATASET_MANIFEST.length === 59` (now `59/59 = 100.0%` populated tables), `NicheConstructionEquilibriumSchema` (`.strict()`, `append_only`), `orgs.yaml` (`350`), `neuromodulatory-loops.yaml` (`10`), `mechanisms.yaml` (`8`; `mech-performative-niche-construction-power-ess` upgrade reserved for `P9.05`/W3), and `blockers.yaml` (`13`) byte-untouched. Populate exactly `21` canonical `niche_construction_equilibria` rows with exact `7/7/7` polarity symmetry across `6/6` scales and `18/18` full-factorial non-empty cells, embedding all four `P9.02` §9 handoff tags (Liebowitz–Margolis lock-in degree, timescale `gamma`, imitation channel, and `theta_PS` vs. oscillatory/escape status) inside existing `.strict()` prose fields.
- **`P9.03-Q2` (Zero-Auth Adapter `#66` `evolutionary-equilibria-ledger.ts`)**: Register zero-auth Adapter `#66` (`id: 'evolutionary-equilibria-ledger'`, `providerId: 'evolutionary-equilibria-ledger-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`) in `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts` (`{ minIntervalMs: 150, maxConcurrent: 2 }`), and `data/registries/providers.yaml` (`69 → 70`, preserving YAML comments). Fetch via direct zero-credit OpenAlex `/works/W...` endpoints (`x-ratelimit-cost-usd: 0`) all `86` live-verified DOI-locked `src-p903-*` `metadata_only` works (`1964-07-01` to `2024-11-27`, `355,188` cumulative cites, mean `4,130.1`, `dup_urls = 4` exact), lock all `9` canonical OpenAlex DOI redirects, apply `spec.fallbackAuthors` on `W4237897854` (`Keohane 1984`), ban `8` caught wrong-paper DOI traps and exclude `2` already-canonical duplicates (`Autor 2020`, `DeepSeek-R1 2025`), enforce `>= '1900-01-01'` historical date floor, emit `1` PRISMA `paper_9` log (`171 → 172`), and lock `0`-diff `append_only` offline replay in `packages/pipeline/test/evolutionary-equilibria-ledger.test.ts`.
- **`P9.03-Q3` (Symmetric Steelmanned Counter-Evidence, Bidirectional Falsification & Hygiene Bans)**: Require `steelmanned_counter_explanation >= 100` chars and concrete empirical `falsification_condition >= 80` chars on every one of the `21` rows — steelmanning critiques symmetrically against BOTH Power-ESS regimes and cooperative/commons/open-weight/treaty regimes. Mechanically enforce pop-neuroscience cliché bans and Goldwater-Rule clinical-label bans across all `21` rows and Paper X Finding `#97`, preserving structural-explanation vs. legal/fiduciary-accountability separation for `P9.04`.
- **`P9.03-Q4` (SQLite View `#72`, Zero Scalar Pooling & Cross-Phase Isolation)**: Append SQLite View `#72 v_niche_construction_equilibria` (`71 → 72` SQL views / `72 → 73` JSON exports incl. `summary.json`; update `packages/cli/test/pipeline.test.ts:144` `72 → 73`) with zero pooled composite "dominance/cooperation score". Isolate all `21` rows and Paper X Finding `#97` strictly to `src-p903-*` `source_ids` (`86/86` linked, `0` unreferenced, `0` cross-phase bleed, guaranteeing `0`-diff replays across all `65` existing adapters), cross-referencing live Ring 2/3A/3B/3D SQLite metrics strictly in prose and `empirical_indicator_summary`.
- **`P9.03-Q5` (Validator Pass `4bn`, Monograph, Paper X Finding `#97` & Handoffs)**: Append Validator Pass `4bn` after Pass `4bm` (`6` mechanical guards + `7` negative test assertions in `packages/cli/test/pipeline.test.ts`, Wave-2-safe `storage_mode`); author 9-section SQLite-anchored dossier `content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md` (`>= 6,000` bytes); append Paper X Finding `#97` (`find-power-ess-vs-cooperative-commons-equilibria-case-ledger-2026`, `step_id: 'P9.03'`, `finding_kind: 'cross_ring_paradox'`, `96 → 97`, strictly `86/86` `src-p903-*`); add handoffs to `P9.04`/`P9.05`/`P9.06`; update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P9.03` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Cite peer-reviewed evolutionary game theory, commons scholarship, corporate finance, industrial organization, open-source economics, and international relations via OpenAlex CC0; forbid pop-neuroscience clichés (`triune brain`, `reptilian brain`, `lizard brain`, `dopamine detox`, `chemical imbalance`, `cuddle hormone`, `love hormone`, `pleasure molecule`, `happy hormone`, `left-brain/right-brain`, `10% of the brain`, `phrenology`); separate structural explanation from legal, fiduciary, or regulatory accountability.
  - **Goldwater Rule Guardrail**: Never attach personal clinical or psychiatric labels (`narcissist`, `sociopath`, `psychopath`, `bipolar`) to actors or organizations in any row, finding, or monograph section.
  - **Non-Investment-Advice Rule**: Corporate CapEx, dual-class voting, and market-concentration cases are strictly academic economic research anchored in public filings and peer-reviewed economics. Avoid the substring `"investment advice"` anywhere in JSONL prose.
  - **SPDX Snapshot Allowlist**: Emit `storage_mode: 'metadata_only'` (`local_path: null`) for all `86` `src-p903-*` OpenAlex CC0 works (Wave 2 `phase9-cards.ts` generates isolated digests).
  - **Zero WAF/Paywall Bypass & Zero Synthetic SHAs**: Fetch exclusively direct `https://api.openalex.org/works/W...` JSON responses (`CC0-1.0`); compute SHA-256 strictly over raw cached HTTP bytes.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `niche_construction_equilibria` (`line 79`), `prisma_logs`, and `synthesis_findings` are `append_only`; `sources` and `providers` are `upsert`.
- **Verified Live OpenAlex & Codebase Quirks (ALL 6)**:
  1. **Direct Zero-Credit Endpoint + Burst `HTTP 429` Pacing**: `/works?search=` returned `HTTP 429` (daily IP credit exhaustion), and concurrency-6 bursts on direct zero-credit `/works/W...` triggered `12/86` transient `HTTP 429`s (all `12/12` returned `HTTP 200` on paced retry with `x-ratelimit-cost-usd: 0`). Pace Adapter `#66` strictly at `{ minIntervalMs: 150, maxConcurrent: 2 }`.
  2. **Nine Canonical OpenAlex DOI Redirects (ALL LOCKED)**:
     - `src-p903-scheidel-2017-leveler` (`W4251948489`): `10.1515/9781400884605` → canonical **`10.23943/9780691184319`**
     - `src-p903-dietz-ostrom-stern-2003` (`W2165702945`): `10.1126/science.1091015` → canonical **`10.2307/jj.41379766.17`**
     - `src-p903-ostrom-2010-aer-nobel` (`W1968869144`): `10.1257/aer.100.3.641` → canonical **`10.5040/9781666993905.ch-6`**
     - `src-p903-kim-2018-dual-class` (`W7204484618`): `10.2139/ssrn.3145209` → canonical **`10.67929/ecgi-fin-590-2019`**
     - `src-p903-lerner-tirole-2006-sso` (`W1981231177`): `10.1257/aer.96.4.1091` → canonical **`10.1257/000282806779468526`**
     - `src-p903-philippon-2019-great-reversal` (`W4243590452`): `10.4159/9780674243095` → canonical **`10.2307/j.ctv24w62m5`**
     - `src-p903-liang-2023-helm` (`W4378189609`): `10.48550/arxiv.2211.09110` → canonical **`10.1111/nyas.15007`**
     - `src-p903-strathern-1997-goodhart` (`W2129286663`): Wiley `10.1002/...` → canonical **`10.1017/s1062798700002660`**
     - `src-p903-krugman-1991-increasing` (`W1979132028`): `10.1086/261763` → canonical **`10.3386/w3275`**
  3. **Empty OpenAlex `authorships[]` (`Keohane 1984`, `W4237897854`)**: OpenAlex returns `authorships: []` for `src-p903-keohane-1984-after-hegemony`; parser must fall back cleanly to `spec.fallbackAuthors` (`"Robert O. Keohane (Princeton University Press)"`).
  4. **Eight Caught Wrong-Paper DOI Traps (DO NOT REINTRODUCE — Banned in Unit Test)**:
     - `10.2307/j.ctt1ww3v3v` (Hanrieder foreign policy — NOT Olson 1982)
     - `10.2307/2098536` (Taggart utility regulation — NOT Shaked & Sutton 1987 `10.2307/2098408`)
     - `10.1257/jep.15.2.3` (Stanley Fischer exchange rates — NOT Crandall 2001)
     - `10.1111/1756-2171.12438` (Yildirim teamwork — NOT Hagiu & Wright 2023)
     - `10.3386/w32057` (Ahern concentration — NOT Hoffmann 2024 `10.2139/ssrn.4693148`)
     - `10.1038/s42256-024-00881-z` (Augenstein factuality — NOT Eiras 2024 `10.48550/arxiv.2404.17047`)
     - `10.1257/jep.34.4.3` (Emmanuel Saez inequality — NOT Bown 2020)
     - `10.1038/d41586-018-05434-0` (Ellie Mackay magnetic material — NOT Dafoe 2018)
  5. **Zero-Duplication Cross-References**: Already-canonical works (`autor-2020-superstar` `W2611356021`, `deepseek-r1-2025` `W4414281281`, `src-p901-sapolsky-2005`, `src-p902-weitz-2016`, `src-p902-tilman-2020`, `src-p606-oa-jensen-meckling-1976`, `src-khan-2017-amazon-antitrust`) are cited strictly in prose and `empirical_indicator_summary` — NEVER duplicated in `sources.jsonl` and NEVER added to `niche_construction_equilibria.source_ids` or Finding `#97`'s `source_ids`.
  6. **Historical Publication-Date Floor (`>= '1900-01-01'`)**: Preserves `Hamilton 1964`, `Olson 1965`, `Hardin 1968`, `Trivers 1971`, `Maynard Smith & Price 1973`, `Parker 1974`, `Jervis 1978`, `Axelrod & Hamilton 1981`, `Keohane 1984`, and `Shaked & Sutton 1987`. Re-query live citation counts from SQLite in Tick 2 Stage 3 before authoring the dossier so zero drift occurs if OpenAlex updates counts between ticks.
- **YAML / Canonical Preservation**: Preserve YAML comments in `data/registries/providers.yaml`; zero edits to `data/registries/orgs.yaml`, `data/evolutionary-dynamics/neuromodulatory-loops.yaml`, `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#66`, Registry & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/evolutionary-equilibria-ledger.ts`
- Adapter metadata: `id: 'evolutionary-equilibria-ledger'`, `providerId: 'evolutionary-equilibria-ledger-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.9 (mailto:research@example.org)'`, raw cache under `.cache/raw/evolutionary-equilibria-ledger/<YYYY-MM-DD>/`.
- Export pure helpers matching `evolutionary-neuromodulation.ts` / `evolutionary-niche-framework.ts`: `EVOLUTIONARY_EQUILIBRIA_SOURCE_SPECS`, `parseOpenAlexEquilibriaWork`, `buildNicheConstructionEquilibria`, `buildEvolutionaryEquilibriaLedgerAdapter`, `evolutionaryEquilibriaLedgerAdapter`.
- Fetch & SHA-256-cache **`86` live-verified DOI-locked OpenAlex CC0 works** (`1964-07-01` to `2024-11-27`, **`355,188` cumulative live citations**, mean **`4,130.1`**, `0` URL collisions preserving `dup_urls = 4` exact):

| # | `source_id` | OpenAlex ID | Expected DOI | `published_at` | Live Cites | Case | Notes |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | `src-p903-maynard-smith-price-1973` | `W1967829443` | `10.1038/246015a0` | `1973-11-01` | `7,648` | C01 | — |
| 2 | `src-p903-parker-1974-rhp` | `W2095071518` | `10.1016/0022-5193(74)90111-8` | `1974-09-01` | `2,384` | C01 | — |
| 3 | `src-p903-hsu-2006-winner-loser` | `W2151228900` | `10.1017/s146479310500686x` | `2005-09-05` | `856` | C01 | — |
| 4 | `src-p903-silk-2007-primate` | `W2075240471` | `10.1126/science.1140734` | `2007-09-07` | `621` | C01 | — |
| 5 | `src-p903-hamilton-1964-kin` | `W2063792498` | `10.1016/0022-5193(64)90038-4` | `1964-07-01` | `15,824` | C02 | — |
| 6 | `src-p903-trivers-1971-reciprocal` | `W2167030552` | `10.1086/406755` | `1971-03-01` | `12,856` | C02 | — |
| 7 | `src-p903-axelrod-hamilton-1981` | `W2062663664` | `10.1126/science.7466396` | `1981-03-27` | `13,211` | C02 | — |
| 8 | `src-p903-nowak-sigmund-1998` | `W2154715890` | `10.1038/31225` | `1998-06-01` | `3,083` | C02 | — |
| 9 | `src-p903-nowak-2006-five-rules` | `W2167062553` | `10.1126/science.1133755` | `2006-12-07` | `6,971` | C02 | — |
| 10 | `src-p903-boehm-1993-egalitarian` | `W2292785510` | `10.1086/204166` | `1993-06-01` | `839` | C03 | — |
| 11 | `src-p903-de-waal-2000-conflict` | `W2121415625` | `10.1126/science.289.5479.586` | `2000-07-28` | `561` | C03 | — |
| 12 | `src-p903-fehr-gachter-2002` | `W2129135549` | `10.1038/415137a` | `2002-01-01` | `6,503` | C03 | — |
| 13 | `src-p903-boyd-2010-coordinated-punishment` | `W1985340978` | `10.1126/science.1183665` | `2010-04-29` | `683` | C03 | — |
| 14 | `src-p903-gavrilets-2012-egalitarian` | `W2015079613` | `10.1073/pnas.1201718109` | `2012-08-13` | `123` | C03 | — |
| 15 | `src-p903-olson-1965-collective` | `W4391965190` | `10.4159/9780674041660` | `1965-01-01` | `15,791` | C04 | — |
| 16 | `src-p903-acemoglu-robinson-2008` | `W3125033761` | `10.1257/aer.98.1.267` | `2008-03-01` | `1,570` | C04 | — |
| 17 | `src-p903-borgerhoff-mulder-2009` | `W2067786881` | `10.1126/science.1178336` | `2009-10-29` | `585` | C04 | — |
| 18 | `src-p903-clark-2014-surnames` | `W1999002306` | `10.1007/s12110-014-9219-y` | `2014-11-15` | `95` | C04 | — |
| 19 | `src-p903-scheidel-2017-leveler` | `W4251948489` | `10.23943/9780691184319` | `2017-02-08` | `957` | C04 | canonical redirect |
| 20 | `src-p903-hardin-1968-commons` | `W2226396244` | `10.1126/science.162.3859.1243` | `1968-12-13` | `40,420` | C05 | — |
| 21 | `src-p903-ostrom-1990-governing` | `W4233654598` | `10.1017/cbo9780511807763` | `1990-11-30` | `44,676` | C05 | — |
| 22 | `src-p903-dietz-ostrom-stern-2003` | `W2165702945` | `10.2307/jj.41379766.17` | `2003-12-11` | `3,830` | C05 | canonical redirect |
| 23 | `src-p903-ostrom-2010-aer-nobel` | `W1968869144` | `10.5040/9781666993905.ch-6` | `2010-01-01` | `5,884` | C05 | canonical redirect |
| 24 | `src-p903-cox-2010-ostrom-meta` | `W2326322218` | `10.5751/es-03704-150438` | `2010-01-01` | `1,837` | C05 | — |
| 25 | `src-p903-dasgupta-david-1994` | `W2026119611` | `10.1016/0048-7333(94)01002-1` | `1994-09-01` | `3,127` | C06 | — |
| 26 | `src-p903-lariviere-2015-oligopoly` | `W1655306493` | `10.1371/journal.pone.0127502` | `2015-06-10` | `1,999` | C06 | — |
| 27 | `src-p903-piwowar-2018-oa` | `W2741809807` | `10.7717/peerj.4375` | `2018-02-13` | `1,981` | C06 | — |
| 28 | `src-p903-shaked-sutton-1987` | `W2027520122` | `10.2307/2098408` | `1987-12-01` | `508` | C07 | — |
| 29 | `src-p903-sutton-2007-handbook` | `W2134964137` | `10.1016/s1573-448x(06)03035-4` | `2007-01-01` | `147` | C07 | — |
| 30 | `src-p903-deloecker-2020-market-power` | `W2964383261` | `10.1093/qje/qjz041` | `2020-01-23` | `2,468` | C07 | — |
| 31 | `src-p903-korinek-vipra-2025-ep` | `W4404547605` | `10.1093/epolic/eiae057` | `2024-11-19` | `153` | C07 | — |
| 32 | `src-p903-masulis-2009-dual-class` | `W3121881345` | `10.1111/j.1540-6261.2009.01477.x` | `2009-07-16` | `722` | C08 | — |
| 33 | `src-p903-gompers-ishii-metrick-2010` | `W2163506883` | `10.1093/rfs/hhp024` | `2009-05-02` | `767` | C08 | — |
| 34 | `src-p903-bebchuk-kastiel-2017` | `W2610042436` | `10.2139/ssrn.2954630` | `2017-01-01` | `138` | C08 | — |
| 35 | `src-p903-kim-2018-dual-class` | `W7204484618` | `10.67929/ecgi-fin-590-2019` | `2018-01-01` | `17` | C08 | canonical redirect |
| 36 | `src-p903-lerner-tirole-2006-sso` | `W1981231177` | `10.1257/000282806779468526` | `2006-09-01` | `209` | C09 | canonical redirect |
| 37 | `src-p903-simcoe-2012-ietf` | `W3122271112` | `10.1257/aer.102.1.305` | `2012-02-01` | `278` | C09 | — |
| 38 | `src-p903-farrell-simcoe-2012` | `W2316147470` | `10.1111/j.1756-2171.2012.00164.x` | `2012-06-19` | `172` | C09 | — |
| 39 | `src-p903-watzinger-2020-bell-labs` | `W2584718918` | `10.1257/pol.20190086` | `2017-08-01` | `84` | C09 | — |
| 40 | `src-p903-kovacic-shapiro-2000` | `W1596229486` | `10.1257/jep.14.1.43` | `2000-02-01` | `432` | C10 | — |
| 41 | `src-p903-lamoreaux-2019-bigness` | `W2966029255` | `10.1257/jep.33.3.94` | `2019-08-01` | `125` | C10 | — |
| 42 | `src-p903-baker-2019-antitrust` | `W4251132165` | `10.4159/9780674238947` | `2019-05-06` | `85` | C10 | — |
| 43 | `src-p903-philippon-2019-great-reversal` | `W4243590452` | `10.2307/j.ctv24w62m5` | `2019-11-05` | `670` | C10 | canonical redirect |
| 44 | `src-p903-farboodi-2019-big-data` | `W2912526551` | `10.1257/pandp.20191001` | `2019-05-01` | `277` | C11 | — |
| 45 | `src-p903-calvano-2020-algo-collusion` | `W2921123283` | `10.1257/aer.20190623` | `2020-09-28` | `1,360` | C11 | — |
| 46 | `src-p903-prufer-schottmuller-2021` | `W2590072204` | `10.1111/joie.12259` | `2021-12-01` | `203` | C11 | — |
| 47 | `src-p903-ginsparg-2011-arxiv` | `W4243343826` | `10.1038/476145a` | `2011-08-10` | `231` | C12 | — |
| 48 | `src-p903-paszke-2019-pytorch` | `W2970971581` | `10.48550/arxiv.1912.01703` | `2019-12-08` | `70,799` | C12 | — |
| 49 | `src-p903-lipton-steinhardt-2019` | `W2945434336` | `10.1145/3316774` | `2019-05-21` | `51` | C12 | — |
| 50 | `src-p903-wolf-2020-transformers` | `W2979826702` | `10.18653/v1/2020.emnlp-demos.6` | `2020-01-01` | `18,907` | C12 | — |
| 51 | `src-p903-liang-2023-helm` | `W4378189609` | `10.1111/nyas.15007` | `2023-05-25` | `4,187` | C12 | canonical redirect |
| 52 | `src-p903-strathern-1997-goodhart` | `W2129286663` | `10.1017/s1062798700002660` | `1997-07-01` | `1,448` | C13 | canonical redirect |
| 53 | `src-p903-recht-2019-imagenet` | `W2953937638` | `10.48550/arxiv.1902.10811` | `2019-02-13` | `3,151` | C13 | — |
| 54 | `src-p903-guess-2023-science-feeds` | `W4385298751` | `10.1126/science.abp9364` | `2023-07-27` | `786` | C13 | — |
| 55 | `src-p903-nyhan-2023-nature-feeds` | `W4385325063` | `10.1038/s41586-023-06297-w` | `2023-07-27` | `578` | C13 | — |
| 56 | `src-p903-lerner-tirole-2002-oss` | `W3123336377` | `10.1111/1467-6451.00174` | `2002-06-01` | `2,942` | C14 | — |
| 57 | `src-p903-west-2003-hybrid-open` | `W2209421179` | `10.1016/s0048-7333(03)00052-0` | `2003-07-01` | `1,096` | C14 | — |
| 58 | `src-p903-liesenfeld-2024-open-washing` | `W4399362671` | `10.1145/3630106.3659005` | `2024-06-03` | `220` | C14 | — |
| 59 | `src-p903-widder-2024-open-ai-closed` | `W4404754381` | `10.1038/s41586-024-08141-1` | `2024-11-27` | `225` | C14 | — |
| 60 | `src-p903-benkler-2002-coases-penguin` | `W1896125358` | `10.2307/1562247` | `2002-12-01` | `2,083` | C15 | — |
| 61 | `src-p903-von-hippel-von-krogh-2003` | `W3123293202` | `10.1287/orsc.14.2.209.14992` | `2003-04-01` | `2,756` | C15 | — |
| 62 | `src-p903-shah-2006-oss-governance` | `W2142440840` | `10.1287/mnsc.1060.0553` | `2006-06-21` | `1,124` | C15 | — |
| 63 | `src-p903-hoffmann-2024-value-oss` | `W4390920886` | `10.2139/ssrn.4693148` | `2024-01-01` | `175` | C15 | — |
| 64 | `src-p903-giles-2005-wikipedia-nature` | `W1972644898` | `10.1038/438900a` | `2005-12-14` | `2,729` | C16 | — |
| 65 | `src-p903-kittur-kraut-2008-wikipedia` | `W2065100127` | `10.1145/1460563.1460572` | `2008-11-08` | `832` | C16 | — |
| 66 | `src-p903-greenstein-zhu-2012-wikipedia` | `W2021146226` | `10.1257/aer.102.3.343` | `2012-05-01` | `162` | C16 | — |
| 67 | `src-p903-halfaker-2013-wikipedia` | `W2036291768` | `10.1177/0002764212469365` | `2012-12-28` | `510` | C16 | — |
| 68 | `src-p903-bostrom-2017-strategic` | `W2586546877` | `10.1111/1758-5899.12403` | `2017-02-09` | `133` | C17 | — |
| 69 | `src-p903-bommasani-2023-fmti` | `W4387839193` | `10.48550/arxiv.2310.12941` | `2023-10-19` | `334` | C17 | — |
| 70 | `src-p903-kapoor-2024-open-foundation` | `W7135318688` | `10.48550/arxiv.2403.07918` | `2024-07-08` | `205` | C17 | — |
| 71 | `src-p903-eiras-2024-open-gen-ai` | `W4396506709` | `10.48550/arxiv.2404.17047` | `2024-04-25` | `37` | C17 | — |
| 72 | `src-p903-jervis-1978-security-dilemma` | `W4230800277` | `10.2307/2009958` | `1978-01-01` | `3,943` | C18 | — |
| 73 | `src-p903-armstrong-bostrom-shulman-2016` | `W1012910110` | `10.1007/s00146-015-0590-y` | `2015-08-01` | `256` | C18 | — |
| 74 | `src-p903-farrell-newman-2019-weaponized` | `W2965425066` | `10.1162/isec_a_00351` | `2019-07-01` | `3,959` | C18 | — |
| 75 | `src-p903-askell-2019-ai-cooperation` | `W2962528222` | `10.48550/arxiv.1907.04534` | `2019-07-10` | `159` | C18 | — |
| 76 | `src-p903-keohane-1984-after-hegemony` | `W4237897854` | `10.1515/9781400820269` | `1984-01-01` | `2,566` | C19 | empty OA `authorships[]` -> `fallbackAuthors` |
| 77 | `src-p903-barrett-1994-self-enforcing` | `W2114872958` | `10.1093/oep/46.supplement_1.878` | `1994-10-01` | `1,918` | C19 | — |
| 78 | `src-p903-murdoch-sandler-1997-montreal` | `W1964941834` | `10.1016/s0047-2727(96)01598-8` | `1997-02-01` | `318` | C19 | — |
| 79 | `src-p903-ostrom-2010-polycentric-climate` | `W2130387153` | `10.1016/j.gloenvcha.2010.07.004` | `2010-08-04` | `3,888` | C19 | — |
| 80 | `src-p903-sagan-2011-nuclear-nonprolif` | `W2098680422` | `10.1146/annurev-polisci-052209-131042` | `2011-03-02` | `234` | C19 | — |
| 81 | `src-p903-krugman-1991-increasing` | `W1979132028` | `10.3386/w3275` | `1991-06-01` | `16,693` | C20 | canonical redirect |
| 82 | `src-p903-juhasz-lane-rodrik-2024` | `W4396566498` | `10.1146/annurev-economics-081023-024638` | `2024-05-01` | `854` | C20 | — |
| 83 | `src-p903-goldberg-2024-semiconductors` | `W4400404680` | `10.3386/w32651` | `2024-07-01` | `80` | C20 | — |
| 84 | `src-p903-shavit-2023-compute-verif` | `W4353112953` | `10.48550/arxiv.2303.11341` | `2023-03-20` | `91` | C21 | — |
| 85 | `src-p903-anderljung-2023-frontier-reg` | `W4383860829` | `10.48550/arxiv.2307.03718` | `2023-07-06` | `438` | C21 | — |
| 86 | `src-p903-sastry-2024-compute-gov` | `W4391835521` | `10.48550/arxiv.2402.08797` | `2024-02-13` | `360` | C21 | — |

- Emit exactly **`21` canonical `NicheConstructionEquilibrium` rows** (`7` `power_ess_lock_in`, `7` `cooperative_or_commons_equilibrium`, `7` `contested_mixed_regime`, `6/6` scales, `18/18` full-factorial cells, **`86/86` `src-p903-*` linked**, `0` unreferenced, all `linked_org_ids` & `linked_mechanism_ids` verified present in live SQLite):

| # | `case_id` | `domain_scale` | `equilibrium_polarity` | `linked_ring_codes` | `linked_org_ids` | `linked_mechanism_ids` | `P9.02` Handoff Tags (L-M Degree / `gamma` / Channel / Dynamics) | `src-p903-*` Refs (`>= 3`) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `case-primate-dominance-rhp-ess` | `biological_primate` | `power_ess_lock_in` | `['3D','3C']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `2nd-degree lock-in` / medium `gamma` / conformist + winner-loser feedback / stabilizing `theta_PS` | `maynard-smith-price-1973`, `parker-1974-rhp`, `hsu-2006-winner-loser`, `silk-2007-primate` (`4`) |
| 2 | `case-nowak-five-rules-reciprocity` | `biological_primate` | `cooperative_or_commons_equilibrium` | `['3D','3C']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `counter-lock-in` / medium `gamma` / reputation + kin assortment / stabilizing cooperation | `hamilton-1964-kin`, `trivers-1971-reciprocal`, `axelrod-hamilton-1981`, `nowak-sigmund-1998`, `nowak-2006-five-rules` (`5`) |
| 3 | `case-reverse-dominance-third-party-sanctions` | `biological_primate` | `contested_mixed_regime` | `['3D','3B']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `2nd-degree contested` / medium `gamma` / coalition + normative enforcement / oscillatory sanction equilibrium | `boehm-1993-egalitarian`, `de-waal-2000-conflict`, `fehr-gachter-2002`, `boyd-2010-coordinated-punishment`, `gavrilets-2012-egalitarian` (`5`) |
| 4 | `case-hereditary-elite-olson-sclerosis` | `cultural_intergenerational` | `power_ess_lock_in` | `['3D','3']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `3rd-degree lock-in` / slow intergenerational `gamma` / coercive + prestige wealth inheritance / stabilizing `theta_PS` until shock | `olson-1965-collective`, `acemoglu-robinson-2008`, `borgerhoff-mulder-2009`, `clark-2014-surnames`, `scheidel-2017-leveler` (`5`) |
| 5 | `case-ostrom-polycentric-cpr-commons` | `cultural_intergenerational` | `cooperative_or_commons_equilibrium` | `['3D','3']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `counter-lock-in` / slow institutional `gamma` / critical social learning + graduated sanctions / stabilizing commons | `hardin-1968-commons`, `ostrom-1990-governing`, `dietz-ostrom-stern-2003`, `ostrom-2010-aer-nobel`, `cox-2010-ostrom-meta` (`5`) |
| 6 | `case-mertonian-science-vs-publisher-enclosure` | `cultural_intergenerational` | `contested_mixed_regime` | `['3D','1B','3']` | `[]` | `['mech-performative-niche-construction-power-ess','mech-slopification-to-wave3-telemetry']` | `3rd-degree contested` / slow tenure-cycle `gamma` / prestige journal selection vs. OA counter-norm / contested | `dasgupta-david-1994`, `lariviere-2015-oligopoly`, `piwowar-2018-oa` (`3`) |
| 7 | `case-hyperscaler-capex-compute-oligopoly` | `corporate_capital_markets` | `power_ess_lock_in` | `['3D','2','3']` | `['amazon','microsoft','alphabet','meta-ai','oracle','nvidia','tsmc']` | `['mech-performative-niche-construction-power-ess','mech-deflation-capex-margin-squeeze']` | `3rd-degree sunk-cost lock-in` / medium `3-6 yr` CapEx `gamma` / mimetic + prestige scaling race / stabilizing `theta_PS` w/ Hopf debt risk | `shaked-sutton-1987`, `sutton-2007-handbook`, `deloecker-2020-market-power`, `korinek-vipra-2025-ep` (`4`) |
| 8 | `case-dual-class-founder-voting-entrenchment` | `corporate_capital_markets` | `power_ess_lock_in` | `['3D','2','3B']` | `['alphabet','meta-ai','openai','anthropic','oracle']` | `['mech-performative-niche-construction-power-ess','mech-founder-concentration-governance-drift']` | `3rd-degree governance lock-in` / slow charter `gamma` / mimetic Silicon Valley template / stabilizing `theta_PS` | `masulis-2009-dual-class`, `gompers-ishii-metrick-2010`, `bebchuk-kastiel-2017`, `kim-2018-dual-class` (`4`) |
| 9 | `case-open-standards-consortia-bell-decree` | `corporate_capital_markets` | `cooperative_or_commons_equilibrium` | `['3D','2','3']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `1st-degree interoperable commons` / medium committee `gamma` / consensus + mandatory-licensing spillover / stabilizing cooperative | `lerner-tirole-2006-sso`, `simcoe-2012-ietf`, `farrell-simcoe-2012`, `watzinger-2020-bell-labs` (`4`) |
| 10 | `case-antitrust-breakups-vs-reverse-acquihire` | `corporate_capital_markets` | `contested_mixed_regime` | `['3D','2','3B']` | `['microsoft','amazon','alphabet','openai','anthropic']` | `['mech-performative-niche-construction-power-ess','mech-founder-concentration-governance-drift']` | `2nd-degree contested` / slow litigation vs. fast deal arbitrage `gamma` / coercive enforcement vs. mimetic acquihire / oscillatory | `kovacic-shapiro-2000`, `lamoreaux-2019-bigness`, `baker-2019-antitrust`, `philippon-2019-great-reversal` (`4`) |
| 11 | `case-proprietary-data-flywheel-api-moat` | `algorithmic_performative_ml` | `power_ess_lock_in` | `['3D','1B','2']` | `['openai','anthropic','google-deepmind']` | `['mech-performative-niche-construction-power-ess','mech-slopification-to-wave3-telemetry']` | `3rd-degree data-flywheel lock-in` / fast telemetry `gamma` / automated deployment feedback + tacit coordination / stabilizing `theta_PS` | `farboodi-2019-big-data`, `calvano-2020-algo-collusion`, `prufer-schottmuller-2021` (`3`) |
| 12 | `case-open-eval-benchmarks-reproducible-ml` | `algorithmic_performative_ml` | `cooperative_or_commons_equilibrium` | `['3D','1A','4']` | `['huggingface','meta-ai']` | `['mech-performative-niche-construction-power-ess']` | `counter-lock-in` / fast release `gamma` / critical social learning + open verification / stabilizing cooperative commons | `ginsparg-2011-arxiv`, `paszke-2019-pytorch`, `lipton-steinhardt-2019`, `wolf-2020-transformers`, `liang-2023-helm` (`5`) |
| 13 | `case-goodhart-benchmark-gaming-and-feed-rcts` | `algorithmic_performative_ml` | `contested_mixed_regime` | `['3D','1A','4']` | `['meta-ai','openai','google-deepmind']` | `['mech-performative-niche-construction-power-ess']` | `2nd-degree performative drift` / fast training/feed `gamma` / conformist metric chasing vs. holdout RCTs / oscillatory | `strathern-1997-goodhart`, `recht-2019-imagenet`, `guess-2023-science-feeds`, `nyhan-2023-nature-feeds` (`4`) |
| 14 | `case-open-core-relicensing-open-washing` | `open_source_commons` | `power_ess_lock_in` | `['3D','1A','2','3B']` | `['meta-ai']` | `['mech-performative-niche-construction-power-ess','mech-founder-concentration-governance-drift']` | `2nd-degree enclosure lock-in` / medium release `gamma` / mimetic source-available relicensing + open-washing / stabilizing `theta_PS` | `lerner-tirole-2002-oss`, `west-2003-hybrid-open`, `liesenfeld-2024-open-washing`, `widder-2024-open-ai-closed` (`4`) |
| 15 | `case-linux-kernel-copyleft-peer-production` | `open_source_commons` | `cooperative_or_commons_equilibrium` | `['3D','1B','2']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `counter-lock-in` / medium kernel-release `gamma` / prestige meritocracy + GPLv2 reciprocal-share / stabilizing commons | `benkler-2002-coases-penguin`, `von-hippel-von-krogh-2003`, `shah-2006-oss-governance`, `hoffmann-2024-value-oss` (`4`) |
| 16 | `case-wikipedia-collaborative-knowledge-commons` | `open_source_commons` | `cooperative_or_commons_equilibrium` | `['3D','1B']` | `[]` | `['mech-performative-niche-construction-power-ess','mech-slopification-to-wave3-telemetry']` | `counter-lock-in` / fast edit-patrol `gamma` / norm-guided peer review + CC-BY-SA / stabilizing commons w/ churn limit | `giles-2005-wikipedia-nature`, `kittur-kraut-2008-wikipedia`, `greenstein-zhu-2012-wikipedia`, `halfaker-2013-wikipedia` (`4`) |
| 17 | `case-open-weight-deepseek-qwen-margin-squeeze` | `open_source_commons` | `contested_mixed_regime` | `['3D','1A','2','3','4']` | `['deepseek','alibaba-qwen','meta-ai','openai','anthropic','huggingface']` | `['mech-deflation-capex-margin-squeeze','mech-open-weight-proliferation-security-asymmetry','mech-performative-niche-construction-power-ess']` | `counter-lock-in vs. hardware SPOF` / fast `6-12 mo` distillation `gamma` / prestige + strategic margin compression / contested | `bostrom-2017-strategic`, `bommasani-2023-fmti`, `kapoor-2024-open-foundation`, `eiras-2024-open-gen-ai` (`4`) |
| 18 | `case-moloch-multipolar-ai-arms-race` | `geopolitical_multipolar` | `power_ess_lock_in` | `['3D','3','4']` | `['openai','anthropic','google-deepmind','xai','nvidia','tsmc','asml']` | `['mech-performative-niche-construction-power-ess','mech-spof-geopolitics-vs-defense-floor']` | `3rd-degree security-dilemma lock-in` / fast escalation `gamma` / coercive + mimetic race defection / destabilizing race | `jervis-1978-security-dilemma`, `armstrong-bostrom-shulman-2016`, `farrell-newman-2019-weaponized`, `askell-2019-ai-cooperation` (`4`) |
| 19 | `case-montreal-iaea-cern-verification-treaties` | `geopolitical_multipolar` | `cooperative_or_commons_equilibrium` | `['3D','3','4']` | `[]` | `['mech-performative-niche-construction-power-ess']` | `counter-lock-in` / slow treaty `gamma` / trade-sanction + physical-bottleneck verification / stabilizing cooperative | `keohane-1984-after-hegemony`, `barrett-1994-self-enforcing`, `murdoch-sandler-1997-montreal`, `ostrom-2010-polycentric-climate`, `sagan-2011-nuclear-nonprolif` (`5`) |
| 20 | `case-sovereign-silicon-autarky-dual-stack` | `geopolitical_multipolar` | `contested_mixed_regime` | `['3D','2','3']` | `['tsmc','asml','nvidia','huawei']` | `['mech-spof-geopolitics-vs-defense-floor','mech-performative-niche-construction-power-ess']` | `2nd/3rd-degree dual-stack fragmentation` / slow `5-10 yr` fab `gamma` / coercive state-subsidy policy / contested | `krugman-1991-increasing`, `juhasz-lane-rodrik-2024`, `goldberg-2024-semiconductors`, `farrell-newman-2019-weaponized` (`4`) |
| 21 | `case-voluntary-ai-summits-vs-race-defection` | `geopolitical_multipolar` | `contested_mixed_regime` | `['3D','3B','4']` | `['openai','anthropic','google-deepmind','meta-ai','xai']` | `['mech-performative-niche-construction-power-ess','mech-founder-concentration-governance-drift']` | `2nd-degree contested` / medium `1-2 yr` summit/RSP `gamma` / mimetic pledges vs. compute-verification proposals / oscillatory | `shavit-2023-compute-verif`, `anderljung-2023-frontier-reg`, `sastry-2024-compute-gov`, `askell-2019-ai-cooperation` (`4`) |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `databasesQueried: ['openalex', 'evolutionary-equilibria-ledger-sources']`, `n_identified: 107`, `n_screened: 107`, `n_included: 107` [`86` sources + `21` cases]).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `evolutionaryEquilibriaLedgerAdapter` as Adapter **`#66`** in `ADAPTER_REGISTRY` (update comment `P2.02 - P9.02` → `P2.02 - P9.03`).
- Add `'evolutionary-equilibria-ledger-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'evolutionary-equilibria-ledger': { minIntervalMs: 150, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/evolutionary-equilibria-ledger.test.ts`
- Deterministic tests covering: (1) OpenAlex parser `expectedDoi` mismatch rejection (incl. `Ostrom 2010`, `Liang 2023`, `Scheidel 2017` canonical redirects and `10.1257/jep.15.2.3` Fischer trap), (2) empty `authorships[]` fallback on `W4237897854` (`Keohane 1984`) and `>= '1900-01-01'` historical date preservation (`1964`, `1965`, `1968`, `1971`, `1973`), (3) exact `86` unique `src-p903-*` specs excluding all `8` caught DOI traps + `0` `canonical_url` collisions against non-`p903` canonical `sources.jsonl`, (4) exact `21` `NicheConstructionEquilibrium` rows passing `NicheConstructionEquilibriumSchema`, `7/7/7` polarity symmetry, `6/6` scales, `18/18` full-factorial non-empty cells, `86/86` zero-orphan linkage, valid `orgs` and `cross_ring_mechanisms` FKs, and (5) `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — SQLite View `#72`, Validator Pass `4bn` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#72 v_niche_construction_equilibria`** (`71 → 72` SQL views / `72 → 73` JSON exports incl. `summary.json`) projecting all `15` canonical columns plus:
  - `scale_order` (`1` = `biological_primate`, `2` = `cultural_intergenerational`, `3` = `corporate_capital_markets`, `4` = `algorithmic_performative_ml`, `5` = `open_source_commons`, `6` = `geopolitical_multipolar`)
  - `polarity_order` (`1` = `power_ess_lock_in`, `2` = `cooperative_or_commons_equilibrium`, `3` = `contested_mixed_regime`)
  - `json_array_length(source_ids) AS source_count`
  - `json_array_length(linked_ring_codes) AS ring_count`
  - `json_array_length(linked_org_ids) AS org_count`
  - `json_array_length(linked_mechanism_ids) AS mechanism_count`
  - `LENGTH(steelmanned_counter_explanation) AS counter_explanation_chars`
  - `LENGTH(falsification_condition) AS falsification_chars`
- Ordered by `scale_order ASC, polarity_order ASC, case_id ASC`. Zero pooled composite "dominance/cooperation score".

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bn`** after Pass `4bm` (gated cleanly on `parsed.niche_construction_equilibria.length > 0 || p4bnSources.length > 0 || p4bnFindings.length > 0`) enforcing **`6` mechanical guards**:
  1. **Taxonomy, Symmetry & Full-Factorial Lock**: `>= 21` rows; all `6/6` `domain_scale`s; all `3/3` `equilibrium_polarity` values with exact balance (`power_ess_lock_in === cooperative_or_commons_equilibrium === contested_mixed_regime`, each `>= 7`); all `18/18` `(domain_scale, equilibrium_polarity)` cells non-empty.
  2. **Per-Row Epistemic Depth, Isolation & Hygiene**: Every row enforces `steelmanned_counter_explanation.trim().length >= 100`, `falsification_condition.trim().length >= 80`, `source_ids.length >= 3`, strictly `src-p903-*` `source_ids`, zero pop-neuroscience clichés, zero Goldwater-Rule clinical labels, zero `"investment advice"` substring, and zero bash-`$` magnitude corruption across prose fields.
  3. **`src-p903-*` Provenance & Zero-Unreferenced Lock**: `>= 86` `src-p903-*` sources; zero duplicate/bare-root URLs; lowercase 64-hex non-repeated non-synthetic SHA-256; Wave-2-safe `storage_mode` (`metadata_only` | `structured_digest_only` | permissive `full_markdown_snapshot`); `100%` (`86/86`) cited by at least one `niche_construction_equilibria` row (`0` unreferenced).
  4. **Paper X Finding `#97` (`step_id === 'P9.03'`) Isolation & Hygiene**: `>= 1` row; `source_ids` strictly `src-p903-*` covering all `86/86` IDs; `baseline_or_prior_refuted >= 20`, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`; links `mech-performative-niche-construction-power-ess`; zero pop-neuro/Goldwater/bash-`$` defects.
  5. **Dossier Lock**: `content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md` exists, `>= 6,000` bytes, zero `file://`, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` corruption, and contains required section anchors (`Power-ESS`, `Cooperative`, `Ostrom`, `Counter-Evidence`, `Falsification`).
  6. **Prerequisite Non-Regression Lock**: Confirm `neuromodulatory_loops.length >= 10` and `src-p902-*` sources `>= 48` remain intact.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(72)` → **`73`** (line `144`).
- Assert `v_niche_construction_equilibria.json` exists with `21` rows (`7/7/7` polarities, `6/6` scales).
- Add **`7` Pass `4bn` negative unit tests**: (a) polarity imbalance / missing `(domain_scale × equilibrium_polarity)` cell, (b) short `steelmanned_counter_explanation` or `falsification_condition`, (c) banned pop-neuroscience cliché / Goldwater-Rule clinical label in `niche_construction_equilibria`, (d) unreferenced `src-p903-*` source & synthetic JSON-metadata SHA, (e) non-`src-p903-*` cross-phase bleed inside `P9.03` Finding `#97`, (f) missing `file://`-clean anchor / `file://` URI injection in dossier, and (g) missing dossier file.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `evolutionary-equilibria-ledger-sources` (`ring: '3D'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'CC0-1.0'`, `canonical_targets: ['niche_construction_equilibria', 'sources']`), preserving all YAML comments (`69 → 70`).

#### [MODIFY] `data/evolutionary-dynamics/niche-construction-equilibria.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync evolutionary-equilibria-ledger && bun run merge <run-id> --apply` (expected: `niche_construction_equilibria: 0 → 21` [`59/59` populated tables!], `sources: 2,717 → 2,803` with `dup_urls = 4` exact, `prisma_logs: 171 → 172`). Leave `orgs.yaml` (`350`), `neuromodulatory-loops.yaml` (`10`), `mechanisms.yaml` (`8`), and `blockers.yaml` (`13`) byte-untouched.

#### [NEW] `content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md`
- SQLite-anchored 9-section Ring 3D dossier (`>= 6,000` bytes):
  1. **Executive Synthesis**: Balanced `7/7/7` equilibrium finding (*neither pure Power-ESS fatalism nor frictionless commons optimism holds unconditionally; durable cooperation requires verification, graduated sanctions, or margin-compressing rivals*).
  2. **Master `6 × 3` Full-Factorial Case Ledger (`21` Rows)**: Complete live-SQLite table from `v_niche_construction_equilibria` carrying all `P9.02` handoff tags (L-M degree, timescale `gamma`, imitation channel, stability/oscillation regime).
  3. **Live Cross-Ring SQLite Empirical Grounding**: Anchor cases to live `v_corporate_financials_panel` CapEx (`Amazon $131.82B`, `Microsoft $115.95B`, `Alphabet $91.45B`, `Meta $69.69B`, `Oracle $55.66B`), `v_antitrust_acquihire_rulings` (`10`), `v_figure_stance_shifts` (`81` shifts across `59/59` figures; `nonprofit_vs_forprofit` `5/10` reversed, `open_vs_closed_weights` `4/16` reversed, `safety_vs_speed` `6/18` reversed), `v_china_parallel_stack_audit` (`19` SPOFs), and `v_neuromodulatory_loops` (`10` circuits).
  4. **Six-Scale Comparative Deep Dives**: Biological primate, cultural intergenerational, corporate capital markets, algorithmic performative ML, open-source commons (Linux, Wikipedia, DeepSeek/Qwen prose cross-ref to `W4414281281`), and geopolitical multipolar regimes.
  5. **Symmetric Steelmanned Counter-Evidence**: Dedicated sub-sections steelmanning strongest disconfirming evidence against BOTH Power-ESS (`Kim 2018`, Schumpeterian entry, welfare gains) AND Cooperative/Commons (`Cox 2010`, `Halfaker 2013`, `Guess 2023`/`Nyhan 2023`, `Kapoor 2024`/`Eiras 2024`, corporate Linux sponsorship, non-binding summit cheap talk).
  6. **Bidirectional Falsification Matrix**: Concrete thresholds refuting Power-ESS lock-in vs. frictionless cooperative/open-weight escape across all `6` scales.
  7. **OpenAlex `86/86` Citation Triangulation Summary**: Live SQLite citation totals, top-10 works, `9` locked canonical DOI redirects, `Keohane 1984` empty-`authorships[]` quirk, `8` excluded wrong-paper DOI traps, and `2` zero-duplication prose cross-refs (`Autor 2020`, `DeepSeek-R1 2025`).
  8. **Structural Explanation vs. Legal/Fiduciary Accountability Boundary**: Crisp Goldwater-neutral handoff framing for `P9.04`.
  9. **Downstream Phase 9 Handoffs (`P9.04`–`P9.06`)**: Exact audit targets for `P9.04`, calibration parameters for `P9.05` (`bun run analyze:power-equilibria`), and forecast targets for `P9.06`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding `#97`**: `find-power-ess-vs-cooperative-commons-equilibria-case-ledger-2026` (`step_id: 'P9.03'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['3D','1A','1B','2','3','3B','4']`, `paper_ids: ['paper_9','paper_1','paper_2','paper_3','paper_4','paper_7','paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-performative-niche-construction-power-ess','mech-deflation-capex-margin-squeeze','mech-founder-concentration-governance-drift','mech-spof-geopolitics-vs-defense-floor','mech-open-weight-proliferation-security-asymmetry']`, `linked_blocker_ids: ['blk/capex-depreciation-patience','blk/geopolitical-chokepoint-shock','blk/liability-insurability-trust','blk/adversarial-agentic-security']`, `linked_regime_ids: ['regime-b-jagged-tool-ai','regime-d-physical-institutional-saturation','regime-e-bubble-reset-digestion']`, citing strictly all `86/86` `src-p903-*` IDs).
- Update `ATTRIBUTION.md` with `evolutionary-equilibria-ledger-sources` (OpenAlex CC0).
- Record `P9.03` quirks (Adapter `#66`, `59/59` tables populated, View `#72`, Pass `4bn`, `9` canonical DOI redirects, `Keohane 1984` empty `authorships[]`, `8` caught wrong-paper DOI traps, concurrency-2 pacing vs. OpenAlex burst `429`) in `AGENTS.md` §6 and refresh row/view counts (`sources: 2,803`, `niche_construction_equilibria: 21`, `prisma_logs: 172`, `synthesis_findings: 97`, `providers: 70`, `72` SQL / `73` JSON views).
- Mark **`P9.03`** as `[x]` with date (`2026-12-30`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS cases, COUNT(DISTINCT domain_scale) AS scales, COUNT(DISTINCT equilibrium_polarity) AS polarities, MIN(source_count) AS min_src, MAX(source_count) AS max_src FROM v_niche_construction_equilibria;"` *(expect `21, 6, 3, 3, 5`)*
   - `bun run query "SELECT equilibrium_polarity, COUNT(*) AS cnt FROM v_niche_construction_equilibria GROUP BY equilibrium_polarity ORDER BY cnt DESC;"` *(expect `7, 7, 7`)*
   - `bun run query "SELECT domain_scale, equilibrium_polarity, COUNT(*) AS cnt FROM v_niche_construction_equilibria GROUP BY domain_scale, equilibrium_polarity ORDER BY domain_scale, equilibrium_polarity;"` *(expect `18` distinct non-empty rows)*
   - `bun run query "SELECT COUNT(*) AS p903_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt, SUM(citation_count) AS total_cites, ROUND(AVG(citation_count), 1) AS mean_cites, MIN(published_at) AS min_pub, MAX(published_at) AS max_pub FROM sources WHERE source_id LIKE 'src-p903-%';"` *(expect `86, 86, 86, ~355188, ~4130.1, 1964-07-01, 2024-11-27`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM synthesis_findings) AS findings, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM providers) AS providers, (SELECT COUNT(*) FROM neuromodulatory_loops) AS loops;"` *(expect `97, 172, 70, 10`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check OpenAlex DOIs, publication dates, `Keohane 1984` author fallback, and live citation counts directly from cached raw JSON bytes and report any drift vs. Tick 1 baseline (`355,188`).
   - Verify symmetric steelmanned critiques appear on every single case row and in §5 of the monograph.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/pipeline/test/evolutionary-equilibria-ledger.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync evolutionary-equilibria-ledger --offline --dry-run && bun run sync evolutionary-niche-framework --offline --dry-run && bun run sync evolutionary-neuromodulation --offline --dry-run && bun run sync cognition-genomic-recycling --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run && bun run sync phase8-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `10` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bn`, `build:db` w/ `72` SQL / `73` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P9.03): populate 21 balanced niche-construction equilibrium cases and 86 OpenAlex CC0 citations" --branch auto/phases-4-8 --mode implement --unit phase_9_step_03 --step P9.03 --json`
