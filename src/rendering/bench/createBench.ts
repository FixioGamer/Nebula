import { Vector2 } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  applyLook,
  backendName,
  createRenderer,
  type Look,
} from '../pipeline/renderer.ts'
import { createTslAtmosphere } from './atmosphereTsl.ts'
import type { PlanetMaps } from './planetMaps.ts'
import { createPlanetScene } from './planetScene.ts'

export interface BenchOptions {
  readonly container: HTMLElement
  readonly maps: PlanetMaps
  readonly steps: number
  readonly maxPixelRatio: number
  readonly moving: boolean
  readonly look: Look
  readonly onFrame: (time: number) => void
}

export interface Bench {
  /** Technique graphique réellement utilisée. */
  readonly backend: string
  readonly resolution: string
  setLook(look: Look): void
  dispose(): void
}

export async function createBench(options: BenchOptions): Promise<Bench> {
  const renderer = await createRenderer({ antialias: true })
  applyLook(renderer, options.look)
  const planet = createPlanetScene(options.maps, createTslAtmosphere(options.steps))
  const canvas = renderer.domElement
  const { container } = options
  canvas.className = 'fade-in'
  container.append(canvas)

  const controls = new OrbitControls(planet.camera, canvas)
  controls.enablePan = false
  controls.enableDamping = true
  controls.minDistance = 1.15
  controls.maxDistance = 8

  const size = new Vector2()
  let previous: number | null = null
  let frame = requestAnimationFrame(function draw(time) {
    frame = requestAnimationFrame(draw)
    const { clientWidth: width, clientHeight: height } = container
    if (width !== size.x || height !== size.y) {
      size.set(width, height)
      renderer.setPixelRatio(Math.min(devicePixelRatio, options.maxPixelRatio))
      renderer.setSize(width, height)
      planet.camera.aspect = width / height
      planet.camera.updateProjectionMatrix()
    }
    if (options.moving && previous !== null) {
      planet.rotate(Math.min((time - previous) / 1000, 0.1))
    }
    previous = time
    // La rotation ralentit près du sol pour rester maîtrisable.
    controls.rotateSpeed = Math.min(1, (planet.camera.position.length() - 1) / 2)
    controls.update()
    renderer.render(planet.scene, planet.camera)
    options.onFrame(time)
  })

  return {
    backend: backendName(renderer),
    get resolution() {
      return `${canvas.width} × ${canvas.height}`
    },
    setLook: (look) => applyLook(renderer, look),
    dispose() {
      cancelAnimationFrame(frame)
      controls.dispose()
      planet.dispose()
      void renderer.dispose()
      canvas.remove()
    },
  }
}
