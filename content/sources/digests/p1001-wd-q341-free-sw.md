# Wikidata SPARQL Annual First-Release Census: Free Software (wd:Q341, 1948-2026)

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase10-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2C canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-p1001-wd-q341-free-sw` |
| **Ring** | `Ring 2C` |
| **Kind** | `dataset` |
| **Authors / Organization** | Wikidata (Wikimedia Foundation) |
| **Published** | `2026-12-30` |
| **Captured** | `2026-12-30T07:59:29.580Z` |
| **Canonical URL** | https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fyear%20(COUNT(%3Fitem)%20AS%20%3Fcount)%20WHERE%20%7B%20%7B%20SELECT%20%3Fitem%20(MIN(YEAR(%3Fd))%20AS%20%3Fyear)%20WHERE%20%7B%20%3Fitem%20wdt%3AP31%20wd%3AQ341%20.%20%3Fitem%20(wdt%3AP577%7Cwdt%3AP571)%20%3Fd%20.%20%7D%20GROUP%20BY%20%3Fitem%20%7D%20FILTER(%3Fyear%20%3E%3D%201948%20%26%26%20%3Fyear%20%3C%3D%202026)%20%7D%20GROUP%20BY%20%3Fyear%20ORDER%20BY%20%3Fyear |
| **License SPDX** | `CC0-1.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `f636b112a8f58469a4aa6334d991bf68391812f31ad332351f9c07731fbeeb72` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper) |

## Linked Canonical Observations

- **Total Linked Rows**: `52` (software_supply_series: `51`, synthesis_findings: `1`)

### Software Ecosystem & Release Supply Series (`software_supply_series`)

- `sws-wikidata-q341-oss-1971`: registry: `wikidata`, segment: `oss_local_first`, period: `1971`, metric: `wikidata_q341_free_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1974`: registry: `wikidata`, segment: `oss_local_first`, period: `1974`, metric: `wikidata_q341_free_software_releases`, value: `3`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1978`: registry: `wikidata`, segment: `oss_local_first`, period: `1978`, metric: `wikidata_q341_free_software_releases`, value: `2`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1979`: registry: `wikidata`, segment: `oss_local_first`, period: `1979`, metric: `wikidata_q341_free_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1980`: registry: `wikidata`, segment: `oss_local_first`, period: `1980`, metric: `wikidata_q341_free_software_releases`, value: `5`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1981`: registry: `wikidata`, segment: `oss_local_first`, period: `1981`, metric: `wikidata_q341_free_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1982`: registry: `wikidata`, segment: `oss_local_first`, period: `1982`, metric: `wikidata_q341_free_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1983`: registry: `wikidata`, segment: `oss_local_first`, period: `1983`, metric: `wikidata_q341_free_software_releases`, value: `4`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1984`: registry: `wikidata`, segment: `oss_local_first`, period: `1984`, metric: `wikidata_q341_free_software_releases`, value: `4`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1985`: registry: `wikidata`, segment: `oss_local_first`, period: `1985`, metric: `wikidata_q341_free_software_releases`, value: `7`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1986`: registry: `wikidata`, segment: `oss_local_first`, period: `1986`, metric: `wikidata_q341_free_software_releases`, value: `7`, unit: `wikidata_items`
- `sws-wikidata-q341-oss-1987`: registry: `wikidata`, segment: `oss_local_first`, period: `1987`, metric: `wikidata_q341_free_software_releases`, value: `9`, unit: `wikidata_items`
- _...and 39 additional software_supply_series row(s)._

### Paper XII Synthesis Findings (`synthesis_findings`)

- `find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026` (`P10.01`, `E4_EMPIRICAL_FORENSIC`): Multi-Frame Software Census (1948-2026) Exposes Bilateral Truncation, DRM Archival Opacity & 3.05x Steam AI-Era Surge Paired With USD 642 Median Revenue

