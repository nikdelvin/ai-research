# Interpersonal Lineages, Lab-Diaspora Schisms & Capital Network Graph (Ring 3B — *Paper VII*, `P6.04`)

> **Compliance & Epistemic Banner (Goldwater Rule, Anti-Doxxing, Litigation Neutrality & Non-Investment-Advice Notice)**:
> This monograph is strictly **public-record, non-clinical, academic economic and institutional research** prepared for *Paper VII* (*Figures Behind*). All `117` directed network edges in `data/people/relationships.jsonl` (post-Wave-1 expansion from `105` initial `P6.04` edges) rely exclusively on verifiable primary public records (official lab announcements, SEC filings, court dockets, European Commission press-corner API records, peer-reviewed papers, university technical reports, signed policy statements, and Wikipedia public-record summaries cached under `.cache/raw/people-relationships/2026-12-29/`).
> - **Goldwater Rule & Anti-Doxxing**: Zero armchair clinical/medical diagnoses, zero private contact details, zero residential addresses, and zero uncited gossip appear in `relationships.jsonl` or this monograph (mechanically enforced by Validator Pass `4at`).
> - **Litigation Neutrality (`2026-12` Procedural Posture)**: Contested disputes (`Musk v. Altman` N.D. Cal. `4:24-cv-04722`, `FTC v. Amazon` W.D. Wash. `2:23-cv-01495`, EU competition actions against Google, and the November 2023 OpenAI board crisis) present plaintiff allegations, defendant responses, and judicial/jury outcomes symmetrically. Contested pleadings are never stated as adjudicated fact.
> - **Non-Investment-Advice Rule**: Capital-investment, warrant, and SPV/joint-venture links describe institutional structure anchored in public disclosures and are strictly **not** investment, trading, or legal advice.
> - **Cross-Step Linkage Note**: All `59` `data/people/figures.yaml` nodes (`59/59` individual dossiers under [`./figures/`](./README.md)), `346` `data/registries/orgs.yaml` nodes, and `81` `data/people/stance-shifts.jsonl` rows (completed in [worldview-evolution-and-revealed-preferences.md](./worldview-evolution-and-revealed-preferences.md) & synthesized in [agency-vs-structure-synthesis.md](./agency-vs-structure-synthesis.md)) are live and reconciled. Non-59 institutional actors (e.g., OpenAI's Nov-2023 independent directors Helen Toner, Tasha McCauley, and Adam D'Angelo; Marcus Hutter; Pieter Abbeel; Paul Christiano; Alex Krizhevsky; Daniel Levy; Karén Simonyan) are documented transparently in edge summaries and prose rather than inflating the canonical node roster.

---

## 1. Live `2026-12` Verification Log & Excluded Traps

Before writing a single edge, `71` unique candidate URLs (`53` Batch 1 + `18` net-new Batch 2, counting `6` re-fetched `openai.com` posts once) were deduplicated against all `2,160` existing `sources.jsonl` rows (`3` exact URL collisions skipped: `OpenAI` Wikipedia, Bletchley Declaration, and NVIDIA FY2025 `10-K`). Out of `68` screened URLs, **`32` new `src-p604-*` `metadata_only` sources passed HTTP `200` verification with real byte-level SHA-256 hashes (`32 / 32 = 100.0%`, `0` `null`-SHA WAF fallbacks, `0` bare-root URLs, `0` unreferenced rows, `dup_urls = 4` exact preserved)**, and **`36` candidates were excluded** (`sweep-p604-interpersonal-network` in `data/audits/prisma-logs.jsonl`, row `#135`).

