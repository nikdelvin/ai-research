import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CanonicalRow, loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'

export const RING1B_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

/**
 * Exact dedicated primary URLs replacing earlier Grade-D bare-root homepage placeholders.
 */
export const RING1B_CANONICAL_URL_UPGRADES: Readonly<Record<string, string>> = {
  'src-deezer-ai-music-uploads-2025-2026':
    'https://newsroom-deezer.com/2026/07/ai-music-exceeds-50-percent-daily-uploads-deezer/',
  'src-e2-academic-publisher-deals-wiley-tf-2024-2025':
    'https://www.informa.com/globalassets/documents/investor-relations/2024/informa-plc---market-update.pdf',
  'src-e2-amazon-nyt-licensing-2025':
    'https://investors.nytco.com/news-and-events/press-releases/news-details/2025/The-New-York-Times-Company-and-Amazon-Announce-Licensing-Agreement--2025-cYgtzu69ot/default.aspx',
  'src-e3-afm-v-umg-wmg-ai-licensing-2026':
    'https://www.afm.org/en/2026/08/summary-of-the-afm-v-universal-warner-and-atlantic-new-use-litigation/',
  'src-e3-ani-v-openai-delhi-hc-2024-2026':
    'https://www.azbpartners.com/bank/copyright-puts-ai-on-trial-key-takeaways-from-ani-v-openai/',
  'src-e3-china-beijing-guangzhou-ai-copyright-2024-2025':
    'https://intellectual-property-helpdesk.ec.europa.eu/news-events/news/ultraman-ai-case-china-defining-copyright-liability-generative-ai-providers-2025-02-18_en',
  'src-e3-disney-universal-v-midjourney-2025-2026':
    'https://dockets.justia.com/docket/california/cacdce/2:2025cv05275/973999',
  'src-e3-getty-v-stability-uk-2025-2026':
    'https://www.judiciary.uk/wp-content/uploads/2025/11/Getty-Images-v-Stability-AI.pdf',
  'src-wave3-anthropic-zdr-efs-privacy-2025-2026':
    'https://privacy.anthropic.com/en/articles/7996868-is-my-data-used-for-model-training',
  'src-scolary-tools-2026': 'https://scolary.com/category/exploring'
}

/**
 * Permissive-licensed Ring 1B Markdown artifacts eligible for verbatim `full_markdown_snapshot` mirroring
 * under `content/sources/open-cards/` (100% Pass 4a disk SHA-256 verified).
 */
export const RING1B_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {
  'src-hf-dataset-allenai-dolma': 'https://huggingface.co/datasets/allenai/dolma/raw/main/README.md',
  'src-hf-dataset-allenai-pes2o': 'https://huggingface.co/datasets/allenai/peS2o/raw/main/README.md',
  'src-hf-dataset-common-pile-comma-v01':
    'https://huggingface.co/datasets/common-pile/comma_v0.1_training_dataset/raw/main/README.md',
  'src-hf-dataset-allenai-c4': 'https://huggingface.co/datasets/allenai/c4/raw/main/README.md',
  'src-hf-dataset-tiiuae-falcon-refinedweb':
    'https://huggingface.co/datasets/tiiuae/falcon-refinedweb/raw/main/README.md',
  'src-hf-dataset-open-web-math': 'https://huggingface.co/datasets/open-web-math/open-web-math/raw/main/README.md',
  'src-hf-dataset-llm360-txt360': 'https://huggingface.co/datasets/LLM360/TxT360/raw/main/README.md',
  'src-hf-dataset-huggingfacetb-finemath': 'https://huggingface.co/datasets/HuggingFaceTB/finemath/raw/main/README.md',
  'src-hf-dataset-huggingfacefw-finepdfs': 'https://huggingface.co/datasets/HuggingFaceFW/finepdfs/raw/main/README.md',
  'src-hf-dataset-pleias-common-corpus': 'https://huggingface.co/datasets/PleIAs/common_corpus/raw/main/README.md',
  'src-hf-dataset-redpajama-v1':
    'https://huggingface.co/datasets/togethercomputer/RedPajama-Data-1T/raw/main/README.md',
  'src-cloudflare-radar-yir-2026': 'https://radar.cloudflare.com/year-in-review/2026.md'
}

