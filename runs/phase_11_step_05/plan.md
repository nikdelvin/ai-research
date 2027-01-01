# Implementation Plan — `P11.05` (Audit Ownership Backlash & Resurgence: Local-First, Sovereign Weights, Open-Core & Perpetual Licenses)

## Goal Description
Build zero-auth Adapter `#86` (`packages/pipeline/src/adapters/local-first-sovereign-resurgence.ts`) and emit **`81` live-verified, `HTTP 200`, SHA-256-hashed, non-bare-root, zero-collision `src-p1105-*` `metadata_only` primary sources** (`15` GitHub REST API repository telemetry records + `34` primary architecture, licensing, pricing, self-hosting, and consumer-hardware documents + `32` direct OpenAlex `CC0-1.0` peer-reviewed works = `54,078` cumulative live citations; `dup_urls === 4` exact) into `data/observations/sources.jsonl` without mutating `DATASET_MANIFEST`, SQLite View `#83`, `orgs.yaml`, or any prerequisite canonical table. Document both empirical traction and structural economic/physical ceilings across four non-pooled pillars — (1) local-first/CRDT sync architectures, (2) perpetual/one-time & fallback licenses (Basecamp `ONCE`, Obsidian, JetBrains fallback, REAPER, plus `JetBrains AI` & `Canva Affinity` counter-cases), (3) self-hosted open-core stacks (`Coolify`, `n8n`, `Supabase`, `PocketBase`, `Nextcloud`, `OSI OSD`/`Fair Source`/`FSL-1.1`), and (4) consumer-hardware sovereign AI (`Ollama`/local open weights, `llama.cpp`, `vLLM`, `MLX`, `Open WebUI`, `LM Studio`, `OSI OSAID 1.0`, `M3 Ultra`/`RTX 5090`/`DGX Spark`/`Ryzen AI Max+ 395`, coupled directly to live `P2.09`, `P2.14`, `P4.28`, `P7.04`, `P10.05`, and `P10.07` SQLite anchors) — inside `content/software/local-first-sovereign-software-resurgence.md`, guarded by Validator Pass `4ch` and recorded as Paper XII Finding `#115`. Strictly academic economic research — never financial or investment advice.

