export type BodyCategory =
  | 'star'
  | 'planet'
  | 'moon'
  | 'dwarf-planet'
  | 'asteroid'
  | 'comet'
  | 'artificial-satellite'

export interface Vector3Au {
  x: number
  y: number
  z: number
}

export interface ElementRates {
  semiMajorAxisAu?: number
  eccentricity?: number
  inclinationRad?: number
  longitudeAscendingNodeRad?: number
  argumentPeriapsisRad?: number
  meanAnomalyRad?: number
}

export interface OrbitalElements {
  semiMajorAxisAu: number
  eccentricity: number
  inclinationRad: number
  longitudeAscendingNodeRad: number
  argumentPeriapsisRad: number
  meanAnomalyAtEpochRad: number
  epochJulianDate: number
  orbitalPeriodDays: number
  ratesPerJulianCentury?: ElementRates
}

export interface VisualMetadata {
  color: string
  accent: string
  emissive?: string
  hasRings?: boolean
}

export interface CelestialBody {
  id: string
  name: string
  category: BodyCategory
  parentId?: string
  radiusKm: number
  massKg?: number
  siderealRotationPeriodHours?: number
  axialTiltRad?: number
  orbit?: OrbitalElements
  simplifiedOrbitRadius?: number
  visual: VisualMetadata
  description: string
}

export interface PositionedBody {
  body: CelestialBody
  positionAu: Vector3Au
  localPositionAu: Vector3Au
}
