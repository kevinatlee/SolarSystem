import type { Vector3Au } from '../domain/celestial'

export type VisualizationModeId = 'simplified' | 'lineup' | 'keplerian'
export type DistanceScaleId = 'compressed' | 'true-distance'
export type BodySizeScaleId = 'readable' | 'compact'
export type OrbitDisplayId = 'off' | 'unified' | 'body-colors'

export interface VisualizationMode {
  id: VisualizationModeId
  label: string
  shortLabel: string
  description: string
  providerId: 'circular' | 'keplerian'
  isLineup: boolean
}

export const VISUALIZATION_MODES: readonly VisualizationMode[] = [
  { id: 'simplified', label: 'Simplified Solar System', shortLabel: 'Overview', description: 'Circular, coplanar, intentionally compressed', providerId: 'circular', isLineup: false },
  { id: 'lineup', label: 'Planet Lineup', shortLabel: 'Size lineup', description: 'Nonlinear radius compression, independent of distance', providerId: 'circular', isLineup: true },
  { id: 'keplerian', label: '3D Educational Model', shortLabel: '3D orbits', description: 'Elliptical, inclined J2000 orbital elements', providerId: 'keplerian', isLineup: false },
] as const

export const toScenePosition = (
  positionAu: Vector3Au,
  mode: VisualizationModeId,
  scale: DistanceScaleId,
): [number, number, number] => {
  if (mode === 'simplified') return [positionAu.x, positionAu.z, positionAu.y]
  const radial = Math.hypot(positionAu.x, positionAu.y, positionAu.z)
  const factor = scale === 'true-distance' ? 1 : radial > 0 ? (3.3 + Math.log1p(radial) * 5.2) / radial : 1
  return [positionAu.x * factor, positionAu.z * factor, positionAu.y * factor]
}
