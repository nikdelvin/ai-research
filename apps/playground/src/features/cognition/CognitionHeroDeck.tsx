import { HudChart } from '@components/HudChart'
import type { CognitionPayload } from '@data/builders/cognition'
import type { CsvPrimitive } from '@lib/csv-export'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  computeGenomicCompressionRatios,
  computeWallSocketBitsPerJoule,
  DNA_DENOMINATORS,
  ECO_PILLAR_META,
  EVOLUTIONARY_CLASS_META,
  formatCompactMultiplier,
  formatCompactYears,
  HORIZON_LABELS,
  scaleSiliconBitsPerSec,
  unpackBandwidth,
  unpackEcologicalCrossRef,
  unpackMilestones,
  unpackSubsystems
} from './cognition-engine'
import {
  BITS_PER_TOK_OPTIONS,
  type BitsPerTokOption,
  BW_HERO_MODES,
  type BwHeroMode,
  COGNITION_PARAMS_EVENT,
  COGNITION_SECTIONS,
  type CognitionParamPatch,
  type CognitionSection,
  DNA_DENOM_KEYS,
  type DnaDenomKey,
  dispatchCognitionSectionChange,
  dispatchCognitionSubsystemSelect,
  GEN_HERO_MODES,
  type GenHeroMode,
  MORAVEC_HERO_MODES,
  type MoravecHeroMode,
  ONSET_BOUNDS,
  type OnsetBound,
  PROS_HERO_MODES,
  type ProsHeroMode,
  readClampedNumberParam,
  readFreeTextParam,
  readUrlParam,
  writeUrlParam
} from './url-state'

interface CognitionHeroDeckProps {
  readonly data: CognitionPayload
}

const SECTION_TABS: readonly { readonly id: CognitionSection; readonly label: string }[] = [
  { id: 'moravec', label: 'Inverse-Moravec (12)' },
  { id: 'bandwidth', label: 'Bandwidth Atlas (59)' },
  { id: 'genomic', label: 'Genomic & Recycling' },
  { id: 'prosthetics', label: 'Prosthetics & BCI (27)' }
]

const MORAVEC_LABELS: Readonly<Record<MoravecHeroMode, string>> = {
  onset: 'Onset vs Polarity',
  ols: 'OLS Boundary Audit',
  loo: 'LOO Jackknife',
  vla: 'VLA Dual-System (27)'
}

const BW_LABELS: Readonly<Record<BwHeroMode, string>> = {
  ladder: 'Serving-Scale Ladder',
  bitsperj: 'bits/J (TGP vs PUE)',
  latency: 'Latency/Power/RULER',
  bci: 'Wave 1 BCI/HCI (6)'
}

const GEN_LABELS: Readonly<Record<GenHeroMode, string>> = {
  compression: 'DNA vs Connectome (log)',
  regimes: '3-Timescale Split (12)',
  bio20w: '20 W Bio Baseline Gap',
  milestones: 'Milestones (2019–2026)'
}

const PROS_LABELS: Readonly<Record<ProsHeroMode, string>> = {
  rctsplit: '18 RCTs (9+/9-)',
  ecocross: 'Ecological Cross-Link (24)',
  forecasts: '27 Forecast Horizons',
  divergence: 'External Divergences (5)'
}

const shortSubLabel = (name: string): string => (name.length > 26 ? `${name.slice(0, 24)}…` : name)

