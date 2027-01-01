import type {
  CohortTuple,
  FindingTuple,
  MilestoneTuple,
  RevocationEventTuple,
  SoftwareHistoryDicts,
  SupplySeriesTuple
} from '@data/builders/software-history'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

const RING2D_NOTE =
  'Ring 2D (P11.03) startup launch funnel series — see /lens/13-saas-apocalypse for full sampling frame.'
const RING2D_TRUNC = 'Cross-ring P11.03 funnel series; do not pool with Ring 2C supply layers.'

export const Z_95 = 1.959963984540054

export const SEGMENT_ORDER = [
  'desktop_creative_os_devtools',
  'oss_local_first',
  'b2b_web_saas',
  'games_drm_storefronts'
] as const

export const EPOCH_ORDER = ['1948-1989', '1990-2007', '2008-2021', '2022-2026'] as const

export const INIT_REGIME_ORDER = [
  'init_offline_or_oss_perpetual',
  'init_bundled_or_drm_storefront',
  'init_cloud_mobile_or_ai_tethered'
] as const

export const CURRENT_TIER_ORDER = ['offline_perpetual', 'drm_tethered', 'cloud_revocable'] as const

export const DEFAULT_SUPPLY_METRIC = 'steam_gamalytic_games_released_annual'

export const resolveDefaultSupplyMetric = (seriesList: readonly UnpackedSupplySeriesMeta[]): string =>
  seriesList.find((s) => s.metric_name === DEFAULT_SUPPLY_METRIC)?.metric_name ??
  seriesList.find((s) => !s.is_ring2d_funnel && s.pointCount > 1)?.metric_name ??
  seriesList.find((s) => s.pointCount > 1)?.metric_name ??
  seriesList[0]?.metric_name ??
  ''

export const SUPPLY_LAYER_ORDER = [
  'encyclopedic_archival_or_curated_census',
  'package_or_code_volume',
  'commercial_app_or_game_storefront',
  'startup_launch_and_distribution_funnel'
] as const

export const LIFECYCLE_ORDER = ['active', 'acquired', 'zombie', 'sunset', 'failed_bankrupt'] as const

export const SEGMENT_LABELS: Readonly<Record<string, string>> = {
  desktop_creative_os_devtools: 'Desktop/OS/DevTools',
  oss_local_first: 'OSS / Local-First',
  b2b_web_saas: 'B2B Web SaaS',
  games_drm_storefronts: 'Games & DRM'
}

export const REGIME_LABELS: Readonly<Record<string, string>> = {
  init_offline_or_oss_perpetual: 'Offline / OSS Perpetual',
  init_bundled_or_drm_storefront: 'Bundled / DRM Storefront',
  init_cloud_mobile_or_ai_tethered: 'Cloud / Mobile / AI Tethered'
}

export const TIER_LABELS: Readonly<Record<string, string>> = {
  offline_perpetual: 'Offline Perpetual',
  drm_tethered: 'DRM Tethered',
  cloud_revocable: 'Cloud Revocable'
}

export const LAYER_LABELS: Readonly<Record<string, string>> = {
  encyclopedic_archival_or_curated_census: 'Archival / Curated Census',
  package_or_code_volume: 'Package / Code Volume',
  commercial_app_or_game_storefront: 'App / Game Storefronts',
  startup_launch_and_distribution_funnel: 'Startup Funnel (Ring 2D)'
}

export const MONETIZATION_LABELS: Readonly<Record<string, string>> = {
  perpetual_owned: 'Perpetual Owned',
  perpetual_plus_maintenance: 'Perpetual + Maint.',
  seat_subscription: 'Seat Subscription',
  annual_license_key: 'Annual License Key',
  freemium_or_open_core: 'Freemium / Open-Core',
  free_oss_commons: 'Free OSS Commons',
  usage_or_credit_consumption: 'Usage / Credit',
  outcome_based: 'Outcome-Based',
  ad_or_marketplace_take_rate: 'Ad / Take Rate'
}

export interface UnpackedSupplyRow {
  readonly supply_layer: string
  readonly series_kind: string
  readonly registry_source: string
  readonly segment: string
  readonly metric_name: string
  readonly unit: string
  readonly evidence_tier: string
  readonly period: string
  readonly year_int: number
  readonly value: number
  readonly era_class: string
  readonly source_id: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly truncation_risk_class: string
  readonly yoy_pct_change: number | null
  readonly is_ring2d_funnel: boolean
}

export interface UnpackedSupplySeriesMeta {
  readonly key: string
  readonly supply_layer: string
  readonly series_kind: string
  readonly registry_source: string
  readonly segment: string
  readonly metric_name: string
  readonly unit: string
  readonly evidence_tier: string
  readonly default_source_id: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly pointCount: number
  readonly minPeriod: string
  readonly maxPeriod: string
  readonly is_ring2d_funnel: boolean
  readonly is_negative_control: boolean
}

export interface UnpackedCohortRow {
  readonly product_id: string
  readonly name: string
  readonly vendor_org_id: string
  readonly vendor_name: string
  readonly segment: string
  readonly business_category: string
  readonly release_year: number
  readonly release_decade: number
  readonly era_class: string
  readonly initial_distribution_model: string
  readonly current_distribution_model: string
  readonly initial_monetization_model: string
  readonly current_monetization_model: string
  readonly ownership_revocability_tier: string
  readonly pricing_shift_year: number | null
  readonly pricing_shift_summary: string | null
  readonly lifecycle_status: string
  readonly failure_or_exit_year: number | null
  readonly failure_mechanism: string | null
  readonly observed_end_year: number
  readonly observed_lifespan_years: number
  readonly analysis_duration_years: number
  readonly is_terminal_death: number
  readonly is_distressed_or_dead: number
  readonly competing_event_code: 0 | 1 | 2
  readonly launch_epoch: string
  readonly is_ai_era_launch_2022_plus: number
  readonly initial_ownership_regime: string
  readonly revocability_ratchet_direction: string
  readonly is_initial_perpetual: number
  readonly is_broad_recurring_switcher: number
  readonly switch_age_years: number | null
  readonly shifted_distribution_flag: number
  readonly shifted_monetization_flag: number
  readonly perpetual_to_subscription_flag: number
  readonly seat_to_usage_or_outcome_flag: number
  readonly is_ai_native_2022_plus_flag: number
  readonly is_cloud_revocable_flag: number
  readonly is_offline_perpetual_flag: number
  readonly is_sovereign_or_oss_flag: number
  readonly evidence_tier: string
  readonly source_ids: readonly string[]
  readonly source_count: number
}

export interface UnpackedRevocationEvent {
  readonly event_id: string
  readonly date: string
  readonly year_int: number
  readonly country_iso2: string
  readonly jurisdiction: string
  readonly event_regime: string
  readonly impact_direction: string
  readonly docket_or_statute_id: string | null
  readonly legal_posture: string
  readonly evidence_tier: string
  readonly linked_org_ids: readonly string[]
  readonly linked_org_names: readonly string[]
  readonly summary: string
  readonly source_id: string
  readonly has_sha: boolean
}

export interface UnpackedFinding {
  readonly finding_id: string
  readonly step_id: string
  readonly finding_kind: string
  readonly evidence_tier: string
  readonly confidence_level: string
  readonly title: string
  readonly headline_claim: string
  readonly quantitative_effect_summary: string
  readonly baseline_or_prior_refuted: string | null
  readonly counter_evidence_and_limits: string
  readonly falsification_trigger: string
  readonly source_count: number
  readonly rep_source_ids: readonly string[]
}

export interface UnpackedMilestone {
  readonly event_id: string
  readonly date: string
  readonly epoch_id: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linked_entity_ids: readonly string[]
  readonly source_id: string
}

export interface SurvivalObservation {
  readonly time: number
  readonly event: 0 | 1
}

export interface CompetingRiskObservation {
  readonly time: number
  readonly cause: 0 | 1 | 2
}

export interface TimeVaryingRecord {
  readonly id: string
  readonly duration: number
  readonly event: 0 | 1
  readonly switched: boolean
  readonly switchTime: number | null
}

export interface KmCurvePoint {
  readonly time: number
  readonly atRisk: number
  readonly events: number
  readonly censored: number
  readonly survival: number
  readonly greenwoodSe: number
  readonly ciLow: number
  readonly ciHigh: number
  readonly nelsonAalen: number
}

export interface KmHorizonEstimate {
  readonly horizon: number
  readonly survival: number | null
  readonly greenwoodSe: number | null
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly nelsonAalen: number | null
  readonly atRisk: number
}

export interface KaplanMeierResult {
  readonly n: number
  readonly events: number
  readonly censored: number
  readonly maxObservedT: number
  readonly personYears: number
  readonly medianSurvival: number | null
  readonly medianCiLow: number | null
  readonly medianCiHigh: number | null
  readonly horizons: readonly KmHorizonEstimate[]
  readonly rmst: Readonly<Record<string, number | null>>
  readonly rmstSe: Readonly<Record<string, number | null>>
  readonly curve: readonly KmCurvePoint[]
}

export interface LogRankResult {
  readonly nA: number
  readonly nB: number
  readonly eventsA: number
  readonly eventsB: number
  readonly observedA: number
  readonly expectedA: number
  readonly variance: number
  readonly chi2: number
  readonly pValue: number
  readonly tau: number | null
}

export interface AalenJohansenHorizon {
  readonly horizon: number
  readonly sFree: number | null
  readonly cifDeath: number | null
  readonly cifAcquired: number | null
  readonly identityGap: number | null
}

export interface AalenJohansenResult {
  readonly n: number
  readonly deaths: number
  readonly acquired: number
  readonly censored: number
  readonly maxObservedT: number
  readonly horizons: readonly AalenJohansenHorizon[]
}

