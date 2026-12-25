import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { parseCsvRows } from '../csv.ts'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const LCB_V5_URL = 'https://raw.githubusercontent.com/LiveCodeBench/livecodebench.github.io/main/build/v5.json'
export const LCB_V6_URL =
  'https://raw.githubusercontent.com/LiveCodeBench/livecodebench.github.io/main/build/performances_generation.json'
export const PAPERBENCH_README_URL =
  'https://raw.githubusercontent.com/openai/frontier-evals/main/project/paperbench/README.md'
export const MLEBENCH_README_URL = 'https://raw.githubusercontent.com/openai/mle-bench/main/README.md'
export const KERNELBENCH_ARXIV_URL = 'https://arxiv.org/html/2502.10517v1'
export const FRONTIERRSI_DATA_URL = 'https://frontier-rsi.org/data.js'
export const LIVEBENCH_RAW_BASE = 'https://raw.githubusercontent.com/LiveBench/livebench.github.io/main/public'

export const LIVEBENCH_SNAPSHOT_DATES: readonly string[] = ['2024-11-25', '2025-05-30', '2025-11-25', '2026-06-25']

const round2 = (v: number): number => Math.round(v * 100) / 100
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

const stripHtml = (s: string): string =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x27;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()

const stripMarkdownCell = (s: string): string =>
  s
    .replace(/\[\^\d+\]/g, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const parseScoreWithSe = (cell: string): { readonly score: number; readonly se: number | null } | null => {
  const clean = stripMarkdownCell(cell).replace(/%/g, '').trim()
  const pm = clean.match(/^(-?\d+(?:\.\d+)?)\s*(?:±|\+\/-)\s*(\d+(?:\.\d+)?)$/)
  if (pm?.[1] && pm[2]) {
    const score = Number(pm[1])
    const se = Number(pm[2])
    if (Number.isFinite(score) && Number.isFinite(se)) return { score, se }
  }
  const single = clean.match(/^(-?\d+(?:\.\d+)?)$/)
  if (single?.[1]) {
    const score = Number(single[1])
    if (Number.isFinite(score)) return { score, se: null }
  }
  return null
}

const computeCiFromSe = (
  score: number,
  se: number | null
): { readonly ciLow: number | null; readonly ciHigh: number | null } => {
  if (se === null || !Number.isFinite(se) || se <= 0) return { ciLow: null, ciHigh: null }
  const half = 1.96 * se
  const ciLow = clampPct(score - half)
  const ciHigh = clampPct(score + half)
  if (ciLow >= ciHigh) return { ciLow: null, ciHigh: null }
  return { ciLow, ciHigh }
}

const mapEffortToElicitation = (
  effort: EvalObservation['reasoning_effort'],
  fallback: EvalObservation['elicitation_mode']
): EvalObservation['elicitation_mode'] => {
  if (effort === 'max' || effort === 'xhigh') return 'ttc_max'
  if (effort === 'high') return 'ttc_high'
  if (effort === 'medium') return 'ttc_med'
  if (effort === 'low') return 'ttc_low'
  return fallback
}

// ---------------------------------------------------------------------------
// 1. LiveCodeBench Parser (v5, v6, and strictly post-cutoff contamination split)
// ---------------------------------------------------------------------------

interface RawLcbModel {
  readonly model_name?: string
  readonly model_repr?: string
  readonly release_date?: number | null
}

interface RawLcbPerf {
  readonly question_id?: string
  readonly model?: string
  readonly date?: number
  readonly 'pass@1'?: number
}

interface RawLcbPayload {
  readonly models?: readonly RawLcbModel[]
  readonly performances?: readonly RawLcbPerf[]
}

export interface ParsedLcbEntry {
  readonly rawModelRepr: string
  readonly rawModelName: string
  readonly version: 'v5' | 'v6'
  readonly scoreAll: number
  readonly problemCountAll: number
  readonly maxProblemDate: string
  readonly problemScoresByDate: readonly { readonly dateIso: string; readonly pass1: number }[]
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly cleanedBaseModel: string
}

export const parseLcbModelEffort = (
  modelRepr: string,
  modelName: string
): { readonly cleanedBaseModel: string; readonly reasoningEffort: EvalObservation['reasoning_effort'] } => {
  const repr = modelRepr.trim()
  const nameLower = modelName.trim().toLowerCase()
  const paren = repr.match(/^(.*?)\s*\(([^)]+)\)\s*$/)
  if (paren?.[1] && paren[2]) {
    const tag = paren[2].trim().toLowerCase()
    const base = paren[1].trim()
    if (tag === 'low') return { cleanedBaseModel: base, reasoningEffort: 'low' }
    if (tag === 'med' || tag === 'medium') return { cleanedBaseModel: base, reasoningEffort: 'medium' }
    if (tag === 'high' || tag === 'thinking') return { cleanedBaseModel: base, reasoningEffort: 'high' }
    if (tag === 'xhigh') return { cleanedBaseModel: base, reasoningEffort: 'xhigh' }
    if (tag === 'max') return { cleanedBaseModel: base, reasoningEffort: 'max' }
    if (tag === 'none' || tag === 'non-thinking') return { cleanedBaseModel: base, reasoningEffort: 'none' }
  }
  if (nameLower.endsWith('_nothink')) {
    return { cleanedBaseModel: repr, reasoningEffort: 'none' }
  }
  if (nameLower.endsWith('__low') || nameLower.endsWith('_low')) {
    return { cleanedBaseModel: repr, reasoningEffort: 'low' }
  }
  if (nameLower.endsWith('__medium') || nameLower.endsWith('_medium')) {
    return { cleanedBaseModel: repr, reasoningEffort: 'medium' }
  }
  if (nameLower.endsWith('__high') || nameLower.endsWith('_high')) {
    return { cleanedBaseModel: repr, reasoningEffort: 'high' }
  }
  return { cleanedBaseModel: repr, reasoningEffort: null }
}

export const parseLiveCodeBenchJson = (rawText: string, version: 'v5' | 'v6'): readonly ParsedLcbEntry[] => {
  const parsed = JSON.parse(rawText) as RawLcbPayload
  const models = parsed.models ?? []
  const perfs = parsed.performances ?? []

  const metaByRepr = new Map<string, RawLcbModel>()
  for (const m of models) {
    if (m.model_repr) metaByRepr.set(m.model_repr, m)
  }

  const byModel = new Map<string, { dateIso: string; pass1: number }[]>()
  const seenModelQuestion = new Set<string>()
  for (const p of perfs) {
    if (!p.model || typeof p['pass@1'] !== 'number' || !Number.isFinite(p['pass@1'])) continue
    if (p.question_id) {
      const qKey = `${p.model}::${p.question_id}`
      if (seenModelQuestion.has(qKey)) continue
      seenModelQuestion.add(qKey)
    }
    const dateIso =
      typeof p.date === 'number' && Number.isFinite(p.date) ? new Date(p.date).toISOString().slice(0, 10) : ''
    let list = byModel.get(p.model)
    if (!list) {
      list = []
      byModel.set(p.model, list)
    }
    list.push({ dateIso, pass1: p['pass@1'] })
  }

  const results: ParsedLcbEntry[] = []
  for (const [repr, entries] of byModel.entries()) {
    if (entries.length === 0) continue
    const meta = metaByRepr.get(repr)
    const rawModelName = meta?.model_name ?? repr
    const sum = entries.reduce((acc, x) => acc + x.pass1, 0)
    const dates = entries.map((x) => x.dateIso).filter(Boolean)
    dates.sort()
    const maxProblemDate = dates[dates.length - 1] ?? (version === 'v5' ? '2025-01-05' : '2025-04-07')
    const { cleanedBaseModel, reasoningEffort } = parseLcbModelEffort(repr, rawModelName)
    results.push({
      rawModelRepr: repr,
      rawModelName,
      version,
      scoreAll: clampPct(sum / entries.length),
      problemCountAll: entries.length,
      maxProblemDate,
      problemScoresByDate: entries,
      reasoningEffort,
      cleanedBaseModel
    })
  }
  results.sort((a, b) => a.rawModelRepr.localeCompare(b.rawModelRepr))
  return results
}

export const computePostCutoffScore = (
  entries: readonly { readonly dateIso: string; readonly pass1: number }[],
  canonicalReleaseDate: string,
  minProblems = 30
): { readonly score: number; readonly count: number } | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(canonicalReleaseDate)) return null
  const post = entries.filter((x) => x.dateIso.length === 10 && x.dateIso > canonicalReleaseDate)
  if (post.length < minProblems) return null
  const sum = post.reduce((acc, x) => acc + x.pass1, 0)
  return { score: clampPct(sum / post.length), count: post.length }
}

