import { Html, Line, OrbitControls, Stars } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { Mesh } from 'three'
import { Vector3 } from 'three'
import { CELESTIAL_BODIES, bodyById } from '../data/bodies'
import type { CelestialBody, PositionedBody, Vector3Au } from '../domain/celestial'
import { circularProvider } from '../orbits/circular'
import { keplerianProvider } from '../orbits/keplerian'
import { calculateSystemPositions } from '../orbits/system'
import { rotationAngleAt } from '../simulation/rotation'
import { satelliteDisplayOffset, sceneRadiusForBody } from '../visualization/bodyScale'
import {
  toScenePosition,
  type BodySizeScaleId,
  type DistanceScaleId,
  type OrbitDisplayId,
  type VisualizationModeId,
} from '../visualization/modes'

interface SolarSystemSceneProps {
  timestampMs: number
  mode: VisualizationModeId
  distanceScale: DistanceScaleId
  bodySizeScale: BodySizeScaleId
  selectedId: string | null
  focusRequest: number
  orbitDisplay: OrbitDisplayId
  onSelect: (id: string) => void
}

const planetIds = CELESTIAL_BODIES.filter((body) => body.category !== 'moon').map((body) => body.id)

const lineupPositions = (): Map<string, [number, number, number]> => {
  const positions = new Map<string, [number, number, number]>()
  let cursor = -14
  planetIds.forEach((id) => {
    const body = bodyById.get(id)!
    const radius = sceneRadiusForBody(body, 'lineup', 'readable')
    cursor += radius
    positions.set(id, [cursor, 0, 0])
    cursor += radius + (id === 'sun' ? 2.2 : 0.8)
  })
  positions.set('moon', [15.6, -0.25, 0])
  return positions
}

const toDisplayPositions = (
  positioned: Map<string, PositionedBody>,
  mode: VisualizationModeId,
  scale: DistanceScaleId,
  bodySizeScale: BodySizeScaleId,
): Map<string, [number, number, number]> => {
  if (mode === 'lineup') return lineupPositions()
  const display = new Map<string, [number, number, number]>()
  positioned.forEach((entry) => {
    if (entry.body.category === 'moon') return
    if (mode === 'simplified' && entry.body.orbit) {
      const physicalRadius = Math.hypot(entry.positionAu.x, entry.positionAu.y, entry.positionAu.z) || 1
      const displayRadius = entry.body.simplifiedOrbitRadius ?? physicalRadius
      display.set(entry.body.id, [
        entry.positionAu.x / physicalRadius * displayRadius,
        entry.positionAu.z / physicalRadius * displayRadius,
        entry.positionAu.y / physicalRadius * displayRadius,
      ])
    } else {
      display.set(entry.body.id, toScenePosition(entry.positionAu, mode, scale))
    }
  })
  const moon = positioned.get('moon')
  const earth = display.get('earth')
  if (moon && earth) {
    const local = moon.localPositionAu
    if (mode === 'keplerian' && scale === 'true-distance') {
      const parent = bodyById.get(moon.body.parentId!)!
      const displayOffset = satelliteDisplayOffset(
        { x: local.x, y: local.z, z: local.y },
        sceneRadiusForBody(parent, mode, bodySizeScale),
        sceneRadiusForBody(moon.body, mode, bodySizeScale),
      )
      display.set('moon', [
        earth[0] + displayOffset.x,
        earth[1] + displayOffset.y,
        earth[2] + displayOffset.z,
      ])
      return display
    }
    const length = Math.hypot(local.x, local.y, local.z) || 1
    const exaggerated = mode === 'simplified' ? 1 : 0.5
    display.set('moon', [
      earth[0] + (local.x / length) * exaggerated,
      earth[1] + (local.z / length) * exaggerated,
      earth[2] + (local.y / length) * exaggerated,
    ])
  }
  return display
}

interface BodyMeshProps {
  body: CelestialBody
  position: [number, number, number]
  timestampMs: number
  mode: VisualizationModeId
  bodySizeScale: BodySizeScaleId
  selected: boolean
  onSelect: (id: string) => void
}