export const CognitionHeroDeck = ({ data }: CognitionHeroDeckProps) => {
  const [section, setSection] = useState<CognitionSection>('moravec')
  const [moravecHero, setMoravecHero] = useState<MoravecHeroMode>('onset')
  const [bwHero, setBwHero] = useState<BwHeroMode>('ladder')
  const [genHero, setGenHero] = useState<GenHeroMode>('compression')
  const [prosHero, setProsHero] = useState<ProsHeroMode>('rctsplit')
  const [onsetBound, setOnsetBound] = useState<OnsetBound>('mid')
  const [bitsPerTok, setBitsPerTok] = useState<BitsPerTokOption>('5.5')
  const [pueMult, setPueMult] = useState<number>(1.0)
  const [dnaDenom, setDnaDenom] = useState<DnaDenomKey>('raw_t2t')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', COGNITION_SECTIONS, 'moravec'))
      setMoravecHero(readUrlParam(params, 'moravecHero', MORAVEC_HERO_MODES, 'onset'))
      setBwHero(readUrlParam(params, 'bwHero', BW_HERO_MODES, 'ladder'))
      setGenHero(readUrlParam(params, 'genHero', GEN_HERO_MODES, 'compression'))
      setProsHero(readUrlParam(params, 'prosHero', PROS_HERO_MODES, 'rctsplit'))
      setOnsetBound(readUrlParam(params, 'onsetBound', ONSET_BOUNDS, 'mid'))
      setBitsPerTok(readUrlParam(params, 'bitsPerTok', BITS_PER_TOK_OPTIONS, '5.5'))
      setPueMult(readClampedNumberParam(params, 'pueMult', 1.0, 2.5, 1.0))
      setDnaDenom(readUrlParam(params, 'dnaDenom', DNA_DENOM_KEYS, 'raw_t2t'))
      const subParam = readFreeTextParam(params, 'subsystem', '')
      if (subParam && data.dicts.subIds.includes(subParam)) {
        dispatchCognitionSubsystemSelect(subParam)
      }
    }
    const handleParamsEvent = (event: Event): void => {
      const custom = event as CustomEvent<CognitionParamPatch>
      const patch = custom.detail
      if (!patch) return
      if (patch.onsetBound) setOnsetBound(patch.onsetBound)
      if (patch.bitsPerTok) setBitsPerTok(patch.bitsPerTok)
      if (typeof patch.pueMult === 'number') setPueMult(patch.pueMult)
      if (patch.dnaDenom) setDnaDenom(patch.dnaDenom)
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener(COGNITION_PARAMS_EVENT, handleParamsEvent)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener(COGNITION_PARAMS_EVENT, handleParamsEvent)
    }
  }, [data.dicts.subIds])

  const subsystems = useMemo(() => unpackSubsystems(data.subsystems, data.dicts), [data.subsystems, data.dicts])
  const bandwidth = useMemo(() => unpackBandwidth(data.bandwidth, data.dicts), [data.bandwidth, data.dicts])
  const milestones = useMemo(() => unpackMilestones(data.milestones, data.dicts), [data.milestones, data.dicts])
  const ecoRows = useMemo(
    () => unpackEcologicalCrossRef(data.ecologicalCrossRef, data.dicts),
    [data.ecologicalCrossRef, data.dicts]
  )

  const bitsNum = Number(bitsPerTok)
  const er = data.analysis.evolutionaryRecency
  const bw = data.analysis.bandwidthAtlas
  const r1a = data.analysis.ring1aBiologicalCoupling
  const r2b = data.analysis.ring2bEmbodiedVlaCoupling

  const handleSectionSelect = (next: CognitionSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'moravec')
    dispatchCognitionSectionChange(next)
  }

  const handleChartClick = (params: ECElementEvent): void => {
    if (section === 'moravec' && moravecHero === 'onset') {
      const datum = params.data as { readonly subId?: string } | undefined
      if (datum?.subId && data.dicts.subIds.includes(datum.subId)) {
        writeUrlParam('subsystem', datum.subId, '')
        dispatchCognitionSubsystemSelect(datum.subId)
      }
    }
    if (section === 'moravec' && moravecHero === 'loo' && typeof params.name === 'string') {
      if (data.dicts.subIds.includes(params.name)) {
        writeUrlParam('subsystem', params.name, '')
        dispatchCognitionSubsystemSelect(params.name)
      }
    }
  }

  // --- Built chart spec based on active section + sub-mode ---
  const chartSpec = useMemo<{
    readonly title: string
    readonly subtitle: string
    readonly sourceBadge: string
    readonly csvFilename: string
    readonly option: EChartsOption
    readonly csvRows: Record<string, CsvPrimitive>[]
  }>(() => {
    if (section === 'moravec') {
      if (moravecHero === 'onset') {
        const jitterBySubId = new Map<string, number>()
        for (let idx = 0; idx < subsystems.length; idx += 1) {
          const sub = subsystems[idx]
          if (sub) jitterBySubId.set(sub.id, ((idx % 3) - 1) * 0.14)
        }
        const rangeData = subsystems.map((s) => [
          s.log10Low,
          s.log10High,
          s.moravecPolarityScore + (jitterBySubId.get(s.id) ?? 0)
        ])
        const classSeries = (['embodied_closed_loop', 'sensory_feedforward', 'symbolic_cultural'] as const).map(
          (cls) => ({
            name: EVOLUTIONARY_CLASS_META[cls].label,
            type: 'scatter' as const,
            symbolSize: 13,
            itemStyle: { color: EVOLUTIONARY_CLASS_META[cls].color, borderColor: '#0a0a0a', borderWidth: 1.2 },
            data: subsystems
              .filter((s) => s.evolutionaryClass === cls)
              .map((s) => ({
                value: [
                  onsetBound === 'low' ? s.log10Low : onsetBound === 'high' ? s.log10High : s.log10Mid,
                  s.moravecPolarityScore + (jitterBySubId.get(s.id) ?? 0)
                ],
                name: s.name,
                subId: s.id,
                polarityScore: s.moravecPolarityScore,
                onsetRange: `${formatCompactYears(s.onsetLow)}–${formatCompactYears(s.onsetHigh)}`
              }))
          })
        )
        return {
          title: 'Evolutionary Onset vs. Moravec Polarity (12 Subsystems)',
          subtitle: `log10(years ago, bound=${onsetBound}) · Spearman rho=+${er.spearmanMid.toFixed(4)} · exact perm p1=${er.exactPermutation.oneSidedP.toFixed(4)}`,
          sourceBadge: 'v_cognition_inverse_moravec_panel',
          csvFilename: 'cognition-inverse-moravec.csv',
          option: {
            tooltip: {
              trigger: 'item',
              formatter: (p: unknown) => {
                const item = p as {
                  readonly data?: {
                    readonly name?: string
                    readonly subId?: string
                    readonly onsetRange?: string
                    readonly polarityScore?: number
                    readonly value?: readonly number[]
                  }
                }
                if (!item.data?.name) return ''
                const pol = item.data.polarityScore ?? item.data.value?.[1]
                const polLabel = pol === 1 ? 'Human (+1)' : pol === 0 ? 'Mixed (0)' : 'Silicon (-1)'
                return `<strong>${item.data.name}</strong><br/>${item.data.subId}<br/>Onset: ${item.data.onsetRange}<br/>Polarity: ${polLabel}`
              }
            },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 105, right: 28, top: 56, bottom: 48 },
            xAxis: {
              type: 'value',
              min: 3.3,
              max: 9.0,
              name: 'log10(Evolutionary Onset, years ago)',
              nameLocation: 'middle',
              nameGap: 28
            },
            yAxis: {
              type: 'value',
              min: -1.4,
              max: 1.4,
              interval: 1,
              axisLabel: {
                formatter: (val: number) =>
                  val === 1 ? 'Human (+1)' : val === 0 ? 'Mixed (0)' : val === -1 ? 'Silicon (-1)' : ''
              }
            },
            series: [
              {
                name: 'Onset Uncertainty',
                type: 'custom',
                silent: true,
                z: 1,
                renderItem: (_params, api) => {
                  const lowPt = api.coord([api.value(0), api.value(2)])
                  const highPt = api.coord([api.value(1), api.value(2)])
                  return {
                    type: 'line',
                    shape: { x1: lowPt[0], y1: lowPt[1], x2: highPt[0], y2: highPt[1] },
                    style: { stroke: 'rgba(148,163,184,0.45)', lineWidth: 2 }
                  }
                },
                data: rangeData
              },
              ...classSeries
            ]
          },
          csvRows: subsystems.map((s) => ({
            id: s.id,
            name: s.name,
            class: s.evolutionaryClass,
            log10_low: s.log10Low,
            log10_mid: s.log10Mid,
            log10_high: s.log10High,
            polarity_score: s.moravecPolarityScore
          }))
        }
      }

      if (moravecHero === 'ols') {
        const models = [
          {
            label: '1-Factor\nOnset',
            r2: er.ols1FactorOnset?.r2 ?? 0,
            p: er.ols1FactorOnset?.pSlope ?? 1,
            color: '#22d3ee'
          },
          {
            label: '2-Factor\n(6/2/4)*',
            r2: er.ols2FactorOnsetAndPhysical?.r2 ?? 0,
            p: er.ols2FactorOnsetAndPhysical?.pValues[2] ?? 1,
            color: '#fbbf24'
          },
          {
            label: '4-Row Strict\nMotor',
            r2: er.ols2FactorStrictMotorSensitivity?.r2 ?? 0,
            p: er.ols2FactorStrictMotorSensitivity?.pValues[2] ?? 1,
            color: '#34d399'
          },
          {
            label: '3-Factor\nCollinearity',
            r2: er.ols3FactorCollinearityCheck?.r2 ?? 0,
            p: er.ols3FactorCollinearityCheck?.pValues[2] ?? 1,
            color: '#a78bfa'
          }
        ]
        return {
          title: 'OLS R² Boundary Audit (*6/6 Overlap vs. 4-Row Strict Motor)',
          subtitle: 'Compares onset-only, 6/2/4 physical_actuation_flag, strict 4-row motor, and genomic collinearity',
          sourceBadge: 'analyzeCognition',
          csvFilename: 'cognition-ols-audit.csv',
          option: {
            tooltip: {
              trigger: 'axis',
              axisPointer: { type: 'shadow' }
            },
            grid: { left: 60, right: 24, top: 36, bottom: 48 },
            xAxis: { type: 'category', data: models.map((m) => m.label) },
            yAxis: { type: 'value', min: 0, max: 1, name: 'R²' },
            series: [
              {
                name: 'R²',
                type: 'bar',
                barWidth: '48%',
                data: models.map((m) => ({
                  value: Number(m.r2.toFixed(4)),
                  itemStyle: { color: m.color }
                })),
                label: {
                  show: true,
                  position: 'top',
                  color: '#f4f4f5',
                  fontSize: 10,
                  formatter: (p) => {
                    const idx = p.dataIndex
                    const pVal = models[idx]?.p ?? 1
                    return `R²=${Number(p.value).toFixed(3)}\np=${pVal < 0.001 ? pVal.toExponential(1) : pVal.toFixed(4)}`
                  }
                }
              }
            ]
          },
          csvRows: models.map((m) => ({ model: m.label.replace('\n', ' '), r2: m.r2, p_value: m.p }))
        }
      }

      if (moravecHero === 'loo') {
        const sorted = [...er.leaveOneOut.entries].sort((a, b) => a.rho - b.rho)
        return {
          title: 'Leave-One-Out Spearman Jackknife (12 Drops)',
          subtitle: `Full n=12 rho=+${er.spearmanMid.toFixed(4)} · LOO range [${er.leaveOneOut.minRho.toFixed(4)}, ${er.leaveOneOut.maxRho.toFixed(4)}]`,
          sourceBadge: 'analyzeCognition',
          csvFilename: 'cognition-loo-spearman.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 210, right: 32, top: 28, bottom: 44 },
            xAxis: {
              type: 'value',
              min: 0.65,
              max: 0.92,
              name: 'Spearman rho (n=11)',
              nameLocation: 'middle',
              nameGap: 26
            },
            yAxis: { type: 'category', data: sorted.map((e) => e.droppedId) },
            series: [
              {
                name: 'LOO rho',
                type: 'bar',
                data: sorted.map((e) => ({
                  value: e.rho,
                  itemStyle: { color: e.rho < er.spearmanMid ? '#fbbf24' : '#34d399' }
                })),
                markLine: {
                  symbol: 'none',
                  lineStyle: { color: '#22d3ee', type: 'dashed' },
                  data: [{ xAxis: er.spearmanMid, name: 'Full n=12' }]
                }
              }
            ]
          },
          csvRows: sorted.map((e) => ({ dropped_id: e.droppedId, rho_n11: e.rho }))
        }
      }

      const loops = data.vlaLoops
        .filter((v) => v.controlHz !== null)
        .slice()
        .sort((a, b) => (a.controlHz ?? 0) - (b.controlHz ?? 0))
      return {
        title: `Embodied VLA Control Frequency (${loops.length}/${r2b.vlaTotalCount} Disclosed)`,
        subtitle: `0/${r2b.vlaTotalCount} disclose continuous intervention % · paired S2→S1: GR00T 12×, Helix 25×, Helix 02 125×`,
        sourceBadge: 'v_embodied_vla_landscape',
        csvFilename: 'cognition-vla-control-hz.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 175, right: 32, top: 28, bottom: 44 },
          xAxis: { type: 'log', name: 'Control Hz (log)', nameLocation: 'middle', nameGap: 26 },
          yAxis: { type: 'category', data: loops.map((v) => v.name) },
          series: [
            {
              name: 'Motor Control Hz',
              type: 'bar',
              data: loops.map((v) => ({
                value: v.controlHz,
                itemStyle: { color: v.semanticHz !== null ? '#34d399' : '#22d3ee' }
              }))
            }
          ]
        },
        csvRows: loops.map((v) => ({
          id: v.id,
          name: v.name,
          semantic_hz: v.semanticHz,
          control_hz: v.controlHz,
          teleop_hours: v.teleopHours,
          sim_hours: v.simHours
        }))
      }
    }

    if (section === 'bandwidth') {
      if (bwHero === 'ladder') {
        const pairedBits = bandwidth
          .filter((r) => r.aiValue !== null && r.humanUnit === 'bits_per_sec')
          .map((r) => ({
            label: r.obsId.replace(/^bw-/, ''),
            ratio: r.aiValue !== null ? scaleSiliconBitsPerSec(r.aiValue, bitsNum) / r.humanValue : 0,
            unit: 'bits/s'
          }))
          .sort((a, b) => a.ratio - b.ratio)
        return {
          title: `Silicon / Human Symbolic Throughput Ladder (bits/s @ ${bitsPerTok} b/tok)`,
          subtitle: 'Unit-pure bits/s only (wpm, ms, watts separated) · DeepSeek prefill incl. 56.3% KV-cache hits',
          sourceBadge: 'v_human_ai_bandwidth',
          csvFilename: 'cognition-bandwidth-ladder.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 210, right: 36, top: 28, bottom: 44 },
            xAxis: { type: 'log', name: 'Ratio AI / Human (log)', nameLocation: 'middle', nameGap: 26 },
            yAxis: { type: 'category', data: pairedBits.map((r) => r.label) },
            series: [
              {
                name: 'AI / Human bits/s',
                type: 'bar',
                data: pairedBits.map((r) => ({
                  value: Number(r.ratio.toFixed(2)),
                  itemStyle: { color: r.label.includes('kvcache') ? '#fbbf24' : '#22d3ee' }
                }))
              }
            ]
          },
          csvRows: pairedBits.map((r) => ({ obs: r.label, bits_per_tok: bitsNum, ai_over_human_ratio: r.ratio }))
        }
      }

      if (bwHero === 'bitsperj') {
        const scaled = bw.gpuTgpBitsPerJoule
          .map((row) => computeWallSocketBitsPerJoule(row, bitsNum, pueMult))
          .sort((a, b) => a.bitsPerJoule - b.bitsPerJoule)
        return {
          title: `Energy Efficiency bits/J (${bitsPerTok} b/tok · ${pueMult.toFixed(1)}× Silicon Power)`,
          subtitle: 'Human fixed at 20 W whole brain · GPU-TGP-only when PUE=1.0× (MLPerf has_power=false)',
          sourceBadge: 'analyzeCognition',
          csvFilename: 'cognition-bits-per-joule.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 225, right: 36, top: 28, bottom: 44 },
            xAxis: { type: 'value', name: 'bits / Joule', nameLocation: 'middle', nameGap: 26 },
            yAxis: { type: 'category', data: scaled.map((r) => shortSubLabel(r.label)) },
            series: [
              {
                name: 'bits/J',
                type: 'bar',
                data: scaled.map((r) => ({
                  value: r.bitsPerJoule,
                  itemStyle: {
                    color:
                      r.sourceKind === 'human'
                        ? '#34d399'
                        : r.sourceKind === 'silicon_dense_gpu_tgp_only'
                          ? '#fb7185'
                          : '#22d3ee'
                  }
                }))
              }
            ]
          },
          csvRows: scaled.map((r) => ({
            label: r.label,
            kind: r.sourceKind,
            bits_per_s: r.effectiveBitsPerSec,
            watts: r.effectiveWatts,
            bits_per_joule: r.bitsPerJoule
          }))
        }
      }

      if (bwHero === 'latency') {
        const asymRows = bandwidth
          .filter(
            (r) =>
              r.aiValue !== null && (r.humanUnit === 'ms' || r.humanUnit === 'pct_accuracy' || r.humanUnit === 'watts')
          )
          .map((r) => ({
            label:
              r.humanUnit === 'watts'
                ? `${r.obsId} (POWER TAX)`
                : r.humanUnit === 'ms'
                  ? `${r.obsId} (h/a <1 human faster)`
                  : `${r.obsId} (RULER acc)`,
            ratio: r.siliconToHumanRatio ?? 0,
            color: r.humanUnit === 'watts' ? '#fb7185' : r.humanUnit === 'ms' ? '#34d399' : '#fbbf24'
          }))
        return {
          title: 'Asymmetries: Human Latency Advantage, RULER & 70× Power Penalty',
          subtitle: 'ms ratios < 1 mean humans 5–21× faster · watts ratio = 70× power-cost tax (NOT speedup)',
          sourceBadge: 'v_human_ai_bandwidth',
          csvFilename: 'cognition-asymmetries.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 250, right: 32, top: 28, bottom: 44 },
            xAxis: { type: 'log', name: 'Recorded Ratio (log)', nameLocation: 'middle', nameGap: 26 },
            yAxis: { type: 'category', data: asymRows.map((r) => r.label) },
            series: [
              {
                name: 'Ratio',
                type: 'bar',
                data: asymRows.map((r) => ({ value: r.ratio, itemStyle: { color: r.color } }))
              }
            ]
          },
          csvRows: asymRows.map((r) => ({ row: r.label, ratio: r.ratio }))
        }
      }

      const bci = bandwidth.filter((r) => r.obsId.startsWith('bw-w1-bci-'))
      return {
        title: 'Construct-Separated Wave 1 BCI / HCI Channels (6 Rows)',
        subtitle: 'Invasive speech/handwriting wpm, wrist sEMG wpm, and evoked EEG SSVEP bits/s (never pooled)',
        sourceBadge: 'v_human_ai_bandwidth',
        csvFilename: 'cognition-wave1-bci.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 230, right: 32, top: 28, bottom: 44 },
          xAxis: { type: 'value', name: 'Reported Magnitude (native unit)', nameLocation: 'middle', nameGap: 26 },
          yAxis: { type: 'category', data: bci.map((r) => `${r.obsId.replace(/^bw-w1-bci-/, '')} (${r.humanUnit})`) },
          series: [
            {
              name: 'Native Value',
              type: 'bar',
              data: bci.map((r) => ({
                value: r.humanValue,
                itemStyle: { color: r.humanUnit === 'bits_per_sec' ? '#a78bfa' : '#34d399' }
              }))
            }
          ]
        },
        csvRows: bci.map((r) => ({
          obs_id: r.obsId,
          category: r.channelCategory,
          value: r.humanValue,
          unit: r.humanUnit
        }))
      }
    }

    if (section === 'genomic') {
      if (genHero === 'compression') {
        const ratios = computeGenomicCompressionRatios(data.genomicBottleneck.entries, dnaDenom)
        return {
          title: `Genomic Bottleneck Scale Ladder vs ${DNA_DENOMINATORS[dnaDenom].shortLabel}`,
          subtitle: 'log10(bytes / selected DNA denominator) · checkpoints live-anchored to SQLite models',
          sourceBadge: 'P8.03',
          csvFilename: 'cognition-genomic-compression.csv',
          option: {
            tooltip: {
              trigger: 'axis',
              axisPointer: { type: 'shadow' },
              formatter: (params: unknown) => {
                const list = params as readonly { readonly dataIndex?: number }[]
                const idx = list[0]?.dataIndex ?? 0
                const row = ratios[idx]
                if (!row) return ''
                return `<strong>${row.entry.label}</strong><br/>Size: ${row.entry.sizeLabel}<br/>vs ${row.denominatorLabel}: ${formatCompactMultiplier(row.ratioVsDenominator)}`
              }
            },
            grid: { left: 220, right: 32, top: 28, bottom: 44 },
            xAxis: {
              type: 'value',
              name: `log10(Size / ${DNA_DENOMINATORS[dnaDenom].sizeLabel})`,
              nameLocation: 'middle',
              nameGap: 26
            },
            yAxis: { type: 'category', data: ratios.map((r) => shortSubLabel(r.entry.label)) },
            series: [
              {
                name: 'log10 Ratio',
                type: 'bar',
                data: ratios.map((r) => ({
                  value: Number(r.log10Ratio.toFixed(3)),
                  itemStyle: {
                    color:
                      r.entry.kind === 'dna_denominator'
                        ? '#fbbf24'
                        : r.entry.kind === 'silicon_checkpoint'
                          ? '#22d3ee'
                          : '#34d399'
                  }
                }))
              }
            ]
          },
          csvRows: ratios.map((r) => ({
            id: r.entry.id,
            label: r.entry.label,
            kind: r.entry.kind,
            bytes: r.entry.sizeBytes,
            ratio_vs_denom: Number(r.ratioVsDenominator.toFixed(4))
          }))
        }
      }

      if (genHero === 'regimes') {
        const reg = data.genomicBottleneck.regimes
        return {
          title: '3-Timescale Evolutionary Regime Split (12 Subsystems)',
          subtitle: 'Ancient Scaffolds (8) → Gene–Culture (2) → Cultural Recycling (2, ~210 gen)',
          sourceBadge: 'v_brain_subsystems',
          csvFilename: 'cognition-genomic-regimes.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
            grid: { left: 54, right: 24, top: 54, bottom: 42 },
            xAxis: { type: 'category', data: reg.map((r) => r.label) },
            yAxis: { type: 'value', name: 'Subsystems' },
            series: [
              { name: 'Human (+1)', type: 'bar', stack: 'pol', itemStyle: { color: '#34d399' }, data: [6, 0, 0] },
              { name: 'Mixed (0)', type: 'bar', stack: 'pol', itemStyle: { color: '#fbbf24' }, data: [2, 1, 0] },
              { name: 'Silicon (-1)', type: 'bar', stack: 'pol', itemStyle: { color: '#fb7185' }, data: [0, 1, 2] }
            ]
          },
          csvRows: reg.map((r) => ({
            regime: r.label,
            horizon: r.timeHorizon,
            count: r.count,
            polarities: r.polarities
          }))
        }
      }

      if (genHero === 'bio20w') {
        const items = [
          { label: '2017 Peak Training vs 20 W', val: r1a.peakTraining2017RatioX ?? 0, color: '#22d3ee' },
          { label: '2026 Peak Training vs 20 W', val: r1a.peakTraining2026RatioX ?? 0, color: '#fb7185' },
          { label: '2026 Tokens vs 1B Words', val: r1a.sampleEfficiency2026Ratio1BX ?? 0, color: '#fbbf24' },
          { label: '2026 Tokens vs 100M Words', val: r1a.sampleEfficiency2026Ratio100MX ?? 0, color: '#a78bfa' },
          { label: 'TB Run Median (0.5 J/tok)', val: r1a.medianRatioVs30MinBrainMid05J ?? 0, color: '#34d399' },
          { label: 'TB Run Max (2.0 J/tok)', val: r1a.maxRatioVs30MinBrainHigh20J ?? 0, color: '#94a3b8' }
        ]
        return {
          title: 'Ring 1A P2.15 ~20 W Biological Baseline Multipliers (log)',
          subtitle: `20 W brain vs ${r1a.peakTraining2026Mw ?? 'n/a'} MW peak, ${r1a.maxTokens2026T ?? 'n/a'}T tok, Terminal-Bench n=${r1a.inferenceRunsN}`,
          sourceBadge: 'analyzeRing1a',
          csvFilename: 'cognition-bio20w-gap.csv',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 215, right: 32, top: 28, bottom: 44 },
            xAxis: { type: 'log', name: 'Multiple vs Human Reference (log)', nameLocation: 'middle', nameGap: 26 },
            yAxis: { type: 'category', data: items.map((i) => i.label) },
            series: [
              {
                name: 'Multiplier',
                type: 'bar',
                data: items.map((i) => ({ value: i.val, itemStyle: { color: i.color } }))
              }
            ]
          },
          csvRows: items.map((i) => ({ metric: i.label, multiplier_x: i.val }))
        }
      }

      const byYear = new Map<string, number>()
      for (const ms of milestones) {
        const yr = ms.date.slice(0, 4)
        byYear.set(yr, (byYear.get(yr) ?? 0) + 1)
      }
      const years = [...byYear.keys()].sort()
      return {
        title: `Ring 3C Milestone Cadence (${milestones.length} Events · 2019–2026)`,
        subtitle: 'Annual count of SHA-verified Ring 3C neuroscience, bandwidth, genomic, and BCI events',
        sourceBadge: 'milestones',
        csvFilename: 'cognition-milestones-by-year.csv',
        option: {
          tooltip: { trigger: 'axis' },
          grid: { left: 48, right: 24, top: 28, bottom: 36 },
          xAxis: { type: 'category', data: years },
          yAxis: { type: 'value', minInterval: 1, name: 'Events' },
          series: [
            { name: 'Events', type: 'bar', itemStyle: { color: '#22d3ee' }, data: years.map((y) => byYear.get(y) ?? 0) }
          ]
        },
        csvRows: years.map((y) => ({ year: y, events: byYear.get(y) ?? 0 }))
      }
    }

    // --- Section: prosthetics ---
    if (prosHero === 'rctsplit') {
      const rcts = bandwidth
        .filter((r) => r.channelCategory === 'cognitive_prosthetic_rct')
        .sort((a, b) => a.humanValue - b.humanValue)
      return {
        title: '18 Balanced Cognitive-Prosthetic RCTs (9+ / 9−)',
        subtitle: 'Signed % or pp effect (4 Pass 4bh quarantined works strictly excluded)',
        sourceBadge: 'v_human_ai_bandwidth',
        csvFilename: 'cognition-prosthetic-rcts.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 225, right: 36, top: 28, bottom: 44 },
          xAxis: { type: 'value', name: 'Effect (% or pp)', nameLocation: 'middle', nameGap: 26 },
          yAxis: { type: 'category', data: rcts.map((r) => r.obsId.replace(/^rct-/, '')) },
          series: [
            {
              name: 'Effect',
              type: 'bar',
              data: rcts.map((r) => ({
                value: r.humanValue,
                itemStyle: { color: r.humanValue >= 0 ? '#34d399' : '#fb7185' }
              }))
            }
          ]
        },
        csvRows: rcts.map((r) => ({ obs_id: r.obsId, effect_pct_or_pp: r.humanValue, source_id: r.sourceId }))
      }
    }

    if (prosHero === 'ecocross') {
      const counts = Object.entries(ECO_PILLAR_META).map(([key, meta]) => ({
        label: meta.label,
        count: ecoRows.filter((e) => e.domainPillar === key).length,
        color: meta.color
      }))
      return {
        title: '24 Ecological Ground-Truth Cross-Linked Studies',
        subtitle: 'Read-only Ring 4 overlap: developer software (9), enterprise (7), clinical medicine (8)',
        sourceBadge: 'v_ecological_ground_truth',
        csvFilename: 'cognition-eco-crosslink.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 54, right: 24, top: 28, bottom: 42 },
          xAxis: { type: 'category', data: counts.map((c) => c.label) },
          yAxis: { type: 'value', minInterval: 1, name: 'Studies' },
          series: [
            {
              name: 'Studies',
              type: 'bar',
              barWidth: '45%',
              data: counts.map((c) => ({ value: c.count, itemStyle: { color: c.color } }))
            }
          ]
        },
        csvRows: counts.map((c) => ({ domain_pillar: c.label, count: c.count }))
      }
    }

    if (prosHero === 'forecasts') {
      const hb = data.forecastSummary.byHorizonBucket
      return {
        title: '27 Cognitive Bandwidth & BCI Forecasts by Horizon',
        subtitle: '17 ai_research_preregistered (all brier_score === null) vs 10 external baselines',
        sourceBadge: 'v_cognition_forecast_scorecard',
        csvFilename: 'cognition-forecast-horizons.csv',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 2, type: 'scroll', textStyle: { color: '#a1a1aa' } },
          grid: { left: 48, right: 24, top: 54, bottom: 42 },
          xAxis: { type: 'category', data: hb.map((b) => HORIZON_LABELS[b.horizonBucket] ?? b.horizonBucket) },
          yAxis: { type: 'value', minInterval: 1, name: 'Forecasts' },
          series: [
            {
              name: 'Preregistered',
              type: 'bar',
              stack: 'fcst',
              itemStyle: { color: '#22d3ee' },
              data: hb.map((b) => b.preregisteredCount)
            },
            {
              name: 'External Baseline',
              type: 'bar',
              stack: 'fcst',
              itemStyle: { color: '#a78bfa' },
              data: hb.map((b) => b.externalBaselineCount)
            }
          ]
        },
        csvRows: hb.map((b) => ({
          horizon_bucket: b.horizonBucket,
          preregistered: b.preregisteredCount,
          external: b.externalBaselineCount,
          resolved: b.resolvedCount
        }))
      }
    }

    const divs = [...data.forecastSummary.pairedCognitionDivergence].sort(
      (a, b) => a.deltaPreregMinusBaseline - b.deltaPreregMinusBaseline
    )
    return {
      title: '5 Paired External Forecast Divergences (Prereg − Baseline)',
      subtitle: 'Negative deltas indicate ai_research assigns lower probability than lab/Metaculus baselines',
      sourceBadge: 'scoreForecasts',
      csvFilename: 'cognition-forecast-divergences.csv',
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 215, right: 32, top: 28, bottom: 36 },
        xAxis: { type: 'value', name: 'Δ Probability (Prereg − Baseline)' },
        yAxis: { type: 'category', data: divs.map((d) => d.questionClusterId.replace(/^cluster-/, '')) },
        series: [
          {
            name: 'Δ Prereg − Baseline',
            type: 'bar',
            data: divs.map((d) => ({
              value: d.deltaPreregMinusBaseline,
              itemStyle: { color: d.deltaPreregMinusBaseline < 0 ? '#fb7185' : '#34d399' }
            }))
          }
        ]
      },
      csvRows: divs.map((d) => ({
        cluster: d.questionClusterId,
        prereg_prob: d.preregisteredProb,
        baseline_prob: d.baselineProb,
        delta: d.deltaPreregMinusBaseline
      }))
    }
  }, [
    section,
    moravecHero,
    bwHero,
    genHero,
    prosHero,
    onsetBound,
    bitsPerTok,
    bitsNum,
    pueMult,
    dnaDenom,
    subsystems,
    bandwidth,
    milestones,
    ecoRows,
    er,
    bw,
    r1a,
    r2b,
    data
  ])

  return (
    <section className="flex flex-col gap-3" aria-label="Lens 10 interactive hero observatory">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === tab.id ? 'tab-active text-primary' : 'text-base-content/65'}`}
              onClick={() => handleSectionSelect(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'moravec' && (
            <select
              aria-label="Select Moravec chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={moravecHero}
              onChange={(e) => {
                const next = e.target.value as MoravecHeroMode
                setMoravecHero(next)
                writeUrlParam('moravecHero', next, 'onset')
              }}
            >
              {MORAVEC_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {MORAVEC_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'bandwidth' && (
            <select
              aria-label="Select bandwidth chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={bwHero}
              onChange={(e) => {
                const next = e.target.value as BwHeroMode
                setBwHero(next)
                writeUrlParam('bwHero', next, 'ladder')
              }}
            >
              {BW_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {BW_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'genomic' && (
            <select
              aria-label="Select genomic chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={genHero}
              onChange={(e) => {
                const next = e.target.value as GenHeroMode
                setGenHero(next)
                writeUrlParam('genHero', next, 'compression')
              }}
            >
              {GEN_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {GEN_LABELS[m]}
                </option>
              ))}
            </select>
          )}
          {section === 'prosthetics' && (
            <select
              aria-label="Select prosthetics chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={prosHero}
              onChange={(e) => {
                const next = e.target.value as ProsHeroMode
                setProsHero(next)
                writeUrlParam('prosHero', next, 'rctsplit')
              }}
            >
              {PROS_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {PROS_LABELS[m]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={chartSpec.option}
        heightPx={420}
        title={chartSpec.title}
        subtitle={chartSpec.subtitle}
        sourceBadge={chartSpec.sourceBadge}
        csvRows={chartSpec.csvRows}
        csvFilename={chartSpec.csvFilename}
        ariaLabel={chartSpec.title}
        onChartClick={handleChartClick}
      />
    </section>
  )
}