| Trap / Exclusion Category | Count | Concrete Examples Caught & Handled |
| :--- | :---: | :--- |
| Dead URLs (`HTTP 404`) | `11` | `figure.ai/news/figure-raises-675m`, `thinkingmachines.ai/mission/`, `1x.tech/...series-b`, `skhynix`, `blueowl`, `gov.uk` 2026/AISI slugs, `ftc.gov` amicus & PDF slugs, `White_House_AI_and_Crypto_Czar`, MSFT Nov-2023 URL |
| Wrong Entity / Docket ID | `2` | `courtlistener.com/docket/69019801` resolved to *United States v. Dunaway* (`2:24-cr-00086`) — replaced with verified **`69013420`** (`Musk v. Altman`, `4:24-cv-04722`); `mathgenealogy.org/id.php?id=105248` resolved to *M. El Azhari* — excluded |
| WAF / Anti-Bot (`403`/`429`/challenge) | `5` | `asml.com` (`403`), `broadcom.com` (`403`), `physicalintelligence.company` Vercel `429`, `searchworks.stanford.edu` JS support-ID gate, `tspace.library.utoronto.ca` *"Making sure you're not a bot!"* gate |
| Empty JS Shell / `HTTP 203` / Redirect Collision | `5` | `ec.europa.eu/commission/presscorner/detail/...` (`38B` Angular shell — switched Google Android to EC JSON API `IP/18/4581`; `IP/24/3921` returned `0B`), `pubmed` `203`, `History_of_OpenAI` redirecting onto existing `OpenAI` article |
| TLS Certificate Error | `1` | `vetta.org` Shane Legg PDF (`unable to verify the first certificate` — relied on `src-p604-wiki-marcus-hutter`) |
| Redundant / Not Directly Cited (R6 D5 Hygiene) | `12` | Pruned fetched pages not directly cited by an edge or Finding `#80` (e.g., `FLI` open letter without static Bengio line, `arXiv:1206.5538`/`1502.05477`/`1606.06565`, `EECS-2016-217`, redundant overview wikis) to keep `sources.jsonl` at `0` unreferenced rows |

### Verified Factual Corrections Enforced in Edge Encoding
- **Shane Legg's IDSIA PhD Advisor**: Cached `src-p604-wiki-marcus-hutter` confirms **Marcus Hutter** (not Jürgen Schmidhuber) was Legg's primary PhD advisor at IDSIA; Schmidhuber is therefore encoded via `lab_successor` (`IDSIA co-director → DeepMind co-founder`), never mislabeled as primary doctoral advisor.
- **Karol Hausman & Sergey Levine**: Hausman earned his PhD at USC (not under Levine), so they are linked strictly via `cofounder` (`karol-hausman < sergey-levine`, Physical Intelligence 2024).
- **OpenAI Dec 2015 Announcement (`src-p601-openai-introducing-2015`)**: Primary text names `sam-altman` and `elon-musk` as co-chairs, `greg-brockman` as CTO, `ilya-sutskever` as Research Director, and both `andrej-karpathy` and `john-schulman` as founding research members; **`yoshua-bengio` and `sergey-levine`** are named as *advisors* (not co-founders); and `reid-hoffman` and `peter-thiel` are named as *donors* (encoded as `capital_investor`, not `cofounder`).
- **PayPal Roles**: Neither Reid Hoffman nor David Sacks is mislabeled a PayPal co-founder (distinguishing Confinity/X.com founders from early executives).
- **Tesla → Figure AI Hiring**: `brett-adcock` did not work under Elon Musk at Tesla; Figure AI's verified canonical links run through its 2024 Series B investors (`OpenAI`, `NVIDIA`, `Microsoft`, plus non-59 Intel & Jeff Bezos), while Tesla Autopilot/Optimus engineer hiring (non-59 individuals) is noted qualitatively in §4.
- **`Musk v. Altman` (`4:24-cv-04722`) Trial & Defendant Posture**: Verified `CourtListener 69013420` + `Musk v. Altman - Wikipedia` confirm Satya Nadella testified as a witness (May 11, 2026) and Microsoft was listed as corporate affiliate rather than Satya Nadella being individually named as a plaintiff-versus-defendant target here; `litigation_adversary` therefore records `elon-musk -> sam-altman` and `elon-musk -> greg-brockman` only.
- **FLI 2023 Open Letter**: Static cached HTML did not verify Yoshua Bengio's signature line, whereas `src-p604-cais-statement-ai-risk-2023` directly verified `Hinton`, `Bengio`, `Hassabis`, `Altman`, and `Dario Amodei` in the raw HTML bytes; `policy_coalition` edges anchor strictly to the byte-verified CAIS statement.
- **Analytics Beacon False Positive Resolved**: Six `openai.com` primary posts (`317–351 KB`, exact `<title>`s) tripped a naive `/cdn-cgi/challenge-platform` substring check in Batch 1 and were cleanly re-captured with authentic HTTP-`200` SHA-256 hashes in Batch 2.

---

## 2. Global Graph Topology, Matrices & Top Brandes Hubs

