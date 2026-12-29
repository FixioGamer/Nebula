import { useEffect, useState } from 'react'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import type { PlanetRequest } from '../rendering/bench/planetWorker.ts'
import { runJob } from '../jobs/jobs.ts'
import { logging } from './logging.ts'
const log = logging.logger('textures')
/** Calcule les textures dans un fil séparé pour garder l'écran réactif. */
export function usePlanetMaps(seed: string, width: number, varied = false) {
  const [maps, setMaps] = useState<PlanetMaps | null>(null)
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const calculate = (size: number) =>
      runJob<PlanetRequest, PlanetMaps>(
        () =>
          new Worker(new URL('../rendering/bench/planetWorker.ts', import.meta.url), {
            type: 'module',
          }),
        { seed, width: size, varied },
        { onProgress: setProgress, signal: controller.signal },
      )
    // Le banc garde sa résolution de référence pour les comparaisons.
    const load = async () => {
      const preview = varied && width === 4096
      if (preview) setMaps(await calculate(1024))
      try {
        setMaps(await calculate(width))
      } catch (error) {
        if (!preview) throw error
        if (!controller.signal.aborted)
          log.warn('Calcul Ultra interrompu, aperçu conservé.')
      }
    }
    void load().catch((error: unknown) => {
      // Quitter l'écran annule le calcul : ce n'est pas une panne.
      if (controller.signal.aborted) return
      log.error('Textures non calculées', error)
      setFailed(true)
    })
    return () => controller.abort()
  }, [seed, width, varied])

  return { maps, progress, failed }
}
