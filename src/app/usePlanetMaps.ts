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
    runJob<PlanetRequest, PlanetMaps>(
      () =>
        new Worker(new URL('../rendering/bench/planetWorker.ts', import.meta.url), {
          type: 'module',
        }),
      { seed, width, varied },
      { onProgress: setProgress, signal: controller.signal },
    ).then(setMaps, (error: unknown) => {
      // Quitter l'écran annule le calcul : ce n'est pas une panne.
      if (controller.signal.aborted) return
      log.error('Textures non calculées', error)
      setFailed(true)
    })
    return () => controller.abort()
  }, [seed, width, varied])

  return { maps, progress, failed }
}
