import type { LineagePayload, OpennessCode, SourceTypeCode } from '@data/builders/lineage'

export type SourceTypeLabel = 'independent' | 'reproduced' | 'self_reported'

export interface UnpackedFamily {
  readonly idx: number
  readonly id: string
  readonly name: string
  readonly orgId: string
  readonly orgName: string
  readonly archLineage: string
  readonly firstDate: string
  readonly totalModels: number
}

export interface UnpackedModel {
  readonly idx: number
  readonly id: string
  readonly name: string
  readonly orgId: string
  readonly orgName: string
  readonly famIdx: number
  readonly familyId: string | null
  readonly familyName: string
  readonly eraOrder: number
  readonly eraLabel: string
  readonly tier: number
  readonly releaseDate: string
  readonly parentIdx: number
  readonly opennessCode: OpennessCode
  readonly opennessLabel: 'L0' | 'L1' | 'L2' | 'L4'
  readonly opennessName: string
  readonly license: string | null
  readonly architecture: string | null
  readonly paramsTotalB: number | null
  readonly paramsActiveB: number | null
  readonly contextWindowTokens: number | null
  readonly tags: readonly string[]
  readonly eciScore: number | null
  readonly metr50Raw: number | null
  readonly lmarenaText: number | null
  readonly log10Flops: number | null
  readonly tokensT: number | null
  readonly minBlendedUsd: number | null
  readonly evalCount: number
  readonly distinctBenchmarks: number
  readonly primarySourceId: string
  readonly primarySourceKind: string | null
  readonly isOpenCard: boolean
  readonly citationCount: number | null
  readonly fictionLiveBenchScore: number | null
  readonly depth: number
}

export interface UnpackedEdge {
  readonly childIdx: number
  readonly parentIdx: number
  readonly childId: string
  readonly childName: string
  readonly childDate: string
  readonly childOrg: string
  readonly childFamily: string
  readonly parentId: string
  readonly parentName: string
  readonly parentDate: string
  readonly parentOrg: string
  readonly parentFamily: string
  readonly isCrossOrg: boolean
  readonly isCrossFamily: boolean
  readonly isDateInversion: boolean
  readonly childDepth: number
}

export interface EvalMatchRow {
  readonly benchIdx: number
  readonly benchShortId: string
  readonly benchName: string
  readonly version: string
  readonly harnessName: string
  readonly sourceType: SourceTypeLabel
  readonly elicitationA: string
  readonly effortA: string
  readonly elicitationB: string
  readonly effortB: string
  readonly scoreA: number
  readonly scoreB: number
  readonly delta: number
  readonly effortMismatch: boolean
}

export interface ModelEvalDiffResult {
  readonly matched: readonly EvalMatchRow[]
  readonly nonComparableBenchCount: number
  readonly skippedSelfReportedCount: number
  readonly skippedReproducedCount: number
  readonly effortMismatchCount: number
  readonly meanDelta: number | null
}

const SOURCE_CODE_LABELS: Readonly<Record<SourceTypeCode, SourceTypeLabel>> = {
  0: 'independent',
  1: 'reproduced',
  2: 'self_reported'
}

export const formatOpennessShort = (code: OpennessCode): 'L0' | 'L1' | 'L2' | 'L4' => {
  if (code === 1) return 'L1'
  if (code === 2) return 'L2'
  if (code === 4) return 'L4'
  return 'L0'
}

export const formatOpennessName = (code: OpennessCode): string => {
  if (code === 1) return 'L1 · Restricted Weights'
  if (code === 2) return 'L2 · Permissive Weights'
  if (code === 4) return 'L4 · Full Open Science'
  return 'L0 · Closed API'
}

export const opennessColorHex = (code: OpennessCode): string => {
  if (code === 4) return '#22d3ee'
  if (code === 2) return '#34d399'
  if (code === 1) return '#fbbf24'
  return '#fb7185'
}

export const formatActiveRatio = (totalB: number | null, activeB: number | null): string => {
  if (totalB === null || activeB === null || totalB <= 0 || activeB <= 0) return '—'
  return `${((activeB / totalB) * 100).toFixed(1)}%`
}

