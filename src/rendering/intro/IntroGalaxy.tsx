import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  AdditiveBlending,
  NormalBlending,
  type Blending,
  type Group,
  type ShaderMaterial,
} from 'three'
import { GRAPHICS_PRESETS, type QualityLevel } from '../../config/index.ts'
import {
  galaxySteps,
  generateBackdrop,
  type GalaxyData,
  type PointCloud,
} from './galaxyData.ts'

const STAR_COUNTS: Record<QualityLevel, number> = {
  low: 30_000,
  medium: 70_000,
  high: 160_000,
  ultra: 260_000,
}

/** Secondes pour un tour complet. */
const TURN_DURATION = 100

/** Position moyenne de la caméra, et durée de son approche à l'ouverture. */
const CAMERA = { distance: 11.2, elevation: 0.7, arrival: 3 }

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uScale;
  varying vec3 vColor;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    float size = aSize * uScale / -viewPosition.z;
    gl_PointSize = max(size, 1.0);
    // Sous un pixel, on baisse l'éclat pour éviter le scintillement.
    vColor = aColor * min(size, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uSoftness;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float alpha = pow(1.0 - d, uSoftness) * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`

interface CloudProps {
  readonly cloud: PointCloud
  readonly opacity: number
  readonly softness: number
  readonly blending?: Blending
  readonly order: number
  /** Échelle du groupe parent, pour que les points la suivent. */
  readonly zoom?: number
}

function Cloud({
  cloud,
  opacity,
  softness,
  blending = AdditiveBlending,
  order,
  zoom = 1,
}: CloudProps) {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uScale: { value: 1 },
      uOpacity: { value: opacity },
      uSoftness: { value: softness },
    }),
    [opacity, softness],
  )

  useFrame(({ size, viewport }) => {
    const scale = material.current?.uniforms.uScale
    if (scale) scale.value = size.height * viewport.dpr * 1.2 * zoom
  })

  return (
    <points renderOrder={order} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[cloud.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[cloud.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[cloud.sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={blending}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </points>
  )
}

/** Crée les étoiles par tranches pour que la barre de chargement puisse avancer. */
function useGalaxyData(count: number, onProgress: (fraction: number) => void) {
  const [data, setData] = useState<GalaxyData | null>(null)

  useEffect(() => {
    const steps = galaxySteps(count)
    let timer = window.setTimeout(function next() {
      const step = steps.next()
      if (step.done) {
        setData(step.value)
        return
      }
      onProgress(step.value)
      timer = window.setTimeout(next)
    })
    return () => window.clearTimeout(timer)
  }, [count, onProgress])

  return data
}

/** La caméra approche à l'ouverture puis oscille lentement autour de la galaxie. */
function CameraMotion({ moving }: { readonly moving: boolean }) {
  const elapsed = useRef(0)

  useFrame(({ camera }, delta) => {
    if (!moving) return
    elapsed.current += Math.min(delta, 0.1)
    const t = elapsed.current
    const remaining = Math.pow(1 - Math.min(1, t / CAMERA.arrival), 3)
    const distance = CAMERA.distance * (1 + remaining * 0.8)
    const elevation = CAMERA.elevation + Math.sin((t * Math.PI * 2) / 40) * 0.08
    const azimuth = Math.sin((t * Math.PI * 2) / 60) * 0.18
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      Math.cos(azimuth) * Math.cos(elevation) * distance,
    )
    camera.lookAt(0, 0, 0)
  })

  return null
}

/** Signale que la galaxie est réellement dessinée (après quelques images). */
function FirstFrames({ onReady }: { readonly onReady: () => void }) {
  const frames = useRef(0)

  useFrame(({ invalidate }) => {
    if (frames.current > 2) return
    frames.current++
    if (frames.current > 2) onReady()
    else invalidate()
  })

  return null
}

interface GalaxyProps {
  readonly data: GalaxyData
  readonly moving: boolean
}

function Galaxy({ data, moving }: GalaxyProps) {
  const spin = useRef<Group>(null)
  const aspect = useThree((state) => state.size.width / state.size.height)
  const wide = aspect > 1
  // Grand écran : galaxie à droite du titre. Écran étroit : au-dessus.
  const scale = wide ? Math.min(1, aspect / 1.7) : Math.max(0.5, aspect * 0.85)
  const position: [number, number, number] = wide ? [3.4 * scale, 0, 0] : [0, 0, -3]
  const backdrop = useMemo(() => generateBackdrop(2500), [])

  useFrame((_, delta) => {
    if (moving && spin.current) {
      // Le sens de rotation laisse les bras traîner derrière.
      spin.current.rotation.y += (Math.min(delta, 0.1) * Math.PI * 2) / TURN_DURATION
    }
  })

  return (
    <>
      <Cloud cloud={backdrop} opacity={0.9} softness={1} order={0} />
      <group position={position} scale={scale} rotation={[0, 0, -0.2]}>
        <group ref={spin}>
          <Cloud
            cloud={data.glow}
            opacity={0.045}
            softness={1.8}
            order={1}
            zoom={scale}
          />
          <Cloud
            cloud={data.stars}
            opacity={0.55}
            softness={1.2}
            order={2}
            zoom={scale}
          />
          <Cloud
            cloud={data.dust}
            opacity={0.13}
            softness={1.4}
            blending={NormalBlending}
            order={3}
            zoom={scale}
          />
        </group>
      </group>
    </>
  )
}

const reducedMotion = '(prefers-reduced-motion: reduce)'

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

interface IntroGalaxyProps {
  readonly quality: QualityLevel
  /** Part des étoiles créées, de 0 à 1. */
  readonly onProgress: (fraction: number) => void
  readonly onReady: () => void
}

export default function IntroGalaxy({ quality, onProgress, onReady }: IntroGalaxyProps) {
  const moving = !useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotion).matches,
  )
  const settings = GRAPHICS_PRESETS[quality]
  const data = useGalaxyData(STAR_COUNTS[quality], onProgress)

  if (!data) return null

  return (
    <Canvas
      className="fade-in"
      camera={{
        position: [
          0,
          Math.sin(CAMERA.elevation) * CAMERA.distance,
          Math.cos(CAMERA.elevation) * CAMERA.distance,
        ],
        fov: 45,
      }}
      dpr={[1, settings.maxPixelRatio]}
      gl={{ antialias: settings.antialias }}
      frameloop={moving ? 'always' : 'demand'}
    >
      <CameraMotion moving={moving} />
      <Galaxy data={data} moving={moving} />
      <FirstFrames onReady={onReady} />
    </Canvas>
  )
}
