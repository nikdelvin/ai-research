# Wikidata SPARQL Annual Steam-Linked Items Census (wdt:P1733, 2003-2026)

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase10-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2C canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-p1001-wd-p1733-steam-appid` |
| **Ring** | `Ring 2C` |
| **Kind** | `dataset` |
| **Authors / Organization** | Wikidata (Wikimedia Foundation) |
| **Published** | `2026-12-30` |
| **Captured** | `2026-12-30T07:59:40.783Z` |
| **Canonical URL** | https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fyear%20(COUNT(DISTINCT%20%3Fitem)%20AS%20%3Fcount)%20WHERE%20%7B%20%3Fitem%20wdt%3AP1733%20%3Fid%20.%20%3Fitem%20wdt%3AP577%20%3Fd%20.%20BIND(YEAR(%3Fd)%20AS%20%3Fyear)%20FILTER(%3Fyear%20%3E%3D%202003%20%26%26%20%3Fyear%20%3C%3D%202026)%20%7D%20GROUP%20BY%20%3Fyear%20ORDER%20BY%20%3Fyear |
| **License SPDX** | `CC0-1.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `4f28004bf611bddfe45a2ed4a29aacc3b3275fa0fe58ad3edaa8d67c2091279b` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper) |

## Linked Canonical Observations

- **Total Linked Rows**: `25` (software_supply_series: `24`, synthesis_findings: `1`)

### Software Ecosystem & Release Supply Series (`software_supply_series`)

- `sws-wikidata-p1733-steam-2003`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2003`, metric: `wikidata_p1733_steam_linked_items`, value: `172`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2004`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2004`, metric: `wikidata_p1733_steam_linked_items`, value: `160`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2005`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2005`, metric: `wikidata_p1733_steam_linked_items`, value: `174`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2006`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2006`, metric: `wikidata_p1733_steam_linked_items`, value: `216`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2007`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2007`, metric: `wikidata_p1733_steam_linked_items`, value: `265`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2008`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2008`, metric: `wikidata_p1733_steam_linked_items`, value: `358`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2009`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2009`, metric: `wikidata_p1733_steam_linked_items`, value: `469`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2010`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2010`, metric: `wikidata_p1733_steam_linked_items`, value: `442`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2011`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2011`, metric: `wikidata_p1733_steam_linked_items`, value: `553`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2012`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2012`, metric: `wikidata_p1733_steam_linked_items`, value: `734`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2013`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2013`, metric: `wikidata_p1733_steam_linked_items`, value: `882`, unit: `wikidata_items`
- `sws-wikidata-p1733-steam-2014`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `2014`, metric: `wikidata_p1733_steam_linked_items`, value: `1634`, unit: `wikidata_items`
- _...and 12 additional software_supply_series row(s)._

### Paper XII Synthesis Findings (`synthesis_findings`)

- `find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026` (`P10.01`, `E4_EMPIRICAL_FORENSIC`): Multi-Frame Software Census (1948-2026) Exposes Bilateral Truncation, DRM Archival Opacity & 3.05x Steam AI-Era Surge Paired With USD 642 Median Revenue

