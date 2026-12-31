export type TreeMode = 'dag' | 'families'
export type OpennessFilter = 'all' | 'L0' | 'L1' | 'L2' | 'L4'
export type EvalMatchMode = 'strict' | 'harness'
export type IndepFilter = '1' | '0'
export type ArchChartMode = 'moe' | 'context'
export type CatalogTab = 'models' | 'families' | 'edges'

export const TREE_MODES = ['dag', 'families'] as const
export const OPENNESS_FILTERS = ['all', 'L0', 'L1', 'L2', 'L4'] as const
export const EVAL_MATCH_MODES = ['strict', 'harness'] as const
export const INDEP_FILTERS = ['1', '0'] as const
export const ARCH_CHART_MODES = ['moe', 'context'] as const
export const CATALOG_TABS = ['models', 'families', 'edges'] as const

export const DEFAULT_ROOT = 'transformer-2017'
export const DEFAULT_MODEL_A = 'openai/gpt-4o-2024-05'
export const DEFAULT_MODEL_B = 'anthropic/claude-3.5-sonnet-2024-06'
export const LINEAGE_SYNC_EVENT = 'lineage-url-sync'

export interface LineageUrlState {
  readonly treeMode: TreeMode
  readonly root: string
  readonly openness: OpennessFilter
  readonly a: string
  readonly b: string
  readonly match: EvalMatchMode
  readonly indep: IndepFilter
  readonly archChart: ArchChartMode
  readonly tab: CatalogTab
}

const DEFAULTS: LineageUrlState = {
  treeMode: 'dag',
  root: DEFAULT_ROOT,
  openness: 'all',
  a: DEFAULT_MODEL_A,
  b: DEFAULT_MODEL_B,
  match: 'strict',
  indep: '1',
  archChart: 'moe',
  tab: 'models'
}

const readAllowed = <T extends string>(params: URLSearchParams, key: string, allowed: readonly T[], fallback: T): T => {
  const raw = params.get(key)
  if (raw !== null && (allowed as readonly string[]).includes(raw)) {
    return raw as T
  }
  return fallback
}

export const readLineageUrlState = (
  params: URLSearchParams,
  validModelIds?: ReadonlySet<string>,
  validRoots?: ReadonlySet<string>
): LineageUrlState => {
  const rawRoot = params.get('root')
  const root = rawRoot !== null && (validRoots === undefined || validRoots.has(rawRoot)) ? rawRoot : DEFAULTS.root
  const rawA = params.get('a')
  const rawB = params.get('b')
  const a = rawA !== null && (validModelIds === undefined || validModelIds.has(rawA)) ? rawA : DEFAULTS.a
  const b = rawB !== null && (validModelIds === undefined || validModelIds.has(rawB)) ? rawB : DEFAULTS.b

  return {
    treeMode: readAllowed(params, 'treeMode', TREE_MODES, DEFAULTS.treeMode),
    root,
    openness: readAllowed(params, 'openness', OPENNESS_FILTERS, DEFAULTS.openness),
    a,
    b,
    match: readAllowed(params, 'match', EVAL_MATCH_MODES, DEFAULTS.match),
    indep: readAllowed(params, 'indep', INDEP_FILTERS, DEFAULTS.indep),
    archChart: readAllowed(params, 'archChart', ARCH_CHART_MODES, DEFAULTS.archChart),
    tab: readAllowed(params, 'tab', CATALOG_TABS, DEFAULTS.tab)
  }
}

export const writeLineageParams = (updates: Partial<Record<keyof LineageUrlState, string>>): void => {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  for (const key of Object.keys(updates) as Array<keyof LineageUrlState>) {
    const val = updates[key]
    if (val === undefined) continue
    if (val === DEFAULTS[key]) {
      url.searchParams.delete(key)
    } else {
      url.searchParams.set(key, val)
    }
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  window.dispatchEvent(new CustomEvent(LINEAGE_SYNC_EVENT))
}
