import { describe, expect, it } from 'vitest'
import { CELESTIAL_BODIES, bodyById } from './bodies'
import { keplerianPositionAtJulianDate } from '../orbits/keplerian'

describe('celestial body catalog', () => {
  it('represents Pluto as a fixed-element dwarf planet orbiting the Sun', () => {
    const pluto = bodyById.get('pluto')!
    expect(CELESTIAL_BODIES).toContain(pluto)
    expect(pluto.category).toBe('dwarf-planet')
    expect(pluto.parentId).toBe('sun')
    expect(pluto.orbit?.ratesPerJulianCentury).toBeUndefined()

    const start = keplerianPositionAtJulianDate(pluto.orbit!, pluto.orbit!.epochJulianDate)
    const repeated = keplerianPositionAtJulianDate(
      pluto.orbit!,
      pluto.orbit!.epochJulianDate + pluto.orbit!.orbitalPeriodDays,
    )
    expect(repeated.x).toBeCloseTo(start.x, 10)
    expect(repeated.y).toBeCloseTo(start.y, 10)
    expect(repeated.z).toBeCloseTo(start.z, 10)
  })
})
