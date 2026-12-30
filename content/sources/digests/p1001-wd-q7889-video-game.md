# Wikidata SPARQL Annual First-Release Census: Video Games (wd:Q7889, 1948-2026)

> **Provenance Notice**: Original factual analytical digest generated deterministically by `phase10-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2C canonical observations — zero copied copyrighted prose.

## Source Metadata

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-p1001-wd-q7889-video-game` |
| **Ring** | `Ring 2C` |
| **Kind** | `dataset` |
| **Authors / Organization** | Wikidata (Wikimedia Foundation) |
| **Published** | `2026-12-30` |
| **Captured** | `2026-12-30T07:59:37.627Z` |
| **Canonical URL** | https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fyear%20(COUNT(%3Fitem)%20AS%20%3Fcount)%20WHERE%20%7B%20%7B%20SELECT%20%3Fitem%20(MIN(YEAR(%3Fd))%20AS%20%3Fyear)%20WHERE%20%7B%20%3Fitem%20wdt%3AP31%20wd%3AQ7889%20.%20%3Fitem%20(wdt%3AP577%7Cwdt%3AP571)%20%3Fd%20.%20%7D%20GROUP%20BY%20%3Fitem%20%7D%20FILTER(%3Fyear%20%3E%3D%201948%20%26%26%20%3Fyear%20%3C%3D%202026)%20%7D%20GROUP%20BY%20%3Fyear%20ORDER%20BY%20%3Fyear |
| **License SPDX** | `CC0-1.0` |
| **Storage Mode** | `structured_digest_only` |
| **Content SHA-256** | `785a5573b212b2eaf453b93483f93a31edcd07c70e60a5a1bd5b702f23fed69a` |
| **Capture Verification** | Verified against cached raw artifact SHA-256. |
| **Citations / Velocity** | N/A (non-paper) |

## Linked Canonical Observations

- **Total Linked Rows**: `72` (software_supply_series: `71`, synthesis_findings: `1`)

### Software Ecosystem & Release Supply Series (`software_supply_series`)

- `sws-wikidata-q7889-game-1948`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1948`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1950`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1950`, metric: `wikidata_q7889_video_game_releases`, value: `2`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1951`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1951`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1952`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1952`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1955`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1955`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1958`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1958`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1959`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1959`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1961`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1961`, metric: `wikidata_q7889_video_game_releases`, value: `2`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1962`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1962`, metric: `wikidata_q7889_video_game_releases`, value: `3`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1963`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1963`, metric: `wikidata_q7889_video_game_releases`, value: `2`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1966`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1966`, metric: `wikidata_q7889_video_game_releases`, value: `1`, unit: `wikidata_items`
- `sws-wikidata-q7889-game-1967`: registry: `wikidata`, segment: `games_drm_storefronts`, period: `1967`, metric: `wikidata_q7889_video_game_releases`, value: `4`, unit: `wikidata_items`
- _...and 59 additional software_supply_series row(s)._

### Paper XII Synthesis Findings (`synthesis_findings`)

- `find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026` (`P10.01`, `E4_EMPIRICAL_FORENSIC`): Multi-Frame Software Census (1948-2026) Exposes Bilateral Truncation, DRM Archival Opacity & 3.05x Steam AI-Era Surge Paired With USD 642 Median Revenue

