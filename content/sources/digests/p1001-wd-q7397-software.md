# Wikidata SPARQL Annual First-Release Census: Software (wd:Q7397, 1948-2026)

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase10-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2C canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-p1001-wd-q7397-software` |
| **Ring** | `Ring 2C` |
| **Kind** | `dataset` |
| **Authors / Organization** | Wikidata (Wikimedia Foundation) |
| **Published** | `2026-12-30` |
| **Captured** | `2026-12-30T07:59:05.580Z` |
| **Canonical URL** | https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fyear%20(COUNT(%3Fitem)%20AS%20%3Fcount)%20WHERE%20%7B%20%7B%20SELECT%20%3Fitem%20(MIN(YEAR(%3Fd))%20AS%20%3Fyear)%20WHERE%20%7B%20%3Fitem%20wdt%3AP31%20wd%3AQ7397%20.%20%3Fitem%20(wdt%3AP577%7Cwdt%3AP571)%20%3Fd%20.%20%7D%20GROUP%20BY%20%3Fitem%20%7D%20FILTER(%3Fyear%20%3E%3D%201948%20%26%26%20%3Fyear%20%3C%3D%202026)%20%7D%20GROUP%20BY%20%3Fyear%20ORDER%20BY%20%3Fyear |
| **License SPDX** | `CC0-1.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `068c9fdda331efc9f1b77a2fee293d3cd5ef50962b989c34d24ae14fad49a58f` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper) |

## Linked Canonical Observations

- **Total Linked Rows**: `65` (software_supply_series: `64`, synthesis_findings: `1`)

### Software Ecosystem & Release Supply Series (`software_supply_series`)

- `sws-wikidata-q7397-sw-1959`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1959`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1960`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1960`, metric: `wikidata_q7397_software_releases`, value: `3`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1962`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1962`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1963`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1963`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1964`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1964`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1965`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1965`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1968`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1968`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1969`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1969`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1970`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1970`, metric: `wikidata_q7397_software_releases`, value: `4`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1971`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1971`, metric: `wikidata_q7397_software_releases`, value: `4`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1972`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1972`, metric: `wikidata_q7397_software_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7397-sw-1973`: registry: `wikidata`, segment: `desktop_creative_os_devtools`, period: `1973`, metric: `wikidata_q7397_software_releases`, value: `3`, unit: `wikidata_items`
- _...and 52 additional software_supply_series row(s)._

### Paper XII Synthesis Findings (`synthesis_findings`)

- `find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026` (`P10.01`, `E4_EMPIRICAL_FORENSIC`): Multi-Frame Software Census (1948-2026) Exposes Bilateral Truncation, DRM Archival Opacity & 3.05x Steam AI-Era Surge Paired With USD 642 Median Revenue

