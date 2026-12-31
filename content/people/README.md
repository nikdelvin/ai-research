# Ring 3B — *Paper VII: Figures Behind* Master Index

> **Compliance & Epistemic Banner (Goldwater Rule, Anti-Doxxing, Litigation Neutrality & Non-Investment-Advice Notice)**: Every monograph and individual dossier under `content/people/` relies exclusively on **verifiable public records** (SEC EDGAR filings, court dockets, official lab/corporate/agency records, peer-reviewed/arXiv papers, OpenAlex `CC0` citation metadata, and cross-checked Wikipedia public-record articles). Zero armchair clinical diagnoses, zero private contact or residential PII, zero uncited personal gossip, and zero speculative motive imputation. All financial, CapEx, FCF, SBC, and structured-financing metrics are strictly academic economic research — never investment, trading, or legal advice. Zero composite hypocrisy or agency-vs.-structure indices are computed (`pooledCrossTopicHypocrisyScore: null`, `pooledAgencyVsStructureScore: null`).

## 1. Live Ring 3B Canonical Snapshot (Post-Convergence `W1–W4`)

- **Canonical Entities**: **`59`** `key_figures` (`59/59` dedicated 1:1 dossiers under `./figures/<id>.md`, `0` `other-industry` placeholders, `6/59` honest `birth_year: null`, `2/59` honest empty `affiliated_org_ids: []` [`peter-wennink`, `ren-zhengfei`]) · **`117`** directed multiplex `figure_relationships` (`57/59 = 96.6%` connected, `55/57 = 96.5%` Western giant component, `2` isolates [`liang-wenfeng`, `wang-xingxing`], `0/4` China control in giant, `0` cross-West edges) · **`81`** `figure_stance_shifts` (**`59/59 = 100.0%`** figure coverage, `37` `consistent` / `20` `evolved_openly` / `24` `reversed_or_diverged`) · **`14`** Ring 3B `milestones` (`147` repo-wide).
- **Provenance & Zero-Gap Lock (`phase6-cards` + `inventory:phase6`, `W2`–`W4`)**: **`326`** canonical Phase 6 sources (`290` `phase6-cards` targets + `36` shared) across **`3,583 / 3,583` (`100.0%`)** global local `.md` coverage (`282` open-cards incl. `2` Phase 6 Apache-2.0 READMEs + `3,301` grounded digests; `5` honest WAF-403 `null` SHAs preserved; `http://` Bitter Lesson TLS exception preserved), locked at **`0 / 3,940` `unfilled_gap`** across `7` domains (`670` entities) in [`phase6-coverage-inventory.md`](../audits/phase6-coverage-inventory.md) and Validator Passes `4aq`–`4aw`.
- **Paper X Findings & Mechanism**: Findings **`#77–#82`** (`data/synthesis/findings.jsonl`, `#81` bash-`$` FCF corruption repaired in Wave 3) and **`mech-founder-concentration-governance-drift`** (`data/synthesis/mechanisms.yaml`, `+10` Phase 6-owned `src-p6*` citations synced via `phase6-cards --offline`).

## 2. Six Ring 3B Monographs (`P6.01`–`P6.06`)

| Step | Monograph | Scope & Headline Finding |
| :---: | :--- | :--- |
| `P6.01` | [`cohort-1-2-scientists-and-ai-founders.md`](./cohort-1-2-scientists-and-ai-founders.md) | `23` Cohort 1–2 profiles (Finding `#77`: lineage hubs vs. super-voting/PBC governance split) |
| `P6.02` | [`cohort-3-4-robotics-and-hardware-stewards.md`](./cohort-3-4-robotics-and-hardware-stewards.md) | `16` Cohort 3–4 profiles + `elon-musk` bridge (Finding `#78`: `50×–1,040×` Western humanoid claim gaps vs. multi-year silicon CapEx gates) |
| `P6.03` | [`cohort-5-7-capital-and-policy-brokers.md`](./cohort-5-7-capital-and-policy-brokers.md) | `20` Cohort 5–7 profiles + `mark-zuckerberg` bridge (Finding `#79`: quarterly capital leverage vs. multi-year regulatory lag) |
| `P6.04` | [`mentor-lineages-and-lab-schisms.md`](./mentor-lineages-and-lab-schisms.md) | `117` multiplex edges, `55/57` (`96.5%`) giant component, Top-5 Brandes `51.4%`, `H2: mixed_conditional` (`13/27 = 48.1%`) (Finding `#80`) |
| `P6.05` | [`worldview-evolution-and-revealed-preferences.md`](./worldview-evolution-and-revealed-preferences.md) | `81` shifts across `59/59` (`100.0%`) figures; `academic 0/12 (0.0%)` vs. `commercial 24/69 (34.8%)` reversed (Finding `#81`) |
| `P6.06` | [`agency-vs-structure-synthesis.md`](./agency-vs-structure-synthesis.md) | Cross-ring capstone *Timing-and-Shape Agency Within a Binding Physical-Capital Envelope* (`pooledAgencyVsStructureScore: null`, `H1–H4`) (Finding `#82`) |

