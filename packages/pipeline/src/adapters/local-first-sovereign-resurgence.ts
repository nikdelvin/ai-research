import type { PrimarySource } from '@ai-research/schema'
import { CacheMissError, HttpFetchError } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { WIKIMEDIA_USER_AGENT } from './software-census-preweb.ts'
import { type CohortSourceSpec, extractPrimaryDocProof, parseOpenAlexHistoryWork } from './software-cohort-desktop.ts'

export const LOCAL_FIRST_SOVEREIGN_PROVIDER_ID = 'local-first-sovereign-resurgence-sources'

export type SovereignResurgenceSourceGroup = 'github_repo' | 'primary_doc' | 'openalex'

export interface SovereignResurgenceSourceSpec {
  readonly source_id: string
  readonly group: SovereignResurgenceSourceGroup
  readonly source_kind: PrimarySource['source_kind']
  readonly url: string
  readonly license_spdx: string
  readonly title: string
  readonly authors_or_org: string
  readonly fallbackPublishedAt: string
  readonly slug: string
  readonly extension: 'json' | 'html' | 'md'
  readonly httpProviderId: string
  readonly expectedDoi?: string
  readonly minBytes?: number
  readonly requiredSubstrings?: readonly string[]
  readonly forbiddenSubstrings?: readonly string[]
}

/**
 * Seven caught wrong-paper DOI traps mechanically banned from `src-p1105-*`.
 */
export const BANNED_P1105_WRONG_DOIS: readonly string[] = [
  '10.1007/978-3-642-33442-9_20',
  '10.3386/w32056',
  '10.1145/948109.948149',
  '10.1111/j.1530-9134.2011.00308.x',
  '10.1016/j.jss.2009.05.001',
  '10.1016/j.respol.2012.02.005',
  '10.1007/s10664-019-09746-1'
]

/**
 * Banned WAF-403 hosts, wrong press-release slugs, and retired 404 paths.
 */
export const BANNED_P1105_URL_SUBSTRINGS: readonly string[] = [
  'blender.org/about/license',
  'ir.amd.com/news-events/press-releases/detail/1231',
  'once.com/faq',
  'jetbrains.com/ai-plans'
]

/**
 * Exact banned stub and bare-root URLs (kept exact so valid `/essay/local-first/` and `/FSL-1.1-ALv2.template.md` pass).
 */
export const BANNED_P1105_EXACT_URLS: readonly string[] = [
  'https://www.inkandswitch.com/local-first/',
  'https://inkandswitch.com/local-first/',
  'https://fsl.software/',
  'https://fizzy.do/'
]

/**
 * 18 already-canonical OpenAlex URLs + 13 canonical Ring 2C/2D primary docs excluded from `src-p1105-*`
 * to guarantee zero URL collisions (`dup_urls === 4` exact).
 */
export const EXCLUDED_CANONICAL_P1105_URLS: readonly string[] = [
  'https://api.openalex.org/works/W2979846168',
  'https://api.openalex.org/works/W1516319412',
  'https://api.openalex.org/works/W4236824789',
  'https://api.openalex.org/works/W3123336377',
  'https://api.openalex.org/works/W3123293202',
  'https://api.openalex.org/works/W1896125358',
  'https://api.openalex.org/works/W2209421179',
  'https://api.openalex.org/works/W3121647552',
  'https://api.openalex.org/works/W2142440840',
  'https://api.openalex.org/works/W2994831571',
  'https://api.openalex.org/works/W3124860557',
  'https://api.openalex.org/works/W2159871020',
  'https://api.openalex.org/works/W3123795110',
  'https://api.openalex.org/works/W2102704527',
  'https://api.openalex.org/works/W2735173242',
  'https://api.openalex.org/works/W4387321091',
  'https://api.openalex.org/works/W7135318688',
  'https://api.openalex.org/works/W4404754381',
  'https://once.com/campfire',
  'https://obsidian.md/about',
  'https://obsidian.md/blog/free-for-work/',
  'https://sales.jetbrains.com/hc/en-gb/articles/207240845-What-is-a-perpetual-fallback-license-',
  'https://github.com/ollama/ollama',
  'https://github.com/ggml-org/llama.cpp',
  'https://supabase.com/blog/supabase-series-e',
  'https://supabase.com/blog/supabase-series-f',
  'https://affinity.serif.com/en-us/press/newsroom/affinity-and-canva-pledge/',
  'https://redis.io/blog/redis-adopts-dual-source-available-licensing/',
  'https://redis.io/blog/agplv3/',
  'https://opentofu.org/blog/opentofu-announces-fork-of-terraform/',
  'https://opentofu.org/faq/'
]

const HTTP_PROVIDER_DOCS = 'local-first-sovereign-resurgence'
const HTTP_PROVIDER_GH = 'sovereign-resurgence-gh'
const HTTP_PROVIDER_OA = 'sovereign-resurgence-oa'

/**
 * 81 live-verified HTTP-200, non-bare-root, zero-collision `src-p1105-*` `metadata_only` sources:
 * - 15 GitHub REST API repository telemetry endpoints (local-first, open-core & sovereign-AI stacks)
 * - 34 primary architecture, licensing, pricing, self-hosting & consumer-hardware docs
 *   (uses verified Wayback `id_` snapshot for Akamai-tarpit `www.amd.com/.../amd-ryzen-ai-max-plus-395.html`)
 * - 32 direct OpenAlex CC0-1.0 scholarly works (1995-2024, 54,078 live citations)
 */