// ---------------------------------------------------------------------------
// 2. OpenAI PaperBench README Parser (full + code-dev)
// ---------------------------------------------------------------------------

export interface ParsedPaperBenchRow {
  readonly rawAgentCell: string
  readonly harnessName: string
  readonly harnessVersion: string
  readonly cleanedBaseModel: string
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly benchmarkVersion: 'full' | 'code-dev'
  readonly score: number
  readonly se: number | null
  readonly observedAt: string
}

export const parsePaperBenchReadme = (markdown: string): readonly ParsedPaperBenchRow[] => {
  const lines = markdown.split(/\r?\n/)
  const rows: ParsedPaperBenchRow[] = []
  let currentSection: 'full' | 'code-dev' | null = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (/^###\s+PaperBench Results/i.test(trimmed)) {
      currentSection = 'full'
      continue
    }
    if (/^###\s+PaperBench Code-Dev Results/i.test(trimmed)) {
      currentSection = 'code-dev'
      continue
    }
    if (/^##\s+/.test(trimmed) && currentSection !== null) {
      currentSection = null
      continue
    }
    if (!currentSection || !trimmed.startsWith('|')) continue
    const cols = trimmed
      .split('|')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
    if (cols.length < 4) continue
    const agentCell = cols[0] ?? ''
    const scoreCell = cols[1] ?? ''
    const runsCell = cols[2] ?? ''
    const dateCell = cols[3] ?? ''
    if (/^[-:]+$/.test(agentCell) || /^agent$/i.test(agentCell)) continue

    const parsedScore = parseScoreWithSe(scoreCell)
    if (!parsedScore) continue
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateCell)) continue

    const m = agentCell.match(/^(BasicAgent|IterativeAgent)\s+([^\s(]+)(?:\s*\(([^)]+)\))?/i)
    if (!m?.[1] || !m[2]) continue
    const harnessBase = m[1]
    const rawModelToken = m[2].trim()
    const limitTag = m[3]?.trim() ?? 'default'

    let cleanedBaseModel = rawModelToken
    let reasoningEffort: EvalObservation['reasoning_effort'] = null
    if (rawModelToken.toLowerCase().endsWith('-high')) {
      cleanedBaseModel = rawModelToken.slice(0, -5)
      reasoningEffort = 'high'
    } else if (rawModelToken.toLowerCase().endsWith('-medium')) {
      cleanedBaseModel = rawModelToken.slice(0, -7)
      reasoningEffort = 'medium'
    } else if (rawModelToken.toLowerCase().endsWith('-low')) {
      cleanedBaseModel = rawModelToken.slice(0, -4)
      reasoningEffort = 'low'
    }

    const runsTag = /^\d+$/.test(runsCell) ? `${runsCell}runs` : 'runs'
    rows.push({
      rawAgentCell: agentCell,
      harnessName: `paperbench-${harnessBase.toLowerCase()}`,
      harnessVersion: `${limitTag.replace(/\s+/g, '-')}|${runsTag}`,
      cleanedBaseModel,
      reasoningEffort,
      benchmarkVersion: currentSection,
      score: clampPct(parsedScore.score),
      se: parsedScore.se,
      observedAt: dateCell
    })
  }
  return rows
}

// ---------------------------------------------------------------------------
// 3. OpenAI MLE-bench README Parser (Main Table ONLY — excludes Test-set feedback)
// ---------------------------------------------------------------------------

export interface ParsedMleBenchRow {
  readonly agentName: string
  readonly rawModelCell: string
  readonly cleanedBaseModel: string
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly hours: number | null
  readonly observedAt: string
  readonly openSourceCode: boolean
  readonly sourceType: EvalObservation['source_type']
  readonly excludedReason: 'undisclosed_base_model' | 'multi_model_ensemble' | null
  readonly splits: readonly {
    readonly benchmarkVersion: 'low' | 'medium' | 'high' | 'all'
    readonly score: number
    readonly se: number | null
  }[]
}

const OPENAI_MLE_BASELINE_AGENTS = new Set(['aide', 'openhands', 'mlab'])

export const parseMleBenchReadme = (markdown: string): readonly ParsedMleBenchRow[] => {
  const lines = markdown.split(/\r?\n/)
  const rows: ParsedMleBenchRow[] = []
  let inMainLeaderboard = false

  for (const line of lines) {
    const trimmed = line.trim()
    if (/^##\s+Leaderboard\b/i.test(trimmed)) {
      inMainLeaderboard = true
      continue
    }
    // Mechanically stop before "### Additional Leaderboard Submissions" (Test-set feedback / non-comparable)
    if (inMainLeaderboard && /^#{2,3}\s+/.test(trimmed)) {
      inMainLeaderboard = false
      break
    }
    if (!inMainLeaderboard || !trimmed.startsWith('|')) continue
    const cols = trimmed
      .split('|')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
    if (cols.length < 10) continue
    const agentRaw = cols[0] ?? ''
    if (/^[-:]+$/.test(agentRaw) || /^agent$/i.test(agentRaw)) continue

    const agentName = stripMarkdownCell(agentRaw)
    const rawModelCell = stripMarkdownCell(cols[1] ?? '')
    const low = parseScoreWithSe(cols[2] ?? '')
    const medium = parseScoreWithSe(cols[3] ?? '')
    const high = parseScoreWithSe(cols[4] ?? '')
    const all = parseScoreWithSe(cols[5] ?? '')
    const hoursNum = Number(stripMarkdownCell(cols[6] ?? ''))
    const hours = Number.isFinite(hoursNum) && hoursNum > 0 ? hoursNum : null
    const dateStr = stripMarkdownCell(cols[7] ?? '')
    const codeFlag = stripMarkdownCell(cols[8] ?? '')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue

    const openSourceCode = codeFlag.includes('✓')
    const agentLower = agentName.toLowerCase()
    const isBaseline = OPENAI_MLE_BASELINE_AGENTS.has(agentLower) && dateStr === '2024-10-08'
    const sourceType: EvalObservation['source_type'] = isBaseline ? 'independent' : 'self_reported'

    let excludedReason: ParsedMleBenchRow['excludedReason'] = null
    if (/undisclosed/i.test(rawModelCell)) {
      excludedReason = 'undisclosed_base_model'
    } else if (/\+|ensemble|,/i.test(rawModelCell)) {
      excludedReason = 'multi_model_ensemble'
    }

    let cleanedBaseModel = rawModelCell
    let reasoningEffort: EvalObservation['reasoning_effort'] = null
    const lowParen = rawModelCell.match(/^(.*?)\s*\(([^)]*low[^)]*)\)\s*$/i)
    if (lowParen?.[1]) {
      cleanedBaseModel = lowParen[1].trim()
      reasoningEffort = 'low'
    }

    const splits: { benchmarkVersion: 'low' | 'medium' | 'high' | 'all'; score: number; se: number | null }[] = []
    if (low) splits.push({ benchmarkVersion: 'low', score: clampPct(low.score), se: low.se })
    if (medium) splits.push({ benchmarkVersion: 'medium', score: clampPct(medium.score), se: medium.se })
    if (high) splits.push({ benchmarkVersion: 'high', score: clampPct(high.score), se: high.se })
    if (all) splits.push({ benchmarkVersion: 'all', score: clampPct(all.score), se: all.se })

    if (splits.length === 0) continue
    rows.push({
      agentName,
      rawModelCell,
      cleanedBaseModel,
      reasoningEffort,
      hours,
      observedAt: dateStr,
      openSourceCode,
      sourceType,
      excludedReason,
      splits
    })
  }
  return rows
}

// ---------------------------------------------------------------------------
// 4. Stanford KernelBench arXiv:2502.10517v1 HTML Table Parser (Tables #1 & #2)
// ---------------------------------------------------------------------------

export interface ParsedKernelBenchEntry {
  readonly rawModel: string
  readonly benchmarkVersion: string
  readonly harnessName: string
  readonly harnessVersion: string
  readonly elicitationMode: EvalObservation['elicitation_mode']
  readonly score: number
}

const extractHtmlTableRows = (tableHtml: string): readonly (readonly string[])[] => {
  const rows: string[][] = []
  for (const trMatch of tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const trBody = trMatch[1] ?? ''
    const cells = [...trBody.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => stripHtml(m[1] ?? ''))
    if (cells.length > 0) rows.push(cells)
  }
  return rows
}

