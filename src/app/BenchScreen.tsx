import { useEffect, useRef, useState } from 'react'
import type { Bench, EngineId } from '../rendering/bench/createBench.ts'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import type { PlanetMessage, PlanetRequest } from '../rendering/bench/planetWorker.ts'
import { GRAPHICS_PRESETS } from '../config/index.ts'
import { useSettings } from '../state/index.ts'
import { BenchPanel, type BenchReport } from '../ui/BenchPanel.tsx'
import { createFrameMeter } from './frameMeter.ts'
import { logging } from './logging.ts'
import { graphicsCardName } from './webgl.ts'

const log = logging.logger('banc')

/** La même planète pour les deux moteurs. */
const SEED = 'banc-d-essai'

/** Calcule les textures dans un fil séparé pour garder l'écran réactif. */
function usePlanetMaps(width: number) {
  const [maps, setMaps] = useState<PlanetMaps | null>(null)
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const worker = new Worker(
      new URL('../rendering/bench/planetWorker.ts', import.meta.url),
      { type: 'module' },
    )
    worker.onmessage = ({ data }: MessageEvent<PlanetMessage>) => {
      if (data.type === 'progress') setProgress(data.fraction)
      else setMaps(data.maps)
    }
    worker.onerror = (event) => {
      log.error('Textures non calculées', event.message)
      setFailed(true)
    }
    const request: PlanetRequest = { seed: SEED, width }
    worker.postMessage(request)
    return () => worker.terminate()
  }, [width])

  return { maps, progress, failed }
}

interface Props {
  readonly onBack: () => void
}

export function BenchScreen({ onBack }: Props) {
  const quality = useSettings((state) => state.quality)
  const { maxPixelRatio } = GRAPHICS_PRESETS[quality]
  const { maps, progress, failed } = usePlanetMaps(quality === 'low' ? 1024 : 2048)
  const [engine, setEngine] = useState<EngineId>('classic')
  const [steps, setSteps] = useState(32)
  const [exposure, setExposure] = useState(1)
  const [report, setReport] = useState<BenchReport>({ status: 'loading' })
  const container = useRef<HTMLDivElement>(null)
  const bench = useRef<Bench | null>(null)
  const exposureRef = useRef(exposure)
  const [card] = useState(graphicsCardName)

  useEffect(() => {
    exposureRef.current = exposure
    bench.current?.setExposure(exposure)
  }, [exposure])

  useEffect(() => {
    const element = container.current
    if (!maps || !element) return
    let cancelled = false
    let created: Bench | null = null
    const meter = createFrameMeter()
    setReport({ status: 'loading' })

    import('../rendering/bench/createBench.ts')
      .then(({ createBench }) =>
        createBench({
          engine,
          container: element,
          maps,
          steps,
          maxPixelRatio,
          moving: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          exposure: exposureRef.current,
          onFrame(time) {
            const rate = meter(time)
            if (rate === null || !created) return
            setReport({
              status: 'ready',
              backend: created.backend,
              resolution: created.resolution,
              frameRate: rate,
            })
          },
        }),
      )
      .then((value) => {
        if (cancelled) return value.dispose()
        created = bench.current = value
      })
      .catch((error: unknown) => {
        log.error('Moteur de rendu non démarré', error)
        if (!cancelled) setReport({ status: 'failed' })
      })

    return () => {
      cancelled = true
      created?.dispose()
      bench.current = null
    }
  }, [maps, engine, steps, maxPixelRatio])

  return (
    <>
      <div ref={container} className="scenery" />
      <BenchPanel
        preparation={failed ? 'failed' : maps ? null : progress}
        report={report}
        card={card}
        engine={engine}
        steps={steps}
        exposure={exposure}
        onEngine={setEngine}
        onSteps={setSteps}
        onExposure={setExposure}
        onBack={onBack}
      />
    </>
  )
}
