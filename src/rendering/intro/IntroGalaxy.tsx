import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, useSyncExternalStore } from 'react'
import {
  AdditiveBlending,
  NormalBlending,
  type Blending,
  type Group,
  type ShaderMaterial,
} from 'three'
import { GRAPHICS_PRESETS, type QualityLevel } from '../../config/index.ts'
import { generateBackdrop, generateGalaxy, type PointCloud } from './galaxyData.ts'

const STAR_COUNTS: Record<QualityLevel, number> = {
  low: 30_000,
  medium: 70_000,
  high: 160_000,
  ultra: 260_000,
}

/** Secondes pour un tour complet. */
const TURN_DURATION = 240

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

function Galaxy({ count, moving }: { readonly count: number; readonly moving: boolean }) {
  const spin = useRef<Group>(null)
  const data = useMemo(() => generateGalaxy(count), [count])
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

export default function IntroGalaxy({ quality }: { readonly quality: QualityLevel }) {
  const moving = !useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotion).matches,
  )
  const settings = GRAPHICS_PRESETS[quality]

  return (
    <Canvas
      camera={{ position: [0, 7.2, 8.6], fov: 45 }}
      dpr={[1, settings.maxPixelRatio]}
      gl={{ antialias: settings.antialias }}
      frameloop={moving ? 'always' : 'demand'}
    >
      <Galaxy count={STAR_COUNTS[quality]} moving={moving} />
    </Canvas>
  )
}
