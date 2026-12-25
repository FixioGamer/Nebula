import { useEffect, useRef, useState } from 'react'
import type { Bench } from '../rendering/bench/createBench.ts'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import type { PlanetMessage, PlanetRequest } from '../rendering/bench/planetWorker.ts'
import {
  DEFAULT_TONE_MAPPING,
  GRAPHICS_PRESETS,
  type ToneMappingId,
} from '../config/index.ts'
import { useSettings } from '../state/index.ts'
import { BenchPanel, type BenchReport } from '../ui/BenchPanel.tsx'
import { createFrameMeter } from './frameMeter.ts'
import { logging } from './logging.ts'
import { graphicsCardName } from './webgl.ts'

const log = logging.logger('banc')

/** Toujours la même planète, pour comparer les réglages. */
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
  const [toneMapping, setToneMapping] = useState<ToneMappingId>(DEFAULT_TONE_MAPPING)
  const [steps, setSteps] = useState(32)
  const [shadows, setShadows] = useState(true)
  const shadowsRef = useRef(shadows)
  const [bloom, setBloom] = useState(true)
  const bloomRef = useRef(bloom)
  /** Augmente à chaque relance du rendu. */
  const [attempt, setAttempt] = useState(0)
  const [automatic, setAutomatic] = useState(true)
  const [compensation, setCompensation] = useState(0)
  const [report, setReport] = useState<BenchReport>({ status: 'loading' })
  const container = useRef<HTMLDivElement>(null)
  const bench = useRef<Bench | null>(null)
  const lookRef = useRef({ toneMapping, automatic, compensation })
  const [card] = useState(graphicsCardName)

  useEffect(() => {
    lookRef.current = { toneMapping, automatic, compensation }
    bench.current?.setLook(lookRef.current)
  }, [toneMapping, automatic, compensation])

  useEffect(() => {
    shadowsRef.current = shadows
    bench.current?.setShadows(shadows)
  }, [shadows])

  useEffect(() => {
    bloomRef.current = bloom
    bench.current?.setBloom(bloom)
  }, [bloom])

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
          container: element,
          maps,
          steps,
          maxPixelRatio,
          moving: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          look: lookRef.current,
          onLost() {
            log.error('Carte graphique réinitialisée')
            created?.dispose()
            created = bench.current = null
            setReport({ status: 'lost' })
          },
          onFrame(time) {
            const rate = meter(time)
            if (rate === null || !created) return
            setReport({
              status: 'ready',
              backend: created.backend,
              resolution: created.resolution,
              frameRate: rate,
              stops: created.stops,
              gpuTime: created.gpuTime,
            })
          },
        }),
      )
      .then((value) => {
        if (cancelled) return value.dispose()
        created = bench.current = value
        value.setShadows(shadowsRef.current)
        value.setBloom(bloomRef.current)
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
  }, [maps, steps, maxPixelRatio, attempt])

  return (
    <>
      <div ref={container} className="scenery" />
      <BenchPanel
        preparation={failed ? 'failed' : maps ? null : progress}
        report={report}
        card={card}
        toneMapping={toneMapping}
        steps={steps}
        shadows={shadows}
        onShadows={setShadows}
        bloom={bloom}
        onBloom={setBloom}
        automatic={automatic}
        compensation={compensation}
        onToneMapping={setToneMapping}
        onSteps={setSteps}
        onAutomatic={setAutomatic}
        onCompensation={setCompensation}
        onRestart={() => setAttempt((count) => count + 1)}
        onBack={onBack}
      />
    </>
  )
}
