import { useCallback, useEffect, useRef, useState } from 'react'
import { advanceSimulationClock, createSimulationClock, type SimulationClockState } from './clock'

export interface SimulationClockController extends SimulationClockState {
  setTimestamp: (timestampMs: number) => void
  setRate: (rate: number) => void
  togglePlaying: () => void
  resetToNow: () => void
}

export const useSimulationClock = (): SimulationClockController => {
  const [clock, setClock] = useState(createSimulationClock)
  const lastFrame = useRef<number | null>(null)

  useEffect(() => {
    let frameId = 0
    const frame = (time: number) => {
      if (lastFrame.current !== null) {
        const delta = Math.min(time - lastFrame.current, 250)
        setClock((current) => advanceSimulationClock(current, delta))
      }
      lastFrame.current = time
      frameId = requestAnimationFrame(frame)
    }
    frameId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(frameId)
  }, [])

  return {
    ...clock,
    setTimestamp: useCallback((timestampMs: number) => setClock((current) => ({ ...current, timestampMs })), []),
    setRate: useCallback((rate: number) => setClock((current) => ({ ...current, rate })), []),
    togglePlaying: useCallback(() => setClock((current) => ({ ...current, isPlaying: !current.isPlaying })), []),
    resetToNow: useCallback(() => setClock((current) => ({ ...current, timestampMs: Date.now() })), []),
  }
}
