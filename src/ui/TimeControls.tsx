import type { SimulationClockController } from '../simulation/useSimulationClock'

const SPEED_MAGNITUDES = [
  { value: 1, label: 'real time' },
  { value: 3_600, label: 'hour / sec' },
  { value: 86_400, label: 'day / sec' },
  { value: 2_592_000, label: 'month / sec' },
  { value: 31_557_600, label: 'year / sec' },
] as const

const SPEEDS = [
  ...[...SPEED_MAGNITUDES].reverse().map((speed) => ({
    value: -speed.value,
    label: `Reverse ${speed.label}`,
  })),
  ...SPEED_MAGNITUDES.map((speed) => ({
    value: speed.value,
    label: speed.value === 1 ? 'Real time' : `Forward ${speed.label}`,
  })),
]

const toDateTimeLocal = (timestampMs: number): string => {
  const date = new Date(timestampMs)
  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(timestampMs - offsetMs).toISOString().slice(0, 16)
}

export const TimeControls = ({ clock }: { clock: SimulationClockController }) => (
  <section className="time-controls panel" aria-label="Simulation time controls">
    <div className="time-heading">
      <div>
        <span className="eyebrow">Simulation time</span>
        <strong>{new Date(clock.timestampMs).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}</strong>
        <small>{new Date(clock.timestampMs).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC', hour12: false })} UTC</small>
      </div>
      <span className={`status-dot ${clock.isPlaying ? 'playing' : ''}`} aria-label={clock.isPlaying ? 'Playing' : 'Paused'} />
    </div>
    <div className="time-row">
      <button className="icon-button primary" onClick={clock.togglePlaying} aria-label={clock.isPlaying ? 'Pause' : 'Play'}>{clock.isPlaying ? 'Ⅱ' : '▶'}</button>
      <button className="icon-button" onClick={() => clock.setRate(-Math.abs(clock.rate || 86_400))} aria-label="Run backward">↶</button>
      <button className="icon-button" onClick={() => clock.setRate(Math.abs(clock.rate || 86_400))} aria-label="Run forward">↷</button>
      <select value={clock.rate} onChange={(event) => clock.setRate(Number(event.target.value))} aria-label="Simulation speed">
        {SPEEDS.map((speed) => <option key={speed.value} value={speed.value}>{speed.label}</option>)}
      </select>
    </div>
    <div className="time-row">
      <input type="datetime-local" value={toDateTimeLocal(clock.timestampMs)} onChange={(event) => {
        const timestamp = new Date(event.target.value).getTime()
        if (Number.isFinite(timestamp)) clock.setTimestamp(timestamp)
      }} aria-label="Simulation date and time" />
      <button className="text-button" onClick={clock.resetToNow}>Now</button>
    </div>
  </section>
)