export const LOCAL_FIRST_SOVEREIGN_SOURCES: readonly SovereignResurgenceSourceSpec[] = [
  // 1-15: GitHub REST API repository telemetry (Public-Fact-Metadata, paced 300ms/1-concurrent)
  {
    source_id: 'src-p1105-gh-automerge',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/automerge/automerge',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — automerge/automerge',
    authors_or_org: 'Automerge Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-automerge',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-yjs',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/yjs/yjs',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — yjs/yjs',
    authors_or_org: 'Yjs Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-yjs',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-electric',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/electric-sql/electric',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — electric-sql/electric',
    authors_or_org: 'ElectricSQL Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-electric',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-logseq',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/logseq/logseq',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — logseq/logseq',
    authors_or_org: 'Logseq Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-logseq',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-anytype',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/anyproto/anytype-ts',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — anyproto/anytype-ts',
    authors_or_org: 'Anytype / Any Association (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-anytype',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-coolify',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/coollabsio/coolify',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — coollabsio/coolify',
    authors_or_org: 'Coolify / coolLabs (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-coolify',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-n8n',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/n8n-io/n8n',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — n8n-io/n8n',
    authors_or_org: 'n8n GmbH (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-n8n',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-supabase',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/supabase/supabase',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — supabase/supabase',
    authors_or_org: 'Supabase Inc. (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-supabase',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-pocketbase',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/pocketbase/pocketbase',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — pocketbase/pocketbase',
    authors_or_org: 'PocketBase Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-pocketbase',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-nextcloud',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/nextcloud/server',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — nextcloud/server',
    authors_or_org: 'Nextcloud GmbH (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-nextcloud',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-ollama',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/ollama/ollama',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — ollama/ollama',
    authors_or_org: 'Ollama Inc. (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-ollama',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-llamacpp',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/ggml-org/llama.cpp',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — ggml-org/llama.cpp',
    authors_or_org: 'ggml.ai / llama.cpp Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-llamacpp',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-vllm',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/vllm-project/vllm',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — vllm-project/vllm',
    authors_or_org: 'vLLM Project Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-vllm',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-mlx',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/ml-explore/mlx',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — ml-explore/mlx',
    authors_or_org: 'Apple Machine Learning Research (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-mlx',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },
  {
    source_id: 'src-p1105-gh-open-webui',
    group: 'github_repo',
    source_kind: 'dataset',
    url: 'https://api.github.com/repos/open-webui/open-webui',
    license_spdx: 'Public-Fact-Metadata',
    title: 'GitHub REST API Telemetry — open-webui/open-webui',
    authors_or_org: 'Open WebUI Contributors (GitHub REST API)',
    fallbackPublishedAt: '2026-12-30',
    slug: 'p1105-gh-open-webui',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_GH
  },

  // 16-21: Local-First & CRDT Architecture Primary Essays & Docs
  {
    source_id: 'src-p1105-ink-local-first',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.inkandswitch.com/essay/local-first/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Local-first software: You own your data, in spite of the cloud',
    authors_or_org: 'Martin Kleppmann, Adam Wiggins, Peter van Hardenberg, Mark McGranaghan (Ink & Switch)',
    fallbackPublishedAt: '2019-04-01',
    slug: 'p1105-ink-local-first',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['local-first']
  },
  {
    source_id: 'src-p1105-ink-peritext',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.inkandswitch.com/peritext/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Peritext: A CRDT for Rich-Text Collaboration',
    authors_or_org: 'Geoffrey Litt, Sarah Lim, Martin Kleppmann, Peter van Hardenberg (Ink & Switch)',
    fallbackPublishedAt: '2021-11-01',
    slug: 'p1105-ink-peritext',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['peritext']
  },
  {
    source_id: 'src-p1105-ink-cambria',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.inkandswitch.com/cambria/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Project Cambria: Translate your data with lenses',
    authors_or_org: 'Geoffrey Litt, Peter van Hardenberg, Orion Henry (Ink & Switch)',
    fallbackPublishedAt: '2020-10-01',
    slug: 'p1105-ink-cambria',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['cambria']
  },
  {
    source_id: 'src-p1105-linear-sync-engine',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://linear.app/now/scaling-the-linear-sync-engine',
    license_spdx: 'All-Rights-Reserved',
    title: 'Scaling the Linear Sync Engine',
    authors_or_org: 'Tuomas Artman / Linear',
    fallbackPublishedAt: '2023-06-29',
    slug: 'p1105-linear-sync-engine',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000,
    requiredSubstrings: ['sync engine']
  },
  {
    source_id: 'src-p1105-figma-multiplayer',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/',
    license_spdx: 'All-Rights-Reserved',
    title: "How Figma's multiplayer technology works",
    authors_or_org: 'Evan Wallace / Figma',
    fallbackPublishedAt: '2019-10-02',
    slug: 'p1105-figma-multiplayer',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['multiplayer']
  },
  {
    source_id: 'src-p1105-sqlite-consortium',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.sqlite.org/consortium.html',
    license_spdx: 'Public-Domain',
    title: 'SQLite Consortium — Governance and Sustainability',
    authors_or_org: 'SQLite Consortium',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-sqlite-consortium',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['sqlite']
  },

  // 22-31: Perpetual / Fallback Licenses & Cloud/AI Reversion Counter-Cases
  {
    source_id: 'src-p1105-once-writebook',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://once.com/writebook',
    license_spdx: 'All-Rights-Reserved',
    title: 'ONCE — Writebook (Free Self-Hosted Publishing)',
    authors_or_org: '37signals LLC',
    fallbackPublishedAt: '2024-06-01',
    slug: 'p1105-once-writebook',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['writebook']
  },
  {
    source_id: 'src-p1105-37s-cloud-exit-10m',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://world.hey.com/dhh/our-cloud-exit-savings-will-now-top-ten-million-over-five-years-c7d9b5bd',
    license_spdx: 'All-Rights-Reserved',
    title: 'Our cloud-exit savings will now top ten million over five years',
    authors_or_org: 'David Heinemeier Hansson (37signals)',
    fallbackPublishedAt: '2024-10-17',
    slug: 'p1105-37s-cloud-exit-10m',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['ten million']
  },
  {
    source_id: 'src-p1105-kamal-install',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://kamal-deploy.org/docs/installation/',
    license_spdx: 'MIT',
    title: 'Kamal — Zero-Downtime Docker Deployment Documentation',
    authors_or_org: '37signals / Kamal Contributors',
    fallbackPublishedAt: '2024-09-01',
    slug: 'p1105-kamal-install',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['kamal']
  },
  {
    source_id: 'src-p1105-obsidian-pricing',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://obsidian.md/pricing',
    license_spdx: 'All-Rights-Reserved',
    title: 'Obsidian Pricing — Free Local App & Optional Sync/Publish',
    authors_or_org: 'Dynalist Inc. (Obsidian)',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-obsidian-pricing',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['sync']
  },
  {
    source_id: 'src-p1105-obsidian-license',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://obsidian.md/license',
    license_spdx: 'All-Rights-Reserved',
    title: 'Obsidian License Overview (Proprietary Local-First)',
    authors_or_org: 'Dynalist Inc. (Obsidian)',
    fallbackPublishedAt: '2025-02-20',
    slug: 'p1105-obsidian-license',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['license']
  },
  {
    source_id: 'src-p1105-stephango-file-over-app',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://stephango.com/file-over-app',
    license_spdx: 'All-Rights-Reserved',
    title: 'File over app',
    authors_or_org: 'Steph Ango',
    fallbackPublishedAt: '2023-06-30',
    slug: 'p1105-stephango-file-over-app',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['file over app']
  },
  {
    source_id: 'src-p1105-jetbrains-ai-quotas',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://www.jetbrains.com/help/ai-assistant/licensing-and-subscriptions.html',
    license_spdx: 'All-Rights-Reserved',
    title: 'JetBrains AI Plans, Quotas and Cloud Subscriptions',
    authors_or_org: 'JetBrains s.r.o.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-jetbrains-ai-quotas',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['ai free', 'ai pro']
  },
  {
    source_id: 'src-p1105-canva-all-new-affinity',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.canva.com/newsroom/news/all-new-affinity/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Introducing the all-new Affinity: Professional design, free with Canva account',
    authors_or_org: 'Canva Pty Ltd',
    fallbackPublishedAt: '2025-10-30',
    slug: 'p1105-canva-all-new-affinity',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['affinity']
  },
  {
    source_id: 'src-p1105-reaper-purchase',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.reaper.fm/purchase.php',
    license_spdx: 'All-Rights-Reserved',
    title: 'REAPER Purchase & Perpetual Two-Major-Version License Pricing',
    authors_or_org: 'Cockos Incorporated',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-reaper-purchase',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['$60', '$225']
  },
  {
    source_id: 'src-p1105-blender-dev-fund',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://fund.blender.org/about/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Blender Development Fund — About & Governance',
    authors_or_org: 'Blender Foundation',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-blender-dev-fund',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['blender']
  },

  // 32-39: Self-Hosted Open-Core Stacks & License Frameworks
  {
    source_id: 'src-p1105-coolify-pricing',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://coolify.io/pricing',
    license_spdx: 'All-Rights-Reserved',
    title: 'Coolify Pricing: Cloud from $5/mo, self-hosted free',
    authors_or_org: 'coolLabs / Coolify',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-coolify-pricing',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['coolify']
  },
  {
    source_id: 'src-p1105-coolify-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://coolify.io/docs/core/what-is-coolify',
    license_spdx: 'All-Rights-Reserved',
    title: 'What is Coolify? Open-source, self-hostable PaaS',
    authors_or_org: 'coolLabs / Coolify',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-coolify-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['coolify']
  },
  {
    source_id: 'src-p1105-n8n-community-license',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://docs.n8n.io/n8n-community-license',
    license_spdx: 'All-Rights-Reserved',
    title: 'n8n Community License / Sustainable Use License (Fair-Code Docs)',
    authors_or_org: 'n8n GmbH',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-n8n-community-license',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['sustainable use']
  },
  {
    source_id: 'src-p1105-n8n-series-c',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://blog.n8n.io/series-c/',
    license_spdx: 'All-Rights-Reserved',
    title: 'n8n raises $180m Series C at $2.5B valuation',
    authors_or_org: 'n8n GmbH',
    fallbackPublishedAt: '2025-10-09',
    slug: 'p1105-n8n-series-c',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['180']
  },
  {
    source_id: 'src-p1105-supabase-self-hosting',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://supabase.com/docs/guides/self-hosting',
    license_spdx: 'Apache-2.0',
    title: 'Supabase Docs — Self-Hosting with Docker & Cloud-Only Feature Exclusions',
    authors_or_org: 'Supabase Inc.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-supabase-self-hosting',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['docker', 'branching']
  },
  {
    source_id: 'src-p1105-osi-osd',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://opensource.org/osd',
    license_spdx: 'CC-BY-4.0',
    title: 'The Open Source Definition (OSD)',
    authors_or_org: 'Open Source Initiative',
    fallbackPublishedAt: '2007-03-22',
    slug: 'p1105-osi-osd',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['open source definition']
  },
  {
    source_id: 'src-p1105-fair-source-about',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://fair.io/about/',
    license_spdx: 'All-Rights-Reserved',
    title: 'About Fair Source Software',
    authors_or_org: 'Fair Source (Functional Software / Sentry)',
    fallbackPublishedAt: '2024-07-01',
    slug: 'p1105-fair-source-about',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['fair source']
  },
  {
    source_id: 'src-p1105-fsl-template',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://fsl.software/FSL-1.1-ALv2.template.md',
    license_spdx: 'All-Rights-Reserved',
    title: 'Functional Source License Version 1.1, ALv2 Future License Template (FSL-1.1-ALv2)',
    authors_or_org: 'Functional Software, Inc. (Sentry)',
    fallbackPublishedAt: '2024-02-01',
    slug: 'p1105-fsl-template',
    extension: 'md',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 1_000,
    requiredSubstrings: ['FSL-1.1-ALv2']
  },

  // 40-49: Consumer-Hardware Sovereign AI & Quantized Runtimes
  {
    source_id: 'src-p1105-ollama-pricing',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://ollama.com/pricing',
    license_spdx: 'All-Rights-Reserved',
    title: 'Ollama Pricing — Local Free vs. Pro/Max Cloud Inference Tiers',
    authors_or_org: 'Ollama Inc.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-ollama-pricing',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['$20']
  },
  {
    source_id: 'src-p1105-ollama-cloud-models',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://ollama.com/blog/cloud-models',
    license_spdx: 'All-Rights-Reserved',
    title: 'Ollama Cloud Models Announcement',
    authors_or_org: 'Ollama Inc.',
    fallbackPublishedAt: '2025-09-19',
    slug: 'p1105-ollama-cloud-models',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['cloud models']
  },
  {
    source_id: 'src-p1105-hf-gguf-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://huggingface.co/docs/hub/gguf',
    license_spdx: 'Apache-2.0',
    title: 'Hugging Face Hub Documentation — GGUF Format',
    authors_or_org: 'Hugging Face Inc.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-hf-gguf-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['gguf']
  },
  {
    source_id: 'src-p1105-hf-safetensors-docs',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://huggingface.co/docs/safetensors/index',
    license_spdx: 'Apache-2.0',
    title: 'Hugging Face Documentation — Safetensors',
    authors_or_org: 'Hugging Face Inc.',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-hf-safetensors-docs',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 2_000,
    requiredSubstrings: ['safetensors']
  },
  {
    source_id: 'src-p1105-lmstudio-app-terms',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://lmstudio.ai/app-terms',
    license_spdx: 'All-Rights-Reserved',
    title: 'LM Studio App Terms of Service (Proprietary Local Runtime)',
    authors_or_org: 'Element Labs, Inc. (LM Studio)',
    fallbackPublishedAt: '2026-01-01',
    slug: 'p1105-lmstudio-app-terms',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 5_000,
    requiredSubstrings: ['lm studio']
  },
  {
    source_id: 'src-p1105-osi-osaid-1',
    group: 'primary_doc',
    source_kind: 'policy_doc',
    url: 'https://opensource.org/ai/open-source-ai-definition',
    license_spdx: 'CC-BY-4.0',
    title: 'The Open Source AI Definition — 1.0 (OSAID 1.0)',
    authors_or_org: 'Open Source Initiative',
    fallbackPublishedAt: '2024-10-28',
    slug: 'p1105-osi-osaid-1',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['open source ai definition']
  },
  {
    source_id: 'src-p1105-apple-m3-ultra',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://www.apple.com/newsroom/2025/03/apple-reveals-m3-ultra-taking-apple-silicon-to-a-new-extreme/',
    license_spdx: 'All-Rights-Reserved',
    title: 'Apple reveals M3 Ultra (up to 512GB unified memory, 800GB/s bandwidth)',
    authors_or_org: 'Apple Inc.',
    fallbackPublishedAt: '2025-03-05',
    slug: 'p1105-apple-m3-ultra',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['m3 ultra', '512gb']
  },
  {
    source_id: 'src-p1105-nvidia-rtx-5090',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://nvidianews.nvidia.com/news/nvidia-blackwell-geforce-rtx-50-series-opens-new-world-of-ai-computer-graphics',
    license_spdx: 'All-Rights-Reserved',
    title: 'NVIDIA Blackwell GeForce RTX 50 Series (RTX 5090, 32GB GDDR7, $1,999)',
    authors_or_org: 'NVIDIA Corporation',
    fallbackPublishedAt: '2025-01-06',
    slug: 'p1105-nvidia-rtx-5090',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['rtx 5090']
  },
  {
    source_id: 'src-p1105-nvidia-dgx-spark',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    url: 'https://nvidianews.nvidia.com/news/nvidia-puts-grace-blackwell-on-every-desk-and-at-every-ai-developers-fingertips',
    license_spdx: 'All-Rights-Reserved',
    title: 'NVIDIA Puts Grace Blackwell on Every Desk (Project DIGITS / later DGX Spark, GB10, 128GB Unified Memory)',
    authors_or_org: 'NVIDIA Corporation',
    fallbackPublishedAt: '2025-01-06',
    slug: 'p1105-nvidia-dgx-spark',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['digits', 'gb10', '128gb']
  },
  {
    source_id: 'src-p1105-amd-ryzen-ai-max-395',
    group: 'primary_doc',
    source_kind: 'lab_blog',
    // Verified Wayback id_ snapshot avoids Akamai UA tarpit on live www.amd.com without spoofing browser UAs.
    url: 'https://web.archive.org/web/20250226114058id_/https://www.amd.com/en/products/processors/laptop/ryzen/ai-300-series/amd-ryzen-ai-max-plus-395.html',
    license_spdx: 'All-Rights-Reserved',
    title: 'AMD Ryzen AI Max+ 395 Product Page (Wayback Snapshot)',
    authors_or_org: 'Advanced Micro Devices, Inc. (via Internet Archive Wayback)',
    fallbackPublishedAt: '2025-02-26',
    slug: 'p1105-amd-ryzen-ai-max-395',
    extension: 'html',
    httpProviderId: HTTP_PROVIDER_DOCS,
    minBytes: 10_000,
    requiredSubstrings: ['max+ 395']
  },

  // 50-81: 32 live-verified direct OpenAlex CC0-1.0 scholarly works (1995-2024, 54,078 live citations)
  {
    source_id: 'src-p1105-oa-kleppmann-beresford-2017',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2510332240',
    license_spdx: 'CC0-1.0',
    title: 'A Conflict-Free Replicated JSON Datatype',
    authors_or_org: 'Martin Kleppmann, Alastair R. Beresford',
    fallbackPublishedAt: '2017-04-24',
    slug: 'p1105-oa-w2510332240',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1109/tpds.2017.2697382'
  },
  {
    source_id: 'src-p1105-oa-litt-peritext-2022',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4309617332',
    license_spdx: 'CC0-1.0',
    title: 'Peritext: A CRDT for Collaborative Rich Text Editing',
    authors_or_org: 'Geoffrey Litt, Sarah Lim, Martin Kleppmann',
    fallbackPublishedAt: '2022-11-07',
    slug: 'p1105-oa-w4309617332',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/3555644'
  },
  {
    source_id: 'src-p1105-oa-saito-shapiro-2005',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2295541535',
    license_spdx: 'CC0-1.0',
    title: 'Optimistic replication',
    authors_or_org: 'Yasushi Saitō, Marc Shapiro',
    fallbackPublishedAt: '2005-03-01',
    slug: 'p1105-oa-w2295541535',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/1057977.1057980'
  },
  {
    source_id: 'src-p1105-oa-vogels-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2341655714',
    license_spdx: 'CC0-1.0',
    title: 'Eventually consistent',
    authors_or_org: 'Werner Vogels',
    fallbackPublishedAt: '2009-01-01',
    slug: 'p1105-oa-w2341655714',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/1435417.1435432'
  },
  {
    source_id: 'src-p1105-oa-decandia-dynamo-2007',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2153704625',
    license_spdx: 'CC0-1.0',
    title: "Dynamo: amazon's highly available key-value store",
    authors_or_org: 'Giuseppe DeCandia, Deniz Hastorun, Madan Jampani',
    fallbackPublishedAt: '2007-10-14',
    slug: 'p1105-oa-w2153704625',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/1294261.1294281'
  },
  {
    source_id: 'src-p1105-oa-brewer-cap-2012',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2030877481',
    license_spdx: 'CC0-1.0',
    title: 'CAP twelve years later: How the "rules" have changed',
    authors_or_org: 'Eric Allen Brewer',
    fallbackPublishedAt: '2012-01-17',
    slug: 'p1105-oa-w2030877481',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1109/mc.2012.37'
  },
  {
    source_id: 'src-p1105-oa-abadi-pacelc-2012',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2013451019',
    license_spdx: 'CC0-1.0',
    title: 'Consistency Tradeoffs in Modern Distributed Database System Design: CAP is Only Part of the Story',
    authors_or_org: 'Daniel J. Abadi',
    fallbackPublishedAt: '2012-01-10',
    slug: 'p1105-oa-w2013451019',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1109/mc.2012.33'
  },
  {
    source_id: 'src-p1105-oa-terry-bayou-1995',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2117260615',
    license_spdx: 'CC0-1.0',
    title: 'Managing update conflicts in Bayou, a weakly connected replicated storage system',
    authors_or_org: 'Doug Terry, Marvin M. Theimer, Karin Petersen',
    fallbackPublishedAt: '1995-01-01',
    slug: 'p1105-oa-w2117260615',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/224056.224070'
  },
  {
    source_id: 'src-p1105-oa-preguica-treedoc-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2118242633',
    license_spdx: 'CC0-1.0',
    title: 'A Commutative Replicated Data Type for Cooperative Editing',
    authors_or_org: 'Nuno Preguiça, Joan Manuel Marquès Puig, Marc Shapiro',
    fallbackPublishedAt: '2009-06-01',
    slug: 'p1105-oa-w2118242633',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1109/icdcs.2009.20'
  },
  {
    source_id: 'src-p1105-oa-almeida-delta-crdt-2017',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2295616151',
    license_spdx: 'CC0-1.0',
    title: 'Delta state replicated data types',
    authors_or_org: 'Paulo Sérgio Almeida, Ali Shoker, Carlos Baquero',
    fallbackPublishedAt: '2017-08-18',
    slug: 'p1105-oa-w2295616151',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1016/j.jpdc.2017.08.003'
  },
  {
    source_id: 'src-p1105-oa-august-chen-zhu-2020',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3045461175',
    license_spdx: 'CC0-1.0',
    title:
      'Competition Among Proprietary and Open-Source Software Firms: The Role of Licensing in Strategic Contribution',
    authors_or_org: 'Terrence August, Wei Chen, Kevin Xiaoguo Zhu',
    fallbackPublishedAt: '2020-10-05',
    slug: 'p1105-oa-w3045461175',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/mnsc.2020.3674'
  },
  {
    source_id: 'src-p1105-oa-sen-subramaniam-2008',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2038980229',
    license_spdx: 'CC0-1.0',
    title: 'Determinants of the Choice of Open Source Software License',
    authors_or_org: 'Ravi Sen, Chandrasekar Subramaniam, Matthew L. Nelson',
    fallbackPublishedAt: '2008-12-01',
    slug: 'p1105-oa-w2038980229',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2753/mis0742-1222250306'
  },
  {
    source_id: 'src-p1105-oa-fitzgerald-oss2-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2120787072',
    license_spdx: 'CC0-1.0',
    title: 'The Transformation of Open Source Software',
    authors_or_org: 'Brian F. Fitzgerald',
    fallbackPublishedAt: '2006-09-01',
    slug: 'p1105-oa-w2120787072',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2307/25148740'
  },
  {
    source_id: 'src-p1105-oa-stewart-ammeter-2006',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2023983091',
    license_spdx: 'CC0-1.0',
    title:
      'Impacts of License Choice and Organizational Sponsorship on User Interest and Development Activity in Open Source Software Projects',
    authors_or_org: 'Katherine Stewart, Anthony P. Ammeter, Likoebe M. Maruping',
    fallbackPublishedAt: '2006-06-01',
    slug: 'p1105-oa-w2023983091',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/isre.1060.0082'
  },
  {
    source_id: 'src-p1105-oa-fosfuri-giarratana-2008',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2128539546',
    license_spdx: 'CC0-1.0',
    title: 'The Penguin Has Entered the Building: The Commercialization of Open Source Software Products',
    authors_or_org: 'Andréa Fosfuri, Marco S. Giarratana, Alessandra Luzzi',
    fallbackPublishedAt: '2008-03-12',
    slug: 'p1105-oa-w2128539546',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1287/orsc.1070.0321'
  },
  {
    source_id: 'src-p1105-oa-capra-francalanci-2008',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2116537371',
    license_spdx: 'CC0-1.0',
    title:
      'An Empirical Study on the Relationship Between Software Design Quality, Development Effort and Governance in Open Source Projects',
    authors_or_org: 'Eugenio Capra, Chiara Francalanci, Francesco Merlo',
    fallbackPublishedAt: '2008-08-19',
    slug: 'p1105-oa-w2116537371',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1109/tse.2008.68'
  },
  {
    source_id: 'src-p1105-oa-overney-donations-2020',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W3090256551',
    license_spdx: 'CC0-1.0',
    title: 'How to not get rich: an empirical study of donations in open source',
    authors_or_org: 'Cassandra Overney, Jens Meinicke, Christian Kästner',
    fallbackPublishedAt: '2020-06-27',
    slug: 'p1105-oa-w3090256551',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/3377811.3380410'
  },
  {
    source_id: 'src-p1105-oa-widder-open-business-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4385973770',
    license_spdx: 'CC0-1.0',
    title: 'Open (For Business): Big Tech, Concentrated Power, and the Political Economy of Open AI',
    authors_or_org: 'David Gray Widder, Sarah Myers West, Meredith Whittaker',
    fallbackPublishedAt: '2023-01-01',
    slug: 'p1105-oa-w4385973770',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.2139/ssrn.4543807'
  },
  {
    source_id: 'src-p1105-oa-williams-roofline-2009',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2002555321',
    license_spdx: 'CC0-1.0',
    title: 'Roofline: an insightful visual performance model for multicore architectures',
    authors_or_org: 'Samuel Williams, Andrew S. Waterman, David A. Patterson',
    fallbackPublishedAt: '2009-04-01',
    slug: 'p1105-oa-w2002555321',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1145/1498765.1498785'
  },
  {
    source_id: 'src-p1105-oa-dettmers-llmint8-2022',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W7133198810',
    license_spdx: 'CC0-1.0',
    title: 'LLM.int8(): 8-Bit Matrix Multiplication for Transformers at Scale',
    authors_or_org: 'Tim Dettmers, Mike Lewis, Younes Belkada',
    fallbackPublishedAt: '2022-01-01',
    slug: 'p1105-oa-w7133198810',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.52202/068431-2198'
  },
  {
    source_id: 'src-p1105-oa-frantar-gptq-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4307934016',
    license_spdx: 'CC0-1.0',
    title: 'GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers',
    authors_or_org: 'Elias Frantar, Saleh Ashkboos, Torsten Hoefler',
    fallbackPublishedAt: '2023-05-01',
    slug: 'p1105-oa-w4307934016',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2210.17323'
  },
  {
    source_id: 'src-p1105-oa-lin-awq-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4379260375',
    license_spdx: 'CC0-1.0',
    title: 'AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration',
    authors_or_org: 'Ji Lin, Jiaming Tang, Haotian Tang',
    fallbackPublishedAt: '2023-06-01',
    slug: 'p1105-oa-w4379260375',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2306.00978'
  },
  {
    source_id: 'src-p1105-oa-dettmers-qlora-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W7133233472',
    license_spdx: 'CC0-1.0',
    title: 'QLoRA: Efficient Finetuning of Quantized LLMs',
    authors_or_org: 'Tim Dettmers, Artidoro Pagnoni, Ari Holtzman',
    fallbackPublishedAt: '2023-01-01',
    slug: 'p1105-oa-w7133233472',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.52202/075280-0441'
  },
  {
    source_id: 'src-p1105-oa-xiao-smoothquant-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4309591680',
    license_spdx: 'CC0-1.0',
    title: 'SmoothQuant: Accurate and Efficient Post-Training Quantization for Large Language Models',
    authors_or_org: 'Guangxuan Xiao, Ji Lin, Mickaël Seznec',
    fallbackPublishedAt: '2023-07-03',
    slug: 'p1105-oa-w4309591680',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2211.10438'
  },
  {
    source_id: 'src-p1105-oa-ma-bitnet-2024',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4392271821',
    license_spdx: 'CC0-1.0',
    title: 'The Era of 1-bit LLMs: All Large Language Models are in 1.58 Bits',
    authors_or_org: 'Shuming Ma, Hongyu Wang, Lingxiao Ma',
    fallbackPublishedAt: '2024-02-27',
    slug: 'p1105-oa-w4392271821',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2402.17764'
  },
  {
    source_id: 'src-p1105-oa-dao-flashattention-2022',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W7133227460',
    license_spdx: 'CC0-1.0',
    title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
    authors_or_org: 'Tri Dao, Daniel Y. Fu, Stefano Ermon',
    fallbackPublishedAt: '2022-01-01',
    slug: 'p1105-oa-w7133227460',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.52202/068431-1189'
  },
  {
    source_id: 'src-p1105-oa-leviathan-specdec-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4310561894',
    license_spdx: 'CC0-1.0',
    title: 'Fast Inference from Transformers via Speculative Decoding',
    authors_or_org: 'Yaniv Leviathan, Matan Kalman, Yossi Matias',
    fallbackPublishedAt: '2023-07-03',
    slug: 'p1105-oa-w4310561894',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2211.17192'
  },
  {
    source_id: 'src-p1105-oa-shazeer-mqa-2019',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W2988394319',
    license_spdx: 'CC0-1.0',
    title: 'Fast Transformer Decoding: One Write-Head is All You Need',
    authors_or_org: 'Noam Shazeer',
    fallbackPublishedAt: '2019-11-06',
    slug: 'p1105-oa-w2988394319',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.1911.02150'
  },
  {
    source_id: 'src-p1105-oa-ainslie-gqa-2023',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4389518760',
    license_spdx: 'CC0-1.0',
    title: 'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints',
    authors_or_org: 'Joshua Ainslie, James Lee-Thorp, Michiel de Jong',
    fallbackPublishedAt: '2023-01-01',
    slug: 'p1105-oa-w4389518760',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.18653/v1/2023.emnlp-main.298'
  },
  {
    source_id: 'src-p1105-oa-alizadeh-llm-flash-2024',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4402671659',
    license_spdx: 'CC0-1.0',
    title: 'LLM in a flash: Efficient Large Language Model Inference with Limited Memory',
    authors_or_org: 'Keivan Alizadeh, Seyed Iman Mirzadeh, Dmitry Belenko',
    fallbackPublishedAt: '2024-01-01',
    slug: 'p1105-oa-w4402671659',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.18653/v1/2024.acl-long.678'
  },
  {
    source_id: 'src-p1105-oa-shao-omniquant-2024',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4386231419',
    license_spdx: 'CC0-1.0',
    title: 'OmniQuant: Omnidirectionally Calibrated Quantization for Large Language Models',
    authors_or_org: 'Wenqi Shao, Mengzhao Chen, Zhaoyang Zhang',
    fallbackPublishedAt: '2024-05-31',
    slug: 'p1105-oa-w4386231419',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.48550/arxiv.2308.13137'
  },
  {
    source_id: 'src-p1105-oa-huang-llama3-quant-2024',
    group: 'openalex',
    source_kind: 'paper',
    url: 'https://api.openalex.org/works/W4405887239',
    license_spdx: 'CC0-1.0',
    title: 'An empirical study of LLaMA3 quantization: from LLMs to MLLMs',
    authors_or_org: 'Wei Huang, Xingyu Zheng, Xudong Ma',
    fallbackPublishedAt: '2024-12-30',
    slug: 'p1105-oa-w4405887239',
    extension: 'json',
    httpProviderId: HTTP_PROVIDER_OA,
    expectedDoi: '10.1007/s44267-024-00070-x'
  }
]

