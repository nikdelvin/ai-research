# Long Waves (`7/7`) & Tertiary STEM Credential-Supply Catalog (`243` Rows)

> **Academic Research & Non-Investment-Advice Notice**: This reference catalog is strictly reproducible academic economic, historical, and labor-economics research anchored to [`data/history/long-waves.yaml`](../../data/history/long-waves.yaml), `data/sociology/indicators.jsonl` (`tertiary_stem_grad_ratio`, `NCES Digest 2023 Table 322.10` & `OECD Education at a Glance DF_UOE_NF_DIST_FIELD v1.0`), `historical_bubbles` (`P4.22`), and `milestones` (`16` Ring 3A events). Nothing herein is financial, legal, career, or investment advice.

- **Scope**: 1:1 SQLite-anchored catalog for all **`7 / 7` Kondratiev/Perez `long_waves`** (`wave-0-printing-press` through `wave-6-ai-biotech-energy`) and all **`243` Wave 1 `tertiary_stem_grad_ratio` rows across `20` countries** (`48` U.S. NCES + `195` OECD EAG `2015–2024`).
- **Companion Monographs**: [`P7.06` Ring 3A Capstone](./long-duree-geopolitics-and-metascience.md) · [`P4.22` Historical Tech Bubbles](./historical-tech-bubbles-cliometrics.md) · [`P4.20` FRED/BLS Macro Labor & Grad Cliff](./fred-bls-macro-labor-and-investment-2026.md) · [Ring 2 & 3A Master Index](./README.md)

---

## 1. Complete `7 / 7` Kondratiev/Perez Long Waves Registry (`long_waves`)

### 1.1 Summary Matrix & Linked `P4.22` Historical Tech-Bubble Cycles

