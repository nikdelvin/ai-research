# Interpersonal Lineages, Lab-Diaspora Schisms & Capital Network Graph (Ring 3B — *Paper VII*, `P6.04`)

> **Compliance & Epistemic Banner (Goldwater Rule, Anti-Doxxing, Litigation Neutrality & Non-Investment-Advice Notice)**:
> This monograph is strictly **public-record, non-clinical, academic economic and institutional research** prepared for *Paper VII* (*Figures Behind*). All `105` directed network edges in `data/people/relationships.jsonl` rely exclusively on verifiable primary public records (official lab announcements, SEC filings, court dockets, European Commission press-corner API records, peer-reviewed papers, university technical reports, signed policy statements, and Wikipedia public-record summaries cached under `.cache/raw/people-relationships/2026-12-29/`).
> - **Goldwater Rule & Anti-Doxxing**: Zero armchair clinical/medical diagnoses, zero private contact details, zero residential addresses, and zero uncited gossip appear in `relationships.jsonl` or this monograph (mechanically enforced by Validator Pass `4at`).
> - **Litigation Neutrality (`2026-12` Procedural Posture)**: Contested disputes (`Musk v. Altman` N.D. Cal. `4:24-cv-04722`, `FTC v. Amazon` W.D. Wash. `2:23-cv-01495`, EU competition actions against Google, and the November 2023 OpenAI board crisis) present plaintiff allegations, defendant responses, and judicial/jury outcomes symmetrically. Contested pleadings are never stated as adjudicated fact.
> - **Non-Investment-Advice Rule**: Capital-investment, warrant, and SPV/joint-venture links describe institutional structure anchored in public disclosures and are strictly **not** investment, trading, or legal advice.
> - **Boundary Note**: All `59` `data/people/figures.yaml` nodes, `346` `data/registries/orgs.yaml` nodes, and `0` `data/people/stance-shifts.jsonl` rows (reserved for `P6.05`) remain untouched. Non-59 institutional actors (e.g., OpenAI's Nov-2023 independent directors Helen Toner, Tasha McCauley, and Adam D'Angelo; Marcus Hutter; Pieter Abbeel; Paul Christiano; Alex Krizhevsky; Daniel Levy; Karén Simonyan) are documented transparently in edge summaries and prose rather than inflating the canonical node roster.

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

All metrics below come directly from `bun run analyze:people-network --json` and SQLite View `#58 v_figure_relationships` (`105` rows; **zero** manual graph math). Parallel multiplex edges are collapsed into an unweighted simple undirected graph for Brandes shortest-path betweenness centrality (`CB[v]/2` raw; normalized by `(n-1)(n-2)/2`); in/out/total degree retain full directed multiplex edges.

- **Canonical Nodes**: `59` total · **`56` connected (`94.9%`)** · **`3` isolated** (`liang-wenfeng`, `richard-sutton`, `wang-xingxing`).
- **Edges**: **`105` directed multiplex** · `90` unique undirected pairs (`13` multiplex pairs) · `35` cross-cohort edges (`33.3%`).
- **Schema Coverage**: **`8 / 8` `relation_type`s** · **`3 / 3` `tension_or_alliance` polarities** (`alliance: 59`, `neutral_institutional: 30`, `tension_or_schism: 16`).
- **Components**: **`7` weakly connected components** — Giant Component **`50` nodes (`89.3%` of connected; `84.7%` of all `59`)**, `3` dyads (`gina-raimondo`/`jake-sullivan`; `karol-hausman`/`sergey-levine`; `peng-zhihui`/`ren-zhengfei`), and `3` isolates (`liang-wenfeng`, `richard-sutton`, `wang-xingxing`).
- **Hub Concentration**: Top-5 Brandes betweenness hubs carry **`55.5%`** of total undirected shortest-path flow (`totalBetweennessSum = 2,574.00`).

### `relation_type × tension_or_alliance` Cross-Tabulation (`105` Edges)