const parsePctToken = (cell: string): number | null => {
  const m = cell.trim().match(/^(\d+(?:\.\d+)?)\s*%$/)
  if (!m?.[1]) return null
  const val = Number(m[1])
  return Number.isFinite(val) ? clampPct(val) : null
}

export const parseKernelBenchArxivHtml = (html: string): readonly ParsedKernelBenchEntry[] => {
  const tables = [...html.matchAll(/<table[^>]*>[\s\S]*?<\/table>/gi)].map((m) => m[0])
  const results: ParsedKernelBenchEntry[] = []

  // Table #1: Single-attempt fast_1 over PyTorch Eager & torch.compile across Levels 1-3
  for (const t of tables) {
    const rows = extractHtmlTableRows(t)
    const headerFlat = rows
      .slice(0, 2)
      .map((r) => r.join(' '))
      .join(' ')
    if (
      /PyTorch Eager/i.test(headerFlat) &&
      /torch\.compile/i.test(headerFlat) &&
      /KernelBench Level/i.test(headerFlat)
    ) {
      const versions = ['l1-eager', 'l2-eager', 'l3-eager', 'l1-compile', 'l2-compile', 'l3-compile'] as const
      for (const row of rows.slice(2)) {
        if (row.length < 7) continue
        const rawModel = row[0] ?? ''
        if (!rawModel) continue
        for (let i = 0; i < versions.length; i++) {
          const score = parsePctToken(row[i + 1] ?? '')
          const ver = versions[i]
          if (score === null || !ver) continue
          results.push({
            rawModel,
            benchmarkVersion: ver,
            harnessName: 'kernelbench-single-attempt',
            harnessVersion: 'fast_1|L40S|arXiv-2502.10517v1',
            elicitationMode: 'zero_shot',
            score
          })
        }
      }
      break
    }
  }

  // Table #2: Iterative Refinement w G+E+P fast_1 over PyTorch Eager (Levels 1-3)
  for (const t of tables) {
    const rows = extractHtmlTableRows(t)
    const hasGep = rows.some((r) => /Iterative Refinement w G\+E\+P/i.test(r[0] ?? ''))
    const hasSingleAttempt = rows.some((r) => /Single Attempt \(Baseline\)/i.test(r[0] ?? ''))
    const headerRow1 = rows[1] ?? []
    const headerRow2 = rows[2] ?? []
    if (!hasGep || !hasSingleAttempt || headerRow1.length < 9 || headerRow2.length < 9) continue

    // Verify we found the fast_1 table (Llama-3.1-70B Single Attempt L1 = 3%, NOT fast_0 = 26%)
    const baselineRow = rows.find((r) => /Single Attempt \(Baseline\)/i.test(r[0] ?? ''))
    if (!baselineRow || parsePctToken(baselineRow[1] ?? '') !== 3) continue

    const gepRow = rows.find((r) => /Iterative Refinement w G\+E\+P/i.test(r[0] ?? ''))
    if (!gepRow || gepRow.length < 10) continue

    const colSpecs: readonly { readonly colIdx: number; readonly rawModel: string; readonly version: string }[] = [
      { colIdx: 1, rawModel: 'Llama 3.1-70B Inst.', version: 'l1-eager-iter-gep' },
      { colIdx: 2, rawModel: 'DeepSeek V3', version: 'l1-eager-iter-gep' },
      { colIdx: 3, rawModel: 'DeepSeek R1', version: 'l1-eager-iter-gep' },
      { colIdx: 4, rawModel: 'Llama 3.1-70B Inst.', version: 'l2-eager-iter-gep' },
      { colIdx: 5, rawModel: 'DeepSeek V3', version: 'l2-eager-iter-gep' },
      { colIdx: 6, rawModel: 'DeepSeek R1', version: 'l2-eager-iter-gep' },
      { colIdx: 7, rawModel: 'Llama 3.1-70B Inst.', version: 'l3-eager-iter-gep' },
      { colIdx: 8, rawModel: 'DeepSeek V3', version: 'l3-eager-iter-gep' },
      { colIdx: 9, rawModel: 'DeepSeek R1', version: 'l3-eager-iter-gep' }
    ]

    for (const spec of colSpecs) {
      const score = parsePctToken(gepRow[spec.colIdx] ?? '')
      if (score === null) continue
      results.push({
        rawModel: spec.rawModel,
        benchmarkVersion: spec.version,
        harnessName: 'kernelbench-iter-gep',
        harnessVersion: 'fast_1|10-turns-G+E+P|L40S|arXiv-2502.10517v1',
        elicitationMode: 'agent_scaffold',
        score
      })
    }
    break
  }

  return results
}

// ---------------------------------------------------------------------------
// 5. Abundant AI FrontierRSI Parser (`frontier-rsi.org/data.js`, zero eval)
// ---------------------------------------------------------------------------

interface RawFrsiTrial {
  readonly reward?: number
}

interface RawFrsiTaskModel {
  readonly model?: string
  readonly harness?: string
  readonly effort?: string
  readonly avg?: number
  readonly trials?: readonly RawFrsiTrial[]
}

interface RawFrsiTask {
  readonly id?: string
  readonly category?: string
  readonly models?: readonly RawFrsiTaskModel[]
}

interface RawFrsiModelMeta {
  readonly lab?: string
  readonly release?: string
  readonly cost?: {
    readonly total_usd?: number
    readonly tasks_with_cost?: number
    readonly tasks_imputed?: number
  }
}

interface RawFrsiPayload {
  readonly categories?: readonly { readonly id?: string }[]
  readonly tasks?: readonly RawFrsiTask[]
  readonly models?: Readonly<Record<string, RawFrsiModelMeta>>
}

export interface ParsedFrsiEntry {
  readonly rawModel: string
  readonly lab: string
  readonly harnessName: string
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly benchmarkVersion: string
  readonly score: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly totalCostUsd: number | null
  readonly taskCount: number
}

const normalizeFrsiEffort = (raw: string): EvalObservation['reasoning_effort'] => {
  const s = raw.trim().toLowerCase()
  if (s === 'max') return 'max'
  if (s === 'xhigh') return 'xhigh'
  if (s === 'high') return 'high'
  if (s === 'medium' || s === 'med') return 'medium'
  if (s === 'low') return 'low'
  if (s === 'none') return 'none'
  return null
}

