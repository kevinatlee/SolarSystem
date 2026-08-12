import type { CelestialBody, OrbitalElements, Vector3Au } from '../domain/celestial'
import { timestampToJulianDate } from '../math/julian'
import { normalizeRadians } from '../math/units'
import type { OrbitalPositionProvider } from './provider'
import { ZERO_VECTOR } from './provider'
import { propagateOrbitalElements } from './propagation'

export const solveEccentricAnomaly = (
  meanAnomalyRad: number,
  eccentricity: number,
  tolerance = 1e-12,
  maxIterations = 30,
): number => {
  if (eccentricity < 0 || eccentricity >= 1) {
    throw new RangeError('Educational Kepler solver requires 0 <= eccentricity < 1')
  }

  const mean = normalizeRadians(meanAnomalyRad)
  let eccentric = eccentricity < 0.8 ? mean : Math.PI
  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const delta =
      (eccentric - eccentricity * Math.sin(eccentric) - mean) /
      (1 - eccentricity * Math.cos(eccentric))
    eccentric -= delta
    if (Math.abs(delta) <= tolerance) return eccentric
  }
  throw new Error('Kepler equation did not converge')
}

export const keplerianPositionAtJulianDate = (
  sourceElements: OrbitalElements,
  julianDate: number,
): Vector3Au => {
  const elements = propagateOrbitalElements(sourceElements, julianDate)
  const eccentricAnomaly = solveEccentricAnomaly(elements.meanAnomalyRad, elements.eccentricity)

  const xOrbital = elements.semiMajorAxisAu * (Math.cos(eccentricAnomaly) - elements.eccentricity)
  const yOrbital =
    elements.semiMajorAxisAu *
    Math.sqrt(1 - elements.eccentricity ** 2) *
    Math.sin(eccentricAnomaly)

  const cosOmega = Math.cos(elements.longitudeAscendingNodeRad)
  const sinOmega = Math.sin(elements.longitudeAscendingNodeRad)
  const cosInclination = Math.cos(elements.inclinationRad)
  const sinInclination = Math.sin(elements.inclinationRad)
  const cosPeriapsis = Math.cos(elements.argumentPeriapsisRad)
  const sinPeriapsis = Math.sin(elements.argumentPeriapsisRad)

  return {
    x:
      (cosPeriapsis * cosOmega - sinPeriapsis * sinOmega * cosInclination) * xOrbital +
      (-sinPeriapsis * cosOmega - cosPeriapsis * sinOmega * cosInclination) * yOrbital,
    y:
      (cosPeriapsis * sinOmega + sinPeriapsis * cosOmega * cosInclination) * xOrbital +
      (-sinPeriapsis * sinOmega + cosPeriapsis * cosOmega * cosInclination) * yOrbital,
    z: sinPeriapsis * sinInclination * xOrbital + cosPeriapsis * sinInclination * yOrbital,
  }
}

export const keplerianProvider: OrbitalPositionProvider = {
  id: 'keplerian',
  label: 'Educational Keplerian model',
  positionAt(body: CelestialBody, timestampMs: number): Vector3Au {
    if (!body.orbit) return ZERO_VECTOR
    return keplerianPositionAtJulianDate(body.orbit, timestampToJulianDate(timestampMs))
  },
}
