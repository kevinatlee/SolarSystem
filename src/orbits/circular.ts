import type { CelestialBody, Vector3Au } from '../domain/celestial'
import { timestampToJulianDate } from '../math/julian'
import { normalizeRadians } from '../math/units'
import type { OrbitalPositionProvider } from './provider'
import { ZERO_VECTOR } from './provider'
import { propagateOrbitalElements } from './propagation'

export const circularPosition = (
  radius: number,
  periodDays: number,
  elapsedDays: number,
  phaseRad = 0,
): Vector3Au => {
  const angle = normalizeRadians(phaseRad + (elapsedDays / periodDays) * Math.PI * 2)
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), z: 0 }
}

export const circularProvider: OrbitalPositionProvider = {
  id: 'circular',
  label: 'Simplified circular model',
  positionAt(body: CelestialBody, timestampMs: number): Vector3Au {
    if (!body.orbit) return ZERO_VECTOR
    const elements = propagateOrbitalElements(body.orbit, timestampToJulianDate(timestampMs))
    const meanLongitude =
      elements.meanAnomalyRad +
      elements.argumentPeriapsisRad +
      elements.longitudeAscendingNodeRad
    return circularPosition(elements.semiMajorAxisAu, elements.orbitalPeriodDays, 0, meanLongitude)
  },
}
