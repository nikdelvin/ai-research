import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CanonicalRow, loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex, isChallengeHtml } from './ring1b-cards.ts'

export const PHASE4_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE4_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase4-cards`'

/**
 * Dedicated live HTTP 200-verified primary URLs replacing the 7 remaining Grade-D bare-root URLs repo-wide,
 * 2 moved/404 Ring 2 URLs remediated during Phase 4 Red-Team Round 1, and 2 hollow UNGA Document Viewer
 * HTML iframe shells upgraded to direct official `documents.un.org` PDFs in Round 9.
 */
export const PHASE4_CANONICAL_URL_UPGRADES: Readonly<Record<string, string>> = {
  'src-tbench-2-0-2026-12-24': 'https://www.tbench.ai/leaderboard/terminal-bench/2.0',
  'src-tbench-2-1-2026-12-24': 'https://www.tbench.ai/leaderboard/terminal-bench/2.1',
  'src-tbench-3-0-2026-12-24': 'https://www.tbench.ai/leaderboard/terminal-bench/3.0',
  'src-tbench-4-0-2026-12-24': 'https://www.tbench.ai/leaderboard/terminal-bench/4.0',
  'src-tbench-4-1-2026-12-24': 'https://www.tbench.ai/leaderboard/terminal-bench/4.1',
  'src-enriched-other-industry-aion-2-0': 'https://www.aionlabs.ai/models/',
  'src-enriched-other-industry-extract': 'https://docs.scaledown.ai/introduction',
  'src-counterpoint-dram-hbm-share-2026':
    'https://counterpointresearch.com/en/insights/global-dram-and-hbm-market-share',
  'src-pwc-digital-gateway-2026': 'https://www.pwcva.gov/department/planning-office/pw-digital-gateway',
  'src-idmil-unga-res-78-241-2023': 'https://documents.un.org/doc/undoc/gen/n23/431/11/pdf/n2343111.pdf',
  'src-idmil-unga-res-79-62-2024': 'https://documents.un.org/doc/undoc/gen/n24/391/35/pdf/n2439135.pdf'
}

/**
 * Unique, 1:1 permissive-licensed raw Markdown README documents mirrored verbatim under
 * `content/sources/open-cards/` (100% Pass 4a disk SHA-256 parity).
 */
export const PHASE4_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {
  'src-align-uk-aisi-control-arena-github':
    'https://raw.githubusercontent.com/UKGovernmentBEIS/control-arena/main/README.md',
  'src-paperbench-leaderboard-2026-12-24':
    'https://raw.githubusercontent.com/openai/frontier-evals/main/project/paperbench/README.md',
  'src-mle-bench-leaderboard-2026-12-24': 'https://raw.githubusercontent.com/openai/mle-bench/main/README.md',
  'src-evaleval-eee-warehouse-2026-12-24': 'https://huggingface.co/datasets/evaleval/card_backend/raw/main/README.md',
  'src-browsergym-leaderboard-2026-12-24':
    'https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard/raw/main/README.md',
  'src-hf-open-llm-v2-2026-12-25': 'https://huggingface.co/datasets/open-llm-leaderboard/contents/raw/main/README.md',
  'src-hf-open-llm-v1-2026-12-25':
    'https://huggingface.co/datasets/open-llm-leaderboard-old/contents/raw/main/README.md'
}

/**
 * Sources whose `content_sha256` is legitimately computed as a deterministic multi-endpoint composite hash
 * by `gpu-spot-prices.ts` (never overwrite or null these hashes).
 */
export const PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS: ReadonlySet<string> = new Set([
  'src-vast-ai-gpu-spot-2026',
  'src-silicon-data-gpu-indices-2026',
  'src-vantage-aws-ec2-gpu-prices-2026'
])

/**
 * Non-text / video sources deferred to later phases where raw binary mirroring is intentionally skipped.
 */
export const PHASE4_SKIP_LIVE_FETCH_IDS: ReadonlySet<string> = new Set(['src-tesla-optimus-20k-week-2026'])

/**
 * Ring 2B robotics chokepoints and Phase 4 frontier-lab claim issuers isolating Phase 4's
 * certified 652-source universe and digest markdown artifacts from Phase 5 additions.
 */
export const RING2B_SPOF_NODE_IDS: ReadonlySet<string> = new Set([
  'dexterous-tactile-hands',
  'ndfeb-rare-earth-magnets',
  'precision-robot-actuators'
])

export const PHASE4_FRONTIER_CLAIM_ORGS: ReadonlySet<string> = new Set([
  'openai',
  'anthropic',
  'google-deepmind',
  'meta-ai',
  'xai'
])

export const PHASE4_MACRO_LABOR_PROVIDERS: ReadonlySet<string> = new Set([
  'fred-bls',
  'iea-eia-energy',
  'lbnl-queued-up'
])

export const RING2B_RCT_PILLAR = 'physical_robotics'

export const RING2B_FORECAST_DOMAINS: ReadonlySet<string> = new Set([
  'robotics_scaling_and_spof',
  'embodied_autonomy_and_workspace',
  'regional_unemployment_and_fiscal'
])

export const RING3C_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['cognitive_bandwidth_and_bci'])

export const RING3D_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['power_equilibria_and_coordination'])

export const RING2D_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['software_and_saas_evolution'])

const isPhase4ClaimRow = (row: CanonicalRow): boolean =>
  (typeof row.issuer_org_id === 'string' && PHASE4_FRONTIER_CLAIM_ORGS.has(row.issuer_org_id)) ||
  row.claim_id === 'claim-tesla-optimus-20k-week'

export const PHASE7_SOCIOLOGY_METRICS: ReadonlySet<string> = new Set(['tertiary_stem_grad_ratio'])

const NON_RING1B_SOCIOLOGY_METRICS: ReadonlySet<string> = new Set([
  'entry_level_white_collar_hiring_share_pct',
  'tertiary_stem_grad_ratio',
  'deepfake_fraud_incident_share_pct',
  'kyc_biometric_bypass_rate_pct',
  'spear_phishing_click_rate_pct',
  'autonomous_uav_annual_production_count'
])

const PHASE4_CORE_TABLES = [
  'data_centers',
  'chip_supply',
  'supply_chokepoints',
  'corporate_financials',
  'equity_valuations',
  'structured_financing_deals',
  'macro_labor_series',
  'historical_bubbles',
  'real_world_rcts',
  'claim_audits',
  'security_audits',
  'forecasts'
] as const

const ALL_REFERENCING_TABLES = [
  'synthesis_findings',
  'blockers',
  'cross_ring_mechanisms',
  'security_audits',
  'policy_social_events',
  'supply_chokepoints',
  'structured_financing_deals',
  'real_world_rcts',
  'evals',
  'historical_bubbles',
  'equity_valuations',
  'forecasts',
  'claim_audits',
  'pricing_perf',
  'corporate_financials',
  'milestones',
  'macro_labor_series',
  'models_tier2',
  'composites',
  'sociology_indicators',
  'compute',
  'models',
  'data_centers',
  'chip_supply',
  'metascience_tfp',
  'key_figures'
] as const

type ReferencingTable = (typeof ALL_REFERENCING_TABLES)[number]

const ARXIV_URL_RE = /arxiv\.org\/(?:abs|html|pdf)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?/i
const DOI_PATH_RE = /(?:doi\.org|api\.crossref\.org\/works)\/(10\.\d{4,9}\/[^\s?#]+)/i
const DOI_QUERY_RE = /[?&]id=(10\.\d{4,9}\/[^&#\s]+)/i
const PMID_RE = /pubmed(?:\.ncbi\.nlm\.nih\.gov\/|[^?]*[?&]id=)(\d{6,10})/i

export interface ScholarlyLookupKey {
  readonly kind: 'arxiv' | 'doi' | 'pmid'
  readonly id: string
  readonly openAlexUrl: string
  readonly fallbackFilterUrl?: string
  readonly cacheSlug: string
}

interface OpenAlexWorkResponse {
  readonly cited_by_count?: number | null
  readonly publication_year?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
}

interface OpenAlexListResponse {
  readonly results?: readonly OpenAlexWorkResponse[]
}

const decodeSafe = (raw: string): string => {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

const trimTrailingDoiPunctuation = (doi: string): string => {
  let out = doi.replace(/\.+$/, '')
  while (out.endsWith(')')) {
    const opens = (out.match(/\(/g) ?? []).length
    const closes = (out.match(/\)/g) ?? []).length
    if (closes > opens) {
      out = out.slice(0, -1)
    } else {
      break
    }
  }
  return out
}

/**
 * Extracts a normalized OpenAlex CC0 lookup descriptor from arXiv, DOI/Crossref, or PubMed URLs.
 * Decodes percent-encoded DOIs once before re-encoding path segments to avoid double-encoding bugs.
 */
export const extractScholarlyLookupKey = (canonicalUrl: string): ScholarlyLookupKey | null => {
  const arxivMatch = canonicalUrl.match(ARXIV_URL_RE)
  if (arxivMatch?.[1]) {
    const id = arxivMatch[1]
    return {
      kind: 'arxiv',
      id,
      openAlexUrl: `https://api.openalex.org/works/https://doi.org/10.48550/arXiv.${id}?select=cited_by_count,counts_by_year,publication_year`,
      cacheSlug: `oa-arxiv-${id.replace('.', '-')}`
    }
  }

  const doiMatch = canonicalUrl.match(DOI_PATH_RE) ?? canonicalUrl.match(DOI_QUERY_RE)
  if (doiMatch?.[1]) {
    const decoded = trimTrailingDoiPunctuation(decodeSafe(doiMatch[1]))
    const encodedPath = decoded.split('/').map(encodeURIComponent).join('/')
    const filterValue = encodeURIComponent(`https://doi.org/${decoded}`)
    return {
      kind: 'doi',
      id: decoded,
      openAlexUrl: `https://api.openalex.org/works/https://doi.org/${encodedPath}?select=cited_by_count,counts_by_year,publication_year`,
      fallbackFilterUrl: `https://api.openalex.org/works?filter=doi:${filterValue}&select=cited_by_count,counts_by_year,publication_year`,
      cacheSlug: `oa-doi-${sanitizeSlug(decoded, 60)}`
    }
  }

  const pmidMatch = canonicalUrl.match(PMID_RE)
  if (pmidMatch?.[1]) {
    const id = pmidMatch[1]
    return {
      kind: 'pmid',
      id,
      openAlexUrl: `https://api.openalex.org/works/pmid:${id}?select=cited_by_count,counts_by_year,publication_year`,
      cacheSlug: `oa-pmid-${id}`
    }
  }

  return null
}

