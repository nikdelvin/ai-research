import { describe, expect, it } from 'bun:test'
import { OpenCorpusMixSchema } from '@ai-research/schema'
import {
  extractBalancedTags,
  parseHtmlTableRows,
  parseLtxSpanTableRows,
  parseMarkdownTables,
  parseUnitNumber
} from '../src/adapters/open-corpora-cards.ts'

describe('open-corpora-cards parsers and OpenCorpusMixSchema', () => {
  it('extracts top-level balanced tables without breaking on LaTeXML nested tables', () => {
    const html = `
      <div>
        <table>
          <tr><th>Source</th><th>Tokens</th></tr>
          <tr>
            <td><table><tr><td>StarCoder</td></tr><tr><td>filtered</td></tr></table></td>
            <td>83.0B</td>
          </tr>
          <tr><td>peS2o</td><td>58.6B</td></tr>
        </table>
      </div>
    `
    const tables = extractBalancedTags(html, 'table')
    expect(tables).toHaveLength(1)
    const rows = parseHtmlTableRows(tables[0] ?? '')
    expect(rows).toEqual([
      ['Source', 'Tokens'],
      ['StarCoder filtered', '83.0B'],
      ['peS2o', '58.6B']
    ])
  })

  it('parses LaTeXML span-based ltx_tr / ltx_td tables (OLMo 2 Table 13 style)', () => {
    const html = `
      <figure>
        <span class="ltx_tr">
          <span class="ltx_td">Filtered DCLM</span>
          <span class="ltx_td">752B</span>
          <span class="ltx_td"><span>20.78</span></span>
          <span class="ltx_td"><span>51.9</span></span>
        </span>
        <span class="ltx_tr">
          <span class="ltx_td">Dolmino Math</span>
          <span class="ltx_td">10.7B</span>
          <span class="ltx_td"><span>400</span></span>
          <span class="ltx_td"><span>10.8</span></span>
        </span>
      </figure>
    `
    const rows = parseLtxSpanTableRows(html)
    expect(rows).toEqual([
      ['Filtered DCLM', '752B', '20.78', '51.9'],
      ['Dolmino Math', '10.7B', '400', '10.8']
    ])
  })

  it('parses Markdown tables from Hugging Face dataset cards', () => {
    const md = [
      '# Dataset',
      '| Source | Tokens (B) | Repeats | Effective (B) |',
      '|--------|------------|---------|---------------|',
      '| peS2o  | 43.3       | 6       | 260.0         |',
      '| uspto  | 157.4      | 0.25    | 39.4          |'
    ].join('\n')
    const tables = parseMarkdownTables(md)
    expect(tables).toHaveLength(1)
    expect(tables[0]).toEqual([
      ['Source', 'Tokens (B)', 'Repeats', 'Effective (B)'],
      ['peS2o', '43.3', '6', '260.0'],
      ['uspto', '157.4', '0.25', '39.4']
    ])
  })

  it('normalizes unit-suffixed numbers cleanly across B, M, and GB targets', () => {
    expect(parseUnitNumber('3.71T', 'B')).toBeCloseTo(3710, 4)
    expect(parseUnitNumber('230M', 'B')).toBeCloseTo(0.23, 4)
    expect(parseUnitNumber('2.95B', 'M')).toBeCloseTo(2950, 4)
    expect(parseUnitNumber('220K', 'M')).toBeCloseTo(0.22, 4)
    expect(parseUnitNumber('21.32T', 'GB')).toBeCloseTo(21320, 4)
    expect(parseUnitNumber('100 GiB', 'GB')).toBeCloseTo(107.3741824, 4)
  })

  it('validates extended OpenCorpusMixSchema and rejects out-of-range retention or non-positive epochs', () => {
    const valid = OpenCorpusMixSchema.parse({
      mix_id: 'mix-common-pile-comma1t-eff-pes2o',
      corpus_id: 'common-pile-v01',
      version: 'v0.1-comma-1t',
      release_date: '2025-06-05',
      component_label: 'peS2o',
      component_source_id: 'src/s2orc-pes2o',
      field_id: 'field/general-multidisciplinary',
      tokens_billions: 260.0,
      share_pct: 25.135,
      dedup_state: 'effective_upsampled',
      epoch_multiplier: 6,
      doc_count_millions: 6.117,
      raw_size_gb: 182.6,
      retention_pct: 97.02,
      tokenizer_basis: 'comma_v01',
      license_spdx: 'CC-BY-4.0',
      source_id: 'src-hf-dataset-common-pile-comma-v01',
      notes: '6x upsampled open academic text'
    })
    expect(valid.epoch_multiplier).toBe(6)
    expect(valid.retention_pct).toBe(97.02)

    expect(() =>
      OpenCorpusMixSchema.parse({
        ...valid,
        retention_pct: 105
      })
    ).toThrow()

    expect(() =>
      OpenCorpusMixSchema.parse({
        ...valid,
        epoch_multiplier: 0
      })
    ).toThrow()
  })
})
