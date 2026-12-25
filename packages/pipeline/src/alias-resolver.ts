import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type EntityAlias, EntityAliasSchema } from '@ai-research/schema'

export type AliasEntityType = EntityAlias['entity_type']

export interface CanonicalEntitySummary {
  readonly id: string
  readonly name: string | null
}

export interface AliasCandidate {
  readonly canonicalId: string
  readonly displayName: string | null
  readonly score: number
}

export type AliasMatchKind =
  'alias_exact' | 'alias_case_insensitive' | 'canonical_exact' | 'canonical_normalized' | 'unresolved'

export type AliasResolution =
  | {
      readonly resolved: true
      readonly canonicalId: string
      readonly matchKind: Exclude<AliasMatchKind, 'unresolved'>
      readonly suggestions: readonly []
    }
  | {
      readonly resolved: false
      readonly canonicalId: null
      readonly matchKind: 'unresolved'
      readonly suggestions: readonly AliasCandidate[]
    }

export interface UnresolvedAliasEntry {
  readonly entity_type: AliasEntityType
  readonly provider_id: string
  readonly external_id: string
  readonly occurrences: number
  readonly suggestions: readonly AliasCandidate[]
}

export interface AliasResolverSnapshot {
  readonly aliases: readonly EntityAlias[]
  readonly canonicalByType: Readonly<Record<AliasEntityType, readonly CanonicalEntitySummary[]>>
}

const MIN_SUGGESTION_SCORE = 0.35
const MAX_SUGGESTIONS = 3

export const normalizeIdentifier = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const tokenize = (normalized: string): ReadonlySet<string> =>
  new Set(normalized.split('-').filter((tok) => tok.length > 0))

const bigrams = (normalized: string): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>()
  const compact = normalized.replace(/-/g, '')
  if (compact.length < 2) return counts
  for (let i = 0; i < compact.length - 1; i += 1) {
    const pair = compact.slice(i, i + 2)
    counts.set(pair, (counts.get(pair) ?? 0) + 1)
  }
  return counts
}

const diceCoefficient = (a: string, b: string): number => {
  if (a.length === 0 || b.length === 0) return 0
  if (a === b) return 1
  const aBi = bigrams(a)
  const bBi = bigrams(b)
  let totalA = 0
  let totalB = 0
  let overlap = 0
  for (const count of aBi.values()) totalA += count
  for (const count of bBi.values()) totalB += count
  if (totalA === 0 || totalB === 0) return 0
  for (const [pair, countA] of aBi.entries()) {
    const countB = bBi.get(pair) ?? 0
    overlap += Math.min(countA, countB)
  }
  return (2 * overlap) / (totalA + totalB)
}

const tokenJaccard = (a: string, b: string): number => {
  const aSet = tokenize(a)
  const bSet = tokenize(b)
  if (aSet.size === 0 || bSet.size === 0) return 0
  let intersection = 0
  for (const tok of aSet) {
    if (bSet.has(tok)) intersection += 1
  }
  const union = aSet.size + bSet.size - intersection
  return union > 0 ? intersection / union : 0
}

const similarityScore = (query: string, candidate: CanonicalEntitySummary): number => {
  const qNorm = normalizeIdentifier(query)
  const qLeaf = normalizeIdentifier(query.includes('/') ? (query.split('/').pop() ?? query) : query)
  if (qNorm.length === 0) return 0

  const targets: string[] = [normalizeIdentifier(candidate.id)]
  if (candidate.id.includes('/')) {
    targets.push(normalizeIdentifier(candidate.id.split('/').pop() ?? candidate.id))
  }
  if (candidate.name) {
    targets.push(normalizeIdentifier(candidate.name))
  }

  let best = 0
  for (const queryVariant of qLeaf !== qNorm ? [qNorm, qLeaf] : [qNorm]) {
    for (const target of targets) {
      if (target.length === 0) continue
      const score = 0.55 * tokenJaccard(queryVariant, target) + 0.45 * diceCoefficient(queryVariant, target)
      if (score > best) best = score
    }
  }
  return Math.round(best * 1000) / 1000
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const readYamlArray = (filePath: string): Record<string, unknown>[] => {
  if (!existsSync(filePath)) return []
  const raw = readFileSync(filePath, 'utf-8').trim()
  if (raw.length === 0) return []
  const parsed: unknown = Bun.YAML.parse(raw)
  if (!Array.isArray(parsed)) return []
  return parsed.filter(isRecord)
}

const readJsonlArray = (filePath: string): Record<string, unknown>[] => {
  if (!existsSync(filePath)) return []
  const lines = readFileSync(filePath, 'utf-8').split(/\r?\n/)
  const rows: Record<string, unknown>[] = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    const parsed: unknown = JSON.parse(trimmed)
    if (isRecord(parsed)) rows.push(parsed)
  }
  return rows
}