export const parseFrontierRsiDataJs = (jsText: string): readonly ParsedFrsiEntry[] => {
  const jsonText = jsText.replace(/^[\s\S]*?window\.FRSI\s*=\s*/, '').replace(/;\s*$/, '')
  const data = JSON.parse(jsonText) as RawFrsiPayload
  const tasks = data.tasks ?? []
  const modelsMeta = data.models ?? {}
  if (tasks.length === 0) return []

  const totalTasks = tasks.length
  const tasksByCategory = new Map<string, number>()
  for (const t of tasks) {
    if (!t.category) continue
    tasksByCategory.set(t.category, (tasksByCategory.get(t.category) ?? 0) + 1)
  }

  interface ModelAccum {
    harness: string
    effort: string
    allAvgs: number[]
    trialSums: [number, number, number, number]
    trialCounts: [number, number, number, number]
    catAvgs: Map<string, number[]>
  }

  const accumByModel = new Map<string, ModelAccum>()
  for (const task of tasks) {
    const cat = task.category ?? ''
    for (const tm of task.models ?? []) {
      if (!tm.model || typeof tm.avg !== 'number' || !Number.isFinite(tm.avg)) continue
      let acc = accumByModel.get(tm.model)
      if (!acc) {
        acc = {
          harness: tm.harness ?? 'frontier-rsi-agent',
          effort: tm.effort ?? '',
          allAvgs: [],
          trialSums: [0, 0, 0, 0],
          trialCounts: [0, 0, 0, 0],
          catAvgs: new Map()
        }
        accumByModel.set(tm.model, acc)
      }
      acc.allAvgs.push(tm.avg)
      if (cat) {
        let arr = acc.catAvgs.get(cat)
        if (!arr) {
          arr = []
          acc.catAvgs.set(cat, arr)
        }
        arr.push(tm.avg)
      }
      const trials = tm.trials ?? []
      for (let ti = 0; ti < 4; ti++) {
        const rw = trials[ti]?.reward
        if (typeof rw === 'number' && Number.isFinite(rw)) {
          acc.trialSums[ti] = (acc.trialSums[ti] ?? 0) + rw
          acc.trialCounts[ti] = (acc.trialCounts[ti] ?? 0) + 1
        }
      }
    }
  }

  const out: ParsedFrsiEntry[] = []
  const sortedModels = [...accumByModel.keys()].sort((a, b) => a.localeCompare(b))
  for (const modelName of sortedModels) {
    const acc = accumByModel.get(modelName)
    if (!acc) continue
    const meta = modelsMeta[modelName]
    const overallScore = clampPct((acc.allAvgs.reduce((a, b) => a + b, 0) / totalTasks) * 100)

    // 95% CI across the 4 complete suite-level trial averages (when all 4 trials cover all 27 tasks)
    let ciLow: number | null = null
    let ciHigh: number | null = null
    const completeTrialMeans: number[] = []
    for (let ti = 0; ti < 4; ti++) {
      if ((acc.trialCounts[ti] ?? 0) === totalTasks) {
        completeTrialMeans.push(((acc.trialSums[ti] ?? 0) / totalTasks) * 100)
      }
    }
    if (completeTrialMeans.length === 4) {
      const m = completeTrialMeans.reduce((a, b) => a + b, 0) / 4
      const variance = completeTrialMeans.reduce((a, x) => a + (x - m) ** 2, 0) / 3
      const se = Math.sqrt(variance / 4)
      const ci = computeCiFromSe(overallScore, se)
      ciLow = ci.ciLow
      ciHigh = ci.ciHigh
    }

    const totalCostRaw = meta?.cost?.total_usd
    const totalCostUsd =
      typeof totalCostRaw === 'number' && Number.isFinite(totalCostRaw) && totalCostRaw >= 0
        ? round2(totalCostRaw)
        : null
    const effort = normalizeFrsiEffort(acc.effort)

    out.push({
      rawModel: modelName,
      lab: meta?.lab ?? '',
      harnessName: acc.harness,
      reasoningEffort: effort,
      benchmarkVersion: 'frontierrsi-overall',
      score: overallScore,
      ciLow,
      ciHigh,
      totalCostUsd,
      taskCount: totalTasks
    })

    for (const cat of ['pretrain', 'posttrain', 'inference', 'kernels'] as const) {
      const catTotal = tasksByCategory.get(cat) ?? 0
      const vals = acc.catAvgs.get(cat) ?? []
      if (catTotal === 0 || vals.length === 0) continue
      out.push({
        rawModel: modelName,
        lab: meta?.lab ?? '',
        harnessName: acc.harness,
        reasoningEffort: effort,
        benchmarkVersion: `frontierrsi-${cat}`,
        score: clampPct((vals.reduce((a, b) => a + b, 0) / catTotal) * 100),
        ciLow: null,
        ciHigh: null,
        totalCostUsd: null,
        taskCount: catTotal
      })
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// 6. LiveBench Official Dated CSV Snapshot Parser
// ---------------------------------------------------------------------------

export interface ParsedLiveBenchRow {
  readonly rawModel: string
  readonly cleanedBaseModel: string
  readonly reasoningEffort: EvalObservation['reasoning_effort']
  readonly releaseDate: string
  readonly score: number
  readonly categoryCount: number
}

export const extractLiveBenchEffort = (
  rawModel: string
): { readonly cleanedBaseModel: string; readonly reasoningEffort: EvalObservation['reasoning_effort'] } => {
  const lower = rawModel.trim().toLowerCase()
  const patterns: readonly {
    readonly re: RegExp
    readonly effort: NonNullable<EvalObservation['reasoning_effort']>
  }[] = [
    { re: /-thinking-(?:\d+k|auto)-xhigh-effort$/, effort: 'xhigh' },
    { re: /-thinking-(?:\d+k|auto)-high-effort$/, effort: 'high' },
    { re: /-thinking-(?:\d+k|auto)-medium-effort$/, effort: 'medium' },
    { re: /-thinking-(?:\d+k|auto)-low-effort$/, effort: 'low' },
    { re: /-thinking-high$/, effort: 'high' },
    { re: /-thinking-medium$/, effort: 'medium' },
    { re: /-thinking-low$/, effort: 'low' },
    { re: /-xhigh-effort$/, effort: 'xhigh' },
    { re: /-max-effort$/, effort: 'max' },
    { re: /-high-effort$/, effort: 'high' },
    { re: /-medium-effort$/, effort: 'medium' },
    { re: /-low-effort$/, effort: 'low' },
    { re: /-xhigh$/, effort: 'xhigh' },
    { re: /-highthinking$/, effort: 'high' },
    { re: /-thinking-\d+k$/, effort: 'high' },
    { re: /-high-reasoning$/, effort: 'high' },
    { re: /-low-reasoning$/, effort: 'low' },
    { re: /-non-thinking$/, effort: 'none' },
    { re: /-nonthinking$/, effort: 'none' },
    { re: /-nothinking$/, effort: 'none' },
    { re: /-non-reasoning(?:-\d{4})?$/, effort: 'none' },
    { re: /-reasoning(?:-\d{4})?$/, effort: 'high' },
    { re: /-thinking$/, effort: 'high' },
    { re: /-minimal$/, effort: 'low' },
    { re: /-base$/, effort: 'none' },
    { re: /-high$/, effort: 'high' },
    { re: /-medium$/, effort: 'medium' },
    { re: /-low$/, effort: 'low' }
  ]
  for (const p of patterns) {
    if (p.re.test(lower)) {
      const stripped = lower.replace(p.re, '')
      if (stripped.length >= 2 && stripped !== lower) {
        return { cleanedBaseModel: stripped, reasoningEffort: p.effort }
      }
    }
  }
  return { cleanedBaseModel: lower, reasoningEffort: null }
}

export const parseLiveBenchSnapshot = (
  csvText: string,
  categoriesJsonText: string,
  releaseDate: string
): readonly ParsedLiveBenchRow[] => {
  const categories = JSON.parse(categoriesJsonText) as Readonly<Record<string, readonly string[]>>
  const parsed = parseCsvRows(csvText)
  if (parsed.length < 2) return []
  const header = parsed[0] ?? []
  const colIndex = new Map<string, number>()
  for (let i = 0; i < header.length; i++) {
    const col = header[i]?.trim()
    if (col) colIndex.set(col, i)
  }
  const modelCol = colIndex.get('model')
  if (modelCol === undefined) return []

  const results: ParsedLiveBenchRow[] = []
  for (const row of parsed.slice(1)) {
    const rawModel = row[modelCol]?.trim() ?? ''
    if (!rawModel) continue
    const catMeans: number[] = []
    for (const taskCols of Object.values(categories)) {
      const vals: number[] = []
      for (const tc of taskCols) {
        const idx = colIndex.get(tc)
        if (idx === undefined) continue
        const rawCell = row[idx]?.trim() ?? ''
        if (!rawCell) continue
        const num = Number(rawCell)
        if (Number.isFinite(num)) vals.push(num)
      }
      if (vals.length > 0) {
        catMeans.push(vals.reduce((a, b) => a + b, 0) / vals.length)
      }
    }
    if (catMeans.length === 0) continue
    const overall = clampPct(catMeans.reduce((a, b) => a + b, 0) / catMeans.length)
    const { cleanedBaseModel, reasoningEffort } = extractLiveBenchEffort(rawModel)
    results.push({
      rawModel,
      cleanedBaseModel,
      reasoningEffort,
      releaseDate,
      score: overall,
      categoryCount: catMeans.length
    })
  }
  results.sort((a, b) => a.rawModel.localeCompare(b.rawModel))
  return results
}

// ---------------------------------------------------------------------------
// Canonical Model Reconciliation (Strict Match-Only Against Existing Registry)
// ---------------------------------------------------------------------------

const STATIC_FRONTIER_MODEL_MAP: Readonly<Record<string, string>> = {
  // OpenAI
  'gpt-4-turbo-2024-04-09': 'openai/gpt-4-turbo-apr-2024',
  'gpt-4o': 'openai/gpt-4o-2024-05',
  'gpt-4o-2024-05-13': 'openai/gpt-4o-2024-05',
  'gpt-4o-2024-08-06': 'openai/gpt-4o-aug-2024',
  'gpt-4o-2024-11-20': 'openai/gpt-4o-nov-2024',
  'chatgpt-4o-latest-2025-01-29': 'openai/gpt-4o-jan-2025',
  'chatgpt-4o-latest-2025-03-27': 'openai/gpt-4o-mar-2025',
  'gpt-4o-mini': 'openai/gpt-4o-mini',
  'gpt-4o-mini-2024-07-18': 'openai/gpt-4o-mini',
  'gpt-4.1-2025-04-14': 'openai/gpt-4.1',
  'gpt-4.1-mini-2025-04-14': 'openai/gpt-4.1-mini',
  'gpt-4.1-nano-2025-04-14': 'openai/gpt-4.1-nano',
  'gpt-4.5-preview': 'openai/gpt-4.5',
  'gpt-4.5-preview-2025-02-27': 'openai/gpt-4.5',
  'openai o1': 'openai/o1',
  o1: 'openai/o1',
  'o1-2024-12-17': 'openai/o1',
  'o1-preview': 'openai/o1-preview',
  'o1-preview-2024-09-12': 'openai/o1-preview',
  'o1-mini': 'openai/o1-mini',
  'o1-mini-2024-09-12': 'openai/o1-mini',
  o3: 'openai/o3',
  'o3-2025-04-16': 'openai/o3',
  'o3-mini': 'openai/o3-mini',
  'o3-mini-2025-01-31': 'openai/o3-mini',
  'o4-mini': 'openai/o4-mini',
  'o4-mini-2025-04-16': 'openai/o4-mini',
  'gpt-5': 'openai/gpt-5',
  'gpt-5-2025-08-07': 'openai/gpt-5',
  'gpt-5-pro-2025-10-06': 'openai/gpt-5-pro',
  'gpt-5-mini-2025-08-07': 'openai/gpt-5-mini',
  'gpt-5-nano-2025-08-07': 'openai/gpt-5-nano',
  'gpt-5.1-2025-11-13': 'openai/gpt-5.1',
  'gpt-5.2-2025-12-11': 'openai/gpt-5.2',
  'gpt-5.4-2026-03-05': 'openai/gpt-5.4',
  'gpt-6 astra': 'openai/gpt-6-astra',
  'gpt-6.1 sol': 'openai/gpt-6.1-sol',
  'gpt-6.2 sol': 'openai/gpt-6.2-sol',
  'gpt-6.2 astra': 'openai/gpt-6.2-astra',
  // Anthropic
  'claude-3-haiku': 'anthropic/claude-3-haiku',
  'claude-3-haiku-20240307': 'anthropic/claude-3-haiku',
  'claude-3-opus-20240229': 'anthropic/claude-3-opus',
  'claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'claude 3.5 sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'claude-3.5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'claude-3-5-sonnet-20240620': 'anthropic/claude-3.5-sonnet-2024-06',
  'claude-3.5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'claude-3-5-sonnet-20241022': 'anthropic/claude-3.5-sonnet-october-2024',
  'claude-3-5-haiku-20241022': 'anthropic/claude-3.5-haiku',
  'claude-3-7-sonnet': 'anthropic/claude-3.7-sonnet',
  'claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'claude-4-sonnet-20250514': 'anthropic/claude-4-sonnet',
  'claude-sonnet-4-20250514': 'anthropic/claude-4-sonnet',
  'claude-opus-4': 'anthropic/claude-opus-4',
  'claude-4-opus-20250514': 'anthropic/claude-opus-4',
  'claude-opus-4-20250514': 'anthropic/claude-opus-4',
  'claude-opus-4-1-20250805': 'anthropic/claude-opus-4.1',
  'claude-4-1-opus-20250805': 'anthropic/claude-opus-4.1',
  'claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'claude-haiku-4-5-20251001': 'anthropic/claude-haiku-4.5',
  'claude-opus-4-5-20251101': 'anthropic/claude-opus-4.5',
  'claude-opus-4-6': 'anthropic/claude-opus-4.6',
  'claude-opus-4.6': 'anthropic/claude-opus-4.6',
  'claude-sonnet-4-6': 'anthropic/claude-sonnet-4.6',
  'claude-opus-4-7': 'anthropic/claude-opus-4.7',
  'claude-opus-4-8': 'anthropic/claude-opus-4.8',
  'claude fable 5.2': 'anthropic/claude-fable-5.2',
  'claude opus 5.5': 'anthropic/claude-opus-5.5',
  // Google DeepMind
  'gemini-pro-1.5-002': 'google-deepmind/gemini-1.5-pro-sept-2024',
  'gemini-1.5-pro-002': 'google-deepmind/gemini-1.5-pro-sept-2024',
  'gemini-1.5-pro-001': 'google-deepmind/gemini-1.5-pro-may-2024',
  'gemini-1.5-flash-002': 'google-deepmind/gemini-1.5-flash-sep-2024',
  'gemini-2.0-flash': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'gemini-2.0-flash-001': 'google-deepmind/gemini-2.0-flash-feb-2025',
  'gemini-2.0-flash-thinking-exp-01-21': 'google-deepmind/gemini-2.0-flash-thinking-jan-2025',
  'gemini-2.0-pro-exp-02-05': 'google-deepmind/gemini-2.0-pro',
  'gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'gemini-2.5-pro-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'gemini-2.5-pro-preview-06-05': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'gemini-2.5-pro-05-06': 'google-deepmind/gemini-2.5-pro-may-2025',
  'gemini-2.5-pro-preview-05-06': 'google-deepmind/gemini-2.5-pro-may-2025',
  'gemini-2.5-pro-exp-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'gemini-2.5-pro-preview-03-25': 'google-deepmind/gemini-2.5-pro-mar-2025',
  'gemini-2.5-flash-04-17': 'google-deepmind/gemini-2.5-flash-apr-2025',
  'gemini-2.5-flash-preview-04-17': 'google-deepmind/gemini-2.5-flash-apr-2025',
  'gemini-2.5-flash-05-20': 'google-deepmind/gemini-2.5-flash-may-2025',
  'gemini-2.5-flash-preview-05-20': 'google-deepmind/gemini-2.5-flash-may-2025',
  'gemini-2.5-flash-06-05': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'gemini-2.5-flash-preview-09-2025': 'google-deepmind/gemini-2.5-flash-sep-2025',
  'gemini-2.5-flash-lite': 'google-deepmind/gemini-2.5-flash-lite-jun-2025',
  'gemini-2.5-flash-lite-preview-09-2025': 'google-deepmind/gemini-2.5-flash-lite-jun-2025',
  'gemini-3-pro-preview': 'google-deepmind/gemini-3-pro',
  'gemini-3-pro-preview-11-2025': 'google-deepmind/gemini-3-pro',
  'gemini-3-pro': 'google-deepmind/gemini-3-pro',
  'gemini-3-flash-preview': 'google-deepmind/gemini-3-flash',
  'gemini 4 neon': 'google-deepmind/gemini-4-neon',
  'gemini 4 carbon': 'google-deepmind/gemini-4-carbon',
  'gemini 4 argon': 'google-deepmind/gemini-4-argon',
  // DeepSeek, Meta, Qwen, xAI, Zhipu, Moonshot, MiniMax, Baidu, Thinking Machines
  'deepseek v3': 'deepseek/deepseek-v3',
  'deepseek-v3': 'deepseek/deepseek-v3',
  'deepseek-v3-0324': 'deepseek/deepseek-v3-mar-2025',
  'deepseek r1': 'deepseek/deepseek-r1',
  'deepseek-r1': 'deepseek/deepseek-r1',
  'deepseek-r1-0528': 'deepseek/deepseek-r1-may-2025',
  'deepseek-r1-distill-llama-70b': 'deepseek/deepseek-r1-distill-llama-70b',
  'deepseek-r1-distill-qwen-32b': 'deepseek/deepseek-r1-distill-qwen-32b',
  'deepseek v4.1 flash': 'deepseek/deepseek-v4.1-flash',
  'llama 3.1-70b inst.': 'meta-ai/llama-3.1-70b',
  'llama 3.1-405b inst.': 'meta-ai/llama-3.1-405b',
  'llama-3.1-405b-instruct': 'meta-ai/llama-3.1-405b',
  'meta-llama-3.1-405b-instruct-turbo': 'meta-ai/llama-3.1-405b',
  'llama-3.1-70b-instruct': 'meta-ai/llama-3.1-70b',
  'meta-llama-3.1-70b-instruct-turbo': 'meta-ai/llama-3.1-70b',
  'llama-3.1-8b-instruct': 'meta-ai/llama-3.1-8b',
  'meta-llama-3.1-8b-instruct-turbo': 'meta-ai/llama-3.1-8b',
  'llama-3.3-70b-instruct': 'meta-ai/llama-3.3-70b',
  'llama-3.3-70b-instruct-turbo': 'meta-ai/llama-3.3-70b',
  'muse wonder 1.0': 'meta-ai/muse-wonder',
  'qwen2.5-72b-instruct': 'alibaba-qwen/qwen-2.5-72b',
  'qwen2.5-72b-instruct-turbo': 'alibaba-qwen/qwen-2.5-72b',
  'qwen2.5-7b-instruct-turbo': 'alibaba-qwen/qwen2.5-7b',
  'qwen2.5-coder-32b-instruct': 'alibaba-qwen/qwen2.5-coder-32b-instruct',
  'qwq-32b': 'alibaba-qwen/qwq-32b',
  'qwen3-235b-a22b': 'alibaba-qwen/qwen3-235b-a22b',
  'qwen3-next-80b-a3b': 'alibaba-qwen/qwen3-next-80b-a3b-instruct',
  'qwen3-max-2025-09-23': 'alibaba-qwen/qwen3-max',
  'grok-2-1212': 'xai/grok-2-dec-2024',
  'grok-3-mini': 'xai/grok-3-mini',
  'grok-3-mini-beta': 'xai/grok-3-mini',
  'grok-4-0709': 'xai/grok-4',
  'grok-4-fast': 'xai/grok-4-fast',
  'grok-4-1-fast': 'xai/grok-4.1-fast',
  'grok 4.7': 'xai/grok-4.7',
  'kimi-k2-instruct': 'moonshot-ai/kimi-k2',
  'kimi k3.1 pro': 'moonshot-ai/kimi-k3.1-pro',
  'inkling 2 small': 'thinking-machines/inkling-2-small',
  'minimax m4': 'minimax/minimax-m4',
  'glm 5.3': 'zhipu-ai/glm-5.3',
  'glm 5.4': 'zhipu-ai/glm-5.4',
  'ernie 5.5 flash preview': 'baidu/ernie-5.5-flash-preview',
  'amazon.nova-pro-v1:0': 'amazon/amazon-nova-pro',
  'amazon.nova-lite-v1:0': 'amazon/nova-lite-v1',
  'amazon.nova-micro-v1:0': 'amazon/nova-micro-v1',
  'hunyuan-turbos-20250313': 'tencent/hunyuan-turbos',
  'mistral-medium-2505': 'mistral-ai/mistral-medium-3',
  'mistral-small-2501': 'mistral-ai/mistral-small-3',
  'llama-3-1-nemotron-ultra-253b-v1': 'nvidia/llama-nemotron-ultra-253b',
  'llama-3_1-nemotron-ultra-253b-v1': 'nvidia/llama-nemotron-ultra-253b'
}

interface ModelIndex {
  readonly canonicalModels: ReadonlySet<string>
  readonly bySlug: ReadonlyMap<string, string>
  readonly releaseDateByModel: ReadonlyMap<string, string>
}

const buildModelIndex = (rootDir: string): ModelIndex => {
  const canonicalModels = new Set<string>()
  const bySlug = new Map<string, string>()
  const ambiguous = new Set<string>()
  const releaseDateByModel = new Map<string, string>()

  for (const table of ['models', 'models_tier2'] as const) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      const id = row.id
      if (typeof id !== 'string') continue
      canonicalModels.add(id)
      if (typeof row.release_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.release_date)) {
        releaseDateByModel.set(id, row.release_date)
      }
      const slash = id.indexOf('/')
      const suffix = slash > 0 ? id.slice(slash + 1) : id
      const normKey = sanitizeModelSlug(suffix)
      if (bySlug.has(normKey) && bySlug.get(normKey) !== id) {
        ambiguous.add(normKey)
      } else {
        bySlug.set(normKey, id)
      }
      if (typeof row.name === 'string') {
        const nameKey = sanitizeModelSlug(row.name)
        if (!bySlug.has(nameKey)) bySlug.set(nameKey, id)
      }
    }
  }
  for (const k of ambiguous) bySlug.delete(k)
  return { canonicalModels, bySlug, releaseDateByModel }
}