| `relation_type` | `alliance` | `neutral_institutional` | `tension_or_schism` | Total |
| :--- | :---: | :---: | :---: | :---: |
| `cofounder` | `24` | `0` | `0` | **`24`** |
| `capital_investor` | `17` | `6` | `0` | **`23`** |
| `lab_successor` | `3` | `14` | `4` | **`21`** |
| `supply_chain_dependency` | `2` | `10` | `0` | **`12`** |
| `board_governance_conflict` | `0` | `0` | `8` | **`8`** |
| `policy_coalition` | `8` | `0` | `0` | **`8`** |
| `mentor_protege` | `5` | `0` | `0` | **`5`** |
| `litigation_adversary` | `0` | `0` | `4` | **`4`** |
| **Total** | **`59`** | **`30`** | **`16`** | **`105`** |

### Primary-Cohort `7 × 7` Adjacency Matrix (`cohorts[0]`, symmetric undirected counts)

| Cohort (`cohorts[0]`) | `found.` | `front.` | `robot.` | `hw_spof` | `hyper.` | `cap_vc` | `policy` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `foundational_scientist` | `12` | `23` | `1` | `0` | `6` | `2` | `0` |
| `frontier_ai_leader` | `23` | `12` | `2` | `5` | `8` | `8` | `1` |
| `robotics_leader` | `1` | `2` | `0` | `2` | `1` | `0` | `0` |
| `hardware_spof_steward` | `0` | `5` | `2` | `7` | `4` | `1` | `0` |
| `hyperscaler_allocator` | `6` | `8` | `1` | `4` | `0` | `0` | `5` |
| `capital_vc_broker` | `2` | `8` | `0` | `1` | `0` | `1` | `1` |
| `policy_safety_architect` | `0` | `1` | `0` | `0` | `5` | `1` | `3` |

### Top 15 Brandes Shortest-Path Betweenness Hubs

| Rank | Figure ID | Primary Org | In | Out | Total Deg | Unique Nb | Brandes Raw | Norm | Cohorts Touched |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `sam-altman` | `openai` | `19` | `9` | `28` | `19` | **`515.51`** | `0.3119` | `7` |
| 2 | `jensen-huang` | `nvidia` | `2` | `8` | `10` | `10` | **`370.61`** | `0.2242` | `6` |
| 3 | `cc-wei` | `tsmc` | `2` | `3` | `5` | `5` | **`235.28`** | `0.1423` | `3` |
| 4 | `sundar-pichai` | `alphabet` | `3` | `6` | `9` | `8` | **`174.02`** | `0.1053` | `5` |
| 5 | `satya-nadella` | `microsoft` | `2` | `5` | `7` | `6` | **`134.19`** | `0.0812` | `5` |
| 6 | `demis-hassabis` | `google-deepmind` | `0` | `6` | `6` | `5` | `116.83` | `0.0707` | `4` |
| 7 | `mark-zuckerberg` | `meta-ai` | `3` | `2` | `5` | `5` | `109.48` | `0.0662` | `5` |
| 8 | `arthur-mensch` | `mistral-ai` | `3` | `0` | `3` | `3` | `95.17` | `0.0576` | `4` |
| 9 | `lisa-su` | `amd` | `1` | `2` | `3` | `2` | `78.50` | `0.0475` | `3` |
| 10 | `dario-amodei` | `anthropic` | `4` | `3` | `7` | `6` | `76.72` | `0.0464` | `5` |
| 11 | `mustafa-suleyman` | `microsoft` | `4` | `2` | `6` | `5` | `68.50` | `0.0414` | `6` |
| 12 | `ilya-sutskever` | `safe-superintelligence` | `6` | `4` | `10` | `7` | `60.73` | `0.0367` | `5` |
| 13 | `geoffrey-hinton` | `university-of-toronto` | `2` | `4` | `6` | `6` | `51.22` | `0.0310` | `5` |
| 14 | `shane-legg` | `google-deepmind` | `3` | `0` | `3` | `3` | `48.00` | `0.0290` | `3` |
| 15 | `beth-barnes` | `metr` | `1` | `1` | `2` | `2` | `48.00` | `0.0290` | `3` |

