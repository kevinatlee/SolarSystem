import { describe, expect, it } from 'vitest'
import { advanceSimulationClock, type SimulationClockState } from './clock'

const clock = (overrides: Partial<SimulationClockState> = {}): SimulationClockState => ({ timestampMs: 1_000, rate: 2, isPlaying: true, ...overrides })

describe('simulation clock', () => {
  it('advances independently of frame rate', () => {
    expect(advanceSimulationClock(clock(), 250).timestampMs).toBe(1_500)
  })
  it('does not advance while paused', () => {
    expect(advanceSimulationClock(clock({ isPlaying: false }), 250).timestampMs).toBe(1_000)
  })
  it('supports reverse time', () => {
    expect(advanceSimulationClock(clock({ rate: -10 }), 250).timestampMs).toBe(-1_500)
  })
  it('preserves a long frame gap at accelerated simulation rates', () => {
    expect(advanceSimulationClock(clock({ rate: 86_400 }), 5_000).timestampMs).toBe(432_001_000)
  })
})