export interface MantelByarResult {
  readonly n: number
  readonly eventsTotal: number
  readonly switchedCount: number
  readonly observedSwitched: number
  readonly expectedSwitched: number
  readonly variance: number
  readonly chi2: number
  readonly pValue: number
  readonly unswitchedPersonYears: number
  readonly switchedPersonYears: number
  readonly unswitchedEvents: number
  readonly switchedEvents: number
  readonly unswitchedRatePer100Py: number
  readonly switchedRatePer100Py: number
  readonly naiveFixedGroupLogRank: LogRankResult
  readonly chi2CollapsePct: number
  readonly switchTimeRule: string
}

export interface SimonMakuchHorizon {
  readonly horizon: number
  readonly unswitchedSurvival: number | null
  readonly switchedSurvival: number | null
  readonly atRiskUnswitched: number
  readonly atRiskSwitched: number
}

export interface SimonMakuchResult {
  readonly maxObservedT: number
  readonly horizons: readonly SimonMakuchHorizon[]
}

export interface LeftTruncationPsiPoint {
  readonly psi: number
  readonly extraInfantDeaths: number
  readonly baseInfantDeaths: number
  readonly survivalAtTau: number
  readonly deltaVsObservedPp: number
}

export interface LeftTruncationEpochResult {
  readonly epoch: string
  readonly n: number
  readonly tau: number
  readonly observedEarlyDeaths: number
  readonly referenceEarlyFailRate: number
  readonly observedSurvivalAtTau: number | null
  readonly basis: 'observed_early_deaths' | 'calibrated_2008_2021_reference'
  readonly sweeps: readonly LeftTruncationPsiPoint[]
}

export interface ManskiZombieBoundPoint {
  readonly horizon: number
  readonly primarySurvival: number | null
  readonly bestCaseSurvival: number | null
  readonly worstCaseSurvival: number | null
  readonly intervalWidthPp: number | null
}

export interface ManskiZombieBoundsResult {
  readonly stratum: string
  readonly n: number
  readonly zombieCount: number
  readonly maxObservedT: number
  readonly horizons: readonly ManskiZombieBoundPoint[]
}

export interface SupplyEraDeltaRow {
  readonly supplyLayer: string
  readonly seriesKind: string
  readonly registrySource: string
  readonly metricName: string
  readonly baselinePeriod: string
  readonly baselineValue: number
  readonly latestPeriod: string
  readonly latestValue: number
  readonly ratio: number | null
  readonly pctChange: number | null
  readonly isNegativeControl: boolean
}

export interface SankeyNode {
  readonly name: string
  readonly depth: 0 | 1
}

export interface SankeyLink {
  readonly source: string
  readonly target: string
  readonly value: number
  readonly fromKey: string
  readonly toKey: string
}

export interface SankeyGraph {
  readonly nodes: readonly SankeyNode[]
  readonly links: readonly SankeyLink[]
}

export interface PaperXLawItem {
  readonly id: 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6'
  readonly title: string
  readonly lawSummary: string
  readonly empiricalAnchor: string
  readonly counterId: string
  readonly counterTitle: string
  readonly counterSummary: string
  readonly bullFalsification: string
  readonly bearConfirmation: string
  readonly window: string
}

export interface GaapFishCurveAnchor {
  readonly company: string
  readonly pattern: string
  readonly trough: string
  readonly recovery: string
  readonly takeaway: string
}

const NEG_CONTROL_METRICS = new Set([
  'rubygems_active_gems_stock',
  'linux_kernel_releases_annual',
  'debian_stable_releases_annual'
])

const round = (x: number, digits = 4): number => {
  const f = 10 ** digits
  return Math.round(x * f) / f
}

/**
 * Matches SQLite ROUND(x, digits) symmetric half-away-from-zero semantics (e.g. -9.375 -> -9.38).
 */
export const roundHalfAwayFromZero = (x: number, digits = 2): number => {
  const f = 10 ** digits
  const r = (Math.sign(x) * Math.round(Math.abs(x) * f)) / f
  return Object.is(r, -0) ? 0 : r
}

export const isNegativeControlMetric = (registrySource: string, metricName: string): boolean =>
  NEG_CONTROL_METRICS.has(metricName) || registrySource === 'rubygems' || metricName.includes('linux')

export const computeTruncationRiskClass = (
  seriesKind: string,
  metricName: string,
  registrySource: string,
  yearInt: number
): string => {
  if (seriesKind === 'cumulative_or_distribution_snapshot') return 'snapshot_no_flow'
  if (metricName.startsWith('chm_') || metricName.startsWith('ieee_')) return 'curatorial_right_truncated'
  if (yearInt < 1990) return 'pre1990_left_truncated'
  if (registrySource === 'internet_archive' && yearInt >= 2005 && yearInt <= 2015) return 'drm_saas_opacity_band'
  if (
    (registrySource === 'apple_app_store' && yearInt >= 2017) ||
    (registrySource === 'google_play' && yearInt >= 2023)
  ) {
    return 'platform_purge_regime'
  }
  if (
    (registrySource === 'npm' ||
      registrySource === 'pypi' ||
      registrySource === 'cargo' ||
      registrySource === 'github') &&
    yearInt >= 2023
  ) {
    return 'registry_spam_or_takedown_wedge'
  }
  if (yearInt >= 2023) return 'ai_era_catalog_divergence'
  return 'standard_observed'
}

export const unpackSupplySeries = (
  series: readonly SupplySeriesTuple[],
  dicts: SoftwareHistoryDicts
): UnpackedSupplyRow[] => {
  const out: UnpackedSupplyRow[] = []
  for (const s of series) {
    const [layerIdx, kindIdx, regIdx, segIdx, metricName, unitIdx, tierIdx, defaultSrcIdx, rawNotes, rawTrunc, pts] = s
    const supplyLayer = dicts.layers[layerIdx] ?? ''
    const seriesKind = dicts.seriesKinds[kindIdx] ?? ''
    const registrySource = dicts.registries[regIdx] ?? ''
    const segment = dicts.segments[segIdx] ?? ''
    const unit = dicts.units[unitIdx] ?? ''
    const evidenceTier = dicts.tiers[tierIdx] ?? ''
    const isRing2d = supplyLayer === 'startup_launch_and_distribution_funnel'
    const samplingFrameNotes = isRing2d && rawNotes === '' ? RING2D_NOTE : rawNotes
    const leftTruncationCaveat = isRing2d && rawTrunc === '' ? RING2D_TRUNC : rawTrunc

    let prevValue: number | null = null
    let prevPeriod: string | null = null
    let prevYearInt: number | null = null

    for (const pt of pts) {
      const period = pt[0]
      const value = pt[1]
      const eraClass = dicts.eras[pt[2]] ?? ''
      const srcIdx = pt.length === 4 ? pt[3] : defaultSrcIdx
      const sourceId = dicts.srcs[srcIdx] ?? ''
      const yearInt = Number.parseInt(period.slice(0, 4), 10)
      const yoyPctChange =
        (seriesKind === 'annual_flow' || seriesKind === 'annual_stock') &&
        period.length === 4 &&
        prevPeriod !== null &&
        prevPeriod.length === 4 &&
        prevYearInt === yearInt - 1 &&
        prevValue !== null &&
        prevValue > 0
          ? roundHalfAwayFromZero(((value - prevValue) * 100) / prevValue, 2)
          : null

      out.push({
        supply_layer: supplyLayer,
        series_kind: seriesKind,
        registry_source: registrySource,
        segment,
        metric_name: metricName,
        unit,
        evidence_tier: evidenceTier,
        period,
        year_int: yearInt,
        value,
        era_class: eraClass,
        source_id: sourceId,
        sampling_frame_notes: samplingFrameNotes,
        left_truncation_caveat: leftTruncationCaveat,
        truncation_risk_class: computeTruncationRiskClass(seriesKind, metricName, registrySource, yearInt),
        yoy_pct_change: yoyPctChange,
        is_ring2d_funnel: isRing2d
      })

      prevValue = value
      prevPeriod = period
      prevYearInt = yearInt
    }
  }
  return out
}

export const unpackSupplySeriesList = (
  series: readonly SupplySeriesTuple[],
  dicts: SoftwareHistoryDicts
): UnpackedSupplySeriesMeta[] =>
  series.map((s) => {
    const [layerIdx, kindIdx, regIdx, segIdx, metricName, unitIdx, tierIdx, defaultSrcIdx, rawNotes, rawTrunc, pts] = s
    const supplyLayer = dicts.layers[layerIdx] ?? ''
    const seriesKind = dicts.seriesKinds[kindIdx] ?? ''
    const registrySource = dicts.registries[regIdx] ?? ''
    const segment = dicts.segments[segIdx] ?? ''
    const isRing2d = supplyLayer === 'startup_launch_and_distribution_funnel'
    return {
      key: `${supplyLayer}|${seriesKind}|${registrySource}|${segment}|${metricName}`,
      supply_layer: supplyLayer,
      series_kind: seriesKind,
      registry_source: registrySource,
      segment,
      metric_name: metricName,
      unit: dicts.units[unitIdx] ?? '',
      evidence_tier: dicts.tiers[tierIdx] ?? '',
      default_source_id: dicts.srcs[defaultSrcIdx] ?? '',
      sampling_frame_notes: isRing2d && rawNotes === '' ? RING2D_NOTE : rawNotes,
      left_truncation_caveat: isRing2d && rawTrunc === '' ? RING2D_TRUNC : rawTrunc,
      pointCount: pts.length,
      minPeriod: pts[0]?.[0] ?? '',
      maxPeriod: pts[pts.length - 1]?.[0] ?? '',
      is_ring2d_funnel: isRing2d,
      is_negative_control: isNegativeControlMetric(registrySource, metricName)
    }
  })

const INIT_OFFLINE_DIST = new Set([
  'physical_media_floppy_cd',
  'open_source_package',
  'digital_download_perpetual',
  'local_first_sovereign'
])
const INIT_BUNDLED_DIST = new Set(['mainframe_bundled', 'digital_game_storefront'])
const INIT_CLOUD_DIST = new Set(['web_saas', 'ai_native_agent', 'mobile_app_store', 'desktop_subscription'])
const BROAD_RECURRING_MON = new Set([
  'seat_subscription',
  'annual_license_key',
  'usage_or_credit_consumption',
  'outcome_based'
])

