import { describe, expect, test } from 'bun:test'
import {
  computeGaapImpliedCacPaybackMonths,
  computeYahooSecEnterpriseValue,
  extractPricingPivotMetadata,
  PRICING_PIVOT_SPECS,
  parseBenchmarkitMetrics,
  parseBvpCompaniesNextData,
  parseKeybancSapphireSurvey,
  parseSec10kNdrDisclosures,
  SEC_NDR_ISSUER_RULES,
  YAHOO_SYMBOL_OVERRIDES
} from '../src/adapters/saas-benchmarks-pivots.ts'

describe('saas-benchmarks-pivots pure helpers (P11.02)', () => {
  test('parseBvpCompaniesNextData computes median/mean EV/NTM, Rule-of-40, Rule-of-X & filters non-economic outliers', () => {
    const payload = {
      props: {
        pageProps: {
          capIq: [
            {
              symbol: 'NASDAQ:ADBE',
              name: 'Adobe',
              evForwardRevenue: 3.0,
              evAnnualizedRevenue: 3.2,
              efficiency: 50,
              revenueGrowthRate: 10,
              grossMargin: 88,
              ltmFcfMargin: 40,
              salesMarketingRevenue: 27,
              researchAndDevelopmentRevenue: 18
            },
            {
              symbol: 'NYSE:CRM',
              name: 'Salesforce',
              evForwardRevenue: 5.0,
              evAnnualizedRevenue: 5.4,
              revenueGrowthRate: 12,
              grossMargin: 77,
              ltmFcfMargin: 32,
              salesMarketingRevenue: 35,
              researchAndDevelopmentRevenue: 15
            },
            {
              symbol: 'NASDAQ:OUT',
              name: 'Outlier',
              evForwardRevenue: 999,
              revenueGrowthRate: 5,
              ltmFcfMargin: 10
            }
          ]
        }
      }
    }
    const html = `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(payload)}</script></html>`
    const parsed = parseBvpCompaniesNextData(html)
    expect(parsed.count).toBe(3)
    expect(parsed.medianEvForwardRevenue).toBe(4)
    expect(parsed.meanEvForwardRevenue).toBe(4)
    expect(parsed.medianEfficiency).toBe(44)
    expect(parsed.medianRuleOfX).toBe(56)
  })

  test('parseSec10kNdrDisclosures distinguishes exact disclosures from qualitative bands, threshold caps, and retired filings', () => {
    const getRule = (orgId: string) => {
      const rule = SEC_NDR_ISSUER_RULES.find((r) => r.orgId === orgId)
      if (!rule) throw new Error(`Missing NDR rule for ${orgId}`)
      return rule
    }
    const snowRule = getRule('snowflake')
    const snow = parseSec10kNdrDisclosures(
      '<p>Our net revenue retention rate was 125% and 126% as of January 31, 2026 and 2025, respectively.</p>',
      snowRule
    )
    expect(snow.disclosureStatus).toBe('exact_disclosed')
    expect(snow.valuePct).toBe(125)
    expect(snow.seriesPct).toEqual([125, 126])

    const figRule = getRule('figma')
    const fig = parseSec10kNdrDisclosures(
      '<tr><td>Net Dollar Retention Rate</td><td>136 %</td><td>134 %</td><td>122 %</td></tr>',
      figRule
    )
    expect(fig.disclosureStatus).toBe('exact_disclosed')
    expect(fig.seriesPct).toEqual([136, 134, 122])

    const gtlbRule = getRule('gitlab')
    const gtlbCap = parseSec10kNdrDisclosures(
      '<p>Our Dollar-Based Net Retention Rate exceeded 130% in every quarter.</p>',
      gtlbRule
    )
    expect(gtlbCap.disclosureStatus).toBe('qualitative_or_threshold')
    expect(gtlbCap.valuePct).toBeNull()

    const ddogRule = getRule('datadog')
    const ddog = parseSec10kNdrDisclosures('<p>Our dollar-based net retention rate was about 120%.</p>', ddogRule)
    expect(ddog.disclosureStatus).toBe('qualitative_or_threshold')
    expect(ddog.valuePct).toBeNull()

    const docuRule = getRule('docusign')
    const docu = parseSec10kNdrDisclosures('<p>Our net dollar retention rate was 102%.</p>', docuRule)
    expect(docu.disclosureStatus).toBe('retired_from_10k')
    expect(docu.valuePct).toBeNull()
  })

  test('computeGaapImpliedCacPaybackMonths returns exact months when growing and null on contraction or missing GM', () => {
    // 40% S&M, 25% YoY growth => ΔRev/Rev = 0.20, 80% GM => 0.40 / (0.20 * 0.80) * 12 = 30.0
    expect(computeGaapImpliedCacPaybackMonths(40, 25, 80)).toBe(30)
    expect(computeGaapImpliedCacPaybackMonths(40, -5, 80)).toBeNull()
    expect(computeGaapImpliedCacPaybackMonths(40, 0, 80)).toBeNull()
    expect(computeGaapImpliedCacPaybackMonths(40, 25, null)).toBeNull()
    expect(computeGaapImpliedCacPaybackMonths(40, 25, 0)).toBeNull()
  })

  test('computeYahooSecEnterpriseValue computes USD millions EV cleanly and maps zoominfo ZI -> GTM', () => {
    expect(YAHOO_SYMBOL_OVERRIDES.zoominfo).toBe('GTM')
    // $100 * 50M shares = $5,000M mcap + $1,000M debt - $500M cash = $5,500M
    expect(computeYahooSecEnterpriseValue(100, 50_000_000, 1000, 500)).toBe(5500)
    expect(computeYahooSecEnterpriseValue(null, 50_000_000, 1000, 500)).toBeNull()
    expect(computeYahooSecEnterpriseValue(1, 100_000, 0, 500)).toBeNull()
  })

  test('parseKeybancSapphireSurvey, parseBenchmarkitMetrics & extractPricingPivotMetadata handle real phrasing', () => {
    const kb14 = parseKeybancSapphireSurvey(
      '<p>ARR growth decelerated from 35% in 2022 to 26% in 2023. Net Revenue Retention declined from 108% in 2022 to 104% in 2023. median ~23-month customer acquisition cost (CAC) payback period in 2022. ~6x Next Twelve month revenue.</p>',
      2023
    )
    expect(kb14.arrGrowthPct).toBe(26)
    expect(kb14.nrrPct).toBe(104)
    expect(kb14.cacPaybackMonths).toBe(23)
    expect(kb14.publicEvNtmMultiple).toBe(6)

    const bmi25 = parseBenchmarkitMetrics(
      '<p>median of 26% while the top growth quartile decreased. NRR at 101% highlights. New CAC Ratio increased by 14% in 2024. CAC Payback Period has increased 12.5% since 2022. R&D (34% median). median benchmark of 77%.</p>',
      2025
    )
    expect(bmi25.medianGrowthPct).toBe(26)
    expect(bmi25.medianNrrPct).toBe(101)
    expect(bmi25.newCacRatioIncreasePct).toBe(14)
    expect(bmi25.cacPaybackIncreasePct).toBe(12.5)
    expect(bmi25.medianRdPct).toBe(34)
    expect(bmi25.medianGrossMarginPct).toBe(77)

    const meta = extractPricingPivotMetadata(
      '<html><head><link rel="canonical" href="https://www.salesforce.com/news/press-releases/2025/05/15/agentforce-flexible-pricing-news/"></head><body><p>' +
        'Salesforce Agentforce Flex Credits pricing $500 per 100,000 credits ($0.10 per action). '.repeat(10) +
        '</p></body></html>',
      /\$0\.10/i,
      'https://www.salesforce.com/news/press-releases/2025/05/15/agentforce-flexible-pricing-news/'
    )
    expect(meta.matchedToken).toBe('$0.10')
    expect(() =>
      extractPricingPivotMetadata(
        `<html><head><title>Adobe Newsroom</title><link rel="canonical" href="https://news.adobe.com/"><meta name="description" content="Content as a Service v3 - Newsroom - Homepage - cHTML-Prod"></head><body>${'Adobe Newsroom '.repeat(30)}</body></html>`,
        /firefly standard|\$9\.99/i,
        'https://news.adobe.com/news/2025/02/firefly-web-app-commercially-safe'
      )
    ).toThrow(/root canonical/i)
    expect(() =>
      extractPricingPivotMetadata(
        `<html><head><title>Adobe Newsroom</title></head><body>Content as a Service v3 - Newsroom - Homepage ${'Adobe '.repeat(80)}</body></html>`,
        /adobe/i
      )
    ).toThrow(/homepage stub/i)
    expect(() =>
      extractPricingPivotMetadata(
        `<html><body>${'Unrelated marketing copy without expected pricing token. '.repeat(10)}</body></html>`,
        /firefly standard|\$9\.99/i
      )
    ).toThrow(/missing expected commercial marker/i)

    expect(PRICING_PIVOT_SPECS.length).toBeGreaterThanOrEqual(10)
    const adobePivot = PRICING_PIVOT_SPECS.find((s) => s.sourceId === 'src-p1102-adobe-firefly-news')
    expect(adobePivot?.url).toBe('https://news.adobe.com/news/2025/02/firefly-web-app-commercially-safe')
    expect(adobePivot?.url).not.toContain('/news/2025/02/adobe-firefly-web-app')
    const zoomPivot = PRICING_PIVOT_SPECS.find((s) => s.sourceId === 'src-p1102-zoom-ai-defense')
    expect(zoomPivot?.pricingModelType).toBe('hybrid_seat_usage')
    expect(zoomPivot?.expectedPattern.test('ZoomMate includes 2,200 AI credits per user')).toBe(true)
    expect(zoomPivot?.expectedPattern.test('Zoom AI Companion free')).toBe(false)
    // Verify banned WAF-403 hosts never appear
    for (const spec of PRICING_PIVOT_SPECS) {
      expect(spec.url).not.toMatch(/helpx\.adobe\.com|www\.servicenow\.com|www\.key\.com/i)
    }
  })
})