All metrics below come directly from `bun run analyze:people-network --json` and SQLite View `#58 v_figure_relationships` (**`117`** rows post-Wave-1, up from `105` initial `P6.04` edges; **zero** manual graph math). Parallel multiplex edges are collapsed into an unweighted simple undirected graph for Brandes shortest-path betweenness centrality (`CB[v]/2` raw; normalized by `(n-1)(n-2)/2`); in/out/total degree retain full directed multiplex edges.

- **Canonical Nodes**: `59` total · **`57` connected (`96.6%`)** · **`2` isolated** (`liang-wenfeng`, `wang-xingxing`; `richard-sutton` repaired in Wave 1 via `demis-hassabis -> richard-sutton`).
- **Edges**: **`117` directed multiplex** · `102` unique undirected pairs (`13` multiplex pairs) · `39` cross-cohort edges (`33.3%`).
- **Schema Coverage**: **`8 / 8` `relation_type`s** · **`3 / 3` `tension_or_alliance` polarities** (`alliance: 67`, `neutral_institutional: 34`, `tension_or_schism: 16`).
- **Components**: **`4` weakly connected components** — Giant Component **`55` nodes (`96.5%` of connected; `93.2%` of all `59` — all `55/55` Western nodes unified!)**, `1` China hardware dyad (`peng-zhihui`/`ren-zhengfei`), and `2` isolates (`liang-wenfeng`, `wang-xingxing`).
- **Hub Concentration**: Top-5 Brandes betweenness hubs carry **`51.4%`** of total undirected shortest-path flow (`totalBetweennessSum = 3,106.00`).

### `relation_type × tension_or_alliance` Cross-Tabulation (`117` Edges)

| `relation_type` | `alliance` | `neutral_institutional` | `tension_or_schism` | Total |
| :--- | :---: | :---: | :---: | :---: |
| `cofounder` | `25` | `0` | `0` | **`25`** |
| `capital_investor` | `18` | `7` | `0` | **`25`** |
| `lab_successor` | `4` | `16` | `4` | **`24`** |
| `supply_chain_dependency` | `4` | `11` | `0` | **`15`** |
| `policy_coalition` | `11` | `0` | `0` | **`11`** |
| `board_governance_conflict` | `0` | `0` | `8` | **`8`** |
| `mentor_protege` | `5` | `0` | `0` | **`5`** |
| `litigation_adversary` | `0` | `0` | `4` | **`4`** |
| **Total** | **`67`** | **`34`** | **`16`** | **`117`** |

### Primary-Cohort `7 × 7` Adjacency Matrix (`cohorts[0]`, symmetric undirected counts)

| Cohort (`cohorts[0]`) | `found.` | `front.` | `robot.` | `hw_spof` | `hyper.` | `cap_vc` | `policy` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `foundational_scientist` | `14` | `23` | `2` | `1` | `6` | `2` | `1` |
| `frontier_ai_leader` | `23` | `12` | `2` | `5` | `8` | `9` | `2` |
| `robotics_leader` | `2` | `2` | `0` | `2` | `1` | `0` | `0` |
| `hardware_spof_steward` | `1` | `5` | `2` | `9` | `5` | `1` | `0` |
| `hyperscaler_allocator` | `6` | `8` | `1` | `5` | `0` | `1` | `5` |
| `capital_vc_broker` | `2` | `9` | `0` | `1` | `1` | `1` | `1` |
| `policy_safety_architect` | `1` | `2` | `0` | `0` | `5` | `1` | `4` |

### Top 15 Brandes Shortest-Path Betweenness Hubs