export const unpackCohort = (cohort: readonly CohortTuple[], dicts: SoftwareHistoryDicts): UnpackedCohortRow[] =>
  cohort.map((c) => {
    const [
      productId,
      name,
      vendorOrgIdx,
      segIdx,
      businessCategory,
      releaseYear,
      eraIdx,
      initDistIdx,
      curDistIdx,
      initMonIdx,
      curMonIdx,
      revTierIdx,
      pricingShiftYear,
      pricingShiftSummary,
      lifeIdx,
      failureOrExitYear,
      failureMechanism,
      tierIdx,
      srcIdxs
    ] = c

    const segment = dicts.segments[segIdx] ?? ''
    const eraClass = dicts.eras[eraIdx] ?? ''
    const initDist = dicts.distModels[initDistIdx] ?? ''
    const curDist = dicts.distModels[curDistIdx] ?? ''
    const initMon = dicts.monModels[initMonIdx] ?? ''
    const curMon = dicts.monModels[curMonIdx] ?? ''
    const revTier = dicts.revTiers[revTierIdx] ?? ''
    const lifecycle = dicts.lifecycles[lifeIdx] ?? ''
    const sourceIds = srcIdxs.map((idx) => dicts.srcs[idx] ?? '')

    const observedEndYear = failureOrExitYear ?? 2026
    const observedLifespanYears = observedEndYear - releaseYear
    const analysisDurationYears = Math.max(0.5, observedLifespanYears)
    const isTerminalDeath = lifecycle === 'sunset' || lifecycle === 'failed_bankrupt' ? 1 : 0
    const isDistressedOrDead =
      lifecycle === 'sunset' || lifecycle === 'failed_bankrupt' || lifecycle === 'zombie' ? 1 : 0
    const competingEventCode: 0 | 1 | 2 =
      lifecycle === 'sunset' || lifecycle === 'failed_bankrupt' ? 1 : lifecycle === 'acquired' ? 2 : 0

    const launchEpoch =
      releaseYear >= 1948 && releaseYear <= 1989
        ? '1948-1989'
        : releaseYear >= 1990 && releaseYear <= 2007
          ? '1990-2007'
          : releaseYear >= 2008 && releaseYear <= 2021
            ? '2008-2021'
            : releaseYear >= 2022
              ? '2022-2026'
              : 'other'

    const initialOwnershipRegime = INIT_OFFLINE_DIST.has(initDist)
      ? 'init_offline_or_oss_perpetual'
      : INIT_BUNDLED_DIST.has(initDist)
        ? 'init_bundled_or_drm_storefront'
        : INIT_CLOUD_DIST.has(initDist)
          ? 'init_cloud_mobile_or_ai_tethered'
          : 'other'

    const ratchetDir =
      (INIT_OFFLINE_DIST.has(initDist) && (revTier === 'drm_tethered' || revTier === 'cloud_revocable')) ||
      (INIT_BUNDLED_DIST.has(initDist) && revTier === 'cloud_revocable')
        ? 'eroded_to_tethered_or_cloud'
        : (INIT_BUNDLED_DIST.has(initDist) || INIT_CLOUD_DIST.has(initDist)) && revTier === 'offline_perpetual'
          ? 'opened_to_offline'
          : 'stable'

    const isInitialPerpetual = initMon === 'perpetual_owned' || initMon === 'perpetual_plus_maintenance' ? 1 : 0
    const isBroadRecurringSwitcher = isInitialPerpetual === 1 && BROAD_RECURRING_MON.has(curMon) ? 1 : 0
    const switchAgeYears =
      isBroadRecurringSwitcher === 1 && pricingShiftYear !== null ? pricingShiftYear - releaseYear : null

    return {
      product_id: productId,
      name,
      vendor_org_id: dicts.orgs[vendorOrgIdx] ?? '',
      vendor_name: dicts.orgNames[vendorOrgIdx] ?? '',
      segment,
      business_category: businessCategory,
      release_year: releaseYear,
      release_decade: Math.trunc(releaseYear / 10) * 10,
      era_class: eraClass,
      initial_distribution_model: initDist,
      current_distribution_model: curDist,
      initial_monetization_model: initMon,
      current_monetization_model: curMon,
      ownership_revocability_tier: revTier,
      pricing_shift_year: pricingShiftYear,
      pricing_shift_summary: pricingShiftSummary,
      lifecycle_status: lifecycle,
      failure_or_exit_year: failureOrExitYear,
      failure_mechanism: failureMechanism,
      observed_end_year: observedEndYear,
      observed_lifespan_years: observedLifespanYears,
      analysis_duration_years: analysisDurationYears,
      is_terminal_death: isTerminalDeath,
      is_distressed_or_dead: isDistressedOrDead,
      competing_event_code: competingEventCode,
      launch_epoch: launchEpoch,
      is_ai_era_launch_2022_plus: releaseYear >= 2022 ? 1 : 0,
      initial_ownership_regime: initialOwnershipRegime,
      revocability_ratchet_direction: ratchetDir,
      is_initial_perpetual: isInitialPerpetual,
      is_broad_recurring_switcher: isBroadRecurringSwitcher,
      switch_age_years: switchAgeYears,
      shifted_distribution_flag: initDist !== curDist ? 1 : 0,
      shifted_monetization_flag: initMon !== curMon ? 1 : 0,
      perpetual_to_subscription_flag:
        initMon === 'perpetual_owned' && (curMon === 'seat_subscription' || curMon === 'annual_license_key') ? 1 : 0,
      seat_to_usage_or_outcome_flag:
        initMon === 'seat_subscription' && (curMon === 'usage_or_credit_consumption' || curMon === 'outcome_based')
          ? 1
          : 0,
      is_ai_native_2022_plus_flag:
        releaseYear >= 2022 && (initDist === 'ai_native_agent' || curDist === 'ai_native_agent') ? 1 : 0,
      is_cloud_revocable_flag: revTier === 'cloud_revocable' ? 1 : 0,
      is_offline_perpetual_flag: revTier === 'offline_perpetual' ? 1 : 0,
      is_sovereign_or_oss_flag:
        segment === 'oss_local_first' ||
        initDist === 'open_source_package' ||
        initDist === 'local_first_sovereign' ||
        curDist === 'open_source_package' ||
        curDist === 'local_first_sovereign'
          ? 1
          : 0,
      evidence_tier: dicts.tiers[tierIdx] ?? '',
      source_ids: sourceIds,
      source_count: sourceIds.length
    }
  })

export const unpackRevocationEvents = (
  revocations: readonly RevocationEventTuple[],
  dicts: SoftwareHistoryDicts
): UnpackedRevocationEvent[] =>
  revocations.map((r) => ({
    event_id: r[0],
    date: r[1],
    year_int: r[2],
    country_iso2: r[3],
    jurisdiction: r[4],
    event_regime: r[5],
    impact_direction: r[6],
    docket_or_statute_id: r[7],
    legal_posture: r[8],
    evidence_tier: dicts.tiers[r[9]] ?? '',
    linked_org_ids: r[10].map((idx) => dicts.orgs[idx] ?? ''),
    linked_org_names: r[10].map((idx) => dicts.orgNames[idx] ?? ''),
    summary: r[11],
    source_id: dicts.srcs[r[12]] ?? '',
    has_sha: r[13] === 1
  }))

export const unpackFindings = (findings: readonly FindingTuple[], dicts: SoftwareHistoryDicts): UnpackedFinding[] =>
  findings.map((f) => ({
    finding_id: f[0],
    step_id: f[1],
    finding_kind: f[2],
    evidence_tier: dicts.tiers[f[3]] ?? '',
    confidence_level: f[4],
    title: f[5],
    headline_claim: f[6],
    quantitative_effect_summary: f[7],
    baseline_or_prior_refuted: f[8],
    counter_evidence_and_limits: f[9],
    falsification_trigger: f[10],
    source_count: f[11],
    rep_source_ids: f[12].map((idx) => dicts.srcs[idx] ?? '')
  }))

export const unpackMilestones = (
  milestones: readonly MilestoneTuple[],
  dicts: SoftwareHistoryDicts
): UnpackedMilestone[] =>
  milestones.map((m) => ({
    event_id: m[0],
    date: m[1],
    epoch_id: m[2],
    category: m[3],
    title: m[4],
    summary: m[5],
    linked_entity_ids: m[6],
    source_id: dicts.srcs[m[7]] ?? ''
  }))

// === Exact Pure-TS Biostatistical Estimators (<= 1e-6 parity w/ packages/cli/src/software-history.ts) ===

const erfcApprox = (x: number): number => {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.5 * z)
  const poly =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    )
  return x >= 0 ? poly : 2 - poly
}

const logGammaHalfInt = (k: number): number => {
  const isOdd = k % 2 === 1
  let acc = isOdd ? 0.5 * Math.log(Math.PI) : 0
  for (let m = isOdd ? 1 : 2; m < k; m += 2) acc += Math.log(m / 2)
  return acc
}

export const chiSquarePValue = (chi2: number, df: number): number => {
  if (!Number.isFinite(chi2) || chi2 <= 0) return 1
  if (!Number.isInteger(df) || df < 1) return 1
  const x = chi2 / 2
  let q = df % 2 === 1 ? erfcApprox(Math.sqrt(x)) : Math.exp(-x)
  const startK = df % 2 === 1 ? 1 : 2
  for (let k = startK; k < df; k += 2) {
    q += Math.exp((k / 2) * Math.log(x) - x - logGammaHalfInt(k + 2))
  }
  return Math.min(1, Math.max(0, q))
}

export const chiSquare1dfPValue = (chi2: number): number => chiSquarePValue(chi2, 1)

