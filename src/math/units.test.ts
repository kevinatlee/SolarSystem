import { describe, expect, it } from 'vitest'
import { ASTRONOMICAL_UNIT_KM, auToKm, degreesToRadians, kmToAu, normalizeRadians } from './units'

describe('unit conversions', () => {
  it('converts astronomical units and kilometres', () => {
    expect(auToKm(1)).toBe(ASTRONOMICAL_UNIT_KM)
    expect(kmToAu(ASTRONOMICAL_UNIT_KM)).toBe(1)
  })

  it('converts and normalizes angles', () => {
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI)
    expect(normalizeRadians(-Math.PI / 2)).toBeCloseTo(Math.PI * 1.5)
  })
})
