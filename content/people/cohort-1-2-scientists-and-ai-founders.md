# Ring 3B / Paper VII — Foundational Scientists & Frontier AI Lab Founders (Cohorts 1–2)

> **Goldwater-Rule, Anti-Doxxing & Non-Investment-Advice Compliance Banner**: Every profile in this monograph relies exclusively on **verifiable public records** (Nobel Prize biographical facts, university faculty directories, peer-reviewed/arXiv papers, official lab governance statements, SEC EDGAR proxy filings, UK government reports, and public-record biographical entries captured `2026-12-29`). In compliance with `AGENTS.md` §4 and Validator **Pass `4aq`**, this document contains **zero armchair clinical or medical diagnoses**, **zero private residential/contact PII**, **zero uncited personal gossip**, and **zero partisan ad hominem framing**. Capital-structure, voting-power, and reverse-acquihire figures are strictly academic economic research anchored in audited public filings (`SEC EDGAR`, `FTC`/`DOJ`, `CMA`) rather than investment advice. Every documented tension point is paired with a **steelmanned sympathetic counter-reading** stating each actor's public rationale.

- **Step / Release**: `P6.01` (`2026-12-29`, Ring 3B — *Paper VII: Figures Behind*)
- **Canonical Records**: `23` Cohort 1–2 `key_figures` (`11` Cohort 1 + `12` Cohort 2; `34` total rows in `data/people/figures.yaml` with `11` Cohort 3–5 seed rows preserved untouched for `P6.02`–`P6.03`)
- **Primary Provenance**: `61` new non-colliding `src-p601-*` `metadata_only` `PrimarySource` entries (`57/61` HTTP-`200` byte-verified SHA-256 cached under `.cache/raw/people-cohort12/2026-12-29/`; `4/61` honest `content_sha256: null` on ACM HTTP-`403` WAF pages; `0` synthetic SHAs; `dup_urls = 4` legacy exact); `elon-musk` additionally retains `src-tesla-optimus-20k-week-2026`
- **Graph Boundaries**: `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) remain intentionally empty until `P6.04` and `P6.05` synthesize complete 7-cohort graphs.
- **Synthesis Ledger**: Anchored to *Paper X* Finding **`#77`** (`find-cohort12-lineage-concentration-and-governance-divergence-2026`).

---

## 1. Documentary Methodology & 6-Part Public-Record Rubric

Each of the `23` Cohorts 1–2 profiles obeys the uniform 6-part public-record template locked in `runs/phase_6_step_01/grill.md` (`P6.01-Q3`):

1. **Biographical & Institutional Metadata** — Canonical slug, birth year (flagging any 1-year discrepancy across public sources), nationality ISO-2 codes, cohort tags, live `2026-12` primary organization FK (zero `other-industry` placeholders), affiliated organizations, and cited `src-p601-*` IDs.
2. **Formative Background & Intellectual Lineage** — Verifiable academic training, PhD/postdoc mentors, and formative institutional environments.
3. **Observed Intellectual & Organizational Trajectory** — Dated milestones, major architectures/papers/products, and verified `2024–2026` institutional transitions.
4. **Stated Worldview Tags & Observable Decision Style** — Grounded exclusively in observable technical, hiring, publishing, governance, or capital-allocation choices.
5. **Formal Governance, Voting & Capital Control** — Explicit separation of non-equity academic legitimacy, PBC/trust charters, hyperscaler executive authority, and super-voting share structures anchored to live SQLite (`v_governance_forensics_sbc`, `v_antitrust_acquihire_rulings`, `v_claim_audits`, `models`).
6. **Documented Tension Points & Steelmanned Sympathetic Counter-Reading** — Public disputes or revealed tradeoffs paired symmetrically with each actor's stated strategic or scientific rationale.

### Live `2026-12` Deviations From Initial `plan.md` Roster Table

Live primary-source verification on `2026-12-29` caught **five material 2025–2026 career/data updates** relative to the `2024`-era seed file and preliminary `plan.md` targets. Every canonical field in `data/people/figures.yaml` reflects the live-verified `2026-12` primary record:

| Figure (`id`) | Prior Seed / Draft Assumption | Live-Verified `2026-12` Primary Record | Source Anchors |
| :--- | :--- | :--- | :--- |
| `yann-lecun` | `primary_org_id: meta-ai` | Departed Meta Platforms Nov 2025; co-founded **AMI Labs** (Dec 2025, `$1.03B` seed); retains **NYU** Courant professorship → `primary_org_id: ami-labs` | `src-p601-wiki-yann-lecun`, `src-p601-wiki-ami-labs`, `src-p601-nyu-lecun-faculty` |
| `ashish-vaswani` | `birth_year: 1986`, `BITS Pilani`, `primary_org_id: essential-ai` | **`birth_year: 1980`**, **BIT Mesra** (`Birla Institute of Technology, Mesra`), Essential AI **acqui-hired by NVIDIA (June 2026)** → `primary_org_id: nvidia` | `src-p601-wiki-ashish-vaswani`, `src-p601-essential-ai-about` |
| `noam-shazeer` | `primary_org_id: alphabet` / `google-deepmind` | Returned to Google DeepMind (Aug 2024 `~$2.7B` Character.AI deal); elected NAE (2026); **announced move from Google to OpenAI (June 2026)** → `primary_org_id: openai` | `src-p601-wiki-noam-shazeer`, `src-p601-arxiv-1911-02150-mqa` |
| `andrej-karpathy` | `primary_org_id: eureka-labs` | Founded Eureka Labs (`2024–2026`); coined *vibe coding* (2025) & *agentic engineering* (Feb 2026); **joined Anthropic pretraining team (2026)** → `primary_org_id: anthropic` | `src-p601-wiki-andrej-karpathy`, `src-p601-karpathy-about` |
| `elon-musk` | Standalone `xai` affiliate | SpaceX completed all-stock acquisition of **xAI (Feb 2, 2026)**, rebranded **SpaceX Super Intelligence** ahead of SpaceX June 2026 Nasdaq IPO → added `spacex` affiliate | `src-p601-xai-company`, `src-p601-wiki-elon-musk` |

Additional birth-year corrections verified from live records: `greg-brockman` (`1987-11-29`, not `1988`); `richard-sutton` (`1957` or `1958` — canonical `1957`, noted in `key_tension_points`); `shane-legg` (`1973` or `1974` — canonical `1973`, noted in `key_tension_points`, nationality `[NZ, GB]`).

---

## 2. Quantitative Cross-Cohort Summary (Live SQLite Anchors)

### 2.1 Cohort 1–2 Roster Distribution (`v_key_figures`, `n = 23`)

| Dimension | Breakdown (`n = 23` Cohort 1–2) |
| :--- | :--- |
| **Primary Cohort Assignment** | `11` Cohort 1 (`foundational_scientist`), `12` Cohort 2 (`frontier_ai_leader`) |
| **Multi-Cohort Tag Totals** | `frontier_ai_leader`: `17` · `foundational_scientist`: `13` · `policy_safety_architect`: `6` · `robotics_leader`: `3` (`Karpathy`, `Murati`, `Musk`) · `capital_vc_broker`: `3` (`Altman`, `Liang`, `Musk`) · `hyperscaler_allocator`: `1` (`Zuckerberg`) |
| **Birth-Decade Distribution** | `1940s`: `1` (`Hinton 1947`) · `1950s`: `1` (`Sutton 1957`) · `1960s`: `3` (`LeCun 1960`, `Schmidhuber 1963`, `Bengio 1964`) · `1970s`: `5` (`Musk 1971`, `Legg 1973`, `Hassabis/Li/Shazeer 1976`) · `1980s`: `12` (`Vaswani 1980`, `Dario Amodei 1983`, `Suleyman/Zuckerberg 1984`, `Altman/Liang 1985`, `Sutskever/Karpathy 1986`, `Brockman/Daniela Amodei 1987`, `Schulman/Murati 1988`) · `1990s`: `1` (`Mensch 1992`) |
| **Primary Org Country (`primary_org_country`)** | `US`: `14` · `CA`: `3` (`university-of-toronto`, `mila-montreal`, `university-of-alberta`) · `GB`: `2` (`google-deepmind` ×2) · `FR`: `2` (`ami-labs`, `mistral-ai`) · `CN`: `1` (`deepseek`) · `SA`: `1` (`kaust`) |
| **Placeholder Orgs (`other-industry`)** | **`0 / 23`** (down from `2 / 14` in the seed file) |
| **Primary Sources per Figure** | Minimum **`2`**, maximum **`4`**, `100%` `metadata_only` (`61` new `src-p601-*` + `1` existing `src-tesla-optimus-20k-week-2026`) |