| Rank | Figure ID | Primary Org | In | Out | Total Deg | Unique Nb | Brandes Raw | Norm | Cohorts Touched |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | [`sam-altman`](./figures/sam-altman.md) | `openai` | `19` | `9` | `28` | `19` | **`599.64`** | `0.3628` | `7` |
| 2 | [`jensen-huang`](./figures/jensen-huang.md) | `nvidia` | `2` | `9` | `11` | `11` | **`339.19`** | `0.2052` | `7` |
| 3 | [`demis-hassabis`](./figures/demis-hassabis.md) | `google-deepmind` | `0` | `9` | `9` | `8` | **`261.08`** | `0.1579` | `5` |
| 4 | [`sundar-pichai`](./figures/sundar-pichai.md) | `alphabet` | `4` | `6` | `10` | `9` | **`209.52`** | `0.1267` | `6` |
| 5 | [`cc-wei`](./figures/cc-wei.md) | `tsmc` | `2` | `3` | `5` | `5` | **`187.57`** | `0.1135` | `3` |
| 6 | [`elon-musk`](./figures/elon-musk.md) | `tesla` | `3` | `10` | `13` | `9` | `115.83` | `0.0701` | `6` |
| 7 | [`ian-hogarth`](./figures/ian-hogarth.md) | `uk-aisi` | `2` | `1` | `3` | `3` | `106.39` | `0.0644` | `2` |
| 8 | [`yoshua-bengio`](./figures/yoshua-bengio.md) | `mila-montreal` | `4` | `0` | `4` | `4` | `99.27` | `0.0601` | `4` |
| 9 | [`mustafa-suleyman`](./figures/mustafa-suleyman.md) | `microsoft` | `4` | `2` | `6` | `5` | `92.41` | `0.0559` | `6` |
| 10 | [`lisa-su`](./figures/lisa-su.md) | `amd` | `2` | `2` | `4` | `3` | `91.80` | `0.0555` | `3` |
| 11 | [`satya-nadella`](./figures/satya-nadella.md) | `microsoft` | `2` | `5` | `7` | `6` | `88.98` | `0.0538` | `5` |
| 12 | [`geoffrey-hinton`](./figures/geoffrey-hinton.md) | `university-of-toronto` | `2` | `4` | `6` | `6` | `88.82` | `0.0537` | `5` |
| 13 | [`mark-zuckerberg`](./figures/mark-zuckerberg.md) | `meta-ai` | `3` | `2` | `5` | `5` | `82.54` | `0.0499` | `5` |
| 14 | [`dario-amodei`](./figures/dario-amodei.md) | `anthropic` | `4` | `3` | `7` | `6` | `80.25` | `0.0485` | `5` |
| 15 | [`beth-barnes`](./figures/beth-barnes.md) | `metr` | `1` | `1` | `2` | `2` | `78.71` | `0.0476` | `3` |

### Named Lineage Clusters

| Cluster ID | Members (Connected / Giant) | Internal Edges | Boundary Edges | Internal Density |
| :--- | :---: | :---: | :---: | :---: |
| `toronto_hinton` | `5` (`5` / `5`) | `6` | `20` | **`60.0%`** |
| `openai_diaspora` | `11` (`11` / `11`) | `32` | `26` | **`41.8%`** |
| `google_deepmind_diaspora` | `8` (`8` / `8`) | `8` | `13` | **`25.0%`** |
| `semiconductor_spof_spine` | `9` (`9` / `8`) | `9` | `14` | **`25.0%`** |
| `policy_antitrust_governance` | `7` (`7` / `7`) | `4` | `9` | **`19.0%`** |
| `china_open_weight_control` | `4` (`2` / **`0`**) | `1` | **`0`** | `16.7%` |
| `tesla_robotics_ai` | `8` (`8` / `8`) | `4` | `26` | `10.7%` |

---

## 3. Academic Mentor→Protégé Lineages (`5` Edges)

The dataset enforces strict advisor accuracy — only direct doctoral, postdoctoral, or undergraduate research mentoring ties inside the `59`-node roster are encoded as `mentor_protege`:

1. **University of Toronto → AlexNet / Turing Lineage**: `geoffrey-hinton` → `ilya-sutskever` (PhD 2007–2013; co-authored 2012 AlexNet with non-59 Alex Krizhevsky), `geoffrey-hinton` → `yann-lecun` (postdoc 1987–1988), and `geoffrey-hinton` → `andrej-karpathy` (undergraduate research mentorship 2007–2009).
2. **AT&T Bell Labs Lineage**: `yann-lecun` → `yoshua-bengio` (postdoc 1992–1993; later co-authored the 2015 *Nature* deep learning review and shared the 2018 ACM Turing Award).
3. **Stanford ImageNet Lineage**: `fei-fei-li` → `andrej-karpathy` (PhD advisor 2011–2016, pairing ImageNet vision recognition with deep neural networks).

