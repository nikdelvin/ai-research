import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { analyzePeopleNetwork, computeBrandesBetweenness, formatPeopleNetworkReport } from '../src/people-network.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const buildSyntheticGraphDb = (): Database => {
  const db = new Database(':memory:')
  db.exec(`
    CREATE TABLE key_figures (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      primary_org_id TEXT NOT NULL,
      cohorts TEXT NOT NULL
    );
    CREATE TABLE v_figure_relationships (
      edge_id TEXT PRIMARY KEY,
      source_figure_id TEXT NOT NULL,
      target_figure_id TEXT NOT NULL,
      relation_type TEXT NOT NULL,
      tension_or_alliance TEXT NOT NULL,
      start_year INTEGER,
      end_year INTEGER,
      is_cross_cohort INTEGER NOT NULL,
      source_id TEXT NOT NULL
    );
  `)
  const insNode = db.prepare('INSERT INTO key_figures VALUES (?, ?, ?, ?)')
  insNode.run('a', 'Alice', 'org-a', JSON.stringify(['foundational_scientist']))
  insNode.run('b', 'Bob', 'org-b', JSON.stringify(['frontier_ai_leader']))
  insNode.run('c', 'Carol', 'org-c', JSON.stringify(['hyperscaler_allocator']))
  insNode.run('d', 'Dave', 'org-d', JSON.stringify(['capital_vc_broker']))
  insNode.run('e', 'Eve', 'org-e', JSON.stringify(['robotics_leader']))
  insNode.run('f', 'Frank', 'org-f', JSON.stringify(['hardware_spof_steward']))

  const insEdge = db.prepare('INSERT INTO v_figure_relationships VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
  // Path A - B - C - D plus multiplex edge B - C (collapsed for simple Brandes) and isolated pair E - F
  insEdge.run('e1', 'a', 'b', 'mentor_protege', 'alliance', 2010, 2014, 1, 'src-1')
  insEdge.run('e2', 'b', 'c', 'cofounder', 'alliance', 2015, null, 1, 'src-1')
  insEdge.run('e3', 'c', 'b', 'board_governance_conflict', 'tension_or_schism', 2023, 2023, 1, 'src-2')
  insEdge.run('e4', 'c', 'd', 'capital_investor', 'neutral_institutional', 2024, null, 1, 'src-2')
  insEdge.run('e5', 'e', 'f', 'supply_chain_dependency', 'neutral_institutional', 2025, null, 1, 'src-3')
  return db
}