const isRing1bPolicyEvent = (row: CanonicalRow): boolean =>
  row.category === 'copyright_ruling' ||
  (typeof row.content_modality === 'string' && row.content_modality !== 'infrastructure_non_ip')

const isRing2cPolicyEvent = (row: CanonicalRow): boolean =>
  row.category === 'digital_ownership_consumer_law' ||
  (typeof row.source_id === 'string' && row.source_id.startsWith('src-p10'))

const addStringOrArray = (target: Set<string>, value: unknown): void => {
  if (typeof value === 'string' && value.length > 0) {
    target.add(value)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && item.length > 0) target.add(item)
    }
  }
}

/**
 * Canonical Phase 4 source universe (Rings 2 & 4) reused by Wave 4's `phase4-inventory.ts`.
 */
export const computePhase4SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()
  for (const table of PHASE4_CORE_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'supply_chokepoints' && typeof row.id === 'string' && RING2B_SPOF_NODE_IDS.has(row.id)) {
        continue
      }
      if (table === 'claim_audits' && !isPhase4ClaimRow(row)) {
        continue
      }
      if (
        table === 'macro_labor_series' &&
        (typeof row.provider_id !== 'string' || !PHASE4_MACRO_LABOR_PROVIDERS.has(row.provider_id))
      ) {
        continue
      }
      if (table === 'real_world_rcts' && row.domain_pillar === RING2B_RCT_PILLAR) {
        continue
      }
      if (
        table === 'forecasts' &&
        typeof row.forecast_domain === 'string' &&
        (RING2B_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING3C_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING3D_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING2D_FORECAST_DOMAINS.has(row.forecast_domain))
      ) {
        continue
      }
      addStringOrArray(ids, row.source_id)
      addStringOrArray(ids, row.independent_source_id)
      addStringOrArray(ids, row.source_ids)
      addStringOrArray(ids, row.primary_source_ids)
      addStringOrArray(ids, row.secondary_source_ids)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'policy_social_events')) {
    if (!isRing1bPolicyEvent(row) && !isRing2cPolicyEvent(row)) addStringOrArray(ids, row.source_id)
  }
  for (const row of loadCanonicalTable(rootDir, 'sociology_indicators')) {
    if (
      typeof row.metric_name === 'string' &&
      NON_RING1B_SOCIOLOGY_METRICS.has(row.metric_name) &&
      !PHASE7_SOCIOLOGY_METRICS.has(row.metric_name) &&
      !(typeof row.source_id === 'string' && row.source_id.startsWith('src-p7'))
    ) {
      addStringOrArray(ids, row.source_id)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (typeof row.step_id === 'string' && row.step_id.startsWith('P4.')) {
      addStringOrArray(ids, row.source_ids)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    const ring = String(row.ring ?? '')
    if (ring === '2' || ring === '4') addStringOrArray(ids, row.source_id)
  }
  for (const row of loadCanonicalTable(rootDir, 'blockers')) {
    const ring = String(row.ring ?? '')
    if (ring === '2' || ring === '4') addStringOrArray(ids, row.source_ids)
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase4-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phase 3.
 */
export const computePhase4CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const targets = new Set<string>()
  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (!sid || phase3Ids.has(sid)) continue

    if (row.local_path === null && phase4Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (Object.hasOwn(PHASE4_VERBATIM_OPEN_CARD_URLS, sid) || Object.hasOwn(PHASE4_CANONICAL_URL_UPGRADES, sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE4_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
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

const extractRowSourceIds = (row: CanonicalRow): ReadonlySet<string> => {
  const ids = new Set<string>()
  addStringOrArray(ids, row.source_id)
  addStringOrArray(ids, row.independent_source_id)
  addStringOrArray(ids, row.source_ids)
  addStringOrArray(ids, row.primary_source_ids)
  addStringOrArray(ids, row.secondary_source_ids)
  return ids
}

export type SourceTableRefs = Partial<Readonly<Record<ReferencingTable, readonly CanonicalRow[]>>>

export const indexAllTableRefs = (rootDir: string): ReadonlyMap<string, Record<ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<ReferencingTable, CanonicalRow[]>>()
  const ensureEntry = (sid: string): Record<ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<ReferencingTable, CanonicalRow[]>
    for (const table of ALL_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of ALL_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'supply_chokepoints' && typeof row.id === 'string' && RING2B_SPOF_NODE_IDS.has(row.id)) {
        continue
      }
      if (table === 'claim_audits' && !isPhase4ClaimRow(row)) {
        continue
      }
      if (
        table === 'macro_labor_series' &&
        (typeof row.provider_id !== 'string' || !PHASE4_MACRO_LABOR_PROVIDERS.has(row.provider_id))
      ) {
        continue
      }
      if (table === 'real_world_rcts' && row.domain_pillar === RING2B_RCT_PILLAR) {
        continue
      }
      if (
        table === 'forecasts' &&
        typeof row.forecast_domain === 'string' &&
        (RING2B_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING3C_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING3D_FORECAST_DOMAINS.has(row.forecast_domain) ||
          RING2D_FORECAST_DOMAINS.has(row.forecast_domain))
      ) {
        continue
      }
      if (
        table === 'sociology_indicators' &&
        ((typeof row.metric_name === 'string' && PHASE7_SOCIOLOGY_METRICS.has(row.metric_name)) ||
          (typeof row.source_id === 'string' && row.source_id.startsWith('src-p7')))
      ) {
        continue
      }
      if (table === 'policy_social_events' && isRing2cPolicyEvent(row)) {
        continue
      }
      if (
        table === 'synthesis_findings' &&
        typeof row.step_id === 'string' &&
        /^P(?:[5-9]|1[0-3])\./.test(row.step_id)
      ) {
        continue
      }
      if (table === 'key_figures' && row.id !== 'elon-musk') {
        continue
      }
      for (const sid of extractRowSourceIds(row)) {
        if (table === 'key_figures' && sid !== 'src-tesla-optimus-20k-week-2026') {
          continue
        }
        ensureEntry(sid)[table].push(row)
      }
    }
  }
  return bySource
}

const formatTableSummaryLine = (table: ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  switch (table) {
    case 'synthesis_findings':
      return [
        '',
        '### Paper X Synthesis Findings (`synthesis_findings`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.finding_id)}\` (\`${String(r.step_id)}\`, \`${String(r.evidence_tier)}\`): ${String(r.title ?? '').slice(0, 200)}`
          )
      ]
    case 'blockers':
      return [
        '',
        '### Structural Progress Blockers (`blockers`)',
        '',
        ...rows
          .slice(0, 12)
          .map((r) => `- \`${String(r.id)}\` (ring \`${String(r.ring)}\`): ${String(r.name ?? '').slice(0, 180)}`)
      ]
    case 'cross_ring_mechanisms':
      return [
        '',
        '### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) => `- \`${String(r.id)}\` (\`${String(r.empirical_status)}\`): ${String(r.name ?? '').slice(0, 180)}`
          )
      ]
    case 'security_audits':
      return [
        '',
        '### Defensive AI Security Audits (`security_audits`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.audit_id)}\` (\`${String(r.security_domain)}\`, \`${String(r.empirical_metric_name)}\`): ${String(r.threat_vector_summary ?? '').slice(0, 180)}`
          )
      ]
    case 'policy_social_events':
      return [
        '',
        '### Policy, Antitrust & Infrastructure Milestones (`policy_social_events`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.date)}\` \`${String(r.country_iso2)}\` (\`${String(r.docket_or_statute_id ?? r.category)}\`): ${String(r.summary ?? '').slice(0, 200)}`
          )
      ]
    case 'supply_chokepoints':
      return [
        '',
        '### Hardware Supply-Chain Chokepoints (`supply_chokepoints`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.id)}\` (\`${String(r.category)}\`, top-country share \`${r.top_country_concentration_pct !== null && r.top_country_concentration_pct !== undefined ? `${String(r.top_country_concentration_pct)}%` : 'n/a'}\`): ${String(r.name ?? '').slice(0, 180)}`
          )
      ]
    case 'structured_financing_deals':
      return [
        '',
        '### Structured Financing, SPVs & Reverse-Acquihire Deals (`structured_financing_deals`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.deal_id)}\` (\`${String(r.deal_type)}\`, \`${String(r.announced_date ?? 'undated')}\`): ${String(r.deal_name ?? '').slice(0, 180)}`
          )
      ]
    case 'real_world_rcts':
      return [
        '',
        '### Ecological Ground-Truth RCTs & Field Studies (`real_world_rcts`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.study_id)}\` (\`${String(r.domain_pillar ?? r.study_type)}\`, \`${String(r.published_at)}\`): ${String(r.title ?? '').slice(0, 180)}`
          )
      ]
    case 'historical_bubbles':
      return [
        '',
        '### Historical Tech-Bubble Cliometrics (`historical_bubbles`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.id)}\` (peak \`${String(r.peak_year ?? 'ongoing')}\`): ${String(r.name ?? '').slice(0, 180)}`
          )
      ]
    case 'forecasts':
      return [
        '',
        '### Pre-Registered Forecasts (`forecasts`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.forecast_id)}\` (\`${String(r.forecaster_type)}\`, p=\`${String(r.probability_0_to_1)}\`): ${String(r.question_text ?? '').slice(0, 180)}`
          )
      ]
    case 'claim_audits':
      return [
        '',
        '### Frontier-Lab Claim & Anti-Hype Audits (`claim_audits`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.claim_id)}\` (\`${String(r.issuer_org_id)}\`, \`${String(r.published_at)}\`): ${String(r.claim_summary ?? '').slice(0, 180)}`
          )
      ]
    case 'corporate_financials': {
      const tickers = Array.from(new Set(rows.map((r) => String(r.ticker ?? r.org_id ?? '')))).sort()
      return [
        '',
        '### Corporate Financials Panel (`corporate_financials`)',
        '',
        `- Anchors \`${rows.length}\` filing snapshot row(s) across ${tickers.map((t) => `\`${t}\``).join(', ')}.`
      ]
    }
    case 'milestones':
      return [
        '',
        '### Timeline Milestones (`milestones`)',
        '',
        ...rows
          .slice(0, 12)
          .map((r) => `- \`${String(r.date)}\` \`${String(r.event_id)}\`: ${String(r.title ?? '').slice(0, 180)}`)
      ]
    case 'models':
    case 'models_tier2': {
      const label = table === 'models' ? 'Tier-1 Models (`models`)' : 'Tier-2 Models (`models_tier2`)'
      const sample = rows
        .slice(0, 12)
        .map((r) => `\`${String(r.id)}\``)
        .join(', ')
      return ['', `### ${label}`, '', `- Referenced by \`${rows.length}\` model record(s): ${sample}.`]
    }
    case 'key_figures':
      return [
        '',
        '### Decision-Maker Profiles (`key_figures`)',
        '',
        ...rows.slice(0, 12).map((r) => `- \`${String(r.id)}\` (${String(r.full_name ?? r.id)}).`)
      ]
    case 'metascience_tfp':
      return [
        '',
        '### Metascience & TFP Series (`metascience_tfp`)',
        '',
        `- Anchors \`${rows.length}\` metascience / TFP observation row(s).`
      ]
    case 'evals':
    case 'equity_valuations':
    case 'pricing_perf':
    case 'macro_labor_series':
    case 'composites':
    case 'sociology_indicators':
    case 'compute':
    case 'data_centers':
    case 'chip_supply':
      return [
        '',
        `### Canonical Quantitative Series (\`${table}\`)`,
        '',
        `- Anchors \`${rows.length.toLocaleString('en-US')}\` canonical observation row(s) in \`${table}\`.`
      ]
  }
}

