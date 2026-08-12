import { useMemo, useState } from 'react'
import { CELESTIAL_BODIES } from './data/bodies'
import { circularProvider } from './orbits/circular'
import { keplerianProvider } from './orbits/keplerian'
import { calculateSystemPositions } from './orbits/system'
import { SolarSystemScene } from './scene/SolarSystemScene'
import { useSimulationClock } from './simulation/useSimulationClock'
import { InfoPanel } from './ui/InfoPanel'
import { TimeControls } from './ui/TimeControls'
import { VISUALIZATION_MODES, type DistanceScaleId, type VisualizationModeId } from './visualization/modes'

export const App = () => {
  const clock = useSimulationClock()
  const [mode, setMode] = useState<VisualizationModeId>('simplified')
  const [distanceScale, setDistanceScale] = useState<DistanceScaleId>('compressed')
  const [selectedId, setSelectedId] = useState<string | null>('earth')
  const [focusRequest, setFocusRequest] = useState(0)
  const [showOrbits, setShowOrbits] = useState(true)
  const activeMode = VISUALIZATION_MODES.find((item) => item.id === mode)!
  const positions = useMemo(
    () => calculateSystemPositions(CELESTIAL_BODIES, clock.timestampMs, mode === 'keplerian' ? keplerianProvider : circularProvider),
    [clock.timestampMs, mode],
  )
  const selected = selectedId ? positions.get(selectedId) : undefined
  const simulationYear = new Date(clock.timestampMs).getUTCFullYear()
  const isOutsideKeplerianRange =
    mode === 'keplerian' && (simulationYear < 1800 || simulationYear > 2050)

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-orbit" /><div><strong>SolarSystem</strong><small>Orbital explorer</small></div></div>
        <nav className="mode-tabs" aria-label="Visualization mode">
          {VISUALIZATION_MODES.map((item) => (
            <button key={item.id} className={mode === item.id ? 'active' : ''} onClick={() => setMode(item.id)}>
              <span>{item.shortLabel}</span><small>{item.id === 'simplified' ? '01' : item.id === 'lineup' ? '02' : '03'}</small>
            </button>
          ))}
        </nav>
        <div className="view-actions">
          {mode !== 'lineup' && <select value={distanceScale} onChange={(event) => setDistanceScale(event.target.value as DistanceScaleId)} aria-label="Distance scale">
            <option value="compressed">Compressed distance</option>
            <option value="true-distance">True distance ratio</option>
          </select>}
          <button className={showOrbits ? 'toggle active' : 'toggle'} onClick={() => setShowOrbits((visible) => !visible)}>Orbits</button>
        </div>
      </header>
      <section className="viewport" aria-label="Interactive Solar System scene">
        <SolarSystemScene timestampMs={clock.timestampMs} mode={mode} distanceScale={distanceScale} selectedId={selectedId} focusRequest={focusRequest} showOrbits={showOrbits} onSelect={setSelectedId} />
        <div className="mode-card panel">
          <span className="eyebrow">Active model</span>
          <strong>{activeMode.label}</strong>
          <small>{activeMode.description}</small>
        </div>
        {isOutsideKeplerianRange && (
          <div className="validity-warning panel" role="status">
            JPL planetary elements are fitted for 1800–2050. Outside that range, this educational model may be substantially less accurate.
          </div>
        )}
        <div className="scene-hint">Drag to orbit · Scroll to zoom · Click a body</div>
        <TimeControls clock={clock} />
        {selected && <InfoPanel positioned={selected} onClose={() => setSelectedId(null)} onFocus={() => setFocusRequest((value) => value + 1)} />}
      </section>
      <footer className="disclaimer">Educational model · Approximate positions, not an authoritative ephemeris</footer>
    </main>
  )
}
