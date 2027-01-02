import { HudChart } from '@components/HudChart'
import type { TrajectoriesPayload } from '@data/builders/trajectories'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { humanizeToken, unpackCostSpread, unpackDiscoveryTiers } from './trajectories-engine'
import { CLAIM_COHORTS, type ClaimCohort, readUrlParam, writeUrlParam } from './url-state'

interface ClaimAuditDeckProps {
  readonly data: TrajectoriesPayload
}

export const ClaimAuditDeck = ({ data }: ClaimAuditDeckProps) => {
  const [cohort, setCohort] = useState<ClaimCohort>('all')

  useEffect(() => {
    const sync = (): void => {
      const params = new URLSearchParams(window.location.search)
      setCohort(readUrlParam(params, 'claimCohort', CLAIM_COHORTS, 'all'))
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [])

  const costSpread = useMemo(
    () => unpackCostSpread(data.audits.topCostSpread, data.dicts),
    [data.audits.topCostSpread, data.dicts]
  )
  const discoveryTiers = useMemo(() => unpackDiscoveryTiers(data.audits.discoveryTiers), [data.audits.discoveryTiers])

  const filteredMatrix = useMemo(() => {
    return data.audits.claimCohortMatrix
      .map((row) => {
        const count =
          cohort === 'frontier39' ? row.frontier39Count : cohort === 'robotics9' ? row.robotics9Count : row.total
        return { ...row, activeCount: count }
      })
      .filter((row) => row.activeCount > 0)
  }, [data.audits.claimCohortMatrix, cohort])

  const costOption = useMemo<EChartsOption>(
    () => ({
      animationDuration: 220,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 170, right: 32, top: 24, bottom: 44 },
      xAxis: { type: 'log', name: 'Cost Multiplier (×)', nameLocation: 'middle', nameGap: 24 },
      yAxis: {
        type: 'category',
        inverse: true,
        data: costSpread.map(
          (r) => `${r.modelId.split('/').pop() ?? r.modelId} (${r.benchmarkId.replace('bench/', '')})`
        ),
        axisLabel: { fontSize: 9 }
      },
      series: [
        {
          name: 'Cost ×',
          type: 'bar',
          data: costSpread.map((r) => r.costMultiplierX),
          itemStyle: { color: '#fbbf24' }
        }
      ]
    }),
    [costSpread]
  )

  const discoveryOption = useMemo<EChartsOption>(
    () => ({
      animationDuration: 220,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll' },
      grid: { left: 48, right: 20, top: 52, bottom: 44 },
      xAxis: {
        type: 'category',
        data: discoveryTiers.map((d) =>
          d.noveltyTier
            .replace(/^tier(\d)_/, 'T$1 ')
            .replaceAll('_', ' ')
            .slice(0, 18)
        ),
        axisLabel: { fontSize: 9, rotate: 12 }
      },
      yAxis: { type: 'value', name: 'Studies', minInterval: 1 },
      series: [
        {
          name: 'Indep. Verified',
          type: 'bar',
          stack: 'd',
          data: discoveryTiers.map((d) => d.verifiedIndependent),
          itemStyle: { color: '#34d399' }
        },
        {
          name: 'Author Lab',
          type: 'bar',
          stack: 'd',
          data: discoveryTiers.map((d) => d.verifiedAuthorLab),
          itemStyle: { color: '#38bdf8' }
        },
        {
          name: 'In-Silico Only',
          type: 'bar',
          stack: 'd',
          data: discoveryTiers.map((d) => d.inSilicoOnly),
          itemStyle: { color: '#a78bfa' }
        },
        {
          name: 'Disputed/Partial',
          type: 'bar',
          stack: 'd',
          data: discoveryTiers.map((d) => d.disputedOrPartial),
          itemStyle: { color: '#fb7185' }
        }
      ]
    }),
    [discoveryTiers]
  )

  const rctOption = useMemo<EChartsOption>(() => {
    const pillars = data.audits.rctByPillar
    return {
      animationDuration: 220,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 2, type: 'scroll' },
      grid: { left: 165, right: 24, top: 52, bottom: 42 },
      xAxis: { type: 'value', name: 'Studies', nameLocation: 'middle', nameGap: 24 },
      yAxis: {
        type: 'category',
        inverse: true,
        data: pillars.map((p) => `${humanizeToken(p.domainPillar)}${p.isRoboticsExtension ? ' [2B]' : ''}`),
        axisLabel: { fontSize: 10 }
      },
      series: [
        {
          name: 'Positive Ctrl',
          type: 'bar',
          stack: 'r',
          data: pillars.map((p) => p.positiveCount),
          itemStyle: { color: '#34d399' }
        },
        {
          name: 'Negative Ctrl',
          type: 'bar',
          stack: 'r',
          data: pillars.map((p) => p.negativeCount),
          itemStyle: { color: '#fb7185' }
        },
        {
          name: 'Obs / Discrete',
          type: 'bar',
          stack: 'r',
          data: pillars.map((p) => p.totalStudies - p.controlledCount),
          itemStyle: { color: '#94a3b8' }
        }
      ]
    }
  }, [data.audits.rctByPillar])

  const metr = data.audits.perceptionLedger[0]

  return (
    <div className="flex flex-col gap-4">
      <div role="alert" className="alert alert-info alert-soft border border-info/30 py-2.5 text-xs">
        <span className="font-mono-tabular">
          <strong className="uppercase">Anti-Pooling &amp; Cohort Reconciliation:</strong> pooledHypeDeltaGrandMean ={' '}
          <code>null</code> · pooledEffectSize = <code>null</code> · {data.meta.claimTotalCount} total claims ={' '}
          {data.meta.claimFrontier39Count} P4.25 frontier+Optimus + {data.meta.claimRobotics9Count} P5.03 robotics OEMs
          · {data.meta.deltaHypeQuarantinedMcqCount} MCQ pairs quarantined.
        </span>
      </div>

      <section className="flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wide text-base-content uppercase">
              Claim Verification Matrix by Issuer
            </h2>
            <p className="font-mono-tabular text-[11px] text-base-content/55">{data.audits.fileDrawerConfounderNote}</p>
          </div>
          <div className="join">
            {(
              [
                ['all', `All (${data.meta.claimTotalCount})`],
                ['frontier39', `P4.25 Frontier (${data.meta.claimFrontier39Count})`],
                ['robotics9', `P5.03 OEM (${data.meta.claimRobotics9Count})`]
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`join-item btn btn-xs font-mono-tabular ${cohort === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
                onClick={() => {
                  setCohort(key)
                  writeUrlParam('claimCohort', key, 'all')
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-xs font-mono-tabular text-[11px]">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Issuer Org</th>
                <th>Cohort Rows</th>
                <th>Verified</th>
                <th>Partial</th>
                <th>Inflated</th>
                <th>Falsified</th>
                <th>Unverif.</th>
                <th>Pending</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatrix.map((row) => (
                <tr key={row.issuerOrgId} className="border-base-content/10">
                  <td className="font-semibold text-base-content">{row.issuerOrgId}</td>
                  <td className="text-primary">{row.activeCount}</td>
                  <td className="text-success">{row.verified}</td>
                  <td className="text-info">{row.partiallyVerified}</td>
                  <td className="text-warning">{row.inflated}</td>
                  <td className="text-error">{row.falsified}</td>
                  <td className="text-base-content/60">{row.unverifiable}</td>
                  <td className="text-base-content/60">{row.pending}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <HudChart
          option={costOption}
          heightPx={330}
          title="Top-15 Exact-Version TTC / Scaffold Cost Multipliers"
          subtitle="Same model+version · peak 476.65× (gpt-5.2 ARC-AGI-2, +72.07pp)."
          sourceBadge="audit-claims"
          ariaLabel="Top-15 TTC cost multiplier chart"
          csvRows={costSpread.map((r) => ({
            model: r.modelId,
            benchmark: r.benchmarkId,
            version: r.benchmarkVersion,
            min_score: r.minScore,
            max_score: r.maxScore,
            spread_pp: r.spreadPp,
            min_cost_usd: r.minCostUsd,
            max_cost_usd: r.maxCostUsd,
            cost_mult_x: r.costMultiplierX
          }))}
          csvFilename="audits-top-cost-multipliers.csv"
        />
        <HudChart
          option={discoveryOption}
          heightPx={330}
          title="Scientific Discovery Novelty Ladder (13 Studies)"
          subtitle="0/13 autonomous Tier-4 paradigm breakthroughs · 3/13 disputed/partial."
          sourceBadge="analyze:rcts"
          ariaLabel="Scientific discovery novelty ladder"
          csvRows={discoveryTiers.map((d) => ({
            tier: d.noveltyTier,
            total: d.total,
            verified_independent: d.verifiedIndependent,
            verified_author_lab: d.verifiedAuthorLab,
            in_silico_only: d.inSilicoOnly,
            disputed_or_partial: d.disputedOrPartial
          }))}
          csvFilename="audits-discovery-ladder.csv"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <HudChart
            option={rctOption}
            heightPx={270}
            title="71 Ecological Ground-Truth Studies by Pillar"
            subtitle="47 non-robotics (analyze:rcts) + 24 physical_robotics [Ring 2B] · unpooled."
            sourceBadge="v_ecological_ground_truth"
            ariaLabel="Ecological ground-truth studies by pillar"
            csvRows={data.audits.rctByPillar.map((p) => ({
              pillar: p.domainPillar,
              total: p.totalStudies,
              controlled: p.controlledCount,
              positive: p.positiveCount,
              negative: p.negativeCount,
              median_pct: p.medianControlledEffectPct
            }))}
            csvFilename="audits-ecological-pillars.csv"
          />
        </div>
        {metr && (
          <section className="flex flex-col justify-between gap-2 border border-error/30 bg-base-200/75 p-4">
            <div>
              <span className="badge badge-soft badge-error badge-xs font-mono-tabular uppercase">
                Perception vs Reality
              </span>
              <h3 className="font-display mt-2 text-sm font-semibold text-base-content">
                METR OSS Dev RCT (n={metr.sampleSizeN})
              </h3>
              <p className="font-mono-tabular mt-1 text-[10px] text-base-content/55">{metr.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono-tabular">
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Perceived</span>
                <p className="text-xl font-bold text-success">+{metr.perceivedEffectPct}%</p>
              </div>
              <div className="border border-base-content/10 bg-base-300/45 p-2">
                <span className="text-[9px] text-base-content/50 uppercase">Measured</span>
                <p className="text-xl font-bold text-error">{metr.measuredEffectPct}%</p>
              </div>
            </div>
            <div className="border-t border-base-content/10 pt-2 font-mono-tabular text-[11px]">
              <span className="text-base-content/60">Illusion gap:</span>{' '}
              <strong className="text-error">{metr.perceptionRealityGapPp}pp</strong> · 95% CI [{metr.ciLow}%,{' '}
              {metr.ciHigh}%]
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
