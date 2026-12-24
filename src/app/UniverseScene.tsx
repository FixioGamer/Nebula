import { lazy, Suspense, useCallback, useState } from 'react'
import { useSettings } from '../state/index.ts'
import { logging } from './logging.ts'
import { OptionalScenery } from './scenery.tsx'
import { supportsWebGl } from './webgl.ts'

const log = logging.logger('scene')

const MainScene = lazy(() => import('../rendering/scene/MainScene.tsx'))

export type SceneStatus = 'loading' | 'ready' | 'unavailable'

interface Props {
  readonly onStatus: (status: SceneStatus) => void
}

/** Charge la scène principale à la demande et rend compte de son état. */
export function UniverseScene({ onStatus }: Props) {
  const quality = useSettings((state) => state.quality)
  const [available] = useState(() => {
    const supported = supportsWebGl()
    if (!supported) log.warn('WebGL 2 indisponible : scène désactivée.')
    return supported
  })
  const onReady = useCallback(() => onStatus('ready'), [onStatus])
  const onFailure = useCallback(() => {
    log.error('La scène 3D a échoué')
    onStatus('unavailable')
  }, [onStatus])

  if (!available) return null

  return (
    <div className="scenery" aria-hidden="true">
      <OptionalScenery onFailure={onFailure}>
        <Suspense fallback={null}>
          {/* Certains réglages exigent un nouveau rendu 3D. */}
          <MainScene key={quality} quality={quality} onReady={onReady} />
        </Suspense>
      </OptionalScenery>
    </div>
  )
}
