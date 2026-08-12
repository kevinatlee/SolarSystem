import { describe, expect, it } from 'vitest'
import { bodyById } from '../data/bodies'
import { sceneRadiusForBody } from './bodyScale'
import { createLineupPositions } from './lineup'

describe('size lineup layout', () => {
  it('places the Moon directly beside Earth with visible clearance', () => {
    const positions = createLineupPositions()
    const earthX = positions.get('earth')![0]
    const moonX = positions.get('moon')![0]
    const marsX = positions.get('mars')![0]
    const earthRadius = sceneRadiusForBody(bodyById.get('earth')!, 'lineup', 'readable')
    const moonRadius = sceneRadiusForBody(bodyById.get('moon')!, 'lineup', 'readable')

    expect(moonX).toBeGreaterThan(earthX)
    expect(moonX).toBeLessThan(marsX)
    expect(moonX - earthX).toBeGreaterThan(earthRadius + moonRadius)
  })
})
