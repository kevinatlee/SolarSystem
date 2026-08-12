import type { CelestialBody, Vector3Au } from '../domain/celestial'

export interface OrbitalPositionProvider {
  readonly id: string
  readonly label: string
  positionAt(body: CelestialBody, timestampMs: number): Vector3Au
}

export const ZERO_VECTOR: Vector3Au = { x: 0, y: 0, z: 0 }