const BodyMesh = ({ body, position, timestampMs, mode, bodySizeScale, selected, onSelect }: BodyMeshProps) => {
  const mesh = useRef<Mesh>(null)
  const tilt = body.axialTiltRad ?? 0
  useEffect(() => {
    if (mesh.current) mesh.current.rotation.y = rotationAngleAt(body, timestampMs)
  }, [body, timestampMs])
  const radius = sceneRadiusForBody(body, mode, bodySizeScale)

  return (
    <group position={position} rotation={[0, 0, tilt]}>
      <mesh
        ref={mesh}
        onClick={(event) => { event.stopPropagation(); onSelect(body.id) }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'default' }}
      >
        <sphereGeometry args={[radius, 36, 24]} />
        <meshStandardMaterial
          color={body.visual.color}
          emissive={body.visual.emissive ?? body.visual.color}
          emissiveIntensity={body.category === 'star' ? 2.5 : 0.08}
          roughness={0.78}
        />
      </mesh>
      {body.visual.hasRings && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.35, radius * 2.1, 64]} />
          <meshBasicMaterial color="#c8b27f" transparent opacity={0.68} side={2} />
        </mesh>
      )}
      {selected && (
        <mesh>
          <sphereGeometry args={[radius * 1.32, 20, 14]} />
          <meshBasicMaterial color={body.visual.accent} transparent opacity={0.15} wireframe />
        </mesh>
      )}
      <Html center position={[0, radius + 0.33, 0]} distanceFactor={13} zIndexRange={[20, 0]}>
        <button className={`body-label ${selected ? 'selected' : ''}`} onClick={() => onSelect(body.id)}>
          {body.name}
        </button>
      </Html>
    </group>
  )
}

const CameraController = ({ selectedId, focusRequest, displayPositions, mode }: {
  selectedId: string | null
  focusRequest: number
  displayPositions: Map<string, [number, number, number]>
  mode: VisualizationModeId
}) => {
  const controls = useRef<React.ElementRef<typeof OrbitControls>>(null)
  const { camera } = useThree()
  const target = useRef(new Vector3())
  const desiredCamera = useRef(new Vector3())
  const isFocusing = useRef(false)
  const handledFocusRequest = useRef(0)
  const previousMode = useRef(mode)

  useEffect(() => {
    if (previousMode.current === mode) return
    previousMode.current = mode
    target.current.set(0, 0, 0)
    const preset = mode === 'lineup'
      ? new Vector3(4, 5, 30)
      : mode === 'keplerian'
        ? new Vector3(12, 14, 18)
        : new Vector3(9, 12, 21)
    desiredCamera.current.copy(preset)
    isFocusing.current = true
  }, [mode])

  useEffect(() => {
    if (focusRequest === 0 || focusRequest === handledFocusRequest.current) return
    handledFocusRequest.current = focusRequest
    const point = selectedId ? displayPositions.get(selectedId) : undefined
    const nextTarget = point ? new Vector3(...point) : new Vector3(0, 0, 0)
    const distance = selectedId ? (mode === 'lineup' ? 5 : 4) : (mode === 'lineup' ? 31 : 23)
    target.current.copy(nextTarget)
    desiredCamera.current.set(nextTarget.x + distance * 0.48, nextTarget.y + distance * 0.48, nextTarget.z + distance)
    isFocusing.current = true
  }, [displayPositions, focusRequest, mode, selectedId])

  useFrame(() => {
    if (!controls.current || !isFocusing.current) return
    controls.current.target.lerp(target.current, 0.075)
    camera.position.lerp(desiredCamera.current, 0.06)
    controls.current.update()
    if (
      controls.current.target.distanceTo(target.current) < 0.01 &&
      camera.position.distanceTo(desiredCamera.current) < 0.02
    ) {
      controls.current.target.copy(target.current)
      camera.position.copy(desiredCamera.current)
      controls.current.update()
      isFocusing.current = false
    }
  })

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.06}
      minDistance={1.5}
      maxDistance={100}
      onStart={() => { isFocusing.current = false }}
    />
  )
}