| Wave | ID | Name | Install Start | Turning Point | Deploy End | Dominant Hegemon | Linked `P4.22` `historical_bubbles` |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `0` | [`wave-0-printing-press`](#wave-0-printing-press) | Pre-Industrial Epistemic Shock: Movable-Type Printing Press | `1450` | `1517` | `1660` | Fragmented European City-States / Empires | — |
| `1` | [`wave-1-industrial-revolution`](#wave-1-industrial-revolution) | 1st Kondratiev/Perez Wave: Industrial Revolution | `1771` | `1793` | `1829` | Great Britain | — |
| `2` | [`wave-2-steam-railways`](#wave-2-steam-railways) | 2nd Kondratiev/Perez Wave: Age of Steam and Railways | `1829` | `1848` | `1875` | British Empire | `uk-railways-1840s` (`1844–1847–1850`) |
| `3` | [`wave-3-steel-electricity`](#wave-3-steel-electricity) | 3rd Kondratiev/Perez Wave: Age of Steel, Electricity, and Heavy Engineering | `1875` | `1893` | `1914` | Britain / Rising United States & Germany | `electrification-1890s` (`1890–1929–1932`) |
| `4` | [`wave-4-oil-mass-production`](#wave-4-oil-mass-production) | 4th Kondratiev/Perez Wave: Age of Oil, Automobiles, and Mass Production | `1908` | `1929` | `1973` | United States | `radio-rca-1920s` (`1922–1929–1932`) |
| `5` | [`wave-5-ict-microprocessors`](#wave-5-ict-microprocessors) | 5th Kondratiev/Perez Wave: Age of Information and Telecommunications | `1971` | `2000` | `2020` | United States | `dotcom-telecom-1995` (`1995–2000–2002`), `genomics-biotech-2000` (`1999–2000–2002`), `cleantech-solar-2008` (`2006–2008–2012`) |
| `6` | [`wave-6-ai-biotech-energy`](#wave-6-ai-biotech-energy) | 6th Kondratiev/Perez Wave (Hypothesized): AI, Autonomy, Biotech, and Clean Energy | `2017` | *open* (`null`) | *open* (`null`) | Multipolar (`US-China` Competition) | `av-hype-2015` (`2015–2021–2023`), `ai-cycle-2022-present` (`2022–present`) |

### 1.2 Dedicated 1:1 Anchored Long-Wave Profiles

### Wave 0: Pre-Industrial Epistemic Shock: Movable-Type Printing Press {#wave-0-printing-press}
- **ID**: `wave-0-printing-press` · **Period**: `1450` → turning point `1517` → deployment end `1660` · **Dominant Hegemon**: Fragmented European City-States / Empires
- **Core GPT Technology**: Gutenberg mechanical movable-type printing
- **Institutional Reforms Required**:
  - Peer-reviewed scientific societies (Royal Society 1660)
  - Copyright and intellectual property statutes
  - Mass literacy and modern university publishing norms
- **Epistemic & Social Disruption Notes**: Collapsed cost of text reproduction by orders of magnitude, triggering ~150 years of information disorder, pamphlet propaganda, and religious wars before modern scientific institutions stabilized.

### Wave 1: 1st Kondratiev/Perez Wave: Industrial Revolution {#wave-1-industrial-revolution}
- **ID**: `wave-1-industrial-revolution` · **Period**: `1771` → turning point `1793` → deployment end `1829` · **Dominant Hegemon**: Great Britain
- **Core GPT Technology**: Mechanized cotton textiles, water power, wrought iron
- **Institutional Reforms Required**:
  - Factory labor laws and urban sanitation
  - Canal and turnpike transport charters
- **Epistemic & Social Disruption Notes**: Luddite artisan displacement and decades of stagnant working-class wages ('Engels' Pause') before broad real wage gains emerged.

### Wave 2: 2nd Kondratiev/Perez Wave: Age of Steam and Railways {#wave-2-steam-railways}
- **ID**: `wave-2-steam-railways` · **Period**: `1829` → turning point `1848` → deployment end `1875` · **Dominant Hegemon**: British Empire
- **Core GPT Technology**: Steam engines, iron railways, telegraph
- **Linked `P4.22` Cycle**: `uk-railways-1840s` (`installation_frenzy_to_crash`; British Railway Mania `1844–1847–1850`)
- **Institutional Reforms Required**:
  - Limited-liability corporate statutes and railway accounting rules
  - Standardized time zones and national telegraph regulation
- **Epistemic & Social Disruption Notes**: Railway Mania crash (1847) and European Revolutions of 1848 preceded the Victorian deployment boom.

### Wave 3: 3rd Kondratiev/Perez Wave: Age of Steel, Electricity, and Heavy Engineering {#wave-3-steel-electricity}
- **ID**: `wave-3-steel-electricity` · **Period**: `1875` → turning point `1893` → deployment end `1914` · **Dominant Hegemon**: Britain / Rising United States & Germany
- **Core GPT Technology**: Bessemer steel, AC electrical grids, industrial chemistry
- **Linked `P4.22` Cycle**: `electrification-1890s` (`deployment_boom_crash`; Electrification and Electric Utilities `1890–1929–1932`)
- **Institutional Reforms Required**:
  - Antitrust legislation (Sherman Act) and utility rate regulation
  - Corporate R&D laboratories and technical universities
- **Epistemic & Social Disruption Notes**: Gilded Age inequality, financial panics, and Great-Power industrial arms race culminating in WWI.

### Wave 4: 4th Kondratiev/Perez Wave: Age of Oil, Automobiles, and Mass Production {#wave-4-oil-mass-production}
- **ID**: `wave-4-oil-mass-production` · **Period**: `1908` → turning point `1929` → deployment end `1973` · **Dominant Hegemon**: United States
- **Core GPT Technology**: Internal combustion, assembly line, petrochemicals, broadcast radio/TV
- **Linked `P4.22` Cycle**: `radio-rca-1920s` (`installation_frenzy_to_crash`; Radio and RCA Boom `1922–1929–1932`)
- **Institutional Reforms Required**:
  - Securities regulation (SEC), deposit insurance, and Bretton Woods
  - Collective bargaining, welfare state, and highway/suburban financing
- **Epistemic & Social Disruption Notes**: Roaring Twenties frenzy collapsed into the Great Depression and WWII before delivering the 1945-1973 Golden Age of broad productivity and middle-class demand.

### Wave 5: 5th Kondratiev/Perez Wave: Age of Information and Telecommunications {#wave-5-ict-microprocessors}
- **ID**: `wave-5-ict-microprocessors` · **Period**: `1971` → turning point `2000` → deployment end `2020` · **Dominant Hegemon**: United States
- **Core GPT Technology**: Microprocessors (Intel 4004), personal computers, fiber internet, mobile cloud
- **Linked `P4.22` Cycles**: `dotcom-telecom-1995` (`installation_frenzy_to_crash`), `genomics-biotech-2000` (`sector_subcycle_within_wave`), `cleantech-solar-2008` (`sector_subcycle_within_wave`)
- **Institutional Reforms Required**:
  - Cold War DARPA/DoD procurement base followed by telecom deregulation
  - Open internet protocols (TCP/IP, HTTP) and digital commerce standards
- **Epistemic & Social Disruption Notes**: Dot-Com/Telecom crash (2000-2002) cleared speculative debt while cheap dark fiber enabled cloud/mobile diffusion alongside rising social-media polarization.

### Wave 6: 6th Kondratiev/Perez Wave (Hypothesized): AI, Autonomy, Biotech, and Clean Energy {#wave-6-ai-biotech-energy}
- **ID**: `wave-6-ai-biotech-energy` · **Period**: `2017` → turning point *open* (`null`) → deployment end *open* (`null`) · **Dominant Hegemon**: Multipolar (US-China Competition)
- **Core GPT Technology**: Foundation AI models, autonomous agents, computational biology, grid-scale clean/nuclear energy
- **Linked `P4.22` Cycles**: `av-hype-2015` (`sector_subcycle_within_wave`; `2015–2021–2023`), `ai-cycle-2022-present` (`ongoing_installation_test`; `2022–present`, `16` elapsed patience quarters, `#2` CAPE `41.09`, `4.5`-yr silicon life)
- **Linked Ring 3A Milestones (`16` events, `2020–2026`)**: Indexed in full inside [`./README.md` §5](./README.md#5-ring-3a-master-index--monographs-catalog-waves-views-milestones--papers-p701p706--w1w4).
- **Institutional Reforms Required**:
  - Autonomous AI liability, copyright, and privacy frameworks
  - Fiscal tax-base modernization beyond pure labor/payroll taxes
  - Electrical grid permitting and cryptographic content provenance (C2PA)
- **Epistemic & Social Disruption Notes**: Active installation frenzy colliding with post-WWII record sovereign debt, aging demographics, bot-majority internet traffic, and Great-Power semiconductor competition.

---

## 2. `tertiary_stem_grad_ratio` Credential-Supply Panel (`243` Wave 1 Rows, `20` Countries)

Phase 7 Convergence Wave 1 added **`243` verified rows** under `metric_name = 'tertiary_stem_grad_ratio'` in `sociology_indicators` (`23/23` enum coverage, `1,148` total `sociology_indicators` rows) to empirically ground [`SPEC.md` §9.3](../../SPEC.md) (*Elite Overproduction & Social-Contract Stress*).

### 2.1 U.S. Long-Run Bachelor's Degree Share (`48` Rows, `1970-71..2021-22`)

Source: `src-p7w1-nces-digest-table-322-10` — [`p7w1-nces-digest-table-322-10.md`](../sources/digests/p7w1-nces-digest-table-322-10.md) (*NCES Digest of Education Statistics 2023, Table 322.10*, SHA-256 `504b1f80a4ea…`). All values are `%` of total U.S. bachelor's degrees conferred.

| Academic Year | Computer Science (`%`) | Engineering (`%`) | CS + Engineering (`%`) | Broad STEM (`%`) |
| :---: | ---: | ---: | ---: | ---: |
| `1970-71` | `0.28%` | `5.36%` | `5.65%` | `15.40%` |
| `1980-81` | `1.62%` | `6.81%` | `8.42%` | `16.77%` |
| `1990-91` | `2.30%` | `5.71%` | `8.00%` | `14.42%` |
| `2000-01` | `3.55%` | `4.68%` | `8.23%` | `15.44%` |
| `2012-13` | `2.77%` | `4.67%` | `7.44%` | `15.53%` |
| `2015-16` | `3.35%` | `5.56%` | `8.91%` | `17.61%` |
| `2016-17` | `3.65%` | `5.91%` | `9.56%` | `18.36%` |
| `2017-18` | `4.02%` | `6.16%` | `10.18%` | `19.03%` |
| `2018-19` | `4.40%` | `6.29%` | `10.70%` | `19.57%` |
| `2019-20` | `4.76%` | `6.30%` | `11.06%` | `20.11%` |
| `2020-21` | `5.08%` | `6.10%` | `11.17%` | `20.27%` |
| `2021-22` | **`5.38%`** | **`6.11%`** | **`11.49%`** | **`20.72%`** |

Key shift: Over `1970-71..2021-22`, U.S. CS share grew **`18.93×`** (`0.2844% → 5.3847%`), nearly doubling again in the nine years from `2012-13` (`2.7690%`) to `2021-22` (`5.3847%`), while Engineering rose modestly (`5.3629% → 6.1050%`), CS+Engineering doubled (`5.6473% → 11.4896%`), and Broad STEM climbed **`+5.32 pp`** (`15.4023% → 20.7190%`).

### 2.2 Cross-National OECD Education at a Glance STEM Shares (`195` Rows, `20` Countries, `2015–2024`)

Source: `src-p7w1-oecd-eag-stem-graduates-dist-field` — [`p7w1-oecd-eag-stem-graduates-dist-field.md`](../sources/digests/p7w1-oecd-eag-stem-graduates-dist-field.md) (*OECD SDMX `DF_UOE_NF_DIST_FIELD v1.0`, ISCED `5–8`, `F05–F07`*, SHA-256 `c4ff0f61bcfb…`).

> **Upstream Zero-Placeholder Hygiene Note**: In `DF_UOE_NF_DIST_FIELD v1.0`, **`IL` (`2015–2019`)** and **`IT` (`2015`)** emit literal `0` upstream prior to their first reported positive cohorts (`IL 2020 = 27.10%`, `IT 2016 = 25.71%`). Those zero rows remain visible in SQLite for raw fidelity and are **excluded** from first-nonzero baseline comparisons below — do **not** compute naive `2015 → 2024` deltas for `IL` or `IT`.

| Country (`ISO2`) | Rows (`n`) | Span | First Nonzero (`%`) | Latest Year | Latest Share (`%`) | Nonzero Min–Max (`%`) |
| :---: | :---: | :---: | :---: | :---: | ---: | :---: |
| **`DE`** | `10` | `2015–2024` | `2015`: `36.79%` | `2024` | **`35.77%`** | `35.26%–36.83%` |
| **`KR`** | `10` | `2015–2024` | `2015`: `28.72%` | `2024` | **`31.05%`** | `28.72%–31.05%` |
| **`FI`** | `10` | `2015–2024` | `2015`: `28.49%` | `2024` | **`30.78%`** | `27.25%–30.78%` |
| **`IL`** | `10` | `2015–2024` | `2020`: `27.10%`* | `2024` | `28.66%` | `26.95%–28.66%`* |
| **`CA`** | `10` | `2015–2024` | `2015`: `21.32%` | `2024` | `26.54%` | `21.32%–26.63%` |
| **`CH`** | `10` | `2015–2024` | `2015`: `24.55%` | `2024` | `26.23%` | `24.55%–26.23%` |
| **`NO`** | `10` | `2015–2024` | `2015`: `21.01%` | `2024` | `23.87%` | `20.49%–23.87%` |
| **`IT`** | `10` | `2015–2024` | `2016`: `25.71%`* | `2024` | `23.47%` | `22.72%–25.71%`* |
| **`GB`** | `10` | `2015–2024` | `2015`: `26.15%` | `2024` | `23.04%` | `22.26%–26.91%` |
| **`JP`** | `10` | `2015–2024` | `2015`: `21.01%` | `2024` | `22.05%` | `21.01%–22.05%` |
| **`ES`** | `10` | `2015–2024` | `2015`: `25.53%` | `2024` | `21.96%` | `20.81%–25.53%` |
| **`NL`** | `10` | `2015–2024` | `2015`: `15.13%` | `2024` | `20.54%` | `15.13%–20.54%` |
| **`AU`** | `10` | `2015–2024` | `2015`: `17.64%` | `2024` | `20.40%` | `17.40%–20.68%` |
| **`PL`** | `10` | `2015–2024` | `2015`: `22.27%` | `2024` | `19.15%` | `19.15%–22.97%` |
| **`TR`** | `10` | `2015–2024` | `2015`: `18.80%` | `2024` | `18.27%` | `15.21%–19.64%` |
| **`SE`** | `9` | `2015–2023` | `2015`: `26.01%` | `2023` | `28.71%` | `26.01%–29.02%` |
| **`FR`** | `9` | `2015–2023` | `2015`: `25.27%` | `2023` | `24.61%` | `24.61%–30.54%` |
| **`MX`** | `9` | `2015–2023` | `2015`: `27.90%` | `2023` | `23.77%` | `23.75%–27.90%` |
| **`US`** | `9` | `2015–2023` | `2015`: `17.37%` | `2023` | `21.77%` | `17.37%–21.77%` |
| **`BR`** | `9` | `2015–2023` | `2015`: `15.35%` | `2023` | `16.18%` | `15.35%–18.37%` |

*\*Upstream zero-placeholder rows excluded from nonzero baseline/min: `IL` (`2015–2019 = 0`), `IT` (`2015 = 0`). Total rows: `15 × 10 + 5 × 9 = 195` OECD EAG + `48` U.S. NCES = **`243`**.*

### 2.3 Coupling to Elite Overproduction (`SPEC.md` §9.3), `P7.06` & `P8.04` Handoff

Comparing credential supply against [`P4.20`](./fred-bls-macro-labor-and-investment-2026.md) and [`P7.06` §6](./long-duree-geopolitics-and-metascience.md) exposes a concrete **supply-vs.-demand confounder** inside the Apprenticeship Cliff debate (`H5 = partial_or_contested`):
- Between `2012-13` and `2021-22`, U.S. CS bachelor's share nearly doubled (`2.77% → 5.38%`), while broader OECD `US` ISCED `5–8` STEM share rose **`+4.40 pp`** (`17.37%` in `2015` → `21.77%` in `2023`).
- That entry-level credential surge collided simultaneously with post-`2022` rate tightening (`DFII10`) and falling job postings (`Indeed SW Dev 229.202 → 81.972`, `-64.24%` vs. `2022-02` peak), pushing `2024` ACS CS (`6.992%`) and CE (`7.783%`) unemployment above the overall graduate average (`4.211%`) — **yet** `BLS CPS 11b` age `20–24` software-developer *stock* held at `6.21%` (`2025` vs. `5.79%` in `2020`) and real NAICS `54–56` hourly wages rose `+4.12%`.
- **Steelmanned Counter-Evidence & `P8.04` Handoff**: Rising CS/STEM graduation shares and `ZIRP` overhiring unwind explain a substantial share of early-career friction independently of AI substitution; distinguishing cyclical/supply adjustment from AI-induced junior skill atrophy requires pairing these macro series with micro-level cognitive-offloading and developer RCTs inside Phase 8 (`P8.04`).

---

## 3. Cross-Ring Navigation

- [Ring 2 & 3A Master Index](./README.md) · [`P7.06` Long-Durée Capstone](./long-duree-geopolitics-and-metascience.md) · [`P4.22` Historical Tech Bubbles](./historical-tech-bubbles-cliometrics.md) · [`P4.20` FRED/BLS Macro Labor & Grad Cliff](./fred-bls-macro-labor-and-investment-2026.md) · [Structural Blockers (`13/13`) & Regimes (`5/5`)](../audits/structural-blockers-and-regimes.md) · [`SPEC.md` §9.3](../../SPEC.md)
