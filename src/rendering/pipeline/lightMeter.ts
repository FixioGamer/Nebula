import { DataUtils, HalfFloatType, type Camera, type Scene } from 'three'
import { RenderTarget, type WebGPURenderer } from 'three/webgpu'
import { meterStops } from './exposure.ts'

// 64 pixels de large : aucune marge d'alignement dans la relecture WebGPU.
const WIDTH = 64
const HEIGHT = 36
/** Cinq mesures par seconde suffisent : l'adaptation est lente. */
const INTERVAL = 200

/** Mesure la lumière de la scène avec une petite image en valeurs réelles. */
export function createLightMeter(renderer: WebGPURenderer) {
  const target = new RenderTarget(WIDTH, HEIGHT, { type: HalfFloatType })
  let busy = false
  let disposed = false
  let previous = -Infinity
  let stops: number | null = null

  return {
    /** Exposition visée à la dernière mesure, ou null avant la première. */
    get stops() {
      return stops
    },
    /** Lance une mesure si le moment est venu. Sans attendre son résultat. */
    update(scene: Scene, camera: Camera, time: number) {
      if (busy || time - previous < INTERVAL) return
      previous = time
      busy = true
      // Vers une cible, le moteur n'applique ni courbe ni exposition.
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer
        .readRenderTargetPixelsAsync(target, 0, 0, WIDTH, HEIGHT)
        .then((data) => {
          if (disposed) return
          const linear = new Float32Array(data.length)
          for (let i = 0; i < data.length; i++) {
            linear[i] = DataUtils.fromHalfFloat(data[i]!)
          }
          stops = meterStops(linear)
        })
        // En cas d'échec, l'exposition reste simplement où elle est.
        .catch(() => undefined)
        .finally(() => (busy = false))
    },
    dispose() {
      disposed = true
      target.dispose()
    },
  }
}
