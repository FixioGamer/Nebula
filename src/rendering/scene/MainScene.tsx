import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useSyncExternalStore } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  Line,
  LineBasicMaterial,
  type Mesh,
} from 'three'
import {
  DEFAULT_TONE_MAPPING,
  GRAPHICS_PRESETS,
  type CameraPreferences,
  type QualityLevel,
} from '../../config/index.ts'
import { generateBackdrop } from '../intro/galaxyData.ts'
import { applyLook, createRenderer } from '../pipeline/renderer.ts'
import { RING_RADII, ringPositions } from './layout.ts'
import { WITNESS_RADIUS } from './objects.ts'
import { OrbitCamera } from './OrbitCamera.tsx'

/** Secondes pour un tour de l'objet témoin. */
const TURN_DURATION = 30

const STAR_COUNTS: Record<QualityLevel, number> = {
  low: 2_000,
  medium: 4_000,
  high: 8_000,
  ultra: 12_000,
}

/** Étoiles ponctuelles : leur éclat, parfois supérieur à 1, passe par la chaîne HDR. */
function Starfield({ count }: { readonly count: number }) {
  const colors = useMemo(() => {
    const cloud = generateBackdrop(count, 11)
    // Beaucoup d'étoiles faibles, très peu de brillantes, comme dans le ciel réel.
    const light = cloud.colors.map(
      (value, i) => value * (cloud.sizes[Math.floor(i / 3)]! / 0.2) ** 2,
    )
    return { positions: cloud.positions, light }
  }, [count])

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[colors.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors.light, 3]} />
      </bufferGeometry>
      <pointsMaterial vertexColors size={1} sizeAttenuation={false} />
    </points>
  )
}

function Rings() {
  const rings = useMemo(
    () =>
      RING_RADII.map((radius) => {
        const geometry = new BufferGeometry()
        geometry.setAttribute('position', new BufferAttribute(ringPositions(radius), 3))
        return new Line(
          geometry,
          new LineBasicMaterial({ color: '#6f7fc0', transparent: true, opacity: 0.4 }),
        )
      }),
    [],
  )

  return rings.map((ring) => <primitive key={ring.uuid} object={ring} />)
}

/** Objet témoin : il montre que la boucle de rendu et l'éclairage fonctionnent. */
function Witness({ moving }: { readonly moving: boolean }) {
  const mesh = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (moving && mesh.current) {
      // Le pas est borné : pas de saut au retour d'un onglet caché.
      mesh.current.rotation.y += (Math.min(delta, 0.1) * Math.PI * 2) / TURN_DURATION
    }
  })

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[WITNESS_RADIUS, 1]} />
      <meshStandardMaterial
        color="#8fa2e8"
        roughness={0.55}
        metalness={0.2}
        flatShading
      />
    </mesh>
  )
}

/** Signale que la scène est réellement dessinée. */
function FirstFrame({ onReady }: { readonly onReady: () => void }) {
  const done = useRef(false)

  useFrame(() => {
    if (done.current) return
    done.current = true
    onReady()
  })

  return null
}

const reducedMotion = '(prefers-reduced-motion: reduce)'

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

interface Props {
  readonly quality: QualityLevel
  readonly onReady: () => void
  /** La carte graphique a été réinitialisée. */
  readonly onLost: () => void
  /** Augmente à chaque demande de recentrage. */
  readonly recenter: number
  readonly flying: boolean
  readonly approach: number
  readonly view: CameraPreferences
  readonly selected: string | null
  readonly onSelect: (id: string | null) => void
}

/** La scène 3D d'un univers : le socle du moteur graphique. */
export default function MainScene({
  quality,
  onReady,
  onLost,
  recenter,
  flying,
  approach,
  view,
  selected,
  onSelect,
}: Props) {
  const moving = !useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotion).matches,
  )
  const settings = GRAPHICS_PRESETS[quality]

  return (
    <Canvas
      className="fade-in"
      camera={{ position: [0, 5.5, 13], fov: 40, near: 0.1, far: 500 }}
      dpr={[1, settings.maxPixelRatio]}
      gl={async ({ canvas }) => {
        const renderer = await createRenderer({
          canvas,
          antialias: settings.antialias,
        })
        renderer.onDeviceLost = onLost
        return renderer
      }}
      // Appliqué après les réglages par défaut de React Three Fiber.
      onCreated={({ gl }) =>
        applyLook(gl, { toneMapping: DEFAULT_TONE_MAPPING, exposure: 1 })
      }
      frameloop={moving ? 'always' : 'demand'}
    >
      <color attach="background" args={['#05071a']} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 4, 3]} intensity={2.4} color="#fff1dc" />
      <Starfield count={STAR_COUNTS[quality]} />
      <Rings />
      <Witness moving={moving} />
      <OrbitCamera
        smooth={moving}
        flying={flying}
        recenter={recenter}
        approach={approach}
        view={view}
        selected={selected}
        onSelect={onSelect}
      />
      <FirstFrame onReady={onReady} />
    </Canvas>
  )
}