## 3. SQLite Views (`4`) & Reproducible Analytical CLIs (`3`)

| SQLite View | View `#` | CLI Engine | Purpose |
| :--- | :---: | :--- | :--- |
| `v_key_figures` | `#7` | `bun run query` | Enriched 59-row decision-maker registry with `primary_source_count` & 1:1 `dossier_path` |
| `v_figure_relationships` | `#58` | `bun run analyze:people-network [--json]` | Brandes centrality, weakly connected components, `7×7` cohort matrices, `H1–H3` |
| `v_figure_stance_shifts` | `#59` | `bun run analyze:stance-shifts [--json]` | `7×3` topic & cohort matrices, role splits, `P4.17`/`P4.25`/`P5.03`/`P6.04` couplings, `H1–H3` |
| `v_figure_agency_structure_panel` | `#60` | `bun run analyze:agency-structure [--json]` | 25-column cross-ring agency-vs.-structure panel (`59/59` rows), 8 counterfactual cases, `H1–H4` |
| [`phase6-coverage-inventory.md`](../audits/phase6-coverage-inventory.md) | — | `bun run inventory:phase6 [--json] [--write]` | 7-domain Phase 6 epistemic coverage ledger & HTML explorer (`670` entities, `0 / 3,940` `unfilled_gap`) |

## 4. Individual Figure Dossier Directory (`59 / 59` Dedicated 1:1 Files)

### Cohort 1–2 — Foundational Scientists & Frontier AI Founders (`23` Files)

