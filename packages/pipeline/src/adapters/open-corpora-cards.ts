import type { OpenCorpusMix, PrimarySource } from '@ai-research/schema'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { ingestExpandedOpenCorpora } from './open-corpora-expansion.ts'

export const THE_PILE_ARXIV_HTML_URL = 'https://arxiv.org/html/2101.00027'
export const REDPAJAMA_ARXIV_HTML_URL = 'https://arxiv.org/html/2411.12372'
export const REDPAJAMA_V1_HF_README_URL =
  'https://huggingface.co/datasets/togethercomputer/RedPajama-Data-1T/raw/main/README.md'
export const PES2O_HF_README_URL = 'https://huggingface.co/datasets/allenai/peS2o/raw/main/README.md'
export const DOLMA_ARXIV_HTML_URL = 'https://arxiv.org/html/2402.00159'
export const DOLMA_HF_README_URL = 'https://huggingface.co/datasets/allenai/dolma/raw/main/README.md'
export const STACK_V2_ARXIV_HTML_URL = 'https://arxiv.org/html/2402.19173'
export const FINEWEB_ARXIV_HTML_URL = 'https://arxiv.org/html/2406.17557'
export const DCLM_ARXIV_HTML_URL = 'https://arxiv.org/html/2406.11794'
export const COMMON_PILE_ARXIV_HTML_URL = 'https://arxiv.org/html/2506.05209'
export const COMMA_HF_README_URL =
  'https://huggingface.co/datasets/common-pile/comma_v0.1_training_dataset/raw/main/README.md'
export const NEMOTRON_CC_ARXIV_HTML_URL = 'https://arxiv.org/html/2412.02595'
export const OLMO2_ARXIV_HTML_URL = 'https://arxiv.org/html/2501.00656'

export const OPEN_CORPORA_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const GIB_TO_GB = 1.073741824

const round2 = (n: number): number => Math.round(n * 100) / 100
const round3 = (n: number): number => Math.round(n * 1000) / 1000

const slugify = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const normalizeKey = (raw: string): string =>
  raw
    .replace(/†/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')

export const stripHtml = (s: string): string =>
  s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Extracts all balanced top-level `<tagName>...</tagName>` blocks from HTML without truncating on nested tags
 * (essential for LaTeXML tables containing nested `<table>` wrappers inside multi-line cells).
 */
export const extractBalancedTags = (html: string, tagName: string): string[] => {
  const openRe = new RegExp(`<${tagName}\\b[^>]*>`, 'gi')
  const tagRe = new RegExp(`<(\\/?)${tagName}\\b[^>]*>`, 'gi')
  const results: string[] = []
  let idx = 0

  while (idx < html.length) {
    openRe.lastIndex = idx
    const openMatch = openRe.exec(html)
    if (!openMatch) break
    let depth = 1
    tagRe.lastIndex = openRe.lastIndex
    let endPos = -1
    while (depth > 0) {
      const tm = tagRe.exec(html)
      if (!tm) break
      depth += tm[1] === '/' ? -1 : 1
      if (depth === 0) endPos = tagRe.lastIndex
    }
    if (endPos === -1) break
    results.push(html.slice(openMatch.index, endPos))
    idx = endPos
  }
  return results
}

/**
 * Parses top-level `<tr>` / `<td>|<th>` cells of an HTML `<table>`, flattening any nested inner `<table>` markup
 * into the parent cell text instead of splitting the parent row.
 */
export const parseHtmlTableRows = (tableHtml: string): string[][] => {
  const inner = tableHtml.replace(/^<table\b[^>]*>/i, '').replace(/<\/table>$/i, '')
  const rows: string[][] = []
  const tokenRe = /<(\/?)(table|tr|td|th)\b[^>]*>/gi
  let nestedTableDepth = 0
  let inTr = false
  let cellStart = -1
  let cellTag = ''
  let currentRow: string[] = []

  for (let m = tokenRe.exec(inner); m !== null; m = tokenRe.exec(inner)) {
    const closing = m[1] === '/'
    const tag = (m[2] ?? '').toLowerCase()
    if (tag === 'table') {
      nestedTableDepth += closing ? -1 : 1
      continue
    }
    if (nestedTableDepth > 0) continue
    if (tag === 'tr') {
      if (!closing) {
        inTr = true
        currentRow = []
      } else if (inTr) {
        rows.push(currentRow)
        inTr = false
      }
    } else if ((tag === 'td' || tag === 'th') && inTr) {
      if (!closing) {
        cellStart = tokenRe.lastIndex
        cellTag = tag
      } else if (cellStart >= 0 && tag === cellTag) {
        currentRow.push(stripHtml(inner.slice(cellStart, m.index)))
        cellStart = -1
      }
    }
  }
  return rows
}

/**
 * Parses LaTeXML CSS-colored span tables (`<span class="ltx_tr">` / `<span class="ltx_td">`),
 * used by arXiv LaTeXML when cells carry custom background shading (e.g., OLMo 2 Table 13).
 */
export const parseLtxSpanTableRows = (htmlSlice: string): string[][] => {
  const rows: string[][] = []
  const trOpenRe = /<span\b[^>]*class="[^"]*\bltx_tr\b[^"]*"[^>]*>/gi
  const spanRe = /<(\/?)span\b[^>]*>/gi
  let cursor = 0

  while (cursor < htmlSlice.length) {
    trOpenRe.lastIndex = cursor
    const trOpen = trOpenRe.exec(htmlSlice)
    if (!trOpen) break
    let depth = 1
    spanRe.lastIndex = trOpenRe.lastIndex
    let trEnd = -1
    while (depth > 0) {
      const sm = spanRe.exec(htmlSlice)
      if (!sm) break
      depth += sm[1] === '/' ? -1 : 1
      if (depth === 0) trEnd = sm.index
    }
    if (trEnd === -1) break
    const trBody = htmlSlice.slice(trOpenRe.lastIndex, trEnd)
    const cells: string[] = []
    const tdOpenRe = /<span\b[^>]*class="[^"]*\bltx_td\b[^"]*"[^>]*>/gi
    let tdCursor = 0
    while (tdCursor < trBody.length) {
      tdOpenRe.lastIndex = tdCursor
      const tdOpen = tdOpenRe.exec(trBody)
      if (!tdOpen) break
      let tdDepth = 1
      spanRe.lastIndex = tdOpenRe.lastIndex
      let tdEnd = -1
      while (tdDepth > 0) {
        const sm = spanRe.exec(trBody)
        if (!sm) break
        tdDepth += sm[1] === '/' ? -1 : 1
        if (tdDepth === 0) tdEnd = sm.index
      }
      if (tdEnd === -1) break
      cells.push(stripHtml(trBody.slice(tdOpenRe.lastIndex, tdEnd)))
      tdCursor = tdEnd + 7
    }
    if (cells.length > 0) rows.push(cells)
    cursor = trEnd + 7
  }
  return rows
}

/**
 * Extracts pipe-delimited Markdown tables from HF dataset card READMEs.
 */
export const parseMarkdownTables = (md: string): string[][][] => {
  const lines = md.split(/\r?\n/)
  const tables: string[][][] = []
  let current: string[][] = []

  const flush = (): void => {
    if (current.length >= 2) tables.push(current)
    current = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('|') && line.includes('|', 1)) {
      const parts = line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim())
      const isSeparator = parts.every((c) => /^:?-{2,}:?$/.test(c) || c === '')
      if (!isSeparator) current.push(parts)
    } else {
      flush()
    }
  }
  flush()
  return tables
}

const parseNum = (raw: string): number => {
  const cleaned = raw.replace(/,/g, '').replace(/%/g, '').replace(/\*\*/g, '').trim()
  const m = cleaned.match(/-?\d+(?:\.\d+)?/)
  if (!m?.[0]) return Number.NaN
  return Number(m[0])
}

/**
 * Parses suffixed counts like `3.71T`, `83.0B`, `230M`, `220K` into billions (or millions when `target = 'M'`).
 */
export const parseUnitNumber = (raw: string, target: 'B' | 'M' | 'GB'): number => {
  const cleaned = raw.replace(/,/g, '').replace(/\*\*/g, '').trim()
  const m = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*(T|TB|B|GB|GiB|M|K|Billion|Trillion)?$/i)
  if (!m?.[1]) return Number.NaN
  const val = Number(m[1])
  const unit = (m[2] ?? '').toUpperCase()
  if (target === 'B') {
    if (unit === 'T' || unit === 'TRILLION') return val * 1000
    if (unit === 'B' || unit === 'BILLION' || unit === '') return val
    if (unit === 'M') return val / 1000
    if (unit === 'K') return val / 1_000_000
  } else if (target === 'M') {
    if (unit === 'B' || unit === 'BILLION') return val * 1000
    if (unit === 'M' || unit === '') return val
    if (unit === 'K') return val / 1000
  } else if (target === 'GB') {
    if (unit === 'T' || unit === 'TB') return val * 1000
    if (unit === 'GIB') return val * GIB_TO_GB
    if (unit === 'B' || unit === 'GB' || unit === '') return val
    if (unit === 'M') return val / 1000
  }
  return Number.NaN
}

const requireTable = (html: string, predicate: (t: string) => boolean, label: string): string[][] => {
  const tables = extractBalancedTags(html, 'table')
  const match = tables.find(predicate)
  if (!match) {
    throw new Error(`Could not locate table "${label}" in fetched HTML`)
  }
  return parseHtmlTableRows(match)
}

interface SourceFieldMapping {
  readonly componentSourceId: string
  readonly fieldId: string
  readonly licenseSpdx?: string
}

