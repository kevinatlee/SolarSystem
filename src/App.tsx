import { useMemo, useState } from 'react'
import { CELESTIAL_BODIES } from './data/bodies'
import { circularProvider } from './orbits/circular'
import { keplerianProvider } from './orbits/keplerian'
import { calculateSystemPositions } from './orbits/system'
import { SolarSystemScene } from './scene/SolarSystemScene'
import { useSimulationClock } from './simulation/useSimulationClock'
import { InfoPanel } from './ui/InfoPanel'
import { TimeControls } from './ui/TimeControls'
import {
  VISUALIZATION_MODES,
  type BodySizeScaleId,
  type DistanceScaleId,
  type OrbitDisplayId,
  type VisualizationModeId,
} from './visualization/modes'

const modelTransparency = (
  mode: VisualizationModeId,
  distanceScale: DistanceScaleId,
  bodySizeScale: BodySizeScaleId,
): readonly string[] => {
  if (mode === 'simplified') {
    return [
      'Circular, coplanar orbital paths.',
      'Orbital spacing and body sizes are compressed for readability.',
      'Moon orbit is enlarged for visibility.',
      'Pluto uses fixed J2000 educational elements.',
    ]
  }
  if (mode === 'lineup') {
    return [
      'Orbital locations and distances are intentionally ignored.',
      'Bodies are side-by-side with nonlinear size compression.',
      'Moon is placed beside Earth for comparison.',
    ]
  }
  return [
    'Keplerian eccentricities and inclinations are shown at true geometry.',
    distanceScale === 'true-distance' ? 'Orbital-distance ratios are preserved.' : 'Displayed orbital spacing is compressed.',
    bodySizeScale === 'compact' ? 'Compact bodies are enlarged but orbit-safe.' : 'Readable body sizes are intentionally enlarged.',
    distanceScale === 'true-distance' ? 'Moon display separation may expand to clear enlarged spheres.' : 'Moon orbit is enlarged for visibility.',
    'Eight planets use JPL fitted elements (1800–2050); Pluto uses fixed J2000 elements.',
  ]
}

export const App = () => {
  const clock = useSimulationClock()
  const [mode, setMode] = useState<VisualizationModeId>('simplified')
  const [distanceScale, setDistanceScale] = useState<DistanceScaleId>('compressed')
  const [bodySizeScale, setBodySizeScale] = useState<BodySizeScaleId>('readable')
  const [orbitDisplay, setOrbitDisplay] = useState<OrbitDisplayId>('unified')
  const [selectedId, setSelectedId] = useState<string | null>('earth')
  const [focusRequest, setFocusRequest] = useState(0)
  const activeMode = VISUALIZATION_MODES.find((item) => item.id === mode)!
  const transparencyNotes = modelTransparency(mode, distanceScale, bodySizeScale)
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
          {mode !== 'lineup' && (
            <>
              <label className="select-control">
                <span>Distance</span>
                <select value={distanceScale} onChange={(event) => {
                  const nextScale = event.target.value as DistanceScaleId
                  setDistanceScale(nextScale)
                  if (nextScale === 'true-distance') setBodySizeScale('compact')
                }} aria-label="Distance scale">
                  <option value="compressed">Compressed</option>
                  <option value="true-distance">True ratio</option>
                </select>
              </label>
              <label className="select-control">
                <span>Body size</span>
                <select value={bodySizeScale} onChange={(event) => setBodySizeScale(event.target.value as BodySizeScaleId)} aria-label="Body size">
                  <option value="readable">Readable · exaggerated</option>
                  <option value="compact">Compact · orbit-safe</option>
                </select>
              </label>
              <label className="select-control">
                <span>Orbits</span>
                <select value={orbitDisplay} onChange={(event) => setOrbitDisplay(event.target.value as OrbitDisplayId)} aria-label="Orbit display">
                  <option value="off">Off</option>
                  <option value="unified">Unified colour</option>
                  <option value="body-colors">Body colours</option>
                </select>
              </label>
            </>
          )}
        </div>
      </header>
      <section className="viewport" aria-label="Interactive Solar System scene">
        <SolarSystemScene timestampMs={clock.timestampMs} mode={mode} distanceScale={distanceScale} bodySizeScale={bodySizeScale} selectedId={selectedId} focusRequest={focusRequest} orbitDisplay={orbitDisplay} onSelect={setSelectedId} />
        <div className="mode-card panel">
          <span className="eyebrow">Active model</span>
          <strong>{activeMode.label}</strong>
          <small>{activeMode.description}</small>
          <ul className="model-transparency" aria-label="Current view assumptions">
            {transparencyNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
        {isOutsideKeplerianRange && (
          <div className="validity-warning panel" role="status">
            JPL planetary elements are fitted for 1800–2050. Outside that range, this educational model may be substantially less accurate.
          </div>
        )}
        {mode === 'keplerian' && (
          <div className="ecliptic-key" aria-label="J2000 ecliptic reference">
            <span /> J2000 ecliptic reference plane · inclinations shown at true scale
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