**Explicit Non-Edges (Preventing False Attribution)**:
- `IDSIA` (`juergen-schmidhuber` → `shane-legg`): encoded as `lab_successor` (lab co-director → alumnus), because `src-p604-wiki-marcus-hutter` confirms **Marcus Hutter** (not Schmidhuber) was Legg's primary PhD advisor.
- `UC Berkeley` (`john-schulman`, `sergey-levine`): co-authored TRPO as peers under non-59 advisor **Pieter Abbeel**, not mentor→protégé.
- `USC` → `Physical Intelligence` (`karol-hausman`, `sergey-levine`): Hausman trained under Gaurav Sukhatme at USC; encoded solely as `cofounder`.
- `University of Alberta` (`richard-sutton`): trained under non-59 advisor **Andrew Barto** at UMass Amherst; connected into the Western giant component in Wave 1 via `demis-hassabis -> richard-sutton` (Google DeepMind Alberta collaboration; `liang-wenfeng` and `wang-xingxing` remain the `2` honest isolates).

---

## 4. Co-Founder & Lab-Diaspora Splinter Trees (`25` Co-Founder + `24` `lab_successor` Edges)

1. **OpenAI Founding & Diaspora (`32` internal edges, `41.8%` density)**: The December 2015 launch produced a dense 6-node internal clique (`andrej-karpathy`, `elon-musk`, `greg-brockman`, `ilya-sutskever`, `john-schulman`, `sam-altman` — `15` pairwise `cofounder` edges), which subsequently fractured into **five** distinct institutions: **Anthropic** (`dario-amodei`, `daniela-amodei`, Jan 2021), **METR / ARC Evals** (`beth-barnes`, 2022–2023, mentored by non-59 Paul Christiano), **Safe Superintelligence Inc.** (`ilya-sutskever` + `daniel-gross` + non-59 Daniel Levy, Jun 2024), **Thinking Machines Lab** (`mira-murati` + `john-schulman`, Feb 2025, following Schulman's 5-month stop at Anthropic), and **Eureka Labs → Anthropic** (`andrej-karpathy`, 2024–2026). Meanwhile `elon-musk` launched **xAI** (2023, later merged into **SpaceXSI** in 2026).
2. **Google Brain & DeepMind Diaspora (`8` internal / `13` boundary edges, `25.0%` density)**: DeepMind's 2010 London founding clique (`demis-hassabis`, `mustafa-suleyman`, `shane-legg`) spun off `mustafa-suleyman` → Google Policy (2019) → **Inflection AI** (2022, co-founded with `reid-hoffman` and non-59 Karén Simonyan) → **Microsoft AI** (Mar 2024), and `arthur-mensch` → **Mistral AI** (Apr 2023). Separately, Google Brain alumni `noam-shazeer` (Character.AI → Google DeepMind 2024 → OpenAI) and `ashish-vaswani` (Adept → Essential AI → NVIDIA) dispersed frontier Transformer expertise across rival stacks. `geoffrey-hinton` departed Google in May 2023 to speak independently on AI risk; `fei-fei-li` returned from Google Cloud sabbatical (2017–2018) to Stanford HAI and **World Labs**.
3. **Tesla → AI/Robotics Flows**: Canonical edges capture `elon-musk` → `andrej-karpathy` (Autopilot AI 2017–2022) and `elon-musk` → `mira-murati` (Model X 2013–2016). External hiring of former Tesla Autopilot/Optimus engineers (non-59 staff) by Figure AI is noted qualitatively without inventing a false executive link between Musk and Brett Adcock.
4. **Foundry, Lithography & China Hardware Successions**: Institutional handoffs anchor physical chokepoints — `morris-chang` → `cc-wei` (TSMC CEO 2018, Chairman 2024), `peter-wennink` → `christophe-fouquet` (ASML CEO Apr 2024), and `ren-zhengfei` → `peng-zhihui` (Huawei Top Minds 2020–2022 → AgiBot co-founder 2023).
5. **NFDG → Meta Superintelligence Gravity (`2025`)**: `daniel-gross` and `nat-friedman` co-led NFDG/AI Grant (2022–2025) until Meta's mid-2025 partial buyout pulled `nat-friedman` into Meta Superintelligence Labs and `daniel-gross` out of SSI CEO duties into Meta Compute (`ilya-sutskever` → `daniel-gross` `lab_successor`).

---

## 5. Boardroom Schisms, Litigation Fault Lines & Observer Structures (`8` Conflict + `4` Litigation Edges)

*Presented symmetrically with explicit `2026-12` procedural posture; pleadings represent party contentions rather than adjudicated fact unless decided by a court or jury.*

- **November 2023 OpenAI Board Crisis & WilmerHale Review (`ilya-sutskever -> sam-altman`)**: On November 17, 2023, OpenAI's nonprofit board (including `ilya-sutskever` and non-59 independent directors Helen Toner, Tasha McCauley, and Adam D'Angelo) voted to remove Altman citing lack of candor; Greg Brockman resigned in protest, Mira Murati briefly served as interim CEO, and Altman returned within days following employee petitions and Microsoft-mediated talks. Sutskever later expressed regret. A March 2024 WilmerHale review summary published by OpenAI concluded Altman's conduct *"did not mandate removal."*
- **February 2018 Governance Divergence (`elon-musk -> sam-altman`)**: Co-founders rejected Musk's 2018 proposal to take majority control or fold OpenAI into Tesla; Musk exited the board citing Tesla AI conflict publicly, setting the backdrop for subsequent litigation.
- **2020–2021 Safety-Pacing Divergence (`dario-amodei -> sam-altman`)**: Disagreements over scaling pace and commercial governance preceded the Amodei siblings and five colleagues departing to form Anthropic PBC with its Long-Term Benefit Trust.
- **2025 Meta Architecture Schism (`yann-lecun -> mark-zuckerberg`)**: Divergence between autoregressive LLM scaling and world-model research preceded LeCun's 2025 exit from Meta FAIR to launch AMI Labs.
- **Hyperscaler Board Observer Exit & FTC §6(b) Inquiry (`satya-nadella -> sam-altman`; `lina-khan -> satya-nadella / andy-jassy / sundar-pichai`)**: Following the Nov-2023 crisis, Microsoft took a non-voting OpenAI board observer seat and relinquished it in July 2024 amid U.S. FTC, EU, and UK scrutiny (Apple similarly declined a parallel observer seat). FTC Inquiry P246201 (launched Jan 2024; staff report Jan 2025) investigated governance, compute exclusivity, and investment terms across Microsoft–OpenAI, AWS–Anthropic, and Alphabet–Anthropic.
- **`Musk v. Altman` (N.D. Cal. `4:24-cv-04722`, `CourtListener 69013420`)**: Originally filed Feb 29, 2024 in San Francisco Superior Court and refiled in federal court Aug 5, 2024 (Judge Yvonne Gonzalez Rogers). Musk alleged breach of OpenAI's founding nonprofit mission; OpenAI denied the claims and countersued in April 2025 alleging competitive interference. Twelve former OpenAI employees filed an April 2025 amicus brief. Following a jury trial starting April 27, 2026 (featuring testimony by Musk, Jared Birchall, Shivon Zilis, and Microsoft CEO Satya Nadella on May 11, 2026), **the jury returned a verdict on May 18, 2026 in favor of OpenAI, Altman, and Brockman**, finding Musk's claims barred by the statute of limitations.
- **`FTC v. Amazon` (`W.D. Wash. 2:23-cv-01495`) & `EC v. Google` (`IP/18/4581`)**: Active U.S. monopoly litigation (filed Sep 2023 with 17 states; Amazon contests allegations as pro-consumer) and EU enforcement across Google Shopping (`€2.42B` fine upheld by ECJ Sep 2024), Android, and AdSense (contested across EU courts by Google).

