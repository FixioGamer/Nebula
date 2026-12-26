import { useEffect, useRef, useState } from 'react'
import { BENCH_OBJECTS } from '../rendering/bench/objects.ts'
import type { Bench } from '../rendering/bench/createBench.ts'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import type { PlanetRequest } from '../rendering/bench/planetWorker.ts'
import {
  DEFAULT_TONE_MAPPING,
  GRAPHICS_PRESETS,
  type QualityLevel,
  type ToneMappingId,
  type Viewpoint,
} from '../config/index.ts'
import { runJob } from '../jobs/jobs.ts'
import { useSettings } from '../state/index.ts'
import { BenchPanel, type BenchReport } from '../ui/BenchPanel.tsx'
import { ComparePanel } from '../ui/ComparePanel.tsx'
import { PhotoPanel } from '../ui/PhotoPanel.tsx'
import { SelectionPanel } from '../ui/SelectionPanel.tsx'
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
    const controller = new AbortController()
    runJob<PlanetRequest, PlanetMaps>(
      () =>
        new Worker(new URL('../rendering/bench/planetWorker.ts', import.meta.url), {
          type: 'module',
        }),
      { seed: SEED, width },
      { onProgress: setProgress, signal: controller.signal },
    ).then(setMaps, (error: unknown) => {
      // Quitter l'écran annule le calcul : ce n'est pas une panne.
      if (controller.signal.aborted) return
      log.error('Textures non calculées', error)
      setFailed(true)
    })
    return () => controller.abort()
  }, [width])

  return { maps, progress, failed }
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Le navigateur peut ouvrir le flux après le retour de click().
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

interface Props {
  readonly onBack: () => void
  readonly onOpenHelp: () => void
}

export function BenchScreen(props: Props) {
  // Les réglages enregistrés arrivent après le premier affichage : on repart d'eux.
  const quality = useSettings((state) => state.quality)
  return <Bench3D key={quality} quality={quality} {...props} />
}