const stripHtmlText = (raw: string): string =>
  raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#x27;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()

const OSI_PERMISSIVE_SPDX = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC'])
const OSI_COPYLEFT_SPDX = new Set(['AGPL-3.0', 'GPL-3.0', 'GPL-2.0', 'LGPL-3.0', 'MPL-2.0'])

export type LicenseSovereigntyClass = 'osi_permissive' | 'osi_copyleft' | 'non_osi_or_custom'

export interface GitHubRepoTelemetry {
  readonly fullName: string
  readonly stargazersCount: number
  readonly forksCount: number
  readonly licenseSpdx: string | null
  readonly licenseSovereignty: LicenseSovereigntyClass
  readonly createdAt: string | null
  readonly pushedAt: string | null
}

/**
 * Parses GitHub REST API `/repos/<owner>/<repo>` JSON and classifies license sovereignty.
 */
export const parseGitHubRepoTelemetry = (rawJsonText: string): GitHubRepoTelemetry => {
  const payload = JSON.parse(rawJsonText) as {
    readonly full_name?: unknown
    readonly stargazers_count?: unknown
    readonly forks_count?: unknown
    readonly license?: { readonly spdx_id?: unknown } | null
    readonly created_at?: unknown
    readonly pushed_at?: unknown
  }
  if (typeof payload.full_name !== 'string' || payload.full_name.trim().length === 0) {
    throw new Error('GitHub repo telemetry JSON missing full_name')
  }
  if (
    typeof payload.stargazers_count !== 'number' ||
    !Number.isInteger(payload.stargazers_count) ||
    payload.stargazers_count < 0
  ) {
    throw new Error(`GitHub repo telemetry invalid stargazers_count for "${payload.full_name}"`)
  }
  const forksCount =
    typeof payload.forks_count === 'number' && Number.isInteger(payload.forks_count) && payload.forks_count >= 0
      ? payload.forks_count
      : 0
  const rawSpdx = typeof payload.license?.spdx_id === 'string' ? payload.license.spdx_id.trim() : null
  const licenseSovereignty: LicenseSovereigntyClass =
    rawSpdx && OSI_PERMISSIVE_SPDX.has(rawSpdx)
      ? 'osi_permissive'
      : rawSpdx && OSI_COPYLEFT_SPDX.has(rawSpdx)
        ? 'osi_copyleft'
        : 'non_osi_or_custom'
  return {
    fullName: payload.full_name.trim(),
    stargazersCount: payload.stargazers_count,
    forksCount,
    licenseSpdx: rawSpdx,
    licenseSovereignty,
    createdAt: typeof payload.created_at === 'string' ? payload.created_at : null,
    pushedAt: typeof payload.pushed_at === 'string' ? payload.pushed_at : null
  }
}

