# Phase 5 (Ring 2B — Paper VI) 10-Domain Epistemic Coverage Inventory & Zero-Gap Audit

> **Total Audited Cells**: `2,846` across `10` Phase 5 domains (`498` entities)  
> **Epistemic Totals**: Populated `2532` (`89%`) · Not Applicable `230` (`8.1%`) · Undisclosed Proprietary `25` (`0.9%`) · Unreported `59` (`2.1%`) · **Unfilled Gap: `0 / 2,846` (`0%`)**  
> **Rectangular Time-Series Scope**: The `5,038`-row Ring 2B `macro_labor_series` panel (`labor-unemployment-comparative` `3,105`, `eurostat-labor` `1,073`, `ilostat` `860`) is audited for `100%` source provenance via Domain A (`36` `src-labor-*` sources) and row-level bounds/post-`2026` estimate caps via Validator Pass `4aa`.

## Domain Summary

| Domain | Entities | Cells | Populated | N/A | Undisclosed Proprietary | Unreported | Unfilled Gap |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Domain A: Phase 5 PrimarySources (181) | 181 | 1086 | 950 | 134 | 0 | 2 | **0** |
| Domain B: Robot Platforms (15) | 15 | 90 | 74 | 0 | 16 | 0 | **0** |
| Domain C: Embodied AI & VLA Models (27) | 27 | 162 | 115 | 2 | 9 | 36 | **0** |
| Domain D: Robotics Deployments (107) | 107 | 535 | 535 | 0 | 0 | 0 | **0** |
| Domain E: Layer-6 Robotics SPOFs (3) | 3 | 18 | 18 | 0 | 0 | 0 | **0** |
| Domain F: Occupation Exposure & TCO (64) | 64 | 384 | 383 | 1 | 0 | 0 | **0** |
| Domain G: Physical Robotics Causal Studies (24) | 24 | 144 | 101 | 23 | 0 | 20 | **0** |
| Domain H: Ring 2B Claim Audits (10) | 10 | 60 | 54 | 6 | 0 | 0 | **0** |
| Domain I: Ring 2B Forecasts (32) | 32 | 192 | 162 | 29 | 0 | 1 | **0** |
| Domain J: Milestones, Findings & Dossiers (35) | 35 | 175 | 140 | 35 | 0 | 0 | **0** |

## Explicit `unreported_reason` Breakdown

| Reason Code | Cells |
| :--- | ---: |
| `author_omitted_teleop_hours` | 20 |
| `econometric_panel_or_abstract_no_scalar_n` | 20 |
| `author_omitted_control_hz` | 15 |
| `rate_limited_429_no_bypass` | 1 |
| `video_media_oembed_only` | 1 |
| `hf_gated_401_no_bypass` | 1 |
| `metaculus_cdf_horizon_no_iqr` | 1 |

## Domain A: Phase 5 PrimarySources (181) (181 rows)