function Bench3D({
  onBack,
  onOpenHelp,
  quality,
}: Props & { readonly quality: QualityLevel }) {
  // La qualité choisie dans les paramètres fixe les réglages de départ.
  const preset = GRAPHICS_PRESETS[quality]
  const { maxPixelRatio, antialias, budget } = preset
  const { maps, progress, failed } = usePlanetMaps(preset.textureWidth)
  const [toneMapping, setToneMapping] = useState<ToneMappingId>(DEFAULT_TONE_MAPPING)
  const [steps, setSteps] = useState<number>(preset.atmosphereSteps)
  const [shadows, setShadows] = useState(preset.shadows)
  const [adaptive, setAdaptive] = useState(true)
  const adaptiveRef = useRef(adaptive)
  const [flying, setFlying] = useState(false)
  const flyingRef = useRef(flying)
  const sensitivity = useSettings((state) => state.sensitivity)
  const fieldOfView = useSettings((state) => state.fieldOfView)
  const viewRef = useRef({ sensitivity, fieldOfView })
  const shadowsRef = useRef(shadows)
  const [bloom, setBloom] = useState(preset.bloom)
  const bloomRef = useRef(bloom)
  /** Augmente à chaque relance du rendu. */
  const [attempt, setAttempt] = useState(0)
  const [automatic, setAutomatic] = useState(true)
  const [compensation, setCompensation] = useState(0)
  const [report, setReport] = useState<BenchReport>({ status: 'loading' })
  const container = useRef<HTMLDivElement>(null)
  const bench = useRef<Bench | null>(null)
  const [view, setView] = useState<Viewpoint | null>(null)
  const viewpointRef = useRef(view)
  const [captureFailed, setCaptureFailed] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const capturingRef = useRef(false)
  const [photoMode, setPhotoMode] = useState(false)
  const photoRef = useRef(photoMode)
  const [selected, setSelected] = useState<string | null>(null)
  const selectedRef = useRef(selected)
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
    adaptiveRef.current = adaptive
    bench.current?.setAdaptive(adaptive)
  }, [adaptive])

  useEffect(() => {
    flyingRef.current = flying
    bench.current?.setFlying(flying)
  }, [flying])

  useEffect(() => {
    viewRef.current = { sensitivity, fieldOfView }
    bench.current?.setPreferences(viewRef.current)
  }, [sensitivity, fieldOfView])

  useEffect(() => {
    viewpointRef.current = view
    bench.current?.setView(view)
  }, [view])

  const capture = () => {
    if (capturingRef.current) return
    setCaptureFailed(false)
    const current = bench.current
    if (!current) return setCaptureFailed(true)
    capturingRef.current = true
    setCapturing(true)
    void current
      .capture()
      .then((blob) => download(blob, `nebula-${view?.id ?? 'libre'}.png`))
      .catch((error: unknown) => {
        log.error('Capture impossible', error)
        setCaptureFailed(true)
      })
      .finally(() => {
        capturingRef.current = false
        setCapturing(false)
      })
  }

  useEffect(() => {
    photoRef.current = photoMode
    bench.current?.setPhotoMode(photoMode)
  }, [photoMode])

  useEffect(() => {
    if (!photoMode) return
    const leave = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      event.preventDefault()
      event.stopImmediatePropagation()
      setPhotoMode(false)
    }
    // Quitter le mode photo ne doit pas annuler la sélection de l’objet.
    window.addEventListener('keydown', leave, true)
    return () => {
      window.removeEventListener('keydown', leave, true)
      document.getElementById('open-photo-mode')?.focus()
    }
  }, [photoMode])

  useEffect(() => {
    selectedRef.current = selected
    bench.current?.select(selected)
  }, [selected])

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
          antialias,
          budget,
          moving: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          look: lookRef.current,
          onSelect: setSelected,
          onLost() {
            log.error('Carte graphique réinitialisée')
            created?.dispose()
            created = bench.current = null
            setPhotoMode(false)
            setReport({ status: 'lost' })
          },
          onFrame(time) {
            const rate = meter(time)
            if (rate === null || !created) return
            created.adapt(rate)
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
        value.setAdaptive(adaptiveRef.current)
        value.setFlying(flyingRef.current)
        value.setPreferences(viewRef.current)
        value.select(selectedRef.current)
        value.setView(viewpointRef.current)
        value.setPhotoMode(photoRef.current)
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
  }, [maps, steps, maxPixelRatio, antialias, budget, attempt])

  return (
    <>
      <section
        ref={container}
        className={photoMode ? 'scenery photo-mode' : 'scenery'}
        aria-label="Vue 3D"
      />
      <BenchPanel
        preparation={failed ? 'failed' : maps ? null : progress}
        report={report}
        card={card}
        budget={budget}
        toneMapping={toneMapping}
        steps={steps}
        shadows={shadows}
        onShadows={setShadows}
        bloom={bloom}
        onBloom={setBloom}
        adaptive={adaptive}
        onAdaptive={setAdaptive}
        flying={flying}
        onFlying={setFlying}
        onApproach={() => {
          setFlying(false)
          bench.current?.setFlying(false)
          bench.current?.approach()
        }}
        automatic={automatic}
        compensation={compensation}
        onToneMapping={setToneMapping}
        onSteps={setSteps}
        onAutomatic={setAutomatic}
        onCompensation={setCompensation}
        onRestart={() => setAttempt((count) => count + 1)}
        onBack={onBack}
        onOpenHelp={onOpenHelp}
        photoMode={photoMode}
        onPhotoMode={() => setPhotoMode(true)}
        compare={
          <ComparePanel
            view={view}
            onView={(next) => {
              setFlying(false)
              bench.current?.setFlying(false)
              setView(next)
              // Choisir de nouveau la même vue y ramène.
              bench.current?.setView(next)
            }}
            onCapture={capture}
            captureFailed={captureFailed}
          />
        }
        selection={
          <SelectionPanel
            objects={BENCH_OBJECTS}
            selected={selected}
            onClear={() => setSelected(null)}
          />
        }
      />
      {photoMode && (
        <PhotoPanel
          capturing={capturing}
          failed={captureFailed}
          onCapture={capture}
          onClose={() => setPhotoMode(false)}
        />
      )}
    </>
  )
}