const reconcileFrontierModel = (
  rawCandidates: readonly string[],
  ctx: SyncContext,
  index: ModelIndex
): string | null => {
  for (const raw of rawCandidates) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    if (index.canonicalModels.has(trimmed)) return trimmed

    const lower = trimmed.toLowerCase()
    const staticHit = STATIC_FRONTIER_MODEL_MAP[lower]
    if (staticHit && index.canonicalModels.has(staticHit)) return staticHit

    const slug = sanitizeModelSlug(trimmed)
    const staticSlugHit = STATIC_FRONTIER_MODEL_MAP[slug]
    if (staticSlugHit && index.canonicalModels.has(staticSlugHit)) return staticSlugHit

    for (const provider of ['frontier-suites', 'evaleval-eee', 'lmarena', 'epoch-models', 'openrouter', 'models-dev']) {
      const hit = ctx.aliases.lookup('model', provider, trimmed)
      if (hit.resolved && hit.canonicalId && index.canonicalModels.has(hit.canonicalId)) {
        return hit.canonicalId
      }
    }

    const directSlug = index.bySlug.get(slug)
    if (directSlug && index.canonicalModels.has(directSlug)) return directSlug

    for (const v of expandDateVariants(slug)) {
      const hit = index.bySlug.get(v)
      if (hit && index.canonicalModels.has(hit)) return hit
    }
  }
  return null
}

