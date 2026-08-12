import type { CelestialBody, OrbitalElements } from '../domain/celestial'
import { J2000_JULIAN_DATE } from '../math/julian'
import { degreesToRadians, kmToAu } from '../math/units'

// Planet elements and rates are derived from JPL Solar System Dynamics' table
// for approximate positions (valid 1800–2050). Mean anomaly is L - longitude
// of perihelion and argument of periapsis is longitude of perihelion - node.
// https://ssd.jpl.nasa.gov/planets/approx_pos.html
const jplOrbit = (
  semiMajorAxisAu: number,
  eccentricity: number,
  inclinationDeg: number,
  meanLongitudeDeg: number,
  longitudePerihelionDeg: number,
  longitudeNodeDeg: number,
  orbitalPeriodDays: number,
  rates: readonly [number, number, number, number, number, number],
): OrbitalElements => ({
  semiMajorAxisAu,
  eccentricity,
  inclinationRad: degreesToRadians(inclinationDeg),
  longitudeAscendingNodeRad: degreesToRadians(longitudeNodeDeg),
  argumentPeriapsisRad: degreesToRadians(longitudePerihelionDeg - longitudeNodeDeg),
  meanAnomalyAtEpochRad: degreesToRadians(meanLongitudeDeg - longitudePerihelionDeg),
  epochJulianDate: J2000_JULIAN_DATE,
  orbitalPeriodDays,
  ratesPerJulianCentury: {
    semiMajorAxisAu: rates[0],
    eccentricity: rates[1],
    inclinationRad: degreesToRadians(rates[2]),
    meanAnomalyRad: degreesToRadians(rates[3] - rates[4]),
    argumentPeriapsisRad: degreesToRadians(rates[4] - rates[5]),
    longitudeAscendingNodeRad: degreesToRadians(rates[5]),
  },
})

