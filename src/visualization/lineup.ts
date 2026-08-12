import { CELESTIAL_BODIES, bodyById } from '../data/bodies'
import { sceneRadiusForBody } from './bodyScale'

const LINEUP_GAP = 0.8

const lineupBodyIds = CELESTIAL_BODIES.flatMap((body) =>
  body.id === 'earth' ? ['earth', 'moon'] : body.category === 'moon' ? [] : [body.id],
)

export const createLineupPositions = (): Map<string, [number, number, number]> => {
  const positions = new Map<string, [number, number, number]>()
  let cursor = -14
  lineupBodyIds.forEach((id) => {
    const body = bodyById.get(id)!
    const radius = sceneRadiusForBody(body, 'lineup', 'readable')
    cursor += radius
    positions.set(id, [cursor, 0, 0])
    cursor += radius + LINEUP_GAP
  })
  return positions
}
