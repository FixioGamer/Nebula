import {
  ACESFilmicToneMapping,
  HalfFloatType,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { createGlslAtmosphere } from './atmosphereGlsl.ts'
import type { PlanetMaps } from './planetMaps.ts'
import { createPlanetScene } from './planetScene.ts'

export type EngineId = 'classic' | 'recent'

export interface BenchOptions {
  readonly engine: EngineId
  readonly container: HTMLElement
  readonly maps: PlanetMaps
  readonly steps: number
  readonly maxPixelRatio: number
  readonly moving: boolean
  readonly exposure: number
  readonly onFrame: (time: number) => void
}

export interface Bench {
  /** Technique graphique réellement utilisée. */
  readonly backend: string
  readonly resolution: string
  setExposure(value: number): void
  dispose(): void
}

type Planet = ReturnType<typeof createPlanetScene>

interface Engine {
  readonly canvas: HTMLCanvasElement
  readonly backend: string
  readonly planet: Planet
  resize(width: number, height: number, ratio: number): void
  render(): void
  setExposure(value: number): void
  dispose(): void
}

/** WebGLRenderer : image calculée en HDR puis convertie pour l'écran. */
function classicEngine({ maps, steps }: BenchOptions): Engine {
  const renderer = new WebGLRenderer({ powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  const planet = createPlanetScene(maps, createGlslAtmosphere(steps))
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  const output = new OutputPass()
  composer.addPass(new RenderPass(planet.scene, planet.camera))
  composer.addPass(output)

  return {
    canvas: renderer.domElement,
    backend: 'WebGL 2',
    planet,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height)
      composer.setPixelRatio(ratio)
      composer.setSize(width, height)
    },
    render: () => composer.render(),
    setExposure: (value) => (renderer.toneMappingExposure = value),
    dispose() {
      planet.dispose()
      output.dispose()
      composer.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

/** WebGPURenderer : utilise WebGPU, ou WebGL 2 si WebGPU manque. */
async function recentEngine({ maps, steps }: BenchOptions): Promise<Engine> {
  const [{ WebGPURenderer }, { createTslAtmosphere }] = await Promise.all([
    import('three/webgpu'),
    import('./atmosphereTsl.ts'),
  ])
  const renderer = new WebGPURenderer({
    antialias: true,
    powerPreference: 'high-performance',
  })
  await renderer.init()
  renderer.toneMapping = ACESFilmicToneMapping
  const planet = createPlanetScene(maps, createTslAtmosphere(steps))
  const webgpu = 'isWebGPUBackend' in renderer.backend

  return {
    canvas: renderer.domElement,
    backend: webgpu ? 'WebGPU' : 'WebGL 2 (WebGPU indisponible)',
    planet,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height)
    },
    render: () => renderer.render(planet.scene, planet.camera),
    setExposure: (value) => (renderer.toneMappingExposure = value),
    dispose() {
      planet.dispose()
      void renderer.dispose()
    },
  }
}

export async function createBench(options: BenchOptions): Promise<Bench> {
  const engine =
    options.engine === 'classic' ? classicEngine(options) : await recentEngine(options)
  const { canvas, planet } = engine
  const { container } = options
  canvas.className = 'fade-in'
  container.append(canvas)

  const controls = new OrbitControls(planet.camera, canvas)
  controls.enablePan = false
  controls.enableDamping = true
  controls.minDistance = 1.15
  controls.maxDistance = 8
  engine.setExposure(options.exposure)

  const size = new Vector2()
  let previous: number | null = null
  let frame = requestAnimationFrame(function draw(time) {
    frame = requestAnimationFrame(draw)
    const { clientWidth: width, clientHeight: height } = container
    if (width !== size.x || height !== size.y) {
      size.set(width, height)
      engine.resize(width, height, Math.min(devicePixelRatio, options.maxPixelRatio))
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
    engine.render()
    options.onFrame(time)
  })

  return {
    backend: engine.backend,
    get resolution() {
      return `${canvas.width} × ${canvas.height}`
    },
    setExposure: (value) => engine.setExposure(value),
    dispose() {
      cancelAnimationFrame(frame)
      controls.dispose()
      engine.dispose()
      canvas.remove()
    },
  }
}