const logLogBounds = (s: number, se: number): { ciLow: number; ciHigh: number } => {
  if (s <= 0) return { ciLow: 0, ciHigh: 0 }
  if (s >= 1) return { ciLow: 1, ciHigh: 1 }
  if (se <= 0) return { ciLow: s, ciHigh: s }
  const logNegLog = Math.log(-Math.log(s))
  const denom = Math.abs(s * Math.log(s))
  if (denom <= 1e-12) return { ciLow: 0, ciHigh: 1 }
  const seL = se / denom
  const ciLow = Math.exp(-Math.exp(logNegLog + Z_95 * seL))
  const ciHigh = Math.exp(-Math.exp(logNegLog - Z_95 * seL))
  return { ciLow: Math.max(0, Math.min(1, ciLow)), ciHigh: Math.max(0, Math.min(1, ciHigh)) }
}

const computeMedianAndBrookmeyerCrowley = (
  curve: readonly KmCurvePoint[]
): { median: number | null; ciLow: number | null; ciHigh: number | null } => {
  let median: number | null = null
  let ciLow: number | null = null
  let ciHigh: number | null = null
  const target = Math.log(-Math.log(0.5))

  for (const pt of curve) {
    if (median === null && pt.survival <= 0.5) median = pt.time
    if (pt.survival > 0 && pt.survival < 1) {
      const denom = Math.abs(pt.survival * Math.log(pt.survival))
      const seL = denom > 1e-12 ? pt.greenwoodSe / denom : 0
      const z = seL > 0 ? Math.abs((Math.log(-Math.log(pt.survival)) - target) / seL) : pt.survival <= 0.5 ? 99 : 0
      if (ciLow === null && (pt.survival <= 0.5 || z <= Z_95)) ciLow = pt.time
      if (ciHigh === null && pt.survival < 0.5 && z > Z_95) ciHigh = pt.time
    } else if (pt.survival <= 0) {
      if (ciLow === null) ciLow = pt.time
      if (ciHigh === null) ciHigh = pt.time
    }
  }
  return { median, ciLow, ciHigh }
}

export const computeRmst = (km: KaplanMeierResult, tau: number): { rmst: number; se: number } | null => {
  if (km.n === 0 || tau <= 0 || tau > km.maxObservedT) return null
  const pts = km.curve.filter((p) => p.time <= tau)
  let area = 0
  let prevT = 0
  let prevS = 1
  for (const pt of pts) {
    area += prevS * (pt.time - prevT)
    prevT = pt.time
    prevS = pt.survival
  }
  area += prevS * (tau - prevT)

  let varSum = 0
  for (let i = 0; i < pts.length; i += 1) {
    const pt = pts[i]
    if (!pt || pt.events === 0 || pt.atRisk <= pt.events) continue
    let tailArea = 0
    let curT = pt.time
    let curS = pt.survival
    for (let j = i + 1; j < pts.length; j += 1) {
      const nxt = pts[j]
      if (!nxt) continue
      tailArea += curS * (nxt.time - curT)
      curT = nxt.time
      curS = nxt.survival
    }
    tailArea += curS * (tau - curT)
    varSum += tailArea * tailArea * (pt.events / (pt.atRisk * (pt.atRisk - pt.events)))
  }
  return { rmst: round(area, 4), se: round(Math.sqrt(Math.max(0, varSum)), 4) }
}

export const computeKaplanMeier = (
  items: readonly SurvivalObservation[],
  horizons: readonly number[] = [1, 3, 5, 10, 15, 20, 30],
  rmstTaus: readonly number[] = [3, 5, 10, 20]
): KaplanMeierResult => {
  const n = items.length
  if (n === 0) {
    return {
      n: 0,
      events: 0,
      censored: 0,
      maxObservedT: 0,
      personYears: 0,
      medianSurvival: null,
      medianCiLow: null,
      medianCiHigh: null,
      horizons: horizons.map((h) => ({
        horizon: h,
        survival: null,
        greenwoodSe: null,
        ciLow: null,
        ciHigh: null,
        nelsonAalen: null,
        atRisk: 0
      })),
      rmst: Object.fromEntries(rmstTaus.map((tau) => [String(tau), null])),
      rmstSe: Object.fromEntries(rmstTaus.map((tau) => [String(tau), null])),
      curve: []
    }
  }

  const sorted = [...items].sort((a, b) => a.time - b.time)
  const maxObservedT = sorted[sorted.length - 1]?.time ?? 0
  const eventsTotal = sorted.filter((i) => i.event === 1).length
  const personYears = sorted.reduce((acc, i) => acc + i.time, 0)
  const uniqueTimes = Array.from(new Set(sorted.map((i) => i.time))).sort((a, b) => a - b)

  let atRisk = n
  let survival = 1
  let greenwoodSum = 0
  let nelsonAalen = 0
  const curve: KmCurvePoint[] = []

  for (const t of uniqueTimes) {
    const atT = sorted.filter((i) => i.time === t)
    const d = atT.filter((i) => i.event === 1).length
    const c = atT.length - d
    if (d > 0) {
      survival *= (atRisk - d) / atRisk
      if (atRisk > d) greenwoodSum += d / (atRisk * (atRisk - d))
      nelsonAalen += d / atRisk
      const se = survival * Math.sqrt(greenwoodSum)
      const { ciLow, ciHigh } = logLogBounds(survival, se)
      curve.push({
        time: t,
        atRisk,
        events: d,
        censored: c,
        survival: round(survival, 6),
        greenwoodSe: round(se, 6),
        ciLow: round(ciLow, 6),
        ciHigh: round(ciHigh, 6),
        nelsonAalen: round(nelsonAalen, 6)
      })
    }
    atRisk -= atT.length
  }

  const horizonEstimates: KmHorizonEstimate[] = horizons.map((h) => {
    if (h > maxObservedT) {
      return {
        horizon: h,
        survival: null,
        greenwoodSe: null,
        ciLow: null,
        ciHigh: null,
        nelsonAalen: null,
        atRisk: 0
      }
    }
    let last: KmCurvePoint | null = null
    for (const pt of curve) {
      if (pt.time <= h) last = pt
      else break
    }
    const riskAtH = sorted.filter((i) => i.time >= h).length
    if (!last) {
      return { horizon: h, survival: 1, greenwoodSe: 0, ciLow: 1, ciHigh: 1, nelsonAalen: 0, atRisk: riskAtH }
    }
    return {
      horizon: h,
      survival: round(last.survival, 4),
      greenwoodSe: round(last.greenwoodSe, 4),
      ciLow: round(last.ciLow, 4),
      ciHigh: round(last.ciHigh, 4),
      nelsonAalen: round(last.nelsonAalen, 4),
      atRisk: riskAtH
    }
  })

  const { median, ciLow, ciHigh } = computeMedianAndBrookmeyerCrowley(curve)
  const baseResult: KaplanMeierResult = {
    n,
    events: eventsTotal,
    censored: n - eventsTotal,
    maxObservedT: round(maxObservedT, 4),
    personYears: round(personYears, 2),
    medianSurvival: median,
    medianCiLow: ciLow,
    medianCiHigh: ciHigh,
    horizons: horizonEstimates,
    rmst: {},
    rmstSe: {},
    curve
  }

  const rmstMap: Record<string, number | null> = {}
  const rmstSeMap: Record<string, number | null> = {}
  for (const tau of rmstTaus) {
    const r = computeRmst(baseResult, tau)
    rmstMap[String(tau)] = r ? r.rmst : null
    rmstSeMap[String(tau)] = r ? r.se : null
  }
  return { ...baseResult, rmst: rmstMap, rmstSe: rmstSeMap }
}

export const computeLogRank = (
  groupA: readonly SurvivalObservation[],
  groupB: readonly SurvivalObservation[],
  tau: number | null = null
): LogRankResult => {
  const censor = (xs: readonly SurvivalObservation[]): SurvivalObservation[] =>
    tau === null
      ? [...xs]
      : xs.map((i) => (i.time > tau ? { time: tau, event: 0 as const } : { time: i.time, event: i.event }))
  const a = censor(groupA)
  const b = censor(groupB)
  const eventTimes = Array.from(new Set([...a, ...b].filter((i) => i.event === 1).map((i) => i.time))).sort(
    (x, y) => x - y
  )

  let o1 = 0
  let e1 = 0
  let v1 = 0
  for (const t of eventTimes) {
    const nA = a.filter((i) => i.time >= t).length
    const nB = b.filter((i) => i.time >= t).length
    const n = nA + nB
    if (n === 0) continue
    const dA = a.filter((i) => i.time === t && i.event === 1).length
    const dB = b.filter((i) => i.time === t && i.event === 1).length
    const d = dA + dB
    o1 += dA
    e1 += (nA * d) / n
    if (n > 1) v1 += (nA * nB * d * (n - d)) / (n * n * (n - 1))
  }
  const chi2 = v1 > 0 ? (o1 - e1) ** 2 / v1 : 0
  return {
    nA: a.length,
    nB: b.length,
    eventsA: a.filter((i) => i.event === 1).length,
    eventsB: b.filter((i) => i.event === 1).length,
    observedA: round(o1, 4),
    expectedA: round(e1, 4),
    variance: round(v1, 4),
    chi2: round(chi2, 4),
    pValue: round(chiSquare1dfPValue(chi2), 6),
    tau
  }
}

