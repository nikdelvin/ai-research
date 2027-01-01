import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  AUDITED_SEC_ARCHIVE_FILINGS,
  AUDITED_SEC_FOOTNOTE_OVERLAY,
  buildCompanySnapshotsFromFacts,
  buildCorporateFinancialSnapshotId,
  buildTsmcFy2025Snapshot,
  type CompanyFactsPayload,
  classifyDuration,
  DEFAULT_SEC_EDGAR_USER_AGENT,
  decumulateYtdFlow,
  durationDays,
  extractTotalDebt,
  parseFredExuseuAnnualRates,
  resolveSecUserAgent,
  SEC_EDGAR_COMPANIES,
  secEdgarAdapter,
  verifyFootnoteAnchorsAgainstHtml
} from '../src/adapters/sec-edgar.ts'
import { runAdapter } from '../src/index.ts'

describe('SEC EDGAR XBRL adapter (P4.12)', () => {
  test('resolveSecUserAgent falls back cleanly without .env and avoids Akamai-blocked URL format', () => {
    expect(resolveSecUserAgent({})).toBe(DEFAULT_SEC_EDGAR_USER_AGENT)
    expect(DEFAULT_SEC_EDGAR_USER_AGENT).not.toContain('https://')
    expect(resolveSecUserAgent({ SEC_EDGAR_USER_AGENT: 'CustomLab/1.0 (ops@example.org)' })).toBe(
      'CustomLab/1.0 (ops@example.org)'
    )
  })

  test('durationDays and classifyDuration isolate standalone quarters from 6M/9M YTD and 364d TTM', () => {
    expect(classifyDuration(durationDays('2026-07-01', '2026-09-30'))).toBe('quarterly')
    expect(classifyDuration(durationDays('2026-01-01', '2026-06-30'))).toBe('ytd_6m')
    expect(classifyDuration(durationDays('2026-01-01', '2026-09-30'))).toBe('ytd_9m')
    expect(classifyDuration(durationDays('2025-10-01', '2026-09-30'))).toBe('annual')
    expect(classifyDuration(durationDays('2026-01-01', '2026-01-15'))).toBeNull()
  })

  test('decumulateYtdFlow computes standalone Q2 and Q3 while rejecting Amazon 364d TTM facts', () => {
    const amznCapexFacts = [
      { start: '2025-04-01', end: '2026-03-31', val: 151e9, form: '10-Q', filed: '2026-04-30' },
      { start: '2026-01-01', end: '2026-03-31', val: 44.2e9, form: '10-Q', filed: '2026-04-30' },
      { start: '2025-07-01', end: '2026-06-30', val: 173.03e9, form: '10-Q', filed: '2026-07-31' },
      { start: '2026-01-01', end: '2026-06-30', val: 98.41e9, form: '10-Q', filed: '2026-07-31' },
      { start: '2025-10-01', end: '2026-09-30', val: 215.19e9, form: '10-Q', filed: '2026-10-30' },
      { start: '2026-01-01', end: '2026-09-30', val: 175.67e9, form: '10-Q', filed: '2026-10-30' }
    ]
    const q2 = decumulateYtdFlow('2026-06-30', amznCapexFacts)
    const q3 = decumulateYtdFlow('2026-09-30', amznCapexFacts)
    expect(q2?.start).toBe('2026-04-01')
    expect(Math.abs((q2?.val ?? 0) - 54.21e9)).toBeLessThan(1e6)
    expect(q3?.start).toBe('2026-07-01')
    expect(Math.abs((q3?.val ?? 0) - 77.26e9)).toBeLessThan(1e6)

    // Only a 364d TTM fact present -> MUST return null (never leak TTM into 10-Q)
    const ttmOnly = [{ start: '2025-10-01', end: '2026-09-30', val: 215.19e9, form: '10-Q', filed: '2026-10-30' }]
    expect(decumulateYtdFlow('2026-09-30', ttmOnly)).toBeNull()
  })

  test('extractTotalDebt handles Oracle tag switch and ignores 2199-12-31 sentinels', () => {
    const oraclePayload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          DebtLongtermAndShorttermCombinedAmount: {
            units: { USD: [{ end: '2026-05-31', val: 129.54e9, filed: '2026-06-22' }] }
          },
          LongTermNotesAndLoans: {
            units: {
              USD: [
                { end: '2026-11-30', val: 124.93e9, filed: '2026-12-15' },
                { end: '2199-12-31', val: 999e9, filed: '2026-12-15' }
              ]
            }
          },
          NotesPayableCurrent: {
            units: { USD: [{ end: '2026-11-30', val: 9.92e9, filed: '2026-12-15' }] }
          }
        }
      }
    }
    expect(extractTotalDebt(oraclePayload, 'oracle', 'us-gaap', 'USD', '2026-05-31')).toBe(129.54e9)
    expect(extractTotalDebt(oraclePayload, 'oracle', 'us-gaap', 'USD', '2026-11-30')).toBe(134.85e9)
    expect(extractTotalDebt(oraclePayload, 'oracle', 'us-gaap', 'USD', '2199-12-31')).toBeNull()
  })

  test('Meta Note 4/5 overlay prevents double-counting $18.48B VIE leases inside $355.73B uncommenced', () => {
    const metaQ3 = AUDITED_SEC_FOOTNOTE_OVERLAY['meta-ai|0001628280-26-066773']
    expect(metaQ3?.uncommencedLeaseUsdB).toBe(355.73)
    expect(metaQ3?.unconsolidatedVieRvgUsdB).toBe(45.196)
    // 45.196 = 3.703 future funding + 41.493 max RVG (excludes 18.476 lease commitments + 4.732 on-BS equity)
    expect(Math.abs((metaQ3?.unconsolidatedVieRvgUsdB ?? 0) - (3.703 + 41.493))).toBeLessThan(0.001)
    expect((metaQ3?.uncommencedLeaseUsdB ?? 0) + (metaQ3?.unconsolidatedVieRvgUsdB ?? 0)).toBeCloseTo(400.926, 3)
  })

  test('verifyFootnoteAnchorsAgainstHtml passes on verbatim text and throws on missing needle', () => {
    const html = '<p>Total obligations were approximately $&nbsp;355.73&#160;billion.</p>'
    expect(() => verifyFootnoteAnchorsAgainstHtml('meta-test', html, ['355.73 billion'])).not.toThrow()
    expect(() => verifyFootnoteAnchorsAgainstHtml('meta-test', html, ['999.99 billion'])).toThrow(
      'Footnote anchor verification failed'
    )
  })

  test('FPI 20-F handling: FRED EUR/USD parser, ASML EUR conversion, and TSMC FY2025 supplement', () => {
    const rates = parseFredExuseuAnnualRates(
      ['observation_date,EXUSEU', '2025-01-01,1.04', '2025-02-01,1.16', '2025-03-01,.'].join('\n')
    )
    expect(rates['2025']).toBeCloseTo(1 / 1.1, 3)

    const asmlCfg = SEC_EDGAR_COMPANIES.find((c) => c.orgId === 'asml')
    expect(asmlCfg).toBeDefined()
    const asmlRes = buildCompanySnapshotsFromFacts(
      asmlCfg as NonNullable<typeof asmlCfg>,
      {
        facts: {
          'us-gaap': {
            RevenueFromContractWithCustomerExcludingAssessedTax: {
              units: { EUR: [{ start: '2025-01-01', end: '2025-12-31', val: 32.667e9, filed: '2026-02-25' }] }
            },
            PaymentsToAcquirePropertyPlantAndEquipment: {
              units: { EUR: [{ start: '2025-01-01', end: '2025-12-31', val: 1.574e9, filed: '2026-02-25' }] }
            },
            NetCashProvidedByUsedInOperatingActivities: {
              units: { EUR: [{ start: '2025-01-01', end: '2025-12-31', val: 12.659e9, filed: '2026-02-25' }] }
            }
          }
        }
      },
      [
        {
          form: '20-F',
          periodKind: 'annual',
          reportDate: '2025-12-31',
          filingDate: '2026-02-25',
          accessionNumber: '0001628280-26-011378',
          primaryDocument: 'asml-20251231.htm',
          fiscalPeriod: 'FY2025',
          fiscalYear: 2025
        }
      ],
      { '2025': 0.885 },
      'src-sec-edgar-companyfacts-asml'
    )
    expect(asmlRes.snapshots).toHaveLength(1)
    expect(asmlRes.snapshots[0]?.reporting_currency).toBe('EUR')
    expect(asmlRes.snapshots[0]?.fx_rate_to_usd).toBe(0.885)
    expect(asmlRes.snapshots[0]?.total_revenue_usd_b).toBeCloseTo(32.667 / 0.885, 2)
    expect(asmlRes.snapshots[0]?.top_customers_count_disclosed).toBe(4)
    expect(asmlRes.snapshots[0]?.top_customers_revenue_share_pct).toBe(61.2)

    const tsmc25 = buildTsmcFy2025Snapshot()
    expect(tsmc25.snapshot_id).toBe(buildCorporateFinancialSnapshotId('tsmc', 'FY2025', '20-F'))
    expect(tsmc25.reporting_currency).toBe('TWD')
    expect(tsmc25.fx_rate_to_usd).toBe(31.37)
    expect(tsmc25.total_revenue_usd_b).toBeCloseTo(121.423, 2)
    expect(
      Math.abs(
        (tsmc25.free_cash_flow_usd_b ?? 0) - ((tsmc25.operating_cash_flow_usd_b ?? 0) - (tsmc25.capex_usd_b ?? 0))
      )
    ).toBeLessThan(0.01)
  })

  test('0-diff append_only offline replay across mock SEC EDGAR & FRED endpoints', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-sec-replay-'))
    try {
      const regDir = join(tmp, 'data', 'registries')
      const obsDir = join(tmp, 'data', 'observations')
      const macroDir = join(tmp, 'data', 'macro')
      const auditDir = join(tmp, 'data', 'audits')
      for (const d of [regDir, obsDir, macroDir, auditDir]) {
        const fs = await import('node:fs')
        fs.mkdirSync(d, { recursive: true })
      }
      writeFileSync(join(regDir, 'aliases.yaml'), '[]\n')
      writeFileSync(join(obsDir, 'sources.jsonl'), '')
      writeFileSync(join(macroDir, 'corporate-financials.jsonl'), '')
      writeFileSync(join(auditDir, 'prisma-logs.jsonl'), '')

      const htmlBodies = new Map<string, string>(
        AUDITED_SEC_ARCHIVE_FILINGS.map((s) => [s.url, `<html><body>${s.requiredSubstrings.join(' | ')}</body></html>`])
      )
      const mockFetch = (async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('fredgraph.csv')) {
          return new Response('observation_date,EXUSEU\n2025-01-01,1.1299\n2024-01-01,1.0818\n', { status: 200 })
        }
        const html = htmlBodies.get(url)
        if (html !== undefined) {
          return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        if (url.includes('/submissions/')) {
          return new Response(
            JSON.stringify({
              filings: {
                recent: { form: [], reportDate: [], filingDate: [], accessionNumber: [], primaryDocument: [] }
              }
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            }
          )
        }
        return new Response(JSON.stringify({ facts: {} }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }) as unknown as typeof fetch

      const first = await runAdapter(secEdgarAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        dryRun: false,
        cacheDir: join(tmp, '.cache', 'raw'),
        stagingBaseDir: join(tmp, 'staging'),
        env: {},
        fetchFn: mockFetch
      })
      expect(first.status).toBe('completed')
      if (first.status !== 'completed') return
      expect(first.staged.manifest.tables.find((t) => t.table === 'corporate_financials')?.added).toBe(1) // TSMC FY2025 supplement

      // Write canonical tables from first run and replay strictly offline -> 0 diffs, 0 conflicts
      const fs = await import('node:fs')
      const runDir = join(tmp, first.staged.manifest.stagingDir)
      const cfJsonl = fs.readFileSync(join(runDir, 'tables', 'corporate_financials.jsonl'), 'utf-8')
      const srcJsonl = fs.readFileSync(join(runDir, 'tables', 'sources.jsonl'), 'utf-8')
      writeFileSync(join(macroDir, 'corporate-financials.jsonl'), cfJsonl)
      writeFileSync(join(obsDir, 'sources.jsonl'), srcJsonl)

      const replay = await runAdapter(secEdgarAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        cacheDir: join(tmp, '.cache', 'raw'),
        stagingBaseDir: join(tmp, 'staging'),
        env: {}
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      const cfReplay = replay.staged.manifest.tables.find((t) => t.table === 'corporate_financials')
      const srcReplay = replay.staged.manifest.tables.find((t) => t.table === 'sources')
      expect(cfReplay?.added).toBe(0)
      expect(cfReplay?.updated).toBe(0)
      expect(cfReplay?.conflicts).toBe(0)
      expect(srcReplay?.added).toBe(0)
      expect(srcReplay?.updated).toBe(0)
      expect(srcReplay?.conflicts).toBe(0)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