export const formatParamsPair = (totalB: number | null, activeB: number | null, arch: string | null): string => {
  if (totalB === null) return arch === null ? 'Undisclosed' : '—'
  const fmt = (v: number): string =>
    v >= 1000 ? `${(v / 1000).toFixed(2)}T` : v >= 10 ? `${v.toFixed(0)}B` : `${v.toFixed(2)}B`
  if (activeB !== null && activeB > 0 && Math.abs(activeB - totalB) > 0.01) {
    return `${fmt(totalB)} / ${fmt(activeB)} (${formatActiveRatio(totalB, activeB)})`
  }
  return fmt(totalB)
}

export const formatContextTokens = (tokens: number | null): string => {
  if (tokens === null || !Number.isFinite(tokens) || tokens <= 0) return 'Undisclosed'
  if (tokens >= 1_000_000) {
    const m = tokens / 1_000_000
    return `${Number.isInteger(m) ? m.toFixed(0) : m.toFixed(2)}M`
  }
  if (tokens >= 1_000) {
    const k = tokens / 1_000
    return `${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)}k`
  }
  return String(tokens)
}

export const formatMetr50 = (raw: number | null): string => {
  if (raw === null || !Number.isFinite(raw)) return '—'
  const ver = raw >= 0 ? 'v1.1' : 'v1.0'
  const mins = Math.abs(raw)
  const label = mins >= 60 ? `${(mins / 60).toFixed(2)}h` : `${mins.toFixed(1)}m`
  return `${label} (${ver})`
}

export const unpackFamilies = (payload: LineagePayload): UnpackedFamily[] =>
  payload.families.map((f, idx) => {
    const org = payload.dicts.orgs[f[2]] ?? ['unknown', 'Unknown']
    return {
      idx,
      id: f[0],
      name: f[1],
      orgId: org[0],
      orgName: org[1],
      archLineage: f[3],
      firstDate: f[4],
      totalModels: f[5]
    }
  })

export const unpackLineageModels = (payload: LineagePayload): UnpackedModel[] => {
  const n = payload.models.length
  const memoDepth = new Array<number>(n).fill(-1)
  const visiting = new Set<number>()

  const getDepth = (idx: number): number => {
    const cached = memoDepth[idx]
    if (cached !== undefined && cached >= 0) return cached
    if (visiting.has(idx)) return 0
    const row = payload.models[idx]
    if (!row || row[7] < 0 || row[7] >= n) {
      memoDepth[idx] = 0
      return 0
    }
    visiting.add(idx)
    const d = 1 + getDepth(row[7])
    visiting.delete(idx)
    memoDepth[idx] = d
    return d
  }

  return payload.models.map((m, idx) => {
    const org = payload.dicts.orgs[m[2]] ?? ['unknown', 'Unknown']
    const fam = m[3] >= 0 ? payload.families[m[3]] : undefined
    const lic = m[9] >= 0 ? (payload.dicts.lics[m[9]] ?? null) : null
    const arch = m[10] >= 0 ? (payload.dicts.archs[m[10]] ?? null) : null
    const srcKind = m[24] >= 0 ? (payload.dicts.srcKinds[m[24]] ?? null) : null
    const tags = m[14].map((ti) => payload.dicts.tags[ti] ?? '').filter((t) => t.length > 0)
    const openCode = m[8]

    return {
      idx,
      id: m[0],
      name: m[1],
      orgId: org[0],
      orgName: org[1],
      famIdx: m[3],
      familyId: fam ? fam[0] : null,
      familyName: fam ? fam[1] : 'Ungrouped',
      eraOrder: m[4],
      eraLabel: `E${m[4]}`,
      tier: m[5],
      releaseDate: m[6],
      parentIdx: m[7],
      opennessCode: openCode,
      opennessLabel: formatOpennessShort(openCode),
      opennessName: formatOpennessName(openCode),
      license: lic,
      architecture: arch,
      paramsTotalB: m[11],
      paramsActiveB: m[12],
      contextWindowTokens: m[13],
      tags,
      eciScore: m[15],
      metr50Raw: m[16],
      lmarenaText: m[17],
      log10Flops: m[18],
      tokensT: m[19],
      minBlendedUsd: m[20],
      evalCount: m[21],
      distinctBenchmarks: m[22],
      primarySourceId: m[23],
      primarySourceKind: srcKind,
      isOpenCard: m[25] === 1,
      citationCount: m[26],
      fictionLiveBenchScore: m[27],
      depth: getDepth(idx)
    }
  })
}

