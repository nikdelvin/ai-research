export interface SlopDynamicsConfig {
  /** Number of post-2022 annual/model generations to simulate (default 20). */
  readonly generations?: number
  /** Per-generation sampling noise variance normalized by sample size: sigma^2 / n (default 1.0). */
  readonly unitSampleVar?: number
  /** True-world non-stationary concept drift per generation delta (in units of sqrt(unitSampleVar); default 0.5). */
  readonly driftPerGen?: number
  /** Exponential annual decay rate of fresh human web influx (default 1.224 = Stack Overflow -70.6%/yr). */
  readonly humanInfluxDecayRate?: number
  /** Synthetic weight relative to initial human batch per generation under decaying open-web accumulation (default 1.0). */
  readonly syntheticBatchWeight?: number
  /** Recency mixing weight alpha in (0, 1] for verified fresh Wave 3 / RLVR telemetry (default 0.5). */
  readonly verifiedTelemetryAlpha?: number
}

export interface SlopGenerationRow {
  readonly gen: number
  /** Shumailov et al. (Nature 2024) replacement MSE: (sigma^2/n) * (1 + t). */
  readonly shumailovReplacementMse: number
  /** Gerstgrasser et al. (COLM/ICLR 2024) stationary accumulation MSE: (sigma^2/n) * sum_{k=1}^{t+1} 1/k^2. */
  readonly gerstgrasserAccumMse: number
  /** Frozen pre-2022 clean-room anchor MSE under non-stationary drift: unitSampleVar + (delta * t)^2. */
  readonly frozenCleanroomDriftMse: number
  /** Decaying open-web accumulation ("Model Graying") total MSE = bias^2 + var under concept drift. */
  readonly decayingWebGrayingMse: number
  /** Decaying open-web accumulation squared lag bias alone (delta_t^2). */
  readonly decayingWebLagBiasSq: number
  /** Verified fresh telemetry / RLVR injection MSE under identical drift. */
  readonly verifiedFreshTelemetryMse: number
}

export interface SlopDynamicsSummary {
  readonly config: Required<SlopDynamicsConfig>
  readonly gerstgrasserAsymptote: number
  readonly trajectory: readonly SlopGenerationRow[]
  readonly finalGen: SlopGenerationRow
  readonly replacementToAccumRatioAtFinal: number
  readonly grayingToVerifiedRatioAtFinal: number
}

const round = (v: number, digits = 4): number => {
  const factor = 10 ** digits
  return Math.round(v * factor) / factor
}

/**
 * Closed-form deterministic verification of Shumailov replacement collapse vs.
 * Gerstgrasser stationary accumulation vs. Non-stationary post-2022 "Model Graying".
 */
