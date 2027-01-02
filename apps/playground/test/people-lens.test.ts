import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeAgencyStructure } from '../../../packages/cli/src/agency-structure.ts'
import {
  analyzePeopleNetwork,
  computeBrandesBetweenness as refBrandes
} from '../../../packages/cli/src/people-network.ts'
import { analyzeStanceShifts } from '../../../packages/cli/src/stance-shifts.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildPeopleData } from '../src/data/builders/people.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  allocateMultiplexEdgeCurves,
  analyzeFilteredSubgraph,
  buildCasesCsvRows,
  buildEdgesCsvRows,
  buildFiguresCsvRows,
  buildShiftsCsvRows,
  canonicalPairKey,
  computeBrandesBetweenness,
  computeCircularNodePositions,
  computeForceNodePositions,
  filterCounterfactualCases,
  filterEdges,
  filterFigures,
  filterNetworkGraph,
  filterStanceShifts,
  getFigureEgoNetwork,
  sourceArchiveHref,
  unpackEdges,
  unpackFigures,
  unpackFindings,
  unpackStanceShifts
} from '../src/features/people/people-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

const CLINICAL_RE =
  /\b(narcissistic personality disorder|bipolar disorder|borderline personality|antisocial personality|paranoid schizophrenia|major depressive disorder|psychopath|sociopath|autism spectrum diagnosis|mental illness)\b/i