export const CELESTIAL_BODIES: readonly CelestialBody[] = [
  {
    id: 'sun', name: 'Sun', category: 'star', radiusKm: 695_700, massKg: 1.9885e30,
    siderealRotationPeriodHours: 609.12, axialTiltRad: degreesToRadians(7.25),
    visual: { color: '#ffc85c', accent: '#fff1ad', emissive: '#ff7a18' },
    description: 'The star at the center of our planetary system, containing more than 99.8% of its mass.',
  },
  {
    id: 'mercury', name: 'Mercury', category: 'planet', parentId: 'sun', radiusKm: 2_439.7,
    massKg: 3.3011e23, siderealRotationPeriodHours: 1_407.6, axialTiltRad: degreesToRadians(0.034),
    orbit: jplOrbit(0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 87.9691, [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]),
    simplifiedOrbitRadius: 2.7, visual: { color: '#9c948c', accent: '#d9d0c5' },
    description: 'The smallest planet and the fastest to orbit the Sun, with a heavily cratered surface.',
  },
  {
    id: 'venus', name: 'Venus', category: 'planet', parentId: 'sun', radiusKm: 6_051.8,
    massKg: 4.8675e24, siderealRotationPeriodHours: -5_832.5, axialTiltRad: degreesToRadians(177.36),
    orbit: jplOrbit(0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 224.701, [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418]),
    simplifiedOrbitRadius: 4.0, visual: { color: '#d9a66c', accent: '#ffe0a8' },
    description: 'A cloud-covered world with a dense carbon-dioxide atmosphere and retrograde rotation.',
  },
  {
    id: 'earth', name: 'Earth', category: 'planet', parentId: 'sun', radiusKm: 6_371,
    massKg: 5.9722e24, siderealRotationPeriodHours: 23.9345, axialTiltRad: degreesToRadians(23.44),
    orbit: jplOrbit(1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 365.256, [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]),
    simplifiedOrbitRadius: 5.5, visual: { color: '#2678ff', accent: '#71d9ff' },
    description: 'Our ocean world—the only place currently known to support life.',
  },
  {
    id: 'moon', name: 'Moon', category: 'moon', parentId: 'earth', radiusKm: 1_737.4,
    massKg: 7.342e22, siderealRotationPeriodHours: 655.728, axialTiltRad: degreesToRadians(6.68),
    orbit: {
      semiMajorAxisAu: kmToAu(384_400), eccentricity: 0.0549,
      inclinationRad: degreesToRadians(5.145), longitudeAscendingNodeRad: degreesToRadians(125.08),
      argumentPeriapsisRad: degreesToRadians(318.15), meanAnomalyAtEpochRad: degreesToRadians(115.3654),
      epochJulianDate: J2000_JULIAN_DATE, orbitalPeriodDays: 27.321661,
    },
    simplifiedOrbitRadius: 0.48, visual: { color: '#b7bbc3', accent: '#eef1f5' },
    description: 'Earth’s natural satellite. Its rotation period matches its orbit, keeping one face toward Earth.',
  },
  {
    id: 'mars', name: 'Mars', category: 'planet', parentId: 'sun', radiusKm: 3_389.5,
    massKg: 6.4171e23, siderealRotationPeriodHours: 24.6229, axialTiltRad: degreesToRadians(25.19),
    orbit: jplOrbit(1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 686.98, [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]),
    simplifiedOrbitRadius: 7.0, visual: { color: '#c34f32', accent: '#ff9971' },
    description: 'A cold desert world shaped by volcanoes, impact basins, and ancient flowing water.',
  },
  {
    id: 'jupiter', name: 'Jupiter', category: 'planet', parentId: 'sun', radiusKm: 69_911,
    massKg: 1.8982e27, siderealRotationPeriodHours: 9.925, axialTiltRad: degreesToRadians(3.13),
    orbit: jplOrbit(5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 4_332.589, [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]),
    simplifiedOrbitRadius: 9.25, visual: { color: '#d3aa7d', accent: '#f5d5a6' },
    description: 'The largest planet, a rapidly rotating gas giant with a vast system of moons.',
  },
  {
    id: 'saturn', name: 'Saturn', category: 'planet', parentId: 'sun', radiusKm: 58_232,
    massKg: 5.6834e26, siderealRotationPeriodHours: 10.656, axialTiltRad: degreesToRadians(26.73),
    orbit: jplOrbit(9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 10_759.22, [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]),
    simplifiedOrbitRadius: 11.5, visual: { color: '#d9bd76', accent: '#ffebae', hasRings: true },
    description: 'A pale gas giant encircled by an intricate, icy ring system.',
  },
  {
    id: 'uranus', name: 'Uranus', category: 'planet', parentId: 'sun', radiusKm: 25_362,
    massKg: 8.681e25, siderealRotationPeriodHours: -17.24, axialTiltRad: degreesToRadians(97.77),
    orbit: jplOrbit(19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, 30_688.5, [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]),
    simplifiedOrbitRadius: 13.7, visual: { color: '#6ed4df', accent: '#bdf6ff' },
    description: 'An ice giant rotating on its side, likely after a dramatic collision early in its history.',
  },
  {
    id: 'neptune', name: 'Neptune', category: 'planet', parentId: 'sun', radiusKm: 24_622,
    massKg: 1.02413e26, siderealRotationPeriodHours: 16.11, axialTiltRad: degreesToRadians(28.32),
    orbit: jplOrbit(30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 60_182, [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]),
    simplifiedOrbitRadius: 16.0, visual: { color: '#3159cf', accent: '#719aff' },
    description: 'The outermost major planet, an ice giant with supersonic winds and dark storms.',
  },
  {
    // NASA/NSSDC's J2000 mean elements: fixed educational elements, not the
    // JPL 1800–2050 fitted-rate model used for the eight major planets.
    id: 'pluto', name: 'Pluto', category: 'dwarf-planet', parentId: 'sun', radiusKm: 1_188.3,
    massKg: 1.303e22, siderealRotationPeriodHours: -153.2928, axialTiltRad: degreesToRadians(119.6),
    orbit: {
      semiMajorAxisAu: 39.48168677, eccentricity: 0.24880766,
      inclinationRad: degreesToRadians(17.14175),
      longitudeAscendingNodeRad: degreesToRadians(110.30347),
      argumentPeriapsisRad: degreesToRadians(113.76329),
      meanAnomalyAtEpochRad: degreesToRadians(14.86205),
      epochJulianDate: J2000_JULIAN_DATE, orbitalPeriodDays: 90_560,
    },
    simplifiedOrbitRadius: 18.3, visual: { color: '#b48d79', accent: '#eed0b7' },
    description: 'A dwarf planet in the Kuiper Belt with a highly inclined, eccentric orbit and a binary-like relationship with Charon.',
  },
] as const

export const bodyById = new Map(CELESTIAL_BODIES.map((body) => [body.id, body]))