export const unpackEdges = (payload: LineagePayload, unpackedModels?: readonly UnpackedModel[]): UnpackedEdge[] => {
  const models = unpackedModels ?? unpackLineageModels(payload)
  const inversionSet = new Set(payload.dateInversions.map(([c, p]) => `${c}:${p}`))
  const edges: UnpackedEdge[] = []

  for (const child of models) {
    if (child.parentIdx < 0) continue
    const parent = models[child.parentIdx]
    if (!parent) continue
    edges.push({
      childIdx: child.idx,
      parentIdx: parent.idx,
      childId: child.id,
      childName: child.name,
      childDate: child.releaseDate,
      childOrg: child.orgName,
      childFamily: child.familyName,
      parentId: parent.id,
      parentName: parent.name,
      parentDate: parent.releaseDate,
      parentOrg: parent.orgName,
      parentFamily: parent.familyName,
      isCrossOrg: child.orgId !== parent.orgId,
      isCrossFamily: (child.familyId ?? '') !== (parent.familyId ?? ''),
      isDateInversion: inversionSet.has(`${child.idx}:${parent.idx}`),
      childDepth: child.depth
    })
  }

  return edges.sort((a, b) => {
    if (a.isDateInversion !== b.isDateInversion) return a.isDateInversion ? -1 : 1
    if (a.childDepth !== b.childDepth) return a.childDepth - b.childDepth
    return a.childDate.localeCompare(b.childDate)
  })
}

const findScoreInFlatArray = (flat: readonly number[], targetModelIdx: number): number | null => {
  // Flat array is sorted by modelIdx ASC, stride 2
  let lo = 0
  let hi = (flat.length >> 1) - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const mIdx = flat[mid * 2]
    if (mIdx === undefined) return null
    if (mIdx === targetModelIdx) {
      const sc = flat[mid * 2 + 1]
      return sc === undefined ? null : sc
    }
    if (mIdx < targetModelIdx) lo = mid + 1
    else hi = mid - 1
  }
  return null
}

const round2 = (v: number): number => Math.round(v * 100) / 100

