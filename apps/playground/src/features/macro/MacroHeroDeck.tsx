import { HudChart } from '@components/HudChart'
import type { MacroPayload } from '@data/builders/macro'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  buildCircularFinancingGraph,
  buildSpofDagGraph,
  unpackChips,
  unpackLongDureeEntities,
  unpackShiller,
  unpackSpofNodes
} from './macro-engine'
import {
  CAP_HERO_MODES,
  type CapHeroMode,
  dispatchMacroSectionChange,
  GEO_HERO_MODES,
  type GeoHeroMode,
  INFRA_HERO_MODES,
  type InfraHeroMode,
  MACRO_SECTIONS,
  type MacroSection,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface MacroHeroDeckProps {
  readonly data: MacroPayload
}

const RISK_COLOR: Readonly<Record<string, string>> = {
  extreme: '#fb7185',
  high: '#fbbf24',
  medium: '#38bdf8',
  low: '#34d399'
}

const STATUS_COLOR: Readonly<Record<string, string>> = {
  china_dominant_exporter: '#34d399',
  commercial_parity_or_cost_leader: '#38bdf8',
  lagging_1_to_3_gen: '#fbbf24',
  pilot_or_prototype_only: '#a78bfa',
  zero_domestic_hvm_chokepoint: '#fb7185',
  not_applicable: '#94a3b8'
}

export const MacroHeroDeck = ({ data }: MacroHeroDeckProps) => {
  const [section, setSection] = useState<MacroSection>('infra')
  const [infraHero, setInfraHero] = useState<InfraHeroMode>('dag')
  const [hbm4, setHbm4] = useState(false)
  const [capHero, setCapHero] = useState<CapHeroMode>('leverage')
  const [geoHero, setGeoHero] = useState<GeoHeroMode>('collision')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', MACRO_SECTIONS, 'infra'))
      setInfraHero(readUrlParam(params, 'infraHero', INFRA_HERO_MODES, 'dag'))
      setHbm4(params.get('hbm4') === '1')
      setCapHero(readUrlParam(params, 'capHero', CAP_HERO_MODES, 'leverage'))
      setGeoHero(readUrlParam(params, 'geoHero', GEO_HERO_MODES, 'collision'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const spofRows = useMemo(() => unpackSpofNodes(data.infra.spofNodes, data.dicts), [data.infra.spofNodes, data.dicts])
  const chipRows = useMemo(() => unpackChips(data.infra.chips), [data.infra.chips])
  const shillerRows = useMemo(() => unpackShiller(data.capital.shiller), [data.capital.shiller])
  const entityRows = useMemo(
    () => unpackLongDureeEntities(data.geopolitics.panel, data.dicts),
    [data.geopolitics.panel, data.dicts]
  )

  const spofGraph = useMemo(
    () => buildSpofDagGraph(spofRows, data.infra.spofEdges, hbm4),
    [spofRows, data.infra.spofEdges, hbm4]
  )

  const circularGraph = useMemo(() => buildCircularFinancingGraph(data.capital.circular), [data.capital.circular])

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (section === 'infra') {
      if (infraHero === 'chips') {
        const complete = chipRows.filter((r) => r.complete)
        return {
          title: 'Global AI Accelerator Supply — Complete 6-Vendor Panel',
          subtitle: `Through ${data.meta.latestCompleteChipQuarter} (31.65M H100e) · partial 2026-Q3/Q4 masked.`,
          sourceBadge: 'v_chip_supply_quarterly',
          csvName: 'macro-chips-complete-panel.csv',
          csvRows: chipRows.map((r) => ({
            quarter: r.quarter,
            vendors: r.vendors,
            complete_6vendor: r.complete,
            cum_h100e_m: r.cumH100eM,
            q_h100e_m: r.qH100eM,
            cum_power_gw: r.cumPowerGw,
            nvidia_share_pct: r.complete ? r.nvidiaSharePct : null
          })),
          option: {
            animationDuration: 260,
            legend: { top: 2, type: 'scroll' },
            tooltip: { trigger: 'axis' },
            grid: { left: 56, right: 56, top: 56, bottom: 38 },
            xAxis: { type: 'category', data: complete.map((r) => r.quarter), axisLabel: { fontSize: 10 } },
            yAxis: [
              { type: 'value', name: 'Cum. H100e (M)', nameTextStyle: { fontSize: 10, color: '#a1a1aa' } },
              {
                type: 'value',
                name: 'NVDA Share (%)',
                min: 0,
                max: 100,
                nameTextStyle: { fontSize: 10, color: '#a1a1aa' },
                axisLabel: { formatter: (v: number) => `${v}%` }
              }
            ],
            series: [
              {
                name: 'Cum. H100e (M)',
                type: 'bar',
                data: complete.map((r) => r.cumH100eM ?? 0),
                itemStyle: { color: '#22d3ee', opacity: 0.8 }
              },
              {
                name: 'China Mkt H100e (M)',
                type: 'bar',
                data: complete.map((r) => r.chinaCumH100eM ?? 0),
                itemStyle: { color: '#fb7185', opacity: 0.9 }
              },
              {
                name: 'NVIDIA Share (%)',
                type: 'line',
                yAxisIndex: 1,
                smooth: false,
                data: complete.map((r) => r.nvidiaSharePct),
                lineStyle: { color: '#fbbf24', width: 2 },
                itemStyle: { color: '#fbbf24' }
              }
            ]
          }
        }
      }

      if (infraHero === 'shocks') {
        const horizons = ['2027-2030', '2027-2035', '2027-2040']
        const pickVal = (h: string, env: string, key: 'severeHalt' | 'anyCluster' | 'naiveAll19'): number => {
          const found = data.infra.shocks.matrix.find((m) => m.horizon === h && m.envelope === env)
          return found ? Number((found[key] * 100).toFixed(2)) : 0
        }
        return {
          title: '5-Cluster Compound Supply-Shock Hazard [E5_STRUCTURAL_ESTIMATE]',
          subtitle: 'Cumulative halt vs any-cluster vs naive independent 19-node baseline (%).',
          sourceBadge: 'analyze:spof · E5',
          csvName: 'macro-compound-shocks.csv',
          csvRows: data.infra.shocks.matrix.map((m) => ({
            horizon: m.horizon,
            envelope: m.envelope,
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            severe_halt_pct: Number((m.severeHalt * 100).toFixed(2)),
            growth_throttle_pct: Number((m.growthThrottle * 100).toFixed(2)),
            any_cluster_pct: Number((m.anyCluster * 100).toFixed(2)),
            naive_all19_pct: Number((m.naiveAll19 * 100).toFixed(2))
          })),
          option: {
            animationDuration: 260,
            legend: { top: 2, type: 'scroll' },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 52, right: 24, top: 56, bottom: 38 },
            xAxis: { type: 'category', data: horizons, axisLabel: { fontSize: 10 } },
            yAxis: {
              type: 'value',
              max: 100,
              name: 'Cum. Prob (%)',
              axisLabel: { formatter: (v: number) => `${v}%` }
            },
            series: [
              {
                name: 'Severe Halt (Low)',
                type: 'bar',
                data: horizons.map((h) => pickVal(h, 'low', 'severeHalt')),
                itemStyle: { color: '#34d399' }
              },
              {
                name: 'Severe Halt (Mid)',
                type: 'bar',
                data: horizons.map((h) => pickVal(h, 'mid', 'severeHalt')),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Severe Halt (High)',
                type: 'bar',
                data: horizons.map((h) => pickVal(h, 'high', 'severeHalt')),
                itemStyle: { color: '#fb7185' }
              },
              {
                name: 'Any Cluster (Mid)',
                type: 'line',
                data: horizons.map((h) => pickVal(h, 'mid', 'anyCluster')),
                lineStyle: { color: '#22d3ee', width: 2 },
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'Naive Indep. 19 (Mid)',
                type: 'line',
                data: horizons.map((h) => pickVal(h, 'mid', 'naiveAll19')),
                lineStyle: { color: '#94a3b8', type: 'dashed', width: 1.5 },
                itemStyle: { color: '#94a3b8' }
              }
            ]
          }
        }
      }

      // Default infra hero: 19-node SPOF DAG
      const byDepth = new Map<number, typeof spofGraph.nodes>()
      for (const n of spofGraph.nodes) {
        const list = byDepth.get(n.depth) ?? []
        byDepth.set(n.depth, [...list, n])
      }
      const graphNodes = spofGraph.nodes.map((n) => {
        const layer = byDepth.get(n.depth) ?? [n]
        const idx = layer.findIndex((x) => x.id === n.id)
        const spread = layer.length === 1 ? 0.5 : idx / (layer.length - 1)
        const x = (n.depth / Math.max(1, spofGraph.maxDepth)) * 900
        const y = spread * 320 + 20
        return {
          id: n.id,
          name: n.name.length > 22 ? `${n.name.slice(0, 21)}…` : n.name,
          x,
          y,
          symbolSize: Math.max(16, Math.min(36, 14 + n.transDesc * 2.4)),
          itemStyle: { color: RISK_COLOR[n.kineticRisk] ?? '#38bdf8', borderColor: '#0a0a0a', borderWidth: 1 },
          label: {
            show: true,
            position: (n.depth === 0 ? 'right' : 'bottom') as 'right' | 'bottom',
            fontSize: 9,
            color: '#e4e4e7',
            backgroundColor: 'rgba(10,10,10,0.82)',
            padding: [1, 3]
          },
          value: n.concPct ?? 0,
          raw: n
        }
      })
      return {
        title: `19-Node Hardware SPOF DAG (${spofGraph.edgeCount} edges · depth ${spofGraph.maxDepth})`,
        subtitle: hbm4
          ? 'HBM4 sensitivity active: tsmc-advanced-node → hbm-memory (depth 4→5, HBM anc. 6→10).'
          : 'Baseline 0-cycle DAG · size = transitive descendants · color = embargo/kinetic risk.',
        sourceBadge: 'analyze:spof',
        csvName: `macro-spof-dag-${hbm4 ? 'hbm4' : 'base'}.csv`,
        csvRows: spofGraph.nodes.map((n) => ({
          id: n.id,
          name: n.name,
          depth: n.depth,
          trans_ancestors: n.transAnc,
          trans_descendants: n.transDesc,
          top_conc_pct: n.concPct,
          halt_mid_mo: n.haltMid,
          kinetic_risk: n.kineticRisk
        })),
        option: {
          animationDuration: 260,
          tooltip: {
            trigger: 'item',
            formatter: (params: unknown) => {
              const p = params as {
                dataType?: string
                data?: { source?: string; target?: string; raw?: (typeof spofGraph.nodes)[number] }
              }
              if (p.dataType === 'edge') return `${p.data?.source ?? ''} → ${p.data?.target ?? ''}`
              const raw = p.data?.raw
              if (!raw) return ''
              return `<strong>${raw.name}</strong><br/>Depth ${raw.depth} · Desc ${raw.transDesc} · Anc ${raw.transAnc}<br/>Geo: ${raw.dominantGeo} (${raw.concPct ?? '—'}%)<br/>Mid halt: ${raw.haltMid ?? '—'} mo · Risk: ${raw.kineticRisk}`
            }
          },
          series: [
            {
              type: 'graph',
              layout: 'none',
              roam: 'move',
              labelLayout: { hideOverlap: true },
              left: 'center',
              top: 'middle',
              zoom: 1.08,
              edgeSymbol: ['none', 'arrow'],
              edgeSymbolSize: [0, 7],
              data: graphNodes,
              links: spofGraph.edges.map(([source, target]) => ({
                source,
                target,
                lineStyle: {
                  color:
                    hbm4 && source === 'tsmc-advanced-node' && target === 'hbm-memory'
                      ? '#fb7185'
                      : 'rgba(244,244,245,0.28)',
                  width: hbm4 && source === 'tsmc-advanced-node' && target === 'hbm-memory' ? 2.5 : 1.2,
                  curveness: hbm4 && source === 'tsmc-advanced-node' && target === 'hbm-memory' ? 0.2 : 0.08
                }
              }))
            }
          ]
        }
      }
    }

    if (section === 'capital') {
      if (capHero === 'circular') {
        const left = circularGraph.nodes.filter((n) => n.group === 'hyperscaler')
        const right = circularGraph.nodes.filter((n) => n.group === 'lab_neocloud')
        const ctrl = circularGraph.nodes.filter((n) => n.group === 'fraud_control_2000')
        const gNodes = [
          ...left.map((n, i) => ({
            id: n.id,
            name: n.label,
            x: 120,
            y: 40 + i * (280 / Math.max(1, left.length - 1)),
            symbolSize: Math.max(18, Math.min(44, 14 + Math.sqrt(n.valueUsdB) * 1.4)),
            itemStyle: { color: '#22d3ee' },
            label: { show: true, position: 'left' as const, fontSize: 10, color: '#f4f4f5' },
            value: n.valueUsdB
          })),
          ...right.map((n, i) => ({
            id: n.id,
            name: n.label,
            x: 520,
            y: 40 + i * (280 / Math.max(1, right.length - 1)),
            symbolSize: Math.max(16, Math.min(40, 12 + Math.sqrt(n.valueUsdB) * 1.2)),
            itemStyle: { color: '#a78bfa' },
            label: { show: true, position: 'right' as const, fontSize: 10, color: '#f4f4f5' },
            value: n.valueUsdB
          })),
          ...ctrl.map((n, i) => ({
            id: n.id,
            name: `${n.label} (2000)`,
            x: 780,
            y: 80 + i * 95,
            symbolSize: 20,
            itemStyle: { color: '#fb7185' },
            label: { show: true, position: 'bottom' as const, fontSize: 9, color: '#fb7185' },
            value: n.valueUsdB
          }))
        ]
        return {
          title: 'Circular Financing Graph: 9 GAAP-Disclosed E1 Pools vs. 2000 Controls',
          subtitle: '2026 disclosed commitments vs Lucent ($1.15B) & Nortel ($1.40B) SEC AAER fraud controls.',
          sourceBadge: 'macro-audit',
          csvName: 'macro-circular-financing.csv',
          csvRows: circularGraph.links.map((l) => ({
            deal_id: l.dealId,
            source: l.source,
            target: l.target,
            principal_usd_b: l.principalUsdB,
            is_2000_fraud_control: l.isFraudControl2000,
            note: l.note
          })),
          option: {
            animationDuration: 260,
            tooltip: {
              trigger: 'item',
              formatter: (params: unknown) => {
                const p = params as {
                  dataType?: string
                  data?: {
                    name?: string
                    value?: number
                    source?: string
                    target?: string
                    principalUsdB?: number
                    note?: string
                  }
                }
                if (p.dataType === 'edge') {
                  return `<strong>${p.data?.source} → ${p.data?.target}</strong><br/>$${p.data?.principalUsdB}B · ${p.data?.note ?? ''}`
                }
                return `<strong>${p.data?.name}</strong><br/>Gross pool sum: $${p.data?.value}B (non-additive)`
              }
            },
            series: [
              {
                type: 'graph',
                layout: 'none',
                roam: 'move',
                left: 'center',
                top: 'middle',
                zoom: 1.05,
                edgeSymbol: ['none', 'arrow'],
                edgeSymbolSize: [0, 7],
                data: gNodes,
                links: circularGraph.links.map((l) => ({
                  source: l.source,
                  target: l.target,
                  principalUsdB: l.principalUsdB,
                  note: l.note,
                  lineStyle: {
                    color: l.isFraudControl2000 ? '#fb7185' : '#34d399',
                    type: l.isFraudControl2000 ? 'dashed' : 'solid',
                    width: Math.max(1.2, Math.min(6, Math.sqrt(l.principalUsdB) * 0.4)),
                    curveness: 0.1
                  }
                }))
              }
            ]
          }
        }
      }

      if (capHero === 'bubbles') {
        return {
          title: 'Shiller CAPE (1881–2026) & Historical Bubble Peak Overlay',
          subtitle: '2026-08 peak 41.09 (#2, −7.0% vs 1999-12 44.20) · AI defaults right-censored.',
          sourceBadge: 'v_equity_valuation_cycles',
          csvName: 'macro-shiller-cape.csv',
          csvRows: shillerRows.map((r) => ({
            period: r.period,
            shiller_cape: r.cape,
            tr_cape: r.trCape,
            ecy_pct: r.ecyPct,
            hy_oas_bps: r.hyOasBps,
            real_10y_pct: r.real10yPct
          })),
          option: {
            animationDuration: 260,
            legend: { top: 2, type: 'scroll' },
            tooltip: { trigger: 'axis' },
            grid: { left: 52, right: 52, top: 56, bottom: 28 },
            xAxis: { type: 'category', data: shillerRows.map((r) => r.period), axisLabel: { fontSize: 10 } },
            yAxis: [
              { type: 'value', name: 'CAPE', nameTextStyle: { fontSize: 10, color: '#a1a1aa' } },
              {
                type: 'value',
                name: 'ECY (%)',
                nameTextStyle: { fontSize: 10, color: '#a1a1aa' },
                axisLabel: { formatter: (v: number) => `${v}%` }
              }
            ],
            series: [
              {
                name: 'Shiller CAPE',
                type: 'line',
                showSymbol: false,
                data: shillerRows.map((r) => r.cape),
                lineStyle: { color: '#22d3ee', width: 2 },
                markPoint: {
                  data: [
                    { coord: ['1929-09', 32.56], name: '1929', itemStyle: { color: '#fbbf24' } },
                    { coord: ['1999-12', 44.2], name: '1999 #1', itemStyle: { color: '#fb7185' } },
                    { coord: ['2026-08', 41.09], name: '2026 #2', itemStyle: { color: '#34d399' } }
                  ]
                }
              },
              {
                name: 'Excess CAPE Yield (%)',
                type: 'line',
                yAxisIndex: 1,
                showSymbol: false,
                data: shillerRows.map((r) => r.ecyPct),
                lineStyle: { color: '#fbbf24', width: 1.5, type: 'dashed' }
              }
            ]
          }
        }
      }

      // Default capital hero: 4-tier hyperscaler leverage ladder + issuer Tier-4/EBITDA
      const fh = data.capital.fiveHyperscalers
      const nv = data.capital.nvidiaStandalone
      const issuers = data.capital.issuers.filter((i) =>
        ['oracle', 'meta-ai', 'amazon', 'microsoft', 'alphabet', 'nvidia'].includes(i.orgId)
      )
      const labels = [
        '5-Firm T1 Debt',
        '5-Firm T2 +Leases',
        '5-Firm T3 (PV70)',
        '5-Firm T4 Nominal',
        'NVDA T4+Backstops',
        'CoreWeave Debt'
      ]
      const vals = [
        fh.tier1DebtUsdB,
        fh.tier2OnBsUsdB,
        fh.tier3Pv70UsdB,
        fh.tier4NominalUsdB,
        nv.tier4PlusBackstopsUsdB,
        data.capital.coreweaveStandalone.totalDebtUsdB
      ]
      const mults = [
        fh.tier1ToEbitda,
        fh.tier2ToEbitda,
        fh.tier3Pv70ToEbitda,
        fh.tier4NominalToEbitda,
        nv.tier4PlusBackstopsToEbitda,
        null
      ]
      return {
        title: '4-Tier Reconsolidated Hyperscaler Leverage Ladder ($B)',
        subtitle: 'Non-overlapping $271.1B contingent pool separate from $4.78T/$1.28T gross channel AUM.',
        sourceBadge: 'v_macro_debt_reconsolidation',
        csvName: 'macro-leverage-ladder.csv',
        csvRows: issuers.map((i) => ({
          org_id: i.orgId,
          period: i.latestFiscalPeriod,
          tier1_b: i.tier1DebtUsdB,
          tier2_b: i.tier2OnBsUsdB,
          tier3_pv70_b: i.tier3Pv70UsdB,
          tier4_nominal_b: i.tier4NominalUsdB,
          tier4_to_ebitda: i.tier4NominalToEbitda,
          tier4_plus_backstops_b: i.tier4PlusBackstopsUsdB
        })),
        option: {
          animationDuration: 260,
          legend: { top: 2, left: 'center', type: 'scroll' },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 64, right: 64, top: 58, bottom: 46 },
          xAxis: { type: 'category', data: labels, axisLabel: { fontSize: 10, interval: 0 } },
          yAxis: [
            { type: 'value', name: 'USD ($B)', axisLabel: { formatter: (v: number) => `$${v}` } },
            { type: 'value', name: '× EBITDA', axisLabel: { formatter: (v: number) => `${v}×` } }
          ],
          series: [
            {
              name: 'Obligations ($B)',
              type: 'bar',
              data: vals.map((v, i) => ({
                value: v,
                itemStyle: { color: i <= 3 ? ['#38bdf8', '#22d3ee', '#fbbf24', '#fb7185'][i] : '#a78bfa' }
              }))
            },
            {
              name: '× TTM EBITDA',
              type: 'line',
              yAxisIndex: 1,
              data: mults,
              lineStyle: { color: '#34d399', width: 2 },
              itemStyle: { color: '#34d399' }
            }
          ]
        }
      }
    }

    // Geopolitics hero
    if (geoHero === 'china') {
      const bands = data.geopolitics.china.pricingBands
      const rollups = data.geopolitics.china.statusRollups
      return {
        title: 'China Parallel Stack: 19-SPOF Readiness & West/CN API Price Ratio',
        subtitle: '68 free/sentinel rows quarantined · 0 CN in ECI 165+ · pooledGrandMean: null.',
        sourceBadge: 'analyze:china-stack',
        csvName: 'macro-china-pricing-bands.csv',
        csvRows: bands.map((b) => ({
          band: b.band,
          cn_open_avg_usd: b.cnOpenAvgUsd,
          west_closed_avg_usd: b.westClosedAvgUsd,
          ratio: b.ratio,
          cn_open_models: b.cnOpenModels,
          west_closed_models: b.westClosedModels
        })),
        option: {
          animationDuration: 260,
          legend: { top: 2, type: 'scroll' },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: [
            { left: 52, right: '54%', top: 56, bottom: 48 },
            { left: '54%', right: 24, top: 56, bottom: 48 }
          ],
          xAxis: [
            {
              type: 'category',
              gridIndex: 0,
              data: rollups.map((r) => r.status.replaceAll('_', ' ').slice(0, 14)),
              axisLabel: { fontSize: 9, rotate: 18 }
            },
            { type: 'category', gridIndex: 1, data: bands.map((b) => b.band), axisLabel: { fontSize: 10 } }
          ],
          yAxis: [
            { type: 'value', gridIndex: 0, name: 'SPOFs (n=19)' },
            {
              type: 'value',
              gridIndex: 1,
              name: 'West / CN Ratio (×)',
              axisLabel: { formatter: (v: number) => `${v}×` }
            }
          ],
          series: [
            {
              name: 'SPOF Count',
              type: 'bar',
              xAxisIndex: 0,
              yAxisIndex: 0,
              data: rollups.map((r) => ({
                value: r.count,
                itemStyle: { color: STATUS_COLOR[r.status] ?? '#94a3b8' }
              }))
            },
            {
              name: 'West-Closed / CN-Open (×)',
              type: 'bar',
              xAxisIndex: 1,
              yAxisIndex: 1,
              data: bands.map((b) => b.ratio ?? 0),
              itemStyle: { color: '#fbbf24' }
            }
          ]
        }
      }
    }

    if (geoHero === 'waves') {
      const waves = [...data.geopolitics.longWaves].sort((a, b) => a.waveNumber - b.waveNumber)
      return {
        title: 'Kondratiev / Perez Long Waves 0–6 (1450–2026+)',
        subtitle: 'Installation → turning point → deployment eras · AI core silicon life 4.5 yr.',
        sourceBadge: 'analyze:long-duree',
        csvName: 'macro-long-waves.csv',
        csvRows: waves.map((w) => ({
          wave: w.waveNumber,
          name: w.name,
          start_year: w.startYear,
          turning_point: w.turningPointYear,
          end_year: w.endYear ?? 2026,
          hegemon: w.hegemon
        })),
        option: {
          animationDuration: 260,
          tooltip: {
            trigger: 'item',
            formatter: (params: unknown) => {
              const p = params as { dataIndex?: number }
              const w = p.dataIndex !== undefined ? waves[p.dataIndex] : undefined
              if (!w) return ''
              return `<strong>Wave ${w.waveNumber}: ${w.name}</strong><br/>${w.startYear} → ${w.turningPointYear ?? '?'} → ${w.endYear ?? 'Present'}<br/>Hegemon: ${w.hegemon}`
            }
          },
          grid: { left: 175, right: 28, top: 28, bottom: 36 },
          xAxis: { type: 'value', min: 1450, max: 2040, axisLabel: { fontSize: 10 } },
          yAxis: {
            type: 'category',
            data: waves.map((w) => `W${w.waveNumber} ${w.name.slice(0, 22)}`),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              type: 'custom',
              renderItem: (_params, api) => {
                const idx = api.value(0)
                const start = api.value(1)
                const turn = api.value(2)
                const end = api.value(3)
                if (typeof idx !== 'number' || typeof start !== 'number' || typeof end !== 'number') return null
                const y = api.coord([0, idx])[1]
                const xStart = api.coord([start, idx])[0]
                const xEnd = api.coord([end, idx])[0]
                if (typeof y !== 'number' || typeof xStart !== 'number' || typeof xEnd !== 'number') return null
                const xTurn = typeof turn === 'number' && turn > 0 ? api.coord([turn, idx])[0] : null
                const h = 14
                const children: {
                  type: 'rect'
                  shape: { x: number; y: number; width: number; height: number }
                  style: { fill: string }
                }[] =
                  xTurn !== null && typeof xTurn === 'number'
                    ? [
                        {
                          type: 'rect',
                          shape: { x: xStart, y: y - h / 2, width: Math.max(2, xTurn - xStart), height: h },
                          style: { fill: '#22d3ee' }
                        },
                        {
                          type: 'rect',
                          shape: { x: xTurn, y: y - h / 2, width: Math.max(2, xEnd - xTurn), height: h },
                          style: { fill: '#34d399' }
                        }
                      ]
                    : [
                        {
                          type: 'rect',
                          shape: { x: xStart, y: y - h / 2, width: Math.max(4, xEnd - xStart), height: h },
                          style: { fill: '#fbbf24' }
                        }
                      ]
                return { type: 'group', children }
              },
              data: waves.map((w, idx) => [idx, w.startYear, w.turningPointYear ?? 0, w.endYear ?? 2026])
            }
          ]
        }
      }
    }

    // Default geopolitics hero: 26-entity debt × OADR × OECD tax collision matrix
    const plotted = entityRows.filter((e) => e.debt2026 !== null && e.oadr2050 !== null)
    return {
      title: '26-Entity Long-Durée Collision Matrix: Debt/GDP × 2050 OADR',
      subtitle: 'Bubble size = 2024 OECD labor+VAT tax share · pooledLongDureeStressScore: null.',
      sourceBadge: 'v_long_duree_ring3_synthesis',
      csvName: 'macro-long-duree-collision.csv',
      csvRows: entityRows.map((e) => ({
        country: e.country,
        bloc: e.bloc,
        debt_2026_pct: e.debt2026,
        oadr_2050: e.oadr2050,
        wa_pop_idx_2050: e.wa2050,
        oecd_plus_vat_2024_pct: e.oecdPlusVat2024,
        mil_2025_usd_b: e.mil2025UsdB,
        sov_ai_usd_b: e.sovAiUsdB
      })),
      option: {
        animationDuration: 260,
        tooltip: {
          trigger: 'item',
          formatter: (params: unknown) => {
            const p = params as { data?: { row?: (typeof plotted)[number] } }
            const r = p.data?.row
            if (!r) return ''
            return `<strong>${r.country}</strong> (${r.bloc})<br/>Debt 2026: ${r.debt2026}% GDP · OADR 2050: ${r.oadr2050}<br/>WA-pop 2050: ${r.wa2050 ?? '—'} · Labor+VAT: ${r.oecdPlusVat2024 ?? '—'}%`
          }
        },
        grid: { left: 58, right: 32, top: 44, bottom: 46 },
        xAxis: { type: 'value', name: '2050 OADR (65+ / 15-64)', nameLocation: 'middle', nameGap: 26 },
        yAxis: { type: 'value', name: '2026 Debt (% GDP)' },
        series: [
          {
            type: 'scatter',
            data: plotted.map((r) => {
              const labelPosMap: Readonly<Record<string, 'top' | 'bottom' | 'left' | 'right'>> = {
                SE: 'top',
                NL: 'bottom',
                DE: 'top',
                ES: 'top',
                UA: 'bottom',
                FR: 'top',
                US: 'bottom',
                NO: 'bottom',
                TR: 'left',
                CN: 'bottom',
                KR: 'bottom',
                AU: 'right',
                TW: 'bottom',
                AE: 'right'
              }
              return {
                value: [r.oadr2050, r.debt2026],
                symbolSize: r.oecdPlusVat2024 !== null ? Math.max(12, Math.min(34, r.oecdPlusVat2024 * 0.36)) : 12,
                itemStyle: {
                  color: ['US', 'CN', 'JP', 'DE', 'KR'].includes(r.country) ? '#fb7185' : '#22d3ee',
                  opacity: 0.85
                },
                label: {
                  show: true,
                  position: labelPosMap[r.country] ?? 'top',
                  fontSize: 9.5,
                  color: '#f4f4f5',
                  backgroundColor: 'rgba(10,10,10,0.8)',
                  padding: [1, 3],
                  borderRadius: 0,
                  formatter: r.country
                },
                row: r
              }
            })
          }
        ]
      }
    }
  }, [capHero, chipRows, circularGraph, data, entityRows, geoHero, hbm4, infraHero, section, shillerRows, spofGraph])

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          role="tablist"
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          aria-label="Lens 6 macro sub-tabs"
        >
          {(
            [
              ['infra', 'Infra & SPOFs'],
              ['capital', 'Capital & Bubbles'],
              ['geopolitics', 'Geopolitics & TFP']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={section === key}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === key ? 'tab-active text-primary' : 'text-base-content/65'}`}
              onClick={() => {
                setSection(key)
                writeUrlParam('section', key, 'infra')
                dispatchMacroSectionChange(key)
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'infra' && (
            <>
              <select
                aria-label="Select infra chart view"
                className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
                value={infraHero}
                onChange={(e) => {
                  const next = e.target.value as InfraHeroMode
                  setInfraHero(next)
                  writeUrlParam('infraHero', next, 'dag')
                }}
              >
                <option value="dag">SPOF DAG</option>
                <option value="chips">Chips (Q2 Panel)</option>
                <option value="shocks">Shocks [E5]</option>
              </select>
              {infraHero === 'dag' && (
                <button
                  type="button"
                  className={`btn btn-xs font-mono-tabular shrink-0 whitespace-nowrap ${hbm4 ? 'btn-error' : 'btn-outline border-base-content/25'}`}
                  onClick={() => {
                    const next = !hbm4
                    setHbm4(next)
                    writeUrlParam('hbm4', next ? '1' : '0', '0')
                  }}
                >
                  HBM4 {hbm4 ? 'ON' : 'OFF'}
                </button>
              )}
            </>
          )}

          {section === 'capital' && (
            <select
              aria-label="Select capital chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={capHero}
              onChange={(e) => {
                const next = e.target.value as CapHeroMode
                setCapHero(next)
                writeUrlParam('capHero', next, 'leverage')
              }}
            >
              <option value="leverage">4-Tier Debt</option>
              <option value="circular">Circular Graph</option>
              <option value="bubbles">CAPE & Bubbles</option>
            </select>
          )}

          {section === 'geopolitics' && (
            <select
              aria-label="Select geopolitics chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={geoHero}
              onChange={(e) => {
                const next = e.target.value as GeoHeroMode
                setGeoHero(next)
                writeUrlParam('geoHero', next, 'collision')
              }}
            >
              <option value="collision">26-Entity Matrix</option>
              <option value="china">China Stack</option>
              <option value="waves">Waves 0–6</option>
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={500}
        title={title}
        subtitle={subtitle}
        sourceBadge={sourceBadge}
        ariaLabel={title}
        csvRows={csvRows}
        csvFilename={csvName}
      />
    </div>
  )
}
