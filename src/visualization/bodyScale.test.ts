import { describe, expect, it } from 'vitest'
import { bodyById } from '../data/bodies'
import { sceneRadiusForBody } from './bodyScale'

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
})