describe('people-network graph analytics engine', () => {
  test('computeBrandesBetweenness matches exact analytical path-graph values', () => {
    const nodes = ['a', 'b', 'c', 'd']
    const adj = new Map<string, Set<string>>([
      ['a', new Set(['b'])],
      ['b', new Set(['a', 'c'])],
      ['c', new Set(['b', 'd'])],
      ['d', new Set(['c'])]
    ])
    const { raw, normalized } = computeBrandesBetweenness(nodes, adj)
    // On P4 (a-b-c-d): CB(a)=CB(d)=0, CB(b)=CB(c)=2; normalized denom = (3*2)/2 = 3 -> 2/3
    expect(raw.get('a')).toBeCloseTo(0, 8)
    expect(raw.get('b')).toBeCloseTo(2, 8)
    expect(raw.get('c')).toBeCloseTo(2, 8)
    expect(raw.get('d')).toBeCloseTo(0, 8)
    expect(normalized.get('b')).toBeCloseTo(2 / 3, 8)
    expect(normalized.get('c')).toBeCloseTo(2 / 3, 8)
  })

  test('analyzePeopleNetwork collapses multiplex pairs for Brandes while preserving directed degrees and components', () => {
    const db = buildSyntheticGraphDb()
    try {
      const report = analyzePeopleNetwork(db)
      expect(report.nodeCount).toBe(6)
      expect(report.connectedNodeCount).toBe(6)
      expect(report.edgeCount).toBe(5)
      expect(report.uniqueUndirectedPairCount).toBe(4)
      expect(report.multiplexPairCount).toBe(1)
      expect(report.weaklyConnectedComponents.length).toBe(2)
      expect(report.weaklyConnectedComponents[0]?.size).toBe(4)
      expect(report.weaklyConnectedComponents[1]?.size).toBe(2)

      expect(report.topHubs.length).toBe(6)
      expect(report.allNodeMetrics.length).toBe(6)
      expect(report.allNodeMetrics).toEqual(report.topHubs)

      const hubB = report.allNodeMetrics.find((h) => h.id === 'b')
      const hubC = report.allNodeMetrics.find((h) => h.id === 'c')
      expect(hubB?.betweennessCentrality).toBeCloseTo(2, 6)
      expect(hubC?.betweennessCentrality).toBeCloseTo(2, 6)
      expect(hubB?.inDegree).toBe(2)
      expect(hubB?.outDegree).toBe(1)
      expect(hubB?.uniqueNeighbors).toBe(2)
      expect(report.byRelationType.cofounder).toBe(1)
      expect(report.byPolarity.tension_or_schism).toBe(1)
      expect(report.cohortAdjacencyPrimary.foundational_scientist.frontier_ai_leader).toBe(1)
      expect(formatPeopleNetworkReport(report)).toContain('Nodes: 6/6 connected')
    } finally {
      db.close()
    }
  })

  test('live dist/ai-research.sqlite produces valid P6.04 network report with >=45 connected figures and 8/8 types', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const report = analyzePeopleNetwork(db)
      expect(report.nodeCount).toBe(59)
      expect(report.connectedNodeCount).toBeGreaterThanOrEqual(45)
      expect(report.edgeCount).toBeGreaterThanOrEqual(70)
      expect(report.distinctRelationTypesCovered).toBe(8)
      expect(report.distinctPolaritiesCovered).toBe(3)
      expect(report.hypothesisTests.length).toBe(3)
      expect(report.topHubs.length).toBe(15)
      expect(report.allNodeMetrics.length).toBe(59)
      expect(report.allNodeMetrics.slice(0, 15)).toEqual([...report.topHubs])
      expect(report.allNodeMetrics.filter((h) => h.betweennessCentrality > 0).length).toBe(38)
      expect(report.allNodeMetrics.filter((h) => h.betweennessCentrality === 0 && h.totalDegree > 0).length).toBe(19)
      expect(report.isolatedFigureIds).toEqual(['liang-wenfeng', 'wang-xingxing'])
      expect(report.allNodeMetrics[15]?.id).toBe('hock-tan')
      expect(report.allNodeMetrics[15]?.betweennessCentrality).toBe(66.5)
      expect(report.allNodeMetrics[16]?.id).toBe('ilya-sutskever')
      expect(report.allNodeMetrics[16]?.betweennessCentrality).toBe(62.69)
      expect(report.allNodeMetrics[16]?.uniqueNeighbors).toBe(7)
      expect(report.allNodeMetrics[16]?.cohortsTouched).toBe(5)
      expect(report.allNodeMetrics[37]?.id).toBe('peter-wennink')
      expect(report.allNodeMetrics[37]?.betweennessCentrality).toBe(0.5)
      expect(report.largestComponentShareOfConnectedPct).toBeGreaterThan(50)
      expect(report.chinaControlMetrics.memberIds.length).toBe(4)
      expect(report.reconsolidationMetrics.distinctSplinterOrChallengedIds.length).toBe(27)
      expect(report.reconsolidationMetrics.recoupledWithin1HopCount).toBe(13)
      expect(report.reconsolidationMetrics.recoupledWithin2HopsPct).toBe(48.1)
      expect(report.reconsolidationMetrics.selfHubTargetIds).toEqual([
        'andy-jassy',
        'cc-wei',
        'christophe-fouquet',
        'mark-zuckerberg',
        'satya-nadella',
        'sundar-pichai'
      ])
      expect(report.reconsolidationMetrics.strictNonHubSplinterIds.length).toBe(19)
      expect(report.reconsolidationMetrics.strictNonHubRecoupledWithin1HopCount).toBe(7)
      expect(report.reconsolidationMetrics.strictNonHubRecoupledWithin2HopsCount).toBe(7)
      expect(report.reconsolidationMetrics.strictNonHubRecoupledWithin2HopsPct).toBe(36.8)
      expect(report.hypothesisTests.find((h) => h.id === 'H2')?.verdict).toBe('mixed_conditional')
    } finally {
      db.close()
    }
  })
})