---

## 6. Capital, Supply-Chain & Policy Coalition Overlays (`25` + `15` + `11` Edges)

- **Capital Reconsolidation & Circular Equity-Compute Loops (`25` `capital_investor` edges)**: Microsoft holds `~$135B` (`~27%` diluted) in post-Oct 2025 OpenAI Group PBC (`src-p604-msft-openai-pbc-oct2025`), plus Inflection AI (`~$650M` Mar 2024) and Mistral AI (`$16M` Feb 2024 + Jul 2026 compute deal). Amazon (`$4B` + AWS Trainium) and Alphabet (equity + up to `1M` Google Cloud TPUs, Oct 2025) co-anchor Anthropic. SoftBank (`40%`) and Oracle back OpenAI's Stargate LLC (`$500B` target). Private credit enters through Blue Owl–Meta Hyperion/Beignet (`$27.294B` Rule 144A notes, `$31.815B` off-BS per `Meta FY2025 10-K Note 5`) and Apollo–Broadcom `$35B` AI XPV financing facilitating `>1 GW` Anthropic compute (`Apollo Q3 2026 10-Q Notes 16–17`). AMD tied up to `160M` `$0.01` warrants to OpenAI's `6 GW` Instinct MI450 deployment. In robotics, OpenAI Startup Fund backs 1X Technologies, while OpenAI, NVIDIA, and Microsoft invested in Figure AI's 2024 Series B (before Figure ended its OpenAI collaboration in 2025).
- **Physical Silicon SPOF Spine (`15` `supply_chain_dependency` edges)**: Flows monotonically from **`christophe-fouquet` (ASML EUV, `100%`)** → **`cc-wei` (TSMC, leading-node + CoWoS; betweenness rank `#5`, `187.57`)** → **`jensen-huang` (NVIDIA, rank `#2`, `339.19`)**, **`lisa-su` (AMD)**, and **`hock-tan` (Broadcom)**, alongside **`chey-tae-won` (SK hynix HBM)** → NVIDIA → **all 5 hyperscalers (`nadella`, `pichai`, `jassy`, `zuckerberg`, `ellison`) + `elon-musk` (xAI/Tesla)**, with AMD `6 GW` adding a secondary edge into `sam-altman`.
- **Policy Coalitions (`11` `policy_coalition` edges)**: May 2023 CAIS extinction-risk co-signatories bridge commercial rivals (`hinton`/`bengio`/`dario-amodei`/`hassabis`/`altman`); `beth-barnes` ↔ `ian-hogarth` couple METR and UK AISI pre-deployment evaluations; `gina-raimondo` ↔ `jake-sullivan` anchor Biden-era export controls and `EO 14110` (rescinded Jan 2025 by `EO 14179`, unified into the Western giant component in Wave 1); `david-sacks` ↔ `marc-andreessen` represent the deregulatory/anti-capture axis; and `lina-khan` ↔ `margrethe-vestager` represent transatlantic competition enforcement.