export const renderPhase4DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: SourceTableRefs
}): string => {
  const { source, captureNote, refs } = params
  const lines: string[] = [
    `# ${source.title}`,
    '',
    `> **Provenance Notice**: Original factual analytical digest ${PHASE4_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.`,
    '',
    '## Source Metadata',
    '',
    '| Field | Value |',
    '| :--- | :--- |',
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

  let totalRefs = 0
  const parts: string[] = []
  for (const table of ALL_REFERENCING_TABLES) {
    const count = refs[table]?.length ?? 0
    if (count > 0) {
      totalRefs += count
      parts.push(`${table}: \`${count}\``)
    }
  }

  lines.push('## Linked Canonical Observations', '')
  lines.push(
    parts.length > 0
      ? `- **Total Linked Rows**: \`${totalRefs}\` (${parts.join(', ')})`
      : `- **Total Linked Rows**: \`0\``
  )

  for (const table of ALL_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatTableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicCaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS.has(sourceId)) {
    return 'Verified against deterministic multi-endpoint adapter composite SHA-256.'
  }
  if (contentSha256 !== null) {
    return 'Verified against cached raw artifact SHA-256.'
  }
  if (PHASE4_SKIP_LIVE_FETCH_IDS.has(sourceId)) {
    return 'Non-text/video reference (Phase 5 deferred); raw binary stream not mirrored (`content_sha256: null`).'
  }
  return 'Public-record documentary reference; upstream host WAF-restricted, HTTP error, or non-cacheable (`content_sha256: null`; never bypassed).'
}

export const createPhase4CardsAdapter = (): SyncAdapter => ({
  id: 'phase4-cards',
  providerId: 'phase4-cards',
  description:
    'Phase 4 & Remaining Global Source Provenance, 7 Verbatim Permissive Open-Cards, 640 Grounded Digests, Bare-Root URL Upgrades, Live SHA-256 Verification & OpenAlex CC0 Citations',
  ring: '4',
  paperId: 'paper_5',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase4CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const realCachedShas = collectRealCachedShas(ctx.rootDir)
    const refsBySource = indexAllTableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE4_CARDS_USER_AGENT }

    for (const src of targets) {
      const canonicalUrl = PHASE4_CANONICAL_URL_UPGRADES[src.source_id] ?? src.canonical_url
      const existingLocalOk =
        typeof src.local_path === 'string' && src.local_path.length > 0 && existsSync(join(ctx.rootDir, src.local_path))
      const existingIsPhase4Owned =
        existingLocalOk &&
        typeof src.local_path === 'string' &&
        src.local_path.startsWith('content/sources/digests/') &&
        readFileSync(join(ctx.rootDir, src.local_path), 'utf-8').includes(PHASE4_DIGEST_OWNERSHIP_MARKER)
      const isVerbatimTarget = Object.hasOwn(PHASE4_VERBATIM_OPEN_CARD_URLS, src.source_id)
      const isPreexistingExternalCard = existingLocalOk && !existingIsPhase4Owned && !isVerbatimTarget

      // Pre-existing model-cards/hf-cards owned bare-root sources: ONLY upgrade canonical_url; never overwrite SHA or file.
      if (isPreexistingExternalCard) {
        updatedSources.push({
          ...src,
          canonical_url: canonicalUrl
        })
        ctx.prisma.recordIncluded(1)
        continue
      }

      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 1. Live OpenAlex CC0 citation lookup for scholarly papers & RCTs missing citation_count
      if ((src.source_kind === 'paper' || src.source_kind === 'rct_study') && citationCount === null) {
        const lookup = extractScholarlyLookupKey(canonicalUrl)
        if (lookup) {
          let oaJson: OpenAlexWorkResponse | null = null
          try {
            const oaRes = await ctx.http.fetch({
              providerId: 'openalex',
              url: lookup.openAlexUrl,
              slug: lookup.cacheSlug,
              extension: 'json',
              headers,
              maxRetries: 1,
              timeoutMs: 12_000,
              signal: ctx.signal
            })
            oaJson = oaRes.json<OpenAlexWorkResponse>()
          } catch {
            if (lookup.fallbackFilterUrl) {
              try {
                const fbRes = await ctx.http.fetch({
                  providerId: 'openalex',
                  url: lookup.fallbackFilterUrl,
                  slug: `${lookup.cacheSlug}-filter`,
                  extension: 'json',
                  headers,
                  maxRetries: 1,
                  timeoutMs: 12_000,
                  signal: ctx.signal
                })
                const list = fbRes.json<OpenAlexListResponse>()
                oaJson = list.results?.[0] ?? null
              } catch {
                // Unindexed or offline cache miss — stay honestly null
              }
            }
          }
          if (oaJson && typeof oaJson.cited_by_count === 'number' && oaJson.cited_by_count >= 0) {
            citationCount = oaJson.cited_by_count
            citationVelocity = computeVelocityFromOpenAlex(oaJson)
          }
        }
      }

      // 2. Permissive verbatim open-card snapshot (`content/sources/open-cards/<slug>.md`, Pass 4a verified)
      const verbatimUrl = PHASE4_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(src.license_spdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase4-cards',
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

      // 3. Honest cryptographic SHA-256 verification (protect cached & composite hashes; never bypass WAF/paywalls)
      const shaIsVerified =
        contentSha256 !== null &&
        (realCachedShas.has(contentSha256) || PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS.has(src.source_id))

      if (!shaIsVerified && !PHASE4_SKIP_LIVE_FETCH_IDS.has(src.source_id)) {
        try {
          const res = await ctx.http.fetch({
            providerId: 'phase4-cards',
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
          contentSha256 = res.status !== 200 || (!isPdf && isChallengeHtml(headText)) ? null : res.sha256
        } catch {
          contentSha256 = null
        }
      }

      // 4. Deterministic grounded analytical digest (`content/sources/digests/<slug>.md`, Pass 4a.2 & 4r / V10)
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
      const captureNote = buildDeterministicCaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase4DigestMarkdown({
        source: nextSource,
        captureNote,
        refs: refsBySource.get(src.source_id) ?? {}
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
      ctx.prisma.recordIncluded(1)
    }

    return {
      tables: {
        sources: updatedSources
      },
      stagedFiles,
      databasesQueried: ['phase4-cards', 'openalex', 'github-raw', 'huggingface-hub'],
      searchQueryExact: `phase4-cards: ${updatedSources.length} non-Phase-3 PrimarySources (${stagedFiles.length} local .md open-cards & digests, 7 bare-root URL upgrades, OpenAlex CC0 citations & honest SHA-256 verification)`
    }
  }
})

export const phase4CardsAdapter: SyncAdapter = createPhase4CardsAdapter()
