import type { CelestialBody, OrbitalElements, Vector3Au } from '../domain/celestial'
import { timestampToJulianDate } from '../math/julian'
import { DAYS_PER_JULIAN_CENTURY, normalizeRadians } from '../math/units'
import type { OrbitalPositionProvider } from './provider'
import { ZERO_VECTOR } from './provider'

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

const elementsAt = (elements: OrbitalElements, julianDate: number): OrbitalElements => {
  const centuries = (julianDate - elements.epochJulianDate) / DAYS_PER_JULIAN_CENTURY
  const rates = elements.ratesPerJulianCentury
  if (!rates) return elements
  return {
    ...elements,
    semiMajorAxisAu: elements.semiMajorAxisAu + (rates.semiMajorAxisAu ?? 0) * centuries,
    eccentricity: elements.eccentricity + (rates.eccentricity ?? 0) * centuries,
    inclinationRad: elements.inclinationRad + (rates.inclinationRad ?? 0) * centuries,
    longitudeAscendingNodeRad:
      elements.longitudeAscendingNodeRad + (rates.longitudeAscendingNodeRad ?? 0) * centuries,
    argumentPeriapsisRad:
      elements.argumentPeriapsisRad + (rates.argumentPeriapsisRad ?? 0) * centuries,
  }
}

export const keplerianPositionAtJulianDate = (
  sourceElements: OrbitalElements,
  julianDate: number,
): Vector3Au => {
  const elements = elementsAt(sourceElements, julianDate)
  const elapsedDays = julianDate - elements.epochJulianDate
  const meanMotion = (Math.PI * 2) / elements.orbitalPeriodDays
  const meanAnomaly = elements.meanAnomalyAtEpochRad + meanMotion * elapsedDays
  const eccentricAnomaly = solveEccentricAnomaly(meanAnomaly, elements.eccentricity)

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
