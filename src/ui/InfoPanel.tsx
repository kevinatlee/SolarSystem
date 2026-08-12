import type { CelestialBody, PositionedBody } from '../domain/celestial'
import { auToKm, radiansToDegrees } from '../math/units'

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

export const InfoPanel = ({ positioned, onClose, onFocus }: {
  positioned: PositionedBody
  onClose: () => void
  onFocus: () => void
}) => {
  const body: CelestialBody = positioned.body
  const distanceAu = Math.hypot(positioned.localPositionAu.x, positioned.localPositionAu.y, positioned.localPositionAu.z)
  return (
    <aside className="info-panel panel" aria-label={`${body.name} information`}>
      <button className="close-button" onClick={onClose} aria-label="Close information panel">×</button>
      <div className="planet-mark" style={{ '--body-color': body.visual.color } as React.CSSProperties} />
      <span className="eyebrow">{body.category.replace('-', ' ')}</span>
      <h2>{body.name}</h2>
      <p>{body.description}</p>
      <button className="focus-button" onClick={onFocus}>◎ Focus camera</button>
      <dl>
        <div><dt>Mean radius</dt><dd>{number.format(body.radiusKm)} km</dd></div>
        <div><dt>Diameter</dt><dd>{number.format(body.radiusKm * 2)} km</dd></div>
        {body.orbit && <div><dt>Current parent distance</dt><dd>{distanceAu < 0.01 ? `${number.format(auToKm(distanceAu))} km` : `${number.format(distanceAu)} AU`}</dd></div>}
        {body.orbit && <div><dt>Orbital period</dt><dd>{number.format(body.orbit.orbitalPeriodDays)} days</dd></div>}
        {body.siderealRotationPeriodHours && <div><dt>Sidereal rotation</dt><dd>{number.format(body.siderealRotationPeriodHours)} h{body.siderealRotationPeriodHours < 0 ? ' · retrograde' : ''}</dd></div>}
        {body.axialTiltRad !== undefined && <div><dt>Axial tilt</dt><dd>{number.format(radiansToDegrees(body.axialTiltRad))}°</dd></div>}
        {body.orbit && <div><dt>Eccentricity</dt><dd>{body.orbit.eccentricity.toFixed(4)}</dd></div>}
        {body.orbit && <div><dt>Inclination</dt><dd>{number.format(radiansToDegrees(body.orbit.inclinationRad))}°</dd></div>}
      </dl>
      <div className="coordinate-block">
        <span>J2000 ecliptic position · AU</span>
        <code>x {positioned.positionAu.x.toFixed(4)}</code>
        <code>y {positioned.positionAu.y.toFixed(4)}</code>
        <code>z {positioned.positionAu.z.toFixed(4)}</code>
      </div>
    </aside>
  )
}