| Figure | `id` | Birth | Primary Org | Deg | Brandes | Shifts (`C/E/R`) | Dossier |
| :--- | :--- | :---: | :--- | :---: | ---: | :---: | :--- |
| Andrej Karpathy | `andrej-karpathy` | `1986` | `anthropic` | `9` | #21 (`41.18`) | `1` (`0/1/0`) | [`andrej-karpathy.md`](./figures/andrej-karpathy.md) |
| Arthur Mensch | `arthur-mensch` | `1992` | `mistral-ai` | `3` | #23 (`38.79`) | `1` (`0/1/0`) | [`arthur-mensch.md`](./figures/arthur-mensch.md) |
| Ashish Vaswani | `ashish-vaswani` | `1980` | `nvidia` | `2` | #41 (`0.00`) | `1` (`1/0/0`) | [`ashish-vaswani.md`](./figures/ashish-vaswani.md) |
| Daniela Amodei | `daniela-amodei` | `1987` | `anthropic` | `2` | #42 (`0.00`) | `1` (`1/0/0`) | [`daniela-amodei.md`](./figures/daniela-amodei.md) |
| Dario Amodei | `dario-amodei` | `1983` | `anthropic` | `7` | #14 (`80.25`) | `5` (`3/0/2`) | [`dario-amodei.md`](./figures/dario-amodei.md) |
| Demis Hassabis | `demis-hassabis` | `1976` | `google-deepmind` | `9` | #3 (`261.08`) | `2` (`0/1/1`) | [`demis-hassabis.md`](./figures/demis-hassabis.md) |
| Elon Musk | `elon-musk` | `1971` | `tesla` | `13` | #6 (`115.83`) | `5` (`0/0/5`) | [`elon-musk.md`](./figures/elon-musk.md) |
| Fei-Fei Li | `fei-fei-li` | `1976` | `stanford-university` | `2` | #35 (`3.89`) | `1` (`1/0/0`) | [`fei-fei-li.md`](./figures/fei-fei-li.md) |
| Geoffrey Hinton | `geoffrey-hinton` | `1947` | `university-of-toronto` | `6` | #12 (`88.82`) | `2` (`0/2/0`) | [`geoffrey-hinton.md`](./figures/geoffrey-hinton.md) |
| Greg Brockman | `greg-brockman` | `1987` | `openai` | `6` | #39 (`0.00`) | `1` (`0/0/1`) | [`greg-brockman.md`](./figures/greg-brockman.md) |
| Ilya Sutskever | `ilya-sutskever` | `1986` | `safe-superintelligence` | `10` | #17 (`62.69`) | `2` (`0/1/1`) | [`ilya-sutskever.md`](./figures/ilya-sutskever.md) |
| John Schulman | `john-schulman` | `1988` | `thinking-machines` | `8` | #30 (`9.22`) | `1` (`0/1/0`) | [`john-schulman.md`](./figures/john-schulman.md) |
| Jürgen Schmidhuber | `juergen-schmidhuber` | `1963` | `kaust` | `1` | #51 (`0.00`) | `1` (`1/0/0`) | [`juergen-schmidhuber.md`](./figures/juergen-schmidhuber.md) |
| Liang Wenfeng | `liang-wenfeng` | `1985` | `deepseek` | `0` | iso (`0.00`) | `1` (`1/0/0`) | [`liang-wenfeng.md`](./figures/liang-wenfeng.md) |
| Mark Zuckerberg | `mark-zuckerberg` | `1984` | `meta-ai` | `5` | #13 (`82.54`) | `1` (`0/0/1`) | [`mark-zuckerberg.md`](./figures/mark-zuckerberg.md) |
| Mira Murati | `mira-murati` | `1988` | `thinking-machines` | `3` | #40 (`0.00`) | `1` (`0/1/0`) | [`mira-murati.md`](./figures/mira-murati.md) |
| Mustafa Suleyman | `mustafa-suleyman` | `1984` | `microsoft` | `6` | #9 (`92.41`) | `1` (`0/0/1`) | [`mustafa-suleyman.md`](./figures/mustafa-suleyman.md) |
| Noam Shazeer | `noam-shazeer` | `1976` | `openai` | `2` | #46 (`0.00`) | `1` (`0/1/0`) | [`noam-shazeer.md`](./figures/noam-shazeer.md) |
| Richard S. Sutton | `richard-sutton` | `1957` | `university-of-alberta` | `1` | #56 (`0.00`) | `1` (`1/0/0`) | [`richard-sutton.md`](./figures/richard-sutton.md) |
| Sam Altman | `sam-altman` | `1985` | `openai` | `28` | #1 (`599.64`) | `5` (`0/1/4`) | [`sam-altman.md`](./figures/sam-altman.md) |
| Shane Legg | `shane-legg` | `1973` | `google-deepmind` | `3` | #18 (`53.00`) | `1` (`1/0/0`) | [`shane-legg.md`](./figures/shane-legg.md) |
| Yann LeCun | `yann-lecun` | `1960` | `ami-labs` | `3` | #27 (`20.73`) | `2` (`2/0/0`) | [`yann-lecun.md`](./figures/yann-lecun.md) |
| Yoshua Bengio | `yoshua-bengio` | `1964` | `mila-montreal` | `4` | #8 (`99.27`) | `2` (`1/1/0`) | [`yoshua-bengio.md`](./figures/yoshua-bengio.md) |

### Cohort 3–4 — Robotics Leaders & Hardware SPOF Stewards (`16` Files)

