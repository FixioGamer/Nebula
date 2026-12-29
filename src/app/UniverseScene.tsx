import type { Observation } from '../simulation/index.ts'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import { lazy, Suspense, useEffect, useCallback, useMemo, useState } from 'react'
import { GRAPHICS_PRESETS } from '../config/index.ts'
import { usePlanetMaps } from './usePlanetMaps.ts'
import { useSettings } from '../state/index.ts'
import { logging } from './logging.ts'
import { OptionalScenery } from './scenery.tsx'
import { supportsWebGl } from './webgl.ts'

const log = logging.logger('scene')

/** Au-delà, on renonce plutôt que de relancer sans fin. */
const MAX_LOSSES = 3

const MainScene = lazy(() => import('../rendering/scene/MainScene.tsx'))

export type SceneStatus = 'loading' | 'ready' | 'unavailable'

interface Props {
  readonly onResolution: (size: number) => void
  readonly onCoverage: (coverage: PlanetMaps['coverage'] | null) => void
  readonly seed: string
  readonly onFrame: (time: number | null) => void
  readonly onStatus: (status: SceneStatus) => void
  readonly recenter: number
  readonly flying: boolean
  readonly approach: number
  readonly orbit: import('../simulation/index.ts').SatelliteOrbit
  readonly clock: import('../simulation/index.ts').ClockState
  readonly flyover: number
  readonly onDistances: (reading: Observation) => void
  readonly moon: number
  readonly horizon: number
  readonly onFlight: (value: boolean) => void
  readonly selected: string | null
  readonly onSelect: (id: string | null) => void
}

/** Charge la scène principale à la demande et rend compte de son état. */
export function UniverseScene(props: Props) {
  const quality = useSettings((state) => state.quality)
  return <SceneContent key={props.seed + '-' + quality} {...props} />
}
function SceneContent({
  seed,
  onFrame,
  onCoverage,
  onResolution,
  onStatus,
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
  selected,
  onSelect,
}: Props) {
  const quality = useSettings((state) => state.quality)
  const sensitivity = useSettings((state) => state.sensitivity)
  const fieldOfView = useSettings((state) => state.fieldOfView)
  const view = useMemo(() => ({ sensitivity, fieldOfView }), [sensitivity, fieldOfView])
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

  const [losses, setLosses] = useState(0)
  const onLost = useCallback(() => {
    log.error('Carte graphique réinitialisée')
    setLosses((count) => {
      if (count >= MAX_LOSSES) onStatus('unavailable')
      return count + 1
    })
  }, [onStatus])

  const { maps, failed } = usePlanetMaps(
    seed,
    GRAPHICS_PRESETS[quality].textureWidth,
    true,
  )
  useEffect(() => {
    onResolution(maps?.width ?? 0)
    onCoverage(maps?.coverage ?? null)
  }, [maps, onCoverage, onResolution])
  useEffect(() => {
    onStatus(!available || failed || losses > MAX_LOSSES ? 'unavailable' : 'loading')
  }, [available, failed, onStatus, losses])
  if (!available || !maps || failed) return null
  if (losses > MAX_LOSSES) return null

  return (
    <section className="scenery" aria-label="Vue 3D">
      <OptionalScenery onFailure={onFailure}>
        <Suspense fallback={null}>
          {/* Certains réglages exigent un nouveau rendu 3D. */}
          <MainScene
            maps={maps}
            seed={seed}
            onFrame={onFrame}
            key={`${seed}-${quality}-${losses}`}
            quality={quality}
            onReady={onReady}
            onLost={onLost}
            recenter={recenter}
            flying={flying}
            approach={approach}
            horizon={horizon}
            flyover={flyover}
            onDistances={onDistances}
            moon={moon}
            orbit={orbit}
            clock={clock}
            onFlight={onFlight}
            view={view}
            selected={selected}
            onSelect={onSelect}
          />
        </Suspense>
      </OptionalScenery>
    </section>
  )
}
