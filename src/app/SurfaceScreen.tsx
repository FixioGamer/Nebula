import { useEffect, useRef, useState } from 'react'
import type { createSite } from '../rendering/surface/site.ts'
import '../ui/theme/surface.css'

export function SurfaceScreen() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const site = useRef<ReturnType<typeof createSite> | null>(null)
  const [status, setStatus] = useState('loading')
  const [quality, setQuality] = useState(2)
  const [hide, setHide] = useState(false)
  useEffect(() => {
    let alive = true
    void import('../rendering/surface/site.ts')
      .then(({ createSite }) => {
        if (!alive || !canvas.current) return
        site.current = createSite(canvas.current)
        site.current.quality(2)
        setStatus('ready')
      })
      .catch(() => {
        if (alive) setStatus('error')
      })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHide(false)
    }
    window.addEventListener('keydown', key)
    return () => {
      alive = false
      site.current?.dispose()
      site.current = null
      window.removeEventListener('keydown', key)
    }
  }, [])
  return (
    <main className="surface">
      <canvas ref={canvas} aria-label="Paysage rocheux en trois dimensions" />
      {!hide && (
        <header>
          <a href="#/">← Accueil</a>
          <h1>
            Aster <small> / Site fictif</small>
          </h1>
        </header>
      )}
      {status !== 'ready' ? (
        <p role="status">
          {status === 'loading'
            ? 'Préparation du relief…'
            : 'Rendu indisponible. Vérifie WebGL 2 puis recharge la page.'}
        </p>
      ) : hide ? (
        <button className="reveal" onClick={() => setHide(false)}>
          Afficher
        </button>
      ) : (
        <footer>
          <div>
            {['Standard', 'Élevé', 'Ultra'].map((name, i) => (
              <button
                key={i}
                aria-pressed={quality === i}
                onClick={() => {
                  site.current?.quality(i)
                  setQuality(i)
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div>
            <button onClick={() => site.current?.pose(false)}>Debout</button>
            <button onClick={() => site.current?.pose(true)}>Au ras du sol</button>
            <button onClick={() => setHide(true)}>Masquer</button>
          </div>
          <p>
            Flèches ou ZQSD pour marcher · Glisser pour regarder · Molette pour zoomer
          </p>
        </footer>
      )}
    </main>
  )
}
