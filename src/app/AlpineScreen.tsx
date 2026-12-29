import { ExportButton } from './ExportButton.tsx'
import { useEffect, useRef, useState } from 'react'
import type { createAlpine } from '../rendering/surface/alpine.ts'
import '../ui/theme/surface.css'

export function AlpineScreen() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Awaited<ReturnType<typeof createAlpine>> | null>(null)
  const [status, setStatus] = useState('Chargement du massif…')
  const [quality, setQuality] = useState(10)
  const [view, setView] = useState(0)
  const [hidden, hide] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const el = canvas.current!
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') hide(false)
      },
      { signal },
    )
    el.addEventListener(
      'webglcontextlost',
      () => {
        hide(false)
        setStatus('Connexion graphique perdue. Recharge la page.')
      },
      { signal },
    )
    void import('../rendering/surface/alpine.ts')
      .then(async ({ createAlpine }) => {
        if (signal.aborted) return
        const site = await createAlpine(el, signal)
        if (!signal.aborted) {
          engine.current = site
          setStatus('')
        }
      })
      .catch((e: unknown) => {
        if (!signal.aborted) setStatus(e instanceof Error ? e.message : String(e))
      })
    return () => {
      controller.abort()
      engine.current = null
    }
  }, [])
  return (
    <main className="surface alpine">
      <canvas ref={canvas} aria-label="Massif du Mont-Blanc en 3D" />
      {!hidden && (
        <header>
          <a href="#/surface">← Aster</a>
          <h1>Mont Blanc</h1>
          <small>Base topographique · détails simulés</small>
        </header>
      )}
      {status ? (
        <p role="status">{status}</p>
      ) : hidden ? (
        <button className="reveal" onClick={() => hide(false)}>
          Afficher
        </button>
      ) : (
        <footer>
          <div>
            {['Face nord', 'Vue est', 'Panorama', 'Téléobjectif'].map((name, i) => (
              <button
                key={i}
                aria-pressed={i === view}
                onClick={() => {
                  setView(i)
                  engine.current?.pose(i)
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <label>
            Qualité {quality}/10{' '}
            <input
              type="range"
              min="0"
              max="10"
              value={quality}
              onChange={(e) => {
                const q = e.target.valueAsNumber
                setQuality(q)
                engine.current?.quality(q)
              }}
            />
          </label>
          <ExportButton
            name="mont-blanc"
            capture={(progress) => engine.current?.capture(progress)}
          />
          <button onClick={() => hide(true)}>Masquer</button>
          <p>
            Glisser pour regarder · Molette pour zoomer ·{' '}
            <a href="/terrain/sources.txt" target="_blank" rel="noreferrer">
              Mapzen / Copernicus · Poly Haven
            </a>
          </p>
        </footer>
      )}
    </main>
  )
}