export const computeAalenJohansen = (
  items: readonly CompetingRiskObservation[],
  horizons: readonly number[] = [5, 10, 15, 20, 30]
): AalenJohansenResult => {
  const n = items.length
  const sorted = [...items].sort((a, b) => a.time - b.time)
  const maxObservedT = sorted[sorted.length - 1]?.time ?? 0
  const uniqueTimes = Array.from(new Set(sorted.map((i) => i.time))).sort((a, b) => a - b)

  let atRisk = n
  let sFree = 1
  let cif1 = 0
  let cif2 = 0
  const steps: { time: number; sFree: number; cif1: number; cif2: number }[] = []

  for (const t of uniqueTimes) {
    const atT = sorted.filter((i) => i.time === t)
    const d1 = atT.filter((i) => i.cause === 1).length
    const d2 = atT.filter((i) => i.cause === 2).length
    const dAll = d1 + d2
    if (dAll > 0 && atRisk > 0) {
      cif1 += sFree * (d1 / atRisk)
      cif2 += sFree * (d2 / atRisk)
      sFree *= (atRisk - dAll) / atRisk
      steps.push({ time: t, sFree, cif1, cif2 })
    }
    atRisk -= atT.length
  }

  return {
    n,
    deaths: items.filter((i) => i.cause === 1).length,
    acquired: items.filter((i) => i.cause === 2).length,
    censored: items.filter((i) => i.cause === 0).length,
    maxObservedT: round(maxObservedT, 4),
    horizons: horizons.map((h) => {
      if (h > maxObservedT) {
        return { horizon: h, sFree: null, cifDeath: null, cifAcquired: null, identityGap: null }
      }
      let last = { time: 0, sFree: 1, cif1: 0, cif2: 0 }
      for (const st of steps) {
        if (st.time <= h) last = st
        else break
      }
      return {
        horizon: h,
        sFree: round(last.sFree, 4),
        cifDeath: round(last.cif1, 4),
        cifAcquired: round(last.cif2, 4),
        identityGap: round(Math.abs(last.sFree + last.cif1 + last.cif2 - 1), 12)
      }
    })
  }
}

export const computeMantelByar = (records: readonly TimeVaryingRecord[]): MantelByarResult => {
  const eventTimes = Array.from(new Set(records.filter((r) => r.event === 1).map((r) => r.duration))).sort(
    (a, b) => a - b
  )

  let oSw = 0
  let eSw = 0
  let vSw = 0
  let swEvents = 0
  let unEvents = 0
  let swPy = 0
  let unPy = 0

  for (const r of records) {
    if (r.switched && r.switchTime !== null && r.switchTime < r.duration) {
      const pre = Math.max(0, r.switchTime)
      unPy += pre
      swPy += Math.max(0, r.duration - pre)
      if (r.event === 1) swEvents += 1
    } else {
      unPy += r.duration
      if (r.event === 1) unEvents += 1
    }
  }

  for (const t of eventTimes) {
    let nSw = 0
    let nUn = 0
    let dSw = 0
    let dUn = 0
    for (const r of records) {
      if (r.duration < t) continue
      const isSw = r.switched && r.switchTime !== null && r.switchTime < t
      if (isSw) {
        nSw += 1
        if (r.duration === t && r.event === 1) dSw += 1
      } else {
        nUn += 1
        if (r.duration === t && r.event === 1) dUn += 1
      }
    }
    const n = nSw + nUn
    const d = dSw + dUn
    if (n === 0) continue
    oSw += dSw
    eSw += (nSw * d) / n
    if (n > 1) vSw += (nSw * nUn * d * (n - d)) / (n * n * (n - 1))
  }

  const chi2 = vSw > 0 ? (oSw - eSw) ** 2 / vSw : 0
  const naive = computeLogRank(
    records.filter((r) => r.switched).map((r) => ({ time: r.duration, event: r.event })),
    records.filter((r) => !r.switched).map((r) => ({ time: r.duration, event: r.event }))
  )
  const collapsePct = naive.chi2 > 0 ? ((naive.chi2 - chi2) / naive.chi2) * 100 : 0

  return {
    n: records.length,
    eventsTotal: records.filter((r) => r.event === 1).length,
    switchedCount: records.filter((r) => r.switched).length,
    observedSwitched: round(oSw, 4),
    expectedSwitched: round(eSw, 4),
    variance: round(vSw, 4),
    chi2: round(chi2, 4),
    pValue: round(chiSquare1dfPValue(chi2), 6),
    unswitchedPersonYears: round(unPy, 2),
    switchedPersonYears: round(swPy, 2),
    unswitchedEvents: unEvents,
    switchedEvents: swEvents,
    unswitchedRatePer100Py: unPy > 0 ? round((unEvents / unPy) * 100, 4) : 0,
    switchedRatePer100Py: swPy > 0 ? round((swEvents / swPy) * 100, 4) : 0,
    naiveFixedGroupLogRank: naive,
    chi2CollapsePct: round(collapsePct, 2),
    switchTimeRule: 'exposed_at_t iff switched && switchTime !== null && switchTime < t'
  }
}

export const computeSimonMakuch = (
  records: readonly TimeVaryingRecord[],
  horizons: readonly number[] = [5, 10, 15, 20, 30]
): SimonMakuchResult => {
  const maxObservedT = records.reduce((m, r) => Math.max(m, r.duration), 0)
  const eventTimes = Array.from(new Set(records.filter((r) => r.event === 1).map((r) => r.duration))).sort(
    (a, b) => a - b
  )

  let sUn = 1
  let sSw = 1
  const steps: { t: number; sUn: number | null; sSw: number | null }[] = []
  let firstSwitchedAtRiskT: number | null = null

  for (const t of eventTimes) {
    let nUn = 0
    let nSw = 0
    let dUn = 0
    let dSw = 0
    for (const r of records) {
      if (r.duration < t) continue
      const isSw = r.switched && r.switchTime !== null && r.switchTime < t
      if (isSw) {
        nSw += 1
        if (r.duration === t && r.event === 1) dSw += 1
      } else {
        nUn += 1
        if (r.duration === t && r.event === 1) dUn += 1
      }
    }
    if (nSw > 0 && firstSwitchedAtRiskT === null) firstSwitchedAtRiskT = t
    if (nUn > 0) sUn *= (nUn - dUn) / nUn
    if (nSw > 0) sSw *= (nSw - dSw) / nSw
    steps.push({ t, sUn: nUn > 0 ? sUn : null, sSw: nSw > 0 ? sSw : null })
  }

  return {
    maxObservedT: round(maxObservedT, 4),
    horizons: horizons.map((h) => {
      if (h > maxObservedT) {
        return { horizon: h, unswitchedSurvival: null, switchedSurvival: null, atRiskUnswitched: 0, atRiskSwitched: 0 }
      }
      const nUn = records.filter(
        (r) => r.duration >= h && !(r.switched && r.switchTime !== null && r.switchTime < h)
      ).length
      const nSw = records.filter(
        (r) => r.duration >= h && r.switched && r.switchTime !== null && r.switchTime < h
      ).length
      let lastUn: number | null = 1
      let lastSw: number | null = firstSwitchedAtRiskT !== null && firstSwitchedAtRiskT <= h ? 1 : null
      for (const st of steps) {
        if (st.t <= h) {
          if (st.sUn !== null) lastUn = st.sUn
          if (st.sSw !== null) lastSw = st.sSw
        } else break
      }
      return {
        horizon: h,
        unswitchedSurvival: nUn > 0 || lastUn !== null ? (lastUn === null ? null : round(lastUn, 4)) : null,
        switchedSurvival: nSw > 0 ? (lastSw === null ? null : round(lastSw, 4)) : null,
        atRiskUnswitched: nUn,
        atRiskSwitched: nSw
      }
    })
  }
}

export const computeLeftTruncationBounds = (
  epoch: string,
  subset: readonly SurvivalObservation[],
  psiMultipliers: readonly number[] = [1, 2, 5, 10],
  tau = 10,
  referenceEarlyFailRate = 0.1461
): LeftTruncationEpochResult => {
  const obsKm = computeKaplanMeier(subset, [tau], [])
  const obsAtTau = obsKm.horizons[0]?.survival ?? null
  const observedEarlyDeaths = subset.filter((i) => i.event === 1 && i.time <= Math.min(5, tau)).length
  const basis: 'observed_early_deaths' | 'calibrated_2008_2021_reference' =
    observedEarlyDeaths > 0 ? 'observed_early_deaths' : 'calibrated_2008_2021_reference'
  const baseInfantDeaths =
    observedEarlyDeaths > 0 ? observedEarlyDeaths : Math.max(1, Math.round(subset.length * referenceEarlyFailRate))

  const sweeps: LeftTruncationPsiPoint[] = psiMultipliers.map((psi) => {
    const extraInfantDeaths = psi <= 1 ? 0 : Math.round((psi - 1) * baseInfantDeaths)
    const augmented: SurvivalObservation[] = [...subset]
    const maxInfantT = Math.max(1, Math.min(5, tau))
    for (let k = 0; k < extraInfantDeaths; k += 1) {
      augmented.push({ time: 1 + (k % maxInfantT), event: 1 })
    }
    const km = computeKaplanMeier(augmented, [tau], [])
    const s = km.horizons[0]?.survival ?? 0
    return {
      psi,
      extraInfantDeaths,
      baseInfantDeaths,
      survivalAtTau: round(s, 4),
      deltaVsObservedPp: obsAtTau === null ? 0 : round((s - obsAtTau) * 100, 2)
    }
  })

  return {
    epoch,
    n: subset.length,
    tau,
    observedEarlyDeaths,
    referenceEarlyFailRate: round(referenceEarlyFailRate, 4),
    observedSurvivalAtTau: obsAtTau,
    basis,
    sweeps
  }
}

export const computeManskiZombieBounds = (
  stratum: string,
  rows: readonly Pick<
    UnpackedCohortRow,
    'analysis_duration_years' | 'observed_lifespan_years' | 'is_terminal_death' | 'lifecycle_status'
  >[],
  horizons: readonly number[] = [5, 10, 20]
): ManskiZombieBoundsResult => {
  const primaryObs: SurvivalObservation[] = rows.map((r) => ({
    time: r.analysis_duration_years,
    event: r.is_terminal_death === 1 ? 1 : 0
  }))
  const worstObs: SurvivalObservation[] = rows.map((r) =>
    r.lifecycle_status === 'zombie'
      ? { time: Math.max(0.5, Math.floor(r.observed_lifespan_years / 2)), event: 1 }
      : { time: r.analysis_duration_years, event: r.is_terminal_death === 1 ? 1 : 0 }
  )
  const kmPrimary = computeKaplanMeier(primaryObs, horizons, [])
  const kmWorst = computeKaplanMeier(worstObs, horizons, [])
  return {
    stratum,
    n: rows.length,
    zombieCount: rows.filter((r) => r.lifecycle_status === 'zombie').length,
    maxObservedT: kmPrimary.maxObservedT,
    horizons: horizons.map((h, idx) => {
      const p = kmPrimary.horizons[idx]?.survival ?? null
      const w = kmWorst.horizons[idx]?.survival ?? null
      return {
        horizon: h,
        primarySurvival: p,
        bestCaseSurvival: p,
        worstCaseSurvival: w,
        intervalWidthPp: p !== null && w !== null ? round((p - w) * 100, 2) : null
      }
    })
  }
}