describe('apps/playground P12.10 Lens 9 (/lens/09-people)', () => {
  const cachedData = buildPeopleData()

  test('LENSES[8] is live with v_key_figures at [0] and 15 total lenses', () => {
    const ninth = LENSES[8]
    expect(ninth?.slug).toBe('09-people')
    expect(ninth?.status).toBe('live')
    expect(ninth?.primaryViews[0]).toBe('v_key_figures')
    expect(LENSES.length).toBe(15)
  })

  test('buildPeopleData matches all 3 canonical Ring 3B analyzers, null locks, and honest nulls', () => {
    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const net = analyzePeopleNetwork(db)
      const shifts = analyzeStanceShifts(db)
      const agency = analyzeAgencyStructure(db)

      const m = cachedData.meta
      expect(m.figureCount).toBe(59)
      expect(m.cohortCount).toBe(7)
      expect(m.nationalityCount).toBe(20)
      expect(m.dossierCount).toBe(59)
      expect(m.birthNullCount).toBe(6)
      expect(m.emptyAffilCount).toBe(2)

      expect(m.edgeCount).toBe(net.edgeCount)
      expect(m.edgeCount).toBe(117)
      expect(m.connectedNodeCount).toBe(57)
      expect(m.isolatedFigureIds).toEqual(['liang-wenfeng', 'wang-xingxing'])
      expect(m.uniqueUndirectedPairCount).toBe(102)
      expect(m.multiplexPairCount).toBe(13)
      expect(m.crossCohortEdgeCount).toBe(39)
      expect(m.ongoingEdgeCount).toBe(45)
      expect(m.wafNullEdgeCount).toBe(4)
      expect(m.shaVerifiedEdgeCount).toBe(113)
      expect(m.giantComponentSize).toBe(55)
      expect(m.giantComponentShareOfConnectedPct).toBeCloseTo(net.largestComponentShareOfConnectedPct, 1)
      expect(m.top5BetweennessSharePct).toBeCloseTo(net.top5BetweennessSharePct, 1)
      expect(cachedData.network.chinaControlMetrics.inGiantComponentIds.length).toBe(0)
      expect(cachedData.network.chinaControlMetrics.crossWestEdgeCount).toBe(0)

      const rec = cachedData.network.reconsolidationMetrics
      expect(rec.recoupledWithin2HopsCount).toBe(13)
      expect(rec.distinctSplinterOrChallengedIds.length).toBe(27)
      expect(rec.strictNonHubRecoupledWithin2HopsCount).toBe(7)
      expect(rec.strictNonHubSplinterIds.length).toBe(19)

      expect(m.shiftCount).toBe(shifts.shiftCount)
      expect(m.shiftCount).toBe(81)
      expect(m.shiftDistinctFigures).toBe(59)
      expect(m.shiftFigureCoveragePct).toBe(100)
      expect(m.shiftShaAnchoredCount).toBe(81)
      expect(m.shiftAllShaVerifiedCount).toBe(76)
      expect(m.shiftPartialShaCount).toBe(5)
      expect(m.uniqueLinkedSourceCount).toBe(305)
      expect(m.shaVerifiedLinkedSourceCount).toBe(293)
      expect(m.wafNullLinkedSourceCount).toBe(12)

      // Anti-pooling composite locks
      expect(m.pooledCrossTopicHypocrisyScore).toBeNull()
      expect(m.pooledAgencyVsStructureScore).toBeNull()
      expect(cachedData.stances.pooledCrossTopicHypocrisyScore).toBeNull()
      expect(cachedData.agency.pooledAgencyVsStructureScore).toBeNull()
      expect(shifts.pooledCrossTopicHypocrisyScore).toBeNull()
      expect(agency.pooledAgencyVsStructureScore).toBeNull()

      // Gradient & cross-ring couplings
      const [acad, comm] = cachedData.stances.institutionalRoleSplit
      expect(acad.counts.reversed_or_diverged).toBe(0)
      expect(acad.shiftCount).toBe(12)
      expect(comm.counts.reversed_or_diverged).toBe(24)
      expect(comm.shiftCount).toBe(69)
      const hubs = cachedData.stances.crossRingCouplings.networkHubs
      expect(hubs.top15HubShifts.reversed_or_diverged).toBe(16)
      expect(hubs.top15HubShifts.total).toBe(34)
      expect(hubs.nonHubShifts.reversed_or_diverged).toBe(8)
      expect(hubs.nonHubShifts.total).toBe(47)
      expect(hubs.chinaControlShifts.counts.consistent).toBe(4)
      const [revClaim, conClaim] = cachedData.stances.crossRingCouplings.claimAudits
      expect(revClaim.inflated_or_cherrypicked + revClaim.falsified).toBe(13)
      expect(revClaim.totalClaims).toBe(35)
      expect(conClaim.inflated_or_cherrypicked + conClaim.falsified).toBe(0)
      expect(conClaim.totalClaims).toBe(2)
      const [revDeal, conDeal] = cachedData.stances.crossRingCouplings.governanceAndFinancing
      expect(revDeal.totalMatchedDeals).toBe(16)
      expect(conDeal.totalMatchedDeals).toBe(5)

      // Agency & structure invariants
      expect(cachedData.agency.counterfactualCases.length).toBe(8)
      expect(cachedData.agency.ring2SiliconAndSpof.latestCompleteQuarter?.periodQuarter).toBe('2026-Q3')
      expect(cachedData.agency.ring2SiliconAndSpof.latestCompleteQuarter?.nvidiaH100EqSharePct).toBeCloseTo(79.07, 2)
      expect(cachedData.agency.ring2CapitalAndSpv.financialParents.map((p) => p.orgId)).toContain('alphabet')
      expect(cachedData.agency.ring2CapitalAndSpv.financialParents.map((p) => p.orgId)).not.toContain('google-deepmind')
      expect(cachedData.findings.length).toBe(6)
    } finally {
      db.close()
    }
  }, 30_000)

  test('pure-TS Brandes betweenness matches canonical CLI math (<= 1e-6) and recalculates under edge removal', () => {
    const figures = unpackFigures(cachedData.figures, cachedData.dicts)
    const edges = unpackEdges(cachedData.edges, cachedData.dicts)
    const nodeIds = figures.map((f) => f.id).sort()
    const adj = new Map<string, Set<string>>()
    for (const id of nodeIds) adj.set(id, new Set<string>())
    for (const e of edges) {
      if (e.sourceFigureId !== e.targetFigureId) {
        adj.get(e.sourceFigureId)?.add(e.targetFigureId)
        adj.get(e.targetFigureId)?.add(e.sourceFigureId)
      }
    }

    const mine = computeBrandesBetweenness(nodeIds, adj)
    const ref = refBrandes(nodeIds, adj)
    for (const id of nodeIds) {
      expect(Math.abs((mine.raw.get(id) ?? 0) - (ref.raw.get(id) ?? 0))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((mine.normalized.get(id) ?? 0) - (ref.normalized.get(id) ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    const fullSub = analyzeFilteredSubgraph(figures, edges)
    expect(fullSub.nodeCount).toBe(59)
    expect(fullSub.edgeCount).toBe(117)
    expect(fullSub.giantSize).toBe(55)
    expect(fullSub.top5BetweennessSharePct).toBeCloseTo(cachedData.meta.top5BetweennessSharePct, 1)

    const noCapital = edges.filter((e) => e.relationType !== 'capital_investor')
    const subNoCap = analyzeFilteredSubgraph(figures, noCapital)
    expect(subNoCap.edgeCount).toBeLessThan(117)
    expect(subNoCap.totalBetweennessSum).not.toBe(fullSub.totalBetweennessSum)

    // Verify all 13 multiplex pairs receive distinct curve offsets
    const curves = allocateMultiplexEdgeCurves(edges)
    const pairCurves = new Map<string, Set<number>>()
    for (const e of edges) {
      const pk = canonicalPairKey(e.sourceFigureId, e.targetFigureId)
      const set = pairCurves.get(pk) ?? new Set<number>()
      set.add(curves.get(e.edgeId) ?? 0)
      pairCurves.set(pk, set)
    }
    let multiPairCount = 0
    for (const [, set] of pairCurves) {
      if (set.size > 1) multiPairCount += 1
    }
    expect(multiPairCount).toBe(13)
  })

  test('pure unpackers, filters, ego-network, CSV exporters, and source deep links work cleanly', () => {
    const figures = unpackFigures(cachedData.figures, cachedData.dicts)
    const edges = unpackEdges(cachedData.edges, cachedData.dicts)
    const shifts = unpackStanceShifts(cachedData.stanceShifts, cachedData.dicts)
    const findings = unpackFindings(cachedData.findings, cachedData.dicts)

    expect(figures.length).toBe(59)
    expect(edges.length).toBe(117)
    expect(shifts.length).toBe(81)
    expect(findings.length).toBe(6)

    // Full un-truncated biography text preserved
    expect(figures.every((f) => f.formativeBackgroundSummary.length >= 15)).toBe(true)
    expect(figures.every((f) => f.personalGrowthTrajectory.length >= 15)).toBe(true)
    expect(figures.filter((f) => f.birthYear === null).length).toBe(6)
    expect(figures.filter((f) => f.affiliatedOrgIds.length === 0).length).toBe(2)

    const altmanEgo = getFigureEgoNetwork('sam-altman', edges)
    expect(altmanEgo.inbound.length + altmanEgo.outbound.length).toBeGreaterThan(5)
    expect(filterFigures(figures, '', 'all', 'china').length).toBe(4)
    expect(filterEdges(edges, '', 'board_governance_conflict', 'tension_or_schism').length).toBeGreaterThan(0)
    const figMap = new Map(figures.map((f) => [f.id, f]))
    expect(filterStanceShifts(shifts, '', 'all', 'reversed_or_diverged', 'academic', figMap).length).toBe(0)
    expect(filterStanceShifts(shifts, '', 'all', 'reversed_or_diverged', 'commercial', figMap).length).toBe(24)
    expect(
      filterCounterfactualCases(cachedData.agency.counterfactualCases, '', 'symmetric_structural_convergence').length
    ).toBe(3)
    expect(
      filterNetworkGraph(figures, edges, cachedData.network.namedLineageClusters, {
        cohort: 'all',
        relType: 'all',
        polarity: 'all',
        clusterId: 'china_open_weight_control',
        chinaOnly: false,
        query: ''
      }).figures.length
    ).toBe(4)

    expect(buildFiguresCsvRows(figures).length).toBe(59)
    expect(buildEdgesCsvRows(edges).length).toBe(117)
    expect(buildShiftsCsvRows(shifts).length).toBe(81)
    expect(buildCasesCsvRows(cachedData.agency.counterfactualCases).length).toBe(8)
    expect(sourceArchiveHref('src-abc/123')).toBe('/lens/04-timeline?tab=sources&q=src-abc%2F123')
  })

  test('payload stays <= 256,000 B with zero forbidden/clinical hits and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-people-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'people.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const livePath = join(GENERATED_DATA_DIR, 'people.json')
      expect(statSync(livePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = JSON.stringify(cachedData)
      expect(findForbiddenPatternHits(serialized)).toEqual([])
      expect(cachedData.meta.goldwaterRuleNotice.length).toBeGreaterThan(40)

      // Zero clinical-attribution hits across canonical people text fields
      const figures = unpackFigures(cachedData.figures, cachedData.dicts)
      const edges = unpackEdges(cachedData.edges, cachedData.dicts)
      const shifts = unpackStanceShifts(cachedData.stanceShifts, cachedData.dicts)
      for (const f of figures) {
        const blob = `${f.formativeBackgroundSummary} ${f.personalGrowthTrajectory} ${f.decisionStyleNotes} ${f.governanceControlNotes}`
        expect(CLINICAL_RE.test(blob)).toBe(false)
      }
      for (const e of edges) expect(CLINICAL_RE.test(e.summary)).toBe(false)
      for (const s of shifts) {
        expect(
          CLINICAL_RE.test(`${s.earlierStatedPosition} ${s.laterStatedOrRevealedPosition} ${s.catalystEvent}`)
        ).toBe(false)
      }
      for (const c of cachedData.agency.counterfactualCases) {
        expect(CLINICAL_RE.test(`${c.observedOutcome} ${c.credibleCounterfactual} ${c.structuralConstraint}`)).toBe(
          false
        )
      }
      expect(CLINICAL_RE.test(cachedData.meta.goldwaterRuleNotice)).toBe(false)

      // db-builder locked at 86 views, DESIGN_SYSTEM present
      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      const viewMatches = dbBuilder.match(/CREATE VIEW v_/g) ?? []
      expect(viewMatches.length).toBeGreaterThanOrEqual(86)
      expect(readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')).toContain('/lens/09-people')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('computeForceNodePositions and computeCircularNodePositions are deterministic, bounded [-300,300], and non-coincident', () => {
    const figures = unpackFigures(cachedData.figures, cachedData.dicts)
    const edges = unpackEdges(cachedData.edges, cachedData.dicts)
    const cohorts = cachedData.dicts.cohorts
    const ordered = figures
      .slice()
      .sort(
        (a, b) => a.primaryCohort.localeCompare(b.primaryCohort) || b.betweennessCentrality - a.betweennessCentrality
      )

    const forceA = computeForceNodePositions(ordered, edges, cohorts)
    const forceB = computeForceNodePositions(ordered, edges, cohorts)
    const circA = computeCircularNodePositions(ordered, 300)
    const circB = computeCircularNodePositions(ordered, 300)

    expect(forceA.size).toBe(59)
    expect(circA.size).toBe(59)

    const checkLayout = (
      layoutA: ReadonlyMap<string, { readonly x: number; readonly y: number }>,
      layoutB: ReadonlyMap<string, { readonly x: number; readonly y: number }>
    ): void => {
      const pts: { x: number; y: number }[] = []
      for (const f of ordered) {
        const a = layoutA.get(f.id)
        const b = layoutB.get(f.id)
        expect(a).toBeDefined()
        expect(a).toEqual(b)
        const x = a?.x ?? Number.NaN
        const y = a?.y ?? Number.NaN
        expect(Number.isFinite(x)).toBe(true)
        expect(Number.isFinite(y)).toBe(true)
        expect(Math.abs(x)).toBeLessThanOrEqual(300.1)
        expect(Math.abs(y)).toBeLessThanOrEqual(300.1)
        pts.push({ x, y })
      }
      let minDist = Number.POSITIVE_INFINITY
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const d = Math.hypot((pts[i]?.x ?? 0) - (pts[j]?.x ?? 0), (pts[i]?.y ?? 0) - (pts[j]?.y ?? 0))
          if (d < minDist) minDist = d
        }
      }
      expect(minDist).toBeGreaterThan(1)
    }

    checkLayout(forceA, forceB)
    checkLayout(circA, circB)
  })
})