const toSummaries = (rows: readonly Record<string, unknown>[]): CanonicalEntitySummary[] => {
  const result: CanonicalEntitySummary[] = []
  for (const row of rows) {
    if (typeof row.id !== 'string') continue
    result.push({
      id: row.id,
      name: typeof row.name === 'string' ? row.name : null
    })
  }
  return result
}

export const createAliasRecord = (input: EntityAlias): EntityAlias => EntityAliasSchema.parse(input)

/**
 * Deterministic 3-step entity resolver backed by `aliases.yaml` and canonical registries.
 * Never silently auto-links fuzzy matches; surfaces ranked suggestions for human review instead.
 */
export class AliasResolver {
  private readonly exactAliases = new Map<string, string>()
  private readonly ciAliases = new Map<string, string>()
  private readonly canonicalExact: Readonly<Record<AliasEntityType, ReadonlySet<string>>>
  private readonly canonicalNormalized: Readonly<Record<AliasEntityType, ReadonlyMap<string, string | null>>>
  private readonly canonicalList: Readonly<Record<AliasEntityType, readonly CanonicalEntitySummary[]>>
  private readonly unresolvedMap = new Map<string, { entry: UnresolvedAliasEntry }>()

  constructor(snapshot: AliasResolverSnapshot) {
    for (const alias of snapshot.aliases) {
      const exactKey = `${alias.entity_type}::${alias.provider_id}::${alias.external_id}`
      const ciKey = `${alias.entity_type}::${alias.provider_id}::${alias.external_id.toLowerCase()}`
      this.exactAliases.set(exactKey, alias.canonical_id)
      if (!this.ciAliases.has(ciKey)) {
        this.ciAliases.set(ciKey, alias.canonical_id)
      }
    }

    const exactRecord = {} as Record<AliasEntityType, Set<string>>
    const normRecord = {} as Record<AliasEntityType, Map<string, string | null>>
    const listRecord = {} as Record<AliasEntityType, readonly CanonicalEntitySummary[]>

    const types: readonly AliasEntityType[] = ['model', 'org', 'benchmark', 'field', 'source']
    for (const type of types) {
      const summaries = snapshot.canonicalByType[type] ?? []
      const exactSet = new Set<string>()
      const normMap = new Map<string, string | null>()
      for (const item of summaries) {
        exactSet.add(item.id)
        const norm = normalizeIdentifier(item.id)
        if (!normMap.has(norm)) {
          normMap.set(norm, item.id)
        } else if (normMap.get(norm) !== item.id) {
          normMap.set(norm, null)
        }
      }
      exactRecord[type] = exactSet
      normRecord[type] = normMap
      listRecord[type] = summaries
    }

    this.canonicalExact = exactRecord
    this.canonicalNormalized = normRecord
    this.canonicalList = listRecord
  }

  static fromRootDir(rootDir: string): AliasResolver {
    const rawAliases = readYamlArray(join(rootDir, 'data/registries/aliases.yaml'))
    const aliases: EntityAlias[] = []
    for (const row of rawAliases) {
      const parsed = EntityAliasSchema.safeParse(row)
      if (parsed.success) aliases.push(parsed.data)
    }

    const models = [
      ...toSummaries(readYamlArray(join(rootDir, 'data/registries/models.yaml'))),
      ...toSummaries(readJsonlArray(join(rootDir, 'data/registries/models-tier2.jsonl')))
    ]
    const orgs = toSummaries(readYamlArray(join(rootDir, 'data/registries/orgs.yaml')))
    const benchmarks = toSummaries(readYamlArray(join(rootDir, 'data/registries/benchmarks.yaml')))
    const fields = toSummaries(readYamlArray(join(rootDir, 'data/registries/fields.yaml')))
    const sources = toSummaries(readYamlArray(join(rootDir, 'data/corpora/sources.yaml')))

    return new AliasResolver({
      aliases,
      canonicalByType: {
        model: models,
        org: orgs,
        benchmark: benchmarks,
        field: fields,
        source: sources
      }
    })
  }