## Locked Decisions From `grill.md`
- **`P11.05-Q1` (Scope boundary, `67`-table manifest & View `#83` preservation)**: Keep `DATASET_MANIFEST.length === 67` (`64/67` populated), `packages/cli/src/db-builder.ts` (`83` SQL / `84` JSON views; `pipeline.test.ts:147 === 84`), `data/registries/orgs.yaml` (`575`), `saas_market_panel` (`679`), `software_supply_series` (`1,204`), `software_product_cohort` (`296`), `post_ai_archetypes` (`0`, strictly reserved for `P11.06`), and `data/synthesis/mechanisms.yaml` (`10`, keeping both Ring 2C→2D loops at `partially_observed`) byte-untouched. Cross-link live SQLite quantitative anchors across `P2.09`, `P2.14`, `P4.28`, `P7.04`, `P10.05`, `P10.06`, `P10.07`, `P10.09`, and `P11.01`–`P11.04` with `pooledSovereignResurgenceScore: null`.
- **`P11.05-Q2` (Zero-auth Adapter `#86`, `81` zero-collision `src-p1105-*` sources & `providers.yaml` `#87`)**: Register `providers.yaml` `#87` (`local-first-sovereign-resurgence-sources`, `86 → 87`, preserve YAML comments) and build zero-auth Adapter `#86` (`packages/pipeline/src/adapters/local-first-sovereign-resurgence.ts`, `id: 'local-first-sovereign-resurgence'`, `providerId: 'local-first-sovereign-resurgence-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`, `ADAPTER_REGISTRY: 85 -> 86`, `p1105-` cache slugs under `.cache/raw/local-first-sovereign-resurgence/<YYYY-MM-DD>/`, `1` `paper_11` PRISMA log `197 → 198`, `0` `orgs.yaml` edits, `0`-diff offline replay). Emit strictly `81` live-verified `HTTP 200` SHA-256-hashed non-bare-root zero-collision `src-p1105-*` `metadata_only` sources (`sources: 3,876 → 3,957`, `dup_urls === 4` exact, `local_path: null` pending Wave 2 `phase11-cards.ts`). Mechanically ban `blender.org/about/license`, `inkandswitch.com/local-first/` stub, `ir.amd.com/news-events/press-releases/detail/1231/`, bare-root `fsl.software/` & `fizzy.do/`, all `7` caught wrong-paper DOIs, and all excluded canonical duplicate URLs.
- **`P11.05-Q3` (`4`-pillar ownership-backlash stratification, zero scalar pooling)**: Separate data, license (OSI vs fair-code vs proprietary), and compute sovereignty across (1) Local-First/CRDTs, (2) Perpetual/Fallback Licenses (+ `JetBrains AI` & `Canva Affinity` counter-cases), (3) Self-Hosted Open-Core (`Coolify`, `n8n`, `Supabase`, `PocketBase`, `Nextcloud`, `OSD`/`Fair Source`/`FSL-1.1`), and (4) Consumer-Hardware Sovereign AI (`Ollama` + `Cloud Models` paradox, `llama.cpp`, `vLLM`, `MLX`, `Open WebUI`, `LM Studio`, `OSAID 1.0`, `M3 Ultra`/`RTX 5090`/`DGX Spark`/`Strix Halo`) coupled to live `P2.09`, `P2.14`, `P4.28`, and `P7.04` SQLite anchors (`pooledSovereignResurgenceScore: null`).
- **`P11.05-Q4` (Roofline physics & economic ceilings vs. `6` steelmanned counter-evidence pillars)**: Quantify Roofline memory-bandwidth & TCO economics (`tok/s <= BW / (active_params * bytes_per_param)`) alongside `6` counter-evidence pillars (`Frontier/ARC-AGI-3 wall`, `AI COGS vs perpetual incompatibility`, `Local-first RBAC/CRDT governance limits`, `Self-hosting DevOps tax & open-core feature gating`, `Memory-bandwidth & utilization breakeven`, `Star-inflation & survivorship bias`) with `2027–2031` bidirectional falsification triggers and strict non-investment-advice notice.
- **`P11.05-Q5` (Validator Pass `4ch`, Paper XII Finding `#115` & downstream handoffs)**: Ship atomically in Tick 2: Pass `4ch` (`6` guards + negative tests in `packages/cli/test/pipeline.test.ts` keeping `viewsWritten.length === 84`), 9-section dossier `content/software/local-first-sovereign-software-resurgence.md` (`>= 6,500` bytes), Paper XII Finding `#115` (`cross_ring_paradox`, `E4_EMPIRICAL_FORENSIC`, strictly `81/81` `src-p1105-*` isolated, `114 → 115`), `mechanisms.yaml` untouched at `partially_observed`, handoffs to `P11.06`–`P11.09`, and updates to `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.05 [x]`).

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Anti-Survivorship (Rings 2C–2D)**: Strictly academic economic and technical systems research — never investment advice, price targets, buy/sell/hold language, or portfolio calls.
  - **Zero WAF / Auth / Anti-Bot Bypass**: Strictly ban `blender.org/about/license/` (`HTTP 403` WAF; replaced by `fund.blender.org/about/` `HTTP 200`).
  - **Zero Synthetic Hashes / Bare-Root URLs / Stubs / Duplicate URLs**: Every `src-p1105-*` source requires HTTP-`200`, lowercase 64-hex SHA-256, `new URL(url).pathname !== '/'`, `0` collisions against all `3,876` canonical sources (`dup_urls === 4` exact), and `local_path: null` pending Wave 2 `phase11-cards.ts`.
  - **Zero Scalar Pooling & Append-Only Immutability**: `pooledSovereignResurgenceScore: null`; zero mutations to `software_product_cohort`, `software_supply_series`, `saas_market_panel`, `models`, `models_tier2`, `evals`, `post_ai_archetypes`, or `mechanisms.yaml`.
