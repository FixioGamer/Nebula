import { Vector2 } from 'three'
import {
  viewpointPosition,
  type CameraPreferences,
  type PerformanceBudget,
  type Viewpoint,
} from '../../config/index.ts'
import { createCameraRig } from '../camera/rig.ts'
import { adaptStops, stopsToExposure } from '../pipeline/exposure.ts'
import { createGpuTime } from '../pipeline/gpuTime.ts'
import { createLightMeter } from '../pipeline/lightMeter.ts'
import {
  applyLook,
  backendName,
  createRenderer,
  type CameraLook,
} from '../pipeline/renderer.ts'
import { nextScale } from '../pipeline/resolution.ts'
import { createBloom } from '../shaders/bloom.ts'
import { createAtmosphereMaterial } from '../shaders/atmosphere.ts'
import { SUN_DIRECTION } from '../shaders/atmosphereModel.ts'
import { BENCH_OBJECTS } from './objects.ts'
import type { PlanetMaps } from './planetMaps.ts'
import { createPlanetScene } from './planetScene.ts'

export interface BenchOptions {
  readonly container: HTMLElement
  readonly maps: PlanetMaps
  readonly steps: number
  readonly maxPixelRatio: number
  /** La résolution automatique vise ce budget. */
  readonly budget: PerformanceBudget
  readonly antialias: boolean
  readonly moving: boolean
  readonly look: CameraLook
  readonly onFrame: (time: number) => void
  /** La carte graphique a été réinitialisée : ce banc ne dessinera plus. */
  readonly onLost: () => void
  readonly onSelect: (id: string | null) => void
}

export interface Bench {
  /** Technique graphique réellement utilisée. */
  readonly backend: string
  readonly resolution: string
  /** Exposition appliquée, en crans. */
  readonly stops: number
  setLook(look: CameraLook): void
  setShadows(enabled: boolean): void
  setBloom(enabled: boolean): void
  setFlying(flying: boolean): void
  setPreferences(preferences: CameraPreferences): void
  select(id: string | null): void
  /** Voyage jusqu'au-dessus de la région vue. */
  approach(): void
  /** Vue fixe (planète arrêtée), ou null pour reprendre la rotation. */
  setView(view: Viewpoint | null): void
  /** Fige la rotation et rend à la pleine résolution du préréglage. */
  setPhotoMode(enabled: boolean): void
  /** Image PNG de la vue, à la résolution affichée. */
  capture(): Promise<Blob>
  setAdaptive(enabled: boolean): void
  /** À appeler à chaque mesure de cadence : ajuste la résolution. */
  adapt(framesPerSecond: number): void
  /** Temps de dessin par la carte graphique, en millisecondes. */
  readonly gpuTime: number | null
  dispose(): void
}