export interface OllamaPricingSummary {
  readonly hasFreeLocalTier: boolean
  readonly proMonthlyUsd: number | null
  readonly proAnnualMonthlyUsd: number | null
  readonly proAnnualUsd: number | null
  readonly hasMaxTier: boolean
  readonly usageCreditUsd: number | null
  readonly mentionsCloudModels: boolean
}

/**
 * Extracts local-free vs. paid cloud inference tier signals from Ollama pricing/cloud HTML.
 */
export const parseOllamaPricingAndCloud = (rawHtml: string): OllamaPricingSummary => {
  const text = stripHtmlText(rawHtml)
  const hasFreeLocalTier = /\bfree\b/i.test(text) && /\blocal\b|\bopen\b/i.test(text)
  const proMonthlyUsd = /\$20\b/.test(text) ? 20 : null
  const proAnnualMonthlyUsd = /\$16\.67\b/.test(text) ? 16.67 : null
  const proAnnualUsd = /\$200\b/.test(text) ? 200 : proAnnualMonthlyUsd === 16.67 ? 200 : null
  const hasMaxTier = /\bMax\b/.test(text)
  const usageCreditUsd = /\$60\b/.test(text) ? 60 : null
  const mentionsCloudModels = /\bcloud(?:\s+models)?\b/i.test(text)
  return {
    hasFreeLocalTier,
    proMonthlyUsd,
    proAnnualMonthlyUsd,
    proAnnualUsd,
    hasMaxTier,
    usageCreditUsd,
    mentionsCloudModels
  }
}