const OrbitPaths = ({ timestampMs, mode, scale, bodySizeScale, positions, display }: {
  timestampMs: number
  mode: VisualizationModeId
  scale: DistanceScaleId
  bodySizeScale: BodySizeScaleId
  positions: Map<string, [number, number, number]>
  display: Exclude<OrbitDisplayId, 'off'>
}) => {
  const provider = mode === 'simplified' ? circularProvider : keplerianProvider
  const paths = useMemo(() => CELESTIAL_BODIES.filter((body) => body.orbit).map((body) => {
    const orbit = body.orbit!
    const parentPosition = body.parentId ? positions.get(body.parentId) ?? [0, 0, 0] : [0, 0, 0]
    const points: [number, number, number][] = []
    for (let index = 0; index <= 96; index += 1) {
      const sampleTimestamp = timestampMs + (orbit.orbitalPeriodDays * 86_400_000 * index) / 96
      const local = provider.positionAt(body, sampleTimestamp)
      if (body.category === 'moon') {
        if (mode === 'keplerian' && scale === 'true-distance') {
          const parent = bodyById.get(body.parentId!)!
          const displayOffset = satelliteDisplayOffset(
            { x: local.x, y: local.z, z: local.y },
            sceneRadiusForBody(parent, mode, bodySizeScale),
            sceneRadiusForBody(body, mode, bodySizeScale),
          )
          points.push([
            parentPosition[0] + displayOffset.x,
            parentPosition[1] + displayOffset.y,
            parentPosition[2] + displayOffset.z,
          ])
          continue
        }
        const length = Math.hypot(local.x, local.y, local.z) || 1
        const radius = mode === 'simplified' ? 1 : 0.5
        points.push([parentPosition[0] + local.x / length * radius, parentPosition[1] + local.z / length * radius, parentPosition[2] + local.y / length * radius])
      } else {
        if (mode === 'simplified') {
          const length = Math.hypot(local.x, local.y, local.z) || 1
          const displayRadius = body.simplifiedOrbitRadius ?? length
          points.push([local.x / length * displayRadius, local.z / length * displayRadius, local.y / length * displayRadius])
        } else {
          points.push(toScenePosition(local, mode, scale))
        }
      }
    }
    return { id: body.id, points, isMoon: body.category === 'moon', color: body.visual.color }
  }), [bodySizeScale, mode, positions, provider, scale, timestampMs])

  return <>{paths.map((path) => (
    <Line
      key={path.id}
      points={path.points}
      color={display === 'body-colors' ? path.color : path.isMoon ? '#8fa2bd' : '#38506e'}
      transparent
      opacity={display === 'body-colors' ? 0.44 : path.isMoon ? 0.5 : 0.32}
      lineWidth={display === 'body-colors' ? 0.85 : 0.7}
    />
  ))}</>
}

const SceneContent = (props: SolarSystemSceneProps) => {
  const provider = props.mode === 'keplerian' ? keplerianProvider : circularProvider
  const calculated = useMemo(
    () => calculateSystemPositions(CELESTIAL_BODIES, props.timestampMs, provider),
    [props.timestampMs, provider],
  )
  const displayPositions = useMemo(
    () => toDisplayPositions(calculated, props.mode, props.distanceScale, props.bodySizeScale),
    [calculated, props.bodySizeScale, props.distanceScale, props.mode],
  )

  return (
    <>
      <color attach="background" args={['#030712']} />
      <fog attach="fog" args={['#030712', 32, 90]} />
      {props.mode === 'lineup' ? (
        <>
          <hemisphereLight args={['#dbe9ff', '#172033', 1.45]} />
          <directionalLight position={[2, 8, 16]} intensity={2.2} color="#fff4df" />
          <directionalLight position={[-14, 2, 8]} intensity={1.1} color="#8fb8e8" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.65} />
          <pointLight position={[0, 0, 0]} intensity={75} color="#ffd58a" distance={80} />
        </>
      )}
      <Stars radius={80} depth={40} count={1800} factor={2.5} saturation={0.2} fade speed={0.25} />
      {props.orbitDisplay !== 'off' && props.mode !== 'lineup' && <OrbitPaths timestampMs={props.timestampMs} mode={props.mode} scale={props.distanceScale} bodySizeScale={props.bodySizeScale} positions={displayPositions} display={props.orbitDisplay} />}
      {CELESTIAL_BODIES.map((body) => (
        <BodyMesh key={body.id} body={body} position={displayPositions.get(body.id) ?? [0, 0, 0]} timestampMs={props.timestampMs} mode={props.mode} bodySizeScale={props.bodySizeScale} selected={props.selectedId === body.id} onSelect={props.onSelect} />
      ))}
      <CameraController selectedId={props.selectedId} focusRequest={props.focusRequest} displayPositions={displayPositions} mode={props.mode} />
      {props.mode === 'keplerian' && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]}>
            <circleGeometry args={[38, 96]} />
            <meshBasicMaterial color="#17304b" transparent opacity={0.08} depthWrite={false} />
          </mesh>
          <gridHelper args={[76, 38]} position={[0, -0.05, 0]}>
            <lineBasicMaterial attach="material" color="#284967" transparent opacity={0.2} depthWrite={false} />
          </gridHelper>
        </>
      )}
    </>
  )
}

export const SolarSystemScene = (props: SolarSystemSceneProps) => (
  <Canvas camera={{ position: [12, 14, 18], fov: 48 }} dpr={[1, 1.75]} onPointerMissed={() => undefined}>
    <SceneContent {...props} />
  </Canvas>
)