export const simulateSlopDynamics = (input: SlopDynamicsConfig = {}): SlopDynamicsSummary => {
  const config: Required<SlopDynamicsConfig> = {
    generations: input.generations ?? 20,
    unitSampleVar: input.unitSampleVar ?? 1.0,
    driftPerGen: input.driftPerGen ?? 0.5,
    humanInfluxDecayRate: input.humanInfluxDecayRate ?? 1.224,
    syntheticBatchWeight: input.syntheticBatchWeight ?? 1.0,
    verifiedTelemetryAlpha: input.verifiedTelemetryAlpha ?? 0.5
  }

  const {
    generations,
    unitSampleVar,
    driftPerGen,
    humanInfluxDecayRate,
    syntheticBatchWeight,
    verifiedTelemetryAlpha
  } = config
  const gerstgrasserAsymptote = round((Math.PI * Math.PI * unitSampleVar) / 6, 4)

  const trajectory: SlopGenerationRow[] = []

  // Gerstgrasser stationary harmonic variance sum
  let accumVar = unitSampleVar

  // Decaying open-web accumulation state (starts with initial pre-2022 human stock W = 1, E[mu_hat] = 0, Var = unitSampleVar)
  let totalWeight = 1.0
  let grayingExpectedMean = 0.0
  let grayingVar = unitSampleVar

  // Verified fresh telemetry / RLVR exponential recency tracker (alpha weight on fresh ground-truth batch each gen)
  let verifiedExpectedMean = 0.0
  let verifiedVar = unitSampleVar

  for (let t = 0; t <= generations; t += 1) {
    const trueMean = driftPerGen * t
    const shumailovReplacementMse = unitSampleVar * (1 + t)

    if (t >= 1) {
      // Gerstgrasser Theorem 1 exact stationary accumulation variance increment: + (sigma^2/n) / (t+1)^2
      accumVar += unitSampleVar / ((t + 1) * (t + 1))

      // Decaying open-web accumulation: fresh human weight decays exponentially e^{-lambda * t}, synthetic stays active
      const freshHumanWeight = Math.exp(-humanInfluxDecayRate * t)
      const nextTotalWeight = totalWeight + freshHumanWeight + syntheticBatchWeight

      // Synthetic data centers at prior model estimate grayingExpectedMean; fresh human centers at trueMean
      const priorShare = (totalWeight + syntheticBatchWeight) / nextTotalWeight
      const freshShare = freshHumanWeight / nextTotalWeight
      grayingExpectedMean = priorShare * grayingExpectedMean + freshShare * trueMean

      // Variance contribution of prior estimator + new synthetic draw + attenuated fresh human draw (var = sigma^2 / w)
      const synVarTerm =
        syntheticBatchWeight > 0
          ? (syntheticBatchWeight / nextTotalWeight) ** 2 * (unitSampleVar / syntheticBatchWeight)
          : 0
      const humanVarTerm =
        freshHumanWeight > 1e-12 ? (freshHumanWeight / nextTotalWeight) ** 2 * (unitSampleVar / freshHumanWeight) : 0
      grayingVar = priorShare * priorShare * grayingVar + synVarTerm + humanVarTerm
      totalWeight = nextTotalWeight

      // Verified fresh telemetry / RLVR steady recency tracker
      verifiedExpectedMean = (1 - verifiedTelemetryAlpha) * verifiedExpectedMean + verifiedTelemetryAlpha * trueMean
      verifiedVar = (1 - verifiedTelemetryAlpha) ** 2 * verifiedVar + verifiedTelemetryAlpha ** 2 * unitSampleVar
    }

    const frozenCleanroomDriftMse = unitSampleVar + trueMean * trueMean
    const grayingBias = trueMean - grayingExpectedMean
    const decayingWebLagBiasSq = grayingBias * grayingBias
    const decayingWebGrayingMse = decayingWebLagBiasSq + grayingVar

    const verifiedBias = trueMean - verifiedExpectedMean
    const verifiedFreshTelemetryMse = verifiedBias * verifiedBias + verifiedVar

    trajectory.push({
      gen: t,
      shumailovReplacementMse: round(shumailovReplacementMse, 4),
      gerstgrasserAccumMse: round(accumVar, 4),
      frozenCleanroomDriftMse: round(frozenCleanroomDriftMse, 4),
      decayingWebGrayingMse: round(decayingWebGrayingMse, 4),
      decayingWebLagBiasSq: round(decayingWebLagBiasSq, 4),
      verifiedFreshTelemetryMse: round(verifiedFreshTelemetryMse, 4)
    })
  }

  const finalGen = trajectory[trajectory.length - 1]
  if (!finalGen) {
    throw new Error('Trajectory unexpectedly empty')
  }

  return {
    config,
    gerstgrasserAsymptote,
    trajectory,
    finalGen,
    replacementToAccumRatioAtFinal: round(finalGen.shumailovReplacementMse / finalGen.gerstgrasserAccumMse, 2),
    grayingToVerifiedRatioAtFinal: round(finalGen.decayingWebGrayingMse / finalGen.verifiedFreshTelemetryMse, 2)
  }
}

export interface StepReliabilityPoint {
  readonly steps: number
  readonly perStepReliability: number
  readonly unverifiedEndToEndPct: number
  readonly requiredPerStepFor90Pct: number
  readonly requiredPerStepFor99Pct: number
}