- **Verified `2026-12-30/31` Upstream Quirks**:
  - **Ink & Switch Meta-Refresh Stub**: `https://www.inkandswitch.com/local-first/` returns only `152` bytes (`<meta http-equiv="refresh" content="0; url=/essay/local-first">`); canonical URL MUST be `https://www.inkandswitch.com/essay/local-first/` (`110 KB`). Similarly `/peritext/` (`98 KB`) and `/cambria/` (`100 KB`) live at top-level slugs (NOT `/essay/peritext/` which `404`s).
  - **GitHub REST API Rate Limit & Org Redirect**: Unauthenticated `api.github.com` allows `60 req/hr`; keep GitHub API endpoints bounded to `15` deterministic repos paced at `{ minIntervalMs: 300, maxConcurrent: 1 }` with `Accept: application/vnd.github+json`. Note `api.github.com/repos/electric-sql/electric` follows a `301` redirect to `/repositories/498766488` (`HTTP 200` with `redirect: 'follow'`).
  - **Canonical Final Non-Redirected URLs**: Use `https://coolify.io/pricing`, `https://coolify.io/docs/core/what-is-coolify`, `https://docs.n8n.io/n8n-community-license` (redirect target of legacy `/sustainable-use-license/`), and `https://lmstudio.ai/app-terms` (redirect target of `/terms`).
  - **Banned Legacy `404` / Bare-Root / Wrong-PR Paths**: `once.com/faq` (`404`), `jetbrains.com/ai-plans/` (`404`), `blog.jetbrains.com/blog/2025/08/05..06/...` (`404`), `fsl.software/` (bare-root; replaced by `https://fsl.software/FSL-1.1-ALv2.template.md`), `fizzy.do/` (bare-root), and `ir.amd.com/news-events/press-releases/detail/1231/` (resolves to Versal RF SoCs, NOT Strix Halo; replaced by `amd-ryzen-ai-max-plus-395.html`).
  - **Banned `7` Wrong-Paper DOI Traps**: `10.1007/978-3-642-33442-9_20` (Izquierdo-Cortázar bugs), `10.3386/w32056` (Ottonello capital/ideas), `10.1145/948109.948149` (Linn obfuscation), `10.1111/j.1530-9134.2011.00308.x` (Orosel experience goods), `10.1016/j.jss.2009.05.001` (Pearl cardiac myocytes), `10.1016/j.respol.2012.02.005` (van Rijnsoever innovative behavior), `10.1007/s10664-019-09746-1` (Bowes guest editorial).
  - **Excluded Already-Canonical URLs (`18` OA works + `13` Ring 2C/2D primary docs)**: Cross-link via SQLite without duplicating `W2979846168` (Kleppmann 2019), `W1516319412` (Shapiro 2011), `W4236824789` (Ellis-Gibbs 1989), `W3123336377` (Lerner-Tirole 2002), `W3123293202` (von Hippel 2003), `W1896125358` (Benkler 2002), `W2209421179` (West 2003), `W3121647552` (Lakhani-von Hippel 2003), `W2142440840` (Shah 2006), `W2994831571` (Lerner-Tirole 2005), `W3124860557`, `W2159871020`, `W3123795110`, `W2102704527`, `W2735173242`, `W4387321091` (Kwon 2023 vLLM), `W7135318688` (Kapoor 2024), `W4404754381` (Widder 2024 Nature), plus `once.com/campfire`, `obsidian.md/{about,blog/free-for-work/}`, `sales.jetbrains.com/.../207240845-...`, `github.com/{ollama/ollama,ggml-org/llama.cpp}`, `supabase.com/blog/supabase-series-{e,f}`, `affinity.serif.com/.../affinity-and-canva-pledge/`, `redis.io/blog/{redis-adopts-dual-source-available-licensing,agplv3}/`, `opentofu.org/{blog/opentofu-announces-fork-of-terraform,faq}/`.
- **YAML & Canonical Preservation**:
  - Preserve all YAML comments in `data/registries/providers.yaml` (`86 → 87`). Zero edits to `data/registries/orgs.yaml` (`575`), `db-builder.ts`, or `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#86`, Registry Wiring & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/local-first-sovereign-resurgence.ts`
- Export `createLocalFirstSovereignResurgenceAdapter` and `localFirstSovereignResurgenceAdapter` (`id: 'local-first-sovereign-resurgence'`, `providerId: 'local-first-sovereign-resurgence-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`).
- Reuse pure tested parsers `parseOpenAlexHistoryWork` & `extractPrimaryDocProof` (`software-cohort-desktop.ts`).
- Export pure deterministic parsers:
  - `parseGitHubRepoTelemetry(json)` — validates GitHub REST repo JSON (`full_name`, `stargazers_count`, `forks_count`, `license.spdx_id`, `created_at`, `pushed_at`) and classifies license sovereignty (`osi_permissive` vs `osi_copyleft` vs `non_osi_or_custom`).
  - `parseOllamaPricingAndCloud(html)` — extracts free local tier vs paid cloud tiers (`$20/mo` Pro / `$16.67/mo` annual `$200/yr`, `$60` usage credits, pay-as-you-go cloud tokens) and cloud-model offload rationale.
  - `parseSupabaseSelfHostingGaps(html)` — extracts explicit cloud-only features excluded from Docker self-hosting (`branching`, `managed backups and PITR`, `analytics and vector buckets`, `ETL`, `Management API`).
  - `parseN8nLicenseAndFunding(html)` — extracts `Community license` / `Sustainable Use License` fair-code restrictions and `$180 million` Series C / `$2.5 billion` valuation (`2025-10-09`).
  - `parsePerpetualAndAffinityDisclosures(html)` — extracts REAPER `$60`/`$225` perpetual tiers, 37signals `$10M+` 5-year cloud-exit savings, Obsidian free-for-work + `$4/$5` Sync, JetBrains AI cloud-subscription tiers (`AI Free/Pro/Ultimate/Enterprise`), and Canva All-New Affinity Canva-account + Canva Pro AI gating.
  - `computeRooflineDecodeBound(bandwidthGbPerSec, activeParamsB, bytesPerParam)` — pure deterministic Roofline memory-bandwidth upper-bound decode calculator (`tok/s = bandwidthGbPerSec / (activeParamsB * bytesPerParam)`).
