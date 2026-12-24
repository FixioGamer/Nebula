import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useSyncExternalStore } from 'react'
import { AdditiveBlending, type Mesh, type ShaderMaterial } from 'three'
import { GRAPHICS_PRESETS, type QualityLevel } from '../../config/index.ts'
import { generateBackdrop } from '../intro/galaxyData.ts'
import { RING_RADII, ringPositions } from './layout.ts'

/** Secondes pour un tour de l'objet témoin. */
const TURN_DURATION = 30

const STAR_COUNTS: Record<QualityLevel, number> = {
  low: 2_000,
  medium: 4_000,
  high: 8_000,
  ultra: 12_000,
}

const starVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;

  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Les étoiles du fond gardent la même taille à toute distance.
    gl_PointSize = max(aSize * 12.0 * uPixelRatio, 1.0);
    vColor = aColor;
  }
`

const starFragment = /* glsl */ `
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(vColor, 1.0 - d);
  }
`

function Starfield({ count }: { readonly count: number }) {
  const cloud = useMemo(() => generateBackdrop(count, 11), [count])
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uPixelRatio: { value: 1 } }), [])

  useFrame(({ viewport }) => {
    const ratio = material.current?.uniforms.uPixelRatio
    if (ratio) ratio.value = viewport.dpr
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[cloud.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[cloud.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[cloud.sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={starVertex}
        fragmentShader={starFragment}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

function Rings() {
  const rings = useMemo(() => RING_RADII.map((radius) => ringPositions(radius)), [])

  return rings.map((positions, index) => (
    <lineLoop key={index}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#6f7fc0" transparent opacity={0.4} />
    </lineLoop>
  ))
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
      <icosahedronGeometry args={[1.1, 1]} />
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
}

/** La scène 3D d'un univers : le socle du moteur graphique. */
export default function MainScene({ quality, onReady }: Props) {
  const moving = !useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotion).matches,
  )
  const settings = GRAPHICS_PRESETS[quality]

  return (
    <Canvas
      className="fade-in"
      camera={{ position: [0, 5.5, 13], fov: 45, near: 0.1, far: 500 }}
      dpr={[1, settings.maxPixelRatio]}
      gl={{ antialias: settings.antialias }}
      frameloop={moving ? 'always' : 'demand'}
    >
      <color attach="background" args={['#05071a']} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 4, 3]} intensity={2.4} color="#fff1dc" />
      <Starfield count={STAR_COUNTS[quality]} />
      <Rings />
      <Witness moving={moving} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  )
}
