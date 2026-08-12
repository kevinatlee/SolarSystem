export const ASTRONOMICAL_UNIT_KM = 149_597_870.7
export const SECONDS_PER_DAY = 86_400
export const HOURS_PER_DAY = 24
export const DAYS_PER_JULIAN_CENTURY = 36_525

export const degreesToRadians = (degrees: number): number => (degrees * Math.PI) / 180
export const radiansToDegrees = (radians: number): number => (radians * 180) / Math.PI
export const auToKm = (au: number): number => au * ASTRONOMICAL_UNIT_KM
export const kmToAu = (km: number): number => km / ASTRONOMICAL_UNIT_KM
export const daysToMilliseconds = (days: number): number => days * SECONDS_PER_DAY * 1000

export const normalizeRadians = (angle: number): number => {
  const tau = Math.PI * 2
  return ((angle % tau) + tau) % tau
}
