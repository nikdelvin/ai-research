import { HudChart } from '@components/HudChart'
import type { CorporaPayload } from '@data/builders/corpora'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  buildOpenCorpusTreemap,
  formatCompactTokens,
  humanizeToken,
  unpackOpenCorpora,
  unpackOpenMixes,
  unpackOpenWaterfalls
} from './corpora-engine'
import { readFreeTextParam, writeUrlParam } from './url-state'

interface OpenCorpusTreemapChartProps {
  readonly data: CorporaPayload
}

const QUICK_CORPORA = [
  ['', 'All 23'],
  ['fineweb', 'FineWeb'],
  ['dclm-baseline', 'DCLM'],
  ['redpajama-v2', 'RedPajama v2'],
  ['common-pile-v01', 'Common Pile']
] as const

const PALETTE = ['#22d3ee', '#38bdf8', '#34d399', '#a78bfa', '#fbbf24', '#fb7185', '#94a3b8']

export const OpenCorpusTreemapChart = ({ data }: OpenCorpusTreemapChartProps) => {
  const [selectedCorpus, setSelectedCorpus] = useState('')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSelectedCorpus(readFreeTextParam(params, 'corpus', ''))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const corpora = useMemo(() => unpackOpenCorpora(data.openCorpora, data.dicts), [data.openCorpora, data.dicts])
  const waterfalls = useMemo(
    () => unpackOpenWaterfalls(data.openWaterfalls, data.dicts),
    [data.openWaterfalls, data.dicts]
  )
  const mixes = useMemo(() => unpackOpenMixes(data.openMixes, data.dicts), [data.openMixes, data.dicts])

  const treeGroups = useMemo(
    () => buildOpenCorpusTreemap(corpora, waterfalls, mixes, selectedCorpus),
    [corpora, mixes, selectedCorpus, waterfalls]
  )

  const selectedSlices = useMemo(
    () =>
      selectedCorpus
        ? waterfalls.filter((w) => w.corpusId === selectedCorpus).sort((a, b) => b.totalTokensB - a.totalTokensB)
        : [],
    [selectedCorpus, waterfalls]
  )

  const option = useMemo<EChartsOption>(() => {
    const nodes = treeGroups.map((g, idx) => ({
      name: g.name,
      value: Math.max(0.01, g.value),
      corpusId: g.corpusId,
      version: g.version,
      dedupState: g.dedupState,
      itemStyle: {
        borderColor: '#09090b',
        borderWidth: 2,
        gapWidth: 2,
        color: PALETTE[idx % PALETTE.length] ?? '#22d3ee'
      },
      children: g.children.map((leaf) => ({
        name: leaf.name,
        value: Math.max(0.001, leaf.value),
        corpusId: leaf.corpusId,
        version: leaf.version,
        dedupState: leaf.dedupState,
        sharePct: leaf.sharePct,
        retentionPct: leaf.retentionPct,
        license: leaf.license
      }))
    }))

    return {
      animationDuration: 260,
      tooltip: {
        trigger: 'item',
        formatter: (raw: unknown) => {
          const item = raw as {
            name?: string
            value?: number
            data?: {
              corpusId?: string
              version?: string
              dedupState?: string
              sharePct?: number | null
              retentionPct?: number | null
              license?: string
            }
          }
          const d = item.data
          if (!item.name || typeof item.value !== 'number') return ''
          const lines = [`<strong>${item.name}</strong>`, `Tokens: ${formatCompactTokens(item.value)}`]
          if (d?.corpusId)
            lines.push(`Corpus: ${d.corpusId} (${d.version ?? ''} · ${humanizeToken(d.dedupState ?? '')})`)
          if (d?.sharePct !== undefined && d.sharePct !== null) lines.push(`Share: ${d.sharePct.toFixed(1)}%`)
          if (d?.retentionPct !== undefined && d.retentionPct !== null) {
            lines.push(`Retention: ${d.retentionPct.toFixed(1)}%`)
          }
          if (d?.license) lines.push(`License: ${d.license}`)
          if (!selectedCorpus) lines.push('<span style="color:#a1a1aa">Click node to drill into dedup slices</span>')
          return lines.join('<br/>')
        }
      },
      series: [
        {
          name: 'Open Corpora',
          type: 'treemap',
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          levels: [
            { itemStyle: { borderColor: '#09090b', borderWidth: 2, gapWidth: 2 } },
            {
              upperLabel: {
                show: true,
                height: 18,
                color: '#09090b',
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                fontSize: 9,
                fontWeight: 700,
                backgroundColor: 'rgba(244,244,245,0.78)'
              },
              itemStyle: { borderColor: '#09090b', borderWidth: 2, gapWidth: 1 }
            },
            {
              label: {
                show: true,
                color: '#09090b',
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                fontSize: 9,
                overflow: 'truncate'
              },
              itemStyle: { borderColor: 'rgba(9,9,11,0.55)', borderWidth: 1, gapWidth: 1 }
            }
          ],
          data: nodes
        }
      ]
    }
  }, [selectedCorpus, treeGroups])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(() => {
    const out: Record<string, CsvPrimitive>[] = []
    for (const g of treeGroups) {
      for (const leaf of g.children) {
        out.push({
          corpus_id: leaf.corpusId,
          version: leaf.version,
          dedup_state: leaf.dedupState,
          component: leaf.name,
          tokens_b: leaf.value,
          share_pct: leaf.sharePct,
          retention_pct: leaf.retentionPct,
          license: leaf.license
        })
      }
    }
    return out
  }, [treeGroups])

  const handleSelectCorpus = (next: string): void => {
    setSelectedCorpus(next)
    writeUrlParam('corpus', next, '')
  }

  const handleChartClick = (params: ECElementEvent): void => {
    if (selectedCorpus) return
    const d = params.data as { corpusId?: string } | undefined
    if (d?.corpusId) handleSelectCorpus(d.corpusId)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="join flex-wrap">
          {QUICK_CORPORA.map(([id, label]) => (
            <button
              key={id || 'all'}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${selectedCorpus === id ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => handleSelectCorpus(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          className="select select-xs font-mono-tabular border-base-content/15 bg-base-100/80"
          value={selectedCorpus}
          aria-label="Select open corpus for dedup drill-down"
          onChange={(e) => handleSelectCorpus(e.target.value)}
        >
          <option value="">All {data.meta.openCorporaCount} corpora (primary slice)</option>
          {corpora.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.id})
            </option>
          ))}
        </select>
      </div>

      <HudChart
        option={option}
        heightPx={380}
        title="Open-Corpus Mix Treemap & Dedup Attrition (23 Corpora)"
        subtitle={
          selectedCorpus
            ? `${selectedCorpus}: ${selectedSlices.length} dedup slice(s) · compares raw vs filtered scarcity.`
            : `${data.meta.openCorporaCount} corpora · ${data.meta.openSliceCount} slices · ${data.meta.openMixCount} mix rows.`
        }
        sourceBadge="v_open_corpus_waterfall"
        ariaLabel="Hierarchical treemap of 23 open AI training corpora and their component mix or deduplication slices"
        csvRows={csvRows}
        csvFilename={`corpora-treemap-${selectedCorpus || 'all'}.csv`}
        onChartClick={handleChartClick}
      />

      {selectedSlices.length > 0 && (
        <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px] text-base-content/75">
          {selectedSlices.map((s) => (
            <span
              key={`${s.version}-${s.dedupState}`}
              className="badge badge-outline badge-xs border-primary/35 text-primary"
            >
              {s.version} {humanizeToken(s.dedupState)}: {formatCompactTokens(s.totalTokensB)}
            </span>
          ))}
        </div>
      )}
      {!selectedCorpus && (
        <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px] text-base-content/65">
          <span className="badge badge-outline badge-xs border-warning/40 text-warning">
            FineWeb 36T→15T→4T · DCLM 240T→3.8T→1T
          </span>
          <span className="badge badge-outline badge-xs border-error/40 text-error">
            Common Pile v0.1 cliff: 1.99T raw → 0.464T filtered
          </span>
        </div>
      )}
    </div>
  )
}
