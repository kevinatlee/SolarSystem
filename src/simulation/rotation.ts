import type { CelestialBody } from '../domain/celestial'
import { J2000_JULIAN_DATE, timestampToJulianDate } from '../math/julian'
import { HOURS_PER_DAY, normalizeRadians } from '../math/units'

export const rotationAngleAt = (body: CelestialBody, timestampMs: number): number => {
  if (!body.siderealRotationPeriodHours) return 0
  const elapsedHours = (timestampToJulianDate(timestampMs) - J2000_JULIAN_DATE) * HOURS_PER_DAY
  return normalizeRadians((elapsedHours / body.siderealRotationPeriodHours) * Math.PI * 2)
}