export const computeModelEvalDiff = (
  payload: LineagePayload,
  idxA: number,
  idxB: number,
  options: { readonly match: 'strict' | 'harness'; readonly independentOnly: boolean }
): ModelEvalDiffResult => {
  if (idxA < 0 || idxB < 0 || idxA >= payload.models.length || idxB >= payload.models.length || idxA === idxB) {
    return {
      matched: [],
      nonComparableBenchCount: 0,
      skippedSelfReportedCount: 0,
      skippedReproducedCount: 0,
      effortMismatchCount: 0,
      meanDelta: null
    }
  }

  const matched: EvalMatchRow[] = []
  let skippedSelfReportedCount = 0
  let skippedReproducedCount = 0

  if (options.match === 'strict') {
    for (let hIdx = 0; hIdx < payload.strictHarnesses.length; hIdx += 1) {
      const h = payload.strictHarnesses[hIdx]
      const flat = payload.evalsByHarness[hIdx]
      if (!h || !flat) continue
      const scoreA = findScoreInFlatArray(flat, idxA)
      if (scoreA === null) continue
      const scoreB = findScoreInFlatArray(flat, idxB)
      if (scoreB === null) continue
      const sourceType = SOURCE_CODE_LABELS[h[3]] ?? 'independent'
      if (options.independentOnly && sourceType !== 'independent') {
        if (sourceType === 'self_reported') skippedSelfReportedCount += 1
        else skippedReproducedCount += 1
        continue
      }
      const bench = payload.dicts.benches[h[0]] ?? ['unknown', 'Unknown']
      const hname = payload.dicts.hnames[h[2]] ?? ''
      const emode = payload.dicts.emodes[h[4]] ?? ''
      const effort = payload.dicts.efforts[h[5]] ?? ''
      matched.push({
        benchIdx: h[0],
        benchShortId: bench[0],
        benchName: bench[1],
        version: h[1],
        harnessName: hname,
        sourceType,
        elicitationA: emode,
        effortA: effort,
        elicitationB: emode,
        effortB: effort,
        scoreA,
        scoreB,
        delta: round2(scoreB - scoreA),
        effortMismatch: false
      })
    }
  } else {
    // 4-key harness grouping: (benchIdx, version, hnameIdx, sourceTypeCode)
    const groups = new Map<
      string,
      {
        readonly benchIdx: number
        readonly version: string
        readonly hnameIdx: number
        readonly sourceType: SourceTypeLabel
        bestA: { score: number; emode: string; effort: string } | null
        bestB: { score: number; emode: string; effort: string } | null
        exactPair: { scoreA: number; scoreB: number; emode: string; effort: string } | null
      }
    >()

    for (let hIdx = 0; hIdx < payload.strictHarnesses.length; hIdx += 1) {
      const h = payload.strictHarnesses[hIdx]
      const flat = payload.evalsByHarness[hIdx]
      if (!h || !flat) continue
      const scoreA = findScoreInFlatArray(flat, idxA)
      const scoreB = findScoreInFlatArray(flat, idxB)
      if (scoreA === null && scoreB === null) continue
      const sourceType = SOURCE_CODE_LABELS[h[3]] ?? 'independent'
      const key = `${h[0]}\u0000${h[1]}\u0000${h[2]}\u0000${h[3]}`
      let g = groups.get(key)
      if (!g) {
        g = {
          benchIdx: h[0],
          version: h[1],
          hnameIdx: h[2],
          sourceType,
          bestA: null,
          bestB: null,
          exactPair: null
        }
        groups.set(key, g)
      }
      const emode = payload.dicts.emodes[h[4]] ?? ''
      const effort = payload.dicts.efforts[h[5]] ?? ''
      if (scoreA !== null && (!g.bestA || scoreA > g.bestA.score)) {
        g.bestA = { score: scoreA, emode, effort }
      }
      if (scoreB !== null && (!g.bestB || scoreB > g.bestB.score)) {
        g.bestB = { score: scoreB, emode, effort }
      }
      if (scoreA !== null && scoreB !== null) {
        if (!g.exactPair || Math.max(scoreA, scoreB) > Math.max(g.exactPair.scoreA, g.exactPair.scoreB)) {
          g.exactPair = { scoreA, scoreB, emode, effort }
        }
      }
    }

    for (const g of groups.values()) {
      if (!g.bestA || !g.bestB) continue
      if (options.independentOnly && g.sourceType !== 'independent') {
        if (g.sourceType === 'self_reported') skippedSelfReportedCount += 1
        else skippedReproducedCount += 1
        continue
      }
      const bench = payload.dicts.benches[g.benchIdx] ?? ['unknown', 'Unknown']
      const hname = payload.dicts.hnames[g.hnameIdx] ?? ''
      // Keep peak score per model; if tie on peak score, prefer exact matching elicitation/effort
      const useExactTie =
        g.exactPair !== null && g.exactPair.scoreA === g.bestA.score && g.exactPair.scoreB === g.bestB.score
      const elicitationA = useExactTie && g.exactPair ? g.exactPair.emode : g.bestA.emode
      const effortA = useExactTie && g.exactPair ? g.exactPair.effort : g.bestA.effort
      const elicitationB = useExactTie && g.exactPair ? g.exactPair.emode : g.bestB.emode
      const effortB = useExactTie && g.exactPair ? g.exactPair.effort : g.bestB.effort
      matched.push({
        benchIdx: g.benchIdx,
        benchShortId: bench[0],
        benchName: bench[1],
        version: g.version,
        harnessName: hname,
        sourceType: g.sourceType,
        elicitationA,
        effortA,
        elicitationB,
        effortB,
        scoreA: g.bestA.score,
        scoreB: g.bestB.score,
        delta: round2(g.bestB.score - g.bestA.score),
        effortMismatch: elicitationA !== elicitationB || effortA !== effortB
      })
    }
  }

  matched.sort((a, b) => {
    const absDiff = Math.abs(b.delta) - Math.abs(a.delta)
    if (absDiff !== 0) return absDiff
    return a.benchName.localeCompare(b.benchName)
  })

  // Distinct benchmark IDs present in both models across ALL cohort evals that did NOT match under active rules
  const matchedBenchSet = new Set(matched.map((r) => r.benchIdx))
  const benchSetA = payload.modelBenchSets[idxA] ?? []
  const benchSetB = new Set(payload.modelBenchSets[idxB] ?? [])
  let nonComparableBenchCount = 0
  for (const bIdx of benchSetA) {
    if (benchSetB.has(bIdx) && !matchedBenchSet.has(bIdx)) {
      nonComparableBenchCount += 1
    }
  }

  const effortMismatchCount = matched.filter((r) => r.effortMismatch).length
  const meanDelta = matched.length > 0 ? round2(matched.reduce((sum, r) => sum + r.delta, 0) / matched.length) : null

  return {
    matched,
    nonComparableBenchCount,
    skippedSelfReportedCount,
    skippedReproducedCount,
    effortMismatchCount,
    meanDelta
  }
}