### Named Lineage Clusters

| Cluster ID | Members (Connected / Giant) | Internal Edges | Boundary Edges | Internal Density |
| :--- | :---: | :---: | :---: | :---: |
| `toronto_hinton` | `5` (`5` / `5`) | `6` | `19` | **`60.0%`** |
| `openai_diaspora` | `11` (`11` / `11`) | `32` | `24` | **`41.8%`** |
| `semiconductor_spof_spine` | `9` (`9` / `8`) | `7` | `12` | `19.4%` |
| `google_deepmind_diaspora` | `8` (`8` / `6`) | `6` | `11` | `17.9%` |
| `china_open_weight_control` | `4` (`2` / **`0`**) | `1` | **`0`** | `16.7%` |
| `policy_antitrust_governance` | `7` (`7` / `5`) | `3` | `7` | `14.3%` |
| `tesla_robotics_ai` | `8` (`8` / `6`) | `4` | `22` | `10.7%` |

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
- `University of Alberta` (`richard-sutton`): trained under non-59 advisor **Andrew Barto** at UMass Amherst; remains an honest isolate inside this 59-node edge set.

---

## 4. Co-Founder & Lab-Diaspora Splinter Trees (`24` Co-Founder + `21` `lab_successor` Edges)

1. **OpenAI Founding & Diaspora (`32` internal edges, `41.8%` density)**: The December 2015 launch produced a dense 6-node internal clique (`andrej-karpathy`, `elon-musk`, `greg-brockman`, `ilya-sutskever`, `john-schulman`, `sam-altman` — `15` pairwise `cofounder` edges), which subsequently fractured into **five** distinct institutions: **Anthropic** (`dario-amodei`, `daniela-amodei`, Jan 2021), **METR / ARC Evals** (`beth-barnes`, 2022–2023, mentored by non-59 Paul Christiano), **Safe Superintelligence Inc.** (`ilya-sutskever` + `daniel-gross` + non-59 Daniel Levy, Jun 2024), **Thinking Machines Lab** (`mira-murati` + `john-schulman`, Feb 2025, following Schulman's 5-month stop at Anthropic), and **Eureka Labs → Anthropic** (`andrej-karpathy`, 2024–2026). Meanwhile `elon-musk` launched **xAI** (2023, later merged into **SpaceXSI** in 2026).
2. **Google Brain & DeepMind Diaspora (`6` internal / `11` boundary edges)**: DeepMind's 2010 London founding clique (`demis-hassabis`, `mustafa-suleyman`, `shane-legg`) spun off `mustafa-suleyman` → Google Policy (2019) → **Inflection AI** (2022, co-founded with `reid-hoffman` and non-59 Karén Simonyan) → **Microsoft AI** (Mar 2024), and `arthur-mensch` → **Mistral AI** (Apr 2023). Separately, Google Brain alumni `noam-shazeer` (Character.AI → Google DeepMind 2024 → OpenAI) and `ashish-vaswani` (Adept → Essential AI → NVIDIA) dispersed frontier Transformer expertise across rival stacks. `geoffrey-hinton` departed Google in May 2023 to speak independently on AI risk; `fei-fei-li` returned from Google Cloud sabbatical (2017–2018) to Stanford HAI and **World Labs**.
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

## 6. Capital, Supply-Chain & Policy Coalition Overlays (`23` + `12` + `8` Edges)

- **Capital Reconsolidation & Circular Equity-Compute Loops (`23` `capital_investor` edges)**: Microsoft holds `~$135B` (`~27%` diluted) in post-Oct 2025 OpenAI Group PBC (`src-p604-msft-openai-pbc-oct2025`), plus Inflection AI (`~$650M` Mar 2024) and Mistral AI (`$16M` Feb 2024 + Jul 2026 compute deal). Amazon (`$4B` + AWS Trainium) and Alphabet (equity + up to `1M` Google Cloud TPUs, Oct 2025) co-anchor Anthropic. SoftBank (`40%`) and Oracle back OpenAI's Stargate LLC (`$500B` target). Private credit enters through Blue Owl–Meta Hyperion/Beignet (`$27.294B` Rule 144A notes, `$31.815B` off-BS per `Meta FY2025 10-K Note 5`) and Apollo–Broadcom `$35B` AI XPV financing facilitating `>1 GW` Anthropic compute (`Apollo Q3 2026 10-Q Notes 16–17`). AMD tied up to `160M` `$0.01` warrants to OpenAI's `6 GW` Instinct MI450 deployment. In robotics, OpenAI Startup Fund backs 1X Technologies, while OpenAI, NVIDIA, and Microsoft invested in Figure AI's 2024 Series B (before Figure ended its OpenAI collaboration in 2025).
- **Physical Silicon SPOF Spine (`12` `supply_chain_dependency` edges)**: Flows monotonically from **`christophe-fouquet` (ASML EUV, `100%`)** → **`cc-wei` (TSMC, leading-node + CoWoS; betweenness rank `#3`, `235.28`)** → **`jensen-huang` (NVIDIA, rank `#2`, `370.61`)**, **`lisa-su` (AMD)**, and **`hock-tan` (Broadcom)**, alongside **`chey-tae-won` (SK hynix HBM)** → NVIDIA → **all 5 hyperscalers (`nadella`, `pichai`, `jassy`, `zuckerberg`, `ellison`) + `elon-musk` (xAI/Tesla)**, with AMD `6 GW` adding a secondary edge into `sam-altman`.
- **Policy Coalitions (`8` `policy_coalition` edges)**: May 2023 CAIS extinction-risk co-signatories bridge commercial rivals (`hinton`/`bengio`/`dario-amodei`/`hassabis`/`altman`); `beth-barnes` ↔ `ian-hogarth` couple METR and UK AISI pre-deployment evaluations; `gina-raimondo` ↔ `jake-sullivan` anchor Biden-era export controls and `EO 14110` (rescinded Jan 2025 by `EO 14179`, forming an isolated 2-node dyad); `david-sacks` ↔ `marc-andreessen` represent the deregulatory/anti-capture axis; and `lina-khan` ↔ `margrethe-vestager` represent transatlantic competition enforcement.

---

## 7. Small-World Concentration vs. Capital-Reconsolidation Paradox & Steelmanned Counter-Evidence (`Finding #80`, `H1–H3`)

| Hypothesis | Verdict | Exact Live Graph Evidence | Steelmanned Counter-Evidence | Falsification Trigger |
| :---: | :---: | :--- | :--- | :--- |
| **`H1`** *Small-World Lineage Centrality* | `supported` | Giant component: **`50 / 56` connected (`89.3%`)** / `50 / 59` all (`84.7%`). Top-5 hubs carry **`55.5%`** of Brandes flow (`sam-altman` `515.51`, `jensen-huang` `370.61`, `cc-wei` `235.28`, `sundar-pichai` `174.02`, `satya-nadella` `134.19`). Cross-cohort: `35 / 105` (`33.3%`). | **Sample-selection bias** mechanically amplifies small-world cohesion: curating the `59` most influential leaders selects specifically for brokers who cross paths, omitting tens of thousands of independent researchers. | Expanding to `>= 150` random top-cited AI/robotics authors leaves `< 50%` in the giant component or top-5 Brandes share `< 20%`. |
| **`H2`** *Schism-to-CapEx & SPOF Reconsolidation* | `supported` | `33` schism/litigation/lab-successor edges touch **`24`** distinct splinter/challenged principals; **`12 / 24` (`50.0%`)** re-couple within **1 hop** (and 2 hops) via `capital_investor` or `supply_chain_dependency` to hyperscaler/silicon hubs. | Governance/safety splits yield genuine operational divergence (Anthropic LTBT, SSI zero-product mandate, METR external evals). Shared reliance on MSFT/AMZN/GOOGL/NVDA/TSMC reflects fixed-cost economies of scale rather than collusion. | `>= 50%` of frontier splinter labs achieve competitive frontier training runs independently of hyperscaler equity/cloud deals and TSMC/NVIDIA silicon across `2027–2030`. |
| **`H3`** *Non-Western / Open-Weight Parallel Cluster Control* | `supported` | China/open-weight control (`liang-wenfeng`, `wang-xingxing`, `peng-zhihui`, `ren-zhengfei`): `2 / 4` connected (`ren-zhengfei -> peng-zhihui`), **`0 / 4` in Western giant component**, **`0` direct cross-West edges**. | Absence of direct mentor/co-founder ties does **not** imply intellectual isolation: Chinese labs consume public arXiv Transformer/RLVR/VLA literature and remain indirectly exposed to Western ASML/NVIDIA export controls. | Primary records document extensive direct co-founder/capital/mentoring linkages integrating DeepSeek/Unitree/AgiBot leadership into the Western Hinton–OpenAI–hyperscaler core. |

**Paradox Statement (*Paper X Finding `#80`*)**: Even when ideological, safety, or boardroom schisms splinter a frontier lab into nominally independent rivals (`OpenAI → Anthropic / SSI / Thinking Machines / xAI`), extreme fixed-cost CapEx and semiconductor chokepoints pull half (`12 / 24`, `50.0%`) of all splinter/challenged principals straight back into **1-hop capital or silicon dependency** on the exact same five hyperscalers and `ASML → TSMC → NVIDIA/AMD` hub spine (`sam-altman`, `jensen-huang`, `cc-wei`, `sundar-pichai`, `satya-nadella`). **Yet** the parallel Chinese/open-weight cluster (`H3`: `0` cross-West personal edges, `0` nodes in the Western giant component) demonstrates that frontier model and humanoid architectures converge *structurally* even outside the Western Hinton–OpenAI mentor tree — a core empirical control passed directly into `P6.06` (*Individual Agency vs. Structural Determinism*).

---

## 8. Provenance Summary & Handoff to `P6.05`–`P6.06`

- **Provenance**: `32` new `src-p604-*` `metadata_only` rows (`32 / 32 = 100.0%` HTTP-`200` SHA-256 verified, `0` bare-root, `0` collisions, `0` unreferenced rows, `dup_urls = 4` exact preserved; `sources.jsonl: 2,160 → 2,192`), plus direct reuse of certified Phase 6 (`src-p601..603-*`) and SEC/FTC primary records (`src-meta-ai-10k-fy2025`, `src-apollo-10q-q3-2026`, `src-ftc-6b-ai-inquiry-launch-2024`, `src-ftc-doj-ec-cma-joint-2024`, `src-msft-inflection-blog-2024`) on specific edges. **Paper X Finding `#80` cites `src-p604-*` exclusively** (`24` IDs), preserving `0`-diff offline replay across all certified Phase 2–5 card adapters.
- **Database & Validator Artifacts**: SQLite View `#58 v_figure_relationships` (`57 → 58` SQL views; `58 → 59` JSON exports), zero-dependency CLI analyzer `bun run analyze:people-network [--json]` (`packages/cli/src/people-network.ts`), and Validator **Pass `4at`** (`6` mechanical locks + negative tests in `packages/cli/test/pipeline.test.ts`).
- **Handoff to `P6.05`**: `data/people/stance-shifts.jsonl` remains untouched at `0` rows, ready for longitudinal stated-vs-revealed-preference audits across `open_vs_closed_weights`, `nonprofit_vs_forprofit`, `safety_vs_speed`, `china_export_controls`, `robotics_timelines`, `labor_displacement`, and `regulatory_posture`.
- **Handoff to `P6.06`**: Feed `H1` (`55.5%` top-5 Brandes share, selection-bias control), `H2` (`50.0%` 1-hop CapEx/SPOF reconsolidation), and `H3` (`0 / 4` China nodes in Western giant component) directly into the *Individual Agency vs. Structural Determinism* synthesis matrix.