export const computeSupplyEraDeltas = (supplyRows: readonly UnpackedSupplyRow[]): SupplyEraDeltaRow[] => {
  const seriesMap = new Map<string, UnpackedSupplyRow[]>()
  for (const sr of supplyRows) {
    const k = `${sr.supply_layer}|${sr.series_kind}|${sr.registry_source}|${sr.metric_name}`
    const arr = seriesMap.get(k) ?? []
    arr.push(sr)
    seriesMap.set(k, arr)
  }

  const deltas: SupplyEraDeltaRow[] = []
  for (const arr of seriesMap.values()) {
    const sorted = [...arr].sort((a, b) => a.period.localeCompare(b.period))
    const first = sorted[0]
    if (!first) continue
    const baseline = sorted.find((r) => r.period === '2021') ?? sorted.find((r) => r.period === '2022') ?? null
    const latest =
      [...sorted].reverse().find((r) => r.period === '2026') ??
      [...sorted].reverse().find((r) => r.period === '2025') ??
      [...sorted].reverse().find((r) => r.period === '2024') ??
      null
    if (!baseline || !latest || baseline.period === latest.period) continue
    const ratio = baseline.value > 0 ? round(latest.value / baseline.value, 4) : null
    const pctChange = baseline.value > 0 ? round(((latest.value - baseline.value) / baseline.value) * 100, 2) : null
    deltas.push({
      supplyLayer: first.supply_layer,
      seriesKind: first.series_kind,
      registrySource: first.registry_source,
      metricName: first.metric_name,
      baselinePeriod: baseline.period,
      baselineValue: baseline.value,
      latestPeriod: latest.period,
      latestValue: latest.value,
      ratio,
      pctChange,
      isNegativeControl: isNegativeControlMetric(first.registry_source, first.metric_name)
    })
  }
  return deltas
}

// === Cohort Convenience Wrappers ===

const toObs = (rows: readonly UnpackedCohortRow[]): SurvivalObservation[] =>
  rows.map((r) => ({ time: r.analysis_duration_years, event: r.is_terminal_death === 1 ? 1 : 0 }))

const toCompeting = (rows: readonly UnpackedCohortRow[]): CompetingRiskObservation[] =>
  rows.map((r) => ({ time: r.analysis_duration_years, cause: r.competing_event_code }))

const medianOf = (nums: readonly number[]): number | null => {
  if (nums.length === 0) return null
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  if (s.length % 2 === 1) return s[mid] ?? null
  return ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2
}

export const computeSegmentSurvival = (rows: readonly UnpackedCohortRow[]): Record<string, KaplanMeierResult> => {
  const out: Record<string, KaplanMeierResult> = {}
  for (const seg of SEGMENT_ORDER) {
    out[seg] = computeKaplanMeier(toObs(rows.filter((r) => r.segment === seg)))
  }
  return out
}

export const computeLaunchEpochSurvival = (rows: readonly UnpackedCohortRow[]): Record<string, KaplanMeierResult> => {
  const out: Record<string, KaplanMeierResult> = {}
  for (const ep of EPOCH_ORDER) {
    out[ep] = computeKaplanMeier(toObs(rows.filter((r) => r.launch_epoch === ep)))
  }
  return out
}

export const computeExogenousOwnershipSurvival = (
  rows: readonly UnpackedCohortRow[]
): Record<string, KaplanMeierResult> => {
  const out: Record<string, KaplanMeierResult> = {}
  for (const reg of INIT_REGIME_ORDER) {
    out[reg] = computeKaplanMeier(toObs(rows.filter((r) => r.initial_ownership_regime === reg)))
  }
  return out
}

export const computeEndOfLifeTierSurvival = (rows: readonly UnpackedCohortRow[]): Record<string, KaplanMeierResult> => {
  const out: Record<string, KaplanMeierResult> = {}
  for (const tier of CURRENT_TIER_ORDER) {
    out[tier] = computeKaplanMeier(toObs(rows.filter((r) => r.ownership_revocability_tier === tier)))
  }
  return out
}

export const computeAiVsWebMobileComparison = (rows: readonly UnpackedCohortRow[]) => {
  const aiNativeRows = rows.filter((r) => r.is_ai_native_2022_plus_flag === 1)
  const webMobileRows = rows.filter(
    (r) =>
      r.launch_epoch === '2008-2021' &&
      (r.initial_distribution_model === 'web_saas' || r.initial_distribution_model === 'mobile_app_store')
  )
  const pre2022Rows = rows.filter((r) => r.is_ai_era_launch_2022_plus === 0)
  const post2022Rows = rows.filter((r) => r.is_ai_era_launch_2022_plus === 1)
  return {
    aiNative2022Plus: computeKaplanMeier(toObs(aiNativeRows), [1, 2, 3, 4, 5], [2, 3, 4]),
    webMobile2008To2021: computeKaplanMeier(toObs(webMobileRows), [1, 2, 3, 4, 5, 10], [2, 3, 4, 5, 10]),
    logRankTau3: computeLogRank(toObs(aiNativeRows), toObs(webMobileRows), 3),
    logRankTau4: computeLogRank(toObs(aiNativeRows), toObs(webMobileRows), 4),
    logRankAll2022VsPre2022Tau4: computeLogRank(toObs(post2022Rows), toObs(pre2022Rows), 4)
  }
}

export const computeCohortCompetingRisks = (rows: readonly UnpackedCohortRow[]) => {
  const bySegment: Record<string, AalenJohansenResult> = {}
  for (const seg of SEGMENT_ORDER) {
    bySegment[seg] = computeAalenJohansen(toCompeting(rows.filter((r) => r.segment === seg)))
  }
  const byInitialRegime: Record<string, AalenJohansenResult> = {}
  for (const reg of INIT_REGIME_ORDER) {
    byInitialRegime[reg] = computeAalenJohansen(toCompeting(rows.filter((r) => r.initial_ownership_regime === reg)))
  }
  return { bySegment, byInitialRegime }
}

export const computePerpetualImmortalTimeSuite = (rows: readonly UnpackedCohortRow[]) => {
  const initPerpRows = rows.filter((r) => r.is_initial_perpetual === 1)
  const broadSwitchers = initPerpRows.filter((r) => r.is_broad_recurring_switcher === 1)
  const undatedDeadSwitchers = broadSwitchers.filter((r) => r.pricing_shift_year === null).map((r) => r.product_id)
  const switchAges = broadSwitchers.map((r) => r.switch_age_years).filter((v): v is number => typeof v === 'number')

  const dated98Records: TimeVaryingRecord[] = initPerpRows
    .filter((r) => !(r.is_broad_recurring_switcher === 1 && r.pricing_shift_year === null))
    .map((r) => ({
      id: r.product_id,
      duration: r.analysis_duration_years,
      event: r.is_terminal_death === 1 ? 1 : 0,
      switched: r.is_broad_recurring_switcher === 1,
      switchTime:
        r.is_broad_recurring_switcher === 1 && r.switch_age_years !== null ? Math.max(0.5, r.switch_age_years) : null
    }))

  const midpoint100Records: TimeVaryingRecord[] = initPerpRows.map((r) => ({
    id: r.product_id,
    duration: r.analysis_duration_years,
    event: r.is_terminal_death === 1 ? 1 : 0,
    switched: r.is_broad_recurring_switcher === 1,
    switchTime:
      r.is_broad_recurring_switcher === 1
        ? r.switch_age_years !== null
          ? Math.max(0.5, r.switch_age_years)
          : Math.max(0.5, r.analysis_duration_years / 2)
        : null
  }))

  const landmarks = [5, 10, 15, 20].map((L) => {
    const eligible = dated98Records.filter((r) => r.duration > L)
    const sw = eligible
      .filter((r) => r.switched && r.switchTime !== null && r.switchTime <= L)
      .map((r) => ({ time: r.duration - L, event: r.event }))
    const un = eligible
      .filter((r) => !(r.switched && r.switchTime !== null && r.switchTime <= L))
      .map((r) => ({ time: r.duration - L, event: r.event }))
    return {
      landmarkYear: L,
      nEligible: eligible.length,
      switchedByLandmark: sw.length,
      unswitchedByLandmark: un.length,
      logRank: sw.length > 0 && un.length > 0 ? computeLogRank(sw, un) : null
    }
  })

  return {
    initialPerpetualCount: initPerpRows.length,
    broadSwitchersTotal: broadSwitchers.length,
    datedSwitchersCount: broadSwitchers.length - undatedDeadSwitchers.length,
    undatedDeadSwitchers,
    switchAges,
    switchAgeMin: switchAges.length > 0 ? Math.min(...switchAges) : null,
    switchAgeMedian: medianOf(switchAges),
    switchAgeMean: switchAges.length > 0 ? round(switchAges.reduce((a, b) => a + b, 0) / switchAges.length, 2) : null,
    switchAgeMax: switchAges.length > 0 ? Math.max(...switchAges) : null,
    mantelByarDated98: computeMantelByar(dated98Records),
    mantelByarMidpoint100: computeMantelByar(midpoint100Records),
    simonMakuchDated98: computeSimonMakuch(dated98Records, [5, 10, 15, 20, 30]),
    landmarks
  }
}

