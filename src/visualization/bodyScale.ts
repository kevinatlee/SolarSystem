import type { CelestialBody } from '../domain/celestial'
import type { BodySizeScaleId, VisualizationModeId } from './modes'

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
