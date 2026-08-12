import type { CelestialBody, Vector3Au } from '../domain/celestial'
import type { BodySizeScaleId, VisualizationModeId } from './modes'

export const MIN_SATELLITE_DISPLAY_GAP = 0.012

export const sceneRadiusForBody = (
  body: CelestialBody,
  mode: VisualizationModeId,
  bodySizeScale: BodySizeScaleId,
): number => {
  if (mode === 'lineup') {
    if (body.id === 'sun') return 3.6
    return Math.max(0.22, Math.sqrt(body.radiusKm / 6_371) * 0.54)
  }
  if (bodySizeScale === 'compact') {
    if (body.id === 'sun') return 0.14
    if (body.category === 'moon') return 0.018
    return Math.max(0.022, Math.sqrt(body.radiusKm / 6_371) * 0.032)
  }
  if (body.id === 'sun') return 0.72
  if (body.category === 'moon') return 0.105
  return Math.max(0.13, Math.pow(body.radiusKm / 6_371, 0.38) * 0.2)
}

export const satelliteDisplayOffset = (
  localSceneOffset: Vector3Au,
  parentRadius: number,
  satelliteRadius: number,
): Vector3Au => {
  const physicalDistance = Math.hypot(
    localSceneOffset.x,
    localSceneOffset.y,
    localSceneOffset.z,
  )
  const minimumDistance = parentRadius + satelliteRadius + MIN_SATELLITE_DISPLAY_GAP
  if (physicalDistance >= minimumDistance) return localSceneOffset

  const direction = physicalDistance > 0
    ? 1 / physicalDistance
    : 1
  return {
    x: localSceneOffset.x * direction * minimumDistance || minimumDistance,
    y: localSceneOffset.y * direction * minimumDistance,
    z: localSceneOffset.z * direction * minimumDistance,
  }
}
