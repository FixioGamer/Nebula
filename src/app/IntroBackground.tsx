import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useSettings } from '../state/index.ts'
import type { LoadingUpdate } from './loading.ts'
import { logging } from './logging.ts'
import { OptionalScenery } from './scenery.tsx'
import { supportsWebGl } from './webgl.ts'

const log = logging.logger('intro')

const loadEngine = () => import('../rendering/intro/IntroGalaxy.tsx')
const IntroGalaxy = lazy(loadEngine)

interface SceneryProps {
  readonly onUpdate: (update: LoadingUpdate) => void
  readonly onUnavailable: () => void
}

export function IntroBackground({ onUpdate, onUnavailable }: SceneryProps) {
  const quality = useSettings((state) => state.quality)

  const onProgress = useCallback(
    (fraction: number) => onUpdate({ stage: 'stars', fraction }),
    [onUpdate],
  )
  const onReady = useCallback(() => {
    onUpdate({ stage: 'stars', fraction: 1 })
    onUpdate({ stage: 'firstImage', fraction: 1 })
  }, [onUpdate])

  const [available] = useState(supportsWebGl)

  useEffect(() => {
    if (!available) {
      log.warn('WebGL 2 indisponible : décor désactivé.')
      onUnavailable()
      return
    }
    loadEngine().then(
      () => onUpdate({ stage: 'engine', fraction: 1 }),
      (error: unknown) => {
        log.error('Moteur 3D non chargé', error)
        onUnavailable()
      },
    )
  }, [available, onUpdate, onUnavailable])

  if (!available) return null

  return (
    <div className="scenery" aria-hidden="true">
      <OptionalScenery onFailure={onUnavailable}>
        <Suspense fallback={null}>
          <IntroGalaxy
            key={quality} // Certains réglages exigent un nouveau rendu 3D.
            quality={quality}
            onProgress={onProgress}
            onReady={onReady}
          />
        </Suspense>
      </OptionalScenery>
    </div>
  )
}