### 2.2 Four Primary Intellectual & Organizational Lineage Hubs

| Lineage Hub | Tracked Cohort 1–2 Figures (`n = 23`) | Cross-Ring Empirical Output (`models` / `models_tier2`) |
| :--- | :--- | :--- |
| **Toronto / Connectionist Hub (`Hinton`)** | `Hinton` (faculty), `Sutskever` (PhD), `LeCun` (postdoc), `Karpathy` (UG), `Bengio` (2018 Turing co-laureate) | Catalyzed AlexNet (2012), seq2seq (2014), CNNs/JEPA, and OpenAI founding scientific core |
| **Google Brain / Transformer-8 & DeepMind** | `Vaswani`, `Shazeer`, `Hassabis`, `Legg`, `Mensch`, `Suleyman`, `Dario Amodei` (prior), `Sutskever` (prior), `Hinton` (prior) | **`4`** Tier-1 + **`202`** Tier-2 `google-deepmind` models (`2017–2026`); both Transformer co-authors tracked left Google (one returned via `~$2.7B` Character.AI deal and exited again in June 2026) |
| **Stanford / ImageNet & Academic AI** | `Fei-Fei Li` (faculty), `Karpathy` (PhD), `Dario Amodei` (postdoc), `Altman` (attended), `Sutton` (BA) | ImageNet ILSVRC (`arXiv:1409.0575`) unlocked modern computer vision; yet pure-academic share of `2026` `models_tier2` releases dropped to **`1 / 278` (`0.36%`)** (`0.00%` of `2026` frontier Tier-1) |
| **OpenAI Founding Diaspora (`2015–2026`)** | `Altman`, `Brockman` (retained), `Sutskever` (`SSI`), `Dario & Daniela Amodei` (`Anthropic`), `Murati` & `Schulman` (`Thinking Machines`), `Karpathy` (`Eureka → Anthropic`), `Musk` (`xAI → SpaceXSI`), `Shazeer` (joined `2026`) | **`8`** Tier-1 + **`108`** Tier-2 `openai`, **`2`** + **`33`** `anthropic`, **`1`** + **`30`** `mistral-ai`, **`2`** + **`27`** `deepseek`, **`2`** + **`93`** `meta-ai` |

### 2.3 Governance & Voting-Control Archetypes Coupled to Ring 2 & Ring 4 SQLite

| Governance Archetype | Cohort 1–2 Figures | Structural Control Mechanism | Cross-Ring SQLite Anchor |
| :--- | :--- | :--- | :--- |
| **Non-Equity Academic / Normative Steward** | `Hinton`, `Bengio`, `Schmidhuber`, `Sutton` (`Fei-Fei Li` hybrid w/ `World Labs`) | Zero corporate voting shares; influence via Nobel/Turing legitimacy, safety panels, or sovereign university labs | `1 / 278` (`0.36%`) academic share of `2026` `models_tier2` |
| **Super-Voting / Controlling Industrial Founder** | `Zuckerberg` (`Meta`), `Musk` (`Tesla`, `SpaceXSI`), `Liang` (`DeepSeek` / `High-Flyer`) | Meta 2025 DEF 14A: **`61.0%`** voting power (`342.6M` Class B, `99.8%` of class); Meta 2026 DEF 14A (`src-meta-def14a-2026`): **`60.8%`** (`341.8M` Class B, `~14%` economic); DeepSeek self-funded by High-Flyer without VC dilution | `meta-ai` `FY2025`: `$69.69B` CapEx (`+$32.43B` YoY), `$20.43B` SBC (`10.2%` rev); `v_claim_audits`: `meta-ai` `7` claims, `xai` `8` claims |
| **Public Benefit Corporation (PBC) w/ Nonprofit or Trust** | `Altman`, `Brockman` (`OpenAI Group PBC`), `Dario & Daniela Amodei` (`Anthropic PBC` + `LTBT`), `Murati`, `Schulman` (`Thinking Machines PBC`) | OpenAI Oct 28, 2025 recapitalization places `OpenAI Group PBC` under `OpenAI Foundation`; Anthropic uses `Long-Term Benefit Trust` board selection rights | `openai` `8` claims (`1` `safety_rsp`); `anthropic` `8` claims (`2` `safety_rsp`: `-0.38` verified HarmBench + `rsp-v3` pivot) |
| **Hyperscaler Executive / Acquired Technical Lead** | `Hassabis`, `Legg` (`Alphabet`/`DeepMind`), `Suleyman` (`Microsoft AI`), `Vaswani` (`NVIDIA`), `Karpathy` (`Anthropic`), `Shazeer` (`OpenAI`) | Senior scientific/product leadership inside larger balance sheets or post-reverse-acquihire structures | `alphabet` `FY2025`: `$91.45B` CapEx, `$24.95B` SBC (`6.2%` rev); `v_antitrust_acquihire_rulings`: `10` actions incl. `2026-12-17` FTC/DOJ Joint Policy Statement |
| **Independent / Sovereign-Scale Venture Founder** | `LeCun` (`AMI Labs`), `Sutskever` (`SSI`), `Mensch` (`Mistral AI`), `Fei-Fei Li` (`World Labs` co-founder) | Pure-research or regional-sovereignty capital insulated from immediate ad/cloud quarterly margins (`$1.03B` AMI seed; `$30B` SSI valuation) | EU AI Act & sovereign compute positioning (`mistral-ai`: `1` Tier-1, `30` Tier-2) |

---

## 3. Cohort 1 — Foundational Scientists & Paradigm Architects (`11` Profiles)

### 3.1 Geoffrey Hinton (`geoffrey-hinton`)
- **Metadata**: Born `1947` (`GB`, `CA`) · Cohorts: `foundational_scientist`, `policy_safety_architect` · Primary org: `university-of-toronto` · Affiliates: `alphabet`, `university-of-cambridge`, `university-of-edinburgh`, `cmu` · Sources: `src-p601-nobel-physics-2024-hinton`, `src-p601-utoronto-hinton-home`, `src-p601-turing-2018-hinton`, `src-p601-wiki-geoffrey-hinton`.
- **Formative Background & Lineage**: BA in Experimental Psychology (University of Cambridge); PhD in AI (University of Edinburgh, supervised by Christopher Longuet-Higgins); pivotal collaboration with David Rumelhart and Ronald Williams.
- **Observed Trajectory**: Co-authored the 1986 backpropagation paper that revived multi-layer neural training during the AI winter; co-designed AlexNet (2012) with students Alex Krizhevsky and Ilya Sutskever; joined Google (2013–2023) before resigning in 2023 to speak independently on AI risk; received the 2018 ACM Turing Award and the **2024 Nobel Prize in Physics**.
- **Worldview & Decision Style**: `[connectionism, biological-inspiration, frontier-risk-warning, public-safety-advocacy]`. Observable pattern of contrarian multi-decade scientific persistence anchored in first-principles cognitive hypotheses, paired with willingness to revise public posture abruptly when empirical LLM behavior shifted his risk estimates.
- **Governance & Control**: Zero corporate board seats or voting stock; exercises exceptional normative legitimacy across national parliaments, safety summits, and academic consensus.
- **Tension Points & Sympathetic Counter-Reading**: Resigned from Google to warn of existential risk and publicly clashed with fellow Turing laureate Yann LeCun over AGI timelines. *Sympathetic reading*: Hinton explicitly frames his 2023 departure not as hostility to his former employer, but as civic responsibility once digital intelligence exhibited rapid cross-domain generalization and copyable weights that differ qualitatively from biological brains.