| Entity ID | provenance_grade | local_artifact_md | sha256_integrity | paper_citation_count | license_spdx | published_at |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `src-amazon-10k-fy2025` | B_dedicated_primary_url | digest_md | 7fcc51b89e91 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-02-06 |
| `src-cset-mofcom-2025-61` | B_dedicated_primary_url | digest_md | 4f21cb8878fa | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2025-10-09 |
| `src-eloundou-gpts-2024` | B_dedicated_primary_url | digest_md | 40c74f53de40 | `not_applicable` (n/a (non-paper)) | MIT | 2024-06-21 |
| `src-felten-aioe-2021` | B_dedicated_primary_url | digest_md | c123b4c64840 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2021-10-01 |
| `src-hf-card-stanford-university-openvla` | A_verbatim_open_card | open_card_md | 16449c659127 | `not_applicable` (n/a (non-paper)) | MIT | 2024-06-13 |
| `src-hf-card-tsinghua-university-rdt-1b` | A_verbatim_open_card | open_card_md | aac6b8468d97 | `not_applicable` (n/a (non-paper)) | MIT | 2024-10-10 |
| `src-hf-card-uc-berkeley-octo-base` | A_verbatim_open_card | open_card_md | e17d4b95d8ff | `not_applicable` (n/a (non-paper)) | MIT | 2024-05-20 |
| `src-lab-blog-google-deepmind-gemini-robotics-er-1-5` | B_dedicated_primary_url | digest_md | 55194d120868 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-09-25 |
| `src-lab-blog-other-industry-pi0-6-pi-0-6` | B_dedicated_primary_url | digest_md | `unreported` (null (HTTP 429 rate-limited)) | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-11-17 |
| `src-labor-bls-ces-warehousing-2026` | B_dedicated_primary_url | digest_md | 3c75f0d42bd2 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-12-27 |
| `src-labor-eurostat-lc-lci-lev` | B_dedicated_primary_url | digest_md | a66364e1d33c | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-eurostat-lfsi-emp-q` | B_dedicated_primary_url | digest_md | 8a8946aed495 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-eurostat-lfsi-sla-q` | B_dedicated_primary_url | digest_md | caa65585c5c0 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-eurostat-lfsq-egan2` | B_dedicated_primary_url | digest_md | 31c16ed1937a | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-eurostat-lfsq-egan22d-h52` | B_dedicated_primary_url | digest_md | 7f5318173195 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-eurostat-une-rt-m` | B_dedicated_primary_url | digest_md | 2650111282cf | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-fred-ces3000000003` | B_dedicated_primary_url | digest_md | 414f4563d0eb | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-11-01 |
| `src-labor-fred-ces4349300001` | B_dedicated_primary_url | digest_md | 1d09b4ac3a4d | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-11-01 |
| `src-labor-fred-lrem25ttjpm156s` | B_dedicated_primary_url | digest_md | a227c27c41d2 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-01 |
| `src-labor-fred-lrem25ttkrm156s` | B_dedicated_primary_url | digest_md | 8eae94f0760f | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-01 |
| `src-labor-fred-lrhuttttdem156s` | B_dedicated_primary_url | digest_md | 63a5b9de0607 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-01 |
| `src-labor-fred-lrhuttttjpm156s` | B_dedicated_primary_url | digest_md | a5dcf8675c12 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-01 |
| `src-labor-fred-lrhuttttkrm156s` | B_dedicated_primary_url | digest_md | ba1c55094965 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-01 |
| `src-labor-ifr-density-2016` | B_dedicated_primary_url | digest_md | e2cf939c056b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2018-02-07 |
| `src-labor-ifr-density-2019` | B_dedicated_primary_url | digest_md | 483edef22705 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2021-01-27 |
| `src-labor-ifr-density-2020` | B_dedicated_primary_url | digest_md | cb45f0ddc196 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2021-12-14 |
| `src-labor-ifr-density-2021` | B_dedicated_primary_url | digest_md | ecc8a0056cb1 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2022-12-05 |
| `src-labor-ifr-density-2022` | B_dedicated_primary_url | digest_md | a85637674ffd | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2024-01-10 |
| `src-labor-ilo-ear-emta` | B_dedicated_primary_url | digest_md | c3f81e169c3f | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-emp-2emp` | B_dedicated_primary_url | digest_md | dc50934a41c9 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-emp-2wap` | B_dedicated_primary_url | digest_md | 2a93d5935bf8 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-emp-dwap` | B_dedicated_primary_url | digest_md | a8dadfedeec0 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-emp-temp` | B_dedicated_primary_url | digest_md | a2cd0326759c | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-luu-2lu2` | B_dedicated_primary_url | digest_md | 910d1628af95 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-luu-xlu3` | B_dedicated_primary_url | digest_md | 2ff8f610717f | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-luu-xlu4` | B_dedicated_primary_url | digest_md | 8365eb9c13f4 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-une-2eap` | B_dedicated_primary_url | digest_md | dba7ef9994a4 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-ilo-une-deap` | B_dedicated_primary_url | digest_md | 48981108a1fa | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-oecd-av-an-wage` | B_dedicated_primary_url | digest_md | c0915c6afe4a | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-oecd-ialfs-emp-wap-q` | B_dedicated_primary_url | digest_md | a8fc227acec8 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-oecd-ialfs-une-m` | B_dedicated_primary_url | digest_md | 17e3ed43c447 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-wb-uem-1524-ilo` | B_dedicated_primary_url | digest_md | fb85c9e5d8f8 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-wb-uem-1524-ne` | B_dedicated_primary_url | digest_md | a960737a789f | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-wb-uem-totl-ilo` | B_dedicated_primary_url | digest_md | a06cf4905072 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-labor-wb-uem-totl-ne` | B_dedicated_primary_url | digest_md | e9e053b99852 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-27 |
| `src-oews-may-2025-nat` | B_dedicated_primary_url | digest_md | b5855a37f3e0 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-05-15 |
| `src-onet-31-1-db` | B_dedicated_primary_url | digest_md | 34cc83255d3b | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-01 |
| `src-p503-1x-neo-product` | B_dedicated_primary_url | digest_md | 84c2cae4bf12 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-10-28 |
| `src-p503-agility-aglt-nasdaq` | B_dedicated_primary_url | digest_md | 9efcd572b213 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-11-05 |
| `src-p503-agility-gxo-expand` | B_dedicated_primary_url | digest_md | da123469a917 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-10-26 |
| `src-p503-agility-robofab-2023` | B_dedicated_primary_url | digest_md | 59330a7cfa25 | `not_applicable` (n/a (non-paper)) | Proprietary | 2023-09-18 |
| `src-p503-bd-atlas-electric` | B_dedicated_primary_url | digest_md | ad5ff086a955 | `not_applicable` (n/a (non-paper)) | Proprietary | 2024-04-17 |
| `src-p503-bd-atlas-evolution` | B_dedicated_primary_url | digest_md | f3ac84c8c7df | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-12-21 |
| `src-p503-bd-robot-hands` | B_dedicated_primary_url | digest_md | 0229f7b5abf4 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-10-01 |
| `src-p503-figure-03-2025` | B_dedicated_primary_url | digest_md | 3c0727628a74 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-10-09 |
| `src-p503-figure-bmw-2025` | B_dedicated_primary_url | digest_md | ba4c5a767b90 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-11-19 |
| `src-p503-figure-botq-2025` | B_dedicated_primary_url | digest_md | 78b4882a8682 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-03-15 |
| `src-p503-hds-ir-highlights` | B_dedicated_primary_url | digest_md | c61ca82bbae3 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-05-01 |
| `src-p503-iea-critical-minerals-2026` | B_dedicated_primary_url | digest_md | 9252bef45aec | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-07-16 |
| `src-p503-mp-materials-10k-fy2025` | B_dedicated_primary_url | digest_md | 63c0168ca448 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-02-26 |
| `src-p503-mp-materials-10q-q3-2026` | B_dedicated_primary_url | digest_md | 7d6bc7c7c429 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-11-06 |
| `src-p503-nabtesco-ir-finance` | B_dedicated_primary_url | digest_md | 632781429c97 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-02-01 |
| `src-p503-novanta-10k-fy2025` | B_dedicated_primary_url | digest_md | 92d1d331e221 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-02-23 |
| `src-p503-shadow-dexterous-hand` | B_dedicated_primary_url | digest_md | fc27dbe7a1c4 | `not_applicable` (n/a (non-paper)) | Proprietary | 2023-09-19 |
| `src-p503-tesla-10k-fy2025` | B_dedicated_primary_url | digest_md | 4d7f3c011c18 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-01-29 |
| `src-p503-tesla-def14a-2026` | B_dedicated_primary_url | digest_md | 19af67be0bb8 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-19 |
| `src-p506-acemoglu-koster-ozgen-2023-nber` | B_dedicated_primary_url | digest_md | 93dd5be09228 | 94 (31 /yr) | CC0-1.0 | 2023-03-01 |
| `src-p506-acemoglu-lelarge-restrepo-2020-aea` | B_dedicated_primary_url | digest_md | 10d20a52ab42 | 659 (144 /yr) | CC0-1.0 | 2020-05-01 |
| `src-p506-acemoglu-restrepo-2020-jpe` | B_dedicated_primary_url | digest_md | efe4997388f3 | 6,177 (1820.5 /yr) | CC0-1.0 | 2019-08-02 |
| `src-p506-acemoglu-restrepo-2022-ecta` | B_dedicated_primary_url | digest_md | 366fec081795 | 1,471 (585 /yr) | CC0-1.0 | 2022-01-01 |
| `src-p506-acemoglu-restrepo-2022-restud` | B_dedicated_primary_url | digest_md | f7182df0d167 | 792 (233 /yr) | CC0-1.0 | 2021-06-10 |
| `src-p506-adachi-kawaguchi-saito-2024-jole` | B_dedicated_primary_url | digest_md | 75e8f28839f4 | 131 (41.5 /yr) | CC0-1.0 | 2022-10-28 |
| `src-p506-aghion-antonin-bunel-2020-hal` | B_dedicated_primary_url | digest_md | b41aa0313478 | 210 (38 /yr) | CC0-1.0 | 2020-01-01 |
| `src-p506-amzn-shreveport-fc` | B_dedicated_primary_url | digest_md | 17193ec134f9 | `not_applicable` (n/a (non-paper)) | Proprietary-Metadata-Only | 2024-10-09 |
| `src-p506-berkeley-warehouse-2019` | B_dedicated_primary_url | digest_md | d1590114ff31 | `not_applicable` (n/a (non-paper)) | Proprietary-Metadata-Only | 2019-10-22 |
| `src-p506-berkers-2022-ijhrm` | B_dedicated_primary_url | digest_md | 4135bea31a9e | 81 (23 /yr) | CC0-1.0 | 2022-03-01 |
| `src-p506-bessen-2020-aea` | B_dedicated_primary_url | digest_md | ac9c84414578 | 130 (20 /yr) | CC0-1.0 | 2020-05-01 |
| `src-p506-bonfiglioli-2024-ej` | B_dedicated_primary_url | digest_md | ec1f68abb756 | 300 (63.5 /yr) | CC0-1.0 | 2024-06-25 |
| `src-p506-cheng-jia-li-li-2019-jep` | B_dedicated_primary_url | digest_md | a3265bb7ec73 | 505 (87.5 /yr) | CC0-1.0 | 2019-05-01 |
| `src-p506-dauth-2021-jeea` | B_dedicated_primary_url | digest_md | cb979ac8c6a2 | 869 (224.5 /yr) | CC0-1.0 | 2021-05-12 |
| `src-p506-dekle-2020-jjie` | B_dedicated_primary_url | digest_md | 838918fdef82 | 116 (23.5 /yr) | CC0-1.0 | 2020-10-05 |
| `src-p506-deng-plumpe-stegmaier-2023-jnst` | B_dedicated_primary_url | digest_md | abf79fe32af8 | 38 (10 /yr) | CC0-1.0 | 2023-11-24 |
| `src-p506-faber-2020-jie` | B_dedicated_primary_url | digest_md | e93e6bcef53d | 280 (65 /yr) | CC0-1.0 | 2020-09-02 |
| `src-p506-giuntella-lu-wang-2024-ej` | B_dedicated_primary_url | digest_md | ce71e4d80739 | 72 (32.5 /yr) | CC0-1.0 | 2024-09-28 |
| `src-p506-graetz-michaels-2018-restat` | B_dedicated_primary_url | digest_md | 09cb1c2c0381 | 2,799 (590.5 /yr) | CC0-1.0 | 2018-07-16 |
| `src-p506-jung-lim-2020-tfsc` | B_dedicated_primary_url | digest_md | 3ee22cddcf3e | 253 (49.5 /yr) | CC0-1.0 | 2020-07-16 |
| `src-p506-kim-2024-empec` | B_dedicated_primary_url | digest_md | 177af1a01e05 | 13 (6 /yr) | CC0-1.0 | 2024-04-16 |
| `src-p506-klenert-2023-eid` | B_dedicated_primary_url | digest_md | c3a6bd9fb7b1 | 190 (45 /yr) | CC0-1.0 | 2022-01-26 |
| `src-p506-koch-manuylov-smolka-2021-ej` | B_dedicated_primary_url | digest_md | 4e03b0bbd9aa | 710 (172 /yr) | CC0-1.0 | 2021-01-30 |
| `src-p506-park-shin-adb-2025-wps` | B_dedicated_primary_url | digest_md | d73c5d59a321 | 8 (4 /yr) | CC0-1.0 | 2025-02-01 |
| `src-p506-park-shin-kikkawa-2021-jjie` | B_dedicated_primary_url | digest_md | 8dbd8a6aa2f9 | 51 (11 /yr) | CC0-1.0 | 2020-10-24 |
| `src-p507-bls-ecec-2026-q3` | B_dedicated_primary_url | digest_md | 07a6ad782016 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-12-16 |
| `src-p508-autor-dorn-2013-aer` | B_dedicated_primary_url | digest_md | 4efbcaa3727b | 5,648 (423.6 /yr) | CC0-1.0 | 2013-08-01 |
| `src-p508-oecd-rev-comp-s13-2022` | B_dedicated_primary_url | digest_md | 13c5139fe5e9 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved-Metadata-Only | 2024-12-01 |
| `src-p508-wb-old-age-dep-2015-2025` | B_dedicated_primary_url | digest_md | 9b8950c401d0 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-12-16 |
| `src-p508-wb-pop-1564-proj-2025-2040` | B_dedicated_primary_url | digest_md | 09863e599ed4 | `not_applicable` (n/a (non-paper)) | CC-BY-4.0 | 2026-07-01 |
| `src-p509-goldman-sachs-humanoid-2035` | B_dedicated_primary_url | digest_md | 1de9da3ee82d | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved-Metadata-Only | 2024-02-27 |
| `src-p509-metaculus-11179-ai-cook` | B_dedicated_primary_url | digest_md | f05a3f0e3dd8 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2022-06-05 |
| `src-p509-metaculus-18664-us-unemp-10` | B_dedicated_primary_url | digest_md | c94ee58e99df | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2023-09-26 |
| `src-p509-metaculus-19879-tesla-humanoid` | B_dedicated_primary_url | digest_md | caed677a3fa8 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2024-01-20 |
| `src-p509-metaculus-37869-grad-unemp-20` | B_dedicated_primary_url | digest_md | a7e1e3874e68 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2025-07-14 |
| `src-p509-metaculus-43263-robots-build-pc` | B_dedicated_primary_url | digest_md | f85481e06696 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-04-23 |
| `src-p509-morgan-stanley-humanoid-2050` | B_dedicated_primary_url | digest_md | 3ed83ded7826 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved-Metadata-Only | 2025-05-14 |
| `src-paper-google-deepmind-rt-1` | B_dedicated_primary_url | digest_md | 9dff222e354e | 4,025 (1714.5 /yr) | arXiv-Non-Exclusive-Distribution | 2022-12-13 |
| `src-paper-google-deepmind-rt-2` | B_dedicated_primary_url | digest_md | 979202327064 | 4,744 (2084.5 /yr) | arXiv-Non-Exclusive-Distribution | 2023-07-28 |
| `src-paper-google-deepmind-rt-2-x` | B_dedicated_primary_url | digest_md | 902609bc6479 | 1,449 (608.5 /yr) | CC-BY-4.0 | 2023-10-13 |
| `src-paper-other-industry-pi0-5-pi-0-5` | B_dedicated_primary_url | digest_md | 0ad5d17a4173 | 3,256 (1942.7 /yr) | arXiv-Non-Exclusive-Distribution | 2025-04-22 |
| `src-rob-agibot-omdia-2025` | B_dedicated_primary_url | digest_md | 7866f010c157 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-01-08 |
| `src-rob-amzn-10k-fy2020` | B_dedicated_primary_url | digest_md | 83e0d074f471 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2021-02-03 |
| `src-rob-amzn-10k-fy2021` | B_dedicated_primary_url | digest_md | 8350b784e9fc | `not_applicable` (n/a (non-paper)) | Public-Domain | 2022-02-04 |
| `src-rob-amzn-10k-fy2022` | B_dedicated_primary_url | digest_md | cf0c1a668321 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2023-02-03 |
| `src-rob-amzn-10k-fy2023` | B_dedicated_primary_url | digest_md | 76772c830647 | `not_applicable` (n/a (non-paper)) | Public-Domain | 2024-02-02 |
| `src-rob-amzn-10k-fy2024` | B_dedicated_primary_url | digest_md | a82eefc7c4fc | `not_applicable` (n/a (non-paper)) | Public-Domain | 2025-02-07 |
| `src-rob-amzn-1m-2025` | B_dedicated_primary_url | digest_md | d5d95d6e2972 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2025-06-30 |
| `src-rob-amzn-520k-2022` | B_dedicated_primary_url | digest_md | 9bb68aff67ff | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2022-06-21 |
| `src-rob-amzn-750k-2023` | B_dedicated_primary_url | digest_md | f2bd344f4784 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2023-10-18 |
| `src-rob-amzn-vulcan-2025` | B_dedicated_primary_url | digest_md | 4a1a1b85bbdd | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2025-05-07 |
| `src-rob-cp-humanoid-2025` | B_dedicated_primary_url | digest_md | 2d49d0de61ba | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-01-13 |
| `src-rob-cp-humanoid-h1-2026` | B_dedicated_primary_url | digest_md | 28ae9545237a | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-08-19 |
| `src-rob-cp-humanoid-q3-2026` | B_dedicated_primary_url | digest_md | 71e7b2ba70b1 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-12-03 |
| `src-rob-ifr-density-2024` | B_dedicated_primary_url | digest_md | 3d794dfd32dc | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2024-11-20 |
| `src-rob-ifr-density-2026` | B_dedicated_primary_url | digest_md | 0157a4e60f2b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-11-12 |
| `src-rob-ifr-service-2026` | B_dedicated_primary_url | digest_md | 50d84763807e | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-30 |
| `src-rob-ifr-us-prelim-2026` | B_dedicated_primary_url | digest_md | 164d51dc1c07 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-06-18 |
| `src-rob-ifr-wr2016-global` | B_dedicated_primary_url | digest_md | ad3328d3b1b1 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2016-09-29 |
| `src-rob-ifr-wr2018-global` | B_dedicated_primary_url | digest_md | 464e04f9c6c9 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2018-10-18 |
| `src-rob-ifr-wr2020-global` | B_dedicated_primary_url | digest_md | fe56ed1bf24b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2020-09-24 |
| `src-rob-ifr-wr2021-global` | B_dedicated_primary_url | digest_md | da6bd25eafbc | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2021-10-28 |
| `src-rob-ifr-wr2022-exec-pdf` | B_dedicated_primary_url | digest_md | b2ad5151a73b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2022-10-13 |
| `src-rob-ifr-wr2023-global` | B_dedicated_primary_url | digest_md | 25c6a144db0b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2023-09-26 |
| `src-rob-ifr-wr2024-global` | B_dedicated_primary_url | digest_md | b0afb3bfae48 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2024-09-24 |
| `src-rob-ifr-wr2025-exec-pdf` | B_dedicated_primary_url | digest_md | 2d6108e7f002 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2025-09-25 |
| `src-rob-ifr-wr2025-global` | B_dedicated_primary_url | digest_md | c2bbfba71d34 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2025-09-25 |
| `src-rob-ifr-wr2026-china-pdf` | B_dedicated_primary_url | digest_md | e2b51ed1fdc8 | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-24 |
| `src-rob-ifr-wr2026-eu27-pdf` | B_dedicated_primary_url | digest_md | 32a62e5de9da | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-24 |
| `src-rob-ifr-wr2026-global` | B_dedicated_primary_url | digest_md | afa1a85e55ed | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-24 |
| `src-rob-ifr-wr2026-pres-pdf` | B_dedicated_primary_url | digest_md | b2b287bdafad | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-24 |
| `src-rob-ifr-wr2026-usa-pdf` | B_dedicated_primary_url | digest_md | 9743e0154d1b | `not_applicable` (n/a (non-paper)) | Report-Attribution | 2026-09-24 |
| `src-rob-reliamag-wr2026-summary` | B_dedicated_primary_url | digest_md | 7b5e861bd327 | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-11-07 |
| `src-rob-scmp-omdia-2025` | B_dedicated_primary_url | digest_md | 37d494c85ecc | `not_applicable` (n/a (non-paper)) | All-Rights-Reserved | 2026-01-09 |
| `src-tesla-optimus-20k-week-2026` | B_dedicated_primary_url | digest_md | `unreported` (null (video oEmbed only)) | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-12-24 |
| `src-usgs-mcs2026-rare-earths` | B_dedicated_primary_url | digest_md | 0116a192336f | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-02-01 |
| `src-vla-1x-neo-gamma` | B_dedicated_primary_url | digest_md | b1b453157c74 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-02-21 |
| `src-vla-1x-world-model` | B_dedicated_primary_url | digest_md | c6745f52b879 | `not_applicable` (n/a (non-paper)) | Proprietary | 2024-09-17 |
| `src-vla-arxiv-2109-11978` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,559 (564.5 /yr) | arXiv-Non-Exclusive-Distribution | 2021-09-24 |
| `src-vla-arxiv-2403-09227` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 499 (230 /yr) | arXiv-Non-Exclusive-Distribution | 2024-03-14 |
| `src-vla-arxiv-2403-12945` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,964 (961.5 /yr) | arXiv-Non-Exclusive-Distribution | 2024-03-19 |
| `src-vla-arxiv-2405-05941` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 953 (468 /yr) | arXiv-Non-Exclusive-Distribution | 2024-05-09 |
| `src-vla-arxiv-2405-12213` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 3,057 (1487.5 /yr) | arXiv-Non-Exclusive-Distribution | 2024-05-20 |
| `src-vla-arxiv-2406-09246` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 6,278 (3109.5 /yr) | arXiv-Non-Exclusive-Distribution | 2024-06-13 |
| `src-vla-arxiv-2410-07864` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,174 (585 /yr) | arXiv-Non-Exclusive-Distribution | 2024-10-10 |
| `src-vla-arxiv-2410-24164` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 4,964 (2477.5 /yr) | arXiv-Non-Exclusive-Distribution | 2024-10-31 |
| `src-vla-arxiv-2501-09747` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,334 (666.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-01-16 |
| `src-vla-arxiv-2502-01143` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 448 (223.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-02-03 |
| `src-vla-arxiv-2502-19645` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,189 (594.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-02-27 |
| `src-vla-arxiv-2503-06669` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 633 (316.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-03-09 |
| `src-vla-arxiv-2503-14734` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 2,561 (1279.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-03-18 |
| `src-vla-arxiv-2503-20020` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 877 (437 /yr) | arXiv-Non-Exclusive-Distribution | 2025-03-25 |
| `src-vla-arxiv-2506-01844` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 1,138 (568.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-06-02 |
| `src-vla-arxiv-2506-18123` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 176 (88 /yr) | arXiv-Non-Exclusive-Distribution | 2025-06-22 |
| `src-vla-arxiv-2507-05331` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 213 (106 /yr) | arXiv-Non-Exclusive-Distribution | 2025-07-07 |
| `src-vla-arxiv-2510-03342` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 237 (118.5 /yr) | arXiv-Non-Exclusive-Distribution | 2025-10-02 |
| `src-vla-arxiv-2511-14759` | B_dedicated_primary_url | digest_md | 3ff6c09347b2 | 532 (266 /yr) | arXiv-Non-Exclusive-Distribution | 2025-11-18 |
| `src-vla-deepmind-gemini-rob-on-device` | B_dedicated_primary_url | digest_md | 54ad30afd5bc | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-06-24 |
| `src-vla-deepmind-gemini-robotics` | B_dedicated_primary_url | digest_md | 8987575f811d | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-03-12 |
| `src-vla-figure-helix` | B_dedicated_primary_url | digest_md | c846384b6518 | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-02-20 |
| `src-vla-figure-helix-02` | B_dedicated_primary_url | digest_md | df2570d89e21 | `not_applicable` (n/a (non-paper)) | Proprietary | 2026-01-27 |
| `src-vla-github-isaac-groot` | A_verbatim_open_card | open_card_md | 929972230c8d | `not_applicable` (n/a (non-paper)) | Apache-2.0 | 2025-03-18 |
| `src-vla-github-openpi` | A_verbatim_open_card | open_card_md | 567fc57766bd | `not_applicable` (n/a (non-paper)) | Apache-2.0 | 2025-02-04 |
| `src-vla-github-unitree-unifolm` | A_verbatim_open_card | open_card_md | f515e988d1a9 | `not_applicable` (n/a (non-paper)) | Apache-2.0 | 2025-09-09 |
| `src-vla-hf-agibot-go-1` | B_dedicated_primary_url | digest_md | 10d1db7a822b | `not_applicable` (n/a (non-paper)) | Open-Weights-Custom | 2025-09-04 |
| `src-vla-hf-lerobot-pi0-base` | B_dedicated_primary_url | digest_md | 4a5e6a50d7dd | `not_applicable` (n/a (non-paper)) | Gemma-Terms | 2025-09-09 |
| `src-vla-hf-lerobot-pi05-base` | B_dedicated_primary_url | digest_md | f4e2e6c47632 | `not_applicable` (n/a (non-paper)) | Gemma-Terms | 2025-09-09 |
| `src-vla-hf-lerobot-smolvla-base` | A_verbatim_open_card | open_card_md | 1c4eab155e15 | `not_applicable` (n/a (non-paper)) | Apache-2.0 | 2025-06-01 |
| `src-vla-hf-nvidia-groot-n1-2b` | B_dedicated_primary_url | digest_md | 67ded2a3337d | `not_applicable` (n/a (non-paper)) | NVIDIA-Open-Model | 2025-03-05 |
| `src-vla-hf-nvidia-groot-n1-5-3b` | B_dedicated_primary_url | digest_md | dbd342563188 | `not_applicable` (n/a (non-paper)) | NVIDIA-Open-Model | 2025-05-28 |
| `src-vla-hf-nvidia-groot-n1-6-3b` | B_dedicated_primary_url | digest_md | c2b1b6d37041 | `not_applicable` (n/a (non-paper)) | NVIDIA-Open-Model | 2025-12-01 |
| `src-vla-hf-unitree-unifolm-wma-0` | B_dedicated_primary_url | digest_md | c9a96663c97d | `not_applicable` (n/a (non-paper)) | Apache-2.0 | 2025-09-09 |
| `src-vla-nvidia-groot-n1-5` | B_dedicated_primary_url | digest_md | 1dfef0903fcd | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-06-11 |
| `src-vla-nvidia-groot-n1-6` | B_dedicated_primary_url | digest_md | 6f939a58379c | `not_applicable` (n/a (non-paper)) | Proprietary | 2025-12-15 |
| `src-vla-tesla-10q-q3-2026` | B_dedicated_primary_url | digest_md | 29fb8435f4bf | `not_applicable` (n/a (non-paper)) | Public-Domain | 2026-10-21 |

## Domain B: Robot Platforms (15) (15 rows)

| Entity ID | core_identity_and_stack | physical_specs | bom_and_asp | production_vs_verified | teleop_notes | primary_source_citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1x-neo` | humanoid_bipedal (commercial_pilot) | 20 kg / 37 DoF / 15 hand / 3 h | BOM $25,000 / ASP $30,000 | 10,000 claimed / 200 (2025) | documented | 5/5 local .md |
| `agibot-a2` | humanoid_bipedal (commercial_pilot) | 15 kg / 40 DoF / 12 hand / 3 h | BOM $22,000 / ASP $35,000 | 15,000 claimed / 12,000 (2026-9M) | documented | 4/4 local .md |
| `agility-digit` | humanoid_bipedal (commercial_pilot) | 16 kg / 30 DoF / 2 hand / 3 h | BOM $60,000 / ASP $100,000 | 10,000 claimed / 200 (2025) | documented | 5/5 local .md |
| `amazon-proteus-amr` | amr_warehouse (mass_production) | 800 kg / 6 DoF / 0 hand / 12 h | BOM $15,000 / ASP n/a (captive fleet) | 250,000 claimed / 200,000 (2025) | documented | 7/7 local .md |
| `apptronik-apollo` | humanoid_bipedal (commercial_pilot) | `undisclosed_proprietary` (OEM pilot specs undisclosed) | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | `undisclosed_proprietary` (OEM target or shipments undisclosed) | documented | 2/2 local .md |
| `booster-t1` | humanoid_bipedal (commercial_pilot) | `undisclosed_proprietary` (OEM pilot specs undisclosed) | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | `undisclosed_proprietary` (OEM target or shipments undisclosed) | documented | 1/1 local .md |
| `boston-dynamics-atlas-electric` | humanoid_bipedal (internal_pilot) | 25 kg / 36 DoF / 13 hand / 4 h | BOM $75,000 / ASP $120,000 | 30,000 claimed / 100 (2025) | documented | 5/5 local .md |
| `fanuc-industrial-6axis-ref` | industrial_arm (mass_production) | 210 kg / 6 DoF (AC mains, battery n/a) | BOM $25,000 / ASP $55,000 | 120,000 claimed / 110,000 (2025) | documented | 2/2 local .md |
| `figure-02` | humanoid_bipedal (commercial_pilot) | 20 kg / 40 DoF / 16 hand / 5 h | BOM $45,000 / ASP $50,000 | 100,000 claimed / 500 (2025) | documented | 5/5 local .md |
| `fourier-gr1` | humanoid_bipedal (commercial_pilot) | `undisclosed_proprietary` (OEM pilot specs undisclosed) | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | `undisclosed_proprietary` (OEM target or shipments undisclosed) | documented | 2/2 local .md |
| `galbot-g1` | humanoid_wheeled (commercial_pilot) | `undisclosed_proprietary` (OEM pilot specs undisclosed) | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | `undisclosed_proprietary` (OEM target or shipments undisclosed) | documented | 2/2 local .md |
| `leju-kuavo` | humanoid_bipedal (commercial_pilot) | `undisclosed_proprietary` (OEM pilot specs undisclosed) | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | `undisclosed_proprietary` (OEM target or shipments undisclosed) | documented | 3/3 local .md |
| `tesla-optimus-gen3` | humanoid_bipedal (internal_pilot) | 20 kg / 50 DoF / 22 hand / 4 h | BOM $30,000 / ASP $25,000 | 1,040,000 claimed / 1,000 (2025) | documented | 6/6 local .md |
| `ubtech-walker-s` | humanoid_bipedal (commercial_pilot) | 15 kg / 41 DoF / 6 hand / 3 h | `undisclosed_proprietary` (OEM BOM/ASP undisclosed) | 5,000 claimed / 1,000 (2026-H1) | documented | 3/3 local .md |
| `unitree-g1` | humanoid_bipedal (mass_production) | 5 kg / 43 DoF / 7 hand / 2 h | BOM $9,000 / ASP $16,000 | 20,000 claimed / 10,000 (2026-9M) | documented | 3/3 local .md |

## Domain C: Embodied AI & VLA Models (27) (27 rows)

| Entity ID | arch_and_openness | param_count_billions | teleop_and_sim_hours | control_and_semantic_hz | intervention_and_notes | primary_source_citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1x-world-model-neo` | world_model_action / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `agibot-go-1` | hierarchical_vlm_policy / L1_open_weights_restricted | 2.82B | teleop=2976.4h / sim=-h | S2=-Hz / S1=30Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `berkeley-octo-base` | vla_end_to_end / L2_open_weights_permissive | 0.093B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `boston-dynamics-atlas-rl` | sim_to_real_rl / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `cmu-nvidia-asap` | sim_to_real_rl / L2_open_weights_permissive | `not_applicable` (n/a (compact sim-to-real RL policy)) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 1/1 local .md |
| `eth-isaac-gym-walk-in-minutes` | sim_to_real_rl / L3_open_weights_and_recipe | `not_applicable` (n/a (compact sim-to-real RL policy)) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 1/1 local .md |
| `figure-helix` | hierarchical_vlm_policy / L0_closed_api | 7.08B | teleop=500h / sim=-h | S2=8Hz / S1=200Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `figure-helix-02` | hierarchical_vlm_policy / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | teleop=1000h / sim=-h | S2=8Hz / S1=1000Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `google-gemini-robotics` | hierarchical_vlm_policy / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | S2=-Hz / S1=50Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `google-gemini-robotics-1-5` | hierarchical_vlm_policy / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | S2=5Hz / S1=-Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `google-gemini-robotics-on-device` | vla_end_to_end / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 1/1 local .md |
| `google-rt-1` | vla_end_to_end / L2_open_weights_permissive | 0.035B | `unreported` (author omitted teleop/sim h) | S2=-Hz / S1=3Hz | notes documented (author_omitted_intervention_rate) | 1/1 local .md |
| `google-rt-2` | vla_end_to_end / L0_closed_api | 55B | `unreported` (author omitted teleop/sim h) | S2=-Hz / S1=3Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `huggingface-smolvla` | vla_end_to_end / L4_fully_open_science | 0.45B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `nvidia-groot-n1` | hierarchical_vlm_policy / L1_open_weights_restricted | 2.2B | teleop=88h / sim=827h | S2=10Hz / S1=120Hz | notes documented (author_omitted_intervention_rate) | 3/3 local .md |
| `nvidia-groot-n1-5` | hierarchical_vlm_policy / L1_open_weights_restricted | 2.72B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 3/3 local .md |
| `nvidia-groot-n1-6` | hierarchical_vlm_policy / L1_open_weights_restricted | 3.29B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 3/3 local .md |
| `pi-pi-star-0-6` | vla_end_to_end / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `pi-pi0` | vla_end_to_end / L1_open_weights_restricted | 3.5B | teleop=10000h / sim=-h | S2=-Hz / S1=50Hz | notes documented (author_omitted_intervention_rate) | 3/3 local .md |
| `pi-pi0-5` | hierarchical_vlm_policy / L1_open_weights_restricted | 3.62B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 3/3 local .md |
| `pi-pi0-fast` | vla_end_to_end / L1_open_weights_restricted | 3.5B | teleop=10000h / sim=-h | S2=-Hz / S1=50Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `stanford-openvla-7b` | vla_end_to_end / L3_open_weights_and_recipe | 7B | `unreported` (author omitted teleop/sim h) | S2=-Hz / S1=4Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `stanford-openvla-oft` | vla_end_to_end / L3_open_weights_and_recipe | 7B | `unreported` (author omitted teleop/sim h) | S2=-Hz / S1=71.4Hz | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `tesla-optimus-e2e-vla` | vla_end_to_end / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `tri-lbm` | vla_end_to_end / L0_closed_api | `undisclosed_proprietary` (closed API params undisclosed) | teleop=1700h / sim=-h | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `tsinghua-rdt-1b` | vla_end_to_end / L2_open_weights_permissive | 1.2B | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |
| `unitree-unifolm-wma-0` | world_model_action / L2_open_weights_permissive | `unreported` (HF gated HTTP 401 (no bypass)) | `unreported` (author omitted teleop/sim h) | `unreported` (author omitted control Hz) | notes documented (author_omitted_intervention_rate) | 2/2 local .md |

## Domain D: Robotics Deployments (107) (107 rows)

| Entity ID | tracker_and_category | period_and_obs_kind | quant_measurement | notes_context | primary_source_verified |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `rob-cp-hum-global-all-industries-2025` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | inst=16,000 | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2025-agibot` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | share=32% | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2025-leju-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | share=5% | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2025-tesla` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | share=5% | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2025-ubtech-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | share=5% | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2025-unitree-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | share=27% | documented | src-rob-cp-humanoid-2025 |
| `rob-cp-hum-global-all-industries-2026-9m` | counterpoint_humanoid_all / humanoid_fullsize | 2026-9M (tracker_estimate) | inst=38,000 | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-h1` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=22,000 | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-h1-agibot` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=9,700, share=43% | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-h1-galbot` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=1,100, share=5% | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-h1-leju-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=650, share=2.9% | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-h1-ubtech-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=1,000, share=4.4% | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-h1-unitree-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-H1 (tracker_estimate) | inst=7,000, share=31% | documented | src-rob-cp-humanoid-h1-2026 |
| `rob-cp-hum-global-all-industries-2026-q3` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | inst=16,000 | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-q3-agibot` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | share=28.8% | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-q3-booster-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | share=5.3% | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-q3-galbot` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | share=5% | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-q3-ubtech-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | share=19.8% | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-cp-hum-global-all-industries-2026-q3-unitree-robotics` | counterpoint_humanoid_all / humanoid_fullsize | 2026-Q3 (tracker_estimate) | share=26.1% | documented | src-rob-cp-humanoid-q3-2026 |
| `rob-ifr-fcst-global-all-industries-2026` | ifr_industrial_forecast / industrial_all | 2026 (official_forecast) | inst=655,000 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-fcst-global-all-industries-2029` | ifr_industrial_forecast / industrial_all | 2029 (official_forecast) | inst=806,000 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-hum-global-commercial-service-2025` | ifr_humanoid_commercial_gt140cm / humanoid_fullsize | 2025 (actual_final) | inst=7,000 | documented | src-rob-ifr-service-2026 |
| `rob-ifr-ind-br-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=4,300 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-ca-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=4,000, dens=242/10k | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-cn-all-industries-2015` | ifr_industrial_final / industrial_all | 2015 (actual_final) | dens=49/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-cn-all-industries-2016` | ifr_industrial_final / industrial_all | 2016 (actual_final) | dens=68/10k | documented | src-labor-ifr-density-2016 |
| `rob-ifr-ind-cn-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | dens=246/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-cn-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | dens=322/10k | documented | src-labor-ifr-density-2021 |
| `rob-ifr-ind-cn-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | inst=290,144, dens=402/10k | documented | src-rob-ifr-wr2023-global |
| `rob-ifr-ind-cn-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | inst=276,288, stock=1,755,132, dens=470/10k, share=51% | documented | src-rob-ifr-density-2024 |
| `rob-ifr-ind-cn-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=295,000, stock=2,000,000, share=54% | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-cn-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=354,000, dens=193/10k, share=59% | documented | src-rob-ifr-density-2026 |
| `rob-ifr-ind-cn-automotive-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=78,900 | documented | src-rob-ifr-wr2026-china-pdf |
| `rob-ifr-ind-cn-electronics-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=96,400, share=27% | documented | src-rob-ifr-wr2026-china-pdf |
| `rob-ifr-ind-de-all-industries-2016` | ifr_industrial_final / industrial_all | 2016 (actual_final) | dens=309/10k | documented | src-labor-ifr-density-2016 |
| `rob-ifr-ind-de-all-industries-2019` | ifr_industrial_final / industrial_all | 2019 (actual_final) | dens=346/10k | documented | src-labor-ifr-density-2019 |
| `rob-ifr-ind-de-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | dens=371/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-de-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | dens=397/10k | documented | src-labor-ifr-density-2021 |
| `rob-ifr-ind-de-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | dens=415/10k | documented | src-labor-ifr-density-2022 |
| `rob-ifr-ind-de-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | dens=429/10k | documented | src-rob-ifr-density-2024 |
| `rob-ifr-ind-de-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=26,982 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-de-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=25,000, dens=469/10k, share=41% | documented | src-rob-ifr-wr2026-eu27-pdf |
| `rob-ifr-ind-es-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=4,300 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-eu-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | dens=208/10k | documented | src-labor-ifr-density-2022 |
| `rob-ifr-ind-eu-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | dens=219/10k | documented | src-rob-ifr-density-2024 |
| `rob-ifr-ind-eu-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | dens=240/10k | documented | src-rob-ifr-density-2026 |
| `rob-ifr-ind-fr-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=4,500 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-global-all-industries-2015` | ifr_industrial_final / industrial_all | 2015 (actual_final) | inst=254,000 | documented | src-rob-ifr-wr2016-global |
| `rob-ifr-ind-global-all-industries-2017` | ifr_industrial_final / industrial_all | 2017 (actual_final) | inst=381,000 | documented | src-rob-ifr-wr2018-global |
| `rob-ifr-ind-global-all-industries-2019` | ifr_industrial_final / industrial_all | 2019 (actual_final) | inst=373,000, stock=2,700,000 | documented | src-rob-ifr-wr2020-global |
| `rob-ifr-ind-global-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | inst=384,000, stock=3,000,000 | documented | src-rob-ifr-wr2021-global |
| `rob-ifr-ind-global-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | inst=517,385, stock=3,500,000 | documented | src-rob-ifr-wr2022-exec-pdf |
| `rob-ifr-ind-global-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | inst=552,946 | documented | src-rob-ifr-wr2024-global |
| `rob-ifr-ind-global-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | inst=541,302, stock=4,281,585, dens=162/10k | documented | src-rob-ifr-wr2024-global |
| `rob-ifr-ind-global-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=542,076, stock=4,664,000 | documented | src-rob-ifr-wr2025-exec-pdf |
| `rob-ifr-ind-global-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=603,307, stock=5,079,078, dens=152/10k | documented | src-rob-reliamag-wr2026-summary |
| `rob-ifr-ind-in-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=9,100 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-in-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=10,500 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-it-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=8,783 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-it-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=7,800 | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-jp-all-industries-2016` | ifr_industrial_final / industrial_all | 2016 (actual_final) | dens=303/10k | documented | src-labor-ifr-density-2016 |
| `rob-ifr-ind-jp-all-industries-2019` | ifr_industrial_final / industrial_all | 2019 (actual_final) | dens=364/10k | documented | src-labor-ifr-density-2019 |
| `rob-ifr-ind-jp-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | dens=390/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-jp-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | dens=399/10k | documented | src-labor-ifr-density-2021 |
| `rob-ifr-ind-jp-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | inst=50,435 | documented | src-rob-ifr-wr2024-global |
| `rob-ifr-ind-jp-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | inst=46,106, dens=419/10k | documented | src-rob-ifr-wr2024-global |
| `rob-ifr-ind-jp-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=44,500, stock=450,530 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-jp-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=36,219, dens=452/10k | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-kr-all-industries-2016` | ifr_industrial_final / industrial_all | 2016 (actual_final) | dens=631/10k | documented | src-labor-ifr-density-2016 |
| `rob-ifr-ind-kr-all-industries-2019` | ifr_industrial_final / industrial_all | 2019 (actual_final) | dens=868/10k | documented | src-labor-ifr-density-2019 |
| `rob-ifr-ind-kr-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | dens=932/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-kr-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | dens=1000/10k | documented | src-labor-ifr-density-2021 |
| `rob-ifr-ind-kr-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | dens=1012/10k | documented | src-labor-ifr-density-2022 |
| `rob-ifr-ind-kr-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | dens=1012/10k | documented | src-rob-ifr-density-2024 |
| `rob-ifr-ind-kr-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=30,600 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-kr-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=30,000, dens=1066/10k | documented | src-rob-ifr-density-2026 |
| `rob-ifr-ind-mx-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=5,200, dens=64/10k | documented | src-rob-ifr-wr2026-global |
| `rob-ifr-ind-sg-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | dens=770/10k | documented | src-rob-ifr-density-2024 |
| `rob-ifr-ind-sg-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | dens=873/10k | documented | src-rob-ifr-density-2026 |
| `rob-ifr-ind-us-all-industries-2015` | ifr_industrial_final / industrial_all | 2015 (actual_final) | dens=176/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-us-all-industries-2016` | ifr_industrial_final / industrial_all | 2016 (actual_final) | dens=189/10k | documented | src-labor-ifr-density-2016 |
| `rob-ifr-ind-us-all-industries-2019` | ifr_industrial_final / industrial_all | 2019 (actual_final) | dens=228/10k | documented | src-labor-ifr-density-2019 |
| `rob-ifr-ind-us-all-industries-2020` | ifr_industrial_final / industrial_all | 2020 (actual_final) | dens=255/10k | documented | src-labor-ifr-density-2020 |
| `rob-ifr-ind-us-all-industries-2021` | ifr_industrial_final / industrial_all | 2021 (actual_final) | dens=274/10k | documented | src-labor-ifr-density-2021 |
| `rob-ifr-ind-us-all-industries-2022` | ifr_industrial_final / industrial_all | 2022 (actual_final) | dens=285/10k | documented | src-labor-ifr-density-2022 |
| `rob-ifr-ind-us-all-industries-2023` | ifr_industrial_final / industrial_all | 2023 (actual_final) | inst=37,587, dens=295/10k | documented | src-rob-ifr-wr2024-global |
| `rob-ifr-ind-us-all-industries-2024` | ifr_industrial_final / industrial_all | 2024 (actual_final) | inst=34,200 | documented | src-rob-ifr-wr2025-global |
| `rob-ifr-ind-us-all-industries-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=38,400, dens=323/10k | documented | src-rob-ifr-wr2026-usa-pdf |
| `rob-ifr-ind-us-automotive-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=13,000 | documented | src-rob-ifr-wr2026-usa-pdf |
| `rob-ifr-ind-us-food-beverage-2025` | ifr_industrial_final / industrial_all | 2025 (actual_final) | inst=2,900 | documented | src-rob-ifr-wr2026-usa-pdf |
| `rob-ifr-pre-cn-all-industries-2024` | ifr_industrial_preliminary / industrial_all | 2024 (actual_preliminary) | dens=166/10k | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-pre-de-all-industries-2024` | ifr_industrial_preliminary / industrial_all | 2024 (actual_preliminary) | dens=449/10k | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-pre-jp-all-industries-2024` | ifr_industrial_preliminary / industrial_all | 2024 (actual_preliminary) | dens=446/10k | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-pre-kr-all-industries-2024` | ifr_industrial_preliminary / industrial_all | 2024 (actual_preliminary) | dens=1220/10k | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-pre-us-all-industries-2024` | ifr_industrial_preliminary / industrial_all | 2024 (actual_preliminary) | dens=307/10k | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-pre-us-all-industries-2025` | ifr_industrial_preliminary / industrial_all | 2025 (actual_preliminary) | inst=38,000 | documented | src-rob-ifr-us-prelim-2026 |
| `rob-ifr-svc-global-all-industries-2025` | ifr_service_professional / service_professional | 2025 (actual_final) | inst=250,000 | documented | src-rob-ifr-service-2026 |
| `rob-ifr-svc-global-warehousing-logistics-2025` | ifr_service_professional / service_professional | 2025 (actual_final) | inst=117,500, share=47% | documented | src-rob-ifr-service-2026 |
| `rob-oem-amr-global-warehousing-logistics-2020-amazon` | oem_self_disclosed_amr / warehouse_amr | 2020 (oem_disclosed) | headcount_only_10k (1,298,000) | documented | src-rob-amzn-10k-fy2020 |
| `rob-oem-amr-global-warehousing-logistics-2021-amazon` | oem_self_disclosed_amr / warehouse_amr | 2021 (oem_disclosed) | headcount_only_10k (1,608,000) | documented | src-rob-amzn-10k-fy2021 |
| `rob-oem-amr-global-warehousing-logistics-2022-amazon` | oem_self_disclosed_amr / warehouse_amr | 2022 (oem_disclosed) | stock=520,000, dens=3374.4/10k | documented | src-rob-amzn-520k-2022 |
| `rob-oem-amr-global-warehousing-logistics-2023-amazon` | oem_self_disclosed_amr / warehouse_amr | 2023 (oem_disclosed) | stock=750,000, dens=4918/10k | documented | src-rob-amzn-750k-2023 |
| `rob-oem-amr-global-warehousing-logistics-2024-amazon` | oem_self_disclosed_amr / warehouse_amr | 2024 (oem_disclosed) | headcount_only_10k (1,556,000) | documented | src-rob-amzn-10k-fy2024 |
| `rob-oem-amr-global-warehousing-logistics-2025-amazon` | oem_self_disclosed_amr / warehouse_amr | 2025 (oem_disclosed) | stock=1,000,000, dens=6345.2/10k | documented | src-rob-amzn-1m-2025 |
| `rob-omd-hum-global-all-industries-2025` | omdia_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | inst=13,317 | documented | src-rob-agibot-omdia-2025 |
| `rob-omd-hum-global-all-industries-2025-agibot` | omdia_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | inst=5,168, share=39% | documented | src-rob-agibot-omdia-2025 |
| `rob-omd-hum-global-all-industries-2025-unitree-robotics` | omdia_humanoid_all / humanoid_fullsize | 2025 (tracker_estimate) | inst=4,200, share=32% | documented | src-rob-scmp-omdia-2025 |

## Domain E: Layer-6 Robotics SPOFs (3) (3 rows)

| Entity ID | capacity_ceiling | lead_time_bounds | halt_months_bounds | hazard_classification | blocker_linkage | primary_source_citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `dexterous-tactile-hands` | No industrial supplier today manufactures millions of multi- | 2-4-7 yr | 6-12-18 mo | low (2) | blk/geopolitical-chokepoint-shock (2026-12-27) | 6/6 local .md |
| `ndfeb-rare-earth-magnets` | USGS MCS 2026 (2025e): global rare-earth mine 390,000 t REO  | 5-7-12 yr | 12-24-36 mo | medium (2) | blk/geopolitical-chokepoint-shock (2026-12-27) | 5/5 local .md |
| `precision-robot-actuators` | IFR World Robotics 2026 baseline: 603,307 global industrial  | 2-4-7 yr | 6-12-24 mo | high (2) | blk/geopolitical-chokepoint-shock (2026-12-27) | 5/5 local .md |

## Domain F: Occupation Exposure & TCO (64) (64 rows)

| Entity ID | onet_and_oews_core | eloundou_gpt4_beta | felten_aioe_score | tco_and_loaded_wage | scurve_2030_2040_bounds | primary_source_citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `us-13-2011` | 1449.5k / $83,680 | 0.56 | 1.482 | wage $122,047 / TCO $63,373 | 2030:0.19% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-13-2052` | 266.8k / $105,070 | 0.5 | 1.4007 | wage $153,245 / TCO $63,373 | 2030:0.2% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-15-1252` | 1687.89k / $135,980 | 0.8684 | 1.2421 | wage $198,327 / TCO $63,373 | 2030:0.2% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-15-2051` | 262.44k / $120,230 | 0.75 | `not_applicable` (n/a (SOC 15-2051 absent from Felten 2010)) | wage $175,355 / TCO $63,373 | 2030:0.2% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-23-1011` | 754.5k / $159,670 | 0.425 | 1.3288 | wage $232,879 / TCO $63,373 | 2030:0.2% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-23-2011` | 392.88k / $62,890 | 0.525 | 1.2921 | wage $91,725 / TCO $63,373 | 2030:0.16% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-27-1024` | 197.83k / $62,960 | 0.5 | 0.7157 | wage $91,827 / TCO $63,373 | 2030:0.16% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-27-3042` | 45.5k / $90,390 | 0.7 | 1.184 | wage $131,834 / TCO $63,373 | 2030:0.2% 2035:0.71% 2040:1.58% | 1+6 local .md |
| `us-29-1141` | 3379.72k / $97,550 | 0.3333 | 0.2294 | wage $147,535 / TCO $42,248 | 2030:0.81% 2035:2.83% 2040:6.42% | 1+6 local .md |
| `us-31-1120` | 4305.81k / $35,800 | 0.1496 | -0.6094 | wage $49,136 / TCO $42,248 | 2030:0.62% 2035:3.45% 2040:7.98% | 1+6 local .md |
| `us-31-1131` | 1448.91k / $42,260 | 0.1017 | -0.904 | wage $58,002 / TCO $42,248 | 2030:0.76% 2035:3.52% 2040:8.04% | 1+6 local .md |
| `us-31-1132` | 52.44k / $38,290 | 0 | -1.6792 | wage $52,553 / TCO $42,248 | 2030:0.68% 2035:3.8% 2040:9.3% | 1+6 local .md |
| `us-31-9092` | 817.87k / $45,690 | 0.359 | 0.1498 | wage $62,710 / TCO $42,248 | 2030:0.74% 2035:3.17% 2040:7.21% | 1+6 local .md |
| `us-35-2011` | 641.07k / $30,890 | 0 | -0.7132 | wage $38,288 / TCO $42,248 | 2030:2.02% 2035:16.49% 2040:31.9% | 1+6 local .md |
| `us-35-2014` | 1409.89k / $37,390 | 0.0946 | -0.7418 | wage $46,345 / TCO $42,248 | 2030:2.89% 2035:18.61% 2040:34.51% | 1+6 local .md |
| `us-35-2021` | 893.6k / $35,320 | 0.037 | -1.2264 | wage $43,779 / TCO $42,248 | 2030:3.06% 2035:19.96% 2040:33.16% | 1+6 local .md |
| `us-35-3023` | 3854.05k / $31,200 | 0.0625 | -0.5078 | wage $38,672 / TCO $42,248 | 2030:1.42% 2035:11.48% 2040:22.18% | 1+6 local .md |
| `us-35-3031` | 2270.91k / $35,230 | 0.1837 | -0.9481 | wage $43,668 / TCO $42,248 | 2030:2.29% 2035:15.95% 2040:29.92% | 1+6 local .md |
| `us-35-9021` | 477.45k / $34,810 | 0 | -1.7386 | wage $43,147 / TCO $42,248 | 2030:2.09% 2035:14.73% 2040:27.64% | 1+6 local .md |
| `us-37-1011` | 178.76k / $49,100 | 0.2653 | -0.5854 | wage $63,933 / TCO $52,810 | 2030:2.64% 2035:15.47% 2040:30.02% | 1+6 local .md |
| `us-37-2011` | 2209.76k / $36,840 | 0 | -1.4362 | wage $47,969 / TCO $52,810 | 2030:1.72% 2035:14.37% 2040:29.38% | 1+6 local .md |
| `us-37-2012` | 860.67k / $35,510 | 0 | -1.4807 | wage $46,238 / TCO $52,810 | 2030:2.27% 2035:18.79% 2040:34.45% | 1+6 local .md |
| `us-37-2021` | 102.62k / $45,250 | 0.25 | -0.7255 | wage $58,920 / TCO $52,810 | 2030:2.21% 2035:14.39% 2040:28.33% | 1+6 local .md |
| `us-37-3011` | 952.64k / $39,150 | 0.0244 | -1.8243 | wage $50,977 / TCO $63,373 | 2030:0.42% 2035:3.79% 2040:9.17% | 1+6 local .md |
| `us-41-1011` | 1121.8k / $48,520 | 0.4865 | 0.0192 | wage $61,465 / TCO $48,748 | 2030:3.01% 2035:16.75% 2040:27.45% | 1+6 local .md |
| `us-41-2011` | 3089.41k / $32,880 | 0.2093 | -0.2481 | wage $41,652 / TCO $48,748 | 2030:1.59% 2035:14.44% 2040:25.49% | 1+6 local .md |
| `us-41-2021` | 400.81k / $41,300 | 0.5323 | 0.0784 | wage $52,319 / TCO $48,748 | 2030:2.33% 2035:15.77% 2040:26.27% | 1+6 local .md |
| `us-41-2022` | 270.07k / $38,630 | 0.3429 | -0.1185 | wage $48,936 / TCO $48,748 | 2030:1.66% 2035:12.97% 2040:24.66% | 1+6 local .md |
| `us-41-2031` | 3897.86k / $35,410 | 0.3421 | 0.0873 | wage $44,857 / TCO $48,748 | 2030:1.92% 2035:15.96% 2040:27.49% | 1+6 local .md |
| `us-43-3031` | 1373.68k / $50,670 | 0.8023 | 1.0397 | wage $73,826 / TCO $63,373 | 2030:0.13% 2035:0.7% 2040:1.58% | 1+6 local .md |
| `us-43-4051` | 2595.75k / $44,770 | 0.5682 | 0.9563 | wage $65,230 / TCO $63,373 | 2030:0.1% 2035:0.68% 2040:1.58% | 1+6 local .md |
| `us-43-5071` | 816.87k / $45,260 | 0.5 | -0.7463 | wage $65,876 / TCO $31,686 | 2030:8.79% 2035:28.49% 2040:39.88% | 1+6 local .md |
| `us-43-6014` | 1706.79k / $47,540 | 0.6442 | 1.0991 | wage $69,266 / TCO $63,373 | 2030:0.12% 2035:0.69% 2040:1.58% | 1+6 local .md |
| `us-43-9021` | 127.08k / $41,340 | 0.8929 | 0.3108 | wage $60,232 / TCO $63,373 | 2030:0.09% 2035:0.67% 2040:1.57% | 1+6 local .md |
| `us-45-1011` | 27.96k / $59,320 | 0.2807 | -0.4792 | wage $77,241 / TCO $63,373 | 2030:1.64% 2035:8.9% 2040:19.37% | 1+6 local .md |
| `us-45-2041` | 25.18k / $35,730 | 0.1 | -1.371 | wage $46,524 / TCO $63,373 | 2030:1.17% 2035:11.12% 2040:27.79% | 1+6 local .md |
| `us-45-2091` | 28.5k / $41,730 | 0 | -1.1452 | wage $54,337 / TCO $63,373 | 2030:0.89% 2035:7.4% 2040:17.39% | 1+6 local .md |
| `us-45-2092` | 265.5k / $35,660 | 0.1429 | -1.6013 | wage $46,433 / TCO $63,373 | 2030:0.39% 2035:4.3% 2040:11.82% | 1+6 local .md |
| `us-45-2093` | 32.81k / $36,670 | 0.0625 | -1.1084 | wage $47,748 / TCO $63,373 | 2030:0.28% 2035:3.06% 2040:8.39% | 1+6 local .md |
| `us-47-2021` | 52.55k / $62,120 | 0.0385 | -1.7543 | wage $89,558 / TCO $63,373 | 2030:0.25% 2035:1.64% 2040:4.76% | 1+6 local .md |
| `us-47-2031` | 670.09k / $60,580 | 0.1444 | -1.3236 | wage $87,338 / TCO $63,373 | 2030:0.76% 2035:3.66% 2040:9% | 1+6 local .md |
| `us-47-2061` | 1096.78k / $47,120 | 0.05 | -1.623 | wage $67,933 / TCO $63,373 | 2030:0.44% 2035:2.89% 2040:7.36% | 1+6 local .md |
| `us-47-2111` | 757.22k / $63,190 | 0.1463 | -0.7797 | wage $91,101 / TCO $63,373 | 2030:1.07% 2035:4.95% 2040:12.12% | 1+6 local .md |
| `us-47-2141` | 225.19k / $49,400 | 0.0571 | -1.588 | wage $71,220 / TCO $63,373 | 2030:0.67% 2035:4.06% 2040:10.12% | 1+6 local .md |
| `us-47-2152` | 465.84k / $63,800 | 0.1019 | -1.1212 | wage $91,980 / TCO $63,373 | 2030:0.84% 2035:3.83% 2040:9.4% | 1+6 local .md |
| `us-47-2181` | 135.49k / $55,440 | 0.04 | -1.7529 | wage $79,928 / TCO $63,373 | 2030:0.26% 2035:1.95% 2040:5.69% | 1+6 local .md |
| `us-49-9021` | 409.67k / $61,010 | 0.1053 | -0.8491 | wage $87,958 / TCO $63,373 | 2030:0.91% 2035:4.29% 2040:10.41% | 1+6 local .md |
| `us-51-2028` | 246.97k / $45,850 | 0.0708 | -0.5613 | wage $70,105 / TCO $31,686 | 2030:10.91% 2035:36.63% 2040:53.42% | 1+6 local .md |
| `us-51-2041` | 52.36k / $51,330 | 0.0227 | -1.0763 | wage $78,484 / TCO $31,686 | 2030:4.01% 2035:15.45% 2040:25% | 1+6 local .md |
| `us-51-2090` | 1405.03k / $44,650 | 0.2353 | -0.8305 | wage $68,270 / TCO $31,686 | 2030:10.69% 2035:36.24% 2040:53.04% | 1+6 local .md |
| `us-51-3023` | 69.95k / $40,130 | 0 | -1.8347 | wage $49,741 / TCO $42,248 | 2030:3.63% 2035:21.53% 2040:39.71% | 1+6 local .md |
| `us-51-4031` | 171.2k / $46,330 | 0.01 | -1.0366 | wage $70,839 / TCO $31,686 | 2030:10.55% 2035:35.8% 2040:52.68% | 1+6 local .md |
| `us-51-4041` | 287.05k / $58,750 | 0.2347 | -0.8676 | wage $89,829 / TCO $31,686 | 2030:11.61% 2035:38.27% 2040:55.96% | 1+6 local .md |
| `us-51-4121` | 416.21k / $53,750 | 0.0882 | -1.1976 | wage $82,184 / TCO $31,686 | 2030:7.88% 2035:26.32% 2040:38.74% | 1+6 local .md |
| `us-51-6011` | 198.04k / $34,890 | 0.05 | -1.0544 | wage $45,430 / TCO $52,810 | 2030:1.77% 2035:15.69% 2040:32.68% | 1+6 local .md |
| `us-51-9061` | 597.37k / $48,570 | 0.4167 | -0.0293 | wage $74,264 / TCO $31,686 | 2030:8.69% 2035:29.16% 2040:42.8% | 1+6 local .md |
| `us-51-9161` | 169.45k / $50,690 | 0.25 | -0.6737 | wage $77,505 / TCO $31,686 | 2030:10.49% 2035:34.94% 2040:51.16% | 1+6 local .md |
| `us-53-3032` | 2062.04k / $58,640 | 0.2788 | -1.1491 | wage $85,351 / TCO $31,686 | 2030:4.06% 2035:14.55% 2040:22.29% | 1+6 local .md |
| `us-53-3033` | 983.3k / $44,860 | 0.3654 | -1.1205 | wage $65,294 / TCO $31,686 | 2030:9.92% 2035:32.27% 2040:45.21% | 1+6 local .md |
| `us-53-7051` | 774.42k / $46,420 | 0.0313 | -1.3987 | wage $67,564 / TCO $31,686 | 2030:5.61% 2035:20.61% 2040:31.52% | 1+6 local .md |
| `us-53-7061` | 380.43k / $35,830 | 0.0833 | -1.6299 | wage $46,654 / TCO $52,810 | 2030:1.59% 2035:13.85% 2040:28.8% | 1+6 local .md |
| `us-53-7062` | 2950.28k / $40,240 | 0.04 | -1.7092 | wage $58,569 / TCO $31,686 | 2030:4.68% 2035:18.08% 2040:27.78% | 1+6 local .md |
| `us-53-7064` | 559.82k / $36,280 | 0.1 | -1.5136 | wage $52,806 / TCO $31,686 | 2030:9.8% 2035:34.58% 2040:48.34% | 1+6 local .md |
| `us-53-7065` | 2833.81k / $37,330 | 0.1818 | -0.7893 | wage $54,334 / TCO $31,686 | 2030:11.56% 2035:39.84% 2040:55.34% | 1+6 local .md |

## Domain G: Physical Robotics Causal Studies (24) (24 rows)

| Entity ID | regime_and_design | identification_and_period | sample_size_n | effect_or_qual_outcome | evidence_tier | primary_source_citations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `study-cheng-jia-li-li-2019-china-cees-jep` | cn_wage_demographic_transition / quasi_experimental_di_d | 2005-2016 (Employer-employee survey cross-section/p) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-giuntella-lu-wang-2024-china-cfps-ej` | cn_wage_demographic_transition / quasi_experimental_iv_shift_share | 2010-2016 (Shift-share IV linking Chinese prefectur) | `unreported` (panel/abstract without scalar n) | -7% | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-graetz-michaels-2018-17-countries-restat` | cross_country_multi_regime / quasi_experimental_iv_shift_share | 1993-2007 (Country-industry panel IV using replacea) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (null_or_offset_reallocation)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-klenert-2023-eu28-robots-eid` | cross_country_multi_regime / quasi_experimental_di_d | 1995-2015 (Fixed-effects & lagged industry-country ) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-amazon-fy2020-2025-amr-headcount-audit` | enterprise_warehouse_fulfillment / observational_enterprise_audit | 2020-2025 (Observational audited corporate filing l) | `not_applicable` (n/a (observational enterprise audit)) | `not_applicable` (n/a (null_or_offset_reallocation)) | E1_DISCLOSED_EXACT | 10/10 local .md |
| `study-amazon-shreveport-2024-nextgen-fc` | enterprise_warehouse_fulfillment / observational_enterprise_audit | 2024-2026 (Observational first-party corporate flag) | `not_applicable` (n/a (observational enterprise audit)) | `not_applicable` (n/a (positive_complementary_or_scale)) | E2_DISCLOSED_QUALITATIVE | 1/1 local .md |
| `study-berkeley-warehouse-work-2019-2022` | enterprise_warehouse_fulfillment / observational_enterprise_audit | 2018-2022 (Independent qualitative industry fieldwo) | `not_applicable` (n/a (observational enterprise audit)) | `not_applicable` (n/a (null_or_offset_reallocation)) | E4_EMPIRICAL_FORENSIC | 2/2 local .md |
| `study-acemoglu-koster-ozgen-2023-netherlands-workers-nber` | eu_union_retraining_and_firm / quasi_experimental_di_d | 2009-2020 (Stacked difference-in-differences linkin) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (mixed_firm_gain_market_loss)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-acemoglu-lelarge-restrepo-2020-france-firms-aea` | eu_union_retraining_and_firm / quasi_experimental_di_d | 2010-2015 (French administrative firm-level robot-i) | 55,390 | `not_applicable` (n/a (mixed_firm_gain_market_loss)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-aghion-antonin-bunel-2020-france-automation-hal` | eu_union_retraining_and_firm / quasi_experimental_iv_shift_share | 1994-2015 (Event study & shift-share IV on French m) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-bessen-2020-netherlands-firms-aea` | eu_union_retraining_and_firm / quasi_experimental_event_study | 2000-2016 (Firm-level event study around lumpy auto) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (mixed_firm_gain_market_loss)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-bonfiglioli-2024-france-robot-imports-ej` | eu_union_retraining_and_firm / quasi_experimental_iv_shift_share | 1994-2013 (Firm-level IV combining pre-period impor) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (negative_displacement)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-dauth-2021-germany-robots-jeea` | eu_union_retraining_and_firm / quasi_experimental_iv_shift_share | 1994-2014 (Shift-share IV across German regions and) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (null_or_offset_reallocation)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-deng-plumpe-stegmaier-2023-german-plants-jnst` | eu_union_retraining_and_firm / quasi_experimental_event_study | 2014-2018 (Direct plant-survey robot-adoption panel) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-koch-manuylov-smolka-2021-spain-firms-ej` | eu_union_retraining_and_firm / quasi_experimental_di_d | 1990-2016 (Difference-in-differences with propensit) | `unreported` (panel/abstract without scalar n) | 10% | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-adachi-kawaguchi-saito-2024-japan-jole` | jp_kr_aging_shortage_pull / quasi_experimental_iv_shift_share | 1978-2017 (Industry & commuting-zone IV exploiting ) | `unreported` (panel/abstract without scalar n) | 2.2% | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-dekle-2020-japan-ge-jjie` | jp_kr_aging_shortage_pull / quasi_experimental_di_d | 1979-2011 (Structural general-equilibrium & Japanes) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-kim-2024-korea-vacancies-empec` | jp_kr_aging_shortage_pull / quasi_experimental_iv_shift_share | 2010-2019 (Shift-share IV relating Korean robot ado) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (negative_displacement)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-park-shin-adb-2025-korea-ai-robots` | jp_kr_aging_shortage_pull / quasi_experimental_iv_shift_share | 2010-2023 (Korean firm-level panel regressions comp) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (positive_complementary_or_scale)) | E1_DISCLOSED_EXACT | 2/2 local .md |
| `study-park-shin-kikkawa-2021-korea-aging-jjie` | jp_kr_aging_shortage_pull / quasi_experimental_iv_shift_share | 2000-2018 (Shift-share demographic aging IV predict) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (null_or_offset_reallocation)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-acemoglu-restrepo-2020-us-robots-jpe` | us_wage_arbitrage / quasi_experimental_iv_shift_share | 1990-2007 (Bartik shift-share IV instrumenting US C) | `unreported` (panel/abstract without scalar n) | -0.2% | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-acemoglu-restrepo-2022-demographics-automation-restud` | us_wage_arbitrage / quasi_experimental_iv_shift_share | 1993-2014 (Demographic aging shift-share IV (ratio ) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (null_or_offset_reallocation)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-acemoglu-restrepo-2022-us-wage-inequality-ecta` | us_wage_arbitrage / quasi_experimental_iv_shift_share | 1980-2016 (Task-framework decomposition & IV using ) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (negative_displacement)) | E1_DISCLOSED_EXACT | 1/1 local .md |
| `study-faber-2020-mexico-reshoring-jie` | us_wage_arbitrage / quasi_experimental_iv_shift_share | 1990-2015 (Shift-share IV linking Mexican commuting) | `unreported` (panel/abstract without scalar n) | `not_applicable` (n/a (negative_displacement)) | E1_DISCLOSED_EXACT | 1/1 local .md |

## Domain H: Ring 2B Claim Audits (10) (10 rows)

| Entity ID | verification_status | audit_dimension_and_unit | quantitative_hype_delta | independent_source_citation | evidence_tier | counter_evidence_summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `claim-1x-neo-home-autonomy-and-expert-mode-2026` | partially_verified | economic_or_deployment_claim (units_per_year) | 9800 | src-rob-ifr-service-2026 | E2_DISCLOSED_QUALITATIVE | documented |
| `claim-agibot-2025-2026-volume-leadership-audit` | verified | economic_or_deployment_claim (units_per_year) | 0 | src-rob-scmp-omdia-2025 | E4_EMPIRICAL_FORENSIC | documented |
| `claim-agility-robofab-10k-vs-gxo-commercial-2026` | partially_verified | economic_or_deployment_claim (units_per_year) | 9800 | src-rob-ifr-service-2026 | E4_EMPIRICAL_FORENSIC | documented |
| `claim-boston-dynamics-atlas-30k-hyundai-scale-2026` | pending | timeline_forecast_accuracy (units_per_year) | `not_applicable` (n/a (pending future target)) | src-rob-ifr-service-2026 | E2_DISCLOSED_QUALITATIVE | documented |
| `claim-figure-botq-100k-and-bmw-pilot-2025` | partially_verified | economic_or_deployment_claim (units_per_year) | 99500 | src-rob-cp-humanoid-2025 | E4_EMPIRICAL_FORENSIC | documented |
| `claim-tesla-optimus-2025-5k-target-vs-shipments` | falsified | timeline_forecast_accuracy (units_per_year) | 4000 | src-rob-cp-humanoid-2025 | E4_EMPIRICAL_FORENSIC | documented |
| `claim-tesla-optimus-20k-week` | pending | `not_applicable` (n/a (superseded by P5.03 row)) | `not_applicable` (n/a (superseded by P5.03 row)) | `not_applicable` (n/a (superseded by P5.03 row)) | `not_applicable` (n/a (superseded by P5.03 row)) | `not_applicable` (n/a (superseded by P5.03 row)) |
| `claim-tesla-optimus-20k-week-physical-feasibility-2026` | inflated_or_cherrypicked | economic_or_deployment_claim (units_per_year) | 1039000 | src-rob-ifr-wr2026-pres-pdf | E4_EMPIRICAL_FORENSIC | documented |
| `claim-ubtech-walker-s-2026-guidance-ramp` | partially_verified | economic_or_deployment_claim (units_per_year) | 4000 | src-rob-cp-humanoid-h1-2026 | E4_EMPIRICAL_FORENSIC | documented |
| `claim-unitree-g1-bom-compression-and-shipments-2026` | verified | economic_or_deployment_claim (units_per_year) | 0 | src-rob-cp-humanoid-h1-2026 | E4_EMPIRICAL_FORENSIC | documented |

## Domain I: Ring 2B Forecasts (32) (32 rows)

| Entity ID | git_sha_or_doi_anchor | probability_and_band | brier_resolution_state | resolution_criteria | rationale_and_counter | primary_source_citation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `fcst-pre-ai-competent-cook-2030` | d3099ae36e8472282b | 0.14 [0.06, 0.25] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-11179-ai-cook |
| `fcst-pre-china-youth-or-headline-2035` | d3099ae36e8472282b | 0.48 [0.31, 0.65] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p508-wb-pop-1564-proj-2025-2040 |
| `fcst-pre-eu-de-unemp-2035` | d3099ae36e8472282b | 0.36 [0.22, 0.52] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p508-wb-pop-1564-proj-2025-2040 |
| `fcst-pre-g7-fiscal-base-shift-2035` | d3099ae36e8472282b | 0.54 [0.36, 0.72] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p508-oecd-rev-comp-s13-2022 |
| `fcst-pre-global-humanoid-100k-2028` | d3099ae36e8472282b | 0.62 [0.45, 0.78] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-rob-cp-humanoid-q3-2026 |
| `fcst-pre-global-humanoid-1m-2033` | d3099ae36e8472282b | 0.28 [0.16, 0.44] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-rob-ifr-wr2026-global |
| `fcst-pre-japan-u3-4pct-2035` | d3099ae36e8472282b | 0.16 [0.07, 0.3] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p508-wb-pop-1564-proj-2025-2040 |
| `fcst-pre-multishift-humanoid-uptime-2029` | d3099ae36e8472282b | 0.18 [0.08, 0.32] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-figure-botq-2025 |
| `fcst-pre-non-china-ndfeb-30pct-2031` | d3099ae36e8472282b | 0.19 [0.09, 0.32] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-iea-critical-minerals-2026 |
| `fcst-pre-tesla-humanoid-mass-2027` | d3099ae36e8472282b | 0.58 [0.42, 0.72] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-tesla-10k-fy2025 |
| `fcst-pre-tesla-optimus-100k-2030` | d3099ae36e8472282b | 0.24 [0.12, 0.38] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-tesla-10k-fy2025 |
| `fcst-pre-tesla-optimus-20k-week-2028` | d3099ae36e8472282b | 0.04 [0.01, 0.1] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-tesla-def14a-2026 |
| `fcst-pre-us-auto-replacement-25pct-2035` | d3099ae36e8472282b | 0.64 [0.48, 0.78] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p507-bls-ecec-2026-q3 |
| `fcst-pre-us-moravec-high-10pct-2035` | d3099ae36e8472282b | 0.12 [0.05, 0.24] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-onet-31-1-db |
| `fcst-pre-us-semistructured-15pct-2035` | d3099ae36e8472282b | 0.34 [0.2, 0.5] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-onet-31-1-db |
| `fcst-pre-us-u3-6pct-or-u6-11pct-2035` | d3099ae36e8472282b | 0.44 [0.28, 0.62] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p508-wb-pop-1564-proj-2025-2040 |
| `fcst-pre-us-unemp-10pct-2030` | d3099ae36e8472282b | 0.21 [0.1, 0.35] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-18664-us-unemp-10 |
| `fcst-pre-us-warehouse-replacement-20pct-2035` | d3099ae36e8472282b | 0.56 [0.39, 0.71] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-oews-may-2025-nat |
| `fcst-pre-video-learning-robot-20k-2030` | d3099ae36e8472282b | 0.22 [0.1, 0.36] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-rob-scmp-omdia-2025 |
| `fcst-econ-goldman-sachs-1p4m-humanoid-2035` | d3099ae36e8472282b | 0.55 [0.35, 0.75] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-goldman-sachs-humanoid-2035 |
| `fcst-econ-ifr-806k-industrial-2029` | d3099ae36e8472282b | 0.6 [0.45, 0.75] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-rob-ifr-wr2026-global |
| `fcst-econ-morgan-stanley-1b-humanoid-2050` | d3099ae36e8472282b | 0.5 [0.3, 0.7] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-morgan-stanley-humanoid-2050 |
| `fcst-lab-bd-atlas-30k-2028` | d3099ae36e8472282b | 0.65 [0.45, 0.8] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-bd-atlas-evolution |
| `fcst-lab-figure-botq-100k-2028` | d3099ae36e8472282b | 0.7 [0.5, 0.85] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p503-figure-botq-2025 |
| `fcst-retro-agibot-5k-2025` | d3099ae36e8472282b | 0.8 [0.7, 0.9] | Brier 0.04 / LL 0.223144 | documented | documented | src-rob-agibot-omdia-2025 |
| `fcst-retro-tesla-optimus-5k-2025` | d3099ae36e8472282b | 0.8 [0.7, 0.9] | Brier 0.64 / LL 1.609438 | documented | documented | src-p503-tesla-10k-fy2025 |
| `fcst-retro-unitree-4k-2025` | d3099ae36e8472282b | 0.8 [0.7, 0.9] | Brier 0.04 / LL 0.223144 | documented | documented | src-rob-scmp-omdia-2025 |
| `fcst-mc-11179-ai-cook-2030` | d3099ae36e8472282b | 0.49 [0.25, 0.7] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-11179-ai-cook |
| `fcst-mc-18664-us-unemp-10-2031` | d3099ae36e8472282b | 0.5 [0.24, 0.6] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-18664-us-unemp-10 |
| `fcst-mc-19879-tesla-humanoid-2027` | d3099ae36e8472282b | 0.86 [0.65, 0.9] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-19879-tesla-humanoid |
| `fcst-mc-37869-grad-unemp-20-2030` | d3099ae36e8472282b | 0.4 [0.33, 0.6] | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-37869-grad-unemp-20 |
| `fcst-mc-43263-robots-build-pc-2030` | d3099ae36e8472282b | `unreported` (Metaculus CDF horizon (no IQR)) | `not_applicable` (n/a (open future 2027-2050)) | documented | documented | src-p509-metaculus-43263-robots-build-pc |

## Domain J: Milestones, Findings & Dossiers (35) (35 rows)

| Entity ID | entity_kind | artifact_or_record_present | primary_source_citations | falsification_or_non_advisory | index_linked |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ms-2022-06-amazon-520k-robotic-drive-units` | milestone | 2022-06-21 (3 linked) | src-rob-amzn-520k-2022 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2023-09-agility-robofab-humanoid-factory` | milestone | 2023-09-18 (3 linked) | src-p503-agility-robofab-2023 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2024-02-goldman-sachs-humanoid-38b-forecast` | milestone | 2024-02-27 (4 linked) | src-p509-goldman-sachs-humanoid-2035 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2024-06-stanford-openvla-7b-open-weights` | milestone | 2024-06-13 (2 linked) | src-vla-arxiv-2406-09246 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2024-10-physical-intelligence-pi0-flow-vla` | milestone | 2024-10-31 (3 linked) | src-vla-arxiv-2410-24164 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2025-02-figure-helix-dual-system-vla` | milestone | 2025-02-20 (3 linked) | src-vla-figure-helix | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2025-03-nvidia-groot-n1-open-humanoid-vla` | milestone | 2025-03-18 (3 linked) | src-vla-arxiv-2503-14734 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2025-03-deepmind-gemini-robotics-vla` | milestone | 2025-03-25 (3 linked) | src-vla-arxiv-2503-20020 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2025-06-amazon-1m-robots-deepfleet` | milestone | 2025-06-30 (3 linked) | src-rob-amzn-1m-2025 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2025-07-tri-lbm-blind-randomized-eval` | milestone | 2025-07-07 (4 linked) | src-vla-arxiv-2507-05331 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2026-01-figure-helix-02-1khz-system0` | milestone | 2026-01-27 (3 linked) | src-vla-figure-helix-02 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2026-09-ifr-world-robotics-5m-stock` | milestone | 2026-09-24 (3 linked) | src-rob-ifr-wr2026-global | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2026-11-agility-aglt-nasdaq-listing` | milestone | 2026-11-05 (4 linked) | src-p503-agility-aglt-nasdaq | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `ms-2026-12-counterpoint-q3-humanoid-shipments` | milestone | 2026-12-03 (8 linked) | src-rob-cp-humanoid-q3-2026 | `not_applicable` (n/a (factual milestone)) | content/robotics/README.md |
| `find-ifr-industrial-scale-vs-humanoid-taxonomy-and-china-density-revision-2026` | synthesis_finding | P5.01 | 23/23 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-embodied-vla-teleop-bottleneck-dual-system-control-and-moravec-2-0-2026` | synthesis_finding | P5.02 | 29/29 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-humanoid-oem-scaling-hype-gap-and-robotics-hardware-spof-wall-2026` | synthesis_finding | P5.03 | 31/31 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-comparative-four-region-labor-and-robot-density-divergence-2026` | synthesis_finding | P5.04 | 38/38 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-onet-oews-eight-sector-physical-vs-cognitive-exposure-duality-2026` | synthesis_finding | P5.05 | 4/4 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-causal-robot-employment-regime-divergence-firm-market-wedge-and-amazon-compression-2026` | synthesis_finding | P5.06 | 20/20 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-robot-fte-tco-teleop-breakeven-regional-divergence-and-eight-sector-scurves-2026` | synthesis_finding | P5.07 | 13/13 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-dual-front-automation-pincer-demographic-divergence-and-oecd-labor-tax-cliff-2026` | synthesis_finding | P5.08 | 14/14 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `find-preregistered-robotics-scaling-workspace-replacement-and-regional-unemployment-forecasts-2026` | synthesis_finding | P5.09 | 21/21 local .md | counter-evidence + falsification | `not_applicable` (n/a (Paper VIII ledger row)) |
| `content/robotics/README.md` | index | 12,504 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | self-index |
| `content/robotics/comparative-labor-and-robot-density.md` | dossier_or_catalog | 18,385 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/dual-front-unemployment-synthesis.md` | dossier_or_catalog | 27,916 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/embodied-ai-vla-and-moravec.md` | dossier_or_catalog | 20,703 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/embodied-models-catalog.md` | dossier_or_catalog | 52,312 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/empirical-robot-employment-studies.md` | dossier_or_catalog | 24,450 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/humanoid-scaling-and-optimus-audit.md` | dossier_or_catalog | 18,069 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md` | dossier_or_catalog | 11,983 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/onet-oews-eight-sector-exposure.md` | dossier_or_catalog | 19,701 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/preregistered-robotics-forecasts.md` | dossier_or_catalog | 18,392 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/repetitive-workspace-replacement-curves.md` | dossier_or_catalog | 21,684 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |
| `content/robotics/robot-platforms-catalog.md` | dossier_or_catalog | 33,420 B | `not_applicable` (n/a (curated prose/catalog)) | non-investment-advice notice | content/robotics/README.md |