export const computeCohortLeftTruncationAndManski = (rows: readonly UnpackedCohortRow[]) => {
  const ref0821Km = computeKaplanMeier(toObs(rows.filter((r) => r.launch_epoch === '2008-2021')), [5], [])
  const refEarlyFailRate = 1 - (ref0821Km.horizons[0]?.survival ?? 0.8539)
  return {
    leftTruncationEpochs: [
      computeLeftTruncationBounds(
        '1948-1989',
        toObs(rows.filter((r) => r.launch_epoch === '1948-1989')),
        [1, 2, 5, 10],
        10,
        refEarlyFailRate
      ),
      computeLeftTruncationBounds(
        '1990-2007',
        toObs(rows.filter((r) => r.launch_epoch === '1990-2007')),
        [1, 2, 5, 10],
        10,
        refEarlyFailRate
      )
    ],
    manskiZombieBounds: [
      computeManskiZombieBounds('all_cohort', rows, [5, 10, 20]),
      ...SEGMENT_ORDER.map((seg) =>
        computeManskiZombieBounds(
          seg,
          rows.filter((r) => r.segment === seg),
          [5, 10, 20]
        )
      )
    ]
  }
}

// === Strictly Bipartite Acyclic Sankey Builders ===

export const buildMonetizationFlowLinks = (rows: readonly UnpackedCohortRow[]): SankeyGraph => {
  const leftSet = new Set<string>()
  const rightSet = new Set<string>()
  const counts = new Map<string, { fromKey: string; toKey: string; source: string; target: string; value: number }>()

  for (const r of rows) {
    const fromLabel = MONETIZATION_LABELS[r.initial_monetization_model] ?? r.initial_monetization_model
    const toLabel = MONETIZATION_LABELS[r.current_monetization_model] ?? r.current_monetization_model
    const source = `Init: ${fromLabel}`
    const target = `Now: ${toLabel}`
    leftSet.add(source)
    rightSet.add(target)
    const edgeKey = `${r.initial_monetization_model} -> ${r.current_monetization_model}`
    const existing = counts.get(edgeKey)
    if (existing) {
      existing.value += 1
    } else {
      counts.set(edgeKey, {
        fromKey: r.initial_monetization_model,
        toKey: r.current_monetization_model,
        source,
        target,
        value: 1
      })
    }
  }

  const nodes: SankeyNode[] = [
    ...[...leftSet].sort().map((name) => ({ name, depth: 0 as const })),
    ...[...rightSet].sort().map((name) => ({ name, depth: 1 as const }))
  ]
  const links: SankeyLink[] = [...counts.values()].sort((a, b) => b.value - a.value)
  return { nodes, links }
}

export const buildOwnershipRatchetFlowLinks = (rows: readonly UnpackedCohortRow[]): SankeyGraph => {
  const leftSet = new Set<string>()
  const rightSet = new Set<string>()
  const counts = new Map<string, { fromKey: string; toKey: string; source: string; target: string; value: number }>()

  for (const r of rows) {
    const fromLabel = REGIME_LABELS[r.initial_ownership_regime] ?? r.initial_ownership_regime
    const toLabel = TIER_LABELS[r.ownership_revocability_tier] ?? r.ownership_revocability_tier
    const source = `t=0: ${fromLabel}`
    const target = `Current: ${toLabel}`
    leftSet.add(source)
    rightSet.add(target)
    const edgeKey = `${r.initial_ownership_regime} -> ${r.ownership_revocability_tier}`
    const existing = counts.get(edgeKey)
    if (existing) {
      existing.value += 1
    } else {
      counts.set(edgeKey, {
        fromKey: r.initial_ownership_regime,
        toKey: r.ownership_revocability_tier,
        source,
        target,
        value: 1
      })
    }
  }

  const nodes: SankeyNode[] = [
    ...INIT_REGIME_ORDER.map((k) => `t=0: ${REGIME_LABELS[k] ?? k}`)
      .filter((n) => leftSet.has(n))
      .map((name) => ({ name, depth: 0 as const })),
    ...CURRENT_TIER_ORDER.map((k) => `Current: ${TIER_LABELS[k] ?? k}`)
      .filter((n) => rightSet.has(n))
      .map((name) => ({ name, depth: 1 as const }))
  ]
  const links: SankeyLink[] = [...counts.values()].sort((a, b) => b.value - a.value)
  return { nodes, links }
}

// === Curated Paper X Constants (Grounded in content/software/historical-laws-of-software-longevity.md) ===

export const PAPER_X_LAWS_L1_TO_L6: readonly PaperXLawItem[] = [
  {
    id: 'L1',
    title: 'Platform Shifts & Complementary-Asset Anchoring',
    lawSummary:
      'Architectural shifts destroy stand-alone leaders, yet incumbents holding specialized complementary assets and enterprise switching buffers survive decades longer.',
    empiricalAnchor:
      'desktop S(20)=0.6666 (OS/360 62 yr, CICS 57 yr); Cox t<=10 LRT=11.76 (p=0.0083) vs t>10 LRT=1.10 (p=0.7774).',
    counterId: 'Counter-L1',
    counterTitle: 'Architectural Collapse & Left-Truncation',
    counterSummary:
      'WordStar, Lotus 1-2-3, NetWare, and Netscape collapsed; psi=5x left-truncation drops 1948-1989 S(10) from 0.9370 to 0.5918.',
    bullFalsification: '>=30% of 2015-2021 public ERP/SaaS leaders lose >=35% real revenue to AI clean-sheet entrants.',
    bearConfirmation:
      'System-of-record incumbents hold >=85% gross retention and positive real FCF despite oversupply.',
    window: '2027-2032'
  },
  {
    id: 'L2',
    title: 'Distribution Gatekeeping & Two-Sided Rent-Seeking',
    lawSummary:
      'Falling marginal code creation shifts scarcity downstream into gatekept distribution, producing zero-revenue tails in ungated layers and purges in curated stores.',
    empiricalAnchor:
      'GitHub 2.91x, Cargo 4.29x, npm +31.24% wedge, Steam $642 median, CWS 80% <100 users vs Apple 24.85%-27.53% rejections.',
    counterId: 'Counter-L2',
    counterTitle: 'Storefront Curation & Discovery Surplus',
    counterSummary:
      'Curated rejections, malware screening, payment rails, and tax compliance expand buyer trust and complementor WTP versus raw spam tails.',
    bullFalsification:
      'Ungated registries see median 2026-cohort downloads/revenues rise >=2x vs 2022 with flat rejection rates.',
    bearConfirmation:
      'Curated stores hold >=20% rejection/purge intensity while >=50% of Steam/CWS supply stays <$1k/<100 users.',
    window: '2027-2030'
  },
  {
    id: 'L3',
    title: 'Lock-In Durability, GAAP Fish Curves & Backlash Boundary',
    lawSummary:
      'Lock-in drives pricing power during subscription pivots after multi-year GAAP troughs, not intrinsic survival; retroactive extraction fails where multi-homing holds.',
    empiricalAnchor:
      'Adobe -65.0% -> $23.77B; Mantel-Byar collapses chi2 -91.17%/-99.30%; Unity -17.1% FY24 & fee cancel.',
    counterId: 'Counter-L3',
    counterTitle: 'Lock-In Porosity & Multi-Homing Limits',
    counterSummary:
      'Platform quality beats pure installed base (Zhu & Iansiti 2012); Unity revolted under Godot/Unreal competition.',
    bullFalsification:
      'Prospective n>=100 cohort shows Mantel-Byar switch survival p<0.01 OR VMware >60% OPM w/ <10% defection.',
    bearConfirmation: 'Mantel-Byar p>=0.05 persists AND Broadcom/VMware loses >=25% workloads or <60% OPM.',
    window: '2027-2035'
  },
  {
    id: 'L4',
    title: 'One-Way Ownership-Revocability Ratchet & Disclosure Ceiling',
    lawSummary:
      'Revocability drifts monotonically rightward (cloud_revocable 8.33% -> 85.71%, 0/126 reversals); 2024-2026 laws mandate checkout disclosure rather than transferable title.',
    empiricalAnchor:
      '0/10 playable terminal cloud games vs 10/11 continued OSS; EC C(2026) 4110 (1.29M sigs) declines mandate.',
    counterId: 'Counter-L4',
    counterTitle: 'Cloud Welfare, OSS Abandonment & Offline Niches',
    counterSummary:
      'Cloud funds CVE patching, sync, and GPU inference; landmark OSS overstates typical package survival; 6/42 2022-2026 launches are offline.',
    bullFalsification:
      'EU/UK/US enacts binding EOL offline-unlock escrow OR >=25% of top-20 2027-2031 launches ship offline builds.',
    bearConfirmation:
      'Zero binding playability mandates enact AND cloud_revocable stays >=80% across commercial launches.',
    window: '2027-2032'
  },
  {
    id: 'L5',
    title: 'Accidental-Friction Compression vs. Verification Wall',
    lawSummary:
      '681.8x-865.8x API deflation collapses draft-code emission cost while mature-repo verification, security review, and architectural coherence resist compression.',
    empiricalAnchor:
      'SO -99.32% vs METR early-2025 -18.8% (+38.8 pp gap), DORA -7.2% stability, GitClear 4x clones, SO trust 43%->33%.',
    counterId: 'Counter-L5',
    counterTitle: 'Greenfield & Mature-CI RCT Speedups',
    counterSummary:
      'Bounded, well-tested tasks show strong AI gains (Cui +26.08%, Peng +55.8%); DORA 2025 frames AI as CI/CD amplifier.',
    bullFalsification:
      'Preregistered >=10k LOC legacy RCTs hit >=+30% net speedup with flat or falling defect/CVE rates.',
    bearConfirmation: 'Mature-repo RCTs stay <+10% net speedup or show rising revert/clone/CVE rates despite >5x LOC.',
    window: '2027-2030'
  },
  {
    id: 'L6',
    title: 'Pre-AI to AI-Era Structural Continuity & GPT Co-Invention',
    lawSummary:
      'Generative AI behaves as a classic General Purpose Technology whose organizational redesign, liability, and verification complements lag prediction-cost drops.',
    empiricalAnchor:
      'AI-native (n=32, maxT=4) S(3)=0.8138 vs 2008-2021 web/mobile 0.9240 (tau=3 p=0.0793, tau=4 p=0.0500).',
    counterId: 'Counter-L6',
    counterTitle: 'Regime A Post-Code Discontinuity Risk',
    counterSummary:
      'If verified autonomous synthesis cuts ERP migration and schema-rewrite costs nonlinearly, historical switching moats break outside the 1948-2021 envelope.',
    bullFalsification:
      'AI-native converges +-5 pp of 2008-2021 web/mobile at tau=8 yr AND agentic rewrites cut ERP migration >=80%.',
    bearConfirmation: 'AI-native trails 2008-2021 web/mobile by >=10 pp at tau=8 yr while org redesign dominates TFP.',
    window: '2027-2035'
  }
] as const