| Figure | `id` | Birth | Primary Org | Deg | Brandes | Shifts (`C/E/R`) | Dossier |
| :--- | :--- | :---: | :--- | :---: | ---: | :---: | :--- |
| Bernt Øivind Børnich | `bernt-bornich` | `null` | `1x-technologies` | `1` | #49 (`0.00`) | `1` (`0/0/1`) | [`bernt-bornich.md`](./figures/bernt-bornich.md) |
| Brett Adcock | `brett-adcock` | `1986` | `figure-ai` | `3` | #33 (`4.38`) | `1` (`0/0/1`) | [`brett-adcock.md`](./figures/brett-adcock.md) |
| C.C. Wei | `cc-wei` | `1953` | `tsmc` | `5` | #5 (`187.57`) | `1` (`1/0/0`) | [`cc-wei.md`](./figures/cc-wei.md) |
| Chey Tae-won | `chey-tae-won` | `1960` | `sk-group` | `2` | #36 (`3.23`) | `1` (`1/0/0`) | [`chey-tae-won.md`](./figures/chey-tae-won.md) |
| Christophe Fouquet | `christophe-fouquet` | `1973` | `asml` | `2` | #24 (`26.00`) | `1` (`1/0/0`) | [`christophe-fouquet.md`](./figures/christophe-fouquet.md) |
| Hock Tan | `hock-tan` | `1951` | `broadcom` | `3` | #16 (`66.50`) | `1` (`1/0/0`) | [`hock-tan.md`](./figures/hock-tan.md) |
| Jensen Huang | `jensen-huang` | `1963` | `nvidia` | `11` | #2 (`339.19`) | `3` (`3/0/0`) | [`jensen-huang.md`](./figures/jensen-huang.md) |
| Karol Hausman | `karol-hausman` | `null` | `physical-intelligence` | `2` | #43 (`0.00`) | `1` (`1/0/0`) | [`karol-hausman.md`](./figures/karol-hausman.md) |
| Lisa Su | `lisa-su` | `1969` | `amd` | `4` | #10 (`91.80`) | `1` (`0/1/0`) | [`lisa-su.md`](./figures/lisa-su.md) |
| Marc Raibert | `marc-raibert` | `1949` | `rai-institute` | `1` | #52 (`0.00`) | `1` (`1/0/0`) | [`marc-raibert.md`](./figures/marc-raibert.md) |
| Morris Chang | `morris-chang` | `1931` | `tsmc` | `2` | #25 (`26.00`) | `1` (`0/1/0`) | [`morris-chang.md`](./figures/morris-chang.md) |
| Peng Zhihui (Zhihui Jun) | `peng-zhihui` | `1993` | `agibot` | `1` | #54 (`0.00`) | `1` (`1/0/0`) | [`peng-zhihui.md`](./figures/peng-zhihui.md) |
| Peter Wennink | `peter-wennink` | `1957` | `asml` | `2` | #38 (`0.50`) | `1` (`0/1/0`) | [`peter-wennink.md`](./figures/peter-wennink.md) |
| Ren Zhengfei | `ren-zhengfei` | `1944` | `huawei` | `1` | #55 (`0.00`) | `1` (`1/0/0`) | [`ren-zhengfei.md`](./figures/ren-zhengfei.md) |
| Sergey Levine | `sergey-levine` | `null` | `physical-intelligence` | `2` | #48 (`0.00`) | `1` (`1/0/0`) | [`sergey-levine.md`](./figures/sergey-levine.md) |
| Wang Xingxing | `wang-xingxing` | `1990` | `unitree-robotics` | `0` | iso (`0.00`) | `1` (`1/0/0`) | [`wang-xingxing.md`](./figures/wang-xingxing.md) |

### Cohort 5–7 — Hyperscaler Allocators, Private-Credit/VC Brokers & Policy Architects (`20` Files)