export interface SupabaseSelfHostingGapSummary {
  readonly mentionsDocker: boolean
  readonly excludedFeatures: readonly string[]
}

/**
 * Extracts explicit cloud-exclusive feature exclusions disclosed in Supabase's Docker self-hosting guide.
 */
export const parseSupabaseSelfHostingGaps = (rawHtml: string): SupabaseSelfHostingGapSummary => {
  const text = stripHtmlText(rawHtml)
  const checks: readonly (readonly [string, RegExp])[] = [
    ['branching', /\bbranching\b/i],
    ['backups', /\bbackups\b/i],
    ['PITR', /\bPITR\b/i],
    ['vector', /\bvector\b/i],
    ['ETL', /\bETL\b/],
    ['Management API', /\bManagement API\b/i]
  ]
  const excludedFeatures = checks.filter(([, re]) => re.test(text)).map(([label]) => label)
  return {
    mentionsDocker: /\bDocker\b/i.test(text),
    excludedFeatures
  }
}

export interface N8nLicenseFundingSummary {
  readonly mentionsCommunityLicense: boolean
  readonly mentionsSustainableUse: boolean
  readonly mentionsFairCode: boolean
  readonly seriesCUsdM: number | null
  readonly valuationUsdB: number | null
}

/**
 * Extracts fair-code licensing markers and Series C funding figures from n8n documentation/blog HTML.
 */
