export interface SimulationClockState {
  timestampMs: number
  rate: number
  isPlaying: boolean
}

export const advanceSimulationClock = (
  state: SimulationClockState,
  realDeltaMs: number,
): SimulationClockState => {
  if (!state.isPlaying || realDeltaMs <= 0) return state
  return { ...state, timestampMs: state.timestampMs + realDeltaMs * state.rate }
}

export const createSimulationClock = (timestampMs = Date.now()): SimulationClockState => ({
  timestampMs,
  rate: 86_400,
  isPlaying: true,
})