| Figure | `id` | Birth | Primary Org | Deg | Brandes | Shifts (`C/E/R`) | Dossier |
| :--- | :--- | :---: | :--- | :---: | ---: | :---: | :--- |
| Andy Jassy | `andy-jassy` | `1968` | `amazon` | `4` | #31 (`7.50`) | `2` (`0/1/1`) | [`andy-jassy.md`](./figures/andy-jassy.md) |
| Beth Barnes | `beth-barnes` | `null` | `metr` | `2` | #15 (`78.71`) | `1` (`1/0/0`) | [`beth-barnes.md`](./figures/beth-barnes.md) |
| Daniel Gross | `daniel-gross` | `1991` | `meta-ai` | `4` | #26 (`21.34`) | `1` (`0/0/1`) | [`daniel-gross.md`](./figures/daniel-gross.md) |
| David Sacks | `david-sacks` | `1972` | `us-white-house` | `2` | #28 (`20.58`) | `1` (`1/0/0`) | [`david-sacks.md`](./figures/david-sacks.md) |
| Doug Ostrover | `doug-ostrover` | `null` | `blue-owl` | `2` | #37 (`2.92`) | `1` (`1/0/0`) | [`doug-ostrover.md`](./figures/doug-ostrover.md) |
| Gina Raimondo | `gina-raimondo` | `1971` | `us-commerce` | `2` | #19 (`53.00`) | `1` (`0/1/0`) | [`gina-raimondo.md`](./figures/gina-raimondo.md) |
| Ian Hogarth | `ian-hogarth` | `null` | `uk-aisi` | `3` | #7 (`106.39`) | `1` (`0/1/0`) | [`ian-hogarth.md`](./figures/ian-hogarth.md) |
| Jake Sullivan | `jake-sullivan` | `1976` | `us-white-house` | `1` | #50 (`0.00`) | `1` (`1/0/0`) | [`jake-sullivan.md`](./figures/jake-sullivan.md) |
| Larry Ellison | `larry-ellison` | `1944` | `oracle` | `3` | #22 (`40.17`) | `1` (`1/0/0`) | [`larry-ellison.md`](./figures/larry-ellison.md) |
| Lina Khan | `lina-khan` | `1989` | `ftc` | `5` | #29 (`20.44`) | `1` (`1/0/0`) | [`lina-khan.md`](./figures/lina-khan.md) |
| Marc Andreessen | `marc-andreessen` | `1971` | `andreessen-horowitz` | `2` | #32 (`4.70`) | `1` (`1/0/0`) | [`marc-andreessen.md`](./figures/marc-andreessen.md) |
| Marc Rowan | `marc-rowan` | `1962` | `apollo-global` | `1` | #53 (`0.00`) | `1` (`1/0/0`) | [`marc-rowan.md`](./figures/marc-rowan.md) |
| Margrethe Vestager | `margrethe-vestager` | `1968` | `european-commission` | `2` | #44 (`0.00`) | `1` (`1/0/0`) | [`margrethe-vestager.md`](./figures/margrethe-vestager.md) |
| Masayoshi Son | `masayoshi-son` | `1957` | `softbank` | `2` | #20 (`53.00`) | `1` (`0/0/1`) | [`masayoshi-son.md`](./figures/masayoshi-son.md) |
| Nat Friedman | `nat-friedman` | `1977` | `meta-ai` | `2` | #45 (`0.00`) | `1` (`0/1/0`) | [`nat-friedman.md`](./figures/nat-friedman.md) |
| Peter Thiel | `peter-thiel` | `1967` | `founders-fund` | `2` | #47 (`0.00`) | `1` (`1/0/0`) | [`peter-thiel.md`](./figures/peter-thiel.md) |
| Reid Hoffman | `reid-hoffman` | `1967` | `greylock` | `2` | #34 (`4.23`) | `1` (`0/0/1`) | [`reid-hoffman.md`](./figures/reid-hoffman.md) |
| Satya Nadella | `satya-nadella` | `1967` | `microsoft` | `7` | #11 (`88.98`) | `2` (`0/1/1`) | [`satya-nadella.md`](./figures/satya-nadella.md) |
| Sundar Pichai | `sundar-pichai` | `1972` | `alphabet` | `10` | #4 (`209.52`) | `2` (`0/1/1`) | [`sundar-pichai.md`](./figures/sundar-pichai.md) |
| Vinod Khosla | `vinod-khosla` | `1955` | `khosla-ventures` | `1` | #57 (`0.00`) | `1` (`1/0/0`) | [`vinod-khosla.md`](./figures/vinod-khosla.md) |

## 5. Ring 3B Timeline Milestones (`14` Wave-1 Anchored Events, `2015–2026`)