/**
 * Sources whose `content_sha256` is legitimately computed by a multi-endpoint Phase 3 ingestion adapter
 * from multiple real `.cache/raw/` files (never overwrite or null these deterministic composite hashes).
 */
export const MULTI_FILE_ADAPTER_SOURCE_IDS: ReadonlySet<string> = new Set([
  'src-openalex-field-supply-2026',
  'src-core-data-providers-2026',
  'src-scolary-tools-2026',
  'src-preprint-biobanks-snapshot-2026',
  'src-software-heritage-counters-2026',
  'src-github-public-scale-2026',
  'src-stack-exchange-qa-collapse-2026',
  'src-common-crawl-statistics-2026',
  'src-dpi-data-summaries-2026',
  'src-dpi-consent-in-crisis-2024',
  'src-cloudflare-radar-yir-2026',
  'src-c2pa-conformance-list-2026',
  'src-internet-archive-solr-stats-2026',
  'src-oclc-worldcat-stats-2026',
  'src-project-gutenberg-catalog-2026',
  'src-hathitrust-collection-stats-2026',
  'src-annas-archive-public-record-2026'
])

const CHALLENGE_HTML_RE =
  /(just a moment\.\.\.|cf-browser-verification|making sure you're not a bot|checking your browser|enable javascript and cookies|captcha|access denied|attention required!\s*\|\s*cloudflare|awsWafCookieDomainList|gokuProps|aliyun_waf_aa|bm-verify=)/i

export const isChallengeHtml = (bodyPrefix: string): boolean => CHALLENGE_HTML_RE.test(bodyPrefix)

const ARXIV_ABS_RE = /arxiv\.org\/(?:abs|html|pdf)\/(\d{4}\.\d{4,5})/i

interface OpenAlexWorkResponse {
  readonly cited_by_count?: number | null
  readonly publication_year?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
}

const collectRealCachedShas = (rootDir: string): ReadonlySet<string> => {
  const shas = new Set<string>()
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
      } else if (!entry.endsWith('.meta.json')) {
        shas.add(sha256Hex(readFileSync(full)))
      }
    }
  }
  walk(join(rootDir, '.cache', 'raw'))
  walk(join(rootDir, 'content', 'sources'))
  return shas
}

const isRing1bPolicyEvent = (row: CanonicalRow): boolean =>
  row.category === 'copyright_ruling' ||
  (typeof row.content_modality === 'string' && row.content_modality !== 'infrastructure_non_ip')

const NON_RING1B_SOCIOLOGY_METRICS: ReadonlySet<string> = new Set([
  'entry_level_white_collar_hiring_share_pct',
  'tertiary_stem_grad_ratio',
  'deepfake_fraud_incident_share_pct',
  'kyc_biometric_bypass_rate_pct',
  'spear_phishing_click_rate_pct',
  'autonomous_uav_annual_production_count'
])

const isRing1bSociologyIndicator = (row: CanonicalRow): boolean =>
  typeof row.metric_name === 'string' && !NON_RING1B_SOCIOLOGY_METRICS.has(row.metric_name)