- Cache layout under `.cache/raw/local-first-sovereign-resurgence/<YYYY-MM-DD>/` with `p1105-` slugs across all **`81` exact HTTP-`200` zero-collision `src-p1105-*` sources**:
  - **`15` GitHub REST API Repo Telemetry Endpoints (`Public-Fact-Metadata`, paced `300ms/1-concurrent`, `Accept: application/vnd.github+json`)**:
    1. `src-p1105-gh-automerge` — `https://api.github.com/repos/automerge/automerge`
    2. `src-p1105-gh-yjs` — `https://api.github.com/repos/yjs/yjs`
    3. `src-p1105-gh-electric` — `https://api.github.com/repos/electric-sql/electric`
    4. `src-p1105-gh-logseq` — `https://api.github.com/repos/logseq/logseq`
    5. `src-p1105-gh-anytype` — `https://api.github.com/repos/anyproto/anytype-ts`
    6. `src-p1105-gh-coolify` — `https://api.github.com/repos/coollabsio/coolify`
    7. `src-p1105-gh-n8n` — `https://api.github.com/repos/n8n-io/n8n`
    8. `src-p1105-gh-supabase` — `https://api.github.com/repos/supabase/supabase`
    9. `src-p1105-gh-pocketbase` — `https://api.github.com/repos/pocketbase/pocketbase`
    10. `src-p1105-gh-nextcloud` — `https://api.github.com/repos/nextcloud/server`
    11. `src-p1105-gh-ollama` — `https://api.github.com/repos/ollama/ollama`
    12. `src-p1105-gh-llamacpp` — `https://api.github.com/repos/ggml-org/llama.cpp`
    13. `src-p1105-gh-vllm` — `https://api.github.com/repos/vllm-project/vllm`
    14. `src-p1105-gh-mlx` — `https://api.github.com/repos/ml-explore/mlx`
    15. `src-p1105-gh-open-webui` — `https://api.github.com/repos/open-webui/open-webui`
  - **`34` Primary Architecture, Licensing, Pricing, Self-Hosting & Consumer-Hardware Docs**:
    - *Local-First / CRDT (`6`)*:
      16. `src-p1105-ink-local-first` — `https://www.inkandswitch.com/essay/local-first/`
      17. `src-p1105-ink-peritext` — `https://www.inkandswitch.com/peritext/`
      18. `src-p1105-ink-cambria` — `https://www.inkandswitch.com/cambria/`
      19. `src-p1105-linear-sync-engine` — `https://linear.app/now/scaling-the-linear-sync-engine`
      20. `src-p1105-figma-multiplayer` — `https://www.figma.com/blog/how-figmas-multiplayer-technology-works/`
      21. `src-p1105-sqlite-consortium` — `https://www.sqlite.org/consortium.html`
    - *Perpetual / Fallback & Counter-Cases (`10`)*:
      22. `src-p1105-once-writebook` — `https://once.com/writebook`
      23. `src-p1105-37s-cloud-exit-10m` — `https://world.hey.com/dhh/our-cloud-exit-savings-will-now-top-ten-million-over-five-years-c7d9b5bd`
      24. `src-p1105-kamal-install` — `https://kamal-deploy.org/docs/installation/`
      25. `src-p1105-obsidian-pricing` — `https://obsidian.md/pricing`
      26. `src-p1105-obsidian-license` — `https://obsidian.md/license`
      27. `src-p1105-stephango-file-over-app` — `https://stephango.com/file-over-app`
      28. `src-p1105-jetbrains-ai-quotas` — `https://www.jetbrains.com/help/ai-assistant/licensing-and-subscriptions.html`
      29. `src-p1105-canva-all-new-affinity` — `https://www.canva.com/newsroom/news/all-new-affinity/`
      30. `src-p1105-reaper-purchase` — `https://www.reaper.fm/purchase.php`
      31. `src-p1105-blender-dev-fund` — `https://fund.blender.org/about/`
    - *Self-Hosted Open-Core & License Frameworks (`8`)*:
      32. `src-p1105-coolify-pricing` — `https://coolify.io/pricing`
      33. `src-p1105-coolify-docs` — `https://coolify.io/docs/core/what-is-coolify`
      34. `src-p1105-n8n-community-license` — `https://docs.n8n.io/n8n-community-license`
      35. `src-p1105-n8n-series-c` — `https://blog.n8n.io/series-c/`
      36. `src-p1105-supabase-self-hosting` — `https://supabase.com/docs/guides/self-hosting`
      37. `src-p1105-osi-osd` — `https://opensource.org/osd`
      38. `src-p1105-fair-source-about` — `https://fair.io/about/`
      39. `src-p1105-fsl-template` — `https://fsl.software/FSL-1.1-ALv2.template.md`
    - *Consumer-Hardware Sovereign AI & Quantized Runtimes (`10`)*:
      40. `src-p1105-ollama-pricing` — `https://ollama.com/pricing`
      41. `src-p1105-ollama-cloud-models` — `https://ollama.com/blog/cloud-models`
      42. `src-p1105-hf-gguf-docs` — `https://huggingface.co/docs/hub/gguf`
      43. `src-p1105-hf-safetensors-docs` — `https://huggingface.co/docs/safetensors/index`
      44. `src-p1105-lmstudio-app-terms` — `https://lmstudio.ai/app-terms`
      45. `src-p1105-osi-osaid-1` — `https://opensource.org/ai/open-source-ai-definition`
      46. `src-p1105-apple-m3-ultra` — `https://www.apple.com/newsroom/2025/03/apple-reveals-m3-ultra-taking-apple-silicon-to-a-new-extreme/`
      47. `src-p1105-nvidia-rtx-5090` — `https://nvidianews.nvidia.com/news/nvidia-blackwell-geforce-rtx-50-series-opens-new-world-of-ai-computer-graphics`
      48. `src-p1105-nvidia-dgx-spark` — `https://nvidianews.nvidia.com/news/nvidia-puts-grace-blackwell-on-every-desk-and-at-every-ai-developers-fingertips`
      49. `src-p1105-amd-ryzen-ai-max-395` — `https://www.amd.com/en/products/processors/laptop/ryzen/ai-300-series/amd-ryzen-ai-max-plus-395.html`
  - **`32` Direct OpenAlex `CC0-1.0` Scholarly Works (`1995–2024`, `54,078` cumulative live citations, paced `250ms/1-concurrent`, `https://api.openalex.org/works/W<id>`)**:
    - *CRDTs & Distributed Replication (`10`)*: `W2510332240` (Kleppmann-Beresford 2017), `W4309617332` (Litt 2022 Peritext), `W2295541535` (Saito-Shapiro 2005), `W2341655714` (Vogels 2009), `W2153704625` (DeCandia 2007 Dynamo), `W2030877481` (Brewer 2012 CAP), `W2013451019` (Abadi 2012 PACELC), `W2117260615` (Terry 1995 Bayou), `W2118242633` (Preguiça 2009 Treedoc), `W2295616151` (Almeida 2018 Delta-CRDT).
    - *OSS, Open-Core & Open-AI Political Economy (`8`)*: `W3045461175` (August-Shin-Tunca 2020), `W2038980229` (Sen-Subramaniam 2008), `W2120787072` (Fitzgerald 2006 OSS 2.0), `W2023983091` (Stewart-Ammeter 2006), `W2128539546` (Fosfuri-Giarratana 2008), `W2116537371` (Capra-Francalanci 2008), `W3090256551` (Overney 2020 Donations), `W4385973770` (Widder-West-Whittaker 2023 Open for Business).
    - *Roofline Memory Bandwidth, Quantization & Edge LLM Inference (`14`)*: `W2002555321` (Williams 2009 Roofline), `W7133198810` (Dettmers 2022 LLM.int8), `W4307934016` (Frantar 2023 GPTQ), `W4379260375` (Lin 2023 AWQ), `W7133233472` (Dettmers 2023 QLoRA), `W4309591680` (Xiao 2023 SmoothQuant), `W4392271821` (Ma 2024 BitNet 1.58b), `W7133227460` (Dao 2022 FlashAttention), `W4310561894` (Leviathan 2023 Speculative Decoding), `W2988394319` (Shazeer 2019 MQA), `W4389518760` (Ainslie 2023 GQA), `W4402671659` (Alizadeh 2024 LLM in a Flash), `W4386231419` (Shao 2024 OmniQuant), `W4405887239` (Huang 2024 LLaMA3 Quantization). *(Populate exact author/title/date/citation_count dynamically from live OpenAlex JSON response.)*
