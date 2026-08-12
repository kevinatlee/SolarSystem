import { describe, expect, it } from 'vitest'
import type { CelestialBody, OrbitalElements } from '../domain/celestial'
import { J2000_JULIAN_DATE, julianDateToTimestamp } from '../math/julian'
import { circularPosition, circularProvider } from './circular'
import { keplerianPositionAtJulianDate, solveEccentricAnomaly } from './keplerian'
import { calculateSystemPositions } from './system'

const circularElements: OrbitalElements = {
  semiMajorAxisAu: 2, eccentricity: 0, inclinationRad: 0,
  longitudeAscendingNodeRad: 0, argumentPeriapsisRad: 0, meanAnomalyAtEpochRad: 0,
  epochJulianDate: J2000_JULIAN_DATE, orbitalPeriodDays: 10,
}

describe('orbital math', () => {
  it('solves a circular Kepler equation exactly', () => {
    expect(solveEccentricAnomaly(1.25, 0)).toBeCloseTo(1.25, 12)
  })

  it('solves an eccentric Kepler equation', () => {
    const eccentric = solveEccentricAnomaly(1.1, 0.3)
    expect(eccentric - 0.3 * Math.sin(eccentric)).toBeCloseTo(1.1, 10)
  })

  it('returns a known circular-orbit position', () => {
    expect(keplerianPositionAtJulianDate(circularElements, J2000_JULIAN_DATE)).toEqual({ x: 2, y: 0, z: 0 })
  })

  it('repeats after one orbital period', () => {
    const start = keplerianPositionAtJulianDate(circularElements, J2000_JULIAN_DATE)
    const repeated = keplerianPositionAtJulianDate(circularElements, J2000_JULIAN_DATE + 10)
    expect(repeated.x).toBeCloseTo(start.x, 10)
    expect(repeated.y).toBeCloseTo(start.y, 10)
  })

  it('applies orbital-plane inclination', () => {
    const inclined = { ...circularElements, inclinationRad: Math.PI / 2 }
    const position = keplerianPositionAtJulianDate(inclined, J2000_JULIAN_DATE + 2.5)
    expect(position.y).toBeCloseTo(0, 10)
    expect(position.z).toBeCloseTo(2, 10)
  })

  it('propagates mean anomaly from an element rate when supplied', () => {
    const rateDriven = {
      ...circularElements,
      orbitalPeriodDays: 36_525,
      ratesPerJulianCentury: { meanAnomalyRad: Math.PI / 2 },
    }
    const position = keplerianPositionAtJulianDate(rateDriven, J2000_JULIAN_DATE + 36_525)
    expect(position.x).toBeCloseTo(0, 10)
    expect(position.y).toBeCloseTo(2, 10)
  })

  it('uses mean longitude rather than mean anomaly as simplified phase', () => {
    const oriented: CelestialBody = {
      id: 'oriented', name: 'Oriented', category: 'planet', radiusKm: 1,
      orbit: {
        ...circularElements,
        argumentPeriapsisRad: Math.PI / 2,
        longitudeAscendingNodeRad: Math.PI / 2,
      },
      visual: { color: '#fff', accent: '#fff' }, description: '',
    }
    const position = circularProvider.positionAt(oriented, julianDateToTimestamp(J2000_JULIAN_DATE))
    expect(position.x).toBeCloseTo(-2, 10)
    expect(position.y).toBeCloseTo(0, 10)
  })

  it('calculates circular motion and period repetition', () => {
    expect(circularPosition(3, 12, 3).x).toBeCloseTo(0, 10)
    expect(circularPosition(3, 12, 12).x).toBeCloseTo(3, 10)
  })

  it('composes parent and child positions through stable IDs', () => {
    const bodies: CelestialBody[] = [
      { id: 'parent', name: 'Parent', category: 'planet', radiusKm: 1, orbit: circularElements, visual: { color: '#fff', accent: '#fff' }, description: '' },
      { id: 'child', name: 'Child', category: 'moon', parentId: 'parent', radiusKm: 1, orbit: { ...circularElements, semiMajorAxisAu: 0.1 }, visual: { color: '#fff', accent: '#fff' }, description: '' },
    ]
    const provider = { id: 'fixed', label: 'fixed', positionAt: (body: CelestialBody) => ({ x: body.id === 'parent' ? 2 : 0.1, y: 0, z: 0 }) }
    expect(calculateSystemPositions(bodies, 0, provider).get('child')?.positionAu.x).toBeCloseTo(2.1)
  })
})