/** Compute exact unverified p^n decay and required per-step reliability p* = R^(1/n) for 90% and 99% targets. */
export const computeStepReliabilityCurve = (
  stepCounts: readonly number[],
  perStepReliability: number
): readonly StepReliabilityPoint[] => {
  return stepCounts.map((steps) => ({
    steps,
    perStepReliability,
    unverifiedEndToEndPct: round(perStepReliability ** steps * 100, 2),
    requiredPerStepFor90Pct: round(0.9 ** (1 / steps) * 100, 4),
    requiredPerStepFor99Pct: round(0.99 ** (1 / steps) * 100, 4)
  }))
}

export interface CheckpointedReliabilityResult {
  readonly totalSteps: number
  readonly checkpointIntervalK: number
  readonly chunks: number
  readonly maxRetriesPerChunk: number
  readonly perStepReliability: number
  readonly unverifiedEndToEndPct: number
  readonly chunkSuccessWithRetriesPct: number
  readonly checkpointedEndToEndPct: number
  readonly reliabilityGainFactor: number
}

/**
 * Exact end-to-end reliability under verifiable k-step checkpointing with up to r bounded retries per chunk:
 * P_chunk = 1 - (1 - p^k)^(1 + r), P_total = P_chunk^(n / k).
 * Holds strictly for reversible local steps; breaks down on irreversible external side effects.
 */
export const computeCheckpointedReliability = (
  totalSteps: number,
  perStepReliability: number,
  checkpointIntervalK: number,
  maxRetriesPerChunk: number
): CheckpointedReliabilityResult => {
  const chunks = totalSteps / checkpointIntervalK
  const unverified = perStepReliability ** totalSteps
  const singleChunkProb = perStepReliability ** checkpointIntervalK
  const chunkWithRetries = 1 - (1 - singleChunkProb) ** (1 + maxRetriesPerChunk)
  const totalWithCheckpoints = chunkWithRetries ** chunks
  return {
    totalSteps,
    checkpointIntervalK,
    chunks: round(chunks, 2),
    maxRetriesPerChunk,
    perStepReliability,
    unverifiedEndToEndPct: round(unverified * 100, 2),
    chunkSuccessWithRetriesPct: round(chunkWithRetries * 100, 2),
    checkpointedEndToEndPct: round(totalWithCheckpoints * 100, 2),
    reliabilityGainFactor: unverified > 1e-12 ? round(totalWithCheckpoints / unverified, 2) : 0
  }
}

export interface McpCompressionResult {
  readonly rawGuiSteps: number
  readonly compressedApiSteps: number
  readonly perStepReliability: number
  readonly rawGuiSuccessPct: number
  readonly mcpApiSuccessPct: number
  readonly gainFactor: number
}

/** Quantify end-to-end reliability gain from compressing n_gui pixel clicks into n_api typed MCP/API tool calls. */
export const computeMcpCompressionGain = (
  rawGuiSteps: number,
  compressedApiSteps: number,
  perStepReliability: number
): McpCompressionResult => {
  const guiProb = perStepReliability ** rawGuiSteps
  const apiProb = perStepReliability ** compressedApiSteps
  return {
    rawGuiSteps,
    compressedApiSteps,
    perStepReliability,
    rawGuiSuccessPct: round(guiProb * 100, 2),
    mcpApiSuccessPct: round(apiProb * 100, 2),
    gainFactor: guiProb > 1e-12 ? round(apiProb / guiProb, 2) : 0
  }
}

/** Implied effective step-count multiplier ln(p_L3) / ln(p_L1) under an i.i.d. p^n reliability model. */
export const inferEffectiveStepMultiplier = (l1Rate: number, l3Rate: number): number => {
  if (l1Rate <= 0 || l1Rate >= 1 || l3Rate <= 0 || l3Rate >= 1) return 0
  return round(Math.log(l3Rate) / Math.log(l1Rate), 2)
}