| Date | Event ID | Category | Title | Source Card |
| :---: | :--- | :--- | :--- | :--- |
| `2015-12-11` | `ms-2015-12-openai-nonprofit-founding` | `policy_legal` | OpenAI Founded as Non-Profit AI Research Company With $1B Pledge | [p601-openai-introducing-2015.md](../sources/digests/p601-openai-introducing-2015.md) |
| `2018-06-07` | `ms-2018-06-google-ai-principles-2018` | `policy_legal` | Google Publishes Original AI Principles Excluding Weapons and Surveillance Applications | [p605-google-ai-principles-2018.md](../sources/digests/p605-google-ai-principles-2018.md) |
| `2019-03-13` | `ms-2019-03-sutton-bitter-lesson` | `scaling_law` | Richard Sutton Publishes The Bitter Lesson Thesis on Compute-Scalable Learning | [p601-sutton-bitter-lesson-2019.md](../sources/digests/p601-sutton-bitter-lesson-2019.md) |
| `2021-01-26` | `ms-2021-01-anthropic-founded-diaspora` | `policy_legal` | Former OpenAI Safety Leaders Found Anthropic as a Public Benefit Corporation | [p604-wiki-anthropic.md](../sources/digests/p604-wiki-anthropic.md) |
| `2023-05-01` | `ms-2023-05-hinton-exits-google-safety-warning` | `policy_legal` | Geoffrey Hinton Exits Google to Speak Publicly About Frontier AI Risks | [p601-wiki-geoffrey-hinton.md](../sources/digests/p601-wiki-geoffrey-hinton.md) |
| `2023-09-19` | `ms-2023-09-anthropic-ltbt-charter` | `policy_legal` | Anthropic Details Five-Trustee Long-Term Benefit Trust Governance Structure | [p601-anthropic-ltbt-2023.md](../sources/digests/p601-anthropic-ltbt-2023.md) |
| `2023-11-17` | `ms-2023-11-openai-board-ousts-reinstates-altman` | `policy_legal` | OpenAI Non-Profit Board Removes CEO Sam Altman, Triggering Governance Crisis | [p604-wiki-removal-sam-altman.md](../sources/digests/p604-wiki-removal-sam-altman.md) |
| `2024-04-24` | `ms-2024-04-asml-fouquet-succeeds-wennink` | `infrastructure` | ASML Completes CEO Transition From Peter Wennink to Christophe Fouquet | [p604-wiki-asml-holding.md](../sources/digests/p604-wiki-asml-holding.md) |
| `2024-10-08` | `ms-2024-10-hinton-hopfield-nobel-physics` | `architecture` | Nobel Prize in Physics Awarded to Geoffrey Hinton and John Hopfield | [p601-nobel-physics-2024-hinton.md](../sources/digests/p601-nobel-physics-2024-hinton.md) |
| `2025-01-21` | `ms-2025-01-stargate-llc-jv-launch` | `infrastructure` | OpenAI, SoftBank, Oracle, and MGX Announce Stargate LLC Infrastructure JV | [p604-wiki-stargate-project.md](../sources/digests/p604-wiki-stargate-project.md) |
| `2025-02-04` | `ms-2025-02-google-revises-ai-principles` | `policy_legal` | Google Removes Explicit Weapons and Surveillance Exclusions From AI Principles | [p605-google-ai-principles-2025.md](../sources/digests/p605-google-ai-principles-2025.md) |
| `2025-06-30` | `ms-2025-06-meta-superintelligence-labs-launch` | `infrastructure` | Meta Establishes Meta Superintelligence Labs Recruiting Scale AI and NFDG Leaders | [p604-nfdg-meta-superintelligence-news.md](../sources/digests/p604-nfdg-meta-superintelligence-news.md) |
| `2025-10-06` | `ms-2025-10-amd-openai-6gw-warrant-deal` | `infrastructure` | AMD and OpenAI Sign 6-Gigawatt GPU Pact With Up to 160M-Share Equity Warrant | [p604-amd-openai-6gw-press-2025.md](../sources/digests/p604-amd-openai-6gw-press-2025.md) |
| `2026-05-18` | `ms-2026-05-musk-v-altman-jury-verdict` | `policy_legal` | Jury Returns Verdict for OpenAI and Executives in Musk v. Altman Trial | [p604-wiki-musk-v-openai.md](../sources/digests/p604-wiki-musk-v-openai.md) |

## 6. Verbatim Apache-2.0 Open-Cards (`2`) & OpenAlex-Cited Phase 6 Papers (`23`)

### Verbatim Permissive Open-Cards (`full_markdown_snapshot`, Pass `4a` Disk SHA-256 Parity)

- [`p6w1-github-openpi.md`](../sources/open-cards/p6w1-github-openpi.md) — `src-p6w1-github-openpi` (`Apache-2.0`, SHA `567fc57766bd…`): Physical Intelligence openpi Repository README (Open-Weight pi0 / pi0.5 Release)
- [`p6w1-hf-essential-rnj1.md`](../sources/open-cards/p6w1-hf-essential-rnj1.md) — `src-p6w1-hf-essential-rnj1` (`Apache-2.0`, SHA `11f18d72c034…`): EssentialAI/rnj-1 Model Card (8.3B Apache-2.0 Open-Weight Base Model)

### OpenAlex `CC0`-Cited Phase 6 Academic Papers (`13` Wave 2 + `8` `src-p606-oa-*` + `2` Shared VLA Papers)

