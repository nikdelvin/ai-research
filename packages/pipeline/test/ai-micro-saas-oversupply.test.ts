import { describe, expect, test } from 'bun:test'
import {
  aggregateProductHuntGraveyard,
  aggregateYcCompaniesByYear,
  classifyP1103EraClass,
  parseA16zTop100Turnover,
  parseAhrefsAioCtr,
  parseAiToolsDeadpool,
  parseChartMogulQuarterlyGrowthTable,
  parseChartMogulReportMetrics,
  parseGitHubOctoverse2026,
  parseRevenueCatInsights,
  parseSparkToroZeroClick,
  parseVercelSupabaseStripeDisclosures
} from '../src/adapters/ai-micro-saas-oversupply.ts'

describe('ai-micro-saas-oversupply pure helpers (P11.03)', () => {
  test('aggregateYcCompaniesByYear emits dual tag-only vs text+tag AI bounds exposing W26/X26 empty tags[]', () => {
    const sample = [
      { name: 'AI Co', batch: 'Winter 2026', status: 'Active', tags: [], one_liner: 'LLM agents for legal ops' },
      { name: 'Bakery', batch: 'Winter 2026', status: 'Active', tags: [], one_liner: 'Artisanal bread delivery' },
      { name: 'Tagged', batch: 'Summer 2026', status: 'Inactive', tags: ['Generative AI'], one_liner: 'Copilot' },
      { name: 'PreAI', batch: 'Winter 2022', status: 'Active', tags: ['SaaS'], one_liner: 'CRM software' }
    ]
    const out = aggregateYcCompaniesByYear(sample)
    expect(out.length).toBe(2)
    const y2022 = out.find((y) => y.year === 2022)
    const y2026 = out.find((y) => y.year === 2026)
    expect(y2022?.aiTaggedSharePct).toBe(0)
    expect(y2026?.total).toBe(3)
    expect(y2026?.emptyTagsCount).toBe(2)
    expect(y2026?.aiTaggedSharePct).toBeCloseTo(33.33, 2)
    expect(y2026?.aiTextOrTagSharePct).toBeCloseTo(66.67, 2)
    expect(y2026?.inactivePct).toBeCloseTo(33.33, 2)
  })

  test('aggregateProductHuntGraveyard counts dead+parked as hard-dead and separates redirected_away & unknown', () => {
    const res = aggregateProductHuntGraveyard({
      asOfDate: '2026-07-18',
      rows: [
        { cohort: '2023-01', isAI: true, verdict: 'dead' },
        { cohort: '2023-02', isAI: true, verdict: 'alive' },
        { cohort: '2023-03', isAI: false, verdict: 'parked' },
        { cohort: '2023-04', isAI: false, verdict: 'redirected_away' },
        { cohort: '2025-01', isAI: true, verdict: 'unknown' }
      ]
    })
    expect(res.overall.total).toBe(5)
    expect(res.overall.hardDeadCount).toBe(2)
    expect(res.overall.hardDeadPct).toBe(40)
    expect(res.overall.redirectedCount).toBe(1)
    expect(res.overall.unknownCount).toBe(1)
    const y2023 = res.byYear.find((y) => y.year === 2023)
    expect(y2023?.aiHardDeadPct).toBe(50)
    expect(y2023?.nonAiHardDeadPct).toBe(50)
  })

  test('parseAiToolsDeadpool strictly excludes diagnostic resource_link_rot from mortality metrics', () => {
    const metrics = parseAiToolsDeadpool({
      live_catalog: {
        as_of_date: '2026-07-25',
        total_published_tools: 7999,
        headline_metrics: {
          main_site_down: { count: 132, pct: 1.7 },
          first_party_broken_link: { count: 410, pct: 5.1 },
          contact_only_pricing: { count: 1309, pct: 16.4 },
          wrapper_dependence: { count: 315, pct: 3.9 }
        },
        diagnostic_metrics: {
          resource_link_rot: { count: 3421, pct: 42.8, not_a_mortality_signal: true }
        }
      }
    })
    expect(metrics.totalPublishedTools).toBe(7999)
    expect(metrics.mainSiteDownPct).toBe(1.7)
    expect(metrics.firstPartyBrokenLinkPct).toBe(5.1)
    expect(metrics.wrapperDependencePct).toBe(3.9)
    expect(Object.keys(metrics)).not.toContain('resourceLinkRotPct')
  })

  test('parseChartMogulQuarterlyGrowthTable extracts 16 quarters including negative bottom-25% signed growth', () => {
    const trs = Array.from({ length: 16 }, (_, idx) => {
      const q = (idx % 4) + 1
      const y = 2022 + Math.floor((idx + 3) / 4)
      const qLabel = idx === 0 ? 'Q4/2022' : `Q${q}/${y}`
      const bot = idx < 2 ? 4 - idx * 2 : -(idx - 1)
      return `<tr><td>${qLabel}</td><td>${138 - idx * 4}%</td><td>${41 - idx * 2}%</td><td>${bot}%</td></tr>`
    }).join('')
    const rows = parseChartMogulQuarterlyGrowthTable(`<table>${trs}</table>`)
    expect(rows.length).toBe(16)
    expect(rows[0]?.period).toBe('2022-Q4')
    expect(rows[0]?.bottom25SignedPct).toBe(4)
    expect(rows[15]?.bottom25SignedPct).toBe(-14)
  })

  test('parseChartMogulReportMetrics extracts 2025 AI price-tier cliff and 2026 SaaSpocalypse metrics', () => {
    const apoc = parseChartMogulReportMetrics(
      'Early stage ($250k-$1M ARR): 11% growth is average, 48% growth is top quartile. Early growth ($1M-$5M ARR): 13% growth is average. Scaleup stage* (>$20M ARR): 39% growth is average, 49% is top quartile. New customer additions are down 15-25% compared to last year. Top decile early-stage companies are growing just 117% year-on-year, down from 244%. Mouse hunters (<$30 per month): Top quartile GRR is 63% and NRR is 74%. Deer hunters ($300-$2,999 per month): Top quartile GRR is 82% and NRR is 100%.',
      'saaspocalypse'
    )
    expect(apoc.values.net_new_customer_decline_low_pct).toBe(15)
    expect(apoc.values.net_new_customer_decline_high_pct).toBe(25)
    expect(apoc.values.deer_top25_nrr_pct).toBe(100)

    const churn = parseChartMogulReportMetrics(
      'B2B SaaS is relatively sticky. The median NRR was 82%. B2C is much less sticky with minimal upsell. The median NRR was only 49%. AI-native companies had even worse GRR than B2C (40%) and comparable NRR (48%). Median GRR jumped from 27% in January to 40% in September. AI-native products that sell for >$250 per month see 70% GRR and 85% NRR. AI-native products that sell for $50-$249 per month see 45% GRR and 61% NRR. AI-native products that sell for <$50 per month see just 23% GRR and 32% NRR.',
      'ai_churn_wave'
    )
    expect(churn.values.ai_native_lt50_grr_pct).toBe(23)
    expect(churn.values.ai_native_lt50_nrr_pct).toBe(32)
    expect(churn.values.ai_native_gt250_grr_pct).toBe(70)
    expect(churn.values.ai_native_gt250_nrr_pct).toBe(85)
  })

  test('CTR, RevenueCat, Octoverse, platform disclosures, a16z & era classification helpers', () => {
    const spark = parseSparkToroZeroClick(
      'In 2024, 59.7% of European Union Google searches and 58.5% of American Google searches resulted in zero clicks. United States, 360 clicks make it to a non-Google-owned property. In the EU, for every 1,000 Google searches, 374 clicks go to the open web.'
    )
    expect(spark.usZeroClickPct).toBe(58.5)
    expect(spark.euOpenWebClicksPer1000).toBe(374)

    expect(
      parseAhrefsAioCtr('reduces the click-through rate for position 1 by ~34.5%', '2025-04').pos1CtrDeclineMagnitudePct
    ).toBe(34.5)
    expect(
      parseAhrefsAioCtr('Position in search results Clickthrough rate impact 1 -58.0% 2 -50.8%', '2026-02')
        .pos1CtrDeclineMagnitudePct
    ).toBe(58)

    const rc25 = parseRevenueCatInsights(
      '75,000 Subscription Apps. At $8,880 the top 5% of newly launched apps make over 400x no more than $19. Nearly 30% of annual subscriptions are canceled in the first month.',
      2025
    )
    expect(rc25.values.top5_to_bottom25_revenue_ratio).toBe(400)
    const rc26 = parseRevenueCatInsights(
      'over 115,000 apps, representing more than $16 billion in revenue. AI-powered apps generate 41% more revenue per payer, but they churn 30% faster.',
      2026
    )
    expect(rc26.values.tracked_apps_count).toBe(115000)

    const oct = parseGitHubOctoverse2026(
      'Developers pushed code changes to GitHub 17.9 billion times. Commits across all repo types climbed to 34.3 billion. Merged pull requests more than tripled to 1.3 billion. more than 40% of pull requests with an agent. In March, it was 17%.'
    )
    expect(oct.pushesBillions).toBe(17.9)
    expect(oct.agentPrShareSepPct).toBe(40)

    expect(
      parseVercelSupabaseStripeDisclosures('valuing our company at $9.3 billion', 'vercel_series_f').values
        .valuation_usd_b
    ).toBe(9.3)
    expect(
      parseVercelSupabaseStripeDisclosures(
        'developers on Vercel has grown 3x and agent-triggered deployments has increased 28x',
        'vercel_ship_2026'
      ).values.agent_deploys_growth_multiple_yoy
    ).toBe(28)
    expect(
      parseVercelSupabaseStripeDisclosures('over 20 million monthly downloads', 'vercel_ai_sdk_6').values
        .ai_sdk_monthly_downloads_m
    ).toBe(20)
    expect(
      parseVercelSupabaseStripeDisclosures(
        'database launches on Supabase have grown 600%. More than 60% of new databases are launched by some sort of AI tool. Nearly 10 million developers build on Supabase',
        'supabase_series_f'
      ).values.db_launches_yoy_growth_pct
    ).toBe(600)
    expect(
      parseVercelSupabaseStripeDisclosures(
        'generated $1.9 trillion in total volume, up 34%. 25% of all Delaware corporations are now created with Stripe Atlas',
        'stripe_2025'
      ).values.delaware_corp_share_pct
    ).toBe(25)

    const a5 = parseA16zTop100Turnover(
      '11 new names on the web list driven by traffic increases. This compares with 17 newcomers in March 2025. mobile list has significantly more newcomers (14)',
      5
    )
    expect(a5.values.web_newcomers_ed4).toBe(17)
    expect(a5.values.web_newcomers_ed5).toBe(11)
    expect(
      parseA16zTop100Turnover('paid AI attach rate surge from 20% to over 50%', 6).values.notion_ai_attach_current_pct
    ).toBe(50)

    expect(classifyP1103EraClass('yc_ai_tagged_share_pct', '2026')).toBe('spanning')
    expect(classifyP1103EraClass('deadpool_main_site_down_pct', '2026')).toBe('spanning')
    expect(classifyP1103EraClass('yc_cohort_companies_count', '2022')).toBe('pre_ai')
    expect(classifyP1103EraClass('yc_cohort_companies_count', '2023')).toBe('ai_era')
  })
})