- Output tables:
  - `sources`: `81` `src-p1105-*` `metadata_only` rows (`local_path: null` pending Wave 2 `phase11-cards.ts`; `3,876 → 3,957`, `dup_urls === 4` exact).
  - `prisma_logs`: `1` `paper_11` `PrismaScreeningLog` (`197 → 198`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Import and register `localFirstSovereignResurgenceAdapter` in `ADAPTER_REGISTRY` (`85 -> 86`; update comment `P2.02 - P11.05`).
- Add rate-limiter buckets in `DEFAULT_PROVIDER_LIMITS`:
  - `'local-first-sovereign-resurgence': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'local-first-sovereign-resurgence-sources': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'sovereign-resurgence-gh': { minIntervalMs: 300, maxConcurrent: 1 }`
  - `'sovereign-resurgence-oa': { minIntervalMs: 250, maxConcurrent: 1 }`

#### [NEW] `packages/pipeline/test/local-first-sovereign-resurgence.test.ts`
- Unit tests covering all pure parsers (`parseGitHubRepoTelemetry`, `parseOllamaPricingAndCloud`, `parseSupabaseSelfHostingGaps`, `parseN8nLicenseAndFunding`, `parsePerpetualAndAffinityDisclosures`, `computeRooflineDecodeBound`), zero banned URLs/stubs/wrong DOIs, `81/81` unique non-bare-root URLs, and live `0`-diff `--offline --dry-run` replay.

### Component 2 — Validator Pass `4ch` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ch`** after Pass `4cg` with `6` mechanical guards (zero edits to `db-builder.ts`; `viewsWritten.length === 84` untouched):
  1. **`src-p1105-*` count, structure & linkage**: `>= 81` `src-p1105-*` sources with valid lowercase 64-hex non-synthetic SHA-256, non-bare-root `canonical_url` (`pathname !== '/'`), `0` duplicate URLs globally (`dup_urls === 4` exact across `sources`), safe `storage_mode`, and `100%` linkage inside `P11.05` `synthesis_findings`.
  2. **Banned WAF-`403`, stub, wrong-PR & wrong-DOI guard**: reject `blender.org/about/license`, `inkandswitch.com/local-first/` (exact stub without `/essay/`), `ir.amd.com/news-events/press-releases/detail/1231/`, bare-root `fsl.software/` & `fizzy.do/`, and all `7` caught wrong-paper DOIs on `src-p1105-*`.
  3. **Domain breadth**: `>= 15` `src-p1105-gh-*` GitHub API telemetry records, `>= 32` `src-p1105-oa-*` OpenAlex `CC0-1.0` scholarly works, and `>= 34` primary architecture/licensing/pricing/self-hosting/hardware docs.
  4. **Dossier completeness**: `content/software/local-first-sovereign-software-resurgence.md` exists, `>= 6,500` bytes, declares `pooledSovereignResurgenceScore: null`, non-investment-advice disclaimer, all `4` empirical pillars (`Automerge`/`Yjs`/`ElectricSQL`/`Linear`/`Logseq`, `ONCE`/`Obsidian`/`JetBrains`/`REAPER`/`Canva Affinity`, `Coolify`/`n8n`/`Supabase`/`PocketBase`/`Nextcloud`, `Ollama`/`llama.cpp`/`vLLM`/`MLX`/`LM Studio`/`OSAID 1.0`), Roofline memory-bandwidth physics (`M3 Ultra`/`RTX 5090`/`DGX Spark`), `P2.09` `ARC-AGI-3` (`83.88 pp` gap), `P2.14` 3-stage proliferation lag (`ECI 155` vs `160+` wall), `P7.04` `5/8` `L2→L1` retreat, `P10.05`/`P10.07` `S(20)=0.6554` & EC `C(2026) 4110`, `6` counter-evidence pillars, and `2027–2031` bidirectional falsification triggers.
  5. **Non-investment-advice & FAIR portability**: reject investment-advice phrases, local workstation URI schemes, bash `$` artifacts, `U+FFFD`, and control chars across `src-p1105-*` metadata, dossier, and Finding `#115`.
  6. **Paper XII Finding `#115` isolation & hygiene**: `synthesis_findings` entry with `step_id === 'P11.05'`, `finding_kind === 'cross_ring_paradox'`, `evidence_tier === 'E4_EMPIRICAL_FORENSIC'`, `paper_ids` containing `'paper_11'` & `'paper_12'`, `source_ids` strictly non-empty `src-p1105-*` covering `100%` of `src-p1105-*` sources, plus non-empty `baseline_or_prior_refuted`, `counter_evidence_and_limits`, and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(84)` untouched.
- Add Pass `4ch` negative tests: low `src-p1105-*` count, banned `blender.org/about/license` / `inkandswitch.com/local-first/` stub / wrong-paper DOI, bare-root or duplicate URL, investment-advice phrase, local workstation URI string, and cross-adapter `source_ids` bleed in Finding `#115`.

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml` (`86 → 87`, preserve all YAML comments)
- Append `local-first-sovereign-resurgence-sources` (`tier: A3`, `ring: "2D"`, `auth_mode: none`, `license_spdx: "CC0-1.0 / MIT / Apache-2.0 / Public-Fact-Metadata"`, `canonical_targets: ["sources"]`, `refresh_cadence: quarterly`, caveats covering `blender.org/about/license/` WAF `403`, `inkandswitch.com/local-first/` `152B` meta-refresh stub, GitHub REST API 60 req/hr quota & `electric-sql/electric` `301` redirect, `n8n` `/sustainable-use-license/` → `/n8n-community-license` redirect, `7` wrong-paper DOI traps, `18` excluded canonical OA URLs, and strictly academic non-investment-advice scope). Zero edits to `data/registries/orgs.yaml` (`575`).

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate strictly via `bun run sync local-first-sovereign-resurgence && bun run merge <run-id> --apply` (`sources: 3,876 → 3,957`, `dup_urls === 4` exact, `prisma_logs: 197 → 198`).

#### [NEW] `content/software/local-first-sovereign-software-resurgence.md`
- 9-section SQLite-anchored empirical dossier (`>= 6,500` bytes, academic non-investment-advice banner, `pooledSovereignResurgenceScore: null`):
  1. Executive Summary & Three-Axis Sovereignty Matrix (`Data` × `License` × `Compute`; `pooledSovereignResurgenceScore: null`);
  2. Live SQLite Cross-Ring Baseline (`P10.05` `oss_local_first` `S(20)=0.6554`, `P10.07` `31` events & EC `C(2026) 4110` disclosure ceiling, `P10.09` `0/126` cloud→offline reversals & `6/42` `2022–2026` offline launches, `P2.09` ARC-AGI open vs closed, `P2.14` 3-stage proliferation lag, `P4.28` `541/1,199` open envelopes, `P7.04` `8.77×–40.32×` API compression & `5/8` `L2→L1` retreat);
  3. Pillar 1 — Local-First, CRDT & Sync-Engine Architectures (`Ink & Switch`, `Automerge`, `Yjs`, `ElectricSQL`, `Linear`, `Figma`, `SQLite`, `Logseq`, `Anytype` + governance/RBAC/migration/tombstone ceilings);
  4. Pillar 2 — Perpetual, One-Time & Fallback Licenses vs. Cloud/AI Reversion (`37signals ONCE Writebook/Campfire + $10M+ Cloud Exit + Kamal`, `Obsidian File-Over-App`, `REAPER $60/$225`, `Blender Fund`, `JetBrains Fallback` vs `JetBrains AI` cloud quotas & `Canva All-New Affinity` account-tethered freemium shift);
  5. Pillar 3 — Self-Hosted Open-Core Stacks & the Open-Core Double Bind (`Coolify` `Apache-2.0`, `n8n` `$180M/$2.5B` fair-code `Community/SUL`, `Supabase` `Apache-2.0` + explicit Docker self-hosting exclusions, `PocketBase`, `Nextcloud`, `OSI OSD`/`Fair Source`/`FSL-1.1`, coupled to `P10.05` `Valkey`/`OpenTofu`/`Redis AGPLv3`);
  6. Pillar 4 — Consumer-Hardware Sovereign AI, Roofline Physics & the `ECI 160+` Wall (`Ollama` `192k` stars + `Cloud Models` `$20/mo` Pro paradox, `llama.cpp`, `vLLM`, `MLX`, `Open WebUI`, `LM Studio` proprietary terms, `OSI OSAID 1.0`, `Apple M3 Ultra 512GB / 800GB/s`, `RTX 5090 32GB`, `DGX Spark 128GB`, `Ryzen AI Max+ 395` + Roofline `tok/s` table & utilization TCO vs `$0.15–$0.60/M` cloud APIs);
  7. Six Steelmanned Counter-Evidence & Structural-Limit Pillars (Frontier/ARC-AGI-3 wall, AI COGS vs perpetual incompatibility, Local-first enterprise governance/RBAC limits, Self-hosting DevOps tax & open-core gating, Roofline/utilization/quantization trap, Star-count inflation & survivorship bias);
  8. Bidirectional `2027–2031` Falsification Triggers & Pre-Registered Handoffs (`P11.06` archetype scoring for `local_first_sovereign_owned` & `open_core_protocol_runtime`, `P11.07` timing, `P11.08` equilibrium, `P11.09` forecasts);
  9. Complete `81/81` `src-p1105-*` Provenance, GitHub Telemetry & Scholarly Anchor Appendix.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#115`** (`finding_id: 'find-ownership-backlash-sovereign-stack-resurgence-and-cloud-reversion-limits-2026'`, `step_id: 'P11.05'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2D', '2C', '1A', '3']`, `paper_ids: ['paper_11', 'paper_10', 'paper_1', 'paper_4', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, strictly `81/81` `src-p1105-*` isolated; `114 → 115`). Keep `data/synthesis/mechanisms.yaml` untouched at `partially_observed`.
- Add `local-first-sovereign-resurgence-sources` attribution entry in `ATTRIBUTION.md`, document `P11.05` upstream quirks in `AGENTS.md` §6, and mark `P11.05` `[x]` in `ROADMAP.md` with date (`2026-12-31`) and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n_p1105 FROM sources WHERE source_id LIKE 'src-p1105-%'"` (expect `81`)
   - `bun run query "SELECT COUNT(*) AS total_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"` (expect `3957`, `4`)
   - `bun run query "SELECT COUNT(*) AS prisma_n FROM prisma_logs; SELECT COUNT(*) AS findings_n FROM synthesis_findings; SELECT COUNT(*) AS cohort_n FROM software_product_cohort; SELECT COUNT(*) AS saas_n FROM saas_market_panel"` (expect `198`, `115`, `296`, `679`)
   - `bun run query "SELECT source_id, length(content_sha256) AS sha_len, local_path FROM sources WHERE source_id LIKE 'src-p1105-%' AND (content_sha256 IS NULL OR length(content_sha256) != 64 OR local_path IS NOT NULL)"` (`0` rows)
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Triangulate `Ollama` (`191,957` stars, MIT) & `llama.cpp` (`141,330` stars, MIT) local-AI traction directly against `Ollama Cloud Models` (`2025-09-19`, `$20/mo` Pro), `P2.14` `ECI 160+` zero-consumer-model wall, `P2.09` `ARC-AGI-3` `83.88 pp` open-weight gap, `P7.04` `5/8` `L2→L1` retreat, and Roofline memory-bandwidth physics.
   - Triangulate perpetual/open-core backlash (`ONCE`, `Obsidian`, `Coolify`, `REAPER`, `Valkey`, `OpenTofu`) against `Canva All-New Affinity` (account-tethered freemium + Pro AI), `JetBrains AI` (cloud quotas outside fallback), `Supabase` Docker self-hosting exclusions, `n8n` fair-code restrictions, and `Overney 2020` OSS donation limits.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/local-first-sovereign-resurgence.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase10-inventory.test.ts`
   - `bun run sync local-first-sovereign-resurgence --offline --dry-run` (`0` diffs)
   - `bun run inventory:phase10` (`0 / 6,488` `unfilled_gap` non-regression)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.05): audit ownership backlash, local-first, open-core, perpetual & sovereign AI resurgence" --branch auto/phases-4-8 --mode implement --unit phase_11_step_05 --step P11.05 --json`