---

## 7. Small-World Concentration vs. Capital-Reconsolidation Paradox & Steelmanned Counter-Evidence (`Finding #80`, `H1–H3`)

| Hypothesis | Verdict | Exact Live Graph Evidence | Steelmanned Counter-Evidence | Falsification Trigger |
| :---: | :---: | :--- | :--- | :--- |
| **`H1`** *Small-World Lineage Centrality* | `supported` | Giant component: **`55 / 57` connected (`96.5%`)** / `55 / 59` all (`93.2%`). Top-5 hubs carry **`51.4%`** of Brandes flow (`sam-altman` `599.64`, `jensen-huang` `339.19`, `demis-hassabis` `261.08`, `sundar-pichai` `209.52`, `cc-wei` `187.57`). Cross-cohort: `39 / 117` (`33.3%`). | **Sample-selection bias** mechanically amplifies small-world cohesion: curating the `59` most influential leaders selects specifically for brokers who cross paths, omitting tens of thousands of independent researchers. | Expanding to `>= 150` random top-cited AI/robotics authors leaves `< 50%` in the giant component or top-5 Brandes share `< 20%`. |
| **`H2`** *Schism-to-CapEx & SPOF Reconsolidation* | **`mixed_conditional`** *(updated post-W1 from `supported` `12/24 = 50.0%`)* | `36` schism/litigation/lab-successor edges touch **`27`** distinct splinter/challenged principals; **`13 / 27` (`48.1%`)** broad re-couple within **1 hop** (and 2 hops) via `capital_investor` or `supply_chain_dependency` to hyperscaler/silicon hubs. **Strict non-hub sensitivity**: excluding `6` self-hub targets already in `CAPITAL_AND_SPOF_HUBS` (`andy-jassy`, `satya-nadella`, `sundar-pichai`, `mark-zuckerberg`, plus `alliance` CEO handoffs `cc-wei`, `christophe-fouquet`) and `2` non-hub `alliance` `lab_successor` ties (`richard-sutton`, `shane-legg`) leaves **`7 / 19` (`36.8%`)** 1-hop/2-hop re-coupling — preserving `mixed_conditional` under both definitions. | Governance/safety splits yield genuine operational divergence (Anthropic LTBT, SSI zero-product mandate, METR external evals), and broad `48.1%` includes `6` self-hub targets. Shared reliance on MSFT/AMZN/GOOGL/NVDA/TSMC reflects fixed-cost economies of scale rather than collusion. | `>= 50%` of frontier splinter labs achieve competitive frontier training runs independently of hyperscaler equity/cloud deals and TSMC/NVIDIA silicon across `2027–2030`. |
| **`H3`** *Non-Western / Open-Weight Parallel Cluster Control* | `supported` | China/open-weight control (`liang-wenfeng`, `wang-xingxing`, `peng-zhihui`, `ren-zhengfei`): `2 / 4` connected (`ren-zhengfei -> peng-zhihui`), **`0 / 4` in Western giant component**, **`0` direct cross-West edges**. | Absence of direct mentor/co-founder ties does **not** imply intellectual isolation: Chinese labs consume public arXiv Transformer/RLVR/VLA literature and remain indirectly exposed to Western ASML/NVIDIA export controls. | Primary records document extensive direct co-founder/capital/mentoring linkages integrating DeepSeek/Unitree/AgiBot leadership into the Western Hinton–OpenAI–hyperscaler core. |

