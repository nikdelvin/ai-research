import type { MethodologyPayload } from '@data/builders/methodology'
import { formatBytesCompact } from './methodology-engine'

interface CorpusCrawlPrismaDeckProps {
  readonly data: MethodologyPayload
}

export const CorpusCrawlPrismaDeck = ({ data }: CorpusCrawlPrismaDeckProps) => {
  const p1 = data.opsSnapshot.pillar_1_crawl_cache
  const p2 = data.opsSnapshot.pillar_2_web_sources
  const p3 = data.opsSnapshot.pillar_3_prisma_yield
  const shaRate = p2.total_sources > 0 ? (p2.sha_verified_count / p2.total_sources) * 100 : 0

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 1 · Crawl & Cache
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
            {p1.adapters_total} adapters
          </span>
        </div>
        <div className="space-y-2 font-mono-tabular text-xs">
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Providers cached</span>
            <span>{p1.provider_count.toLocaleString('en-US')}</span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Raw files / bytes</span>
            <span>
              {p1.raw_files_total.toLocaleString('en-US')} · {formatBytesCompact(p1.raw_bytes_total)}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Zero-auth / opt .env</span>
            <span>
              {p1.adapters_zero_auth} / {p1.adapters_optional_env}
            </span>
          </div>
          <div className="pt-1 text-[10px] text-base-content/50">
            Top ext:{' '}
            {p1.extension_counts
              .slice(0, 5)
              .map((e) => `${e.ext} ${e.count.toLocaleString('en-US')}`)
              .join(' · ')}
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 2 · Web Sources
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-accent/40 text-accent">
            {shaRate.toFixed(2)}% SHA
          </span>
        </div>
        <div className="space-y-2 font-mono-tabular text-xs">
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Canonical / domains</span>
            <span>
              {p2.total_sources.toLocaleString('en-US')} · {p2.unique_domains.toLocaleString('en-US')}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">SHA ok / WAF null</span>
            <span>
              {p2.sha_verified_count.toLocaleString('en-US')} / {p2.sha_null_count}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Open-cards / digests</span>
            <span>
              {p2.open_cards_count} / {p2.digests_count.toLocaleString('en-US')}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Local .md / Wayback</span>
            <span>
              {formatBytesCompact(p2.local_md_bytes)} · {p2.wayback_count} wb
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-base-content/55">Citations indexed</span>
            <span className="text-primary">
              {p2.citation_indexed_count.toLocaleString('en-US')} ({(p2.cumulative_citations / 1e6).toFixed(2)}M)
            </span>
          </div>
        </div>
      </div>

      <div className="border border-base-content/10 bg-base-200/85 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-semibold tracking-wider text-base-content uppercase">
            Pillar 3 · PRISMA & Yield
          </h3>
          <span className="badge badge-outline badge-xs font-mono-tabular border-secondary/40 text-secondary">
            {p3.populated_tables}/{p3.registered_tables} tables
          </span>
        </div>
        <div className="space-y-2 font-mono-tabular text-xs">
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Sweeps / unique DBs</span>
            <span>
              {p3.prisma_sweeps} · {p3.unique_databases}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">Identified → Included</span>
            <span>
              {(p3.records_identified / 1e3).toFixed(1)}k → {(p3.records_included / 1e3).toFixed(1)}k
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">SQLite / FTS5 rows</span>
            <span>
              {p3.canonical_rows.toLocaleString('en-US')} / {p3.fts_indexed_rows.toLocaleString('en-US')}
            </span>
          </div>
          <div className="flex justify-between border-b border-base-content/10 pb-1.5">
            <span className="text-base-content/55">SQL / JSON views</span>
            <span>
              {p3.sql_views} / {p3.json_views} ({formatBytesCompact(p3.dist_views_bytes)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-base-content/55">Parquet / dossiers</span>
            <span className="text-accent">
              {p3.dist_parquet_files} pq · {p3.content_non_sources_md_files} md (
              {(p3.content_dossier_words / 1e3).toFixed(0)}k w)
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
