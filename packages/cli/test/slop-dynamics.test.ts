import { describe, expect, test } from 'bun:test'
import {
  computeCheckpointedReliability,
  computeMcpCompressionGain,
  computeStepReliabilityCurve,
  inferEffectiveStepMultiplier,
  simulateSlopDynamics
} from '../src/slop-dynamics.ts'

describe('@ai-research/cli P3.12 Model Collapse vs. Accumulation vs. Model Graying dynamics', () => {
  test('Shumailov replacement diverges linearly while Gerstgrasser stationary accumulation stays strictly bounded below pi^2/6', () => {
    const sim = simulateSlopDynamics({ generations: 20, unitSampleVar: 1.0 })
    const g0 = sim.trajectory[0]
    const g1 = sim.trajectory[1]
    const g20 = sim.finalGen

    expect(g0?.shumailovReplacementMse).toBe(1)
    expect(g0?.gerstgrasserAccumMse).toBe(1)
    expect(g1?.shumailovReplacementMse).toBe(2)
    expect(g1?.gerstgrasserAccumMse).toBe(1.25)

    // Linear unbounded divergence under replacement vs bounded harmonic asymptote under accumulation
    expect(g20.shumailovReplacementMse).toBe(21)
    expect(g20.gerstgrasserAccumMse).toBeLessThan(sim.gerstgrasserAsymptote)
    expect(g20.gerstgrasserAccumMse).toBeGreaterThan(1.59)
    expect(sim.replacementToAccumRatioAtFinal).toBeGreaterThan(13)

    // Even at t=100, Gerstgrasser accumulation remains strictly below pi^2/6 (~1.6449)
    const longSim = simulateSlopDynamics({ generations: 100, unitSampleVar: 1.0 })
    expect(longSim.finalGen.shumailovReplacementMse).toBe(101)
    expect(longSim.finalGen.gerstgrasserAccumMse).toBeLessThan(longSim.gerstgrasserAsymptote)
  })

  test('Non-stationary post-2022 drift proves decaying human commons incurs unbounded Model Graying lag while fresh verified telemetry stays bounded', () => {
    const sim = simulateSlopDynamics({
      generations: 10,
      unitSampleVar: 1.0,
      driftPerGen: 0.5,
      humanInfluxDecayRate: 1.224,
      syntheticBatchWeight: 1.0,
      verifiedTelemetryAlpha: 0.5
    })
    const g10 = sim.finalGen

    // Frozen clean-room incurs exact quadratic drift bias (0.5 * 10)^2 = 25 + 1 = 26
    expect(g10.frozenCleanroomDriftMse).toBe(26)
    // Decaying open-web accumulation suffers severe lag bias (>15x variance baseline)
    expect(g10.decayingWebLagBiasSq).toBeGreaterThan(18)
    expect(g10.decayingWebGrayingMse).toBeGreaterThan(19)
    // Verified fresh telemetry keeps total MSE strictly bounded (< 1.0)
    expect(g10.verifiedFreshTelemetryMse).toBeLessThan(1.0)
    expect(sim.grayingToVerifiedRatioAtFinal).toBeGreaterThan(20)
  })

  test('P3.13 p^n compounding reliability, k-step checkpoint recovery, and MCP step compression match exact closed-form bounds', () => {
    const curve95 = computeStepReliabilityCurve([10, 25, 50, 100], 0.95)
    const p50 = curve95.find((c) => c.steps === 50)
    expect(p50?.unverifiedEndToEndPct).toBe(7.69)
    expect(p50?.requiredPerStepFor90Pct).toBe(99.7895)
    expect(p50?.requiredPerStepFor99Pct).toBe(99.9799)

    const ckpt = computeCheckpointedReliability(50, 0.95, 5, 2)
    expect(ckpt.unverifiedEndToEndPct).toBe(7.69)
    expect(ckpt.checkpointedEndToEndPct).toBeGreaterThan(89)
    expect(ckpt.reliabilityGainFactor).toBeGreaterThan(11)

    const mcp = computeMcpCompressionGain(50, 5, 0.98)
    expect(mcp.rawGuiSuccessPct).toBe(36.42)
    expect(mcp.mcpApiSuccessPct).toBe(90.39)
    expect(mcp.gainFactor).toBe(2.48)

    // Implied WorkArena L1 -> L3 effective step multiplier (GPT-5 79.1% -> 11.5%; Claude 3.5 56.4% -> 0.4%)
    expect(inferEffectiveStepMultiplier(0.791, 0.115)).toBe(9.22)
    expect(inferEffectiveStepMultiplier(0.564, 0.004)).toBe(9.64)
  })
})