**Paradox Statement (*Paper X Finding `#80`*)**: Even when ideological, safety, or boardroom schisms splinter a frontier lab into nominally independent rivals (`OpenAI → Anthropic / SSI / Thinking Machines / xAI`), extreme fixed-cost CapEx and semiconductor chokepoints pull nearly half (`13 / 27`, **`48.1%`** broad; **`7 / 19`, `36.8%`** strict non-hub splinter sensitivity excluding `6` self-hub targets and `2` non-hub `alliance` `lab_successor` ties) of splinter/challenged principals straight back into **1-hop capital or silicon dependency** on the exact same five hyperscalers and `ASML → TSMC → NVIDIA/AMD` hub spine (`sam-altman`, `jensen-huang`, `demis-hassabis`, `sundar-pichai`, `cc-wei`). **Yet** the parallel Chinese/open-weight cluster (`H3`: `0` cross-West personal edges, `0` nodes in the Western giant component) demonstrates that frontier model and humanoid architectures converge *structurally* even outside the Western Hinton–OpenAI mentor tree — tested directly in [agency-vs-structure-synthesis.md](./agency-vs-structure-synthesis.md) (`P6.06`).

---

## 8. Provenance Summary & Cross-Monograph Links (Post-Wave-1/Wave-2)

- **Provenance**: `32` `src-p604-*` sources upgraded in Wave 2 from `metadata_only` to `structured_digest_only` (`100.0%` local `.md` across all **`2,286 / 2,286`** global canonical sources; `32 / 32` HTTP-`200` SHA-256 verified, `0` bare-root, `0` collisions, `0` unreferenced rows, `dup_urls = 4` exact preserved; `src-p604-neurips-2012-alexnet` carries **`58,006`** OpenAlex `CC0` citations at `6,055/yr`), plus direct reuse of certified Phase 6 (`src-p601..603-*`, `src-p6w1-*`) and SEC/FTC primary records (`src-meta-ai-10k-fy2025`, `src-apollo-10q-q3-2026`, `src-ftc-6b-ai-inquiry-launch-2024`, `src-ftc-doj-ec-cma-joint-2024`, `src-msft-inflection-blog-2024`). **Paper X Finding `#80` cites `src-p604-*` exclusively** (`24` IDs), preserving `0`-diff offline replay across all certified Phase 2–5 card adapters.
- **Database & Validator Artifacts**: SQLite View `#58 v_figure_relationships` (`60` SQL views / `61` JSON exports post-`P6.06`), zero-dependency CLI analyzer `bun run analyze:people-network [--json]` (`packages/cli/src/people-network.ts`), and Validator **Pass `4at`** (`6` mechanical locks + negative tests in `packages/cli/test/pipeline.test.ts`).
- **Completed Downstream Monographs & Index**: [Ring 3B Master Index (`59/59` Individual Dossiers)](./README.md) · [`P6.05` Longitudinal Stance-Shift Ledger (`81` shifts, `59/59` figures)](./worldview-evolution-and-revealed-preferences.md) · [`P6.06` Agency vs. Structure Synthesis (`H1–H4`)](./agency-vs-structure-synthesis.md).