export async function createBench(options: BenchOptions): Promise<Bench> {
  const renderer = await createRenderer({ antialias: options.antialias })
  let look = options.look
  let adapted = 0
  let stops = 0
  const meter = createLightMeter(renderer)
  const gpu = createGpuTime(renderer)
  let bloomEnabled = true
  let adaptive = true
  let scale = 1
  const planet = createPlanetScene(options.maps, createAtmosphereMaterial(options.steps))
  const bloom = createBloom(renderer, planet.scene, planet.camera)
  const canvas = renderer.domElement
  const { container } = options
  canvas.className = 'fade-in'
  container.append(canvas)

  // Plus près, les textures deviennent floues : le relief détaillé viendra ensuite.
  const rig = createCameraRig(planet.camera, canvas, {
    surfaceRadius: 1,
    minAltitude: 0.15,
    maxAltitude: 30,
    smooth: options.moving,
    objects: BENCH_OBJECTS,
    onSelect: options.onSelect,
  })

  const size = new Vector2()
  let disposed = false
  let previous: number | null = null
  let frozen = false
  let photoMode = false
  const captures: ((blob: Blob | null) => void)[] = []
  const applyResolution = () => {
    if (size.x <= 0 || size.y <= 0) return
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, options.maxPixelRatio) * (photoMode ? 1 : scale),
    )
    renderer.setSize(size.x, size.y)
  }
  let frame = requestAnimationFrame(function draw(time) {
    frame = requestAnimationFrame(draw)
    const { clientWidth: width, clientHeight: height } = container
    if (width <= 0 || height <= 0) return
    if (width !== size.x || height !== size.y) {
      size.set(width, height)
      applyResolution()
      planet.camera.aspect = width / height
      planet.camera.updateProjectionMatrix()
    }
    if (options.moving && !frozen && !photoMode && previous !== null) {
      planet.rotate(Math.min((time - previous) / 1000, 0.1))
    }
    const elapsed = previous === null ? 0 : (time - previous) / 1000
    previous = time
    // La rotation ralentit près du sol pour rester maîtrisable.
    // Borné : une image lente ne doit pas figer l'approche.
    rig.update(Math.min(elapsed, 0.5))
    if (look.automatic) {
      meter.update(planet.scene, planet.camera, time)
      adapted = adaptStops(adapted, meter.stops ?? adapted, Math.min(elapsed, 0.5))
    } else {
      adapted = 0
    }
    stops = adapted + look.compensation
    applyLook(renderer, {
      toneMapping: look.toneMapping,
      exposure: stopsToExposure(stops),
    })
    gpu.measure(() => {
      if (bloomEnabled) bloom.render()
      else renderer.render(planet.scene, planet.camera)
    })
    // Le tampon n'est lisible que juste après le dessin.
    for (const done of captures.splice(0)) {
      try {
        canvas.toBlob(done, 'image/png')
      } catch {
        done(null)
      }
    }
    options.onFrame(time)
  })

  // Pilote redémarré, mémoire épuisée… : tout est perdu, il faut recommencer.
  renderer.onDeviceLost = () => {
    if (disposed) return
    cancelAnimationFrame(frame)
    for (const done of captures.splice(0)) done(null)
    options.onLost()
  }

  return {
    backend: backendName(renderer),
    get resolution() {
      return `${canvas.width} × ${canvas.height}`
    },
    get stops() {
      return stops
    },
    setLook: (next) => (look = next),
    setShadows: (enabled) => planet.setShadows(enabled),
    setBloom: (enabled) => (bloomEnabled = enabled),
    setFlying: (flying) => rig.setFlying(flying),
    setPreferences: (preferences) => rig.setPreferences(preferences),
    select: (id) => rig.select(id),
    approach: () => rig.approach(),
    setView(view) {
      frozen = view !== null
      if (!view) return
      planet.resetRotation()
      rig.place(viewpointPosition(SUN_DIRECTION, view))
    },
    setPhotoMode(enabled) {
      if (photoMode === enabled) return
      photoMode = enabled
      applyResolution()
    },
    capture: () =>
      new Promise((resolve, reject) => {
        if (disposed) return reject(new Error('Rendu arrêté'))
        captures.push((blob) =>
          blob ? resolve(blob) : reject(new Error('Capture vide')),
        )
      }),
    setAdaptive(enabled) {
      adaptive = enabled
      if (enabled || scale === 1) return
      scale = 1
      applyResolution()
    },
    adapt(framesPerSecond) {
      if (!adaptive || photoMode) return
      const next = nextScale(scale, gpu.milliseconds, framesPerSecond, options.budget)
      // Un changement infime ne vaut pas de recréer les images internes.
      if (next === scale || (Math.abs(next - scale) < 0.03 && next !== 1)) return
      scale = next
      applyResolution()
    },
    get gpuTime() {
      return gpu.milliseconds
    },
    dispose() {
      if (disposed) return
      disposed = true
      for (const done of captures.splice(0)) done(null)
      cancelAnimationFrame(frame)
      rig.dispose()
      meter.dispose()
      bloom.dispose()
      planet.dispose()
      void renderer.dispose()
      canvas.remove()
    },
  }
}