### 3.2 Yoshua Bengio (`yoshua-bengio`)
- **Metadata**: Born `1964` (`CA`, `FR`) · Cohorts: `foundational_scientist`, `policy_safety_architect` · Primary org: `mila-montreal` · Affiliates: `university-of-toronto` · Sources: `src-p601-mila-bengio-profile`, `src-p601-international-ai-safety-2025`, `src-p601-turing-2018-bengio`, `src-p601-wiki-yoshua-bengio`.
- **Formative Background & Lineage**: PhD in Computer Science (McGill University); MIT and AT&T Bell Labs postdoctoral training alongside Yann LeCun.
- **Observed Trajectory**: Built Mila in Montreal into a major open-academic counterweight to Silicon Valley industrial labs; co-pioneered neural probabilistic language models and neural machine-translation attention; 2018 ACM Turing laureate; became chair of the **2025 International AI Safety Report** (UK DSIT) and surpassed **1,000,000 Google Scholar citations** in November 2025.
- **Worldview & Decision Style**: `[open-academia, precautionary-safety, international-governance, scientist-ai]`. Consensus-oriented institutional steward who explicitly updates published policy positions when empirical evaluations alter expected risk profiles.
- **Governance & Control**: Academic institute director and multilateral expert panel chair; deliberately eschewed founder equity inside commercial frontier labs.
- **Tension Points & Sympathetic Counter-Reading**: Shifted from championing unconditional open publishing to backing compute governance and non-agentic "Scientist AI" safeguards, drawing pushback from Meta/open-weight advocates. *Sympathetic reading*: Bengio argues that openness remains vital for democratic science, yet dual-use proliferation risks from autonomous agentic systems justify distinguishing open scientific knowledge from unmitigated frontier capabilities.