const PILE_SOURCE_MAP: Readonly<Record<string, SourceFieldMapping>> = {
  pilecc: { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' },
  pubmedcentral: { componentSourceId: 'src/pubmed-pmc', fieldId: 'field/medicine' },
  books3: { componentSourceId: 'src/books3-historical', fieldId: 'field/arts-humanities' },
  openwebtext2: { componentSourceId: 'src/reddit-forums', fieldId: 'field/general-multidisciplinary' },
  arxiv: { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy' },
  github: { componentSourceId: 'src/github', fieldId: 'field/software-engineering' },
  freelaw: { componentSourceId: 'src/courtlistener-eurlex', fieldId: 'field/law-governance' },
  stackexchange: { componentSourceId: 'src/stack-exchange', fieldId: 'field/software-engineering' },
  usptobackgrounds: { componentSourceId: 'src/uspto-epo-patents', fieldId: 'field/engineering' },
  pubmedabstracts: { componentSourceId: 'src/pubmed-pmc', fieldId: 'field/medicine' },
  gutenbergpg19: { componentSourceId: 'src/project-gutenberg', fieldId: 'field/arts-humanities' },
  opensubtitles: { componentSourceId: 'src/common-crawl', fieldId: 'field/arts-humanities' },
  wikipediaen: { componentSourceId: 'src/wikipedia-wikidata', fieldId: 'field/general-multidisciplinary' },
  dmmathematics: { componentSourceId: 'src/synthetic-textbooks-distill', fieldId: 'field/mathematics' },
  ubuntuirc: { componentSourceId: 'src/reddit-forums', fieldId: 'field/software-engineering' },
  bookcorpus2: { componentSourceId: 'src/books3-historical', fieldId: 'field/arts-humanities' },
  europarl: { componentSourceId: 'src/courtlistener-eurlex', fieldId: 'field/law-governance' },
  hackernews: { componentSourceId: 'src/reddit-forums', fieldId: 'field/computer-science' },
  youtubesubtitles: {
    componentSourceId: 'src/google-search-youtube-books',
    fieldId: 'field/general-multidisciplinary'
  },
  philpapers: { componentSourceId: 'src/zenodo-hal-openaire', fieldId: 'field/arts-humanities' },
  nihexporter: { componentSourceId: 'src/pubmed-pmc', fieldId: 'field/medicine' },
  enronemails: { componentSourceId: 'src/common-crawl', fieldId: 'field/business-management' }
}

const COMMON_PILE_SOURCE_MAP: Readonly<Record<string, SourceFieldMapping>> = {
  arxivabstracts: { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy', licenseSpdx: 'CC0-1.0' },
  arxivpapers: { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy', licenseSpdx: 'CC-BY-4.0' },
  biodiversityheritagelibrary: {
    componentSourceId: 'src/internet-archive',
    fieldId: 'field/agricultural-biological-sciences',
    licenseSpdx: 'CC0-1.0'
  },
  caselawaccessproject: {
    componentSourceId: 'src/courtlistener-eurlex',
    fieldId: 'field/law-governance',
    licenseSpdx: 'CC0-1.0'
  },
  cccommoncrawl: {
    componentSourceId: 'src/common-crawl',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-4.0'
  },
  cccc: { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary', licenseSpdx: 'CC-BY-4.0' },
  dataprovenanceinitiative: {
    componentSourceId: 'src/human-expert-annotation',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-4.0'
  },
  directoryofopenaccessbooks: {
    componentSourceId: 'src/internet-archive',
    fieldId: 'field/arts-humanities',
    licenseSpdx: 'CC-BY-4.0'
  },
  doab: { componentSourceId: 'src/internet-archive', fieldId: 'field/arts-humanities', licenseSpdx: 'CC-BY-4.0' },
  foodista: {
    componentSourceId: 'src/common-crawl',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-3.0'
  },
  githubarchive: { componentSourceId: 'src/github', fieldId: 'field/software-engineering', licenseSpdx: 'CC-BY-4.0' },
  libraryofcongress: {
    componentSourceId: 'src/internet-archive',
    fieldId: 'field/arts-humanities',
    licenseSpdx: 'CC0-1.0'
  },
  libretexts: { componentSourceId: 'src/common-crawl', fieldId: 'field/social-sciences', licenseSpdx: 'CC-BY-4.0' },
  news: { componentSourceId: 'src/common-crawl', fieldId: 'field/social-sciences', licenseSpdx: 'CC-BY-4.0' },
  oercommons: { componentSourceId: 'src/common-crawl', fieldId: 'field/social-sciences', licenseSpdx: 'CC-BY-4.0' },
  pes2o: { componentSourceId: 'src/s2orc-pes2o', fieldId: 'field/general-multidisciplinary', licenseSpdx: 'CC-BY-4.0' },
  pre1929books: { componentSourceId: 'src/internet-archive', fieldId: 'field/arts-humanities', licenseSpdx: 'CC0-1.0' },
  pressbooks: { componentSourceId: 'src/common-crawl', fieldId: 'field/social-sciences', licenseSpdx: 'CC-BY-4.0' },
  projectgutenberg: {
    componentSourceId: 'src/project-gutenberg',
    fieldId: 'field/arts-humanities',
    licenseSpdx: 'CC0-1.0'
  },
  publicdomainreview: {
    componentSourceId: 'src/common-crawl',
    fieldId: 'field/arts-humanities',
    licenseSpdx: 'CC-BY-SA-3.0'
  },
  pubmed: { componentSourceId: 'src/pubmed-pmc', fieldId: 'field/medicine', licenseSpdx: 'CC-BY-4.0' },
  peps: { componentSourceId: 'src/github', fieldId: 'field/software-engineering', licenseSpdx: 'CC0-1.0' },
  pythonenhancementproposals: {
    componentSourceId: 'src/github',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'CC0-1.0'
  },
  regulationsgov: {
    componentSourceId: 'src/courtlistener-eurlex',
    fieldId: 'field/law-governance',
    licenseSpdx: 'CC0-1.0'
  },
  regulations: {
    componentSourceId: 'src/courtlistener-eurlex',
    fieldId: 'field/law-governance',
    licenseSpdx: 'CC0-1.0'
  },
  stackexchange: {
    componentSourceId: 'src/stack-exchange',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'CC-BY-SA-4.0'
  },
  stackv2: {
    componentSourceId: 'src/software-heritage',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'Permissive-Code-Mix'
  },
  stackv2edu: {
    componentSourceId: 'src/software-heritage',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'Permissive-Code-Mix'
  },
  stackv2html: {
    componentSourceId: 'src/software-heritage',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'Permissive-Code-Mix'
  },
  ubuntuirc: {
    componentSourceId: 'src/reddit-forums',
    fieldId: 'field/software-engineering',
    licenseSpdx: 'CC-BY-SA-4.0'
  },
  ukhansard: {
    componentSourceId: 'src/courtlistener-eurlex',
    fieldId: 'field/law-governance',
    licenseSpdx: 'OGL-UK-3.0'
  },
  usgpo: { componentSourceId: 'src/courtlistener-eurlex', fieldId: 'field/law-governance', licenseSpdx: 'CC0-1.0' },
  uspto: { componentSourceId: 'src/uspto-epo-patents', fieldId: 'field/engineering', licenseSpdx: 'CC0-1.0' },
  wikimedia: {
    componentSourceId: 'src/wikipedia-wikidata',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-SA-4.0'
  },
  wikiteam: {
    componentSourceId: 'src/wikipedia-wikidata',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-SA-4.0'
  },
  ccyoutube: {
    componentSourceId: 'src/google-search-youtube-books',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-3.0'
  },
  youtube: {
    componentSourceId: 'src/google-search-youtube-books',
    fieldId: 'field/general-multidisciplinary',
    licenseSpdx: 'CC-BY-3.0'
  }
}

const COMMA_KEY_TO_TABLE4_KEY: Readonly<Record<string, string>> = {
  cccc: 'cccommoncrawl',
  doab: 'directoryofopenaccessbooks',
  pythonenhancementproposals: 'peps',
  regulations: 'regulationsgov',
  stackv2edu: 'stackv2',
  stackv2html: 'stackv2',
  youtube: 'ccyoutube'
}

export interface ParsedPileRow {
  readonly label: string
  readonly rawGiB: number
  readonly byteWeightPct: number
  readonly epochs: number
  readonly effectiveGiB: number
  readonly tokensPerByte: number
}

export const parseThePileHtml = (html: string): ParsedPileRow[] => {
  const t1 = requireTable(html, (t) => /Pile-CC/i.test(t) && /825\.18/i.test(t), 'The Pile Table 1')
  const t7 = requireTable(html, (t) => /0\.2291/.test(t) && /0\.4412/.test(t), 'The Pile Table 7')

  const tokPerByteByKey = new Map<string, number>()
  for (const row of t7) {
    if (row.length < 2) continue
    const name = row[0] ?? ''
    const ratio = parseNum(row[1] ?? '')
    if (!name || !Number.isFinite(ratio) || ratio <= 0 || ratio > 2) continue
    tokPerByteByKey.set(normalizeKey(name), ratio)
  }

  const parsed: ParsedPileRow[] = []
  for (const row of t1) {
    if (row.length < 5) continue
    const rawLabel = (row[0] ?? '').replace(/†/g, '').trim()
    if (!rawLabel || /^component$/i.test(rawLabel) || /^the pile$/i.test(rawLabel)) continue
    const rawGiB = parseNum(row[1] ?? '')
    const byteWeightPct = parseNum(row[2] ?? '')
    const epochs = parseNum(row[3] ?? '')
    const effectiveGiB = parseNum(row[4] ?? '')
    const tokPerByte = tokPerByteByKey.get(normalizeKey(rawLabel))
    if (!Number.isFinite(rawGiB) || !Number.isFinite(epochs) || !Number.isFinite(effectiveGiB) || !tokPerByte) {
      throw new Error(`Failed to join Pile Table 1 x Table 7 row "${rawLabel}"`)
    }
    parsed.push({
      label: rawLabel,
      rawGiB,
      byteWeightPct: Number.isFinite(byteWeightPct) ? byteWeightPct : 0,
      epochs,
      effectiveGiB,
      tokensPerByte: tokPerByte
    })
  }
  if (parsed.length !== 22) {
    throw new Error(`Expected 22 components in The Pile Table 1, parsed ${parsed.length}`)
  }
  return parsed
}

export interface ParsedRedPajamaV1Row {
  readonly label: string
  readonly tokensB: number
}

export interface ParsedRedPajamaV2Row {
  readonly language: string
  readonly allDocsB: number
  readonly allTokensT: number
  readonly hmDocsB: number
  readonly hmTokensT: number
  readonly dedupDocsB: number
  readonly dedupTokensT: number
}

export const parseRedPajamaPaperHtml = (
  html: string,
  v1HfReadme: string
): { readonly v1: ParsedRedPajamaV1Row[]; readonly v2: ParsedRedPajamaV2Row[]; readonly hfMissingBooks: boolean } => {
  const t2 = requireTable(html, (t) => /878B/.test(t) && /175B/.test(t), 'RedPajama Table 2 (v1)')
  const v1: ParsedRedPajamaV1Row[] = []
  for (const row of t2) {
    if (row.length < 2) continue
    const label = (row[0] ?? '').trim()
    if (!label || /dataset slice|total/i.test(label)) continue
    const tokensB = parseUnitNumber(row[1] ?? '', 'B')
    if (!Number.isFinite(tokensB)) throw new Error(`Invalid RedPajama v1 token count for "${label}"`)
    v1.push({ label, tokensB })
  }
  if (v1.length !== 7) {
    throw new Error(`Expected 7 slices in RedPajama Table 2, parsed ${v1.length}`)
  }

  // Cross-verify HF mirror README (which omits Books 26B post-copyright removal)
  const hfTables = parseMarkdownTables(v1HfReadme)
  const hfSummary = hfTables.find((t) => t.some((r) => /commoncrawl/i.test(r[0] ?? '')))
  if (!hfSummary) throw new Error('Could not locate RedPajama-Data-1T summary table in HF README')
  const hfHasBooks = hfSummary.some((r) => /\bbooks\b/i.test(r[0] ?? ''))

  const t3 = requireTable(html, (t) => /123\.7/.test(t) && /30\.4/.test(t), 'RedPajama Table 3 (v2)')
  const v2: ParsedRedPajamaV2Row[] = []
  for (const row of t3) {
    if (row.length < 9) continue
    const language = (row[0] ?? '').trim()
    if (!language || /total/i.test(language)) continue
    const allDocsB = parseNum(row[1] ?? '')
    const allTokensT = parseNum(row[2] ?? '')
    const hmDocsB = parseNum(row[5] ?? '')
    const hmTokensT = parseNum(row[6] ?? '')
    const dedupDocsB = parseNum(row[7] ?? '')
    const dedupTokensT = parseNum(row[8] ?? '')
    if (!Number.isFinite(allTokensT) || !Number.isFinite(hmTokensT) || !Number.isFinite(dedupTokensT)) {
      throw new Error(`Invalid RedPajama v2 row for "${language}"`)
    }
    v2.push({ language, allDocsB, allTokensT, hmDocsB, hmTokensT, dedupDocsB, dedupTokensT })
  }
  if (v2.length !== 5) {
    throw new Error(`Expected 5 languages in RedPajama Table 3, parsed ${v2.length}`)
  }
  return { v1, v2, hfMissingBooks: !hfHasBooks }
}

export interface ParsedPes2oStats {
  readonly s2orcDocsM: number
  readonly s2orcWordsB: number
  readonly s2agDocsM: number
  readonly s2agWordsB: number
}

export const parsePes2oReadme = (md: string): ParsedPes2oStats => {
  const v2Idx = md.indexOf('## peS2o V2')
  const v1Idx = md.indexOf('## peS2o V1')
  const v2Slice = v2Idx >= 0 ? md.slice(v2Idx, v1Idx > v2Idx ? v1Idx : undefined) : md
  const tables = parseMarkdownTables(v2Slice)
  const tbl = tables.find((t) => t.some((r) => /^s2orc$/i.test(r[0] ?? '')))
  if (!tbl) throw new Error('Could not locate peS2o V2 statistics table in HF README')

  let s2orcDocs = 0
  let s2orcWords = 0
  let s2agDocs = 0
  let s2agWords = 0
  for (const row of tbl) {
    const ds = (row[0] ?? '').toLowerCase()
    const docs = parseNum(row[2] ?? '')
    const words = parseNum(row[3] ?? '')
    if (!Number.isFinite(docs) || !Number.isFinite(words)) continue
    if (ds === 's2orc') {
      s2orcDocs += docs
      s2orcWords += words
    } else if (ds === 's2ag') {
      s2agDocs += docs
      s2agWords += words
    }
  }
  if (s2orcWords <= 0 || s2agWords <= 0) {
    throw new Error('Failed to sum peS2o V2 s2orc/s2ag word counts')
  }
  return {
    s2orcDocsM: round3(s2orcDocs / 1_000_000),
    s2orcWordsB: round3(s2orcWords / 1_000_000_000),
    s2agDocsM: round3(s2agDocs / 1_000_000),
    s2agWordsB: round3(s2agWords / 1_000_000_000)
  }
}

export interface ParsedDolmaV16Row {
  readonly label: string
  readonly sizeGb: number
  readonly docsM: number
  readonly llamaTokensB: number
}

export interface ParsedDolmaV17Row {
  readonly label: string
  readonly docsM: number
  readonly olmoTokensB: number
  readonly sampleProportion: number
}

export const parseDolmaSources = (
  paperHtml: string,
  readmeMd: string
): { readonly v16: ParsedDolmaV16Row[]; readonly v17: ParsedDolmaV17Row[] } => {
  const t1 = requireTable(paperHtml, (t) => /3,059/.test(t) && /2,479/.test(t), 'Dolma Table 1 (v1.6)')
  const v16: ParsedDolmaV16Row[] = []
  for (const row of t1) {
    const label = (row[0] ?? '').trim()
    if (!label || /source|total/i.test(label)) continue
    const nums = row.slice(1).filter((c) => /^\d[\d,.]*$/.test(c))
    if (nums.length < 4) continue
    v16.push({
      label,
      sizeGb: parseNum(nums[0] ?? ''),
      docsM: parseNum(nums[1] ?? ''),
      llamaTokensB: parseNum(nums[3] ?? '')
    })
  }
  if (v16.length !== 6) {
    throw new Error(`Expected 6 rows in Dolma v1.6 Table 1, parsed ${v16.length}`)
  }

  const v17Idx = readmeMd.indexOf('## Summary Statistics (v1.7)')
  if (v17Idx < 0) throw new Error('Could not locate Summary Statistics (v1.7) in Dolma HF README')
  const tables = parseMarkdownTables(readmeMd.slice(v17Idx, v17Idx + 5000))
  const v17Tbl = tables[0]
  if (!v17Tbl) throw new Error('Could not parse Dolma v1.7 Markdown table')

  const v17: ParsedDolmaV17Row[] = []
  for (const row of v17Tbl) {
    if (row.length < 6) continue
    const rawName = (row[0] ?? '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*/g, '')
      .trim()
    if (!rawName || /^source$/i.test(rawName) || /^total$/i.test(rawName)) continue
    const docsM = parseNum(row[3] ?? '')
    const olmoTokensB = parseNum(row[4] ?? '')
    const samplePct = parseNum(row[5] ?? '')
    if (!Number.isFinite(olmoTokensB) || !Number.isFinite(samplePct)) {
      throw new Error(`Invalid Dolma v1.7 row "${rawName}"`)
    }
    v17.push({
      label: rawName.replace(/\s*\(S2ORC & S2AG\)/i, ' (peS2o)'),
      docsM: Number.isFinite(docsM) ? docsM : 0,
      olmoTokensB,
      sampleProportion: samplePct / 100
    })
  }
  if (v17.length !== 15) {
    throw new Error(`Expected 15 components in Dolma v1.7 table, parsed ${v17.length}`)
  }
  return { v16, v17 }
}

export interface ParsedStackV2Row {
  readonly label: string
  readonly tokensB: number
}

export const parseStackV2Html = (html: string): ParsedStackV2Row[] => {
  const t4 = requireTable(html, (t) => /775\.48/.test(t) && /913\.23/.test(t), 'Stack v2 Table 4')
  const rows: ParsedStackV2Row[] = []
  for (const row of t4) {
    // Handle rowspan column shifts: find the numeric Tokens (B) cell and the component name immediately before it
    let tokIdx = -1
    for (let i = 1; i < row.length; i += 1) {
      if (/^\d+(?:\.\d+)?$/.test((row[i] ?? '').trim())) {
        tokIdx = i
        break
      }
    }
    if (tokIdx < 1) continue
    const label = (row[tokIdx - 1] ?? '').trim()
    const tokensB = parseNum(row[tokIdx] ?? '')
    if (!label || /unique tokens|the-stack-v2-train-smol|dataset/i.test(label) || !Number.isFinite(tokensB)) {
      continue
    }
    // Check 15B checkmark (last non-empty column)
    const lastCell = (row[row.length - 1] ?? '').trim()
    if (lastCell === '✗') continue
    rows.push({ label, tokensB })
  }
  if (rows.length !== 13) {
    throw new Error(`Expected 13 components in Stack v2 15B Table 4, parsed ${rows.length}`)
  }
  return rows
}

export interface ParsedFineWebWaterfall {
  readonly baseFilteredT: number
  readonly perCrawlMinHashT: number
  readonly releasedFineWebT: number
  readonly globalMinHashT: number
  readonly globalUrlDedupT: number
  readonly fineWebEduT: number
}

export const parseFineWebHtml = (html: string): ParsedFineWebWaterfall => {
  const clean = stripHtml(html)
  const requireNumber = (re: RegExp, label: string): number => {
    const m = clean.match(re)
    const n = m?.[1] ? Number(m[1]) : Number.NaN
    if (!Number.isFinite(n)) throw new Error(`Failed to extract "${label}" from FineWeb arXiv:2406.17557`)
    return n
  }
  return {
    baseFilteredT: requireNumber(/obtained roughly (\d+(?:\.\d+)?) trillion tokens of data/i, 'baseFilteredT'),
    perCrawlMinHashT: requireNumber(/This resulted in (\d+(?:\.\d+)?) trillion tokens of data/i, 'perCrawlMinHashT'),
    releasedFineWebT: requireNumber(/produces the (\d+(?:\.\d+)?)T-token FineWeb dataset/i, 'releasedFineWebT'),
    globalMinHashT: requireNumber(
      /Deduplicating the entire dataset in this manner resulted in (\d+(?:\.\d+)?) trillion tokens/i,
      'globalMinHashT'
    ),
    globalUrlDedupT: requireNumber(
      /71\.5%\s+of\s+tokens\s+removed\s*,\s*(\d+(?:\.\d+)?)\s+trillion\s+left/i,
      'globalUrlDedupT'
    ),
    fineWebEduT: requireNumber(/FineWeb-Edu\s*,\s*contains\s+(\d+(?:\.\d+)?)\s+trillion\s+tokens/i, 'fineWebEduT')
  }
}

export interface ParsedDclmWaterfall {
  readonly poolTokensT: number
  readonly poolDocsB: number
  readonly baselineTokensT: number
  readonly baselineDocsB: number
  readonly globalMinHashRemovalPct: number
}

export const parseDclmHtml = (html: string): ParsedDclmWaterfall => {
  const clean = stripHtml(html)
  const poolMatch = clean.match(/240\s*trillion|240T/i)
  if (!poolMatch) throw new Error('Failed to verify 240T DCLM-Pool size in arXiv:2406.11794')
  const baselineMatch = clean.match(/3\.8\s*T|3\.8\s*trillion/i)
  if (!baselineMatch) throw new Error('Failed to verify 3.8T DCLM-Baseline size in arXiv:2406.11794')

  const t23 = requireTable(html, (t) => /DCLM-baseline/i.test(t) && /85%/.test(t), 'DCLM Table 23 (Global MinHash)')
  const dclmRow = t23.find((r) => /dclm-baseline/i.test(r[0] ?? ''))
  if (!dclmRow) throw new Error('Missing DCLM-baseline row in Table 23')
  const baselineDocsB = parseUnitNumber(dclmRow[1] ?? '', 'B')
  const globalMinHashRemovalPct = parseNum(dclmRow[4] ?? '')
  if (!Number.isFinite(baselineDocsB) || !Number.isFinite(globalMinHashRemovalPct)) {
    throw new Error('Failed to parse DCLM Table 23 docs/removal rate')
  }
  return {
    poolTokensT: 240,
    poolDocsB: 200,
    baselineTokensT: 3.8,
    baselineDocsB,
    globalMinHashRemovalPct
  }
}

export interface ParsedCommonPileRawRow {
  readonly label: string
  readonly key: string
  readonly rawDocsM: number
  readonly filteredDocsM: number
  readonly rawGb: number
  readonly filteredGb: number
}

export interface ParsedCommaStageRow {
  readonly label: string
  readonly key: string
  readonly tokensB: number
  readonly repeats: number
  readonly effectiveTokensB: number
}

export const parseCommonPileSources = (
  paperHtml: string,
  commaReadme: string
): {
  readonly table4: ParsedCommonPileRawRow[]
  readonly commaMain: ParsedCommaStageRow[]
  readonly commaCooldown: ParsedCommaStageRow[]
} => {
  const t4 = requireTable(paperHtml, (t) => /7557\.9/.test(t) && /1838\.3/.test(t), 'Common Pile Table 4')
  const table4: ParsedCommonPileRawRow[] = []
  for (const row of t4) {
    if (row.length < 5) continue
    const label = (row[0] ?? '').trim()
    if (!label || /^source$|^total$/i.test(label)) continue
    const rawDocs = parseNum(row[1] ?? '')
    const filteredDocs = parseNum(row[2] ?? '')
    const rawGb = parseNum(row[3] ?? '')
    const filteredGb = parseNum(row[4] ?? '')
    if (!Number.isFinite(rawGb) || !Number.isFinite(filteredGb)) continue
    table4.push({
      label,
      key: normalizeKey(label),
      rawDocsM: round3(rawDocs / 1_000_000),
      filteredDocsM: round3(filteredDocs / 1_000_000),
      rawGb,
      filteredGb
    })
  }
  if (table4.length !== 30) {
    throw new Error(`Expected 30 sources in Common Pile Table 4, parsed ${table4.length}`)
  }

  const mdTables = parseMarkdownTables(commaReadme)
  const mainTbl = mdTables.find((t) => /main stage/i.test(t[0]?.[0] ?? ''))
  const coolTbl = mdTables.find((t) => /cooldown stage/i.test(t[0]?.[0] ?? ''))
  if (!mainTbl || !coolTbl) {
    throw new Error('Could not locate Comma v0.1 Main/Cooldown Markdown tables in HF README')
  }

  const parseCommaTbl = (tbl: string[][]): ParsedCommaStageRow[] => {
    const out: ParsedCommaStageRow[] = []
    for (const row of tbl.slice(1)) {
      const label = (row[0] ?? '').trim()
      if (!label || /^total$/i.test(label)) continue
      const tokensB = parseNum(row[1] ?? '')
      const repeats = parseNum(row[2] ?? '')
      const effectiveTokensB = parseNum(row[3] ?? '')
      if (!Number.isFinite(tokensB) || !Number.isFinite(repeats) || !Number.isFinite(effectiveTokensB)) {
        throw new Error(`Invalid Comma v0.1 row "${label}"`)
      }
      out.push({ label, key: normalizeKey(label), tokensB, repeats, effectiveTokensB })
    }
    return out
  }

  const commaMain = parseCommaTbl(mainTbl)
  const commaCooldown = parseCommaTbl(coolTbl)
  if (commaMain.length !== 31 || commaCooldown.length !== 15) {
    throw new Error(
      `Expected 31 Main / 15 Cooldown rows in Comma v0.1, parsed ${commaMain.length}/${commaCooldown.length}`
    )
  }
  return { table4, commaMain, commaCooldown }
}

export interface ParsedNemotronCc {
  readonly realBuckets: readonly { readonly quality: string; readonly buckets: string; readonly tokensB: number }[]
  readonly syntheticPrompts: readonly { readonly tier: string; readonly prompt: string; readonly tokensB: number }[]
  readonly crossAudit: readonly {
    readonly dataset: string
    readonly totalT: number
    readonly uniqueT: number
    readonly syntheticT: number
  }[]
}

export const parseNemotronCcHtml = (html: string): ParsedNemotronCc => {
  const t2 = requireTable(html, (t) => /553/.test(t) && /2,023/.test(t), 'Nemotron-CC Table 2')
  const realBuckets: { readonly quality: string; readonly buckets: string; readonly tokensB: number }[] = []
  for (const row of t2.slice(1)) {
    if (row.length < 3) continue
    const quality = (row[0] ?? '').trim()
    const buckets = (row[1] ?? '').trim()
    const tokensB = parseNum(row[2] ?? '')
    if (!quality || !Number.isFinite(tokensB)) continue
    realBuckets.push({ quality, buckets, tokensB })
  }
  if (realBuckets.length !== 5) {
    throw new Error(`Expected 5 quality buckets in Nemotron-CC Table 2, parsed ${realBuckets.length}`)
  }

  const t3 = requireTable(html, (t) => /336\.3/.test(t) && /499\.5/.test(t), 'Nemotron-CC Table 3')
  const syntheticPrompts: { readonly tier: string; readonly prompt: string; readonly tokensB: number }[] = []
  let activeTier = 'High'
  for (const row of t3.slice(1)) {
    if (row.length === 4) {
      activeTier = (row[0] ?? '').trim()
      const prompt = (row[2] ?? '').trim()
      const tokensB = parseNum(row[3] ?? '')
      if (prompt && Number.isFinite(tokensB)) syntheticPrompts.push({ tier: activeTier, prompt, tokensB })
    } else if (row.length === 2) {
      const prompt = (row[0] ?? '').trim()
      const tokensB = parseNum(row[1] ?? '')
      if (prompt && Number.isFinite(tokensB)) syntheticPrompts.push({ tier: activeTier, prompt, tokensB })
    }
  }
  if (syntheticPrompts.length !== 6) {
    throw new Error(`Expected 6 synthetic prompts in Nemotron-CC Table 3, parsed ${syntheticPrompts.length}`)
  }

  const t4 = requireTable(html, (t) => /FineWebEdu-2/.test(t) && /Nemotron-CC-HQ/.test(t), 'Nemotron-CC Table 4')
  const crossAudit: {
    readonly dataset: string
    readonly totalT: number
    readonly uniqueT: number
    readonly syntheticT: number
  }[] = []
  for (const row of t4.slice(1)) {
    if (row.length < 4) continue
    const dataset = (row[0] ?? '').trim()
    const totalT = parseNum(row[1] ?? '')
    const uniqueT = parseNum(row[2] ?? '')
    const synthRaw = (row[3] ?? '').trim()
    const syntheticT = synthRaw === '-' || synthRaw === '–' ? 0 : parseNum(synthRaw)
    if (!dataset || !Number.isFinite(totalT) || !Number.isFinite(uniqueT)) continue
    crossAudit.push({ dataset, totalT, uniqueT, syntheticT: Number.isFinite(syntheticT) ? syntheticT : 0 })
  }
  if (crossAudit.length !== 5) {
    throw new Error(`Expected 5 rows in Nemotron-CC Table 4, parsed ${crossAudit.length}`)
  }
  return { realBuckets, syntheticPrompts, crossAudit }
}

export interface ParsedOlmo2Row {
  readonly label: string
  readonly category: string
  readonly tokensB: number
  readonly bytesGb: number
  readonly docsM: number
}

export interface ParsedDolmino300BRow {
  readonly label: string
  readonly poolTokensB: number
  readonly sourcePct: number
  readonly mixPct: number
}

export const parseOlmo2Html = (
  html: string
): {
  readonly pretrain: ParsedOlmo2Row[]
  readonly dolminoPool: ParsedOlmo2Row[]
  readonly dolmino300B: ParsedDolmino300BRow[]
} => {
  const parseOlmoTbl = (rows: string[][], stopSkipRe: RegExp): ParsedOlmo2Row[] => {
    const out: ParsedOlmo2Row[] = []
    for (const row of rows) {
      if (row.length < 6) continue
      const label = (row[0] ?? '').trim()
      if (!label || stopSkipRe.test(label)) continue
      const category = (row[1] ?? '').trim()
      const tokensB = parseUnitNumber(row[2] ?? '', 'B')
      const bytesGb = parseUnitNumber(row[4] ?? '', 'GB')
      const docsM = parseUnitNumber(row[5] ?? '', 'M')
      if (!Number.isFinite(tokensB)) continue
      out.push({
        label,
        category,
        tokensB: round3(tokensB),
        bytesGb: Number.isFinite(bytesGb) ? round2(bytesGb) : 0,
        docsM: Number.isFinite(docsM) ? round3(docsM) : 0
      })
    }
    return out
  }

  const t4 = requireTable(html, (t) => /3\.71T/.test(t) && /3\.90T/.test(t), 'OLMo 2 Table 4')
  const pretrain = parseOlmoTbl(t4, /^source$|^total$|pretraining/i)
  if (pretrain.length !== 7) {
    throw new Error(`Expected 7 rows in OLMo 2 Table 4, parsed ${pretrain.length}`)
  }

  const t5 = requireTable(html, (t) => /752B/.test(t) && /6\.48B/.test(t), 'OLMo 2 Table 5 (Dolmino)')
  const dolminoPool = parseOlmoTbl(t5, /^source$|total|mid-training/i)
  if (dolminoPool.length !== 12) {
    throw new Error(`Expected 12 rows in OLMo 2 Table 5 (Dolmino pool), parsed ${dolminoPool.length}`)
  }

  // Table 13 uses LaTeXML span-based ltx_tr / ltx_td layout
  const t13Idx = html.indexOf('20.78')
  if (t13Idx < 0) throw new Error('Could not locate OLMo 2 Table 13 (Dolmino Mix 1124)')
  const t13Start = html.lastIndexOf('<figure', t13Idx)
  const t13End = html.indexOf('</figure>', t13Idx)
  if (t13Start < 0 || t13End < 0) throw new Error('Could not bound OLMo 2 Table 13 figure')
  const t13Rows = parseLtxSpanTableRows(html.slice(t13Start, t13End + 9))
  const dolmino300B: ParsedDolmino300BRow[] = []
  for (const row of t13Rows) {
    if (row.length < 8) continue
    const label = (row[0] ?? '').trim()
    if (!label || /^source$/i.test(label)) continue
    const poolTokensB = parseUnitNumber(row[1] ?? '', 'B')
    const sourcePct = parseNum(row[6] ?? '')
    const mixPct = parseNum(row[7] ?? '')
    if (!Number.isFinite(poolTokensB) || !Number.isFinite(sourcePct) || !Number.isFinite(mixPct)) continue
    dolmino300B.push({ label, poolTokensB, sourcePct, mixPct })
  }
  if (dolmino300B.length !== 6) {
    throw new Error(`Expected 6 rows in OLMo 2 Table 13 (300B annealing mix), parsed ${dolmino300B.length}`)
  }

  return { pretrain, dolminoPool, dolmino300B }
}

const mapDolmaComponent = (label: string): SourceFieldMapping => {
  const k = normalizeKey(label)
  if (
    k.includes('commoncrawl') ||
    k.includes('dolmascc') ||
    k.includes('refinedweb') ||
    k === 'c4' ||
    k.includes('ccnews') ||
    k.includes('megawika')
  ) {
    return { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' }
  }
  if (k.includes('github') || k.includes('starcoder')) {
    return { componentSourceId: 'src/github', fieldId: 'field/software-engineering' }
  }
  if (k.includes('reddit')) return { componentSourceId: 'src/reddit-forums', fieldId: 'field/social-sciences' }
  if (k.includes('semanticscholar') || k.includes('pes2o')) {
    return { componentSourceId: 'src/s2orc-pes2o', fieldId: 'field/general-multidisciplinary' }
  }
  if (k.includes('arxiv')) return { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy' }
  if (k.includes('stackexchange'))
    return { componentSourceId: 'src/stack-exchange', fieldId: 'field/software-engineering' }
  if (k.includes('flan'))
    return { componentSourceId: 'src/human-expert-annotation', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('openwebmath')) return { componentSourceId: 'src/common-crawl', fieldId: 'field/mathematics' }
  if (k.includes('algebraicstack')) return { componentSourceId: 'src/github', fieldId: 'field/mathematics' }
  if (k.includes('gutenberg')) return { componentSourceId: 'src/project-gutenberg', fieldId: 'field/arts-humanities' }
  if (k.includes('wikipedia') || k.includes('wikibooks')) {
    return { componentSourceId: 'src/wikipedia-wikidata', fieldId: 'field/general-multidisciplinary' }
  }
  return { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' }
}

const mapStackV2Component = (label: string): SourceFieldMapping => {
  const k = normalizeKey(label)
  if (k.includes('stackv2trainfull') || k.includes('intermediaterepr')) {
    return { componentSourceId: 'src/software-heritage', fieldId: 'field/software-engineering' }
  }
  if (
    k.includes('pullrequests') ||
    k.includes('issues') ||
    k.includes('jupyter') ||
    k.includes('kaggle') ||
    k.includes('documentation') ||
    k === 'lhq'
  ) {
    return { componentSourceId: 'src/github', fieldId: 'field/software-engineering' }
  }
  if (k.includes('openwebmath')) return { componentSourceId: 'src/common-crawl', fieldId: 'field/mathematics' }
  if (k.includes('wikipedia'))
    return { componentSourceId: 'src/wikipedia-wikidata', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('stackoverflow'))
    return { componentSourceId: 'src/stack-exchange', fieldId: 'field/software-engineering' }
  if (k.includes('arxiv')) return { componentSourceId: 'src/arxiv', fieldId: 'field/computer-science' }
  return { componentSourceId: 'src/software-heritage', fieldId: 'field/software-engineering' }
}

const mapOlmo2Component = (label: string, category: string): SourceFieldMapping => {
  const k = normalizeKey(label)
  if (k.includes('dclm')) return { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('starcoder') || k.includes('codesearchnet')) {
    return { componentSourceId: 'src/github', fieldId: 'field/software-engineering' }
  }
  if (k.includes('pes2o')) return { componentSourceId: 'src/s2orc-pes2o', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('arxiv')) return { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy' }
  if (k.includes('openwebmath')) return { componentSourceId: 'src/common-crawl', fieldId: 'field/mathematics' }
  if (k.includes('algebraicstack')) return { componentSourceId: 'src/github', fieldId: 'field/mathematics' }
  if (k.includes('wikipedia'))
    return { componentSourceId: 'src/wikipedia-wikidata', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('flan'))
    return { componentSourceId: 'src/human-expert-annotation', fieldId: 'field/general-multidisciplinary' }
  if (k.includes('stackexchange'))
    return { componentSourceId: 'src/stack-exchange', fieldId: 'field/software-engineering' }
  if (k.includes('gsm8k')) return { componentSourceId: 'src/human-expert-annotation', fieldId: 'field/mathematics' }
  if (
    k.includes('tulumath') ||
    k.includes('synthmath') ||
    k.includes('tinygsm') ||
    k.includes('mathcoder') ||
    k.includes('metamath') ||
    k.includes('dolminomath') ||
    /synthetic/i.test(category)
  ) {
    return { componentSourceId: 'src/synthetic-textbooks-distill', fieldId: 'field/mathematics' }
  }
  return { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' }
}

export interface OpenCorporaCardsAdapterOptions {
  readonly idPrefix?: string
}

export const createOpenCorporaCardsAdapter = (options: OpenCorporaCardsAdapterOptions = {}): SyncAdapter => {
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'open-corpora-cards',
    providerId: 'open-corpora-cards',
    ring: '1B',
    paperId: 'paper_2',
    description:
      'Compile E1 disclosed domain/token compositions and multi-stage deduplication/upsampling waterfalls for 12 landmark open pretraining corpora from cached arXiv HTML papers and HF dataset cards',
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': OPEN_CORPORA_USER_AGENT }
      const fetchDoc = (url: string, slug: string, extension: 'html' | 'md') =>
        ctx.http.fetch({
          providerId: 'open-corpora-cards',
          url,
          slug,
          extension,
          headers,
          signal: ctx.signal
        })

      const [
        pileRes,
        rpPaperRes,
        rp1HfRes,
        pes2oRes,
        dolmaPaperRes,
        dolmaHfRes,
        stack2Res,
        finewebRes,
        dclmRes,
        commonPileRes,
        commaHfRes,
        nemotronRes,
        olmo2Res
      ] = await Promise.all([
        fetchDoc(THE_PILE_ARXIV_HTML_URL, 'arxiv-2101-00027-the-pile', 'html'),
        fetchDoc(REDPAJAMA_ARXIV_HTML_URL, 'arxiv-2411-12372-redpajama', 'html'),
        fetchDoc(REDPAJAMA_V1_HF_README_URL, 'hf-redpajama-v1-readme', 'md'),
        fetchDoc(PES2O_HF_README_URL, 'hf-pes2o-readme', 'md'),
        fetchDoc(DOLMA_ARXIV_HTML_URL, 'arxiv-2402-00159-dolma', 'html'),
        fetchDoc(DOLMA_HF_README_URL, 'hf-dolma-readme', 'md'),
        fetchDoc(STACK_V2_ARXIV_HTML_URL, 'arxiv-2402-19173-starcoder2-stack-v2', 'html'),
        fetchDoc(FINEWEB_ARXIV_HTML_URL, 'arxiv-2406-17557-fineweb', 'html'),
        fetchDoc(DCLM_ARXIV_HTML_URL, 'arxiv-2406-11794-dclm', 'html'),
        fetchDoc(COMMON_PILE_ARXIV_HTML_URL, 'arxiv-2506-05209-common-pile', 'html'),
        fetchDoc(COMMA_HF_README_URL, 'hf-comma-v01-readme', 'md'),
        fetchDoc(NEMOTRON_CC_ARXIV_HTML_URL, 'arxiv-2412-02595-nemotron-cc', 'html'),
        fetchDoc(OLMO2_ARXIV_HTML_URL, 'arxiv-2501-00656-olmo2', 'html')
      ])

      const srcPile = `${idPrefix}src-arxiv-2101-00027`
      const srcRedPajama = `${idPrefix}src-arxiv-2411-12372`
      const srcRedPajamaV1Hf = `${idPrefix}src-hf-dataset-redpajama-v1`
      const srcPes2o = `${idPrefix}src-hf-dataset-allenai-pes2o`
      const srcDolmaPaper = `${idPrefix}src-arxiv-2402-00159`
      const srcDolmaHf = `${idPrefix}src-hf-dataset-allenai-dolma`
      const srcStack2 = `${idPrefix}src-arxiv-2402-19173`
      const srcFineWeb = `${idPrefix}src-arxiv-2406-17557`
      const srcDclm = `${idPrefix}src-arxiv-2406-11794`
      const srcCommonPile = `${idPrefix}src-arxiv-2506-05209`
      const srcCommaHf = `${idPrefix}src-hf-dataset-common-pile-comma-v01`
      const srcNemotron = `${idPrefix}src-arxiv-2412-02595`
      // Reuses existing PrimarySource in data/observations/sources.jsonl (preserving OpenAlex citations = 1,072)
      const srcOlmo2 = 'src-arxiv-2501-00656'

      const mixes: OpenCorpusMix[] = []

      // 1. The Pile (arXiv:2101.00027 Table 1 x Table 7)
      const pileRows = parseThePileHtml(pileRes.text())
      const pileRawTotalTok = pileRows.reduce((acc, r) => acc + r.rawGiB * GIB_TO_GB * r.tokensPerByte, 0)
      const pileEffTotalTok = pileRows.reduce((acc, r) => acc + r.effectiveGiB * GIB_TO_GB * r.tokensPerByte, 0)
      for (const r of pileRows) {
        const key = normalizeKey(r.label)
        const map = PILE_SOURCE_MAP[key]
        if (!map) throw new Error(`Unmapped Pile component "${r.label}"`)
        const rawTok = round3(r.rawGiB * GIB_TO_GB * r.tokensPerByte)
        const effTok = round3(r.effectiveGiB * GIB_TO_GB * r.tokensPerByte)
        const slug = slugify(r.label)
        mixes.push(
          {
            mix_id: `${idPrefix}mix-the-pile-v1-raw-${slug}`,
            corpus_id: 'the-pile',
            version: 'v1.0',
            release_date: '2020-12-31',
            component_label: r.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: rawTok,
            share_pct: round3((rawTok / pileRawTotalTok) * 100),
            dedup_state: 'raw',
            epoch_multiplier: 1,
            doc_count_millions: null,
            raw_size_gb: round2(r.rawGiB * GIB_TO_GB),
            retention_pct: 100,
            tokenizer_basis: 'gpt2',
            license_spdx: 'MIT',
            source_id: srcPile,
            notes: `Table 1 raw ${r.rawGiB} GiB x Table 7 L_T/L_B=${r.tokensPerByte} GPT-2 tok/byte.`
          },
          {
            mix_id: `${idPrefix}mix-the-pile-v1-eff-${slug}`,
            corpus_id: 'the-pile',
            version: 'v1.0',
            release_date: '2020-12-31',
            component_label: r.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: effTok,
            share_pct: round3((effTok / pileEffTotalTok) * 100),
            dedup_state: 'effective_upsampled',
            epoch_multiplier: r.epochs,
            doc_count_millions: null,
            raw_size_gb: round2(r.effectiveGiB * GIB_TO_GB),
            retention_pct: null,
            tokenizer_basis: 'gpt2',
            license_spdx: 'MIT',
            source_id: srcPile,
            notes: `Table 1 effective ${r.effectiveGiB} GiB (${r.epochs}x epochs, byte weight ${r.byteWeightPct}%) x L_T/L_B=${r.tokensPerByte}.`
          }
        )
      }

      // 2 & 3. RedPajama v1 & v2 (arXiv:2411.12372 Tables 2 & 3 + HF README)
      const rp = parseRedPajamaPaperHtml(rpPaperRes.text(), rp1HfRes.text())
      const rp1Total = rp.v1.reduce((acc, r) => acc + r.tokensB, 0)
      const rp1Map: Readonly<Record<string, SourceFieldMapping>> = {
        commoncrawl: { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' },
        c4: { componentSourceId: 'src/common-crawl', fieldId: 'field/general-multidisciplinary' },
        github: { componentSourceId: 'src/github', fieldId: 'field/software-engineering' },
        books: { componentSourceId: 'src/books3-historical', fieldId: 'field/arts-humanities' },
        arxiv: { componentSourceId: 'src/arxiv', fieldId: 'field/physics-astronomy' },
        wikipedia: { componentSourceId: 'src/wikipedia-wikidata', fieldId: 'field/general-multidisciplinary' },
        stackexchange: { componentSourceId: 'src/stack-exchange', fieldId: 'field/software-engineering' }
      }
      for (const r of rp.v1) {
        const key = normalizeKey(r.label)
        const map = rp1Map[key]
        if (!map) throw new Error(`Unmapped RedPajama v1 slice "${r.label}"`)
        mixes.push({
          mix_id: `${idPrefix}mix-redpajama-v1-qf-${slugify(r.label)}`,
          corpus_id: 'redpajama-v1',
          version: 'v1.0',
          release_date: '2023-04-17',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.tokensB,
          share_pct: round3((r.tokensB / rp1Total) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'llama',
          license_spdx: 'Apache-2.0',
          source_id: srcRedPajama,
          notes:
            key === 'books' && rp.hfMissingBooks
              ? 'Disclosed 26B Books slice in arXiv:2411.12372 Table 2; later omitted from public HF RedPajama-Data-1T mirror due to copyright takedown.'
              : 'arXiv:2411.12372 Table 2 (LLaMA-1 open reproduction); cross-verified against HF RedPajama-Data-1T README.'
        })
      }

      const rp2AllTotal = rp.v2.reduce((acc, r) => acc + r.allTokensT * 1000, 0)
      const rp2HmTotal = rp.v2.reduce((acc, r) => acc + r.hmTokensT * 1000, 0)
      const rp2DedupTotal = rp.v2.reduce((acc, r) => acc + r.dedupTokensT * 1000, 0)
      for (const r of rp.v2) {
        const langSlug = slugify(r.language)
        const allB = round2(r.allTokensT * 1000)
        const hmB = round2(r.hmTokensT * 1000)
        const dedupB = round2(r.dedupTokensT * 1000)
        mixes.push(
          {
            mix_id: `${idPrefix}mix-redpajama-v2-raw-${langSlug}`,
            corpus_id: 'redpajama-v2',
            version: 'v2.0',
            release_date: '2023-10-30',
            component_label: `Common Crawl ${r.language} (All Partitions)`,
            component_source_id: 'src/common-crawl',
            field_id: 'field/general-multidisciplinary',
            tokens_billions: allB,
            share_pct: round3((allB / rp2AllTotal) * 100),
            dedup_state: 'raw',
            epoch_multiplier: 1,
            doc_count_millions: round2(r.allDocsB * 1000),
            raw_size_gb: null,
            retention_pct: 100,
            tokenizer_basis: 'llama',
            license_spdx: 'Apache-2.0',
            source_id: srcRedPajama,
            notes: `84 Common Crawl dumps (CCNet all partitions): ${r.allDocsB}B docs, ${r.allTokensT}T tokens.`
          },
          {
            mix_id: `${idPrefix}mix-redpajama-v2-qf-${langSlug}`,
            corpus_id: 'redpajama-v2',
            version: 'v2.0',
            release_date: '2023-10-30',
            component_label: `Common Crawl ${r.language} (Head+Middle)`,
            component_source_id: 'src/common-crawl',
            field_id: 'field/general-multidisciplinary',
            tokens_billions: hmB,
            share_pct: round3((hmB / rp2HmTotal) * 100),
            dedup_state: 'quality_filtered',
            epoch_multiplier: 1,
            doc_count_millions: round2(r.hmDocsB * 1000),
            raw_size_gb: null,
            retention_pct: round2((hmB / allB) * 100),
            tokenizer_basis: 'llama',
            license_spdx: 'Apache-2.0',
            source_id: srcRedPajama,
            notes: `CCNet head+middle quality partition: ${r.hmDocsB}B docs (${round2((hmB / allB) * 100)}% token retention vs raw).`
          },
          {
            mix_id: `${idPrefix}mix-redpajama-v2-fuzzy-${langSlug}`,
            corpus_id: 'redpajama-v2',
            version: 'v2.0',
            release_date: '2023-10-30',
            component_label: `Common Crawl ${r.language} (Head+Middle Deduplicated)`,
            component_source_id: 'src/common-crawl',
            field_id: 'field/general-multidisciplinary',
            tokens_billions: dedupB,
            share_pct: round3((dedupB / rp2DedupTotal) * 100),
            dedup_state: 'fuzzy_dedup',
            epoch_multiplier: 1,
            doc_count_millions: round2(r.dedupDocsB * 1000),
            raw_size_gb: null,
            retention_pct: round2((dedupB / allB) * 100),
            tokenizer_basis: 'llama',
            license_spdx: 'Apache-2.0',
            source_id: srcRedPajama,
            notes: `Exact + fuzzy deduplicated head+middle: ${r.dedupDocsB}B docs (${round2((dedupB / allB) * 100)}% retention vs raw 123.7T pool).`
          }
        )
      }

      // 4. peS2o v2 (allenai/peS2o HF README)
      const pes2o = parsePes2oReadme(pes2oRes.text())
      const pes2oTotalWords = pes2o.s2orcWordsB + pes2o.s2agWordsB
      mixes.push(
        {
          mix_id: `${idPrefix}mix-pes2o-v2-qf-s2orc`,
          corpus_id: 'pes2o',
          version: 'v2',
          release_date: '2023-06-01',
          component_label: 'peS2o s2orc Full-Text Academic Papers',
          component_source_id: 'src/s2orc-pes2o',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: pes2o.s2orcWordsB,
          share_pct: round3((pes2o.s2orcWordsB / pes2oTotalWords) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: pes2o.s2orcDocsM,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'whitespace_words',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcPes2o,
          notes: `Train+valid full-text papers (${pes2o.s2orcDocsM}M docs, ${pes2o.s2orcWordsB}B whitespace words; total peS2o yields 57.2B OLMo / 70B Llama BPE tokens).`
        },
        {
          mix_id: `${idPrefix}mix-pes2o-v2-qf-s2ag`,
          corpus_id: 'pes2o',
          version: 'v2',
          release_date: '2023-06-01',
          component_label: 'peS2o s2ag Titles & Abstracts',
          component_source_id: 'src/s2orc-pes2o',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: pes2o.s2agWordsB,
          share_pct: round3((pes2o.s2agWordsB / pes2oTotalWords) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: pes2o.s2agDocsM,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'whitespace_words',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcPes2o,
          notes: `OCR-filtered Semantic Scholar abstracts (${pes2o.s2agDocsM}M docs, ${pes2o.s2agWordsB}B whitespace words).`
        }
      )

      // 5. Dolma v1.6 (arXiv:2402.00159 Table 1) & v1.7 (allenai/dolma HF README)
      const dolma = parseDolmaSources(dolmaPaperRes.text(), dolmaHfRes.text())
      const dolma16Total = dolma.v16.reduce((acc, r) => acc + r.llamaTokensB, 0)
      for (const r of dolma.v16) {
        const map = mapDolmaComponent(r.label)
        mixes.push({
          mix_id: `${idPrefix}mix-dolma-v16-exact-${slugify(r.label)}`,
          corpus_id: 'dolma',
          version: 'v1.6',
          release_date: '2024-02-01',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.llamaTokensB,
          share_pct: round3((r.llamaTokensB / dolma16Total) * 100),
          dedup_state: 'exact_dedup',
          epoch_multiplier: 1,
          doc_count_millions: r.docsM,
          raw_size_gb: r.sizeGb,
          retention_pct: round2((11519 / 200000) * 100),
          tokenizer_basis: 'llama',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcDolmaPaper,
          notes: `arXiv:2402.00159 Table 1: ${r.sizeGb} GB UTF-8 (${r.docsM}M docs); overall corpus curated from ~200 TB raw to 11.52 TB (5.76% byte retention).`
        })
      }

      const dolma17PoolTotal = dolma.v17.reduce((acc, r) => acc + r.olmoTokensB, 0)
      const dolma17EffTotal = dolma.v17.reduce((acc, r) => acc + r.olmoTokensB * r.sampleProportion, 0)
      for (const r of dolma.v17) {
        const map = mapDolmaComponent(r.label)
        const slug = slugify(r.label)
        const effTok = round3(r.olmoTokensB * r.sampleProportion)
        mixes.push(
          {
            mix_id: `${idPrefix}mix-dolma-v17-qf-${slug}`,
            corpus_id: 'dolma',
            version: 'v1.7',
            release_date: '2024-04-15',
            component_label: r.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: r.olmoTokensB,
            share_pct: round3((r.olmoTokensB / dolma17PoolTotal) * 100),
            dedup_state: 'quality_filtered',
            epoch_multiplier: 1,
            doc_count_millions: r.docsM,
            raw_size_gb: null,
            retention_pct: null,
            tokenizer_basis: 'olmo',
            license_spdx: 'ODC-BY-1.0',
            source_id: srcDolmaHf,
            notes: `Dolma v1.7 full filtered pool (${r.docsM}M docs, ${r.olmoTokensB}B OLMo tokens).`
          },
          {
            mix_id: `${idPrefix}mix-dolma-v17-eff-${slug}`,
            corpus_id: 'dolma',
            version: 'v1.7',
            release_date: '2024-04-15',
            component_label: r.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: effTok,
            share_pct: round3((effTok / dolma17EffTotal) * 100),
            dedup_state: 'effective_upsampled',
            epoch_multiplier: r.sampleProportion,
            doc_count_millions: r.docsM,
            raw_size_gb: null,
            retention_pct: null,
            tokenizer_basis: 'olmo',
            license_spdx: 'ODC-BY-1.0',
            source_id: srcDolmaHf,
            notes: `OLMo-7B-v1.7 effective mix with ${r.sampleProportion}x sampling weight (exact weighted sum 1,645.15B OLMo tokens vs. 1,715.1B printed in HF README, which omits 50% C4 downsampling).`
          }
        )
      }

      // 6. The Stack v2 (arXiv:2402.19173 Table 4 — StarCoder2 15B full mix)
      const stackRows = parseStackV2Html(stack2Res.text())
      const stackTotal = stackRows.reduce((acc, r) => acc + r.tokensB, 0)
      for (const r of stackRows) {
        const map = mapStackV2Component(r.label)
        const isMainSwh = normalizeKey(r.label).includes('stackv2trainfull')
        mixes.push({
          mix_id: `${idPrefix}mix-stack-v2-qf-${slugify(r.label)}`,
          corpus_id: 'the-stack-v2',
          version: 'v2.0-train-15b',
          release_date: '2024-02-28',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.tokensB,
          share_pct: round3((r.tokensB / stackTotal) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: isMainSwh ? 32100 : null,
          retention_pct: isMainSwh ? round2((32.1 / 67.5) * 100) : null,
          tokenizer_basis: 'starcoder2',
          license_spdx: 'Permissive-Code-Mix',
          source_id: srcStack2,
          notes: isMainSwh
            ? 'StarCoder2 Table 4 (arXiv:2402.19173): derived from 67.5 TB raw Software Heritage -> 32.1 TB dedup (47.56% byte retention) -> 775.48B code tokens.'
            : 'StarCoder2 Table 4 (arXiv:2402.19173) training extra component (total unique 913.23B tokens).'
        })
      }

      // 7 & 8. FineWeb & FineWeb-Edu + Nemotron-CC Cross-Corpus Global-Unique Audit
      const fw = parseFineWebHtml(finewebRes.text())
      const nem = parseNemotronCcHtml(nemotronRes.text())
      const nemFwEdu = nem.crossAudit.find((x) => x.dataset === 'FineWebEdu')
      const nemFwEdu2 = nem.crossAudit.find((x) => x.dataset === 'FineWebEdu-2')
      const nemDclm = nem.crossAudit.find((x) => x.dataset === 'DCLM')
      const nemHq = nem.crossAudit.find((x) => x.dataset === 'Nemotron-CC-HQ')
      if (!nemFwEdu || !nemFwEdu2 || !nemDclm || !nemHq) {
        throw new Error('Missing expected rows in Nemotron-CC Table 4 cross-audit')
      }

      mixes.push(
        {
          mix_id: `${idPrefix}mix-fineweb-v1-raw-cc96`,
          corpus_id: 'fineweb',
          version: 'v1.0',
          release_date: '2024-04-19',
          component_label: 'Common Crawl 96-Snapshot Base-Filtered English',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: fw.baseFilteredT * 1000,
          share_pct: 100,
          dedup_state: 'raw',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: 100,
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcFineWeb,
          notes:
            'arXiv:2406.17557 Sec 3.3: Trafilatura WARC extraction + fastText English + Gopher/URL base filters across 96 CC snapshots.'
        },
        {
          mix_id: `${idPrefix}mix-fineweb-v1-fuzzy-per-crawl`,
          corpus_id: 'fineweb',
          version: 'v1.0',
          release_date: '2024-04-19',
          component_label: 'FineWeb Per-Snapshot MinHash Deduplicated (96 Crawls)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: fw.perCrawlMinHashT * 1000,
          share_pct: 100,
          dedup_state: 'fuzzy_dedup',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((fw.perCrawlMinHashT / fw.baseFilteredT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcFineWeb,
          notes:
            'arXiv:2406.17557 Sec 3.4: Independent per-snapshot MinHash deduplication (deliberately retains cross-crawl duplicates to avoid older-crawl quality bias).'
        },
        {
          mix_id: `${idPrefix}mix-fineweb-v1-qf-released`,
          corpus_id: 'fineweb',
          version: 'v1.0',
          release_date: '2024-04-19',
          component_label: 'FineWeb Released Corpus (C4 + Custom Heuristic Filters)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: fw.releasedFineWebT * 1000,
          share_pct: 100,
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: 44000,
          retention_pct: round2((fw.releasedFineWebT / fw.baseFilteredT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcFineWeb,
          notes:
            'arXiv:2406.17557: 15T GPT-2 tokens (~44 TB) after ~22% heuristic removal on top of 20T per-crawl MinHash pool.'
        },
        {
          mix_id: `${idPrefix}mix-fineweb-v1-exact-global-minhash-ablation`,
          corpus_id: 'fineweb',
          version: 'v1.0',
          release_date: '2024-04-19',
          component_label: 'FineWeb Global Cross-Snapshot MinHash Ablation (All 96 Crawls)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: fw.globalMinHashT * 1000,
          share_pct: 100,
          dedup_state: 'exact_dedup',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((fw.globalMinHashT / fw.baseFilteredT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcFineWeb,
          notes: `arXiv:2406.17557 Sec 3.4 & App E.3: Global MinHash across 96 crawls collapses 36T -> 4.0T (-88.9%); global URL dedup collapses 20T -> ${fw.globalUrlDedupT}T (-71.5%).`
        },
        // FineWeb-Edu (v1.0 score >= 3 + v1.0-score2 score >= 2 + Nemotron-CC global unique audit)
        {
          mix_id: `${idPrefix}mix-fineweb-edu-v1-qf-score3`,
          corpus_id: 'fineweb-edu',
          version: 'v1.0',
          release_date: '2024-05-30',
          component_label: 'FineWeb-Edu Educational Classifier Subset (Score >= 3)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: fw.fineWebEduT * 1000,
          share_pct: 100,
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: 3800,
          retention_pct: round2((fw.fineWebEduT / fw.releasedFineWebT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcFineWeb,
          notes:
            'arXiv:2406.17557: 1.3T educational subset (8.67% of 15T FineWeb; 3.61% of 36T base-filtered CC) scored by Llama-3-distilled classifier.'
        },
        {
          mix_id: `${idPrefix}mix-fineweb-edu-v1-fuzzy-global-unique`,
          corpus_id: 'fineweb-edu',
          version: 'v1.0',
          release_date: '2024-12-03',
          component_label: 'FineWeb-Edu Globally Deduplicated Real Tokens (Nemotron-CC Audit)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemFwEdu.uniqueT * 1000,
          share_pct: 100,
          dedup_state: 'fuzzy_dedup',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((nemFwEdu.uniqueT / nemFwEdu.totalT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes: `arXiv:2412.02595 Table 4: Global fuzzy deduplication collapses FineWeb-Edu 1.3T -> ${nemFwEdu.uniqueT}T (${round2((nemFwEdu.uniqueT / nemFwEdu.totalT) * 100)}% unique = ${round2(nemFwEdu.totalT / nemFwEdu.uniqueT)}x hidden cross-snapshot repetition).`
        },
        {
          mix_id: `${idPrefix}mix-fineweb-edu-score2-qf`,
          corpus_id: 'fineweb-edu',
          version: 'v1.0-score2',
          release_date: '2024-12-03',
          component_label: 'FineWeb-Edu-2 Educational Subset (Score >= 2)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemFwEdu2.totalT * 1000,
          share_pct: 100,
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((nemFwEdu2.totalT / fw.releasedFineWebT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes:
            'arXiv:2412.02595 Table 4: Relaxed educational threshold (score >= 2) yields 5.4T released tokens from 15T FineWeb.'
        },
        {
          mix_id: `${idPrefix}mix-fineweb-edu-score2-fuzzy-global-unique`,
          corpus_id: 'fineweb-edu',
          version: 'v1.0-score2',
          release_date: '2024-12-03',
          component_label: 'FineWeb-Edu-2 Globally Deduplicated Real Tokens (Nemotron-CC Audit)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemFwEdu2.uniqueT * 1000,
          share_pct: 100,
          dedup_state: 'fuzzy_dedup',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((nemFwEdu2.uniqueT / nemFwEdu2.totalT) * 100),
          tokenizer_basis: 'gpt2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes: `arXiv:2412.02595 Table 4: Global fuzzy dedup collapses FineWeb-Edu-2 5.4T -> ${nemFwEdu2.uniqueT}T (${round2((nemFwEdu2.uniqueT / nemFwEdu2.totalT) * 100)}% unique = ${round2(nemFwEdu2.totalT / nemFwEdu2.uniqueT)}x repetition).`
        }
      )

      // 9. DCLM-Baseline (arXiv:2406.11794 + Table 23 + Nemotron-CC Table 4)
      const dclm = parseDclmHtml(dclmRes.text())
      mixes.push(
        {
          mix_id: `${idPrefix}mix-dclm-v1-raw-pool`,
          corpus_id: 'dclm-baseline',
          version: 'v1.0',
          release_date: '2024-06-17',
          component_label: 'DCLM-Pool (Pre-2023 Common Crawl Resiliparse)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: dclm.poolTokensT * 1000,
          share_pct: 100,
          dedup_state: 'raw',
          epoch_multiplier: 1,
          doc_count_millions: dclm.poolDocsB * 1000,
          raw_size_gb: 340000,
          retention_pct: 100,
          tokenizer_basis: 'gpt_neox',
          license_spdx: 'CC-BY-4.0',
          source_id: srcDclm,
          notes:
            'arXiv:2406.11794: Unfiltered pre-2023 Common Crawl HTML extracted via Resiliparse (~240T tokens / ~200B docs / ~340 TB).'
        },
        {
          mix_id: `${idPrefix}mix-dclm-v1-qf-baseline`,
          corpus_id: 'dclm-baseline',
          version: 'v1.0',
          release_date: '2024-06-17',
          component_label: 'DCLM-Baseline (100-Shard Bloom Filter + Top-10% fastText)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: dclm.baselineTokensT * 1000,
          share_pct: 100,
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: round2(dclm.baselineDocsB * 1000),
          raw_size_gb: 14000,
          retention_pct: round2((dclm.baselineTokensT / dclm.poolTokensT) * 100),
          tokenizer_basis: 'gpt_neox',
          license_spdx: 'CC-BY-4.0',
          source_id: srcDclm,
          notes: `arXiv:2406.11794: 3.8T tokens / ${dclm.baselineDocsB}B docs (${round2((dclm.baselineTokensT / dclm.poolTokensT) * 100)}% of 240T pool); Table 23 reports ${dclm.globalMinHashRemovalPct}% document removal under global MinHash.`
        },
        {
          mix_id: `${idPrefix}mix-dclm-v1-fuzzy-global-unique`,
          corpus_id: 'dclm-baseline',
          version: 'v1.0',
          release_date: '2024-12-03',
          component_label: 'DCLM-Baseline Globally Deduplicated Real Tokens (Nemotron-CC Audit)',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemDclm.uniqueT * 1000,
          share_pct: 100,
          dedup_state: 'fuzzy_dedup',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: round2((nemDclm.uniqueT / nemDclm.totalT) * 100),
          tokenizer_basis: 'gpt_neox',
          license_spdx: 'CC-BY-4.0',
          source_id: srcNemotron,
          notes: `arXiv:2412.02595 Table 4: Global fuzzy dedup collapses DCLM 3.8T -> ${nemDclm.uniqueT}T (${round2((nemDclm.uniqueT / nemDclm.totalT) * 100)}% unique = ${round2(nemDclm.totalT / nemDclm.uniqueT)}x cross-shard duplication; 0.42% of raw 240T pool).`
        }
      )

      // 10. Common Pile v0.1 (arXiv:2506.05209 Table 4) + Comma v0.1 Main & Cooldown (HF README)
      const cp = parseCommonPileSources(commonPileRes.text(), commaHfRes.text())
      const t4ByKey = new Map(cp.table4.map((r) => [r.key, r]))
      const commaTokByT4Key = new Map<string, number>()
      for (const cm of cp.commaMain) {
        const t4Key = COMMA_KEY_TO_TABLE4_KEY[cm.key] ?? cm.key
        commaTokByT4Key.set(t4Key, (commaTokByT4Key.get(t4Key) ?? 0) + cm.tokensB)
      }

      const cpRawWithTok = cp.table4.map((r) => {
        const filtTok = commaTokByT4Key.get(r.key)
        const tokPerGb = filtTok && r.filteredGb > 0 ? filtTok / r.filteredGb : 463.6 / 1838.3
        return { ...r, rawTokB: round3(r.rawGb * tokPerGb), tokPerGb }
      })
      const cpRawTotalTok = cpRawWithTok.reduce((acc, r) => acc + r.rawTokB, 0)

      for (const r of cpRawWithTok) {
        const map = COMMON_PILE_SOURCE_MAP[r.key]
        if (!map) throw new Error(`Unmapped Common Pile Table 4 source "${r.label}"`)
        mixes.push({
          mix_id: `${idPrefix}mix-common-pile-v01-raw-${slugify(r.label)}`,
          corpus_id: 'common-pile-v01',
          version: 'v0.1',
          release_date: '2025-06-05',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.rawTokB,
          share_pct: round3((r.rawTokB / cpRawTotalTok) * 100),
          dedup_state: 'raw',
          epoch_multiplier: 1,
          doc_count_millions: r.rawDocsM,
          raw_size_gb: r.rawGb,
          retention_pct: 100,
          tokenizer_basis: 'comma_v01',
          license_spdx: map.licenseSpdx ?? 'CC-BY-4.0',
          source_id: srcCommonPile,
          notes: `arXiv:2506.05209 Table 4 raw (${r.rawDocsM}M docs, ${r.rawGb} GB; calibrated at ${round3(r.tokPerGb)}B Comma tok/GB).`
        })
      }

      const commaFiltTotal = cp.commaMain.reduce((acc, r) => acc + r.tokensB, 0)
      const commaEffTotal = cp.commaMain.reduce((acc, r) => acc + r.effectiveTokensB, 0)
      for (const cm of cp.commaMain) {
        const map = COMMON_PILE_SOURCE_MAP[cm.key]
        if (!map) throw new Error(`Unmapped Comma v0.1 Main source "${cm.label}"`)
        const t4Key = COMMA_KEY_TO_TABLE4_KEY[cm.key] ?? cm.key
        const t4 = t4ByKey.get(t4Key)
        const byteRetention = t4 && t4.rawGb > 0 ? round2((t4.filteredGb / t4.rawGb) * 100) : null
        const slug = slugify(cm.label)
        const isSplitStack = cm.key === 'stackv2edu' || cm.key === 'stackv2html'
        const stackTotalTok = commaTokByT4Key.get('stackv2') ?? 69.0
        const splitStackGb =
          isSplitStack && t4 ? round2((t4.filteredGb * cm.tokensB) / stackTotalTok) : (t4?.filteredGb ?? null)
        mixes.push(
          {
            mix_id: `${idPrefix}mix-common-pile-comma1t-qf-${slug}`,
            corpus_id: 'common-pile-v01',
            version: 'v0.1-comma-1t',
            release_date: '2025-06-05',
            component_label: cm.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: cm.tokensB,
            share_pct: round3((cm.tokensB / commaFiltTotal) * 100),
            dedup_state: 'quality_filtered',
            epoch_multiplier: 1,
            doc_count_millions: isSplitStack ? null : (t4?.filteredDocsM ?? null),
            raw_size_gb: splitStackGb,
            retention_pct: byteRetention,
            tokenizer_basis: 'comma_v01',
            license_spdx: map.licenseSpdx ?? 'CC-BY-4.0',
            source_id: srcCommaHf,
            notes: `Comma v0.1 filtered pool (${cm.tokensB}B unique tokens of 463.6B total${byteRetention !== null ? `; Table 4 byte retention ${byteRetention}%` : ''}${isSplitStack ? '; filtered GB prorated from Table 4 259.9 GB Stack V2 total' : ''}).`
          },
          {
            mix_id: `${idPrefix}mix-common-pile-comma1t-eff-${slug}`,
            corpus_id: 'common-pile-v01',
            version: 'v0.1-comma-1t',
            release_date: '2025-06-05',
            component_label: cm.label,
            component_source_id: map.componentSourceId,
            field_id: map.fieldId,
            tokens_billions: cm.effectiveTokensB,
            share_pct: round3((cm.effectiveTokensB / commaEffTotal) * 100),
            dedup_state: 'effective_upsampled',
            epoch_multiplier: cm.repeats,
            doc_count_millions: isSplitStack ? null : (t4?.filteredDocsM ?? null),
            raw_size_gb: splitStackGb,
            retention_pct: byteRetention,
            tokenizer_basis: 'comma_v01',
            license_spdx: map.licenseSpdx ?? 'CC-BY-4.0',
            source_id: srcCommaHf,
            notes: `Comma v0.1-1T main training stage: ${cm.tokensB}B x ${cm.repeats}x repeats = ${cm.effectiveTokensB}B effective (Comma-2T doubles all repeats to up to 12x).`
          }
        )
      }

      const coolEffTotal = cp.commaCooldown.reduce((acc, r) => acc + r.effectiveTokensB, 0)
      for (const cc of cp.commaCooldown) {
        const map = COMMON_PILE_SOURCE_MAP[cc.key]
        if (!map) throw new Error(`Unmapped Comma v0.1 Cooldown source "${cc.label}"`)
        mixes.push({
          mix_id: `${idPrefix}mix-common-pile-cooldown-eff-${slugify(cc.label)}`,
          corpus_id: 'common-pile-v01',
          version: 'v0.1-comma-cooldown',
          release_date: '2025-06-05',
          component_label: cc.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: cc.effectiveTokensB,
          share_pct: round3((cc.effectiveTokensB / coolEffTotal) * 100),
          dedup_state: 'effective_upsampled',
          epoch_multiplier: cc.repeats,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'comma_v01',
          license_spdx: map.licenseSpdx ?? 'CC-BY-4.0',
          source_id: srcCommaHf,
          notes: `Comma v0.1-1T cooldown annealing stage (${cc.tokensB}B pool x ${cc.repeats}x = ${cc.effectiveTokensB}B effective of 39.5B total).`
        })
      }

      // 11. Nemotron-CC (arXiv:2412.02595 Tables 2, 3, 4)
      const nemRealTotal = nem.realBuckets.reduce((acc, r) => acc + r.tokensB, 0)
      const nemSynthTotal = nem.syntheticPrompts.reduce((acc, r) => acc + r.tokensB, 0)
      const nemTotal = nemRealTotal + nemSynthTotal
      for (const b of nem.realBuckets) {
        mixes.push({
          mix_id: `${idPrefix}mix-nemotron-cc-v1-qf-real-${slugify(b.quality)}`,
          corpus_id: 'nemotron-cc',
          version: 'v1.0',
          release_date: '2024-12-03',
          component_label: `Common Crawl Real — ${b.quality} Quality (Buckets ${b.buckets})`,
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: b.tokensB,
          share_pct: round3((b.tokensB / nemTotal) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'nemotron',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes: `arXiv:2412.02595 Table 2: Globally fuzzy-deduplicated real Common Crawl tokens (${b.tokensB}B of ${nemRealTotal}B real total).`
        })
      }
      for (const p of nem.syntheticPrompts) {
        const label = `Synthetic Rewrite (${p.tier} Source) — ${p.prompt}`
        mixes.push({
          mix_id: `${idPrefix}mix-nemotron-cc-v1-qf-synth-${slugify(`${p.tier}-${p.prompt}`)}`,
          corpus_id: 'nemotron-cc',
          version: 'v1.0',
          release_date: '2024-12-03',
          component_label: label,
          component_source_id: 'src/synthetic-textbooks-distill',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: p.tokensB,
          share_pct: round3((p.tokensB / nemTotal) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'nemotron',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes: `arXiv:2412.02595 Table 3: Wave 2 LLM synthetic rewrite tokens (${p.tokensB}B of ${round2(nemSynthTotal)}B synthetic total = ${round2((nemSynthTotal / nemTotal) * 100)}% of Nemotron-CC).`
        })
      }

      // Nemotron-CC-HQ (1.1T = 0.6T real + 0.5T synthetic, Table 4)
      const nemHqTotalB = nemHq.totalT * 1000
      mixes.push(
        {
          mix_id: `${idPrefix}mix-nemotron-cc-hq-qf-real`,
          corpus_id: 'nemotron-cc',
          version: 'v1.0-hq',
          release_date: '2024-12-03',
          component_label: 'Nemotron-CC-HQ Globally Unique Real Common Crawl',
          component_source_id: 'src/common-crawl',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemHq.uniqueT * 1000,
          share_pct: round3(((nemHq.uniqueT * 1000) / nemHqTotalB) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'nemotron',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes: 'arXiv:2412.02595 Table 4: High-quality subset real component (600B globally unique real tokens).'
        },
        {
          mix_id: `${idPrefix}mix-nemotron-cc-hq-qf-synthetic`,
          corpus_id: 'nemotron-cc',
          version: 'v1.0-hq',
          release_date: '2024-12-03',
          component_label: 'Nemotron-CC-HQ Synthetic LLM Rewrites',
          component_source_id: 'src/synthetic-textbooks-distill',
          field_id: 'field/general-multidisciplinary',
          tokens_billions: nemHq.syntheticT * 1000,
          share_pct: round3(((nemHq.syntheticT * 1000) / nemHqTotalB) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'nemotron',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcNemotron,
          notes:
            'arXiv:2412.02595 Table 4: High-quality subset synthetic component (500B synthetic rewrite tokens = 45.45% of HQ mix).'
        }
      )

      // 12. OLMo 2 1124 Mix & Dolmino Mid-Training (arXiv:2501.00656 Tables 4, 5, 13)
      const olmo2 = parseOlmo2Html(olmo2Res.text())
      const olmoPreTotal = olmo2.pretrain.reduce((acc, r) => acc + r.tokensB, 0)
      for (const r of olmo2.pretrain) {
        const map = mapOlmo2Component(r.label, r.category)
        mixes.push({
          mix_id: `${idPrefix}mix-olmo2-pretrain-qf-${slugify(r.label.split(' ')[0] ?? r.label)}`,
          corpus_id: 'olmo2-dolmino',
          version: 'olmo2-1124-pretrain',
          release_date: '2024-12-31',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.tokensB,
          share_pct: round3((r.tokensB / olmoPreTotal) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: r.docsM,
          raw_size_gb: r.bytesGb,
          retention_pct: null,
          tokenizer_basis: 'olmo2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcOlmo2,
          notes: `arXiv:2501.00656 Table 4 (${r.category}): ${r.tokensB}B tokens, ${r.bytesGb} GB, ${r.docsM}M docs.`
        })
      }

      const dolminoPoolTotal = olmo2.dolminoPool.reduce((acc, r) => acc + r.tokensB, 0)
      for (const r of olmo2.dolminoPool) {
        const map = mapOlmo2Component(r.label, r.category)
        const cleanLabel = r.label
          .replace(/\\text\{[^}]+\}|\\geqslant/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        mixes.push({
          mix_id: `${idPrefix}mix-dolmino-pool-qf-${slugify(cleanLabel).slice(0, 40)}`,
          corpus_id: 'olmo2-dolmino',
          version: 'dolmino-1124-pool',
          release_date: '2024-12-31',
          component_label: cleanLabel,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: r.tokensB,
          share_pct: round3((r.tokensB / dolminoPoolTotal) * 100),
          dedup_state: 'quality_filtered',
          epoch_multiplier: 1,
          doc_count_millions: r.docsM,
          raw_size_gb: r.bytesGb,
          retention_pct: null,
          tokenizer_basis: 'olmo2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcOlmo2,
          notes: `arXiv:2501.00656 Table 5 Dolmino mid-training pool (${r.category}): ${r.tokensB}B tokens, ${r.docsM}M docs.`
        })
      }

      for (const r of olmo2.dolmino300B) {
        const map = mapOlmo2Component(r.label, '')
        const effTokensB = round3((300 * r.mixPct) / 100)
        const epochMult = round3(r.sourcePct / 100)
        mixes.push({
          mix_id: `${idPrefix}mix-dolmino-300b-eff-${slugify(r.label)}`,
          corpus_id: 'olmo2-dolmino',
          version: 'dolmino-1124-300b',
          release_date: '2024-12-31',
          component_label: r.label,
          component_source_id: map.componentSourceId,
          field_id: map.fieldId,
          tokens_billions: effTokensB,
          share_pct: r.mixPct,
          dedup_state: 'effective_upsampled',
          epoch_multiplier: epochMult,
          doc_count_millions: null,
          raw_size_gb: null,
          retention_pct: null,
          tokenizer_basis: 'olmo2',
          license_spdx: 'ODC-BY-1.0',
          source_id: srcOlmo2,
          notes: `arXiv:2501.00656 Table 13 Dolmino 300B annealing stage: ${r.poolTokensB}B pool sampled at ${r.sourcePct}% (${epochMult}x) -> ${r.mixPct}% of 300B.`
        })
      }

      // Emit 12 new PrimarySource records (reusing existing src-arxiv-2501-00656 for OLMo 2)
      const sources: PrimarySource[] = [
        {
          source_id: srcPile,
          source_kind: 'paper',
          title: 'The Pile: An 800GB Dataset of Diverse Text for Language Modeling (arXiv:2101.00027)',
          authors_or_org: 'Leo Gao, Stella Biderman, Sid Black et al. (EleutherAI)',
          published_at: '2020-12-31',
          captured_at: pileRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2101.00027',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'metadata_only',
          content_sha256: pileRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcRedPajama,
          source_kind: 'paper',
          title: 'RedPajama: an Open Dataset for Training Large Language Models (arXiv:2411.12372)',
          authors_or_org: 'Maurice Weber, Daniel Fu, Quentin Anthony et al. (Together AI / ETH Zurich)',
          published_at: '2024-11-19',
          captured_at: rpPaperRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2411.12372',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'metadata_only',
          content_sha256: rpPaperRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcRedPajamaV1Hf,
          source_kind: 'dataset',
          title: 'RedPajama-Data-1T Hugging Face Dataset Card (togethercomputer/RedPajama-Data-1T)',
          authors_or_org: 'Together Computer (Together AI)',
          published_at: '2023-04-17',
          captured_at: rp1HfRes.fetchedAt,
          canonical_url: 'https://huggingface.co/datasets/togethercomputer/RedPajama-Data-1T',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'metadata_only',
          content_sha256: rp1HfRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcPes2o,
          source_kind: 'dataset',
          title: 'peS2o (Pretraining Efficiently on S2ORC) v2 Dataset Card (allenai/peS2o)',
          authors_or_org: 'Luca Soldaini and Kyle Lo (Allen Institute for AI)',
          published_at: '2023-06-01',
          captured_at: pes2oRes.fetchedAt,
          canonical_url: 'https://huggingface.co/datasets/allenai/peS2o',
          wayback_url: null,
          license_spdx: 'ODC-BY-1.0',
          storage_mode: 'metadata_only',
          content_sha256: pes2oRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcDolmaPaper,
          source_kind: 'paper',
          title:
            'Dolma: an Open Corpus of Three Trillion Tokens for Language Model Pretraining Research (arXiv:2402.00159)',
          authors_or_org: 'Luca Soldaini, Rodney Kinney, Akshita Bhagia et al. (Allen Institute for AI)',
          published_at: '2024-02-01',
          captured_at: dolmaPaperRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2402.00159',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: dolmaPaperRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcDolmaHf,
          source_kind: 'dataset',
          title: 'Dolma v1.7 Hugging Face Dataset Card & Summary Statistics (allenai/dolma)',
          authors_or_org: 'Allen Institute for AI (Ai2)',
          published_at: '2024-04-15',
          captured_at: dolmaHfRes.fetchedAt,
          canonical_url: 'https://huggingface.co/datasets/allenai/dolma',
          wayback_url: null,
          license_spdx: 'ODC-BY-1.0',
          storage_mode: 'metadata_only',
          content_sha256: dolmaHfRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcStack2,
          source_kind: 'paper',
          title: 'StarCoder 2 and The Stack v2: The Next Generation (arXiv:2402.19173)',
          authors_or_org: 'Anton Lozhkov, Raymond Li, Loubna Ben Allal et al. (BigCode / ServiceNow / Hugging Face)',
          published_at: '2024-02-28',
          captured_at: stack2Res.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2402.19173',
          wayback_url: null,
          license_spdx: 'arXiv-Non-Exclusive-Distribution',
          storage_mode: 'metadata_only',
          content_sha256: stack2Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcFineWeb,
          source_kind: 'paper',
          title: 'The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale (arXiv:2406.17557)',
          authors_or_org: 'Guilherme Penedo, Hynek Kydlicek, Loubna Ben Allal et al. (Hugging Face)',
          published_at: '2024-06-25',
          captured_at: finewebRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2406.17557',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: finewebRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcDclm,
          source_kind: 'paper',
          title:
            'DataComp-LM: In search of the next generation of training sets for language models (arXiv:2406.11794)',
          authors_or_org: 'Jeffrey Li, Alex Fang, Georgios Smyrnis et al. (Apple / Ai2 / UW / Toyota Research)',
          published_at: '2024-06-17',
          captured_at: dclmRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2406.11794',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: dclmRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcCommonPile,
          source_kind: 'paper',
          title: 'The Common Pile v0.1: An 8TB Dataset of Public Domain and Openly Licensed Text (arXiv:2506.05209)',
          authors_or_org: 'Nikhil Kandpal, Brian Lester, Colin Raffel et al. (EleutherAI / Toronto / Vector)',
          published_at: '2025-06-05',
          captured_at: commonPileRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2506.05209',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: commonPileRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcCommaHf,
          source_kind: 'dataset',
          title: 'Comma v0.1 Training Dataset Mixing Rates & Token Counts (common-pile/comma_v0.1_training_dataset)',
          authors_or_org: 'Common Pile / EleutherAI',
          published_at: '2025-06-05',
          captured_at: commaHfRes.fetchedAt,
          canonical_url: 'https://huggingface.co/datasets/common-pile/comma_v0.1_training_dataset',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: commaHfRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcNemotron,
          source_kind: 'paper',
          title:
            'Nemotron-CC: Transforming Common Crawl into a Refined Long-Horizon Pretraining Dataset (arXiv:2412.02595)',
          authors_or_org: 'Dan Su, Kezhi Kong, Ying Lin et al. (NVIDIA)',
          published_at: '2024-12-03',
          captured_at: nemotronRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2412.02595',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: nemotronRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Wave 1A expansion: 11 additional landmark open pretraining corpora (total 23 corpora)
      const expanded = await ingestExpandedOpenCorpora(ctx, headers)
      sources.push(...expanded.sources)
      mixes.push(...expanded.mixes)

      // PRISMA log: 24 zero-auth documents fetched + 4 gated HF repos (the-stack-v2, ROOTS, starcoderdata, SlimPajama) replaced by open arXiv HTML papers
      const totalGated = 1 + expanded.gatedExcludedCount
      ctx.prisma.recordIdentified(mixes.length + totalGated)
      ctx.prisma.recordScreened(mixes.length + totalGated)
      ctx.prisma.recordExcluded('gated_dataset_card_replaced_by_open_arxiv_paper', totalGated)
      ctx.prisma.recordIncluded(mixes.length)

      return {
        tables: {
          sources,
          open_corpus_mixes: mixes
        },
        databasesQueried: ['arxiv-html', 'huggingface-dataset-cards'],
        searchQueryExact:
          '23 reference open pretraining corpora: arXiv HTML (2101.00027, 2303.03915, 2305.06161, 2309.10818, 2402.00159, 2402.19173, 2406.11794, 2406.17557, 2411.12372, 2412.02595, 2501.00656, 2506.05209) + HF READMEs (RedPajama-1T, peS2o, Dolma v1.7, Comma v0.1, C4, RefinedWeb, OpenWebMath, Proof-Pile-2, TxT360, FineMath, FinePDFs, Pleias Common Corpus)'
      }
    }
  }
}

export const openCorporaCardsAdapter: SyncAdapter = createOpenCorporaCardsAdapter()
