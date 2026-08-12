import type { OrbitalElements } from '../domain/celestial'
import { DAYS_PER_JULIAN_CENTURY } from '../math/units'

export interface PropagatedOrbitalElements extends OrbitalElements {
  meanAnomalyRad: number
}

export const propagateOrbitalElements = (
  elements: OrbitalElements,
  julianDate: number,
): PropagatedOrbitalElements => {
  const elapsedDays = julianDate - elements.epochJulianDate
  const centuries = elapsedDays / DAYS_PER_JULIAN_CENTURY
  const rates = elements.ratesPerJulianCentury
  const meanAnomalyRad = rates?.meanAnomalyRad !== undefined
    ? elements.meanAnomalyAtEpochRad + rates.meanAnomalyRad * centuries
    : elements.meanAnomalyAtEpochRad + (elapsedDays / elements.orbitalPeriodDays) * Math.PI * 2

  return {
    ...elements,
    semiMajorAxisAu: elements.semiMajorAxisAu + (rates?.semiMajorAxisAu ?? 0) * centuries,
    eccentricity: elements.eccentricity + (rates?.eccentricity ?? 0) * centuries,
    inclinationRad: elements.inclinationRad + (rates?.inclinationRad ?? 0) * centuries,
    longitudeAscendingNodeRad:
      elements.longitudeAscendingNodeRad + (rates?.longitudeAscendingNodeRad ?? 0) * centuries,
    argumentPeriapsisRad:
      elements.argumentPeriapsisRad + (rates?.argumentPeriapsisRad ?? 0) * centuries,
    meanAnomalyRad,
  }
}