| `source_id` | Title | Published | License | Citations | Velocity (`/yr`) | Digest Card |
| :--- | :--- | :---: | :--- | ---: | ---: | :--- |
| `src-p606-oa-jensen-meckling-1976` | Theory of the firm: Managerial behavior, agency costs and ownership structure (OpenAlex W2752617332, 117569 cites) | `1976-10-01` | `CC0-1.0` | `117,569` | `2351.4` | [p606-oa-jensen-meckling-1976.md](../sources/digests/p606-oa-jensen-meckling-1976.md) |
| `src-p604-neurips-2012-alexnet` | ImageNet Classification with Deep Convolutional Neural Networks (Krizhevsky, Sutskever & Hinton, NeurIPS 2012) | `2012-12-03` | `All-Rights-Reserved-Metadata-Only` | `58,006` | `6055` | [p604-neurips-2012-alexnet.md](../sources/digests/p604-neurips-2012-alexnet.md) |
| `src-p601-arxiv-1409-0575-imagenet` | ImageNet Large Scale Visual Recognition Challenge (arXiv:1409.0575) | `2014-09-01` | `arXiv-Non-Exclusive-Distribution` | `50,340` | `4448` | [p601-arxiv-1409-0575-imagenet.md](../sources/digests/p601-arxiv-1409-0575-imagenet.md) |
| `src-p601-arxiv-1707-06347-ppo` | Proximal Policy Optimization Algorithms (arXiv:1707.06347) | `2017-07-20` | `arXiv-Non-Exclusive-Distribution` | `44,949` | `12942.5` | [p601-arxiv-1707-06347-ppo.md](../sources/digests/p601-arxiv-1707-06347-ppo.md) |
| `src-p601-arxiv-1404-7828-schmidhuber` | Deep Learning in Neural Networks: An Overview (arXiv:1404.7828) | `2014-04-30` | `arXiv-Non-Exclusive-Distribution` | `23,694` | `1954` | [p601-arxiv-1404-7828-schmidhuber.md](../sources/digests/p601-arxiv-1404-7828-schmidhuber.md) |
| `src-p601-arxiv-1409-3215-seq2seq` | Sequence to Sequence Learning with Neural Networks (arXiv:1409.3215) | `2014-09-10` | `arXiv-Non-Exclusive-Distribution` | `21,345` | `1645.5` | [p601-arxiv-1409-3215-seq2seq.md](../sources/digests/p601-arxiv-1409-3215-seq2seq.md) |
| `src-p606-oa-arthur-1989-increasing-returns` | Competing Technologies, Increasing Returns, and Lock-In by Historical Events (OpenAlex W2129261459, 10075 cites) | `1989-03-01` | `CC0-1.0` | `10,075` | `272.3` | [p606-oa-arthur-1989-increasing-returns.md](../sources/digests/p606-oa-arthur-1989-increasing-returns.md) |
| `src-p606-oa-dosi-1982-paradigms` | Technological paradigms and technological trajectories (OpenAlex W1535129021, 9601 cites) | `1982-06-01` | `CC0-1.0` | `9,601` | `218.2` | [p606-oa-dosi-1982-paradigms.md](../sources/digests/p606-oa-dosi-1982-paradigms.md) |
| `src-p606-oa-david-1985-qwerty-aer` | Clio and the Economics of QWERTY (OpenAlex W1495886451, 9096 cites) | `1985-01-01` | `CC0-1.0` | `9,096` | `221.9` | [p606-oa-david-1985-qwerty-aer.md](../sources/digests/p606-oa-david-1985-qwerty-aer.md) |
| `src-vla-arxiv-2410-24164` | $π_0$: A Vision-Language-Action Flow Model for General Robot Control | `2024-10-31` | `arXiv-Non-Exclusive-Distribution` | `4,964` | `2477.5` | [vla-arxiv-2410-24164.md](../sources/digests/vla-arxiv-2410-24164.md) |
| `src-paper-other-industry-pi0-5-pi-0-5` | $π_{0.5}$: a Vision-Language-Action Model with Open-World Generalization | `2025-04-22` | `arXiv-Non-Exclusive-Distribution` | `3,256` | `1942.7` | [paper-other-industry-pi0-5-pi-0-5.md](../sources/digests/paper-other-industry-pi0-5-pi-0-5.md) |
| `src-p606-oa-nickolls-2008-cuda` | Scalable Parallel Programming with CUDA: Is CUDA the parallel programming model that application developers have been waiting for? (OpenAlex W3138798301, 2572 cites) | `2008-03-01` | `CC0-1.0` | `2,572` | `142.9` | [p606-oa-nickolls-2008-cuda.md](../sources/digests/p606-oa-nickolls-2008-cuda.md) |
| `src-p601-arxiv-2405-04434-deepseek-v2` | DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model (arXiv:2405.04434) | `2024-05-07` | `arXiv-Non-Exclusive-Distribution` | `2,352` | `1104` | [p601-arxiv-2405-04434-deepseek-v2.md](../sources/digests/p601-arxiv-2405-04434-deepseek-v2.md) |
| `src-p606-oa-lindholm-2008-tesla` | NVIDIA Tesla: A Unified Graphics and Computing Architecture (OpenAlex W2155503253, 1789 cites) | `2008-03-01` | `CC0-1.0` | `1,789` | `99.4` | [p606-oa-lindholm-2008-tesla.md](../sources/digests/p606-oa-lindholm-2008-tesla.md) |
| `src-p606-oa-perez-2010-paradigms` | Technological revolutions and techno-economic paradigms (OpenAlex W2032654443, 1661 cites) | `2009-09-15` | `CC0-1.0` | `1,661` | `97.7` | [p606-oa-perez-2010-paradigms.md](../sources/digests/p606-oa-perez-2010-paradigms.md) |
| `src-p606-arxiv-deepseek-llm-2024` | DeepSeek LLM: Scaling Open-Source Language Models with Longtermism (arXiv:2401.02954) | `2024-01-05` | `arXiv-Non-Exclusive-Distribution` | `1,620` | `709.5` | [p606-arxiv-deepseek-llm-2024.md](../sources/digests/p606-arxiv-deepseek-llm-2024.md) |
| `src-p601-arxiv-0712-3329-universal-intel` | Universal Intelligence: A Definition of Machine Intelligence (arXiv:0712.3329) | `2007-12-20` | `arXiv-Non-Exclusive-Distribution` | `1,572` | `320` | [p601-arxiv-0712-3329-universal-intel.md](../sources/digests/p601-arxiv-0712-3329-universal-intel.md) |
| `src-p605-khan-amazon-paradox-2017` | Amazon’s Antitrust Paradox (Yale Law Journal, Vol. 126, No. 3, Jan 2017) | `2017-01-01` | `All-Rights-Reserved-Metadata-Only` | `1,284` | `245.5` | [p605-khan-amazon-paradox-2017.md](../sources/digests/p605-khan-amazon-paradox-2017.md) |
| `src-p601-arxiv-1911-02150-mqa` | Fast Transformer Decoding: One Write-Head is All You Need (arXiv:1911.02150) | `2019-11-06` | `arXiv-Non-Exclusive-Distribution` | `1,212` | `460.5` | [p601-arxiv-1911-02150-mqa.md](../sources/digests/p601-arxiv-1911-02150-mqa.md) |
| `src-p606-oa-buck-2004-brook` | Brook for GPUs: stream computing on graphics hardware (OpenAlex W2032309817, 1024 cites) | `2004-08-01` | `CC0-1.0` | `1,024` | `46.5` | [p606-oa-buck-2004-brook.md](../sources/digests/p606-oa-buck-2004-brook.md) |
| `src-p6w1-arxiv-2102-11174-fwp` | Linear Transformers Are Secretly Fast Weight Programmers (arXiv:2102.11174) | `2021-02-22` | `CC-BY-4.0` | `924` | `365` | [p6w1-arxiv-2102-11174-fwp.md](../sources/digests/p6w1-arxiv-2102-11174-fwp.md) |
| `src-p602-arxiv-2604-15483-pi07` | π0.7: a Steerable Generalist Robotic Foundation Model with Emergent Capabilities (arXiv:2604.15483) | `2026-04-16` | `arXiv-Non-Exclusive-Distribution` | `267` | `133.5` | [p602-arxiv-2604-15483-pi07.md](../sources/digests/p602-arxiv-2604-15483-pi07.md) |
| `src-p602-arxiv-2401-12963-autort` | AutoRT: Embodied Foundation Models for Large Scale Orchestration of Robotic Agents (arXiv:2401.12963) | `2024-01-23` | `CC-BY-4.0` | `221` | `87` | [p602-arxiv-2401-12963-autort.md](../sources/digests/p602-arxiv-2401-12963-autort.md) |

## 7. Cross-Ring Navigation

- [Phase 6 Epistemic Coverage Inventory (`0 / 3,940`)](../audits/phase6-coverage-inventory.md) · [Ring 2 & 3A Macro, SPOF & Long-Durée](../macro/README.md) · [Ring 2B Embodied AI, Robotics & Labor](../robotics/README.md) · [Rings 2C–2D Software History, Ownership & SaaS Apocalypse](../software/README.md) · [Ring 3C Modular Brains & Cognition](../cognition/README.md) · [Ring 3D Neurochemical Drives & Power Equilibria](../evolutionary-dynamics/README.md) · [Ring 4 Audits, Security & Forecast Scorecards](../audits/README.md) · [Tier-1 Model Dossiers](../models/README.md) · [Structural Blockers (`13/13`) & Competing Regimes (`5/5`)](../audits/structural-blockers-and-regimes.md) · [`SPEC.md` §4.4B](../../SPEC.md)