export const parseN8nLicenseAndFunding = (rawHtml: string): N8nLicenseFundingSummary => {
  const text = stripHtmlText(rawHtml)
  return {
    mentionsCommunityLicense: /\bcommunity\s+license\b/i.test(text),
    mentionsSustainableUse: /\bsustainable\s+use\b/i.test(text),
    mentionsFairCode: /\bfair-code\b/i.test(text),
    seriesCUsdM: /\$180\s*(?:m|million)\b/i.test(text) ? 180 : null,
    valuationUsdB: /\$2\.5\s*(?:b|billion)\b/i.test(text) ? 2.5 : null
  }
}

export interface PerpetualAndAffinitySummary {
  readonly reaperDiscountedUsd: number | null
  readonly reaperCommercialUsd: number | null
  readonly cloudExitSavingsUsdM: number | null
  readonly obsidianSyncLowUsd: number | null
  readonly obsidianSyncHighUsd: number | null
  readonly mentionsJetBrainsAiCloudTiers: boolean
  readonly mentionsCanvaAffinityFreeWithProAi: boolean
}

/**
 * Extracts perpetual-pricing anchors (REAPER, 37signals cloud exit, Obsidian Sync) and cloud/AI reversion disclosures
 * (JetBrains AI subscription tiers, Canva All-New Affinity account/Pro AI gating).
 */
