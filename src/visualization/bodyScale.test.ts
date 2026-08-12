import { describe, expect, it } from 'vitest'
import { bodyById, CELESTIAL_BODIES } from '../data/bodies'
import { keplerianProvider } from '../orbits/keplerian'
import { calculateSystemPositions } from '../orbits/system'
import { sceneRadiusForBody, MIN_SATELLITE_DISPLAY_GAP, satelliteDisplayOffset } from './bodyScale'

describe('body presentation scale', () => {
  it('keeps body size independent from distance scale', () => {
    const earth = bodyById.get('earth')!
    expect(sceneRadiusForBody(earth, 'keplerian', 'compact')).toBe(
      sceneRadiusForBody(earth, 'simplified', 'compact'),
    )
  })

  it('offers an orbit-safe Sun size and a clearly exaggerated alternative', () => {
    const sun = bodyById.get('sun')!
    const compact = sceneRadiusForBody(sun, 'keplerian', 'compact')
    const readable = sceneRadiusForBody(sun, 'keplerian', 'readable')
    expect(compact).toBeLessThan(0.38709927 / 2)
    expect(readable).toBeGreaterThan(compact * 4)
  })

  it('keeps true-distance Moon display spheres separate without changing its orbital vector', () => {
    const timestampMs = Date.UTC(2026, 7, 12)
    const positions = calculateSystemPositions(CELESTIAL_BODIES, timestampMs, keplerianProvider)
    const moon = positions.get('moon')!
    const earth = bodyById.get('earth')!
    const moonBody = bodyById.get('moon')!
    const expectedLocalPosition = keplerianProvider.positionAt(moonBody, timestampMs)
    expect(moon.localPositionAu).toEqual(expectedLocalPosition)

    const displayOffset = satelliteDisplayOffset(
      { x: moon.localPositionAu.x, y: moon.localPositionAu.z, z: moon.localPositionAu.y },
      sceneRadiusForBody(earth, 'keplerian', 'compact'),
      sceneRadiusForBody(moonBody, 'keplerian', 'compact'),
    )
    const displayDistance = Math.hypot(displayOffset.x, displayOffset.y, displayOffset.z)
    const requiredDistance =
      sceneRadiusForBody(earth, 'keplerian', 'compact') +
      sceneRadiusForBody(moonBody, 'keplerian', 'compact') +
      MIN_SATELLITE_DISPLAY_GAP

    expect(displayDistance).toBeGreaterThanOrEqual(requiredDistance)
    expect(Math.hypot(moon.localPositionAu.x, moon.localPositionAu.y, moon.localPositionAu.z)).toBeLessThan(requiredDistance)
  })
})