export const GAAP_FISH_CURVE_ANCHORS: readonly GaapFishCurveAnchor[] = [
  {
    company: 'Adobe (Creative Cloud)',
    pattern: 'Hard cutoff (2012-2014)',
    trough: 'FY14 OpInc $0.413B (-65.0% vs FY12 $1.180B)',
    recovery: 'FY25 $23.769B rev / $8.706B OpInc (96.4% sub)',
    takeaway: 'Deep workflow lock-in cleared a 2-year GAAP trough into annuity margins.'
  },
  {
    company: 'Autodesk (CAD/BIM)',
    pattern: 'Hard cutoff (2015-2018)',
    trough: 'FY18 -$509.1M GAAP OpLoss (vs FY15 +$121M)',
    recovery: 'FY26 $7.206B rev / $1.578B OpInc',
    takeaway: 'Severe multi-year trough followed by durable high-retention cloud seat base.'
  },
  {
    company: 'Atlassian (Server EOL)',
    pattern: 'Managed migration (2020-2024)',
    trough: 'FY24 maintenance -55.7% YoY',
    recovery: 'FY24 subscription +34.3% YoY',
    takeaway: 'Phased Server EOL cushioned cash flows via Data Center bridging.'
  },
  {
    company: 'Broadcom / VMware',
    pattern: 'Bundling repricing (FY24-FY25)',
    trough: 'Customer defection & litigation backlash',
    recovery: 'Infra SW OpInc +148% FY24 ($13.98B), +49% FY25 ($20.77B)',
    takeaway: 'Hypervisor lock-in absorbed steep repricing; long-run churn remains open.'
  },
  {
    company: 'Unity (Runtime Fee)',
    pattern: 'Retroactive toll (Sep 2023)',
    trough: 'FY24 rev -17.1% ($1.813B), -$755.1M OpLoss',
    recovery: 'CEO exit (Oct 2023); fee cancelled (Sep 2024)',
    takeaway: 'Contestability (Godot/Unreal) sets hard upper bound on retroactive extraction.'
  },
  {
    company: 'Microsoft (Office 365)',
    pattern: 'Dual-track coexistence',
    trough: 'Zero negative OpInc trough',
    recovery: 'FY12 $73.723B -> FY16 $85.320B (+ LTSC 2024)',
    takeaway: 'Parallel perpetual + subscription tracks avoided hard-cutoff GAAP shocks.'
  }
] as const

// === Filters, CSV Builders & Deep Links ===

export interface CohortFilters {
  readonly query?: string
  readonly segment?: string
  readonly epoch?: string
  readonly initRegime?: string
  readonly revocability?: string
  readonly lifecycle?: string
  readonly datedShiftsOnly?: boolean
  readonly narrowSwitchOnly?: boolean
  readonly broadSwitchOnly?: boolean
  readonly seatToUsageOnly?: boolean
}

export const filterCohort = (rows: readonly UnpackedCohortRow[], filters: CohortFilters): UnpackedCohortRow[] => {
  const q = (filters.query ?? '').trim().toLowerCase()
  return rows.filter((r) => {
    if (filters.segment && filters.segment !== 'all' && r.segment !== filters.segment) return false
    if (filters.epoch && filters.epoch !== 'all' && r.launch_epoch !== filters.epoch) return false
    if (filters.initRegime && filters.initRegime !== 'all' && r.initial_ownership_regime !== filters.initRegime)
      return false
    if (
      filters.revocability &&
      filters.revocability !== 'all' &&
      r.ownership_revocability_tier !== filters.revocability
    )
      return false
    if (filters.lifecycle && filters.lifecycle !== 'all' && r.lifecycle_status !== filters.lifecycle) return false
    if (filters.datedShiftsOnly && r.pricing_shift_year === null) return false
    if (filters.narrowSwitchOnly && r.perpetual_to_subscription_flag !== 1) return false
    if (filters.broadSwitchOnly && r.is_broad_recurring_switcher !== 1) return false
    if (filters.seatToUsageOnly && r.seat_to_usage_or_outcome_flag !== 1) return false
    if (q.length > 0) {
      const hay =
        `${r.product_id} ${r.name} ${r.vendor_name} ${r.business_category} ${r.segment} ${r.pricing_shift_summary ?? ''} ${r.failure_mechanism ?? ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export interface SupplyFilters {
  readonly query?: string
  readonly layer?: string
  readonly registry?: string
  readonly metric?: string
}

export const filterSupplyRows = (rows: readonly UnpackedSupplyRow[], filters: SupplyFilters): UnpackedSupplyRow[] => {
  const q = (filters.query ?? '').trim().toLowerCase()
  return rows.filter((r) => {
    if (filters.layer && filters.layer !== 'all' && r.supply_layer !== filters.layer) return false
    if (filters.registry && filters.registry !== 'all' && r.registry_source !== filters.registry) return false
    if (filters.metric && filters.metric !== 'all' && r.metric_name !== filters.metric) return false
    if (q.length > 0) {
      const hay =
        `${r.registry_source} ${r.metric_name} ${r.period} ${r.supply_layer} ${r.truncation_risk_class} ${r.source_id}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export interface RevocationFilters {
  readonly query?: string
  readonly jurisdiction?: string
  readonly regime?: string
  readonly posture?: string
  readonly impactDirection?: string
}

export const filterRevocations = (
  rows: readonly UnpackedRevocationEvent[],
  filters: RevocationFilters
): UnpackedRevocationEvent[] => {
  const q = (filters.query ?? '').trim().toLowerCase()
  return rows.filter((r) => {
    if (filters.jurisdiction && filters.jurisdiction !== 'all' && r.country_iso2 !== filters.jurisdiction) return false
    if (filters.regime && filters.regime !== 'all' && r.event_regime !== filters.regime) return false
    if (filters.posture && filters.posture !== 'all' && r.legal_posture !== filters.posture) return false
    if (filters.impactDirection && filters.impactDirection !== 'all' && r.impact_direction !== filters.impactDirection)
      return false
    if (q.length > 0) {
      const hay =
        `${r.event_id} ${r.date} ${r.jurisdiction} ${r.docket_or_statute_id ?? ''} ${r.summary} ${r.linked_org_names.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterMilestones = (rows: readonly UnpackedMilestone[], query: string): UnpackedMilestone[] => {
  const q = query.trim().toLowerCase()
  if (!q) return [...rows]
  return rows.filter((m) =>
    `${m.event_id} ${m.date} ${m.epoch_id} ${m.category} ${m.title} ${m.summary} ${m.linked_entity_ids.join(' ')}`
      .toLowerCase()
      .includes(q)
  )
}

export const buildCohortCsvRows = (rows: readonly UnpackedCohortRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    product_id: r.product_id,
    name: r.name,
    vendor_name: r.vendor_name,
    segment: r.segment,
    release_year: r.release_year,
    launch_epoch: r.launch_epoch,
    lifecycle_status: r.lifecycle_status,
    observed_lifespan_years: r.observed_lifespan_years,
    analysis_duration_years: r.analysis_duration_years,
    initial_ownership_regime: r.initial_ownership_regime,
    ownership_revocability_tier: r.ownership_revocability_tier,
    revocability_ratchet_direction: r.revocability_ratchet_direction,
    initial_monetization_model: r.initial_monetization_model,
    current_monetization_model: r.current_monetization_model,
    pricing_shift_year: r.pricing_shift_year,
    failure_or_exit_year: r.failure_or_exit_year,
    evidence_tier: r.evidence_tier,
    source_count: r.source_count
  }))

export const buildSupplyCsvRows = (rows: readonly UnpackedSupplyRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    supply_layer: r.supply_layer,
    series_kind: r.series_kind,
    registry_source: r.registry_source,
    metric_name: r.metric_name,
    period: r.period,
    value: r.value,
    unit: r.unit,
    yoy_pct_change: r.yoy_pct_change,
    truncation_risk_class: r.truncation_risk_class,
    evidence_tier: r.evidence_tier,
    source_id: r.source_id
  }))

export const buildRevocationsCsvRows = (rows: readonly UnpackedRevocationEvent[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    event_id: r.event_id,
    date: r.date,
    country_iso2: r.country_iso2,
    jurisdiction: r.jurisdiction,
    event_regime: r.event_regime,
    impact_direction: r.impact_direction,
    docket_or_statute_id: r.docket_or_statute_id,
    legal_posture: r.legal_posture,
    evidence_tier: r.evidence_tier,
    source_id: r.source_id,
    sha_verified: r.has_sha ? 'yes' : 'no',
    summary: r.summary
  }))

export const buildMilestonesCsvRows = (rows: readonly UnpackedMilestone[]): Record<string, CsvPrimitive>[] =>
  rows.map((m) => ({
    event_id: m.event_id,
    date: m.date,
    epoch_id: m.epoch_id,
    category: m.category,
    title: m.title,
    source_id: m.source_id,
    summary: m.summary
  }))

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)