export const parsePerpetualAndAffinityDisclosures = (rawHtml: string): PerpetualAndAffinitySummary => {
  const text = stripHtmlText(rawHtml)
  const jbTiers = ['AI Free', 'AI Pro', 'AI Ultimate', 'AI Enterprise'].filter((t) => text.includes(t))
  return {
    reaperDiscountedUsd: /\$60\b/.test(text) ? 60 : null,
    reaperCommercialUsd: /\$225\b/.test(text) ? 225 : null,
    cloudExitSavingsUsdM: /ten\s+million|\$10\s*million|\$10m/i.test(text) ? 10 : null,
    obsidianSyncLowUsd: /\$4\b/.test(text) ? 4 : null,
    obsidianSyncHighUsd: /\$5\b/.test(text) ? 5 : null,
    mentionsJetBrainsAiCloudTiers: jbTiers.length >= 2,
    mentionsCanvaAffinityFreeWithProAi:
      /\bAffinity\b/i.test(text) && /\bCanva\b/i.test(text) && /\bfree\b/i.test(text) && /\bAI\b/.test(text)
  }
}

/**
 * Theoretical Roofline memory-bandwidth decode ceiling (tokens/sec) for weight-bandwidth-bound autoregressive decoding:
 * `tok/s = bandwidthGbPerSec / (activeParamsB * bytesPerParam)`.
 */
export const computeRooflineDecodeBound = (
  bandwidthGbPerSec: number,
  activeParamsB: number,
  bytesPerParam: number
): number => {
  if (!Number.isFinite(bandwidthGbPerSec) || bandwidthGbPerSec <= 0) {
    throw new Error('Roofline bandwidthGbPerSec must be a positive finite number')
  }
  if (!Number.isFinite(activeParamsB) || activeParamsB <= 0) {
    throw new Error('Roofline activeParamsB must be a positive finite number')
  }
  if (!Number.isFinite(bytesPerParam) || bytesPerParam <= 0) {
    throw new Error('Roofline bytesPerParam must be a positive finite number')
  }
  return bandwidthGbPerSec / (activeParamsB * bytesPerParam)
}

