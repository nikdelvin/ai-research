import { HudChart } from '@components/HudChart'
import type { CorporaPayload } from '@data/builders/corpora'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { humanizeToken, unpackBooks } from './corpora-engine'
import { type CorporaHeroMode, HERO_MODES, readUrlParam, writeUrlParam } from './url-state'

interface CorporaWavesHeroProps {
  readonly data: CorporaPayload
}

const ACCESS_COLOR: Readonly<Record<string, string>> = {
  open_permissive: '#34d399',
  open_access_restricted: '#38bdf8',
  commercial_licensed: '#fbbf24',
  public_web_scraped: '#22d3ee',
  proprietary_first_party: '#a78bfa',
  shadow_gray_market: '#fb7185'
}

export const CorporaWavesHero = ({ data }: CorporaWavesHeroProps) => {
  const [heroMode, setHeroMode] = useState<CorporaHeroMode>('waves')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setHeroMode(readUrlParam(params, 'heroMode', HERO_MODES, 'waves'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const books = useMemo(() => unpackBooks(data.books, data.dicts), [data.books, data.dicts])
  const env = data.envelope
  const ckpt = data.wave3Reliability.checkpointed50
  const mcp = data.wave3Reliability.mcp50

  const option = useMemo<EChartsOption>(() => {
    if (heroMode === 'envelope') {
      const rows = [
        { label: 'CC Filtered (W1)', val: env.commonCrawlFilteredMidT, color: '#22d3ee', group: 'W1' },
        { label: 'WorldCat Books (W1)', val: env.worldcatUniqueBooksMidT, color: '#38bdf8', group: 'W1' },
        { label: 'Bio Sequences (W1)', val: env.bioSequenceBanksMidT, color: '#34d399', group: 'W1' },
        { label: 'Code SWH+SE (W1)', val: env.codeSwhAndSeMidT, color: '#34d399', group: 'W1' },
        { label: 'OpenAlex Prose (W1)', val: env.openalexScholarlyProseMidT, color: '#34d399', group: 'W1' },
        { label: 'Patents USPTO/EPO', val: env.patentsUsptoEpoMidT, color: '#34d399', group: 'W1' },
        { label: 'Legal & SEC (W1)', val: env.legalAndSecMidT, color: '#34d399', group: 'W1' },
        { label: '1P Platform Silos', val: env.firstPartyPlatformSilosMidT, color: '#a78bfa', group: 'Silo' },
        { label: 'Combined W1+Silos', val: env.combinedWave1PlusSilosMidT, color: '#fbbf24', group: 'Total' },
        { label: 'Epoch AI Prior (mid)', val: env.epochAiEnvelopeMidT, color: '#94a3b8', group: 'Prior' },
        ...env.openCorpusReferenceProxies.slice(0, 6).map((p) => ({
          label: `${p.corpusId} (${p.slice.split(' ')[0] ?? ''})`,
          val: p.tokensT,
          color: '#fb7185',
          group: 'E1 Proxy'
        }))
      ].reverse()

      return {
        animationDuration: 260,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const item = first?.dataIndex !== undefined ? rows[first.dataIndex] : undefined
            if (!item) return ''
            const extra =
              item.label === 'Epoch AI Prior (mid)'
                ? `<br/>Range: ${env.epochAiEnvelopeLowT}T–${env.epochAiEnvelopeHighT.toLocaleString('en-US')}T`
                : item.label === 'Combined W1+Silos'
                  ? `<br/>+9.1% vs Epoch 300T prior`
                  : ''
            return `<strong>${item.label}</strong><br/>Mid: ${item.val.toFixed(2)}T tokens<br/>Layer: ${item.group}${extra}`
          }
        },
        grid: { left: 155, right: 32, top: 24, bottom: 32 },
        xAxis: {
          type: 'value',
          name: 'Trillions (T)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `${v}T` }
        },
        yAxis: {
          type: 'category',
          data: rows.map((r) => r.label),
          axisLabel: { fontSize: 10 }
        },
        series: [
          {
            name: 'Token Envelope',
            type: 'bar',
            data: rows.map((r) => ({
              value: r.val,
              itemStyle: { color: r.color, opacity: r.group === 'Prior' ? 0.65 : 0.9 }
            })),
            label: {
              show: true,
              position: 'right',
              fontFamily: HUD_FONT_FAMILY,
              fontSize: 9,
              color: '#a1a1aa',
              formatter: (params: unknown) => {
                const v = (params as { value?: number }).value
                return typeof v === 'number' ? `${v >= 10 ? v.toFixed(1) : v.toFixed(2)}T` : ''
              }
            }
          }
        ]
      }
    }

    if (heroMode === 'books') {
      const sorted = [...books].reverse()
      return {
        animationDuration: 260,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const b = first?.dataIndex !== undefined ? sorted[first.dataIndex] : undefined
            if (!b) return ''
            return [
              `<strong>${b.label}</strong>`,
              `Access: ${humanizeToken(b.accessBucket)} · conf ${b.confidence}`,
              `Mid: ${b.midT?.toFixed(3) ?? '—'}T (range ${b.lowT?.toFixed(3) ?? '—'}–${b.highT?.toFixed(3) ?? '—'}T)`,
              `WorldCat share: ${b.shareGlobalPct?.toFixed(2) ?? '—'}%`,
              `Citation: ${b.sourceIdCitation} (metadata-only)`
            ].join('<br/>')
          }
        },
        grid: { left: 195, right: 38, top: 24, bottom: 32 },
        xAxis: {
          type: 'value',
          name: 'Trillions (T)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `${v}T` }
        },
        yAxis: {
          type: 'category',
          data: sorted.map((b) => b.label),
          axisLabel: { fontSize: 10 }
        },
        series: [
          {
            name: 'Mid ceiling (T)',
            type: 'bar',
            data: sorted.map((b) => ({
              value: b.midT ?? 0,
              itemStyle: { color: ACCESS_COLOR[b.accessBucket] ?? '#94a3b8', opacity: 0.9 }
            })),
            label: {
              show: true,
              position: 'right',
              fontFamily: HUD_FONT_FAMILY,
              fontSize: 9,
              color: '#a1a1aa',
              formatter: (params: unknown) => {
                const idx = (params as { dataIndex?: number }).dataIndex
                const b = idx !== undefined ? sorted[idx] : undefined
                if (!b || b.midT === null) return ''
                return `${b.midT >= 1 ? b.midT.toFixed(2) : b.midT.toFixed(3)}T`
              }
            }
          },
          {
            name: 'Low–High Range',
            type: 'custom',
            silent: true,
            renderItem: (_params, api) => {
              const idx = api.value(0)
              const low = api.value(1)
              const high = api.value(2)
              if (typeof idx !== 'number' || typeof low !== 'number' || typeof high !== 'number') return null
              const y = api.coord([0, idx])[1]
              const x1 = api.coord([low, idx])[0]
              const x2 = api.coord([high, idx])[0]
              if (typeof y !== 'number' || typeof x1 !== 'number' || typeof x2 !== 'number') return null
              return {
                type: 'group',
                children: [
                  {
                    type: 'line',
                    shape: { x1, y1: y, x2, y2: y },
                    style: { stroke: 'rgba(244,244,245,0.75)', lineWidth: 1.5 }
                  },
                  {
                    type: 'line',
                    shape: { x1, y1: y - 4, x2: x1, y2: y + 4 },
                    style: { stroke: 'rgba(244,244,245,0.75)', lineWidth: 1.5 }
                  },
                  {
                    type: 'line',
                    shape: { x1: x2, y1: y - 4, x2: x2, y2: y + 4 },
                    style: { stroke: 'rgba(244,244,245,0.75)', lineWidth: 1.5 }
                  }
                ]
              }
            },
            data: sorted.map((b, idx) => [idx, b.lowT ?? 0, b.highT ?? 0])
          }
        ]
      }
    }

    // Default: 'waves' — overlap-free Wave 1 (open vs non-open) + silos vs Wave 2 RLVR vs Wave 3 telemetry
    const categories = [
      'Wave 1 Public (Overlap-Free)',
      '1P Platform Silos (W1)',
      'Wave 2 RLVR (Field-Attr.)',
      'Wave 2 Catalog (Non-Add.)',
      'Wave 3 Telemetry (Mid)'
    ]
    return {
      animationDuration: 260,
      legend: { top: 4, right: 12 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (raw: unknown) => {
          const arr = Array.isArray(raw) ? raw : [raw]
          const first = arr[0] as { dataIndex?: number } | undefined
          const idx = first?.dataIndex ?? 0
          const notes = [
            `Open ${env.wave1OpenMidT.toFixed(2)}T (${env.wave1OpenSharePct}%) + Non-Open ${env.wave1NonOpenMidT.toFixed(2)}T = ${env.wave1NonOverlapping28FieldsMidT.toFixed(2)}T<br/>Range: ${env.wave1NonOverlapping28FieldsLowT}T–${env.wave1NonOverlapping28FieldsHighT}T · Raw overlapping catalog sum: ${data.meta.rawCatalogWave1MidT.toFixed(2)}T`,
            `Google/Meta/X private silos: ${env.firstPartyPlatformSilosMidT.toFixed(2)}T<br/>Combined W1+Silos = ${env.combinedWave1PlusSilosMidT.toFixed(2)}T (+9.1% vs Epoch 300T prior)`,
            `Field-attributed Wave 2 RLVR rollouts: ${env.wave2RlvrMidT.toFixed(2)}T`,
            `4 source_catalog rows (20T RLVR + 10T synthetic + 0.51T licensed): ${data.meta.rawCatalogWave2MidT.toFixed(2)}T`,
            `IDE code 5T + Desktop CU 2T = ${env.wave3TelemetryMidT.toFixed(2)}T<br/>Embodied robotics telemetry: honest null tokens`
          ]
          return `<strong>${categories[idx] ?? ''}</strong><br/>${notes[idx] ?? ''}`
        }
      },
      grid: { left: 56, right: 24, top: 54, bottom: 52 },
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { fontSize: 9.5, interval: 0, width: 110, overflow: 'break' }
      },
      yAxis: {
        type: 'value',
        name: 'Trillions (T)',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
        axisLabel: { formatter: (v: number) => `${v}T` }
      },
      series: [
        {
          name: 'Open Permissive / OA',
          type: 'bar',
          stack: 'w',
          data: [env.wave1OpenMidT, 0, 0, 10, 0],
          itemStyle: { color: '#34d399' }
        },
        {
          name: 'Non-Open Public / Licensed',
          type: 'bar',
          stack: 'w',
          data: [env.wave1NonOpenMidT, 0, 0, 0.51, 0],
          itemStyle: { color: '#38bdf8' }
        },
        {
          name: 'First-Party Silos / Proprietary',
          type: 'bar',
          stack: 'w',
          data: [0, env.firstPartyPlatformSilosMidT, env.wave2RlvrMidT, 20, env.wave3TelemetryMidT],
          itemStyle: { color: '#a78bfa' }
        }
      ]
    }
  }, [books, data.meta, env, heroMode])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(() => {
    if (heroMode === 'books') {
      return books.map((b) => ({
        obs_id: b.obsId,
        label: b.label,
        access_bucket: b.accessBucket,
        low_t: b.lowT,
        mid_t: b.midT,
        high_t: b.highT,
        share_worldcat_pct: b.shareGlobalPct,
        confidence: b.confidence,
        source_id_citation: b.sourceIdCitation
      }))
    }
    if (heroMode === 'envelope') {
      return [
        { component: 'Common Crawl Filtered (W1)', tokens_t: env.commonCrawlFilteredMidT, layer: 'overlap_free' },
        { component: 'WorldCat Unique Books (W1)', tokens_t: env.worldcatUniqueBooksMidT, layer: 'overlap_free' },
        { component: 'Bio Sequence Banks (W1)', tokens_t: env.bioSequenceBanksMidT, layer: 'overlap_free' },
        { component: 'Code SWH+SE (W1)', tokens_t: env.codeSwhAndSeMidT, layer: 'overlap_free' },
        { component: 'OpenAlex Prose (W1)', tokens_t: env.openalexScholarlyProseMidT, layer: 'overlap_free' },
        { component: 'Patents USPTO/EPO (W1)', tokens_t: env.patentsUsptoEpoMidT, layer: 'overlap_free' },
        { component: 'Legal & SEC (W1)', tokens_t: env.legalAndSecMidT, layer: 'overlap_free' },
        { component: 'First-Party Silos', tokens_t: env.firstPartyPlatformSilosMidT, layer: 'silo' },
        { component: 'Combined W1 + Silos', tokens_t: env.combinedWave1PlusSilosMidT, layer: 'total' },
        { component: 'Epoch AI Prior Mid', tokens_t: env.epochAiEnvelopeMidT, layer: 'prior' },
        ...env.openCorpusReferenceProxies.map((p) => ({
          component: `${p.corpusId} ${p.slice}`,
          tokens_t: p.tokensT,
          layer: 'e1_proxy'
        }))
      ]
    }
    return [
      {
        layer: 'Wave 1 Public Overlap-Free',
        open_t: env.wave1OpenMidT,
        non_open_t: env.wave1NonOpenMidT,
        silo_or_prop_t: 0,
        note: `Raw catalog ${data.meta.rawCatalogWave1MidT}T overlaps; 2 null aggregators`
      },
      {
        layer: 'Wave 1 First-Party Silos',
        open_t: 0,
        non_open_t: 0,
        silo_or_prop_t: env.firstPartyPlatformSilosMidT,
        note: `Combined W1+Silos=${env.combinedWave1PlusSilosMidT}T`
      },
      {
        layer: 'Wave 2 RLVR Field-Attributed',
        open_t: 0,
        non_open_t: 0,
        silo_or_prop_t: env.wave2RlvrMidT,
        note: `Catalog sum ${data.meta.rawCatalogWave2MidT}T (4 sources)`
      },
      {
        layer: 'Wave 3 Behavioral Telemetry',
        open_t: 0,
        non_open_t: 0,
        silo_or_prop_t: env.wave3TelemetryMidT,
        note: 'Embodied robotics null tokens'
      }
    ]
  }, [books, data.meta, env, heroMode])

  const subtitle =
    heroMode === 'envelope'
      ? `327.29T combined vs 300T Epoch prior [100T–1,000T] · 8 E1 open-corpus proxies.`
      : heroMode === 'books'
        ? `11 metadata-only ceilings (low/mid/high T) · zero shadow URLs or payload links.`
        : `Overlap-free 69.29T W1 (+258T silos) vs 20T W2 RLVR & 7T W3 · raw 467.13T non-additive.`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70" aria-label="Corpora hero view">
          {(
            [
              ['waves', 'Waves 1→2→3'],
              ['envelope', 'Global Envelope vs 300T'],
              ['books', 'Book Ceilings (Meta-Only)']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={heroMode === key}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${heroMode === key ? 'tab-active text-primary' : ''}`}
              onClick={() => {
                setHeroMode(key)
                writeUrlParam('heroMode', key, 'waves')
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={400}
        title="Global Training Data Universe: Waves 1–3, Overlap-Free Envelope & Book Ceilings"
        subtitle={subtitle}
        sourceBadge={heroMode === 'books' ? 'v_book_supply_ceilings' : 'analyze:fields'}
        ariaLabel="Training data waves 1 to 3 token envelope, Epoch AI reconciliation, and metadata-only book supply ceilings"
        csvRows={csvRows}
        csvFilename={`corpora-hero-${heroMode}.csv`}
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 px-1 text-[10px] text-base-content/70">
        <span className="badge badge-outline badge-xs border-accent/40 text-accent">
          50-step p=0.95: {ckpt.unverifiedEndToEndPct}% → {ckpt.checkpointedEndToEndPct}% k=5 (
          {ckpt.reliabilityGainFactor}×)
        </span>
        <span className="badge badge-outline badge-xs border-info/40 text-info">
          MCP 50→5 p=0.98: {mcp.rawGuiSuccessPct}% → {mcp.mcpApiSuccessPct}% ({mcp.gainFactor}×)
        </span>
      </div>
    </div>
  )
}