  lookup(entityType: AliasEntityType, providerId: string, externalId: string): AliasResolution {
    const trimmed = externalId.trim()

    // Step 1: Exact and case-insensitive lookup in aliases.yaml (O(1))
    const exactAlias = this.exactAliases.get(`${entityType}::${providerId}::${trimmed}`)
    if (exactAlias !== undefined) {
      return { resolved: true, canonicalId: exactAlias, matchKind: 'alias_exact', suggestions: [] }
    }
    const ciAlias = this.ciAliases.get(`${entityType}::${providerId}::${trimmed.toLowerCase()}`)
    if (ciAlias !== undefined) {
      return { resolved: true, canonicalId: ciAlias, matchKind: 'alias_case_insensitive', suggestions: [] }
    }

    // Step 2: Direct canonical ID match (exact or unambiguous normalized slug, O(1))
    if (this.canonicalExact[entityType].has(trimmed)) {
      return { resolved: true, canonicalId: trimmed, matchKind: 'canonical_exact', suggestions: [] }
    }
    const normalizedMatch = this.canonicalNormalized[entityType].get(normalizeIdentifier(trimmed))
    if (typeof normalizedMatch === 'string') {
      return { resolved: true, canonicalId: normalizedMatch, matchKind: 'canonical_normalized', suggestions: [] }
    }

    return { resolved: false, canonicalId: null, matchKind: 'unresolved', suggestions: [] }
  }

  resolve(entityType: AliasEntityType, providerId: string, externalId: string): AliasResolution {
    const result = this.lookup(entityType, providerId, externalId)
    if (result.resolved) return result

    const trimmed = externalId.trim()
    const key = `${entityType}::${providerId}::${trimmed}`
    const existing = this.unresolvedMap.get(key)
    if (existing) {
      existing.entry = { ...existing.entry, occurrences: existing.entry.occurrences + 1 }
      return { resolved: false, canonicalId: null, matchKind: 'unresolved', suggestions: existing.entry.suggestions }
    }

    const suggestions = this.rankSuggestions(entityType, trimmed)
    this.recordUnresolved(entityType, providerId, trimmed, suggestions)
    return { resolved: false, canonicalId: null, matchKind: 'unresolved', suggestions }
  }

  getUnresolved(): readonly UnresolvedAliasEntry[] {
    return Array.from(this.unresolvedMap.values())
      .map((v) => v.entry)
      .sort((a, b) =>
        `${a.entity_type}::${a.provider_id}::${a.external_id}`.localeCompare(
          `${b.entity_type}::${b.provider_id}::${b.external_id}`
        )
      )
  }

  private rankSuggestions(entityType: AliasEntityType, externalId: string): AliasCandidate[] {
    const candidates = this.canonicalList[entityType]
    const scored: AliasCandidate[] = []
    for (const item of candidates) {
      const score = similarityScore(externalId, item)
      if (score >= MIN_SUGGESTION_SCORE) {
        scored.push({ canonicalId: item.id, displayName: item.name, score })
      }
    }
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.canonicalId.localeCompare(b.canonicalId)
    })
    return scored.slice(0, MAX_SUGGESTIONS)
  }

  private recordUnresolved(
    entityType: AliasEntityType,
    providerId: string,
    externalId: string,
    suggestions: readonly AliasCandidate[]
  ): void {
    const key = `${entityType}::${providerId}::${externalId}`
    const existing = this.unresolvedMap.get(key)
    if (existing) {
      existing.entry = { ...existing.entry, occurrences: existing.entry.occurrences + 1 }
      return
    }
    this.unresolvedMap.set(key, {
      entry: {
        entity_type: entityType,
        provider_id: providerId,
        external_id: externalId,
        occurrences: 1,
        suggestions
      }
    })
  }
}