### 3.3 Yann LeCun (`yann-lecun`)
- **Metadata**: Born `1960` (`FR`, `US`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: **`ami-labs`** · Affiliates: `nyu`, `meta-ai`, `university-of-toronto` · Sources: `src-p601-nyu-lecun-faculty`, `src-p601-wiki-yann-lecun`, `src-p601-wiki-ami-labs`, `src-p601-turing-2018-lecun`.
- **Formative Background & Lineage**: Engineer Diploma (ESIEE Paris); PhD in Computer Science (Sorbonne / UPMC); postdoctoral fellowship under Geoffrey Hinton at the University of Toronto; foundational LeNet CNN work at AT&T Bell Labs (1988–1996).
- **Observed Trajectory**: Founded Meta FAIR (2013) as an open-research industrial lab and won the 2018 ACM Turing Award. Maintained steadfast skepticism toward pure autoregressive LLM scaling, championing Joint Embedding Predictive Architectures (**JEPA**) and physical world models. **Departed Meta Platforms in November 2025** and co-founded Paris-based **Advanced Machine Intelligence Labs (AMI Labs)** in December 2025 with Pascale Fung (`$1.03B` seed round from Bezos Expeditions, NVIDIA, and Samsung), while retaining his Jacob T. Schwartz Professorship at NYU Courant.
- **Worldview & Decision Style**: `[open-source-ai, world-models-jepa, anti-regulatory-capture, llm-scaling-skeptic]`. Direct, public scientific debater prioritizing architectural grounding in physical video/world dynamics over token-prediction orthodoxy.
- **Governance & Control**: Co-founder directing research strategy at AMI Labs plus academic tenure at NYU; previously exercised scientific influence inside Meta FAIR without corporate voting stock.
- **Tension Points & Sympathetic Counter-Reading**: Publicly critiques existential-risk warnings as potential regulatory capture benefiting closed incumbents; exited Meta amid strategic tension between long-horizon world models and commercial Llama scaling. *Sympathetic reading*: LeCun's consistent thesis holds that open research lowers concentration risk and accelerates safety debugging, and launching AMI Labs puts private capital behind his scientific claim that current LLMs lack world-model grounding.

### 3.4 Jürgen Schmidhuber (`juergen-schmidhuber`)
- **Metadata**: Born `1963` (`DE`) · Cohort: `foundational_scientist` · Primary org: `kaust` · Affiliates: `idsia`, `tu-munich` · Sources: `src-p601-kaust-schmidhuber`, `src-p601-idsia-schmidhuber-bio`, `src-p601-arxiv-1404-7828-schmidhuber`, `src-p601-wiki-juergen-schmidhuber`.
- **Formative Background & Lineage**: Diploma and PhD in Computer Science (TU Munich, supervised by Wilfried Brauer); mentor/co-author with Sepp Hochreiter (co-inventor of LSTM).
- **Observed Trajectory**: Scientific Director at IDSIA (Switzerland) and former TU Munich professor (`2004–2009`); co-developed LSTM (1997), Fast Weight Programmers (linear-attention predecessors), and formal theories of algorithmic curiosity/compression progress; published the encyclopedic deep-learning survey (`arXiv:1404.7828`). Currently directs the AI Initiative at **KAUST** (Saudi Arabia).
- **Worldview & Decision Style**: `[recurrent-architectures, algorithmic-curiosity, universal-ai, historical-priority-rigor]`. Independent theorist focused on general mathematical formulations of credit assignment, compression, and lifelong learning rather than short-cycle commercial demos.
- **Governance & Control**: Academic director and advisory scientist (`NNAISENSE` adviser network) with zero hyperscaler voting control; illustrates sovereign Gulf capital recruiting senior European AI pioneers.
- **Tension Points & Sympathetic Counter-Reading**: Long-running priority disputes with North American Turing laureates and debate over sovereign research funding at KAUST. *Sympathetic reading*: Schmidhuber frames detailed bibliographic attribution as essential scientific hygiene correcting anglocentric citation bias, and argues well-funded international institutes diversify basic AI research beyond Silicon Valley.

### 3.5 Ashish Vaswani (`ashish-vaswani`)
- **Metadata**: Born **`1980`** *(corrected from seed `1986`)* (`IN`, `US`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: **`nvidia`** *(replacing placeholder `other-industry`)* · Affiliates: `essential-ai`, `adept-ai`, `alphabet` · Sources: `src-p601-essential-ai-about`, `src-p601-wiki-ashish-vaswani`.
- **Formative Background & Lineage**: BTech from **Birla Institute of Technology, Mesra** *(corrected from seed `BITS Pilani`)*; PhD in Computer Science from USC Information Sciences Institute (supervised by David Chiang and Liang Huang; thesis on smaller, faster statistical MT, 2014).
- **Observed Trajectory**: Lead author of *"Attention Is All You Need"* (2017) at Google Brain; departed Google to co-found **Adept AI**, then co-founded and led **Essential AI** (2023) to pursue open architectural science and enterprise workflows; **acqui-hired alongside Essential AI by NVIDIA in June 2026**.
- **Worldview & Decision Style**: `[architectural-innovation, open-scientific-tradition, self-attention-paradigm, efficiency-science]`. Prefers compact, high-density research teams optimizing scaling laws, data, and core architectures.
- **Governance & Control**: Transitioned from independent startup CEO to senior technical leadership inside NVIDIA; exemplifies the *dispersion-then-re-consolidation* cycle of the 2017 Google Brain Transformer cohort.
- **Tension Points & Sympathetic Counter-Reading**: Essential AI's mission memo explicitly warned against frontier AI being "confined within a few corporate walls," yet the team was acqui-hired by the dominant silicon incumbent (`NVIDIA`) in June 2026. *Sympathetic reading*: Independent frontier pretraining faces extreme capital and cluster barriers; joining NVIDIA's open-model/Nemotron ecosystem offers compute access and distribution without forcing closure behind a proprietary API paywall.

### 3.6 Noam Shazeer (`noam-shazeer`)
- **Metadata**: Born `1976` (`US`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: **`openai`** · Affiliates: `google-deepmind`, `character-ai`, `alphabet` · Sources: `src-p601-arxiv-1911-02150-mqa`, `src-p601-wiki-noam-shazeer`.
- **Formative Background & Lineage**: BS in Mathematics & Computer Science, Duke University (`1994–1998`, Angier B. Duke Scholar, Putnam Competition prizewinner); long-tenured Google systems and ML engineer alongside Jeff Dean.
- **Observed Trajectory**: Co-authored the 2017 Transformer, sparsely-gated Mixture-of-Experts (`2017`), Mesh-TensorFlow, and Multi-Query Attention (`arXiv:1911.02150`, 2019). Left Google in `2021` to co-found **Character.AI**; returned to Google DeepMind via a landmark **`~$2.7B` licensing/reverse-acquihire deal (Aug 2024)** to co-lead Gemini; elected to the National Academy of Engineering (`2026`); **announced his second exit from Google to join OpenAI (June 2026)**.
- **Worldview & Decision Style**: `[sparse-moe-scaling, transformer-systems, consumer-chatbot-deployment, architecture-efficiency]`. Systems-and-math innovator prioritizing rapid real-world deployment of scalable inference/decoding architectures.
- **Governance & Control**: Non-voting core architect commanding record talent-market valuations; central case study in the `2024–2026` FTC/DOJ reverse-acquihire antitrust docket (`v_antitrust_acquihire_rulings`).
- **Tension Points & Sympathetic Counter-Reading**: Two exits from Google bracketing a `~$2.7B` licensing transaction highlight extreme scarcity of elite architecture talent and regulatory scrutiny over acquihire structures. *Sympathetic reading*: From an innovator's standpoint, leaving large incumbents when product-safety gates stall conversational releases (2021) or when novel architecture bets gain broader scope elsewhere (2026) reflects normal scientific pursuit of deployment velocity.

### 3.7 Ilya Sutskever (`ilya-sutskever`)
- **Metadata**: Born `1986` (`IL`, `CA`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: `safe-superintelligence` · Affiliates: `openai`, `alphabet`, `university-of-toronto` · Sources: `src-p601-arxiv-1409-3215-seq2seq`, `src-p601-wiki-ilya-sutskever`, `src-p601-wiki-ssi`, `src-p601-openai-introducing-2015`.
- **Formative Background & Lineage**: Born in Nizhny Novgorod, raised in Jerusalem; PhD in Computer Science at University of Toronto under Geoffrey Hinton alongside Alex Krizhevsky.
- **Observed Trajectory**: Co-created AlexNet (2012) and seq2seq (`arXiv:1409.3215`, 2014); co-founded OpenAI (2015) as Chief Scientist guiding GPT scaling, CLIP, DALL-E, and early reasoning research (`o1` lineage). Served on OpenAI's nonprofit board during the November 2023 leadership rupture, departed OpenAI in May 2024, and co-founded **Safe Superintelligence Inc. (SSI)** (`$30B` valuation by March 2025) with Daniel Gross and Daniel Levy.
- **Worldview & Decision Style**: `[scaling-conviction, superalignment, pure-research-isolation, post-pretraining-paradigms]`. High-conviction scientist willing to make abrupt institutional breaks when product-shipping pressures diverge from safety or scientific focus.
- **Governance & Control**: Co-founder directing SSI explicitly insulated from near-term consumer-product revenue cycles; previously held a fiduciary nonprofit seat inside OpenAI's 2023 crisis.
- **Tension Points & Sympathetic Counter-Reading**: Central role in the reversed November 2023 OpenAI board ouster and subsequent launch of a rival `$30B`-valued lab with zero near-term product revenue. *Sympathetic reading*: SSI's "straight-shot" charter explicitly argues that separating safety-coupled superintelligence research from advertising or SaaS product deadlines reduces structural misalignment between commercial growth and rigorous verification.

### 3.8 John Schulman (`john-schulman`)
- **Metadata**: Born `1988` (`US`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: `thinking-machines` · Affiliates: `openai`, `anthropic`, `uc-berkeley` · Sources: `src-p601-arxiv-1707-06347-ppo`, `src-p601-wiki-john-schulman`, `src-p601-wiki-thinking-machines-lab`, `src-p601-openai-introducing-2015`.
- **Formative Background & Lineage**: BS in Physics (Caltech); PhD in EECS (UC Berkeley, supervised by Pieter Abbeel).
- **Observed Trajectory**: Co-founded OpenAI (2015) and developed **Proximal Policy Optimization (`PPO`, `arXiv:1707.06347`, 2017)** and RLHF post-training foundations for ChatGPT; exited OpenAI in **August 2024** to join Anthropic; transitioned in **February 2025** to serve as **Chief Scientist at Thinking Machines Lab PBC**.
- **Worldview & Decision Style**: `[reinforcement-learning-posttraining, alignment-science, rlhf-ppo, open-research-craft]`. Pragmatic algorithmic empiricist valuing hands-on alignment research depth over executive spotlight.
- **Governance & Control**: Chief Scientist at Thinking Machines Lab PBC (backed by `$2B` seed round, shipping Apache-licensed `Inkling` open-weight models in July 2026); zero public-equity voting dominance.
- **Tension Points & Sympathetic Counter-Reading**: Two lab switches within six months (`OpenAI → Anthropic → Thinking Machines Lab`). *Sympathetic reading*: Public statements tie these moves to seeking closer alignment-science focus and collaborative research autonomy alongside long-time OpenAI colleagues.

### 3.9 Andrej Karpathy (`andrej-karpathy`)
- **Metadata**: Born `1986` (`SK`, `CA`) · Cohorts: `foundational_scientist`, `robotics_leader` · Primary org: **`anthropic`** *(replacing placeholder `other-industry`)* · Affiliates: `eureka-labs`, `openai`, `tesla`, `stanford-university`, `university-of-toronto` · Sources: `src-p601-karpathy-about`, `src-p601-wiki-andrej-karpathy`, `src-p601-arxiv-1409-0575-imagenet`.
- **Formative Background & Lineage**: Born in Bratislava, Slovakia; moved to Toronto at 15; UG at University of Toronto (with Geoffrey Hinton), MSc at UBC, PhD at Stanford University under Fei-Fei Li (`Connecting Images and Natural Language`, 2016; co-author of ImageNet `arXiv:1409.0575`).
- **Observed Trajectory**: Founding member of OpenAI; Senior Director of AI / Autopilot Vision at Tesla (coining "Software 2.0"); returned briefly to OpenAI (`2023–2024`); founded AI-native education startup **Eureka Labs (`2024–2026`)** while publishing open *Zero to Hero* lectures; coined **"vibe coding"** (`2025`) and **"agentic engineering"** (`Feb 2026`); **joined Anthropic's pretraining team in 2026**.
- **Worldview & Decision Style**: `[software-2-0, radical-pedagogical-clarity, hands-on-minimalism, agentic-engineering]`. Bottom-up empirical builder favoring tiny inspectable implementations over organizational abstraction.
- **Governance & Control**: Individual contributor / pretraining researcher without corporate voting control; outsized informal cultural authority over practitioner tooling worldwide.
- **Tension Points & Sympathetic Counter-Reading**: Repeatedly exited Tesla (2022), OpenAI (2024), and paused independent Eureka Labs expansion to join closed-frontier Anthropic pretraining (2026). *Sympathetic reading*: Karpathy consistently gravitates toward hands-on technical leverage on the hardest active bottleneck—whether neural vision, open pedagogy, or frontier pretraining—rather than pursuing corporate management hierarchies.

### 3.10 Fei-Fei Li (`fei-fei-li`)
- **Metadata**: Born `1976` (`CN`, `US`) · Cohorts: `foundational_scientist`, `policy_safety_architect` · Primary org: `stanford-university` · Affiliates: `world-labs`, `stanford-crfm`, `princeton`, `caltech` · Sources: `src-p601-stanford-feifei-profile`, `src-p601-world-labs-blog`, `src-p601-arxiv-1409-0575-imagenet`, `src-p601-wiki-fei-fei-li`.
- **Formative Background & Lineage**: BA in Physics (Princeton University); PhD in Electrical Engineering (Caltech, supervised by Pietro Perona).
- **Observed Trajectory**: Conceived and directed **ImageNet (`arXiv:1409.0575`)**, providing the large-scale labeled visual benchmark that catalyzed the 2012 AlexNet inflection; co-director of Stanford HAI and Stanford Vision and Learning Lab; co-founded **World Labs** (`2024`) to develop 3D spatial-intelligence world models beyond 1D text LLMs.
- **Worldview & Decision Style**: `[spatial-intelligence, human-centered-ai, benchmark-infrastructure, public-interest-ai]`. Institution builder blending benchmark creation, academic policy diplomacy, and venture commercialization.
- **Governance & Control**: Dual stewardship bridging non-equity public-interest academia (Stanford HAI) and venture-backed spatial-AI startup governance (World Labs).
- **Tension Points & Sympathetic Counter-Reading**: Navigating potential role tension between advising public-interest AI policy at Stanford HAI and leading a venture-backed commercial startup (`World Labs`). *Sympathetic reading*: Dual academic-industry appointments remain standard in US engineering schools and allow empirical insights from real 3D model scaling to inform grounded, non-speculative policy proposals.

### 3.11 Richard S. Sutton (`richard-sutton`)
- **Metadata**: Born `1957` *(public records cite `1957` or `1958`)* (`US`, `CA`) · Cohort: `foundational_scientist` · Primary org: `university-of-alberta` · Affiliates: `stanford-university` · Sources: `src-p601-sutton-bitter-lesson-2019`, `src-p601-wiki-richard-sutton`, `src-p601-acm-turing-2024-press`.
- **Formative Background & Lineage**: BA in Psychology (Stanford University); PhD in Computer Science (UMass Amherst, supervised by Andrew Barto); doctoral mentor to David Silver (AlphaGo) and Doina Precup.
- **Observed Trajectory**: Co-developed modern computational reinforcement learning (temporal-difference learning, policy gradients) alongside Barto; Professor at University of Alberta and Chief Scientific Advisor at Amii; authored **"The Bitter Lesson" (`2019`)** articulating the primacy of general compute-scalable learning; awarded the **2024 ACM A.M. Turing Award** (announced March 2025) with Andrew Barto.
- **Worldview & Decision Style**: `[bitter-lesson, reinforcement-learning, compute-scalability, continual-experience-learning]`. Doctrinally rigorous theorist judging AI progress strictly by asymptotic generality and scalable experiential learning.
- **Governance & Control**: Non-equity academic steward with deep conceptual influence over RLVR and frontier compute-scaling ideology across all commercial labs.
- **Tension Points & Sympathetic Counter-Reading**: Persistent skepticism toward static human-text pretraining and handcrafted safety heuristics relative to experiential RL agents. *Sympathetic reading*: Sutton treats general-purpose search and learning as empirically validated over seven decades of AI history, arguing that recognizing compute leverage clarifies both scientific priorities and realistic long-horizon timelines.

---

## 4. Cohort 2 — Frontier AI Lab Founders & CEOs (`12` Profiles)

### 4.1 Sam Altman (`sam-altman`)
- **Metadata**: Born `1985` (`US`) · Cohorts: `frontier_ai_leader`, `capital_vc_broker` · Primary org: `openai` · Affiliates: `y-combinator`, `microsoft`, `stanford-university` · Sources: `src-p601-openai-structure-2025`, `src-p601-openai-introducing-2015`, `src-p601-wiki-sam-altman`.
- **Formative Background & Lineage**: Attended Stanford University; co-founded Loopt (acquired 2012); served as President of Y Combinator (`2014–2019`, succeeding Paul Graham).
- **Observed Trajectory**: Co-founded OpenAI as a nonprofit (`Dec 2015`), became CEO (`2019`), launched the capped-profit subsidiary (`2019`) and Microsoft partnership, survived the November 2023 board ouster, and finalized the **October 28, 2025** recapitalization establishing **OpenAI Group PBC** overseen by the **OpenAI Foundation** (removing legacy profit caps while preserving nonprofit board appointment power).
- **Worldview & Decision Style**: `[exponential-scaling, compute-as-currency, iterative-deployment, capital-mobilization]`. High-velocity dealmaker coordinating hyperscalers, silicon vendors, sovereign funds, and policymakers into parallel multi-year commitments.
- **Governance & Control**: Executive CEO of OpenAI Group PBC subject to OpenAI Foundation nonprofit board governance; operates inside unprecedented multi-hundred-billion-dollar compute obligations without conventional dual-class founder voting shares.
- **Tension Points & Sympathetic Counter-Reading**: November 2023 board crisis, federal *Musk v. OpenAI* litigation, and departures of multiple original co-founders and safety leads (`Sutskever`, `Schulman`, `Murati`, `Amodei` siblings). *Sympathetic reading*: OpenAI's official structure page argues that frontier-scale AGI requires capital far exceeding philanthropic donations, and that removing capped-profit ceilings while endowing the OpenAI Foundation aligns long-term mission funding with scalable commercial deployment.

### 4.2 Greg Brockman (`greg-brockman`)
- **Metadata**: Born **`1987`** (`1987-11-29`) (`US`) · Cohort: `frontier_ai_leader` · Primary org: `openai` · Affiliates: `mit`, `harvard-university` · Sources: `src-p601-openai-structure-2025`, `src-p601-openai-introducing-2015`, `src-p601-wiki-greg-brockman`.
- **Formative Background & Lineage**: International Chemistry Olympiad silver medalist; briefly attended Harvard University and MIT; early engineer and **CTO of Stripe (`2013–2015`)**.
- **Observed Trajectory**: Co-founded OpenAI (`Dec 2015`) as founding CTO and later President; recruited core initial engineering/research staff and led systems execution from early RL benchmarks through GPT-4 and ChatGPT; briefly resigned in solidarity during the November 2023 crisis before returning as President inside OpenAI Group PBC.
- **Worldview & Decision Style**: `[engineering-execution, distributed-systems-scale, iterative-deployment, infrastructure-velocity]`. Hands-on operational builder focused on distributed-training uptime, shipping cadence, and close executive partnership with Sam Altman.
- **Governance & Control**: Co-founder and President of OpenAI Group PBC; removed from nonprofit board chairmanship in November 2023, concentrating subsequent authority inside executive operations.
- **Tension Points & Sympathetic Counter-Reading**: Concentration of operational purview across infrastructure, engineering, and product following co-founder departures. *Sympathetic reading*: Defenders point to OpenAI's sustained shipping pace across `8` canonical Tier-1 and `108` Tier-2 releases as evidence that cohesive engineering-operations leadership stabilized execution amid rapid organizational growth.

### 4.3 Mira Murati (`mira-murati`)
- **Metadata**: Born `1988` (`AL`, `US`) · Cohorts: `frontier_ai_leader`, `robotics_leader` · Primary org: `thinking-machines` · Affiliates: `openai`, `tesla` · Sources: `src-p601-thinking-machines-blog`, `src-p601-wiki-mira-murati`, `src-p601-wiki-thinking-machines-lab`.
- **Formative Background & Lineage**: Born in Vlorë, Albania; BA (Colby College) and BE in Mechanical Engineering (Dartmouth College); product/engineering roles at Zodiac Aerospace, **Tesla (Model X)**, and Leap Motion.
- **Observed Trajectory**: Rose to **CTO of OpenAI (`2022–2024`)**, overseeing ChatGPT, DALL-E, and GPT-4 multimodal deployment; served 3 days as interim CEO during the November 2023 board rupture; departed September 2024; launched **Thinking Machines Lab PBC (`Feb 2025`)**, raising a **`$2B` seed at `$12B` valuation (`July 2025`)** from a16z, NVIDIA, AMD, Cisco, and Jane Street, and shipping Apache-licensed open-weight **Inkling** models (`2026`).
- **Worldview & Decision Style**: `[human-ai-collaboration, customizable-open-weights, multimodal-productization, research-engineering-alignment]`. Pragmatic systems executive uniting frontier researchers (`John Schulman` as Chief Scientist) around customizable, open-weight tooling.
- **Governance & Control**: Founder and CEO of Thinking Machines Lab PBC, adopting public-benefit corporate charter while attracting strategic hardware-vendor equity.
- **Tension Points & Sympathetic Counter-Reading**: High-profile exit from OpenAI in late 2024 and scrutiny over execution speed of a `$12B`-valued early-stage lab. *Sympathetic reading*: Delivering both developer customization (`Tinker`) and Apache-licensed `Inkling` open-weight releases positions Thinking Machines as a rare non-Chinese Western open-weight alternative anchored in research-engineering craft.

### 4.4 Dario Amodei (`dario-amodei`)
- **Metadata**: Born `1983` (`US`) · Cohorts: `frontier_ai_leader`, `policy_safety_architect` · Primary org: `anthropic` · Affiliates: `openai`, `baidu`, `stanford-university`, `princeton`, `caltech` · Sources: `src-p601-anthropic-company`, `src-p601-anthropic-ltbt-2023`, `src-p601-wiki-dario-amodei`.
- **Formative Background & Lineage**: BS in Physics (Caltech); PhD in Biophysics (Princeton University); postdoctoral research at Stanford; ML roles at Baidu Silicon Valley and Google Brain; VP of Research at OpenAI (leading GPT-2/GPT-3).
- **Observed Trajectory**: Departed OpenAI (`2021`) with Daniela Amodei and colleagues to co-found **Anthropic PBC**; pioneered Constitutional AI, mechanistic interpretability, and Responsible Scaling Policies (`RSP`/`ASL`); scaled Claude across enterprise coding and API markets. *(Note: unverified Wikipedia private-market valuation estimates are intentionally excluded from canonical numerical tables pending audited disclosures.)*
- **Worldview & Decision Style**: `[responsible-scaling-policy, empirical-scaling-laws, mechanistic-interpretability, democratic-ai-lead]`. Analytical physicist framing strategy via explicit capability thresholds, export-control arguments, and long-form essays.
- **Governance & Control**: Co-founder and CEO of Anthropic PBC operating alongside the **Long-Term Benefit Trust (`LTBT`)**, an independent trust endowed with progressive board-director selection authority.
- **Tension Points & Sympathetic Counter-Reading**: Audited in `P4.25` (`v_claim_audits`: `claim-anthropic-harmbench-refusal-leadership-2025` verified at `-0.38` vs. `claim-anthropic-rsp-v3-policy-pivot-2026` partially verified); tension between advocating strict US semiconductor export controls and racing aggressively in commercial API markets. *Sympathetic reading*: Anthropic's published rationale contends that conditional, competition-aware safety thresholds (`RSP`) and democratic-coalition compute leadership reduce catastrophic tail risk better than unilateral pauses that cede frontier capability to unaccountable actors.

### 4.5 Daniela Amodei (`daniela-amodei`)
- **Metadata**: Born `1987` (`US`) · Cohorts: `frontier_ai_leader`, `policy_safety_architect` · Primary org: `anthropic` · Affiliates: `openai` · Sources: `src-p601-anthropic-company`, `src-p601-anthropic-ltbt-2023`, `src-p601-wiki-daniela-amodei`.
- **Formative Background & Lineage**: BA in English Literature, Politics & Music (UC Santa Cruz); risk/operations leadership at **Stripe**; **VP of Safety & Policy at OpenAI**.
- **Observed Trajectory**: Co-founded **Anthropic PBC (`2021`)** with brother Dario Amodei; as **President**, built commercial distribution, enterprise trust/compliance, policy partnerships (AWS, Google Cloud), and governance execution under the **Long-Term Benefit Trust (`LTBT`)**.
- **Worldview & Decision Style**: `[pbc-governance, enterprise-trust-safety, institutional-stewardship, long-term-benefit-trust]`. Institutional operator prioritizing governance durability, risk frameworks, and trusted enterprise procurement over consumer hype cycles.
- **Governance & Control**: Co-founder and President of Anthropic PBC, sharing executive stewardship within the LTBT oversight structure.
- **Tension Points & Sympathetic Counter-Reading**: Reconciling multi-billion-dollar hyperscaler cloud distribution agreements (`AWS`, `Google`) with independent LTBT governance. *Sympathetic reading*: Proponents highlight that formalizing a separate trust charter from inception embeds legal fiduciary insulation ahead of IPO pressures—unlike ad-hoc mid-growth restructurings.

### 4.6 Demis Hassabis (`demis-hassabis`)
- **Metadata**: Born `1976` (`GB`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: `google-deepmind` · Affiliates: `alphabet`, `isomorphic-labs`, `university-of-cambridge`, `ucl` · Sources: `src-p601-nobel-chemistry-2024-hassabis`, `src-p601-deepmind-about`, `src-p601-wiki-demis-hassabis`.
- **Formative Background & Lineage**: Chess prodigy and game designer (Bullfrog/Elixir); BA in Computer Science (University of Cambridge); PhD in Cognitive Neuroscience (UCL, supervised by Eleanor Maguire).
- **Observed Trajectory**: Co-founded **DeepMind (`2010`)**, acquired by Google (`2014`); led AlphaGo (`2016`) and AlphaFold (`2020–2024`), earning the **2024 Nobel Prize in Chemistry** (jointly with John Jumper); unified Google Brain + DeepMind (`2023`) as Chairman/CEO of **Google DeepMind**, Chief Scientist of Alphabet, and CEO/co-founder of **Isomorphic Labs**.
- **Worldview & Decision Style**: `[scientific-discovery-first, neuroscience-inspired-ai, methodical-rigor, long-horizon-agi]`. Methodical long-horizon strategist connecting neuroscience inspiration and scientific-discovery benchmarks with Alphabet's global TPU/product ecosystem.
- **Governance & Control**: Senior executive inside Alphabet (`FY2025` CapEx `$91.45B`, SBC `$24.95B` / `6.2%` rev), operating beneath Page/Brin Class B super-voting stock.
- **Tension Points & Sympathetic Counter-Reading**: Friction between cautious scientific publication culture and rapid competitive Gemini product cadence post-ChatGPT. *Sympathetic reading*: Hassabis anchors commercial AI investments inside demonstrable public-good scientific output (AlphaFold open protein structures) while leveraging Alphabet's custom TPU stack (`4` Tier-1, `202` Tier-2 `google-deepmind` models) to sustain basic research.

### 4.7 Shane Legg (`shane-legg`)
- **Metadata**: Born `1973` *(public records cite `1973` or `1974`)* (`NZ`, `GB`) · Cohorts: `foundational_scientist`, `frontier_ai_leader` · Primary org: `google-deepmind` · Affiliates: `alphabet`, `idsia` · Sources: `src-p601-arxiv-0712-3329-universal-intel`, `src-p601-deepmind-about`, `src-p601-wiki-shane-legg`.
- **Formative Background & Lineage**: BCMS (University of Waikato); MSc (*Solomonoff Induction*, University of Auckland, Cristian Calude); **PhD at IDSIA / University of Lugano** (supervised by **Marcus Hutter**, co-authoring *Universal Intelligence*, `arXiv:0712.3329`, 2007).
- **Observed Trajectory**: Co-founded DeepMind (`2010`) with Hassabis and Suleyman; serves continuously as **Chief AGI Scientist** at Google DeepMind, bridging formal AIXI/Solomonoff AGI theory with practical Frontier Safety Framework readiness (`P4.25` audited).
- **Worldview & Decision Style**: `[universal-intelligence, agi-formalism, frontier-safety-framework, scientific-caution]`. Low-profile, formally rigorous scientist prioritizing precise definitions of machine intelligence over publicity.
- **Governance & Control**: Co-founder and Chief AGI Scientist inside Alphabet; holds theoretical and safety-governance influence without corporate voting control.
- **Tension Points & Sympathetic Counter-Reading**: Translating abstract universal-intelligence definitions into enforceable corporate release gates inside a trillion-dollar incumbent. *Sympathetic reading*: Sustained 16-year institutional tenure provides rare conceptual continuity linking pre-deep-learning AGI theory to modern frontier-evaluation protocols.

### 4.8 Mark Zuckerberg (`mark-zuckerberg`)
- **Metadata**: Born `1984` (`US`) · Cohorts: `frontier_ai_leader`, `hyperscaler_allocator` · Primary org: `meta-ai` · Affiliates: `harvard-university` · Sources: `src-p601-meta-def14a-2025-zuckerberg`, `src-p601-wiki-mark-zuckerberg` *(plus canonical `src-meta-def14a-2026`)*.
- **Formative Background & Lineage**: Attended Harvard University; launched Facebook (`2004`); took Meta public (`2012`) with durable dual-class super-voting stock.
- **Observed Trajectory**: Pivoted unilaterally from `2021–2022` Metaverse/Reality Labs drawdowns into open-weight Llama models and hyperscale GPU infrastructure funded by ad cash flows and structured financing (`FY2025`: **`$69.69B` CapEx**, `$20.43B` SBC / `10.2%` rev); oversaw `2` Tier-1 / `93` Tier-2 `meta-ai` releases and late-2025 exit of FAIR founder Yann LeCun.
- **Worldview & Decision Style**: `[commoditize-the-complement, open-weight-strategy, founder-mode-control, aggressive-capex]`. Accepts multi-year Wall Street drawdowns to prevent dependency on rival closed-API or mobile OS gatekeepers.
- **Governance & Control**: Audited **Meta SEC DEF 14A filings**: held **`61.0%` of total voting power in 2025** (`342,606,985` Class B shares = `99.8%` of class + `141,000` Class A) and **`60.8%` in 2026** (`341,823,978` Class B = `99.8%` of class + `639,347` Class A; `12M` Class B pledged = `~3.5%` of class) against `~14%` economic ownership.
- **Tension Points & Sympathetic Counter-Reading**: Rising CapEx/off-balance-sheet SPVs testing public-equity patience (`v_investor_patience_thermometer`) and tension between open-weight ideology and frontier monetization. *Sympathetic reading*: Super-voting founder control is precisely what allows a public company to finance open-weight ecosystems (`Llama`) and long-horizon silicon without activist pressure to monetize API tolls immediately.

### 4.9 Liang Wenfeng (`liang-wenfeng`)
- **Metadata**: Born `1985` (`CN`) · Cohorts: `frontier_ai_leader`, `capital_vc_broker` · Primary org: `deepseek` · Affiliates: `high-flyer`, `zhejiang-university` · Sources: `src-p601-arxiv-2405-04434-deepseek-v2`, `src-p601-wiki-liang-wenfeng`, `src-p601-wiki-deepseek`.
- **Formative Background & Lineage**: BS & MS in Electronic Information Engineering (Zhejiang University); co-founded quantitative hedge fund **High-Flyer (`2016`)**, applying ML to systematic finance and accumulating domestic GPU clusters prior to strict US export controls.
- **Observed Trajectory**: Spun out **DeepSeek (`2023`)** as a self-funded research lab; oversaw **DeepSeek-V2 (`arXiv:2405.04434`, MLA + MoE)**, V3, and R1 (GRPO) open-weight releases (`2024–2025`), driving global API-price deflation and equity repricing of hardware CapEx assumptions (`2` Tier-1, `27` Tier-2 `deepseek` models).
- **Worldview & Decision Style**: `[algorithmic-efficiency-first, open-weight-research, young-domestic-talent, original-architecture]`. Low-publicity, curiosity-driven allocator hiring recent domestic graduates directly onto fundamental architecture problems.
- **Governance & Control**: Internally financed through High-Flyer capital with zero external VC dilution, insulating frontier research from quarterly SaaS revenue mandates.
- **Tension Points & Sympathetic Counter-Reading**: Operates directly beneath tightening US–China GPU export controls while global competitors debate distillation/security risks of permissive weights (`P4.28`). *Sympathetic reading*: DeepSeek's open technical reports and algorithmic innovations demonstrate that architectural efficiency (MLA, MoE, GRPO) substitutes meaningfully for raw cluster scale—lowering entry costs for global scientific research.

### 4.10 Arthur Mensch (`arthur-mensch`)
- **Metadata**: Born `1992` (`FR`) · Cohort: `frontier_ai_leader` · Primary org: `mistral-ai` · Affiliates: `google-deepmind`, `inria` · Sources: `src-p601-mistral-about`, `src-p601-wiki-arthur-mensch`.
- **Formative Background & Lineage**: École Polytechnique, ENS Paris-Saclay, PhD in ML at **Inria** (optimal transport & stochastic optimization); researcher at **DeepMind Paris** (Chinchilla scaling laws, Flamingo).
- **Observed Trajectory**: Co-founded **Mistral AI (`2023`)** in Paris with Guillaume Lample and Timothée Lacroix; expanded from viral Apache-2.0 open-weight releases (`Mistral 7B`, `Mixtral`) to a hybrid open-weight + commercial enterprise platform serving EU governments and industry (`1` Tier-1, `30` Tier-2 models).
- **Worldview & Decision Style**: `[european-ai-sovereignty, parameter-efficiency, pragmatic-open-commercial-hybrid, pro-innovation-eu-policy]`. Capital-efficient pragmatism emphasizing inference cost-per-intelligence and direct EU policy engagement.
- **Governance & Control**: Co-founder and CEO balancing independent European control with cloud/enterprise partnerships (`Microsoft` cleared by UK CMA `2024-05-17`).
- **Tension Points & Sympathetic Counter-Reading**: Lobbied against rigid compute thresholds in the EU AI Act while facing steep capital asymmetry vs. US hyperscalers. *Sympathetic reading*: Mensch contends that Europe risks becoming purely a passive downstream consumer unless domestic labs retain agile regulatory headroom to compete on efficiency and sovereign deployment.

### 4.11 Elon Musk (`elon-musk`)
- **Metadata**: Born `1971` (`ZA`, `CA`, `US`) · Cohorts: `frontier_ai_leader`, `robotics_leader`, `capital_vc_broker` · Primary org: `tesla` · Affiliates: **`spacex`**, `xai`, `openai` · Sources: `src-tesla-optimus-20k-week-2026`, `src-p601-xai-company`, `src-p601-wiki-elon-musk`.
- **Formative Background & Lineage**: Born in Pretoria, South Africa; Queen's University (attended); BA Physics & BS Economics (University of Pennsylvania, `1997`); scaled Zip2, PayPal, SpaceX (`2002`), and Tesla.
- **Observed Trajectory**: Co-founded OpenAI (`2015`, departed `2018`); launched **xAI (`2023`)** and built the Colossus GPU megacluster (`200K GPUs` listed on `x.ai/about`); **consolidated xAI into SpaceX via all-stock acquisition (`Feb 2, 2026`)**, later rebranded **SpaceX Super Intelligence (`Oct 2026`)** alongside SpaceX's **June 2026 Nasdaq IPO**; simultaneously leads Tesla's autonomous-driving and Optimus humanoid push (`P5.03`).
- **Worldview & Decision Style**: `[first-principles-manufacturing, vertical-integration, truth-seeking-ai, civilizational-scale-targets]`. High risk tolerance, extreme vertical integration, aggressive timeline compression, and cross-company capital/compute mobilization.
- **Governance & Control**: CEO and largest shareholder across Tesla and SpaceX (incl. SpaceX Super Intelligence), uniting launch, satellite power/communications, AI compute, social distribution, and robotics under concentrated founder leadership.
- **Tension Points & Sympathetic Counter-Reading**: Active federal litigation against Sam Altman/OpenAI over nonprofit conversion; audited `P4.25`/`P5.03` gaps (`3` `tesla` + `8` `xai` claim audits, incl. `xai` `safety_rsp` flagged `inflated_or_cherrypicked` and Optimus `20k/week` scaling targets). *Sympathetic reading*: Proponents highlight SpaceX's reusable-launch and Tesla's EV manufacturing execution as empirical evidence that aggressive "aspirational" schedules can mobilize engineering breakthroughs considered infeasible by conventional incumbents.

### 4.12 Mustafa Suleyman (`mustafa-suleyman`)
- **Metadata**: Born `1984` (`GB`) · Cohorts: `frontier_ai_leader`, `policy_safety_architect` · Primary org: `microsoft` · Affiliates: `google-deepmind`, `inflection-ai`, `university-of-oxford` · Sources: `src-p601-suleyman-microsoft-ai`, `src-p601-wiki-mustafa-suleyman`.
- **Formative Background & Lineage**: Grew up in London (Syrian-British family); attended University of Oxford; formative background in community organizing and mediation (`Reclaim`).
- **Observed Trajectory**: Co-founded **DeepMind (`2010`)**, leading Applied AI (health, energy); co-founded **Inflection AI (`2022`)** creating consumer assistant Pi; recruited to **Microsoft (`March 2024`)** as **CEO of Microsoft AI** via the landmark licensing/talent reverse-acquihire (`pse-uk-cma-msft-inflection-clearance-2024`); articulated **"Humanist Superintelligence"** containment norms (`2025–2026`).
- **Worldview & Decision Style**: `[humanist-superintelligence, containment-governance, applied-consumer-ai, alignment-red-lines]`. Product-and-policy communicator integrating human-centered interface design with public containment essays inside a hyperscaler platform.
- **Governance & Control**: Executive CEO of Microsoft AI reporting within Microsoft's corporate hierarchy; no voting stock control, but directs Copilot and internal MAI model strategy.
- **Tension Points & Sympathetic Counter-Reading**: 2024 Microsoft–Inflection deal became the archetypal FTC/DOJ and UK CMA reverse-acquihire antitrust test; critics note tension between containment essays and aggressive hyperscaler consumer rollouts. *Sympathetic reading*: Suleyman argues that consumer-facing alignment norms and explicit capability red lines are most consequential precisely when embedded inside globally deployed distribution platforms rather than confined to academic manifestos.

---

## 5. Cross-Cohort Structural Patterns (`2017–2026`)

1. **Extreme Lineage Concentration**: Just **four** hubs — Toronto/Hinton, Google Brain/DeepMind, Stanford/Fei-Fei Li, and the OpenAI founding diaspora — account for the overwhelming majority of Cohort 1–2 scientific breakthroughs (`AlexNet`, `seq2seq`, `Transformer`, `PPO`/`RLHF`, `ImageNet`, `AlphaFold`) and frontier lab startups (`Anthropic`, `SSI`, `Thinking Machines`, `AMI Labs`, `World Labs`, `Mistral`, `Essential AI`, `xAI`).
2. **Talent Dispersion → Reverse-Acquihire Re-Consolidation**: Rather than staying permanently fragmented, `2024–2026` witnessed rapid re-absorption of spinout architects back into balance-sheet giants: `Character.AI → Google DeepMind` (`Aug 2024`, followed by Shazeer's `June 2026` move to OpenAI), `Inflection → Microsoft` (`Mar 2024`), `Essential AI → NVIDIA` (`June 2026`), `Eureka Labs → Anthropic` (`2026`), and `xAI → SpaceX` (`Feb 2026`). These transactions directly triggered **`10` tracked antitrust/regulatory actions** in `v_antitrust_acquihire_rulings`, culminating in the **`2026-12-17` FTC/DOJ Joint Antitrust Policy Statement on Reverse Acquihires**.
3. **Vanishing Pure-Academic Frontier & Divergent Governance Charters**: While Cohort 1 Nobel/Turing stewards (`Hinton`, `Bengio`, `Schmidhuber`, `Sutton`) wield normative authority without equity control, **`2026` `models_tier2` academic output fell to `1 / 278` (`0.36%`)** (`0.00%` of `2026` Tier-1 frontier). Simultaneously, frontier-lab governance split across three incompatible legal forms: **super-voting founder control** (`Meta` `60.8%` voting power; `Tesla`/`SpaceXSI`), **PBC + nonprofit/trust overlays** (`OpenAI Group PBC`, `Anthropic PBC + LTBT`, `Thinking Machines PBC`), and **self-funded private quant capital** (`DeepSeek`/`High-Flyer`).
4. **Safety-Policy Convergence Under Commercial Pressure**: Across `v_claim_audits`, all `5` audited Western frontier labs have published formal safety/frontier frameworks (`RSP`, `Preparedness`, `FSF`, `RMF`, `Llama`), yet `5/6` `safety_rsp` records grade as `partially_verified` (`4`) or `inflated_or_cherrypicked` (`1`, `xAI`), and only `1/6` (`claim-anthropic-harmbench-refusal-leadership-2025`, `-0.38`) achieves `verified` status.

---

## 6. Steelmanned Counter-Evidence — Structural Determinism (Formal Test for `P6.06`)

A rigorous documentary study must steelman the **null hypothesis against individual agency**: **Structural Determinism**. Under this competing explanation, individual backgrounds, personal growth trajectories, and governance charters may be *second-order epiphenomena* dominated by symmetric physical, economic, and geopolitical constraints:

- **Scaling Laws & Capital Thresholds**: Whether led by a physicist (`Dario Amodei`), startup broker (`Altman`), super-voting founder (`Zuckerberg`), or Nobel laureate inside Alphabet (`Hassabis`), frontier pretraining converges onto multi-gigawatt clusters and `$709.8B` True-TTM hyperscaler CapEx hurdles — explaining why `OpenAI` abandoned capped-profit limits in Oct 2025 and why `Essential AI` joined `NVIDIA` in June 2026.
- **Geopolitical & Hardware Constraints**: Export controls bind both `DeepSeek` (driving algorithmic MLA/MoE/GRPO necessity) and Western labs (driving sovereign compute alliances); even `Yann LeCun` exited Meta only by raising a `$1.03B` seed round backed by `NVIDIA` and `Bezos Expeditions`.
- **Competitive Red-Queen Equilibrium**: Open-weight deflation (`DeepSeek`, `Mistral`, `Llama`, `Inkling`) compresses gross API margins symmetrically across all closed labs, pushing every executive toward faster product releases, enterprise lock-in, and revised safety thresholds regardless of founding charter.

This monograph intentionally **does not claim causal dominance for individual agency**; it records verifiable baseline profiles and flags the agency-vs-structure decomposition as the explicit falsifiable test for **`P6.06`** once Cohorts 3–7 (`P6.02`–`P6.03`), directed network edges (`P6.04`), and longitudinal stance-shift audits (`P6.05`) are complete.

---

## 7. Provenance, Live HTTP/SHA-256 & WAF-403 Audit Summary

| Metric | Live Verified Count | Audit Note |
| :--- | :---: | :--- |
| New `src-p601-*` rows appended (`sources.jsonl`) | **`61`** | `100%` `storage_mode: "metadata_only"`, `local_path: null`, non-bare-root HTTPS/HTTP URLs |
| HTTP-`200` byte-verified lowercase 64-hex SHA-256 | **`57 / 61` (`93.4%`)** | Raw HTML cached under `.cache/raw/people-cohort12/2026-12-29/` (gitignored) |
| Honest `content_sha256: null` (WAF-403, zero bypass) | **`4 / 61` (`6.6%`)** | ACM `amturing.acm.org` (Hinton/Bengio/LeCun 2018) + `awards.acm.org` (Barto/Sutton 2024) |
| Legacy `canonical_url` duplicates (`dup_urls`) | **`4` exact** | `0` new URL collisions introduced (`src-meta-def14a-2026` reused in prose; `meta-20250417.htm` added cleanly) |
| PRISMA Sweep (`sweep-p601-cohort12-psychobiography`) | **`70 → 67 → 61`** | `n_identified: 70`, `n_deduplicated: 3`, `n_screened: 67`, excluded `{http_404_dead_url: 5, unused_or_superseded_url: 1}`, `n_included: 61` |
| Pass `4aq` Ring 3B Policy Gate | **PASS (`0` errors)** | Goldwater clinical/PII scan, `23`-figure completeness & FK dedupe, non-placeholder orgs, dossier disk/URI check, `src-p601-*` provenance, Finding #77 isolation |

---

## 8. Handoff Notes (`P6.02`–`P6.06`)

- **`P6.02` (Cohorts 3–4)**: Expand the `9` untouched Cohort 3–4 seed rows (`brett-adcock`, `wang-xingxing`, `peng-zhihui`, `marc-raibert`, `jensen-huang`, `morris-chang`, `cc-wei`, `christophe-fouquet`, `ren-zhengfei`) plus missing robotics/silicon stewards into `content/people/cohort-3-4-robotics-and-hardware-stewards.md`.
- **`P6.03` (Cohorts 5–7)**: Expand `satya-nadella`, `sundar-pichai`, plus missing hyperscaler, private-credit/VC, and policy architects into `content/people/cohort-5-7-capital-and-policy-brokers.md`.
- **`P6.04` (`relationships.jsonl`)**: Populate typed mentor→protégé (`Hinton → Sutskever/LeCun/Karpathy`, `Fei-Fei Li → Karpathy`, `Barto → Sutton`), co-founder, reverse-acquihire, and boardroom-schism edges across all 7 cohorts.
- **`P6.05` (`stance-shifts.jsonl`)**: Quantify dated stated-vs-revealed-preference shifts (`Bengio` / `Hinton` transparent post-2023 updates vs. governance/open-weight/export-control reversals).
- **`P6.06` (`agency-vs-structure-synthesis.md`)**: Formally test individual agency vs. structural determinism using complete `P6.01`–`P6.05` canonical tables.