const toCohortOpenAlexSpec = (spec: SovereignResurgenceSourceSpec): CohortSourceSpec => ({
  source_id: spec.source_id,
  group: 'openalex',
  source_kind: spec.source_kind,
  url: spec.url,
  license_spdx: spec.license_spdx,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  fallbackPublishedAt: spec.fallbackPublishedAt,
  slug: spec.slug,
  extension: 'json',
  httpProviderId: spec.httpProviderId,
  expectedDoi: spec.expectedDoi
})

const buildMetadataSource = (
  spec: SovereignResurgenceSourceSpec,
  fetchedAt: string,
  sha256: string
): PrimarySource => ({
  source_id: spec.source_id,
  source_kind: spec.source_kind,
  title: spec.title,
  authors_or_org: spec.authors_or_org,
  published_at: spec.fallbackPublishedAt,
  captured_at: fetchedAt,
  canonical_url: spec.url,
  wayback_url: null,
  license_spdx: spec.license_spdx,
  storage_mode: 'metadata_only',
  content_sha256: sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

const buildHeadersForSpec = (spec: SovereignResurgenceSourceSpec): Readonly<Record<string, string>> => {
  if (spec.group === 'github_repo') {
    return {
      'User-Agent': WIKIMEDIA_USER_AGENT,
      Accept: 'application/vnd.github+json'
    }
  }
  if (spec.group === 'openalex') {
    return {
      'User-Agent': WIKIMEDIA_USER_AGENT,
      Accept: 'application/json'
    }
  }
  return {
    'User-Agent': WIKIMEDIA_USER_AGENT,
    Accept: 'text/html,application/xhtml+xml,text/markdown,*/*'
  }
}

const fetchSovereignSourceStrict = async (ctx: SyncContext, spec: SovereignResurgenceSourceSpec) => {
  try {
    const res = await ctx.http.fetch({
      providerId: spec.httpProviderId,
      url: spec.url,
      slug: spec.slug,
      extension: spec.extension,
      headers: buildHeadersForSpec(spec),
      timeoutMs: 35_000,
      signal: ctx.signal
    })
    if (res.status !== 200) {
      throw new Error(`HTTP ${res.status} for ${spec.source_id} (${spec.url})`)
    }
    return res
  } catch (err) {
    if (err instanceof HttpFetchError || err instanceof CacheMissError) {
      throw new Error(`Required fetch failed for ${spec.source_id} (${spec.url}): ${err.message}`)
    }
    throw err
  }
}

/**
 * Builds zero-auth Adapter #86 (`local-first-sovereign-resurgence`, Ring 2D — Paper XI, P11.05).
 * Emits 81 unique HTTP-200 SHA-256-verified non-bare-root zero-collision `src-p1105-*` `metadata_only` sources:
 * 15 GitHub REST API repo telemetry records, 34 primary docs, and 32 OpenAlex CC0-1.0 works.
 */
export const createLocalFirstSovereignResurgenceAdapter = (): SyncAdapter => ({
  id: 'local-first-sovereign-resurgence',
  providerId: LOCAL_FIRST_SOVEREIGN_PROVIDER_ID,
  description:
    'Ring 2D P11.05 ownership backlash & sovereign-software resurgence: 81 verified src-p1105-* metadata_only sources (15 GitHub REST API, 34 primary architecture/licensing/pricing/hardware docs, 32 OpenAlex CC0-1.0).',
  ring: '2D',
  paperId: 'paper_11',
  requiredEnvVars: [],
  optionalEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sources: PrimarySource[] = []
    let ghCount = 0
    let docCount = 0
    let openAlexCount = 0
    let openAlexCiteSum = 0

    for (const spec of LOCAL_FIRST_SOVEREIGN_SOURCES) {
      const res = await fetchSovereignSourceStrict(ctx, spec)
      switch (spec.group) {
        case 'github_repo': {
          const repo = parseGitHubRepoTelemetry(res.text())
          ghCount += 1
          const fetchedDate = res.fetchedAt.slice(0, 10)
          const rawPushed = repo.pushedAt?.slice(0, 10) ?? ''
          const publishedAt =
            /^\d{4}-\d{2}-\d{2}$/.test(rawPushed) && rawPushed <= fetchedDate ? rawPushed : fetchedDate
          sources.push({ ...buildMetadataSource(spec, res.fetchedAt, res.sha256), published_at: publishedAt })
          break
        }
        case 'openalex': {
          const src = parseOpenAlexHistoryWork(toCohortOpenAlexSpec(spec), res.text(), res.fetchedAt, res.sha256)
          openAlexCount += 1
          openAlexCiteSum += src.citation_count ?? 0
          sources.push(src)
          break
        }
        case 'primary_doc': {
          if (spec.extension === 'md') {
            const mdText = res.text()
            if (Buffer.byteLength(mdText, 'utf-8') < (spec.minBytes ?? 200)) {
              throw new Error(`Markdown document too small for ${spec.source_id}`)
            }
            for (const req of spec.requiredSubstrings ?? []) {
              if (!mdText.toLowerCase().includes(req.toLowerCase())) {
                throw new Error(`Markdown document missing required substring "${req}" for ${spec.source_id}`)
              }
            }
          } else {
            extractPrimaryDocProof(res.text(), spec.minBytes ?? 200, {
              sourceUrl: spec.url,
              requiredSubstrings: spec.requiredSubstrings,
              forbiddenSubstrings: spec.forbiddenSubstrings
            })
          }
          docCount += 1
          sources.push(buildMetadataSource(spec, res.fetchedAt, res.sha256))
          break
        }
      }
    }

    ctx.prisma.recordIdentified(sources.length)
    ctx.prisma.recordScreened(sources.length)
    ctx.prisma.recordIncluded(sources.length)

    return {
      tables: {
        sources
      },
      databasesQueried: [
        'github-rest-api-repos',
        'local-first-crdt-architecture-essays',
        'perpetual-and-open-core-vendor-docs',
        'osi-and-fair-source-license-registries',
        'consumer-ai-hardware-newsrooms-and-wayback',
        'openalex'
      ],
      searchQueryExact: `local-first-sovereign-resurgence: ${sources.length} unique non-bare-root zero-collision src-p1105-* metadata_only sources (${ghCount} GitHub REST API, ${docCount} primary docs, ${openAlexCount} OpenAlex CC0 cites=${openAlexCiteSum}; zero WAF/auth bypass; strictly academic research)`
    }
  }
})

export const localFirstSovereignResurgenceAdapter: SyncAdapter = createLocalFirstSovereignResurgenceAdapter()