export const computePhase3SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()
  const collect = (table: Parameters<typeof loadCanonicalTable>[1], col: string): void => {
    for (const row of loadCanonicalTable(rootDir, table)) {
      const val = row[col]
      if (typeof val === 'string' && val.length > 0) ids.add(val)
    }
  }
  collect('openalex_field_stats', 'source_id')
  collect('common_crawl_stats', 'source_id')
  collect('open_corpus_mixes', 'source_id')
  collect('field_token_stock', 'source_id_citation')
  collect('usage_evidence', 'source_id_citation')
  for (const row of loadCanonicalTable(rootDir, 'policy_social_events')) {
    if (!isRing1bPolicyEvent(row)) continue
    const val = row.source_id
    if (typeof val === 'string' && val.length > 0) ids.add(val)
  }
  for (const row of loadCanonicalTable(rootDir, 'sociology_indicators')) {
    if (!isRing1bSociologyIndicator(row)) continue
    const val = row.source_id
    if (typeof val === 'string' && val.length > 0) ids.add(val)
  }

  const sourceKindById = new Map<string, string>()
  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    if (typeof row.source_id === 'string' && typeof row.source_kind === 'string') {
      sourceKindById.set(row.source_id, row.source_kind)
    }
  }
  for (const finding of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    const stepId = typeof finding.step_id === 'string' ? finding.step_id : ''
    if (!stepId.startsWith('P3.')) continue
    const sids = Array.isArray(finding.source_ids) ? finding.source_ids : []
    for (const s of sids) {
      if (typeof s === 'string' && sourceKindById.get(s) !== 'dataset') {
        ids.add(s)
      }
    }
  }

  const prefixRe =
    /^src-(wave3|e2|e3|e4|lit|slop|core|scolary|swh|se|cc|dpi|cf|c2pa|bib|open-corpora|corpus|hf-dataset|ahrefs|deezer|pew|amazon-kdp|imperva|cloudflare|common-crawl|openalex|preprint|github|software-heritage|stack-exchange|oclc|internet-archive|project-gutenberg|hathitrust|annas-archive)-/
  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (prefixRe.test(sid) || sid === 'src-arxiv-2404-07972') {
      ids.add(sid)
    }
  }
  return ids
}

export const computeVelocityFromOpenAlex = (work: OpenAlexWorkResponse): number | null => {
  const total = typeof work.cited_by_count === 'number' && work.cited_by_count >= 0 ? work.cited_by_count : null
  if (total === null) return null
  const byYear = (work.counts_by_year ?? [])
    .filter((y) => typeof y.year === 'number' && typeof y.cited_by_count === 'number')
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
  const recent = byYear.slice(0, 2)
  if (recent.length > 0) {
    const avg = recent.reduce((acc, item) => acc + (item.cited_by_count ?? 0), 0) / recent.length
    return Math.round(avg * 10) / 10
  }
  const pubYear = typeof work.publication_year === 'number' ? work.publication_year : 2024
  const span = Math.max(1, 2026 - pubYear)
  return Math.round((total / span) * 10) / 10
}

interface SourceReferenceCounts {
  readonly usageEvidence: readonly CanonicalRow[]
  readonly policyEvents: readonly CanonicalRow[]
  readonly corpusMixes: readonly CanonicalRow[]
  readonly fieldTokenStock: readonly CanonicalRow[]
  readonly sociologyIndicators: readonly CanonicalRow[]
  readonly openAlexFieldStatsCount: number
  readonly commonCrawlStatsCount: number
  readonly coreProvidersCount: number
  readonly scolaryToolsCount: number
  readonly milestones: readonly CanonicalRow[]
  readonly findings: readonly CanonicalRow[]
  readonly mechanisms: readonly CanonicalRow[]
}

