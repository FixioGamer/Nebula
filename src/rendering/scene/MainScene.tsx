import type { Observation } from '../../simulation/index.ts'
import { type SatelliteOrbit } from '../../simulation/index.ts'
import { moonCenter } from './satellite.ts'
import { previewRate } from '../camera/zoom.ts'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { createPlanetScene } from '../bench/planetScene.ts'
import type { PlanetMaps } from '../bench/planetMaps.ts'
import { createAtmosphereMaterial } from '../shaders/atmosphere.ts'
import {
  DEFAULT_TONE_MAPPING,
  GRAPHICS_PRESETS,
  type CameraPreferences,
  type QualityLevel,
} from '../../config/index.ts'
import { applyLook, createRenderer } from '../pipeline/renderer.ts'
import { OrbitCamera } from './OrbitCamera.tsx'

import { createBloom } from '../shaders/bloom.ts'
import type { WebGPURenderer } from 'three/webgpu'
function OrbitalView({
  clock,
  orbit,
  quality,
  seed,
  maps,
  moving,
  onFrame,
  onReady,
}: Pick<Props, 'quality' | 'seed' | 'maps' | 'clock' | 'onFrame' | 'onReady'> & {
  readonly orbit: SatelliteOrbit
  readonly moving: boolean
}) {
  const settings = GRAPHICS_PRESETS[quality]
  const planet = useMemo(() => {
    const body = createPlanetScene(
      maps,
      createAtmosphereMaterial(settings.atmosphereSteps),
      seed + '/ciel',
      settings.universeStars,
      { seed, levels: settings.detailLevels, orbit },
    )
    body.setShadows(settings.shadows)
    return body
  }, [maps, seed, settings, orbit])
  useEffect(() => () => planet.dispose(), [planet])
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    invalidate()
  }, [planet, invalidate])
  const center = useMemo(() => moonCenter(orbit, clock), [orbit, clock])
  // En rendu à la demande, ne pas redessiner pour un déplacement imperceptible.
  const drawn = useRef(center)
  useEffect(() => {
    if (!moving && (clock.paused || drawn.current.distanceToSquared(center) > 0.000004))
      invalidate()
  }, [moving, clock.paused, center, invalidate])
  const renderer = useThree((state) => state.gl)
  const glow = useMemo(
    () =>
      settings.bloom
        ? createBloom(renderer as unknown as WebGPURenderer, planet.scene, camera)
        : null,
    [settings, renderer, camera, planet],
  )
  useEffect(() => () => glow?.dispose(), [glow])
  const elapsed = useRef(0)
  const current = useRef(planet)
  const ready = useRef(false)
  // Priorité positive : un seul rendu, après la mise à jour de la caméra.
  useFrame(({ gl, camera }, delta) => {
    if (current.current !== planet) {
      planet.rotate(elapsed.current)
      current.current = planet
    }
    if (moving) {
      const seconds = Math.min(delta, 0.1) * previewRate(camera.position.length() - 1)
      elapsed.current += seconds
      planet.rotate(seconds)
    }
    drawn.current = center
    planet.placeMoon(center)
    planet.alignSky(camera.position)
    if (glow) glow.render()
    else gl.render(planet.scene, camera)
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    onFrame(moving ? performance.now() : null)
  }, 1)
  return null
}

const reducedMotion = '(prefers-reduced-motion: reduce)'

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

interface Props {
  readonly seed: string
  readonly maps: PlanetMaps
  readonly onFrame: (time: number | null) => void
  readonly quality: QualityLevel
  readonly onReady: () => void
  /** La carte graphique a été réinitialisée. */
  readonly onLost: () => void
  /** Augmente à chaque demande de recentrage. */
  readonly recenter: number
  readonly flying: boolean
  readonly approach: number
  readonly orbit: SatelliteOrbit
  readonly clock: import('../../simulation/index.ts').ClockState
  readonly flyover: number
  readonly onDistances: (reading: Observation) => void
  readonly moon: number
  readonly horizon: number
  readonly onFlight: (value: boolean) => void
  readonly view: CameraPreferences
  readonly selected: string | null
  readonly onSelect: (id: string | null) => void
}

/** La scène 3D d'un univers : le socle du moteur graphique. */
export default function MainScene({
  seed,
  maps,
  onFrame,
  quality,
  onReady,
  onLost,
  recenter,
  flying,
  approach,
  flyover,
  onDistances,
  moon,
  orbit,
  clock,
  horizon,
  onFlight,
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
      camera={{ position: [0.5, 0.6, 3.7], fov: 40, near: 0.01, far: 500 }}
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
      <OrbitCamera
        family={maps.coverage.family}
        orbit={orbit}
        smooth={moving}
        flying={flying}
        recenter={recenter}
        approach={approach}
        horizon={horizon}
        flyover={flyover}
        onDistances={onDistances}
        moon={moon}
        clock={clock}
        onFlight={onFlight}
        view={view}
        selected={selected}
        onSelect={onSelect}
      />
      <OrbitalView
        orbit={orbit}
        clock={clock}
        quality={quality}
        seed={seed}
        maps={maps}
        moving={moving}
        onFrame={onFrame}
        onReady={onReady}
      />
    </Canvas>
  )
}
