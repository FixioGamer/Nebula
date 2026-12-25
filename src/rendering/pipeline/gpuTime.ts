import { GPUTimer, type WebGPURenderer } from 'three/webgpu'

/**
 * Temps passé par la carte graphique à dessiner, quand le navigateur sait le
 * mesurer. Contrairement aux images par seconde, l'écran ne le plafonne pas.
 */
export function createGpuTime(renderer: WebGPURenderer) {
  const timer = new GPUTimer(renderer)
  let pending = false
  let milliseconds: number | null = null

  return {
    /** Moyenne glissante en millisecondes, ou null si non mesurable. */
    get milliseconds() {
      return milliseconds
    },
    /** Dessine, en mesurant si la mesure précédente est revenue. */
    measure(render: () => void) {
      if (pending) return render()
      pending = true
      timer.begin()
      render()
      timer
        .end()
        .then((result) => {
          if (!result || result.delta <= 0) return
          milliseconds =
            milliseconds === null
              ? result.delta
              : milliseconds + (result.delta - milliseconds) * 0.1
        })
        // Une mesure perdue n'empêche pas de dessiner.
        .catch(() => undefined)
        .finally(() => (pending = false))
    },
  }
}