const renderRing1bDigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: SourceReferenceCounts
}): string => {
  const { source, captureNote, refs } = params
  const lines: string[] = [
    `# ${source.title}`,
    '',
    '> **Provenance Notice**: Original factual analytical digest generated deterministically by `ring1b-cards` (`storage_mode: structured_digest_only`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.',
    '',
    '## Source Metadata',
    '',
    `| Field | Value |`,
    `| :--- | :--- |`,
    `| **Source ID** | \`${source.source_id}\` |`,
    `| **Kind** | \`${source.source_kind}\` |`,
    `| **Authors / Organization** | ${source.authors_or_org.replace(/\|/g, '\\|')} |`,
    `| **Published** | \`${source.published_at}\` |`,
    `| **Captured** | \`${source.captured_at}\` |`,
    `| **Canonical URL** | ${source.canonical_url} |`,
    `| **License SPDX** | \`${source.license_spdx}\` |`,
    `| **Storage Mode** | \`${source.storage_mode}\` |`,
    `| **Content SHA-256** | ${source.content_sha256 ? `\`${source.content_sha256}\`` : '`null` (live capture unavailable or WAF-gated; never bypassed)'} |`,
    `| **Capture Verification** | ${captureNote} |`,
    `| **Citations / Velocity** | ${source.citation_count !== null ? `${source.citation_count.toLocaleString('en-US')} total (${source.citation_velocity_per_yr ?? 'n/a'}/yr via OpenAlex CC0)` : 'N/A (non-paper or unindexed)'} |`,
    ''
  ]

  const totalRefs =
    refs.usageEvidence.length +
    refs.policyEvents.length +
    refs.corpusMixes.length +
    refs.fieldTokenStock.length +
    refs.sociologyIndicators.length +
    refs.openAlexFieldStatsCount +
    refs.commonCrawlStatsCount +
    refs.coreProvidersCount +
    refs.scolaryToolsCount +
    refs.milestones.length +
    refs.findings.length +
    refs.mechanisms.length

  const parts: string[] = [
    `usage_evidence: \`${refs.usageEvidence.length}\``,
    `policy_social_events: \`${refs.policyEvents.length}\``,
    `open_corpus_mixes: \`${refs.corpusMixes.length}\``,
    `field_token_stock: \`${refs.fieldTokenStock.length}\``,
    `sociology_indicators: \`${refs.sociologyIndicators.length}\``
  ]
  if (refs.openAlexFieldStatsCount > 0) parts.push(`openalex_field_stats: \`${refs.openAlexFieldStatsCount}\``)
  if (refs.commonCrawlStatsCount > 0) parts.push(`common_crawl_stats: \`${refs.commonCrawlStatsCount}\``)
  if (refs.coreProvidersCount > 0) parts.push(`core_data_providers: \`${refs.coreProvidersCount}\``)
  if (refs.scolaryToolsCount > 0) parts.push(`scolary_tools: \`${refs.scolaryToolsCount}\``)
  if (refs.milestones.length > 0) parts.push(`milestones: \`${refs.milestones.length}\``)
  if (refs.findings.length > 0) parts.push(`synthesis_findings: \`${refs.findings.length}\``)
  if (refs.mechanisms.length > 0) parts.push(`cross_ring_mechanisms: \`${refs.mechanisms.length}\``)

  lines.push('## Linked Ring 1B Canonical Observations', '')
  lines.push(`- **Total Linked Rows**: \`${totalRefs}\` (${parts.join(', ')})`)

  if (refs.usageEvidence.length > 0) {
    lines.push('', '### Training Usage Evidence (`usage_evidence`)', '')
    for (const r of refs.usageEvidence.slice(0, 12)) {
      lines.push(
        `- \`${String(r.evidence_id)}\` (\`${String(r.evidence_tier)}\`, \`${String(r.org_id)}\` -> \`${String(r.source_id)}\`): ${String(r.verification_notes ?? '').slice(0, 220)}`
      )
    }
  }

  if (refs.policyEvents.length > 0) {
    lines.push('', '### Copyright & Regulatory Milestones (`policy_social_events`)', '')
    for (const r of refs.policyEvents.slice(0, 12)) {
      lines.push(
        `- \`${String(r.date)}\` \`${String(r.country_iso2)}\` (\`${String(r.docket_or_statute_id ?? 'statute')}\`, \`${String(r.legal_posture ?? r.category)}\`): ${String(r.summary ?? '').slice(0, 220)}`
      )
    }
  }

  if (refs.corpusMixes.length > 0) {
    const corpora = Array.from(new Set(refs.corpusMixes.map((r) => String(r.corpus_id)))).sort()
    lines.push('', '### Open Corpus Mixes (`open_corpus_mixes`)', '')
    lines.push(
      `- Covers \`${refs.corpusMixes.length}\` E1 composition rows across corpora: ${corpora.map((c) => `\`${c}\``).join(', ')}.`
    )
  }

  if (refs.fieldTokenStock.length > 0) {
    const fields = Array.from(new Set(refs.fieldTokenStock.map((r) => String(r.field_id)))).sort()
    lines.push('', '### Field Token Stock (`field_token_stock`)', '')
    lines.push(
      `- Anchors \`${refs.fieldTokenStock.length}\` calibrated stock rows across \`${fields.length}\` scientific field(s).`
    )
  }

  if (refs.sociologyIndicators.length > 0) {
    const metrics = Array.from(new Set(refs.sociologyIndicators.map((r) => String(r.metric_name)))).sort()
    lines.push('', '### Web / Bot / Slopification Indicators (`sociology_indicators`)', '')
    lines.push(
      `- Anchors \`${refs.sociologyIndicators.length}\` indicator rows across metrics: ${metrics.map((m) => `\`${m}\``).join(', ')}.`
    )
  }

  if (refs.openAlexFieldStatsCount > 0) {
    lines.push('', '### OpenAlex Field Supply Census (`openalex_field_stats`)', '')
    lines.push(`- Anchors \`${refs.openAlexFieldStatsCount}\` longitudinal OpenAlex field-supply rows.`)
  }

  if (refs.commonCrawlStatsCount > 0) {
    lines.push('', '### Common Crawl Longitudinal Archive Census (`common_crawl_stats`)', '')
    lines.push(`- Anchors \`${refs.commonCrawlStatsCount}\` official crawl-archive statistics rows.`)
  }

  if (refs.coreProvidersCount > 0) {
    lines.push('', '### CORE Institutional & OJS Directory (`core_data_providers`)', '')
    lines.push(`- Anchors all \`${refs.coreProvidersCount.toLocaleString('en-US')}\` CORE data provider records.`)
  }

  if (refs.scolaryToolsCount > 0) {
    lines.push('', '### Scolary Scholarly Tool Directory (`scolary_tools`)', '')
    lines.push(`- Anchors all \`${refs.scolaryToolsCount}\` deduplicated scholarly workflow tools.`)
  }

  if (refs.milestones.length > 0) {
    lines.push('', '### Timeline Milestones (`milestones`)', '')
    for (const r of refs.milestones.slice(0, 8)) {
      lines.push(`- \`${String(r.date)}\` \`${String(r.event_id)}\`: ${String(r.title ?? '').slice(0, 180)}`)
    }
  }

  if (refs.findings.length > 0) {
    lines.push('', '### Paper VIII Synthesis Findings (`synthesis_findings`)', '')
    for (const r of refs.findings.slice(0, 8)) {
      lines.push(
        `- \`${String(r.finding_id)}\` (\`${String(r.step_id)}\`, \`${String(r.evidence_tier)}\`): ${String(r.title ?? '').slice(0, 200)}`
      )
    }
  }

  if (refs.mechanisms.length > 0) {
    lines.push('', '### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)', '')
    for (const r of refs.mechanisms.slice(0, 8)) {
      lines.push(`- \`${String(r.id)}\` (\`${String(r.empirical_status)}\`): ${String(r.name ?? '').slice(0, 180)}`)
    }
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

export const createRing1bCardsAdapter = (): SyncAdapter => ({
  id: 'ring1b-cards',
  providerId: 'ring1b-cards',
  description:
    'Ring 1B 100% Source Provenance, Verbatim Permissive Open-Cards, Analytical Digests, Live SHA-256 Verification & OpenAlex Paper Citations',
  ring: '1B',
  paperId: 'paper_2',
  run: async (ctx: SyncContext) => {
    const phase3Ids = computePhase3SourceIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const realCachedShas = collectRealCachedShas(ctx.rootDir)

    const usageBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'usage_evidence')) {
      const k = String(row.source_id_citation ?? '')
      if (!usageBySrc.has(k)) usageBySrc.set(k, [])
      usageBySrc.get(k)?.push(row)
    }
    const policyBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'policy_social_events')) {
      if (!isRing1bPolicyEvent(row)) continue
      const k = String(row.source_id ?? '')
      if (!policyBySrc.has(k)) policyBySrc.set(k, [])
      policyBySrc.get(k)?.push(row)
    }
    const mixBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'open_corpus_mixes')) {
      const k = String(row.source_id ?? '')
      if (!mixBySrc.has(k)) mixBySrc.set(k, [])
      mixBySrc.get(k)?.push(row)
    }
    const ftsBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'field_token_stock')) {
      const k = String(row.source_id_citation ?? '')
      if (!ftsBySrc.has(k)) ftsBySrc.set(k, [])
      ftsBySrc.get(k)?.push(row)
    }
    const socBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'sociology_indicators')) {
      if (!isRing1bSociologyIndicator(row)) continue
      const k = String(row.source_id ?? '')
      if (!socBySrc.has(k)) socBySrc.set(k, [])
      socBySrc.get(k)?.push(row)
    }
    const oaCountBySrc = new Map<string, number>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'openalex_field_stats')) {
      const k = String(row.source_id ?? '')
      oaCountBySrc.set(k, (oaCountBySrc.get(k) ?? 0) + 1)
    }
    const ccCountBySrc = new Map<string, number>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'common_crawl_stats')) {
      const k = String(row.source_id ?? '')
      ccCountBySrc.set(k, (ccCountBySrc.get(k) ?? 0) + 1)
    }
    const coreTotalCount = loadCanonicalTable(ctx.rootDir, 'core_data_providers').length
    const scolaryTotalCount = loadCanonicalTable(ctx.rootDir, 'scolary_tools').length
    const milestonesBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'milestones')) {
      const k = String(row.source_id ?? '')
      if (!milestonesBySrc.has(k)) milestonesBySrc.set(k, [])
      milestonesBySrc.get(k)?.push(row)
    }
    const findingsBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'synthesis_findings')) {
      const sids = Array.isArray(row.source_ids) ? row.source_ids : []
      for (const sid of sids) {
        if (typeof sid !== 'string') continue
        if (!findingsBySrc.has(sid)) findingsBySrc.set(sid, [])
        findingsBySrc.get(sid)?.push(row)
      }
    }
    const mechsBySrc = new Map<string, CanonicalRow[]>()
    for (const row of loadCanonicalTable(ctx.rootDir, 'cross_ring_mechanisms')) {
      const sids = Array.isArray(row.source_ids) ? row.source_ids : []
      for (const sid of sids) {
        if (typeof sid !== 'string') continue
        if (!mechsBySrc.has(sid)) mechsBySrc.set(sid, [])
        mechsBySrc.get(sid)?.push(row)
      }
    }

    const targets = canonicalSources.filter((s) => phase3Ids.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': RING1B_CARDS_USER_AGENT }

    for (const src of targets) {
      // Preserve Phase 2 model-card sources that already have valid local_path + citations
      const existingLocalOk =
        typeof src.local_path === 'string' && src.local_path.length > 0 && existsSync(join(ctx.rootDir, src.local_path))
      const isPhase2ModelSource =
        src.source_id.startsWith('src-hf-card-') ||
        src.source_id.startsWith('src-system-card-') ||
        src.source_id.startsWith('src-model-card-') ||
        src.source_id.startsWith('src-lab-blog-') ||
        src.source_id.startsWith('src-paper-')

      const canonicalUrl = RING1B_CANONICAL_URL_UPGRADES[src.source_id] ?? src.canonical_url
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path
      let captureNote = 'Verified against cached raw artifact or multi-endpoint ingestion hash.'

      // 1. Live OpenAlex CC0 citation lookup for every arXiv paper missing citation_count
      const arxivMatch = canonicalUrl.match(ARXIV_ABS_RE)
      if (src.source_kind === 'paper' && arxivMatch?.[1] && citationCount === null) {
        const arxivId = arxivMatch[1]
        const oaUrl = `https://api.openalex.org/works/https://doi.org/10.48550/arXiv.${arxivId}?select=cited_by_count,counts_by_year,publication_year`
        try {
          const oaRes = await ctx.http.fetch({
            providerId: 'openalex',
            url: oaUrl,
            slug: `oa-arxiv-${arxivId.replace('.', '-')}`,
            extension: 'json',
            headers,
            maxRetries: 1,
            timeoutMs: 12_000,
            signal: ctx.signal
          })
          const oaJson = oaRes.json<OpenAlexWorkResponse>()
          if (typeof oaJson.cited_by_count === 'number' && oaJson.cited_by_count >= 0) {
            citationCount = oaJson.cited_by_count
            citationVelocity = computeVelocityFromOpenAlex(oaJson)
          }
        } catch {
          // Graceful fallback if an ultra-recent paper isn't indexed in OpenAlex yet
        }
      }

      // 2. Permissive verbatim open-card snapshot (`content/sources/open-cards/<slug>.md`, Pass 4a verified)
      const verbatimUrl = RING1B_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(src.license_spdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'ring1b-cards',
          url: verbatimUrl,
          slug: `open-card-${slug}`,
          extension: 'md',
          headers,
          maxRetries: 1,
          timeoutMs: 15_000,
          signal: ctx.signal
        })
        const snapSha = sha256Hex(res.bytes)
        const diskPath = join(ctx.rootDir, relPath)
        const diskSha = existsSync(diskPath) ? sha256Hex(readFileSync(diskPath)) : null
        if (diskSha !== snapSha) {
          stagedFiles.push({
            relativePath: relPath,
            content: res.bytes,
            sha256: snapSha
          })
        }
        storageMode = 'full_markdown_snapshot'
        localPath = relPath
        contentSha256 = snapSha
        updatedSources.push({
          ...src,
          canonical_url: canonicalUrl,
          storage_mode: storageMode,
          local_path: localPath,
          content_sha256: contentSha256,
          citation_count: citationCount,
          citation_velocity_per_yr: citationVelocity
        })
        ctx.prisma.recordIncluded(1)
        continue
      }

      // 3. Honest cryptographic SHA-256 verification: NEVER preserve synthetic/unbacked non-file SHAs
      const shaIsVerified =
        contentSha256 !== null &&
        (realCachedShas.has(contentSha256) || MULTI_FILE_ADAPTER_SOURCE_IDS.has(src.source_id))

      if (!shaIsVerified && !isPhase2ModelSource) {
        try {
          const res = await ctx.http.fetch({
            providerId: 'ring1b-cards',
            url: canonicalUrl,
            slug: sanitizeSlug(src.source_id.replace(/^src-/, ''), 80),
            headers: {
              ...headers,
              Accept: 'text/html,application/xhtml+xml,application/pdf,application/json;q=0.9,*/*;q=0.8'
            },
            maxRetries: 0,
            timeoutMs: 12_000,
            signal: ctx.signal
          })
          const headText = Buffer.from(res.bytes.subarray(0, 4096)).toString('utf-8')
          const isPdf = (res.contentType ?? '').toLowerCase().includes('pdf') || headText.startsWith('%PDF-')
          if (!isPdf && isChallengeHtml(headText)) {
            contentSha256 = null
            captureNote = 'Upstream host returned anti-bot/WAF challenge page; not bypassed (`content_sha256: null`).'
          } else {
            contentSha256 = res.sha256
            captureNote = `Live HTTP ${res.status} verified and cached (${res.bytes.byteLength.toLocaleString('en-US')} bytes).`
          }
        } catch {
          contentSha256 = null
          captureNote =
            'Upstream host returned HTTP error/WAF block or offline cache miss; not bypassed (`content_sha256: null`).'
        }
      } else if (contentSha256 === null) {
        captureNote =
          'Public-record documentary reference; upstream host WAF-restricted or non-cacheable (`content_sha256: null`).'
      }

      // 4. Grounded analytical digest (`content/sources/digests/<slug>.md`, Pass 4a.2 & 4r verified)
      // Deterministically regenerate Ring 1B-owned digests whenever canonical linkages or provenance change,
      // while never clobbering Phase 2 `model-cards` digests.
      const existingIsRing1bOwned =
        existingLocalOk &&
        typeof src.local_path === 'string' &&
        src.local_path.startsWith('content/sources/digests/') &&
        readFileSync(join(ctx.rootDir, src.local_path), 'utf-8').includes(
          'generated deterministically by `ring1b-cards`'
        )

      if (
        !existingLocalOk ||
        (existingIsRing1bOwned && !isPhase2ModelSource && storageMode !== 'full_markdown_snapshot')
      ) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath =
          existingLocalOk && typeof src.local_path === 'string' && src.local_path.startsWith('content/sources/digests/')
            ? src.local_path
            : `content/sources/digests/${slug}.md`
        storageMode = 'structured_digest_only'
        localPath = relPath

        const nextSource: PrimarySource = {
          ...src,
          canonical_url: canonicalUrl,
          storage_mode: storageMode,
          local_path: localPath,
          content_sha256: contentSha256,
          citation_count: citationCount,
          citation_velocity_per_yr: citationVelocity
        }
        const digestMd = renderRing1bDigestMarkdown({
          source: nextSource,
          captureNote,
          refs: {
            usageEvidence: usageBySrc.get(src.source_id) ?? [],
            policyEvents: policyBySrc.get(src.source_id) ?? [],
            corpusMixes: mixBySrc.get(src.source_id) ?? [],
            fieldTokenStock: ftsBySrc.get(src.source_id) ?? [],
            sociologyIndicators: socBySrc.get(src.source_id) ?? [],
            openAlexFieldStatsCount: oaCountBySrc.get(src.source_id) ?? 0,
            commonCrawlStatsCount: ccCountBySrc.get(src.source_id) ?? 0,
            coreProvidersCount: src.source_id === 'src-core-data-providers-2026' ? coreTotalCount : 0,
            scolaryToolsCount: src.source_id === 'src-scolary-tools-2026' ? scolaryTotalCount : 0,
            milestones: milestonesBySrc.get(src.source_id) ?? [],
            findings: findingsBySrc.get(src.source_id) ?? [],
            mechanisms: mechsBySrc.get(src.source_id) ?? []
          }
        })
        const nextSha = sha256Hex(digestMd)
        const diskPath = join(ctx.rootDir, relPath)
        const diskSha = existsSync(diskPath) ? sha256Hex(readFileSync(diskPath)) : null
        if (diskSha !== nextSha) {
          stagedFiles.push({
            relativePath: relPath,
            content: digestMd,
            sha256: nextSha
          })
        }
        updatedSources.push(nextSource)
      } else {
        updatedSources.push({
          ...src,
          canonical_url: canonicalUrl,
          content_sha256: contentSha256,
          citation_count: citationCount,
          citation_velocity_per_yr: citationVelocity
        })
      }

      ctx.prisma.recordIncluded(1)
    }

    return {
      tables: {
        sources: updatedSources
      },
      stagedFiles,
      databasesQueried: ['ring1b-cards', 'openalex', 'huggingface-dataset-cards'],
      searchQueryExact: `ring1b-cards: ${updatedSources.length} Phase 3 PrimarySources (${stagedFiles.length} local .md open-cards & digests, live OpenAlex citations & real SHA-256 verification)`
    }
  }
})

export const ring1bCardsAdapter: SyncAdapter = createRing1bCardsAdapter()
