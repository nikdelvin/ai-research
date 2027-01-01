import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  buildSaasCompanySnapshotsFromFacts,
  classifySaasEra,
  deriveCalendarQuarter,
  matchPriorYearEnd,
  SAAS_EDGAR_COMPANIES,
  saasEdgarPanelAdapter
} from '../src/adapters/saas-edgar-panel.ts'
import type { CompanyFactsPayload } from '../src/adapters/sec-edgar.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeCfg = (orgId: string) => {
  const found = SAAS_EDGAR_COMPANIES.find((c) => c.orgId === orgId)
  if (!found) throw new Error(`Missing config for ${orgId}`)
  return found
}

describe('saas-edgar-panel adapter (P11.01)', () => {
  test('contains 40 stratified issuers including 15 roadmap bellwethers, 4 desktop controls, and 5 exited/acquired controls', () => {
    expect(SAAS_EDGAR_COMPANIES.length).toBe(40)
    const tickers = new Set(SAAS_EDGAR_COMPANIES.map((c) => c.ticker))
    for (const t of [
      'CRM',
      'ADBE',
      'WDAY',
      'NOW',
      'TEAM',
      'HUBS',
      'SNOW',
      'DDOG',
      'SHOP',
      'ZM',
      'DOCU',
      'ASAN',
      'GTLB',
      'DUOL',
      'CHGG'
    ]) {
      expect(tickers.has(t)).toBe(true)
    }
    expect(SAAS_EDGAR_COMPANIES.filter((c) => c.segment === 'desktop_creative_os_devtools').length).toBe(4)
    expect(SAAS_EDGAR_COMPANIES.filter((c) => c.isExitedControl).length).toBe(5)
    expect(new Set(SAAS_EDGAR_COMPANIES.map((c) => c.cik)).size).toBe(40)
  })

  test('classifySaasEra, deriveCalendarQuarter, and matchPriorYearEnd handle fiscal boundaries and 52/53-week shifts', () => {
    expect(classifySaasEra('2022-01-01', '2022-12-31')).toBe('pre_ai')
    expect(classifySaasEra('2022-02-01', '2023-01-31')).toBe('spanning')
    expect(classifySaasEra('2023-01-01', '2023-12-31')).toBe('ai_era')
    expect(deriveCalendarQuarter('2026-01-31')).toBe('2026-Q1')
    expect(deriveCalendarQuarter('2026-04-30')).toBe('2026-Q2')
    expect(deriveCalendarQuarter('2026-09-30')).toBe('2026-Q3')
    expect(deriveCalendarQuarter('2026-10-31')).toBe('2026-Q4')
    expect(matchPriorYearEnd('2025-11-28', ['2023-12-01', '2024-11-29'])).toBe('2024-11-29')
    expect(matchPriorYearEnd('2025-01-31', ['2022-01-31'])).toBeNull()
  })

  test('bridges multi-tag revenue switches (Shopify, Chegg, CrowdStrike, Adobe) and Adobe software R&D tag', () => {
    const shopifyPayload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: { USD: [{ start: '2022-01-01', end: '2022-12-31', val: 5600e6, form: '10-K', filed: '2023-02-16' }] }
          },
          Revenues: {
            units: { USD: [{ start: '2023-01-01', end: '2023-12-31', val: 7060e6, form: '10-K', filed: '2024-02-13' }] }
          }
        }
      }
    }
    const shop = buildSaasCompanySnapshotsFromFacts(makeCfg('shopify'), shopifyPayload, {}, 'src-p1101-sec-cf-shopify')
    const fy23 = shop.snapshots.find((r) => r.period === '2023')
    expect(fy23?.revenue_usd_m).toBe(7060)
    expect(fy23?.yoy_growth_pct).toBe(26.07)

    const adobePayload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          Revenues: {
            units: {
              USD: [{ start: '2024-11-30', end: '2025-11-28', val: 23769e6, form: '10-K', filed: '2026-01-15' }]
            }
          },
          ResearchAndDevelopmentExpenseSoftwareExcludingAcquiredInProcessCost: {
            units: { USD: [{ start: '2024-11-30', end: '2025-11-28', val: 4294e6, form: '10-K', filed: '2026-01-15' }] }
          }
        }
      }
    }
    const adbe = buildSaasCompanySnapshotsFromFacts(makeCfg('adobe'), adobePayload, {}, 'src-p1101-sec-cf-adobe')
    expect(adbe.snapshots[0]?.rd_pct_revenue).toBe(18.07)

    const crwdPayload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          RevenueFromContractWithCustomerIncludingAssessedTax: {
            units: {
              USD: [{ start: '2024-02-01', end: '2025-01-31', val: 3953.62e6, form: '10-K', filed: '2025-03-10' }]
            }
          }
        }
      }
    }
    const crwd = buildSaasCompanySnapshotsFromFacts(
      makeCfg('crowdstrike'),
      crwdPayload,
      {},
      'src-p1101-sec-cf-crowdstrike'
    )
    expect(crwd.snapshots[0]?.revenue_usd_m).toBe(3953.62)

    const chggPayload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          RevenueFromContractWithCustomerIncludingAssessedTax: {
            units: {
              USD: [{ start: '2019-01-01', end: '2019-12-31', val: 410.93e6, form: '10-K', filed: '2020-02-24' }]
            }
          },
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: {
              USD: [{ start: '2020-01-01', end: '2020-12-31', val: 644.34e6, form: '10-K', filed: '2021-02-22' }]
            }
          }
        }
      }
    }
    const chgg = buildSaasCompanySnapshotsFromFacts(makeCfg('chegg'), chggPayload, {}, 'src-p1101-sec-cf-chegg')
    expect(chgg.snapshots.find((r) => r.period === '2020')?.yoy_growth_pct).toBe(56.8)
  })

  test('stitches Atlassian ifrs-full -> us-gaap and computes SAP native EUR ratios with FRED EXUSEU + IFRS CapEx', () => {
    const teamPayload: CompanyFactsPayload = {
      facts: {
        'ifrs-full': {
          RevenueFromContractsWithCustomers: {
            units: {
              USD: [{ start: '2019-07-01', end: '2020-06-30', val: 1614.17e6, form: '20-F', filed: '2020-08-19' }]
            }
          },
          CostOfSales: {
            units: {
              USD: [{ start: '2019-07-01', end: '2020-06-30', val: 268.76e6, form: '20-F', filed: '2020-08-19' }]
            }
          }
        },
        'us-gaap': {
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: {
              USD: [{ start: '2020-07-01', end: '2021-06-30', val: 2089.13e6, form: '10-K', filed: '2021-08-20' }]
            }
          }
        }
      }
    }
    const team = buildSaasCompanySnapshotsFromFacts(makeCfg('atlassian'), teamPayload, {}, 'src-p1101-sec-cf-atlassian')
    expect(team.snapshots.find((r) => r.period === '2020')?.gross_margin_pct).toBe(83.35)
    expect(team.snapshots.find((r) => r.period === '2021')?.yoy_growth_pct).toBe(29.42)

    const sapPayload: CompanyFactsPayload = {
      facts: {
        'ifrs-full': {
          Revenue: {
            units: {
              EUR: [
                { start: '2024-01-01', end: '2024-12-31', val: 34176e6, form: '20-F', filed: '2025-02-27' },
                { start: '2025-01-01', end: '2025-12-31', val: 36800e6, form: '20-F', filed: '2026-02-26' }
              ]
            }
          },
          CashFlowsFromUsedInOperatingActivities: {
            units: { EUR: [{ start: '2025-01-01', end: '2025-12-31', val: 9156e6, form: '20-F', filed: '2026-02-26' }] }
          },
          PurchaseOfPropertyPlantAndEquipmentIntangibleAssetsOtherThanGoodwillInvestmentPropertyAndOtherNoncurrentAssets:
            {
              units: {
                EUR: [{ start: '2025-01-01', end: '2025-12-31', val: 739e6, form: '20-F', filed: '2026-02-26' }]
              }
            }
        }
      }
    }
    const sap = buildSaasCompanySnapshotsFromFacts(
      makeCfg('sap'),
      sapPayload,
      { '2024': 0.9244, '2025': 0.885 },
      'src-p1101-sec-cf-sap'
    )
    const sap25 = sap.snapshots.find((r) => r.period === '2025')
    expect(sap25?.revenue_usd_m).toBeCloseTo(36800 / 0.885, 1)
    expect(sap25?.yoy_growth_pct).toBe(7.68)
    expect(sap25?.fcf_margin_pct).toBe(22.87)
    expect(sap25?.rule_of_40_pct).toBe(30.55)
  })

  test('preserves honest nulls, de-cumulates 10-Q YTD cash flows, and keeps NDR/CAC/EV-NTM null', () => {
    const payload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: {
              USD: [
                { start: '2025-04-01', end: '2025-06-30', val: 100e6, form: '10-Q', filed: '2025-08-01' },
                { start: '2026-04-01', end: '2026-06-30', val: 120e6, form: '10-Q', filed: '2026-08-01' }
              ]
            }
          },
          NetCashProvidedByUsedInOperatingActivities: {
            units: {
              USD: [
                { start: '2026-01-01', end: '2026-03-31', val: 25e6, form: '10-Q', filed: '2026-05-01' },
                { start: '2026-01-01', end: '2026-06-30', val: 61e6, form: '10-Q', filed: '2026-08-01' }
              ]
            }
          },
          PaymentsToAcquirePropertyPlantAndEquipment: {
            units: {
              USD: [
                { start: '2026-01-01', end: '2026-03-31', val: 2e6, form: '10-Q', filed: '2026-05-01' },
                { start: '2026-01-01', end: '2026-06-30', val: 8e6, form: '10-Q', filed: '2026-08-01' }
              ]
            }
          }
        }
      }
    }
    const built = buildSaasCompanySnapshotsFromFacts(makeCfg('workday'), payload, {}, 'src-p1101-sec-cf-workday')
    const q2 = built.snapshots[0]
    expect(q2?.period).toBe('2026-Q2')
    expect(q2?.yoy_growth_pct).toBe(20)
    expect(q2?.gross_margin_pct).toBeNull()
    expect(q2?.fcf_margin_pct).toBe(25) // (36 - 6) / 120
    expect(q2?.rule_of_40_pct).toBe(45)
    expect(q2?.net_dollar_retention_pct).toBeNull()
    expect(q2?.cac_payback_months).toBeNull()
    expect(q2?.ev_ntm_revenue_multiple).toBeNull()
  })

  test('offline replay against merged canonical data produces 0 diffs, 0 conflicts, and 0 schema errors', async () => {
    if (!existsSync(resolve(REPO_ROOT, '.cache/raw'))) return
    const res = await runAdapter(saasEdgarPanelAdapter, {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true
    })
    expect(res.status).toBe('completed')
    if (res.status !== 'completed') return
    expect(res.staged.manifest.prismaWarnings.length).toBe(0)
    for (const t of res.staged.manifest.tables) {
      expect(t.added).toBe(0)
      expect(t.updated).toBe(0)
      expect(t.conflicts).toBe(0)
      expect(t.schemaErrors).toBe(0)
    }
  }, 30_000)
})
