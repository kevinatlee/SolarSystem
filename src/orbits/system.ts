import type { CelestialBody, PositionedBody, Vector3Au } from '../domain/celestial'
import type { OrbitalPositionProvider } from './provider'

const addVectors = (left: Vector3Au, right: Vector3Au): Vector3Au => ({
  x: left.x + right.x,
  y: left.y + right.y,
  z: left.z + right.z,
})

export const calculateSystemPositions = (
  bodies: readonly CelestialBody[],
  timestampMs: number,
  provider: OrbitalPositionProvider,
): Map<string, PositionedBody> => {
  const bodyById = new Map(bodies.map((body) => [body.id, body]))
  const result = new Map<string, PositionedBody>()
  const visiting = new Set<string>()

  const positionBody = (body: CelestialBody): PositionedBody => {
    const existing = result.get(body.id)
    if (existing) return existing
    if (visiting.has(body.id)) throw new Error(`Orbit hierarchy contains a cycle at ${body.id}`)
    visiting.add(body.id)

    const localPositionAu = provider.positionAt(body, timestampMs)
    let positionAu = localPositionAu
    if (body.parentId) {
      const parent = bodyById.get(body.parentId)
      if (!parent) throw new Error(`Unknown parent ${body.parentId} for ${body.id}`)
      positionAu = addVectors(positionBody(parent).positionAu, localPositionAu)
    }

    const positioned = { body, positionAu, localPositionAu }
    result.set(body.id, positioned)
    visiting.delete(body.id)
    return positioned
  }

  bodies.forEach(positionBody)
  return result
}