// ---------------------------------------------------------------------------
// Adapter Entrypoint
// ---------------------------------------------------------------------------

export interface FrontierSuitesAdapterOptions {
  readonly lcbV5Url?: string
  readonly lcbV6Url?: string
  readonly paperBenchUrl?: string
  readonly mleBenchUrl?: string
  readonly kernelBenchUrl?: string
  readonly frontierRsiUrl?: string
  readonly liveBenchBaseUrl?: string
  readonly liveBenchDates?: readonly string[]
  readonly minLcbPostCutoffProblems?: number
  /** Optional prefix used in unit test fixtures to isolate synthetic IDs from merged canonical rows. */
  readonly idPrefix?: string
}

export const createFrontierSuitesAdapter = (options: FrontierSuitesAdapterOptions = {}): SyncAdapter => {
  const lcbV5Url = options.lcbV5Url ?? LCB_V5_URL
  const lcbV6Url = options.lcbV6Url ?? LCB_V6_URL
  const paperBenchUrl = options.paperBenchUrl ?? PAPERBENCH_README_URL
  const mleBenchUrl = options.mleBenchUrl ?? MLEBENCH_README_URL
  const kernelBenchUrl = options.kernelBenchUrl ?? KERNELBENCH_ARXIV_URL
  const frontierRsiUrl = options.frontierRsiUrl ?? FRONTIERRSI_DATA_URL
  const liveBenchBaseUrl = options.liveBenchBaseUrl ?? LIVEBENCH_RAW_BASE
  const liveBenchDates = options.liveBenchDates ?? LIVEBENCH_SNAPSHOT_DATES
  const minPostCutoff = options.minLcbPostCutoffProblems ?? 30
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'frontier-suites',
    providerId: 'frontier-suites',
    description:
      'Frontier Holdouts & AI R&D / RSI Suites: LiveCodeBench (v5/v6 + post-cutoff contamination split), OpenAI PaperBench, OpenAI MLE-bench (main table), Stanford KernelBench (arXiv:2502.10517), Abundant AI FrontierRSI (avg@4 + suite USD costs), and dated LiveBench CSV snapshots',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const index = buildModelIndex(ctx.rootDir)
      const sources: PrimarySource[] = []
      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliases = new Set<string>()

      const recordAlias = (canonicalId: string, extId: string, hasEffort: boolean): void => {
        if (hasEffort || !extId.trim()) return
        const key = `model::frontier-suites::${extId}`
        if (seenAliases.has(key)) return
        seenAliases.add(key)
        newAliases.push({
          canonical_id: canonicalId,
          entity_type: 'model',
          provider_id: 'frontier-suites',
          external_id: extId
        })
      }

      const emitEval = (obs: EvalObservation): void => {
        if (seenObsIds.has(obs.obs_id)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          return
        }
        seenObsIds.add(obs.obs_id)
        evals.push(obs)
        ctx.prisma.recordIncluded(1)
      }

      const fetchDoc = async (url: string, slug: string, extension: string) =>
        ctx.http.fetch({ providerId: 'frontier-suites', url, slug, extension, signal: ctx.signal })

      // 1. LiveCodeBench (v5 + v6 + v6-post-cutoff)
      const [lcbV5Res, lcbV6Res] = await Promise.all([
        fetchDoc(lcbV5Url, 'lcb-v5-json', 'json'),
        fetchDoc(lcbV6Url, 'lcb-v6-perf-gen', 'json')
      ])
      const lcbV5Date = lcbV5Res.fetchedAt.slice(0, 10)
      const lcbV6Date = lcbV6Res.fetchedAt.slice(0, 10)
      const lcbV5SourceId = `${idPrefix}src-livecodebench-v5-${lcbV5Date}`
      const lcbV6SourceId = `${idPrefix}src-livecodebench-v6-${lcbV6Date}`
      sources.push(
        {
          source_id: lcbV5SourceId,
          source_kind: 'dataset',
          title: `LiveCodeBench v5 Generation Leaderboard (${lcbV5Date})`,
          authors_or_org: 'LiveCodeBench Team (UC Berkeley, MIT, Cornell)',
          published_at: '2025-01-05',
          captured_at: lcbV5Res.fetchedAt,
          canonical_url: lcbV5Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: lcbV5Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: lcbV6SourceId,
          source_kind: 'dataset',
          title: `LiveCodeBench v6 Generation Leaderboard (${lcbV6Date})`,
          authors_or_org: 'LiveCodeBench Team (UC Berkeley, MIT, Cornell)',
          published_at: '2025-04-07',
          captured_at: lcbV6Res.fetchedAt,
          canonical_url: lcbV6Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: lcbV6Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      )

      for (const [entries, sourceId] of [
        [parseLiveCodeBenchJson(lcbV5Res.text(), 'v5'), lcbV5SourceId],
        [parseLiveCodeBenchJson(lcbV6Res.text(), 'v6'), lcbV6SourceId]
      ] as const) {
        for (const e of entries) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          const canonicalId = reconcileFrontierModel([e.cleanedBaseModel, e.rawModelName], ctx, index)
          if (!canonicalId) {
            ctx.aliases.resolve('model', 'frontier-suites', e.cleanedBaseModel)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }
          const effortSuffix = e.reasoningEffort ? `-${e.reasoningEffort}` : ''
          const modelRelease = index.releaseDateByModel.get(canonicalId)
          const lcbCapture = e.version === 'v5' ? lcbV5Date : lcbV6Date
          const observedAtLcb =
            modelRelease && modelRelease.localeCompare(e.maxProblemDate) > 0
              ? modelRelease.localeCompare(lcbCapture) <= 0
                ? modelRelease
                : lcbCapture
              : e.maxProblemDate
          emitEval({
            obs_id: buildDeterministicObsId(`${idPrefix}obs-fs-lcb-${e.version}`, `${canonicalId}${effortSuffix}`),
            model_id: canonicalId,
            benchmark_id: 'bench/livecodebench',
            benchmark_version: e.version,
            score: e.scoreAll,
            ci_low: null,
            ci_high: null,
            harness_name: 'livecodebench-official',
            harness_version: `${e.version}|n=${e.problemCountAll}`,
            elicitation_mode: mapEffortToElicitation(e.reasoningEffort, 'zero_shot'),
            reasoning_effort: e.reasoningEffort,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: 'independent',
            observed_at: observedAtLcb,
            source_id: sourceId
          })
          recordAlias(canonicalId, e.cleanedBaseModel, e.reasoningEffort !== null)

          if (e.version === 'v6') {
            const releaseDate = index.releaseDateByModel.get(canonicalId)
            if (releaseDate) {
              const post = computePostCutoffScore(e.problemScoresByDate, releaseDate, minPostCutoff)
              if (post) {
                ctx.prisma.recordIdentified(1)
                ctx.prisma.recordScreened(1)
                emitEval({
                  obs_id: buildDeterministicObsId(
                    `${idPrefix}obs-fs-lcb-v6-post-cutoff`,
                    `${canonicalId}${effortSuffix}`
                  ),
                  model_id: canonicalId,
                  benchmark_id: 'bench/livecodebench',
                  benchmark_version: 'v6-post-cutoff',
                  score: post.score,
                  ci_low: null,
                  ci_high: null,
                  harness_name: 'livecodebench-official',
                  harness_version: `v6-post-cutoff|after-${releaseDate}|n=${post.count}`,
                  elicitation_mode: mapEffortToElicitation(e.reasoningEffort, 'zero_shot'),
                  reasoning_effort: e.reasoningEffort,
                  inference_cost_usd_per_task: null,
                  inference_cost_usd_total: null,
                  inference_tokens_per_task: null,
                  source_type: 'independent',
                  observed_at: observedAtLcb,
                  source_id: sourceId
                })
              }
            }
          }
        }
      }

      // 2. OpenAI PaperBench
      const pbRes = await fetchDoc(paperBenchUrl, 'paperbench-readme', 'md')
      const pbDate = pbRes.fetchedAt.slice(0, 10)
      const pbSourceId = `${idPrefix}src-paperbench-leaderboard-${pbDate}`
      sources.push({
        source_id: pbSourceId,
        source_kind: 'dataset',
        title: `OpenAI PaperBench Official Leaderboard (${pbDate}, arXiv:2504.01848)`,
        authors_or_org: 'OpenAI Preparedness (Starace et al.)',
        published_at: '2025-04-02',
        captured_at: pbRes.fetchedAt,
        canonical_url: paperBenchUrl,
        wayback_url: null,
        license_spdx: 'MIT',
        storage_mode: 'structured_digest_only',
        content_sha256: pbRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      for (const row of parsePaperBenchReadme(pbRes.text())) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const canonicalId = reconcileFrontierModel([row.cleanedBaseModel], ctx, index)
        if (!canonicalId) {
          ctx.aliases.resolve('model', 'frontier-suites', row.cleanedBaseModel)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }
        const ci = computeCiFromSe(row.score, row.se)
        const effortSuffix = row.reasoningEffort ? `-${row.reasoningEffort}` : ''
        emitEval({
          obs_id: buildDeterministicObsId(
            `${idPrefix}obs-fs-paperbench-${row.benchmarkVersion}`,
            `${row.harnessName}-${row.harnessVersion}-${canonicalId}${effortSuffix}`
          ),
          model_id: canonicalId,
          benchmark_id: 'bench/paperbench',
          benchmark_version: row.benchmarkVersion,
          score: row.score,
          ci_low: ci.ciLow,
          ci_high: ci.ciHigh,
          harness_name: row.harnessName,
          harness_version: row.harnessVersion,
          elicitation_mode: 'agent_scaffold',
          reasoning_effort: row.reasoningEffort,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: row.observedAt,
          source_id: pbSourceId
        })
        recordAlias(canonicalId, row.cleanedBaseModel, row.reasoningEffort !== null)
      }

      // 3. OpenAI MLE-bench (main table only — mechanically excludes Test-set feedback)
      const mleRes = await fetchDoc(mleBenchUrl, 'mle-bench-readme', 'md')
      const mleDate = mleRes.fetchedAt.slice(0, 10)
      const mleSourceId = `${idPrefix}src-mle-bench-leaderboard-${mleDate}`
      sources.push({
        source_id: mleSourceId,
        source_kind: 'dataset',
        title: `OpenAI MLE-bench Official Main Leaderboard (${mleDate}, arXiv:2410.07095)`,
        authors_or_org: 'OpenAI (Chan et al.) & Verified Community Submissions',
        published_at: '2026-03-06',
        captured_at: mleRes.fetchedAt,
        canonical_url: mleBenchUrl,
        wayback_url: null,
        license_spdx: 'MIT',
        storage_mode: 'structured_digest_only',
        content_sha256: mleRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      for (const row of parseMleBenchReadme(mleRes.text())) {
        if (row.excludedReason) {
          ctx.prisma.recordIdentified(row.splits.length)
          ctx.prisma.recordScreened(row.splits.length)
          ctx.prisma.recordExcluded(row.excludedReason, row.splits.length)
          continue
        }
        const canonicalId = reconcileFrontierModel([row.cleanedBaseModel], ctx, index)
        if (!canonicalId) {
          ctx.aliases.resolve('model', 'frontier-suites', row.cleanedBaseModel)
          ctx.prisma.recordIdentified(row.splits.length)
          ctx.prisma.recordScreened(row.splits.length)
          ctx.prisma.recordExcluded('unmapped_provider_sku', row.splits.length)
          continue
        }
        const hoursTag = row.hours !== null ? `${row.hours}h` : 'unspecified-h'
        const codeTag = row.openSourceCode ? 'open-code' : 'closed-code'
        const harnessVersion = `${hoursTag}|${codeTag}|graded`
        const effortSuffix = row.reasoningEffort ? `-${row.reasoningEffort}` : ''

        for (const sp of row.splits) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          const ci = computeCiFromSe(sp.score, sp.se)
          emitEval({
            obs_id: buildDeterministicObsId(
              `${idPrefix}obs-fs-mlebench-${sp.benchmarkVersion}`,
              `${row.agentName}-${hoursTag}-${row.observedAt}-${canonicalId}${effortSuffix}`
            ),
            model_id: canonicalId,
            benchmark_id: 'bench/mle-bench',
            benchmark_version: sp.benchmarkVersion,
            score: sp.score,
            ci_low: ci.ciLow,
            ci_high: ci.ciHigh,
            harness_name: row.agentName,
            harness_version: harnessVersion,
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: row.reasoningEffort,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: row.sourceType,
            observed_at: row.observedAt,
            source_id: mleSourceId
          })
        }
        recordAlias(canonicalId, row.cleanedBaseModel, row.reasoningEffort !== null)
      }

      // 4. Stanford KernelBench (arXiv:2502.10517v1 HTML Tables #1 & #2)
      const kbRes = await fetchDoc(kernelBenchUrl, 'kernelbench-arxiv-2502-10517v1', 'html')
      const kbSourceId = `${idPrefix}src-kernelbench-arxiv-2502-10517v1`
      sources.push({
        source_id: kbSourceId,
        source_kind: 'paper',
        title: 'KernelBench: Can LLMs Write Efficient GPU Kernels? (arXiv:2502.10517v1, Tables 1 & 2)',
        authors_or_org: 'Ouyang et al. / Stanford Scaling Intelligence Lab',
        published_at: '2025-02-14',
        captured_at: kbRes.fetchedAt,
        canonical_url: kernelBenchUrl,
        wayback_url: null,
        license_spdx: 'arXiv-Attribution',
        storage_mode: 'structured_digest_only',
        content_sha256: kbRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      for (const entry of parseKernelBenchArxivHtml(kbRes.text())) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const canonicalId = reconcileFrontierModel([entry.rawModel], ctx, index)
        if (!canonicalId) {
          ctx.aliases.resolve('model', 'frontier-suites', entry.rawModel)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }
        emitEval({
          obs_id: buildDeterministicObsId(`${idPrefix}obs-fs-kernelbench-${entry.benchmarkVersion}`, canonicalId),
          model_id: canonicalId,
          benchmark_id: 'bench/kernelbench',
          benchmark_version: entry.benchmarkVersion,
          score: entry.score,
          ci_low: null,
          ci_high: null,
          harness_name: entry.harnessName,
          harness_version: entry.harnessVersion,
          elicitation_mode: entry.elicitationMode,
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2025-02-14',
          source_id: kbSourceId
        })
        recordAlias(canonicalId, entry.rawModel, false)
      }

      // 5. Abundant AI FrontierRSI (bench/rsi-bench)
      const rsiRes = await fetchDoc(frontierRsiUrl, 'frontier-rsi-data-js', 'js')
      const rsiDate = rsiRes.fetchedAt.slice(0, 10)
      const rsiSourceId = `${idPrefix}src-frontier-rsi-${rsiDate}`
      sources.push({
        source_id: rsiSourceId,
        source_kind: 'dataset',
        title: `FrontierRSI Official Leaderboard (${rsiDate}, 27 Open-Ended RSI Tasks)`,
        authors_or_org: 'Abundant AI (FrontierRSI)',
        published_at: rsiDate,
        captured_at: rsiRes.fetchedAt,
        canonical_url: frontierRsiUrl,
        wayback_url: null,
        license_spdx: 'Public-Leaderboard-Attribution',
        storage_mode: 'structured_digest_only',
        content_sha256: rsiRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      for (const entry of parseFrontierRsiDataJs(rsiRes.text())) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const canonicalId = reconcileFrontierModel([entry.rawModel], ctx, index)
        if (!canonicalId) {
          ctx.aliases.resolve('model', 'frontier-suites', entry.rawModel)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }
        const effortSuffix = entry.reasoningEffort ? `-${entry.reasoningEffort}` : ''
        emitEval({
          obs_id: buildDeterministicObsId(
            `${idPrefix}obs-fs-frsi-${entry.benchmarkVersion}`,
            `${canonicalId}${effortSuffix}`
          ),
          model_id: canonicalId,
          benchmark_id: 'bench/rsi-bench',
          benchmark_version: entry.benchmarkVersion,
          score: entry.score,
          ci_low: entry.ciLow,
          ci_high: entry.ciHigh,
          harness_name: entry.harnessName,
          harness_version: `avg@4|${entry.taskCount}tasks`,
          elicitation_mode: 'agent_scaffold',
          reasoning_effort: entry.reasoningEffort,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: entry.totalCostUsd,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: rsiDate,
          source_id: rsiSourceId
        })
        recordAlias(canonicalId, entry.rawModel, false)
      }

      // 6. LiveBench Official Dated CSV Snapshots
      for (const dateStr of liveBenchDates) {
        const fileTag = dateStr.replace(/-/g, '_')
        const csvUrl = `${liveBenchBaseUrl}/table_${fileTag}.csv`
        const catUrl = `${liveBenchBaseUrl}/categories_${fileTag}.json`
        const [csvRes, catRes] = await Promise.all([
          fetchDoc(csvUrl, `livebench-table-${fileTag}`, 'csv'),
          fetchDoc(catUrl, `livebench-categories-${fileTag}`, 'json')
        ])
        const lbSourceId = `${idPrefix}src-livebench-official-${dateStr}`
        sources.push({
          source_id: lbSourceId,
          source_kind: 'dataset',
          title: `LiveBench Official Contamination-Free Snapshot (${dateStr})`,
          authors_or_org: 'LiveBench Team (White et al., Abacus.AI / NYU / UMD / USC)',
          published_at: dateStr,
          captured_at: csvRes.fetchedAt,
          canonical_url: csvUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: csvRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })

        for (const row of parseLiveBenchSnapshot(csvRes.text(), catRes.text(), dateStr)) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          const canonicalId = reconcileFrontierModel([row.rawModel, row.cleanedBaseModel], ctx, index)
          if (!canonicalId) {
            ctx.aliases.resolve('model', 'frontier-suites', row.cleanedBaseModel)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }
          const effortSuffix = row.reasoningEffort ? `-${row.reasoningEffort}` : ''
          // LiveBench appends newer models into older question-set CSVs; observed_at >= model release date
          const modelRelease = index.releaseDateByModel.get(canonicalId)
          const lbCapture = csvRes.fetchedAt.slice(0, 10)
          const observedAtLb =
            modelRelease && modelRelease.localeCompare(dateStr) > 0
              ? modelRelease.localeCompare(lbCapture) <= 0
                ? modelRelease
                : lbCapture
              : dateStr
          emitEval({
            obs_id: buildDeterministicObsId(`${idPrefix}obs-fs-livebench-${dateStr}`, `${canonicalId}${effortSuffix}`),
            model_id: canonicalId,
            benchmark_id: 'bench/livebench',
            benchmark_version: dateStr,
            score: row.score,
            ci_low: null,
            ci_high: null,
            harness_name: 'livebench-official',
            harness_version: `release-${dateStr}|${row.categoryCount}cats`,
            elicitation_mode: mapEffortToElicitation(row.reasoningEffort, 'zero_shot'),
            reasoning_effort: row.reasoningEffort,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: 'independent',
            observed_at: observedAtLb,
            source_id: lbSourceId
          })
          recordAlias(canonicalId, row.cleanedBaseModel, row.reasoningEffort !== null)
        }
      }

      return {
        databasesQueried: ['livecodebench', 'paperbench', 'mle-bench', 'kernelbench', 'frontier-rsi', 'livebench'],
        searchQueryExact:
          'P2.13 Frontier Holdouts & AI R&D / RSI Suites: LiveCodeBench v5/v6+post-cutoff, PaperBench, MLE-bench main, KernelBench arXiv:2502.10517v1 Tables 1-2, FrontierRSI data.js, LiveBench dated CSVs (aggregate scores only)',
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const frontierSuitesAdapter: SyncAdapter = createFrontierSuitesAdapter()
